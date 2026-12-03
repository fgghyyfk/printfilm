"""Three.js 小学数学动画解法底座目录（6 套 3D 数学教具底座）、数学主题、推荐组合与 1~6 年级完整课程。

与 catalog.py 的 8 套科技信息流、catalog_cartoon.py 的 4 套卡通微缩风共同组成 18 套底座；
所有算式、KPI 数字与口播字幕均经人工逐条核对，修改数字时务必同步核对算式与字幕。
"""

from __future__ import annotations

from typing import Any

MATH_STYLE_GROUP: dict[str, str] = {
    "id": "math_edu",
    "name": "小学数学动画解法",
    "badge": "1~6年级 / 3D演练",
    "desc": "十格阵、乘法方阵、线段图、分数切分、几何割补与天平方程，同分类多底座串讲 1~6 年级数学",
}

# 数学教学主题（与 studio engine/core.js 的 THEMES 保持一致）
MATH_THEMES: list[dict[str, str]] = [
    {"id": "math_notebook", "name": "方格练习本", "primary": "#2563eb", "secondary": "#f97316"},
    {"id": "math_chalkboard", "name": "护眼绿板", "primary": "#fbbf24", "secondary": "#38bdf8"},
]

_NB = "math_notebook"
_CB = "math_chalkboard"
_NO_MASCOT = {"enabled": False, "mode": "none"}
_BLUE, _ORANGE, _GREEN, _PURPLE, _AMBER = "#3b82f6", "#f97316", "#10b981", "#8b5cf6", "#f59e0b"


def _kpi(label: str, to: float, *, frm: float = 0, suffix: str = "", badge: str = "", note: str = "", decimals: int = 0) -> dict[str, Any]:
    """构造单个 KPI 跳动数字卡。"""
    return {"label": label, "from": frm, "to": to, "decimals": decimals, "suffix": suffix, "badge": badge, "note": note}


def _scene(
    base: str,
    sid: str,
    step: str,
    title: str,
    subtitle: str,
    kpi: dict[str, Any],
    text: str,
    config: dict[str, Any],
    *,
    theme: str = _NB,
    duration: float = 8.0,
) -> dict[str, Any]:
    """构造一幕数学分镜（统一关闭吉祥物；text 为口播字幕，用 [[关键词]] 高亮）。"""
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


def _seg(value: float, label: str, kind: str = "part", color: str | None = None) -> dict[str, Any]:
    """线段图单段：kind = part 普通段 / unit 等份 / extra 多出可抽走 / blank 空位。"""
    out: dict[str, Any] = {"value": value, "label": label, "kind": kind}
    if color:
        out["color"] = color
    return out


# ---------- 6 套底座的配置（底座示例与年级课程共用，避免数字两处不一致） ----------
_TEN_8_5 = {"mode": "make_ten", "left": 8, "right": 5, "moveCount": 2, "leftColor": _BLUE, "rightColor": _ORANGE, "bubbleText": "凑成 10", "formula": "8 + 5 = 10 + 3 = 13"}
_GRID_4x6_SPLIT = {"rows": 4, "cols": 6, "splitCol": 4, "colorA": _BLUE, "colorB": _ORANGE, "formulaA": "4×4=16", "formulaB": "4×2=8", "formulaTotal": "4×6 = 16 + 8 = 24"}
_BAR_TIMES = {
    "unitName": "颗",
    "bars": [
        {"label": "妹妹", "segments": [_seg(8, "1 份", "unit", _ORANGE)]},
        {"label": "哥哥", "segments": [_seg(8, "1 份", "unit", _BLUE), _seg(8, "1 份", "unit", _BLUE)]},
    ],
    "totalLabel": "共 24 颗",
    "answer": "1 份 = 24 ÷ 3 = 8 颗",
}
_PIE_ADD = {"left": {"num": 1, "den": 2}, "right": {"num": 1, "den": 3}, "commonDen": 6, "op": "add", "colorLeft": _BLUE, "colorRight": _ORANGE, "resultLabel": "5/6"}
_NET_PARA = {"mode": "parallelogram_cut", "base": 6, "height": 4, "offset": 2, "unit": "cm", "color": _BLUE, "formula": "S = 底 × 高 = 6 × 4 = 24 cm²"}
_BAL_2X3 = {"leftX": 2, "leftUnits": 3, "rightUnits": 11, "removeUnits": 3, "variable": "x", "unitLabel": "1", "xColor": _PURPLE, "unitColor": _AMBER, "resultText": "x = 4"}

