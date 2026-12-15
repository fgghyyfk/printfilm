"""管理员只读安全审计日志查询接口（无删改入口）。"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_admin
from app.models import SecurityAuditLog, User
from app.schemas import PageMeta

router = APIRouter()


@router.get(
    "/audit-logs",
    summary="分页查询安全审计日志（只读）",
    description="仅管理员可查看；支持按事件类型、结果与操作人筛选，不可修改或删除。",
)
async def list_audit_logs(
    event_type: str | None = Query(default=None, max_length=64),
    outcome: str | None = Query(default=None, max_length=24),
    actor_user_id: int | None = Query(default=None, ge=1),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    _admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(SecurityAuditLog)
    count_stmt = select(func.count()).select_from(SecurityAuditLog)
    if event_type and event_type.strip():
        ev = event_type.strip()
        stmt = stmt.where(SecurityAuditLog.event_type == ev)
        count_stmt = count_stmt.where(SecurityAuditLog.event_type == ev)
    if outcome and outcome.strip():
        oc = outcome.strip()
        stmt = stmt.where(SecurityAuditLog.outcome == oc)
        count_stmt = count_stmt.where(SecurityAuditLog.outcome == oc)
    if actor_user_id is not None:
        stmt = stmt.where(SecurityAuditLog.actor_user_id == actor_user_id)
        count_stmt = count_stmt.where(SecurityAuditLog.actor_user_id == actor_user_id)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = list(
        (
            await db.execute(
                stmt.order_by(SecurityAuditLog.id.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    items = [
        {
            "id": row.id,
            "event_type": row.event_type,
            "outcome": row.outcome,
            "actor_user_id": row.actor_user_id,
            "actor_email": row.actor_email,
            "target_type": row.target_type,
            "target_id": row.target_id,
            "client_ip": row.client_ip,
            "user_agent": row.user_agent,
            "request_id": row.request_id,
            "detail": row.detail_json or {},
            "created_at": row.created_at.isoformat() if row.created_at else None,
        }
        for row in rows
    ]
    return {
        "items": items,
        "meta": PageMeta(page=page, page_size=page_size, total=total).model_dump(),
    }
