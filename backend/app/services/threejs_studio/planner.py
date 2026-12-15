"""Three.js 科普底座剧本规划与结构规范化（支持全部 18 套底座：8 科技信息流 + 4 卡通微缩风 + 6 小学数学动画解法，表达风格解耦）。"""

from __future__ import annotations

import copy
import json
import logging
import re
from typing import Any

from app.services.llm_client import LlmUnavailableError, chat_completions
from app.services.writing_guard import SHORT_VIDEO_DEAI_RULES
from app.services.threejs_studio.catalog import (
    THREEJS_BASE_BY_ID,
    THREEJS_BASE_IDS,
    THREEJS_COMBOS,
    THREEJS_THEME_IDS,
)
from app.services.threejs_studio.spec_lint import lint_threejs_spec

logger = logging.getLogger(__name__)

_STYLE_GUIDES: dict[str, str] = {
    "tech_hardcore": "风格要求：硬核科技纪录片感，用精确参数、层级拆解和因果链条增强专业权威度。",
    "accessible_science": "风格要求：大众通俗科普感，善用生活化比喻，把抽象原理讲得一听就懂。",
    "product_review": "风格要求：消费决策与避坑测评感，直击选购痛点，突出实测数据对比和明确结论。",
    "sharp_roast": "风格要求：高能犀利吐槽风格，节奏紧凑、反差拉满，每幕抛出 1~2 个令人印象深刻的爆梗高亮词。",
}

