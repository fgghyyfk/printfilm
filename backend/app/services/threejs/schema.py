"""Three.js 科普底座结构化 Schema 校验与运行期 Spec 拼装。"""
from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

ALLOWED_BASES: tuple[str, ...] = (
    "knowledge_charts",
    "exploded_anatomy",
    "factory_pipeline",
    "stage_pk",
)
ALLOWED_THEMES: tuple[str, ...] = (
    "cyber_lab",
    "neon_pk",
    "emerald_bio",
    "warm_studio",
    "clean_light",
)
ALLOWED_MASCOT_STYLES: tuple[str, ...] = ("bot", "dr_cube", "cat")
ALLOWED_STATION_TYPES: tuple[str, ...] = ("reactor", "filler", "scanner", "packager")
ALLOWED_ANATOMY_PRESETS: tuple[str, ...] = ("skincare_layer", "chip_module", "capsule_core")

_MARKUP_RE = re.compile(r"\[\[([^\]]+)\]\]")


def strip_markup(text: str) -> str:
    """去除字幕中的 [[关键词]] 高亮标记，保留纯朗读文本。"""
    return _MARKUP_RE.sub(r"\1", text or "").strip()


class KpiItem(BaseModel):
    label: str = Field(default="核心指标", max_length=24)
    from_val: float = Field(default=0.0, alias="from")
    to: float = 100.0
    decimals: int = Field(default=0, ge=0, le=2)
    prefix: str = Field(default="", max_length=8)
    suffix: str = Field(default="", max_length=12)
    badge: str = Field(default="", max_length=16)
    note: str = Field(default="", max_length=32)

    model_config = {"populate_by_name": True}

    def to_spec_dict(self) -> dict[str, Any]:
        return {
            "label": self.label,
            "from": self.from_val,
            "to": self.to,
            "decimals": self.decimals,
            "prefix": self.prefix,
            "suffix": self.suffix,
            "badge": self.badge,
            "note": self.note,
        }


class SubtitleCue(BaseModel):
    text: str = Field(min_length=1, max_length=160)
    start: float | None = None
    end: float | None = None


class MascotSlot(BaseModel):
    enabled: bool = False
    mode: Literal["none", "3d_builtin", "2d_sprite", "glb"] = "none"
    style: str = "bot"
    pose: str = "explain"
    endPose: str = "celebrate"
    bubbleText: str = ""
    imageUrl: str = ""
    talkImageUrl: str = ""
    modelUrl: str = ""
    side: Literal["left", "right"] = "left"

    @field_validator("style", mode="before")
    @classmethod
    def _clean_style(cls, v: Any) -> str:
        s = str(v or "bot").strip().lower()
        return s if s in ALLOWED_MASCOT_STYLES else "bot"

    def to_scene_config(self, *, pose: str = "", bubble: str = "") -> dict[str, Any]:
        if not self.enabled or self.mode == "none":
            return {"enabled": False}
        out: dict[str, Any] = {
            "enabled": True,
            "mode": self.mode,
            "style": self.style,
            "pose": pose or self.pose or "explain",
            "endPose": self.endPose or "celebrate",
        }
        if bubble or self.bubbleText:
            out["bubbleText"] = (bubble or self.bubbleText)[:18]
        if self.mode == "2d_sprite":
            out["imageUrl"] = self.imageUrl
            if self.talkImageUrl:
                out["talkImageUrl"] = self.talkImageUrl
            out["side"] = self.side
        elif self.mode == "glb" and self.modelUrl:
            out["modelUrl"] = self.modelUrl
        return out


class ThreeJSScenePlan(BaseModel):
    id: str = ""
    base: str = "knowledge_charts"
    theme: str = "cyber_lab"
    stepLabel: str = ""
    title: str = Field(default="科普要点", max_length=40)
    subtitle: str = Field(default="", max_length=64)
    min_duration: float = Field(default=5.5, ge=3.0, le=20.0)
    kpis: list[KpiItem] = Field(default_factory=list)
    subtitles: list[SubtitleCue] = Field(default_factory=list)
    config: dict[str, Any] = Field(default_factory=dict)


