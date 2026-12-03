"""6 套小学数学 3D 底座的 config 构造助手（字段名与取值范围逐一对齐 bases/math_*.js）。

每个助手在构造时即校验取值区间与文字长度，超出底座 JS 解析上限（会被截断或夹值）时直接抛 ValueError，
保证 36 集课程的每一幕都 100% 按讲解词所说的数字渲染。
"""

from __future__ import annotations

from fractions import Fraction
from typing import Any

BLUE, ORANGE, GREEN, PURPLE, AMBER, PINK, CYAN, RED = (
    "#3b82f6", "#f97316", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4", "#ef4444",
)

# 各底座 config 允许的字段（mascot 由 scene() 统一补全）
BASE_CONFIG_KEYS: dict[str, set[str]] = {
    "math_tenframe": {"mode", "left", "right", "moveCount", "leftColor", "rightColor", "bubbleText", "formula"},
    "math_array_grid": {"rows", "cols", "splitCol", "colorA", "colorB", "unit", "formulaA", "formulaB", "formulaTotal"},
    "math_bar_model": {"unitName", "bars", "totalLabel", "answer", "removeLabel"},
    "math_fraction_pie": {"left", "right", "commonDen", "op", "colorLeft", "colorRight", "resultLabel"},
    "math_geometry_net": {"mode", "base", "height", "offset", "length", "width", "boxHeight", "unit", "color", "formula"},
    "math_balance_scale": {
        "leftX", "leftUnits", "rightUnits", "removeUnits", "variable", "unitLabel", "xColor", "unitColor",
        "equation", "afterRemoveText", "removeText", "divideText", "resultText",
    },
}


def _need(cond: bool, msg: str) -> None:
    """校验失败时抛出带中文说明的 ValueError。"""
    if not cond:
        raise ValueError(msg)


def _is_int(v: Any) -> bool:
    """判断是否为整数（排除 bool）。"""
    return isinstance(v, int) and not isinstance(v, bool)


def _text(v: str | None, limit: int, field: str) -> str | None:
    """校验可选文字字段不超过底座截断长度。"""
    if v is not None:
        _need(isinstance(v, str) and 0 < len(v) <= limit, f"{field} 文字需 1~{limit} 字：{v!r}")
    return v


def ten_make(left: int, right: int, *, bubble: str = "凑成 10", formula: str | None = None,
             left_color: str = BLUE, right_color: str = ORANGE) -> dict[str, Any]:
    """十格阵凑十：右盘搬 10-left 块进左盘凑满 10（要求 left+right ≥ 10）。"""
    _need(_is_int(left) and _is_int(right) and 0 <= left <= 10 and 0 <= right <= 10, "十格阵 left/right 需为 0~10 整数")
    move = 10 - left
    _need(1 <= move <= right, f"凑十需右盘至少 {move} 块：{left}+{right}")
    auto = f"{left} + {right} = 10 + {right - move} = {left + right}"
    return {"mode": "make_ten", "left": left, "right": right, "moveCount": move, "leftColor": left_color,
            "rightColor": right_color, "bubbleText": _text(bubble, 10, "bubbleText"), "formula": _text(formula or auto, 24, "formula")}


def ten_break(minuend: int, subtrahend: int, *, bubble: str | None = None, formula: str | None = None,
              left_color: str = BLUE, right_color: str = ORANGE) -> dict[str, Any]:
    """十格阵破十：被减数 11~19 拆成 10 与个位，从 10 里减去减数再加个位。"""
    _need(_is_int(minuend) and 11 <= minuend <= 19, "破十被减数需为 11~19")
    ones = minuend - 10
    _need(_is_int(subtrahend) and ones < subtrahend <= 10, "破十法要求个位不够减且减数 ≤ 10")
    remain = 10 - subtrahend
    auto = f"{minuend} - {subtrahend} = {remain} + {ones} = {remain + ones}"
    return {"mode": "break_ten", "left": 10, "right": ones, "moveCount": subtrahend, "leftColor": left_color,
            "rightColor": right_color, "bubbleText": _text(bubble or f"10 - {subtrahend} = {remain}", 12, "bubbleText"),
            "formula": _text(formula or auto, 24, "formula")}


