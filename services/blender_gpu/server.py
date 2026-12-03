"""Blender 4.5 LTS 常驻 GPU 渲染微服务（零第三方依赖，纯标准库 HTTP + 多幕并发线程池）。

部署于 10.10.1.84:8195（RTX 3090 24GB），接收映创主站同步好时长的 JSON 剧本，
并行调用多个 headless Blender EEVEE Next 进程渲染各幕高清无声 MP4 + 首幕封面图，
由映创主站拉回后用 FFmpeg 叠加老师配音、课堂 BGM 与高亮 ASS 字幕条。
"""

from __future__ import annotations

import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import threading
import time
import uuid
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

HOST = os.environ.get("BLENDER_SERVICE_HOST", "0.0.0.0")
PORT = int(os.environ.get("BLENDER_SERVICE_PORT", "8205"))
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


def _resolution_for_aspect(aspect: str) -> tuple[int, int]:
    return (720, 1280) if str(aspect).strip() == "9:16" else (1280, 720)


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
    samples = max(12, min(64, int(payload.get("samples") or 24)))
    width, height = _resolution_for_aspect(aspect)

    job_dir = JOBS_ROOT / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    with _GPU_JOB_LOCK:
        try:
            _cleanup_old_jobs()
            with _JOBS_LOCK:
                job = _JOBS[job_id]
                job["status"] = "running"
                job["stage"] = f"RTX 3090 启动 {min(MAX_SCENE_WORKERS, len(scenes))} 路并发 EEVEE Next 精渲…"

            workers = min(MAX_SCENE_WORKERS, max(1, len(scenes)))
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

        parts = [p for p in path.split("/") if p]
        if len(parts) == 2 and parts[0] == "jobs":
            job_id = parts[1]
            with _JOBS_LOCK:
                job = _JOBS.get(job_id)
                if job is None:
                    self._send_json(HTTPStatus.NOT_FOUND, {"detail": "任务不存在"})
                    return
                snap = {k: v for k, v in job.items() if k != "scene_progress"}
            self._send_json(HTTPStatus.OK, snap)
            return

        if len(parts) == 3 and parts[0] == "jobs" and parts[2] == "cover":
            self._send_file(JOBS_ROOT / parts[1] / "cover.png", "image/png")
            return

        if len(parts) == 4 and parts[0] == "jobs" and parts[2] == "clip":
            try:
                idx = int(parts[3])
            except ValueError:
                self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "非法幕序号"})
                return
            self._send_file(JOBS_ROOT / parts[1] / f"scene_{idx:02d}.mp4", "video/mp4")
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"detail": "未知路径"})

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0].rstrip("/")
        if path == "/convert-blend":
            self._handle_convert_blend()
            return
        if path != "/jobs":
            self._send_json(HTTPStatus.NOT_FOUND, {"detail": "未知路径"})
            return
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0 or length > 5 * 1024 * 1024:
            self._send_json(HTTPStatus.BAD_REQUEST, {"detail": "请求体为空或过大"})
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
                [BLENDER_BIN, "-b", str(src_blend), "--python", str(EXPORT_GLB_SCRIPT), "--", "--out", str(out_glb)],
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


def main() -> None:
    JOBS_ROOT.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer((HOST, PORT), BlenderHandler)
    print(f"[blender-gpu] listening on http://{HOST}:{PORT} (workers={MAX_SCENE_WORKERS})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
