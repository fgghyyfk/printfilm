"""个人 API 密钥生成、校验、模块权限控制与生命周期管理服务。"""

from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import User, UserApiKey

API_KEY_PREFIX = "yc_live_"
MAX_ACTIVE_KEYS_PER_USER = 20

# 可选细粒度权限域；"*" 代表开放全部用户接口
AVAILABLE_SCOPES: tuple[dict[str, str], ...] = (
    {"id": "*", "label": "全部功能", "desc": "允许调用所有已登录用户接口（推荐智能体默认使用）"},
    {"id": "account", "label": "账号与配置", "desc": "读取账号资料、额度与密钥信息"},
    {"id": "media", "label": "独立媒体生成", "desc": "文生图、图生图、视频、配音与模特库"},
    {"id": "short_video", "label": "AI 短视频与口播", "desc": "科普短视频流水线、分镜编辑与数字人口播"},
    {"id": "drama", "label": "AI 漫剧与自由画布", "desc": "漫剧项目、剧本、资产、分集分镜与创作技能"},
    {"id": "ecom", "label": "电商图与带货", "desc": "一图出套图、批量精修/SKU/翻译/买家秀与商品库"},
    {"id": "threejs", "label": "Three.js 3D 动画", "desc": "3D 科普剧本规划、渲染导出与 GLB 模型库"},
    {"id": "writing", "label": "去 AI 味写作", "desc": "剧本与口播去 AI 味体检与润色"},
    {"id": "tasks", "label": "统一任务中心", "desc": "查询、等待与取消异步任务"},
    {"id": "billing", "label": "钱包与账单", "desc": "查看余额、报价、月度用量与订单"},
    {"id": "team", "label": "团队协作空间", "desc": "管理团队空间、成员、邀请与共享项目"},
    {"id": "marketplace", "label": "数字资产市场", "desc": "作品广场上架、权属档案与招募需求"},
)
ALLOWED_SCOPE_IDS = frozenset(item["id"] for item in AVAILABLE_SCOPES)


class ApiKeyScopeError(PermissionError):
    """密钥有效但未授予访问当前业务模块的权限。"""


def hash_api_key(raw_token: str) -> str:
    """对明文 API 密钥做 SHA-256 哈希。"""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def normalize_scopes(scopes: list[str] | None) -> list[str]:
    """清洗并校验权限范围列表，默认返回 ['*']。"""
    if not scopes:
        return ["*"]
    cleaned = []
    for raw in scopes:
        item = str(raw or "").strip()
        if not item:
            continue
        if item not in ALLOWED_SCOPE_IDS:
            raise ValueError(f"不支持的权限范围: {item}")
        if item == "*":
            return ["*"]
        if item not in cleaned:
            cleaned.append(item)
    return cleaned or ["*"]


def resolve_path_scope(path: str) -> str:
    """将 HTTP API 路径映射到对应的模块权限标识。"""
    p = (path or "").strip()
    if p.startswith("/api/admin"):
        return "admin"
    if p.startswith(("/api/auth", "/api/quota", "/api/cli")):
        return "account"
    if p.startswith("/api/writing"):
        return "writing"
    if p.startswith("/api/threejs"):
        return "threejs"
    if p.startswith(("/api/tools/ecom",)):
        return "ecom"
    if p.startswith("/api/tools"):
        return "media"
    if p.startswith("/api/drama"):
        return "drama"
    if p.startswith(("/api/projects", "/api/voices", "/api/content", "/api/avatar", "/api/creation-sessions", "/api/templates", "/api/works")):
        return "short_video"
    if p.startswith("/api/tasks"):
        return "tasks"
    if p.startswith("/api/billing"):
        return "billing"
    if p.startswith(("/api/teams", "/api/team-invitations")):
        return "team"
    if p.startswith("/api/marketplace"):
        return "marketplace"
    return "account"


def scope_allows_path(scopes: list[str] | None, path: str | None) -> bool:
    """判定指定 API 密钥的权限范围是否允许访问目标路径。"""
    if not path:
        return True
    required = resolve_path_scope(path)
    # 个人 API Key 默认不允许直接操作管理端敏感接口，需通过管理员登录会话
    if required == "admin":
        return False
    allowed = set(scopes or ["*"])
    if "*" in allowed:
        return True
    # 查询基础账号信息（/api/auth/me）允许任意有效密钥用来做连通性测试
    if path.rstrip("/") == "/api/auth/me":
        return True
    return required in allowed


