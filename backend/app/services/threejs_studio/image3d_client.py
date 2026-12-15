"""图生 3D（Image-to-3D）统一适配客户端：支持本地 RTX 3090 开源节点（Hunyuan3D-2 / TRELLIS）、Tripo v2 与 Meshy v1。

环境变量配置优先级（IMAGE3D_PROVIDER=auto 时按序探测）：
1. local_gpu : IMAGE3D_SERVER_URL（例如 http://10.10.1.84:8196，运行 services/image3d_gpu/server.py）
2. tripo     : TRIPO_API_KEY（https://api.tripo3d.ai/v2/openapi，适合 Q 版盲盒/角色一键转 .glb）
3. meshy     : MESHY_API_KEY（https://api.meshy.ai/openapi/v1，通用图生 3D 带 PBR 贴图 .glb）
"""

from __future__ import annotations

import asyncio
import base64
import logging
import os
import time
from typing import Any

import httpx

logger = logging.getLogger(__name__)

_STATUS_CACHE: dict[str, Any] = {"ts": 0.0, "data": None}
_STATUS_TTL_SEC = 15.0


def _env(key: str) -> str:
    return (os.getenv(key) or "").strip()


def resolve_image3d_provider() -> tuple[str, dict[str, str]]:
    """解析当前启用的图生 3D 提供商与凭据。"""
    pref = (_env("IMAGE3D_PROVIDER") or "auto").lower()
    local_url = _env("IMAGE3D_SERVER_URL").rstrip("/")
    tripo_key = _env("TRIPO_API_KEY")
    meshy_key = _env("MESHY_API_KEY")

    if pref == "local_gpu" and local_url:
        return "local_gpu", {"url": local_url}
    if pref == "tripo" and tripo_key:
        return "tripo", {"api_key": tripo_key}
    if pref == "meshy" and meshy_key:
        return "meshy", {"api_key": meshy_key}

    if pref == "auto":
        if local_url:
            return "local_gpu", {"url": local_url}
        if tripo_key:
            return "tripo", {"api_key": tripo_key}
        if meshy_key:
            return "meshy", {"api_key": meshy_key}
    return "none", {}


async def check_image3d_status(force: bool = False) -> dict[str, Any]:
    """查询图生 3D 引擎在线状态，用于前端弹窗展示与引导配置。"""
    now = time.monotonic()
    if not force and _STATUS_CACHE["data"] is not None and now - _STATUS_CACHE["ts"] < _STATUS_TTL_SEC:
        return dict(_STATUS_CACHE["data"])

    provider, cfg = resolve_image3d_provider()
    result: dict[str, Any] = {
        "available": False,
        "provider": provider,
        "engine_label": "未配置图生 3D 引擎",
        "supports_texture": True,
        "setup_hint": (
            "支持三种接入方式任选其一：\n"
            "1) 在 RTX 3090 节点运行 services/image3d_gpu/server.py 并配置 IMAGE3D_SERVER_URL=http://10.10.1.84:8196（开源免费，推荐 Hunyuan3D-2 / TRELLIS）\n"
            "2) 配置 TRIPO_API_KEY（云端 Q 版角色精度高）\n"
            "3) 配置 MESHY_API_KEY（云端通用 PBR 贴图）"
        ),
    }

    if provider == "local_gpu":
        result["engine_label"] = "本地 RTX 3090 图生 3D（Hunyuan3D / TRELLIS）"
        try:
            async with httpx.AsyncClient(timeout=3.5) as client:
                resp = await client.get(f"{cfg['url']}/health")
                if resp.status_code == 200:
                    data = resp.json()
                    result["available"] = bool(data.get("ok", True))
                    if data.get("backend"):
                        result["engine_label"] = f"本地 RTX 3090 · {data['backend']}"
        except Exception:  # noqa: BLE001
            result["available"] = False
            result["setup_hint"] = f"已配置 IMAGE3D_SERVER_URL={cfg['url']}，但节点未响应，请确认 services/image3d_gpu/server.py 已启动。"
    elif provider == "tripo":
        result["available"] = True
        result["engine_label"] = "Tripo3D v2 云端图生 3D"
    elif provider == "meshy":
        result["available"] = True
        result["engine_label"] = "Meshy v1 云端图生 3D"

    _STATUS_CACHE["ts"] = now
    _STATUS_CACHE["data"] = result
    return dict(result)


