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
)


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
}
