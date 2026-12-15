# Admin user list and wallet/plan patch
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_admin
from app.models import User, WalletLedger
from app.schemas import AdminUserListOut, AdminUserOut, AdminUserPatch, PageMeta
from app.services.pii import mask_email, mask_phone
from app.services.sql_safe import escape_like

router = APIRouter()


def _serialize_admin_user(user: User) -> AdminUserOut:
    """默认对管理端返回的用户邮箱与手机号脱敏，查看完整明文需走单独留痕接口。"""
    out = AdminUserOut.model_validate(user)
    return out.model_copy(
        update={
            "email": mask_email(out.email),
            "phone": mask_phone(out.phone),
        }
    )


@router.get("/users", response_model=AdminUserListOut,
    summary="分页查询用户",
    description="管理员按邮箱、昵称或用户编号搜索用户，可按套餐和角色筛选；结果按用户编号倒序返回。",
    response_description="操作成功，返回结果详见响应结构",
)
async def list_users(
    q: str | None = None,
    plan: str | None = None,
    role: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    _admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
) -> AdminUserListOut:
    # Paginated user search by email / nickname / id
    stmt = select(User)
    count_stmt = select(func.count()).select_from(User)
    if q and q.strip():
        raw = q.strip()
        like = f"%{escape_like(raw)}%"
        id_match = None
        if raw.isdigit():
            id_match = int(raw)
        filt = or_(User.email.ilike(like, escape="\\"), User.nickname.ilike(like, escape="\\"))
        if id_match is not None:
            filt = or_(filt, User.id == id_match)
        stmt = stmt.where(filt)
        count_stmt = count_stmt.where(filt)
    if plan and plan.strip():
        stmt = stmt.where(User.plan == plan.strip())
        count_stmt = count_stmt.where(User.plan == plan.strip())
    if role and role.strip():
        stmt = stmt.where(User.role == role.strip())
        count_stmt = count_stmt.where(User.role == role.strip())

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    result = await db.execute(
        stmt.order_by(User.id.desc()).offset((page - 1) * page_size).limit(page_size)
    )
    items = list(result.scalars().all())
    return AdminUserListOut(
        items=[_serialize_admin_user(u) for u in items],
        meta=PageMeta(page=page, page_size=page_size, total=total),
    )


@router.get("/users/{user_id}", response_model=AdminUserOut,
    summary="获取用户详情（默认脱敏）",
    description="管理员按用户编号精确读取单个用户（默认脱敏邮箱与手机号）；用户不存在时返回 404。",
    response_description="操作成功，返回结果详见响应结构",
)
async def get_user(
    user_id: int,
    _admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
) -> AdminUserOut:
    """按编号精确读取用户，供跨页深链打开明细，不走模糊搜索。"""
    user = await db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="用户不存在")
    return _serialize_admin_user(user)


@router.get(
    "/users/{user_id}/pii",
    summary="管理员按需查看用户完整联系方式（强制留痕）",
    description="仅管理员可访问；返回完整邮箱与手机号，并强制写入只追加安全审计日志。",
)
async def reveal_user_pii(
    user_id: int,
    request: Request,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
) -> dict[str, object]:
    from app.services.audit import record_audit_event

    user = await db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="用户不存在")
    await record_audit_event(
        db,
        event_type="admin.user.pii_reveal",
        outcome="success",
        actor_user_id=admin.id,
        actor_email=admin.email,
        target_type="user",
        target_id=str(user.id),
        request=request,
    )
    await db.commit()
    return {
        "id": user.id,
        "email": user.email,
        "phone": str(user.phone or ""),
    }


@router.patch("/users/{user_id}", response_model=AdminUserOut,
    summary="更新用户套餐、角色或余额",
    description="管理员局部更新用户套餐、角色或个人钱包余额。balance_delta_fen 为增减金额，balance_fen 为目标余额，两者不能同时传入，金额单位为分；余额变化会记录钱包流水。不能将余额减为负数，也不能降低自己的管理员权限。",
    response_description="操作成功，返回结果详见响应结构",
)
async def patch_user(
    user_id: int,
    body: AdminUserPatch,
    request: Request = None,  # type: ignore[assignment]
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
) -> AdminUserOut:
    # Update plan / role; balance changes write WalletLedger; all changes write audit log
    from app.services.audit import record_audit_event

    user = (await db.execute(select(User).where(User.id == user_id).with_for_update().execution_options(populate_existing=True))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    changes: dict[str, object] = {}
    if body.plan is not None:
        old_plan = user.plan
        user.plan = body.plan.strip() or "free"
        if user.plan != old_plan:
            changes["plan"] = {"from": old_plan, "to": user.plan}

    if body.role is not None:
        role = body.role.strip()
        if role not in ("user", "admin"):
            raise HTTPException(status_code=400, detail="role 仅支持 user 或 admin")
        if user.id == admin.id and role != "admin":
            raise HTTPException(status_code=400, detail="不能降低自己的管理员权限")
        old_role = user.role
        user.role = role
        if role != old_role:
            changes["role"] = {"from": old_role, "to": role}

    if body.is_active is not None:
        if user.id == admin.id and not body.is_active:
            raise HTTPException(status_code=400, detail="不能停用当前登录的管理员账号")
        old_active = bool(getattr(user, "is_active", True))
        if bool(body.is_active) != old_active:
            user.is_active = bool(body.is_active)
            changes["is_active"] = {"from": old_active, "to": user.is_active}
            if not user.is_active:
                cur_tv = getattr(user, "token_version", 0)
                user.token_version = (cur_tv + 1) if isinstance(cur_tv, int) else 1

    if body.balance_delta_fen is not None and body.balance_fen is not None:
        raise HTTPException(status_code=400, detail="请只传 balance_delta_fen 或 balance_fen 之一")

    current = int(user.balance_fen or 0)
    delta: int | None = None
    if body.balance_delta_fen is not None:
        delta = int(body.balance_delta_fen)
    elif body.balance_fen is not None:
        target = int(body.balance_fen)
        if target < 0:
            raise HTTPException(status_code=400, detail="余额不能为负")
        delta = target - current

    if delta is not None and delta != 0:
        target = current + delta
        if target < 0:
            raise HTTPException(status_code=400, detail="余额不能减为负数")
        user.balance_fen = target
        changes["balance_fen"] = {"from": current, "to": target, "delta": delta}
        db.add(
            WalletLedger(
                user_id=user.id,
                delta_fen=delta,
                balance_after=target,
                kind="adjust" if delta < 0 else "grant",
                ref_type="admin",
                ref_id=str(admin.id),
                note=(body.balance_note or "").strip() or "admin_adjust",
            )
        )

    if changes:
        await record_audit_event(
            db,
            event_type="admin.user.patch",
            outcome="success",
            actor_user_id=admin.id,
            actor_email=admin.email,
            target_type="user",
            target_id=str(user.id),
            request=request,
            detail=changes,
        )

    await db.commit()
    await db.refresh(user)
    return _serialize_admin_user(user)
