"""安全文件上传读取与魔数校验工具：防止无界内存读取 OOM 与伪造扩展名/MIME 绕过。"""

from __future__ import annotations

import io

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

_CHUNK_SIZE = 256 * 1024  # 256 KiB

_PIL_FORMAT_TO_EXT: dict[str, str] = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
    "GIF": ".gif",
}


async def read_upload_limited(
    file: UploadFile,
    *,
    max_bytes: int,
    empty_detail: str = "空文件",
    too_large_detail: str | None = None,
) -> bytes:
    """分块读取上传文件，超过 max_bytes 立即中止并抛 400，避免一次性读入超大请求体引发 OOM。"""
    chunks: list[bytes] = []
    total = 0
    while True:
        chunk = await file.read(_CHUNK_SIZE)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            limit_mb = max(1, round(max_bytes / (1024 * 1024)))
            raise HTTPException(
                status_code=400,
                detail=too_large_detail or f"文件大小不能超过 {limit_mb}MB",
            )
        chunks.append(chunk)
    raw = b"".join(chunks)
    if not raw:
        raise HTTPException(status_code=400, detail=empty_detail)
    return raw


def detect_and_validate_image(
    raw: bytes,
    *,
    allowed_formats: set[str] | None = None,
) -> str:
    """通过实际文件内容（Pillow 解码校验）识别图片真实格式并返回标准扩展名，拒绝伪装文件。"""
    allowed = allowed_formats or {"JPEG", "PNG", "WEBP", "GIF"}
    try:
        with Image.open(io.BytesIO(raw)) as img:
            fmt = (img.format or "").upper()
            img.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="上传文件不是有效的图片内容") from exc
    if fmt not in allowed:
        raise HTTPException(status_code=400, detail="仅支持 JPG / PNG / WebP / GIF 图片")
    return _PIL_FORMAT_TO_EXT[fmt]


def validate_glb_or_blend_magic(raw: bytes, ext: str) -> None:
    """校验 3D 模型文件头魔数（GLB 以 b'glTF' 开头，Blender .blend 以 b'BLENDER' 或 gzip/zstd 魔数开头）。"""
    ext_l = ext.lower()
    if ext_l == ".glb":
        if len(raw) < 12 or raw[:4] != b"glTF":
            raise HTTPException(status_code=400, detail="无效的 GLB 模型文件（文件头不匹配）")
    elif ext_l == ".blend":
        # Blender 文件可能是未压缩 BLENDER，或 gzip (\x1f\x8b) / zstd (\x28\xb5\x2f\xfd) 压缩
        valid_head = raw[:7] == b"BLENDER" or raw[:2] == b"\x1f\x8b" or raw[:4] == b"\x28\xb5\x2f\xfd"
        if len(raw) < 12 or not valid_head:
            raise HTTPException(status_code=400, detail="无效的 Blender (.blend) 文件（文件头不匹配）")
