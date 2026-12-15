"""在 Blender 4.5 中精雕并导出 4 套多部件 PBR  official .glb 资产及展台封面图。"""

from __future__ import annotations

import argparse
import math
import os
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scene_kit import create_box, create_cyl, create_sphere, make_pbr_mat, setup_studio  # noqa: E402


def reset_empty():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export_glb(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_yup=True,
    )
    print(f"BUILT_GLB {path.name}: {path.stat().st_size}B", flush=True)


def build_luxury_serum_bottle():
    """多部件奢华琥珀精华瓶：玻璃瓶身 + 内胆精华液 + 鎏金颈环 + 滚花滴管盖 + 玻璃滴管。"""
    amber_glass = make_pbr_mat("AmberGlass", "#d97706", roughness=0.08, metallic=0.1, coat=1.0, sss=0.15)
    serum = make_pbr_mat("SerumLiquid", "#fbbf24", roughness=0.12, coat=0.8, emission=0.35)
    gold = make_pbr_mat("BrushedGold", "#eab308", roughness=0.18, metallic=0.95, coat=0.5, sss=0.0)
    obsidian = make_pbr_mat("CapObsidian", "#1e293b", roughness=0.28, metallic=0.35, coat=0.7, sss=0.0)
    pipette = make_pbr_mat("GlassPipette", "#e0f2fe", roughness=0.06, metallic=0.05, coat=1.0, sss=0.0)
    label_mat = make_pbr_mat("SilkLabel", "#fef3c7", roughness=0.38, metallic=0.15, coat=0.3, sss=0.0)

    # 底部厚重玻璃底座
    create_cyl("Part_01_BaseGlass", 0.66, 0.22, (0, 0, 0.11), gold, verts=56, bevel=0.03)
    # 主瓶身
    create_cyl("Part_02_BottleBody", 0.64, 1.38, (0, 0, 0.90), amber_glass, verts=56, bevel=0.06)
    # 丝绸腰封标牌
    create_cyl("Part_03_LabelWrap", 0.655, 0.68, (0, 0, 0.92), label_mat, verts=56, bevel=0.01)
    # 内核精华光柱
    create_cyl("Part_04_SerumCore", 0.42, 0.96, (0, 0, 0.88), serum, verts=36, bevel=0.04)
    # 瓶肩收口
    create_cyl("Part_05_Shoulder", 0.56, 0.28, (0, 0, 1.72), amber_glass, verts=56, bevel=0.05)
    # 拉丝金颈环
    create_cyl("Part_06_GoldCollar", 0.34, 0.26, (0, 0, 1.98), gold, verts=48, bevel=0.02)
    # 滴管吸头底座 + 胶头
    create_cyl("Part_07_DropperCap", 0.28, 0.32, (0, 0, 2.28), obsidian, verts=48, bevel=0.03)
    create_sphere("Part_08_RubberBulb", 0.21, (0, 0, 2.55), obsidian)
    # 内部透明玻璃滴管（爆炸视图时显露）
    create_cyl("Part_09_PipetteTube", 0.06, 1.05, (0, 0, 1.28), pipette, verts=24, bevel=0.01)


