"""Blender 4.5 自动骨骼绑定、唇形发声驱动与皮克斯微绒材质增强管线（路线 B 核心引擎）。

将 Hunyuan3D-2 生成的静态全彩 2K PBR `.glb` 角色自动升级为可演戏的 3D 动画角色：
1. enhance_plush_glb_material()：在原 2K PBR 贴图上注入 Sheen 绒面边缘光 + 次表面散射 + 细腻微绒凹凸；
2. rig_chibi_glb()：按角色几何边界自动构建 5 骨 Q 版层级骨骼（Root/Torso/Head/Arm_L/Arm_R）并写入平滑体积归一化蒙皮权重 + 下颌张嘴变形键（TalkJaw）+ 精准贴面 3D 说话张嘴腔体；
3. animate_rigged_actor()：按真实配音包络（speechEnvelope）与剧情动作（point/celebrate/shock/slump/typing/idle）及视线朝向（lookAt）驱动独立转头、挥手、张嘴对口型与惊愕张嘴。
"""

from __future__ import annotations

import math
from typing import Any

import bpy
from mathutils import Vector

from scene_kit import key_loc, key_rot, key_scale, make_pbr_mat

# 4 大主力角色的人体工程归一化地标（u∈[-1,1], w∈[0,1]，经 1080p 实拍校准至鼻下真实嘴位）
ARCHETYPE_LANDMARKS: dict[str, dict[str, float]] = {
    "tangerine_hippo": {
        "neck_w": 0.46,
        "arm_w_lo": 0.22,
        "arm_w_hi": 0.50,
        "arm_u": 0.48,
        "mouth_w": 0.43,
        "mouth_scale": 0.044,
        "mouth_z_drop": 0.028,
    },
    "boss_bear": {
        "neck_w": 0.56,
        "arm_w_lo": 0.25,
        "arm_w_hi": 0.56,
        "arm_u": 0.49,
        "mouth_w": 0.605,
        "mouth_scale": 0.034,
        "mouth_z_drop": 0.022,
    },
    "colleague_cat": {
        "neck_w": 0.50,
        "arm_w_lo": 0.22,
        "arm_w_hi": 0.52,
        "arm_u": 0.48,
        "mouth_w": 0.545,
        "mouth_scale": 0.032,
        "mouth_z_drop": 0.020,
    },
    "intern_bunny": {
        "neck_w": 0.43,
        "arm_w_lo": 0.18,
        "arm_w_hi": 0.45,
        "arm_u": 0.47,
        "mouth_w": 0.475,
        "mouth_scale": 0.026,
        "mouth_z_drop": 0.018,
    },
}


def _sigmoid(x: float) -> float:
    x = max(-18.0, min(18.0, x))
    return 1.0 / (1.0 + math.exp(-x))


