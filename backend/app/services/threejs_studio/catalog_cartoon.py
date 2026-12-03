"""Three.js 卡通微缩风底座目录（4 套 Q 版 / 绘本 / 粘土底座）、卡通推荐组合与开箱预设。

与 catalog.py 中的 8 套科技信息流底座共同组成 12 套底座；拆文件是为了控制单文件行数。
"""

from __future__ import annotations

from typing import Any

# 一级风格类型：先选类型，再选底座
THREEJS_STYLE_GROUPS: list[dict[str, str]] = [
    {
        "id": "cartoon",
        "name": "卡通微缩风",
        "badge": "Q版 / 绘本 / 粘土",
        "desc": "明亮亲和、故事感强，适合生活科普、亲子自然、日常避坑与趣味对比",
    },
    {
        "id": "tech",
        "name": "科技信息流",
        "badge": "数据 / 工业 / 拆解",
        "desc": "硬核高级、数据可视化强，适合科技商业、芯片医药、产品溯源与深度测评",
    },
]

# 卡通白天主题（与 studio engine/core.js 的 THEMES 保持一致）
CARTOON_THEMES: list[dict[str, str]] = [
    {"id": "pastel_sky", "name": "晴空蓝白", "primary": "#0284c7", "secondary": "#f97316"},
    {"id": "candy_clay", "name": "奶油糖果", "primary": "#ec4899", "secondary": "#f59e0b"},
    {"id": "sunny_meadow", "name": "暖阳草地", "primary": "#16a34a", "secondary": "#f59e0b"},
]

_NO_MASCOT = {"enabled": False, "mode": "none"}