def build_pro_camera_lens():
    """多部件旗舰长焦镜头：卡口金属环 + 红圈标识 + 滚花对焦环 + 多层镀膜镜片 + 遮光罩。"""
    matte = make_pbr_mat("MatteBarrel", "#1e293b", roughness=0.36, metallic=0.65, coat=0.25, sss=0.0)
    chrome = make_pbr_mat("ChromeMount", "#cbd5e1", roughness=0.14, metallic=0.95, coat=0.4, sss=0.0)
    red_ring = make_pbr_mat("ProRedRing", "#ef4444", roughness=0.22, metallic=0.5, emission=0.4)
    gold_ring = make_pbr_mat("FocusGold", "#f59e0b", roughness=0.24, metallic=0.88, coat=0.3, sss=0.0)
    coating_a = make_pbr_mat("OpticCyan", "#0ea5e9", roughness=0.05, metallic=0.2, coat=1.0, emission=0.32)
    coating_b = make_pbr_mat("OpticViolet", "#8b5cf6", roughness=0.05, metallic=0.2, coat=1.0, emission=0.28)

    # 沿 Z 轴直立构建，再整体微倾呈现镜头张力
    create_cyl("Part_01_RearMount", 0.56, 0.20, (0, 0, 0.14), chrome, verts=56, bevel=0.02)
    create_cyl("Part_02_RearBarrel", 0.62, 0.64, (0, 0, 0.56), matte, verts=56, bevel=0.03)
    create_cyl("Part_03_FocusRing", 0.68, 0.42, (0, 0, 1.10), matte, verts=48, bevel=0.04)
    create_cyl("Part_04_GoldAccent", 0.69, 0.08, (0, 0, 1.35), gold_ring, verts=56, bevel=0.01)
    create_cyl("Part_05_MidOptic", 0.50, 0.14, (0, 0, 1.56), coating_b, verts=48, bevel=0.03)
    create_cyl("Part_06_FrontBarrel", 0.74, 0.58, (0, 0, 1.72), matte, verts=56, bevel=0.04)
    create_cyl("Part_07_RedProRing", 0.76, 0.09, (0, 0, 2.02), red_ring, verts=56, bevel=0.015)
    create_sphere("Part_08_FrontLens", 0.58, (0, 0, 2.05), coating_a)
    bpy.context.active_object.scale = (1.0, 1.0, 0.28)
    bpy.ops.object.transform_apply(scale=True)
    create_cyl("Part_09_LensHood", 0.78, 0.42, (0, 0, 2.30), matte, verts=56, bevel=0.02)


def build_anatomic_heart():
    """多部件医学科普心脏模型：左右心室、心房、主动脉弓、肺动脉与上下腔静脉。"""
    myo_red = make_pbr_mat("Myocardium", "#dc2626", roughness=0.28, coat=0.75, sss=0.32)
    atrium_rose = make_pbr_mat("Atrium", "#e11d48", roughness=0.3, coat=0.65, sss=0.28)
    aorta_col = make_pbr_mat("Aorta", "#f97316", roughness=0.26, coat=0.7, sss=0.22)
    vein_blue = make_pbr_mat("VenaCava", "#2563eb", roughness=0.28, coat=0.7, sss=0.22)
    coronary = make_pbr_mat("Coronary", "#fbbf24", roughness=0.22, emission=0.45)

    # 左/右心室主腔体
    lv = create_sphere("Part_01_LeftVentricle", 0.76, (0.24, 0, 0.95), myo_red)
    lv.scale = (0.88, 0.82, 1.24)
    lv.rotation_euler = (0, math.radians(-16), 0)
    bpy.ops.object.transform_apply(scale=True, rotation=True)

    rv = create_sphere("Part_02_RightVentricle", 0.68, (-0.30, -0.10, 0.98), myo_red)
    rv.scale = (0.85, 0.78, 1.12)
    rv.rotation_euler = (0, math.radians(14), 0)
    bpy.ops.object.transform_apply(scale=True, rotation=True)

    # 左右心房
    create_sphere("Part_03_LeftAtrium", 0.46, (0.48, 0.14, 1.68), atrium_rose)
    create_sphere("Part_04_RightAtrium", 0.48, (-0.48, 0.05, 1.62), atrium_rose)

    # 主动脉弓（橙红弧管）
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.48, minor_radius=0.17, major_segments=48, minor_segments=20, location=(0.08, 0.04, 2.02)
    )
    arch = bpy.context.active_object
    arch.name = "Part_05_AorticArch"
    arch.rotation_euler = (math.radians(90), 0, math.radians(12))
    bpy.ops.object.shade_smooth()
    arch.data.materials.append(aorta_col)

    # 上腔静脉与肺动脉干（蓝色血管区分动静脉）
    create_cyl("Part_06_SuperiorVenaCava", 0.16, 0.88, (-0.54, 0.02, 2.12), vein_blue, verts=32, bevel=0.02)
    pulm = create_cyl("Part_07_PulmonaryArtery", 0.15, 0.82, (-0.08, -0.26, 1.92), vein_blue, verts=32, bevel=0.02)
    pulm.rotation_euler = (math.radians(18), math.radians(-26), 0)
    bpy.ops.object.transform_apply(rotation=True)

    # 冠状动脉高亮脉络环
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.68, minor_radius=0.04, major_segments=48, minor_segments=12, location=(0.0, -0.14, 1.38)
    )
    cor = bpy.context.active_object
    cor.name = "Part_08_CoronaryRing"
    cor.rotation_euler = (math.radians(72), math.radians(18), 0)
    cor.data.materials.append(coronary)


