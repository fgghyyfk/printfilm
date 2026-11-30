"""Google Gemini API 独立渠道（生图 + 生视频）：基于官方 google-genai SDK（Interactions API）。

作为独立可选渠道接入，不覆盖现有主渠道或 Promptoll 配置：
- 生图：gemini-nano-banana-2.1（Nano Banana 2.1，推荐）/ gemini-3-pro-image / gemini-3.1-flash-lite-image
- 生视频：gemini-omni-1.2-flash（Gemini Omni 1.2 Flash，3–15 秒，360p/720p/1080p/4k）

在后台「系统设置 → 生图渠道」填写 Gemini API Key 并分别开启生图/生视频开关后，
前台模型选择器会独立列出对应 Google Gemini 模型供选用。
"""

from __future__ import annotations

import asyncio
import base64
import io
import logging
import os
import tempfile
import time
import uuid
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

from app.config import Settings, get_settings
from app.schemas_routing import DefaultModels, LogicalModel, LogicalModelBinding, SystemModelChannel
from app.services import storage

logger = logging.getLogger(__name__)

GEMINI_CHANNEL_ID = "gemini-direct"
GEMINI_CHANNEL_NAME = "Google Gemini"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com"
GEMINI_TASK_PREFIX = "gemini-int:"
GEMINI_FILE_PREFIX = "gemini-file://"

GEMINI_IMAGE_MODELS: dict[str, dict[str, str]] = {
    "gemini-nano-banana-2.1": {
        "label": "Google · Nano Banana 2.1",
        "description": "Google 高效原生生图与多图融合，支持 1K/2K/4K 与最多 14 张参考图",
        "eta_hint": "约 10–30 秒/张",
    },
    "gemini-3-pro-image": {
        "label": "Google · Nano Banana Pro",
        "description": "Google 高品质精细生图与编辑，支持 1K/2K/4K",
        "eta_hint": "约 15–45 秒/张",
    },
    "gemini-3.1-flash-lite-image": {
        "label": "Google · Nano Banana 2 Lite",
        "description": "Google 极速轻量生图，适合快速出草图与批量试错",
        "eta_hint": "约 5–15 秒/张",
    },
}

GEMINI_VIDEO_MODELS: dict[str, dict[str, str]] = {
    "gemini-omni-1.2-flash": {
        "label": "Google · Gemini Omni 1.2 Flash",
        "description": "Google 原生音画视频生成（3–15 秒，支持首尾帧与参考图，最高 4K）",
        "eta_hint": "约 1–4 分钟/镜",
    },
}

VALID_IMAGE_RATIOS = {
    "1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9",
}
VALID_IMAGE_SIZES = {"1K", "2K", "4K"}


def is_gemini_image_model(model_id: str | None) -> bool:
    """判断模型 ID 是否属于 Google Gemini 生图模型。"""
    return (model_id or "").strip().lower() in GEMINI_IMAGE_MODELS


def is_gemini_video_model(model_id: str | None) -> bool:
    """判断模型 ID 是否属于 Google Gemini 生视频模型。"""
    return (model_id or "").strip().lower() in GEMINI_VIDEO_MODELS


def is_gemini_task_id(task_id: str | None) -> bool:
    """判断上游任务 ID 是否由 Gemini Interactions API 提交。"""
    return (task_id or "").strip().startswith(GEMINI_TASK_PREFIX)


def is_gemini_file_url(url: str | None) -> bool:
    """判断成片地址是否为 Gemini Files API 内部协议。"""
    return (url or "").strip().startswith(GEMINI_FILE_PREFIX)


def gemini_api_key(settings: Settings | None = None, flat: dict[str, Any] | None = None) -> str:
    """读取 Gemini API Key（优先 flat 组装态，其次 Settings）。"""
    if flat is not None and flat.get("gemini_api_key") is not None:
        return str(flat.get("gemini_api_key") or "").strip()
    s = settings or get_settings()
    return (getattr(s, "gemini_api_key", "") or "").strip()


