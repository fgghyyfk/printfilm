"""Three.js 科普底座服务单元测试（纯单测，无需数据库连接）。"""

from __future__ import annotations

from fractions import Fraction
from pathlib import Path

import pytest

from app.services.tasks.handlers import get_task_handler
from app.services.threejs_studio.math_curriculum import MATH_COURSES, get_math_course, get_math_curriculum
from app.services.threejs_studio.math_curriculum.configs import BASE_CONFIG_KEYS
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


# ---------- 小学数学 1~6 年级 36 集课程库 ----------
_STATIC = Path(__file__).resolve().parents[1] / "static" / "threejs-studio"
_TEXT_LIMITS = {"bubbleText": 12, "formula": 30, "formulaA": 14, "formulaB": 14, "formulaTotal": 26, "totalLabel": 14,
                "answer": 28, "removeLabel": 18, "resultLabel": 10, "equation": 28, "afterRemoveText": 28,
                "removeText": 28, "divideText": 28, "resultText": 28}


def _check_math_config(base: str, cfg: dict) -> None:
    """按 bases/math_*.js 的解析规则核对 config：字段名、取值区间、文字长度与基本算术自洽。"""
    assert set(cfg) - {"mascot"} <= BASE_CONFIG_KEYS[base], (base, sorted(cfg))
    assert cfg["mascot"] == {"enabled": False, "mode": "none"}
    for key, limit in _TEXT_LIMITS.items():
        if key in cfg:
            assert isinstance(cfg[key], str) and 0 < len(cfg[key]) <= limit, (key, cfg[key])
    if base == "math_tenframe":
        if cfg["mode"] == "make_ten":
            assert 0 <= cfg["left"] <= 10 and 0 <= cfg["right"] <= 10
            assert cfg["left"] + cfg["moveCount"] == 10 and cfg["moveCount"] <= cfg["right"]
        else:
            assert cfg["mode"] == "break_ten" and cfg["left"] == 10
            assert 0 <= cfg["right"] < cfg["moveCount"] <= 10
    elif base == "math_array_grid":
        assert 1 <= cfg["rows"] <= 10 and 1 <= cfg["cols"] <= 12
        assert cfg["splitCol"] == 0 or 1 <= cfg["splitCol"] <= cfg["cols"] - 1
    elif base == "math_bar_model":
        assert 1 <= len(cfg["bars"]) <= 4
        for b in cfg["bars"]:
            assert 0 < len(b["label"]) <= 6 and 1 <= len(b["segments"]) <= 12
            for s in b["segments"]:
                assert s["value"] > 0 and s["kind"] in {"part", "unit", "extra", "blank"} and len(s["label"]) <= 8
    elif base == "math_fraction_pie":
        fr = [cfg["left"], cfg["right"]]
        assert all(1 <= f["den"] <= 12 and 0 <= f["num"] <= f["den"] for f in fr)
        cd = cfg["commonDen"]
        assert cd <= 24 and all(cd % f["den"] == 0 for f in fr) and cfg["op"] in {"add", "sub"}
        a, b = (Fraction(f["num"], f["den"]) for f in fr)
        result = a + b if cfg["op"] == "add" else a - b
        assert 0 <= result <= 1 and "=" not in cfg["resultLabel"]
        assert all(Fraction(p.strip()) == result for p in cfg["resultLabel"].split("=") if p.strip())
    elif base == "math_geometry_net":
        dims = ("base", "height") if cfg["mode"] == "parallelogram_cut" else ("length", "width", "boxHeight")
        assert cfg["mode"] in {"parallelogram_cut", "box_unfold"}
        assert all(0.5 <= cfg[k] <= 30 for k in dims)
    elif base == "math_balance_scale":
        assert 1 <= cfg["leftX"] <= 6 and 0 <= cfg["leftUnits"] <= 30 and 0 <= cfg["rightUnits"] <= 30
        assert 0 <= cfg["removeUnits"] <= min(cfg["leftUnits"], cfg["rightUnits"])
        assert cfg["rightUnits"] > cfg["leftUnits"] and len(cfg["variable"]) <= 2 and len(cfg["unitLabel"]) <= 4


