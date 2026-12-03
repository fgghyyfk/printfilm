"""Three.js 科普底座服务单元测试（纯单测，无需数据库连接）。"""

from __future__ import annotations

import pytest

from app.services.tasks.handlers import get_task_handler
from app.services.threejs_studio import (
    THREEJS_BASES,
    get_preset_spec,
    get_threejs_catalog,
    normalize_threejs_spec,
    plan_threejs_spec,
    recommend_base_sequence,
)


TECH_IDS = {
    "knowledge_charts",
    "exploded_anatomy",
    "factory_pipeline",
    "stage_pk",
    "globe_route",
    "timeline_evolution",
    "orbit_ecosystem",
    "micro_particles",
}
CARTOON_IDS = {"cartoon_island", "cartoon_classroom", "cartoon_town", "cartoon_versus"}
MATH_IDS = {
    "math_tenframe",
    "math_array_grid",
    "math_bar_model",
    "math_fraction_pie",
    "math_geometry_net",
    "math_balance_scale",
}
MATH_THEME_IDS = {"math_notebook", "math_chalkboard"}
GRADES = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"]


def test_catalog_contains_eighteen_bases_and_presets():
    cat = get_threejs_catalog()
    base_ids = {b["id"] for b in cat["bases"]}
    assert base_ids == TECH_IDS | CARTOON_IDS | MATH_IDS
    assert len(THREEJS_BASES) == 18
    assert len(cat["combos"]) >= 8
    assert len(cat["style_tones"]) >= 4
    assert cat["studio_url"] == "/static/threejs-studio/studio.html"
    assert len(cat["presets"]) == 10


def test_catalog_style_groups_partition_bases():
    cat = get_threejs_catalog()
    groups = {g["id"]: g for g in cat["style_groups"]}
    assert [g["id"] for g in cat["style_groups"]] == ["math_edu", "cartoon", "tech"]
    assert groups["math_edu"]["name"] == "小学数学动画解法"
    assert groups["cartoon"]["name"] == "卡通微缩风"
    assert groups["tech"]["name"] == "科技信息流"
    assert all(g["badge"] and g["desc"] for g in groups.values())
    by_group: dict[str, set[str]] = {"math_edu": set(), "cartoon": set(), "tech": set()}
    for b in cat["bases"]:
        by_group[b["style_group"]].add(b["id"])
        assert b["thumbnail"] == f"/static/threejs-studio/thumbnails/{b['id']}.jpg"
        assert b["sample_scene"]["base"] == b["id"]
        assert b["sample_scene"]["theme"] in {t["id"] for t in cat["themes"]}
    assert by_group == {"math_edu": MATH_IDS, "cartoon": CARTOON_IDS, "tech": TECH_IDS}
    theme_ids = {t["id"] for t in cat["themes"]}
    assert {"pastel_sky", "candy_clay", "sunny_meadow"} <= theme_ids
    cartoon_combos = [c for c in cat["combos"] if c["style_group"] == "cartoon"]
    assert len(cartoon_combos) >= 2
    assert all(set(c["base_ids"]) <= CARTOON_IDS for c in cartoon_combos)


def test_cartoon_preset_normalizes_with_cartoon_bases():
    raw = get_preset_spec("cartoon_sky_blue")
    assert raw is not None
    spec = normalize_threejs_spec(raw, aspect="16:9", mascot_mode="none")
    assert [s["base"] for s in spec["scenes"]] == ["cartoon_island", "cartoon_classroom", "cartoon_versus"]
    assert spec["theme"] == "pastel_sky"
    assert all(s["theme"] in {"pastel_sky", "candy_clay", "sunny_meadow"} for s in spec["scenes"])
    assert spec["scenes"][2]["config"]["contenders"][1]["winner"] is True


def test_recommend_cartoon_topic_stays_in_cartoon_group():
    seq = recommend_base_sequence("生活冷知识：为什么下雨后天空会有彩虹", 6)
    assert len(seq) == 6
    assert set(seq[:4]) == CARTOON_IDS
    assert all(seq[i] != seq[i + 1] for i in range(len(seq) - 1))


def test_recommend_tech_topic_never_mixes_cartoon():
    seq = recommend_base_sequence("芯片算力与制程工艺", 8)
    assert set(seq) <= TECH_IDS


def test_math_themes_and_combos_stay_in_math_group():
    cat = get_threejs_catalog()
    assert MATH_THEME_IDS <= {t["id"] for t in cat["themes"]}
    math_combos = {c["id"]: c for c in cat["combos"] if c["style_group"] == "math_edu"}
    assert set(math_combos) == {"math_lower_grades", "math_upper_grades"}
    assert all(set(c["base_ids"]) <= MATH_IDS for c in math_combos.values())
    math_bases = [b for b in cat["bases"] if b["style_group"] == "math_edu"]
    assert all(b["sample_scene"]["theme"] in MATH_THEME_IDS for b in math_bases)
    assert all("[[" in b["sample_scene"]["subtitles"][0]["text"] for b in math_bases)