def gemini_image_configured(settings: Settings | None = None, flat: dict[str, Any] | None = None) -> bool:
    """是否已开启 Gemini 独立生图渠道且填有 Key。"""
    s = settings or get_settings()
    enabled = bool(flat.get("gemini_image_enabled")) if (flat is not None and "gemini_image_enabled" in flat) else bool(getattr(s, "gemini_image_enabled", False))
    return enabled and bool(gemini_api_key(s, flat))


def gemini_video_configured(settings: Settings | None = None, flat: dict[str, Any] | None = None) -> bool:
    """是否已开启 Gemini 独立生视频渠道且填有 Key。"""
    s = settings or get_settings()
    enabled = bool(flat.get("gemini_video_enabled")) if (flat is not None and "gemini_video_enabled" in flat) else bool(getattr(s, "gemini_video_enabled", False))
    return enabled and bool(gemini_api_key(s, flat))


def gemini_channel(api_key: str, models: list[str]) -> SystemModelChannel:
    """构造 Gemini 运行时独立渠道（不落库，每次组装路由时动态追加）。"""
    return SystemModelChannel(
        id=GEMINI_CHANNEL_ID,
        name=GEMINI_CHANNEL_NAME,
        base_url=GEMINI_BASE_URL,
        api_key=api_key,
        has_api_key=bool(api_key),
        api_format="openai",
        protocol="auto",
        models=models,
        enabled=True,
        sort_order=1010,
    )


def augment_routing(
    channels: list[SystemModelChannel],
    logical_models: list[LogicalModel],
    defaults: DefaultModels,
    flat: dict[str, Any],
    disabled: set[str] | frozenset[str] = frozenset(),
) -> tuple[list[SystemModelChannel], list[LogicalModel], DefaultModels, dict[str, Any]]:
    """开启 Gemini 生图或生视频时，追加独立运行时渠道与逻辑模型，不抢占原默认模型。"""
    key = gemini_api_key(flat=flat)
    img_on = gemini_image_configured(flat=flat)
    vid_on = gemini_video_configured(flat=flat)
    if not key or (not img_on and not vid_on):
        return channels, logical_models, defaults, flat

    existing = {m.id.lower() for m in logical_models}
    added: list[LogicalModel] = []
    channel_models: list[str] = []

    if img_on:
        for mid, meta in GEMINI_IMAGE_MODELS.items():
            channel_models.append(mid)
            if mid.lower() not in existing:
                added.append(
                    LogicalModel(
                        id=mid,
                        name=meta["label"],
                        capability="image",
                        strategy_id=mid,
                        enabled=mid not in disabled,
                        bindings=[
                            LogicalModelBinding(
                                id=f"{GEMINI_CHANNEL_ID}:{mid}",
                                channel_id=GEMINI_CHANNEL_ID,
                                upstream_model=mid,
                            )
                        ],
                    )
                )

    if vid_on:
        for mid, meta in GEMINI_VIDEO_MODELS.items():
            channel_models.append(mid)
            if mid.lower() not in existing:
                added.append(
                    LogicalModel(
                        id=mid,
                        name=meta["label"],
                        capability="video",
                        strategy_id=mid,
                        enabled=mid not in disabled,
                        bindings=[
                            LogicalModelBinding(
                                id=f"{GEMINI_CHANNEL_ID}:{mid}",
                                channel_id=GEMINI_CHANNEL_ID,
                                upstream_model=mid,
                            )
                        ],
                    )
                )

    if not added:
        return channels, logical_models, defaults, flat
    return [*channels, gemini_channel(key, channel_models)], [*logical_models, *added], defaults, flat


def _make_client(api_key: str, timeout_ms: int = 300_000):
    """创建 google-genai Client（懒加载，未装依赖时返回明确中文提示）。"""
    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        raise RuntimeError("未安装 google-genai SDK，请在后端环境中安装 google-genai>=3.5.0") from exc
    return genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=timeout_ms))


