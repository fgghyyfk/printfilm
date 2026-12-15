"""个人 API 密钥鉴权逻辑与 CLI 下载分发接口单测。"""

from __future__ import annotations

import io
import zipfile

from fastapi import FastAPI
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.testclient import TestClient

from app.api import cli as cli_api
from app.deps import _extract_raw_token
from app.services.api_keys import (
    hash_api_key,
    normalize_scopes,
    resolve_path_scope,
    scope_allows_path,
)
from app.services.cli_bundle import (
    build_cli_bundle_zip,
    get_cli_manifest,
    get_cli_skill_markdown,
    render_install_ps1,
    render_install_sh,
)


def _build_test_app() -> FastAPI:
    """挂载 /api/cli 路由的独立轻量应用，便于纯单测隔离运行。"""
    test_app = FastAPI()
    test_app.include_router(cli_api.router, prefix="/api")
    return test_app


def test_api_key_hash_and_scope_rules() -> None:
    """校验 API 密钥哈希确定性、权限归一化以及最小权限拦截规则。"""
    assert hash_api_key("yc_live_abc") == hash_api_key("yc_live_abc")
    assert len(hash_api_key("yc_live_abc")) == 64

    assert normalize_scopes(None) == ["*"]
    assert normalize_scopes(["media", "writing", "media"]) == ["media", "writing"]
    assert normalize_scopes(["media", "*"]) == ["*"]

    assert resolve_path_scope("/api/tools/run") == "media"
    assert resolve_path_scope("/api/tools/ecom-set/plan") == "ecom"
    assert resolve_path_scope("/api/drama/projects") == "drama"
    assert resolve_path_scope("/api/threejs/render") == "threejs"
    assert resolve_path_scope("/api/writing/deai-lint") == "writing"
    assert resolve_path_scope("/api/admin/users") == "admin"

    # 全权限密钥仍不得访问管理端后台接口
    assert scope_allows_path(["*"], "/api/tools/run") is True
    assert scope_allows_path(["*"], "/api/admin/users") is False

    # 受限密钥仅能访问授权模块 + /api/auth/me 连通性检查
    assert scope_allows_path(["writing"], "/api/writing/deai-polish") is True
    assert scope_allows_path(["writing"], "/api/auth/me") is True
    assert scope_allows_path(["writing"], "/api/tools/run") is False


def test_extract_raw_token_supports_bearer_and_x_api_key() -> None:
    """校验同时支持 Authorization Bearer 与 X-API-Key 请求头。"""

    class _DummyReq:
        def __init__(self, headers: dict[str, str]) -> None:
            self.headers = headers

    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials="yc_live_from_bearer")
    assert _extract_raw_token(creds, _DummyReq({"X-API-Key": "yc_live_from_header"})) == "yc_live_from_bearer"
    assert _extract_raw_token(None, _DummyReq({"X-API-Key": "yc_live_from_header"})) == "yc_live_from_header"
    assert _extract_raw_token(None, _DummyReq({})) is None


def test_cli_bundle_and_public_endpoints() -> None:
    """验证 /api/cli 公开元数据、SKILL.md、安装脚本与动态 ZIP 包生成。"""
    manifest = get_cli_manifest("https://demo.yingchuang.ai")
    assert manifest["module_count"] == 11
    assert manifest["action_count"] >= 100
    assert manifest["downloads"]["bundle_zip"] == "https://demo.yingchuang.ai/api/cli/download/bundle"

    skill = get_cli_skill_markdown("https://demo.yingchuang.ai")
    assert "https://demo.yingchuang.ai" in skill
    assert "yc mcp-serve" in skill

    raw_zip, filename = build_cli_bundle_zip("https://demo.yingchuang.ai")
    assert filename.startswith("yingchuang-cli-") and filename.endswith(".zip")
    with zipfile.ZipFile(io.BytesIO(raw_zip)) as zf:
        names = zf.namelist()
        assert any(name.endswith("/yc") for name in names)
        assert any(name.endswith("/yingchuang_cli/mcp_server.py") for name in names)
        assert any(name.endswith("/SKILL.md") for name in names)
        assert any(name.endswith("/tools-manifest.json") for name in names)

    sh_script = render_install_sh("https://demo.yingchuang.ai")
    ps1_script = render_install_ps1("https://demo.yingchuang.ai")
    assert "https://demo.yingchuang.ai" in sh_script
    assert "https://demo.yingchuang.ai" in ps1_script


def test_cli_http_routes_public_and_auth_guard() -> None:
    """验证 FastAPI 路由注册与未登录访问密钥管理返回 401。"""
    client = TestClient(_build_test_app())

    r_manifest = client.get("/api/cli/manifest")
    assert r_manifest.status_code == 200
    body = r_manifest.json()
    assert body["command"] == "yc"
    assert body["module_count"] == 11

    r_skill = client.get("/api/cli/skill")
    assert r_skill.status_code == 200
    assert "yingchuang-cli" in r_skill.text

    r_zip = client.get("/api/cli/download/bundle")
    assert r_zip.status_code == 200
    assert r_zip.headers["content-type"].startswith("application/zip")

    r_sh = client.get("/api/cli/install.sh")
    assert r_sh.status_code == 200
    assert "curl -fsSL" in r_sh.text

    r_ps1 = client.get("/api/cli/install.ps1")
    assert r_ps1.status_code == 200
    assert "Invoke-WebRequest" in r_ps1.text

    # 未登录访问个人密钥管理必须拒绝
    r_keys = client.get("/api/cli/keys")
    assert r_keys.status_code == 401
