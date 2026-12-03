"""36 集课程注册表：汇总 1~6 年级课程，提供案例馆列表（摘要 + 筛选搜索）与单集详情查询。"""

from __future__ import annotations

import copy
from typing import Any

from app.services.threejs_studio.math_curriculum.builder import (
    MATH_BASE_IDS,
    MATH_BASE_SHORT_NAMES,
    MATH_DOMAINS,
    MATH_GRADES,
)
from app.services.threejs_studio.math_curriculum.grade1 import GRADE1_COURSES
from app.services.threejs_studio.math_curriculum.grade2 import GRADE2_COURSES
from app.services.threejs_studio.math_curriculum.grade3 import GRADE3_COURSES
from app.services.threejs_studio.math_curriculum.grade4 import GRADE4_COURSES
from app.services.threejs_studio.math_curriculum.grade5 import GRADE5_COURSES
from app.services.threejs_studio.math_curriculum.grade6 import GRADE6_COURSES

STUDIO_URL = "/static/threejs-studio/studio.html"

MATH_COURSES: list[dict[str, Any]] = [
    *GRADE1_COURSES, *GRADE2_COURSES, *GRADE3_COURSES, *GRADE4_COURSES, *GRADE5_COURSES, *GRADE6_COURSES,
]
_BY_ID: dict[str, dict[str, Any]] = {c["id"]: c for c in MATH_COURSES}
if len(_BY_ID) != len(MATH_COURSES):
    raise ValueError("数学课程 id 重复")

# 摘要不下发完整 spec（每集 6~7 幕、上百条字幕），首屏只取卡片所需字段
_SUMMARY_KEYS = (
    "id", "grade", "grade_label", "stage", "episode_no", "domain", "domain_label", "title", "tagline",
    "knowledge_points", "pitfall", "mantra", "bases_used", "base_names", "primary_base", "scene_count",
    "total_duration", "duration_label", "thumbnail",
)


def _summary(course: dict[str, Any]) -> dict[str, Any]:
    """课程卡片摘要（不含 spec）。"""
    return {k: course[k] for k in _SUMMARY_KEYS}


def _chapters(course: dict[str, Any]) -> list[dict[str, Any]]:
    """章节大纲：每幕起止秒数、底座短名与标题，供播放器右侧列表跳转。"""
    out: list[dict[str, Any]] = []
    cursor = 0.0
    for i, sc in enumerate(course["spec"]["scenes"]):
        out.append({
            "index": i,
            "id": sc["id"],
            "title": sc["title"],
            "subtitle": sc["subtitle"],
            "step_label": sc["stepLabel"],
            "base": sc["base"],
            "base_name": MATH_BASE_SHORT_NAMES[sc["base"]],
            "start": round(cursor, 2),
            "duration": sc["duration"],
        })
        cursor += sc["duration"]
    return out


def _matches(course: dict[str, Any], q: str) -> bool:
    """关键词命中标题、亮点、知识要点、口诀、易错点或年级/领域名。"""
    hay = " ".join([
        course["id"], course["title"], course["tagline"], course["mantra"], course["pitfall"],
        course["grade_label"], course["domain_label"], *course["knowledge_points"], *course["base_names"],
    ]).lower()
    return all(word in hay for word in q.lower().split())


def get_math_curriculum(grade: int | None = None, domain: str | None = None, q: str | None = None) -> dict[str, Any]:
    """案例馆首屏数据：年级/领域（含各自集数）、全库统计与按条件筛选后的课程摘要。"""
    keyword = (q or "").strip()
    courses = [
        _summary(c) for c in MATH_COURSES
        if (grade is None or c["grade"] == grade)
        and (not domain or c["domain"] == domain)
        and (not keyword or _matches(c, keyword))
    ]
    total_sec = sum(c["total_duration"] for c in MATH_COURSES)
    grades = [{**g, "course_count": sum(1 for c in MATH_COURSES if c["grade"] == g["grade"])} for g in MATH_GRADES]
    domains = [{**d, "course_count": sum(1 for c in MATH_COURSES if c["domain"] == d["id"])} for d in MATH_DOMAINS]
    return {
        "grades": copy.deepcopy(grades),
        "domains": domains,
        "bases": [{"id": b, "name": MATH_BASE_SHORT_NAMES[b], "thumbnail": f"/static/threejs-studio/thumbnails/{b}.jpg"}
                  for b in MATH_BASE_IDS],
        "stats": {
            "course_count": len(MATH_COURSES),
            "grade_count": len(MATH_GRADES),
            "base_count": len(MATH_BASE_IDS),
            "scene_count": sum(c["scene_count"] for c in MATH_COURSES),
            "total_minutes": round(total_sec / 60, 1),
            "min_duration": min(c["total_duration"] for c in MATH_COURSES),
            "max_duration": max(c["total_duration"] for c in MATH_COURSES),
        },
        "studio_url": STUDIO_URL,
        "filters": {"grade": grade, "domain": domain or None, "q": keyword},
        "courses": copy.deepcopy(courses),
    }


def get_math_course(course_id: str) -> dict[str, Any] | None:
    """单集完整详情（含 spec 与章节大纲）；不存在返回 None。返回深拷贝，调用方可放心修改。"""
    course = _BY_ID.get(course_id)
    if course is None:
        return None
    detail = copy.deepcopy(course)
    detail["chapters"] = _chapters(course)
    detail["studio_url"] = STUDIO_URL
    return detail
