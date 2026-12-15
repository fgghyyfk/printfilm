"""RTX 3090（24GB 显存）本地开源图生 3D HTTP 微服务（支持 Hunyuan3D-2 / TRELLIS）。

与 services/blender_gpu/server.py 同构设计，部署在 10.10.1.84:8196，
供映创主站 backend/app/services/threejs_studio/image3d_client.py 通过 IMAGE3D_SERVER_URL 调用。

支持的开源推理后端（通过环境变量 IMAGE3D_BACKEND 选择）：
- hunyuan3d2（默认推荐）：腾讯混元 3D 2.0（hy3dgen），对 Q 版盲盒/卡通动物角色与 PBR 贴图还原度极佳，RTX 3090 单次约 18~35 秒
- trellis                  ：Microsoft TRELLIS-image-large，几何光滑度高，单次约 15~25 秒
"""

from __future__ import annotations

import gc
import io
import os
import sys
import tempfile
import threading
import time
from pathlib import Path
from typing import Any

# 自动把常见本地克隆目录加入 sys.path，并注册 Windows CUDA/Torch DLL 搜索路径
for _repo in (os.getenv("HY3D_REPO_DIR"), r"C:\opt\Hunyuan3D-2", "/opt/Hunyuan3D-2"):
    if _repo and Path(_repo).is_dir() and _repo not in sys.path:
        sys.path.insert(0, _repo)
if os.name == "nt" and hasattr(os, "add_dll_directory"):
    _py_root = Path(sys.executable).resolve().parent
    for _dll_dir in (_py_root / "Library" / "bin", _py_root / "Lib" / "site-packages" / "torch" / "lib"):
        if _dll_dir.is_dir():
            os.add_dll_directory(str(_dll_dir))
os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Response, UploadFile
from PIL import Image
import hmac
import uvicorn

BACKEND = (os.getenv("IMAGE3D_BACKEND") or "hunyuan3d2").strip().lower()
HOST = os.getenv("IMAGE3D_HOST", "127.0.0.1")
PORT = int(os.getenv("IMAGE3D_PORT", "8206"))
API_KEY = (os.getenv("IMAGE3D_API_KEY") or "").strip()
ALLOW_UNAUTH = (os.getenv("IMAGE3D_ALLOW_UNAUTH") or "").strip().lower() == "true"
MAX_IMAGE_BYTES = 15 * 1024 * 1024
_LOCAL_WEIGHTS = Path(r"C:\opt\Hunyuan3D-2\weights")
MODEL_DIR = os.getenv(
    "IMAGE3D_MODEL_DIR",
    str(_LOCAL_WEIGHTS) if (_LOCAL_WEIGHTS / "hunyuan3d-dit-v2-0").is_dir() else "tencent/Hunyuan3D-2",
)

app = FastAPI(title="YingChuang Image-to-3D GPU Service", docs_url=None, redoc_url=None, openapi_url=None)


def _require_auth(authorization: str | None = Header(default=None)) -> None:
    if not API_KEY:
        if ALLOW_UNAUTH:
            return
        raise HTTPException(status_code=503, detail="IMAGE3D_API_KEY 未配置，拒绝未鉴权访问")
    expected = f"Bearer {API_KEY}"
    if not hmac.compare_digest(authorization or "", expected):
        raise HTTPException(status_code=401, detail="Unauthorized")
_GPU_LOCK = threading.Lock()
_PIPELINES: dict[str, Any] = {}
_PAINT_ERROR: str = ""
_LAST_USED_AT: float = 0.0
IDLE_UNLOAD_SEC = int(os.getenv("IMAGE3D_IDLE_UNLOAD_SEC", "180"))


def _unload_pipelines_locked() -> int:
    """在持有 _GPU_LOCK 的前提下彻底卸载推理模型并归还 RTX 3090 显存。"""
    count = len(_PIPELINES)
    if not count:
        return 0
    _PIPELINES.clear()
    gc.collect()
    try:
        import torch  # type: ignore

        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()
    except Exception:  # noqa: BLE001
        pass
    print(f"[image3d] unloaded {count} GPU pipelines to free VRAM", flush=True)
    return count


def _idle_watchdog() -> None:
    """空闲超过 IDLE_UNLOAD_SEC 自动释放 20GB 显存，避免与 Blender Cycles 长期抢卡。"""
    while True:
        time.sleep(30)
        if IDLE_UNLOAD_SEC <= 0 or not _PIPELINES:
            continue
        if (time.monotonic() - _LAST_USED_AT) < IDLE_UNLOAD_SEC:
            continue
        if _GPU_LOCK.acquire(blocking=False):
            try:
                if _PIPELINES and (time.monotonic() - _LAST_USED_AT) >= IDLE_UNLOAD_SEC:
                    _unload_pipelines_locked()
            finally:
                _GPU_LOCK.release()


if IDLE_UNLOAD_SEC > 0:
    threading.Thread(target=_idle_watchdog, daemon=True).start()