class ThreeJSStoryboardPlan(BaseModel):
    series: str = Field(default="硬核科普", max_length=32)
    theme: str = "cyber_lab"
    bpm: int = Field(default=112, ge=70, le=160)
    bgm_caption: str = Field(
        default="modern clean tech documentary background music, warm analog synth pads, minimal inspiring instrumental, no vocals",
        max_length=300,
    )
    bgm_mood: str = Field(default="赛博科技", max_length=48)
    voice_description: str = Field(
        default="年轻爽朗的中国知识区科普主播，声音清亮有磁性，语速轻快自然。",
        max_length=200,
    )
    scenes: list[ThreeJSScenePlan] = Field(default_factory=list)


def _clamp_scene_config(base: str, raw: dict[str, Any], default_mascot: MascotSlot) -> dict[str, Any]:
    """按底座类型清洗与防溢出裁剪，避免 9:16 竖屏元素遮挡或渲染异常。"""
    cfg = dict(raw or {})
    pose = str(cfg.pop("mascot_pose", "") or "")
    bubble = str(cfg.pop("mascot_bubble", "") or "")

    if base == "knowledge_charts":
        chart_type = str(cfg.get("chartType") or "combo").lower()
        cfg["chartType"] = chart_type if chart_type in {"bar", "line", "combo"} else "combo"
        bars = [b for b in (cfg.get("bars") or []) if isinstance(b, dict)][:6]
        if len(bars) < 2:
            bars = [
                {"label": "阶段一", "value": 24, "suffix": "%"},
                {"label": "阶段二", "value": 58, "suffix": "%"},
                {"label": "阶段三", "value": 92, "suffix": "%", "highlight": True},
            ]
        clean_bars = []
        for idx, b in enumerate(bars):
            try:
                val = float(b.get("value", 50))
            except (TypeError, ValueError):
                val = 50.0
            clean_bars.append({
                "label": str(b.get("label") or f"项{idx + 1}")[:10],
                "value": val,
                "suffix": str(b.get("suffix") or "")[:6],
                **({"highlight": True} if b.get("highlight") else {}),
                **({"color": str(b["color"])} if b.get("color") else {}),
            })
        cfg["bars"] = clean_bars
        line = cfg.get("line") if isinstance(cfg.get("line"), dict) else {}
        points = [p for p in (line.get("points") or []) if isinstance(p, dict)][:6]
        if len(points) < 2:
            points = [{"label": b["label"], "value": b["value"]} for b in clean_bars]
        cfg["line"] = {
            "color": str(line.get("color") or "#f59e0b"),
            "suffix": str(line.get("suffix") or clean_bars[0].get("suffix") or "")[:6],
            "points": [
                {
                    "label": str(p.get("label") or "")[:10],
                    "value": float(p.get("value", 0) or 0),
                }
                for p in points
            ],
        }
    elif base == "exploded_anatomy":
        preset = str(cfg.get("preset") or "chip_module").strip()
        if preset not in ALLOWED_ANATOMY_PRESETS:
            preset = "chip_module"
        cfg["preset"] = preset
        layers = [x for x in (cfg.get("layers") or []) if isinstance(x, dict)][:4]
        if layers:
            cfg["layers"] = [
                {
                    "title": str(x.get("title") or f"结构层 {i + 1}")[:14],
                    "value": str(x.get("value") or "")[:12],
                    "desc": str(x.get("desc") or "")[:20],
                    **({"color": str(x["color"])} if x.get("color") else {}),
                }
                for i, x in enumerate(layers)
            ]
    elif base == "factory_pipeline":
        cfg["itemStyle"] = str(cfg.get("itemStyle") or "chip")[:16]
        stations = [x for x in (cfg.get("stations") or []) if isinstance(x, dict)][:4]
        if len(stations) < 2:
            stations = [
                {"type": "reactor", "title": "01 核心制备", "metric": "99.9%", "desc": "高纯原料精密处理", "color": "#38bdf8"},
                {"type": "filler", "title": "02 精密组装", "metric": "微米级", "desc": "自动化高精封装", "color": "#a855f7"},
                {"type": "scanner", "title": "03 光学全检", "metric": "0.1ms", "desc": "AI 视觉全项筛选", "color": "#34d399"},
                {"type": "packager", "title": "04 质检出厂", "metric": "100%", "desc": "全检通关直发", "color": "#fbbf24"},
            ]
        clean_stations = []
        for idx, st in enumerate(stations):
            st_type = str(st.get("type") or ALLOWED_STATION_TYPES[idx % len(ALLOWED_STATION_TYPES)]).lower()
            if st_type not in ALLOWED_STATION_TYPES:
                st_type = ALLOWED_STATION_TYPES[idx % len(ALLOWED_STATION_TYPES)]
            clean_stations.append({
                "type": st_type,
                "title": str(st.get("title") or f"0{idx + 1} 工位")[:14],
                "metric": str(st.get("metric") or "")[:12],
                "desc": str(st.get("desc") or "")[:20],
                "color": str(st.get("color") or "#38bdf8"),
            })
        cfg["stations"] = clean_stations
    elif base == "stage_pk":
        contenders = [c for c in (cfg.get("contenders") or []) if isinstance(c, dict)][:3]
        if len(contenders) < 2:
            contenders = [
                {"name": "传统方案", "tag": "OLD", "score": 45, "unit": "分", "color": "#ff2e63", "perks": ["效率偏低", "能耗较高"]},
                {"name": "新一代方案", "tag": "NEW", "score": 96, "unit": "分", "color": "#00f5d4", "winner": True, "perks": ["性能翻倍", "更低功耗"]},
            ]
        palette = ["#ff2e63", "#00f5d4", "#ffe600"]
        winner_seen = False
        clean_contenders = []
        for idx, c in enumerate(contenders):
            try:
                score = max(5.0, min(100.0, float(c.get("score", 60))))
            except (TypeError, ValueError):
                score = 60.0
            is_winner = bool(c.get("winner")) and not winner_seen
            if is_winner:
                winner_seen = True
            perks = [str(pk)[:16] for pk in (c.get("perks") or []) if str(pk).strip()][:3]
            clean_contenders.append({
                "name": str(c.get("name") or f"方案 {idx + 1}")[:12],
                "tag": str(c.get("tag") or f"OPT-{idx + 1}")[:12],
                "score": round(score, 1) if score % 1 else int(score),
                "unit": str(c.get("unit") or "分")[:6],
                "color": str(c.get("color") or palette[idx % len(palette)]),
                **({"winner": True} if is_winner else {}),
                "perks": perks or ["核心实测指标"],
            })
        if not winner_seen and clean_contenders:
            best = max(clean_contenders, key=lambda x: float(x["score"]))
            best["winner"] = True
        cfg["contenders"] = clean_contenders
        inters = [x for x in (cfg.get("interstitials") or []) if isinstance(x, dict)][:1]
        if inters:
            it = inters[0]
            cfg["interstitials"] = [{
                "start": float(it.get("start", 2.2) or 2.2),
                "end": float(it.get("end", 3.1) or 3.1),
                "kicker": str(it.get("kicker") or "核心结论")[:12],
                "bigText": str(it.get("bigText") or "关键实测跃升")[:18],
                "subText": str(it.get("subText") or "")[:26],
                "bg": str(it.get("bg") or "rgba(10, 8, 22, 0.94)"),
                "accent": str(it.get("accent") or "#ffe600"),
            }]

    cfg["mascot"] = default_mascot.to_scene_config(pose=pose, bubble=bubble)
    return cfg


