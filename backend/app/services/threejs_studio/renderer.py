"""Three.js 科普底座任务执行器：音频对齐 + Headless Chrome 渲染 + 成片落盘。"""

from __future__ import annotations

import asyncio
import json
import logging
import os
from pathlib import Path
from typing import Any
from uuid import uuid4

from app.database import AsyncSessionLocal
from app.models_tasks import TaskRun
from app.services import storage
from app.services.threejs_studio.audio_sync import build_threejs_audio_and_sync
from app.services.threejs_studio.billing import (
    normalize_render_engine,
    record_threejs_render_usage,
    spec_total_seconds,
)
from app.services.threejs_studio.blender_client import render_with_blender_gpu
from app.services.threejs_studio.planner import normalize_threejs_spec

logger = logging.getLogger(__name__)

# 限制单机并发 Headless Chrome WebGL 渲染实例数，避免内存与 GPU 过载
_RENDER_SEMAPHORE = asyncio.Semaphore(max(1, int(os.environ.get("THREEJS_MAX_CONCURRENCY", "2"))))
_STUDIO_STATIC_ROOT = storage.STATIC_ROOT / "threejs-studio"
_RENDER_CLI_PATH = Path(__file__).resolve().parent / "render_cli.mjs"


async def _update_task_progress(task_id: int, progress: int, stage: str) -> None:
    """将渲染阶段进度写回 TaskRun.result_payload，供前端轮询展示。"""
    try:
        async with AsyncSessionLocal() as db:
            row = await db.get(TaskRun, int(task_id))
            if row is None:
                return
            current = dict(row.result_payload or {})
            current["progress"] = max(0, min(100, int(progress)))
            current["stage"] = stage
            row.result_payload = current
            await db.commit()
    except Exception:  # noqa: BLE001
        logger.debug("Skip non-fatal progress update for threejs task %s", task_id)


