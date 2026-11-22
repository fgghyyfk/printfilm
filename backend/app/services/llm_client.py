"""OpenAI 兼容文字模型客户端（任意兼容上游：Kimi / DeepSeek / OpenAI 等）。"""

from __future__ import annotations

import json
import logging
from typing import Any

import httpx

from app.config import get_settings
from app.services.logical_model_router import (
    resolve_logical_model,
    resolve_logical_model_id,
    resolve_upstream_model,
)
from app.services.tasks.upstream import observed_request

logger = logging.getLogger(__name__)

# DEFAULT_MAX_TOKENS 分集正文等结构化输出需要足够 completion 空间
DEFAULT_MAX_TOKENS = 32768


class LlmUnavailableError(RuntimeError):
    """文字 LLM 未配置或不可用。"""


# 解析 LLM API Key（对齐 manju resolveOpenaiApiKey）
def resolve_llm_api_key() -> str:
    key = (get_settings().openai_api_key or "").strip()
    if not key:
        raise LlmUnavailableError(
            "未配置 OPENAI_API_KEY，无法调用文字模型。"
            "请在管理后台「系统设置 → 模型」填写 TokenFree API Key 并选择文本模型。"
        )
    return key


# 解析 OpenAI 兼容 Base URL
def resolve_llm_base_url() -> str:
    base = (get_settings().openai_base_url or "").strip().rstrip("/")
    if base:
        return base
    return "https://api.openai.com/v1"


PROMPTOLL_TEXT_BASE = "https://api.promptoll.com/v1"


def promptoll_text_route() -> tuple[str, str, str, str] | None:
    """文本改走 Promptoll 时返回 (base, api_key, 文本模型, 视觉模型)；未开启或没 Key 返回 None。"""
    s = get_settings()
    key = (s.promptoll_api_key or "").strip()
    if not s.promptoll_text_enabled or not key:
        return None
    text = (s.promptoll_text_model or "").strip() or "deepseek-v4-flash"
    vision = (s.promptoll_vision_model or "").strip() or "qwen3-vl-plus"
    return PROMPTOLL_TEXT_BASE, key, text, vision


# kimi / deepseek-v4 默认 thinking 会占满 token、content 常为空；结构化产出统一关闭
def _llm_extra_body(model: str) -> dict[str, Any]:
    mid = (model or "").strip().lower()
    if mid.startswith("kimi") or mid.startswith("deepseek"):
        return {"thinking": {"type": "disabled"}}
    return {}


# 从 chat/completions 响应提取正文
def _message_content(data: dict[str, Any]) -> str:
    choices = data.get("choices") or []
    if not choices:
        return ""
    message = choices[0].get("message") or {}
    content = message.get("content")
    if content:
        return str(content)
    # 部分兼容网关把结果放在 reasoning_content
    reasoning = message.get("reasoning_content")
    return str(reasoning or "")


# 调用 OpenAI 兼容 chat/completions
async def chat_completions(
    system: str,
    user: str,
    *,
    temperature: float = 0.6,
    max_tokens: int = DEFAULT_MAX_TOKENS,
    timeout: float = 300.0,
    response_format: dict[str, Any] | None = None,
) -> str:
    settings = get_settings()
    promptoll = promptoll_text_route()
    route = None
    if promptoll is None:
        # Apply managed model switches before falling back to environment credentials.
        try:
            resolve_upstream_model("text", None)
        except ValueError as exc:
            raise LlmUnavailableError(str(exc)) from exc
        route = resolve_logical_model("text", resolve_logical_model_id("text", None))
    if promptoll:
        base, api_key, model, _ = promptoll
    elif route:
        api_key = route.api_key
        model = (route.upstream_model or "").strip()
        base = route.base_url.rstrip("/") or resolve_llm_base_url()
    else:
        api_key = resolve_llm_api_key()
        model = (settings.model_llm or "").strip()
        base = resolve_llm_base_url()
    if not model:
        raise LlmUnavailableError(
            "未解析到可用文字模型。请在管理后台填写 TokenFree API Key，拉取并选择文本模型。"
        )
    # kimi 系列仅允许 temperature=0.6，其它值会 400
    effective_temperature = 0.6 if model.lower().startswith("kimi") else temperature

    payload: dict[str, Any] = {
        "model": model,
        "temperature": effective_temperature,
        "max_tokens": max_tokens,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }
    extra = _llm_extra_body(model)
    if extra:
        payload.update(extra)
    if response_format:
        payload["response_format"] = response_format

    logger.info(
        "调用文字 LLM model=%s base=%s user_len=%s max_tokens=%s",
        model,
        base,
        len(user or ""),
        max_tokens,
    )
    data = await _post_chat(base=base, api_key=api_key, payload=payload, timeout=timeout)
    content = _message_content(data)
    logger.info("文字 LLM 返回 content_len=%s", len(content))
    return content


