"""Blender 4.5 LTS 常驻 GPU 渲染微服务（零第三方依赖，纯标准库 HTTP + 多幕并发线程池）。

部署于 10.10.1.84:8195（RTX 3090 24GB），接收映创主站同步好时长的 JSON 剧本，
并行调用多个 headless Blender EEVEE Next 进程渲染各幕高清无声 MP4 + 首幕封面图，
由映创主站拉回后用 FFmpeg 叠加老师配音、课堂 BGM 与高亮 ASS 字幕条。
"""

from __future__ import annotations

import base64
import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import threading
import time
import urllib.request
import hmac
import uuid
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

HOST = os.environ.get("BLENDER_SERVICE_HOST", "127.0.0.1")
PORT = int(os.environ.get("BLENDER_SERVICE_PORT", "8205"))
API_KEY = (os.environ.get("BLENDER_API_KEY") or "").strip()
ALLOW_UNAUTH = (os.environ.get("BLENDER_ALLOW_UNAUTH") or "").strip().lower() == "true"
_JOB_ID_RE = re.compile(r"^[a-f0-9]{8,32}$")
BLENDER_BIN = os.environ.get(
    "BLENDER_BIN", r"C:\opt\blender\blender-4.5.17-windows-x64\blender.exe"
)
RENDER_SCRIPT = Path(__file__).resolve().parent / "render_scene.py"
EXPORT_GLB_SCRIPT = Path(__file__).resolve().parent / "export_glb.py"
JOBS_ROOT = Path(os.environ.get("BLENDER_JOBS_ROOT", str(Path(__file__).resolve().parent / "jobs")))
MAX_SCENE_WORKERS = max(1, int(os.environ.get("BLENDER_SCENE_WORKERS", "4")))
JOB_TTL_SECONDS = 6 * 3600

_FRAME_RE = re.compile(r"Fra:(\d+)")
_JOBS_LOCK = threading.Lock()
_JOBS: dict[str, dict[str, Any]] = {}
# 单张 RTX 3090 同时跑 1 个整片任务（内部最多 4 幕并发），避免显存抖动
_GPU_JOB_LOCK = threading.Semaphore(1)
_SIBLING_UNLOAD_URLS = (
    os.environ.get("IMAGE3D_UNLOAD_URL", "http://127.0.0.1:8206/v1/unload-vram"),
    "http://127.0.0.1:8191/unload",
    "http://127.0.0.1:8192/unload",
    "http://127.0.0.1:8194/unload",
)


def _release_sibling_vram() -> None:
    """Blender GPU 开工前温和通知同机 AI 服务（Hunyuan3D / IndexTTS / VoxCPM / ACE-Step）释放闲置显存。"""
    for url in _SIBLING_UNLOAD_URLS:
        if not url:
            continue
        try:
            req = urllib.request.Request(url, data=b"{}", method="POST")
            with urllib.request.urlopen(req, timeout=2.0) as resp:
                info = resp.read().decode("utf-8", errors="ignore")[:120]
                print(f"[blender-gpu] VRAM unload {url}: {info}", flush=True)
        except Exception:  # noqa: BLE001
            pass


def _materialize_job_glbs(job_dir: Path, payload: dict[str, Any], scenes: list[dict[str, Any]]) -> None:
    """将整片任务随附的自定义 GLB 资产（payload.glb_assets 或 actor.glb_base64）落盘并注入 glbLocalPath。"""
    assets_dir = job_dir / "assets"
    saved_map: dict[str, str] = {}
    glb_assets = payload.get("glb_assets")
    if isinstance(glb_assets, dict) and glb_assets:
        assets_dir.mkdir(parents=True, exist_ok=True)
        for idx, (key, b64) in enumerate(glb_assets.items()):
            raw_b64 = str(b64 or "").strip()
            if not raw_b64:
                continue
            out_glb = assets_dir / f"asset_{idx:02d}.glb"
            out_glb.write_bytes(base64.b64decode(raw_b64))
            saved_map[str(key)] = str(out_glb)

    for s_idx, sc in enumerate(scenes):
        actors = (sc.get("config") or {}).get("actors")
        if not isinstance(actors, list):
            continue
        for a_idx, actor in enumerate(actors):
            if not isinstance(actor, dict):
                continue
            # 严禁调用方直接注入宿主机本地路径
            actor.pop("glbLocalPath", None)
            ref_key = str(actor.get("glbAssetKey") or actor.get("glbUrl") or "").strip()
            if ref_key and ref_key in saved_map:
                actor["glbLocalPath"] = saved_map[ref_key]
            b64 = str(actor.pop("glb_base64", "") or "").strip()
            if b64:
                assets_dir.mkdir(parents=True, exist_ok=True)
                out_glb = assets_dir / f"s{s_idx:02d}_a{a_idx:02d}.glb"
                out_glb.write_bytes(base64.b64decode(b64))
                actor["glbLocalPath"] = str(out_glb)


