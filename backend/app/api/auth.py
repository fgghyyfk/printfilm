from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Request, UploadFile, status

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.deps import get_current_user, require_jwt_user
from app.models import User, WalletLedger
from app.schemas import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserOut,
)
from app.services import auth_guard, register_limit, storage
from app.services.audit import record_audit_event
from app.services.auth import (
    create_access_token,
    get_user_by_email,
    hash_password,
    verify_dummy_password,
    verify_password,
)
from app.services.password_reset import (
    InvalidTokenError,
    RedisUnavailableError,
    apply_password_reset,
    request_password_reset,
)
from app.services.profile import ProfileError, prepare_profile_update
from app.services.upload_guard import detect_and_validate_image, read_upload_limited

router = APIRouter(prefix="/auth", tags=["auth"])
settings = get_settings()


def _bump_token_version(user: User) -> int:
    """递增用户令牌版本号，使此前签发的所有 JWT 立即失效。"""
    cur = getattr(user, "token_version", 0)
    nxt = (cur + 1) if isinstance(cur, int) else 1
    user.token_version = nxt
    return nxt


@router.post(
    "/register",
    response_model=TokenResponse,
    summary="注册账号",
    description="使用邮箱、密码和昵称注册账号，按系统配置初始化额度及注册赠送余额，成功后返回访问令牌。已注册邮箱返回 400。",
    response_description="注册成功的访问令牌",
)
async def register(
    body: RegisterRequest,
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """注册账号；同 IP 限频，拦截启动提权名单邮箱，赠金按 IP 限量。"""
    ip = register_limit.client_ip(request)
    if not register_limit.register_allowed(ip):
        raise HTTPException(status_code=429, detail="注册过于频繁，请稍后再试")
    email_norm = str(body.email).strip().lower()
    # 防止在邮箱未验证情况下抢注 ADMIN_BOOTSTRAP_EMAILS 导致重启自动提权
    if email_norm in get_settings().admin_bootstrap_email_set():
        raise HTTPException(status_code=400, detail="该邮箱无法注册")
    existing = await get_user_by_email(db, email_norm)
    if existing:
        raise HTTPException(status_code=400, detail="邮箱已注册")
    grant = int(get_settings().billing_signup_grant_fen or 0)
    if grant > 0 and not register_limit.grant_allowed(ip):
        grant = 0
    user = User(
        email=email_norm,
        nickname=body.nickname,
        hashed_password=hash_password(body.password),
        quota_left=settings.new_user_quota,
        balance_fen=grant,
        plan="free",
    )
    db.add(user)
    await db.flush()
    if grant > 0:
        db.add(
            WalletLedger(
                user_id=user.id,
                delta_fen=grant,
                balance_after=grant,
                kind="grant",
                ref_type="signup",
                ref_id=str(user.id),
                note="signup_grant",
            )
        )
    await record_audit_event(
        db,
        event_type="auth.register",
        outcome="success",
        actor_user_id=user.id,
        actor_email=email_norm,
        target_type="user",
        target_id=str(user.id),
        request=request,
    )
    await db.commit()
    await db.refresh(user)
    return TokenResponse(access_token=create_access_token(str(user.id), token_version=getattr(user, "token_version", 0)))


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="邮箱密码登录",
    description="验证邮箱和密码并签发访问令牌；连续失败将触发临时保护，邮箱或密码错误返回 401。",
    response_description="登录成功的访问令牌",
)
async def login(
    body: LoginRequest,
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    ip = register_limit.client_ip(request)
    email_norm = str(body.email).strip().lower()
    allowed, reason = auth_guard.check_login_allowed(ip, email_norm)
    if not allowed:
        await record_audit_event(
            db,
            event_type="auth.login",
            outcome="blocked",
            actor_email=email_norm,
            request=request,
            detail={"reason": "rate_limited"},
        )
        await db.commit()
        raise HTTPException(status_code=429, detail=reason)

    user = await get_user_by_email(db, email_norm)
    if not user:
        verify_dummy_password(body.password)
        auth_guard.record_login_failure(ip, email_norm)
        await record_audit_event(
            db,
            event_type="auth.login",
            outcome="failure",
            actor_email=email_norm,
            request=request,
            detail={"reason": "invalid_credentials"},
        )
        await db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="邮箱或密码错误")

    if not verify_password(body.password, user.hashed_password):
        auth_guard.record_login_failure(ip, email_norm)
        await record_audit_event(
            db,
            event_type="auth.login",
            outcome="failure",
            actor_user_id=user.id,
            actor_email=email_norm,
            request=request,
            detail={"reason": "invalid_credentials"},
        )
        await db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="邮箱或密码错误")

    if not getattr(user, "is_active", True):
        await record_audit_event(
            db,
            event_type="auth.login",
            outcome="blocked",
            actor_user_id=user.id,
            actor_email=email_norm,
            request=request,
            detail={"reason": "account_disabled"},
        )
        await db.commit()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="账号已停用，请联系管理员")

    auth_guard.clear_login_failures(email_norm)
    await record_audit_event(
        db,
        event_type="auth.login",
        outcome="success",
        actor_user_id=user.id,
        actor_email=email_norm,
        target_type="user",
        target_id=str(user.id),
        request=request,
        detail={"role": user.role},
    )
    await db.commit()
    return TokenResponse(access_token=create_access_token(str(user.id), token_version=getattr(user, "token_version", 0)))


