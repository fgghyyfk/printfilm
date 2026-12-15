"""Three.js 科普底座音频合成、真实 BGM 混音与 32 频段 FFT 特征提取。"""

from __future__ import annotations

import asyncio
import json
import logging
import math
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any

import httpx

from app.services import bgm, storage
from app.services.ark import get_ark

logger = logging.getLogger(__name__)


def _strip_markup(text: str) -> str:
    return re.sub(r"\[\[([^\]]+)\]\]", r"\1", text or "").strip()


def _ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return max(0.2, float(out))


async def _synthesize_via_local_indextts(text: str, voice_id: str, dest: Path, base_url: str) -> bool:
    """可选：调用局域网自建 IndexTTS 2.5（仅当配置 THREEJS_INDEXTTS_URL 时启用）。"""
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(
                f"{base_url.rstrip('/')}/v1/tts",
                data={
                    "text": text,
                    "voice_id": voice_id or "lamer_narrator",
                    "duration_factor": "0.94",
                    "upsample_48k": "true",
                    "response_format": "wav",
                },
            )
            resp.raise_for_status()
            dest.write_bytes(resp.content)
            return dest.stat().st_size > 1000
    except Exception as exc:  # noqa: BLE001
        logger.warning("Local IndexTTS failed, falling back to PRINTFILM native TTS: %s", exc)
        return False


EDGE_DEFAULT_VOICE = "zh-CN-XiaoxiaoNeural"
EDGE_RETRIES = 3


async def _synthesize_via_edge_tts(text: str, voice_id: str, dest: Path) -> bool:
    """edge-tts 免费合成单句：与数学案例馆同款口语化 + 语速，MP3 解码为 WAV 写入 dest（最多 3 次重试）。"""
    import edge_tts

    from app.services.threejs_studio.math_curriculum.audio import DEFAULT_MATH_RATE, to_spoken_math

    voice = voice_id.removeprefix("edge:").strip() or EDGE_DEFAULT_VOICE
    spoken = to_spoken_math(text) or text
    tmp_mp3 = dest.with_suffix(".edge.mp3")
    for attempt in range(EDGE_RETRIES):
        try:
            await edge_tts.Communicate(spoken, voice=voice, rate=DEFAULT_MATH_RATE).save(str(tmp_mp3))
            if tmp_mp3.is_file() and tmp_mp3.stat().st_size > 0:
                await asyncio.to_thread(
                    subprocess.run,
                    ["ffmpeg", "-y", "-v", "error", "-i", str(tmp_mp3), "-ar", "48000", "-ac", "2", "-f", "wav", str(dest)],
                    check=True,
                )
                tmp_mp3.unlink(missing_ok=True)
                return dest.is_file() and dest.stat().st_size > 1000
        except Exception as exc:  # noqa: BLE001 - 网络类异常种类多，统一重试
            logger.warning("edge-tts clip attempt %s failed (%s): %s", attempt + 1, text[:16], exc)
        if attempt < EDGE_RETRIES - 1:
            await asyncio.sleep(0.8 * (2 ** attempt))
    tmp_mp3.unlink(missing_ok=True)
    return False


_LOCAL_VOICE_EDGE_FALLBACK: dict[str, str] = {
    "witty_bro": "edge:zh-CN-YunxiNeural",
    "kepu_studio_host": "edge:zh-CN-YunjianNeural",
    "lamer_narrator": "edge:zh-CN-XiaoxiaoNeural",
    "chibi_lamer": "edge:zh-CN-XiaoyiNeural",
    "demo_heroine": "edge:zh-CN-XiaoxiaoNeural",
}


async def _unload_local_gpu_service(base_url: str, path: str = "/unload") -> None:
    if not base_url:
        return
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            await client.post(f"{base_url.rstrip('/')}{path}", json={})
    except Exception:  # noqa: BLE001
        pass


async def _synthesize_clip(text: str, voice_id: str, dest: Path, tts_provider: str = "auto") -> bool:
    """合成单句旁白：支持映创原生 TTS（TokenFree / edge-tts）、数学老师 edge-tts 与局域网 IndexTTS 2.5。"""
    if tts_provider == "edge_tts" or voice_id.startswith("edge:"):
        # 免费 edge-tts 老师声：失败时不回退付费 TTS，避免未预扣的配音费
        return await _synthesize_via_edge_tts(text, voice_id, dest)
    local_url = (os.environ.get("THREEJS_INDEXTTS_URL") or "").strip()
    if tts_provider == "local_indextts" or voice_id.startswith("local:"):
        clean_vid = voice_id.removeprefix("local:")
        if local_url and await _synthesize_via_local_indextts(text, clean_vid, dest, local_url):
            return True
        # 局域网 IndexTTS 未配置或暂不可用时，优雅回退免费 edge-tts 对应音色
        fallback_edge = _LOCAL_VOICE_EDGE_FALLBACK.get(clean_vid, f"edge:{EDGE_DEFAULT_VOICE}")
        return await _synthesize_via_edge_tts(text, fallback_edge, dest)

    try:
        url = await get_ark().tts(text, voice_id or "", project_id=0)
        local_src = storage.local_path_from_url(url)
        if local_src and local_src.exists() and local_src.stat().st_size > 500:
            shutil.copyfile(local_src, dest)
            return True
    except Exception as exc:  # noqa: BLE001
        logger.warning("PRINTFILM native TTS failed for clip (%s): %s", text[:16], exc)
    return False


