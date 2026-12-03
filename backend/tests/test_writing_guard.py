"""测试去 AI 味规则守卫、内置 SKILL.md 解析与提示词注入。"""

from __future__ import annotations

from pathlib import Path

from app.services.agent.parse import parse_skill_markdown
from app.services.writing_guard import (
    DRAMA_DIALOGUE_DEAI_RULES,
    SHORT_VIDEO_DEAI_RULES,
    lint_ai_flavor,
)

SKILLS_ROOT = Path(__file__).resolve().parents[1] / "app" / "data" / "agent_skills"


def test_lint_ai_flavor_drama_catches_cliches_and_skips_headers() -> None:
    sample = (
        "### 场1-1 办公室 日 内\n"
        "出场人物：林舟、陈默\n"
        "△ 林舟嘴角勾起一抹冷笑，空气仿佛凝固。\n"
        "林舟（冷笑）：这不是钱的问题，而是信任的问题，归根结底是你没想清楚。\n"
    )
    res = lint_ai_flavor(sample, mode="drama")
    assert res["mode"] == "drama"
    assert res["issue_count"] >= 4
    assert res["severity"] == "high"
    rules = {item["rule"] for item in res["issues"]}
    assert "cliche_micro_expr" in rules
    assert "cliche_atmosphere" in rules
    assert "binary_contrast" in rules
    assert "essence_claim" in rules
    # 确认场标题与出场人物行未被误报
    assert all(item["line"] >= 3 for item in res["issues"])


def test_lint_ai_flavor_short_video_catches_templates() -> None:
    sample = (
        "今天让我们一起拆一拆为什么手机越用越卡。\n"
        "先看内存，再看缓存，最后看后台。\n"
        "值得注意的是，底层逻辑其实很简单，欢迎在评论区留言！"
    )
    res = lint_ai_flavor(sample, mode="short_video")
    assert res["issue_count"] >= 4
    rules = {item["rule"] for item in res["issues"]}
    assert "lecture_verb" in rules
    assert "staged_sequence" in rules
    assert "route_marker" in rules
    assert "essence_claim" in rules
    assert "closing_cliche" in rules


def test_lint_ai_flavor_clean_human_dialogue() -> None:
    sample = (
        "### 场1-2 巷口 夜 外\n"
        "出场人物：阿青、老周\n"
        "△ 阿青把塑料袋往台阶上一放，蹲下来系鞋带。\n"
        "阿青：刚才店里那单退了，明天早上七点我还得跑一趟。\n"
        "老周：行，钥匙放门卫那儿，我替你开门。\n"
    )
    res = lint_ai_flavor(sample, mode="drama")
    assert res["issue_count"] == 0
    assert res["severity"] == "clean"


def test_lint_ai_flavor_english() -> None:
    sample = (
        "In today's fast-paced world, let's delve into a revolutionary game-changer. "
        "It's not just about speed, it's about seamless growth."
    )
    res = lint_ai_flavor(sample, mode="en")
    assert res["issue_count"] >= 4
    rules = {item["rule"] for item in res["issues"]}
    assert "en_opener" in rules
    assert "en_delve" in rules
    assert "en_hype" in rules
    assert "en_contrast" in rules


def test_builtin_deai_skills_parse_cleanly() -> None:
    expected = {
        "drama-script-deai": "script_polish",
        "short-video-deai": "script_polish",
        "english-script-humanize": "script_polish",
    }
    for slug, expected_task in expected.items():
        md_path = SKILLS_ROOT / slug / "SKILL.md"
        assert md_path.exists(), f"missing builtin skill: {md_path}"
        parsed = parse_skill_markdown(md_path.read_text(encoding="utf-8"))
        assert parsed["slug"] == slug
        assert expected_task in parsed["tasks"]
        assert len(parsed["body"]) > 150


def test_prompt_rules_non_empty() -> None:
    assert "嘴角勾起一抹" in DRAMA_DIALOGUE_DEAI_RULES
    assert "让我们一起" in SHORT_VIDEO_DEAI_RULES