def build_brass_orrery_astrolabe():
    """多部件精密黄铜浑天仪：胡桃木底座 + 黄铜立柱 + 三层嵌套子午黄道环 + 发光恒星核。"""
    wood = make_pbr_mat("WalnutStand", "#7c4722", roughness=0.38, coat=0.45, sss=0.04)
    brass = make_pbr_mat("AntiqueBrass", "#d9a441", roughness=0.20, metallic=0.92, coat=0.4, sss=0.0)
    sun_glow = make_pbr_mat("CoreSun", "#facc15", roughness=0.15, metallic=0.3, emission=1.8)
    jade = make_pbr_mat("JadePlanet", "#06b6d4", roughness=0.18, coat=0.85, sss=0.2)
    ruby = make_pbr_mat("RubyPlanet", "#f43f5e", roughness=0.18, coat=0.85, sss=0.2)

    create_cyl("Part_01_WoodBase", 0.86, 0.22, (0, 0, 0.11), wood, verts=56, bevel=0.04)
    create_cyl("Part_02_BrassStem", 0.14, 0.65, (0, 0, 0.52), brass, verts=36, bevel=0.02)

    for idx, (r, rx, ry) in enumerate(((1.02, 90, 0), (0.86, 62, 35), (0.70, 28, -42))):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=r, minor_radius=0.042, major_segments=72, minor_segments=16, location=(0, 0, 1.62)
        )
        ring = bpy.context.active_object
        ring.name = f"Part_0{idx + 3}_BrassRing_{idx + 1}"
        ring.rotation_euler = (math.radians(rx), math.radians(ry), 0)
        bpy.ops.object.shade_smooth()
        ring.data.materials.append(brass)

    create_sphere("Part_06_SunCore", 0.26, (0, 0, 1.62), sun_glow)
    create_sphere("Part_07_InnerOrb", 0.13, (0.58, 0.22, 1.68), jade)
    create_sphere("Part_08_OuterOrb", 0.15, (-0.72, -0.26, 1.54), ruby)


