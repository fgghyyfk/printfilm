# -*- coding: utf-8 -*-
"""按 TaskRun 估算预扣金额。"""
from __future__ import annotations

import math

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import Settings, get_settings
from app.models import Project
from app.models_tasks import TaskRun
from app.services.billing.pricing import charge_fen_for_tokens
from app.services.tokenfree_pricing import (
    canonicalize_channel_model_id,
    charge_fen_official_image,
    charge_fen_official_llm,
    charge_fen_official_video,
    ensure_official_rates,
    resolve_billing_image_size,
)
from app.services.kepu_stages import (
    normalize_kepu_pipeline_phase,
    project_audio_ready,
    resolve_kepu_billing_phase,
    shot_image_ready,
    shot_video_ready,
)

__all__ = [
    "estimate_phase_fen",
    "estimate_task_fen",
    "resolve_kepu_billing_phase",
]


def _kepu_video_resolution(project: Project | None, settings: Settings) -> str:
    """科普成片清晰度：设置项；HD 且配置为 480p 时升到 720p（与 pipeline 一致）。"""
    from app.services.seedance_resolutions import project_video_resolution
    return project_video_resolution(project, settings)


def _drama_video_resolution(payload: dict) -> str:
    """漫剧成片默认 720p，与前端与 asset_video 缺省一致。"""
    prepared = payload.get("prepared") if isinstance(payload.get("prepared"), dict) else {}
    raw = str((prepared or {}).get("resolution") or payload.get("resolution") or "").strip()
    return raw or "720p"


def _payload_video_model(payload: dict, settings: Settings) -> str:
    """从任务 payload 取实际视频模型（含 prepared.seedance_body），避免按站点默认 2.0 低估 2.5。"""
    prepared = payload.get("prepared") if isinstance(payload.get("prepared"), dict) else {}
    body = prepared.get("seedance_body") if isinstance(prepared.get("seedance_body"), dict) else {}
    for val in (
        payload.get("model_id"),
        payload.get("model"),
        body.get("model"),
        prepared.get("model_id"),
        prepared.get("model"),
    ):
        text = str(val or "").strip()
        if text:
            return canonicalize_channel_model_id(text) or text
    fallback = str(getattr(settings, "model_video", "") or "").strip()
    return canonicalize_channel_model_id(fallback) or fallback or "seedance-2.5"


_VIDEO_SIZE_LABELS = {"480p", "720p", "1080p"}


def _payload_image_size(payload: dict) -> str:
    """从任务 payload 取生图清晰度；忽略 480p 等视频档。"""
    prepared = payload.get("prepared") if isinstance(payload.get("prepared"), dict) else {}
    gen = payload.get("generation") if isinstance(payload.get("generation"), dict) else {}
    canvas = payload.get("canvas") if isinstance(payload.get("canvas"), dict) else {}
    canvas_gen = canvas.get("generation") if isinstance(canvas.get("generation"), dict) else {}
    for val in (
        payload.get("size"),
        payload.get("image_size"),
        gen.get("size"),
        gen.get("resolution"),
        canvas_gen.get("size"),
        canvas_gen.get("resolution"),
        prepared.get("size"),
        prepared.get("image_size"),
    ):
        text = str(val or "").strip()
        if text:
            return text
    res = str(payload.get("resolution") or "").strip()
    if res and res.lower() not in _VIDEO_SIZE_LABELS:
        return res
    return ""


def _billing_image_size(settings: Settings, *, model: str = "", size: str = "") -> str:
    """计费用清晰度：与 ark 生成侧一致，Pro / sunburst 把 3K·4K 钳到 2K。"""
    return resolve_billing_image_size(settings, model=model, size=size)


def _buffered_fen(fen: int, settings: Settings) -> int:
    """token / 时长类估价乘缓冲；结果至少 1 分。"""
    buf = float(settings.billing_estimate_buffer or 1.2)
    return max(1, math.ceil(max(0, int(fen)) * buf))


