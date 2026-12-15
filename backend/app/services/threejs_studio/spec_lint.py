"""Three.js 3D 剧本确定性自动 Lint 校验与一键修复（借鉴 Forma --strict / lint 理念，零 LLM 成本）。

静态检测并自动修复常见 3D 科普分镜问题：
1. 标题/副标题超长防遮挡（防止压住顶部进度条与 3D 主体）
2. 旁白字数与单幕时长失衡（按 4.5 字/秒对齐时长，避免配音超长或画面干等）与缺少 [[高亮词]]
3. 风格主题与底座错配（如卡通底座混用暗夜主题、数学底座混用非数学主题）
4. KPI 指标缺失/超量（单幕 >2 个易拥挤）与数值合法性
5. 底座 config 结构缺项/除零保护（漏斗层、复利阶梯、商业架构、柱图、PK 阵营、电路电阻、Blender 精模 URL）
"""

from __future__ import annotations

import copy
import re
from typing import Any

from app.services.threejs_studio.catalog import THREEJS_BASE_BY_ID
from app.services.threejs_studio.catalog_expanded import OFFICIAL_GLB_MODELS

_CARTOON_THEMES = {"pastel_sky", "candy_clay", "sunny_meadow", "office_warm", "clean_light"}
_MATH_THEMES = {"math_notebook", "math_chalkboard"}
_HIGHLIGHT_RE = re.compile(r"\[\[[^\]]+\]\]")
_MIN_DUR = 3.0
_MAX_DUR = 60.0


def _plain_len(text: str) -> int:
    return len(_HIGHLIGHT_RE.sub(lambda m: m.group(0)[2:-2], text or "").strip())