MATH_BASES: list[dict[str, Any]] = [
    {
        "id": "math_tenframe",
        "category": "data",
        "style_group": "math_edu",
        "name": "十格阵凑十 / 破十底座",
        "tag": "原木十格阵 / 积木飞入",
        "description": "左右两个 2×5 原木十格阵，右盘积木沿发光抛物线飞入左盘凑满 10，金框亮起后揭示得数，适合 20 以内进退位加减。",
        "default_theme": _NB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_tenframe.jpg",
        "sample_scene": _scene(
            "math_tenframe", "sample_tenframe", "十格阵凑十", "凑十法秒算 8 + 5", "右盘搬 2 块，左盘凑满 10",
            _kpi("8 + 5 的得数", 13, badge="凑十法", note="8 + 2 = 10，10 + 3 = 13"),
            "八加五，先从五里拿[[两块]]给八凑成十，十再加三就是[[十三]]。", _TEN_8_5,
        ),
    },
    {
        "id": "math_array_grid",
        "category": "structure",
        "style_group": "math_edu",
        "name": "乘法方阵 / 分配律拆拼底座",
        "tag": "立体方阵 / 拆数巧算",
        "description": "3D 彩色小方块方阵逐行生长，再沿某一列平滑裂开成两块不同色子方阵，演示乘法意义、分配律与拆数巧算。",
        "default_theme": _NB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_array_grid.jpg",
        "sample_scene": _scene(
            "math_array_grid", "sample_array", "乘法方阵", "4 × 6 拆成两块算", "4×4 + 4×2 = 24",
            _kpi("4 × 6 的积", 24, badge="分配律", note="16 + 8 = 24"),
            "四行六列的方阵沿第四列裂开，[[十六加八]]正好等于二十四。", _GRID_4x6_SPLIT,
        ),
    },
    {
        "id": "math_bar_model",
        "category": "data",
        "style_group": "math_edu",
        "name": "3D 线段图 / 和差倍底座",
        "tag": "分段长条 / 等份高亮",
        "description": "多条 3D 圆角分段长条逐段生长，多出的差额段弹起抽走，剩余等份闪烁算出 1 份，适合和倍、和差、倍数与分数关系。",
        "default_theme": _NB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_bar_model.jpg",
        "sample_scene": _scene(
            "math_bar_model", "sample_bar", "线段图", "兄妹共 24 颗糖", "哥哥是妹妹的 2 倍",
            _kpi("妹妹分到", 8, suffix=" 颗", badge="和倍问题", note="哥哥 2 份 = 16 颗"),
            "妹妹一份，哥哥两份，一共[[三份]]，二十四除以三，一份就是[[八颗]]。", _BAR_TIMES,
        ),
    },
    {
        "id": "math_fraction_pie",
        "category": "structure",
        "style_group": "math_edu",
        "name": "分数切分 / 通分拼图底座",
        "tag": "厚圆盘切片 / 通分合成",
        "description": "带厚度与白边的 3D 分数圆盘，刀锋落下同步细分成公分母等份，扇形切片沿弧线飞入合成盘，适合通分、分数加减。",
        "default_theme": _NB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_fraction_pie.jpg",
        "sample_scene": _scene(
            "math_fraction_pie", "sample_pie", "分数通分", "1/2 + 1/3 等于几？", "都切成 6 份再相加",
            _kpi("和是六分之", 5, suffix="/6", badge="通分", note="3/6 + 2/6 = 5/6"),
            "二分之一加三分之一，先都切成六等份，三份加两份，等于[[六分之五]]。", _PIE_ADD,
        ),
    },
    {
        "id": "math_geometry_net",
        "category": "flow",
        "style_group": "math_edu",
        "name": "几何割补 / 立体展开底座",
        "tag": "割补平移 / 铰链展开",
        "description": "厚平行四边形沿高切下三角形平移拼成长方形，或长方体 6 个面绕铰链从立体展开成平面展开图，适合面积与表面积。",
        "default_theme": _NB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_geometry_net.jpg",
        "sample_scene": _scene(
            "math_geometry_net", "sample_geometry", "几何割补", "平行四边形变长方形", "沿高剪开，平移拼好",
            _kpi("平行四边形面积", 24, suffix=" cm²", badge="底×高", note="6 × 4 = 24"),
            "沿着高剪下左边的三角形，平移到右边，就拼成了[[长方形]]，面积六乘四。", _NET_PARA,
        ),
    },
    {
        "id": "math_balance_scale",
        "category": "flow",
        "style_group": "math_edu",
        "name": "天平解方程底座",
        "tag": "木质黄铜天平 / 等式性质",
        "description": "左盘神秘 x 礼盒加砝码、右盘砝码，天平平衡后两边同减、再等分，高亮 1 份揭晓 x，直观演示等式的性质。",
        "default_theme": _CB,
        "thumbnail": "/static/threejs-studio/thumbnails/math_balance_scale.jpg",
        "sample_scene": _scene(
            "math_balance_scale", "sample_balance", "天平方程", "天平解方程 2x + 3 = 11", "两边同减 3，再同除以 2",
            _kpi("解得 x", 4, badge="等式性质", note="2x = 8，x = 4"),
            "两边同时拿走三个砝码，剩下两个 x 等于八，所以[[x 等于四]]。", _BAL_2X3, theme=_CB,
        ),
    },
]

