"""拓展 3D 场景目录：理化生科学实验（4 套）+ 商业财经增长（4 套）+ 2 套专属影棚主题 + 4 套推荐组合与示例剧本。"""

from __future__ import annotations

from typing import Any

SCIENCE_STYLE_GROUP: dict[str, str] = {
    "id": "science_lab",
    "name": "理化生科学实验",
    "badge": "物理 / 化学 / 天文",
    "desc": "3D 电路通电、太阳系公转轨道、分子断键重组与三棱镜色散，适合初高中理化生与科普账号",
}

BIZ_STYLE_GROUP: dict[str, str] = {
    "id": "biz_finance",
    "name": "商业财经增长",
    "badge": "漏斗 / 复利 / 雷达 / 闭环",
    "desc": "3D 流量转化漏斗、复利滚雪球阶梯、六维能力雷达与多层商业架构，适合财经、电商、增长与 B 端汇报",
}

EXPANDED_THEMES: list[dict[str, str]] = [
    {"id": "science_obsidian", "name": "科学暗夜蓝", "primary": "#38bdf8", "secondary": "#f59e0b"},
    {"id": "finance_gold", "name": "财经黑金", "primary": "#facc15", "secondary": "#10b981"},
]

# 官方 Blender 4.5 精雕并导出的多部件 PBR .glb 资产库（浏览器 Three.js 60fps 实时驱动 + 一键爆炸拆解）
OFFICIAL_GLB_MODELS: list[dict[str, Any]] = [
    {
        "id": "brass_orrery_astrolabe",
        "name": "精密黄铜浑天仪",
        "category": "文化 / 天文",
        "desc": "胡桃木底座 + 三层黄铜子午黄道环 + 发光恒星核（8 个可拆部件）",
        "url": "/static/threejs-studio/models/brass_orrery_astrolabe.glb",
        "default_animation": "turntable",
        "default_theme": "finance_gold",
    },
    {
        "id": "luxury_serum_bottle",
        "name": "奢华琥珀玻璃精华瓶",
        "category": "美妆 / 电商带货",
        "desc": "高透琥珀瓶身 + 鎏金颈环 + 内胆精华 + 玻璃滴管（9 个可拆部件，支持爆炸拆解）",
        "url": "/static/threejs-studio/models/luxury_serum_bottle.glb",
        "default_animation": "explode",
        "default_theme": "warm_studio",
    },
    {
        "id": "pro_camera_lens",
        "name": "旗舰多镜片长焦镜头",
        "category": "数码 / 科技测评",
        "desc": "哑光阳极镜筒 + 红圈标识 + 镀膜蓝紫光学镜片 + 遮光罩（9 个可拆部件）",
        "url": "/static/threejs-studio/models/pro_camera_lens.glb",
        "default_animation": "explode",
        "default_theme": "cyber_lab",
    },
    {
        "id": "anatomic_heart",
        "name": "3D 医学解剖心脏模型",
        "category": "医学 / 健康科普",
        "desc": "左右心室心房 + 主动脉弓 + 肺动脉与冠状动脉脉络（8 个可拆部件）",
        "url": "/static/threejs-studio/models/anatomic_heart.glb",
        "default_animation": "floating_scan",
        "default_theme": "science_obsidian",
    },
    {
        "id": "tangerine_hippo_hi",
        "name": "橘子兽 Q 版 3D 主角（Hunyuan3D 全彩高模）",
        "category": "办公室小故事 / Q 版角色",
        "desc": "RTX 3090 Hunyuan3D-2 全自动生成的 4 万面全彩 2K PBR 贴图角色高模，支持 360° 展示与 Cycles 光追",
        "url": "/static/threejs-studio/models/tangerine_hippo_hi.glb",
        "default_animation": "chibi_idle",
        "default_theme": "office_warm",
    },
    {
        "id": "boss_bear_hi",
        "name": "棕熊王总 Q 版 3D 角色（Hunyuan3D 全彩高模）",
        "category": "办公室小故事 / Q 版角色",
        "desc": "深蓝西装红领带金丝圆眼镜棕熊老板，4 万面全彩 2K PBR 贴图高模，支持 360° 展示与 Cycles 光追",
        "url": "/static/threejs-studio/models/boss_bear_hi.glb",
        "default_animation": "chibi_idle",
        "default_theme": "office_warm",
    },
    {
        "id": "colleague_cat_hi",
        "name": "摸鱼橘猫同事 Q 版 3D 角色（Hunyuan3D 全彩高模）",
        "category": "办公室小故事 / Q 版角色",
        "desc": "天蓝卫衣头戴耳机半眯眼摸鱼橘猫同事，4 万面全彩 2K PBR 贴图高模，支持 360° 展示与 Cycles 光追",
        "url": "/static/threejs-studio/models/colleague_cat_hi.glb",
        "default_animation": "chibi_idle",
        "default_theme": "office_warm",
    },
    {
        "id": "intern_bunny_hi",
        "name": "实习兔同事 Q 版 3D 角色（Hunyuan3D 全彩高模）",
        "category": "办公室小故事 / Q 版角色",
        "desc": "薰衣草毛衣背心挂工牌圆眼镜呆萌奶油实习兔，4 万面全彩 2K PBR 贴图高模，支持 360° 展示与 Cycles 光追",
        "url": "/static/threejs-studio/models/intern_bunny_hi.glb",
        "default_animation": "chibi_idle",
        "default_theme": "office_warm",
    },
]

