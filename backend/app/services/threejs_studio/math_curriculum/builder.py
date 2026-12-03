"""小学数学 1~6 年级 3D 动画解法课程构造器：年级/领域元数据、单幕 scene() 与单集 build_course()。

- scene()：把 4~6 句讲解词按字数比例切成首尾相接的定时字幕（与 studio.html 的 _resolveSubtitle 兼容），
  并统一关闭吉祥物、校验 config 字段属于该底座；
- build_course()：汇总单集时长（3~5 分钟）、所用底座、封面与教学元信息，生成可直接播放/渲染的 spec。
"""

from __future__ import annotations

import re
from collections import Counter
from typing import Any

from app.services.threejs_studio.math_curriculum.configs import BASE_CONFIG_KEYS

MATH_BASE_IDS: tuple[str, ...] = (
    "math_tenframe", "math_array_grid", "math_bar_model", "math_fraction_pie", "math_geometry_net", "math_balance_scale",
)

# 底座短名（课程卡片 / 章节列表芯片用）
MATH_BASE_SHORT_NAMES: dict[str, str] = {
    "math_tenframe": "十格阵",
    "math_array_grid": "乘法方阵",
    "math_bar_model": "线段图",
    "math_fraction_pie": "分数圆盘",
    "math_geometry_net": "几何割补",
    "math_balance_scale": "天平方程",
}

MATH_GRADES: list[dict[str, Any]] = [
    {"grade": 1, "label": "一年级", "stage": "低年级数感", "subtitle": "20 以内进退位与 100 以内数位",
     "focus_points": ["凑十法", "破十法", "数位与满十进一", "比多少", "排队问题", "移多补少"]},
    {"grade": 2, "label": "二年级", "stage": "低年级数感", "subtitle": "表内乘除与混合运算启蒙",
     "focus_points": ["乘法意义", "乘法口诀拆拼", "除法两种含义", "有余数除法", "运算顺序", "等量代换"]},
    {"grade": 3, "label": "三年级", "stage": "中年级建模", "subtitle": "倍数模型、两位数乘法与分数初识",
     "focus_points": ["和倍问题", "差倍问题", "两位数乘两位数", "周长与面积", "分数初步认识", "植树问题"]},
    {"grade": 4, "label": "四年级", "stage": "中年级建模", "subtitle": "运算律、多边形面积与经典应用题",
     "focus_points": ["乘法分配律", "平行四边形面积", "三角形与梯形面积", "和差问题", "相遇问题", "鸡兔同笼"]},
    {"grade": 5, "label": "五年级", "stage": "高年级综合", "subtitle": "分数运算、简易方程与长方体",
     "focus_points": ["异分母分数加减", "分数大小比较", "等式性质解方程", "列方程解应用题", "长方体表面积", "追及问题"]},
    {"grade": 6, "label": "六年级", "stage": "高年级综合", "subtitle": "分数乘除、比与百分数、圆与立体综合",
     "focus_points": ["分数乘除法", "按比分配", "百分数涨跌", "圆的面积", "工程问题", "立体几何与方程"]},
]

MATH_DOMAINS: list[dict[str, str]] = [
    {"id": "number_ops", "label": "数与运算", "desc": "凑十破十、乘除意义、运算律与分数运算"},
    {"id": "word_problems", "label": "应用题模型", "desc": "和差倍、行程、植树、鸡兔同笼与工程问题"},
    {"id": "geometry", "label": "图形与几何", "desc": "周长面积、割补转化、圆与立体展开"},
    {"id": "algebra_ratio", "label": "方程与比例", "desc": "等量代换、天平方程、比与百分数"},
]

_GRADE_BY_NO = {g["grade"]: g for g in MATH_GRADES}
_DOMAIN_LABEL = {d["id"]: d["label"] for d in MATH_DOMAINS}
_MARK = re.compile(r"\[\[(.+?)\]\]")
_NO_MASCOT = {"enabled": False, "mode": "none"}
MATH_THEME_IDS = {"math_notebook", "math_chalkboard"}

# 时长约束：单幕 28~38 秒，单集 6~7 幕、180~300 秒（3~5 分钟）
SCENE_MIN_SEC, SCENE_MAX_SEC = 28.0, 38.0
COURSE_MIN_SEC, COURSE_MAX_SEC = 180.0, 300.0
SUB_LEAD, SUB_TAIL = 0.3, 0.4


def kpi(label: str, to: float, *, frm: float = 0, suffix: str = "", badge: str = "", note: str = "",
        decimals: int = 0, prefix: str = "") -> dict[str, Any]:
    """构造单个 KPI 跳动数字卡（与 hud.js updateKPIs 字段一致）。"""
    out: dict[str, Any] = {"label": label, "from": frm, "to": to, "decimals": decimals, "suffix": suffix,
                           "badge": badge, "note": note}
    if prefix:
        out["prefix"] = prefix
    return out


def _clean_len(text: str) -> int:
    """去掉 [[ ]] 标记后的可读字数（字幕按它分配时长）。"""
    return max(1, len(_MARK.sub(r"\1", text).replace(" ", "")))


