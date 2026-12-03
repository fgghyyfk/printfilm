"""Three.js 科普底座音频合成、时间轴对齐、BGM 混音与 32 频段 FFT 特征提取。"""
from __future__ import annotations

import asyncio
import json
import logging
import math
import shutil
import struct
import subprocess
import wave
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import AsyncSessionLocal
from app.models import Project, ProjectStatus, Shot, ShotStatus
from app.services import storage
from app.services.ark import get_ark
from app.services.bgm import resolve_bgm_path
from app.services.ffmpeg_compose import is_near_silent_audio, probe_duration
from app.services.progress import publish_progress
from app.services.threejs.schema import assemble_runtime_spec, strip_markup

logger = logging.getLogger(__name__)


def _ffmpeg_bin() -> str:
    s = get_settings()
    return shutil.which(s.ffmpeg_path) or shutil.which("ffmpeg") or "ffmpeg"


def _run_ffmpeg(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg 音频处理失败：{(proc.stderr or '')[-240:]}")


async def _synthesize_gpu_tts(
    provider: str,
    text: str,
    out_wav: Path,
    *,
    voice_desc: str = "",
    voice_name: str = "lamer_narrator",
    saved_vox_id: str = "",
) -> str:
    """调用 10.10.1.84 GPU TTS（VoxCPM2 / IndexTTS 2.5）；失败抛错由上层回退平台 TTS。"""
    s = get_settings()
    timeout = httpx.Timeout(connect=8.0, read=120.0, write=30.0, pool=15.0)
    if provider == "voxcpm":
        base = (s.threejs_voxcpm_url or "").strip().rstrip("/")
        if not base:
            raise RuntimeError("未配置 THREEJS_VOXCPM_URL")
        async with httpx.AsyncClient(timeout=timeout) as client:
            if saved_vox_id:
                resp = await client.post(
                    f"{base}/v1/tts",
                    data={
                        "text": text,
                        "voice_id": saved_vox_id,
                        "style_prompt": voice_desc,
                        "cfg_value": "2.0",
                        "inference_timesteps": "10",
                        "response_format": "wav",
                    },
                )
            else:
                vox_id = "kepu_studio_host"
                resp = await client.post(
                    f"{base}/v1/voice-design",
                    data={
                        "prompt": voice_desc,
                        "text": text,
                        "save_as_voice": vox_id,
                        "cfg_value": "2.0",
                        "inference_timesteps": "10",
                        "response_format": "wav",
                    },
                )
                saved_vox_id = vox_id
            resp.raise_for_status()
            out_wav.write_bytes(resp.content)
        return saved_vox_id

    base = (s.threejs_indextts_url or "").strip().rstrip("/")
    if not base:
        raise RuntimeError("未配置 THREEJS_INDEXTTS_URL")
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(
            f"{base}/v1/tts",
            data={
                "text": text,
                "voice_id": voice_name or "lamer_narrator",
                "duration_factor": "0.94",
                "upsample_48k": "true",
                "response_format": "wav",
            },
        )
        resp.raise_for_status()
        out_wav.write_bytes(resp.content)
    return saved_vox_id


async def _synthesize_acestep_bgm(duration_sec: float, out_wav: Path, *, bpm: int, caption: str) -> None:
    """调用 10.10.1.84:8194 ACE-Step 1.5 生成无声乐纯器乐 BGM。"""
    s = get_settings()
    base = (s.threejs_acestep_url or "").strip().rstrip("/")
    if not base:
        raise RuntimeError("未配置 THREEJS_ACESTEP_URL")
    timeout = httpx.Timeout(connect=8.0, read=240.0, write=30.0, pool=15.0)
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(
            f"{base}/v1/song",
            data={
                "caption": caption or "modern clean tech documentary background music, minimal inspiring instrumental, no vocals",
                "lyrics": "[Instrumental]",
                "vocal_language": "en",
                "bpm": str(int(bpm or 112)),
                "duration": str(max(25.0, round(duration_sec + 4.0, 1))),
                "inference_steps": "8",
                "instrumental": "true",
            },
        )
        resp.raise_for_status()
        raw = resp.content
        ctype = resp.headers.get("content-type", "")
        tmp_dl = out_wav.with_suffix(".dl.bin")
        if "application/json" in ctype or raw[:1] == b"{":
            info = json.loads(raw.decode("utf-8"))
            audio_url = info.get("download_url") or info.get("audio_url") or info.get("url")
            if not audio_url:
                raise RuntimeError("ACE-Step 未返回音频地址")
            if not str(audio_url).startswith("http"):
                audio_url = f"{base}{audio_url}"
            dl = await client.get(str(audio_url))
            dl.raise_for_status()
            tmp_dl.write_bytes(dl.content)
        else:
            tmp_dl.write_bytes(raw)
    try:
        await asyncio.to_thread(
            _run_ffmpeg,
            [_ffmpeg_bin(), "-y", "-v", "error", "-i", str(tmp_dl), "-ar", "48000", "-ac", "2", str(out_wav)],
        )
    finally:
        tmp_dl.unlink(missing_ok=True)


def _generate_synth_bgm(duration_sec: float, out_wav: Path, *, bpm: float = 112.0) -> None:
    """纯 Python 轻量现代科普电子脉冲垫乐（无外部音频文件时的离线兜底）。"""
    sr = 24000
    n_samples = int((duration_sec + 0.8) * sr)
    beat_sec = 60.0 / max(60.0, bpm)
    chords = [
        (220.0, 261.63, 329.63),
        (174.61, 220.0, 261.63),
        (261.63, 329.63, 392.0),
        (196.0, 246.94, 293.66),
    ]
    arp = [440.0, 523.25, 659.25, 523.25, 392.0, 523.25, 659.25, 783.99]
    frames = bytearray()
    two_pi = 2.0 * math.pi
    for i in range(n_samples):
        t = i / sr
        bar = int(t / (beat_sec * 4.0)) % len(chords)
        beat_pos = (t % beat_sec) / beat_sec
        step_idx = int(t / (beat_sec * 0.5)) % len(arp)
        step_pos = (t % (beat_sec * 0.5)) / (beat_sec * 0.5)
        pad = sum(math.sin(two_pi * f * t) * 0.13 for f in chords[bar])
        kick = math.sin(two_pi * (55.0 + 70.0 * math.exp(-beat_pos * 22.0)) * beat_pos * beat_sec) * math.exp(-beat_pos * 14.0) * 0.22
        pluck = math.sin(two_pi * arp[step_idx] * t) * math.exp(-step_pos * 9.0) * 0.1
        fade = min(1.0, t / 0.8) * min(1.0, max(0.0, (duration_sec - t) / 1.2))
        s16 = int(max(-0.95, min(0.95, (pad + kick + pluck) * 0.4 * fade)) * 32767)
        frames.extend(struct.pack("<hh", s16, s16))
    tmp = out_wav.with_suffix(".24k.wav")
    with wave.open(str(tmp), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(frames)
    try:
        _run_ffmpeg([_ffmpeg_bin(), "-y", "-v", "error", "-i", str(tmp), "-ar", "48000", "-ac", "2", str(out_wav)])
    finally:
        tmp.unlink(missing_ok=True)


def extract_audio_features(master_wav: Path, voice_wav: Path, fps: int, out_json: Path) -> dict[str, Any]:
    """提取 32 频段 FFT + 低频能量 + 人声 RMS，输出 audio_features.json。"""
    sr = 16000
    ffmpeg = _ffmpeg_bin()

    def _read_f32(path: Path) -> list[float]:
        tmp_raw = path.with_suffix(".mono16k.f32")
        _run_ffmpeg([ffmpeg, "-y", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", str(tmp_raw)])
        data = tmp_raw.read_bytes()
        tmp_raw.unlink(missing_ok=True)
        count = len(data) // 4
        return list(struct.unpack(f"<{count}f", data[: count * 4])) if count else []

    try:
        import numpy as np  # type: ignore

        def _read_np(path: Path):
            tmp_raw = path.with_suffix(".mono16k.f32")
            _run_ffmpeg([ffmpeg, "-y", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", str(tmp_raw)])
            arr = np.fromfile(tmp_raw, dtype=np.float32)
            tmp_raw.unlink(missing_ok=True)
            return arr

        master = _read_np(master_wav)
        voice = _read_np(voice_wav)
        duration = max(0.5, len(master) / sr)
        total_frames = max(1, int(math.ceil(duration * fps)))
        win = 1024
        hann = np.hanning(win)
        freqs = np.fft.rfftfreq(win, 1.0 / sr)
        edges = np.geomspace(50.0, 7600.0, 33)

        raw_bands, raw_bass, raw_vocal = [], [], []
        for fi in range(total_frames):
            center = int((fi / fps) * sr)
            s = max(0, center - win // 2)
            chunk = master[s : s + win]
            if len(chunk) < win:
                chunk = np.pad(chunk, (0, win - len(chunk)))
            spec = np.abs(np.fft.rfft(chunk * hann))
            b32 = []
            for bi in range(32):
                mask = (freqs >= edges[bi]) & (freqs < edges[bi + 1])
                val = float(np.mean(spec[mask])) if np.any(mask) else 0.0
                b32.append(math.log1p(val * 3.5))
            raw_bands.append(b32)
            bass_mask = (freqs >= 40) & (freqs <= 160)
            raw_bass.append(float(np.mean(spec[bass_mask])) if np.any(bass_mask) else 0.0)
            vchunk = voice[s : s + win]
            raw_vocal.append(float(np.sqrt(np.mean(vchunk * vchunk))) if len(vchunk) else 0.0)

        bands_arr = np.array(raw_bands, dtype=np.float32)
        b_p95 = float(np.percentile(bands_arr, 96)) or 1.0
        bass_arr = np.array(raw_bass, dtype=np.float32)
        bass_p95 = float(np.percentile(bass_arr, 96)) or 1.0
        voc_arr = np.array(raw_vocal, dtype=np.float32)
        voc_p95 = float(np.percentile(voc_arr, 95)) or 1.0

        prev_b = np.zeros(32, dtype=np.float32)
        prev_bass, prev_voc = 0.0, 0.0
        frames_out = []
        for fi in range(total_frames):
            prev_b = prev_b * 0.58 + np.clip(bands_arr[fi] / b_p95, 0.0, 1.0) * 0.42
            prev_bass = prev_bass * 0.52 + float(np.clip(bass_arr[fi] / bass_p95, 0.0, 1.0)) * 0.48
            prev_voc = prev_voc * 0.45 + float(np.clip(voc_arr[fi] / voc_p95, 0.0, 1.0)) * 0.55
            frames_out.append({
                "bands": [round(float(x), 3) for x in prev_b],
                "bass": round(prev_bass, 3),
                "vocal": round(prev_voc, 3),
            })
    except ImportError:
        # 最小 Python 环境无 numpy 时使用能量包络回退，确保频谱和口型平滑可用
        master_l = _read_f32(master_wav)
        voice_l = _read_f32(voice_wav)
        duration = max(0.5, len(master_l) / sr)
        total_frames = max(1, int(math.ceil(duration * fps)))
        win = 512
        frames_out = []
        for fi in range(total_frames):
            s = int((fi / fps) * sr)
            mchunk = master_l[s : s + win]
            vchunk = voice_l[s : s + win]
            m_rms = math.sqrt(sum(x * x for x in mchunk) / max(1, len(mchunk)))
            v_rms = math.sqrt(sum(x * x for x in vchunk) / max(1, len(vchunk)))
            energy = min(1.0, m_rms * 4.5)
            vocal = min(1.0, v_rms * 5.0)
            t = fi / max(1, fps)
            bands = [
                round(min(1.0, max(0.04, energy * (0.45 + 0.55 * abs(math.sin(t * 4.0 + bi * 0.45))))), 3)
                for bi in range(32)
            ]
            frames_out.append({"bands": bands, "bass": round(energy, 3), "vocal": round(vocal, 3)})

    payload = {"fps": fps, "duration": round(duration, 3), "frames": frames_out}
    out_json.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    return payload


async def prepare_threejs_assets(project_id: int) -> None:
    """Three.js 科普底座 assets 阶段：逐句 TTS + BGM 混音 + FFT 特征 + 可选场景缩略图。"""
    from app.services.pipeline import _ensure_not_cancelled, _project_voice, _set_status
    from app.services.threejs.renderer_client import render_threejs_thumbnails

    await _set_status(project_id, ProjectStatus.AUDIOING, 20, "THREEJS_AUDIO")
    work_dir = storage.project_dir(project_id) / "threejs_audio"
    clips_dir = work_dir / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.shots), selectinload(Project.template))
            )
        ).scalar_one()
        shots = sorted(project.shots, key=lambda s: s.shot_no)
        pspec = dict(project.threejs_spec or {})
        voice = _project_voice(project)
        bgm_mood = (project.bgm_lock or "").strip() or (
            str(project.template.audio_config.get("bgm_mood") or "") if project.template and isinstance(project.template.audio_config, dict) else ""
        )
        tts_provider = str(pspec.get("tts_provider") or "platform").strip().lower()
        bgm_source = str(pspec.get("bgm_source") or "library").strip().lower()
        fps = int(pspec.get("fps") or 30)
        bpm = int(pspec.get("bpm") or 112)
        bgm_caption = str(pspec.get("bgm_caption") or "")
        voice_desc = str(pspec.get("voice_description") or "")
        tpl_cover = project.template.preview_cover if project.template else ""
        shot_snapshots = [
            {
                "id": s.id,
                "shot_no": s.shot_no,
                "narration": s.narration or "",
                "duration": float(s.duration or 5.5),
                "threejs_scene": dict(s.threejs_scene or {}),
            }
            for s in shots
        ]

    if not shot_snapshots:
        raise RuntimeError("项目缺少分镜，请先生成 3D 分镜脚本")

    ark = get_ark()
    cursor = 0.0
    voice_segments: list[tuple[float, Path]] = []
    saved_vox_id = ""
    updated_scenes: list[dict[str, Any]] = []
    total_shots = len(shot_snapshots)

    for idx, snap in enumerate(shot_snapshots):
        await _ensure_not_cancelled(project_id)
        sc = dict(snap["threejs_scene"])
        subs = sc.get("subtitles")
        if not isinstance(subs, list) or not subs:
            txt = snap["narration"].strip()
            subs = [{"text": txt}] if txt else []
        else:
            subs = [dict(c) if isinstance(c, dict) else {"text": str(c)} for c in subs]

        sc_start = cursor
        local_cursor = 0.25
        shot_clip_url: str | None = None

        if tts_provider != "none" and subs:
            for ci, cue in enumerate(subs):
                clean_txt = strip_markup(str(cue.get("text") or ""))
                if not clean_txt:
                    continue
                clip_wav = clips_dir / f"s{snap['shot_no']:03d}_c{ci:02d}.wav"
                await publish_progress(
                    project_id,
                    {
                        "event": "progress",
                        "stage": "THREEJS_AUDIO",
                        "percent": 20 + int(22 * (idx / max(1, total_shots))),
                        "message": f"正在合成第 {snap['shot_no']}/{total_shots} 幕配音…",
                    },
                )
                used_gpu = False
                if tts_provider in {"voxcpm", "indextts"}:
                    try:
                        saved_vox_id = await _synthesize_gpu_tts(
                            tts_provider,
                            clean_txt,
                            clip_wav,
                            voice_desc=voice_desc,
                            voice_name=voice,
                            saved_vox_id=saved_vox_id,
                        )
                        used_gpu = clip_wav.exists() and clip_wav.stat().st_size > 1000
                    except Exception as exc:  # noqa: BLE001
                        logger.warning("GPU TTS(%s) 失败，自动回退平台 TTS: %s", tts_provider, exc)
                if not used_gpu:
                    res = await ark.tts_with_result(
                        clean_txt,
                        voice,
                        project_id=project_id,
                        shot_no=snap["shot_no"],
                        duration_hint=max(2.5, len(clean_txt) / 4.5),
                        billing_shot_id=snap["id"],
                    )
                    src = storage.local_path_from_url(res.url or "")
                    if not src or not src.exists() or is_near_silent_audio(src):
                        raise RuntimeError(f"第 {snap['shot_no']} 幕配音生成失败或无声音，请重试")
                    await asyncio.to_thread(
                        _run_ffmpeg,
                        [_ffmpeg_bin(), "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "2", str(clip_wav)],
                    )
                    shot_clip_url = shot_clip_url or res.url
                else:
                    shot_clip_url = shot_clip_url or storage.publish_local(clip_wav)

                dur = await asyncio.to_thread(probe_duration, clip_wav) or max(2.5, len(clean_txt) / 4.5)
                cue["start"] = round(local_cursor, 3)
                cue["end"] = round(local_cursor + dur, 3)
                voice_segments.append((sc_start + local_cursor, clip_wav))
                local_cursor += dur + 0.22
            sc_dur = max(float(sc.get("min_duration") or 3.8), local_cursor + 0.35)
        else:
            sc_dur = max(4.0, float(sc.get("min_duration") or snap["duration"] or 5.5))
            if subs:
                per = (sc_dur - 0.5) / max(1, len(subs))
                for ci, cue in enumerate(subs):
                    cue["start"] = round(0.25 + ci * per, 3)
                    cue["end"] = round(0.25 + (ci + 1) * per - 0.1, 3)

        sc["start"] = round(sc_start, 3)
        sc["duration"] = round(sc_dur, 3)
        sc["subtitles"] = subs
        cursor = sc_start + sc_dur
        updated_scenes.append({
            "id": snap["id"],
            "shot_no": snap["shot_no"],
            "duration": round(sc_dur, 3),
            "threejs_scene": sc,
            "audio_url": shot_clip_url,
        })

    total_duration = round(cursor + 0.4, 3)
    voice_stem = work_dir / "voice_48k.wav"
    bgm_wav = work_dir / "bgm_48k.wav"
    master_wav = work_dir / "master_48k.wav"
    features_json = work_dir / "audio_features.json"

    await publish_progress(
        project_id,
        {"event": "progress", "stage": "THREEJS_AUDIO", "percent": 44, "message": "正在准备背景音乐与混音…"},
    )

    # BGM 路由 + 降级链：acestep -> library -> synth -> none
    bgm_ready = False
    if bgm_source == "acestep":
        try:
            await _synthesize_acestep_bgm(total_duration, bgm_wav, bpm=bpm, caption=bgm_caption)
            bgm_ready = bgm_wav.exists() and bgm_wav.stat().st_size > 4000
        except Exception as exc:  # noqa: BLE001
            logger.warning("ACE-Step BGM 生成失败，回退本地曲库/合成垫乐: %s", exc)
    if not bgm_ready and bgm_source in {"library", "acestep"}:
        lib_path = resolve_bgm_path(bgm_mood)
        if lib_path and lib_path.is_file():
            await asyncio.to_thread(
                _run_ffmpeg,
                [
                    _ffmpeg_bin(), "-y", "-v", "error", "-stream_loop", "-1",
                    "-i", str(lib_path), "-t", f"{total_duration:.3f}",
                    "-ar", "48000", "-ac", "2", str(bgm_wav),
                ],
            )
            bgm_ready = True
    if not bgm_ready and bgm_source in {"synth", "library", "acestep"}:
        await asyncio.to_thread(_generate_synth_bgm, total_duration, bgm_wav, bpm=float(bpm))
        bgm_ready = True
    if not bgm_ready:
        await asyncio.to_thread(
            _run_ffmpeg,
            [
                _ffmpeg_bin(), "-y", "-v", "error", "-f", "lavfi",
                "-t", f"{total_duration:.3f}", "-i", "anullsrc=r=48000:cl=stereo",
                str(bgm_wav),
            ],
        )

    # 混音生成 voice_48k.wav 与 master_48k.wav
    if voice_segments:
        ff_cmd = [_ffmpeg_bin(), "-y", "-v", "warning", "-f", "lavfi", "-t", f"{total_duration:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
        filter_parts: list[str] = []
        mix_inputs = ["[0:a]"]
        for i, (offset_s, clip_path) in enumerate(voice_segments, start=1):
            ff_cmd.extend(["-i", str(clip_path)])
            delay_ms = int(round(offset_s * 1000))
            filter_parts.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[v{i}]")
            mix_inputs.append(f"[v{i}]")
        filter_parts.append(f"{''.join(mix_inputs)}amix=inputs={len(mix_inputs)}:normalize=0,alimiter=limit=0.95[vout]")
        ff_cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[vout]", "-t", f"{total_duration:.3f}", str(voice_stem)])
        await asyncio.to_thread(_run_ffmpeg, ff_cmd)

        fade_out_st = max(0.5, total_duration - 1.4)
        await asyncio.to_thread(
            _run_ffmpeg,
            [
                _ffmpeg_bin(), "-y", "-v", "warning",
                "-i", str(voice_stem), "-i", str(bgm_wav),
                "-filter_complex",
                f"[0:a]volume=1.16[v];[1:a]atrim=0:{total_duration:.3f},afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out_st:.2f}:d=1.3,volume=0.16[b];[v][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=8[out]",
                "-map", "[out]", "-ar", "48000", "-ac", "2", str(master_wav),
            ],
        )
    else:
        await asyncio.to_thread(_run_ffmpeg, [_ffmpeg_bin(), "-y", "-v", "warning", "-i", str(bgm_wav), "-t", f"{total_duration:.3f}", str(voice_stem)])
        await asyncio.to_thread(_run_ffmpeg, [_ffmpeg_bin(), "-y", "-v", "warning", "-i", str(bgm_wav), "-t", f"{total_duration:.3f}", str(master_wav)])

    await publish_progress(
        project_id,
        {"event": "progress", "stage": "THREEJS_AUDIO", "percent": 50, "message": "正在提取 32 频段音频频谱特征…"},
    )
    await asyncio.to_thread(extract_audio_features, master_wav, voice_stem, fps, features_json)

    master_url = storage.publish_local(master_wav)
    features_url = storage.publish_local(features_json)

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.shots))
            )
        ).scalar_one()
        new_spec = dict(project.threejs_spec or {})
        new_spec["total_duration"] = total_duration
        new_spec["master_audio_url"] = master_url
        new_spec["audio_features_url"] = features_url
        project.threejs_spec = new_spec
        by_id = {s.id: s for s in project.shots}
        for item in updated_scenes:
            row = by_id.get(item["id"])
            if not row:
                continue
            row.duration = item["duration"]
            row.threejs_scene = item["threejs_scene"]
            row.audio_url = item["audio_url"] or master_url
            row.status = ShotStatus.AUDIO_READY
        await db.commit()

        runtime_spec = assemble_runtime_spec(project, list(project.shots))

    # 可选生成每幕代表缩略图（若本地无 Chrome 或失败则回退模板封面，不阻塞主链路）
    thumb_urls: list[str] = []
    try:
        thumb_urls = await render_threejs_thumbnails(project_id, runtime_spec, features_json)
    except Exception as exc:  # noqa: BLE001
        logger.info("Three.js 缩略图跳过（将在成片阶段渲染）project=%s: %s", project_id, exc)

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.shots))
            )
        ).scalar_one()
        ordered = sorted(project.shots, key=lambda s: s.shot_no)
        for idx, row in enumerate(ordered):
            if idx < len(thumb_urls) and thumb_urls[idx]:
                row.image_url = thumb_urls[idx]
            elif not row.image_url and tpl_cover:
                row.image_url = tpl_cover
        if thumb_urls:
            project.cover_url = thumb_urls[0]
        elif not project.cover_url and tpl_cover:
            project.cover_url = tpl_cover
        project.status = ProjectStatus.IMAGE_READY
        project.progress = 58
        await db.commit()

    await publish_progress(
        project_id,
        {
            "event": "progress",
            "stage": "ASSETS_READY",
            "percent": 58,
            "message": "配音、背景音乐与 32 频段频谱特征已就绪，可预览并合成成片",
        },
    )
