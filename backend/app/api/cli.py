"""CLI 工具分发、智能体技能文档与个人 API 密钥管理接口（/api/cli/*）。"""

from __future__ import annotations

from urllib.parse import quote, urlparse

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse, Response
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.deps import get_current_user, require_jwt_user
from app.models import User
from app.services import api_keys as key_svc
from app.services import cli_bundle

router = APIRouter(prefix="/cli", tags=["cli"])


def _resolve_server_url(request: Request, _override: str | None = None) -> str:
    """始终使用服务端严格配置的 public_base_url（或受控 host），禁止客户端通过 query/header 注入任意脚本 URL。"""
    configured = str(get_settings().public_base_url or "").strip().rstrip("/")
    parsed = urlparse(configured)
    if parsed.scheme in {"http", "https"} and parsed.netloc and not any(ch in configured for ch in ('"', "'", "`", "$", ";", "\n", "\r", " ")):
        return f"{parsed.scheme}://{parsed.netloc}"
    base = str(request.base_url).rstrip("/")
    p2 = urlparse(base)
    return f"{p2.scheme}://{p2.netloc}"


class CreateApiKeyRequest(BaseModel):
    """创建个人 API 密钥入参。"""

    name: str = Field(..., min_length=1, max_length=80, description="密钥名称，如 Claude Code 本机")
    scopes: list[str] = Field(default_factory=lambda: ["*"], description="授权模块列表，['*'] 表示全功能")
    expires_days: int | None = Field(default=None, ge=1, le=3650, description="有效天数，留空表示永不过期")


@router.get(
    "/manifest",
    summary="获取 CLI 工具类清单与下载元数据",
    description="无需登录。返回当前系统全部业务域 CLI 工具类、子命令、参数声明、可用权限范围与下载/安装地址。",
)
async def get_manifest(
    request: Request,
    server_url: str | None = Query(default=None, max_length=256, description="可选覆盖服务端地址"),
) -> dict:
    return cli_bundle.get_cli_manifest(_resolve_server_url(request, server_url))


@router.get(
    "/skill",
    summary="获取智能体技能文档 SKILL.md",
    description="无需登录。返回兼容 Claude Code、Cursor、Codex、Antigravity、OpenClaw 等智能体的 SKILL.md 文档。",
)
async def get_skill(
    request: Request,
    download: bool = Query(default=False, description="true 时作为附件下载 SKILL.md"),
    server_url: str | None = Query(default=None, max_length=256, description="可选覆盖服务端地址"),
) -> Response:
    markdown = cli_bundle.get_cli_skill_markdown(_resolve_server_url(request, server_url))
    headers = {}
    if download:
        headers["Content-Disposition"] = "attachment; filename=\"SKILL.md\""
    return Response(content=markdown.encode("utf-8"), media_type="text/markdown; charset=utf-8", headers=headers)


@router.get(
    "/download/bundle",
    summary="下载完整 CLI 工具类压缩包（ZIP）",
    description="无需登录。实时打包零依赖 Python CLI 工具类、MCP 服务、SKILL.md、工具清单与示例配置为 ZIP 下载。",
)
async def download_bundle(
    request: Request,
    server_url: str | None = Query(default=None, max_length=256, description="可选覆盖预填服务端地址"),
) -> Response:
    try:
        data, filename = cli_bundle.build_cli_bundle_zip(_resolve_server_url(request, server_url))
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return Response(
        content=data,
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"},
    )


@router.get(
    "/install.sh",
    summary="获取 macOS / Linux 一键安装脚本",
    description="无需登录。返回 POSIX Shell 脚本，执行后自动拉取工具包并安装 yc / yingchuang 命令。",
)
async def install_sh(
    request: Request,
    server_url: str | None = Query(default=None, max_length=256),
) -> PlainTextResponse:
    script = cli_bundle.render_install_sh(_resolve_server_url(request, server_url))
    return PlainTextResponse(content=script, media_type="text/x-shellscript; charset=utf-8")


@router.get(
    "/install.ps1",
    summary="获取 Windows PowerShell 一键安装脚本",
    description="无需登录。返回 PowerShell 脚本，执行后自动安装 yc.cmd / yingchuang.cmd 并加入用户 PATH。",
)
async def install_ps1(
    request: Request,
    server_url: str | None = Query(default=None, max_length=256),
) -> PlainTextResponse:
    script = cli_bundle.render_install_ps1(_resolve_server_url(request, server_url))
    return PlainTextResponse(content=script, media_type="text/plain; charset=utf-8")


@router.get(
    "/keys",
    summary="查询当前用户的个人 API 密钥列表",
    description="需要登录。返回当前账号名下的所有 API 密钥元数据（不包含明文密钥）。",
)
async def list_api_keys(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    items = await key_svc.list_user_api_keys(db, user.id)
    return {"items": items, "available_scopes": list(key_svc.AVAILABLE_SCOPES)}


@router.post(
    "/keys",
    summary="创建个人 API 密钥",
    description="需要网页登录会话（禁止 API 密钥自签新密钥）。生成一把长期有效或限时有效的 yc_live_ 密钥，明文 token 仅在本次响应中返回一次。",
)
async def create_api_key(
    body: CreateApiKeyRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_jwt_user),
) -> dict:
    try:
        item, raw_token = await key_svc.create_user_api_key(
            db,
            user,
            name=body.name,
            scopes=body.scopes,
            expires_days=body.expires_days,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"item": item, "token": raw_token}


@router.delete(
    "/keys/{key_id}",
    summary="吊销个人 API 密钥",
    description="需要网页登录会话。立即吊销本人名下的指定 API 密钥，吊销后无法恢复。",
)
async def revoke_api_key(
    key_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_jwt_user),
) -> dict:
    try:
        item = await key_svc.revoke_user_api_key(db, user.id, key_id)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"ok": True, "item": item}