def test_math_curriculum_has_36_courses_over_six_grades():
    data = get_math_curriculum()
    assert data["stats"]["course_count"] == 36 and data["stats"]["base_count"] == 6
    assert [g["grade"] for g in data["grades"]] == [1, 2, 3, 4, 5, 6]
    assert [g["label"] for g in data["grades"]] == GRADES
    assert all(g["course_count"] == 6 for g in data["grades"])
    assert {d["id"] for d in data["domains"]} == {"number_ops", "word_problems", "geometry", "algebra_ratio"}
    assert sum(d["course_count"] for d in data["domains"]) == 36
    assert data["studio_url"] == "/static/threejs-studio/studio.html"
    assert all("spec" not in c for c in data["courses"])
    ids = [c["id"] for c in MATH_COURSES]
    assert len(ids) == len(set(ids)) == 36
    for grade in range(1, 7):
        rows = [c for c in MATH_COURSES if c["grade"] == grade]
        assert [c["episode_no"] for c in rows] == [1, 2, 3, 4, 5, 6]
        assert all(c["id"].startswith(f"g{grade}_0{c['episode_no']}_") for c in rows)


def test_math_courses_are_three_to_five_minutes_with_multi_bases():
    for c in MATH_COURSES:
        scenes = c["spec"]["scenes"]
        assert 6 <= len(scenes) == c["scene_count"] <= 7, c["id"]
        assert 180 <= c["total_duration"] <= 300, c["id"]
        assert c["total_duration"] == pytest.approx(sum(s["duration"] for s in scenes))
        assert all(28 <= s["duration"] <= 38 for s in scenes), c["id"]
        assert set(c["bases_used"]) <= MATH_IDS and len(c["bases_used"]) >= 2, c["id"]
        assert c["bases_used"] == list(dict.fromkeys(s["base"] for s in scenes))
        assert (_STATIC / "thumbnails" / f"{c['primary_base']}.jpg").is_file()
        assert c["thumbnail"] == f"/static/threejs-studio/thumbnails/{c['primary_base']}.jpg"
        assert 3 <= len(c["knowledge_points"]) <= 4 and c["pitfall"] and c["mantra"] and c["tagline"]
        assert c["duration_label"].endswith("秒") and c["duration_label"][0] in "345"


def test_math_course_scenes_have_timed_subtitles_and_valid_configs():
    for c in MATH_COURSES:
        for sc in c["spec"]["scenes"]:
            assert sc["theme"] in MATH_THEME_IDS and sc["kpis"], sc["id"]
            subs = sc["subtitles"]
            assert 4 <= len(subs) <= 6, sc["id"]
            assert all("[[" in s["text"] and "]]" in s["text"] for s in subs), sc["id"]
            assert subs[0]["start"] >= 0 and subs[-1]["end"] <= sc["duration"]
            for prev, cur in zip(subs, subs[1:]):
                assert prev["start"] < prev["end"] == pytest.approx(cur["start"], abs=0.02)
            _check_math_config(sc["base"], sc["config"])


def test_math_course_spec_survives_normalize_without_truncation():
    for c in MATH_COURSES:
        spec = normalize_threejs_spec(c["spec"], aspect="16:9", mascot_mode="none")
        assert [s["duration"] for s in spec["scenes"]] == [s["duration"] for s in c["spec"]["scenes"]]
        assert spec["total_duration"] == pytest.approx(c["total_duration"])


@pytest.mark.asyncio
async def test_math_curriculum_api_filters_and_detail():
    from fastapi import HTTPException

    from app.api.threejs_studio import math_course_detail, math_curriculum

    g3 = await math_curriculum(grade=3, domain=None, q=None)
    assert len(g3["courses"]) == 6 and all(c["grade"] == 3 for c in g3["courses"])
    geo = await math_curriculum(grade=None, domain="geometry", q=None)
    assert geo["courses"] and all(c["domain"] == "geometry" for c in geo["courses"])
    hit = await math_curriculum(grade=None, domain=None, q="鸡兔同笼")
    assert "g4_06_chicken_rabbit" in [c["id"] for c in hit["courses"]]
    assert (await math_curriculum(grade=None, domain=None, q="不存在的关键词zzz"))["courses"] == []
    detail = await math_course_detail("g1_01_make10")
    assert detail["spec"]["scenes"] and len(detail["chapters"]) == detail["scene_count"]
    assert detail["chapters"][-1]["start"] + detail["chapters"][-1]["duration"] == pytest.approx(detail["total_duration"])
    detail["spec"]["scenes"].clear()
    assert get_math_course("g1_01_make10")["spec"]["scenes"]
    with pytest.raises(HTTPException) as exc:
        await math_course_detail("not_exist")
    assert exc.value.status_code == 404