_NO_MASCOT = {"enabled": False, "mode": "none"}


def _sc(
    base: str,
    sid: str,
    theme: str,
    step: str,
    title: str,
    subtitle: str,
    kpi: dict[str, Any],
    text: str,
    config: dict[str, Any],
    duration: float = 6.5,
) -> dict[str, Any]:
    return {
        "id": sid,
        "base": base,
        "theme": theme,
        "stepLabel": step,
        "title": title,
        "subtitle": subtitle,
        "duration": duration,
        "kpis": [kpi],
        "subtitles": [{"text": text}],
        "config": {**config, "mascot": dict(_NO_MASCOT)},
    }


EXPANDED_BASES: list[dict[str, Any]] = [
    {
        "id": "sci_circuit_lab",
        "category": "flow",
        "style_group": "science_lab",
        "name": "3D 电路实验室底座",
        "tag": "串并联 / 电荷流动 / 灯泡发光",
        "description": "绝缘实验台、电源正负极、合闸开关、动态电流粒子与发光灯泡，直观讲透欧姆定律与串并联。",
        "default_theme": "science_obsidian",
        "thumbnail": "/static/threejs-studio/thumbnails/sci_circuit_lab.jpg",
        "sample_scene": _sc(
            "sci_circuit_lab", "sample_circuit", "science_obsidian", "物理电学实验",
            "合闸通电：欧姆定律一眼看懂", "电压 12V · 电阻 4Ω · 电流 3A",
            {"label": "回路实测电流", "from": 0, "to": 3.0, "decimals": 1, "suffix": " A", "badge": "I = U / R", "note": "电压不变时电阻越小电流越大"},
            "合上开关的瞬间，电子沿导线定向流动，十二伏除以四欧等于[[三安培]]，两盏灯泡立刻亮起来。",
            {"mode": "series", "voltage": 12, "resistance": 4, "formula": "I = U / R = 3.0 A"},
        ),
    },
    {
        "id": "sci_solar_orrery",
        "category": "structure",
        "style_group": "science_lab",
        "name": "3D 天体轨道仪底座",
        "tag": "太阳系 / 行星公转 / 土星光环",
        "description": "发光恒星核心、多层轨道环、公转自转行星（含地月系统与土星光环）及宇宙星尘，适合天文与地理科普。",
        "default_theme": "science_obsidian",
        "thumbnail": "/static/threejs-studio/thumbnails/sci_solar_orrery.jpg",
        "sample_scene": _sc(
            "sci_solar_orrery", "sample_orrery", "science_obsidian", "天文轨道演示",
            "行星越靠近太阳，跑得越快？", "开普勒定律 3D 太阳系轨道仪",
            {"label": "地球公转速度", "from": 0, "to": 29.8, "decimals": 1, "suffix": " km/s", "badge": "宜居带", "note": "每 365 天绕太阳一圈"},
            "地球每秒狂奔[[二十九点八公里]]绕太阳公转，而外层的土星走完一圈要整整[[二十九年半]]。",
            {
                "central": {"name": "太阳", "color": "#f59e0b"},
                "planets": [
                    {"name": "水星", "radius": 0.16, "orbit": 1.35, "speed": 1.45, "color": "#94a3b8", "metric": "88 天", "desc": "离太阳最近公转最快"},
                    {"name": "地球", "radius": 0.25, "orbit": 2.05, "speed": 0.95, "color": "#38bdf8", "hasMoon": True, "metric": "365 天", "desc": "宜居带蓝色生命星球"},
                    {"name": "火星", "radius": 0.21, "orbit": 2.75, "speed": 0.72, "color": "#f97316", "metric": "687 天", "desc": "氧化铁红色沙漠行星"},
                    {"name": "土星", "radius": 0.34, "orbit": 3.55, "speed": 0.48, "color": "#fbbf24", "hasRing": True, "metric": "29.5 年", "desc": "冰晶构成巨大行星环"},
                ],
            },
        ),
    },
    {
        "id": "sci_molecule_bond",
        "category": "structure",
        "style_group": "science_lab",
        "name": "3D 分子化学反应底座",
        "tag": "球棍模型 / 断键重组 / 反应能环",
        "description": "反应物分子碰撞、中心激活能发光环闪烁断键，并重组为立体键角产物分子，适合化学方程式与材料科普。",
        "default_theme": "science_obsidian",
        "thumbnail": "/static/threejs-studio/thumbnails/sci_molecule_bond.jpg",
        "sample_scene": _sc(
            "sci_molecule_bond", "sample_molecule", "science_obsidian", "化学微观反应",
            "氢气燃烧为什么只生成水？", "2H₂ + O₂ → 2H₂O 断键重组全过程",
            {"label": "水分子键角", "from": 90, "to": 104.5, "decimals": 1, "suffix": "°", "badge": "放热反应", "note": "旧键断裂吸收能量，新键生成释放热量"},
            "两个氢分子撞上氧分子，旧化学键瞬间断开，重新拼成两个[[一百零四点五度]]夹角的水分子。",
            {"equation": "2H₂ + O₂ → 2H₂O", "energyLabel": "点燃放热 · 生成稳定共价键"},
        ),
    },
    {
        "id": "sci_optics_prism",
        "category": "flow",
        "style_group": "science_lab",
        "name": "3D 光学棱镜色散底座",
        "tag": "激光入射 / 水晶棱镜 / 七色光谱",
        "description": "实体光源射出白光束穿过高透水晶三棱镜，按波长折射色散为七色彩虹光束，适合光学与视觉科普。",
        "default_theme": "science_obsidian",
        "thumbnail": "/static/threejs-studio/thumbnails/sci_optics_prism.jpg",
        "sample_scene": _sc(
            "sci_optics_prism", "sample_optics", "science_obsidian", "物理光学实验",
            "牛顿三棱镜：白光藏着七种颜色", "不同波长折射率不同导致色散",
            {"label": "可见光谱跨度", "from": 380, "to": 750, "suffix": " nm", "badge": "红到紫", "note": "紫光偏折最大，红光偏折最小"},
            "一束看似纯白的光穿过三棱镜，立刻散开成[[三百八十到七百五十纳米]]的七色彩虹光谱。",
            {"incidentLabel": "复合白光入射", "focalLabel": "380~750nm 折射色散"},
        ),
    },
    {
        "id": "biz_funnel_flow",
        "category": "flow",
        "style_group": "biz_finance",
        "name": "3D 转化漏斗与流量瀑布底座",
        "tag": "多层漏斗 / 流量粒子 / 转化率",
        "description": "4~5 层半透明发光圆台漏斗配合倾泻粒子流，清晰呈现曝光、点击、咨询到成交复购的全链路转化。",
        "default_theme": "finance_gold",
        "thumbnail": "/static/threejs-studio/thumbnails/biz_funnel_flow.jpg",
        "sample_scene": _sc(
            "biz_funnel_flow", "sample_funnel", "finance_gold", "增长漏斗拆解",
            "一百万曝光怎么变成一万两千单？", "四层全链路流量转化漏斗",
            {"label": "私域复购转化率", "from": 0, "to": 26.7, "decimals": 1, "suffix": "%", "badge": "高留存", "note": "漏斗底部提效 5% 利润翻倍"},
            "一百万次曝光层层筛选：点击率[[百分之十八]]，进入私域承接后复购转化直接冲上[[百分之二十六点七]]。",
            {
                "headline": "全链路转化漏斗",
                "stages": [
                    {"label": "全网曝光", "value": "100万", "rate": "100%", "color": "#38bdf8", "desc": "短视频内容矩阵冷启动触达"},
                    {"label": "点击进店", "value": "18万", "rate": "18%", "color": "#6366f1", "desc": "前 3 秒钩子拉高进店点击"},
                    {"label": "加购咨询", "value": "4.5万", "rate": "25%", "color": "#f59e0b", "desc": "场景化痛点演示建立信任"},
                    {"label": "成交复购", "value": "1.2万", "rate": "26.7%", "color": "#10b981", "desc": "企微私域沉淀放大客单价"},
                ],
            },
        ),
    },
    {
        "id": "biz_compound_tower",
        "category": "data",
        "style_group": "biz_finance",
        "name": "3D 复利阶梯与资产雪球底座",
        "tag": "指数攀升 / 鎏金雪球 / 财经黑金",
        "description": "黑金发光柱逐年指数级拔高，金色财富雪球沿阶梯越滚越大登顶光环，财经、理财与长期主义内容爆款底座。",
        "default_theme": "finance_gold",
        "thumbnail": "/static/threejs-studio/thumbnails/biz_compound_tower.jpg",
        "sample_scene": _sc(
            "biz_compound_tower", "sample_compound", "finance_gold", "复利曲线演示",
            "为什么复利最猛的是最后五年？", "年化 15% 的十五年滚雪球阶梯",
            {"label": "15 年资产倍增", "from": 1, "to": 16.5, "decimals": 1, "suffix": " 倍", "badge": "指数爆发", "note": "前十年打底，后五年斜率起飞"},
            "十万本金按年化百分之十五滚雪球，第十年刚过七十八万，到了第十五年直接飙到[[一百六十五万]]。",
            {
                "rateLabel": "年化复利 15%",
                "steps": [
                    {"year": "第1年", "value": 10, "unit": "万"},
                    {"year": "第3年", "value": 15, "unit": "万"},
                    {"year": "第5年", "value": 24, "unit": "万"},
                    {"year": "第8年", "value": 45, "unit": "万"},
                    {"year": "第10年", "value": 78, "unit": "万"},
                    {"year": "第15年", "value": 165, "unit": "万", "highlight": True},
                ],
            },
        ),
    },
    {
        "id": "biz_radar_matrix",
        "category": "data",
        "style_group": "biz_finance",
        "name": "3D 多维能力雷达台底座",
        "tag": "六维蛛网 / 双方案立体叠加",
        "description": "发光六维蛛网雷达底盘与双方案半透明立体棱柱叠加对比，一眼看清产品测评、竞品分析与能力短板。",
        "default_theme": "finance_gold",
        "thumbnail": "/static/threejs-studio/thumbnails/biz_radar_matrix.jpg",
        "sample_scene": _sc(
            "biz_radar_matrix", "sample_radar", "finance_gold", "多维雷达对比",
            "六大维度拉表：旗舰方案强在哪？", "3D 双方案立体能力雷达叠加",
            {"label": "综合雷达均分", "from": 60, "to": 92.8, "decimals": 1, "suffix": " 分", "badge": "全面领跑", "note": "性能、生态与售后三大维度断层领先"},
            "拉出六维雷达图一叠就明白：旗舰方案综合拿到[[九十二点八分]]，在生态联动与续航上直接甩开传统方案。",
            {
                "axes": ["核心性能", "续航表现", "性价比", "生态联动", "工业设计", "售后体验"],
                "seriesA": {"name": "旗舰方案", "color": "#22d3ee", "values": [95, 92, 84, 96, 90, 94]},
                "seriesB": {"name": "传统方案", "color": "#f97316", "values": [68, 62, 75, 58, 66, 60]},
            },
        ),
    },
    {
        "id": "biz_supply_hub",
        "category": "structure",
        "style_group": "biz_finance",
        "name": "3D 商业闭环与分层架构底座",
        "tag": "四层玻璃架构 / 双向脉冲光柱",
        "description": "3~4 层悬空毛玻璃架构台配上下穿梭脉冲数据光柱，适合商业模式拆解、AI 系统架构与 B 端方案汇报。",
        "default_theme": "finance_gold",
        "thumbnail": "/static/threejs-studio/thumbnails/biz_supply_hub.jpg",
        "sample_scene": _sc(
            "biz_supply_hub", "sample_hub", "finance_gold", "商业架构拆解",
            "拆解新消费品牌的四层增长飞轮", "获客 · 中台 · 供应链 · 数据资产",
            {"label": "人效与履约提速", "from": 1, "to": 3.4, "decimals": 1, "suffix": " 倍", "badge": "四层协同", "note": "前端内容与后端柔性仓实时联动"},
            "真正跑通的品牌靠四层协同：前端矩阵获客、中台智能分发、云仓极速履约，把整体人效拉高[[三点四倍]]。",
            {
                "headline": "四层商业飞轮闭环",
                "layers": [
                    {"title": "终端体验层", "metric": "矩阵获客", "desc": "短视频与直播间精准种草", "color": "#38bdf8"},
                    {"title": "AI 增长中台", "metric": "智能分发", "desc": "实时洞察人群与内容转化", "color": "#a855f7"},
                    {"title": "供应链履约层", "metric": "极速交付", "desc": "柔性快反生产与全国云仓", "color": "#f59e0b"},
                    {"title": "数据资产底座", "metric": "复购飞轮", "desc": "私域会员沉淀放大生命周期价值", "color": "#10b981"},
                ],
            },
        ),
    },
    {
        "id": "glb_showcase",
        "category": "structure",
        "style_group": "tech",
        "name": "Blender 精模 / .glb 在线 3D 展台",
        "tag": "Blender 导 .glb / 爆炸拆解 / 上传自定义",
        "description": "直接加载 Blender 精雕导出的 PBR .glb 模型（支持在线上传 .glb 或 .blend 自动转换），60fps 实时展台旋转、全息扫描与一键多部件爆炸拆解。",
        "default_theme": "finance_gold",
        "thumbnail": "/static/threejs-studio/thumbnails/glb_showcase.jpg",
        "sample_scene": _sc(
            "glb_showcase", "sample_glb", "finance_gold", "Blender 精模展台",
            "Blender 精模直连浏览器 60fps 实时展示", "支持 4 款官方精模与在线上传 .glb / .blend",
            {"label": "实时帧率", "from": 24, "to": 60, "suffix": " fps", "badge": "Blender→Three.js", "note": "离线精雕质感 + 线上秒开互动"},
            "用 Blender 做好精密金属与玻璃模型导出成[[轻量化 GLB]]，放进浏览器就能[[六十帧]]实时旋转和一键爆炸拆解。",
            {
                "modelUrl": "/static/threejs-studio/models/brass_orrery_astrolabe.glb",
                "modelName": "精密黄铜浑天仪",
                "animationMode": "turntable",
                "annotations": [
                    {"title": "Blender 4.5 精雕 PBR", "metric": "8 个独立部件", "desc": "胡桃木与拉丝黄铜质感完整保留", "color": "#facc15"},
                    {"title": "Three.js 在线实时驱动", "metric": "支持上传 .blend", "desc": "上传源工程自动转 .glb 秒开预览", "color": "#22d3ee"},
                ],
            },
        ),
    },
]