def enhance_plush_glb_material(mesh_objs: list[Any], *, fur_strength: float = 0.075) -> None:
    """保留 Hunyuan3D-2 的 2K 全彩 PBR 贴图，同时注入皮克斯毛绒 Sheen 边缘光、柔和 SSS 与微粒凹凸。"""
    seen: set[int] = set()
    for obj in mesh_objs:
        if obj.type != "MESH" or not obj.data:
            continue
        for mat in obj.data.materials:
            if mat is None or id(mat) in seen or not mat.use_nodes or not mat.node_tree:
                continue
            seen.add(id(mat))
            nt = mat.node_tree
            bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf is None:
                continue
            if "Roughness" in bsdf.inputs and not bsdf.inputs["Roughness"].is_linked:
                bsdf.inputs["Roughness"].default_value = 0.88
            if "Specular IOR Level" in bsdf.inputs:
                bsdf.inputs["Specular IOR Level"].default_value = 0.12
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.0
            if "Sheen Weight" in bsdf.inputs:
                bsdf.inputs["Sheen Weight"].default_value = 0.48
            if "Sheen Roughness" in bsdf.inputs:
                bsdf.inputs["Sheen Roughness"].default_value = 0.62
            if "Sheen Tint" in bsdf.inputs:
                bsdf.inputs["Sheen Tint"].default_value = (1.0, 0.96, 0.90, 1.0)
            if "Subsurface Weight" in bsdf.inputs:
                bsdf.inputs["Subsurface Weight"].default_value = 0.10
            if "Subsurface Scale" in bsdf.inputs:
                bsdf.inputs["Subsurface Scale"].default_value = 0.022
            # 仅在未接入法线贴图时注入细腻绒毛微粒凹凸
            if "Normal" in bsdf.inputs and not bsdf.inputs["Normal"].is_linked:
                tc = nt.nodes.new("ShaderNodeTexCoord")
                noise = nt.nodes.new("ShaderNodeTexNoise")
                noise.inputs["Scale"].default_value = 145.0
                noise.inputs["Detail"].default_value = 8.0
                noise.inputs["Roughness"].default_value = 0.72
                bump = nt.nodes.new("ShaderNodeBump")
                bump.inputs["Strength"].default_value = fur_strength
                bump.inputs["Distance"].default_value = 0.004
                nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
                nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
                nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def _build_articulated_mouth(
    name_prefix: str,
    mouth_loc: Vector,
    mouth_scale: float,
    parent_arm: Any,
    bone_name: str = "Head",
) -> Any:
    """在角色嘴部表面精准挂载 3D 卡通张嘴腔体（深梅红口腔 + 粉嫩小舌头），静默时缩至 0 完全隐藏，开口时随声波张合。"""
    mouth_piv = bpy.data.objects.new(f"{name_prefix}_MouthPiv", None)
    bpy.context.scene.collection.objects.link(mouth_piv)
    mouth_piv.parent = parent_arm
    mouth_piv.parent_type = "BONE"
    mouth_piv.parent_bone = bone_name
    # 将世界空间 mouth_loc 换算到 Head 骨骼尾部局部空间
    head_bone = parent_arm.data.bones[bone_name]
    bone_mat = parent_arm.matrix_world @ head_bone.matrix_local
    tail_mat = bone_mat.copy()
    tail_mat.translation = parent_arm.matrix_world @ head_bone.tail_local
    mouth_piv.matrix_parent_inverse = tail_mat.inverted()
    mouth_piv.location = mouth_loc

    cav_mat = make_pbr_mat(f"{name_prefix}_MouthCav", "#380d16", roughness=0.72, coat=0.0, sss=0.02)
    tongue_mat = make_pbr_mat(f"{name_prefix}_Tongue", "#e86a92", roughness=0.55, coat=0.1, sss=0.15)

    # 精致扁宽微笑张嘴腔体（无厚唇环，严密贴合鼻下嘴角）
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=mouth_scale, location=(0, 0, 0))
    cav = bpy.context.active_object
    cav.name = f"{name_prefix}_MouthCavMesh"
    cav.scale = (1.38, 0.24, 0.78)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    cav.data.materials.append(cav_mat)
    cav.parent = mouth_piv

    # 口腔底部柔和粉舌
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=mouth_scale * 0.52, location=(0, -mouth_scale * 0.12, -mouth_scale * 0.24))
    tongue = bpy.context.active_object
    tongue.name = f"{name_prefix}_TongueMesh"
    tongue.scale = (1.20, 0.26, 0.42)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    tongue.data.materials.append(tongue_mat)
    tongue.parent = mouth_piv

    mouth_piv.scale = (0.001, 0.001, 0.001)
    return mouth_piv