def _cleanup_old_jobs() -> None:
    """清理超过 TTL 的历史渲染目录，防止磁盘占满。"""
    now = time.time()
    if not JOBS_ROOT.exists():
        return
    for entry in JOBS_ROOT.iterdir():
        try:
            if entry.is_dir() and (now - entry.stat().st_mtime) > JOB_TTL_SECONDS:
                shutil.rmtree(entry, ignore_errors=True)
        except OSError:
            continue


def _resolution_for_aspect(aspect: str, resolution: str = "720p") -> tuple[int, int]:
    is_1080 = str(resolution or "").strip().lower() in ("1080p", "fhd", "fullhd", "1080")
    if str(aspect).strip() == "9:16":
        return (1080, 1920) if is_1080 else (720, 1280)
    return (1920, 1080) if is_1080 else (1280, 720)


def _render_single_scene(
    job_id: str,
    job_dir: Path,
    idx: int,
    scene_spec: dict[str, Any],
    width: int,
    height: int,
    fps: int,
    samples: int,
    make_cover: bool,
    render_engine: str = "eevee",
) -> Path:
    if idx > 0:
        # 错峰启动避免 Windows EEVEE 着色器编译抢锁
        time.sleep(min(4.5, idx * 1.5))

    scene_json = job_dir / f"scene_{idx:02d}.json"
    out_mp4 = job_dir / f"scene_{idx:02d}.mp4"
    cover_png = job_dir / "cover.png" if make_cover else None
    scene_json.write_text(json.dumps(scene_spec, ensure_ascii=False, indent=2), encoding="utf-8")

    dur = max(2.0, min(60.0, float(scene_spec.get("duration") or 6.0)))
    total_frames = max(1, int(round(dur * fps)))

    cmd = [
        BLENDER_BIN,
        "-b",
        "--factory-startup",
        "--disable-autoexec",
        "--python",
        str(RENDER_SCRIPT),
        "--",
        "--scene-json",
        str(scene_json),
        "--width",
        str(width),
        "--height",
        str(height),
        "--fps",
        str(fps),
        "--samples",
        str(samples),
        "--engine",
        "cycles" if str(render_engine).lower() == "cycles" else "eevee",
        "--out",
        str(out_mp4),
    ]
    if cover_png is not None:
        cmd.extend(["--cover", str(cover_png)])

    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="ignore",
    )
    tail_lines: list[str] = []
    assert proc.stdout is not None
    for line in proc.stdout:
        text = line.strip()
        if not text:
            continue
        m = _FRAME_RE.search(text)
        if m:
            cur = min(total_frames, int(m.group(1)))
            with _JOBS_LOCK:
                job = _JOBS.get(job_id)
                if job is not None:
                    job["scene_progress"][idx] = max(job["scene_progress"][idx], cur / total_frames)
                    done_ratio = sum(job["scene_progress"]) / max(1, len(job["scene_progress"]))
                    job["progress"] = max(job["progress"], min(99, max(5, int(done_ratio * 98))))
        else:
            tail_lines.append(text)
            if len(tail_lines) > 12:
                tail_lines.pop(0)

    ret = proc.wait()
    if ret != 0 or not out_mp4.exists():
        raise RuntimeError(f"第 {idx + 1} 幕 Blender 渲染失败（退出码 {ret}）：{' | '.join(tail_lines[-4:])}")

    with _JOBS_LOCK:
        job = _JOBS.get(job_id)
        if job is not None:
            job["scene_progress"][idx] = 1.0
            job["scenes_done"] += 1
            if cover_png is not None and cover_png.exists():
                job["has_cover"] = True
            done_ratio = sum(job["scene_progress"]) / max(1, len(job["scene_progress"]))
            job["progress"] = min(99, max(5, int(done_ratio * 98)))
            job["stage"] = f"RTX 3090 精渲中（已完成 {job['scenes_done']}/{job['scene_count']} 幕）"
    return out_mp4