@router.post(
    "/logout",
    summary="退出登录并吊销当前令牌",
    description="递增令牌版本号，使该账号此前签发的所有登录令牌立即失效。",
    response_description="退出登录结果",
)
async def logout(
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_jwt_user),
) -> dict[str, bool]:
    """服务端主动退出：递增 token_version 立即吊销已签发 JWT。"""
    _bump_token_version(user)
    await record_audit_event(
        db,
        event_type="auth.logout",
        outcome="success",
        actor_user_id=user.id,
        actor_email=user.email,
        target_type="user",
        target_id=str(user.id),
        request=request,
    )
    await db.commit()
    return {"ok": True}


@router.get(
    "/me",
    response_model=UserOut,
    summary="获取当前用户资料",
    description="需要登录，返回当前用户的账号资料、套餐、额度及余额信息。",
    response_description="当前用户资料",
)
async def me(user: User = Depends(get_current_user)) -> User:
    return user


@router.post(
    "/change-password",
    summary="修改登录密码",
    description="需要网页登录会话并校验当前密码；新密码不能与当前密码相同，成功后立即使旧令牌失效。",
    response_description="密码修改结果",
)
async def change_password(
    body: ChangePasswordRequest,
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_jwt_user),
) -> dict[str, bool]:
    """需要网页登录会话并校验当前密码；改密后递增 token_version 使存量旧令牌失效。"""
    ip = register_limit.client_ip(request)
    if not auth_guard.change_password_allowed(user.id, ip):
        raise HTTPException(status_code=429, detail="密码修改尝试过于频繁，请稍后再试")
    if not verify_password(body.current_password, user.hashed_password):
        await record_audit_event(
            db,
            event_type="auth.change_password",
            outcome="failure",
            actor_user_id=user.id,
            actor_email=user.email,
            request=request,
        )
        await db.commit()
        raise HTTPException(status_code=400, detail="当前密码不正确")
    if body.current_password == body.new_password:
        raise HTTPException(status_code=400, detail="新密码不能与当前密码相同")
    user.hashed_password = hash_password(body.new_password)
    _bump_token_version(user)
    await record_audit_event(
        db,
        event_type="auth.change_password",
        outcome="success",
        actor_user_id=user.id,
        actor_email=user.email,
        target_type="user",
        target_id=str(user.id),
        request=request,
    )
    await db.commit()
    return {"ok": True}