EXPANDED_COMBOS: list[dict[str, Any]] = [
    {
        "id": "science_physics_lab",
        "name": "物理电光实验课",
        "desc": "电路实验 → 光学色散 → 天体轨道，初高中物理硬核演示",
        "base_ids": ["sci_circuit_lab", "sci_optics_prism", "sci_solar_orrery"],
        "style_group": "science_lab",
    },
    {
        "id": "science_chem_astro",
        "name": "微观化学到宇宙天文",
        "desc": "分子反应 → 电路能量 → 天体轨道，跨越尺度的理化生科普",
        "base_ids": ["sci_molecule_bond", "sci_circuit_lab", "sci_solar_orrery"],
        "style_group": "science_lab",
    },
    {
        "id": "biz_growth_engine",
        "name": "商业增长与转化复盘",
        "desc": "流量漏斗 → 四层商业闭环 → 复利阶梯，电商/增长账号必备",
        "base_ids": ["biz_funnel_flow", "biz_supply_hub", "biz_compound_tower"],
        "style_group": "biz_finance",
    },
    {
        "id": "biz_wealth_review",
        "name": "财经复利与产品横评",
        "desc": "复利滚雪球 → 六维雷达横评 → 转化漏斗，财经/测评干货流",
        "base_ids": ["biz_compound_tower", "biz_radar_matrix", "biz_funnel_flow"],
        "style_group": "biz_finance",
    },
]