def _run_job(job_id: str, payload: dict[str, Any]) -> None:
    spec = payload.get("spec") or {}
    scenes = spec.get("scenes") or []
    aspect = str(payload.get("aspect") or spec.get("aspect") or "9:16")
    fps = max(12, min(60, int(payload.get("fps") or spec.get("fps") or 30)))
    samples = max(12, min(128, int(payload.get("samples") or 24)))
    render_engine = str(payload.get("quality") or payload.get("engine") or spec.get("quality") or "eevee").lower()
    res_tier = str(payload.get("resolution") or spec.get("resolution") or "720p")
    width, height = _resolution_for_aspect(aspect, res_tier)

    job_dir = JOBS_ROOT / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    with _GPU_JOB_LOCK:
        try:
            _cleanup_old_jobs()
            _release_sibling_vram()
            _materialize_job_glbs(job_dir, payload, scenes)
            with _JOBS_LOCK:
                job = _JOBS[job_id]
                job["status"] = "running"
                eng_name = "Cycles GPU 光追" if render_engine == "cycles" else "EEVEE Next 精渲"
                job["stage"] = f"RTX 3090 启动 {1 if render_engine == 'cycles' else min(MAX_SCENE_WORKERS, len(scenes))} 路并发 {eng_name}…"

            workers = 1 if render_engine == "cycles" else min(MAX_SCENE_WORKERS, max(1, len(scenes)))
            with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
                futs = [
                    pool.submit(
                        _render_single_scene,
                        job_id,
                        job_dir,
                        idx,
                        sc,
                        width,
                        height,
                        fps,
                        samples,
                        idx == 0,
                        render_engine,
                    )
                    for idx, sc in enumerate(scenes)
                ]
                for fut in futs:
                    fut.result()

            with _JOBS_LOCK:
                job = _JOBS[job_id]
                job["status"] = "succeeded"
                job["progress"] = 100
                job["stage"] = "Blender GPU 精渲完成"
                job["finished_at"] = time.time()
        except Exception as exc:  # noqa: BLE001
            with _JOBS_LOCK:
                job = _JOBS[job_id]
                job["status"] = "failed"
                job["error"] = str(exc)
                job["stage"] = "Blender 渲染失败"
                job["finished_at"] = time.time()


