"""Three.js 3D 工作台渲染计费单测：单价/帧率系数/加价系数、TaskRun 预扣分支、报价接口与实耗记账（纯单测，无需数据库）。"""

from __future__ import annotations

import math
import pytest

from app.config import get_settings
from app.models import User
from app.models_tasks import TaskRun
from app.services.billing.estimates import estimate_task_fen
from app.services.billing.pricing import billing_key_to_capability, charge_fen_for_usage
from app.services.threejs_studio.billing import (
    DEFAULT_THREEJS_FEN_PER_SEC,
    FPS60_MULTIPLIER,
    estimate_threejs_render_quote,
    record_threejs_render_usage,
    threejs_render_cost_fen,
    uses_paid_platform_tts,
)


def _settings(**overrides):
    """基于当前配置复制一份测试设置（不污染 lru_cache 单例）。"""
    base = {"threejs_render_fen_per_sec": 0, "billing_markup": 1.0, "billing_estimate_buffer": 1.0,
            "billing_enabled": True}
    return get_settings().model_copy(update={**base, **overrides})


def _spec(durations: list[float]) -> dict:
    """按各幕时长构造最小剧本。"""
    return {"scenes": [{"id": f"s{i}", "duration": d, "subtitles": [{"text": "x"}]} for i, d in enumerate(durations)]}


EDGE = "edge:zh-CN-XiaoxiaoNeural"


def test_default_rate_falls_back_to_one_fen_per_sec_at_30fps():
    s = _settings()
    assert DEFAULT_THREEJS_FEN_PER_SEC == 1
    assert threejs_render_cost_fen(208, fps=30, settings=s) == 208
    assert threejs_render_cost_fen(0.5, fps=30, settings=s) == 2  # 最短按 2 秒计
    assert threejs_render_cost_fen(10.2, fps=30, settings=s) == 11  # 向上取整


def test_60fps_multiplier_is_one_point_five():
    s = _settings()
    assert FPS60_MULTIPLIER == 1.5
    assert threejs_render_cost_fen(208, fps=60, settings=s) == 312
    assert threejs_render_cost_fen(7, fps=60, settings=s) == math.ceil(7 * 1.5)


@pytest.mark.parametrize(("rate", "fps", "expected"), [(2, 30, 416), (5, 30, 1040), (10, 60, 3120)])
def test_custom_rate_from_settings(rate, fps, expected):
    s = _settings(threejs_render_fen_per_sec=rate)
    assert threejs_render_cost_fen(208, fps=fps, settings=s) == expected


def test_quote_applies_billing_markup_and_reports_breakdown():
    s = _settings(threejs_render_fen_per_sec=1, billing_markup=1.5)
    quote = estimate_threejs_render_quote(_spec([30, 40, 38, 30, 35, 35]), fps=30, voice_id=EDGE, settings=s)
    assert quote["total_seconds"] == 208.0 and quote["scene_count"] == 6
    assert quote["rate_fen_per_sec"] == 1 and quote["fps_multiplier"] == 1.0
    assert quote["render_fen"] == 312  # 208 × 1.5 加价
    assert quote["tts_fen"] == 0  # edge-tts 免费
    assert quote["estimated_fen"] == 312 and quote["billing_enabled"] is True


def test_quote_short_scenes_and_missing_duration():
    s = _settings()
    quote = estimate_threejs_render_quote({"scenes": [{"duration": 1}, {}]}, fps=60, tts_provider="none", settings=s)
    assert quote["total_seconds"] == 8.0  # 1 秒按 2 秒、缺省 6 秒
    assert quote["render_fen"] == 12 and quote["estimated_fen"] == 12


@pytest.mark.parametrize(
    ("provider", "voice", "paid"),
    [("auto", "", True), ("auto", "BV001", True), ("auto", EDGE, False), ("edge_tts", "", False),
     ("auto", "local:narrator", False), ("local_indextts", "x", False), ("none", "", False)],
)
def test_paid_tts_detection(provider, voice, paid):
    assert uses_paid_platform_tts(provider, voice) is paid
    quote = estimate_threejs_render_quote(_spec([10, 10]), tts_provider=provider, voice_id=voice, settings=_settings())
    assert (quote["tts_fen"] > 0) is paid
    assert quote["estimated_fen"] == quote["render_fen"] + quote["tts_fen"]