def _catalog_image_fen(settings: Settings, *, model: str = "", size: str = "", payload: dict | None = None) -> int:
    """按张官价预扣，不再乘 1.2。缓冲是给 token 低估用的，张价已是结算价。"""
    body = payload if isinstance(payload, dict) else {}
    mid = model or str(body.get("model_id") or body.get("model") or settings.model_image)
    resolved = _billing_image_size(settings, model=mid, size=size or _payload_image_size(body))
    return max(1, int(charge_fen_official_image(settings, model=mid, size=resolved)))


def _estimate_assets_fen(project: Project, settings: Settings) -> int:
    """只估尚未完成的出图 + 整片配音（不含镜头视频）。"""
    shots = list(project.shots or [])
    mode = getattr(project, "pipeline_mode", "") or ""
    # 数字人：分镜图就是上传的半身照，不出图；Three.js 底座不出 AI 图
    avatar = mode == "avatar"
    threejs = mode == "threejs_base"
    need_img = 0 if (avatar or threejs) else sum(1 for s in shots if not shot_image_ready(s))
    # 整片 TTS 一次估算；旁白已就绪（整片文件或全部镜头文件）则不再预扣
    threejs_tts_provider = str((getattr(project, "threejs_spec", None) or {}).get("tts_provider") or "platform").lower()
    if threejs and threejs_tts_provider != "platform":
        need_tts = 0
    else:
        need_tts = 0 if project_audio_ready(project) else 1
    # 数字人：要画的场景图按改图模型张价
    scene = 0
    if avatar:
        from app.services.kepu_avatar_billing import estimate_scene_images_fen

        scene = estimate_scene_images_fen(project, settings)
    if need_img <= 0 and need_tts <= 0 and scene <= 0:
        return 1
    total = scene
    for _ in range(max(need_img, 0)):
        total += _catalog_image_fen(settings)
    if need_tts > 0:
        n = max(len(shots), 1)
        _, c_tts = charge_fen_for_tokens(
            settings.billing_est_tts_tokens * n,
            "tts",
            settings=settings,
        )
        total += _buffered_fen(c_tts, settings)
    return max(total, 1)


def _estimate_privacy_audio_fen(project: Project, settings: Settings, *, possible: bool = False) -> int:
    """内置口播静图兜底沿用既有 TTS 费率；视频阶段预留可能触发的配音。"""
    from app.services.pipeline import _kepu_seedance_native_audio, _project_voice
    from app.services.kepu_privacy_audio import privacy_audio_ready

    if not _kepu_seedance_native_audio(project):
        return 0
    voice = _project_voice(project)
    count = sum(1 for shot in project.shots if (shot.narration or "").strip() and not shot.video_url
                and (possible or shot.video_skip_reason == "privacy")
                and not privacy_audio_ready(project.id, shot, voice))
    if not count:
        return 0
    _, charge = charge_fen_for_tokens(settings.billing_est_tts_tokens * count, "tts", settings=settings)
    return _buffered_fen(charge, settings)


def _estimate_videos_fen(project: Project, settings: Settings) -> int:
    """只估尚未出片的镜头视频。"""
    if (getattr(project, "pipeline_mode", "") or "") == "avatar":
        from app.services.kepu_avatar import estimate_videos_fen

        return max(1, estimate_videos_fen(project))
    shots = [s for s in list(project.shots or []) if not shot_video_ready(s)]
    if not shots:
        return max(1, _estimate_privacy_audio_fen(project, settings))
    total = 0
    mid = _payload_video_model({}, settings)
    from app.services.daihuo.motion import is_daihuo, is_motion_frame, video_duration

    daihuo = is_daihuo(project)
    images = 0
    for sh in shots:
        secs = max(float(sh.duration or 4), 2.0)
        if daihuo:
            # 带货按实际请求时长估；还没有满幅首帧的镜头要先扩图一张
            secs = float(video_duration(sh.duration))
            if not is_motion_frame(sh.image_url):
                images += _catalog_image_fen(settings)
        total += charge_fen_official_video(
            secs,
            settings,
            model=mid,
            resolution=_kepu_video_resolution(project, settings),
        )
    return _buffered_fen(total, settings) + images + _estimate_privacy_audio_fen(project, settings, possible=True)


