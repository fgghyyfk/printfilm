"""Three.js 科普底座 LLM 结构化分镜生成服务。"""
from __future__ import annotations

import json
import logging
import re
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import AsyncSessionLocal
from app.models import Project, ProjectStatus, Shot, ShotStatus
from app.services.bgm import clip_shot_bgm
from app.services.compliance.changes import clean_fields
from app.services.compliance.content import is_ad_template
from app.services.llm_client import chat_completions
from app.services.threejs.schema import (
    ALLOWED_BASES,
    ALLOWED_THEMES,
    normalize_threejs_storyboard,
    strip_markup,
)

logger = logging.getLogger(__name__)

_JSON_BLOCK_RE = re.compile(r"```(?:json)?\s*(\{.*\})\s*```", re.DOTALL)


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    """容错提取 LLM 输出的 JSON 对象（兼容代码围栏与前后说明文字）。"""
    text = (raw_text or "").strip()
    m = _JSON_BLOCK_RE.search(text)
    if m:
        text = m.group(1).strip()
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start : end + 1]
    data = json.loads(text)
    if not isinstance(data, dict):
        raise ValueError("LLM 未返回 JSON 对象")
    return data


def _mock_threejs_raw(source_text: str, *, title: str, allowed_bases: list[str], theme: str) -> dict[str, Any]:
    """离线 / ARK_MOCK 模式下的高质量多底座结构化分镜桩。"""
    topic = (title or source_text or "AI 芯片硬核科普").strip()[:18]
    b0 = allowed_bases[0] if allowed_bases else "knowledge_charts"
    b1 = allowed_bases[1 % len(allowed_bases)] if allowed_bases else "exploded_anatomy"
    b2 = allowed_bases[2 % len(allowed_bases)] if allowed_bases else "factory_pipeline"
    b3 = allowed_bases[3 % len(allowed_bases)] if allowed_bases else "stage_pk"
    all_templates = [
        {
            "id": "scene_1",
            "base": b0,
            "theme": theme,
            "stepLabel": "01 / 04 · 趋势爆发",
            "title": f"{topic}的核心增长曲线",
            "subtitle": "3D 柱图 + 折线动效演示",
            "min_duration": 5.5,
            "kpis": [
                {"label": "综合效能跃升", "from": 0, "to": 10.4, "decimals": 1, "suffix": " 倍", "badge": "核心数据", "note": "架构升级与系统优化双驱动"}
            ],
            "subtitles": [{"text": f"围绕「{topic}」，过去三年核心指标跃升[[十点四倍]]，背后的关键原理是什么？"}],
            "config": {
                "chartType": "combo",
                "bars": [
                    {"label": "阶段1", "value": 15, "suffix": "x"},
                    {"label": "阶段2", "value": 36, "suffix": "x"},
                    {"label": "阶段3", "value": 64, "suffix": "x"},
                    {"label": "阶段4", "value": 104, "suffix": "x", "highlight": True},
                ],
            },
        },
        {
            "id": "scene_2",
            "base": b1,
            "theme": "emerald_bio" if theme == "cyber_lab" else theme,
            "stepLabel": "02 / 04 · 结构拆解",
            "title": "拆开内部看四层关键构造",
            "subtitle": "3D 爆炸视图透视 + 空间引线标注",
            "min_duration": 6.0,
            "kpis": [
                {"label": "核心集成密度", "from": 100, "to": 2080, "suffix": " 亿", "badge": "微观透视", "note": "精密多层协同工作"}
            ],
            "subtitles": [{"text": "拆开内部四层结构，从顶层导热到[[核心功能层]]，每一层都在解决关键瓶颈。"}],
            "config": {"preset": "chip_module"},
        },
        {
            "id": "scene_3",
            "base": b2,
            "theme": theme,
            "stepLabel": "03 / 04 · 工艺流程",
            "title": "四道自动化核心工序全推演",
            "subtitle": "3D 智能产线传送带推轨演示",
            "min_duration": 6.0,
            "kpis": [
                {"label": "全检良品率", "from": 85.0, "to": 99.6, "decimals": 1, "suffix": "%", "badge": "激光全检", "note": "微米级缺陷零容忍"}
            ],
            "subtitles": [{"text": "从精密制备、高精封装，到[[激光光学全检]]和溯源出厂，每一步都高度自动化。"}],
            "config": {
                "itemStyle": "chip",
                "stations": [
                    {"type": "reactor", "title": "01 核心制备", "metric": "99.99%", "desc": "高纯原料精密蚀刻", "color": "#38bdf8"},
                    {"type": "filler", "title": "02 先进封装", "metric": "微米互联", "desc": "高速互连核心模块", "color": "#a855f7"},
                    {"type": "scanner", "title": "03 激光全检", "metric": "0.1ms/颗", "desc": "AI 视觉自动筛选", "color": "#34d399"},
                    {"type": "packager", "title": "04 溯源出厂", "metric": "全项压测", "desc": "通过压测直发交付", "color": "#fbbf24"},
                ],
            },
        },
        {
            "id": "scene_4",
            "base": b3,
            "theme": "neon_pk",
            "stepLabel": "04 / 04 · 实测 PK",
            "title": "旧方案 vs 新一代实测对比",
            "subtitle": "能量柱 PK + 32 频段音律舞台",
            "min_duration": 6.5,
            "kpis": [
                {"label": "综合能效提升", "from": 1.0, "to": 4.8, "decimals": 1, "suffix": " 倍", "badge": "实测领先", "note": "更快更稳更省能"}
            ],
            "subtitles": [{"text": "实测对比一目了然：新一代能效比跃升[[四点八倍]]，性能和稳定性全面领先。"}],
            "config": {
                "contenders": [
                    {"name": "传统方案", "tag": "GEN-1", "score": 42, "unit": "分", "color": "#ff2e63", "perks": ["能耗偏高", "带宽瓶颈", "扩展受限"]},
                    {"name": "新一代方案", "tag": "NEW KING", "score": 98, "unit": "分", "color": "#00f5d4", "winner": True, "perks": ["能效比 4.8x", "带宽翻倍", "毫秒级稳定"]},
                ],
                "interstitials": [
                    {"start": 2.2, "end": 3.1, "kicker": "核心结论", "bigText": "能效跃升 4.8 倍", "subText": "3D 科普底座 · 数据一目了然", "bg": "rgba(10, 8, 22, 0.94)", "accent": "#ffe600"}
                ],
            },
        },
    ]
    return {
        "series": topic,
        "theme": theme,
        "bpm": 112,
        "bgm_caption": "modern clean tech documentary background music, warm analog synth pads, subtle electronic pulse, no vocals",
        "bgm_mood": "赛博科技",
        "scenes": all_templates,
    }