def _friendly_error(exc: Exception, action: str) -> str:
    """把 Gemini API 异常转为中文短句，不泄露 Key 或内部栈。"""
    raw = str(exc)
    low = raw.lower()
    if "401" in raw or "api key not valid" in low or "invalid_argument" in low and "key" in low:
        return f"Google Gemini {action}失败：API Key 无效，请在后台「系统设置 → 生图渠道」重新填写"
    if "403" in raw or "permission_denied" in low:
        return f"Google Gemini {action}失败：当前 Key 无权访问该模型或区域受限"
    if "429" in raw or "resource_exhausted" in low or "quota" in low:
        return f"Google Gemini {action}失败：API 额度已用完或请求过于频繁，请稍后重试"
    if "safety" in low or "blocked" in low or "prohibited" in low:
        return f"Google Gemini {action}失败：内容未通过安全审核，请调整提示词或参考图"
    return f"Google Gemini {action}失败：{raw[:200]}"


def _normalize_image_size(size: str | None) -> str:
    """将请求分辨率归一为 Gemini 支持的 1K / 2K / 4K。"""
    s = (size or "").strip().upper()
    if s in VALID_IMAGE_SIZES:
        return s
    if "4096" in s or "3840" in s:
        return "4K"
    if "2048" in s or "2304" in s or "1728" in s or "2560" in s:
        return "2K"
    return "2K"


def _normalize_image_ratio(ratio_hint: str | None) -> str | None:
    """保留 Gemini 支持的画幅字符串；auto 或空值交由模型按参考图推断。"""
    r = (ratio_hint or "").strip()
    return r if r in VALID_IMAGE_RATIOS else None


async def generate_image(
    prompt: str,
    ref_urls: list[str] | None = None,
    *,
    project_id: int | None = None,
    shot_no: int | None = None,
    model: str | None = None,
    size: str | None = None,
    ratio_hint: str | None = None,
    settings: Settings | None = None,
) -> dict[str, Any]:
    """调用 Gemini Interactions API 生图（支持多张参考图融合），落盘到 static/generated/。"""
    from app.services.openai_image import _ref_bytes

    s = settings or get_settings()
    api_key = gemini_api_key(s)
    if not api_key:
        raise RuntimeError("Google Gemini API Key 未配置，请在后台「系统设置 → 生图渠道」填写")

    model_id = (model or getattr(s, "gemini_image_model", "") or "gemini-nano-banana-2.1").strip()
    if model_id not in GEMINI_IMAGE_MODELS:
        model_id = "gemini-nano-banana-2.1"

    input_parts: list[dict[str, Any]] = []
    for url in (ref_urls or [])[:14]:
        _, raw_png = await _ref_bytes(url)
        input_parts.append({
            "type": "image",
            "data": base64.b64encode(raw_png).decode("ascii"),
            "mime_type": "image/png",
        })
    input_parts.append({"type": "text", "text": (prompt or "").strip()})

    response_format: dict[str, Any] = {
        "type": "image",
        "image_size": _normalize_image_size(size),
    }
    ratio = _normalize_image_ratio(ratio_hint)
    if ratio:
        response_format["aspect_ratio"] = ratio

    def _call() -> tuple[bytes, dict[str, Any]]:
        client = _make_client(api_key, timeout_ms=240_000)
        interaction = client.interactions.create(
            model=model_id,
            input=input_parts,
            response_format=response_format,
        )
        img = getattr(interaction, "output_image", None)
        if not img or not getattr(img, "data", None):
            raise RuntimeError("模型未返回图片内容，请调整提示词后重试")
        img_bytes = base64.b64decode(img.data)
        usage_obj = getattr(interaction, "usage", None)
        usage = {
            "provider": "gemini",
            "model": model_id,
            "total_tokens": int(getattr(usage_obj, "total_tokens", 0) or 0),
            "input_tokens": int(getattr(usage_obj, "total_input_tokens", 0) or 0),
            "output_tokens": int(getattr(usage_obj, "total_output_tokens", 0) or 0),
        }
        return img_bytes, usage

    try:
        raw_bytes, usage = await asyncio.to_thread(_call)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Gemini image generation failed model=%s err=%s", model_id, exc)
        raise RuntimeError(_friendly_error(exc, "生图")) from exc

    # 统一转存 PNG 落盘
    with Image.open(io.BytesIO(raw_bytes)) as im:
        im = ImageOps.exif_transpose(im)
        buf = io.BytesIO()
        im.save(buf, format="PNG")
        png_bytes = buf.getvalue()
        actual_size = f"{im.width}x{im.height}"

    folder = storage.project_dir(project_id) if project_id else (storage.GENERATED_ROOT / "gemini")
    folder.mkdir(parents=True, exist_ok=True)
    name = f"shot_{shot_no:03d}_{uuid.uuid4().hex[:8]}.png" if shot_no else f"gemini_{uuid.uuid4().hex[:12]}.png"
    dest = folder / name
    dest.write_bytes(png_bytes)
    usage["size"] = actual_size
    return {"local_path": dest, "model": model_id, "size": actual_size, "provider": "gemini", "usage": usage}