async def render_threejs_task(task: TaskRun) -> dict[str, Any]:
    """执行 Three.js 科普底座完整渲染任务，返回可播放的视频与封面地址。"""
    payload = dict(task.payload or {})
    raw_spec = payload.get("spec")
    if not isinstance(raw_spec, dict):
        raise ValueError("缺少有效的 Three.js 剧本 spec")

    aspect = str(payload.get("aspect") or raw_spec.get("aspect") or "9:16")
    fps = int(payload.get("fps") or raw_spec.get("fps") or 30)
    mascot_mode = payload.get("mascot_mode")
    mascot_image_url = str(payload.get("mascot_image_url") or "")
    voice_id = str(payload.get("voice_id") or "")
    tts_provider = str(payload.get("tts_provider") or "auto")
    bgm_mode = str(payload.get("bgm_mode") or "auto")
    render_engine = normalize_render_engine(payload.get("render_engine"))

    spec = normalize_threejs_spec(
        raw_spec,
        aspect=aspect,
        fps=fps,
        mascot_mode=mascot_mode,
        mascot_image_url=mascot_image_url,
    )

    run_slug = f"t{task.id}_{uuid4().hex[:8]}"
    work_dir = storage.GENERATED_ROOT / "threejs" / run_slug
    work_dir.mkdir(parents=True, exist_ok=True)

    await _update_task_progress(task.id, 10, "正在合成旁白并对齐分镜时间轴…")
    synced_spec, master_wav, features_json = await build_threejs_audio_and_sync(
        spec,
        work_dir,
        voice_id=voice_id,
        tts_provider=tts_provider,
        bgm_mode=bgm_mode,
    )

    synced_spec_path = work_dir / "synced_spec.json"
    synced_spec_path.write_text(json.dumps(synced_spec, ensure_ascii=False, indent=2), encoding="utf-8")

    out_mp4 = work_dir / "final.mp4"
    cover_jpg = work_dir / "cover.jpg"

    if render_engine in ("blender", "blender_cycles"):
        await render_with_blender_gpu(
            synced_spec,
            work_dir,
            master_wav=master_wav,
            out_mp4=out_mp4,
            cover_jpg=cover_jpg,
            progress_cb=lambda pct, msg: _update_task_progress(task.id, pct, msg),
            quality="cycles" if render_engine == "blender_cycles" else "eevee",
        )
    else:
        await _update_task_progress(task.id, 28, "等待 WebGL 渲染引擎就绪…")
        async with _RENDER_SEMAPHORE:
            await _update_task_progress(task.id, 32, "正在逐帧渲染 Three.js 3D 画面…")
            cmd = [
                "node",
                str(_RENDER_CLI_PATH),
                "--studio-root",
                str(_STUDIO_STATIC_ROOT),
                "--work-root",
                str(work_dir),
                "--spec",
                str(synced_spec_path),
                "--aspect",
                synced_spec["aspect"],
                "--fps",
                str(synced_spec["fps"]),
                "--out",
                str(out_mp4),
                "--cover",
                str(cover_jpg),
            ]
            if master_wav and master_wav.exists():
                cmd.extend(["--audio", str(master_wav)])
            if features_json and features_json.exists():
                cmd.extend(["--features", str(features_json)])

            proc = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                cwd=str(storage.STATIC_ROOT.parent),
            )

            stderr_lines: list[str] = []

            async def _read_stdout() -> None:
                assert proc.stdout is not None
                async for raw in proc.stdout:
                    line = raw.decode("utf-8", errors="ignore").strip()
                    if line.startswith("PROGRESS:"):
                        try:
                            pct = int(line.split(":", 1)[1])
                            mapped = 32 + int(pct * 0.65)
                            await _update_task_progress(task.id, mapped, f"正在渲染 3D 画面 ({pct}%)…")
                        except ValueError:
                            pass

            async def _read_stderr() -> None:
                assert proc.stderr is not None
                async for raw in proc.stderr:
                    line = raw.decode("utf-8", errors="ignore").strip()
                    if line:
                        stderr_lines.append(line)

            await asyncio.gather(_read_stdout(), _read_stderr())
            ret = await proc.wait()
            if ret != 0 or not out_mp4.exists():
                tail = " | ".join(stderr_lines[-4:])
                raise RuntimeError(f"Three.js 渲染失败（退出码 {ret}）：{tail or '请检查 Chrome 与 Node 环境'}")

    video_url = f"/static/generated/threejs/{run_slug}/final.mp4"
    cover_url = f"/static/generated/threejs/{run_slug}/cover.jpg" if cover_jpg.exists() else None
    spec_url = f"/static/generated/threejs/{run_slug}/synced_spec.json"

    # 成片已落盘：按配音对齐后的真实总时长与渲染档位记账，交由 settle_task 多退少补
    actual_dur = float(synced_spec.get("total_duration") or spec_total_seconds(synced_spec))
    await record_threejs_render_usage(
        task.id,
        int(task.requested_by),
        actual_seconds=actual_dur,
        fps=int(synced_spec["fps"]),
        aspect=str(synced_spec["aspect"]),
        render_engine=render_engine,
    )

    return {
        "ok": True,
        "kind": "video",
        "render_engine": render_engine,
        "progress": 100,
        "stage": (
            "Blender Cycles GPU 光追完成"
            if render_engine == "blender_cycles"
            else ("Blender GPU 精渲完成" if render_engine == "blender" else "渲染完成")
        ),
        "urls": [video_url],
        "video_url": video_url,
        "cover_url": cover_url,
        "preview_url": cover_url,
        "spec_url": spec_url,
        "title": synced_spec.get("series") or "Three.js 科普视频",
        "aspect": synced_spec["aspect"],
        "duration": synced_spec.get("total_duration"),
        "synced_spec": synced_spec,
        "billed_seconds": round(actual_dur, 2),
        "estimated_fen": int(task.billing_estimate_fen or 0),
    }
