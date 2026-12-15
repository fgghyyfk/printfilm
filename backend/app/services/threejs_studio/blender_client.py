"""Blender 4.5 GPU 精渲客户端：对接 10.10.1.84:8195 EEVEE Next 服务 + 本地 FFmpeg 字幕/配音合成。"""

from __future__ import annotations

import asyncio
import base64
import logging
import os
import re
import time
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

import httpx

from app.config import get_settings
from app.services import storage

logger = logging.getLogger(__name__)

# 已常驻 10.10.1.84 official_glbs 目录的官方全彩高模，无需随 HTTP 重复上传
_PRELOADED_OFFICIAL_GLBS = {
    "tangerine_hippo_hi.glb",
    "boss_bear_hi.glb",
    "colleague_cat_hi.glb",
    "intern_bunny_hi.glb",
}

# 健康检查短期缓存（避免目录接口每次阻塞探活）
_HEALTH_CACHE: tuple[float, dict[str, Any]] = (0.0, {"available": False})
_HEALTH_TTL_SEC = 15.0


def get_blender_renderer_url() -> str:
    """返回配置的 Blender GPU 渲染服务基地址（末尾无斜杠）。"""
    settings = get_settings()
    raw = str(getattr(settings, "blender_renderer_url", "") or os.environ.get("BLENDER_RENDERER_URL", "")).strip()
    return raw.rstrip("/")


async def check_blender_health(*, force: bool = False) -> dict[str, Any]:
    """探测 Blender 4.5 GPU 服务是否在线（带 15 秒结果缓存）。"""
    global _HEALTH_CACHE
    url = get_blender_renderer_url()
    if not url:
        return {"available": False, "reason": "未配置 BLENDER_RENDERER_URL"}

    now = time.monotonic()
    if not force and (now - _HEALTH_CACHE[0]) < _HEALTH_TTL_SEC:
        return dict(_HEALTH_CACHE[1])

    info: dict[str, Any] = {"available": False}
    try:
        async with httpx.AsyncClient(timeout=2.5) as client:
            resp = await client.get(f"{url}/health")
            if resp.status_code == 200:
                data = resp.json()
                info = {
                    "available": bool(data.get("ok") and data.get("blender_exists", True)),
                    "service": data.get("service") or "blender_eevee_gpu",
                    "max_scene_workers": int(data.get("max_scene_workers") or 4),
                    "active_jobs": int(data.get("active_jobs") or 0),
                }
    except Exception as exc:  # noqa: BLE001
        logger.debug("Blender GPU health check skipped/failed: %s", exc)
        info = {"available": False, "reason": "GPU 渲染节点离线"}

    _HEALTH_CACHE = (now, info)
    return dict(info)


def _blender_auth_headers() -> dict[str, str]:
    key = (get_settings().blender_renderer_api_key or "").strip()
    return {"Authorization": f"Bearer {key}"} if key else {}


async def convert_blend_to_glb(blend_bytes: bytes) -> bytes:
    """将用户上传的 .blend 工程发往 Blender GPU 节点，在线转换为 Three.js 可用的 .glb。"""
    base_url = get_blender_renderer_url()
    if not base_url:
        raise RuntimeError("未配置 Blender GPU 节点，暂无法在线转换 .blend 文件，请直接上传 .glb")
    headers = {"Content-Type": "application/octet-stream", **_blender_auth_headers()}
    async with httpx.AsyncClient(timeout=httpx.Timeout(connect=10.0, read=100.0, write=60.0, pool=10.0)) as client:
        resp = await client.post(
            f"{base_url}/convert-blend",
            content=blend_bytes,
            headers=headers,
        )
        if resp.status_code != 200:
            try:
                detail = resp.json().get("detail") or resp.text[:200]
            except Exception:
                detail = resp.text[:200]
            raise RuntimeError(f"Blender 在线转换 .glb 失败：{detail}")
        return resp.content


