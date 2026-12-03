"""Blender 4.5 影棚基础工具库：主题色盘、PBR 材质、倒角几何体、3D 中文字体与三点柔光场景初始化。"""

from __future__ import annotations

import math
import os

import bpy
from mathutils import Vector

# 主题色盘：(世界背景, 舞台地面, 舞台光环, 主色, 辅色, 高亮色)
THEME_PALETTES: dict[str, tuple[str, str, str, str, str, str]] = {
    "math_chalkboard": ("#123b2c", "#174736", "#fbbf24", "#f97316", "#0ea5e9", "#facc15"),
    "math_notebook": ("#dce9f7", "#edf4fc", "#f59e0b", "#3b82f6", "#f97316", "#10b981"),
    "cyber_lab": ("#0b1426", "#111e38", "#22d3ee", "#38bdf8", "#a855f7", "#f59e0b"),
    "emerald_bio": ("#0c2620", "#12382f", "#34d399", "#10b981", "#22d3ee", "#fbbf24"),
    "neon_pk": ("#1c0d24", "#291436", "#ff2e63", "#ff2e63", "#22d3ee", "#ffe600"),
    "warm_studio": ("#2b1e16", "#3d2b20", "#fbbf24", "#f97316", "#f59e0b", "#38bdf8"),
    "clean_light": ("#e5edf5", "#f1f5f9", "#3b82f6", "#2563eb", "#0ea5e9", "#f59e0b"),
    "pastel_sky": ("#cfe8fc", "#e6f3fe", "#f59e0b", "#38bdf8", "#fb7185", "#fbbf24"),
    "candy_clay": ("#f7d9e8", "#fcebf4", "#ec4899", "#f472b6", "#38bdf8", "#facc15"),
    "sunny_meadow": ("#d6f2d8", "#eaf9eb", "#f59e0b", "#22c55e", "#f97316", "#38bdf8"),
    "science_obsidian": ("#061224", "#0c1f3a", "#38bdf8", "#38bdf8", "#f59e0b", "#a855f7"),
    "finance_gold": ("#14100a", "#1e160d", "#eab308", "#facc15", "#10b981", "#38bdf8"),
}

BLOCK_COLORS = ("#3b82f6", "#f97316", "#10b981", "#a855f7", "#ec4899", "#0ea5e9", "#eab308")


def load_cjk_font():
    """加载系统中文字体供 3D 立体公式使用。"""
    for path in (
        "C:/Windows/Fonts/msyhbd.ttc",
        "C:/Windows/Fonts/msyh.ttc",
        "C:/Windows/Fonts/simhei.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
    ):
        if os.path.exists(path):
            try:
                return bpy.data.fonts.load(path)
            except Exception:
                continue
    return None


def hex_to_rgba(hex_str: str) -> tuple[float, float, float, float]:
    h = (hex_str or "#38bdf8").lstrip("#")
    if len(h) != 6:
        h = "38bdf8"
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), 1.0)