def normalize_threejs_storyboard(
    raw: dict[str, Any],
    *,
    allowed_bases: list[str] | tuple[str, ...] | None = None,
    default_theme: str = "cyber_lab",
    default_mascot: dict[str, Any] | None = None,
) -> ThreeJSStoryboardPlan:
    """校验并修复 LLM 输出的 Three.js 分镜 JSON，保证 100% 可直接渲染。"""
    bases = [b for b in (allowed_bases or ALLOWED_BASES) if b in ALLOWED_BASES] or list(ALLOWED_BASES)
    theme_fallback = default_theme if default_theme in ALLOWED_THEMES else "cyber_lab"
    mascot_slot = MascotSlot.model_validate(default_mascot or {"enabled": False, "mode": "none"})

    raw_theme = str(raw.get("theme") or theme_fallback).strip()
    top_theme = raw_theme if raw_theme in ALLOWED_THEMES else theme_fallback

    raw_scenes = raw.get("scenes") if isinstance(raw.get("scenes"), list) else []
    normalized_scenes: list[ThreeJSScenePlan] = []
    total = max(1, len(raw_scenes))
    for idx, sc in enumerate(raw_scenes):
        if not isinstance(sc, dict):
            continue
        base = str(sc.get("base") or bases[idx % len(bases)]).strip()
        if base not in bases:
            base = bases[idx % len(bases)]
        sc_theme = str(sc.get("theme") or top_theme).strip()
        if sc_theme not in ALLOWED_THEMES:
            sc_theme = top_theme

        raw_subs = sc.get("subtitles") if isinstance(sc.get("subtitles"), list) else []
        subs: list[SubtitleCue] = []
        for item in raw_subs[:4]:
            txt = item.get("text") if isinstance(item, dict) else str(item or "")
            txt = str(txt or "").strip()
            if txt:
                subs.append(SubtitleCue(text=txt[:160]))
        if not subs:
            fallback_txt = str(sc.get("narration") or sc.get("title") or "来看这一幕核心原理。").strip()
            subs.append(SubtitleCue(text=fallback_txt[:160]))

        raw_kpis = sc.get("kpis") if isinstance(sc.get("kpis"), list) else []
        kpis: list[KpiItem] = []
        for k in raw_kpis[:2]:
            if isinstance(k, dict):
                try:
                    kpis.append(KpiItem.model_validate(k))
                except Exception:  # noqa: BLE001
                    continue

        char_len = sum(len(strip_markup(c.text)) for c in subs)
        est_dur = max(4.2, min(14.0, round(char_len / 4.5 + 1.4, 1)))
        try:
            min_dur = float(sc.get("min_duration") or est_dur)
        except (TypeError, ValueError):
            min_dur = est_dur
        min_dur = max(3.5, min(18.0, min_dur))

        clean_cfg = _clamp_scene_config(
            base,
            sc.get("config") if isinstance(sc.get("config"), dict) else {},
            mascot_slot,
        )
        normalized_scenes.append(
            ThreeJSScenePlan(
                id=str(sc.get("id") or f"scene_{idx + 1}"),
                base=base,
                theme=sc_theme,
                stepLabel=str(sc.get("stepLabel") or f"{idx + 1:02d} / {total:02d}")[:24],
                title=str(sc.get("title") or f"核心要点 {idx + 1}")[:40],
                subtitle=str(sc.get("subtitle") or "")[:64],
                min_duration=min_dur,
                kpis=kpis,
                subtitles=subs,
                config=clean_cfg,
            )
        )

    try:
        bpm = max(70, min(160, int(raw.get("bpm") or 112)))
    except (TypeError, ValueError):
        bpm = 112

    return ThreeJSStoryboardPlan(
        series=str(raw.get("series") or "硬核科普")[:32],
        theme=top_theme,
        bpm=bpm,
        bgm_caption=str(raw.get("bgm_caption") or ThreeJSStoryboardPlan.model_fields["bgm_caption"].default)[:300],
        bgm_mood=str(raw.get("bgm_mood") or "赛博科技")[:48],
        voice_description=str(raw.get("voice_description") or ThreeJSStoryboardPlan.model_fields["voice_description"].default)[:200],
        scenes=normalized_scenes,
    )