_SYSTEM_PROMPT = """你是「映创」3D 科普短视频总导演，擅长把任意科普选题或口播文案拆解成 Three.js 科普底座可直接渲染的严格 JSON 剧本。

可用 28 套底座（scene.base 只能取以下 28 个值之一）。1~8 与 27 为「科技信息流 / Blender 精模」，9~12 与 28 为「卡通微缩风 / 办公室 Q 版小剧场」，13~18 为「小学数学动画解法」，19~22 为「理化生科学实验」，23~26 为「商业财经增长」：
1. "knowledge_charts"：3D 柱图/折线图。config: {"chartType":"combo"|"bar"|"line","bars":[{"label":"短签","value":数,"suffix":"%","highlight":bool}],"line":{"color":"#f59e0b","suffix":"%","points":[{"label":"短签","value":数}]}}
2. "stage_pk"：数据能量柱 PK 舞台。config: {"contenders":[{"name":"名","tag":"英文签","score":1-100,"unit":"分","color":"#ff2e63","winner":bool,"perks":["点1","点2","点3"]}],"interstitials":[{"start":2.4,"end":3.2,"kicker":"结论","bigText":"8字大字","subText":"副标","accent":"#ffe600"}]}
3. "exploded_anatomy"：3D 爆炸视图拆解。config: {"preset":"skincare_layer"|"chip_module"|"capsule_core","layers":[{"title":"层名","value":"指标","desc":"一句说明","color":"#22d3ee"}]}
4. "micro_particles"：微观流体/细胞渗透。config: {"stages":[{"title":"阶段名","metric":"指标","desc":"一句说明","color":"#38bdf8"}]} (3项)
5. "orbit_ecosystem"：中心辐射/知识星系。config: {"core":{"title":"核心名","subtitle":"英文签","color":"#22d3ee"},"nodes":[{"title":"节点名","metric":"指标","desc":"一句说明","color":"#38bdf8"}]} (4项)
6. "factory_pipeline"：工厂产线工艺流程。config: {"itemStyle":"capsule"|"chip","stations":[{"type":"reactor"|"filler"|"scanner"|"packager","title":"01 工位","metric":"指标","desc":"说明","color":"#38bdf8"}]}
7. "globe_route"：3D 地球航线/跨境溯源。config: {"vehicle":"plane"|"orb","stops":[{"name":"地点","metric":"环节","desc":"说明","lat":纬度,"lon":经度,"color":"#38bdf8"}]} (3项)
8. "timeline_evolution"：3D 时间轴演进长廊。config: {"milestones":[{"year":"2024","title":"事件名","metric":"关键词","desc":"说明","color":"#38bdf8"}]} (3~4项)
9. "cartoon_island"：Q版漂浮岛/自然微缩。config: {"vehicle":"balloon"|"plane","landmarks":[{"title":"① 环节","metric":"关键词","desc":"一句说明","color":"#f59e0b"}]} (3~4项)
10. "cartoon_classroom"：卡通积木小课堂。config: {"boardTitle":"黑板标题≤8字","points":["要点≤12字"](3~4条),"blocks":[{"title":"积木名","metric":"指标","desc":"一句说明","color":"#0ea5e9"}](3~4项)}
11. "cartoon_town"：卡通微缩小镇/生活流程。config: {"vehicle":"truck"|"car","stops":[{"type":"cafe"|"lab"|"post"|"home","title":"站点名","metric":"指标","desc":"一句说明","color":"#f97316"}]} (3~4项)
12. "cartoon_versus"：卡通趣味天平 PK。config: {"chipStyle":"coin"|"star"|"block","contenders":[{"name":"名","tag":"短签","score":1-100,"unit":"分","color":"#ec4899","winner":bool}]} (固定2项)
13. "math_tenframe"：十格阵凑十/破十（20 以内进退位加减）。config: {"mode":"make_ten"|"break_ten","left":0-10,"right":0-10,"moveCount":整数,"bubbleText":"凑成 10","formula":"8 + 5 = 10 + 3 = 13"}；make_ten 时 moveCount=10-left 且 ≤right；break_ten 表示 (10+right)-moveCount，left 固定 10
14. "math_array_grid"：乘法方阵/分配律拆拼。config: {"rows":1-10,"cols":1-12,"splitCol":0 或 1~cols-1,"formulaA":"4×4=16","formulaB":"4×2=8","formulaTotal":"4×6 = 16 + 8 = 24"}
15. "math_bar_model"：3D 线段图（和倍/和差/倍数/分数）。config: {"unitName":"颗","bars":[{"label":"妹妹","segments":[{"value":数,"label":"1 份","kind":"part"|"unit"|"extra"|"blank","color":"#3b82f6"}]}](1~4条),"totalLabel":"共 24 颗","removeLabel":"先去掉多的 8 颗","answer":"1 份 = 24 ÷ 3 = 8 颗"}；unit=等份会闪烁，extra=多出部分会被抽走，blank=空位
16. "math_fraction_pie"：分数切分/通分拼图。config: {"left":{"num":1,"den":2},"right":{"num":1,"den":3},"commonDen":6,"op":"add"|"sub","resultLabel":"5/6"}（分母 ≤12）
17. "math_geometry_net"：几何割补/立体展开。config: {"mode":"parallelogram_cut","base":6,"height":4,"offset":2,"unit":"cm","formula":"S = 底 × 高 = 6 × 4 = 24 cm²"} 或 {"mode":"box_unfold","length":4,"width":3,"boxHeight":2,"unit":"cm","formula":"表面积 = 2 × (4×3 + 4×2 + 3×2) = 52 cm²"}
18. "math_balance_scale"：天平解方程。config: {"leftX":1-6,"leftUnits":0-30,"rightUnits":0-30,"removeUnits":整数,"variable":"x","unitLabel":"1","equation":"2x + 3 = 11","resultText":"x = 4"}；要求 (rightUnits-removeUnits)/leftX 为整数且等于答案
19. "sci_circuit_lab"：3D 电路实验室。config: {"mode":"series"|"parallel","voltage":12,"resistance":4,"formula":"I = U / R = 3.0 A"}
20. "sci_solar_orrery"：3D 天体轨道仪。config: {"central":{"name":"太阳","color":"#f59e0b"},"planets":[{"name":"地球","radius":0.25,"orbit":2.05,"speed":0.95,"color":"#38bdf8","hasMoon":true,"metric":"365天","desc":"说明"}]}
21. "sci_molecule_bond"：3D 分子化学反应。config: {"equation":"2H₂ + O₂ → 2H₂O","energyLabel":"放热重组反应"}
22. "sci_optics_prism"：3D 光学棱镜色散。config: {"incidentLabel":"复合白光入射","focalLabel":"380~750nm 折射色散"}
23. "biz_funnel_flow"：3D 转化漏斗与流量瀑布。config: {"headline":"全链路转化漏斗","stages":[{"label":"曝光","value":"100万","rate":"100%","color":"#38bdf8","desc":"说明"}]} (3~5项)
24. "biz_compound_tower"：3D 复利阶梯与资产雪球。config: {"rateLabel":"年化 15%","steps":[{"year":"第1年","value":10,"unit":"万","highlight":false}]} (4~7项)
25. "biz_radar_matrix"：3D 多维能力雷达台。config: {"axes":["性能","续航","价格","生态","外观","售后"],"seriesA":{"name":"方案A","color":"#22d3ee","values":[95,92,84,96,90,94]},"seriesB":{"name":"方案B","color":"#f97316","values":[68,62,75,58,66,60]}}
26. "biz_supply_hub"：3D 商业闭环与分层架构。config: {"headline":"四层增长飞轮","layers":[{"title":"层名","metric":"核心词","desc":"说明","color":"#38bdf8"}]} (3~4项)
27. "glb_showcase"：Blender 精模 / .glb 在线 3D 展台。config: {"modelUrl":"/static/threejs-studio/models/brass_orrery_astrolabe.glb","modelName":"模型名","animationMode":"turntable"|"explode"|"floating_scan"|"hero_orbit"|"chibi_idle","annotations":[{"title":"亮点","metric":"指标","desc":"说明","color":"#facc15"}]}
28. "cartoon_office"：Q 版办公室小剧场（职场喜剧/打工人小故事首选）。config: {"roomPreset":"cubicle"|"meeting"|"boss_room","cameraMode":"wide"|"speaker_closeup"|"over_shoulder"|"ots_left"|"ots_right"|"low_angle_boss"|"dramatic_push"|"orbit","wallSign":"墙上标语≤8字","screenTitle":"电脑文件名","activeSpeaker":"orange","actors":[{"id":"orange","name":"小橘","archetype":"tangerine_hippo"|"boss_bear"|"colleague_cat"|"intern_bunny","position":"left"|"center"|"right","expression":"neutral"|"eye_roll"|"shock"|"angry"|"sleepy"|"happy"|"awkward"|"smug","action":"idle"|"talk"|"typing"|"bang_desk"|"sip_coffee"|"point"|"slump"|"celebrate","accessory":"badge"|"coffee"|"" ,"bubble":"角色头顶漫画气泡≤12字"}]}（1~4 位角色，subtitles 条目可带 speaker 字段切说话人与音色）

可用 theme：cyber_lab | emerald_bio | neon_pk | warm_studio | clean_light | pastel_sky | candy_clay | sunny_meadow | office_warm（办公室小剧场首选）| math_notebook | math_chalkboard | science_obsidian（理化生推荐）| finance_gold（商业财经推荐）。
同一条视频尽量不要混搭不同风格类型的底座；卡通底座请搭配卡通主题，数学底座请搭配数学主题。
数学讲题时：每一幕的算式、KPI 数字、config 数值与字幕必须相互一致且 100% 计算正确，旁白用小学生听得懂的口语，数字写中文读音。
每幕（scene）结构：
{
  "id": "scene_1",
  "base": "knowledge_charts",
  "theme": "cyber_lab",
  "stepLabel": "01 / 04 · 小节",
  "title": "16字以内吸睛大标题",
  "subtitle": "18字以内副标题",
  "duration": 6.0,
  "kpis": [{"label": "指标名", "from": 0, "to": 98.5, "decimals": 1, "suffix": "%", "badge": "短标签", "note": "12字说明"}],
  "subtitles": [{"text": "一句口语化科普旁白，用 [[关键词]] 包裹 1~2 个核心数字或爆梗词，数字尽量写中文读音，22~42字。"}],
  "config": { ...对应底座配置... }
}

硬性约束：只输出合法 JSON 对象，不要 markdown 代码块或额外解释；顶层包含 series、theme、aspect、fps、scenes。""" + SHORT_VIDEO_DEAI_RULES