MATH_COMBOS: list[dict[str, Any]] = [
    {
        "id": "math_lower_grades",
        "style_group": "math_edu",
        "name": "低年级数感计算流",
        "desc": "十格阵凑十 → 乘法方阵 → 线段图 → 天平验算",
        "base_ids": ["math_tenframe", "math_array_grid", "math_bar_model", "math_balance_scale"],
    },
    {
        "id": "math_upper_grades",
        "style_group": "math_edu",
        "name": "高年级几何方程流",
        "desc": "线段图 → 分数通分 → 几何割补 → 天平方程",
        "base_ids": ["math_bar_model", "math_fraction_pie", "math_geometry_net", "math_balance_scale"],
    },
]


def _grade(gid: str, grade: str, name: str, summary: str, series: str, scenes: list[dict[str, Any]]) -> dict[str, Any]:
    """构造一套年级课程预设（group / grade 供前端分区与徽章展示）。"""
    return {
        "id": gid,
        "name": name,
        "summary": summary,
        "group": "math_edu",
        "grade": grade,
        "spec": {"series": series, "theme": scenes[0]["theme"], "aspect": "9:16", "fps": 30, "bpm": 100, "scenes": scenes},
    }


_GRADE1 = [
    _scene("math_tenframe", "g1_make_ten", "01 / 04 · 凑十法", "凑十法秒算 8 + 5", "看大数，拆小数，凑成 10",
           _kpi("8 + 5 的得数", 13, badge="凑十法", note="8 + 2 = 10，10 + 3 = 13"),
           "八加五，先从五里拿[[两块]]给八凑成十，十再加三就是[[十三]]。", _TEN_8_5),
    _scene("math_tenframe", "g1_break_ten", "02 / 04 · 破十法", "倒过来算 13 − 8", "先从 10 里减 8",
           _kpi("13 − 8 的得数", 5, badge="破十法", note="10 − 8 = 2，2 + 3 = 5"),
           "十三减八，先从十里减去八剩[[二]]，二再加三等于[[五]]。",
           {"mode": "break_ten", "left": 10, "right": 3, "moveCount": 8, "leftColor": _BLUE, "rightColor": _ORANGE, "bubbleText": "10 − 8 = 2", "formula": "13 − 8 = 2 + 3 = 5"}),
    _scene("math_bar_model", "g1_bar", "03 / 04 · 线段图", "线段图看部分与整体", "8 块和 5 块接起来",
           _kpi("一共有", 13, suffix=" 块", badge="部分与整体", note="8 + 5 = 13"),
           "把八块和五块接成一条线段，合起来的整体就是[[十三块]]。",
           {"unitName": "块", "bars": [{"label": "一共", "segments": [_seg(8, "8 块", "part", _BLUE), _seg(5, "5 块", "part", _ORANGE)]}],
            "totalLabel": "共 13 块", "answer": "8 + 5 = 13"}),
    _scene("math_balance_scale", "g1_balance", "04 / 04 · 天平验算", "天平找 □：□ + 5 = 13", "两边同时拿走 5",
           _kpi("□ 里填", 8, badge="天平平衡", note="13 − 5 = 8"),
           "天平两边一样重，方框加五等于十三，两边都拿走五，方框就是[[八]]。",
           {"leftX": 1, "leftUnits": 5, "rightUnits": 13, "removeUnits": 5, "variable": "□", "unitLabel": "1", "xColor": _PURPLE, "unitColor": _AMBER,
            "equation": "□ + 5 = 13", "resultText": "□ = 8"}),
]