def _build_prompts(
    *,
    source_text: str,
    source_type: str,
    target_duration_sec: int,
    allowed_bases: list[str],
    default_theme: str,
    llm_system_addon: str,
) -> tuple[str, str]:
    scene_count = max(3, min(8, round(target_duration_sec / 12)))
    system = f"""你是顶级 3D 数据可视化科普短视频导演。请把用户输入编排为严格 JSON 对象（不要 markdown 代码围栏，不要多余解释），直接驱动 Three.js 3D 科普底座引擎渲染。

可用 3D 底座（只能从此列表选择 `base`）：{json.dumps(allowed_bases, ensure_ascii=False)}
可用主题（`theme`）：{json.dumps(list(ALLOWED_THEMES), ensure_ascii=False)}，推荐默认：{default_theme}。

各底座 config 字段约定：
1. knowledge_charts: {{"chartType":"bar|line|combo", "bars":[{{"label":"<=6字","value":数值,"suffix":"单位","highlight":bool}}](3~5项), "line":{{"color":"#f59e0b","suffix":"单位","points":[{{"label":"...","value":数值}}]}}}}
2. exploded_anatomy: {{"preset":"chip_module|skincare_layer|capsule_core", "layers":[{{"title":"<=10字","value":"<=8字","desc":"<=14字","color":"#hex"}}](3~4项)}}
3. factory_pipeline: {{"itemStyle":"chip|capsule|bottle|box", "stations":[{{"type":"reactor|filler|scanner|packager","title":"<=10字","metric":"<=8字","desc":"<=14字","color":"#hex"}}](3~4项)}}
4. stage_pk: {{"contenders":[{{"name":"<=8字","tag":"<=10字符","score":0到100数值,"unit":"分","color":"#hex","winner":bool,"perks":["<=10字",...]}}](2~3项,仅1项winner=true), "interstitials":[{{"start":2.2,"end":3.1,"kicker":"核心结论","bigText":"<=12字冲击句","subText":"<=18字副标","accent":"#ffe600"}}]}}

顶层 JSON 结构：
{{
  "series": "系列角标(<=12字)",
  "theme": "{default_theme}",
  "bpm": 112,
  "bgm_caption": "英文纯器乐 BGM 风格描述（供 ACE-Step 生成无声乐配乐）",
  "bgm_mood": "中文情绪关键词（赛博科技/轻快专业/冷静纪实/温暖人文）",
  "scenes": [
    {{
      "id": "scene_1",
      "base": "底座ID",
      "theme": "主题ID",
      "stepLabel": "01 / 04 · 章节名",
      "title": "本幕主标题(<=16字)",
      "subtitle": "副标题(<=22字)",
      "min_duration": 5.5,
      "kpis": [{{"label":"指标名","from":0,"to":数值,"decimals":1,"suffix":"倍","badge":"标签","note":"<=16字"}}],
      "subtitles": [{{"text":"口播字幕，把最核心的1个词用[[双中括号]]高亮，例如：算力暴涨[[十点四倍]]"}}],
      "config": {{ ...对应底座 config... }}
    }}
  ]
}}

硬性要求：
- 共输出 {scene_count} 幕左右，适配约 {target_duration_sec} 秒节奏；若 source_type=script，须忠实保留用户文案语义不要删改核心信息。
- 每幕口播自然流畅、适合中文 TTS 朗读，所有中文标题/标签严格精炼以适配 9:16 竖屏不遮挡。
- 所有数值（value / score / from / to）必须是 JSON 数字类型。
{llm_system_addon or ""}"""

    user = f"输入类型：{source_type}，目标时长约 {target_duration_sec} 秒。\n请输出完整 3D 科普分镜 JSON：\n{source_text}"
    return system, user


