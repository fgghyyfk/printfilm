"""Blender 4.5 拓展场景构造器：覆盖 4 套理化生实验底座 + 4 套商业财经增长底座。"""

from __future__ import annotations

import math

import bpy

from scene_kit import (
    BLOCK_COLORS,
    add_floating_banner,
    create_box,
    create_cyl,
    create_sphere,
    key_loc,
    key_rot,
    key_scale,
    make_pbr_mat,
    make_plush_fur_mat,
)
from character_rig import animate_rigged_actor, rig_chibi_glb

_TEXTURES_DIR = __import__("pathlib").Path(__file__).resolve().parent / "textures"


def _make_image_mat(name: str, filename: str, *, emission: float = 0.0, roughness: float = 0.28, coat: float = 0.35, metallic: float = 0.0):
    """加载高清 PNG/JPG 贴图创建 PBR/自发光材质（若贴图不存在自动回退纯色材质，绝不报错）。"""
    img_path = _TEXTURES_DIR / filename
    if not img_path.is_file():
        return make_pbr_mat(name, "#1e293b", roughness=roughness, coat=coat, emission=emission)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(img_path), check_existing=True)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission > 0 and "Emission Color" in bsdf.inputs:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def _create_textured_panel(name: str, width: float, height: float, loc, filename: str, *, emission: float = 0.0, roughness: float = 0.25, coat: float = 0.45, metallic: float = 0.0, parent=None):
    """创建面向 -Y 摄像机的 1:1 标准 UV 贴图平面（用于大屏 UI、落日窗景、挂画、刻字铭牌）。"""
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (width, height, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler = (math.radians(90), 0, 0)
    mat = _make_image_mat(f"{name}_Mat", filename, emission=emission, roughness=roughness, coat=coat, metallic=metallic)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def _build_desk_clutter(name_prefix: str, loc: tuple[float, float, float]):
    """桌面生活小道具：便利贴叠 + 黄铜笔筒与三支彩笔（消除程序化空旷感）。"""
    piv = bpy.data.objects.new(f"{name_prefix}_Root", None)
    bpy.context.scene.collection.objects.link(piv)
    piv.location = loc
    note_y = make_pbr_mat(f"{name_prefix}_NoteY", "#fef08a", roughness=0.65)
    note_p = make_pbr_mat(f"{name_prefix}_NoteP", "#fbcfe8", roughness=0.65)
    cup_m = make_pbr_mat(f"{name_prefix}_Cup", "#334155", roughness=0.32, metallic=0.55)
    create_box(f"{name_prefix}_Pad1", (0.16, 0.16, 0.024), (0, 0, 0.012), note_y, bevel=0.003, parent=piv)
    p2 = create_box(f"{name_prefix}_Pad2", (0.15, 0.15, 0.014), (0.04, -0.02, 0.030), note_p, bevel=0.002, parent=piv)
    p2.rotation_euler = (0, 0, math.radians(14))
    create_cyl(f"{name_prefix}_PenCup", 0.055, 0.13, (0.24, 0.04, 0.065), cup_m, verts=24, bevel=0.006, parent=piv)
    for pi, (pcol, rx, ry) in enumerate((("#ef4444", 12, -10), ("#3b82f6", -14, 8), ("#f59e0b", 6, 15))):
        pen = create_cyl(f"{name_prefix}_Pen_{pi}", 0.009, 0.19, (0.24 + (pi - 1) * 0.018, 0.04, 0.12), make_pbr_mat(f"{name_prefix}_PM_{pi}", pcol, roughness=0.25), verts=12, bevel=0.002, parent=piv)
        pen.rotation_euler = (math.radians(rx), math.radians(ry), 0)
    return piv


def build_sci_circuit_lab(cfg: dict, pal: dict, font, total_frames: int):
    formula = str(cfg.get("formula") or "I = U / R = 3 A")
    board_mat = make_pbr_mat("CircuitBoard", "#0f213d", roughness=0.38, metallic=0.25, coat=0.5, sss=0.0)
    copper = make_pbr_mat("CopperWire", "#d9a441", roughness=0.2, metallic=0.92, coat=0.3, sss=0.0)
    batt_mat = make_pbr_mat("Battery", "#1e293b", roughness=0.3, metallic=0.6, coat=0.5, sss=0.0)
    bulb_mat = make_pbr_mat("BulbGlow", "#fde047", roughness=0.15, coat=0.9, sss=0.3, emission=1.6)
    e_mat = make_pbr_mat("Electron", "#22d3ee", roughness=0.15, emission=2.0)
    hi_mat = make_pbr_mat("FormulaMat", "#fde047", roughness=0.2, metallic=0.4, emission=0.55)

    create_box("Board", (5.2, 3.2, 0.22), (0, 0, 0.11), board_mat, bevel=0.05)
    create_box("Battery", (0.9, 1.3, 0.72), (-1.9, 0, 0.56), batt_mat, bevel=0.05)
    create_cyl("PosCap", 0.12, 0.24, (-1.9, -0.35, 1.04), make_pbr_mat("Red", "#ef4444", emission=0.8))
    create_cyl("NegCap", 0.12, 0.24, (-1.9, 0.35, 1.04), make_pbr_mat("Blue", "#38bdf8", emission=0.8))

    # 铜质回路导轨
    create_box("RailTop", (4.0, 0.1, 0.08), (0.0, 1.15, 0.28), copper, bevel=0.02)
    create_box("RailBot", (4.0, 0.1, 0.08), (0.0, -1.15, 0.28), copper, bevel=0.02)
    create_box("RailR", (0.1, 2.3, 0.08), (2.0, 0.0, 0.28), copper, bevel=0.02)
    create_box("RailL", (0.1, 2.3, 0.08), (-2.0, 0.0, 0.28), copper, bevel=0.02)

    # 两盏发光玻璃灯泡
    for bx in (-0.35, 1.1):
        create_cyl(f"Sock_{bx}", 0.24, 0.28, (bx, 1.15, 0.38), make_pbr_mat("Metal", "#94a3b8", metallic=0.85, roughness=0.25))
        create_sphere(f"Bulb_{bx}", 0.38, (bx, 1.15, 0.85), bulb_mat)

    # 流动电荷粒子沿顶轨移动
    f_end = max(2, total_frames)
    for i in range(6):
        sx = -1.6 + i * 0.55
        e = create_sphere(f"Electron_{i}", 0.09, (sx, 1.15, 0.36), e_mat)
        key_loc(e, 1, (sx, 1.15, 0.36))
        key_loc(e, f_end, (min(1.9, sx + 1.4), 1.15, 0.36))

    add_floating_banner(formula, (0.2, 2.55), hi_mat, font, total_frames)


def build_sci_solar_orrery(cfg: dict, pal: dict, font, total_frames: int):
    sun_mat = make_pbr_mat("SunCore", "#f59e0b", roughness=0.2, emission=2.4)
    create_sphere("Sun", 0.68, (0, 0, 1.25), sun_mat)

    planets = cfg.get("planets") or [
        {"name": "地球", "radius": 0.26, "orbit": 1.65, "color": "#38bdf8"},
        {"name": "火星", "radius": 0.21, "orbit": 2.35, "color": "#f97316"},
        {"name": "土星", "radius": 0.34, "orbit": 3.15, "color": "#fbbf24", "hasRing": True},
    ]
    for idx, p in enumerate(planets[:4]):
        r_orb = float(p.get("orbit") or 1.45 + idx * 0.65)
        rad = float(p.get("radius") or 0.24)
        col = str(p.get("color") or BLOCK_COLORS[idx % len(BLOCK_COLORS)])
        track_mat = make_pbr_mat(f"Track_{idx}", col, roughness=0.2, emission=0.7)
        bpy.ops.mesh.primitive_torus_add(
            major_radius=r_orb, minor_radius=0.016, major_segments=96, minor_segments=12, location=(0, 0, 1.25)
        )
        bpy.context.active_object.data.materials.append(track_mat)

        piv = bpy.data.objects.new(f"OrbitPiv_{idx}", None)
        bpy.context.scene.collection.objects.link(piv)
        piv.location = (0, 0, 1.25)
        p_mat = make_pbr_mat(f"Planet_{idx}", col, roughness=0.28, coat=0.6, sss=0.18)
        create_sphere(f"PlanetMesh_{idx}", rad, (r_orb, 0, 0), p_mat, parent=piv)
        if p.get("hasRing"):
            bpy.ops.mesh.primitive_torus_add(
                major_radius=rad * 1.7, minor_radius=rad * 0.16, major_segments=48, minor_segments=10, location=(r_orb, 0, 0)
            )
            ring = bpy.context.active_object
            ring.rotation_euler = (math.radians(24), 0, 0)
            ring.scale = (1, 1, 0.25)
            ring.data.materials.append(make_pbr_mat(f"Ring_{idx}", "#fde68a", roughness=0.35, emission=0.25))
            ring.parent = piv
        key_rot(piv, 1, (0, 0, idx * 1.3))
        key_rot(piv, max(2, total_frames), (0, 0, idx * 1.3 + math.radians(150 - idx * 25)))

    hi_mat = make_pbr_mat("TitleMat", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(cfg.get("title") or "SOLAR SYSTEM"), (0.2, 2.75), hi_mat, font, total_frames)


def build_sci_molecule_bond(cfg: dict, pal: dict, font, total_frames: int):
    eq = str(cfg.get("equation") or "2H₂ + O₂ → 2H₂O")
    o_mat = make_pbr_mat("Oxygen", "#ef4444", roughness=0.18, coat=0.9, sss=0.2)
    h_mat = make_pbr_mat("Hydrogen", "#38bdf8", roughness=0.18, coat=0.9, sss=0.2)
    hi_mat = make_pbr_mat("EqMat", "#fde047", roughness=0.2, emission=0.55)

    o_starts = [(1.6, 0, 1.55), (1.6, 0, 0.85)]
    o_ends = [(-1.05, 0, 1.35), (1.05, 0, 1.05)]
    h_starts = [(-1.8, 0.2, 1.65), (-1.2, 0.2, 1.65), (-1.8, -0.2, 0.75), (-1.2, -0.2, 0.75)]
    h_ends = [(-1.55, 0.15, 0.9), (-0.55, -0.15, 0.9), (0.55, 0.15, 1.52), (1.55, -0.15, 1.52)]

    f1, f2 = max(2, int(total_frames * 0.26)), max(8, int(total_frames * 0.68))
    for i in range(2):
        o = create_sphere(f"O_{i}", 0.42, o_starts[i], o_mat)
        key_loc(o, 1, o_starts[i])
        key_loc(o, f1, o_starts[i])
        key_loc(o, f2, o_ends[i])
    for i in range(4):
        h = create_sphere(f"H_{i}", 0.26, h_starts[i], h_mat)
        key_loc(h, 1, h_starts[i])
        key_loc(h, f1, h_starts[i])
        key_loc(h, f2, h_ends[i])

    ring_mat = make_pbr_mat("FlashRing", "#facc15", roughness=0.2, emission=1.6)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.15, minor_radius=0.04, major_segments=64, minor_segments=12, location=(0, 0, 1.25))
    ring = bpy.context.active_object
    ring.rotation_euler = (math.radians(90), 0, 0)
    ring.data.materials.append(ring_mat)
    key_scale(ring, 1, (0.01, 0.01, 0.01))
    key_scale(ring, (f1 + f2) // 2, (1.45, 1.45, 1.45))
    key_scale(ring, f2, (0.01, 0.01, 0.01))

    add_floating_banner(eq, (0.2, 2.7), hi_mat, font, total_frames)


def build_sci_optics_prism(cfg: dict, pal: dict, font, total_frames: int):
    focal = str(cfg.get("focalLabel") or "380~750nm 光谱色散")
    bench_mat = make_pbr_mat("OptBench", "#0f172a", roughness=0.35, metallic=0.5, sss=0.0)
    glass_mat = make_pbr_mat("PrismGlass", "#bae6fd", roughness=0.06, metallic=0.1, coat=1.0, sss=0.1, emission=0.18)
    white_mat = make_pbr_mat("WhiteLaser", "#ffffff", roughness=0.1, emission=2.6)
    hi_mat = make_pbr_mat("OptTitle", "#fde047", roughness=0.2, emission=0.55)

    create_box("Bench", (5.8, 2.2, 0.18), (0, 0, 0.09), bench_mat, bevel=0.04)
    create_cyl("Prism", 0.92, 1.45, (-0.15, 0, 1.05), glass_mat, verts=3, bevel=0.02)
    beam_in = create_box("WhiteBeam", (2.1, 0.1, 0.1), (-1.45, 0, 1.05), white_mat, bevel=0.02)
    key_scale(beam_in, 1, (0.05, 1, 1))
    key_scale(beam_in, max(4, int(total_frames * 0.25)), (1, 1, 1))

    rainbow = ("#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#a855f7")
    f_s, f_e = max(4, int(total_frames * 0.24)), max(10, int(total_frames * 0.62))
    for i, hex_c in enumerate(rainbow):
        rmat = make_pbr_mat(f"Ray_{i}", hex_c, roughness=0.1, emission=2.2)
        piv = bpy.data.objects.new(f"RayPiv_{i}", None)
        bpy.context.scene.collection.objects.link(piv)
        piv.location = (0.2, (i - 3) * 0.04, 1.05)
        piv.rotation_euler = (0, math.radians(-10 + i * 5.2), 0)
        ray = create_box(f"RayMesh_{i}", (2.4, 0.07, 0.07), (1.2, 0, 0), rmat, bevel=0.01, parent=piv)
        key_scale(ray, 1, (0.02, 1, 1))
        key_scale(ray, f_s, (0.02, 1, 1))
        key_scale(ray, f_e, (1, 1, 1))

    add_floating_banner(focal, (0.2, 2.65), hi_mat, font, total_frames)


def build_biz_funnel_flow(cfg: dict, pal: dict, font, total_frames: int):
    stages = (cfg.get("stages") or [
        {"label": "曝光", "color": "#38bdf8"},
        {"label": "点击", "color": "#6366f1"},
        {"label": "咨询", "color": "#f59e0b"},
        {"label": "成交", "color": "#10b981"},
    ])[:5]
    n = len(stages)
    for idx, st in enumerate(stages):
        r = 1.85 - (idx / max(1, n)) * 1.15
        z = 0.45 + (n - 1 - idx) * 0.62
        col = str(st.get("color") or BLOCK_COLORS[idx % len(BLOCK_COLORS)])
        mat = make_pbr_mat(f"Funnel_{idx}", col, roughness=0.22, metallic=0.25, coat=0.8, sss=0.15, emission=0.22)
        disc = create_cyl(f"Ring_{idx}", r, 0.42, (0, 0, z), mat, verts=48, bevel=0.04)
        f_pop = max(2, int(total_frames * (0.12 + idx * 0.12)))
        key_scale(disc, 1, (0.05, 0.05, 0.05))
        key_scale(disc, f_pop, (1, 1, 1))

    # 金色流量球自顶落入漏斗
    gold = make_pbr_mat("FlowGold", "#facc15", roughness=0.15, metallic=0.8, emission=0.8)
    for i in range(6):
        ang = i * 1.05
        ball = create_sphere(f"Flow_{i}", 0.11, (math.cos(ang) * 0.9, math.sin(ang) * 0.9, 3.2), gold)
        key_loc(ball, 1, (math.cos(ang) * 0.9, math.sin(ang) * 0.9, 3.2))
        key_loc(ball, max(2, total_frames), (math.cos(ang) * 0.2, math.sin(ang) * 0.2, 0.35))

    hi_mat = make_pbr_mat("FunnelTitle", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(cfg.get("headline") or "CONVERSION FUNNEL"), (0.2, 3.35), hi_mat, font, total_frames)


def build_biz_compound_tower(cfg: dict, pal: dict, font, total_frames: int):
    steps = (cfg.get("steps") or [
        {"year": "1Y", "value": 10}, {"year": "3Y", "value": 18}, {"year": "5Y", "value": 32},
        {"year": "8Y", "value": 58}, {"year": "10Y", "value": 98}, {"year": "15Y", "value": 165, "highlight": True},
    ])[:7]
    max_v = max((float(s.get("value") or 1) for s in steps), default=100.0)
    spacing = 0.85
    start_x = -((len(steps) - 1) * spacing) / 2.0
    f_grow = max(4, int(total_frames * 0.38))

    tops = []
    for idx, st in enumerate(steps):
        val = float(st.get("value") or 10)
        h = 0.45 + (val / max_v) * 2.55
        is_hi = bool(st.get("highlight")) or idx == len(steps) - 1
        mat = make_pbr_mat(
            f"Step_{idx}", "#f59e0b" if is_hi else "#334155",
            roughness=0.22, metallic=0.75, coat=0.7, emission=0.45 if is_hi else 0.08,
        )
        px = start_x + idx * spacing
        col = create_box(f"Tower_{idx}", (0.58, 0.58, h), (px, 0, h * 0.5), mat, bevel=0.05)
        key_scale(col, 1, (1, 1, 0.04))
        key_scale(col, f_grow, (1, 1, 1))
        tops.append((px, h))

    # 金色雪球沿阶梯滚大登顶
    gold = make_pbr_mat("Snowball", "#facc15", roughness=0.14, metallic=0.88, coat=1.0, emission=0.45)
    ball = create_sphere("CompoundBall", 0.24, (tops[0][0], 0, tops[0][1] + 0.26), gold)
    for k, (px, h) in enumerate(tops):
        fr = max(1, int(1 + (total_frames - 1) * (0.15 + 0.72 * (k / max(1, len(tops) - 1)))))
        sc = 0.75 + 1.15 * (k / max(1, len(tops) - 1))
        key_loc(ball, fr, (px, 0, h + 0.24 * sc))
        key_scale(ball, fr, (sc, sc, sc))

    hi_mat = make_pbr_mat("RateBanner", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(cfg.get("rateLabel") or "复利雪球增长"), (0.2, 3.4), hi_mat, font, total_frames)


def build_biz_radar_matrix(cfg: dict, pal: dict, font, total_frames: int):
    s_a = cfg.get("seriesA") or {"name": "方案A", "color": "#22d3ee", "values": [95, 90, 84, 96, 90, 92]}
    vals = list(s_a.get("values") or [90, 85, 80, 92, 88, 86])[:6]
    n = max(4, len(vals))
    col_a = str(s_a.get("color") or "#22d3ee")
    ring_mat = make_pbr_mat("RadarRing", "#38bdf8", roughness=0.3, emission=0.5)
    for r in (0.85, 1.65, 2.4):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.018, major_segments=n, minor_segments=10, location=(0, 0, 0.05))
        bpy.context.active_object.data.materials.append(ring_mat)

    mat_a = make_pbr_mat("RadarPillar", col_a, roughness=0.2, metallic=0.35, coat=0.8, emission=0.38)
    f_grow = max(4, int(total_frames * 0.42))
    for i in range(n):
        ang = (i / n) * math.tau
        v = max(20.0, min(100.0, float(vals[i % len(vals)])))
        dist = (v / 100.0) * 2.15
        h = 0.45 + (v / 100.0) * 1.45
        p = create_cyl(f"Node_{i}", 0.24, h, (math.cos(ang) * dist, math.sin(ang) * dist, h * 0.5), mat_a, bevel=0.04)
        key_scale(p, 1, (1, 1, 0.05))
        key_scale(p, f_grow, (1, 1, 1))

    hi_mat = make_pbr_mat("RadarTitle", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(s_a.get("name") or "多维雷达对比"), (0.2, 2.75), hi_mat, font, total_frames)


