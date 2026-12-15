"""剧本、台词与口播去 AI 味接口（0 成本规则体检 + 按量计费大模型润色/只标问题）。"""

from __future__ import annotations

from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.services.billing import record_llm_chat_line, run_billed_ephemeral
from app.services.billing.http import http_exception_for_value_error
from app.services.writing_guard import lint_ai_flavor, normalize_writing_mode, polish_script_text

router = APIRouter(prefix="/writing", tags=["writing"])


class DeAiLintRequest(BaseModel):
    """0 成本规则体检入参。"""

    text: str = Field(..., max_length=30000, description="待体检的剧本、台词或口播正文")
    mode: Literal["drama", "short_video", "en"] = Field("drama", description="文本场景：drama 短剧 / short_video 短视频口播 / en 英文")


class DeAiPolishRequest(BaseModel):
    """大模型去 AI 味润色或只标问题入参。"""

    text: str = Field(..., min_length=2, max_length=30000, description="待润色或审阅的正文")
    mode: Literal["drama", "short_video", "en"] = Field("drama", description="文本场景：drama / short_video / en")
    only_annotate: bool = Field(False, description="true 仅标出问题与改法，不改写正文；false 返回润色稿")
    project_id: int | None = Field(None, description="可选关联漫剧项目 ID，用于计费流水归属")


@router.post(
    "/deai-lint",
    summary="0 成本去 AI 味规则体检",
    description="不调用大模型、不扣费，按内置中文/英文去 AI 味规则即时扫描模板句式、套路动作与空洞热词。",
)
async def deai_lint(
    body: DeAiLintRequest,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    return lint_ai_flavor(body.text, body.mode)


@router.post(
    "/deai-polish",
    summary="大模型去 AI 味润色或逐条标问题",
    description="需要登录；按一次标准 LLM 调用计费（复用 skill_optimize 计费规则），原样保留场标题、△动作、@asset 与 [[关键词]]。",
)
async def deai_polish(
    body: DeAiPolishRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    text = (body.text or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="待处理正文不能为空")
    mode = normalize_writing_mode(body.mode)

    async def _do_polish() -> dict[str, Any]:
        result = await polish_script_text(
            text,
            mode=mode,
            only_annotate=bool(body.only_annotate),
        )
        await record_llm_chat_line(
            db,
            user_id=user.id,
            domain="drama",
            drama_project_id=body.project_id,
        )
        return result

    try:
        task, result = await run_billed_ephemeral(
            db,
            user,
            domain="drama",
            task_type="skill_optimize",
            executor=_do_polish,
            payload={"kind": "deai_polish", "mode": mode, "only_annotate": bool(body.only_annotate)},
            drama_project_id=body.project_id,
            commit=True,
        )
    except ValueError as exc:
        raise http_exception_for_value_error(exc) from exc
    return {**result, "task_id": task.id}