_MIN_SCENES = 1
_MAX_SCENES = 8
# 单幕时长上限（秒）：数学课程每幕 28~38 秒逐句讲解，前端 buildEffectiveSpec 需保持一致
SCENE_MAX_DURATION = 60.0

# 选题关键词 → 推荐跨底座组合（按命中关键词数选最匹配的一组，均未命中时用科技硬核流）
_COMBO_KEYWORDS: dict[str, tuple[str, ...]] = {
    "tech_hardcore": ("芯片", "算力", "电池", "半导体", "ai", "处理器", "制程", "显卡", "手机", "汽车", "能效", "工艺"),
    "crossborder_origin": ("跨境", "进口", "溯源", "产地", "海外", "供应链", "物流", "原产", "航线", "代购", "保税"),
    "history_deep": ("历史", "演进", "十年", "发展史", "朝代", "年代", "里程碑", "变迁", "起源", "趋势", "未来"),
    "bio_skincare": ("护肤", "精华", "成分", "医美", "皮肤", "胶原", "玻尿酸", "药", "细胞", "吸收", "营养", "保健"),
    "cartoon_life": ("生活", "日常", "自然", "天空", "植物", "动物", "亲子", "孩子", "儿童", "天气", "季节", "下雨", "彩虹", "外卖"),
    "cartoon_pitfall": ("避坑", "误区", "谣言", "真相", "常识", "冷知识", "感冒", "睡眠", "早餐", "习惯", "小课堂", "饮食"),
    "cartoon_office_story": (
        "办公室", "打工人", "老板", "加班", "摸鱼", "职场", "下班", "周五", "周一", "工位", "开会", "甩锅", "同事", "需求", "画饼", "橘子兽", "小故事",
    ),
    "math_lower_grades": (
        "数学", "凑十", "破十", "加法", "减法", "进位", "退位", "乘法", "口诀", "除法", "一年级", "二年级", "三年级",
        "十格", "方阵", "和倍", "和差", "倍数", "应用题", "口算", "巧算", "分配律",
    ),
    "math_upper_grades": (
        "分数", "通分", "约分", "分母", "面积", "周长", "平行四边形", "三角形", "梯形", "长方体", "正方体", "表面积",
        "体积", "展开图", "方程", "未知数", "天平", "四年级", "五年级", "六年级", "几何", "割补",
    ),
    "science_physics_lab": ("电路", "电流", "电压", "电阻", "欧姆", "串联", "并联", "灯泡", "光学", "棱镜", "色散", "折射", "光谱", "物理"),
    "science_chem_astro": ("化学", "分子", "原子", "化学键", "方程式", "氢气", "氧气", "太阳系", "行星", "地球", "火星", "土星", "天文", "公转", "轨道"),
    "biz_growth_engine": ("漏斗", "转化率", "私域", "获客", "复购", "电商", "增长", "商业模式", "闭环", "中台", "架构", "运营", "流量"),
    "biz_wealth_review": ("复利", "理财", "财富", "雪球", "投资", "年化", "财务", "雷达", "横评", "对比", "选品", "测评", "商业", "财经"),
}