# 发送 chat/completions 请求并解析 JSON（文字与视觉共用）
async def _post_chat(*, base: str, api_key: str, payload: dict[str, Any], timeout: float) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=timeout) as client:
        res = await observed_request(client, "POST",
            f"{base}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
        )
        if res.status_code >= 400:
            raise RuntimeError(f"LLM error {res.status_code}: {res.text[:800]}")
        body = (res.text or "").strip()
        if not body:
            raise RuntimeError(f"LLM 返回空响应体 (HTTP {res.status_code})")
        lowered = body[:256].lower()
        if lowered.startswith("<!doctype") or lowered.startswith("<html"):
            raise RuntimeError(
                f"LLM 渠道 Base URL 配置错误（返回了网页 HTML 而非 API JSON）。"
                f"当前 base={base}，请检查管理后台「模型渠道」的 Base URL 是否为 OpenAI 兼容 API 地址"
                f"（如 https://api.deepseek.com 或 https://api.moonshot.cn/v1），而非网站首页。"
            )
        try:
            return res.json()
        except json.JSONDecodeError as exc:
            raise RuntimeError(f"LLM 响应不是合法 JSON: {body[:200]}") from exc


# 解析文本渠道的 (base, api_key)，视觉模型复用同一渠道
def _resolve_text_channel() -> tuple[str, str]:
    promptoll = promptoll_text_route()
    if promptoll:
        return promptoll[0], promptoll[1]
    route = resolve_logical_model("text", resolve_logical_model_id("text", None))
    if route:
        return (route.base_url.rstrip("/") or resolve_llm_base_url()), route.api_key
    return resolve_llm_base_url(), resolve_llm_api_key()


# 调用视觉模型：文本 + 图片（URL 或 data URI），返回模型输出文本
async def chat_completions_vision(
    system: str,
    text: str,
    image_urls: list[str],
    *,
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 4096,
    timeout: float = 180.0,
    response_format: dict[str, Any] | None = None,
) -> str:
    settings = get_settings()
    promptoll = promptoll_text_route()
    vision_model = (model or (promptoll[3] if promptoll else settings.model_vision) or "").strip()
    if not vision_model:
        raise LlmUnavailableError("未配置视觉模型（MODEL_VISION）")
    base, api_key = _resolve_text_channel()
    content: list[dict[str, Any]] = [{"type": "text", "text": text}]
    for url in image_urls:
        content.append({"type": "image_url", "image_url": {"url": url}})
    payload: dict[str, Any] = {
        "model": vision_model,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": content},
        ],
    }
    # Seed 系列默认开启深度思考，规划任务不需要，关掉以提速
    if vision_model.lower().startswith(("seed-", "dola-seed", "doubao-seed")):
        payload["thinking"] = {"type": "disabled"}
    if response_format:
        payload["response_format"] = response_format
    logger.info("调用视觉 LLM model=%s base=%s images=%s", vision_model, base, len(image_urls))
    data = await _post_chat(base=base, api_key=api_key, payload=payload, timeout=timeout)
    return _message_content(data)
