"""Three.js 科普底座目录（18 套可复用 3D 底座 = 8 科技信息流 + 4 卡通微缩风 + 6 小学数学动画解法）、
风格类型、分类、推荐组合与示例剧本（4 套综合科普 + 6 套小学 1~6 年级数学课）。"""

from __future__ import annotations

import copy
from typing import Any

from app.services.threejs_studio.catalog_cartoon import (
    CARTOON_BASES,
    CARTOON_COMBOS,
    CARTOON_THEMES,
    SKY_BLUE_SCENES,
)
from app.services.threejs_studio.catalog_cartoon import THREEJS_STYLE_GROUPS as _CARTOON_TECH_GROUPS
from app.services.threejs_studio.catalog_expanded import (
    BIZ_STYLE_GROUP,
    EXPANDED_BASES,
    EXPANDED_COMBOS,
    EXPANDED_PRESETS,
    EXPANDED_THEMES,
    OFFICIAL_GLB_MODELS,
    SCIENCE_STYLE_GROUP,
)
from app.services.threejs_studio.catalog_math import (
    MATH_BASES,
    MATH_COMBOS,
    MATH_GRADE_PRESETS,
    MATH_STYLE_GROUP,
    MATH_THEMES,
)
from app.services.threejs_studio.catalog_office import (
    OFFICE_BASES,
    OFFICE_CHARACTER_ARCHETYPES,
    OFFICE_COMBOS,
    OFFICE_PRESETS,
    OFFICE_THEMES,
)

# 一级风格类型：小学数学 / 理化生实验 / 商业财经 / 卡通微缩风 / 科技信息流（先选类型，再选底座）
THREEJS_STYLE_GROUPS: list[dict[str, str]] = [
    MATH_STYLE_GROUP,
    SCIENCE_STYLE_GROUP,
    BIZ_STYLE_GROUP,
    *_CARTOON_TECH_GROUPS,
]

THREEJS_BASE_CATEGORIES: list[dict[str, str]] = [
    {"id": "all", "name": "全部底座"},
    {"id": "data", "name": "数据对比"},
    {"id": "structure", "name": "结构微观"},
    {"id": "flow", "name": "空间流程"},
]

THREEJS_STYLE_TONES: list[dict[str, str]] = [
    {"id": "tech_hardcore", "name": "硬核科技", "desc": "数据密集、逻辑严密、有权威拆解感"},
    {"id": "accessible_science", "name": "通俗科普", "desc": "比喻生动、深入浅出、适合大众传播"},
    {"id": "product_review", "name": "避坑种草", "desc": "直击痛点、突出参数对比与购买结论"},
    {"id": "sharp_roast", "name": "犀利吐槽", "desc": "节奏明快、反差感强、善用高能爆梗"},
]