# 组合幕数不足时用于补齐的通用底座轮换顺序（按风格类型区分，同风格优先，避免一条视频风格割裂）
_TECH_FILLER: tuple[str, ...] = (
    "knowledge_charts",
    "orbit_ecosystem",
    "exploded_anatomy",
    "stage_pk",
    "timeline_evolution",
    "factory_pipeline",
    "micro_particles",
    "globe_route",
)
_CARTOON_FILLER: tuple[str, ...] = ("cartoon_island", "cartoon_classroom", "cartoon_town", "cartoon_versus")
_MATH_FILLER: tuple[str, ...] = (
    "math_tenframe",
    "math_array_grid",
    "math_bar_model",
    "math_fraction_pie",
    "math_geometry_net",
    "math_balance_scale",
)
_SCIENCE_FILLER: tuple[str, ...] = ("sci_circuit_lab", "sci_optics_prism", "sci_molecule_bond", "sci_solar_orrery")
_BIZ_FILLER: tuple[str, ...] = ("biz_funnel_flow", "biz_compound_tower", "biz_radar_matrix", "biz_supply_hub")


def _filler_for(style_group: str) -> tuple[str, ...]:
    """按组合所属风格类型返回补齐顺序，避免一条视频跨风格割裂。"""
    if style_group == "math_edu":
        return _MATH_FILLER
    if style_group == "science_lab":
        return _SCIENCE_FILLER + _TECH_FILLER
    if style_group == "biz_finance":
        return _BIZ_FILLER + _TECH_FILLER
    return _CARTOON_FILLER + _TECH_FILLER if style_group == "cartoon" else _TECH_FILLER


def _clamp_scene_count(scene_count: int | None, default: int = 4) -> int:
    """把幕数限制在 1~8 之间，非法值回退到默认幕数。"""
    try:
        val = int(scene_count) if scene_count is not None else default
    except (TypeError, ValueError):
        val = default
    return max(_MIN_SCENES, min(_MAX_SCENES, val))


