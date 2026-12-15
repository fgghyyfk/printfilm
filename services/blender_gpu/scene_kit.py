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
    "office_warm": ("#1c3e59", "#20425c", "#38bdf8", "#38bdf8", "#fb923c", "#facc15"),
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


def make_plush_fur_mat(name: str, color_hex: str, *, roughness=0.68, sss=0.38, sheen=0.88, bump_scale=42.0):
    """皮克斯/盲盒级软陶微绒材质：Random Walk SSS 次表面散射 + 高绒面 Sheen 边缘柔光 + 程序化微绒凹凸。"""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    rgba = hex_to_rgba(color_hex)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.055
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen
        if "Sheen Roughness" in bsdf.inputs:
            bsdf.inputs["Sheen Roughness"].default_value = 0.55
        if "Sheen Tint" in bsdf.inputs:
            bsdf.inputs["Sheen Tint"].default_value = (1.0, 0.96, 0.88, 1.0)

    # 细腻 3D 绒毛微颗粒凹凸（Cycles 光追下产生真实的毛绒漫反射质感）
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = bump_scale
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.72
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.008
    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _enable_cycles_gpu(scene, samples: int) -> None:
    """启用 Blender 4.5 Cycles GPU 光线追踪 + OpenImageDenoise AI 降噪（优先 OptiX，开启 Persistent Data 帧间显存常驻加速）。"""
    scene.render.engine = "CYCLES"
    eff_samples = max(16, min(128, int(samples or 32)))
    scene.cycles.samples = eff_samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035 if eff_samples <= 36 else 0.025
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.render.use_persistent_data = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = backend
                prefs.get_devices()
                gpu_devs = [d for d in prefs.devices if d.type == backend]
                if gpu_devs:
                    for d in prefs.devices:
                        d.use = d.type == backend
                    scene.cycles.device = "GPU"
                    return
            except Exception:
                continue
    except Exception:
        pass
    scene.cycles.device = "CPU"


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
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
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