_GRADE2 = [
    _scene("math_tenframe", "g2_six_six", "01 / 04 · 凑十热身", "先算两个 6：6 + 6", "6 + 4 = 10，再加 2",
           _kpi("6 + 6 的得数", 12, badge="凑十法", note="10 + 2 = 12"),
           "先算两个六，六加四凑成十，再加剩下的二，就是[[十二]]。",
           {"mode": "make_ten", "left": 6, "right": 6, "moveCount": 4, "leftColor": _BLUE, "rightColor": _ORANGE, "bubbleText": "凑成 10", "formula": "6 + 6 = 10 + 2 = 12"}),
    _scene("math_array_grid", "g2_grid", "02 / 04 · 乘法意义", "4 行每行 6 个，共几个？", "4 个 6 相加 = 4 × 6",
           _kpi("4 × 6 的积", 24, badge="乘法意义", note="6 + 6 + 6 + 6 = 24"),
           "四行，每行六个，方阵一行行长出来，一共[[二十四个]]，就是四乘六。",
           {"rows": 4, "cols": 6, "splitCol": 0, "colorA": _BLUE, "colorB": _ORANGE, "formulaTotal": "4 × 6 = 24"}),
    _scene("math_array_grid", "g2_split", "03 / 04 · 拆数巧算", "4 × 6 拆成 4 × 4 + 4 × 2", "沿第 4 列裂开",
           _kpi("拆开再相加", 24, badge="拆数巧算", note="16 + 8 = 24"),
           "把六列拆成四列和两列，四乘四是十六，四乘二是八，加起来还是[[二十四]]。", _GRID_4x6_SPLIT),
    _scene("math_bar_model", "g2_bar", "04 / 04 · 线段图", "线段图：4 个 6 是多少", "同样长的 4 段",
           _kpi("4 个 6 是", 24, badge="连加变乘法", note="6 + 6 + 6 + 6 = 4 × 6"),
           "四段一样长的线段，每段是六，四个六连加，就是[[四乘六等于二十四]]。",
           {"unitName": "", "bars": [{"label": "4 个 6", "segments": [_seg(6, "6", "unit", _BLUE) for _ in range(4)]}],
            "totalLabel": "共 24", "answer": "6 + 6 + 6 + 6 = 4 × 6 = 24"}),
]