def recommend_base_sequence(topic: str, scene_count: int = 4) -> list[str]:
    """按选题关键词挑选最匹配的推荐组合，并裁剪/补齐为 scene_count 幕的底座序列。

    返回值长度恒等于 clamp 后的幕数；补齐时优先选组合里未出现的底座，且不与上一幕重复。
    """
    count = _clamp_scene_count(scene_count)
    text = (topic or "").lower()
    best_id, best_hits = "tech_hardcore", 0
    for combo_id, words in _COMBO_KEYWORDS.items():
        hits = sum(1 for w in words if w in text)
        if hits > best_hits:
            best_id, best_hits = combo_id, hits
    combo = next((c for c in THREEJS_COMBOS if c["id"] == best_id), THREEJS_COMBOS[0])
    seq = [b for b in combo["base_ids"] if b in THREEJS_BASE_IDS][:count]
    filler = _filler_for(str(combo.get("style_group") or "tech"))
    unused = [b for b in filler if b not in seq]
    cursor = 0
    while len(seq) < count:
        if unused:
            seq.append(unused.pop(0))
            continue
        cand = filler[cursor % len(filler)]
        cursor += 1
        if seq and cand == seq[-1]:
            continue
        seq.append(cand)
    return seq


def _resolve_base_sequence(base_ids: list[str] | None, topic: str, scene_count: int | None) -> tuple[list[str], bool]:
    """解析本次规划使用的底座序列，返回 (序列, 是否为自动推荐)。

    用户显式给出合法 base_ids 时按其顺序使用；否则按选题与 scene_count 自动推荐。
    """
    chosen = [b for b in (base_ids or []) if b in THREEJS_BASE_IDS][:_MAX_SCENES]
    if chosen:
        return chosen, False
    return recommend_base_sequence(topic, _clamp_scene_count(scene_count)), True


def _extract_json_block(raw: str) -> dict[str, Any]:
    text = (raw or "").strip()
    fenced = re.search(r"```(?:json)?\s*(\{[\s\S]*\})\s*```", text)
    if fenced:
        text = fenced.group(1)
    else:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end > start:
            text = text[start : end + 1]
    data = json.loads(text)
    if not isinstance(data, dict):
        raise ValueError("剧本顶层必须为 JSON 对象")
    return data


def _safe_static_url(raw: Any) -> str:
    """仅允许指向站内静态资源的相对路径，防止服务端无头浏览器 SSRF。"""
    s = str(raw or "").strip()
    if not s:
        return ""
    if s.startswith("/static/") and ".." not in s and not s.startswith("//") and not any(ch in s for ch in (" ", "\t", "\r", "\n", '"', "'", "<", ">")):
        return s
    return ""


def _sanitize_scene_config(cfg: dict[str, Any]) -> dict[str, Any]:
    """剥离不可信的 glbLocalPath 与任意外部 URL，阻断 Blender 路径注入与无头 Chrome SSRF。"""
    out = dict(cfg or {})
    if "modelUrl" in out:
        safe = _safe_static_url(out.get("modelUrl"))
        if safe:
            out["modelUrl"] = safe
        else:
            out.pop("modelUrl", None)
    mascot = out.get("mascot")
    if isinstance(mascot, dict):
        m = dict(mascot)
        for key in ("imageUrl", "talkImageUrl"):
            if key in m:
                safe = _safe_static_url(m.get(key))
                if safe:
                    m[key] = safe
                else:
                    m.pop(key, None)
        out["mascot"] = m
    actors = out.get("actors")
    if isinstance(actors, list):
        clean_actors = []
        for actor in actors:
            if not isinstance(actor, dict):
                continue
            a = dict(actor)
            # 严禁客户端直接注入 GPU 宿主机本地路径
            a.pop("glbLocalPath", None)
            if "glbUrl" in a:
                safe = _safe_static_url(a.get("glbUrl"))
                if safe:
                    a["glbUrl"] = safe
                else:
                    a.pop("glbUrl", None)
            clean_actors.append(a)
        out["actors"] = clean_actors
    return out


def _apply_mascot_policy(config: dict[str, Any], mascot_mode: str, mascot_image_url: str = "") -> dict[str, Any]:
    out = dict(config or {})
    safe_img = _safe_static_url(mascot_image_url)
    if mascot_mode == "2d_sprite" and safe_img:
        out["mascot"] = {"enabled": True, "mode": "2d_sprite", "imageUrl": safe_img, "side": "left"}
    elif mascot_mode == "procedural":
        prev = out.get("mascot") if isinstance(out.get("mascot"), dict) else {}
        out["mascot"] = {"enabled": True, "mode": "procedural", "style": prev.get("style", "bot")}
    else:
        out["mascot"] = {"enabled": False, "mode": "none"}
    return out


