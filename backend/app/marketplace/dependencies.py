"""复用现有身份，只增加下游开关与文件服务依赖。"""
import asyncio
from typing import Annotated

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_admin, get_current_user, get_optional_user
from app.models import User
from .config import is_marketplace_enabled
from . import storage

DB = Annotated[AsyncSession, Depends(get_db)]
Actor = Annotated[User, Depends(get_current_user)]
Admin = Annotated[User, Depends(get_current_admin)]


def enabled() -> None:
    """关闭时不允许通过直接 URL 进入下游接口。"""
    if not is_marketplace_enabled():
        raise HTTPException(404, "下游业务未启用")


async def storage_ready() -> None:
    """在异步请求外核验 OSS，禁止阻塞事件循环。"""
    await asyncio.to_thread(storage.bucket)


async def optional_user(user: Annotated[User | None, Depends(get_optional_user)]) -> User | None:
    """复用主站 get_optional_user，确保 API Key 经过完整 request_path 权限范围校验。"""
    return user


Visitor = Annotated[User | None, Depends(optional_user)]