# 8 套科技信息流底座（均带真实 3D 渲染封面图与独立试看示例场景）；末尾再拼接 4 套卡通底座与 6 套数学底座
THREEJS_BASES: list[dict[str, Any]] = [
    {
        "id": "knowledge_charts",
        "category": "data",
        "style_group": "tech",
        "name": "知识科普图表底座",
        "tag": "柱图 / 折线 / 数字跳动",
        "description": "3D 发光柱图生长、折线逐点绘制与大字 KPI 跳动，适合趋势与数据解读。",
        "default_theme": "cyber_lab",
        "thumbnail": "/static/threejs-studio/thumbnails/knowledge_charts.jpg",
        "sample_scene": {
            "id": "sample_charts",
            "base": "knowledge_charts",
            "theme": "cyber_lab",
            "stepLabel": "数据图表底座",
            "title": "为什么 AI 芯片算力三年翻十倍？",
            "subtitle": "3D 柱图 + 折线动效",
            "duration": 6.0,
            "kpis": [{"label": "单卡 FP8 算力跃升", "from": 0, "to": 10.4, "decimals": 1, "suffix": " 倍", "badge": "3年曲线", "note": "架构微缩 + 高带宽封装双驱动"}],
            "subtitles": [{"text": "短短三年，人工智能芯片算力暴涨[[十点四倍]]，背后到底做对了什么？"}],
            "config": {
                "chartType": "combo",
                "bars": [
                    {"label": "2021", "value": 12, "suffix": "x"},
                    {"label": "2022", "value": 28, "suffix": "x"},
                    {"label": "2023", "value": 54, "suffix": "x"},
                    {"label": "2024", "value": 82, "suffix": "x"},
                    {"label": "2025", "value": 104, "suffix": "x", "highlight": True},
                ],
                "line": {
                    "color": "#f59e0b",
                    "suffix": "x",
                    "points": [
                        {"label": "2021", "value": 12},
                        {"label": "2022", "value": 28},
                        {"label": "2023", "value": 54},
                        {"label": "2024", "value": 82},
                        {"label": "2025", "value": 104},
                    ],
                },
                "mascot": {"enabled": False, "mode": "none"},
            },
        },
    },
    {
        "id": "stage_pk",
        "category": "data",
        "style_group": "tech",
        "name": "数据 PK / 唱跳吐槽舞台",
        "tag": "能量柱 PK / 音律频谱",
        "description": "双阵营能量柱竞赛、全息参数卡、3D 频谱与念白骤停撞色反转卡。",
        "default_theme": "neon_pk",
        "thumbnail": "/static/threejs-studio/thumbnails/stage_pk.jpg",
        "sample_scene": {
            "id": "sample_pk",
            "base": "stage_pk",
            "theme": "neon_pk",
            "stepLabel": "PK 舞台底座",
            "title": "旧架构 vs 新一代算力卡实测",
            "subtitle": "能量柱 PK + 32 频段 3D 音律舞台",
            "duration": 6.5,
            "kpis": [{"label": "推理能效比提升", "from": 1, "to": 4.8, "decimals": 1, "suffix": " 倍", "badge": "实测领先", "note": "又快又省电才是硬道理"}],
            "subtitles": [{"text": "实测一对比更加直观：新一代封装能效比跃升[[四点八倍]]，算得更快，能耗更低。"}],
            "config": {
                "contenders": [
                    {"name": "上一代芯片", "tag": "GEN-1", "score": 41, "unit": "分", "color": "#ff2e63", "perks": ["功耗偏高发热大", "显存带宽遇瓶颈", "集群扩展效率低"]},
                    {"name": "新一代封装", "tag": "NEW KING", "score": 98, "unit": "分", "color": "#00f5d4", "winner": True, "perks": ["能效比暴涨 4.8x", "3D 封装带宽翻倍", "毫秒级推理更稳定"]},
                ],
                "mascot": {"enabled": False, "mode": "none"},
            },
        },
    },
    {
        "id": "exploded_anatomy",
        "category": "structure",
        "style_group": "tech",
        "name": "3D 拆解 / 剖面透视底座",
        "tag": "爆炸视图 / 空间引线",
        "description": "多层结构自动爆炸展开 + 空间引线标注，内置皮肤/芯片/微囊并支持 .glb。",
        "default_theme": "emerald_bio",
        "thumbnail": "/static/threejs-studio/thumbnails/exploded_anatomy.jpg",
        "sample_scene": {
            "id": "sample_explode",
            "base": "exploded_anatomy",
            "theme": "emerald_bio",
            "stepLabel": "3D 拆解底座",
            "title": "拆开一颗旗舰 AI 芯片的四层结构",
            "subtitle": "爆炸视图透视 + 3D 空间引线标注",
            "duration": 6.5,
            "kpis": [{"label": "晶体管集成度", "from": 100, "to": 2080, "suffix": " 亿", "badge": "3nm 制程", "note": "比头发丝细数万倍的电路迷宫"}],
            "subtitles": [{"text": "切开芯片看内部：顶盖导热、中间[[三纳米裸片]]藏着两千亿晶体管，底层四千颗焊球稳稳供电。"}],
            "config": {"preset": "chip_module", "mascot": {"enabled": False, "mode": "none"}},
        },
    },
    {
        "id": "micro_particles",
        "category": "structure",
        "style_group": "tech",
        "name": "微观流体 / 细胞渗透底座",
        "tag": "纳米微囊 / 靶向流体",
        "description": "3D 透明通道、活性粒子流体动力学与靶点受体激活脉冲，适合医美/医药/物理科普。",
        "default_theme": "emerald_bio",
        "thumbnail": "/static/threejs-studio/thumbnails/micro_particles.jpg",
        "sample_scene": {
            "id": "sample_micro",
            "base": "micro_particles",
            "theme": "emerald_bio",
            "stepLabel": "微观流体底座",
            "title": "纳米微囊如何靶向渗透激活？",
            "subtitle": "3D 透明通道 + 活性粒子流体动力学",
            "duration": 6.5,
            "kpis": [{"label": "靶点有效吸收率", "from": 10, "to": 94.6, "decimals": 1, "suffix": "%", "badge": "50nm", "note": "双层膜保护活性直达靶点"}],
            "subtitles": [{"text": "五十纳米活性微囊沿通道定向流动，实现[[百分之九十四]]的靶向吸收。"}],
            "config": {},
        },
    },
    {
        "id": "orbit_ecosystem",
        "category": "structure",
        "style_group": "tech",
        "name": "中心辐射 / 知识星系底座",
        "tag": "核心引擎 / 因果脑图",
        "description": "中央发光能量核 + 多维环绕卫星节点与数据连线，适合原理解析、生态与成分矩阵。",
        "default_theme": "cyber_lab",
        "thumbnail": "/static/threejs-studio/thumbnails/orbit_ecosystem.jpg",
        "sample_scene": {
            "id": "sample_orbit",
            "base": "orbit_ecosystem",
            "theme": "cyber_lab",
            "stepLabel": "知识星系底座",
            "title": "大模型底层四大核心驱动力",
            "subtitle": "中心能量核 + 环绕卫星因果网",
            "duration": 6.5,
            "kpis": [{"label": "系统协同维度", "from": 1, "to": 4, "suffix": " 维", "badge": "全栈闭环", "note": "算力/语料/架构/工具联动"}],
            "subtitles": [{"text": "算力、语料、架构与工具调用[[四维共振]]，共同驱动新一代智能跃迁。"}],
            "config": {},
        },
    },
    {
        "id": "factory_pipeline",
        "category": "flow",
        "style_group": "tech",
        "name": "工厂产线 / 工艺流程底座",
        "tag": "传送带 / 工位推轨",
        "description": "3D 传送带与多工位镜头顺轨推演，适合制造工艺、提炼与 SOP 流程。",
        "default_theme": "cyber_lab",
        "thumbnail": "/static/threejs-studio/thumbnails/factory_pipeline.jpg",
        "sample_scene": {
            "id": "sample_factory",
            "base": "factory_pipeline",
            "theme": "cyber_lab",
            "stepLabel": "智能产线底座",
            "title": "一颗芯片如何走完四道核心产线？",
            "subtitle": "全自动洁净产线推轨演示",
            "duration": 6.5,
            "kpis": [{"label": "洁净室良品率", "from": 85.0, "to": 99.6, "decimals": 1, "suffix": "%", "badge": "激光全检", "note": "纳米级缺陷零容忍"}],
            "subtitles": [{"text": "从晶圆蚀刻、先进封装，到[[激光光学全检]]和溯源封测，每一步都在纳米级精度下完成。"}],
            "config": {
                "itemStyle": "chip",
                "stations": [
                    {"type": "reactor", "title": "01 高纯硅片蚀刻", "metric": "99.9999%", "desc": "极紫外光刻雕刻百亿电路", "color": "#38bdf8"},
                    {"type": "filler", "title": "02 CoWoS 先进封装", "metric": "微米互联", "desc": "硅中介层高速互连裸片", "color": "#a855f7"},
                    {"type": "scanner", "title": "03 激光光学全检", "metric": "0.1ms/颗", "desc": "AI 视觉自动剔除瑕疵品", "color": "#34d399"},
                    {"type": "packager", "title": "04 溯源封测出厂", "metric": "全项压测", "desc": "烤机通关直发算力中心", "color": "#fbbf24"},
                ],
            },
        },
    },
    {
        "id": "globe_route",
        "category": "flow",
        "style_group": "tech",
        "name": "地球航线 / 跨境溯源底座",
        "tag": "3D 地球 / 跨洋航线",
        "description": "3D 发光地球、大圆弧航线飞越与多国站点引线，适合跨境溯源、供应链与地理科普。",
        "default_theme": "cyber_lab",
        "thumbnail": "/static/threejs-studio/thumbnails/globe_route.jpg",
        "sample_scene": {
            "id": "sample_globe",
            "base": "globe_route",
            "theme": "cyber_lab",
            "stepLabel": "地球航线底座",
            "title": "全球跨境冷链溯源航线",
            "subtitle": "3D 地球大圆弧轨迹 + 站点引线",
            "duration": 6.5,
            "kpis": [{"label": "跨洋直飞里程", "from": 0, "to": 11860, "suffix": " km", "badge": "72h 达", "note": "恒温冷链全程追踪"}],
            "subtitles": [{"text": "从美国加州实验室直飞香港保税仓，跨越[[一万一千公里]]次日直达用户手中。"}],
            "config": {},
        },
    },
    {
        "id": "timeline_evolution",
        "category": "flow",
        "style_group": "tech",
        "name": "3D 时间轴 / 演进长廊底座",
        "tag": "演进轨道 / 里程碑",
        "description": "3D 透视发光轨道与里程碑全息展台逐站推进，适合历史演进、技术迭代与品牌大事记。",
        "default_theme": "warm_studio",
        "thumbnail": "/static/threejs-studio/thumbnails/timeline_evolution.jpg",
        "sample_scene": {
            "id": "sample_timeline",
            "base": "timeline_evolution",
            "theme": "warm_studio",
            "stepLabel": "演进时间轴底座",
            "title": "人工智能十年演进长廊",
            "subtitle": "3D 透视轨道 + 里程碑全息展台",
            "duration": 6.5,
            "kpis": [{"label": "技术代际跨越", "from": 1, "to": 4, "suffix": " 代", "badge": "2017-2026", "note": "从注意力机制到数字员工"}],
            "subtitles": [{"text": "十年间跨越[[四大里程碑]]，大模型正从问答助手进化为自主执行 Agent。"}],
            "config": {},
        },
    },
] + CARTOON_BASES + OFFICE_BASES + MATH_BASES + EXPANDED_BASES