def normalize_threejs_spec(
    raw_spec: dict[str, Any],
    *,
    aspect: str | None = None,
    fps: int | None = None,
    mascot_mode: str | None = None,
    mascot_image_url: str = "",
) -> dict[str, Any]:
    """校验并规范化 Three.js 剧本 JSON，支持全部 18 套底座与可插拔吉祥物槽位。"""
    if not isinstance(raw_spec, dict):
        raise ValueError("剧本数据格式不正确")
    raw_scenes = raw_spec.get("scenes")
    if not isinstance(raw_scenes, list) or not raw_scenes:
        raise ValueError("剧本至少需要包含 1 个分镜场景")
    if len(raw_scenes) > 10:
        raise ValueError("单条 Three.js 科普视频最多支持 10 个分镜")

    norm_aspect = aspect or str(raw_spec.get("aspect") or "9:16")
    if norm_aspect not in {"9:16", "16:9"}:
        norm_aspect = "9:16"
    norm_fps = int(fps or raw_spec.get("fps") or 30)
    norm_fps = 60 if norm_fps >= 50 else 30
    root_theme = str(raw_spec.get("theme") or "cyber_lab")
    if root_theme not in THREEJS_THEME_IDS:
        root_theme = "cyber_lab"

    scenes: list[dict[str, Any]] = []
    cursor = 0.0
    for idx, sc in enumerate(raw_scenes):
        if not isinstance(sc, dict):
            continue
        base = str(sc.get("base") or "knowledge_charts")
        if base not in THREEJS_BASE_IDS:
            base = "knowledge_charts"
        theme = str(sc.get("theme") or root_theme)
        if theme not in THREEJS_THEME_IDS:
            theme = root_theme
        dur = max(3.0, min(SCENE_MAX_DURATION, float(sc.get("duration") or 6.0)))
        start = float(sc["start"]) if sc.get("start") is not None else cursor
        cursor = start + dur

        subs = sc.get("subtitles")
        if not isinstance(subs, list) or not subs:
            nar = str(sc.get("narration") or sc.get("title") or "").strip()
            subs = [{"text": nar}] if nar else []

        cfg = sc.get("config") if isinstance(sc.get("config"), dict) else {}
        cfg = _sanitize_scene_config(cfg)
        if mascot_mode is not None:
            cfg = _apply_mascot_policy(cfg, mascot_mode, mascot_image_url)

        scenes.append(
            {
                "id": str(sc.get("id") or f"scene_{idx + 1}")[:48],
                "base": base,
                "theme": theme,
                "stepLabel": str(sc.get("stepLabel") or f"0{idx + 1} / 0{len(raw_scenes)}")[:32],
                "title": str(sc.get("title") or f"第 {idx + 1} 幕")[:80],
                "subtitle": str(sc.get("subtitle") or "")[:120],
                "start": round(start, 3),
                "duration": round(dur, 3),
                "kpis": sc.get("kpis") if isinstance(sc.get("kpis"), list) else [],
                "subtitles": subs,
                "config": cfg,
            }
        )

    if not scenes:
        raise ValueError("没有有效的分镜场景")

    return {
        "series": str(raw_spec.get("series") or "映创 3D 科普")[:40],
        "theme": root_theme,
        "aspect": norm_aspect,
        "fps": norm_fps,
        "bpm": int(raw_spec.get("bpm") or 112),
        "total_duration": round(float(raw_spec.get("total_duration") or cursor), 3),
        "scenes": scenes,
    }


def _short_base_name(name: str) -> str:
    """提取底座斜杠前的完整语义短名（避免「3D 拆解 / ...」被截断成「3D 拆」）。"""
    return (name or "").split("/")[0].replace("底座", "").strip() or name


def _short_topic_clause(topic: str, limit: int = 12) -> str:
    """优先按标点提取首句短标题，避免半句截断。"""
    clean = (topic or "硬核科技原理解密").strip()
    first = re.split(r"[？?！!。，,\n]", clean)[0].strip() or clean
    return first[:limit]


