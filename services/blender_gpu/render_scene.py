"""Blender 4.5 LTS EEVEE Next GPU 多底座单幕渲染入口（覆盖 6 套数学底座 + 通用 3D 展台底座）。"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from pathlib import Path

import bpy

# 确保同目录的 scene_kit 可被 Blender 内置 Python 导入
sys.path.insert(0, str(Path(__file__).resolve().parent))
from scene_kit import (  # noqa: E402
    BLOCK_COLORS,
    add_floating_banner,
    create_box,
    create_cyl,
    create_sphere,
    create_text_3d,
    key_loc,
    key_rot,
    key_scale,
    load_cjk_font,
    make_pbr_mat,
    setup_studio,
)
from builders_extra import EXTRA_BUILDERS  # noqa: E402


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--scene-json", required=True, help="Single scene spec JSON path")
    p.add_argument("--width", type=int, default=1280)
    p.add_argument("--height", type=int, default=720)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--samples", type=int, default=24)
    p.add_argument("--engine", default="eevee", choices=["eevee", "cycles"], help="eevee (fast) or cycles (cinema GPU path tracing)")
    p.add_argument("--out", required=True, help="Output MP4 path")
    p.add_argument("--cover", default="", help="Optional PNG cover output path")
    p.add_argument("--still-only", action="store_true", help="Only render the hero PNG still without MP4 animation")
    return p.parse_args(argv)


def build_math_balance_scale(cfg: dict, pal: dict, font, total_frames: int):
    left_x = max(1, min(6, int(cfg.get("leftX") or 2)))
    left_u = max(0, min(18, int(cfg.get("leftUnits") or 3)))
    right_u = max(1, min(24, int(cfg.get("rightUnits") or 11)))
    remove_u = max(0, min(left_u, right_u, int(cfg.get("removeUnits") or 0)))
    var_name = str(cfg.get("variable") or "x")[:3]
    eq_text = str(cfg.get("equation") or f"{left_x}{var_name} + {left_u} = {right_u}")

    wood = make_pbr_mat("Walnut", "#8c562c", roughness=0.38, coat=0.4, sss=0.05)
    brass = make_pbr_mat("Brass", "#d9a441", roughness=0.22, metallic=0.88, coat=0.3, sss=0.0)
    cream = make_pbr_mat("Cream", "#fef3c7", roughness=0.3, coat=0.4, sss=0.12)
    x_mat = make_pbr_mat("XBlock", pal["primary"], roughness=0.32, coat=0.5, sss=0.24)
    u_mat = make_pbr_mat("UBlock", pal["secondary"], roughness=0.32, coat=0.5, sss=0.24)
    hi_mat = make_pbr_mat("GoldText", "#fde047", roughness=0.2, metallic=0.4, emission=0.45)

    create_box("Base", (2.6, 1.35, 0.24), (0, 0, 0.12), wood, bevel=0.05)
    create_cyl("Col", 0.15, 1.7, (0, 0, 1.05), brass)
    create_cyl("Pivot", 0.22, 0.22, (0, 0, 1.95), brass)

    beam = bpy.data.objects.new("BeamPivot", None)
    bpy.context.scene.collection.objects.link(beam)
    beam.location = (0, 0, 1.95)
    create_box("Beam", (4.5, 0.18, 0.14), (0, 0, 0), brass, bevel=0.03, parent=beam)

    pans = []
    for side, px in ((-1, -1.95), (1, 1.95)):
        pan = bpy.data.objects.new(f"Pan_{side}", None)
        bpy.context.scene.collection.objects.link(pan)
        pan.location = (px, 0, 1.95)
        pan.parent = beam
        create_cyl(f"Rod_{side}", 0.03, 0.65, (0, 0, -0.34), brass, bevel=0.005, parent=pan)
        create_cyl(f"Plate_{side}", 0.88, 0.08, (0, 0, -0.68), cream, bevel=0.02, parent=pan)
        pans.append(pan)

    for i in range(left_x):
        bx, bz = -0.36 + (i % 2) * 0.42, -0.44 + (i // 2) * 0.42
        blk = create_box(f"X_{i}", (0.36, 0.36, 0.36), (bx, 0, bz), x_mat, bevel=0.05, parent=pans[0])
        create_text_3d(f"XT_{i}", var_name, 0.22, (0, -0.19, 0), cream, font=font, parent=blk)

    rem_objs = []
    for i in range(left_u):
        bx, bz = 0.24 + (i % 3) * 0.24, -0.53 + (i // 3) * 0.24
        blk = create_box(f"LU_{i}", (0.20, 0.20, 0.20), (bx, 0, bz), u_mat, bevel=0.03, parent=pans[0])
        if i >= left_u - remove_u:
            rem_objs.append((blk, (bx, 0, bz)))

    for i in range(right_u):
        bx, bz = -0.38 + (i % 4) * 0.25, -0.53 + (i // 4) * 0.25
        blk = create_box(f"RU_{i}", (0.20, 0.20, 0.20), (bx, 0, bz), u_mat, bevel=0.03, parent=pans[1])
        if i >= right_u - remove_u:
            rem_objs.append((blk, (bx, 0, bz)))

    f1, f2, f3 = int(total_frames * 0.28), int(total_frames * 0.56), int(total_frames * 0.78)
    for f, deg in ((1, 3.5), (f1, 0.0), (f2, -2.5 if remove_u else 1.5), (f3, 0.0), (total_frames, 0.0)):
        key_rot(beam, max(1, f), (0, math.radians(deg), 0))
    for blk, base_loc in rem_objs:
        key_loc(blk, max(1, f1), base_loc)
        key_loc(blk, max(2, f2), (base_loc[0], base_loc[1], base_loc[2] + 1.5))
        key_scale(blk, max(1, f1), (1, 1, 1))
        key_scale(blk, max(2, f2), (0.01, 0.01, 0.01))

    add_floating_banner(eq_text, (0.3, 2.85), hi_mat, font, total_frames)


def build_math_tenframe(cfg: dict, pal: dict, font, total_frames: int):
    left_n = max(0, min(10, int(cfg.get("left") or 8)))
    right_n = max(0, min(10, int(cfg.get("right") or 5)))
    move_n = max(0, min(right_n, 10 - left_n, int(cfg.get("moveCount") or min(right_n, 10 - left_n))))
    formula = str(cfg.get("formula") or f"{left_n} + {right_n} = {left_n + right_n}")

    wood = make_pbr_mat("WoodTray", "#9a6335", roughness=0.4, coat=0.35, sss=0.04)
    cell_mat = make_pbr_mat("CellMat", "#e2e8f0", roughness=0.45, coat=0.2, sss=0.0)
    m_left = make_pbr_mat("LeftBall", pal["primary"], roughness=0.26, coat=0.65, sss=0.22)
    m_right = make_pbr_mat("RightBall", pal["secondary"], roughness=0.26, coat=0.65, sss=0.22)
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.35, emission=0.45)

    for side, cx in ((0, -1.65), (1, 1.65)):
        create_box(f"Tray_{side}", (2.75, 1.25, 0.16), (cx, 0, 0.08), wood, bevel=0.04)
        for idx in range(10):
            r, c = idx // 5, idx % 5
            create_box(f"Cell_{side}_{idx}", (0.42, 0.44, 0.04), (cx - 1.0 + c * 0.50, 0.28 - r * 0.56, 0.18), cell_mat, bevel=0.01)

    def slot_pos(side: int, idx: int) -> tuple[float, float, float]:
        cx = -1.65 if side == 0 else 1.65
        return (cx - 1.0 + (idx % 5) * 0.50, 0.28 - (idx // 5) * 0.56, 0.40)

    for i in range(left_n):
        create_sphere(f"LBall_{i}", 0.19, slot_pos(0, i), m_left)

    f_start = max(2, int(total_frames * 0.26))
    f_end = max(f_start + 8, int(total_frames * 0.66))
    for i in range(right_n):
        src = slot_pos(1, i)
        ball = create_sphere(f"RBall_{i}", 0.19, src, m_right)
        if i < move_n and left_n + i < 10:
            dst = slot_pos(0, left_n + i)
            mid = ((src[0] + dst[0]) * 0.5, (src[1] + dst[1]) * 0.5, 1.45)
            fs = f_start + i * 4
            fe = min(total_frames - 2, f_end + i * 3)
            key_loc(ball, 1, src)
            key_loc(ball, fs, src)
            key_loc(ball, (fs + fe) // 2, mid)
            key_loc(ball, fe, dst)

    add_floating_banner(formula, (0.2, 2.35), hi_mat, font, total_frames)


def build_math_array_grid(cfg: dict, pal: dict, font, total_frames: int):
    rows = max(1, min(8, int(cfg.get("rows") or 4)))
    cols = max(1, min(10, int(cfg.get("cols") or 6)))
    split_col = max(0, min(cols - 1, int(cfg.get("splitCol") or 0)))
    formula = str(cfg.get("formulaTotal") or f"{rows} × {cols} = {rows * cols}")

    m_a = make_pbr_mat("MatA", pal["primary"], roughness=0.28, coat=0.55, sss=0.22)
    m_b = make_pbr_mat("MatB", pal["secondary"], roughness=0.28, coat=0.55, sss=0.22)
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.35, emission=0.45)

    step = min(0.48, 4.4 / max(cols, 1))
    sz = step * 0.78
    f_s = max(2, int(total_frames * 0.30))
    f_e = max(f_s + 8, int(total_frames * 0.62))

    for r in range(rows):
        for c in range(cols):
            is_right = split_col > 0 and c >= split_col
            bx = (c - (cols - 1) / 2.0) * step
            bz = 0.35 + (rows - 1 - r) * step
            cube = create_box(f"Cube_{r}_{c}", (sz, sz, sz), (bx, 0, bz), m_b if is_right else m_a, bevel=0.04)
            shift = 0.45 if is_right else (-0.25 if split_col > 0 else 0.0)
            key_loc(cube, 1, (bx, 0, bz))
            if shift != 0.0:
                key_loc(cube, f_s, (bx, 0, bz))
                key_loc(cube, f_e, (bx + shift, 0, bz))

    add_floating_banner(formula, (0.2, 0.65 + rows * step + 0.55), hi_mat, font, total_frames)


def build_math_bar_model(cfg: dict, pal: dict, font, total_frames: int):
    bars = cfg.get("bars") or []
    answer = str(cfg.get("answer") or cfg.get("totalLabel") or "")
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.35, emission=0.45)
    label_mat = make_pbr_mat("LabelMat", "#1e293b" if pal["is_light"] else "#f8fafc", roughness=0.3, emission=0.25)

    max_val = max(
        1.0,
        max((sum(float(seg.get("value") or 1) for seg in (b.get("segments") or [])) for b in bars), default=10.0),
    )
    scale_x = 4.2 / max_val
    f_grow = max(3, int(total_frames * 0.35))
    f_extra = max(f_grow + 6, int(total_frames * 0.68))

    for bi, bar in enumerate(bars[:4]):
        bz = 0.55 + (min(len(bars), 4) - 1 - bi) * 0.72
        cursor_x = -2.1
        create_text_3d(f"BarLbl_{bi}", str(bar.get("label") or f"条{bi + 1}"), 0.26, (-2.65, -0.05, bz), label_mat, font=font, extrude=0.01)
        for si, seg in enumerate(bar.get("segments") or []):
            val = max(0.5, float(seg.get("value") or 1))
            w = max(0.32, val * scale_x - 0.06)
            kind = str(seg.get("kind") or "unit")
            color = str(seg.get("color") or BLOCK_COLORS[(bi + si) % len(BLOCK_COLORS)])
            mat = make_pbr_mat(f"Seg_{bi}_{si}", color, roughness=0.28, coat=0.55, sss=0.2, emission=0.25 if kind == "unit" else 0.0)
            cx = cursor_x + w * 0.5
            obj = create_box(f"Bar_{bi}_{si}", (w, 0.42, 0.44), (cx, 0, bz), mat, bevel=0.05)
            key_scale(obj, 1, (0.05, 1.0, 1.0))
            key_scale(obj, f_grow, (1.0, 1.0, 1.0))
            if kind == "extra":
                key_loc(obj, f_grow, (cx, 0, bz))
                key_loc(obj, f_extra, (cx + 0.55, 0, bz + 0.45))
            cursor_x += val * scale_x

    add_floating_banner(answer, (0.2, 3.15), hi_mat, font, total_frames)


def build_math_fraction_pie(cfg: dict, pal: dict, font, total_frames: int):
    left = cfg.get("left") or {"num": 1, "den": 2}
    right = cfg.get("right") or {"num": 1, "den": 3}
    common_den = max(2, min(12, int(cfg.get("commonDen") or 6)))
    res_label = str(cfg.get("resultLabel") or f"{left.get('num', 1)}/{left.get('den', 2)}")

    m_l = make_pbr_mat("PieLeft", pal["primary"], roughness=0.26, coat=0.6, sss=0.2)
    m_r = make_pbr_mat("PieRight", pal["secondary"], roughness=0.26, coat=0.6, sss=0.2)
    m_base = make_pbr_mat("PieBase", "#cbd5e1", roughness=0.45, coat=0.2, sss=0.0)
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.35, emission=0.45)

    create_cyl("PlateL", 1.15, 0.10, (-1.45, 0, 0.06), m_base)
    create_cyl("PlateR", 1.15, 0.10, (1.45, 0, 0.06), m_base)
    l_cnt = max(1, int(round(int(left.get("num") or 1) * common_den / max(1, int(left.get("den") or 2)))))
    r_cnt = max(1, int(round(int(right.get("num") or 1) * common_den / max(1, int(right.get("den") or 3)))))

    def add_slice(name, cx, idx, total, mat):
        mid = (idx + 0.5) * (2 * math.pi) / total
        pos = (cx + math.cos(mid) * 0.55, math.sin(mid) * 0.55, 0.28)
        obj = create_box(name, (0.44, 0.44, 0.28), pos, mat, bevel=0.05)
        obj.rotation_euler = (0, 0, mid)
        return obj, pos

    f_mid = max(4, int(total_frames * 0.45))
    f_end = max(f_mid + 6, int(total_frames * 0.78))
    for i in range(min(l_cnt, common_den)):
        obj, pos = add_slice(f"LSlice_{i}", -1.45, i, common_den, m_l)
        key_loc(obj, 1, pos)
        key_loc(obj, f_mid, (pos[0] * 0.6, pos[1], 0.55))
        key_loc(obj, f_end, (pos[0] + 1.45, pos[1], 0.28))
    for i in range(min(r_cnt, common_den)):
        obj, pos = add_slice(f"RSlice_{i}", 1.45, (l_cnt + i) % common_den, common_den, m_r)
        key_loc(obj, 1, pos)
        key_loc(obj, f_mid, (pos[0] * 0.6, pos[1], 0.72))
        key_loc(obj, f_end, (pos[0] - 1.45, pos[1], 0.28))

    add_floating_banner(res_label, (0.2, 2.35), hi_mat, font, total_frames)


def build_math_geometry_net(cfg: dict, pal: dict, font, total_frames: int):
    formula = str(cfg.get("formula") or "S = 底 × 高")
    mode = str(cfg.get("mode") or "box_unfold")
    m_main = make_pbr_mat("GeoMain", pal["primary"], roughness=0.28, coat=0.55, sss=0.22)
    m_cut = make_pbr_mat("GeoCut", pal["secondary"], roughness=0.28, coat=0.55, sss=0.22)
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.35, emission=0.45)

    f1, f2 = max(2, int(total_frames * 0.28)), max(10, int(total_frames * 0.68))
    if mode == "parallelogram_cut":
        create_box("MainRect", (2.2, 0.5, 1.5), (0.0, 0, 0.85), m_main, bevel=0.05)
        piece = create_box("CutTri", (0.75, 0.5, 1.5), (-1.52, 0, 0.85), m_cut, bevel=0.05)
        key_loc(piece, 1, (-1.52, 0, 0.85))
        key_loc(piece, f1, (-1.52, 0, 1.45))
        key_loc(piece, f2, (1.52, 0, 0.85))
    else:
        create_box("NetFloor", (1.6, 1.2, 0.12), (0, 0, 0.12), m_main, bevel=0.02)
        faces = [
            ("Front", (0, -0.6, 0.12), (1.6, 0.10, 0.9), (0, 0, 0.45), (math.radians(-90), 0, 0)),
            ("Back", (0, 0.6, 0.12), (1.6, 0.10, 0.9), (0, 0, 0.45), (math.radians(90), 0, 0)),
            ("Left", (-0.8, 0, 0.12), (0.10, 1.2, 0.9), (0, 0, 0.45), (0, math.radians(-90), 0)),
            ("Right", (0.8, 0, 0.12), (0.10, 1.2, 0.9), (0, 0, 0.45), (0, math.radians(90), 0)),
        ]
        for fname, pivot_loc, size, offset, open_rot in faces:
            piv = bpy.data.objects.new(f"Piv_{fname}", None)
            bpy.context.scene.collection.objects.link(piv)
            piv.location = pivot_loc
            create_box(f"Face_{fname}", size, offset, m_cut, bevel=0.02, parent=piv)
            key_rot(piv, 1, (0, 0, 0))
            key_rot(piv, f1, (0, 0, 0))
            key_rot(piv, f2, open_rot)

    add_floating_banner(formula, (0.2, 2.75), hi_mat, font, total_frames)


def build_generic_cinema_stage(scene_spec: dict, pal: dict, font, total_frames: int):
    cfg = scene_spec.get("config") or {}
    bars = (
        cfg.get("bars") or cfg.get("contenders") or cfg.get("layers")
        or cfg.get("stages") or cfg.get("nodes") or cfg.get("milestones") or cfg.get("landmarks") or []
    )
    items = bars[:6] if isinstance(bars, list) and bars else [{"value": 75}, {"value": 95}, {"value": 68}]
    hi_mat = make_pbr_mat("TitleMat", "#fde047", roughness=0.2, metallic=0.4, emission=0.45)
    f_grow = max(4, int(total_frames * 0.45))

    for i, item in enumerate(items):
        val = float((item or {}).get("value") or (item or {}).get("score") or (55 + i * 14))
        h = max(0.55, min(2.45, (val / 100.0) * 2.2))
        col = str((item or {}).get("color") or BLOCK_COLORS[i % len(BLOCK_COLORS)])
        mat = make_pbr_mat(f"Pillar_{i}", col, roughness=0.25, metallic=0.25, coat=0.6, sss=0.14)
        px = (i - (len(items) - 1) / 2.0) * 1.05
        pillar = create_box(f"Col_{i}", (0.62, 0.62, h), (px, 0, h * 0.5), mat, bevel=0.06)
        key_scale(pillar, 1, (1.0, 1.0, 0.05))
        key_scale(pillar, f_grow, (1.0, 1.0, 1.0))

    add_floating_banner(str(scene_spec.get("title") or "")[:18], (0.2, 2.85), hi_mat, font, total_frames)


def render_outputs(args: argparse.Namespace, total_frames: int):
    scene = bpy.context.scene
    if args.cover:
        os.makedirs(os.path.dirname(os.path.abspath(args.cover)), exist_ok=True)
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = args.cover
        scene.frame_set(max(1, int(total_frames * 0.55)))
        bpy.ops.render.render(write_still=True)

    if args.still_only:
        return

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
    scene.render.ffmpeg.ffmpeg_preset = "GOOD"
    scene.render.filepath = args.out
    bpy.ops.render.render(animation=True)


def main() -> None:
    args = parse_args()
    with open(args.scene_json, encoding="utf-8") as fh:
        scene_spec = json.load(fh)

    dur = max(2.0, min(60.0, float(scene_spec.get("duration") or 6.0)))
    total_frames = max(1, int(round(dur * args.fps)))
    pal = setup_studio(
        args.width,
        args.height,
        args.fps,
        args.samples,
        scene_spec,
        total_frames,
        render_engine=args.engine,
    )
    font = load_cjk_font()

    base = str(scene_spec.get("base") or "")
    cfg = scene_spec.get("config") or {}
    builders = {
        "math_balance_scale": build_math_balance_scale,
        "math_tenframe": build_math_tenframe,
        "math_array_grid": build_math_array_grid,
        "math_bar_model": build_math_bar_model,
        "math_fraction_pie": build_math_fraction_pie,
        "math_geometry_net": build_math_geometry_net,
        **EXTRA_BUILDERS,
    }
    builder = builders.get(base)
    if builder is not None:
        builder(cfg, pal, font, total_frames)
    else:
        build_generic_cinema_stage(scene_spec, pal, font, total_frames)
    render_outputs(args, total_frames)


if __name__ == "__main__":
    main()