def rig_chibi_glb(
    imported_meshes: list[Any],
    wrapper: Any,
    piv: Any,
    arch: str,
    idx: int,
) -> dict[str, Any]:
    """为已贴地归一化好的 GLB 角色自动生成 5 骨 Q 版骨骼、平滑体积蒙皮、下颌变形键与 3D 说话嘴型。"""
    lm = ARCHETYPE_LANDMARKS.get(arch, ARCHETYPE_LANDMARKS["boss_bear"])
    bpy.context.view_layer.update()

    # 1. 计算已归一化网格在 piv 局部空间下的精确包围盒（原点在脚底中心）
    inv_piv = piv.matrix_world.inverted()
    pts = [inv_piv @ (o.matrix_world @ Vector(c)) for o in imported_meshes for c in o.bound_box]
    min_x = min(p.x for p in pts)
    max_x = max(p.x for p in pts)
    min_y = min(p.y for p in pts)
    max_y = max(p.y for p in pts)
    min_z = min(p.z for p in pts)
    max_z = max(p.z for p in pts)
    W = max(max_x - min_x, 0.2)
    D = max(max_y - min_y, 0.2)
    H = max(max_z - min_z, 0.2)
    cx = (min_x + max_x) * 0.5
    cy = (min_y + max_y) * 0.5

    # 2. 创建 5 骨 Q 版骨骼（Root -> Torso -> Head / Arm_L / Arm_R）
    arm_data = bpy.data.armatures.new(f"ChibiRig_{idx}")
    arm_obj = bpy.data.objects.new(f"ChibiRig_{idx}", arm_data)
    bpy.context.scene.collection.objects.link(arm_obj)
    arm_obj.parent = piv
    arm_obj.location = (0, 0, 0)

    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    b_root = eb.new("Root")
    b_root.head = (cx, cy, min_z)
    b_root.tail = (cx, cy, min_z + H * 0.16)

    neck_z = min_z + H * lm["neck_w"]
    b_torso = eb.new("Torso")
    b_torso.head = (cx, cy, min_z + H * 0.16)
    b_torso.tail = (cx, cy, neck_z)
    b_torso.parent = b_root

    b_head = eb.new("Head")
    b_head.head = (cx, cy, neck_z)
    b_head.tail = (cx, cy, min_z + H * 0.92)
    b_head.parent = b_torso

    sh_z = min_z + H * (lm["arm_w_hi"] - 0.04)
    sh_x = W * 0.5 * lm["arm_u"]
    b_arm_l = eb.new("Arm_L")
    b_arm_l.head = (cx - sh_x * 0.72, cy, sh_z)
    b_arm_l.tail = (cx - W * 0.48, cy, min_z + H * lm["arm_w_lo"])
    b_arm_l.parent = b_torso

    b_arm_r = eb.new("Arm_R")
    b_arm_r.head = (cx + sh_x * 0.72, cy, sh_z)
    b_arm_r.tail = (cx + W * 0.48, cy, min_z + H * lm["arm_w_lo"])
    b_arm_r.parent = b_torso

    bpy.ops.object.mode_set(mode="OBJECT")

    # 3. 为每个网格写入平滑归一化体积蒙皮权重 + TalkJaw 下颌张嘴 Shape Key，并挂载 Armature 修改器
    mouth_z = min_z + H * lm["mouth_w"]
    mouth_front_y = min_y
    best_mouth_pt = Vector((cx, min_y, mouth_z))
    best_mouth_y = 1e9

    for mobj in imported_meshes:
        if mobj.type != "MESH" or not mobj.data:
            continue
        for bname in ("Root", "Torso", "Head", "Arm_L", "Arm_R"):
            if bname not in mobj.vertex_groups:
                mobj.vertex_groups.new(name=bname)
        vg_root = mobj.vertex_groups["Root"]
        vg_torso = mobj.vertex_groups["Torso"]
        vg_head = mobj.vertex_groups["Head"]
        vg_arml = mobj.vertex_groups["Arm_L"]
        vg_armr = mobj.vertex_groups["Arm_R"]

        # 创建基础形态键 + TalkJaw 下颌张嘴形态键
        if mobj.data.shape_keys is None:
            mobj.shape_key_add(name="Basis", from_mix=False)
        sk_jaw = mobj.shape_key_add(name="TalkJaw", from_mix=False)
        sk_jaw.value = 0.0

        to_piv = inv_piv @ mobj.matrix_world
        from_piv = to_piv.inverted()
        m_drop = H * lm["mouth_z_drop"]

        for vi, v in enumerate(mobj.data.vertices):
            p = to_piv @ v.co
            u = (p.x - cx) / (W * 0.5)
            w = (p.z - min_z) / H
            v_front = (p.y - min_y) / D

            # 捕捉角色嘴部最前方表面真实坐标（供 3D 说话张嘴腔体精准贴面）
            if abs(u) < 0.08 and abs(w - lm["mouth_w"]) < 0.035 and p.y < best_mouth_y:
                best_mouth_y = p.y
                best_mouth_pt = p.copy()

            # 柔和体积骨骼权重分配（放宽肩颈过渡区间，确保挥手/转头丝滑零折痕）
            w_head = _sigmoid((w - lm["neck_w"]) / 0.065)
            w_upper = _sigmoid((w - 0.16) / 0.055)
            arm_band = _sigmoid((w - lm["arm_w_lo"]) / 0.055) * (1.0 - _sigmoid((w - lm["arm_w_hi"]) / 0.055))
            w_arml = _sigmoid((-u - lm["arm_u"]) / 0.13) * arm_band
            w_armr = _sigmoid((u - lm["arm_u"]) / 0.13) * arm_band
            w_arms = min(1.0, w_arml + w_armr)

            wt_head = w_head * (1.0 - w_arms * 0.85)
            wt_root = (1.0 - w_upper) * (1.0 - w_arms)
            wt_torso = max(0.0, 1.0 - wt_head - wt_root - w_arml - w_armr)
            total_w = wt_root + wt_torso + wt_head + w_arml + w_armr + 1e-6

            if wt_root > 0.005:
                vg_root.add([vi], wt_root / total_w, "REPLACE")
            if wt_torso > 0.005:
                vg_torso.add([vi], wt_torso / total_w, "REPLACE")
            if wt_head > 0.005:
                vg_head.add([vi], wt_head / total_w, "REPLACE")
            if w_arml > 0.005:
                vg_arml.add([vi], w_arml / total_w, "REPLACE")
            if w_armr > 0.005:
                vg_armr.add([vi], w_armr / total_w, "REPLACE")

            # 下颌/嘴部局部高斯平滑位移（发声时下巴轻微下沉张开）
            if v_front < 0.42:
                du = u / 0.26
                dw = (w - (lm["mouth_w"] - 0.02)) / 0.075
                dv = v_front / 0.30
                fall = math.exp(-0.5 * (du * du + dw * dw + dv * dv))
                if fall > 0.02:
                    p_disp = p + Vector((0.0, -D * 0.015 * fall, -m_drop * fall))
                    sk_jaw.data[vi].co = from_piv @ p_disp

        mod = mobj.modifiers.new(name="ChibiArmature", type="ARMATURE")
        mod.object = arm_obj
        mod.use_vertex_groups = True

    # 4. 在嘴部最前表面挂载 3D 卡通说话嘴型（向镜前微偏 1.2cm 确保零穿插）
    bpy.context.view_layer.update()
    mouth_world = piv.matrix_world @ Vector((cx, best_mouth_pt.y - 0.012, best_mouth_pt.z))
    mouth_piv = _build_articulated_mouth(
        f"Actor_{idx}", mouth_world, H * lm["mouth_scale"], arm_obj, bone_name="Head"
    )

    enhance_plush_glb_material(imported_meshes)
    return {
        "armature": arm_obj,
        "mouth": mouth_piv,
        "meshes": imported_meshes,
        "height": H,
        "width": W,
    }


