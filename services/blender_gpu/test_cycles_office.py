"""一键端到端验证脚本（纯 Python 标准库）：
1. 调用 10.10.1.84:8196（Hunyuan3D-2）把橘子兽正面参考图转为高模 PBR `.glb`（或跳过直接复用已有 `.glb`）
2. 将高模 `.glb` 发往 10.10.1.84:8195/render-still（Blender 4.5 Cycles GPU OptiX 光追 + f/2.0 景深）渲染 16:9 电影静帧 PNG
"""

from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_IMG = ROOT / "services/image3d_gpu/samples/tangerine_hippo_front.png"
DEFAULT_GLB_OUT = ROOT / "backend/static/threejs-studio/models/tangerine_hippo_hi.glb"
DEFAULT_PNG_OUT = ROOT / ".tmp/cycles_office_hero.png"


def _post_multipart(url: str, field: str, file_path: Path, fields: dict[str, str]) -> bytes:
    boundary = f"----YingChuang{uuid.uuid4().hex}"
    parts: list[bytes] = []
    for k, v in fields.items():
        parts.append(
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8")
        )
    ctype = mimetypes.guess_type(str(file_path))[0] or "image/png"
    parts.append(
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"{file_path.name}\"\r\n"
        f"Content-Type: {ctype}\r\n\r\n".encode("utf-8")
        + file_path.read_bytes()
        + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=600) as resp:
        return resp.read()


def main() -> None:
    p = argparse.ArgumentParser(description="Hunyuan3D-2 高模 -> RTX 3090 Blender Cycles 光追联调验证")
    p.add_argument("--image3d-url", default="http://10.10.1.84:8196", help="Hunyuan3D-2 服务地址")
    p.add_argument("--blender-url", default="http://10.10.1.84:8195", help="Blender GPU 服务地址")
    p.add_argument("--image", default=str(DEFAULT_IMG), help="输入角色正面参考图")
    p.add_argument("--glb", default=str(DEFAULT_GLB_OUT), help="输出/复用高模 .glb 路径")
    p.add_argument("--skip-image3d", action="store_true", help="跳过图生 3D，直接用已有 --glb 或内置程序化高模测 Cycles 光追")
    p.add_argument("--samples", type=int, default=64, help="Cycles 采样数（建议 48~96）")
    p.add_argument("--out", default=str(DEFAULT_PNG_OUT), help="输出 Cycles 16:9 PNG 路径")
    args = p.parse_args()

    glb_path = Path(args.glb)
    if not args.skip_image3d:
        img_path = Path(args.image)
        if not img_path.is_file():
            sys.exit(f"参考图不存在：{img_path}")
        print(f"[1/2] 正在调用 {args.image3d_url}/v1/image-to-3d 生成橘子兽高模 .glb（约 20~35s）…")
        try:
            glb_bytes = _post_multipart(
                f"{args.image3d_url.rstrip('/')}/v1/image-to-3d",
                "image",
                img_path,
                {"style": "chibi_clay", "texture": "true"},
            )
        except urllib.error.URLError as exc:
            sys.exit(f"无法连接 Hunyuan3D-2 服务（{args.image3d_url}）：{exc}\n可先加 --skip-image3d 单独验证 Blender Cycles 光追。")
        if glb_bytes[:4] != b"glTF":
            sys.exit(f"返回不是有效的 .glb 文件：{glb_bytes[:200]!r}")
        glb_path.parent.mkdir(parents=True, exist_ok=True)
        glb_path.write_bytes(glb_bytes)
        print(f"      高模已保存：{glb_path}（{len(glb_bytes):,} 字节）")

    actor_orange: dict[str, object] = {
        "id": "orange",
        "name": "小橘",
        "archetype": "tangerine_hippo",
        "position": "left",
        "expression": "eye_roll",
    }
    if glb_path.is_file():
        actor_orange["glb_base64"] = base64.b64encode(glb_path.read_bytes()).decode("ascii")
        print(f"[2/2] 携带高模 {glb_path.name} 发往 {args.blender_url}/render-still（Cycles GPU {args.samples} samples）…")
    else:
        print(f"[2/2] 使用内置微绒橘子兽发往 {args.blender_url}/render-still（Cycles GPU {args.samples} samples）…")

    payload = {
        "aspect": "16:9",
        "engine": "cycles",
        "samples": args.samples,
        "scene": {
            "id": "cycles_office_test",
            "base": "cartoon_office",
            "theme": "office_warm",
            "duration": 5.0,
            "config": {
                "roomPreset": "cubicle",
                "actors": [
                    actor_orange,
                    {"id": "boss", "name": "王总", "archetype": "boss_bear", "position": "right", "expression": "happy"},
                ],
            },
        },
    }
    req = urllib.request.Request(
        f"{args.blender_url.rstrip('/')}/render-still",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=240) as resp:
            png_bytes = resp.read()
    except urllib.error.HTTPError as exc:
        sys.exit(f"Blender Cycles 渲染失败 HTTP {exc.code}：{exc.read().decode('utf-8', 'ignore')[:300]}")
    except urllib.error.URLError as exc:
        sys.exit(f"无法连接 Blender 服务（{args.blender_url}）：{exc}")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(png_bytes)
    print(f"DONE! Cycles 光追成品已生成：{out_path}（{len(png_bytes):,} 字节）")


if __name__ == "__main__":
    main()
