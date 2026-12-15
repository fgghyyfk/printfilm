import secrets
from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import PyJWTError
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
ALGORITHM = "HS256"
MAX_PASSWORD_UTF8_BYTES = 72

# 预生成占位哈希：用户不存在时也执行一次 bcrypt 校验，消除登录响应时间侧信道
_DUMMY_PASSWORD_HASH = pwd_context.hash("printfilm-dummy-constant-time-check-0")


def hash_password(password: str) -> str:
    if len(password.encode("utf-8")) > MAX_PASSWORD_UTF8_BYTES:
        raise ValueError("密码 UTF-8 字节长度不能超过 72 字节")
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    # bcrypt==4.3 对 >72 字节明文会抛 ValueError；直接返回 False 避免 500
    if not plain or len(plain.encode("utf-8")) > MAX_PASSWORD_UTF8_BYTES:
        return False
    try:
        return pwd_context.verify(plain, hashed)
    except ValueError:
        return False


def verify_dummy_password(plain: str) -> None:
    """在账号不存在时执行占位 bcrypt 计算，降低账号枚举时间差异。"""
    verify_password(plain[:32] or "x", _DUMMY_PASSWORD_HASH)


def create_access_token(subject: str, *, token_version: int = 0) -> str:
    s = get_settings()
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=s.access_token_expire_minutes)
    payload = {
        "sub": subject,
        "iat": now,
        "exp": expire,
        "jti": secrets.token_hex(12),
        "tv": int(token_version),
    }
    return jwt.encode(payload, s.secret_key, algorithm=ALGORITHM)


def decode_token_payload(token: str) -> dict | None:
    """解码并验签 JWT，返回完整载荷（包含 sub 与 tv）。"""
    try:
        s = get_settings()
        payload = jwt.decode(token, s.secret_key, algorithms=[ALGORITHM])
        return payload if isinstance(payload, dict) else None
    except PyJWTError:
        return None


def decode_token(token: str) -> str | None:
    payload = decode_token_payload(token)
    if not payload:
        return None
    sub = payload.get("sub")
    return str(sub) if sub else None


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()