async def _resolve_bgm_file(work_dir: Path, duration: float, mood: str, bgm_mode: str) -> Path | None:
    """获取真实 BGM：优先映创本地曲库，或可选局域网 ACE-Step 1.5；无真实曲目则保持干净无垫乐。"""
    if bgm_mode == "none":
        return None
    if bgm_mode == "math_bgm":
        # 小学课堂轻快纯音乐：与案例馆试听同一首，缺失时回退本地曲库「轻快」
        math_bgm = storage.GENERATED_ROOT / "math_audio" / "_bgm.mp3"
        if math_bgm.is_file():
            return math_bgm
        return bgm.resolve_bgm_path("轻快")
    if bgm_mode == "acestep":
        acestep_url = (os.environ.get("THREEJS_ACESTEP_URL") or "").strip()
        if acestep_url:
            out_wav = work_dir / "bgm_acestep.wav"
            is_comedy = bool(re.search(r"喜剧|搞笑|办公室|幽默|职场|短剧|王总|橘子兽", mood or ""))
            caption = (
                "playful Pixar animated comedy film score, bouncy pizzicato strings, "
                "cheeky walking upright jazz bass, crisp woodblock percussion, light marimba melody, "
                "humorous upbeat office sitcom vibe, clean studio mix, instrumental only, no vocals"
                if is_comedy
                else (
                    "modern clean tech documentary background music, warm analog synth pads, "
                    "gentle crisp electronic pulse, minimal inspiring instrumental, no vocals"
                )
            )
            try:
                async with httpx.AsyncClient(timeout=240.0) as client:
                    resp = await client.post(
                        f"{acestep_url.rstrip('/')}/v1/song",
                        data={
                            "caption": caption,
                            "lyrics": "[Instrumental]",
                            "vocal_language": "en",
                            "bpm": "120" if is_comedy else "112",
                            "duration": str(max(25.0, round(duration + 4.0, 1))),
                            "inference_steps": "8",
                            "instrumental": "true",
                        },
                    )
                    resp.raise_for_status()
                    ctype = resp.headers.get("content-type", "")
                    if "application/json" in ctype or resp.content[:1] == b"{":
                        info = resp.json()
                        dl = info.get("download_url") or info.get("audio_url") or info.get("url")
                        if dl and not dl.startswith("http"):
                            dl = f"{acestep_url.rstrip('/')}{dl}"
                        if dl:
                            dl_resp = await client.get(dl)
                            dl_resp.raise_for_status()
                            out_wav.write_bytes(dl_resp.content)
                            await _unload_local_gpu_service(acestep_url)
                            return out_wav
                    else:
                        out_wav.write_bytes(resp.content)
                        await _unload_local_gpu_service(acestep_url)
                        return out_wav
            except Exception as exc:  # noqa: BLE001
                logger.warning("ACE-Step instrumental BGM failed, falling back to local BGM library: %s", exc)
    return bgm.resolve_bgm_path(mood or "科技")


