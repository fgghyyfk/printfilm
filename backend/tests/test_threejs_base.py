"""Three.js 3D 科普底座模式（pipeline_mode=threejs_base）纯单测。"""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from app.api.templates import list_templates
from app.services.billing.estimates import estimate_phase_fen
from app.services.creation_templates import CREATION_TEMPLATE_IDS, THREEJS_TEMPLATE_IDS
from app.services.kepu_stages import is_threejs, resolve_kepu_billing_phase
from app.services.tasks.queues import task_queue
from app.services.templates_seed import TEMPLATES
from app.services.threejs.schema import (
    assemble_runtime_spec,
    normalize_threejs_storyboard,
    strip_markup,
)


def _tpl(template_id: str) -> SimpleNamespace:
    return SimpleNamespace(**next(item for item in TEMPLATES if item["id"] == template_id))


def test_strip_markup_keeps_spoken_text():
    assert strip_markup("短短三年算力暴涨[[十点四倍]]，太强了！") == "短短三年算力暴涨十点四倍，太强了！"


def test_normalize_storyboard_clamps_all_four_bases_and_mascot():
    raw = {
        "series": "芯片科普",
        "theme": "unknown_theme",
        "bpm": 999,
        "scenes": [
            {
                "base": "knowledge_charts",
                "title": "算力曲线",
                "subtitles": [{"text": "增长[[十倍]]"}],
                "config": {
                    "chartType": "invalid",
                    "bars": [{"label": f"Y{i}", "value": i * 10} for i in range(10)],
                },
            },
            {
                "base": "stage_pk",
                "title": "新旧 PK",
                "config": {
                    "contenders": [
                        {"name": "A", "score": 40, "winner": True, "perks": ["1", "2", "3", "4"]},
                        {"name": "B", "score": 98, "winner": True, "perks": ["快"]},
                    ],
                },
            },
        ],
    }
    plan = normalize_threejs_storyboard(
        raw,
        default_theme="cyber_lab",
        default_mascot={"enabled": False, "mode": "none"},
    )
    assert plan.theme == "cyber_lab"
    assert plan.bpm == 160
    assert len(plan.scenes) == 2
    assert len(plan.scenes[0].config["bars"]) == 6
    assert plan.scenes[0].config["chartType"] == "combo"
    assert plan.scenes[0].config["mascot"] == {"enabled": False}
    winners = [c for c in plan.scenes[1].config["contenders"] if c.get("winner")]
    assert len(winners) == 1
    assert len(plan.scenes[1].config["contenders"][0]["perks"]) == 3


def test_assemble_runtime_spec_merges_project_and_shots():
    project = SimpleNamespace(
        title="芯片科普",
        output_ratio="16:9",
        threejs_spec={"series": "AI 芯片", "theme": "emerald_bio", "bpm": 116, "mascot": {"enabled": False}},
    )
    shots = [
        SimpleNamespace(
            shot_no=2,
            duration=6.5,
            narration="实测对比",
            overlay_title="实测 PK",
            overlay_subtitle="能量柱",
            threejs_scene={"base": "stage_pk", "config": {"contenders": []}},
        ),
        SimpleNamespace(
            shot_no=1,
            duration=5.0,
            narration="算力爆发",
            overlay_title="算力曲线",
            overlay_subtitle="3D 柱图",
            threejs_scene={"base": "knowledge_charts", "config": {"bars": []}},
        ),
    ]
    spec = assemble_runtime_spec(project, shots)
    assert spec["aspect"] == "16:9"
    assert spec["theme"] == "emerald_bio"
    assert [sc["base"] for sc in spec["scenes"]] == ["knowledge_charts", "stage_pk"]
    assert spec["scenes"][0]["start"] == 0.0
    assert spec["scenes"][1]["start"] == 5.0
    assert spec["total_duration"] == 11.5


def test_threejs_stages_queue_and_billing(monkeypatch):
    project = SimpleNamespace(
        id=10,
        pipeline_mode="threejs_base",
        threejs_spec={"tts_provider": "platform"},
        shots=[],
    )
    assert is_threejs(project)
    assert resolve_kepu_billing_phase(project) == "script"

    project.shots = [SimpleNamespace(duration=6.0, audio_url=None, image_url=None, video_url=None)]
    assert resolve_kepu_billing_phase(project) == "assets"

    project.threejs_spec = {
        "tts_provider": "platform",
        "master_audio_url": "https://cdn.example.com/master.wav",
        "audio_features_url": "https://cdn.example.com/features.json",
    }
    assert resolve_kepu_billing_phase(project) == "compose"

    assert task_queue("project_pipeline", {"pipeline_mode": "threejs_base", "phase": "assets"}) == "text"
    assert task_queue("project_pipeline", {"pipeline_mode": "threejs_base", "phase": "compose"}) == "render"
    assert task_queue("project_compose_only", {"pipeline_mode": "threejs_base"}) == "render"

    settings_free = SimpleNamespace(threejs_render_fen_per_sec=0)
    assert estimate_phase_fen(project, "compose", settings=settings_free) == 0
    settings_paid = SimpleNamespace(threejs_render_fen_per_sec=2)
    assert estimate_phase_fen(project, "compose", settings=settings_paid) == 12


@pytest.mark.asyncio
async def test_templates_endpoint_supports_threejs_engine_without_breaking_default():
    rows = [_tpl(tid) for tid in THREEJS_TEMPLATE_IDS]
    result = Mock()
    result.scalars.return_value.all.return_value = rows
    db = SimpleNamespace(execute=AsyncMock(return_value=result))

    data = await list_templates(db, engine="threejs_base")
    assert tuple(item["id"] for item in data) == THREEJS_TEMPLATE_IDS
    assert all(item["render_engine"] == "threejs_base" for item in data)
    assert set(CREATION_TEMPLATE_IDS).isdisjoint(set(THREEJS_TEMPLATE_IDS))
