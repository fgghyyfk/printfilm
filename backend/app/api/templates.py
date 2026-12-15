from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import Template, User
from app.schemas import TemplateDetailOut
from app.services.creation_templates import (
    ALLOWED_CREATION_TEMPLATE_IDS,
    CREATION_TEMPLATE_IDS,
    THREEJS_TEMPLATE_IDS,
    normalize_creation_template,
)

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get(
    "",
    response_model=list[TemplateDetailOut],
    summary="获取可用创作模板",
    description="无需登录，按预设顺序返回已启用且允许前台创作使用的模板；engine=media(默认) 返回动画模板，engine=threejs_base 返回 3D 科普底座模板，engine=all 返回全部。",
    response_description="可用创作模板列表",
)
async def list_templates(
    db: AsyncSession = Depends(get_db),
    engine: str | None = Query(default=None, pattern="^(media|threejs_base|all)$"),
    _user: User = Depends(get_current_user),
) -> list[dict]:
    engine_val = engine if isinstance(engine, str) else None
    if engine_val == "threejs_base":
        target_ids = THREEJS_TEMPLATE_IDS
    elif engine_val == "all":
        target_ids = ALLOWED_CREATION_TEMPLATE_IDS
    else:
        target_ids = CREATION_TEMPLATE_IDS
    result = await db.execute(
        select(Template).where(Template.is_active.is_(True), Template.id.in_(target_ids))
    )
    by_id = {template.id: template for template in result.scalars().all()}
    return [
        normalize_creation_template(by_id[template_id])
        for template_id in target_ids
        if template_id in by_id
    ]


@router.get(
    "/{template_id}",
    response_model=TemplateDetailOut,
    summary="获取创作模板详情",
    description="无需登录，按模板标识读取已启用模板并返回规范化详情；不存在或已停用时返回 404。",
    response_description="模板详情",
)
async def get_template(
    template_id: str,
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(get_current_user),
) -> dict:
    tpl = await db.get(Template, template_id)
    if not tpl or not tpl.is_active:
        raise HTTPException(status_code=404, detail="模板不存在")
    return normalize_creation_template(tpl)
