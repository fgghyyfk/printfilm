"""测试 Three.js / Blender 双档位阶梯计费与 ASS 高亮字幕生成。"""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace

from app.services.threejs_studio.billing import (
    DEFAULT_BLENDER_FEN_PER_SEC,
    DEFAULT_THREEJS_FEN_PER_SEC,
    estimate_threejs_render_quote,
    threejs_rate_fen_per_sec,
    threejs_render_cost_fen,
)
from app.services.threejs_studio.blender_client import _format_ass_highlight, build_ass_subtitles


def _fake_settings(**overrides):
    defaults = {
        "billing_enabled": True,
        "billing_markup": 1.0,
        "billing_estimate_buffer": 1.2,
        "billing_est_tts_tokens": 200,
        "threejs_render_fen_per_sec": 0,
        "blender_render_fen_per_sec": 0,
    }
    defaults.update(overrides)
    return SimpleNamespace(**defaults)


def test_dual_tier_rates_and_costs() -> None:
    s = _fake_settings()
    assert threejs_rate_fen_per_sec(s, render_engine="threejs") == DEFAULT_THREEJS_FEN_PER_SEC
    assert threejs_rate_fen_per_sec(s, render_engine="blender") == DEFAULT_BLENDER_FEN_PER_SEC
    # 100s @ 30fps: standard=100 分, blender=300 分; 60fps: 1.5x
    assert threejs_render_cost_fen(100.0, fps=30, render_engine="threejs", settings=s) == 100
    assert threejs_render_cost_fen(100.0, fps=30, render_engine="blender", settings=s) == 300
    assert threejs_render_cost_fen(100.0, fps=60, render_engine="blender", settings=s) == 450

    custom = _fake_settings(blender_render_fen_per_sec=5)
    assert threejs_rate_fen_per_sec(custom, render_engine="blender") == 5
    assert threejs_render_cost_fen(40.0, fps=30, render_engine="blender", settings=custom) == 200


def test_dual_tier_quote_matches_engine() -> None:
    s = _fake_settings()
    spec = {"scenes": [{"id": "s1", "duration": 30.0}, {"id": "s2", "duration": 30.0}]}
    q_std = estimate_threejs_render_quote(
        spec, fps=30, tts_provider="edge_tts", voice_id="edge:zh-CN-XiaoxiaoNeural", render_engine="threejs", settings=s
    )
    q_bld = estimate_threejs_render_quote(
        spec, fps=30, tts_provider="edge_tts", voice_id="edge:zh-CN-XiaoxiaoNeural", render_engine="blender", settings=s
    )
    assert q_std["render_engine"] == "threejs"
    assert q_std["estimated_fen"] == 60
    assert q_bld["render_engine"] == "blender"
    assert q_bld["rate_fen_per_sec"] == 3
    assert q_bld["estimated_fen"] == 180


def test_ass_subtitle_highlight_and_generation(tmp_path: Path) -> None:
    formatted = _format_ass_highlight("两边同时减掉[[三个]]方块")
    assert "{\\c&H00E6FF&\\b1}三个{\\r}" in formatted

    spec = {
        "aspect": "16:9",
        "scenes": [
            {
                "id": "s1",
                "stepLabel": "01 / 02",
                "title": "天平解方程",
                "start": 0.0,
                "duration": 6.0,
                "subtitles": [{"text": "先看[[2x + 3 = 11]]", "start": 0.2, "end": 5.5}],
            }
        ],
    }
    ass_file = build_ass_subtitles(spec, "16:9", tmp_path / "overlay.ass")
    text = ass_file.read_text(encoding="utf-8")
    assert "PlayResX: 1280" in text
    assert "天平解方程" in text
    assert "2x + 3 = 11" in text
