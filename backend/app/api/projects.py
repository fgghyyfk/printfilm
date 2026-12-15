import asyncio
import io
import json
import logging
import re
import zipfile
from datetime import datetime
from uuid import uuid4

from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sse_starlette.sse import EventSourceResponse

from app.database import get_db
from app.deps import get_current_user
from app.models import Project, ProjectStatus, Shot, ShotStatus, UsageEvent, User, Work
from app.services.public_errors import public_http_exception
from app.models_tasks import TaskRun
from app.schemas import (
    ContentExpandOut,
    ContentExpandRequest,
    ProjectCreate,
    ProjectDownloadRequest,
    ProjectListOut,
    ProjectOut,
    ProjectUpdate,
    ShotOut,
    ShotRegenAudioIn,
    ShotReorderIn,
    ShotUpdate,
    VoicePreviewOut,
    VoicePreviewRequest,
    WorkOut,
)
from app.schemas_tasks import TaskCreateRequest, TaskTargetBind
from app.services import pipeline, storage
from app.services.bgm import clip_shot_bgm
from app.services.ark import get_ark
from app.services.progress import redis_bridge, subscribe, unsubscribe
from app.services.billing import record_llm_chat_line, run_billed_ephemeral
from app.services.billing.http import http_exception_for_value_error
from app.services.tasks.service import (
    ACTIVE_TASK_STATUSES,
    cancel_tasks_for_scope,
    create_task,
    list_active_tasks_for_owner,
)
from app.services.voices import ensure_voice_preview, list_voices
from app.services.kepu_stages import VIDEO_SKIP_REASON_PRIVACY, VIDEO_SKIP_REASON_STATIC, resolve_kepu_billing_phase
from app.services.kepu_projects import list_project_page, project_runtime_view
from app.services.kepu_shot_edits import shot_video_content_changed

router = APIRouter(tags=["projects"])


def _demote_after_edit(project: Project, *, recheck_stage: bool = False) -> None:
    """改镜头/配乐后作废成片，并按素材把终态打回 script/assets/videos/compose。"""
    project.final_video_url = None
    if not recheck_stage and project.status not in {
        ProjectStatus.DONE,
        ProjectStatus.AUDITING,
        ProjectStatus.COMPOSING,
        ProjectStatus.VIDEO_READY,
        ProjectStatus.FAILED,
        ProjectStatus.CANCELLED,
    }:
        return
    phase = resolve_kepu_billing_phase(project)
    if phase == "script":
        project.status = ProjectStatus.SCRIPT_READY if project.shots else ProjectStatus.DRAFT
    elif phase == "assets":
        project.status = ProjectStatus.SCRIPT_READY
    elif phase == "videos":
        project.status = ProjectStatus.IMAGE_READY
    else:
        project.status = ProjectStatus.VIDEO_READY


@router.get(
    "/voices",
    summary="获取可选配音音色",
    description="需要登录，返回科普短片可使用的配音音色目录。",
    response_description="可选音色列表",
)
async def get_voices(_user: User = Depends(get_current_user)) -> list[dict]:
    return list_voices()


@router.get(
    "/media-models",
    summary="获取可选图像和视频模型",
    description="需要登录，返回前台可用的图像、视频模型及对应价格目录，供项目选择生成模型。",
    response_description="媒体模型与价格目录",
)
async def get_media_models(
    scope: str = Query("", pattern=r"^(|tools)$", description="tools=图片生成页（附加已开启的 OpenAI 生图模型）"),
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(get_current_user),
) -> dict:
    """无需登录，返回前台可用的图像、视频模型及对应价格目录，供项目选择生成模型。"""
    from app.services.media_catalog import catalog_payload

    from app.services.media_models.catalog import priced_catalog
    return await priced_catalog(db, catalog_payload(scope))