_GRADE3 = [
    _scene("math_bar_model", "g3_times", "01 / 04 · 和倍问题", "兄妹共 24 颗，哥哥是妹妹 2 倍", "画线段图找 1 份",
           _kpi("妹妹分到", 8, suffix=" 颗", badge="和倍问题", note="24 ÷ (1 + 2) = 8"),
           "妹妹一份，哥哥两份，一共[[三份]]，二十四除以三，一份就是[[八颗]]。", _BAR_TIMES),
    _scene("math_bar_model", "g3_diff", "02 / 04 · 和差问题", "换个说法：哥哥多 8 颗", "先去掉多的，再平分",
           _kpi("妹妹分到", 8, suffix=" 颗", badge="和差问题", note="(24 − 8) ÷ 2 = 8"),
           "哥哥比妹妹多八颗，先去掉多的八颗，剩下十六颗平分，妹妹就是[[八颗]]。",
           {"unitName": "颗",
            "bars": [{"label": "妹妹", "segments": [_seg(8, "8 颗", "unit", _ORANGE)]},
                     {"label": "哥哥", "segments": [_seg(8, "8 颗", "unit", _BLUE), _seg(8, "多 8 颗", "extra", _GREEN)]}],
            "totalLabel": "共 24 颗", "removeLabel": "先去掉多的 8 颗", "answer": "(24 − 8) ÷ 2 = 8 颗"}),
    _scene("math_array_grid", "g3_grid", "03 / 04 · 方阵验算", "排成 3 列：妹妹 8，哥哥 16", "1 列 + 2 列 = 3 列",
           _kpi("哥哥分到", 16, suffix=" 颗", badge="验算", note="8 + 16 = 24"),
           "把二十四颗糖排成三列，妹妹一列八颗，哥哥两列[[十六颗]]，正好二十四。",
           {"rows": 8, "cols": 3, "splitCol": 1, "colorA": _ORANGE, "colorB": _BLUE, "formulaA": "8×1=8", "formulaB": "8×2=16", "formulaTotal": "8×3 = 8 + 16 = 24"}),
    _scene("math_balance_scale", "g3_balance", "04 / 04 · 天平验证", "3 个 □ 等于 24", "两边同时平均分成 3 份",
           _kpi("1 份 □ 是", 8, suffix=" 颗", badge="平均分", note="24 ÷ 3 = 8"),
           "三份一样多等于二十四，天平两边同时平均分成三份，一份就是[[八颗]]。",
           {"leftX": 3, "leftUnits": 0, "rightUnits": 24, "removeUnits": 0, "variable": "□", "unitLabel": "1", "xColor": _PURPLE, "unitColor": _AMBER,
            "equation": "3 × □ = 24", "resultText": "□ = 8"}),
]

