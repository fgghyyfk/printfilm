"""Three.js Headless WebGL 渲染客户端（支持 Sidecar HTTP / 本机 Node CLI / Mock 降级）。"""
from __future__ import annotations

import asyncio
import json
import logging
import shutil
import time
from pathlib import Path
from typing import Any
from uuid import uuid4

import httpx
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import AsyncSessionLocal
from app.models import Project, ProjectStatus
from app.services import storage
from app.services.progress import publish_progress
from app.services.threejs.schema import assemble_runtime_spec

logger = logging.getLogger(__name__)

_REPO_ROOT = Path(__file__).resolve().parents[4]
_RENDERER_SCRIPT = _REPO_ROOT / "renderer" / "scripts" / "render.mjs"


def resolve_render_dimensions(ratio: str, resolution_mode: str) -> tuple[int, int]:
    """根据画幅（9:16 / 16:9）与清晰度档位（preview / hd）确定渲染宽高。"""
    hd = (resolution_mode or "preview").strip().lower() == "hd"
    if (ratio or "9:16").strip() == "16:9":
        return (1920, 1080) if hd else (1280, 720)
    return (1080, 1920) if hd else (720, 1280)


def _headers() -> dict[str, str]:
    key = (get_settings().threejs_renderer_api_key or "").strip()
    return {"Authorization": f"Bearer {key}"} if key else {}


async def _run_http_render(
    project_id: int,
    *,
    spec_path: Path,
    features_path: Path | None,
    audio_path: Path | None,
    out_mp4: Path | None,
    preview_dir: Path | None,
    aspect: str,
    width: int,
    height: int,
    fps: int,
    thumbnails_only: bool = False,
) -> dict[str, Any]:
    """提交给独立 threejs-renderer HTTP Sidecar 并轮询进度。"""
    from app.services.pipeline import PipelineCancelled, _ensure_not_cancelled

    s = get_settings()
    base = s.threejs_renderer_url.strip().rstrip("/")
    payload: dict[str, Any] = {
        "spec_path": str(spec_path),
        "aspect": aspect,
        "width": width,
        "height": height,
        "fps": fps,
        "thumbnails_only": thumbnails_only,
    }
    if features_path and features_path.exists():
        payload["features_path"] = str(features_path)
    if audio_path and audio_path.exists():
        payload["audio_path"] = str(audio_path)
    if out_mp4:
        payload["out_mp4"] = str(out_mp4)
    if preview_dir:
        payload["preview_dir"] = str(preview_dir)

    timeout = httpx.Timeout(connect=10.0, read=60.0, write=30.0, pool=15.0)
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(f"{base}/v1/render-jobs", json=payload, headers=_headers())
        if resp.status_code >= 400:
            raise RuntimeError(f"3D 渲染服务提交失败（HTTP {resp.status_code}）：{resp.text[:240]}")
        job = resp.json()
        job_id = str(job["id"])

        deadline = time.monotonic() + float(s.threejs_render_timeout or 900.0)
        interval = max(1.0, float(s.threejs_render_poll_interval or 3.0))
        while True:
            try:
                await _ensure_not_cancelled(project_id)
            except PipelineCancelled:
                await client.delete(f"{base}/v1/render-jobs/{job_id}", headers=_headers())
                raise

            st_resp = await client.get(f"{base}/v1/render-jobs/{job_id}", headers=_headers())
            if st_resp.status_code >= 400:
                raise RuntimeError(f"3D 渲染进度查询失败（HTTP {st_resp.status_code}）")
            st = st_resp.json()
            status = str(st.get("status") or "running")
            if not thumbnails_only:
                pct = 62 + int(34 * min(100, max(0, int(st.get("progress") or 0))) / 100)
                await publish_progress(
                    project_id,
                    {
                        "event": "progress",
                        "stage": "COMPOSING",
                        "percent": pct,
                        "message": str(st.get("message") or "正在渲染 3D 科普视频…"),
                    },
                )
            if status == "succeeded":
                return st
            if status in {"failed", "cancelled"}:
                raise RuntimeError(f"3D 渲染失败：{st.get('error') or '未知错误'}")
            if time.monotonic() > deadline:
                await client.delete(f"{base}/v1/render-jobs/{job_id}", headers=_headers())
                raise TimeoutError("3D 渲染超时，请稍后重试")
            await asyncio.sleep(interval)