@pytest.mark.parametrize(
    ("raw", "spoken"),
    [
        ("先看 [[1/2]] 和 [[3/6]]，[[12/5]] 是假分数", "先看2分之1和6分之3，5分之12是假分数"),
        ("[[3 × 4 = 12]]，再算 [[24 ÷ 8 = 3]]", "3乘4等于12，再算24除以8等于3"),
        ("[[12 + 5 = 17]] 与 [[17 − 5 = 12]] 和 [[12 - 8]]", "12加5等于17与17减5等于12和12减8"),
        ("面积是 [[24 cm²]]，边长 [[15.7 cm]]", "面积是24平方厘米，边长15.7厘米"),
        ("占地 [[6 m²]]，路程 [[3 km]]", "占地6平方米，路程3千米"),
        ("涨价 [[20%]] 后又降 [[12.5%]]", "涨价百分之20后又降百分之12.5"),
        ("男生和女生的比是 [[3:2]]", "男生和女生的比是3比2"),
        ("[[1/2 ≠ 2/3]] → 通分", "2分之1不等于3分之2，变成通分"),
        ("圆周率 [[π]] 约是 3.14", "圆周率派约是3.14"),
    ],
)
def test_to_spoken_math(raw, spoken):
    from app.services.threejs_studio.math_curriculum import to_spoken_math

    assert to_spoken_math(raw) == spoken


def test_math_audio_manifest_is_readonly_and_reads_cache(tmp_path, monkeypatch):
    import json

    from app.services.threejs_studio.math_curriculum import audio, get_course_audio_manifest

    monkeypatch.setattr(audio, "AUDIO_ROOT", tmp_path)
    monkeypatch.setattr(audio, "BGM_PATH", tmp_path / "_bgm.mp3")
    course = get_math_course("g1_01_make10")
    empty = get_course_audio_manifest("g1_01_make10")
    assert empty["course_id"] == "g1_01_make10" and empty["ready_count"] == 0
    assert empty["total_count"] == course["scene_count"] == len(empty["scenes"])
    assert all(s["ready"] is False and s["audio_url"] is None and s["cues"] is None for s in empty["scenes"])
    assert not (tmp_path / "g1_01_make10").exists()  # 只读：不建目录、不合成

    # 伪造第 0 幕缓存，manifest 应识别为就绪
    scene0 = course["spec"]["scenes"][0]
    stem = f"scene_00_{audio.scene_cache_hash(scene0['subtitles'], False)}"
    folder = tmp_path / "g1_01_make10"
    folder.mkdir()
    (folder / f"{stem}.mp3").write_bytes(b"ID3")
    cues = [{"text": s["text"], "start": 0.25, "end": 1.0} for s in scene0["subtitles"]]
    (folder / f"{stem}.json").write_text(json.dumps({"audio_url": "/x.mp3", "duration": 30.5, "cues": cues}))
    hit = get_course_audio_manifest("g1_01_make10")
    assert hit["ready_count"] == 1 and hit["scenes"][0]["ready"] and hit["scenes"][0]["duration"] == 30.5
    assert hit["scenes"][0]["cues"][0]["text"] == scene0["subtitles"][0]["text"]
    # 出现 BGM 后缓存 key 变化，旧的纯人声缓存不再命中
    (tmp_path / "_bgm.mp3").write_bytes(b"ID3")
    assert get_course_audio_manifest("g1_01_make10")["ready_count"] == 0
    with pytest.raises(KeyError):
        get_course_audio_manifest("not_exist")


@pytest.mark.asyncio
async def test_math_audio_api_404s():
    from fastapi import HTTPException

    from app.api.threejs_studio import math_course_audio_manifest, math_scene_audio

    for call in (math_course_audio_manifest("not_exist"), math_scene_audio("not_exist", 0),
                 math_scene_audio("g1_01_make10", 99), math_scene_audio("g1_01_make10", -1)):
        with pytest.raises(HTTPException) as exc:
            await call
        assert exc.value.status_code == 404