def _build_fallback_spec(
    topic: str,
    *,
    base_ids: list[str],
    theme: str,
    aspect: str,
    mascot_mode: str,
    mascot_image_url: str,
) -> dict[str, Any]:
    """当未配置 LLM Key 或 Mock 联调时，基于 18 套底座示例生成按序组合的可运行兜底剧本。"""
    clean_topic = (topic or "硬核科技原理解密").strip()
    short_title = _short_topic_clause(clean_topic, 12)
    chosen = [b for b in base_ids if b in THREEJS_BASE_IDS] or recommend_base_sequence(clean_topic, 4)

    scenes = []
    for i, bid in enumerate(chosen):
        base_meta = THREEJS_BASE_BY_ID[bid]
        short_base = _short_base_name(base_meta["name"])
        sc = copy.deepcopy(base_meta["sample_scene"])
        sc["id"] = f"{bid}_{i + 1}"
        sc["stepLabel"] = f"{i + 1:02d} / {len(chosen):02d} · {short_base}"
        sc["title"] = f"{short_title} · {short_base}"
        sc["subtitles"] = [{"text": f"结合{base_meta['name']}解析{short_title}，[[核心机制]]一眼看透。"}]
        scenes.append(sc)

    return normalize_threejs_spec(
        {"series": f"{short_title}科普", "theme": theme, "aspect": aspect, "fps": 30, "scenes": scenes},
        aspect=aspect,
        mascot_mode=mascot_mode,
        mascot_image_url=mascot_image_url,
    )


async def plan_threejs_spec(
    topic: str,
    *,
    source_mode: str = "idea",
    style_tone: str = "tech_hardcore",
    base_ids: list[str] | None = None,
    scene_count: int | None = 4,
    theme: str = "cyber_lab",
    aspect: str = "9:16",
    mascot_mode: str = "none",
    mascot_image_url: str = "",
) -> tuple[dict[str, Any], bool]:
    """调用映创 LLM 按表达风格生成结构化 Three.js 剧本，返回 (spec, 是否兜底)。

    base_ids 为空时按选题与 scene_count 自动推荐每幕底座（LLM 可按内容替换）；
    LLM 不可用或输出不合法时用该底座序列生成同样幕数的兜底剧本。
    """
    chosen, auto_pick = _resolve_base_sequence(base_ids, topic, scene_count)
    tone_hint = _STYLE_GUIDES.get(style_tone, _STYLE_GUIDES["tech_hardcore"])
    mode_hint = "以下是完整口播文案，请忠实拆分并提炼核心数字到对应底座中：" if source_mode == "copy" else "以下是科普选题想法，请构思完整分镜旁白与可视化数据："
    if auto_pick:
        base_hint = (
            f"请严格生成 {len(chosen)} 幕，并为每一幕挑选最能表达该段内容的底座（18 套任选、可重复，但请保持与推荐底座同一风格类型）。"
            f"参考推荐顺序：{', '.join(chosen)}；内容明显更适合其他底座时可替换。\n"
        )
    else:
        base_hint = f"请严格按顺序生成 {len(chosen)} 幕，每幕分别使用底座：{', '.join(chosen)}。\n"
    user_prompt = (
        f"{mode_hint}\n{topic.strip()}\n\n"
        f"{tone_hint}\n"
        f"{base_hint}"
        f"默认主配色主题：{theme}，目标画幅：{aspect}。\n"
        "请直接返回严格 JSON 对象。"
    )
    try:
        raw = await chat_completions(_SYSTEM_PROMPT, user_prompt, temperature=0.55, max_tokens=4096)
        parsed = _extract_json_block(raw)
        raw_scenes = parsed.get("scenes")
        if isinstance(raw_scenes, list) and len(raw_scenes) > len(chosen):
            parsed["scenes"] = raw_scenes[: len(chosen)]
        spec = normalize_threejs_spec(
            parsed,
            aspect=aspect,
            mascot_mode=mascot_mode,
            mascot_image_url=mascot_image_url,
        )
        linted = lint_threejs_spec(spec)
        return linted["fixed_spec"], False
    except (LlmUnavailableError, Exception) as exc:  # noqa: BLE001
        logger.warning("Three.js spec LLM planning fell back to structured template: %s", exc)
        spec = _build_fallback_spec(
            topic,
            base_ids=chosen,
            theme=theme,
            aspect=aspect,
            mascot_mode=mascot_mode,
            mascot_image_url=mascot_image_url,
        )
        return spec, True