async def test_estimate_task_fen_threejs_render_branch():
    s = _settings(threejs_render_fen_per_sec=2, billing_markup=1.2)
    payload = {"spec": _spec([30, 30]), "fps": 60, "tts_provider": "edge_tts", "voice_id": EDGE}
    task = TaskRun(domain="kepu", task_type="threejs_render", payload=payload)
    fen = await estimate_task_fen(None, task, settings=s)
    assert fen == math.ceil(60 * 2 * 1.5 * 1.2)  # 216
    assert fen == estimate_threejs_render_quote(payload["spec"], fps=60, tts_provider="edge_tts", voice_id=EDGE, settings=s)["estimated_fen"]


def test_threejs_render_usage_line_charges_cost_times_markup():
    assert billing_key_to_capability("threejs_render") == "video"
    s = _settings(billing_markup=1.5)
    raw = {"cost_fen": 208, "seconds": 208.0, "fps": 30, "aspect": "16:9"}
    cost, charge, from_upstream = charge_fen_for_usage(0, "threejs_render", raw_usage=raw, settings=s, model="threejs_30fps")
    assert (cost, charge, from_upstream) == (208, 312, True)


async def test_quote_api_anonymous_and_logged_in(monkeypatch):
    from app.api.threejs_studio import ThreejsQuoteRequest, quote_render

    settings = get_settings()
    monkeypatch.setattr(settings, "billing_enabled", True)
    monkeypatch.setattr(settings, "threejs_render_fen_per_sec", 0)
    monkeypatch.setattr(settings, "billing_markup", 1.0)
    body = ThreejsQuoteRequest(spec=_spec([100, 108]), aspect="16:9", fps=30, voice_id=EDGE,
                               tts_provider="edge_tts", bgm_mode="math_bgm")
    anon = await quote_render(body, user=None)
    assert anon["estimated_fen"] == 208 and anon["balance_fen"] is None and anon["sufficient"] is True
    rich = await quote_render(body, user=User(balance_fen=1000, frozen_fen=200))
    assert rich["balance_fen"] == 800 and rich["sufficient"] is True
    poor = await quote_render(body, user=User(balance_fen=300, frozen_fen=100))
    assert poor["balance_fen"] == 200 and poor["sufficient"] is False
    monkeypatch.setattr(settings, "billing_enabled", False)
    free = await quote_render(body, user=User(balance_fen=0, frozen_fen=0))
    assert free["billing_enabled"] is False and free["sufficient"] is True


def test_render_request_accepts_math_params():
    from app.api.threejs_studio import ThreejsRenderRequest

    req = ThreejsRenderRequest(spec=_spec([6]), tts_provider="edge_tts", bgm_mode="math_bgm", voice_id=EDGE)
    assert req.tts_provider == "edge_tts" and req.bgm_mode == "math_bgm"


async def test_record_usage_writes_line_with_task_and_model(monkeypatch):
    calls: list[dict] = []

    class _Session:
        """记录 commit 的假会话。"""
        committed = False

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def commit(self):
            _Session.committed = True

    async def _fake_record_line(db, **kwargs):
        calls.append(kwargs)

    monkeypatch.setattr("app.database.AsyncSessionLocal", _Session)
    monkeypatch.setattr("app.services.billing.record_line", _fake_record_line)
    monkeypatch.setattr(get_settings(), "threejs_render_fen_per_sec", 0)
    cost = await record_threejs_render_usage(42, 7, actual_seconds=210.4, fps=60, aspect="16:9")
    assert cost == math.ceil(210.4 * 1.5)
    line = calls[0]
    assert line["task_run_id"] == 42 and line["user_id"] == 7 and line["billing_key"] == "threejs_render"
    assert line["model"] == "threejs_60fps" and line["domain"] == "kepu" and line["provider"] == "threejs"
    assert line["raw"] == {"cost_fen": cost, "seconds": 210.4, "fps": 60, "aspect": "16:9"}
    assert _Session.committed is True