def _upload_image_sync(client: Any, raw_png: bytes) -> tuple[str, str]:
    """把 PNG 字节上传到 Gemini Files API 并等待 ACTIVE，返回 (uri, mime_type)。"""
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
        tf.write(raw_png)
        tmp_path = tf.name
    try:
        uploaded = client.files.upload(file=tmp_path)
        name = getattr(uploaded, "name", None)
        deadline = time.monotonic() + 120.0
        meta = uploaded
        while name and time.monotonic() < deadline:
            state = str(getattr(meta, "state", "") or "").upper()
            if "ACTIVE" in state:
                break
            if "FAILED" in state:
                raise RuntimeError("参考图上传到 Gemini 后处理失败")
            time.sleep(2.0)
            meta = client.files.get(name=name)
        uri = str(getattr(meta, "uri", "") or "")
        mime = str(getattr(meta, "mime_type", "") or "image/png")
        if not uri:
            raise RuntimeError("参考图上传到 Gemini 未返回文件 URI")
        return uri, mime
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


async def submit_video(
    prompt: str,
    *,
    model: str | None = None,
    first_frame: str | None = None,
    last_frame: str | None = None,
    ref_urls: list[str] | None = None,
    duration: int = 8,
    resolution: str = "720p",
    aspect_ratio: str = "16:9",
    settings: Settings | None = None,
) -> str:
    """异步提交 Gemini Omni 1.2 Flash 视频生成任务（background=True），返回 gemini-int:<id>。"""
    from app.services.openai_image import _ref_bytes

    s = settings or get_settings()
    api_key = gemini_api_key(s)
    if not api_key:
        raise RuntimeError("Google Gemini API Key 未配置，请在后台「系统设置 → 生图渠道」填写")

    model_id = (model or getattr(s, "gemini_video_model", "") or "gemini-omni-1.2-flash").strip()
    if model_id not in GEMINI_VIDEO_MODELS:
        model_id = "gemini-omni-1.2-flash"

    # 先在异步上下文拉取参考图字节
    first_png = (await _ref_bytes(first_frame))[1] if first_frame else None
    last_png = (await _ref_bytes(last_frame))[1] if (last_frame and last_frame != first_frame) else None
    ref_pngs = [(await _ref_bytes(u))[1] for u in (ref_urls or [])[:6]]

    sec = max(3, min(10 if (first_frame and last_frame) else 15, int(duration or 8)))
    res = (resolution or "720p").strip().lower()
    if res not in {"360p", "720p", "1080p", "4k"}:
        res = "720p"
    ratio = aspect_ratio if aspect_ratio in {"16:9", "9:16"} else "16:9"

    def _submit() -> str:
        client = _make_client(api_key, timeout_ms=180_000)
        parts: list[dict[str, Any]] = []
        f1_uri = f1_mime = ""
        if first_png is not None:
            f1_uri, f1_mime = _upload_image_sync(client, first_png)
            parts.append({"type": "image", "uri": f1_uri, "mime_type": f1_mime})
        if last_frame:
            if last_frame == first_frame and f1_uri:
                parts.append({"type": "image", "uri": f1_uri, "mime_type": f1_mime})
            elif last_png is not None:
                f2_uri, f2_mime = _upload_image_sync(client, last_png)
                parts.append({"type": "image", "uri": f2_uri, "mime_type": f2_mime})
        for rpng in ref_pngs:
            ru, rm = _upload_image_sync(client, rpng)
            parts.append({"type": "image", "uri": ru, "mime_type": rm})

        text = (prompt or "").strip()
        if first_frame and last_frame:
            hint = "Use the first image as the starting frame and the second image as the final frame."
            text = f"{text}. {hint}" if text else hint
        elif first_frame:
            hint = "Use the first image as the starting frame."
            text = f"{text}. {hint}" if text else hint
        parts.append({"type": "text", "text": text})

        interaction = client.interactions.create(
            model=model_id,
            input=parts,
            response_format={
                "type": "video",
                "delivery": "uri",
                "aspect_ratio": ratio,
                "duration": f"{sec}s",
                "resolution": res,
            },
            background=True,
        )
        iid = str(getattr(interaction, "id", "") or "").strip()
        if not iid:
            raise RuntimeError("Gemini 视频任务提交未返回交互 ID")
        return f"{GEMINI_TASK_PREFIX}{iid}"

    try:
        return await asyncio.to_thread(_submit)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Gemini video submit failed model=%s err=%s", model_id, exc)
        raise RuntimeError(_friendly_error(exc, "生视频")) from exc