def test_math_grade_presets_cover_six_grades_with_multiple_bases():
    cat = get_threejs_catalog()
    math_presets = [p for p in cat["presets"] if p.get("group") == "math_edu"]
    assert [p["id"] for p in math_presets] == [f"math_grade{i}" for i in range(1, 7)]
    assert [p["grade"] for p in math_presets] == GRADES
    for p in math_presets:
        scenes = p["spec"]["scenes"]
        assert len(scenes) == 4
        assert {s["base"] for s in scenes} <= MATH_IDS
        assert len({s["base"] for s in scenes}) >= 2
        assert all(s["theme"] in MATH_THEME_IDS for s in scenes)
        assert all("[[" in s["subtitles"][0]["text"] for s in scenes)
        raw = get_preset_spec(p["id"])
        assert raw is not None
        spec = normalize_threejs_spec(raw, aspect="9:16", mascot_mode="none")
        assert [s["base"] for s in spec["scenes"]] == [s["base"] for s in scenes]
    other = [p for p in cat["presets"] if p.get("group") != "math_edu"]
    assert len(other) == 4


def test_math_grade_preset_numbers_are_correct():
    """逐套核对 1~6 年级课程关键配置的算术结果与 KPI 一致。"""
    scenes = {s["id"]: s for p in get_threejs_catalog()["presets"] if p.get("group") == "math_edu" for s in p["spec"]["scenes"]}
    ten = scenes["g1_make_ten"]["config"]
    assert ten["left"] + ten["moveCount"] == 10 and ten["left"] + ten["right"] == scenes["g1_make_ten"]["kpis"][0]["to"] == 13
    brk = scenes["g1_break_ten"]["config"]
    assert 10 - brk["moveCount"] + brk["right"] == scenes["g1_break_ten"]["kpis"][0]["to"] == 5
    for sid in ("g2_grid", "g2_split", "g3_grid", "g4_rect"):
        cfg = scenes[sid]["config"]
        assert cfg["rows"] * cfg["cols"] == scenes[sid]["kpis"][0]["to"] == 24
    split = scenes["g2_split"]["config"]
    assert split["rows"] * split["splitCol"] + split["rows"] * (split["cols"] - split["splitCol"]) == 24
    for sid, x in (("g1_balance", 8), ("g3_balance", 8), ("g5_balance", 3), ("g6_eq1", 4), ("g6_eq2", 4)):
        cfg = scenes[sid]["config"]
        assert cfg["leftUnits"] - cfg["removeUnits"] == 0
        assert (cfg["rightUnits"] - cfg["removeUnits"]) / cfg["leftX"] == x == scenes[sid]["kpis"][0]["to"]
    for sid in ("g3_times", "g3_diff"):
        bars = scenes[sid]["config"]["bars"]
        assert sum(seg["value"] for b in bars for seg in b["segments"]) == 24
    eq_bars = scenes["g6_bar"]["config"]["bars"]
    assert sum(s["value"] for s in eq_bars[0]["segments"]) == sum(s["value"] for s in eq_bars[1]["segments"]) == 11
    pie = scenes["g5_add"]["config"]
    cd = pie["commonDen"]
    assert pie["left"]["num"] * cd // pie["left"]["den"] + pie["right"]["num"] * cd // pie["right"]["den"] == 5
    box = scenes["g6_box"]["config"]
    l, w, h = box["length"], box["width"], box["boxHeight"]
    assert 2 * (l * w + l * h + w * h) == scenes["g6_box"]["kpis"][0]["to"] == 52
    para = scenes["g4_practice"]["config"]
    assert para["base"] * para["height"] == scenes["g4_practice"]["kpis"][0]["to"] == 15


@pytest.mark.parametrize(
    ("topic", "first"),
    [("一年级凑十法：8 加 5 怎么算", "math_tenframe"), ("五年级分数通分与平行四边形面积", "math_bar_model")],
)
def test_recommend_math_topic_stays_in_math_group(topic, first):
    seq = recommend_base_sequence(topic, 8)
    assert len(seq) == 8
    assert seq[0] == first
    assert set(seq) <= MATH_IDS
    assert all(seq[i] != seq[i + 1] for i in range(len(seq) - 1))


@pytest.mark.asyncio
async def test_plan_fallback_for_math_topic_uses_math_bases(monkeypatch):
    async def _raise_unavailable(*_args, **_kwargs):
        raise RuntimeError("mock llm offline")

    monkeypatch.setattr("app.services.threejs_studio.planner.chat_completions", _raise_unavailable)
    spec, used_fallback = await plan_threejs_spec("六年级解方程与长方体表面积", base_ids=[], scene_count=5)
    assert used_fallback is True
    assert len(spec["scenes"]) == 5
    assert {s["base"] for s in spec["scenes"]} <= MATH_IDS
    assert all(s["theme"] in MATH_THEME_IDS for s in spec["scenes"])


