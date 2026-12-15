"""Three.js / Blender 3D 工作台双档位渲染计费单一真相源：报价、TaskRun 预扣与实耗记账共用同一公式。

口径：渲染费 = max(成片秒数, 2) × 档位单价（分/秒）× 帧率系数，再乘系统全局 billing_markup；
- 标准版（threejs）：默认 1 分/秒
- 电影级精渲（blender）：默认 3 分/秒（RTX 3090 EEVEE Next GPU 光影精渲）
走平台付费 TTS 时再叠加按 billing_est_tts_tokens 估算的配音费（edge-tts / 本地 IndexTTS / 无配音免费）。
"""

from __future__ import annotations

import logging
import math
from typing import Any, Literal

from app.config import get_settings

logger = logging.getLogger(__name__)

RenderEngine = Literal["threejs", "blender", "blender_cycles"]

# 标准版（Three.js）默认单价：1 分/秒
DEFAULT_THREEJS_FEN_PER_SEC = 1
# 电影级精渲（Blender EEVEE Next GPU）默认单价：3 分/秒
DEFAULT_BLENDER_FEN_PER_SEC = 3
# 漫剧光追档（Blender Cycles GPU 路径追踪 + AI 降噪）默认单价：6 分/秒
DEFAULT_BLENDER_CYCLES_FEN_PER_SEC = 6
# 60fps 渲染帧数翻倍，按 1.5 倍系数计费；30fps 为 1.0
FPS60_MULTIPLIER = 1.5
# 单片最短计费秒数，与单幕最短时长一致
MIN_BILLED_SECONDS = 2.0
# 剧本缺省单幕时长（秒），与 audio_sync 的回退时长一致
DEFAULT_SCENE_SECONDS = 6.0


def normalize_render_engine(engine: str | None) -> RenderEngine:
    """规范化渲染引擎标识：非法值回退标准版 threejs。"""
    raw = str(engine or "").strip().lower()
    if raw == "blender_cycles":
        return "blender_cycles"
    if raw == "blender":
        return "blender"
    return "threejs"


def threejs_rate_fen_per_sec(settings=None, *, render_engine: str = "threejs") -> int:
    """返回指定渲染档位的生效单价（分/秒）：后台/env 配置 > 0 时以配置为准，否则用档位默认值。"""
    s = settings or get_settings()
    eng = normalize_render_engine(render_engine)
    if eng == "blender_cycles":
        attr, fallback = "blender_cycles_render_fen_per_sec", DEFAULT_BLENDER_CYCLES_FEN_PER_SEC
    elif eng == "blender":
        attr, fallback = "blender_render_fen_per_sec", DEFAULT_BLENDER_FEN_PER_SEC
    else:
        attr, fallback = "threejs_render_fen_per_sec", DEFAULT_THREEJS_FEN_PER_SEC
    try:
        configured = int(getattr(s, attr, 0) or 0)
    except (TypeError, ValueError):
        configured = 0
    return configured if configured > 0 else fallback


def threejs_fps_multiplier(fps: int | None) -> float:
    """帧率计费系数：≥60fps 为 1.5，其余为 1.0。"""
    return FPS60_MULTIPLIER if int(fps or 30) >= 60 else 1.0


def threejs_render_cost_fen(
    total_seconds: float,
    *,
    fps: int = 30,
    render_engine: str = "threejs",
    settings=None,
) -> int:
    """按成片秒数与渲染档位计算渲染成本（分，未乘 billing_markup），至少 1 分。"""
    s = settings or get_settings()
    rate = threejs_rate_fen_per_sec(s, render_engine=render_engine)
    mult = threejs_fps_multiplier(fps)
    return max(1, math.ceil(max(float(total_seconds or 0), MIN_BILLED_SECONDS) * rate * mult - 1e-9))


def uses_paid_platform_tts(tts_provider: str, voice_id: str) -> bool:
    """是否走平台付费 TTS：auto 且音色不是 edge:/local: 前缀时为真。"""
    provider = (tts_provider or "auto").strip()
    vid = (voice_id or "").strip()
    if provider != "auto":
        return False
    return not (vid.startswith("edge:") or vid.startswith("local:"))