async def poll_video(task_id: str, *, settings: Settings | None = None):
    """查询 Gemini Interactions 视频任务状态，返回 TaskResult。"""
    from app.services.ark import TaskResult

    s = settings or get_settings()
    api_key = gemini_api_key(s)
    if not api_key:
        return TaskResult(status="failed", error="Google Gemini API Key 未配置", provider_task_id=task_id)
    iid = task_id.removeprefix(GEMINI_TASK_PREFIX).strip()

    def _poll() -> TaskResult:
        client = _make_client(api_key, timeout_ms=60_000)
        interaction = client.interactions.get(iid)
        status = str(getattr(interaction, "status", "") or "").lower()
        if status == "completed":
            vid = getattr(interaction, "output_video", None)
            uri = str(getattr(vid, "uri", "") or "").strip()
            if not uri:
                return TaskResult(
                    status="failed",
                    error="Google Gemini 视频生成完成但未返回视频文件（可能受区域或安全策略限制）",
                    provider_task_id=task_id,
                    free_terminal=True,
                    upstream_cost_fen=0,
                )
            usage_obj = getattr(interaction, "usage", None)
            total_tokens = int(getattr(usage_obj, "total_tokens", 0) or 0)
            return TaskResult(
                status="succeeded",
                url=f"{GEMINI_FILE_PREFIX}{uri}",
                provider_task_id=task_id,
                total_tokens=total_tokens,
                raw_usage={"provider": "gemini", "interaction_id": iid, "total_tokens": total_tokens},
            )
        if status in {"failed", "cancelled", "canceled"}:
            err = str(getattr(interaction, "error", "") or status)
            return TaskResult(
                status="failed",
                error=f"Google Gemini 生视频失败：{err[:200]}",
                provider_task_id=task_id,
                free_terminal=True,
                upstream_cost_fen=0,
            )
        return TaskResult(status="running", provider_task_id=task_id)

    try:
        return await asyncio.to_thread(_poll)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Gemini video poll transient error task=%s err=%s", task_id, exc)
        return TaskResult(status="running", provider_task_id=task_id)


async def download_video(url: str, dest: Path, *, settings: Settings | None = None) -> None:
    """通过官方 google-genai SDK 下载 Gemini Files API 视频到本地文件。"""
    s = settings or get_settings()
    api_key = gemini_api_key(s)
    if not api_key:
        raise RuntimeError("Google Gemini API Key 未配置，无法下载成片")
    uri = url.removeprefix(GEMINI_FILE_PREFIX).strip()

    def _download() -> None:
        client = _make_client(api_key, timeout_ms=300_000)
        video_bytes = client.files.download(file=uri)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(video_bytes)

    try:
        await asyncio.to_thread(_download)
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(_friendly_error(exc, "下载视频")) from exc
