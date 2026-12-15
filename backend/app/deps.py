from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from app.services.api_keys import API_KEY_PREFIX, ApiKeyScopeError, resolve_user_from_api_key
from app.services.auth import decode_token_payload, get_user_by_id

security = HTTPBearer(
    auto_error=False,
    bearerFormat="JWT",
    description="站内登录令牌或个人 API 密钥：支持 Authorization: Bearer <jwt|yc_live_...> 或请求头 X-API-Key: yc_live_...。",
)


def _extract_raw_token(
    creds: HTTPAuthorizationCredentials | None,
    request: Request | None,
) -> str | None:
    """按优先级从 Authorization Bearer 或 X-API-Key 请求头提取鉴权凭据。"""
    if creds and creds.credentials:
        return creds.credentials.strip()
    if request is not None:
        header_key = (request.headers.get("X-API-Key") or "").strip()
        if header_key:
            return header_key
    return None


async def _user_from_bearer(
    db: AsyncSession,
    token: str,
    *,
    request_path: str | None = None,
) -> User | None:
    """兼容站内 JWT 与个人 API 密钥（yc_live_ 前缀），并校验账号启用状态与 token_version。"""
    if token.startswith(API_KEY_PREFIX):
        user = await resolve_user_from_api_key(db, token, request_path=request_path)
        if not user or not getattr(user, "is_active", True):
            return None
        return user
    payload = decode_token_payload(token)
    if not payload:
        return None
    sub = payload.get("sub")
    if not sub:
        return None
    try:
        user_id = int(sub)
    except (TypeError, ValueError):
        return None
    user = await get_user_by_id(db, user_id)
    if not user or not getattr(user, "is_active", True):
        return None
    user_tv = getattr(user, "token_version", 0)
    if isinstance(user_tv, int):
        token_tv = payload.get("tv")
        if token_tv is None:
            # 仅在用户尚未轮换过版本（token_version == 0）时兼容旧令牌
            if user_tv != 0:
                return None
        elif int(token_tv) != user_tv:
            return None
    return user


async def get_current_user(
    request: Request,
    creds: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = _extract_raw_token(creds, request)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="未登录")
    is_api_key = token.startswith(API_KEY_PREFIX)
    try:
        user = await _user_from_bearer(db, token, request_path=request.url.path)
    except ApiKeyScopeError as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc)) from exc
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="登录已失效或 API 密钥无效")
    request.state.auth_method = "api_key" if is_api_key else "jwt"
    request.state.user_id = user.id
    return user


async def require_jwt_user(
    request: Request,
    user: User = Depends(get_current_user),
) -> User:
    """高敏感账号操作（改密、改资料、管理 API Key、登出）必须使用交互式 JWT，禁止个人 API Key 调用。"""
    if getattr(request.state, "auth_method", "jwt") == "api_key":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="此操作需要网页登录会话，不允许使用 API 密钥")
    return user


async def get_optional_user(
    request: Request,
    creds: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    """可选登录：带有效令牌或 API 密钥返回用户，未登录或令牌失效返回 None（不抛 401，适合公开报价类接口）。"""
    token = _extract_raw_token(creds, request)
    if not token:
        return None
    is_api_key = token.startswith(API_KEY_PREFIX)
    try:
        user = await _user_from_bearer(db, token, request_path=request.url.path)
    except ApiKeyScopeError:
        return None
    if user is not None:
        request.state.auth_method = "api_key" if is_api_key else "jwt"
        request.state.user_id = user.id
    return user


async def get_current_admin(request: Request, user: User = Depends(get_current_user)) -> User:
    # Require role=admin + interactive JWT session for /api/admin routes
    if getattr(request.state, "auth_method", "jwt") == "api_key":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="管理端接口禁止使用 API 密钥访问")
    if (user.role or "user") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="需要管理员权限")
    return user