THREEJS_STYLE_GROUP_IDS = frozenset(item["id"] for item in THREEJS_STYLE_GROUPS)
THREEJS_BASE_IDS = frozenset(item["id"] for item in THREEJS_BASES)
THREEJS_BASE_BY_ID = {item["id"]: item for item in THREEJS_BASES}

# 推荐跨底座黄金搭配组合（一键填充搭配序列）
THREEJS_COMBOS: list[dict[str, Any]] = [
    {
        "id": "tech_hardcore",
        "style_group": "tech",
        "name": "科技硬核流",
        "desc": "图表钩子 → 芯片拆解 → 产线工艺 → 实测 PK",
        "base_ids": ["knowledge_charts", "exploded_anatomy", "factory_pipeline", "stage_pk"],
    },
    {
        "id": "crossborder_origin",
        "style_group": "tech",
        "name": "跨境溯源流",
        "desc": "全球航线 → 工厂提纯 → 微观渗透 → 效果 PK",
        "base_ids": ["globe_route", "factory_pipeline", "micro_particles", "stage_pk"],
    },
    {
        "id": "history_deep",
        "style_group": "tech",
        "name": "历史洞察流",
        "desc": "演进时间轴 → 知识星系 → 趋势图表",
        "base_ids": ["timeline_evolution", "orbit_ecosystem", "knowledge_charts"],
    },
    {
        "id": "bio_skincare",
        "style_group": "tech",
        "name": "医美成分流",
        "desc": "结构拆解 → 微观渗透 → 核心矩阵 → 数据对比",
        "base_ids": ["exploded_anatomy", "micro_particles", "orbit_ecosystem", "stage_pk"],
    },
] + CARTOON_COMBOS + OFFICE_COMBOS + MATH_COMBOS + EXPANDED_COMBOS