@router.post(
    "/forgot-password",
    summary="申请重置密码",
    description="向指定邮箱发送密码重置邮件。接口统一返回提示以避免泄露账号是否存在；重置服务不可用时返回 503。",
    response_description="密码重置申请结果",
)
async def forgot_password(
    body: ForgotPasswordRequest,
    background_tasks: BackgroundTasks = None,  # type: ignore[assignment]
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
) -> dict[str, object]:
    """向指定邮箱发送密码重置邮件；按 IP 限频并后台发信以消除时序侧信道。"""
    ip = register_limit.client_ip(request)
    if not auth_guard.forgot_password_allowed(ip):
        raise HTTPException(status_code=429, detail="请求过于频繁，请稍后再试")
    try:
        res = await request_password_reset(db, str(body.email), background_tasks=background_tasks)
        await record_audit_event(
            db,
            event_type="auth.forgot_password",
            outcome="success",
            actor_email=str(body.email),
            request=request,
        )
        await db.commit()
        return res
    except RedisUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post(
    "/reset-password",
    summary="通过令牌重置密码",
    description="使用邮件中的一次性令牌设置新密码并使旧令牌全部失效；令牌无效返回 400，重置服务不可用返回 503。",
    response_description="密码重置结果",
)
async def reset_password(
    body: ResetPasswordRequest,
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
) -> dict[str, bool]:
    """使用邮件中的一次性令牌设置新密码；按 IP 限频，成功后吊销存量 JWT。"""
    ip = register_limit.client_ip(request)
    if not auth_guard.reset_password_allowed(ip):
        raise HTTPException(status_code=429, detail="尝试过于频繁，请稍后再试")
    try:
        user_id = await apply_password_reset(db, token=body.token, new_password=body.new_password)
        await record_audit_event(
            db,
            event_type="auth.reset_password",
            outcome="success",
            actor_user_id=user_id,
            target_type="user",
            target_id=str(user_id),
            request=request,
        )
        await db.commit()
    except RedisUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except InvalidTokenError as exc:
        await record_audit_event(
            db,
            event_type="auth.reset_password",
            outcome="failure",
            request=request,
            detail={"reason": "invalid_token"},
        )
        await db.commit()
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"ok": True}


@router.patch(
    "/me",
    response_model=UserOut,
    summary="更新当前用户资料",
    description="需要网页登录会话，更新昵称、登录邮箱和联系手机号。手机号仅保存，不发送验证码；邮箱被占用或资料无效时返回 400。",
    response_description="更新后的用户资料",
)
async def update_me(
    body: ProfileUpdateRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_jwt_user),
) -> User:
    """需要网页登录会话，更新昵称、登录邮箱和联系手机号。"""
    try:
        fields = prepare_profile_update(
            nickname=body.nickname,
            email=body.email,
            phone=body.phone,
        )
    except ProfileError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if fields["email"] != user.email:
        # 启动时名单内的账号会被提权，邮箱又未验证，改成名单地址等于自助当管理员。
        if fields["email"].lower() in get_settings().admin_bootstrap_email_set():
            raise HTTPException(status_code=400, detail="该邮箱已被使用")
        taken = await get_user_by_email(db, fields["email"])
        if taken and taken.id != user.id:
            raise HTTPException(status_code=400, detail="该邮箱已被使用")

    user.nickname = fields["nickname"]
    user.email = fields["email"]
    user.phone = fields["phone"]
    await db.commit()
    await db.refresh(user)
    return user


@router.post(
    "/avatar",
    response_model=UserOut,
    summary="上传用户头像",
    description=(
        "需要登录，通过 multipart/form-data 上传或替换头像。"
        "支持 JPG、PNG、WebP、GIF，文件不能为空且最大 5 MB。"
    ),
    response_description="包含新头像地址的用户资料",
)
async def upload_avatar(
    file: UploadFile = File(..., description="头像文件，支持 JPG、PNG、WebP、GIF，最大 5 MB"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> User:
    """需要登录，分块读取并基于真实图片文件头校验后保存头像（最大 5 MB）。"""
    raw = await read_upload_limited(
        file,
        max_bytes=5 * 1024 * 1024,
        empty_detail="空文件",
        too_large_detail="头像不能超过 5MB",
    )
    ext = detect_and_validate_image(raw, allowed_formats={"JPEG", "PNG", "WEBP", "GIF"})
    dest = storage.user_dir(user.id) / f"avatar{ext}"
    dest.write_bytes(raw)
    user.avatar_url = storage.publish_local(dest)
    await db.commit()
    await db.refresh(user)
    return user