class BlenderHandler(BaseHTTPRequestHandler):
    """轻量多线程 HTTP 处理器：健康检查、提交任务、轮询状态、流式回传各幕 MP4 与封面。"""

    def log_message(self, fmt: str, *args: Any) -> None:
        print(f"[blender-gpu] {self.address_string()} - {fmt % args}", flush=True)

    def _send_json(self, code: int, data: dict[str, Any]) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _send_file(self, path: Path, content_type: str) -> None:
        if not path.exists():
            self._send_json(HTTPStatus.NOT_FOUND, {"detail": "文件不存在"})
            return
        size = path.stat().st_size
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(size))
        self.end_headers()
        with path.open("rb") as fh:
            shutil.copyfileobj(fh, self.wfile, length=256 * 1024)

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0].rstrip("/")
        if path == "/health":
            with _JOBS_LOCK:
                active = sum(1 for j in _JOBS.values() if j["status"] in ("queued", "running"))
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "service": "blender_eevee_gpu",
                    "port": PORT,
                    "blender_exists": os.path.exists(BLENDER_BIN),
                    "max_scene_workers": MAX_SCENE_WORKERS,
                    "active_jobs": active,
                },
            )
            return

        if not self._check_auth():
            return
        parts = [p for p in path.split("/") if p]
        if len(parts) == 2 and parts[0] == "jobs":
            job_id = parts[1]
            if not _JOB_ID_RE.match(job_id):
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法任务编号"})
                return
            with _JOBS_LOCK:
                job = _JOBS.get(job_id)
                if job is None:
                    self._send_json(HTTPStatus.NOT_FOUND, {"detail": "任务不存在"})
                    return
                snap = {k: v for k, v in job.items() if k != "scene_progress"}
            self._send_json(HTTPStatus.OK, snap)
            return

        if len(parts) == 3 and parts[0] == "jobs" and parts[2] == "cover":
            if not _JOB_ID_RE.match(parts[1]):
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法任务编号"})
                return
            target = (JOBS_ROOT / parts[1] / "cover.png").resolve()
            if not target.is_relative_to(JOBS_ROOT.resolve()):
                self._send_json(HTTPStatus.FORBIDDEN, {"detail": "禁止访问"})
                return
            self._send_file(target, "image/png")
            return

        if len(parts) == 4 and parts[0] == "jobs" and parts[2] == "clip":
            if not _JOB_ID_RE.match(parts[1]):
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法任务编号"})
                return
            try:
                idx = int(parts[3])
            except ValueError:
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法幕序号"})
                return
            if idx < 0 or idx > 99:
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法幕序号"})
                return
            target = (JOBS_ROOT / parts[1] / f"scene_{idx:02d}.mp4").resolve()
            if not target.is_relative_to(JOBS_ROOT.resolve()):
                self._send_json(HTTPStatus.FORBIDDEN, {"detail": "禁止访问"})
                return
            self._send_file(target, "video/mp4")
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"detail": "未知路径"})

    def _check_auth(self) -> bool:
        if not API_KEY:
            if ALLOW_UNAUTH:
                return True
            self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"detail": "BLENDER_API_KEY 未配置，拒绝未鉴权访问"})
            return False
        got = str(self.headers.get("Authorization") or "")
        if hmac.compare_digest(got, f"Bearer {API_KEY}"):
            return True
        self._send_json(HTTPStatus.UNAUTHORIZED, {"detail": "Unauthorized"})
        return False

    def do_POST(self) -> None:
        if not self._check_auth():
            return
        path = self.path.split("?", 1)[0].rstrip("/")
        if path == "/convert-blend":
            self._handle_convert_blend()
            return
        if path == "/render-still":
            self._handle_render_still()
            return
        if path != "/jobs":
            self._send_json(HTTPStatus.NOT_FOUND, {"detail": "未知路径"})
            return
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0 or length > 60 * 1024 * 1024:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "请求体为空或超过 60MB 上限"})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "无效 JSON"})
            return

        scenes = (payload.get("spec") or {}).get("scenes") or []
        if not isinstance(scenes, list) or not scenes:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "spec.scenes 不能为空"})
            return

        job_id = uuid.uuid4().hex[:12]
        with _JOBS_LOCK:
            _JOBS[job_id] = {
                "job_id": job_id,
                "status": "queued",
                "progress": 1,
                "stage": "已进入 RTX 3090 渲染队列…",
                "scene_count": len(scenes),
                "scenes_done": 0,
                "has_cover": False,
                "error": "",
                "created_at": time.time(),
                "finished_at": None,
                "scene_progress": [0.0] * len(scenes),
            }

        t = threading.Thread(target=_run_job, args=(job_id, payload), daemon=True)
        t.start()
        self._send_json(
            HTTPStatus.ACCEPTED,
            {"job_id": job_id, "status": "queued", "scene_count": len(scenes)},
        )

    def _handle_convert_blend(self) -> None:
        """接收 .blend 原始字节流，调用 Blender 4.5 转换为 Three.js 可用的标准 PBR .glb。"""
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0 or length > 50 * 1024 * 1024:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": ".blend 文件为空或超过 50MB 上限"})
            return
        work = JOBS_ROOT / f"conv_{uuid.uuid4().hex[:10]}"
        work.mkdir(parents=True, exist_ok=True)
        src_blend = work / "input.blend"
        out_glb = work / "output.glb"
        try:
            src_blend.write_bytes(self.rfile.read(length))
            proc = subprocess.run(
                [BLENDER_BIN, "-b", "--factory-startup", "--disable-autoexec", str(src_blend), "--python", str(EXPORT_GLB_SCRIPT), "--", "--out", str(out_glb)],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="ignore",
                timeout=90,
            )
            if proc.returncode != 0 or not out_glb.exists():
                tail = (proc.stdout or "").strip()[-400:]
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"detail": f"Blender 转换 GLB 失败：{tail}"})
                return
            self._send_file(out_glb, "model/gltf-binary")
        except subprocess.TimeoutExpired:
            self._send_json(HTTPStatus.GATEWAY_TIMEOUT, {"detail": "Blender 转换超时（>90s），请精简模型面数后重试"})
        finally:
            shutil.rmtree(work, ignore_errors=True)

    def _handle_render_still(self) -> None:
        """同步渲染单帧电影级 PNG 静帧（支持 Cycles GPU 光追 / EEVEE Next，供快速定妆与漫剧首帧参考）。"""
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0 or length > 40 * 1024 * 1024:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "请求体为空或超过 40MB 上限"})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "无效 JSON"})
            return

        scene_spec = payload.get("scene") or {}
        if not isinstance(scene_spec, dict) or not scene_spec:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "scene 不能为空"})
            return
        aspect = str(payload.get("aspect") or "16:9")
        res_tier = str(payload.get("resolution") or "720p")
        width, height = _resolution_for_aspect(aspect, res_tier)
        engine = "cycles" if str(payload.get("engine") or payload.get("quality") or "cycles").lower() == "cycles" else "eevee"
        samples = max(16, min(128, int(payload.get("samples") or (64 if engine == "cycles" else 24))))

        work = JOBS_ROOT / f"still_{uuid.uuid4().hex[:10]}"
        work.mkdir(parents=True, exist_ok=True)
        # 若调用方随 actor 附带 glb_base64（如刚由 Hunyuan3D-2 生成的高模），落盘到临时目录并注入 glbLocalPath
        actors = (scene_spec.get("config") or {}).get("actors")
        if isinstance(actors, list):
            for idx, actor in enumerate(actors):
                if not isinstance(actor, dict):
                    continue
                actor.pop("glbLocalPath", None)
                b64 = str(actor.pop("glb_base64", "") or "").strip()
                if b64:
                    glb_file = work / f"actor_{idx}.glb"
                    glb_file.write_bytes(base64.b64decode(b64))
                    actor["glbLocalPath"] = str(glb_file)

        scene_json = work / "scene.json"
        out_png = work / "still.png"
        out_dummy = work / "dummy.mp4"
        try:
            scene_json.write_text(json.dumps(scene_spec, ensure_ascii=False, indent=2), encoding="utf-8")
            with _GPU_JOB_LOCK:
                if engine == "cycles":
                    _release_sibling_vram()
                proc = subprocess.run(
                    [
                        BLENDER_BIN,
                        "-b",
                        "--factory-startup",
                        "--disable-autoexec",
                        "--python",
                        str(RENDER_SCRIPT),
                        "--",
                        "--scene-json",
                        str(scene_json),
                        "--width",
                        str(width),
                        "--height",
                        str(height),
                        "--fps",
                        "24",
                        "--samples",
                        str(samples),
                        "--engine",
                        engine,
                        "--out",
                        str(out_dummy),
                        "--cover",
                        str(out_png),
                        "--still-only",
                    ],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    encoding="utf-8",
                    errors="ignore",
                    timeout=180,
                )
            if proc.returncode != 0 or not out_png.exists():
                tail = (proc.stdout or "").strip()[-400:]
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"detail": f"Blender 静帧渲染失败：{tail}"})
                return
            self._send_file(out_png, "image/png")
        except subprocess.TimeoutExpired:
            self._send_json(HTTPStatus.GATEWAY_TIMEOUT, {"detail": "Blender 静帧渲染超时"})
        finally:
            shutil.rmtree(work, ignore_errors=True)


def main() -> None:
    JOBS_ROOT.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer((HOST, PORT), BlenderHandler)
    print(f"[blender-gpu] listening on http://{HOST}:{PORT} (workers={MAX_SCENE_WORKERS})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