def build_biz_supply_hub(cfg: dict, pal: dict, font, total_frames: int):
    layers = (cfg.get("layers") or [
        {"title": "终端体验层", "color": "#38bdf8"},
        {"title": "AI 增长中台", "color": "#a855f7"},
        {"title": "供应链履约", "color": "#f59e0b"},
        {"title": "数据资产层", "color": "#10b981"},
    ])[:4]
    n = len(layers)
    for idx, ly in enumerate(layers):
        z = 0.42 + (n - 1 - idx) * 0.72
        col = str(ly.get("color") or BLOCK_COLORS[idx % len(BLOCK_COLORS)])
        mat = make_pbr_mat(f"Layer_{idx}", col, roughness=0.18, metallic=0.25, coat=0.9, sss=0.12, emission=0.28)
        slab = create_box(f"Slab_{idx}", (3.0 - idx * 0.14, 2.1 - idx * 0.1, 0.18), (0, 0, z), mat, bevel=0.04)
        f_pop = max(2, int(total_frames * (0.14 + idx * 0.14)))
        key_scale(slab, 1, (0.05, 0.05, 0.05))
        key_scale(slab, f_pop, (1, 1, 1))

    pulse_mat = make_pbr_mat("HubPulse", "#fde047", roughness=0.15, emission=2.0)
    top_z = 0.42 + (n - 1) * 0.72
    for i, (cx, cy) in enumerate(((-1.05, -0.7), (1.05, -0.7), (-1.05, 0.7), (1.05, 0.7))):
        dot = create_sphere(f"Pulse_{i}", 0.11, (cx, cy, 0.42 if i % 2 == 0 else top_z), pulse_mat)
        key_loc(dot, 1, (cx, cy, 0.42 if i % 2 == 0 else top_z))
        key_loc(dot, max(2, total_frames), (cx, cy, top_z if i % 2 == 0 else 0.42))

    hi_mat = make_pbr_mat("HubTitle", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(cfg.get("headline") or "商业分层闭环"), (0.2, top_z + 0.85), hi_mat, font, total_frames)