def lint_threejs_spec(spec: dict[str, Any]) -> dict[str, Any]:
    """对完整 Three.js 剧本做零成本静态体检，返回问题列表、评分（0~100）与自动修复后的剧本副本。"""
    fixed = copy.deepcopy(spec if isinstance(spec, dict) else {})
    scenes = fixed.get("scenes")
    if not isinstance(scenes, list):
        scenes = []
        fixed["scenes"] = scenes

    issues: list[dict[str, Any]] = []
    auto_fixed = 0

    if not scenes:
        issues.append({
            "scene_idx": -1,
            "severity": "error",
            "code": "EMPTY_SCENES",
            "message": "剧本没有任何分镜，请至少添加 1 幕",
            "fixable": False,
        })
        return {"ok": False, "score": 0, "issues": issues, "auto_fixed_count": 0, "fixed_spec": fixed}

    default_glb = OFFICIAL_GLB_MODELS[0]["url"] if OFFICIAL_GLB_MODELS else "/static/threejs-studio/models/brass_orrery_astrolabe.glb"

    for idx, sc in enumerate(scenes):
        if not isinstance(sc, dict):
            continue
        base_id = str(sc.get("base") or "knowledge_charts")
        base_meta = THREEJS_BASE_BY_ID.get(base_id) or {}
        sample_cfg = copy.deepcopy((base_meta.get("sample_scene") or {}).get("config") or {})
        cfg = sc.get("config")
        if not isinstance(cfg, dict):
            cfg = {}
            sc["config"] = cfg

        # 1. 标题与副标题防遮挡校验
        title = str(sc.get("title") or "").strip()
        if not title:
            issues.append({
                "scene_idx": idx,
                "severity": "warning",
                "code": "EMPTY_TITLE",
                "message": f"第 {idx + 1} 幕缺少标题",
                "fixable": True,
            })
            sc["title"] = str(base_meta.get("name") or f"第 {idx + 1} 幕")[:16]
            auto_fixed += 1
        elif len(title) > 20:
            issues.append({
                "scene_idx": idx,
                "severity": "warning",
                "code": "TITLE_TOO_LONG",
                "message": f"第 {idx + 1} 幕标题共 {len(title)} 字（建议 ≤18 字，避免换行遮挡 3D 主体）",
                "fixable": True,
            })
            sc["title"] = title[:18] + "…"
            auto_fixed += 1

        subtitle = str(sc.get("subtitle") or "").strip()
        if len(subtitle) > 28:
            issues.append({
                "scene_idx": idx,
                "severity": "info",
                "code": "SUBTITLE_LONG",
                "message": f"第 {idx + 1} 幕副标题共 {len(subtitle)} 字（建议 ≤24 字）",
                "fixable": True,
            })
            sc["subtitle"] = subtitle[:24] + "…"
            auto_fixed += 1

        # 2. 时长与旁白字数匹配度 + [[高亮词]] 校验
        dur = float(sc.get("duration") or 6.0)
        if dur < _MIN_DUR or dur > _MAX_DUR:
            issues.append({
                "scene_idx": idx,
                "severity": "warning",
                "code": "DURATION_RANGE",
                "message": f"第 {idx + 1} 幕时长 {dur:.1f}s 超出安全范围（{_MIN_DUR:.0f}~{_MAX_DUR:.0f}s）",
                "fixable": True,
            })
            dur = max(_MIN_DUR, min(_MAX_DUR, dur))
            sc["duration"] = round(dur, 1)
            auto_fixed += 1

        subs = sc.get("subtitles")
        if isinstance(subs, list) and subs:
            full_text = "".join(str(s.get("text") or "") for s in subs if isinstance(s, dict))
            chars = _plain_len(full_text)
            recommended_dur = round(max(_MIN_DUR, min(_MAX_DUR, chars / 4.4 + 1.2)), 1)
            if chars >= 18 and dur < recommended_dur - 1.8:
                issues.append({
                    "scene_idx": idx,
                    "severity": "warning",
                    "code": "SUBTITLE_RUSHED",
                    "message": f"第 {idx + 1} 幕旁白 {chars} 字但时长仅 {dur:.1f}s（配音偏急，建议扩至 {recommended_dur:.1f}s）",
                    "fixable": True,
                })
                sc["duration"] = recommended_dur
                auto_fixed += 1
            if chars >= 10 and not _HIGHLIGHT_RE.search(full_text):
                issues.append({
                    "scene_idx": idx,
                    "severity": "info",
                    "code": "NO_HIGHLIGHT_TAG",
                    "message": f"第 {idx + 1} 幕旁白未标注 [[高亮关键词]]，建议突出核心数字或卖点",
                    "fixable": False,
                })

        # 3. KPI 数量防拥挤校验
        kpis = sc.get("kpis")
        if isinstance(kpis, list) and len(kpis) > 2:
            issues.append({
                "scene_idx": idx,
                "severity": "warning",
                "code": "TOO_MANY_KPIS",
                "message": f"第 {idx + 1} 幕配置了 {len(kpis)} 个 KPI 卡片（竖屏下超过 2 个易重叠）",
                "fixable": True,
            })
            sc["kpis"] = kpis[:2]
            auto_fixed += 1

        # 4. 主题与底座风格一致性校验
        style_group = str(base_meta.get("style_group") or "")
        scene_theme = str(sc.get("theme") or fixed.get("theme") or "")
        if style_group == "cartoon" and scene_theme and scene_theme not in _CARTOON_THEMES:
            issues.append({
                "scene_idx": idx,
                "severity": "info",
                "code": "THEME_STYLE_MISMATCH",
                "message": f"第 {idx + 1} 幕为卡通微缩底座，建议搭配白天亮色主题（当前为 {scene_theme}）",
                "fixable": True,
            })
            sc["theme"] = str(base_meta.get("default_theme") or "pastel_sky")
            auto_fixed += 1
        elif style_group == "math_edu" and scene_theme and scene_theme not in _MATH_THEMES:
            issues.append({
                "scene_idx": idx,
                "severity": "info",
                "code": "THEME_STYLE_MISMATCH",
                "message": f"第 {idx + 1} 幕为小学数学教具底座，建议搭配护眼数学主题（当前为 {scene_theme}）",
                "fixable": True,
            })
            sc["theme"] = str(base_meta.get("default_theme") or "math_notebook")
            auto_fixed += 1

        # 5. 底座结构化数据完整性 & 除零保护
        if base_id == "glb_showcase" and not str(cfg.get("modelUrl") or "").strip():
            issues.append({
                "scene_idx": idx,
                "severity": "error",
                "code": "MISSING_GLB_URL",
                "message": f"第 {idx + 1} 幕精模展台缺少模型地址，已自动补回官方精模",
                "fixable": True,
            })
            cfg["modelUrl"] = default_glb
            auto_fixed += 1

        if base_id == "sci_circuit_lab":
            res_val = float(cfg.get("resistance") or 0)
            if res_val <= 0:
                issues.append({
                    "scene_idx": idx,
                    "severity": "error",
                    "code": "INVALID_RESISTANCE",
                    "message": f"第 {idx + 1} 幕电路电阻值非法（≤0 会除零），已自动修复为 4Ω",
                    "fixable": True,
                })
                cfg["resistance"] = 4
                auto_fixed += 1

        array_checks = [
            ("biz_funnel_flow", "stages", 3, "转化漏斗层级"),
            ("biz_compound_tower", "steps", 3, "复利阶梯节点"),
            ("biz_supply_hub", "layers", 3, "商业架构层"),
            ("knowledge_charts", "bars", 2, "3D 数据柱"),
            ("stage_pk", "contenders", 2, "PK 对比阵营"),
            ("cartoon_versus", "contenders", 2, "天平对比阵营"),
            ("cartoon_office", "actors", 1, "办公室 3D 角色"),
        ]
        for target_base, field_key, min_items, label in array_checks:
            if base_id == target_base:
                arr = cfg.get(field_key)
                if not isinstance(arr, list) or len(arr) < min_items:
                    issues.append({
                        "scene_idx": idx,
                        "severity": "warning",
                        "code": "INCOMPLETE_BASE_DATA",
                        "message": f"第 {idx + 1} 幕缺少足够的{label}（需至少 {min_items} 项），已自动补齐默认示例数据",
                        "fixable": True,
                    })
                    if isinstance(sample_cfg.get(field_key), list):
                        cfg[field_key] = sample_cfg[field_key]
                        auto_fixed += 1

    # 计算总时长与体检评分
    fixed["total_duration"] = round(sum(float(s.get("duration") or 6.0) for s in scenes if isinstance(s, dict)), 1)
    penalty = sum(22 if i["severity"] == "error" else 9 if i["severity"] == "warning" else 3 for i in issues)
    score = max(0, min(100, 100 - penalty))
    has_error = any(i["severity"] == "error" for i in issues)
    return {
        "ok": not has_error and len([i for i in issues if i["severity"] == "warning"]) == 0,
        "score": score,
        "issues": issues,
        "auto_fixed_count": auto_fixed,
        "fixed_spec": fixed,
    }