async def _generate_via_local_gpu(
    image_bytes: bytes,
    filename: str,
    content_type: str,
    *,
    server_url: str,
    style: str,
    with_texture: bool,
) -> tuple[bytes, dict[str, Any]]:
    """调用本地 services/image3d_gpu/server.py 同步/长连接出 .glb。"""
    from app.config import get_settings

    t0 = time.monotonic()
    api_key = (get_settings().image3d_server_api_key or os.getenv("IMAGE3D_API_KEY") or "").strip()
    headers = {"Authorization": f"Bearer {api_key}"} if api_key else {}
    async with httpx.AsyncClient(timeout=240.0, headers=headers) as client:
        resp = await client.post(
            f"{server_url}/v1/image-to-3d",
            files={"image": (filename or "ref.png", image_bytes, content_type or "image/png")},
            data={"style": style, "texture": "true" if with_texture else "false"},
        )
    if resp.status_code != 200:
        detail = resp.text[:300]
        raise RuntimeError(f"本地图生 3D 节点返回错误（HTTP {resp.status_code}）：{detail}")
    glb = resp.content
    if len(glb) < 64 or glb[:4] != b"glTF":
        raise RuntimeError("本地图生 3D 返回结果不是有效的二进制 .glb（缺少 glTF 文件头）")
    return glb, {
        "provider": "local_gpu",
        "elapsed_sec": round(time.monotonic() - t0, 2),
        "backend": resp.headers.get("X-Image3D-Backend") or "local_gpu",
    }


async def _generate_via_tripo(
    image_bytes: bytes,
    filename: str,
    content_type: str,
    *,
    api_key: str,
    with_texture: bool,
) -> tuple[bytes, dict[str, Any]]:
    """调用 Tripo3D v2 OpenAPI：上传参考图 → 提交 image_to_model → 轮询下载 .glb。"""
    t0 = time.monotonic()
    headers = {"Authorization": f"Bearer {api_key}"}
    base = "https://api.tripo3d.ai/v2/openapi"
    ext = (filename.rsplit(".", 1)[-1].lower() if "." in filename else "png")
    if ext not in ("png", "jpg", "jpeg", "webp"):
        ext = "png"

    async with httpx.AsyncClient(timeout=60.0) as client:
        up = await client.post(
            f"{base}/upload",
            headers=headers,
            files={"file": (filename or f"ref.{ext}", image_bytes, content_type or "image/png")},
        )
        up.raise_for_status()
        token = (up.json().get("data") or {}).get("image_token")
        if not token:
            raise RuntimeError("Tripo3D 上传参考图失败，未返回 image_token")

        create = await client.post(
            f"{base}/task",
            headers=headers,
            json={
                "type": "image_to_model",
                "file": {"type": ext, "file_token": token},
                "texture": bool(with_texture),
                "pbr": bool(with_texture),
            },
        )
        create.raise_for_status()
        task_id = (create.json().get("data") or {}).get("task_id")
        if not task_id:
            raise RuntimeError("Tripo3D 创建任务失败，未返回 task_id")

        model_url = ""
        for _ in range(90):
            await asyncio.sleep(2.5)
            poll = await client.get(f"{base}/task/{task_id}", headers=headers)
            poll.raise_for_status()
            data = poll.json().get("data") or {}
            st = str(data.get("status") or "").lower()
            if st == "success":
                out = data.get("output") or {}
                model_url = str(out.get("pbr_model") or out.get("model") or out.get("base_model") or "")
                break
            if st in ("failed", "cancelled", "unknown"):
                raise RuntimeError(f"Tripo3D 生成失败（status={st}）")

        if not model_url:
            raise RuntimeError("Tripo3D 生成超时，未能获取 .glb 下载地址")
        from app.services.url_guard import guard_request

        async with httpx.AsyncClient(timeout=90.0, follow_redirects=True, event_hooks={"request": [guard_request]}) as dl_client:
            dl = await dl_client.get(model_url)
            dl.raise_for_status()
            glb = dl.content

    if len(glb) < 64 or glb[:4] != b"glTF":
        raise RuntimeError("Tripo3D 返回文件不是有效的 .glb 模型")
    return glb, {"provider": "tripo", "elapsed_sec": round(time.monotonic() - t0, 2), "task_id": task_id}