@router.post(
    "/voices/preview",
    response_model=VoicePreviewOut,
    summary="试听配音音色",
    description="需要登录，同步生成或复用缓存的简短音色试听，返回可播放的音频地址。本次试听记录为非计费任务。",
    response_description="试听音频地址与音色标识",
)
async def preview_voice(
    body: VoicePreviewRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> VoicePreviewOut:
    """需要登录，同步生成或复用缓存的简短音色试听，返回可播放的音频地址。本次试听记录为非计费任务。"""
    try:
        _, result = await run_billed_ephemeral(
            db, user, domain="kepu", task_type="voice_preview",
            executor=lambda: ensure_voice_preview(body.voice_id, scene=body.scene),
            payload={"voice_id": body.voice_id, "scene": body.scene}, billable=False,
            result_payload_factory=lambda result: {"kind": "audio", "urls": [result.url] if result.url else []},
        )
    except Exception as exc:  # noqa: BLE001
        logging.getLogger(__name__).exception("voice preview failed")
        raise public_http_exception(exc, fallback_status=502) from exc
    return VoicePreviewOut(url=result.url, voice_id=body.voice_id, provider=result.provider,
                           model=result.model, is_fallback=result.is_fallback)


@router.post(
    "/content/expand",
    response_model=ContentExpandOut,
    summary="扩写科普选题",
    description=(
        "需要登录，根据短选题同步调用 AI 生成标题及主题说明或完整文案，并按启用的计费规则记录调用。"
        "返回扩写结果及关联任务编号；选题为空返回 400。"
    ),
    response_description="扩写标题、文案与任务编号",
)
async def expand_content(
    body: ContentExpandRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ContentExpandOut:
    """需要登录，根据短选题同步调用 AI 生成标题及主题说明或完整文案，并按启用的计费规则记录调用。返回扩写结果及关联任务编号；选题为空返回 400。"""
    topic = (body.topic or "").strip()
    if not topic:
        raise HTTPException(status_code=400, detail="请输入选题")

    async def _do_expand() -> dict[str, str]:
        try:
            result = await get_ark().expand_content(topic, body.mode)
        except Exception as exc:  # noqa: BLE001
            logging.getLogger(__name__).exception("content expansion failed")
            raise public_http_exception(exc, fallback_status=502) from exc
        await record_llm_chat_line(
            db,
            user_id=user.id,
            domain="kepu",
        )
        return result

    try:
        task, result = await run_billed_ephemeral(
            db,
            user,
            domain="kepu",
            task_type="content_expand",
            executor=_do_expand,
            payload={"mode": body.mode, "topic_len": len(topic)},
            commit=True,
        )
    except ValueError as exc:
        raise http_exception_for_value_error(exc) from exc
    return ContentExpandOut(
        title=result["title"],
        content=result["content"],
        task_id=task.id,
    )


async def _get_owned_project(
    db: AsyncSession, project_id: int, user: User, *, for_undo: bool = False, shot_id: int | None = None, lock: bool = False,
) -> Project:
    """读取归属项目；写入/入队先锁 Project，撤销另锁目标 Shot。"""
    statement = select(Project).where(Project.id == project_id, Project.user_id == user.id)
    if for_undo or lock:
        # 首次读取之前禁止autoflush陈旧ORM，再用数据库当前值覆盖身份映射。
        with db.no_autoflush:
            locked = (await db.execute(statement.with_for_update().execution_options(populate_existing=True))).scalar_one_or_none()
            if not locked:
                raise HTTPException(status_code=404, detail="项目不存在")
            if shot_id is not None:
                shot = (await db.execute(
                    select(Shot).where(Shot.id == shot_id, Shot.project_id == project_id)
                    .with_for_update().execution_options(populate_existing=True)
                )).scalar_one_or_none()
                if not shot:
                    raise HTTPException(status_code=404, detail="分镜不存在")
            result = await db.execute(statement.options(selectinload(Project.shots)).execution_options(populate_existing=True))
    else:
        result = await db.execute(statement.options(selectinload(Project.shots)))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")
    project.active_tasks = await list_active_tasks_for_owner(db, user.id, project_id=project.id)
    runtime_status, runtime_progress, runtime_error = project_runtime_view(project)
    project.status = runtime_status
    project.progress = runtime_progress
    project.error_msg = runtime_error
    project.native_video_audio = pipeline._kepu_seedance_native_audio(project)
    return project


def _image_ext_from_magic(raw: bytes) -> str:
    """按文件头识别图片后缀；无法识别则返回空。"""
    if raw.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if raw.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if raw.startswith(b"GIF87a") or raw.startswith(b"GIF89a"):
        return ".gif"
    if len(raw) >= 12 and raw.startswith(b"RIFF") and raw[8:12] == b"WEBP":
        return ".webp"
    return ""


# 整片级任务占用项目时，禁止再开侧任务（含 cancel_requested，流水线可能仍在写）
_PROJECT_WIDE_TASK_TYPES = {
    "project_pipeline",
    "project_compose_only",
    "project_regen_audio",
    "shot_regen_audio",
}


def _ensure_wizard_project(project: Project) -> None:
    """Conversation projects are exclusively coordinated by their session."""
    if getattr(project, "creation_session_id", None):
        raise HTTPException(status_code=409, detail="请在创作对话中修改、停止或重试该短片")


def _ensure_side_task_allowed(project: Project) -> None:
    """整片任务未终态前拒绝侧任务；单镜重绘可并行，不因残留 IMAGING 卡住。"""
    _ensure_wizard_project(project)
    for task in getattr(project, "active_tasks", []) or []:
        if str(getattr(task, "status", "") or "") not in ACTIVE_TASK_STATUSES:
            continue
        if str(getattr(task, "task_type", "") or "") in _PROJECT_WIDE_TASK_TYPES:
            raise HTTPException(status_code=409, detail="整片生成进行中，请稍后")


def _ensure_shot_task_free(project: Project, shot_id: int) -> None:
    """同一分镜已有活动任务时拒绝再提交，避免重复扣费和结果互相覆盖。"""
    for task in getattr(project, "active_tasks", []) or []:
        if getattr(task, "shot_id", None) == shot_id and str(getattr(task, "status", "") or "") in ACTIVE_TASK_STATUSES:
            raise HTTPException(status_code=409, detail="该镜头正在生成，请稍后")


# 活跃任务是忙碌真相源；旧运行状态不能阻止失败后的重试。
def _ensure_project_idle(project: Project, *, detail: str = "生成进行中，请稍后") -> None:
    """整片操作在任何活跃任务（含取消请求）存在时拒绝执行。"""
    if getattr(project, "active_tasks", None):
        raise HTTPException(status_code=409, detail=detail)


# 没有进行中任务时都可重试拼接，包括拼接失败后卡住的状态
async def _ensure_compose_allowed(db: AsyncSession, user: User, project: Project) -> None:
    _ensure_wizard_project(project)
    active = await list_active_tasks_for_owner(db, user.id, project_id=project.id)
    if active:
        raise HTTPException(status_code=409, detail="生成进行中，请稍后")


# 为科普项目/镜头创建统一任务，由平台调度器自动执行
async def _create_kepu_task(
    db: AsyncSession,
    user: User,
    *,
    project_id: int,
    task_type: str,
    shot_id: int | None = None,
    payload: dict | None = None,
) -> int:
    targets = [TaskTargetBind(target_type="project", target_id=project_id)]
    if shot_id is not None:
        targets.append(TaskTargetBind(target_type="shot", target_id=shot_id))
    try:
        task = await create_task(
            db,
            user,
            TaskCreateRequest(
                domain="kepu",
                task_type=task_type,
                dedupe_key=f"kepu:{task_type}:project:{project_id}:shot:{shot_id or 0}",
                payload={"project_id": project_id, "shot_id": shot_id, **(payload or {})},
                project_id=project_id,
                shot_id=shot_id,
                targets=targets,
            ),
            commit=False,
        )
        await db.commit()
    except ValueError as exc:
        await db.rollback()
        raise http_exception_for_value_error(exc) from exc
    return int(task.id)


@router.post(
    "/projects",
    response_model=ProjectOut,
    summary="创建科普短片项目",
    description="需要登录，使用启用的动画模板创建属于当前用户的草稿项目，保存文案和生成配置；创建项目后需另行发起生成。",
    response_description="新建的草稿项目",
)
async def create_project(
    body: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    from app.models import Template
    from app.services.creation_templates import ALLOWED_CREATION_TEMPLATE_IDS

    if body.template_id not in ALLOWED_CREATION_TEMPLATE_IDS:
        raise HTTPException(status_code=400, detail="请选择可用的动画或 3D 科普底座模板")
    tpl = await db.get(Template, body.template_id)
    if not tpl or not tpl.is_active:
        raise HTTPException(status_code=400, detail="无效模板")
    initial_threejs_spec = dict(body.threejs_spec or {}) if isinstance(body.threejs_spec, dict) else {}
    if body.pipeline_mode == "threejs_base" and isinstance(getattr(tpl, "threejs_config", None), dict):
        tcfg = tpl.threejs_config
        initial_threejs_spec.setdefault("theme", tcfg.get("default_theme", "cyber_lab"))
        if "mascot" not in initial_threejs_spec and isinstance(tcfg.get("default_mascot"), dict):
            initial_threejs_spec["mascot"] = dict(tcfg["default_mascot"])
        initial_threejs_spec.setdefault("bgm_source", tcfg.get("default_bgm_source", "library"))
        initial_threejs_spec.setdefault("tts_provider", tcfg.get("default_tts_provider", "platform"))
    project = Project(
        user_id=user.id,
        template_id=body.template_id,
        title=body.title,
        source_type=body.source_type,
        source_text=body.source_text,
        target_duration_sec=body.target_duration_sec,
        resolution_mode=body.resolution_mode,
        pipeline_mode=body.pipeline_mode,
        threejs_spec=initial_threejs_spec,
        auto_advance=body.auto_advance and body.pipeline_mode != "avatar",
        image_reference_mode=body.image_reference_mode,
        output_ratio=(body.output_ratio or "").strip(),
        voice_id=(body.voice_id or "").strip(),
        # 空则生成时读后台模板；不在创建时拷贝，避免后台改模板对已有项目不生效
        style_prompt=(body.style_prompt or "").strip(),
        character_prompt=(body.character_prompt or "").strip(),
        extra_prompt=(body.extra_prompt or "").strip(),
        image_model=(body.image_model or "").strip(),
        video_model=(body.video_model or "").strip(),
        image_resolution=body.image_resolution.strip().upper(),
        video_resolution=body.video_resolution.strip().lower(),
        ref_image_url=body.ref_image_url,
        avatar_engine=(body.avatar_engine or "").strip(),
        status=ProjectStatus.DRAFT,
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)
    result = await db.execute(
        select(Project).where(Project.id == project.id).options(selectinload(Project.shots))
    )
    return result.scalar_one()


@router.get(
    "/projects",
    response_model=ProjectListOut,
    summary="分页查询科普短片项目",
    description="需要登录，仅返回本人的项目，支持按状态、标题和制作模式筛选，并返回分页及统计信息。",
    response_description="项目列表、分页与统计信息",
)
async def list_projects(
    page: int = Query(1, ge=1, description="页码，从 1 开始"),
    page_size: int = Query(8, ge=1, le=50, description="每页返回的记录数"),
    status: str | None = Query(
        None,
        description="项目状态：all 全部、draft 草稿、running 生成中、done 已完成、published 已发布",
    ),
    q: str | None = Query(None, description="项目标题搜索关键词"),
    pipeline_mode: str | None = Query(
        None,
        description="制作模式：full 完整视频、image_text 图文、avatar 数字人口播、threejs_base 3D科普底座；不传时查询全部",
    ),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ProjectListOut:
    """需要登录，仅返回本人的项目，支持按状态、标题和制作模式筛选，并返回分页及统计信息。"""
    return await list_project_page(
        db, user.id, page=page, page_size=page_size,
        status=status, q=q, pipeline_mode=pipeline_mode,
    )


def _safe_zip_name(title: str, project_id: int) -> str:
    raw = (title or "未命名作品").strip() or "未命名作品"
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", raw)
    cleaned = cleaned.strip(" .")[:60] or "未命名作品"
    return f"p{project_id}_{cleaned}.mp4"


@router.post(
    "/projects/download-zip",
    summary="批量下载科普成片",
    description=(
        "需要登录，将所选本人项目的可用成片打包为 ZIP，一次最多 50 个项目。"
        "仅打包已完成且成片文件可读取的项目，跳过项写入 skipped.txt；"
        "全部不可下载时返回 400。"
    ),
    response_description="application/zip 成片压缩包",
    response_class=StreamingResponse,
    responses={200: {"content": {"application/zip": {"schema": {'type': 'string', 'format': 'binary'}}}}},
)
async def download_projects_zip(
    body: ProjectDownloadRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> StreamingResponse:
    """需要登录，将所选本人项目的可用成片打包为 ZIP，一次最多 50 个项目。仅打包已完成且成片文件可读取的项目，跳过项写入 skipped.txt；全部不可下载时返回 400。"""
    ids = list(dict.fromkeys(int(i) for i in body.ids if int(i) > 0))
    if not ids:
        raise HTTPException(status_code=400, detail="请选择要下载的作品")
    if len(ids) > 50:
        raise HTTPException(status_code=400, detail="一次最多打包 50 个")

    result = await db.execute(
        select(Project).where(Project.user_id == user.id, Project.id.in_(ids))
    )
    projects = list(result.scalars().all())
    by_id = {p.id: p for p in projects}
    missing = [i for i in ids if i not in by_id]
    if missing:
        raise HTTPException(status_code=404, detail=f"项目不存在: {missing[:5]}")

    # 限制批量打包总大小（500 MB）并使用磁盘临时文件流式返回，避免 50 个 MP4 全量读入内存导致 OOM
    import tempfile

    max_zip_source_bytes = 500 * 1024 * 1024
    total_source_bytes = 0
    entries: list[tuple[str, Path]] = []
    skipped: list[str] = []
    for pid in ids:
        p = by_id[pid]
        if p.status != ProjectStatus.DONE or not p.final_video_url:
            skipped.append(f"#{pid}")
            continue
        path = storage.local_path_from_url(p.final_video_url)
        try:
            if (not path or not path.exists()) and str(p.final_video_url).startswith("http"):
                dest = storage.project_dir(p.id) / "final.mp4"
                path = await storage.ensure_local_media(p.final_video_url, dest)
        except Exception:  # noqa: BLE001
            path = None
        if not path or not path.exists():
            skipped.append(f"#{pid}")
            continue
        file_size = path.stat().st_size
        if total_source_bytes + file_size > max_zip_source_bytes:
            raise HTTPException(status_code=400, detail="所选成片总大小超过 500MB 上限，请分批下载")
        total_source_bytes += file_size
        entries.append((_safe_zip_name(p.title, p.id), path))

    if not entries:
        raise HTTPException(
            status_code=400,
            detail="所选作品暂无成片可下载（需状态为已完成）",
        )

    spooled = tempfile.SpooledTemporaryFile(max_size=16 * 1024 * 1024)
    with zipfile.ZipFile(spooled, "w", compression=zipfile.ZIP_STORED) as zf:
        used: set[str] = set()
        for name, file_path in entries:
            final_name = name
            n = 1
            while final_name in used:
                stem = name.rsplit(".", 1)[0]
                final_name = f"{stem}_{n}.mp4"
                n += 1
            used.add(final_name)
            zf.write(file_path, arcname=final_name)
        if skipped:
            zf.writestr(
                "skipped.txt",
                "以下项目未打包（未完成或缺少成片文件）：\n" + "\n".join(skipped),
            )
    spooled.seek(0)

    def _iter_zip():
        try:
            while True:
                chunk = spooled.read(256 * 1024)
                if not chunk:
                    break
                yield chunk
        finally:
            spooled.close()

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"framecut_videos_{stamp}.zip"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    return StreamingResponse(_iter_zip(), media_type="application/zip", headers=headers)


@router.get(
    "/projects/{project_id}",
    response_model=ProjectOut,
    summary="获取科普短片项目详情",
    description="需要登录，仅可读取本人的项目，返回分镜、活动任务以及计算后的运行状态和进度；项目不存在返回 404。",
    response_description="项目详情及活动任务",
)
async def get_project(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    return await _get_owned_project(db, project_id, user)


# 合规检查：扫描项目标题与各镜头文案中的广告法极限词（只读，不改字）
@router.get("/projects/{project_id}/compliance")
async def project_compliance(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    from app.models import Template
    from app.services.compliance.ad_words import REPORT
    from app.services.compliance.content import mode_for_template, scan_shots
    from app.services.compliance.changes import change_rows

    project = await _get_owned_project(db, project_id, user)
    tpl = await db.get(Template, project.template_id) if project.template_id else None
    shots = sorted(project.shots, key=lambda s: s.shot_no or 0)
    items = scan_shots(shots, title=project.title or "", title2=project.avatar_title2 or "")
    return {
        "mode": mode_for_template(tpl),
        "auto_replace": mode_for_template(tpl) != REPORT,
        "replacements": change_rows(project, scope="project") + [
            row for shot in shots for row in change_rows(shot, scope="shot", index=shot.shot_no)
        ],
        "count": sum(len(i["hits"]) for i in items),
        "items": items,
    }


@router.patch(
    "/projects/{project_id}",
    response_model=ProjectOut,
    summary="修改科普短片项目",
    description="需要登录，按请求中提供的字段更新本人的项目。生成期间及对话创作管理的项目不允许在此修改；更改制作模式、配乐或字幕预设会使现有成片失效。制作模式变更后沿用已有素材，按新模式回到待生成或待合成阶段。",
    response_description="更新后的项目详情",
)
async def update_project(
    project_id: int,
    body: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    project = await _get_owned_project(db, project_id, user, for_undo=body.compliance_undo is not None or body.compliance_apply is not None, lock=True)
    _ensure_wizard_project(project)
    _ensure_project_idle(project, detail="生成进行中，无法修改")

    data = body.model_dump(exclude_unset=True)
    if any(key in data and data[key] is None for key in ("auto_advance", "image_reference_mode")):
        raise HTTPException(status_code=422, detail="自动生成与出图参考策略不能为空")
    from app.services.compliance.changes import prepare_undo
    from app.services.compliance.suggestions import prepare_suggestion

    try:
        data, _ = prepare_suggestion(project, data, allowed={"title", "avatar_title2"})
        data, is_undo = prepare_undo(project, data, allowed={"title", "avatar_title2"})
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    if "template_id" in data:
        from app.models import Template

        tpl = await db.get(Template, data["template_id"])
        if not tpl or not tpl.is_active:
            raise HTTPException(status_code=400, detail="无效模板")
        # 换模板后清空项目覆盖，后续生成跟随后台模板；请求显式带提示词则保留
        if "style_prompt" not in data:
            data["style_prompt"] = ""
        if "character_prompt" not in data:
            data["character_prompt"] = ""
        if "extra_prompt" not in data:
            data["extra_prompt"] = ""
    if "cover_url" in data and data["cover_url"]:
        url = str(data["cover_url"]).strip()
        if not (url.startswith("/static/") or url.startswith("http://") or url.startswith("https://")):
            raise HTTPException(status_code=400, detail="无效封面地址")
    for key in ("style_prompt", "character_prompt", "extra_prompt", "image_model", "video_model", "image_resolution", "video_resolution"):
        if key in data:
            data[key] = str(data[key] or "").strip()
    if "image_model" in data and data["image_model"]:
        from app.services.media_catalog import is_valid_project_media_model

        if not is_valid_project_media_model(data["image_model"], "image"):
            raise HTTPException(status_code=400, detail="无效图片模型")
    if "video_model" in data and data["video_model"]:
        from app.services.media_catalog import is_valid_project_media_model

        if not is_valid_project_media_model(data["video_model"], "video"):
            raise HTTPException(status_code=400, detail="无效视频模型")
    if "avatar_image_model" in data:
        data["avatar_image_model"] = str(data["avatar_image_model"] or "").strip()
    if "bgm_lock" in data:
        data["bgm_lock"] = str(data["bgm_lock"] or "").strip()
    if "subtitle_preset" in data:
        data["subtitle_preset"] = str(data["subtitle_preset"] or "").strip()
    # 数字人成片烧录项目标题；撤销标题后只作废旧成片，沿用已有素材进度。
    title_undo = is_undo and project.pipeline_mode == "avatar" and any(key in data for key in ("title", "avatar_title2"))
    # 按新模式判定下一阶段；保留图片/视频/配音，只作废原模式的成片。
    mode_changed = "pipeline_mode" in data and data["pipeline_mode"] != (project.pipeline_mode or "full")
    # 数字人口型对齐该段配音：音色实际变化时各段配音与视频都要重做（比较解析后的音色，别名不算变化）。
    voice_changed = False
    if "voice_id" in data and data.get("pipeline_mode", project.pipeline_mode) == "avatar":
        from app.models import Template
        from app.services.voices import resolve_speaker

        tpl = await db.get(Template, project.template_id) if project.template_id else None
        audio_cfg = tpl.audio_config if tpl and isinstance(tpl.audio_config, dict) else {}
        preset = str(audio_cfg.get("voice_preset") or "")
        voice_changed = resolve_speaker(data["voice_id"], template_preset=preset) != resolve_speaker(
            project.voice_id, template_preset=preset
        )
    for k, v in data.items():
        setattr(project, k, v)
    if voice_changed:
        for shot in project.shots:
            shot.audio_url = None
            shot.video_url = None
            shot.avatar_job_id = None
    if voice_changed or mode_changed or title_undo or "bgm_lock" in data or "subtitle_preset" in data or "threejs_spec" in data:
        _demote_after_edit(project, recheck_stage=voice_changed or mode_changed)
    await db.commit()
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/cover",
    response_model=ProjectOut,
    summary="上传科普项目封面",
    description="需要登录，为本人项目上传 JPG、PNG、WebP 或 GIF 封面，文件不能为空且最大 8 MB。项目生成期间不允许更换封面。",
    response_description="包含新封面的项目详情",
)
async def upload_project_cover(
    project_id: int,
    file: UploadFile = File(..., description="项目封面，支持 JPG、PNG、WebP、GIF，最大 8 MB"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，为本人项目上传 JPG、PNG、WebP 或 GIF 封面，文件不能为空且最大 8 MB。项目生成期间不允许更换封面。"""
    project = await _get_owned_project(db, project_id, user)
    if project.status in {
        ProjectStatus.SCRIPTING,
        ProjectStatus.IMAGING,
        ProjectStatus.VIDEOING,
        ProjectStatus.AUDIOING,
        ProjectStatus.COMPOSING,
        ProjectStatus.AUDITING,
    }:
        raise HTTPException(status_code=409, detail="生成进行中，无法更换封面")

    from app.services.upload_guard import detect_and_validate_image, read_upload_limited

    raw = await read_upload_limited(
        file,
        max_bytes=8 * 1024 * 1024,
        empty_detail="空文件",
        too_large_detail="封面不能超过 8MB",
    )
    ext = detect_and_validate_image(raw, allowed_formats={"JPEG", "PNG", "WEBP", "GIF"})

    dest = storage.project_dir(project_id) / f"cover{ext}"
    dest.write_bytes(raw)
    project.cover_url = storage.publish_local(dest)
    await db.commit()
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/generate",
    response_model=ProjectOut,
    summary="提交科普项目生成任务",
    description=(
        "需要登录，为本人分步创作项目提交后台任务。首次生成或 restart=true 时仅生成分镜脚本，之后按当前素材状态逐阶段生成素材或视频；"
        "素材齐备时需调用合成接口。restart=true 会删除原分镜和素材。"
        "返回当前项目，不等待生成完成。"
    ),
    response_description="任务提交后的项目详情",
)
async def generate_project(
    project_id: int,
    restart: bool = False,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，为本人分步创作项目提交后台任务。首次生成或 restart=true 时仅生成分镜脚本，之后按当前素材状态逐阶段生成素材或视频；素材齐备时需调用合成接口。restart=true 时旧稿保留到新分镜写好后才替换。返回当前项目，不等待生成完成。"""
    project = await _get_owned_project(db, project_id, user, lock=True)
    _ensure_wizard_project(project)
    _ensure_project_idle(project, detail="生成进行中，请稍后")

    # 重做不在这里删旧稿：新分镜可能失败，由流水线在新稿写好后替换。
    # Resume: clear error, keep existing shots/media (pipeline skips finished stages)
    project.error_msg = None
    if not restart:
        project.final_video_url = None
    shots = list(project.shots or [])
    phase = "script" if (restart or not shots) else resolve_kepu_billing_phase(project)
    if phase == "compose":
        # 成片走专用 compose 任务，避免 project_pipeline 重复预扣整片视频
        raise HTTPException(status_code=409, detail="素材已齐，请点击合成成片")
    if restart or not shots:
        # First run / restart — actually splitting storyboard
        project.status = ProjectStatus.SCRIPTING
        project.progress = 1
    elif phase == "assets":
        project.status = ProjectStatus.IMAGING
        project.progress = max(project.progress or 0, 18)
    elif phase == "videos":
        project.status = ProjectStatus.VIDEOING
        project.progress = max(project.progress or 0, 55)
    project.auto_chain_id = uuid4().hex if project.auto_advance and project.pipeline_mode != "avatar" else None
    try:
        await create_task(
            db,
            user,
            TaskCreateRequest(
                domain="kepu",
                task_type="project_pipeline",
                dedupe_key=f"kepu:project_pipeline:{project_id}:{int(bool(restart))}:{phase}",
                payload={
                    "project_id": project_id,
                    "restart": bool(restart),
                    "auto_chain_id": project.auto_chain_id,
                    "phase": phase,
                    "pipeline_mode": project.pipeline_mode or "full",
                },
                project_id=project_id,
                targets=[
                    TaskTargetBind(target_type="project", target_id=project_id),
                ],
            ),
        )
    except ValueError as exc:
        await db.rollback()
        raise http_exception_for_value_error(exc) from exc
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/cancel",
    response_model=ProjectOut,
    summary="取消科普项目生成",
    description="需要登录，仅对本人的生成中项目请求取消关联任务并标记取消状态。对话创作项目需在会话内停止；后台任务仍需完成协作取消。",
    response_description="取消请求后的项目详情",
)
async def cancel_project(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    project = await _get_owned_project(db, project_id, user)
    _ensure_wizard_project(project)
    if not project.active_tasks:
        raise HTTPException(status_code=400, detail="当前没有可取消的生成任务")

    await cancel_tasks_for_scope(db, user.id, project_id=project_id)
    pipeline.cancel_pipeline(project_id)
    project.status = ProjectStatus.CANCELLED
    project.error_msg = "用户取消"
    await db.commit()
    return await _get_owned_project(db, project_id, user)


@router.delete(
    "/projects/{project_id}",
    summary="删除科普短片项目",
    description="需要登录，删除本人项目及其素材和已发布作品，生成中的项目会先请求取消。保留历史任务及消费记录，但解除其项目关联。",
    response_description="删除结果与项目编号",
)
async def delete_project(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    """需要登录，删除本人项目及其素材和已发布作品，生成中的项目会先请求取消。保留历史任务及消费记录，但解除其项目关联。"""
    project = await _get_owned_project(db, project_id, user)
    running = {
        ProjectStatus.SCRIPTING,
        ProjectStatus.IMAGING,
        ProjectStatus.VIDEOING,
        ProjectStatus.AUDIOING,
        ProjectStatus.COMPOSING,
        ProjectStatus.AUDITING,
    }
    if project.status in running:
        pipeline.cancel_pipeline(project_id)
        await cancel_tasks_for_scope(db, user.id, project_id=project_id)

    # Keep billing/task history; only clear project FK so DELETE projects can succeed.
    await db.execute(
        update(UsageEvent).where(UsageEvent.project_id == project.id).values(project_id=None)
    )
    # shot_id 同样外键到将被级联删除的分镜，不清掉会让整个删除失败。
    await db.execute(
        update(TaskRun).where(TaskRun.project_id == project.id).values(project_id=None, shot_id=None)
    )

    # Remove published work if any
    work_result = await db.execute(select(Work).where(Work.project_id == project.id))
    work = work_result.scalar_one_or_none()
    if work:
        await db.delete(work)

    await db.delete(project)
    await db.commit()
    # 文件不可恢复：数据库删除成功后才清，失败时项目和素材都还在。
    # 漫剧项目与科普项目共用 storage.project_dir(id) 命名空间：同号漫剧仍在时目录是共享的，
    # 不能整目录删除，留给保留期引用审计（generated_media_gc）按引用回收。
    from app.models_drama import DramaProject

    if await db.get(DramaProject, project_id) is None:
        await pipeline.delete_project_assets(project_id)
    return {"ok": True, "id": project_id}


@router.get(
    "/projects/{project_id}/events",
    summary="订阅科普项目进度",
    description=(
        "需要登录，通过 SSE 订阅本人项目的生成进度。"
        "message 事件的 data 为进度 JSON；"
        "约 15 秒无新进度时发送 ping，接收到 done 或 failed 后结束流。"
    ),
    response_description="text/event-stream 项目进度事件流",
    response_class=EventSourceResponse,
    responses={200: {"content": {"text/event-stream": {"schema": {'type': 'string'}}}}},
)
async def project_events(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    await _get_owned_project(db, project_id, user)
    queue = subscribe(project_id)
    bridge = asyncio.create_task(redis_bridge(project_id, queue))

    async def event_generator():
        try:
            while True:
                try:
                    payload = await asyncio.wait_for(queue.get(), timeout=15.0)
                    if payload.get("event") == "failed":
                        from app.services.public_errors import public_error

                        # 旧Redis/latest缓存可能仍有原始诊断；只处理公开副本。
                        mapped = public_error(payload.get("message"), code=payload.get("code"))
                        payload = {**payload, "message": mapped.message, "code": mapped.code}
                    yield {"event": "message", "data": json.dumps(payload, ensure_ascii=False)}
                    if payload.get("event") in {"done", "failed"}:
                        break
                except TimeoutError:
                    yield {"event": "ping", "data": "{}"}
        finally:
            bridge.cancel()
            unsubscribe(project_id, queue)

    return EventSourceResponse(event_generator())


@router.post(
    "/projects/{project_id}/shots",
    response_model=ShotOut,
    summary="追加科普分镜",
    description="需要登录，在本人项目片尾追加时长为 4 秒的空白分镜，更新项目素材阶段并使现有成片失效；整片任务执行中不能追加。",
    response_description="新增的分镜详情",
)
async def create_shot(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Shot:
    """需要登录，在本人项目片尾追加时长为 4 秒的空白分镜，更新项目素材阶段并使现有成片失效；整片任务执行中不能追加。"""
    project = await _get_owned_project(db, project_id, user, lock=True)
    _ensure_side_task_allowed(project)
    shots = sorted(project.shots, key=lambda s: s.shot_no)
    next_no = (shots[-1].shot_no + 1) if shots else 1
    from app.services.seedance_segments import SegmentBeat, build_segment_script

    bgm = clip_shot_bgm(getattr(project, "bgm_lock", None))
    visual = "画面轻微动态，保持主体稳定"
    script = build_segment_script(
        [SegmentBeat(duration=4, kind="visual", text=visual)],
        bgm_mood=bgm,
    )
    shot = Shot(
        project_id=project.id,
        shot_no=next_no,
        duration=4,
        narration="",
        overlay_title=f"场景 {next_no:02d}",
        overlay_subtitle="",
        img_prompt=visual,
        video_prompt=script,
        segment_script=script,
        camera="slow pan",
        bgm_mood=bgm,
        status=ShotStatus.PENDING,
    )
    db.add(shot)
    await db.flush()
    await db.refresh(project, attribute_names=["shots"])
    _demote_after_edit(project)
    await db.commit()
    await db.refresh(shot)
    return shot


@router.post(
    "/projects/{project_id}/shots/reorder",
    response_model=ProjectOut,
    summary="调整科普分镜顺序",
    description="需要登录，按 shot_ids 的完整列表重新编号本人的项目分镜，并使现有成片失效；遗漏或包含其他分镜时返回 400。",
    response_description="重新排序后的项目详情",
)
async def reorder_shots(
    project_id: int,
    body: ShotReorderIn,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，按 shot_ids 的完整列表重新编号本人的项目分镜，并使现有成片失效；遗漏或包含其他分镜时返回 400。"""
    project = await _get_owned_project(db, project_id, user, lock=True)
    _ensure_side_task_allowed(project)
    existing = {s.id: s for s in project.shots}
    if set(body.shot_ids) != set(existing.keys()):
        raise HTTPException(status_code=400, detail="镜头列表不完整")
    order_changed = any(existing[sid].shot_no != i for i, sid in enumerate(body.shot_ids, start=1))
    for i, sid in enumerate(body.shot_ids, start=1):
        existing[sid].shot_no = i
    # 整片旁白按旧顺序朗读，调序后必须重配；数字人逐段配音、内置口播的声音都跟着镜头走。
    if (
        order_changed
        and (project.pipeline_mode or "full") != "avatar"
        and not pipeline._kepu_seedance_native_audio(project)
    ):
        (storage.project_dir(project_id) / "full_narration.mp3").unlink(missing_ok=True)
        for shot in project.shots:
            shot.audio_url = None
    _demote_after_edit(project)
    await db.commit()
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/shots/{shot_id}/image",
    response_model=ProjectOut,
    summary="上传替换分镜画面",
    description=(
        "需要登录，为本人项目的指定分镜上传 JPG、PNG、WebP 或 GIF，文件最大 8 MB，校验图片文件头。"
        "成功后替换画面、清除该镜头视频并使成片失效。"
    ),
    response_description="替换画面后的项目详情",
)
async def upload_shot_image(
    project_id: int,
    shot_id: int,
    file: UploadFile = File(..., description="分镜画面，支持 JPG、PNG、WebP、GIF，最大 8 MB"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，为本人项目的指定分镜上传 JPG、PNG、WebP 或 GIF，文件最大 8 MB，校验图片文件头。成功后替换画面、清除该镜头视频并使成片失效。"""
    content_type = (file.content_type or "").lower()
    allowed = {
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/gif": ".gif",
    }
    ext = allowed.get(content_type)
    if not ext:
        suffix = Path(file.filename or "").suffix.lower()
        ext = ".jpg" if suffix == ".jpeg" else suffix if suffix in {".jpg", ".png", ".webp", ".gif"} else ""
    if not ext:
        raise HTTPException(status_code=400, detail="仅支持 JPG / PNG / WebP / GIF")
    raw = await file.read(8 * 1024 * 1024 + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="空文件")
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="画面不能超过 8MB")
    sniffed = _image_ext_from_magic(raw)
    if not sniffed:
        raise HTTPException(status_code=400, detail="文件不是有效图片")
    ext = sniffed
    # 文件读取/校验不占项目锁；真正修改前锁内重读并核对活跃任务。
    project = await _get_owned_project(db, project_id, user, lock=True)
    _ensure_side_task_allowed(project)
    shot = next((s for s in project.shots if s.id == shot_id), None)
    if not shot:
        raise HTTPException(status_code=404, detail="分镜不存在")
    dest = storage.project_dir(project_id) / f"shot_{shot.id}_upload_{uuid4().hex[:12]}{ext}"
    dest.write_bytes(raw)
    shot.image_url = storage.publish_local(dest)
    shot.image_ark_url = None
    shot.video_url = None
    shot.last_frame_url = None
    shot.video_skip_reason = None  # 换了画面，隐私拦截结论失效
    shot.avatar_job_id = None  # 旧画面提交的对口型任务不能再续接
    shot.status = ShotStatus.IMAGE_READY
    shot.version += 1
    _demote_after_edit(project)
    await db.commit()
    return await _get_owned_project(db, project_id, user)


@router.patch(
    "/projects/{project_id}/shots/{shot_id}",
    response_model=ShotOut,
    summary="修改科普分镜",
    description=(
        "需要登录，修改本人项目的分镜文案、提示词、时长等字段，规范化段落脚本并限制时长。"
        "画面或视频参数变更会清除对应下游素材，旁白变更会作废项目配音，更新后需重新生成相关素材或合成。"
    ),
    response_description="更新后的分镜详情",
)
async def update_shot(
    project_id: int,
    shot_id: int,
    body: ShotUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Shot:
    from app.models import Template
    from app.services.pipeline import clamp_shot_duration

    project = await _get_owned_project(db, project_id, user, for_undo=body.compliance_undo is not None or body.compliance_apply is not None, shot_id=shot_id, lock=True)
    _ensure_wizard_project(project)
    shot = next((s for s in project.shots if s.id == shot_id), None)
    if not shot:
        raise HTTPException(status_code=404, detail="分镜不存在")
    # 整片任务（含合成）在读旁白和音轨，改稿会让成片和稿子对不上。
    _ensure_side_task_allowed(project)
    data = body.model_dump(exclude_unset=True)
    # 撤销仅依据服务端原稿重建；采纳建议按服务端记录替换，沿用下方素材失效规则。
    from app.services.compliance.changes import prepare_undo
    from app.services.compliance.suggestions import prepare_suggestion

    if data.get("compliance_undo") or data.get("compliance_apply"):
        _ensure_project_idle(project, detail="生成进行中，无法替换文案" if data.get("compliance_apply") else "生成进行中，无法撤销替换")
    try:
        data, is_suggestion = prepare_suggestion(shot, data, allowed={
            "narration", "overlay_title", "overlay_subtitle", "segment_script", "video_prompt", "highlights",
        })
        data, is_undo = prepare_undo(shot, data, allowed={
            "narration", "overlay_title", "overlay_subtitle", "segment_script", "video_prompt", "highlights",
        })
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    # 带货/获客模板：用户手改的旁白与叠字同样自动替换广告法极限词（科普模板只在编辑页提示）；
    # 撤销替换与采纳建议是用户明确选择，不再二次替换。
    from app.services.compliance.ad_words import REPLACE
    from app.services.compliance.content import is_ad_template, sanitize_shot_fields

    if (not is_undo and not is_suggestion and project.template_id
            and is_ad_template(await db.get(Template, project.template_id))):
        text_keys = ("narration", "overlay_title", "overlay_subtitle", "segment_script", "highlights")
        picked = {k: data[k] for k in text_keys if isinstance(data.get(k), str)}
        if picked:
            cleaned, _ = sanitize_shot_fields(picked, mode=REPLACE)
            data.update(cleaned)
    narration_edited = (
        not is_undo and not is_suggestion
        and data.get("narration") is not None
        and str(data["narration"]).strip() != str(shot.narration or "").strip()
    )
    # 仅提交旁白时也同步已有制作脚本，避免重生视频仍朗读旧稿。
    if narration_edited and "segment_script" not in data and (shot.segment_script or "").strip():
        data["segment_script"] = shot.segment_script
    # 历史镜头只有 video_prompt 承载旁白时同步它；没有旁白的旧空脚本保持原样。
    if narration_edited and not (data.get("segment_script", shot.segment_script) or "").strip():
        from app.services.seedance_segments import narration_from_script, replace_narration_in_script

        effective_prompt = data.get("video_prompt", shot.video_prompt) or ""
        if narration_from_script(effective_prompt):
            data["video_prompt"] = replace_narration_in_script(effective_prompt, str(data["narration"]))
    # 同值全字段保存无需重新规范化；历史空脚本只改旁白时也不凭空生成制作脚本。
    if not is_undo and not is_suggestion and "segment_script" in data and data["segment_script"] is not None and (
        data["segment_script"] != shot.segment_script
        or (
            bool(data["segment_script"].strip())
            and any(key in data and data[key] != getattr(shot, key) for key in ("narration", "img_prompt"))
        )
    ):
        from app.services.seedance_segments import (
            apply_segment_script_edit,
            replace_first_visual_in_script,
            replace_narration_in_script,
        )

        bgm = clip_shot_bgm(getattr(project, "bgm_lock", None) or shot.bgm_mood)
        script = str(data["segment_script"])
        # 弹窗旁白写回脚本；首帧只有真实编辑时覆盖视频动作，兼容独立首帧描述。
        if "narration" in data and data["narration"] is not None:
            script = replace_narration_in_script(script, str(data["narration"]))
        if (
            "img_prompt" in data
            and data["img_prompt"] is not None
            and str(data["img_prompt"]).strip() != str(shot.img_prompt or "").strip()
        ):
            script = replace_first_visual_in_script(script, str(data["img_prompt"]))
        normalized = apply_segment_script_edit(script, bgm_mood=bgm)
        data["segment_script"] = normalized["segment_script"]
        data["duration"] = normalized["duration"]
        data["video_prompt"] = normalized["video_prompt"]
        if normalized.get("narration"):
            data["narration"] = normalized["narration"]
        # 显式首帧优先；未提交首帧时才从编辑后的脚本回填。
        if normalized.get("img_prompt") and "img_prompt" not in data:
            data["img_prompt"] = normalized["img_prompt"]
    if "duration" in data and data["duration"] is not None:
        tpl = await db.get(Template, project.template_id)
        data["duration"] = clamp_shot_duration(
            float(data["duration"]),
            pipeline_mode=project.pipeline_mode or "full",
            tpl_min=tpl.shot_duration_min if tpl else 2,
            tpl_max=tpl.shot_duration_max if tpl else 8,
        )
    if "bgm_mood" in data and data["bgm_mood"] is not None:
        data["bgm_mood"] = clip_shot_bgm(str(data["bgm_mood"]))
    # 旁白文本真实变化（直接改旁白或脚本规范化带出的新旁白）时作废整片连贯音轨：
    # 缓存只看文件存在性不比对文本，不删会导致旧配音配新字幕。
    new_narration = data.get("narration")
    audio_dirty = (
        new_narration is not None
        and str(new_narration).strip() != str(shot.narration or "").strip()
    )
    scene_dirty = (
        "img_prompt" in data
        and str(data["img_prompt"] or "").strip() != str(shot.img_prompt or "").strip()
    )
    # 在覆盖旧字段前比较真实制作变化；内置口播的声音也是视频输入。
    from app.services import pipeline as pipeline_service

    native_audio = pipeline_service._kepu_seedance_native_audio(project)
    visual_video_dirty = shot_video_content_changed(shot, data)
    video_dirty = shot_video_content_changed(shot, data, native_audio=native_audio) or (native_audio and audio_dirty)
    if (project.pipeline_mode or "") == "threejs_base" and "threejs_scene" in data and isinstance(data["threejs_scene"], dict):
        # 同步 threejs_scene.subtitles 文本到 shot.narration，保证语音与合规扫描一致
        subs = data["threejs_scene"].get("subtitles")
        if isinstance(subs, list) and subs:
            merged_sub = " ".join(str(item.get("text") or "").strip() for item in subs if isinstance(item, dict)).strip()
            if merged_sub and merged_sub != str(shot.narration or "").strip():
                data["narration"] = merged_sub
                audio_dirty = True
    for k, v in data.items():
        setattr(shot, k, v)
    if (project.pipeline_mode or "") == "avatar":
        # 数字人：口播变了重做该段配音与对口型；场景描述变了重画该段场景图（回到定妆照占位）再对口型
        if audio_dirty:
            shot.audio_url = None
            shot.tts_metadata = None
        if scene_dirty:
            shot.image_url = project.avatar_image_url
        if audio_dirty or scene_dirty:
            shot.video_url = None
            shot.avatar_job_id = None
    # 仅画面真实变化才作废分镜图及其下游素材。
    elif scene_dirty:
        shot.image_url = None
        shot.image_ark_url = None
        shot.video_url = None
        shot.last_frame_url = None
        if shot.video_skip_reason != VIDEO_SKIP_REASON_STATIC:
            shot.video_skip_reason = None  # 画面变更，隐私拦截结论失效；带货静图镜头是用户选择，保留
        shot.status = ShotStatus.PENDING
    elif video_dirty:
        shot.video_url = None
        shot.last_frame_url = None
        # 仅口播变化不撤销同一画面的隐私降级结论，按新旁白补本镜音轨即可；带货静图镜头是用户选择，始终保留。
        if shot.video_skip_reason != VIDEO_SKIP_REASON_STATIC and (
                visual_video_dirty or shot.video_skip_reason != VIDEO_SKIP_REASON_PRIVACY):
            shot.video_skip_reason = None
    if audio_dirty and (project.pipeline_mode or "") != "avatar":
        full_narration = storage.project_dir(project_id) / "full_narration.mp3"
        full_narration.unlink(missing_ok=True)
        # 内置口播下姊妹镜的音轨是各自的隐私备用音，与这次改稿无关。
        for sibling in ([shot] if native_audio else project.shots):
            sibling.audio_url = None
            sibling.tts_metadata = None
    # 统一按素材进度把终态打回对应阶段并作废成片（本端点此前漏调，状态会卡在 DONE）
    _demote_after_edit(project)
    shot.version += 1
    await db.commit()
    await db.refresh(shot)
    return shot


@router.post(
    "/projects/{project_id}/shots/{shot_id}/regen-image",
    response_model=ProjectOut,
    summary="提交分镜画面重绘任务",
    description="需要登录，为本人项目的指定分镜提交后台图片重绘任务。整片任务执行中不能提交；返回项目当前状态，不等待生成完成。",
    response_description="任务提交后的项目详情",
)
async def regen_image(
    project_id: int,
    shot_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    project = await _get_owned_project(db, project_id, user)
    _ensure_side_task_allowed(project)
    if (project.pipeline_mode or "full") == "avatar":
        # 普通生图不带定妆照，会把数字人换成别的人。
        raise HTTPException(status_code=400, detail="数字人请使用重画场景")
    if (project.pipeline_mode or "full") == "threejs_base":
        raise HTTPException(status_code=400, detail="3D 科普底座由引擎实时渲染，无需单独生图")
    shot = next((s for s in project.shots if s.id == shot_id), None)
    if not shot:
        raise HTTPException(status_code=404, detail="分镜不存在")
    _ensure_shot_task_free(project, shot_id)
    project.status = ProjectStatus.IMAGING
    project.error_msg = None
    # 状态和任务同事务提交：建任务失败（如余额不足）时一起回滚，项目不会卡在进行中。
    await _create_kepu_task(
        db,
        user,
        project_id=project_id,
        shot_id=shot_id,
        task_type="shot_regen_image",
    )
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/shots/{shot_id}/regen-video",
    response_model=ProjectOut,
    summary="提交分镜视频重生成任务",
    description="需要登录，为已有画面的分镜提交后台视频生成任务；图文模式不支持此操作，整片任务执行中不能提交。返回项目当前状态，不等待视频完成。",
    response_description="任务提交后的项目详情",
)
async def regen_video(
    project_id: int,
    shot_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    project = await _get_owned_project(db, project_id, user)
    _ensure_side_task_allowed(project)
    if (project.pipeline_mode or "full") in {"image_text", "threejs_base"}:
        raise HTTPException(status_code=400, detail="当前模式无需生成 AI 视频，请直接重新合成成片")
    shot = next((s for s in project.shots if s.id == shot_id), None)
    if not shot or not (shot.image_url or shot.image_ark_url):
        detail = "请先上传数字人照片并完成配音" if (project.pipeline_mode or "") == "avatar" else "请先生成该镜画面"
        raise HTTPException(status_code=400, detail=detail)
    _ensure_shot_task_free(project, shot_id)
    project.status = ProjectStatus.VIDEOING
    project.error_msg = None
    # 状态和任务同事务提交：建任务失败（如余额不足）时一起回滚，项目不会卡在进行中。
    await _create_kepu_task(
        db,
        user,
        project_id=project_id,
        shot_id=shot_id,
        task_type="shot_regen_video",
    )
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/shots/{shot_id}/regen-audio",
    response_model=ProjectOut,
    summary="提交分镜配音重生成任务",
    description="需要登录，为本人项目的指定分镜提交后台配音任务。整片任务执行中不能提交；返回项目当前状态，不等待配音完成。",
    response_description="任务提交后的项目详情",
)
async def regen_audio(
    project_id: int,
    shot_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
    body: ShotRegenAudioIn | None = None,
) -> Project:
    """提交配音任务；body.extra_shot_ids 只对数字人生效，同一任务内一并重做这些段。"""
    project = await _get_owned_project(db, project_id, user)
    _ensure_side_task_allowed(project)
    # 建任务前拒绝：否则任务必败，会把已完成的项目打成失败。
    if pipeline._kepu_seedance_native_audio(project):
        raise HTTPException(status_code=400, detail="当前为视频内置配音，请重绘该镜视频以更新口播")
    shot = next((s for s in project.shots if s.id == shot_id), None)
    if not shot:
        raise HTTPException(status_code=404, detail="分镜不存在")
    known_ids = {s.id for s in project.shots}
    extra_shot_ids = list(dict.fromkeys(body.extra_shot_ids)) if body else []
    if any(sid not in known_ids for sid in extra_shot_ids):
        raise HTTPException(status_code=400, detail="镜头列表无效")
    extra_shot_ids = [sid for sid in extra_shot_ids if sid != shot_id]
    project.status = ProjectStatus.AUDIOING
    project.error_msg = None
    # 状态和任务同事务提交：建任务失败（如余额不足）时一起回滚，项目不会卡在进行中。
    await _create_kepu_task(
        db,
        user,
        project_id=project_id,
        shot_id=shot_id,
        task_type="shot_regen_audio",
        payload={"extra_shot_ids": extra_shot_ids} if extra_shot_ids else None,
    )
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/regen-audio",
    response_model=ProjectOut,
    summary="提交整片配音重生成任务",
    description="需要登录，为已有分镜且未在生成中的本人项目提交后台任务，按当前音色重新生成全部配音并重新合成成片。返回项目当前状态。",
    response_description="任务提交后的项目详情",
)
async def regen_all_audio(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，为已有分镜且未在生成中的本人项目提交后台任务，按当前音色重新生成全部配音并重新合成成片。返回项目当前状态。"""
    project = await _get_owned_project(db, project_id, user)
    _ensure_wizard_project(project)
    _ensure_project_idle(project)
    if not project.shots:
        raise HTTPException(status_code=400, detail="暂无分镜，请先生成")
    project.status = ProjectStatus.AUDIOING
    project.progress = 80
    project.error_msg = None
    project.final_video_url = None
    # 状态和任务同事务提交：建任务失败（如余额不足）时一起回滚，项目不会卡在进行中。
    await _create_kepu_task(
        db,
        user,
        project_id=project_id,
        task_type="project_regen_audio",
    )
    return await _get_owned_project(db, project_id, user)


@router.post(
    "/projects/{project_id}/compose",
    response_model=ProjectOut,
    summary="提交科普成片合成任务",
    description=(
        "需要登录，根据本人项目已有的图片、音频和视频素材提交后台合成任务；"
        "至少存在分镜图片或镜头视频，且没有活动生成任务。"
        "返回项目当前状态，不等待成片完成。"
    ),
    response_description="任务提交后的项目详情",
)
async def compose_only(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Project:
    """需要登录，根据本人项目已有的图片、音频和视频素材提交后台合成任务；至少存在分镜图片或镜头视频，且没有活动生成任务。返回项目当前状态，不等待成片完成。"""
    project = await _get_owned_project(db, project_id, user, lock=True)
    await _ensure_compose_allowed(db, user, project)
    is_threejs = (project.pipeline_mode or "full") == "threejs_base"
    if not project.shots or (
        not is_threejs
        and not (any(s.image_url for s in project.shots) or any(s.video_url for s in project.shots))
    ):
        raise HTTPException(status_code=400, detail="缺少分镜内容或素材，无法合成")
    project.status = ProjectStatus.COMPOSING
    project.progress = 90
    project.error_msg = None
    # 状态和任务同事务提交：建任务失败（如余额不足）时一起回滚，项目不会卡在进行中。
    await _create_kepu_task(
        db,
        user,
        project_id=project_id,
        task_type="project_compose_only",
        payload={"pipeline_mode": project.pipeline_mode or "full"},
    )
    return await _get_owned_project(db, project_id, user)


@router.get(
    "/projects/{project_id}/threejs-spec",
    summary="获取 Three.js 科普底座运行期 Spec",
    description="需要登录，拼装返回项目的完整 Three.js 3D 底座运行期 JSON、音频与频谱特征地址，供前端实时 WebGL 预览。",
    response_description="Three.js 运行期 Spec 与音频地址",
)
async def get_threejs_runtime_spec(
    project_id: int,
    aspect: str | None = Query(default=None, pattern="^(9:16|16:9)$"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    from app.services.threejs.schema import assemble_runtime_spec

    project = await _get_owned_project(db, project_id, user)
    pspec = dict(project.threejs_spec or {})
    return {
        "spec": assemble_runtime_spec(project, list(project.shots or []), aspect=aspect),
        "master_audio_url": pspec.get("master_audio_url"),
        "audio_features_url": pspec.get("audio_features_url"),
    }


@router.post(
    "/projects/{project_id}/threejs-asset",
    summary="上传 Three.js 底座自定义素材（.glb 模型或 2D 角色贴片）",
    description="需要登录，支持上传 .glb 3D 模型（最大 25 MB）或透明 PNG/WebP 2D 吉祥物贴片（最大 8 MB），返回静态访问 URL。",
    response_description="上传后的资产 URL",
)
async def upload_threejs_asset(
    project_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    await _get_owned_project(db, project_id, user)
    from app.services.upload_guard import (
        detect_and_validate_image,
        read_upload_limited,
        validate_glb_or_blend_magic,
    )

    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in {".glb", ".png", ".webp", ".jpg", ".jpeg"}:
        raise HTTPException(status_code=400, detail="仅支持 .glb 模型或 PNG/WebP/JPG 图片")
    limit = 25 * 1024 * 1024 if suffix == ".glb" else 8 * 1024 * 1024
    raw = await read_upload_limited(
        file,
        max_bytes=limit,
        empty_detail="上传文件为空",
        too_large_detail="文件超出大小限制",
    )
    if suffix == ".glb":
        validate_glb_or_blend_magic(raw, ".glb")
        safe_ext = ".glb"
    else:
        safe_ext = detect_and_validate_image(raw, allowed_formats={"JPEG", "PNG", "WEBP"})
    dest = storage.project_dir(project_id) / "threejs_assets" / f"{uuid4().hex[:12]}{safe_ext}"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(raw)
    return {"url": storage.publish_local(dest), "ext": safe_ext}


@router.post(
    "/projects/{project_id}/publish",
    response_model=WorkOut,
    summary="发布科普成片",
    description="需要登录，将本人已完成且具有成片地址的项目发布为作品；已发布时更新同一作品的标题、封面与视频地址。",
    response_description="发布或更新后的作品",
)
async def publish_work(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Work:
    project = await _get_owned_project(db, project_id, user)
    if project.status != ProjectStatus.DONE or not project.final_video_url:
        raise HTTPException(status_code=400, detail="成片未完成，无法发布")
    existing = await db.execute(select(Work).where(Work.project_id == project.id))
    work = existing.scalar_one_or_none()
    if work:
        work.title = project.title
        work.cover_url = project.cover_url
        work.video_url = project.final_video_url
    else:
        work = Work(
            project_id=project.id,
            user_id=user.id,
            title=project.title,
            cover_url=project.cover_url,
            video_url=project.final_video_url,
        )
        db.add(work)
    await db.commit()
    await db.refresh(work)
    return work


@router.get(
    "/works",
    response_model=list[WorkOut],
    summary="获取公开作品列表",
    description="需要登录，按作品编号倒序返回最近 50 个公开作品。",
    response_description="公开作品列表",
)
async def list_works(
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(get_current_user),
) -> list[Work]:
    result = await db.execute(
        select(Work).where(Work.visibility == "public").order_by(Work.id.desc()).limit(50)
    )
    return list(result.scalars().all())


@router.get(
    "/quota",
    summary="获取当前用户额度",
    description="需要登录，返回剩余额度、额度及计费开关、余额、冻结金额和计费倍率。金额提供分和元两种单位。",
    response_description="当前额度与钱包状态",
)
async def quota(user: User = Depends(get_current_user)) -> dict:
    from app.config import get_settings

    settings = get_settings()
    return {
        "quota_left": user.quota_left,
        "quota_enabled": settings.quota_enabled,
        "unlimited": not settings.billing_enabled,
        "billing_enabled": settings.billing_enabled,
        "balance_fen": int(getattr(user, "balance_fen", 0) or 0),
        "frozen_fen": int(getattr(user, "frozen_fen", 0) or 0),
        "balance_yuan": round(int(getattr(user, "balance_fen", 0) or 0) / 100, 2),
        "markup": settings.billing_markup,
    }
