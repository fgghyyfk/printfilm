"""将任意 .blend 工程导出为 Three.js GLTFLoader 原生可读的轻量化 PBR .glb 文件。"""

from __future__ import annotations

import argparse
import os
import sys

import bpy


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True, help="Output .glb file path")
    args = p.parse_args(argv)

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    # 导出标准未压缩 GLB（浏览器原生 GLTFLoader 零额外 WASM 即可加载），自动应用修改器并打包材质
    bpy.ops.export_scene.gltf(
        filepath=args.out,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_yup=True,
    )
    print("EXPORTED_GLB:", args.out, os.path.getsize(args.out), flush=True)


if __name__ == "__main__":
    main()