async def _generate_via_meshy(
    image_bytes: bytes,
    content_type: str,
    *,
    api_key: str,
    with_texture: bool,
) -> tuple[bytes, dict[str, Any]]:
    """调用 Meshy v1 OpenAPI：提交 Data URI → 轮询至 SUCCEEDED → 下载 .glb。"""
    t0 = time.monotonic()
    headers = {"Authorization": f"Bearer {api_key}"}
    base = "https://api.meshy.ai/openapi/v1"
    mime = content_type or "image/png"
    data_uri = f"data:{mime};base64,{base64.b64encode(image_bytes).decode('ascii')}"

    async with httpx.AsyncClient(timeout=60.0) as client:
        create = await client.post(
            f"{base}/image-to-3d",
            headers=headers,
            json={
                "image_url": data_uri,
                "enable_pbr": bool(with_texture),
                "should_texture": bool(with_texture),
            },
        )
        create.raise_for_status()
        task_id = str(create.json().get("result") or "")
        if not task_id:
            raise RuntimeError("Meshy 创建任务失败，未返回 task_id")

        glb_url = ""
        for _ in range(100):
            await asyncio.sleep(3.0)
            poll = await client.get(f"{base}/image-to-3d/{task_id}", headers=headers)
            poll.raise_for_status()
            data = poll.json()
            st = str(data.get("status") or "").upper()
            if st == "SUCCEEDED":
                glb_url = str((data.get("model_urls") or {}).get("glb") or "")
                break
            if st in ("FAILED", "EXPIRED"):
                raise RuntimeError(f"Meshy 图生 3D 失败：{data.get('task_error') or st}")

        if not glb_url:
            raise RuntimeError("Meshy 图生 3D 超时，未返回 .glb 地址")
        from app.services.url_guard import guard_request

        async with httpx.AsyncClient(timeout=90.0, follow_redirects=True, event_hooks={"request": [guard_request]}) as dl_client:
            dl = await dl_client.get(glb_url)
            dl.raise_for_status()
            glb = dl.content

    if len(glb) < 64 or glb[:4] != b"glTF":
        raise RuntimeError("Meshy 返回文件不是有效的 .glb 模型")
    return glb, {"provider": "meshy", "elapsed_sec": round(time.monotonic() - t0, 2), "task_id": task_id}


async def generate_glb_from_image(
    image_bytes: bytes,
    *,
    filename: str = "character.png",
    content_type: str = "image/png",
    style: str = "chibi_clay",
    with_texture: bool = True,
) -> tuple[bytes, dict[str, Any]]:
    """统一入口：将单张参考图转为标准 PBR `.glb` 字节流。"""
    if not image_bytes or len(image_bytes) < 64:
        raise ValueError("请上传有效的参考图片（PNG / JPG / WebP）")
    if len(image_bytes) > 12 * 1024 * 1024:
        raise ValueError("参考图片超过 12MB 限制，请压缩后再试")

    provider, cfg = resolve_image3d_provider()
    if provider == "local_gpu":
        return await _generate_via_local_gpu(
            image_bytes, filename, content_type, server_url=cfg["url"], style=style, with_texture=with_texture
        )
    if provider == "tripo":
        return await _generate_via_tripo(
            image_bytes, filename, content_type, api_key=cfg["api_key"], with_texture=with_texture
        )
    if provider == "meshy":
        return await _generate_via_meshy(
            image_bytes, content_type, api_key=cfg["api_key"], with_texture=with_texture
        )
    raise RuntimeError(
        "尚未配置图生 3D 引擎。请在服务端配置 IMAGE3D_SERVER_URL（RTX 3090 本地 Hunyuan3D/TRELLIS）、TRIPO_API_KEY 或 MESHY_API_KEY 后重试。"
    )