async def _run_local_node_render(
    project_id: int,
    *,
    spec_path: Path,
    features_path: Path | None,
    audio_path: Path | None,
    out_mp4: Path | None,
    preview_dir: Path | None,
    aspect: str,
    width: int,
    height: int,
    fps: int,
    thumbnails_only: bool = False,
) -> None:
    """本地开发模式：直接调用本机 node renderer/scripts/render.mjs。"""
    from app.services.pipeline import PipelineCancelled, _ensure_not_cancelled

    node_bin = shutil.which("node")
    if not node_bin or not _RENDERER_SCRIPT.is_file():
        raise RuntimeError("未配置 THREEJS_RENDERER_URL 且本机未找到 Node / renderer/scripts/render.mjs")

    cmd = [
        node_bin,
        str(_RENDERER_SCRIPT),
        "--spec", str(spec_path),
        "--aspect", aspect,
        "--width", str(width),
        "--height", str(height),
        "--fps", str(fps),
        "--static-root", str(storage.STATIC_ROOT),
    ]
    if features_path and features_path.exists():
        cmd.extend(["--features", str(features_path)])
    if audio_path and audio_path.exists():
        cmd.extend(["--audio", str(audio_path)])
    if preview_dir:
        cmd.extend(["--preview-dir", str(preview_dir)])
    if thumbnails_only:
        cmd.append("--thumbnails-only")
    elif out_mp4:
        cmd.extend(["--out", str(out_mp4)])

    proc = await asyncio.create_subprocess_exec(
        *cmd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stderr_lines: list[str] = []

    async def _read_stderr() -> None:
        assert proc.stderr is not None
        while True:
            line = await proc.stderr.readline()
            if not line:
                break
            stderr_lines.append(line.decode(errors="ignore"))
            if len(stderr_lines) > 40:
                stderr_lines.pop(0)

    stderr_task = asyncio.create_task(_read_stderr())
    try:
        assert proc.stdout is not None
        while True:
            try:
                await _ensure_not_cancelled(project_id)
            except PipelineCancelled:
                proc.terminate()
                raise
            line = await proc.stdout.readline()
            if not line:
                break
            text = line.decode(errors="ignore").strip()
            if text.startswith("PROGRESS_JSON:") and not thumbnails_only:
                try:
                    p = json.loads(text[len("PROGRESS_JSON:") :])
                    pct = 62 + int(34 * min(100, max(0, int(p.get("percent") or 0))) / 100)
                    await publish_progress(
                        project_id,
                        {
                            "event": "progress",
                            "stage": "COMPOSING",
                            "percent": pct,
                            "message": f"3D 渲染中：第 {p.get('frame', 0)}/{p.get('total', 0)} 帧（{p.get('percent', 0)}%）",
                        },
                    )
                except Exception:  # noqa: BLE001
                    pass
        rc = await proc.wait()
        await stderr_task
        if rc != 0:
            raise RuntimeError(f"本机 3D 渲染失败（exit {rc}）：{''.join(stderr_lines)[-300:]}")
    except BaseException:
        if proc.returncode is None:
            proc.terminate()
        stderr_task.cancel()
        raise


async def _mock_render_mp4(out_mp4: Path, audio_path: Path | None, width: int, height: int, duration: float) -> None:
    """ARK_MOCK 且无 Chrome 渲染环境时的 FFmpeg 模拟视频兜底。"""
    ffmpeg = shutil.which(get_settings().ffmpeg_path) or shutil.which("ffmpeg") or "ffmpeg"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        ffmpeg, "-y", "-v", "error",
        "-f", "lavfi", "-i", f"color=c=0x071326:s={width}x{height}:d={max(1.0, duration):.2f}",
    ]
    if audio_path and audio_path.exists():
        cmd.extend(["-i", str(audio_path), "-c:a", "aac", "-shortest"])
    cmd.extend(["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "24", "-movflags", "+faststart", str(out_mp4)])
    proc = await asyncio.create_subprocess_exec(*cmd, stderr=asyncio.subprocess.PIPE)
    _, err = await proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"模拟 3D 成片失败：{err.decode(errors='ignore')[-200:]}")


async def render_threejs_thumbnails(project_id: int, runtime_spec: dict[str, Any], features_path: Path | None) -> list[str]:
    """为每幕渲染 1 张代表封面图，写入 storage 并返回 URL 列表。"""
    s = get_settings()
    if s.ark_mock and not (s.threejs_renderer_url or "").strip():
        return []
    work_dir = storage.project_dir(project_id) / "threejs_render"
    work_dir.mkdir(parents=True, exist_ok=True)
    spec_path = work_dir / "thumb_spec.json"
    spec_path.write_text(json.dumps(runtime_spec, ensure_ascii=False), encoding="utf-8")
    preview_dir = work_dir / f"thumbs_{uuid4().hex[:8]}"
    preview_dir.mkdir(parents=True, exist_ok=True)
    aspect = str(runtime_spec.get("aspect") or "9:16")
    width, height = resolve_render_dimensions(aspect, "preview")

    if (s.threejs_renderer_url or "").strip():
        await _run_http_render(
            project_id,
            spec_path=spec_path,
            features_path=features_path,
            audio_path=None,
            out_mp4=None,
            preview_dir=preview_dir,
            aspect=aspect,
            width=width,
            height=height,
            fps=int(runtime_spec.get("fps") or 30),
            thumbnails_only=True,
        )
    else:
        await _run_local_node_render(
            project_id,
            spec_path=spec_path,
            features_path=features_path,
            audio_path=None,
            out_mp4=None,
            preview_dir=preview_dir,
            aspect=aspect,
            width=width,
            height=height,
            fps=int(runtime_spec.get("fps") or 30),
            thumbnails_only=True,
        )
    files = sorted(preview_dir.glob("scene_*.jpg"))
    return [storage.publish_local(f) for f in files]


async def compose_threejs_video(project_id: int) -> None:
    """Three.js 科普底座 compose 阶段：拼装最新 Spec 并渲染成最终 MP4。"""
    from app.services.pipeline import _ensure_not_cancelled, _set_status

    await _ensure_not_cancelled(project_id)
    await _set_status(project_id, ProjectStatus.COMPOSING, 60, "COMPOSING")

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.shots), selectinload(Project.template))
            )
        ).scalar_one()
        runtime_spec = assemble_runtime_spec(project, list(project.shots))
        pspec = dict(project.threejs_spec or {})
        res_mode = project.resolution_mode or "preview"
        master_url = str(pspec.get("master_audio_url") or "")
        features_url = str(pspec.get("audio_features_url") or "")

    pdir = storage.project_dir(project_id)
    render_dir = pdir / "threejs_render"
    render_dir.mkdir(parents=True, exist_ok=True)
    spec_path = render_dir / "synced_spec.json"
    spec_path.write_text(json.dumps(runtime_spec, ensure_ascii=False, indent=2), encoding="utf-8")

    audio_path = storage.local_path_from_url(master_url) if master_url else None
    if master_url.startswith("http") and (not audio_path or not audio_path.exists()):
        audio_path = await storage.ensure_local_media(master_url, render_dir / "master_48k.wav")
    features_path = storage.local_path_from_url(features_url) if features_url else None
    if features_url.startswith("http") and (not features_path or not features_path.exists()):
        features_path = await storage.ensure_local_media(features_url, render_dir / "audio_features.json")

    out_mp4 = pdir / "kepu" / uuid4().hex / "final.mp4"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    preview_dir = render_dir / f"previews_{uuid4().hex[:8]}"
    aspect = str(runtime_spec.get("aspect") or "9:16")
    width, height = resolve_render_dimensions(aspect, res_mode)
    fps = int(runtime_spec.get("fps") or 30)
    total_duration = float(runtime_spec.get("total_duration") or 10.0)

    s = get_settings()
    if (s.threejs_renderer_url or "").strip():
        await _run_http_render(
            project_id,
            spec_path=spec_path,
            features_path=features_path,
            audio_path=audio_path,
            out_mp4=out_mp4,
            preview_dir=preview_dir,
            aspect=aspect,
            width=width,
            height=height,
            fps=fps,
        )
    elif s.ark_mock and not (_RENDERER_SCRIPT.is_file() and (_REPO_ROOT / "renderer" / "node_modules").exists()):
        await _mock_render_mp4(out_mp4, audio_path, width, height, total_duration)
    else:
        await _run_local_node_render(
            project_id,
            spec_path=spec_path,
            features_path=features_path,
            audio_path=audio_path,
            out_mp4=out_mp4,
            preview_dir=preview_dir,
            aspect=aspect,
            width=width,
            height=height,
            fps=fps,
        )

    if not out_mp4.exists() or out_mp4.stat().st_size < 1000:
        raise RuntimeError("3D 成片文件未生成，请重试")

    final_url = storage.publish_local(out_mp4)
    preview_files = sorted(preview_dir.glob("scene_*.jpg")) if preview_dir.exists() else []
    cover_url = storage.publish_local(preview_files[0]) if preview_files else None

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project).where(Project.id == project_id).options(selectinload(Project.shots))
            )
        ).scalar_one()
        project.final_video_url = final_url
        if cover_url:
            project.cover_url = cover_url
            for idx, shot in enumerate(sorted(project.shots, key=lambda x: x.shot_no)):
                if idx < len(preview_files):
                    shot.image_url = storage.publish_local(preview_files[idx])
        if project.status != ProjectStatus.CANCELLED:
            project.status = ProjectStatus.DONE
            project.progress = 100
            project.error_msg = None
        await db.commit()