def _extract_audio_features_sync(master_wav: Path, voice_wav: Path, fps: int, out_json: Path) -> None:
    """从母带音频提取 32 频段 FFT、低频节拍能量及人声包络（同步阻塞，需在线程执行）。"""
    import numpy as np

    def read_mono_f32(path: Path) -> np.ndarray:
        tmp_raw = path.with_suffix(".mono16k.f32")
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(path),
                "-ac", "1", "-ar", "16000", "-f", "f32le", str(tmp_raw),
            ],
            check=True,
        )
        arr = np.fromfile(tmp_raw, dtype=np.float32)
        tmp_raw.unlink(missing_ok=True)
        return arr

    sr = 16000
    master = read_mono_f32(master_wav)
    voice = read_mono_f32(voice_wav)
    duration = len(master) / sr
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
        raw_bands.append([
            math.log1p((float(np.mean(spec[(freqs >= edges[b]) & (freqs < edges[b + 1])])) if np.any((freqs >= edges[b]) & (freqs < edges[b + 1])) else 0.0) * 3.5)
            for b in range(32)
        ])
        bass_mask = (freqs >= 40) & (freqs <= 160)
        raw_bass.append(float(np.mean(spec[bass_mask])) if np.any(bass_mask) else 0.0)
        vchunk = voice[s : s + win]
        raw_vocal.append(float(np.sqrt(np.mean(vchunk * vchunk))) if len(vchunk) > 0 else 0.0)

    b_arr = np.array(raw_bands, dtype=np.float32)
    b_p95 = float(np.percentile(b_arr, 96)) or 1.0
    bass_arr = np.array(raw_bass, dtype=np.float32)
    bass_p95 = float(np.percentile(bass_arr, 96)) or 1.0
    voc_arr = np.array(raw_vocal, dtype=np.float32)
    voc_p95 = float(np.percentile(voc_arr, 95)) or 1.0

    prev_b = np.zeros(32, dtype=np.float32)
    prev_bass, prev_voc = 0.0, 0.0
    frames_out = []
    for fi in range(total_frames):
        prev_b = prev_b * 0.58 + np.clip(b_arr[fi] / b_p95, 0.0, 1.0) * 0.42
        prev_bass = prev_bass * 0.52 + float(np.clip(bass_arr[fi] / bass_p95, 0.0, 1.0)) * 0.48
        prev_voc = prev_voc * 0.45 + float(np.clip(voc_arr[fi] / voc_p95, 0.0, 1.0)) * 0.55
        frames_out.append({
            "bands": [round(float(x), 3) for x in prev_b],
            "bass": round(prev_bass, 3),
            "vocal": round(prev_voc, 3),
        })

    out_json.write_text(
        json.dumps({"fps": fps, "duration": round(duration, 3), "frames": frames_out}, ensure_ascii=False),
        encoding="utf-8",
    )


