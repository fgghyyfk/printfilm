"""安全审计日志服务：记录登录、改密、角色变更、配置修改等关键操作，支持只追加持久化与结构化日志输出。"""

from __future__ import annotations

import json
import logging
from typing import Any

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.services import register_limit

audit_logger = logging.getLogger("app.security.audit")


def _mask_email(email: str | None) -> str:
    raw = str(email or "").strip().lower()
    if "@" not in raw:
        return raw[:3] + "***" if raw else ""
    local, domain = raw.split("@", 1)
    prefix = local[:2] if len(local) > 2 else local[:1]
    return f"{prefix}***@{domain}"


async def record_audit_event(
    db: AsyncSession | None,
    *,
    event_type: str,
    outcome: str = "success",
    actor_user_id: int | None = None,
    actor_email: str | None = None,
    target_type: str = "",
    target_id: str = "",
    request: Request | None = None,
    detail: dict[str, Any] | None = None,
) -> None:
    """写入只追加安全审计表并输出结构化安全日志；不抛出异常以免阻塞主流程。"""
    ip = register_limit.client_ip(request) if request is not None else ""
    ua = (request.headers.get("user-agent") or "")[:255] if request is not None else ""
    req_id = getattr(getattr(request, "state", None), "request_id", "") if request is not None else ""
    safe_detail = detail or {}
    payload_str = json.dumps(safe_detail, ensure_ascii=False, default=str)[:4000]

    audit_logger.info(
        "AUDIT event=%s outcome=%s actor_id=%s actor=%s target=%s:%s ip=%s req_id=%s detail=%s",
        event_type,
        outcome,
        actor_user_id,
        _mask_email(actor_email),
        target_type,
        target_id,
        ip or "-",
        req_id or "-",
        payload_str,
    )

    if db is None:
        return
    try:
        from app.models import SecurityAuditLog

        entry = SecurityAuditLog(
            event_type=event_type[:64],
            outcome=outcome[:24],
            actor_user_id=actor_user_id,
            actor_email=_mask_email(actor_email)[:255],
            target_type=target_type[:64],
            target_id=str(target_id)[:128],
            client_ip=ip[:64],
            user_agent=ua,
            request_id=str(req_id)[:64],
            detail_json=safe_detail,
        )
        db.add(entry)
    except Exception as exc:  # noqa: BLE001
        audit_logger.warning("审计入库失败 event=%s: %s", event_type, exc)