def _load_hunyuan3d2() -> tuple[Any, Any | None]:
    """懒加载 Hunyuan3D-2 几何 + 贴图管线（若 Windows 未编译 custom_rasterizer 则自动降级并记录原因）。"""
    global _PAINT_ERROR
    if "hy3d_shape" not in _PIPELINES:
        from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline  # type: ignore

        _PIPELINES["hy3d_shape"] = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(MODEL_DIR)
        try:
            from hy3dgen.texgen import Hunyuan3DPaintPipeline  # type: ignore

            paint_sub = (
                "hunyuan3d-paint-v2-0-turbo"
                if (Path(MODEL_DIR) / "hunyuan3d-paint-v2-0-turbo").is_dir()
                else "hunyuan3d-paint-v2-0"
            )
            _PIPELINES["hy3d_paint"] = Hunyuan3DPaintPipeline.from_pretrained(MODEL_DIR, subfolder=paint_sub)
            _PAINT_ERROR = ""
        except Exception as exc:  # noqa: BLE001
            _PAINT_ERROR = str(exc)
            print(f"[image3d] texgen unavailable, falling back to high-poly shape-only GLB: {exc}", flush=True)
            _PIPELINES["hy3d_paint"] = None
    return _PIPELINES["hy3d_shape"], _PIPELINES["hy3d_paint"]


def _simplify_for_paint(mesh: Any) -> Any:
    """上色前清理浮面并减面至 ~4 万面，防止 UV 展开过慢或爆显存。"""
    try:
        from hy3dgen.shapegen import DegenerateFaceRemover, FaceReducer, FloaterRemover  # type: ignore

        mesh = FloaterRemover()(mesh)
        mesh = DegenerateFaceRemover()(mesh)
        mesh = FaceReducer()(mesh, max_facenum=40000)
    except Exception as exc:  # noqa: BLE001
        print(f"[image3d] face reducer skipped: {exc}", flush=True)
    return mesh


def _load_trellis() -> Any:
    """懒加载 Microsoft TRELLIS 图生 3D 管线。"""
    if "trellis" not in _PIPELINES:
        from trellis.pipelines import TrellisImageTo3DPipeline  # type: ignore

        pipe = TrellisImageTo3DPipeline.from_pretrained(os.getenv("TRELLIS_MODEL_DIR", "JeffreyXiang/TRELLIS-image-large"))
        pipe.cuda()
        _PIPELINES["trellis"] = pipe
    return _PIPELINES["trellis"]


@app.get("/health")
def health() -> dict[str, Any]:
    paint_weights = (_LOCAL_WEIGHTS / "hunyuan3d-paint-v2-0").is_dir()
    return {
        "ok": True,
        "service": "yingchuang_image3d_gpu",
        "backend": BACKEND,
        "paint_weights": paint_weights,
        "paint_loaded": _PIPELINES.get("hy3d_paint") is not None,
        "shape_loaded": _PIPELINES.get("hy3d_shape") is not None,
    }


@app.post("/v1/unload-vram", dependencies=[Depends(_require_auth)])
def unload_vram() -> dict[str, Any]:
    """供同机 Blender Cycles GPU 开工前调用，立即释放闲置图生 3D 显存。"""
    if not _GPU_LOCK.acquire(blocking=False):
        return {"ok": False, "busy": True, "freed_pipelines": 0}
    try:
        freed = _unload_pipelines_locked()
        return {"ok": True, "busy": False, "freed_pipelines": freed}
    finally:
        _GPU_LOCK.release()


@app.post("/v1/image-to-3d", dependencies=[Depends(_require_auth)])
def image_to_3d(
    image: UploadFile = File(...),
    style: str = Form("chibi_clay"),
    texture: str = Form("true"),
) -> Response:
    global _LAST_USED_AT
    raw = image.file.read(MAX_IMAGE_BYTES + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="Empty image")
    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image exceeds 15MB limit")

    want_tex = str(texture).lower() not in ("0", "false", "no")
    try:
        pil_img = Image.open(io.BytesIO(raw)).convert("RGBA")
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}") from exc

    with _GPU_LOCK, tempfile.TemporaryDirectory(prefix="img3d_") as tmp:
        _LAST_USED_AT = time.monotonic()
        out_glb = Path(tmp) / "character.glb"
        try:
            paint_status = "skipped"
            if BACKEND == "trellis":
                from trellis.utils import postprocessing_utils  # type: ignore

                pipe = _load_trellis()
                outputs = pipe.run(pil_img, seed=42)
                glb = postprocessing_utils.to_glb(
                    outputs["gaussian"][0],
                    outputs["mesh"][0],
                    simplify=0.95,
                    texture_size=1024 if want_tex else 512,
                )
                glb.export(str(out_glb))
                paint_status = "trellis"
            else:
                shape_pipe, paint_pipe = _load_hunyuan3d2()
                mesh = shape_pipe(image=pil_img)[0]
                if want_tex and paint_pipe is not None:
                    mesh = _simplify_for_paint(mesh)
                    mesh = paint_pipe(mesh, image=pil_img)
                    paint_status = "painted"
                elif want_tex:
                    paint_status = f"shape_only:{_PAINT_ERROR[:80]}"
                mesh.export(str(out_glb))
        except ImportError as exc:
            raise HTTPException(
                status_code=503,
                detail=f"推理依赖未安装（backend={BACKEND}）：{exc}，请按 services/image3d_gpu/README.md 安装。",
            ) from exc
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=500, detail=f"图生 3D 推理失败：{exc}") from exc

        if not out_glb.is_file():
            raise HTTPException(status_code=500, detail="未生成有效 .glb 文件")

        _LAST_USED_AT = time.monotonic()
        return Response(
            content=out_glb.read_bytes(),
            media_type="model/gltf-binary",
            headers={
                "X-Image3D-Backend": BACKEND,
                "X-Image3D-Style": style,
                "X-Image3D-Paint": paint_status,
            },
        )


if __name__ == "__main__":
    uvicorn.run(app, host=HOST, port=PORT, workers=1)