def grid(rows: int, cols: int, split: int = 0, *, unit: str = "", fa: str | None = None, fb: str | None = None,
         ftotal: str | None = None, color_a: str = BLUE, color_b: str = ORANGE) -> dict[str, Any]:
    """乘法方阵：rows 1~10 行、cols 1~12 列，split 为裂开列（0 不裂开，否则 1~cols-1）。"""
    _need(_is_int(rows) and 1 <= rows <= 10, f"方阵 rows 需 1~10：{rows}")
    _need(_is_int(cols) and 1 <= cols <= 12, f"方阵 cols 需 1~12：{cols}")
    _need(_is_int(split) and (split == 0 or 1 <= split <= cols - 1), f"方阵 splitCol 需 0 或 1~{cols - 1}")
    a, b, total = rows * split, rows * (cols - split), rows * cols
    if split:
        auto = f"{rows}×{cols} = {a} + {b} = {total}"
    else:
        auto = f"{rows} × {cols} = {total}"
    cfg: dict[str, Any] = {"rows": rows, "cols": cols, "splitCol": split, "colorA": color_a, "colorB": color_b,
                           "formulaTotal": _text(ftotal or auto, 26, "formulaTotal")}
    if unit:
        cfg["unit"] = _text(unit, 4, "unit")
    if split:
        cfg["formulaA"] = _text(fa or f"{rows}×{split}={a}", 14, "formulaA")
        cfg["formulaB"] = _text(fb or f"{rows}×{cols - split}={b}", 14, "formulaB")
    return cfg


def seg(value: float, label: str, kind: str = "part", color: str | None = None) -> dict[str, Any]:
    """线段图单段：kind = part 普通段 / unit 等份（自动标 1 份）/ extra 多出会被抽走 / blank 灰色空位。"""
    _need(isinstance(value, (int, float)) and value > 0, f"线段 value 需为正数：{value}")
    _need(kind in {"part", "unit", "extra", "blank"}, f"线段 kind 非法：{kind}")
    out: dict[str, Any] = {"value": value, "label": _text(label, 8, "segment.label"), "kind": kind}
    if color:
        out["color"] = color
    return out


def bar(rows: list[tuple[str, list[dict[str, Any]]]], *, unit_name: str = "", total: str = "",
        answer: str = "", remove: str = "") -> dict[str, Any]:
    """3D 线段图：1~4 条长条，每条 1~12 段；有 extra 段时建议给 remove 抽走提示。"""
    _need(1 <= len(rows) <= 4, "线段图需 1~4 条")
    bars = []
    for label, segs in rows:
        _need(1 <= len(segs) <= 12, f"线段图每条需 1~12 段：{label}")
        bars.append({"label": _text(label, 6, "bar.label"), "segments": segs})
    cfg: dict[str, Any] = {"unitName": unit_name, "bars": bars}
    if total:
        cfg["totalLabel"] = _text(total, 14, "totalLabel")
    if answer:
        cfg["answer"] = _text(answer, 28, "answer")
    if remove:
        cfg["removeLabel"] = _text(remove, 18, "removeLabel")
    return cfg


def pie(ln: int, ld: int, rn: int, rd: int, op: str = "add", *, common: int | None = None,
        result: str | None = None, color_left: str = BLUE, color_right: str = ORANGE) -> dict[str, Any]:
    """分数圆盘：左右分数分母 1~12、分子 0~分母，通分分母 ≤ 24；op=add/sub（sub 要求左 ≥ 右）。"""
    for n, d in ((ln, ld), (rn, rd)):
        _need(_is_int(n) and _is_int(d) and 1 <= d <= 12 and 0 <= n <= d, f"分数需分母 1~12、分子 0~分母：{n}/{d}")
    _need(op in {"add", "sub"}, "分数 op 只能是 add / sub")
    lcm = ld * rd // _gcd(ld, rd)
    cd = common or lcm
    _need(cd <= 24 and cd % ld == 0 and cd % rd == 0, f"通分分母 {cd} 需 ≤24 且是两分母公倍数")
    a, b = ln * cd // ld, rn * cd // rd
    r = a + b if op == "add" else a - b
    _need(r >= 0, "分数减法结果不能为负")
    _need(op == "sub" or r <= cd, "分数加法结果需 ≤ 1 才能拼进一个合成盘")
    exact = Fraction(r, cd)
    auto = str(exact.numerator) if exact.denominator == 1 else f"{exact.numerator}/{exact.denominator}"
    if result is not None:
        # 底座会自动显示「原始结果 = resultLabel」，这里只允许写最终结果本身，避免重复出现等式
        _need("=" not in result, f"resultLabel 只写最终结果（如 1/2），不要带等号：{result!r}")
        _need(_frac_text_ok(result, exact), f"resultLabel {result!r} 与真实结果 {auto} 不符")
    return {"left": {"num": ln, "den": ld}, "right": {"num": rn, "den": rd}, "commonDen": cd, "op": op,
            "colorLeft": color_left, "colorRight": color_right, "resultLabel": _text(result or auto, 10, "resultLabel")}


