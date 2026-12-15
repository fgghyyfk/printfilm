"""Three.js 科普底座创作接口（目录查询、AI 剧本规划、异步渲染与历史记录）。"""

from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from pathlib import Path
from uuid import uuid4
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user, get_optional_user
from app.models import User
from app.models_tasks import TaskRun
from app.schemas_tasks import TaskCreateRequest
from app.services.billing import run_billed_ephemeral
from app.services.billing.http import http_exception_for_value_error
from app.services.tasks.service import create_task
from app.services.threejs_studio import (
    get_preset_spec,
    get_threejs_catalog,
    normalize_threejs_spec,
    plan_threejs_spec,
)
from app.services.threejs_studio.billing import (
    estimate_threejs_render_quote,
    threejs_rate_fen_per_sec,
)
from app.services.threejs_studio.blender_client import (
    check_blender_health,
    convert_blend_to_glb,
    get_blender_renderer_url,
)
from app.services.threejs_studio.catalog_expanded import OFFICIAL_GLB_MODELS
from app.services import storage
from app.services.threejs_studio.math_curriculum import (
    ensure_scene_audio,
    get_course_audio_manifest,
    get_math_course,
    get_math_curriculum,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/threejs", tags=["threejs"])


class ThreejsPlanRequest(BaseModel):
    """AI 按 Three.js 科普底座规划分镜 JSON 的请求体。"""

    topic: str = Field(..., min_length=2, max_length=6000, description="科普选题或完整旁白文案")
    source_mode: str = Field(default="idea", pattern="^(idea|copy)$", description="输入模式：idea 选题想法 | copy 已有口播文案")
    style_tone: str = Field(default="tech_hardcore", description="表达风格定位")
    scene_count: int = Field(default=4, ge=1, le=8, description="期望分镜幕数（base_ids 为空时生效）")
    base_ids: list[str] = Field(
        default_factory=list,
        description="按幕顺序指定的底座 ID 序列（允许重复）；为空时由 AI 按选题与幕数自动推荐",
    )
    theme: str = Field(default="cyber_lab", description="主视觉主题")
    aspect: str = Field(default="9:16", pattern="^(9:16|16:9)$", description="目标画幅")
    mascot_mode: str = Field(default="none", pattern="^(none|2d_sprite|procedural)$", description="吉祥物槽位模式")
    mascot_image_url: str = Field(default="", max_length=1024, description="2D 角色贴片地址（mascot_mode=2d_sprite 时可选）")


class ThreejsRenderRequest(BaseModel):
    """提交 Three.js 科普底座异步渲染任务的请求体。"""

    spec: dict[str, Any] = Field(..., description="标准 Three.js 剧本 JSON")
    aspect: str = Field(default="9:16", pattern="^(9:16|16:9)$", description="导出画幅")
    fps: int = Field(default=30, ge=24, le=60, description="导出帧率（30 或 60）")
    render_engine: str = Field(
        default="threejs",
        pattern="^(threejs|blender|blender_cycles)$",
        description="渲染引擎档位：threejs 标准版 | blender 电影级 EEVEE GPU | blender_cycles 漫剧光追 Cycles GPU",
    )
    voice_id: str = Field(default="", max_length=128, description="配音音色 ID（空则用平台默认）")
    tts_provider: str = Field(default="auto", pattern="^(auto|edge_tts|local_indextts|none)$", description="配音引擎策略")
    bgm_mode: str = Field(default="auto", pattern="^(auto|math_bgm|acestep|none)$", description="背景音乐策略")
    mascot_mode: str | None = Field(default=None, pattern="^(none|2d_sprite|procedural)$", description="覆盖剧本中的吉祥物模式")
    mascot_image_url: str = Field(default="", max_length=1024, description="2D 角色贴片地址")


class ThreejsQuoteRequest(BaseModel):
    """Three.js 渲染导出报价请求体（与渲染请求共用影响价格的参数）。"""

    spec: dict[str, Any] = Field(..., description="标准 Three.js 剧本 JSON")
    aspect: str = Field(default="9:16", pattern="^(9:16|16:9)$", description="导出画幅")
    fps: int = Field(default=30, ge=24, le=60, description="导出帧率（30 或 60）")
    render_engine: str = Field(default="threejs", pattern="^(threejs|blender|blender_cycles)$", description="渲染引擎档位")
    voice_id: str = Field(default="", max_length=128, description="配音音色 ID")
    tts_provider: str = Field(default="auto", pattern="^(auto|edge_tts|local_indextts|none)$", description="配音引擎策略")
    bgm_mode: str = Field(default="auto", pattern="^(auto|math_bgm|acestep|none)$", description="背景音乐策略")


def _serialize_threejs_task(task: TaskRun) -> dict[str, Any]:
    """将 TaskRun 格式化为前端友好的 Three.js 渲染任务摘要。"""
    res = task.result_payload if isinstance(task.result_payload, dict) else {}
    payload = task.payload if isinstance(task.payload, dict) else {}
    spec = payload.get("spec") if isinstance(payload.get("spec"), dict) else {}
    return {
        "task_id": task.id,
        "status": task.status,
        "progress": res.get("progress", 100 if task.status == "succeeded" else 0),
        "stage": res.get("stage") or "",
        "error_message": task.error_message,
        "title": res.get("title") or spec.get("series") or "Three.js 科普视频",
        "aspect": res.get("aspect") or payload.get("aspect") or spec.get("aspect") or "9:16",
        "render_engine": res.get("render_engine") or payload.get("render_engine") or "threejs",
        "duration": res.get("duration") or spec.get("total_duration"),
        "video_url": res.get("video_url"),
        "cover_url": res.get("cover_url"),
        "spec_url": res.get("spec_url"),
        "synced_spec": res.get("synced_spec"),
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "finished_at": task.finished_at.isoformat() if task.finished_at else None,
        "billing_estimate_fen": int(task.billing_estimate_fen or 0),
        "billing_status": task.billing_status,
    }


@router.get(
    "/catalog",
    summary="获取 Three.js 科普底座目录",
    description="需要登录，返回可用 3D 底座、配色主题、吉祥物模式及示例预设剧本。",
)
async def catalog(_user: User = Depends(get_current_user)) -> dict[str, Any]:
    """返回前端展示与预览所需的全部底座元数据，并附带双档位渲染引擎在线状态与单价。"""
    base_catalog = get_threejs_catalog()
    blender_status = await check_blender_health()
    return {
        **base_catalog,
        "render_engines": [
            {
                "id": "threejs",
                "name": "标准版（Three.js WebGL）",
                "badge": "所见即所得",
                "desc": "与浏览器预览完全一致，速度快、消耗点数低",
                "rate_fen_per_sec": threejs_rate_fen_per_sec(render_engine="threejs"),
                "available": True,
            },
            {
                "id": "blender",
                "name": "电影级精渲（Blender GPU）",
                "badge": "RTX 3090 光影",
                "desc": "EEVEE Next 物理光影、次表面粘土质感与柔和阴影，多幕 GPU 并发出片",
                "rate_fen_per_sec": threejs_rate_fen_per_sec(render_engine="blender"),
                "available": bool(blender_status.get("available")),
                "active_jobs": int(blender_status.get("active_jobs") or 0),
            },
            {
                "id": "blender_cycles",
                "name": "漫剧光追档（Cycles GPU）",
                "badge": "皮克斯级光追",
                "desc": "RTX 3090 Cycles 路径追踪 + AI 降噪 + 浅景深，自动挂载全彩 2K PBR 角色高模",
                "rate_fen_per_sec": threejs_rate_fen_per_sec(render_engine="blender_cycles"),
                "available": bool(blender_status.get("available")),
                "active_jobs": int(blender_status.get("active_jobs") or 0),
            },
        ],
    }


@router.get(
    "/presets/{preset_id}",
    summary="获取单个示例预设剧本",
)
async def get_preset(
    preset_id: str,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """按 preset_id 返回对应示例 JSON 剧本。"""
    spec = get_preset_spec(preset_id)
    if spec is None:
        raise HTTPException(status_code=404, detail="预设剧本不存在")
    return {"id": preset_id, "spec": spec}


@router.get(
    "/math-curriculum",
    summary="获取小学 1~6 年级数学 3D 动画课程案例馆",
    description="需要登录，返回年级/领域元数据、全库统计与 36 集课程摘要（不含完整 spec），支持按年级、领域与关键词筛选。",
)
async def math_curriculum(
    grade: int | None = Query(None, ge=1, le=6, description="年级 1~6，留空为全部"),
    domain: str | None = Query(None, max_length=32, description="知识领域 ID，留空为全部"),
    q: str | None = Query(None, max_length=60, description="搜索关键词（标题/知识要点/口诀）"),
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """返回案例馆首屏课程摘要列表。"""
    return get_math_curriculum(grade=grade, domain=domain, q=q)


@router.get(
    "/math-curriculum/{course_id}",
    summary="获取单集数学 3D 动画课程详情",
    description="需要登录，返回单集完整 spec（可直接用于 3D 播放器与工作台二创）与章节大纲。",
)
async def math_course_detail(
    course_id: str,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """按课程 ID 返回单集完整详情。"""
    course = get_math_course(course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="数学课程不存在")
    return course


@router.get(
    "/math-curriculum/{course_id}/audio-manifest",
    summary="查询单集数学课老师配音缓存清单",
    description="需要登录，只读检查本集各幕配音是否已合成（不触发合成），返回已就绪幕的音频地址、真实时长与句级字幕。",
)
async def math_course_audio_manifest(
    course_id: str,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """返回本集各幕配音缓存就绪情况。"""
    try:
        return get_course_audio_manifest(course_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="数学课程不存在") from exc


@router.get(
    "/math-curriculum/{course_id}/scenes/{scene_idx}/audio",
    summary="获取（必要时即时合成）某一幕的老师配音",
    description="需要登录，命中磁盘缓存直接返回；否则用 edge-tts 温柔女声逐句合成并混入课堂 BGM，返回音频地址、真实时长与精确 cues。",
)
async def math_scene_audio(
    course_id: str,
    scene_idx: int,
    _user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """返回某一幕的配音音频与句级时间轴。"""
    try:
        return await ensure_scene_audio(course_id, scene_idx)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="数学课程不存在") from exc
    except IndexError as exc:
        raise HTTPException(status_code=404, detail="该幕不存在") from exc
    except Exception as exc:  # noqa: BLE001 - 合成失败统一转为中文短句，不回传堆栈
        logger.exception("数学课配音合成失败 %s 第 %s 幕", course_id, scene_idx)
        raise HTTPException(status_code=502, detail="老师配音生成失败，请稍后重试") from exc


@router.post(
    "/plan",
    summary="AI 生成 Three.js 科普分镜剧本",
    description="需要登录，根据选题与选中的底座调用平台 LLM 生成标准 JSON 分镜剧本，可直接用于 3D 实时预览与渲染。",
)
async def plan_spec(
    body: ThreejsPlanRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """调用 LLM 规划 Three.js 科普底座分镜 JSON 并留痕任务。"""
    async def _do_plan() -> tuple[dict[str, Any], bool]:
        return await plan_threejs_spec(
            body.topic,
            source_mode=body.source_mode,
            style_tone=body.style_tone,
            base_ids=body.base_ids,
            scene_count=body.scene_count,
            theme=body.theme,
            aspect=body.aspect,
            mascot_mode=body.mascot_mode,
            mascot_image_url=body.mascot_image_url,
        )

    try:
        task, (spec, used_fallback) = await run_billed_ephemeral(
            db,
            user,
            domain="kepu",
            task_type="threejs_plan",
            executor=_do_plan,
            payload={
                "topic_len": len(body.topic),
                "bases": body.base_ids,
                "scene_count": body.scene_count,
                "aspect": body.aspect,
            },
            billable=False,
            commit=True,
        )
    except ValueError as exc:
        raise http_exception_for_value_error(exc) from exc

    return {
        "task_id": task.id,
        "spec": spec,
        "used_fallback": used_fallback,
    }


@router.post(
    "/quote",
    summary="Three.js 渲染导出点数报价",
    description="需要登录；返回透明报价、当前可用余额（余额 - 冻结）与是否足额。与提交渲染时的预扣同一公式。",
)
async def quote_render(
    body: ThreejsQuoteRequest,
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """按剧本时长、帧率与配音策略返回透明报价；未登录时 balance_fen 为 null。"""
    quote = estimate_threejs_render_quote(
        body.spec,
        fps=body.fps,
        tts_provider=body.tts_provider,
        voice_id=body.voice_id,
        render_engine=body.render_engine,
    )
    balance: int | None = None
    sufficient = True
    if user is not None:
        balance = int(user.balance_fen or 0) - int(user.frozen_fen or 0)
        sufficient = (not quote["billing_enabled"]) or balance >= int(quote["estimated_fen"])
    return {**quote, "aspect": body.aspect, "bgm_mode": body.bgm_mode,
            "balance_fen": balance, "sufficient": sufficient}


@router.post(
    "/render",
    summary="提交 Three.js 科普视频渲染任务",
    description="需要登录，校验剧本后提交至映创进程内任务平台执行配音对齐、WebGL 逐帧渲染与 FFmpeg 合成。",
)
async def submit_render(
    body: ThreejsRenderRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """校验 Three.js 剧本并创建异步渲染 TaskRun。"""
    try:
        normalized = normalize_threejs_spec(
            body.spec,
            aspect=body.aspect,
            fps=body.fps,
            mascot_mode=body.mascot_mode,
            mascot_image_url=body.mascot_image_url,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    if body.render_engine in ("blender", "blender_cycles"):
        if not get_blender_renderer_url():
            raise HTTPException(status_code=503, detail="当前未配置 Blender GPU 电影级渲染节点")
        health = await check_blender_health(force=True)
        if not health.get("available"):
            raise HTTPException(status_code=503, detail="Blender GPU 渲染节点暂不在线，请稍后重试或改用标准版")

    try:
        task = await create_task(
            db,
            user,
            TaskCreateRequest(
                domain="kepu",
                task_type="threejs_render",
                payload={
                    "spec": normalized,
                    "aspect": normalized["aspect"],
                    "fps": normalized["fps"],
                    "render_engine": body.render_engine,
                    "voice_id": body.voice_id,
                    "tts_provider": body.tts_provider,
                    "bgm_mode": body.bgm_mode,
                    "mascot_mode": body.mascot_mode,
                    "mascot_image_url": body.mascot_image_url,
                },
            ),
        )
    except ValueError as exc:
        raise http_exception_for_value_error(exc) from exc

    return _serialize_threejs_task(task)


@router.get(
    "/tasks/{task_id}",
    summary="查询 Three.js 渲染任务状态",
)
async def get_render_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """查询当前用户提交的单个 Three.js 渲染任务进度与结果。"""
    row = (
        await db.execute(
            select(TaskRun).where(
                TaskRun.id == task_id,
                TaskRun.requested_by == user.id,
                TaskRun.domain == "kepu",
                TaskRun.task_type == "threejs_render",
            )
        )
    ).scalar_one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="渲染任务不存在")
    return _serialize_threejs_task(row)


@router.get(
    "/history",
    summary="获取当前用户的 Three.js 渲染历史",
)
async def list_render_history(
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """按时间倒序返回用户最近的 Three.js 科普渲染记录。"""
    rows = (
        await db.execute(
            select(TaskRun)
            .where(
                TaskRun.requested_by == user.id,
                TaskRun.domain == "kepu",
                TaskRun.task_type == "threejs_render",
            )
            .order_by(desc(TaskRun.id))
            .limit(limit)
        )
    ).scalars().all()
    return {"items": [_serialize_threejs_task(row) for row in rows]}


_MAX_GLB_UPLOAD_BYTES = 30 * 1024 * 1024


def _user_models_dir(user_id: int) -> Path:
    d = storage.GENERATED_ROOT / "threejs_models" / f"u{int(user_id)}"
    d.mkdir(parents=True, exist_ok=True)
    return d


@router.get(
    "/models",
    summary="获取 Blender 精模 .glb 模型库",
    description="需要登录；返回平台官方精模 .glb 资产及当前用户上传/转换的个人模型。",
)
async def list_glb_models(user: User = Depends(get_current_user)) -> dict[str, Any]:
    """列出官方与个人 .glb 3D 模型资产。"""
    mine: list[dict[str, Any]] = []
    if user is not None:
        udir = storage.GENERATED_ROOT / "threejs_models" / f"u{int(user.id)}"
        if udir.exists():
            for f in sorted(udir.glob("*.glb"), key=lambda p: p.stat().st_mtime, reverse=True)[:30]:
                mine.append({
                    "id": f.stem,
                    "name": f.stem.split("_", 1)[1] if "_" in f.stem else f.stem,
                    "category": "我的上传",
                    "desc": f"个人 3D 模型（{round(f.stat().st_size / 1024)} KB）",
                    "url": f"/static/generated/threejs_models/u{int(user.id)}/{f.name}",
                    "default_animation": "turntable",
                    "is_custom": True,
                })
    return {"official": OFFICIAL_GLB_MODELS, "custom": mine}


@router.post(
    "/models/upload",
    summary="上传 .glb 或在线将 Blender .blend 转为 Three.js .glb",
    description="需要登录；支持直接上传 .glb（即时可用），或上传 Blender 源文件 .blend 由渲染服务转为网页 .glb。单文件上限 30MB。",
)
async def upload_glb_or_blend(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """接收用户 .glb 或 .blend 文件并落盘为可直接在线预览的 .glb 地址。"""
    from app.services.upload_guard import read_upload_limited, validate_glb_or_blend_magic

    filename = (file.filename or "model.glb").strip()
    ext = Path(filename).suffix.lower()
    if ext not in {".glb", ".blend"}:
        raise HTTPException(status_code=400, detail="仅支持上传 .glb 模型或 Blender .blend 工程文件")

    raw = await read_upload_limited(
        file,
        max_bytes=_MAX_GLB_UPLOAD_BYTES,
        empty_detail="文件为空",
        too_large_detail="文件超过 30MB 上限",
    )
    validate_glb_or_blend_magic(raw, ext)

    converted = False
    if ext == ".blend":
        try:
            glb_bytes = await convert_blend_to_glb(raw)
            converted = True
        except RuntimeError as exc:
            logger.warning("Blender 模型转换失败: %s", exc)
            raise HTTPException(status_code=502, detail="Blender 模型转换服务暂不可用，请稍后重试") from exc
    else:
        glb_bytes = raw

    safe_stem = "".join(ch for ch in Path(filename).stem if ch.isalnum() or ch in ("-", "_", "\u4e00" <= ch <= "\u9fff"))[:32] or "model"
    # 安全文件名只保留 ASCII 字母数字与下划线，展示名保留原文件名
    ascii_stem = "".join(ch for ch in Path(filename).stem if ch.isascii() and (ch.isalnum() or ch in ("-", "_")))[:28] or "model"
    out_name = f"{uuid4().hex[:8]}_{ascii_stem}.glb"
    out_path = _user_models_dir(user.id) / out_name
    out_path.write_bytes(glb_bytes)
    return {
        "id": out_path.stem,
        "name": Path(filename).stem[:32] or safe_stem,
        "url": f"/static/generated/threejs_models/u{int(user.id)}/{out_name}",
        "size": len(glb_bytes),
        "converted_from_blend": converted,
    }