def assemble_runtime_spec(project: Any, shots: list[Any], *, aspect: str | None = None) -> dict[str, Any]:
    """把 Project.threejs_spec + 有序 Shot.threejs_scene 拼装成 Three.js 引擎原生 spec JSON。"""
    pspec = dict(getattr(project, "threejs_spec", None) or {})
    ratio = (aspect or getattr(project, "output_ratio", None) or "9:16").strip()
    if ratio not in {"9:16", "16:9"}:
        ratio = "9:16"
    top_theme = str(pspec.get("theme") or "cyber_lab")
    if top_theme not in ALLOWED_THEMES:
        top_theme = "cyber_lab"
    mascot_slot = MascotSlot.model_validate(pspec.get("mascot") or {"enabled": False, "mode": "none"})

    ordered = sorted(shots, key=lambda s: int(getattr(s, "shot_no", 0) or 0))
    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    for idx, shot in enumerate(ordered):
        sdata = dict(getattr(shot, "threejs_scene", None) or {})
        base = str(sdata.get("base") or "knowledge_charts")
        if base not in ALLOWED_BASES:
            base = "knowledge_charts"
        sc_theme = str(sdata.get("theme") or top_theme)
        if sc_theme not in ALLOWED_THEMES:
            sc_theme = top_theme
        dur = max(2.5, float(getattr(shot, "duration", None) or sdata.get("duration") or sdata.get("min_duration") or 5.5))
        start = float(sdata.get("start")) if sdata.get("start") is not None else cursor
        subs = sdata.get("subtitles")
        if not isinstance(subs, list) or not subs:
            nar = str(getattr(shot, "narration", "") or "").strip()
            subs = [{"text": nar}] if nar else []
        cfg = dict(sdata.get("config") or {})
        # 项目级吉祥物设置作为默认覆盖（若单幕未显式配置）
        if "mascot" not in cfg or not isinstance(cfg.get("mascot"), dict):
            cfg["mascot"] = mascot_slot.to_scene_config()
        elif not mascot_slot.enabled:
            cfg["mascot"] = {"enabled": False}
        scenes.append({
            "id": str(sdata.get("id") or f"shot_{getattr(shot, 'shot_no', idx + 1)}"),
            "base": base,
            "theme": sc_theme,
            "stepLabel": str(sdata.get("stepLabel") or f"{idx + 1:02d} / {len(ordered):02d}"),
            "title": str(getattr(shot, "overlay_title", "") or sdata.get("title") or ""),
            "subtitle": str(getattr(shot, "overlay_subtitle", "") or sdata.get("subtitle") or ""),
            "start": round(start, 3),
            "duration": round(dur, 3),
            "min_duration": float(sdata.get("min_duration") or dur),
            "kpis": sdata.get("kpis") if isinstance(sdata.get("kpis"), list) else [],
            "subtitles": subs,
            "config": cfg,
        })
        cursor = start + dur

    total_duration = float(pspec.get("total_duration") or cursor or 10.0)
    return {
        "series": str(pspec.get("series") or getattr(project, "title", "") or "3D 科普")[:32],
        "theme": top_theme,
        "aspect": ratio,
        "fps": int(pspec.get("fps") or 30),
        "bpm": int(pspec.get("bpm") or 112),
        "bgm_caption": str(pspec.get("bgm_caption") or ""),
        "showSpectrum": bool(pspec.get("show_spectrum", True)),
        "total_duration": round(total_duration, 3),
        "scenes": scenes,
    }