def setup_studio(
    width: int,
    height: int,
    fps: int,
    samples: int,
    scene_spec: dict,
    total_frames: int,
    *,
    render_engine: str = "eevee",
) -> dict:
    """初始化 AgX 影棚舞台、三点柔光与动态摇移摄像机（支持 EEVEE Next 快速精渲与 Cycles GPU 光追漫剧档）。"""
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
    scene.view_settings.exposure = 0.16

    use_cycles = str(render_engine or scene_spec.get("quality") or "eevee").lower() == "cycles"
    if use_cycles:
        _enable_cycles_gpu(scene, max(16, samples))
    else:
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
    is_office = str(scene_spec.get("base") or "") == "cartoon_office"

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hex_to_rgba(bg_hex)
    bg.inputs["Strength"].default_value = 0.85 if is_light else (0.55 if is_office else 0.72)

    floor_mat = make_pbr_mat("FloorMat", floor_hex, roughness=0.48 if is_office else 0.42, metallic=0.0, coat=0.14 if is_office else 0.22, sss=0.0)
    bpy.ops.mesh.primitive_plane_add(size=50.0, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(floor_mat)

    if not is_office:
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

    add_light("KeyLight", (4.5, -5.8, 6.4), (0, 0, 1.3), 1050 if is_light else 1250, 4.0, "#fff2dc")
    add_light("FillLight", (-5.5, -3.5, 4.2), (0, 0, 1.3), 380 if is_office else 420, 5.2, "#a8dbff")
    add_light("RimLight", (0.4, 5.4, 4.6), (0, 0, 1.5), 680 if use_cycles else 520, 3.2, "#ffd580")

    if is_office:
        # 午后暖金色百叶窗斜射阳光（在后墙、桌面与角色绒毛边缘拉出电影级光影层次）
        sun_d = bpy.data.lights.new("AfternoonSun", type="SUN")
        sun_d.energy = 3.2 if use_cycles else 2.2
        sun_d.angle = math.radians(3.5)
        sun_d.color = hex_to_rgba("#ffe4b5")[:3]
        sun_o = bpy.data.objects.new("AfternoonSun", sun_d)
        scene.collection.objects.link(sun_o)
        sun_o.location = (-3.5, 5.5, 5.2)
        sun_o.rotation_euler = (Vector((0.8, -0.5, 0.8)) - sun_o.location).to_track_quat("-Z", "Y").to_euler()

    portrait = height > width
    cam_data = bpy.data.cameras.new("MainCam")
    cam_data.lens = (40.0 if is_office else 42.0) if portrait else (48.0 if is_office else (54.0 if use_cycles else 45.0))
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.4 if is_office else (2.0 if use_cycles else 4.5)
    cam_obj = bpy.data.objects.new("MainCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    target_pt = Vector((0.0, 0.38 if is_office else 0.0, (1.42 if portrait else 1.28) if is_office else (1.55 if portrait else 1.48)))
    base_dist = (6.65 if portrait else 7.3) if is_office else (11.8 if portrait else 8.8)
    base_z = (1.94 if portrait else 2.20) if is_office else (3.55 if portrait else 3.0)

    cfg = scene_spec.get("config") or {}
    cam_mode = str(cfg.get("cameraMode") or "wide")
    focus_x = 0.0
    actors = cfg.get("actors") or []
    sp_key = str(cfg.get("activeSpeaker") or "")
    n_act = min(4, len(actors))
    for idx, act in enumerate(actors[:4]):
        if not isinstance(act, dict):
            continue
        if sp_key and (str(idx) == sp_key or str(act.get("id") or "") == sp_key or str(act.get("name") or "") == sp_key):
            if n_act >= 3:
                if portrait:
                    xs = (-1.08, -0.37, 0.37, 1.08) if n_act == 4 else (-0.84, 0.0, 0.84)
                else:
                    xs = (-1.68, -0.56, 0.56, 1.68) if n_act == 4 else (-1.36, 0.0, 1.36)
                focus_x = xs[idx]
            else:
                pos_h = act.get("position")
                lx, rx = (-0.58, 0.62) if portrait else (-0.84, 0.94)
                focus_x = lx if pos_h == "left" or (pos_h not in ("center", "right") and idx == 0) else (rx if pos_h == "right" or idx == 1 else 0.0)
            break

    if is_office and cam_mode == "speaker_closeup":
        target_pt = Vector((focus_x * 0.85, 0.72, 1.24 if portrait else 1.18))
        base_dist = 4.55 if portrait else 4.85
        base_z = 1.66 if portrait else 1.68
        cam_data.dof.aperture_fstop = 1.8
    elif is_office and cam_mode in ("ots_left", "ots_right"):
        # 电影级 45° 过肩正反打（竖屏下保留双人完整入画留白，不裁切耳廓与肩膀）
        side_sign = -1.0 if cam_mode == "ots_left" else 1.0
        target_pt = Vector((-side_sign * (0.06 if portrait else 0.55), 0.70, 1.28 if portrait else 1.24))
        base_dist = 5.15 if portrait else 5.2
        base_z = 1.56 if portrait else 1.58
        cam_data.lens = 40.0 if portrait else 52.0
        cam_data.dof.aperture_fstop = 1.8
    elif is_office and cam_mode == "low_angle_boss":
        # 低机位仰拍老板压迫感（竖屏下完整收入落日天际线窗、金奖杯与王总·CEO 铜牌）
        target_pt = Vector((focus_x * (0.14 if portrait else 0.55), 0.72, 1.56 if portrait else 1.44))
        base_dist = 6.30 if portrait else 5.45
        base_z = 1.18 if portrait else 1.02
        cam_data.lens = 38.0 if portrait else 42.0
        cam_data.dof.aperture_fstop = 2.0
    elif is_office and cam_mode == "dramatic_push":
        # 反转急推怼脸（前半平稳，后半急推进惊愕反应）
        target_pt = Vector((focus_x * (0.35 if portrait else 0.55), 0.76, 1.30 if portrait else 1.26))
        base_dist = 5.85 if portrait else 6.4
        base_z = 1.78 if portrait else 1.82
        cam_data.dof.aperture_fstop = 1.9
    elif is_office and cam_mode == "over_shoulder":
        target_pt = Vector((0.08 if portrait else 0.15, 0.55, 1.32 if portrait else 1.24))
        base_dist = 5.95 if portrait else 6.2
        base_z = 1.85 if portrait else 1.92

    cam_data.dof.focus_distance = (target_pt - Vector((focus_x * 0.4, -base_dist, base_z))).length

    has_shock = is_office and any(
        isinstance(a, dict) and str(a.get("expression") or "") == "shock"
        for a in (cfg.get("actors") or [])
    )
    for f in range(1, total_frames + 1, max(1, total_frames // 24)):
        t = (f - 1) / max(1, total_frames - 1)
        if is_office and cam_mode == "speaker_closeup":
            dist = base_dist - 0.55 * t
            ang = math.radians(-4.0 + 8.0 * t)
            loc = Vector((focus_x * 0.65 + math.sin(ang) * dist * 0.45, -dist, base_z - 0.08 * t))
        elif is_office and cam_mode in ("ots_left", "ots_right"):
            side_sign = -1.0 if cam_mode == "ots_left" else 1.0
            dist = base_dist - 0.42 * t
            ang = math.radians(side_sign * (26.0 - 4.0 * t))
            loc = Vector((math.sin(ang) * dist, -math.cos(ang) * dist, base_z - 0.05 * t))
        elif is_office and cam_mode == "low_angle_boss":
            dist = base_dist - 0.48 * t
            ang = math.radians(-10.0 + 16.0 * t)
            loc = Vector((focus_x * 0.35 + math.sin(ang) * dist * 0.6, -math.cos(ang) * dist, base_z + 0.06 * t))
        elif is_office and cam_mode == "dramatic_push":
            push = 1.0 / (1.0 + math.exp(-(t - 0.46) / 0.08))
            dist = base_dist - 1.85 * push
            ang = math.radians(-5.0 + 8.0 * t)
            loc = Vector((focus_x * 0.45 * push + math.sin(ang) * dist * 0.5, -math.cos(ang) * dist, base_z - 0.22 * push))
        elif is_office and cam_mode == "over_shoulder":
            dist = base_dist - 0.45 * t
            ang = math.radians(-14.0 + 22.0 * t)
            loc = Vector((math.sin(ang) * dist, -math.cos(ang) * dist, base_z - 0.10 * t))
        else:
            dist = base_dist - (0.48 * t if is_office else 0.0)
            ang = math.radians((-6.0 + 12.0 * math.sin(t * math.pi)) if is_office else (-11.0 + 22.0 * math.sin(t * math.pi)))
            loc = Vector((math.sin(ang) * dist, -math.cos(ang) * dist, base_z - 0.14 * t))
        # 惊跳反差包袱处加入轻微喜剧镜头微震（±3.5cm，提升喜感冲击力）
        if has_shock and total_frames > 12 and abs(t - 0.44) < 0.10:
            amp = 0.036 * (1.0 - abs(t - 0.44) / 0.10)
            loc.x += amp * math.sin(f * 2.4)
            loc.z += amp * math.cos(f * 3.1)
        cam_obj.location = loc
        cam_obj.rotation_euler = (target_pt - loc).to_track_quat("-Z", "Y").to_euler()
        cam_obj.keyframe_insert(data_path="location", frame=f)
        cam_obj.keyframe_insert(data_path="rotation_euler", frame=f)

    return {"primary": p_hex, "secondary": s_hex, "highlight": hi_hex, "ring": ring_hex, "is_light": is_light, "cycles": use_cycles}