def build_tangerine_hippo_chibi():
    """多部件 Q 版橘子兽角色精模（软陶绒面 SSS + 头顶歪戴小橘子 + 焦糖短裤 + 翻白眼大眼睛）。"""
    skin = make_pbr_mat("ChibiYellowClay", "#ffd257", roughness=0.58, coat=0.12, sss=0.36)
    muzzle_mat = make_pbr_mat("ChibiOrangeMuzzle", "#ff9d1a", roughness=0.54, coat=0.14, sss=0.32)
    shorts_mat = make_pbr_mat("ChibiShorts", "#d96b27", roughness=0.62, coat=0.08, sss=0.12)
    tangerine = make_pbr_mat("TopTangerine", "#ff6d14", roughness=0.38, coat=0.35, sss=0.28)
    leaf_mat = make_pbr_mat("TangerineLeaf", "#22c55e", roughness=0.45, coat=0.2, sss=0.18)
    sclera_mat = make_pbr_mat("EyeSclera", "#ffffff", roughness=0.08, coat=0.95, sss=0.05)
    pupil_mat = make_pbr_mat("EyePupil", "#2b1507", roughness=0.05, coat=1.0, sss=0.0)

    # 主体圆润胖身（底部腰臀 + 上部头身自然融合）
    belly = create_sphere("Part_01_BellyBody", 0.52, (0, 0, 0.56), skin)
    belly.scale = (1.02, 0.94, 0.96)
    bpy.ops.object.transform_apply(scale=True)

    head = create_sphere("Part_02_HeadDome", 0.45, (0, 0, 1.04), skin)
    head.scale = (1.04, 0.96, 1.0)
    bpy.ops.object.transform_apply(scale=True)

    # 暖橘色圆润大鼻吻
    snout = create_sphere("Part_03_OrangeMuzzle", 0.30, (0, -0.34, 0.86), muzzle_mat)
    snout.scale = (1.24, 0.68, 0.78)
    bpy.ops.object.transform_apply(scale=True)

    # 焦糖短裤 + 短脚
    shorts = create_cyl("Part_04_CaramelShorts", 0.50, 0.34, (0, 0, 0.32), shorts_mat, verts=48, bevel=0.08)
    shorts.scale = (1.02, 0.95, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    for idx, x in enumerate((-0.18, 0.18)):
        foot = create_sphere(f"Part_05_Foot_{idx + 1}", 0.12, (x, -0.04, 0.11), skin)
        foot.scale = (1.0, 1.22, 0.78)
        bpy.ops.object.transform_apply(scale=True)

    # 短胖双手
    for idx, x in enumerate((-0.48, 0.48)):
        arm = create_sphere(f"Part_06_Arm_{idx + 1}", 0.12, (x, -0.05, 0.62), skin)
        arm.scale = (0.76, 0.82, 1.48)
        arm.rotation_euler = (0, math.radians(-18 if x < 0 else 18), 0)
        bpy.ops.object.transform_apply(scale=True, rotation=True)

    # 小圆耳
    for idx, x in enumerate((-0.32, 0.32)):
        ear = create_sphere(f"Part_07_Ear_{idx + 1}", 0.085, (x, 0.02, 1.38), skin)
        ear.scale = (0.9, 0.72, 1.25)
        bpy.ops.object.transform_apply(scale=True)

    # 头顶歪戴小橘子 + 绿叶
    fruit = create_sphere("Part_08_TopTangerine", 0.21, (0.12, -0.02, 1.48), tangerine)
    fruit.scale = (1.16, 1.14, 0.72)
    fruit.rotation_euler = (0, math.radians(14), 0)
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    leaf = create_sphere("Part_09_TangerineLeaf", 0.06, (0.18, -0.02, 1.65), leaf_mat)
    leaf.scale = (1.35, 0.65, 0.32)
    bpy.ops.object.transform_apply(scale=True)

    # 翻白眼大眼睛（眼珠朝左上偏移，还原参考图经典神态）
    for idx, x in enumerate((-0.15, 0.16)):
        eye = create_sphere(f"Part_10_EyeSclera_{idx + 1}", 0.115, (x, -0.38, 1.08), sclera_mat)
        eye.scale = (0.95, 0.68, 1.05)
        bpy.ops.object.transform_apply(scale=True)
        create_sphere(f"Part_11_EyePupil_{idx + 1}", 0.062, (x - 0.032, -0.45, 1.125), pupil_mat)


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--out-dir", required=True)
    p.add_argument("--thumb", default="")
    args = p.parse_args(argv)
    out_dir = Path(args.out_dir)

    assets = [
        ("luxury_serum_bottle.glb", build_luxury_serum_bottle),
        ("pro_camera_lens.glb", build_pro_camera_lens),
        ("anatomic_heart.glb", build_anatomic_heart),
        ("brass_orrery_astrolabe.glb", build_brass_orrery_astrolabe),
        ("tangerine_hippo_chibi.glb", build_tangerine_hippo_chibi),
    ]
    for fname, fn in assets:
        reset_empty()
        fn()
        export_glb(out_dir / fname)

    if args.thumb:
        setup_studio(960, 540, 24, 24, {"theme": "finance_gold"}, 24)
        build_brass_orrery_astrolabe()
        sc = bpy.context.scene
        sc.frame_set(12)
        sc.render.image_settings.file_format = "JPEG"
        sc.render.image_settings.quality = 88
        sc.render.filepath = args.thumb
        bpy.ops.render.render(write_still=True)
        print("BUILT_THUMB:", args.thumb, os.path.getsize(args.thumb), flush=True)


if __name__ == "__main__":
    main()
