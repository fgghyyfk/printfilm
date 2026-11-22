"""文本/视觉改走 Promptoll：开关打开时不再用主渠道（如欠费的方舟），关掉或没 Key 时照旧。"""

import json

import httpx
import pytest

from app.config import Settings
from app.schemas_routing import DefaultModels, LogicalModel, LogicalModelBinding, SystemModelChannel
from app.services import llm_client
from app.services.model_settings import RoutingSnapshot


@pytest.fixture
def client(monkeypatch):
    """主渠道配好 deepseek，返回 (改设置函数, 已发请求列表)。"""
    settings = Settings(_env_file=None, debug=False, promptoll_api_key="pt-key", model_vision="doubao-seed-2-0-lite")
    monkeypatch.setattr("app.config.get_settings", lambda: settings)
    monkeypatch.setattr(llm_client, "get_settings", lambda: settings)
    channel = SystemModelChannel(id="ark", name="Ark", base_url="https://ark.test/v3", api_key="ark-key",
                                 has_api_key=True, models=["deepseek-ark"])
    model = LogicalModel(id="deepseek-ark", capability="text", bindings=[
        LogicalModelBinding(channel_id="ark", upstream_model="deepseek-ark")])
    monkeypatch.setattr("app.services.model_settings._routing_snapshot", RoutingSnapshot(
        channels=[channel], logical_models=[model], default_models=DefaultModels(text_model="deepseek-ark")))
    requests = []

    def respond(request):
        requests.append(request)
        return httpx.Response(200, json={"choices": [{"message": {"content": "ok"}}]})

    client_type = httpx.AsyncClient
    monkeypatch.setattr(llm_client.httpx, "AsyncClient", lambda **kw: client_type(transport=httpx.MockTransport(respond), **kw))
    return (lambda **kw: [setattr(settings, k, v) for k, v in kw.items()]), requests


async def test_text_and_vision_use_promptoll_when_enabled(client):
    """开启后文本用 deepseek-v4-flash、视觉用 qwen3-vl-plus，都发到 Promptoll，带 Promptoll Key。"""
    configure, requests = client
    configure(promptoll_text_enabled=True)
    await llm_client.chat_completions("s", "u")
    await llm_client.chat_completions_vision("s", "看图", ["data:image/png;base64,AA"])
    bodies = [json.loads(r.content) for r in requests]
    assert [b["model"] for b in bodies] == ["deepseek-v4-flash", "qwen3-vl-plus"]
    assert bodies[0]["thinking"] == {"type": "disabled"}
    assert all(str(r.url) == "https://api.promptoll.com/v1/chat/completions" for r in requests)
    assert all(r.headers["authorization"] == "Bearer pt-key" for r in requests)


@pytest.mark.parametrize("kw", [{"promptoll_text_enabled": False}, {"promptoll_text_enabled": True, "promptoll_api_key": ""}],
                         ids=["off", "no-key"])
async def test_main_channel_when_off_or_no_key(client, kw):
    """未开启或没填 Promptoll Key：仍走主渠道。"""
    configure, requests = client
    configure(**kw)
    await llm_client.chat_completions("s", "u")
    assert str(requests[0].url) == "https://ark.test/v3/chat/completions"
    assert json.loads(requests[0].content)["model"] == "deepseek-ark"