def animate_rigged_actor(
    rig: dict[str, Any],
    *,
    total_frames: int,
    is_speaking: bool,
    expr: str,
    action: str,
    look_yaw_deg: float,
    speech_env: list[float],
    idx: int,
) -> None:
    """用骨骼姿态 + 下颌 Shape Key + 3D 说话嘴型驱动真实角色表演（挥手/转头/张嘴说话/惊愕大张嘴）。"""
    arm = rig["armature"]
    mouth = rig["mouth"]
    meshes = rig["meshes"]
    pb = arm.pose.bones
    pb_torso = pb["Torso"]
    pb_head = pb["Head"]
    pb_arml = pb["Arm_L"]
    pb_armr = pb["Arm_R"]
    for b in (pb_torso, pb_head, pb_arml, pb_armr):
        b.rotation_mode = "XYZ"

    f_end = max(3, total_frames)
    step = max(2, total_frames // 24) if speech_env else max(3, total_frames // 16)
    frames_list = list(range(1, max(2, total_frames), step))
    if frames_list[-1] != total_frames:
        frames_list.append(f_end)

    look_rad = math.radians(look_yaw_deg)

    for k, fr in enumerate(frames_list):
        t = (fr - 1) / max(1, f_end - 1)

        # 计算当前帧发声强度 amp ∈ [0, 1]
        if is_speaking:
            if speech_env:
                ei = min(len(speech_env) - 1, int(round(t * (len(speech_env) - 1))))
                amp = max(0.0, (speech_env[ei] - 0.08) / 0.92)
            else:
                # 模拟自然分句说话节奏（句中有停顿）
                clause = 0.0 if (0.42 < t < 0.52 or t < 0.06 or t > 0.93) else 1.0
                amp = clause * (0.35 + 0.65 * abs(math.sin(t * math.pi * 11.0)))
        else:
            amp = 0.0

        # 惊跳包袱窗口（t ≈ 0.44）
        shock_pulse = math.exp(-((t - 0.44) / 0.11) ** 2) if expr == "shock" else 0.0

        # 1. 嘴部张合（3D 嘴腔缩放 + 下颌 TalkJaw Shape Key）
        if is_speaking and amp > 0.12:
            m_open_z = 0.25 + 0.85 * amp
            m_open_x = 0.72 + 0.35 * math.sin(k * 1.9) * amp
            key_scale(mouth, fr, (m_open_x, 0.9, m_open_z))
            jaw_val = min(1.0, amp * 0.95)
        elif expr == "shock" and shock_pulse > 0.25:
            # 惊呆瞬间张大「O」字嘴！
            key_scale(mouth, fr, (0.78 * shock_pulse, 0.95, 1.15 * shock_pulse))
            jaw_val = min(1.0, shock_pulse * 0.9)
        else:
            key_scale(mouth, fr, (0.001, 0.001, 0.001))
            jaw_val = 0.0

        for mobj in meshes:
            if mobj.data and mobj.data.shape_keys and "TalkJaw" in mobj.data.shape_keys.key_blocks:
                kb = mobj.data.shape_keys.key_blocks["TalkJaw"]
                kb.value = jaw_val
                kb.keyframe_insert(data_path="value", frame=fr)

        # 2. 躯干骨骼：发声前倾 / 翻白眼后仰 / 惊跳后缩
        breath = math.sin(t * math.pi * 3.0 + idx * 1.3)
        t_pitch = math.radians(5.5 * amp - 6.0 * shock_pulse - (5.0 * math.sin(t * math.pi) if expr == "eye_roll" else 0.0))
        t_roll = math.radians(3.5 * math.sin(t * math.pi * 3.2 + idx) * (0.4 + amp))
        pb_torso.rotation_euler = (t_pitch, t_roll, math.radians(2.5 * breath))
        pb_torso.keyframe_insert(data_path="rotation_euler", frame=fr)

        # 3. 头部骨骼：独立转头看对话对象 + 说话点头强调 + 翻白眼歪头
        if is_speaking:
            # 说话时先看向对手，爆梗重音时转向镜头
            head_yaw = look_rad * (0.75 - 0.55 * amp) + math.radians(7.0 * math.sin(t * math.pi * 3.5))
            head_pitch = math.radians(-4.0 + 10.5 * amp * math.sin(k * 1.4))
            head_roll = math.radians(6.5 * amp * math.sin(t * math.pi * 4.0 + idx))
        else:
            head_yaw = look_rad + math.radians(4.5 * math.sin(t * math.pi * 1.8 + idx))
            head_pitch = math.radians(-11.0 * shock_pulse + (4.5 * math.sin(t * math.pi) if expr == "eye_roll" else 2.5 * breath))
            head_roll = math.radians((8.5 if expr == "eye_roll" else 3.5) * math.sin(t * math.pi * 2.2 + idx))
        pb_head.rotation_euler = (head_pitch, head_roll, head_yaw)
        pb_head.keyframe_insert(data_path="rotation_euler", frame=fr)

        # 4. 左右手臂骨骼：Q 版短手自然克制摆幅（零腋下折痕）
        l_rot = [0.0, 0.0, 0.0]
        r_rot = [0.0, 0.0, 0.0]
        if expr == "shock":
            l_rot = [math.radians(-10 * shock_pulse), math.radians(-26 * shock_pulse), 0.0]
            r_rot = [math.radians(-10 * shock_pulse), math.radians(26 * shock_pulse), 0.0]
        elif action == "celebrate":
            wave = math.sin(t * math.pi * 8.0)
            l_rot = [math.radians(-14), math.radians(-28 - 8 * wave), 0.0]
            r_rot = [math.radians(-14), math.radians(28 + 8 * wave), 0.0]
        elif action == "point" or (is_speaking and action not in ("slump", "typing")):
            gest = 0.35 + 0.65 * (amp if is_speaking else abs(math.sin(t * math.pi * 4.0)))
            r_rot = [math.radians(-20 * gest), math.radians(22 * gest), math.radians(-8 * gest)]
            l_rot = [math.radians(-8 * gest), math.radians(-10 * gest), 0.0]
        elif action == "typing":
            tap = math.sin(t * math.pi * 16.0)
            l_rot = [math.radians(-18 + 6 * tap), math.radians(-6), math.radians(10)]
            r_rot = [math.radians(-18 - 6 * tap), math.radians(6), math.radians(-10)]
        else:
            sw = math.sin(t * math.pi * 2.5 + idx)
            l_rot = [math.radians(-6 + 4 * sw), math.radians(-6 - 4 * sw), 0.0]
            r_rot = [math.radians(-6 - 4 * sw), math.radians(6 + 4 * sw), 0.0]

        pb_arml.rotation_euler = tuple(l_rot)
        pb_armr.rotation_euler = tuple(r_rot)
        pb_arml.keyframe_insert(data_path="rotation_euler", frame=fr)
        pb_armr.keyframe_insert(data_path="rotation_euler", frame=fr)