def build_glb_showcase(cfg: dict, pal: dict, font, total_frames: int):
    """Blender GPU 侧反向渲染 glb_showcase：直接加载官方/远程 .glb 并绕展台 360° 精渲。"""
    import os
    from pathlib import Path

    ped_mat = make_pbr_mat("GlbPedestal", "#0f172a", roughness=0.2, metallic=0.75, coat=0.8, sss=0.0)
    create_cyl("Pedestal", 1.75, 0.24, (0, 0, 0.12), ped_mat, verts=64, bevel=0.04)
    model_url = str(cfg.get("modelUrl") or "")
    fname = Path(model_url).name if model_url else "brass_orrery_astrolabe.glb"
    local_official = Path(r"C:\opt\blender-service\official_glbs") / fname

    piv = bpy.data.objects.new("GlbPivot", None)
    bpy.context.scene.collection.objects.link(piv)
    piv.location = (0, 0, 0.26)

    if local_official.exists():
        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(local_official))
        for obj in set(bpy.context.scene.objects) - before:
            if obj.parent is None:
                obj.parent = piv
    else:
        gold = make_pbr_mat("FallbackGold", "#eab308", roughness=0.2, metallic=0.92, coat=0.5)
        create_sphere("FallbackOrb", 0.72, (0, 0, 1.1), gold, parent=piv)

    key_rot(piv, 1, (0, 0, 0))
    key_rot(piv, max(2, total_frames), (0, 0, math.radians(240)))
    hi_mat = make_pbr_mat("GlbBanner", "#fde047", roughness=0.2, emission=0.55)
    add_floating_banner(str(cfg.get("modelName") or "BLENDER GLB"), (0.2, 3.1), hi_mat, font, total_frames)


def _make_wood_mat(name: str, base_hex: str, grain_hex: str, roughness=0.34):
    """程序化胡桃木/橡木真实木纹 PBR 材质（带木纹色差与微粗糙度变化，Cycles 下极具实木质感）。"""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.6, 9.5, 1.6)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.5
    noise.inputs["Detail"].default_value = 10.0
    noise.inputs["Distortion"].default_value = 1.4
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = make_pbr_mat("_tmpA", grain_hex).node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = make_pbr_mat("_tmpB", base_hex).node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.005

    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.35
        bsdf.inputs["Coat Roughness"].default_value = 0.18
    return mat


def _build_detailed_office_chair(name_prefix: str, loc: tuple[float, float, float], rot_z: float = 0.0):
    """精细工学办公椅（靠背、座垫、金属立柱与五星脚架）。"""
    fabric = make_plush_fur_mat(f"{name_prefix}_Fabric", "#334155", roughness=0.78, sss=0.04, sheen=0.75, bump_scale=65.0)
    chrome = make_pbr_mat(f"{name_prefix}_Chrome", "#94a3b8", roughness=0.2, metallic=0.88, coat=0.3, sss=0.0)
    piv = bpy.data.objects.new(f"{name_prefix}_Root", None)
    bpy.context.scene.collection.objects.link(piv)
    piv.location = loc
    piv.rotation_euler = (0, 0, rot_z)
    create_box(f"{name_prefix}_Seat", (0.76, 0.72, 0.12), (0, 0, 0.36), fabric, bevel=0.05, parent=piv)
    create_box(f"{name_prefix}_Back", (0.72, 0.12, 0.84), (0, 0.34, 0.82), fabric, bevel=0.05, parent=piv)
    create_cyl(f"{name_prefix}_Stem", 0.045, 0.32, (0, 0, 0.18), chrome, verts=20, bevel=0.005, parent=piv)
    create_cyl(f"{name_prefix}_Base", 0.34, 0.05, (0, 0, 0.03), chrome, verts=24, bevel=0.01, parent=piv)
    return piv