async def write_threejs_storyboard(project_id: int) -> None:
    """为 threejs_base 项目生成结构化 3D 分镜并落库。"""
    from app.services.kepu_shot_edits import clear_storyboard_rows
    from app.services.pipeline import _record_usage_est

    settings = get_settings()
    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.template), selectinload(Project.shots))
            )
        ).scalar_one()
        tpl = project.template
        tcfg = tpl.threejs_config if tpl and isinstance(tpl.threejs_config, dict) else {}
        pspec = dict(project.threejs_spec or {})

        # 允许的底座：项目显式选择 > 模板配置 > 全 4 套混切
        allowed_bases = pspec.get("allowed_bases") or tcfg.get("allowed_bases") or list(ALLOWED_BASES)
        if not isinstance(allowed_bases, list) or not allowed_bases:
            allowed_bases = list(ALLOWED_BASES)
        default_theme = str(pspec.get("theme") or tcfg.get("default_theme") or "cyber_lab")
        default_mascot = pspec.get("mascot") or tcfg.get("default_mascot") or {"enabled": False, "mode": "none"}
        source_text = project.source_text
        source_type = project.source_type
        title = project.title
        target_dur = int(project.target_duration_sec or 60)
        addon = (tpl.llm_system_addon if tpl else "") or ""
        extra = (project.extra_prompt or "").strip()
        if extra:
            addon = f"{addon}\n用户额外要求：{extra}".strip()
        is_ad = is_ad_template(tpl)

    if settings.ark_mock:
        raw = _mock_threejs_raw(source_text, title=title, allowed_bases=allowed_bases, theme=default_theme)
    else:
        system, user = _build_prompts(
            source_text=source_text,
            source_type=source_type,
            target_duration_sec=target_dur,
            allowed_bases=allowed_bases,
            default_theme=default_theme,
            llm_system_addon=addon,
        )
        try:
            content = await chat_completions(
                system,
                user,
                temperature=0.55,
                timeout=120.0,
                response_format={"type": "json_object"},
            )
        except RuntimeError as exc:
            if "response_format" not in str(exc).lower():
                raise
            content = await chat_completions(system, user, temperature=0.55, timeout=120.0)
        raw = _extract_json_object(content)

    plan = normalize_threejs_storyboard(
        raw,
        allowed_bases=allowed_bases,
        default_theme=default_theme,
        default_mascot=default_mascot,
    )
    if not plan.scenes:
        raise RuntimeError("未能生成有效的 3D 科普分镜，请重试")

    async with AsyncSessionLocal() as db:
        project = (
            await db.execute(
                select(Project)
                .where(Project.id == project_id)
                .options(selectinload(Project.shots))
            )
        ).scalar_one()
        existing_spec = dict(project.threejs_spec or {})
        existing_spec.update({
            "series": plan.series,
            "theme": existing_spec.get("theme") or plan.theme,
            "bpm": plan.bpm,
            "bgm_caption": plan.bgm_caption,
            "voice_description": existing_spec.get("voice_description") or plan.voice_description,
            "allowed_bases": allowed_bases,
            "mascot": existing_spec.get("mascot") or default_mascot,
            "show_spectrum": bool(existing_spec.get("show_spectrum", True)),
            "fps": int(existing_spec.get("fps") or 30),
            # 重新写稿后清理旧音频产物引用
            "master_audio_url": None,
            "audio_features_url": None,
        })
        project.threejs_spec = existing_spec
        if not (project.bgm_lock or "").strip():
            project.bgm_lock = plan.bgm_mood

        await clear_storyboard_rows(db, project)
        for idx, sc in enumerate(plan.scenes, start=1):
            raw_narration = " ".join(c.text for c in sc.subtitles).strip()
            copy_fields = {
                "narration": raw_narration,
                "overlay_title": sc.title,
                "overlay_subtitle": sc.subtitle,
            }
            compliance_changes: dict[str, Any] = {}
            if is_ad:
                copy_fields, compliance_changes = clean_fields(copy_fields)
            scene_payload = {
                "id": sc.id or f"scene_{idx}",
                "base": sc.base,
                "theme": sc.theme,
                "stepLabel": sc.stepLabel,
                "min_duration": sc.min_duration,
                "kpis": [k.to_spec_dict() for k in sc.kpis],
                "subtitles": [
                    {"text": copy_fields["narration"] if len(sc.subtitles) == 1 else c.text}
                    for c in sc.subtitles
                ],
                "config": sc.config,
            }
            db.add(
                Shot(
                    project_id=project.id,
                    shot_no=idx,
                    duration=float(sc.min_duration),
                    compliance_changes=compliance_changes,
                    narration=strip_markup(copy_fields["narration"]),
                    overlay_title=copy_fields["overlay_title"],
                    overlay_subtitle=copy_fields["overlay_subtitle"],
                    img_prompt=f"[{sc.base}] {copy_fields['overlay_title']}",
                    video_prompt="",
                    segment_script="",
                    camera="3d_orbit",
                    bgm_mood=clip_shot_bgm(project.bgm_lock or plan.bgm_mood),
                    threejs_scene=scene_payload,
                    status=ShotStatus.PENDING,
                )
            )
        project.status = ProjectStatus.SCRIPT_READY
        project.progress = 15
        await db.commit()

    await _record_usage_est(
        project_id,
        "llm_chat",
        tokens=settings.billing_est_llm_tokens,
        model=settings.model_llm,
    )