async def build_threejs_audio_and_sync(
    spec: dict[str, Any],
    work_dir: Path,
    *,
    voice_id: str = "",
    tts_provider: str = "auto",
    bgm_mode: str = "auto",
) -> tuple[dict[str, Any], Path | None, Path | None]:
    """合成旁白、对齐分镜时长、混音真实 BGM，并提取音频频谱特征。"""
    clips_dir = work_dir / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)
    fps = int(spec.get("fps") or 30)

    cursor = 0.0
    voice_segments: list[tuple[float, Path]] = []

    for si, sc in enumerate(spec.get("scenes") or []):
        sc_start = cursor
        subs = sc.get("subtitles") or []
        local_cursor = 0.25
        any_clip = False

        # 构建当前幕角色 ID/名称 → 默认多角色音色映射（用于办公室小剧场多角色对戏）
        speaker_voice_map: dict[str, str] = {}
        _archetype_voices = {
            "tangerine_hippo": "edge:zh-CN-YunxiNeural",
            "boss_bear": "edge:zh-CN-YunjianNeural",
            "colleague_cat": "edge:zh-CN-XiaoxiaoNeural",
            "intern_bunny": "edge:zh-CN-XiaoyiNeural",
        }
        actors_cfg = (sc.get("config") or {}).get("actors")
        if isinstance(actors_cfg, list):
            for a in actors_cfg:
                if not isinstance(a, dict):
                    continue
                av = str(a.get("voice_id") or _archetype_voices.get(str(a.get("archetype") or ""), "")).strip()
                if not av:
                    continue
                if a.get("id"):
                    speaker_voice_map[str(a["id"])] = av
                if a.get("name"):
                    speaker_voice_map[str(a["name"])] = av

        if tts_provider != "none" and subs:
            for ci, cue in enumerate(subs):
                clean = _strip_markup(cue.get("text", ""))
                if not clean:
                    continue
                cue_voice = str(cue.get("voice_id") or "").strip()
                if not cue_voice and cue.get("speaker"):
                    cue_voice = speaker_voice_map.get(str(cue["speaker"]), "")
                effective_voice = cue_voice or voice_id
                clip_path = clips_dir / f"{si:02d}_{ci:02d}.audio"
                ok = await _synthesize_clip(clean, effective_voice, clip_path, tts_provider=tts_provider)
                if ok:
                    dur = await asyncio.to_thread(_ffprobe_duration, clip_path)
                    cue["start"] = round(local_cursor, 3)
                    cue["end"] = round(local_cursor + dur, 3)
                    voice_segments.append((sc_start + local_cursor, clip_path))
                    local_cursor += dur + 0.22
                    any_clip = True

        if any_clip:
            sc_dur = max(float(sc.get("min_duration") or 3.5), local_cursor + 0.35)
        else:
            sc_dur = float(sc.get("duration") or 6.0)
            if subs:
                per = max(1.0, (sc_dur - 0.5) / len(subs))
                for ci, cue in enumerate(subs):
                    cue["start"] = round(0.25 + ci * per, 3)
                    cue["end"] = round(0.25 + (ci + 1) * per - 0.1, 3)

        sc["start"] = round(sc_start, 3)
        sc["duration"] = round(sc_dur, 3)
        cursor = sc_start + sc_dur

    if os.environ.get("THREEJS_INDEXTTS_URL"):
        await _unload_local_gpu_service(os.environ.get("THREEJS_INDEXTTS_URL") or "")

    total_duration = round(cursor + 0.4, 3)
    spec["total_duration"] = total_duration

    bgm_path = await _resolve_bgm_file(work_dir, total_duration, str(spec.get("series") or "科技"), bgm_mode)
    if not voice_segments and not bgm_path:
        return spec, None, None

    voice_stem = work_dir / "voice_48k.wav"
    master_wav = work_dir / "master_48k.wav"

    def _mix_audio_sync() -> None:
        if voice_segments:
            ff_cmd = [
                "ffmpeg", "-y", "-v", "warning",
                "-f", "lavfi", "-t", str(total_duration), "-i", "anullsrc=r=48000:cl=stereo",
            ]
            filters = []
            inputs = ["[0:a]"]
            for idx, (offset_s, path) in enumerate(voice_segments, start=1):
                ff_cmd.extend(["-i", str(path)])
                ms = int(round(offset_s * 1000))
                filters.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{idx}]")
                inputs.append(f"[v{idx}]")
            filters.append(f"{''.join(inputs)}amix=inputs={len(inputs)}:normalize=0,alimiter=limit=0.95[vout]")
            ff_cmd.extend(["-filter_complex", ";".join(filters), "-map", "[vout]", "-t", str(total_duration), str(voice_stem)])
            subprocess.run(ff_cmd, check=True)
        else:
            subprocess.run(
                ["ffmpeg", "-y", "-v", "warning", "-f", "lavfi", "-t", str(total_duration), "-i", "anullsrc=r=48000:cl=stereo", str(voice_stem)],
                check=True,
            )

        if bgm_path and bgm_path.is_file():
            fade_out = max(0.5, total_duration - 1.4)
            vol = "0.16" if voice_segments else "0.55"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "warning",
                    "-i", str(voice_stem), "-stream_loop", "-1", "-i", str(bgm_path),
                    "-filter_complex",
                    f"[0:a]volume=1.18[v];[1:a]atrim=0:{total_duration},afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out:.2f}:d=1.3,volume={vol}[b];[v][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=8[out]",
                    "-map", "[out]", "-ar", "48000", "-ac", "2", str(master_wav),
                ],
                check=True,
            )
        else:
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "warning", "-i", str(voice_stem),
                    "-af", "loudnorm=I=-15:TP=-1.5:LRA=8", "-ar", "48000", "-ac", "2", str(master_wav),
                ],
                check=True,
            )

    await asyncio.to_thread(_mix_audio_sync)

    features_json = work_dir / "audio_features.json"
    try:
        await asyncio.to_thread(_extract_audio_features_sync, master_wav, voice_stem, fps, features_json)
        # 将每幕真实人声响度包络下采样为 24 节点注入 scene.config.speechEnvelope，供 Blender Cycles 驱动说话停顿节奏
        feat_data = json.loads(features_json.read_text(encoding="utf-8"))
        frames = feat_data.get("frames") or []
        if frames:
            for sc in spec.get("scenes") or []:
                cfg = sc.get("config")
                if not isinstance(cfg, dict) or sc.get("base") != "cartoon_office":
                    continue
                s0 = max(0, int(round(float(sc.get("start") or 0.0) * fps)))
                s1 = min(len(frames), max(s0 + 1, int(round((float(sc.get("start") or 0.0) + float(sc.get("duration") or 5.0)) * fps))))
                seg = [float(frames[i].get("vocal") or 0.0) for i in range(s0, s1)]
                if seg:
                    bins = 24
                    env = [
                        round(max(seg[int(k * len(seg) / bins) : max(int((k + 1) * len(seg) / bins), int(k * len(seg) / bins) + 1)]), 3)
                        for k in range(bins)
                    ]
                    cfg["speechEnvelope"] = env
    except Exception as exc:  # noqa: BLE001
        logger.warning("FFT feature extraction skipped (procedural fallback will be used): %s", exc)
        features_json = None

    return spec, master_wav, features_json