def _build_detailed_succulent(name_prefix: str, loc: tuple[float, float, float], scale: float = 1.0):
    """多瓣层次感陶瓷盆栽多肉植物。"""
    pot_mat = make_pbr_mat(f"{name_prefix}_Pot", "#c86d44", roughness=0.58, coat=0.12, sss=0.06)
    soil_mat = make_pbr_mat(f"{name_prefix}_Soil", "#3b271a", roughness=0.92, coat=0.0, sss=0.0)
    leaf_mat = make_pbr_mat(f"{name_prefix}_Leaf", "#3d9970", roughness=0.38, coat=0.28, sss=0.28)
    piv = bpy.data.objects.new(f"{name_prefix}_Root", None)
    bpy.context.scene.collection.objects.link(piv)
    piv.location = loc
    piv.scale = (scale, scale, scale)
    create_cyl(f"{name_prefix}_Pot", 0.14, 0.20, (0, 0, 0.10), pot_mat, verts=32, bevel=0.02, parent=piv)
    create_cyl(f"{name_prefix}_Soil", 0.125, 0.03, (0, 0, 0.19), soil_mat, verts=24, bevel=0.005, parent=piv)
    for ring_idx, (cnt, rad, z_off, tilt, sz) in enumerate(((7, 0.085, 0.23, 52, 0.06), (5, 0.045, 0.27, 28, 0.052))):
        for i in range(cnt):
            a = (i / cnt) * math.tau + ring_idx * 0.4
            lf = create_sphere(f"{name_prefix}_L_{ring_idx}_{i}", sz, (math.cos(a) * rad, math.sin(a) * rad, z_off), leaf_mat, parent=piv)
            lf.scale = (0.72, 1.35, 0.45)
            lf.rotation_euler = (math.radians(tilt), 0, a - math.pi / 2)
    return piv


def _build_detailed_mug(name_prefix: str, loc: tuple[float, float, float], color_hex="#dc2626"):
    """带弧形手柄、咖啡液面与杯垫的陶瓷咖啡杯。"""
    cup_mat = make_pbr_mat(f"{name_prefix}_Cup", color_hex, roughness=0.18, coat=0.92, sss=0.06)
    coffee_mat = make_pbr_mat(f"{name_prefix}_Coffee", "#3b1f0e", roughness=0.08, coat=1.0, sss=0.02)
    coaster_mat = make_pbr_mat(f"{name_prefix}_Coaster", "#d4a373", roughness=0.65, coat=0.1, sss=0.02)
    piv = bpy.data.objects.new(f"{name_prefix}_Root", None)
    bpy.context.scene.collection.objects.link(piv)
    piv.location = loc
    create_cyl(f"{name_prefix}_Coaster", 0.115, 0.015, (0, 0, 0.008), coaster_mat, verts=28, bevel=0.004, parent=piv)
    create_cyl(f"{name_prefix}_Body", 0.082, 0.165, (0, 0, 0.095), cup_mat, verts=32, bevel=0.014, parent=piv)
    create_cyl(f"{name_prefix}_Liq", 0.070, 0.012, (0, 0, 0.172), coffee_mat, verts=24, bevel=0.002, parent=piv)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.052, minor_radius=0.013, major_segments=24, minor_segments=12, location=(0.082, 0, 0.095)
    )
    handle = bpy.context.active_object
    handle.name = f"{name_prefix}_Handle"
    handle.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.shade_smooth()
    handle.data.materials.append(cup_mat)
    handle.parent = piv
    return piv


def _add_comic_emotion_fx(piv, expr: str, target_h: float, total_frames: int, is_speaking: bool, idx: int):
    """为角色头侧添加电影级 3D 漫画情绪特效（Cycles 物理自发光 + 清漆反光，带弹出/滑落/漂浮关键帧）。"""
    fx_root = bpy.data.objects.new(f"ComicFx_{idx}_{expr}", None)
    bpy.context.scene.collection.objects.link(fx_root)
    fx_root.parent = piv
    f_end = max(3, total_frames)

    if expr == "shock":
        # 醒目红橙色 3D 感叹号「！」（惊跳瞬间弹射放大）
        mat = make_pbr_mat(f"FxShock_{idx}", "#ff3b30", roughness=0.16, coat=0.95, emission=1.15)
        fx_root.location = (0.48, -0.06, target_h - 0.10)
        fx_root.rotation_euler = (0, math.radians(14), 0)
        create_cyl(f"FxBangBar_{idx}", 0.048, 0.28, (0, 0, 0.22), mat, verts=24, bevel=0.014, parent=fx_root)
        create_sphere(f"FxBangDot_{idx}", 0.052, (0, 0, 0.0), mat, parent=fx_root)
        if total_frames > 6:
            f_pop = max(2, int(total_frames * 0.36))
            key_scale(fx_root, 1, (0.01, 0.01, 0.01))
            key_scale(fx_root, f_pop, (0.01, 0.01, 0.01))
            key_scale(fx_root, min(f_end, f_pop + 4), (1.22, 1.22, 1.22))
            key_scale(fx_root, min(f_end, f_pop + 8), (1.0, 1.0, 1.0))
            key_scale(fx_root, f_end, (1.04, 1.04, 1.04))
    elif expr == "eye_roll":
        # 晶莹冰蓝 3D 漫画大汗滴（沿太阳穴缓缓滑落）
        mat = make_pbr_mat(f"FxSweat_{idx}", "#38bdf8", roughness=0.08, coat=1.0, sss=0.2, emission=0.55)
        hi = make_pbr_mat(f"FxSweatHi_{idx}", "#ffffff", roughness=0.05, emission=1.4)
        base_z = target_h - 0.20
        fx_root.location = (-0.46, -0.10, base_z)
        drop = create_sphere(f"FxDrop_{idx}", 0.075, (0, 0, 0), mat, parent=fx_root)
        drop.scale = (0.78, 0.78, 1.38)
        create_sphere(f"FxDropSpec_{idx}", 0.022, (-0.024, -0.052, 0.028), hi, parent=fx_root)
        if total_frames > 6:
            key_loc(fx_root, 1, (-0.46, -0.10, base_z + 0.06))
            key_loc(fx_root, int(total_frames * 0.55), (-0.46, -0.10, base_z - 0.08))
            key_loc(fx_root, f_end, (-0.46, -0.10, base_z - 0.14))
    elif expr == "smug":
        # 漂浮紫霓虹 3D 八分音符「♪」（呼应摸鱼橘猫头戴耳机听歌）
        mat = make_pbr_mat(f"FxNote_{idx}", "#c084fc", roughness=0.16, coat=0.9, emission=0.95)
        base_z = target_h - 0.10
        fx_root.location = (0.48, -0.04, base_z)
        head = create_sphere(f"FxNoteHead_{idx}", 0.062, (0, 0, 0), mat, parent=fx_root)
        head.scale = (1.25, 0.85, 0.92)
        create_cyl(f"FxNoteStem_{idx}", 0.018, 0.26, (0.052, 0, 0.13), mat, verts=16, bevel=0.004, parent=fx_root)
        flag = create_box(f"FxNoteFlag_{idx}", (0.11, 0.024, 0.052), (0.095, 0, 0.23), mat, bevel=0.006, parent=fx_root)
        flag.rotation_euler = (0, math.radians(24), 0)
        if total_frames > 6:
            for k in range(5):
                fr = max(1, min(f_end, 1 + int((f_end - 1) * (k / 4.0))))
                ang = k * math.pi * 0.5
                key_loc(fx_root, fr, (0.48 + 0.03 * math.sin(ang), -0.04, base_z + 0.07 * math.sin(ang)))
                key_rot(fx_root, fr, (0, math.radians(10 * math.cos(ang)), 0))
    elif expr == "happy" and is_speaking:
        # 说话主角头侧金色 3D 漫画星芒「✦」
        mat = make_pbr_mat(f"FxStar_{idx}", "#fde047", roughness=0.14, metallic=0.25, coat=0.9, emission=1.45)
        fx_root.location = (0.46, -0.08, target_h - 0.12)
        for sx, sy, sz in ((0.18, 0.04, 0.04), (0.04, 0.04, 0.22), (0.04, 0.14, 0.04)):
            create_box(f"FxStarArm_{idx}_{sx}_{sz}", (sx, sy, sz), (0, 0, 0), mat, bevel=0.008, parent=fx_root)
        if total_frames > 6:
            for k in range(5):
                fr = max(1, min(f_end, 1 + int((f_end - 1) * (k / 4.0))))
                sc = 1.15 if k % 2 == 1 else 0.78
                key_scale(fx_root, fr, (sc, sc, sc))
                key_rot(fx_root, fr, (0, math.radians(18 * k), 0))