def para(base: float, height: float, offset: float | None = None, *, unit: str = "cm", formula: str | None = None,
         color: str = BLUE) -> dict[str, Any]:
    """几何割补：平行四边形沿高剪下三角形平移成长方形（base/height 0.5~30，offset < base）。"""
    _need(0.5 <= base <= 30 and 0.5 <= height <= 30, "割补底与高需 0.5~30")
    off = offset if offset is not None else round(min(2.0, base * 0.4), 2)
    _need(0.2 <= off < base * 0.9, "割补 offset 需 0.2 ~ 0.9×底")
    area = round(base * height, 2)
    area_txt = int(area) if float(area).is_integer() else area
    auto = f"S = 底 × 高 = {_num(base)} × {_num(height)} = {area_txt} {unit}²"
    return {"mode": "parallelogram_cut", "base": base, "height": height, "offset": off, "unit": unit, "color": color,
            "formula": _text(formula or auto, 30, "formula")}


def box(length: float, width: float, height: float, *, unit: str = "cm", formula: str | None = None) -> dict[str, Any]:
    """长方体展开：长宽高 0.5~30，默认公式为表面积 2×(长×宽+长×高+宽×高)。"""
    _need(all(0.5 <= v <= 30 for v in (length, width, height)), "长方体长宽高需 0.5~30")
    s = 2 * (length * width + length * height + width * height)
    auto = f"表面积 = 2×({_num(length * width)}+{_num(length * height)}+{_num(width * height)}) = {_num(s)} {unit}²"
    return {"mode": "box_unfold", "length": length, "width": width, "boxHeight": height, "unit": unit,
            "formula": _text(formula or auto, 30, "formula")}


def bal(x_count: int, left_units: int, right_units: int, remove: int | None = None, *, var: str = "x",
        unit: str = "1", equation: str | None = None, after: str | None = None, remove_text: str | None = None,
        divide_text: str | None = None, result: str | None = None, x_color: str = PURPLE,
        unit_color: str = AMBER) -> dict[str, Any]:
    """天平方程：左盘 x_count(1~6) 个未知数 + left_units 砝码 = 右盘 right_units 砝码（砝码 0~30）。"""
    _need(_is_int(x_count) and 1 <= x_count <= 6, "天平 leftX 需 1~6")
    _need(_is_int(left_units) and _is_int(right_units) and 0 <= left_units <= 30 and 0 <= right_units <= 30, "天平砝码需 0~30")
    rem = left_units if remove is None else remove
    _need(_is_int(rem) and 0 <= rem <= min(left_units, right_units), "removeUnits 需 ≤ 两边砝码数")
    _need(right_units > left_units, "右盘需比左盘砝码多，x 才为正")
    _need(1 <= len(var) <= 2 and 1 <= len(unit) <= 4, "variable ≤2 字、unitLabel ≤4 字")
    cfg: dict[str, Any] = {"leftX": x_count, "leftUnits": left_units, "rightUnits": right_units, "removeUnits": rem,
                           "variable": var, "unitLabel": unit, "xColor": x_color, "unitColor": unit_color}
    for key, val in (("equation", equation), ("afterRemoveText", after), ("removeText", remove_text),
                     ("divideText", divide_text), ("resultText", result)):
        if val is not None:
            cfg[key] = _text(val, 28, key)
    return cfg


def balance_solution(cfg: dict[str, Any]) -> Fraction:
    """返回天平配置真实解出的 1 个未知数等于多少个单位砝码。"""
    return Fraction(cfg["rightUnits"] - cfg["leftUnits"], cfg["leftX"])


def _gcd(a: int, b: int) -> int:
    """最大公约数。"""
    while b:
        a, b = b, a % b
    return abs(a) or 1


def _num(v: float) -> str:
    """数值转短文本（整数不带小数点）。"""
    return str(int(v)) if float(v).is_integer() else str(round(v, 2))


def _frac_text_ok(text: str, exact: Fraction) -> bool:
    """resultLabel 中「=」分隔的每一段分数/整数都必须等于真实结果。"""
    try:
        parts = [p.strip() for p in text.split("=") if p.strip()]
        return bool(parts) and all(Fraction(p) == exact for p in parts)
    except (ValueError, ZeroDivisionError):
        return False