def _estimate_tts_fen(scene_count: int, settings) -> int:
    """平台 TTS 预估费（分）：沿用科普整片配音公式 billing_est_tts_tokens × 幕数，再乘估价缓冲。"""
    from app.services.billing.pricing import charge_fen_for_tokens

    _, charge = charge_fen_for_tokens(
        int(settings.billing_est_tts_tokens or 0) * max(scene_count, 1), "tts", settings=settings
    )
    buf = float(getattr(settings, "billing_estimate_buffer", 1.2) or 1.2)
    return max(1, math.ceil(max(0, int(charge)) * buf)) if charge > 0 else 0


def spec_total_seconds(spec: dict[str, Any] | None) -> float:
    """按剧本各幕时长（单幕至少 2 秒，缺省 6 秒）累计整片秒数。"""
    scenes = (spec or {}).get("scenes") or []
    total = 0.0
    for sc in scenes:
        try:
            dur = float((sc or {}).get("duration") or DEFAULT_SCENE_SECONDS)
        except (TypeError, ValueError, AttributeError):
            dur = DEFAULT_SCENE_SECONDS
        total += max(MIN_BILLED_SECONDS, dur)
    return total


def estimate_threejs_render_quote(
    spec: dict[str, Any] | None,
    *,
    fps: int = 30,
    tts_provider: str = "auto",
    voice_id: str = "",
    render_engine: str = "threejs",
    settings=None,
) -> dict[str, Any]:
    """生成透明报价：档位渲染费（含加价系数）+ 平台配音费，供报价接口与 TaskRun 预扣共用。"""
    from app.services.billing.pricing import user_charge_fen

    s = settings or get_settings()
    eng = normalize_render_engine(render_engine)
    scenes = (spec or {}).get("scenes") or []
    total_seconds = spec_total_seconds(spec)
    fps_val = int(fps or 30)
    rate = threejs_rate_fen_per_sec(s, render_engine=eng)
    mult = threejs_fps_multiplier(fps_val)
    render_cost_fen = threejs_render_cost_fen(total_seconds, fps=fps_val, render_engine=eng, settings=s)
    render_charge_fen = user_charge_fen(render_cost_fen, s)
    paid_tts = uses_paid_platform_tts(tts_provider, voice_id)
    tts_charge_fen = _estimate_tts_fen(len(scenes), s) if paid_tts else 0
    return {
        "billing_enabled": bool(getattr(s, "billing_enabled", False)),
        "render_engine": eng,
        "total_seconds": round(total_seconds, 1),
        "scene_count": len(scenes),
        "fps": fps_val,
        "rate_fen_per_sec": rate,
        "fps_multiplier": mult,
        "render_fen": render_charge_fen,
        "tts_fen": tts_charge_fen,
        "estimated_fen": render_charge_fen + tts_charge_fen,
    }


async def record_threejs_render_usage(
    task_id: int,
    user_id: int,
    *,
    actual_seconds: float,
    fps: int,
    aspect: str,
    render_engine: str = "threejs",
) -> int:
    """成片落盘后按实际秒数与渲染档位写入 usage_events，交由 settle_task 多退少补。"""
    from app.database import AsyncSessionLocal
    from app.services.billing import record_line

    eng = normalize_render_engine(render_engine)
    fps_val = int(fps or 30)
    cost_fen = threejs_render_cost_fen(actual_seconds, fps=fps_val, render_engine=eng)
    if eng == "blender_cycles":
        model_name = f"blender_cycles_{fps_val}fps"
    elif eng == "blender":
        model_name = f"blender_eevee_{fps_val}fps"
    else:
        model_name = f"threejs_{fps_val}fps"
    try:
        async with AsyncSessionLocal() as db:
            await record_line(
                db,
                user_id=int(user_id),
                task_run_id=int(task_id),
                billing_key="threejs_render",
                provider=eng,
                model=model_name,
                raw={
                    "cost_fen": cost_fen,
                    "seconds": round(float(actual_seconds or 0), 2),
                    "fps": fps_val,
                    "aspect": aspect,
                    "render_engine": eng,
                },
                domain="kepu",
            )
            await db.commit()
    except Exception:  # noqa: BLE001
        logger.exception("3D render billing record failed task=%s engine=%s", task_id, eng)
        return 0
    return cost_fen