def build_cartoon_office(cfg: dict, pal: dict, font, total_frames: int):
    """Blender 4.5 Cycles / EEVEE Next 电影级皮克斯办公室三套实景（cubicle 工位 / meeting 会议室 / boss_room 老板室 + 全彩 Hunyuan3D 高模自动挂载）。"""
    from pathlib import Path

    room_preset = str(cfg.get("roomPreset") or cfg.get("room") or "cubicle").strip().lower()
    if room_preset not in ("cubicle", "meeting", "boss_room"):
        room_preset = "cubicle"
    is_portrait = bpy.context.scene.render.resolution_y > bpy.context.scene.render.resolution_x

    wood = _make_wood_mat(
        "OfficeWalnutWood",
        "#c9975f" if room_preset == "meeting" else ("#68371c" if room_preset == "boss_room" else "#a56332"),
        "#946334" if room_preset == "meeting" else ("#3d1d0c" if room_preset == "boss_room" else "#693818"),
        roughness=0.28 if room_preset == "boss_room" else 0.32,
    )
    floor_mat = make_plush_fur_mat(
        "OfficeCarpet",
        "#233c4b" if room_preset == "meeting" else ("#1a2b3c" if room_preset == "boss_room" else "#253e56"),
        roughness=0.82, sss=0.0, sheen=0.55, bump_scale=80.0,
    )
    wall_up = make_pbr_mat(
        "OfficeWallUp",
        "#2d5d6e" if room_preset == "meeting" else ("#1f3f54" if room_preset == "boss_room" else "#336380"),
        roughness=0.68, coat=0.04, sss=0.02,
    )
    wall_low = make_pbr_mat(
        "OfficeWallLow",
        "#1b3d4c" if room_preset == "meeting" else ("#142a3a" if room_preset == "boss_room" else "#204259"),
        roughness=0.62, coat=0.08, sss=0.0,
    )
    trim_white = make_pbr_mat("OfficeTrim", "#eef4f8", roughness=0.32, coat=0.22, sss=0.0)
    brass_mat = make_pbr_mat("OfficeBrass", "#d9a441", roughness=0.22, metallic=0.88, coat=0.35, sss=0.0)
    dark_mat = make_pbr_mat("MonitorFrame", "#1e293b", roughness=0.26, metallic=0.45, coat=0.45)
    silver_mat = make_pbr_mat("MonitorStand", "#cbd5e1", roughness=0.22, metallic=0.82, coat=0.25)
    kb_mat = make_pbr_mat("KeyboardCap", "#f1f5f9", roughness=0.35, coat=0.3, sss=0.05)
    screen_bg = make_pbr_mat("ScreenBg", "#0f172a", roughness=0.12, coat=0.85, emission=0.25)
    bar_cyan = make_pbr_mat("ScreenCyan", "#38bdf8", roughness=0.15, emission=1.6)
    bar_orange = make_pbr_mat("ScreenOrange", "#fb923c", roughness=0.15, emission=1.8)
    bar_green = make_pbr_mat("ScreenGreen", "#34d399", roughness=0.15, emission=1.5)
    divider_fabric = make_plush_fur_mat("CubiclePanel", "#2d526b", roughness=0.78, sss=0.02, sheen=0.6, bump_scale=72.0)

    # 1. 公共地毯岛 + 挑高双段护墙板（5.8m 挑高确保 9:16 竖屏上下绝不露黑边）+ 腰线装饰条
    create_box("OfficeFloorIsland", (10.0, 6.2, 0.24), (0, -0.1, -0.12), floor_mat, bevel=0.1)
    create_box("BackWall", (10.0, 0.22, 6.0), (0, 2.38, 2.95), wall_up, bevel=0.04)
    create_box("Wainscot", (9.96, 0.08, 1.15), (0, 2.25, 0.56), wall_low, bevel=0.02)
    create_box("ChairRail", (9.98, 0.12, 0.08), (0, 2.24, 1.15), brass_mat if room_preset == "boss_room" else trim_white, bevel=0.02)

    if room_preset == "meeting":
        # 2A. 会议室商业级实景：16:9 高清发光财报审计大屏（竖屏下略微上抬并收窄至 2.92m 让「▲ 采购 ¥10,000」全屏清晰可见）
        bw, bh, bz = (2.92, 1.64, 2.52) if is_portrait else (3.50, 1.94, 2.28)
        create_box("BoardFrame", (bw + 0.16, 0.10, bh + 0.14), (0, 2.22, bz), silver_mat, bevel=0.03)
        create_box("BoardBack", (bw + 0.04, 0.04, bh + 0.02), (0, 2.18, bz), screen_bg, bevel=0.005)
        _create_textured_panel(
            "BoardKpiPanel", bw, bh, (0, 2.155, bz), "meeting_kpi_dashboard.png",
            emission=1.25, roughness=0.14, coat=0.75,
        )
        # 两侧温暖橡木竖向声学格栅
        slat_oak = _make_wood_mat("AcousticOak", "#c9955b", "#966536", roughness=0.42)
        for side_x in (-2.85, 2.85):
            for si in range(7):
                create_box(f"WallSlat_{side_x}_{si}", (0.075, 0.06, 2.16), (side_x - 0.54 + si * 0.18, 2.23, 2.28), slat_oak, bevel=0.01)

        # 浅橡木会议长桌 + 镀铬中柱脚
        create_box("MeetingTable", (5.8, 1.32, 0.12), (0, -0.78, 0.58), wood, bevel=0.05)
        for lx in (-1.95, 1.95):
            create_cyl(f"MeetLeg_{lx}", 0.09, 0.56, (lx, -0.78, 0.28), silver_mat, verts=28, bevel=0.01)
            create_cyl(f"MeetFoot_{lx}", 0.34, 0.04, (lx, -0.78, 0.02), silver_mat, verts=28, bevel=0.01)

        # 两台打开的银色轻薄笔记本 + 会议资料叠 + 便利贴笔筒 + 双色热咖啡杯
        for li, (lx, ly, lrot) in enumerate(((-1.74, -0.72, -22), (1.68, -0.72, 24))):
            lp = bpy.data.objects.new(f"Laptop_{li}", None)
            bpy.context.scene.collection.objects.link(lp)
            lp.location = (lx, ly, 0.64)
            lp.rotation_euler = (0, 0, math.radians(lrot))
            create_box(f"LapBase_{li}", (0.56, 0.38, 0.026), (0, 0, 0.013), silver_mat, bevel=0.006, parent=lp)
            lid = create_box(f"LapLid_{li}", (0.56, 0.024, 0.36), (0, 0.19, 0.19), silver_mat, bevel=0.005, parent=lp)
            lid.rotation_euler = (math.radians(-16), 0, 0)
            scr = create_box(f"LapScr_{li}", (0.50, 0.01, 0.30), (0, 0.175, 0.19), bar_cyan if li == 0 else bar_orange, bevel=0.002, parent=lp)
            scr.rotation_euler = (math.radians(-16), 0, 0)
        create_box("FolderStack1", (0.42, 0.30, 0.04), (0.35, -0.82, 0.66), make_pbr_mat("FileYellow", "#facc15", roughness=0.45), bevel=0.006)
        create_box("FolderStack2", (0.40, 0.28, 0.035), (0.38, -0.80, 0.70), trim_white, bevel=0.005)
        _build_desk_clutter("MeetClutter", (-0.98, -0.82, 0.64))
        _build_detailed_mug("MeetMug1", (-0.42, -0.92, 0.64), "#0ea5e9")
        _build_detailed_mug("MeetMug2", (0.94, -0.94, 0.64), "#f97316")
        _build_detailed_succulent("MeetPlantL", (-3.55, 1.48, 0.0), 2.15)
        _build_detailed_succulent("MeetPlantR", (3.55, 1.48, 0.0), 2.05)

    elif room_preset == "boss_room":
        # 2B. 老板办公室商业级实景：竖屏下将金色奖杯摆上窗台/书架内侧，保证落日天际线窗、金奖杯与王总·CEO 铜牌同框
        ww, wh, wz = (2.82, 1.62, 2.56) if is_portrait else (3.38, 1.70, 2.34)
        create_box("BossWinTop", (ww + 0.26, 0.22, 0.14), (0, 2.18, wz + wh * 0.5 + 0.05), wood, bevel=0.025)
        create_box("BossWinBot", (ww + 0.26, 0.24, 0.14), (0, 2.18, wz - wh * 0.5 - 0.05), wood, bevel=0.025)
        create_box("BossWinL", (0.14, 0.22, wh + 0.20), (-(ww * 0.5 + 0.06), 2.18, wz), wood, bevel=0.025)
        create_box("BossWinR", (0.14, 0.22, wh + 0.20), (ww * 0.5 + 0.06, 2.18, wz), wood, bevel=0.025)
        create_box("BossWinMullion", (0.06, 0.10, wh), (0, 2.14, wz), wood, bevel=0.01)
        _create_textured_panel(
            "BossSunsetSkyline", ww, wh, (0, 2.21, wz), "boss_sunset_skyline.jpg",
            emission=1.65, roughness=0.18, coat=0.55,
        )

        # 左侧实木书架 + 精装书 + 醒目金色纯铜「省钱标兵」奖杯（竖屏时把奖杯放在大班台左前高光位，手机屏绝对 C 位！）
        create_box("ShelfBack", (1.36, 0.30, 1.72), (-2.84, 2.14, 2.30), wood, bevel=0.02)
        for sz in (1.72, 2.22, 2.74):
            create_box(f"ShelfPlank_{sz}", (1.32, 0.34, 0.05), (-2.84, 2.11, sz), wood, bevel=0.01)
        book_cols = ("#dc2626", "#2563eb", "#059669", "#d97706", "#7c3aed")
        for bi, bhex in enumerate(book_cols):
            bh = 0.32 + (bi % 3) * 0.04
            create_box(f"Book_{bi}", (0.11, 0.22, bh), (-3.24 + bi * 0.14, 2.08, 1.75 + bh * 0.5), make_pbr_mat(f"BookMat_{bi}", bhex, roughness=0.45), bevel=0.008)
        trophy_gold = make_pbr_mat("TrophyPureGold", "#f5be3d", roughness=0.14, metallic=0.95, coat=0.65, emission=0.22)
        tx, ty, tz = (-0.64, -0.96, 0.66) if is_portrait else (-2.55, 2.04, 2.25)
        t_sc = 0.84 if is_portrait else 1.0
        create_cyl("TrophyBase", 0.11 * t_sc, 0.085 * t_sc, (tx, ty, tz + 0.042 * t_sc), dark_mat, verts=28, bevel=0.01)
        create_cyl("TrophyStem", 0.032 * t_sc, 0.10 * t_sc, (tx, ty, tz + 0.125 * t_sc), trophy_gold, verts=20, bevel=0.005)
        create_cyl("TrophyCup", 0.13 * t_sc, 0.22 * t_sc, (tx, ty, tz + 0.265 * t_sc), trophy_gold, verts=32, bevel=0.02)
        for hx in (-0.13 * t_sc, 0.13 * t_sc):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.062 * t_sc, minor_radius=0.013 * t_sc, major_segments=20, minor_segments=10, location=(tx + hx, ty, tz + 0.275 * t_sc))
            th = bpy.context.active_object
            th.rotation_euler = (math.radians(90), 0, 0)
            bpy.ops.object.shade_smooth()
            th.data.materials.append(trophy_gold)

        # 右侧金框「降本增效 · 省钱标兵」艺术海报
        create_box("BossArtFrame", (1.20, 0.08, 1.46), (2.84, 2.22, 2.34), brass_mat, bevel=0.025)
        _create_textured_panel(
            "BossArtPoster", 1.04, 1.30, (2.84, 2.172, 2.34), "boss_art_growth.png",
            emission=0.28, roughness=0.35, coat=0.35,
        )

        # 老板豪华大班台（深皮革桌垫 + 黄铜装饰嵌条 + 刻字「王总 · CEO」黄铜铭牌）+ 银行家绿罩台灯
        create_box("BossDeskTop", (5.6, 1.24, 0.14), (0, -0.78, 0.59), wood, bevel=0.035)
        create_box("BossLeatherPad", (1.85, 0.72, 0.016), (0.05, -0.76, 0.665), make_pbr_mat("DeskLeather", "#142230", roughness=0.42, coat=0.2), bevel=0.005)
        create_box("BossDeskModesty", (5.1, 0.14, 0.54), (0, -1.24, 0.27), wood, bevel=0.02)
        create_box("BossDeskBrassTrim", (4.8, 0.04, 0.055), (0, -1.32, 0.42), brass_mat, bevel=0.01)
        for lx in (-2.55, 2.55):
            create_box(f"BossDeskSide_{lx}", (0.14, 1.12, 0.54), (lx, -0.78, 0.27), wood, bevel=0.02)
        # 复古银行家绿罩台灯
        create_cyl("LampBase", 0.14, 0.04, (-2.12, -0.68, 0.68), brass_mat, verts=28, bevel=0.008)
        create_cyl("LampStem", 0.025, 0.34, (-2.12, -0.68, 0.86), brass_mat, verts=16, bevel=0.004)
        create_box("LampShade", (0.34, 0.20, 0.12), (-2.12, -0.68, 1.04), make_pbr_mat("BankerGreen", "#059669", roughness=0.2, coat=0.9, emission=0.85), bevel=0.03)
        create_sphere("LampBulb", 0.06, (-2.12, -0.68, 0.96), make_pbr_mat("LampGlow", "#fef08a", emission=4.6))
        # 刻字「王总 · CEO」桌牌 + 笔筒文件 + 翡翠绿热咖啡杯
        np_x = 0.36 if is_portrait else 0.05
        create_box("NameplateBase", (0.64, 0.14, 0.16), (np_x, -1.04, 0.73), wood, bevel=0.015)
        _create_textured_panel(
            "NameplateSign", 0.56, 0.135, (np_x, -1.115, 0.73), "boss_nameplate.png",
            emission=0.14, roughness=0.26, coat=0.45, metallic=0.65,
        )
        _build_desk_clutter("BossClutter", (-1.35, -0.76, 0.66))
        _build_detailed_mug("BossMug", (1.68, -0.84, 0.66), "#0f766e")
        _build_detailed_succulent("BossSucculent", (2.25, -0.58, 0.66), 1.15)
        _build_detailed_succulent("BossFloorPlant", (-3.55, 1.38, 0.0), 2.2)

    else:
        # 2C. 默认工位商业级实景（cubicle）：暖阳木质百叶窗 + 带数字刻度 5:55 挂钟 + 设计师插画挂画 + 高清表格显示器 + 生活小道具
        sky_glow = make_pbr_mat("WindowSkySunBright", "#ffe6a3", roughness=0.15, emission=2.6)
        blind_wood_warm = make_pbr_mat("BlindSlatsWarm", "#e3b882", roughness=0.44, coat=0.14, sss=0.05)
        cord_mat = make_pbr_mat("BlindCord", "#d6c4ac", roughness=0.55, coat=0.1)
        create_box("WindowFrameTop", (3.24, 0.22, 0.14), (0, 2.18, 3.16), trim_white, bevel=0.03)
        create_box("WindowFrameBot", (3.24, 0.24, 0.14), (0, 2.18, 1.46), trim_white, bevel=0.03)
        create_box("WindowFrameL", (0.14, 0.22, 1.80), (-1.55, 2.18, 2.31), trim_white, bevel=0.03)
        create_box("WindowFrameR", (0.14, 0.22, 1.80), (1.55, 2.18, 2.31), trim_white, bevel=0.03)
        create_box("WindowSkyPane", (2.98, 0.04, 1.62), (0, 2.22, 2.31), sky_glow, bevel=0.0)
        for si in range(11):
            sz = 1.58 + si * 0.142
            slat = create_box(f"BlindSlat_{si}", (2.92, 0.085, 0.028), (0, 2.11, sz), blind_wood_warm, bevel=0.0)
            slat.rotation_euler = (math.radians(-30), 0, 0)
        for cx in (-0.98, 0.98):
            create_cyl(f"BlindCord_{cx}", 0.008, 1.56, (cx, 2.08, 2.31), cord_mat, verts=12, bevel=0.0)

        # 墙面右侧高清数字表盘圆挂钟（6 点红字 + 5:55 快下班动态指针）
        clock_rim = create_cyl("ClockRim", 0.42, 0.08, (2.68, 2.23, 2.32), make_pbr_mat("ClockOrg", "#f97316", roughness=0.28, coat=0.5), verts=48, bevel=0.015)
        clock_rim.rotation_euler = (math.radians(90), 0, 0)
        clock_face = create_cyl("ClockFace", 0.36, 0.08, (2.68, 2.22, 2.32), trim_white, verts=48, bevel=0.005)
        clock_face.rotation_euler = (math.radians(90), 0, 0)
        _create_textured_panel("ClockDialArt", 0.66, 0.66, (2.68, 2.176, 2.32), "clock_dial_face.png", emission=0.08, roughness=0.35, coat=0.2)
        hand_mat = make_pbr_mat("ClockHand", "#1e293b", roughness=0.25, metallic=0.3)
        for h_name, length, thick, deg, y_off in (
            ("ClockHourHand", 0.15, 0.026, 150, 2.162),
            ("ClockMinHand", 0.23, 0.018, -30, 2.156),
        ):
            hpiv = bpy.data.objects.new(f"{h_name}_Piv", None)
            bpy.context.scene.collection.objects.link(hpiv)
            hpiv.location = (2.68, y_off, 2.32)
            hpiv.rotation_euler = (0, math.radians(deg), 0)
            create_box(h_name, (thick, 0.014, length), (0, 0, length * 0.45), hand_mat, bevel=0.003, parent=hpiv)
            if h_name == "ClockMinHand" and total_frames > 2:
                key_rot(hpiv, 1, (0, math.radians(deg), 0))
                key_rot(hpiv, total_frames, (0, math.radians(deg + 16), 0))
        c_pin = create_cyl("ClockPin", 0.030, 0.03, (2.68, 2.148, 2.32), make_pbr_mat("ClockPinRed", "#ef4444", roughness=0.2), verts=20, bevel=0.005)
        c_pin.rotation_euler = (math.radians(90), 0, 0)

        # 左侧设计师水粉艺术挂画
        create_box("ArtFrame", (1.14, 0.08, 1.44), (-2.68, 2.23, 2.32), trim_white, bevel=0.03)
        _create_textured_panel("ArtPosterImg", 0.98, 1.28, (-2.68, 2.182, 2.32), "cubicle_designer_poster.jpg", emission=0.14, roughness=0.45, coat=0.15)

        # 实木胡桃木办公桌 + 金属桌腿 + 工位布艺隔板 + 高清办公屏显示器键鼠 + 便利贴笔筒 + 热咖啡
        create_box("OfficeDesk", (5.4, 1.12, 0.12), (0, -0.78, 0.58), wood, bevel=0.035)
        for lx, ly in ((-2.45, -0.35), (2.45, -0.35), (-2.45, -1.22), (2.45, -1.22)):
            create_box(f"DeskLeg_{lx}_{ly}", (0.09, 0.09, 0.56), (lx, ly, 0.28), dark_mat, bevel=0.015)
        create_box("CubicleDivider", (0.10, 1.26, 1.12), (-2.76, -0.76, 0.92), divider_fabric, bevel=0.03)

        mon_piv = bpy.data.objects.new("MonitorPivot", None)
        bpy.context.scene.collection.objects.link(mon_piv)
        mon_piv.location = (-1.92, -0.72, 0.64)
        mon_piv.rotation_euler = (0, 0, math.radians(-26))
        create_box("MonFoot", (0.34, 0.24, 0.03), (0, 0, 0.015), silver_mat, bevel=0.008, parent=mon_piv)
        create_box("MonNeck", (0.09, 0.05, 0.22), (0, 0.04, 0.13), silver_mat, bevel=0.01, parent=mon_piv)
        create_box("MonBezel", (0.96, 0.06, 0.60), (0, 0, 0.44), dark_mat, bevel=0.025, parent=mon_piv)
        _create_textured_panel(
            "MonScreenUI", 0.88, 0.54, (0, -0.034, 0.44), "monitor_dashboard.png",
            emission=1.15, roughness=0.12, coat=0.8, parent=mon_piv,
        )
        create_box("Keyboard", (0.58, 0.20, 0.03), (-0.06, -0.32, 0.015), kb_mat, bevel=0.008, parent=mon_piv)
        create_sphere("Mouse", 0.045, (0.34, -0.32, 0.022), kb_mat, parent=mon_piv)

        _build_desk_clutter("CubicleClutter", (1.28, -0.82, 0.64))
        _build_detailed_mug("DeskMug", (-0.28, -0.92, 0.64), "#dc2626")
        _build_detailed_succulent("DeskSucculent", (2.05, -0.62, 0.64), 1.05)
        _build_detailed_succulent("FloorPlant", (-3.45, 1.45, 0.0), 2.1)

    actors = cfg.get("actors") or [
        {"name": "小橘", "archetype": "tangerine_hippo", "position": "left", "expression": "eye_roll"},
        {"name": "王总", "archetype": "boss_bear", "position": "right", "expression": "happy"},
    ]
    skin_yellow = make_plush_fur_mat("HippoYellowFur", "#ffb81c", roughness=0.66, sss=0.42, sheen=0.92)
    muzzle_orange = make_plush_fur_mat("HippoMuzzleFur", "#ff6d00", roughness=0.62, sss=0.36, sheen=0.82)
    shorts_orange = make_plush_fur_mat("HippoShorts", "#b53d0c", roughness=0.7, sss=0.14, sheen=0.65)
    tangerine = make_pbr_mat("TangerineFruit", "#ff4800", roughness=0.32, coat=0.45, sss=0.28)
    bear_fur = make_plush_fur_mat("BossBearFur", "#9a6338", roughness=0.72, sss=0.3, sheen=0.85)
    suit_mat = make_pbr_mat("BossSuit", "#1e293b", roughness=0.48, coat=0.15, sss=0.0)
    sclera = make_pbr_mat("Sclera", "#ffffff", roughness=0.06, coat=1.0, sss=0.04)
    pupil = make_pbr_mat("Pupil", "#241106", roughness=0.04, coat=1.0, sss=0.0)

    n_actors = len(actors[:4])
    official_glb_dir = Path(r"C:\opt\blender-service\official_glbs")
    arch_glb_map = {
        "tangerine_hippo": "tangerine_hippo_hi.glb",
        "boss_bear": "boss_bear_hi.glb",
        "colleague_cat": "colleague_cat_hi.glb",
        "intern_bunny": "intern_bunny_hi.glb",
    }
    arch_height_map = {
        "tangerine_hippo": 1.58,
        "boss_bear": 1.72,
        "colleague_cat": 1.55,
        "intern_bunny": 1.56,
    }
    active_speaker_key = str(cfg.get("activeSpeaker") or "").strip()

    for idx, actor in enumerate(actors[:4]):
        pos_hint = actor.get("position")
        if isinstance(pos_hint, (list, tuple)) and len(pos_hint) >= 2:
            ax, ay = float(pos_hint[0]), float(pos_hint[1])
        elif n_actors >= 3:
            if is_portrait:
                # 9:16 抖音竖屏专属前后交错紧凑集群：确保 4 角色全员完整入画绝不裁边、肩耳互不碰撞
                xs = (-1.08, -0.37, 0.37, 1.08) if n_actors == 4 else (-0.84, 0.0, 0.84)
                ys = (0.38, 0.96, 0.96, 0.38) if n_actors == 4 else (0.44, 0.94, 0.44)
            else:
                # 横屏弧形自然站位（打破“一字排开”，两侧微前探形成 3D 纵深构图）
                xs = (-1.68, -0.56, 0.56, 1.68) if n_actors == 4 else (-1.36, 0.0, 1.36)
                ys = (0.56, 0.86, 0.86, 0.56) if n_actors == 4 else (0.58, 0.86, 0.58)
            ax, ay = xs[idx], ys[idx]
        else:
            lx, rx = (-0.58, 0.62) if is_portrait else (-0.84, 0.94)
            ax = lx if pos_hint == "left" or (pos_hint not in ("center", "right") and idx == 0) else (rx if pos_hint == "right" or idx == 1 else 0.0)
            ay = (0.54 if idx == 0 else 0.78) if is_portrait else (0.72 if idx == 0 else 0.84)

        # 每个工位角色后方配一张工学椅
        if n_actors <= 2:
            _build_detailed_office_chair(f"Chair_{idx}", (ax, ay + 0.44, 0.0), math.radians(-14 if idx == 0 else 16))

        piv = bpy.data.objects.new(f"ActorPivot_{idx}", None)
        bpy.context.scene.collection.objects.link(piv)
        piv.location = (ax, ay, 0.04)

        # 优先挂载显式 glbLocalPath；否则自动匹配 glbUrl 或官方 4 角色全彩 Hunyuan3D-2 高模
        arch = str(actor.get("archetype") or "tangerine_hippo")
        glb_path = str(actor.get("glbLocalPath") or "").strip()
        if not glb_path or not Path(glb_path).is_file():
            url_hint = str(actor.get("glbUrl") or "").strip()
            candidates = []
            if url_hint:
                candidates.append(official_glb_dir / Path(url_hint).name)
            if arch in arch_glb_map:
                candidates.append(official_glb_dir / arch_glb_map[arch])
            for cand in candidates:
                if cand.is_file():
                    glb_path = str(cand)
                    break

        rig_info = None
        if glb_path and Path(glb_path).is_file():
            from mathutils import Vector

            before = set(bpy.context.scene.objects)
            bpy.ops.import_scene.gltf(filepath=glb_path)
            imported = [o for o in (set(bpy.context.scene.objects) - before) if o.type == "MESH"]
            roots = [o for o in (set(bpy.context.scene.objects) - before) if o.parent is None]
            wrapper = bpy.data.objects.new(f"GlbWrap_{idx}", None)
            bpy.context.scene.collection.objects.link(wrapper)
            wrapper.parent = piv
            for r in roots:
                r.parent = wrapper
            if imported:
                for o in imported:
                    o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
                    o.data.update()
                bpy.context.view_layer.update()
                pts = [o.matrix_world @ Vector(c) for o in imported for c in o.bound_box]
                min_x = min(p.x for p in pts)
                max_x = max(p.x for p in pts)
                min_y = min(p.y for p in pts)
                max_y = max(p.y for p in pts)
                min_z = min(p.z for p in pts)
                max_z = max(p.z for p in pts)
                span = max(max_x - min_x, max_y - min_y, max_z - min_z, 1e-4)
                target_h = float(actor.get("height") or arch_height_map.get(arch, 1.60))
                sc = target_h / span
                wrapper.scale = (sc, sc, sc)
                wrapper.location = (
                    -((min_x + max_x) * 0.5 - piv.location.x) * sc,
                    -((min_y + max_y) * 0.5 - piv.location.y) * sc,
                    -(min_z - piv.location.z) * sc,
                )
                # 路线 B 核心：自动 5 骨 Q 版骨骼绑定 + 下颌张嘴变形键 + 贴面 3D 说话嘴型 + 皮克斯绒毛材质增强
                if cfg.get("enableAutoRig", True):
                    rig_info = rig_chibi_glb(imported, wrapper, piv, arch, idx)
        else:
            if arch == "tangerine_hippo":
                create_sphere(f"Belly_{idx}", 0.5, (0, 0, 0.54), skin_yellow, parent=piv)
                create_sphere(f"Head_{idx}", 0.44, (0, 0, 1.02), skin_yellow, parent=piv)
                create_sphere(f"Muzzle_{idx}", 0.28, (0, -0.32, 0.85), muzzle_orange, parent=piv)
                create_cyl(f"Shorts_{idx}", 0.48, 0.32, (0, 0, 0.3), shorts_orange, verts=40, bevel=0.06, parent=piv)
                create_sphere(f"Orange_{idx}", 0.19, (0.11, 0, 1.46), tangerine, parent=piv)
                for ex in (-0.15, 0.16):
                    create_sphere(f"EyeW_{idx}_{ex}", 0.11, (ex, -0.37, 1.07), sclera, parent=piv)
                    dy = 0.04 if actor.get("expression") == "eye_roll" else 0.0
                    create_sphere(f"EyeP_{idx}_{ex}", 0.058, (ex - dy, -0.45, 1.08 + dy), pupil, parent=piv)
            else:
                create_cyl(f"Suit_{idx}", 0.38, 0.62, (0, 0, 0.45), suit_mat, verts=36, bevel=0.05, parent=piv)
                create_sphere(f"Head_{idx}", 0.42, (0, 0, 1.06), bear_fur, parent=piv)
                for ex in (-0.15, 0.15):
                    create_sphere(f"EyeW_{idx}_{ex}", 0.09, (ex, -0.36, 1.08), sclera, parent=piv)
                    create_sphere(f"EyeP_{idx}_{ex}", 0.048, (ex, -0.43, 1.08), pupil, parent=piv)

        # 皮克斯 Q 弹挤压拉伸 + 真实配音声波包络驱动 + 自动骨骼/嘴型动作 + 3D 漫画情绪特效
        is_speaking = bool(actor.get("speaking")) or (
            bool(active_speaker_key)
            and active_speaker_key in (str(idx), str(actor.get("id") or ""), str(actor.get("name") or ""))
        ) or (not active_speaker_key and idx == 0)
        expr = str(actor.get("expression") or "neutral")
        action = str(actor.get("action") or ("point" if is_speaking else "idle"))
        eff_h = float(actor.get("height") or arch_height_map.get(arch, 1.60))
        if cfg.get("enableComicFx", True):
            _add_comic_emotion_fx(piv, expr, eff_h, total_frames, is_speaking, idx)

        raw_env = cfg.get("speechEnvelope")
        speech_env = [max(0.0, min(1.0, float(v))) for v in raw_env] if isinstance(raw_env, list) and len(raw_env) >= 4 else []
        # 自然对话朝向：双人对戏彼此微侧 22°，四人弧形两侧微向中间转 16°
        if n_actors == 2:
            base_yaw_deg = 22.0 if ax < 0 else -22.0
            look_yaw_deg = 14.0 if ax < 0 else -14.0
        else:
            base_yaw_deg = 16.0 if ax < -0.9 else (-16.0 if ax > 0.9 else (6.0 if ax < 0 else -6.0))
            look_yaw_deg = 10.0 if ax < -0.2 else (-10.0 if ax > 0.2 else 0.0)
        if actor.get("lookAt") == "camera":
            look_yaw_deg = -base_yaw_deg * 0.65
        base_yaw = math.radians(base_yaw_deg)

        if rig_info is not None:
            animate_rigged_actor(
                rig_info,
                total_frames=total_frames,
                is_speaking=is_speaking,
                expr=expr,
                action=action,
                look_yaw_deg=look_yaw_deg,
                speech_env=speech_env,
                idx=idx,
            )

        step = max(3, total_frames // 22) if speech_env else max(4, total_frames // 14)
        frames_list = list(range(1, max(2, total_frames), step))
        if frames_list[-1] != total_frames:
            frames_list.append(max(2, total_frames))

        for k, fr in enumerate(frames_list):
            t = (fr - 1) / max(1, total_frames - 1)
            if is_speaking:
                if speech_env:
                    env_idx = min(len(speech_env) - 1, int(round(t * (len(speech_env) - 1))))
                    v_amp = speech_env[env_idx]
                    active = max(0.0, (v_amp - 0.08) / 0.92)
                    hop = 0.068 * active
                    sq = 0.036 * active * (1.0 if k % 2 == 0 else -0.6)
                else:
                    wave = abs(math.sin(t * math.pi * 6.0))
                    hop = 0.060 * wave
                    sq = 0.030 * math.sin(t * math.pi * 12.0)
                key_loc(piv, fr, (ax, ay - 0.04 * (hop / 0.068), 0.04 + hop))
                key_rot(piv, fr, (0.0, 0.0, base_yaw))
                key_scale(piv, fr, (1.0 - sq * 0.45, 1.0 - sq * 0.45, 1.0 + sq))
            else:
                breath = math.sin(t * math.pi * 3.0 + idx * 1.4)
                extra_hop = 0.11 * math.exp(-((t - 0.44) / 0.11) ** 2) if expr == "shock" else 0.0
                key_loc(piv, fr, (ax, ay, 0.04 + 0.012 * max(0.0, breath) + extra_hop))
                key_rot(piv, fr, (0.0, 0.0, base_yaw))
                key_scale(piv, fr, (1.0 + 0.010 * breath, 1.0 + 0.010 * breath, 1.0 - 0.012 * breath))


EXTRA_BUILDERS = {
    "sci_circuit_lab": build_sci_circuit_lab,
    "sci_solar_orrery": build_sci_solar_orrery,
    "sci_molecule_bond": build_sci_molecule_bond,
    "sci_optics_prism": build_sci_optics_prism,
    "biz_funnel_flow": build_biz_funnel_flow,
    "biz_compound_tower": build_biz_compound_tower,
    "biz_radar_matrix": build_biz_radar_matrix,
    "biz_supply_hub": build_biz_supply_hub,
    "glb_showcase": build_glb_showcase,
    "cartoon_office": build_cartoon_office,
}