def serialize_api_key(key: UserApiKey) -> dict:
    """将 UserApiKey 序列化为不含明文与哈希的安全字典。"""
    now = datetime.now(timezone.utc)
    expires_at = key.expires_at
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if key.revoked_at is not None:
        status = "revoked"
    elif expires_at is not None and expires_at <= now:
        status = "expired"
    else:
        status = "active"
    return {
        "id": key.id,
        "name": key.name,
        "key_prefix": key.key_prefix,
        "scopes": list(key.scopes or ["*"]),
        "status": status,
        "last_used_at": key.last_used_at.isoformat() if key.last_used_at else None,
        "expires_at": key.expires_at.isoformat() if key.expires_at else None,
        "revoked_at": key.revoked_at.isoformat() if key.revoked_at else None,
        "created_at": key.created_at.isoformat() if key.created_at else None,
    }


async def list_user_api_keys(db: AsyncSession, user_id: int) -> list[dict]:
    """查询指定用户的全部个人 API 密钥（最新优先）。"""
    rows = (
        await db.execute(
            select(UserApiKey)
            .where(UserApiKey.user_id == user_id)
            .order_by(UserApiKey.created_at.desc(), UserApiKey.id.desc())
        )
    ).scalars().all()
    return [serialize_api_key(row) for row in rows]


async def create_user_api_key(
    db: AsyncSession,
    user: User,
    *,
    name: str,
    scopes: list[str] | None = None,
    expires_days: int | None = None,
) -> tuple[dict, str]:
    """为当前用户签发新 API 密钥，返回 (脱敏记录, 一次性明文密钥)。"""
    clean_name = (name or "").strip()
    if len(clean_name) < 1 or len(clean_name) > 80:
        raise ValueError("密钥名称需为 1~80 个字符")

    active_rows = (
        await db.execute(
            select(UserApiKey).where(
                UserApiKey.user_id == user.id,
                UserApiKey.revoked_at.is_(None),
            )
        )
    ).scalars().all()
    if len(active_rows) >= MAX_ACTIVE_KEYS_PER_USER:
        raise ValueError(f"最多同时保留 {MAX_ACTIVE_KEYS_PER_USER} 个有效 API 密钥，请先吊销不再使用的密钥")

    normalized_scopes = normalize_scopes(scopes)
    expires_at: datetime | None = None
    if expires_days is not None:
        if expires_days < 1 or expires_days > 3650:
            raise ValueError("有效期天数需在 1~3650 之间")
        expires_at = datetime.now(timezone.utc) + timedelta(days=expires_days)

    raw_token = f"{API_KEY_PREFIX}{secrets.token_urlsafe(32)}"
    prefix = raw_token[:16]
    record = UserApiKey(
        user_id=user.id,
        name=clean_name,
        key_prefix=prefix,
        key_hash=hash_api_key(raw_token),
        scopes=normalized_scopes,
        expires_at=expires_at,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return serialize_api_key(record), raw_token


async def revoke_user_api_key(db: AsyncSession, user_id: int, key_id: int) -> dict:
    """吊销本人名下的指定 API 密钥。"""
    record = (
        await db.execute(
            select(UserApiKey).where(UserApiKey.id == key_id, UserApiKey.user_id == user_id)
        )
    ).scalar_one_or_none()
    if not record:
        raise LookupError("API 密钥不存在")
    if record.revoked_at is None:
        record.revoked_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(record)
    return serialize_api_key(record)


async def resolve_user_from_api_key(
    db: AsyncSession,
    raw_token: str,
    *,
    request_path: str | None = None,
) -> User | None:
    """校验个人 API 密钥并返回所属用户；若权限范围不匹配则抛出 ApiKeyScopeError。"""
    token = (raw_token or "").strip()
    if not token.startswith(API_KEY_PREFIX):
        return None
    digest = hash_api_key(token)
    record = (
        await db.execute(select(UserApiKey).where(UserApiKey.key_hash == digest))
    ).scalar_one_or_none()
    if not record or record.revoked_at is not None:
        return None

    now = datetime.now(timezone.utc)
    if record.expires_at is not None:
        exp = record.expires_at if record.expires_at.tzinfo else record.expires_at.replace(tzinfo=timezone.utc)
        if exp <= now:
            return None

    if not scope_allows_path(record.scopes, request_path):
        raise ApiKeyScopeError("API 密钥权限不足，未授权访问该功能模块")

    user = (await db.execute(select(User).where(User.id == record.user_id))).scalar_one_or_none()
    if not user:
        return None

    # 节流更新最近使用时间（每 60 秒最多写一次，避免高频轮询放大小写事务）
    last_used = record.last_used_at
    if last_used is not None and last_used.tzinfo is None:
        last_used = last_used.replace(tzinfo=timezone.utc)
    if last_used is None or (now - last_used).total_seconds() >= 60:
        record.last_used_at = now
        try:
            await db.commit()
        except Exception:  # noqa: BLE001
            await db.rollback()
    return user