_GRADE4 = [
    _scene("math_array_grid", "g4_rect", "01 / 04 · 长方形面积", "长方形面积：数方格", "长 6 cm，宽 4 cm",
           _kpi("长方形面积", 24, suffix=" cm²", badge="长×宽", note="6 × 4 = 24"),
           "长六厘米宽四厘米的长方形，铺满一平方厘米的方格，正好[[二十四格]]。",
           {"rows": 4, "cols": 6, "splitCol": 0, "colorA": _GREEN, "colorB": _BLUE, "unit": "cm²", "formulaTotal": "6 × 4 = 24 cm²"}),
    _scene("math_geometry_net", "g4_cut", "02 / 04 · 割补转化", "平行四边形变长方形", "沿高剪开，平移拼好",
           _kpi("平行四边形面积", 24, suffix=" cm²", badge="底×高", note="底 6 cm，高 4 cm"),
           "沿着高剪下左边的三角形，平移到右边，平行四边形就拼成了[[长方形]]。", _NET_PARA),
    _scene("math_geometry_net", "g4_practice", "03 / 04 · 再练一题", "底 5 cm、高 3 cm 求面积", "割补后长 5 宽 3",
           _kpi("平行四边形面积", 15, suffix=" cm²", badge="练一练", note="5 × 3 = 15"),
           "底五厘米、高三厘米，割补成长方形，面积就是五乘三等于[[十五平方厘米]]。",
           {"mode": "parallelogram_cut", "base": 5, "height": 3, "offset": 1.5, "unit": "cm", "color": _GREEN, "formula": "S = 底 × 高 = 5 × 3 = 15 cm²"}),
    _scene("math_bar_model", "g4_compare", "04 / 04 · 面积不变", "割补前后面积一样大", "两条线段一样长",
           _kpi("面积公式", 24, suffix=" cm²", badge="S = 底 × 高", note="割补只改变形状"),
           "割补前后面积不变，所以平行四边形面积等于[[底乘高]]，六乘四是二十四。",
           {"unitName": "cm²", "bars": [{"label": "长方形", "segments": [_seg(24, "6×4=24", "part", _GREEN)]},
                                       {"label": "平行四边形", "segments": [_seg(24, "底×高=24", "part", _BLUE)]}],
            "answer": "S = 底 × 高 = 6 × 4 = 24 cm²"}),
]

_GRADE5 = [
    _scene("math_fraction_pie", "g5_add", "01 / 04 · 通分相加", "1/2 + 1/3 等于几？", "都切成 6 份再相加",
           _kpi("和是六分之", 5, suffix="/6", badge="通分", note="3/6 + 2/6 = 5/6"),
           "二分之一加三分之一，先都切成六等份，三份加两份，等于[[六分之五]]。", _PIE_ADD),
    _scene("math_fraction_pie", "g5_sub", "02 / 04 · 通分相减", "1/2 − 1/3 又是多少？", "同样先通分",
           _kpi("差是六分之", 1, suffix="/6", badge="通分", note="3/6 − 2/6 = 1/6"),
           "减法也一样，先通分，六分之三减六分之二，剩下[[六分之一]]。",
           {"left": {"num": 1, "den": 2}, "right": {"num": 1, "den": 3}, "commonDen": 6, "op": "sub", "colorLeft": _BLUE, "colorRight": _ORANGE, "resultLabel": "1/6"}),
    _scene("math_bar_model", "g5_bar", "03 / 04 · 线段图", "把整体 1 平均分成 6 份", "3 份 + 2 份 = 5 份",
           _kpi("一共占", 5, suffix="/6", badge="分数线段图", note="还空着 1/6"),
           "一条线段平均分成六份，蓝色三份是二分之一，橙色两份是三分之一，合起来[[五份]]。",
           {"unitName": "", "bars": [{"label": "整体 1", "segments": [_seg(1, "1/6", "part", _BLUE) for _ in range(3)]
                                     + [_seg(1, "1/6", "part", _ORANGE) for _ in range(2)] + [_seg(1, "空 1/6", "blank")]}],
            "totalLabel": "6/6 = 1", "answer": "3/6 + 2/6 = 5/6"}),
    _scene("math_balance_scale", "g5_balance", "04 / 04 · 天平反推", "x + 1/3 = 5/6，x 是几？", "砝码每个是 1/6",
           _kpi("x 等于六分之", 3, suffix="/6", badge="= 1/2", note="5/6 − 2/6 = 3/6"),
           "x 加六分之二等于六分之五，两边同时拿走两个六分之一，x 就是[[六分之三]]。",
           {"leftX": 1, "leftUnits": 2, "rightUnits": 5, "removeUnits": 2, "variable": "x", "unitLabel": "1/6", "xColor": _PURPLE, "unitColor": _AMBER,
            "equation": "x + 2/6 = 5/6", "resultText": "x = 3/6 = 1/2"}, theme=_CB),
]

