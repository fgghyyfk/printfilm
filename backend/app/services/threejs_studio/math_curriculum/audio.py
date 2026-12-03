"""小学数学 3D 动画课「真人级老师配音」：按幕 edge-tts 逐句合成、句级精准对齐、课堂 BGM 混音与永久磁盘缓存。

- to_spoken_math()：把算式、分数、百分数、单位与符号改写成小学网课口语，避免 TTS 逐字念符号；
- ensure_scene_audio()：命中缓存直接返回；否则逐句合成 → 解码测真实时长 → 按留白/停顿拼接人声 →
  （可选）循环垫底 BGM 混音 → 原子落盘 MP3 + JSON（含每句真实起止秒数 cues）；
- get_course_audio_manifest()：只读检查整集缓存，不触发合成。

缓存目录 storage.GENERATED_ROOT/math_audio/{course_id}（容器 /app/static/generated，线上挂宿主机持久卷），
全程只用后端内置 edge-tts 与本机 FFmpeg，不消耗任何付费 API 额度。
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import os
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from app.services import storage
from app.services.threejs_studio.math_curriculum.registry import get_math_course

logger = logging.getLogger(__name__)

DEFAULT_MATH_VOICE = "zh-CN-XiaoxiaoNeural"
DEFAULT_MATH_RATE = "+4%"

AUDIO_ROOT = storage.GENERATED_ROOT / "math_audio"
BGM_PATH = storage.GENERATED_ROOT / "math_audio" / "_bgm.mp3"

# 拼接节奏（秒）：片头留白 / 句间停顿 / 片尾留白；BGM 垫底音量与片尾淡出
LEAD_SEC, GAP_SEC, TAIL_SEC = 0.25, 0.40, 0.55
BGM_VOLUME, BGM_FADE_SEC = 0.11, 0.8
SAMPLE_RATE, BITRATE = 44100, "96k"
TTS_RETRIES = 3
TTS_SENTENCE_CONCURRENCY = 3

# 同一 (course_id, scene_idx) 的进程内合成锁，防止并发点击重复合成
_SCENE_LOCKS: dict[str, asyncio.Lock] = {}

# ---------- 数学算式口语化 ----------
_MARK = re.compile(r"\[\[(.+?)\]\]")
_UNIT_RULES: list[tuple[str, str]] = [
    (r"cm\s*(?:²|\^2)", "平方厘米"), (r"dm\s*(?:²|\^2)", "平方分米"), (r"km\s*(?:²|\^2)", "平方千米"),
    (r"m\s*(?:²|\^2)", "平方米"), (r"cm\s*(?:³|\^3)", "立方厘米"), (r"dm\s*(?:³|\^3)", "立方分米"),
    (r"m\s*(?:³|\^3)", "立方米"), (r"km", "千米"), (r"cm", "厘米"), (r"dm", "分米"), (r"mm", "毫米"),
]
_SYMBOL_RULES: list[tuple[str, str]] = [
    (r"[→⇒]", "，变成"), (r"≠", "不等于"), (r"≈", "约等于"), (r"≥", "大于等于"), (r"≤", "小于等于"),
    (r"÷", "除以"), (r"[×✕]", "乘"), (r"=", "等于"), (r"[+＋]", "加"), (r"−", "减"),
    (r"\s-\s", "减"), (r"(?<=\d)\s*-\s*(?=\d)", "减"), (r"π", "派"), (r"□", "方框"),
]
_SPACE_KEEP = "\x00"


def to_spoken_math(text: str) -> str:
    """把带 [[高亮]] 的讲解词改写成自然中文口语（分数读「几分之几」、符号读中文），供 TTS 朗读。"""
    s = _MARK.sub(r"\1", text or "").replace("[[", "").replace("]]", "")
    for pat, rep in _UNIT_RULES:
        s = re.sub(pat, rep, s)
    s = re.sub(r"(?<!\d)(\d+)\s*/\s*(\d+)(?!\d)", r"\2分之\1", s)
    s = re.sub(r"(\d+(?:\.\d+)?)\s*[%％]", r"百分之\1", s)
    s = re.sub(r"(?<=\d)\s*[:：]\s*(?=\d)", "比", s)
    for pat, rep in _SYMBOL_RULES:
        s = re.sub(pat, rep, s)
    # 英文单词间保留一个空格，其余空白（中文与数字之间）全部去掉
    s = re.sub(r"(?<=[A-Za-z])\s+(?=[A-Za-z])", _SPACE_KEEP, s)
    s = re.sub(r"\s+", "", s).replace(_SPACE_KEEP, " ")
    s = re.sub(r"[，,]{2,}", "，", s)
    return s.strip("，, ")


# ---------- 缓存路径与 key ----------
def _course_or_raise(course_id: str) -> dict[str, Any]:
    """读取课程详情；不存在抛 KeyError（也保证 course_id 可安全拼进目录名）。"""
    course = get_math_course(course_id)
    if course is None:
        raise KeyError(course_id)
    return course


def _scene_or_raise(course: dict[str, Any], scene_idx: int) -> dict[str, Any]:
    """读取第 scene_idx 幕；越界抛 IndexError。"""
    scenes = course["spec"]["scenes"]
    if not 0 <= scene_idx < len(scenes):
        raise IndexError(scene_idx)
    return scenes[scene_idx]


def _course_dir(course_id: str) -> Path:
    """本集音频缓存目录。"""
    return AUDIO_ROOT / course_id


def scene_cache_hash(subtitles: list[dict[str, Any]], bgm_exists: bool) -> str:
    """缓存 key：音色、语速、整幕讲解词与是否带 BGM 的 sha256 前 8 位。"""
    raw = json.dumps([DEFAULT_MATH_VOICE, DEFAULT_MATH_RATE, [sub["text"] for sub in subtitles], bgm_exists],
                     ensure_ascii=False)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:8]


def _scene_paths(course_id: str, scene_idx: int, scene: dict[str, Any]) -> tuple[Path, Path, bool]:
    """返回 (mp3 路径, json 路径, 当前是否存在 BGM)。"""
    bgm_exists = BGM_PATH.exists()
    stem = f"scene_{scene_idx:02d}_{scene_cache_hash(scene['subtitles'], bgm_exists)}"
    folder = _course_dir(course_id)
    return folder / f"{stem}.mp3", folder / f"{stem}.json", bgm_exists


def _read_cached(mp3: Path, meta: Path) -> dict[str, Any] | None:
    """MP3 与 JSON 同时存在且 JSON 可解析时返回元数据，否则 None。"""
    if not (mp3.is_file() and meta.is_file()):
        return None
    try:
        data = json.loads(meta.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return data if isinstance(data, dict) and data.get("cues") else None


def _public_url(course_id: str, mp3: Path) -> str:
    """缓存文件对应的 /static 公开地址。"""
    return f"/static/generated/math_audio/{course_id}/{mp3.name}"


# ---------- FFmpeg / edge-tts ----------
def _run(cmd: list[str]) -> str:
    """同步执行 ffmpeg/ffprobe，失败时抛带 stderr 摘要的 RuntimeError。"""
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"{cmd[0]} 执行失败：{(proc.stderr or '').strip()[-400:]}")
    return proc.stdout


def _probe_duration(path: Path) -> float:
    """用 ffprobe 读取音频真实时长（秒）。"""
    out = _run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", str(path)])
    return float(out.strip())


def _decode_wav(src: Path, dest: Path) -> float:
    """把单句 MP3 解码成 44.1kHz 立体声 WAV（采样级精确时长），返回时长秒数。"""
    _run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", str(SAMPLE_RATE), "-ac", "2",
          "-c:a", "pcm_s16le", str(dest)])
    return _probe_duration(dest)


async def _tts_sentence(text: str, dest: Path) -> None:
    """edge-tts 合成单句 MP3，最多重试 3 次（指数退避）以应对偶发网络抖动。"""
    import edge_tts

    last: Exception | None = None
    for attempt in range(TTS_RETRIES):
        try:
            await edge_tts.Communicate(text, voice=DEFAULT_MATH_VOICE, rate=DEFAULT_MATH_RATE).save(str(dest))
            if dest.is_file() and dest.stat().st_size > 0:
                return
            last = RuntimeError("edge-tts 返回空音频")
        except Exception as exc:  # noqa: BLE001 - 网络类异常种类多，统一重试
            last = exc
        if attempt < TTS_RETRIES - 1:
            await asyncio.sleep(0.8 * (2 ** attempt))
    raise RuntimeError(f"edge-tts 合成失败：{last}")


def _mix_scene(wavs: list[Path], durations: list[float], out_tmp: Path, bgm: Path | None) -> tuple[float, list[float]]:
    """按「片头留白 + 句1 + 停顿 + 句2 … + 片尾留白」拼接人声，可选循环 BGM 垫底混音，输出 MP3。

    返回 (整幕总时长, 每句起点秒数列表)。
    """
    fmt = f"aformat=sample_fmts=s16:sample_rates={SAMPLE_RATE}:channel_layouts=stereo"
    silence = f"anullsrc=r={SAMPLE_RATE}:cl=stereo"
    parts: list[str] = [f"{silence},atrim=duration={LEAD_SEC},{fmt}[lead]"]
    order = ["[lead]"]
    starts: list[float] = []
    cursor = LEAD_SEC
    for i, dur in enumerate(durations):
        parts.append(f"[{i}:a]{fmt}[c{i}]")
        order.append(f"[c{i}]")
        starts.append(cursor)
        cursor += dur
        if i < len(durations) - 1:
            parts.append(f"{silence},atrim=duration={GAP_SEC},{fmt}[g{i}]")
            order.append(f"[g{i}]")
            cursor += GAP_SEC
    parts.append(f"{silence},atrim=duration={TAIL_SEC},{fmt}[tail]")
    order.append("[tail]")
    total = cursor + TAIL_SEC
    parts.append(f"{''.join(order)}concat=n={len(order)}:v=0:a=1[voice]")

    cmd = ["ffmpeg", "-y", "-v", "error"]
    for wav in wavs:
        cmd += ["-i", str(wav)]
    out_label = "[voice]"
    if bgm is not None:
        cmd += ["-stream_loop", "-1", "-i", str(bgm)]
        fade_start = max(0.0, total - BGM_FADE_SEC)
        parts.append(
            f"[{len(wavs)}:a]{fmt},volume={BGM_VOLUME},atrim=duration={total:.3f},"
            f"afade=t=out:st={fade_start:.3f}:d={BGM_FADE_SEC}[bg]"
        )
        # amix 会按输入数缩放音量（新旧版本一致为 1/2），再乘 2 还原人声响度
        parts.append("[voice][bg]amix=inputs=2:duration=first:dropout_transition=0,volume=2[mix]")
        out_label = "[mix]"
    cmd += ["-filter_complex", ";".join(parts), "-map", out_label, "-t", f"{total:.3f}",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "libmp3lame", "-b:a", BITRATE, "-f", "mp3", str(out_tmp)]
    _run(cmd)
    return total, starts


async def _synthesize_scene(course_id: str, scene_idx: int, scene: dict[str, Any],
                            mp3: Path, meta: Path, bgm_exists: bool) -> dict[str, Any]:
    """未命中缓存时的完整合成流程：逐句 TTS → 解码测时长 → 拼接/混音 → 原子落盘 MP3 与 JSON。"""
    subtitles = scene["subtitles"]
    mp3.parent.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(TTS_SENTENCE_CONCURRENCY)

    with tempfile.TemporaryDirectory(prefix="math_audio_") as tmp:
        work = Path(tmp)

        async def one(i: int, sub: dict[str, Any]) -> tuple[Path, float]:
            """合成并解码第 i 句，返回 (wav 路径, 真实时长)。"""
            cue_mp3, cue_wav = work / f"cue_{i:02d}.mp3", work / f"cue_{i:02d}.wav"
            async with sem:
                await _tts_sentence(to_spoken_math(sub["text"]), cue_mp3)
            return cue_wav, await asyncio.to_thread(_decode_wav, cue_mp3, cue_wav)

        results = await asyncio.gather(*(one(i, sub) for i, sub in enumerate(subtitles)))
        wavs = [r[0] for r in results]
        durations = [r[1] for r in results]
        out_tmp = mp3.with_name(f".{mp3.stem}.{os.getpid()}.tmp.mp3")
        try:
            total, starts = await asyncio.to_thread(
                _mix_scene, wavs, durations, out_tmp, BGM_PATH if bgm_exists else None,
            )
            os.replace(out_tmp, mp3)
        finally:
            out_tmp.unlink(missing_ok=True)

    cues = [
        {"text": sub["text"], "start": round(start, 2), "end": round(start + dur, 2)}
        for sub, start, dur in zip(subtitles, starts, durations)
    ]
    data = {
        "course_id": course_id,
        "scene_idx": scene_idx,
        "audio_url": _public_url(course_id, mp3),
        "duration": round(total, 2),
        "cues": cues,
        "has_bgm": bgm_exists,
        "voice": DEFAULT_MATH_VOICE,
    }
    meta_tmp = meta.with_name(f".{meta.stem}.{os.getpid()}.tmp.json")
    meta_tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    os.replace(meta_tmp, meta)
    logger.info("数学课配音已生成 %s 第 %d 幕 %.2fs（BGM=%s）", course_id, scene_idx, total, bgm_exists)
    return data


async def ensure_scene_audio(course_id: str, scene_idx: int) -> dict[str, Any]:
    """返回某集某幕的老师配音（audio_url / duration / cues 等）；未缓存则即时合成并落盘。

    课程不存在抛 KeyError；幕次越界抛 IndexError；合成失败抛 RuntimeError。
    """
    course = _course_or_raise(course_id)
    scene = _scene_or_raise(course, scene_idx)
    mp3, meta, bgm_exists = _scene_paths(course_id, scene_idx, scene)
    cached = _read_cached(mp3, meta)
    if cached is not None:
        return cached
    lock = _SCENE_LOCKS.setdefault(f"{course_id}:{scene_idx}", asyncio.Lock())
    async with lock:
        cached = _read_cached(mp3, meta)  # 等锁期间可能已被其他请求合成
        if cached is not None:
            return cached
        return await _synthesize_scene(course_id, scene_idx, scene, mp3, meta, bgm_exists)


def get_course_audio_manifest(course_id: str) -> dict[str, Any]:
    """只读检查本集各幕配音缓存（不触发合成）；课程不存在抛 KeyError。"""
    course = _course_or_raise(course_id)
    scenes: list[dict[str, Any]] = []
    for idx, scene in enumerate(course["spec"]["scenes"]):
        mp3, meta, _ = _scene_paths(course_id, idx, scene)
        data = _read_cached(mp3, meta)
        scenes.append({
            "scene_idx": idx,
            "ready": data is not None,
            "audio_url": data.get("audio_url") if data else None,
            "duration": data.get("duration") if data else None,
            "cues": data.get("cues") if data else None,
        })
    return {
        "course_id": course_id,
        "ready_count": sum(1 for s in scenes if s["ready"]),
        "total_count": len(scenes),
        "scenes": scenes,
    }