def make_pbr_mat(name: str, color_hex: str, *, roughness=0.35, metallic=0.0, coat=0.45, sss=0.16, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    rgba = hex_to_rgba(color_hex)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.2
    if "Subsurface Weight" in bsdf.inputs and sss > 0:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.04
    if emission > 0 and "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def add_bevel(obj, width=0.04, segments=3):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    return obj


def create_box(name, size, loc, mat, bevel=0.04, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        add_bevel(obj, width=min(bevel, min(size) * 0.28), segments=3)
    else:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_cyl(name, radius, depth, loc, mat, verts=40, bevel=0.015, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=min(bevel, radius * 0.25, depth * 0.25), segments=3)
    else:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_sphere(name, radius, loc, mat, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=18, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_text_3d(name: str, body: str, size: float, loc, mat, *, font=None, extrude=0.016, parent=None):
    curve = bpy.data.curves.new(name=f"{name}_Curve", type="FONT")
    curve.body = str(body or "")[:36]
    curve.size = size
    curve.extrude = extrude
    curve.bevel_depth = extrude * 0.2
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    if font is not None:
        curve.font = font
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (math.radians(90), 0, 0)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def key_loc(obj, frame: int, loc):
    obj.location = loc
    obj.keyframe_insert(data_path="location", frame=frame)


def key_rot(obj, frame: int, rot):
    obj.rotation_euler = rot
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def key_scale(obj, frame: int, sc):
    obj.scale = sc
    obj.keyframe_insert(data_path="scale", frame=frame)


def add_floating_banner(text: str, y_z: tuple[float, float], mat, font, total_frames: int):
    if not text:
        return
    obj = create_text_3d("FormulaBanner", text, 0.42, (0.0, y_z[0], y_z[1]), mat, font=font, extrude=0.02)
    key_scale(obj, 1, (0.01, 0.01, 0.01))
    key_scale(obj, max(2, int(total_frames * 0.14)), (1.0, 1.0, 1.0))


def setup_studio(width: int, height: int, fps: int, samples: int, scene_spec: dict, total_frames: int) -> dict:
    """初始化 AgX + EEVEE Next 影棚舞台、三点柔光与动态摇移摄像机。"""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.frame_start = 1
    scene.frame_end = total_frames

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = 0.18

    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = max(12, samples)
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True
    if hasattr(scene.eevee, "use_shadows"):
        scene.eevee.use_shadows = True

    theme_id = str(scene_spec.get("theme") or "math_chalkboard")
    bg_hex, floor_hex, ring_hex, p_hex, s_hex, hi_hex = THEME_PALETTES.get(
        theme_id, THEME_PALETTES["math_chalkboard"]
    )
    is_light = theme_id in {"math_notebook", "clean_light", "pastel_sky", "candy_clay", "sunny_meadow"}

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hex_to_rgba(bg_hex)
    bg.inputs["Strength"].default_value = 0.85 if is_light else 0.72

    floor_mat = make_pbr_mat("FloorMat", floor_hex, roughness=0.42, metallic=0.0, coat=0.22, sss=0.0)
    bpy.ops.mesh.primitive_plane_add(size=50.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(floor_mat)

    ring_mat = make_pbr_mat("StageRing", ring_hex, roughness=0.25, metallic=0.5, emission=0.75)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=3.55, minor_radius=0.026, major_segments=96, minor_segments=14, location=(0, 0, 0.015)
    )
    bpy.context.active_object.data.materials.append(ring_mat)

    def add_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_to_rgba(color_hex)[:3]
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    add_light("KeyLight", (4.5, -5.8, 6.4), (0, 0, 1.3), 1050 if is_light else 1150, 4.2, "#fff5e6")
    add_light("FillLight", (-5.5, -3.5, 4.2), (0, 0, 1.3), 420, 5.2, "#cce8ff")
    add_light("RimLight", (0.2, 5.6, 4.8), (0, 0, 1.5), 520, 3.6, "#fde68a")

    portrait = height > width
    cam_data = bpy.data.cameras.new("MainCam")
    cam_data.lens = 36.0 if portrait else 45.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 4.5
    cam_obj = bpy.data.objects.new("MainCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    target_pt = Vector((0.0, 0.0, 1.55 if portrait else 1.48))
    base_dist = 11.8 if portrait else 8.8
    base_z = 3.55 if portrait else 3.0
    cam_data.dof.focus_distance = base_dist

    for f in range(1, total_frames + 1, max(1, total_frames // 24)):
        t = (f - 1) / max(1, total_frames - 1)
        ang = math.radians(-11.0 + 22.0 * math.sin(t * math.pi))
        loc = Vector((math.sin(ang) * base_dist, -math.cos(ang) * base_dist, base_z - 0.25 * t))
        cam_obj.location = loc
        cam_obj.rotation_euler = (target_pt - loc).to_track_quat("-Z", "Y").to_euler()
        cam_obj.keyframe_insert(data_path="location", frame=f)
        cam_obj.keyframe_insert(data_path="rotation_euler", frame=f)

    return {"primary": p_hex, "secondary": s_hex, "highlight": hi_hex, "ring": ring_hex, "is_light": is_light}