CARTOON_BASES: list[dict[str, Any]] = [
    {
        "id": "cartoon_island",
        "category": "flow",
        "style_group": "cartoon",
        "name": "Q版漂浮岛 / 自然微缩底座",
        "tag": "粘土小岛 / 热气球巡游",
        "description": "嫩绿草坪漂浮岛 + 糖果树、小池塘与白云太阳，热气球绕岛依次点亮彩色路标，适合自然与生活原理。",
        "default_theme": "sunny_meadow",
        "thumbnail": "/static/threejs-studio/thumbnails/cartoon_island.jpg",
        "sample_scene": {
            "id": "sample_island",
            "base": "cartoon_island",
            "theme": "sunny_meadow",
            "stepLabel": "漂浮岛底座",
            "title": "一滴水的环岛旅行",
            "subtitle": "蒸发 → 成云 → 降雨 → 汇流",
            "duration": 6.5,
            "kpis": [{"label": "地球水循环一圈", "from": 0, "to": 9, "suffix": " 天", "badge": "平均停留", "note": "空气里的水汽约 9 天换一批"}],
            "subtitles": [{"text": "太阳一晒，水滴就飞上天变成云，平均只要[[九天]]又会落回地面。"}],
            "config": {
                "vehicle": "balloon",
                "landmarks": [
                    {"title": "① 阳光蒸发", "metric": "吸热升空", "desc": "池塘里的水被晒成水汽", "color": "#f59e0b"},
                    {"title": "② 遇冷成云", "metric": "凝结", "desc": "水汽在高空抱团变成小水珠", "color": "#0ea5e9"},
                    {"title": "③ 降雨落地", "metric": "降水", "desc": "云朵太重就下成雨", "color": "#6366f1"},
                    {"title": "④ 汇入池塘", "metric": "循环", "desc": "雨水流回池塘再出发", "color": "#16a34a"},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    },
    {
        "id": "cartoon_classroom",
        "category": "structure",
        "style_group": "cartoon",
        "name": "卡通积木小课堂底座",
        "tag": "粉笔黑板 / 积木堆叠",
        "description": "原木边框卡通黑板逐条打勾 + 1~4 号彩色积木弹跳堆叠 + 大铅笔指点，适合知识要点与避坑清单。",
        "default_theme": "pastel_sky",
        "thumbnail": "/static/threejs-studio/thumbnails/cartoon_classroom.jpg",
        "sample_scene": {
            "id": "sample_classroom",
            "base": "cartoon_classroom",
            "theme": "pastel_sky",
            "stepLabel": "积木小课堂",
            "title": "感冒了要不要吃抗生素？",
            "subtitle": "三个常识帮你避坑",
            "duration": 6.5,
            "kpis": [{"label": "普通感冒由病毒引起", "from": 0, "to": 90, "suffix": "%", "badge": "以上", "note": "抗生素只对细菌有效"}],
            "subtitles": [{"text": "九成感冒是病毒惹的祸，抗生素[[打不着病毒]]，多喝水多休息才是正解。"}],
            "config": {
                "boardTitle": "感冒小常识",
                "points": ["多数感冒由病毒引起", "抗生素只对细菌有效", "乱吃会养出耐药菌", "多喝水 早睡觉"],
                "blocks": [
                    {"title": "病毒为主", "metric": "90%", "desc": "普通感冒多是病毒感染", "color": "#0ea5e9"},
                    {"title": "抗生素无效", "metric": "0 作用", "desc": "抗生素杀不了病毒", "color": "#f97316"},
                    {"title": "耐药风险", "metric": "↑", "desc": "滥用会让细菌更难对付", "color": "#ec4899"},
                    {"title": "休息自愈", "metric": "7 天", "desc": "多数一周左右自然好转", "color": "#10b981"},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    },
    {
        "id": "cartoon_town",
        "category": "flow",
        "style_group": "cartoon",
        "name": "卡通微缩小镇 / 生活场景底座",
        "tag": "玩具公路 / 小车串站",
        "description": "圆角玩具公路串起糖果色小屋，Q 版小货车依次开过每个站点并弹出高亮光环与卡片，适合生活流程。",
        "default_theme": "pastel_sky",
        "thumbnail": "/static/threejs-studio/thumbnails/cartoon_town.jpg",
        "sample_scene": {
            "id": "sample_town",
            "base": "cartoon_town",
            "theme": "pastel_sky",
            "stepLabel": "微缩小镇底座",
            "title": "一份外卖的 30 分钟旅程",
            "subtitle": "下单 → 出餐 → 调度 → 送达",
            "duration": 6.5,
            "kpis": [{"label": "平均送达时长", "from": 60, "to": 28, "suffix": " 分钟", "badge": "智能调度", "note": "系统同时规划上千条路线"}],
            "subtitles": [{"text": "从商家出餐到敲响你家门，一份外卖平均只要[[二十八分钟]]。"}],
            "config": {
                "vehicle": "truck",
                "stops": [
                    {"type": "cafe", "title": "商家出餐", "metric": "8 分钟", "desc": "接单后厨房马上开火", "color": "#f97316"},
                    {"type": "lab", "title": "智能调度", "metric": "0.1 秒", "desc": "算法挑出最顺路的骑手", "color": "#8b5cf6"},
                    {"type": "post", "title": "骑手取餐", "metric": "顺路单", "desc": "一趟顺带好几单", "color": "#0ea5e9"},
                    {"type": "home", "title": "送达签收", "metric": "28 分钟", "desc": "热乎乎送到你手里", "color": "#10b981"},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    },
    {
        "id": "cartoon_versus",
        "category": "data",
        "style_group": "cartoon",
        "name": "卡通趣味天平 PK 底座",
        "tag": "粘土天平 / 金币堆叠",
        "description": "萌系粘土天平两侧依次落下金币星星积木，天平向高分一方倾斜并炸开金色五角星，适合趣味对比。",
        "default_theme": "candy_clay",
        "thumbnail": "/static/threejs-studio/thumbnails/cartoon_versus.jpg",
        "sample_scene": {
            "id": "sample_versus",
            "base": "cartoon_versus",
            "theme": "candy_clay",
            "stepLabel": "趣味天平 PK",
            "title": "早餐吃白粥 vs 鸡蛋全麦",
            "subtitle": "谁更扛饿？上秤比一比",
            "duration": 6.5,
            "kpis": [{"label": "饱腹时长相差", "from": 0, "to": 2.5, "decimals": 1, "suffix": " 小时", "badge": "实测", "note": "蛋白质和膳食纤维更耐饿"}],
            "subtitles": [{"text": "同样一顿早餐，鸡蛋配全麦比白粥能多扛饿[[两个半小时]]。"}],
            "config": {
                "chipStyle": "coin",
                "contenders": [
                    {"name": "白粥咸菜", "tag": "快消化", "score": 32, "unit": "分", "color": "#f59e0b"},
                    {"name": "鸡蛋全麦", "tag": "更扛饿", "score": 86, "unit": "分", "color": "#ec4899", "winner": True},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    },
]

CARTOON_COMBOS: list[dict[str, Any]] = [
    {
        "id": "cartoon_life",
        "style_group": "cartoon",
        "name": "卡通生活科普流",
        "desc": "漂浮岛引入 → 小镇流程 → 小课堂要点 → 天平对比",
        "base_ids": ["cartoon_island", "cartoon_town", "cartoon_classroom", "cartoon_versus"],
    },
    {
        "id": "cartoon_pitfall",
        "style_group": "cartoon",
        "name": "趣味避坑小课堂",
        "desc": "小课堂讲误区 → 天平比一比 → 小镇看日常",
        "base_ids": ["cartoon_classroom", "cartoon_versus", "cartoon_town"],
    },
]

# 「为什么天空是蓝色的」三幕卡通预设：每幕的覆盖字段（与底座 sample_scene 合并）
SKY_BLUE_SCENES: list[tuple[str, dict[str, Any]]] = [
    (
        "cartoon_island",
        {
            "id": "sky_island",
            "stepLabel": "01 / 03 · 阳光出发",
            "title": "阳光里藏着七种颜色",
            "subtitle": "白光 = 红橙黄绿青蓝紫",
            "kpis": [{"label": "阳光到达地球", "from": 0, "to": 8.3, "decimals": 1, "suffix": " 分钟", "badge": "光速", "note": "一路穿过厚厚的大气层"}],
            "subtitles": [{"text": "太阳光看着是白色，其实混着[[七种颜色]]，它们要先穿过大气层。"}],
            "config": {
                "vehicle": "plane",
                "landmarks": [
                    {"title": "① 太阳白光", "metric": "七色混合", "desc": "白光由多种颜色组成", "color": "#f59e0b"},
                    {"title": "② 进入大气", "metric": "约 100km", "desc": "空气分子密密麻麻", "color": "#0ea5e9"},
                    {"title": "③ 撞上分子", "metric": "散射", "desc": "光被分子弹向四面八方", "color": "#6366f1"},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    ),
    (
        "cartoon_classroom",
        {
            "id": "sky_classroom",
            "stepLabel": "02 / 03 · 散射原理",
            "title": "瑞利散射三句话讲清",
            "subtitle": "波长越短，越容易被弹开",
            "kpis": [{"label": "蓝光散射强度约为红光", "from": 1, "to": 5.5, "decimals": 1, "suffix": " 倍", "badge": "瑞利散射", "note": "与波长四次方成反比"}],
            "subtitles": [{"text": "蓝光波长短，被空气分子弹开的次数是红光的[[五倍多]]，满天都是蓝色。"}],
            "config": {
                "boardTitle": "瑞利散射",
                "points": ["阳光是七色混合光", "空气分子会散射光", "波长越短散射越强", "所以满天都是蓝光"],
                "blocks": [
                    {"title": "白光", "metric": "七色", "desc": "阳光包含全部颜色", "color": "#f59e0b"},
                    {"title": "分子", "metric": "N₂ O₂", "desc": "氮气氧气负责散射", "color": "#0ea5e9"},
                    {"title": "短波", "metric": "450nm", "desc": "蓝光波长最短之一", "color": "#6366f1"},
                    {"title": "蓝天", "metric": "满天蓝", "desc": "散射光从四面八方来", "color": "#10b981"},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    ),
    (
        "cartoon_versus",
        {
            "id": "sky_versus",
            "stepLabel": "03 / 03 · 蓝光胜出",
            "title": "蓝光 vs 红光，谁更爱乱跑？",
            "subtitle": "散射强度上秤比一比",
            "kpis": [{"label": "蓝光散射领先", "from": 1, "to": 5.5, "decimals": 1, "suffix": " 倍", "badge": "胜出", "note": "傍晚光路变长，红光才登场"}],
            "subtitles": [{"text": "蓝光散射完胜红光，所以白天是蓝天，到了傍晚光路变长，[[晚霞]]才变红。"}],
            "config": {
                "chipStyle": "star",
                "contenders": [
                    {"name": "红光 700nm", "tag": "波长长", "score": 18, "unit": "分", "color": "#f97316"},
                    {"name": "蓝光 450nm", "tag": "散射王", "score": 92, "unit": "分", "color": "#0284c7", "winner": True},
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    ),
]