def _ass_timestamp(sec: float) -> str:
    """将秒数转为 ASS 时间码 H:MM:SS.cs。"""
    s = max(0.0, float(sec))
    h = int(s // 3600)
    m = int((s % 3600) // 60)
    rem = s % 60.0
    cs = int(round((rem - int(rem)) * 100))
    sec_int = int(rem)
    if cs >= 100:
        sec_int += 1
        cs = 0
    return f"{h}:{m:02d}:{sec_int:02d}.{cs:02d}"


def _format_ass_highlight(raw_text: str) -> str:
    """把 [[关键词]] 渲染为金黄加粗高亮（ASS 颜色为 BGR：00E6FF 对应明黄）。"""
    escaped = (raw_text or "").replace("\\", "\\\\").replace("{", "（").replace("}", "）").replace("\n", "\\N")
    return re.sub(
        r"\[\[([^\[\]]{1,24})\]\]",
        lambda m: f"{{\\c&H00E6FF&\\b1}}{m.group(1)}{{\\r}}",
        escaped,
    )


def build_ass_subtitles(synced_spec: dict[str, Any], aspect: str, ass_path: Path) -> Path:
    """生成带顶部章节标题 + 底部高亮字幕条的 ASS 字幕文件（Noto Sans CJK SC）。"""
    portrait = str(aspect).strip() == "9:16"
    play_x, play_y = (720, 1280) if portrait else (1280, 720)
    sub_size = 34 if portrait else 36
    title_size = 30 if portrait else 32
    margin_v_sub = 130 if portrait else 54
    margin_v_title = 72 if portrait else 34

    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        f"PlayResX: {play_x}\n"
        f"PlayResY: {play_y}\n"
        "WrapStyle: 1\n"
        "ScaledBorderAndShadow: yes\n\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Sub,Noto Sans CJK SC,{sub_size},&H00FFFFFF,&H0000E6FF,&H00181818,&H96000000,"
        f"-1,0,0,0,100,100,0,0,3,2.5,0,2,42,42,{margin_v_sub},1\n"
        f"Style: Title,Noto Sans CJK SC,{title_size},&H00F8FAFC,&H0000E6FF,&H000F172A,&HA80F172A,"
        f"-1,0,0,0,100,100,0,0,3,2.0,0,8,48,48,{margin_v_title},1\n\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )

    events: list[str] = []
    cursor = 0.0
    for sc in synced_spec.get("scenes") or []:
        dur = max(2.0, float(sc.get("duration") or 6.0))
        scene_start = float(sc["start"]) if sc.get("start") is not None else cursor
        scene_end = scene_start + dur

        step_label = str(sc.get("stepLabel") or "").strip()
        title = str(sc.get("title") or "").strip()
        banner = f"{step_label} · {title}" if (step_label and title) else (title or step_label)
        if banner:
            events.append(
                f"Dialogue: 0,{_ass_timestamp(scene_start)},{_ass_timestamp(scene_end)},"
                f"Title,,0,0,0,,{_format_ass_highlight(banner)}"
            )

        subs = sc.get("subtitles") or []
        if subs:
            slot = dur / len(subs)
            for idx, item in enumerate(subs):
                if isinstance(item, str):
                    txt, s0, s1 = item, scene_start + idx * slot, scene_start + (idx + 1) * slot
                else:
                    txt = str((item or {}).get("text") or "").strip()
                    rel_s = item.get("start")
                    rel_e = item.get("end")
                    s0 = scene_start + float(rel_s) if rel_s is not None else scene_start + idx * slot
                    s1 = scene_start + float(rel_e) if rel_e is not None else scene_start + (idx + 1) * slot
                if txt and s1 > s0 + 0.05:
                    events.append(
                        f"Dialogue: 1,{_ass_timestamp(s0)},{_ass_timestamp(min(s1, scene_end))},"
                        f"Sub,,0,0,0,,{_format_ass_highlight(txt)}"
                    )
        cursor = scene_end

    ass_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    return ass_path


async def _run_ffmpeg(cmd: list[str], cwd: Path) -> None:
    proc = await asyncio.create_subprocess_exec(
        *cmd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        cwd=str(cwd),
    )
    _, stderr = await proc.communicate()
    if proc.returncode != 0:
        tail = stderr.decode("utf-8", errors="ignore").strip()[-500:]
        raise RuntimeError(f"FFmpeg 合成 Blender 成片失败：{tail}")


def _collect_custom_glb_assets(synced_spec: dict[str, Any]) -> dict[str, str]:
    """收集剧本中用户自定义上传或图生 3D 新生成的本地 .glb（去重 base64 编码），透传给 RTX 3090 Blender 节点。"""
    assets: dict[str, str] = {}
    static_root = storage.STATIC_ROOT.resolve()
    total_bytes = 0
    for sc in synced_spec.get("scenes") or []:
        actors = (sc.get("config") or {}).get("actors")
        if not isinstance(actors, list):
            continue
        for actor in actors:
            if not isinstance(actor, dict):
                continue
            url = str(actor.get("glbUrl") or "").strip()
            if not url or url in assets or not url.startswith("/static/"):
                continue
            if Path(url).name in _PRELOADED_OFFICIAL_GLBS:
                continue
            rel = url[len("/static/"):].lstrip("/")
            cand = (static_root / rel).resolve()
            if not cand.is_relative_to(static_root) or not cand.is_file() or cand.suffix.lower() != ".glb":
                continue
            raw = cand.read_bytes()
            if len(raw) > 15 * 1024 * 1024 or (total_bytes + len(raw)) > 40 * 1024 * 1024:
                continue
            total_bytes += len(raw)
            assets[url] = base64.b64encode(raw).decode("ascii")
    return assets


async def render_with_blender_gpu(
    synced_spec: dict[str, Any],
    work_dir: Path,
    *,
    master_wav: Path | None,
    out_mp4: Path,
    cover_jpg: Path,
    progress_cb: Callable[[int, str], Awaitable[None]],
    quality: str = "eevee",
) -> None:
    """调用 10.10.1.84 Blender GPU 服务渲染各幕（支持 EEVEE Next 与 Cycles 光追），再用本地 FFmpeg 合成字幕与音轨。"""
    base_url = get_blender_renderer_url()
    if not base_url:
        raise RuntimeError("未配置 Blender GPU 渲染节点（BLENDER_RENDERER_URL）")

    settings = get_settings()
    is_cycles = str(quality or "").strip().lower() == "cycles"
    timeout_sec = max(
        600.0 if is_cycles else 180.0,
        float(getattr(settings, "threejs_render_timeout", 900.0) or 900.0),
    )
    poll_interval = max(1.5, float(getattr(settings, "threejs_render_poll_interval", 3.0) or 3.0))
    scenes = synced_spec.get("scenes") or []
    aspect = str(synced_spec.get("aspect") or "9:16")
    fps = int(synced_spec.get("fps") or 30)
    samples = 32 if is_cycles else 24
    mode_label = "Cycles GPU 光追" if is_cycles else "EEVEE Next 精渲"
    glb_assets = _collect_custom_glb_assets(synced_spec)

    await progress_cb(30, f"正在向 Blender 节点提交 {mode_label} 任务…")
    async with httpx.AsyncClient(
        timeout=httpx.Timeout(connect=10.0, read=60.0, write=90.0, pool=10.0),
        headers=_blender_auth_headers(),
    ) as client:
        try:
            job_body: dict[str, Any] = {
                "spec": synced_spec,
                "aspect": aspect,
                "fps": fps,
                "samples": samples,
                "quality": "cycles" if is_cycles else "eevee",
                "resolution": str(synced_spec.get("resolution") or ("1080p" if is_cycles else "720p")),
            }
            if glb_assets:
                job_body["glb_assets"] = glb_assets
            submit_resp = await client.post(
                f"{base_url}/jobs",
                json=job_body,
            )
            submit_resp.raise_for_status()
            job_id = str(submit_resp.json()["job_id"])
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"连接 Blender GPU 渲染节点失败：{exc}") from exc

        deadline = time.monotonic() + timeout_sec
        last_pct = 30
        job_state: dict[str, Any] = {}
        while time.monotonic() < deadline:
            await asyncio.sleep(poll_interval)
            st_resp = await client.get(f"{base_url}/jobs/{job_id}")
            st_resp.raise_for_status()
            job_state = st_resp.json()
            status = str(job_state.get("status") or "")
            raw_pct = int(job_state.get("progress") or 0)
            mapped = max(last_pct, 32 + int(raw_pct * 0.52))
            last_pct = min(84, mapped)
            stage = str(job_state.get("stage") or f"RTX 3090 Blender 精渲中 ({raw_pct}%)…")
            await progress_cb(last_pct, stage)
            if status == "succeeded":
                break
            if status == "failed":
                raise RuntimeError(str(job_state.get("error") or "Blender GPU 渲染失败"))
        else:
            raise RuntimeError("Blender GPU 渲染超时，请稍后重试或减少幕数")

        await progress_cb(86, "正在拉取各幕电影级高清片段…")
        clips_dir = work_dir / "blender_clips"
        clips_dir.mkdir(parents=True, exist_ok=True)
        clip_paths: list[Path] = []
        for idx in range(len(scenes)):
            clip_path = clips_dir / f"scene_{idx:02d}.mp4"
            async with client.stream("GET", f"{base_url}/jobs/{job_id}/clip/{idx}") as resp:
                resp.raise_for_status()
                with clip_path.open("wb") as fh:
                    async for chunk in resp.aiter_bytes(256 * 1024):
                        fh.write(chunk)
            clip_paths.append(clip_path)

        if job_state.get("has_cover"):
            cover_png = clips_dir / "cover.png"
            cov_resp = await client.get(f"{base_url}/jobs/{job_id}/cover")
            if cov_resp.status_code == 200:
                cover_png.write_bytes(cov_resp.content)
                await _run_ffmpeg(
                    ["ffmpeg", "-y", "-i", str(cover_png), "-q:v", "2", str(cover_jpg)],
                    cwd=work_dir,
                )

    await progress_cb(92, "正在烧录高亮字幕并混音老师配音与 BGM…")
    concat_file = clips_dir / "concat.txt"
    concat_file.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in clip_paths) + "\n",
        encoding="utf-8",
    )
    ass_path = build_ass_subtitles(synced_spec, aspect, work_dir / "overlay.ass")

    # FFmpeg concat + 烧录 ASS 字幕（若宿主 FFmpeg 未编译 libass 则自动降级为无字幕纯音画合成，不中断出片）
    def _build_mux_cmd(with_ass: bool) -> list[str]:
        cmd = ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file)]
        if master_wav and master_wav.exists():
            cmd.extend(["-i", str(master_wav)])
        if with_ass:
            cmd.extend(["-vf", f"ass={ass_path.name}"])
        cmd.extend(["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(fps)])
        if master_wav and master_wav.exists():
            cmd.extend(["-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "192k", "-shortest"])
        cmd.extend(["-movflags", "+faststart", str(out_mp4)])
        return cmd

    try:
        await _run_ffmpeg(_build_mux_cmd(with_ass=True), cwd=work_dir)
    except RuntimeError as exc:
        if "No such filter" in str(exc) or "Error parsing filterchain" in str(exc):
            logger.warning("FFmpeg libass filter unavailable, retrying clean audio/video mux without ASS: %s", exc)
            await _run_ffmpeg(_build_mux_cmd(with_ass=False), cwd=work_dir)
        else:
            raise
    if not out_mp4.exists():
        raise RuntimeError("Blender 电影级成片合成后未生成 MP4 文件")