def test_preset_spec_normalizes_and_applies_mascot_policy():
    raw = get_preset_spec("ai_chip_hybrid")
    assert raw is not None
    spec = normalize_threejs_spec(raw, aspect="16:9", fps=60, mascot_mode="none")
    assert spec["aspect"] == "16:9"
    assert spec["fps"] == 60
    assert len(spec["scenes"]) == 4
    assert all(sc["config"]["mascot"]["enabled"] is False for sc in spec["scenes"])

    spec_2d = normalize_threejs_spec(
        raw,
        mascot_mode="2d_sprite",
        mascot_image_url="/static/mock/local/default.jpg",
    )
    assert spec_2d["scenes"][0]["config"]["mascot"]["mode"] == "2d_sprite"
    assert spec_2d["scenes"][0]["config"]["mascot"]["enabled"] is True


def test_normalize_rejects_empty_or_oversized_scenes():
    with pytest.raises(ValueError):
        normalize_threejs_spec({"scenes": []})
    with pytest.raises(ValueError):
        normalize_threejs_spec({"scenes": [{"base": "knowledge_charts"}] * 11})


@pytest.mark.asyncio
async def test_plan_fallback_returns_valid_multi_base_spec(monkeypatch):
    async def _raise_unavailable(*_args, **_kwargs):
        raise RuntimeError("mock llm offline")

    monkeypatch.setattr("app.services.threejs_studio.planner.chat_completions", _raise_unavailable)
    spec, used_fallback = await plan_threejs_spec(
        "固态电池为什么更安全",
        base_ids=["knowledge_charts", "exploded_anatomy", "factory_pipeline", "stage_pk"],
        aspect="9:16",
        mascot_mode="none",
    )
    assert used_fallback is True
    assert [s["base"] for s in spec["scenes"]] == [
        "knowledge_charts",
        "exploded_anatomy",
        "factory_pipeline",
        "stage_pk",
    ]
    assert spec["aspect"] == "9:16"


@pytest.mark.asyncio
async def test_plan_fallback_supports_all_eighteen_bases(monkeypatch):
    async def _raise_unavailable(*_args, **_kwargs):
        raise RuntimeError("mock llm offline")

    monkeypatch.setattr("app.services.threejs_studio.planner.chat_completions", _raise_unavailable)
    for bid in sorted(TECH_IDS | CARTOON_IDS | MATH_IDS):
        spec, used_fallback = await plan_threejs_spec("早餐避坑小课堂", base_ids=[bid], mascot_mode="none")
        assert used_fallback is True
        assert spec["scenes"][0]["base"] == bid
        assert spec["scenes"][0]["config"]["mascot"]["enabled"] is False


@pytest.mark.parametrize("count", [1, 3, 4, 5, 8])
def test_recommend_base_sequence_matches_scene_count(count):
    seq = recommend_base_sequence("跨境精华溯源：从产地到保税仓", count)
    assert len(seq) == count
    assert all(bid in {b["id"] for b in THREEJS_BASES} for bid in seq)
    assert all(seq[i] != seq[i + 1] for i in range(len(seq) - 1))
    if count >= 1:
        assert seq[0] == "globe_route"


def test_recommend_base_sequence_clamps_out_of_range_count():
    assert len(recommend_base_sequence("芯片", 0)) == 1
    assert len(recommend_base_sequence("芯片", 99)) == 8


@pytest.mark.asyncio
@pytest.mark.parametrize("count", [3, 4, 5])
async def test_plan_fallback_without_bases_follows_scene_count(monkeypatch, count):
    async def _raise_unavailable(*_args, **_kwargs):
        raise RuntimeError("mock llm offline")

    monkeypatch.setattr("app.services.threejs_studio.planner.chat_completions", _raise_unavailable)
    spec, used_fallback = await plan_threejs_spec(
        "AI 十年演进历史与未来趋势",
        base_ids=[],
        scene_count=count,
        aspect="16:9",
    )
    assert used_fallback is True
    assert len(spec["scenes"]) == count
    assert spec["scenes"][0]["base"] == "timeline_evolution"
    assert spec["aspect"] == "16:9"


@pytest.mark.asyncio
async def test_plan_llm_output_truncated_to_scene_count(monkeypatch):
    sample = get_preset_spec("ai_chip_hybrid")
    assert sample is not None

    async def _fake_llm(*_args, **_kwargs):
        import json

        return json.dumps(sample, ensure_ascii=False)

    monkeypatch.setattr("app.services.threejs_studio.planner.chat_completions", _fake_llm)
    spec, used_fallback = await plan_threejs_spec("芯片算力", base_ids=[], scene_count=3)
    assert used_fallback is False
    assert len(spec["scenes"]) == 3


def test_plan_request_defaults_allow_empty_bases():
    from app.api.threejs_studio import ThreejsPlanRequest

    body = ThreejsPlanRequest(topic="固态电池为什么更安全")
    assert body.base_ids == []
    assert body.scene_count == 4
    with pytest.raises(ValueError):
        ThreejsPlanRequest(topic="固态电池", scene_count=9)


def test_task_handlers_registered():
    assert get_task_handler("kepu", "threejs_plan") is not None
    assert get_task_handler("kepu", "threejs_render") is not None