def estimate_phase_fen(project: Project, phase: str, settings: Settings | None = None) -> int:
    """科普 pipeline 阶段估算：script | assets | videos | compose | produce(兼容→下一段)。"""
    s = settings or get_settings()
    raw = normalize_kepu_pipeline_phase(phase, project)

    if raw == "script":
        charge = charge_fen_official_llm(s.billing_est_llm_tokens, s)
        return _buffered_fen(charge, s)

    if raw == "assets":
        return _estimate_assets_fen(project, s)

    if raw == "videos":
        return _estimate_videos_fen(project, s)

    if raw == "compose":
        if (getattr(project, "pipeline_mode", "") or "") == "threejs_base":
            rate = int(getattr(s, "threejs_render_fen_per_sec", 0) or 0)
            total_sec = sum(max(float(getattr(sh, "duration", 5.5) or 5.5), 2.0) for sh in (project.shots or []))
            return max(0, int(round(total_sec * rate))) if rate > 0 else 0
        return max(1, _estimate_privacy_audio_fen(project, s))

    return _estimate_assets_fen(project, s)


# 纯本地拼接没有 AI 调用，不能因价目服务或钱包承诺阻止执行。
def is_free_local_task(task: TaskRun) -> bool:
    return (task.domain, task.task_type) == ("drama", "episode_compose")