_BY_ID = {b["id"]: b["sample_scene"] for b in EXPANDED_BASES}


def _copy_sc(base_id: str, sid: str, step: str) -> dict[str, Any]:
    out = dict(_BY_ID[base_id])
    out["id"] = sid
    out["stepLabel"] = step
    return out


EXPANDED_PRESETS: list[dict[str, Any]] = [
    {
        "id": "science_physics_duo",
        "group": "science_lab",
        "name": "初高中物理：电学与光学色散（三底座）",
        "summary": "电路通电实测 + 三棱镜七色色散 + 太阳系开普勒轨道",
        "spec": {
            "series": "3D 物理实验室",
            "theme": "science_obsidian",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 110,
            "scenes": [
                _copy_sc("sci_circuit_lab", "phy_circuit", "01 / 03 · 欧姆定律"),
                _copy_sc("sci_optics_prism", "phy_optics", "02 / 03 · 光的色散"),
                _copy_sc("sci_solar_orrery", "phy_solar", "03 / 03 · 天体公转"),
            ],
        },
    },
    {
        "id": "science_chem_water",
        "group": "science_lab",
        "name": "化学分子重组与宇宙探索（三底座）",
        "summary": "水分子断键重组 + 光学光谱测星 + 太阳系轨道仪",
        "spec": {
            "series": "从分子到宇宙",
            "theme": "science_obsidian",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 108,
            "scenes": [
                _copy_sc("sci_molecule_bond", "chem_h2o", "01 / 03 · 分子断键重组"),
                _copy_sc("sci_optics_prism", "chem_spec", "02 / 03 · 光谱分析"),
                _copy_sc("sci_solar_orrery", "chem_orbit", "03 / 03 · 行星宜居带"),
            ],
        },
    },
    {
        "id": "biz_ecommerce_growth",
        "group": "biz_finance",
        "name": "电商全链路转化与商业飞轮（三底座）",
        "summary": "百万曝光转化漏斗 + 四层品牌增长架构 + 复利 LTV 阶梯",
        "spec": {
            "series": "商业增长复盘课",
            "theme": "finance_gold",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 114,
            "scenes": [
                _copy_sc("biz_funnel_flow", "biz_funnel", "01 / 03 · 流量漏斗"),
                _copy_sc("biz_supply_hub", "biz_hub", "02 / 03 · 四层飞轮"),
                _copy_sc("biz_compound_tower", "biz_ltv", "03 / 03 · 复利放大"),
            ],
        },
    },
    {
        "id": "biz_finance_radar",
        "group": "biz_finance",
        "name": "财富复利雪球与旗舰方案六维横评（三底座）",
        "summary": "15 年复利阶梯 + 六维能力雷达叠加 + 商业架构拆解",
        "spec": {
            "series": "财经与测评实战",
            "theme": "finance_gold",
            "aspect": "16:9",
            "fps": 30,
            "bpm": 112,
            "scenes": [
                _copy_sc("biz_compound_tower", "fin_snowball", "01 / 03 · 复利阶梯"),
                _copy_sc("biz_radar_matrix", "fin_radar", "02 / 03 · 六维雷达"),
                _copy_sc("biz_supply_hub", "fin_arch", "03 / 03 · 底层架构"),
            ],
        },
    },
    {
        "id": "blender_glb_showcase",
        "group": "tech",
        "name": "Blender 精模在线 3D 展台合集（4 款精模）",
        "summary": "黄铜浑天仪 + 奢华精华瓶爆炸拆解 + 旗舰镜头拆解 + 医学心脏全息扫描",
        "spec": {
            "series": "Blender 精模在线展台",
            "theme": "finance_gold",
            "aspect": "16:9",
            "fps": 30,
            "bpm": 110,
            "scenes": [
                _sc(
                    "glb_showcase", "glb_astrolabe", "finance_gold", "01 / 04 · 360° 影棚展台",
                    "精密黄铜浑天仪：文化与高端质感", "Blender 4.5 PBR 材质直出浏览器",
                    {"label": "独立可拆部件", "from": 0, "to": 8, "suffix": " 件", "badge": "260KB 轻量", "note": "拉丝黄铜 + 胡桃木实时反射"},
                    "这是由 Blender 精雕导出的[[黄铜浑天仪]]，不到三百 KB，在浏览器里就能丝滑旋转展示。",
                    {
                        "modelUrl": "/static/threejs-studio/models/brass_orrery_astrolabe.glb",
                        "modelName": "精密黄铜浑天仪",
                        "animationMode": "turntable",
                        "annotations": [
                            {"title": "三层子午黄道环", "metric": "拉丝黄铜", "desc": "真实 PBR 金属高光反射", "color": "#facc15"},
                            {"title": "中心发光恒星核", "metric": "自发光核", "desc": "配合 Three.js 影棚环境光", "color": "#38bdf8"},
                        ],
                    },
                ),
                _sc(
                    "glb_showcase", "glb_serum", "warm_studio", "02 / 04 · 一键爆炸拆解",
                    "奢华精华瓶：9 大结构自动爆炸展开", "美妆带货 3D 卖点拆解",
                    {"label": "结构拆解层级", "from": 1, "to": 9, "suffix": " 层", "badge": "一键爆炸", "note": "滴管、金环、内胆精华逐层展开"},
                    "切换爆炸拆解模式，琥珀玻璃瓶、鎏金颈环和[[玻璃滴管]]自动分层展开，美妆带货卖点一目了然。",
                    {
                        "modelUrl": "/static/threejs-studio/models/luxury_serum_bottle.glb",
                        "modelName": "奢华琥珀玻璃精华瓶",
                        "animationMode": "explode",
                        "annotations": [
                            {"title": "玻璃滴管与胶头", "metric": "精准控量", "desc": "独立网格向上平滑展开", "color": "#fbbf24"},
                            {"title": "琥珀避光瓶身", "metric": "活性锁鲜", "desc": "双层瓶身隔绝氧化", "color": "#fb7185"},
                        ],
                    },
                ),
                _sc(
                    "glb_showcase", "glb_lens", "cyber_lab", "03 / 04 · 数码结构透视",
                    "旗舰长焦镜头：多层镀膜镜片拆解", "数码科技测评必备",
                    {"label": "精密镜组部件", "from": 1, "to": 9, "suffix": " 组", "badge": "红圈旗舰", "note": "蓝紫光学镀膜清晰呈现"},
                    "把旗舰长焦镜头一键拆开，[[蓝紫光学镀膜镜片]]、红圈标识和金属卡口层次分明。",
                    {
                        "modelUrl": "/static/threejs-studio/models/pro_camera_lens.glb",
                        "modelName": "旗舰多镜片长焦镜头",
                        "animationMode": "explode",
                        "annotations": [
                            {"title": "蓝紫镀膜前镜组", "metric": "低色散", "desc": "抑制眩光鬼影", "color": "#38bdf8"},
                            {"title": "全金属卡口与红圈", "metric": "专业旗舰", "desc": "精密滚花对焦结构", "color": "#ef4444"},
                        ],
                    },
                ),
                _sc(
                    "glb_showcase", "glb_heart", "science_obsidian", "04 / 04 · 全息激光扫描",
                    "3D 解剖心脏模型：全息扫描科普", "医学健康与生物教学",
                    {"label": "解剖结构标注", "from": 1, "to": 8, "suffix": " 处", "badge": "全息扫描", "note": "动静脉分色直观辨认"},
                    "开启全息扫描模式，激光环扫过[[心室与主动脉弓]]，让枯燥的医学解剖一秒变立体。",
                    {
                        "modelUrl": "/static/threejs-studio/models/anatomic_heart.glb",
                        "modelName": "3D 医学解剖心脏模型",
                        "animationMode": "floating_scan",
                        "annotations": [
                            {"title": "主动脉弓与心室", "metric": "红色动脉", "desc": "泵送富氧血至全身", "color": "#f97316"},
                            {"title": "上腔静脉与肺动脉", "metric": "蓝色静脉", "desc": "回流血液进入肺循环", "color": "#38bdf8"},
                        ],
                    },
                ),
            ],
        },
    },
]
