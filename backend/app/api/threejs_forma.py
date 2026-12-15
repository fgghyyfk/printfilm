"""Three.js 扩展接口：Forma AI 一句话生成 3D 精模（.glb + 四视图 + 蓝图）与确定性分镜自动 Lint。"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.services import storage
from app.services.upload_guard import detect_and_validate_image, read_upload_limited
from app.services.billing import record_llm_chat_line, run_billed_ephemeral
from app.services.billing.http import http_exception_for_value_error
from app.services.threejs_studio.forma_client import (
    FormaEvalError,
    check_forma_health,
    eval_forma_code,
    generate_forma_model_from_prompt,
)
from app.services.threejs_studio.image3d_client import (
    check_image3d_status,
    generate_glb_from_image,
)
from app.services.threejs_studio.spec_lint import lint_threejs_spec

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/threejs", tags=["threejs"])


class FormaGenerateRequest(BaseModel):
    """AI 一句话生成 3D 参数化精模请求体（支持自然语言 prompt 或直接执行 Forma-Pipe 代码）。"""

    prompt: str = Field(default="", max_length=1500, description="自然语言描述想生成的 3D 物体与结构")
    name: str = Field(default="", max_length=40, description="可选自定义模型显示名称")
    style_hint: str = Field(default="", max_length=300, description="可选材质/风格偏好（如拉丝金属/玻璃/磨砂陶瓷）")
    code: str = Field(default="", max_length=12000, description="可选：直接执行/微调 Forma-Pipe 代码（零 LLM 消耗）")


class SpecLintRequest(BaseModel):
    """3D 分镜确定性静态体检与一键修复请求体。"""

    spec: dict[str, Any] = Field(..., description="待检测的 Three.js 分镜 JSON")


def _user_models_dir(user_id: int) -> Path:
    d = storage.GENERATED_ROOT / "threejs_models" / f"u{int(user_id)}"
    d.mkdir(parents=True, exist_ok=True)
    return d


@router.get(
    "/models/ai-status",
    summary="查询 Forma AI 参数化 3D 建模服务在线状态",
)
async def forma_ai_status(_user: User = Depends(get_current_user)) -> dict[str, Any]:
    """返回隔离 Forma 无头 3D 建模微服务健康状态（脱敏，不暴露内部地址）。"""
    status = await check_forma_health()
    return {
        "available": bool(status.get("available")),
        "workers": status.get("workers"),
        "version": status.get("version"),
    }


@router.post(
    "/models/generate-ai",
    summary="AI 一句话生成多部件水密 3D 精模（.glb）",
    description="需要登录；调用平台 LLM 编写 Forma-Pipe 参数化脚本并在隔离 Rust 建模服务中毫秒级生成严格水密多部件 .glb、四视图 PNG 与 SVG 工程蓝图。直接传 code 时走零 LLM 成本快速烘焙。",
)
async def generate_ai_glb_model(
    body: FormaGenerateRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """AI 造模或直接执行 Forma-Pipe 代码并落盘到当前用户的个人 3D 模型库。"""
    prompt = body.prompt.strip()
    direct_code = body.code.strip()
    if not prompt and not direct_code:
        raise HTTPException(status_code=400, detail="请填写想要生成的 3D 模型描述，或提供 Forma-Pipe 脚本")

    # 模式 A：直接微调代码重新烘焙（纯本地 Rust 3ms 运算，无需 LLM 扣费）
    if direct_code and not prompt:
        try:
            glb_bytes, meta = await eval_forma_code(direct_code, fmt="glb", strict=True)
        except FormaEvalError as exc:
            raise HTTPException(status_code=422, detail=f"模型脚本校验未通过：{exc}") from exc
        except RuntimeError as exc:
            logger.warning("Forma 建模服务不可用: %s", exc)
            raise HTTPException(status_code=503, detail="3D 建模服务暂时不可用，请稍后重试") from exc

        png_bytes = b""
        svg_bytes = b""
        try:
            png_bytes, _ = await eval_forma_code(direct_code, fmt="png", strict=False, size=512)
            svg_bytes, _ = await eval_forma_code(direct_code, fmt="svg", strict=False)
        except Exception:  # noqa: BLE001
            pass
        result = {
            "glb_bytes": glb_bytes,
            "png_bytes": png_bytes,
            "svg_bytes": svg_bytes,
            "code": direct_code,
            "meta": meta,
            "attempts": 1,
            "used_fallback": False,
        }
        task_id = None
    else:
        # 模式 B：自然语言 AI 造模（复用既有平台计费体系 skill_optimize + record_llm_chat_line）
        async def _do_gen() -> dict[str, Any]:
            res = await generate_forma_model_from_prompt(prompt, style_hint=body.style_hint)
            await record_llm_chat_line(db, user_id=user.id, domain="kepu")
            return res

        try:
            task, result = await run_billed_ephemeral(
                db,
                user,
                domain="kepu",
                task_type="skill_optimize",
                executor=_do_gen,
                payload={"kind": "forma_ai_glb", "prompt_len": len(prompt)},
                commit=True,
            )
            task_id = task.id
        except ValueError as exc:
            raise http_exception_for_value_error(exc) from exc
        except RuntimeError as exc:
            logger.warning("Forma AI 造模不可用: %s", exc)
            raise HTTPException(status_code=503, detail="3D 建模服务暂时不可用，请稍后重试") from exc

    udir = _user_models_dir(user.id)
    uid = uuid4().hex[:8]
    display_name = (body.name.strip() or prompt[:18] or "AI_3D精模").strip()
    ascii_tag = "".join(ch for ch in display_name if ch.isascii() and (ch.isalnum() or ch in ("-", "_")))[:20] or "ai_model"
    stem = f"{uid}_{ascii_tag}"

    glb_path = udir / f"{stem}.glb"
    glb_path.write_bytes(result["glb_bytes"])
    base_url = f"/static/generated/threejs_models/u{int(user.id)}"

    preview_url = ""
    if result.get("png_bytes"):
        (udir / f"{stem}.png").write_bytes(result["png_bytes"])
        preview_url = f"{base_url}/{stem}.png"

    blueprint_url = ""
    if result.get("svg_bytes"):
        (udir / f"{stem}.svg").write_bytes(result["svg_bytes"])
        blueprint_url = f"{base_url}/{stem}.svg"

    meta = result.get("meta") or {}
    return {
        "id": stem,
        "name": display_name[:32],
        "url": f"{base_url}/{stem}.glb",
        "preview_url": preview_url,
        "blueprint_url": blueprint_url,
        "code": result.get("code") or "",
        "size": len(result["glb_bytes"]),
        "verts": int(meta.get("verts") or 0),
        "faces": int(meta.get("faces") or 0),
        "watertight": bool(meta.get("watertight", True)),
        "exec_ms": float(meta.get("exec_ms") or 0.0),
        "attempts": int(result.get("attempts") or 1),
        "used_fallback": bool(result.get("used_fallback", False)),
        "task_id": task_id,
    }


@router.post(
    "/lint",
    summary="3D 分镜剧本确定性静态体检与一键修复（零成本）",
    description="需要登录；无需扣费，毫秒级检测标题防遮挡、旁白语速与时长对齐、KPI 拥挤度、主题一致性与底座结构完整度，并返回一键修复后的剧本。",
)
async def lint_spec(
    body: SpecLintRequest,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """执行确定性 3D 剧本静态 Lint 并返回修复建议。"""
    return lint_threejs_spec(body.spec)


@router.get(
    "/models/image3d-status",
    summary="查询图生 3D（Image-to-3D）服务状态",
    description="需要登录；返回当前可用的图生 3D 引擎在线状态（不暴露内部地址与凭据信息）。",
)
async def image3d_status(_user: User = Depends(get_current_user)) -> dict[str, Any]:
    """检测图生 3D 引擎是否在线或已配置凭据。"""
    status = await check_image3d_status()
    return {
        "available": bool(status.get("available")),
        "provider": status.get("provider") or "",
        "providers": status.get("providers") or [],
    }


@router.post(
    "/models/image-to-3d",
    summary="参考图一键生成 Q 版 3D 角色模型（.glb）",
    description="需要登录；上传单张角色参考图（PNG/JPG/WebP，最大 15 MB），调用图生 3D 服务生成带贴图 .glb，自动保存到个人 3D 模型库。",
)
async def generate_glb_from_reference_image(
    image: UploadFile = File(..., description="角色参考图（建议纯色背景正面/微侧全身图）"),
    name: str = Form(default="", description="角色名称（如：橘子兽主角）"),
    style: str = Form(default="chibi_clay", description="风格提示：chibi_clay | anime | realistic"),
    with_texture: bool = Form(default=True, description="是否生成 PBR 彩色贴图"),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """上传单张角色参考图并调用图生 3D 引擎落盘为 `.glb`。"""
    raw = await read_upload_limited(
        image,
        max_bytes=15 * 1024 * 1024,
        empty_detail="参考图为空",
        too_large_detail="参考图大小不能超过 15MB",
    )
    ref_ext = detect_and_validate_image(raw, allowed_formats={"JPEG", "PNG", "WEBP"})
    ctype = {".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg"}[ref_ext]

    try:
        glb_bytes, meta = await generate_glb_from_image(
            raw,
            filename=image.filename or f"character{ref_ext}",
            content_type=ctype,
            style=style.strip() or "chibi_clay",
            with_texture=bool(with_texture),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        logger.warning("Image-to-3D 服务不可用: %s", exc)
        raise HTTPException(status_code=503, detail="图生 3D 服务暂时不可用，请稍后重试") from exc

    udir = _user_models_dir(user.id)
    uid = uuid4().hex[:8]
    display_name = (name.strip() or Path(image.filename or "3D角色").stem or "3D角色")[:32]
    ascii_tag = "".join(ch for ch in display_name if ch.isascii() and (ch.isalnum() or ch in ("-", "_")))[:20] or "img3d"
    stem = f"{uid}_{ascii_tag}"

    (udir / f"{stem}.glb").write_bytes(glb_bytes)
    (udir / f"{stem}_ref{ref_ext}").write_bytes(raw)
    base_url = f"/static/generated/threejs_models/u{int(user.id)}"

    return {
        "id": stem,
        "name": display_name,
        "url": f"{base_url}/{stem}.glb",
        "reference_url": f"{base_url}/{stem}_ref{ref_ext}",
        "size": len(glb_bytes),
        "provider": meta.get("provider") or "",
        "elapsed_sec": meta.get("elapsed_sec") or 0.0,
    }