async def estimate_task_fen(db: AsyncSession, task: TaskRun, settings: Settings | None = None) -> int:
    """按 domain + task_type 估算单任务预扣（分）。"""
    if is_free_local_task(task):
        return 0
    s = settings or get_settings()
    # 电商本地 mock 仅使用本地价格目录，保持无 Key、离线可运行。
    offline_ecom = s.ark_mock and task.domain == "studio" and task.task_type in {"ecom_job_image", "ecom_set_image", "ecom_set_plan", "ecom_set_translate"}
    if s.ark_mock and db is not None and (task.domain, task.task_type) == ("kepu", "project_pipeline"):
        from app.models_ecom import EcomJobVideo

        project_id = task.project_id or (task.payload or {}).get("project_id")
        project = await db.get(Project, project_id) if project_id else None
        offline_ecom = bool(project and (project.ecom_set_id or await db.get(EcomJobVideo, project.id)))
    domain = (task.domain or "").strip()
    task_type = (task.task_type or "").strip()
    snapshot = task.billing_snapshot or {}
    if snapshot.get("mode") == "fixed_media":
        total = sum(item["total_fen"] for item in snapshot["items"])
        if domain == "kepu" and task_type == "project_pipeline":
            project = (await db.execute(select(Project).where(Project.id == task.project_id).options(selectinload(Project.shots)))).scalar_one_or_none()
            if project and any(x["capability"] == "image" for x in snapshot["items"]) and not project_audio_ready(project):
                _, tts = charge_fen_for_tokens(s.billing_est_tts_tokens * max(len(project.shots), 1), "tts", settings=s)
                total += _buffered_fen(tts, s)
        return total
    if domain == "drama" and task_type == "episode_compose":
        return 0
    if not offline_ecom:
        await ensure_official_rates(s)
    payload = task.payload if isinstance(task.payload, dict) else {}

    if domain == "kepu" and task_type == "project_pipeline":
        project_id = task.project_id or payload.get("project_id")
        if not project_id:
            charge = charge_fen_official_llm(s.billing_est_llm_tokens, s)
            return _buffered_fen(charge, s)
        result = await db.execute(
            select(Project).where(Project.id == int(project_id)).options(selectinload(Project.shots), selectinload(Project.template))
        )
        project = result.scalar_one_or_none()
        if not project:
            charge = charge_fen_official_llm(s.billing_est_llm_tokens, s)
            return _buffered_fen(charge, s)
        phase = str(payload.get("phase") or "script")
        return estimate_phase_fen(project, phase, settings=s)

    if domain == "kepu":
        if task_type == "threejs_render":
            # Three.js 3D 工作台导出：与报价接口共用 threejs_studio.billing 单一公式
            from app.services.threejs_studio.billing import estimate_threejs_render_quote

            return estimate_threejs_render_quote(
                payload.get("spec") or {},
                fps=int(payload.get("fps") or 30),
                tts_provider=str(payload.get("tts_provider") or "auto"),
                voice_id=str(payload.get("voice_id") or ""),
                render_engine=str(payload.get("render_engine") or "threejs"),
                settings=s,
            )["estimated_fen"]
        if task_type in {"shot_regen_image"}:
            return _catalog_image_fen(s, payload=payload)
        if task_type in {"shot_regen_video"}:
            dur = float(payload.get("duration") or 5)
            project_id = task.project_id or payload.get("project_id")
            project = await db.get(Project, int(project_id)) if project_id else None
            if project is not None and (getattr(project, "pipeline_mode", "") or "") == "avatar":
                from app.services.kepu_avatar_billing import avatar_price_fen_per_sec

                return max(1, int(round(max(dur, 2.0) * avatar_price_fen_per_sec(s, getattr(project, "avatar_resolution", None)))))
            c = charge_fen_official_video(
                max(dur, 2.0),
                s,
                model=_payload_video_model(payload, s),
                resolution=_kepu_video_resolution(project, s),
            )
            return _buffered_fen(c, s)
        if task_type in {"shot_regen_audio", "project_regen_audio"}:
            _, c = charge_fen_for_tokens(s.billing_est_tts_tokens * 3, "tts", settings=s)
            return _buffered_fen(c, s)
        if task_type == "project_compose_only":
            pid = task.project_id or payload.get("project_id")
            project = (await db.execute(select(Project).where(Project.id == int(pid)).options(
                selectinload(Project.shots), selectinload(Project.template)))).scalar_one_or_none() if pid else None
            if project and (getattr(project, "pipeline_mode", "") or "") == "threejs_base":
                return estimate_phase_fen(project, "compose", settings=s)
            return max(1, _estimate_privacy_audio_fen(project, s)) if project else 1
        if task_type == "avatar_auto":
            # 全自动出片：写稿 + 场景图 + 配音 + 对口型，按文稿字数估时长
            from app.services.kepu_avatar_billing import estimate_auto_fen

            project_id = task.project_id or payload.get("project_id")
            project = None
            if project_id:
                project = (await db.execute(select(Project).where(Project.id == int(project_id))
                                            .options(selectinload(Project.shots)))).scalar_one_or_none()
            if project is not None:
                return estimate_auto_fen(project, s)
            llm = charge_fen_official_llm(s.billing_est_llm_tokens, s)
            from app.services.kepu_avatar_billing import avatar_price_fen_per_sec

            return _buffered_fen(llm, s) + 60 * avatar_price_fen_per_sec(s)
        if task_type in {"avatar_look", "avatar_scene"}:
            # 定妆照 / 单段场景重画：按所选改图模型的张价
            from app.services.billing.pricing import user_charge_fen
            from app.services.kepu_avatar_billing import image_cost_fen

            return max(1, user_charge_fen(image_cost_fen(payload.get("model") or None, s), s))

    if domain == "drama":
        if task_type in {"script_summary", "fragment_plan", "agent_chat"}:
            c = charge_fen_official_llm(s.billing_est_llm_tokens, s)
            return _buffered_fen(c, s)
        if task_type == "episode_script":
            total_eps = int(payload.get("total") or payload.get("episode_count") or 1)
            c = charge_fen_official_llm(s.billing_est_llm_tokens * max(total_eps, 1), s)
            return _buffered_fen(c, s)
        if task_type in {"asset_image", "seed_assets"}:
            if task_type == "seed_assets":
                c = charge_fen_official_llm(s.billing_est_llm_tokens * 3, s)
                return _buffered_fen(c, s)
            return _catalog_image_fen(s, payload=payload)
        if task_type in {"asset_video", "fragment_video"}:
            dur = float(payload.get("duration_sec") or payload.get("duration") or 0)
            if dur <= 0 and isinstance(payload.get("prepared"), dict):
                dur = float(payload["prepared"].get("duration") or 0)
            if dur <= 0:
                frag_id = task.fragment_id or (
                    (payload.get("fragment_ids") or [None])[0]
                    if isinstance(payload.get("fragment_ids"), list)
                    else None
                )
                if frag_id:
                    from app.models_drama import DramaEpisodeFragment
                    from app.services.drama.fragment_content_duration import (
                        resolve_seedance_duration_from_content,
                    )

                    frag = await db.get(DramaEpisodeFragment, int(frag_id))
                    if frag is not None:
                        dur = float(
                            resolve_seedance_duration_from_content(
                                frag.content or "",
                                fallback=int(frag.duration_sec or 8),
                            )
                        )
            if dur <= 0:
                dur = 8.0
            c = charge_fen_official_video(
                max(dur, 2.0),
                s,
                model=_payload_video_model(payload, s),
                resolution=_drama_video_resolution(payload),
            )
            c = _buffered_fen(c, s)
            if task_type == "fragment_video":
                c += max(1, _catalog_image_fen(s, payload=payload) // 2)
            return c
        if task_type == "voice_synthesis":
            _, c = charge_fen_for_tokens(s.billing_est_tts_tokens, "tts", settings=s)
            return _buffered_fen(c, s)
        if task_type in {"skill_optimize", "voice_prompt"}:
            c = charge_fen_official_llm(s.billing_est_llm_tokens, s)
            return _buffered_fen(c, s)

    if domain == "kepu" and task_type == "content_expand":
        c = charge_fen_official_llm(s.billing_est_llm_tokens, s)
        return _buffered_fen(c, s)

    if domain == "studio":
        if task_type == "tool_audio":
            _, c = charge_fen_for_tokens(s.billing_est_tts_tokens, "tts", settings=s)
            return _buffered_fen(c, s)
        if task_type == "tool_image":
            return _catalog_image_fen(s, payload=payload)
        if task_type == "ecom_job_image":
            # 电商批量图按用户选择的清晰度估价。
            return _catalog_image_fen(s, size=str(payload.get("clarity") or "2k"), payload=payload)
        if task_type == "ecom_set_image":
            # 套图按所选清晰度匹配官价目录（默认 2K：1920² / 1728×2304），按张官价预扣
            return _catalog_image_fen(s, size=str(payload.get("clarity") or "2k"), payload=payload)
        if task_type in {"ecom_set_plan", "ecom_set_translate"}:
            return max(1, int(s.ecom_set_plan_fen))
        if task_type == "ecom_knowledge":
            # 参考详情整理：每批切片一次视觉调用，按规划价计
            return max(1, int(s.ecom_set_plan_fen)) * max(1, int(payload.get("batches") or 1))
        if task_type == "tool_video":
            dur = float(payload.get("duration") or 5)
            c = charge_fen_official_video(
                max(dur, 2.0),
                s,
                model=_payload_video_model(payload, s),
                resolution=str(payload.get("resolution") or "").strip() or "480p",
            )
            if task_type == "tool_video" and payload.get("tool_id") == "t2v" and not payload.get("video_mode"):
                c += _catalog_image_fen(s, payload=payload)
            return _buffered_fen(c, s)

    c = charge_fen_official_llm(s.billing_est_llm_tokens, s)
    return _buffered_fen(c, s)
