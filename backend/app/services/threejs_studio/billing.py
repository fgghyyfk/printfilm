"""Three.js 3D 工作台渲染计费单一真相源：报价、TaskRun 预扣估价与成片实耗记账共用同一套公式。

口径：渲染费 = max(成片秒数, 2) × 单价（分/秒）× 帧率系数，再乘系统全局 billing_markup；
走平台付费 TTS 时再叠加按 billing_est_tts_tokens 估算的配音费（edge-tts / 本地 IndexTTS / 无配音免费）。
"""

from __future__ import annotations

import logging
import math
from typing import Any

from app.config import get_settings

logger = logging.getLogger(__name__)

# 后台未配置（或配置为 0）时的兜底单价：1 分/秒，3.5 分钟成片约 ¥2.10
DEFAULT_THREEJS_FEN_PER_SEC = 1
# 60fps 渲染帧数翻倍，按 1.5 倍系数计费；30fps 为 1.0
FPS60_MULTIPLIER = 1.5
# 单片最短计费秒数，与单幕最短时长一致
MIN_BILLED_SECONDS = 2.0
# 剧本缺省单幕时长（秒），与 audio_sync 的回退时长一致
DEFAULT_SCENE_SECONDS = 6.0


def threejs_rate_fen_per_sec(settings=None) -> int:
    """返回生效单价（分/秒）：后台/env 配置 > 0 时以配置为准，否则回退默认 1 分/秒。"""
    s = settings or get_settings()
    try:
        configured = int(getattr(s, "threejs_render_fen_per_sec", 0) or 0)
    except (TypeError, ValueError):
        configured = 0
    return configured if configured > 0 else DEFAULT_THREEJS_FEN_PER_SEC


def threejs_fps_multiplier(fps: int | None) -> float:
    """帧率计费系数：≥60fps 为 1.5，其余为 1.0。"""
    return FPS60_MULTIPLIER if int(fps or 30) >= 60 else 1.0


def threejs_render_cost_fen(total_seconds: float, *, fps: int = 30, settings=None) -> int:
    """按成片秒数计算渲染成本（分，未乘 billing_markup），至少 1 分。"""
    s = settings or get_settings()
    rate = threejs_rate_fen_per_sec(s)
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
    settings=None,
) -> dict[str, Any]:
    """生成透明报价：渲染费（含加价系数）+ 平台配音费，供报价接口与 TaskRun 预扣共用。"""
    from app.services.billing.pricing import user_charge_fen

    s = settings or get_settings()
    scenes = (spec or {}).get("scenes") or []
    total_seconds = spec_total_seconds(spec)
    fps_val = int(fps or 30)
    rate = threejs_rate_fen_per_sec(s)
    mult = threejs_fps_multiplier(fps_val)
    render_cost_fen = threejs_render_cost_fen(total_seconds, fps=fps_val, settings=s)
    render_charge_fen = user_charge_fen(render_cost_fen, s)
    paid_tts = uses_paid_platform_tts(tts_provider, voice_id)
    tts_charge_fen = _estimate_tts_fen(len(scenes), s) if paid_tts else 0
    return {
        "billing_enabled": bool(getattr(s, "billing_enabled", False)),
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
    task_id: int, user_id: int, *, actual_seconds: float, fps: int, aspect: str
) -> int:
    """成片落盘后按实际秒数写入 usage_events，交由 settle_task 多退少补；返回记录的成本（分）。

    与 kepu_avatar._record_avatar_usage 一致：记账失败只记日志不打断交付（结算时按无用量全退）。
    """
    from app.database import AsyncSessionLocal
    from app.services.billing import record_line

    fps_val = int(fps or 30)
    cost_fen = threejs_render_cost_fen(actual_seconds, fps=fps_val)
    try:
        async with AsyncSessionLocal() as db:
            await record_line(
                db,
                user_id=int(user_id),
                task_run_id=int(task_id),
                billing_key="threejs_render",
                provider="threejs",
                model=f"threejs_{fps_val}fps",
                raw={"cost_fen": cost_fen, "seconds": round(float(actual_seconds or 0), 2),
                     "fps": fps_val, "aspect": aspect},
                domain="kepu",
            )
            await db.commit()
    except Exception:  # noqa: BLE001
        logger.exception("threejs render billing record failed task=%s", task_id)
        return 0
    return cost_fen