THREEJS_THEMES: list[dict[str, str]] = [
    {"id": "cyber_lab", "name": "科技蓝光", "primary": "#22d3ee", "secondary": "#f59e0b"},
    {"id": "emerald_bio", "name": "生命翡翠", "primary": "#34d399", "secondary": "#38bdf8"},
    {"id": "neon_pk", "name": "霓虹撞色", "primary": "#ff2e63", "secondary": "#00f5d4"},
    {"id": "warm_studio", "name": "暖紫演播", "primary": "#fbbf24", "secondary": "#fb7185"},
    {"id": "clean_light", "name": "极简浅白", "primary": "#2563eb", "secondary": "#f97316"},
] + CARTOON_THEMES + OFFICE_THEMES + MATH_THEMES + EXPANDED_THEMES

THREEJS_THEME_IDS = frozenset(item["id"] for item in THREEJS_THEMES)

THREEJS_MASCOT_MODES: list[dict[str, str]] = [
    {"id": "none", "name": "极简无吉祥物（推荐）", "desc": "纯 3D 图表/拆解/产线 + 高级动效排版，画面最干净"},
    {"id": "2d_sprite", "name": "2D 精致角色贴片", "desc": "传入透明底 2D 角色立绘 URL，自动跟随语音节奏弹跳"},
    {"id": "procedural", "name": "内置 3D 占位角色", "desc": "快速原型用 3D 小机器人/博士/科普喵"},
]