def split_subtitles(lines: list[str], duration: float) -> list[dict[str, Any]]:
    """把多句讲解词按字数比例切分为首尾相接的定时字幕 [{text, start, end}]。"""
    usable = duration - SUB_LEAD - SUB_TAIL
    weights = [_clean_len(t) for t in lines]
    total = sum(weights)
    out: list[dict[str, Any]] = []
    cursor = SUB_LEAD
    for i, (text, w) in enumerate(zip(lines, weights)):
        end = duration - SUB_TAIL if i == len(lines) - 1 else cursor + usable * w / total
        out.append({"text": text, "start": round(cursor, 2), "end": round(end, 2)})
        cursor = end
    return out


def scene(base: str, title: str, subtitle: str, duration: float, kpis: list[dict[str, Any]], lines: list[str],
          config: dict[str, Any], *, step_label: str = "", theme: str = "math_notebook") -> dict[str, Any]:
    """构造一幕数学分镜：校验底座/时长/讲解词，生成定时字幕并补全关闭的吉祥物。"""
    if base not in MATH_BASE_IDS:
        raise ValueError(f"非数学底座：{base}")
    if theme not in MATH_THEME_IDS:
        raise ValueError(f"非数学主题：{theme}")
    if not SCENE_MIN_SEC <= duration <= SCENE_MAX_SEC:
        raise ValueError(f"「{title}」单幕时长需 {SCENE_MIN_SEC:.0f}~{SCENE_MAX_SEC:.0f} 秒：{duration}")
    if not 4 <= len(lines) <= 6:
        raise ValueError(f"「{title}」讲解词需 4~6 句：{len(lines)}")
    for text in lines:
        if not _MARK.search(text):
            raise ValueError(f"「{title}」每句讲解词都要有 [[关键词]]：{text}")
    extra = set(config) - BASE_CONFIG_KEYS[base]
    if extra:
        raise ValueError(f"「{title}」{base} 不支持字段：{sorted(extra)}")
    if not kpis:
        raise ValueError(f"「{title}」至少需要 1 个 KPI")
    return {
        "base": base,
        "theme": theme,
        "stepLabel": step_label,
        "title": title,
        "subtitle": subtitle,
        "duration": float(duration),
        "kpis": kpis,
        "subtitles": split_subtitles(lines, float(duration)),
        "config": {**config, "mascot": dict(_NO_MASCOT)},
    }


def duration_label(seconds: float) -> str:
    """秒数转「3分48秒」样式。"""
    total = int(round(seconds))
    return f"{total // 60}分{total % 60:02d}秒"


def _primary_base(bases: list[str]) -> str:
    """主底座：使用幕数最多者，并列时取最先出现的。"""
    counts = Counter(bases)
    return max(dict.fromkeys(bases), key=lambda b: counts[b])


def build_course(course_id: str, *, grade: int, episode_no: int, domain: str, title: str, tagline: str,
                 knowledge_points: list[str], pitfall: str, mantra: str,
                 scenes: list[dict[str, Any]]) -> dict[str, Any]:
    """组装单集课程：校验 6~7 幕、3~5 分钟、≥2 套数学底座，生成 spec 与教学元信息。"""
    g = _GRADE_BY_NO.get(grade)
    if g is None or not 1 <= episode_no <= 6:
        raise ValueError(f"{course_id} 年级或集数非法")
    if domain not in _DOMAIN_LABEL:
        raise ValueError(f"{course_id} 领域非法：{domain}")
    if not 6 <= len(scenes) <= 7:
        raise ValueError(f"{course_id} 需 6~7 幕：{len(scenes)}")
    if not 3 <= len(knowledge_points) <= 4 or not pitfall or not mantra:
        raise ValueError(f"{course_id} 需 3~4 条知识要点、1 条易错点与 1 句口诀")
    total = round(sum(s["duration"] for s in scenes), 2)
    if not COURSE_MIN_SEC <= total <= COURSE_MAX_SEC:
        raise ValueError(f"{course_id} 总时长需 3~5 分钟：{total} 秒")
    base_seq = [s["base"] for s in scenes]
    bases_used = list(dict.fromkeys(base_seq))
    if len(bases_used) < 2:
        raise ValueError(f"{course_id} 至少串讲 2 套底座")
    n = len(scenes)
    spec_scenes = []
    for i, sc in enumerate(scenes, start=1):
        label = f"{i:02d} / {n:02d}" + (f" · {sc['stepLabel']}" if sc["stepLabel"] else "")
        spec_scenes.append({"id": f"{course_id}_s{i}", **sc, "stepLabel": label})
    primary = _primary_base(base_seq)
    return {
        "id": course_id,
        "grade": grade,
        "grade_label": g["label"],
        "stage": g["stage"],
        "episode_no": episode_no,
        "domain": domain,
        "domain_label": _DOMAIN_LABEL[domain],
        "title": title,
        "tagline": tagline,
        "knowledge_points": knowledge_points,
        "pitfall": pitfall,
        "mantra": mantra,
        "bases_used": bases_used,
        "base_names": [MATH_BASE_SHORT_NAMES[b] for b in bases_used],
        "primary_base": primary,
        "scene_count": n,
        "total_duration": total,
        "duration_label": duration_label(total),
        "thumbnail": f"/static/threejs-studio/thumbnails/{primary}.jpg",
        "spec": {
            "series": f"{g['label']}数学 · 第 {episode_no} 集",
            "theme": scenes[0]["theme"],
            "aspect": "16:9",
            "fps": 30,
            "bpm": 100,
            "scenes": spec_scenes,
        },
    }