_GRADE6 = [
    _scene("math_balance_scale", "g6_eq1", "01 / 04 · 天平解方程", "解方程 2x + 3 = 11", "先同减 3，再同除以 2",
           _kpi("解得 x", 4, badge="等式性质", note="2x = 8，x = 4"),
           "两边同时拿走三个砝码，剩下两个 x 等于八，所以[[x 等于四]]。", _BAL_2X3, theme=_CB),
    _scene("math_balance_scale", "g6_eq2", "02 / 04 · 再练一题", "解方程 3x + 2 = 14", "同减 2，再同除以 3",
           _kpi("解得 x", 4, badge="练一练", note="3x = 12，x = 4"),
           "两边同减二，三个 x 等于十二，再平均分成三份，[[x 还是四]]。",
           {"leftX": 3, "leftUnits": 2, "rightUnits": 14, "removeUnits": 2, "variable": "x", "unitLabel": "1", "xColor": _PURPLE, "unitColor": _AMBER, "resultText": "x = 4"},
           theme=_CB),
    _scene("math_bar_model", "g6_bar", "03 / 04 · 线段图验算", "线段图看 2x + 3 = 11", "去掉 3，剩下 2 份是 8",
           _kpi("1 份 x 是", 4, badge="验算", note="4 + 4 + 3 = 11"),
           "上面两段 x 再加三，和下面十一一样长，去掉三，两段是八，[[一段是四]]。",
           {"unitName": "", "bars": [{"label": "2x + 3", "segments": [_seg(4, "x", "unit", _PURPLE), _seg(4, "x", "unit", _PURPLE), _seg(3, "3", "extra", _AMBER)]},
                                     {"label": "11", "segments": [_seg(11, "11", "part", _BLUE)]}],
            "removeLabel": "两边同减 3", "answer": "2x = 8，x = 8 ÷ 2 = 4"}),
    _scene("math_geometry_net", "g6_box", "04 / 04 · 立体展开", "长方体展开求表面积", "长 4 宽 3 高 2（cm）",
           _kpi("长方体表面积", 52, suffix=" cm²", badge="6 个面", note="2 × (12 + 8 + 6) = 52"),
           "把长方体六个面展开铺平，三组面积十二、八、六各两块，合计[[五十二平方厘米]]。",
           {"mode": "box_unfold", "length": 4, "width": 3, "boxHeight": 2, "unit": "cm", "formula": "表面积 = 2 × (4×3 + 4×2 + 3×2) = 52 cm²"}),
]

MATH_GRADE_PRESETS: list[dict[str, Any]] = [
    _grade("math_grade1", "一年级", "一年级 · 凑十法秒算 8+5", "十格阵凑十 + 破十 + 线段图 + 天平找□", "一年级数学动画课", _GRADE1),
    _grade("math_grade2", "二年级", "二年级 · 乘法 4×6 与拆数巧算", "凑十热身 + 乘法方阵 + 拆数巧算 + 线段图", "二年级数学动画课", _GRADE2),
    _grade("math_grade3", "三年级", "三年级 · 线段图秒杀和倍问题", "兄妹共 24 颗糖：和倍 + 和差 + 方阵 + 天平", "三年级数学动画课", _GRADE3),
    _grade("math_grade4", "四年级", "四年级 · 平行四边形割补求面积", "方格面积 + 割补平移 + 练一练 + 线段图", "四年级数学动画课", _GRADE4),
    _grade("math_grade5", "五年级", "五年级 · 异分母分数 1/2+1/3 通分", "通分相加 + 通分相减 + 线段图 + 天平反推", "五年级数学动画课", _GRADE5),
    _grade("math_grade6", "六年级", "六年级 · 天平解方程 2x+3=11 与立体展开", "天平方程 ×2 + 线段图验算 + 长方体展开", "六年级数学动画课", _GRADE6),
]