def _scene_from(base_id: str, **overrides: Any) -> dict[str, Any]:
    sc = copy.deepcopy(THREEJS_BASE_BY_ID[base_id]["sample_scene"])
    sc.update(overrides)
    return sc


PRESET_SPECS: list[dict[str, Any]] = [
    {
        "id": "ai_chip_hybrid",
        "name": "AI 芯片硬核科普（四底座）",
        "summary": "图表 + 3D 拆解 + 智能产线 + 实测 PK 四幕混切",
        "spec": {
            "series": "AI 芯片硬核科普",
            "theme": "cyber_lab",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 112,
            "scenes": [
                _scene_from("knowledge_charts", id="hook_charts", stepLabel="01 / 04 · 算力爆发"),
                _scene_from("exploded_anatomy", id="chip_explode", stepLabel="02 / 04 · 3D 拆解"),
                _scene_from("factory_pipeline", id="fab_pipeline", stepLabel="03 / 04 · 智能产线"),
                _scene_from("stage_pk", id="final_pk", stepLabel="04 / 04 · 实测 PK"),
            ],
        },
    },
    {
        "id": "crossborder_skincare",
        "name": "高端精华跨境溯源（四底座）",
        "summary": "地球航线 + 智能产线 + 微观渗透 + 实测 PK",
        "spec": {
            "series": "奢华护肤溯源局",
            "theme": "emerald_bio",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 110,
            "scenes": [
                _scene_from("globe_route", id="route_usa_hk", stepLabel="01 / 04 · 跨洋直飞"),
                _scene_from("factory_pipeline", id="bio_line", stepLabel="02 / 04 · 无菌产线", title="一瓶高活性精华的四道无菌工艺"),
                _scene_from("micro_particles", id="nano_flow", stepLabel="03 / 04 · 微观渗透"),
                _scene_from("stage_pk", id="absorb_pk", stepLabel="04 / 04 · 吸收率实测", title="普通大分子 vs 微囊靶向渗透"),
            ],
        },
    },
    {
        "id": "ai_history_galaxy",
        "name": "AI 十年演进洞察（三底座）",
        "summary": "时间轴长廊 + 知识星系 + 算力趋势图",
        "spec": {
            "series": "AI 时代演进史",
            "theme": "warm_studio",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 114,
            "scenes": [
                _scene_from("timeline_evolution", id="ai_timeline", stepLabel="01 / 03 · 十年演进"),
                _scene_from("orbit_ecosystem", id="ai_galaxy", stepLabel="02 / 03 · 核心驱动"),
                _scene_from("knowledge_charts", id="ai_growth", stepLabel="03 / 03 · 爆发曲线"),
            ],
        },
    },
    {
        "id": "cartoon_sky_blue",
        "name": "为什么天空是蓝色的（卡通三底座）",
        "summary": "漂浮岛 + 积木小课堂 + 趣味天平 PK",
        "spec": {
            "series": "白天的天空为什么蓝",
            "theme": "pastel_sky",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 108,
            "scenes": [_scene_from(base_id, **overrides) for base_id, overrides in SKY_BLUE_SCENES],
        },
    },
] + OFFICE_PRESETS + EXPANDED_PRESETS + MATH_GRADE_PRESETS


def get_threejs_catalog() -> dict[str, Any]:
    """返回前端展示所需的全部底座、风格类型、分类、搭配组合、表达风格、主题、预设与角色目录。"""
    return {
        "style_groups": copy.deepcopy(THREEJS_STYLE_GROUPS),
        "categories": copy.deepcopy(THREEJS_BASE_CATEGORIES),
        "bases": copy.deepcopy(THREEJS_BASES),
        "combos": copy.deepcopy(THREEJS_COMBOS),
        "style_tones": copy.deepcopy(THREEJS_STYLE_TONES),
        "themes": copy.deepcopy(THREEJS_THEMES),
        "mascot_modes": copy.deepcopy(THREEJS_MASCOT_MODES),
        "presets": copy.deepcopy(PRESET_SPECS),
        "glb_models": copy.deepcopy(OFFICIAL_GLB_MODELS),
        "office_characters": copy.deepcopy(OFFICE_CHARACTER_ARCHETYPES),
        "studio_url": "/static/threejs-studio/studio.html",
    }


def get_preset_spec(preset_id: str) -> dict[str, Any] | None:
    """按预设 ID 查找示例剧本，返回深拷贝。"""
    for item in PRESET_SPECS:
        if item["id"] == preset_id:
            return copy.deepcopy(item["spec"])
    return None
