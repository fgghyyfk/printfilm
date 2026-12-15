# -*- coding: utf-8 -*-
"""公网安全加固回归测试：覆盖认证、会话吊销、越权防护、注入/XSS/SSRF 阻断、上传校验与配置硬校验。"""
from __future__ import annotations

import io
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from PIL import Image
from pydantic import ValidationError
from starlette.datastructures import UploadFile
from starlette.requests import Request

from app.api.auth import register
from app.api.cli import _resolve_server_url
from app.config import Settings, get_settings
from app.deps import _user_from_bearer, require_jwt_user
from app.main import app
from app.marketplace.schemas import EpisodeInput, SeriesInput, WorkInput
from app.schemas import ChangePasswordRequest, LoginRequest, RegisterRequest
from app.schemas_settings import AdminModelSettingsPatch, model_config_field_names
from app.services import auth_guard, model_settings, register_limit
from app.services.auth import create_access_token, hash_password, verify_password
from app.services.ffmpeg_compose import _escape_drawtext
from app.services.threejs_studio.planner import normalize_threejs_spec
from app.services.upload_guard import (
    detect_and_validate_image,
    read_upload_limited,
    validate_glb_or_blend_magic,
)

REPO_ROOT = Path(__file__).resolve().parents[2]


def _make_request(
    *,
    path: str = "/api/test",
    method: str = "POST",
    headers: dict[str, str] | None = None,
    client_host: str = "10.0.0.1",
    body: bytes = b"",
) -> Request:
    raw_headers = [(k.lower().encode(), v.encode()) for k, v in (headers or {}).items()]

    async def receive():
        return {"type": "http.request", "body": body, "more_body": False}

    return Request(
        {
            "type": "http",
            "method": method,
            "path": path,
            "query_string": b"",
            "headers": raw_headers,
            "client": (client_host, 12345),
            "scheme": "https",
            "server": ("yc.apiunion.com", 443),
        },
        receive=receive,
    )


# ---- 1. 生产配置硬校验 & MultiFernet 密钥轮换 ----
def test_production_rejects_default_or_short_secret_key():
    s = Settings(app_env="production", debug=False, secret_key="dev-secret-change-me", cors_origins="https://yc.apiunion.com")
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        s.validate_production_security()

    s_short = Settings(app_env="production", debug=False, secret_key="too-short", cors_origins="https://yc.apiunion.com")
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        s_short.validate_production_security()


def test_production_rejects_wildcard_or_empty_cors():
    strong_key = "a" * 48
    s_star = Settings(app_env="production", debug=False, secret_key=strong_key, cors_origins="*")
    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        s_star.validate_production_security()

    s_empty = Settings(app_env="production", debug=False, secret_key=strong_key, cors_origins="  ")
    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        s_empty.validate_production_security()

    s_ok = Settings(app_env="production", debug=False, secret_key=strong_key, cors_origins="https://yc.apiunion.com")
    s_ok.validate_production_security()


def test_multifernet_rotation_decrypts_legacy_secret_key(monkeypatch):
    monkeypatch.setattr(get_settings(), "secret_key", "legacy-secret-key-0123456789abcdef")
    monkeypatch.setattr(get_settings(), "settings_encryption_keys", "")
    enc = model_settings._encrypt_secret("sk-live-secret-123")
    assert enc.startswith("enc:") and "sk-live-secret-123" not in enc

    # 启用独立新加密密钥后，仍能兼容解密旧 secret_key 加密的密文
    monkeypatch.setattr(get_settings(), "settings_encryption_keys", "new-enc-key-9876543210fedcba987654")
    assert model_settings._decrypt_secret(enc) == "sk-live-secret-123"


# ---- 2. 认证防爆破、IP 伪造阻断、弱密码与令牌吊销 ----
def test_client_ip_ignores_xff_from_direct_public_peer():
    req = _make_request(
        headers={"x-forwarded-for": "1.2.3.4"},
        client_host="203.0.113.5",
    )
    assert register_limit.client_ip(req) == "203.0.113.5"

    # 来自内网可信代理时仍取 XFF 最右公网地址
    req_proxy = _make_request(
        headers={"x-forwarded-for": "1.2.3.4, 8.8.8.8, 172.18.0.2"},
        client_host="10.10.1.10",
    )
    assert register_limit.client_ip(req_proxy) == "8.8.8.8"


def test_login_brute_force_lockout_and_clear(monkeypatch):
    auth_guard._memory.clear()
    monkeypatch.setattr("app.services.password_reset.get_redis_client", lambda: None)

    for _ in range(auth_guard.LOGIN_ACCOUNT_FAIL_LIMIT):
        allowed, _ = auth_guard.check_login_allowed("198.51.100.1", "victim@example.com")
        assert allowed is True
        auth_guard.record_login_failure("198.51.100.1", "victim@example.com")

    allowed, reason = auth_guard.check_login_allowed("198.51.100.2", "victim@example.com")
    assert allowed is False and "保护" in reason

    auth_guard.clear_login_failures("victim@example.com")
    allowed_after, _ = auth_guard.check_login_allowed("198.51.100.2", "victim@example.com")
    assert allowed_after is True


async def test_register_blocks_admin_bootstrap_emails(monkeypatch):
    register_limit._memory.clear()
    monkeypatch.setattr("app.services.password_reset.get_redis_client", lambda: None)
    monkeypatch.setattr(get_settings(), "admin_bootstrap_emails", "Boss@Example.com")

    with pytest.raises(HTTPException) as exc:
        await register(
            RegisterRequest(email="boss@example.com", password="StrongPass99!", nickname="hack"),
            request=_make_request(client_host="10.0.0.1"),
            db=None,
        )
    assert exc.value.status_code == 400


def test_password_policy_rejects_weak_blank_and_overlong_utf8():
    with pytest.raises(ValidationError):
        RegisterRequest(email="u@example.com", password="      ")
    with pytest.raises(ValidationError):
        RegisterRequest(email="u@example.com", password="123456")
    # 30 个中文字符 = 90 UTF-8 字节 > 72 字节
    with pytest.raises(ValidationError):
        ChangePasswordRequest(current_password="OldPass1!", new_password="密" * 30)
    with pytest.raises(ValidationError):
        LoginRequest(email="u@example.com", password="x" * 200)

    # verify_password 对超 72 字节输入返回 False 而不是抛 ValueError 500
    hashed = hash_password("GoodPass123!")
    assert verify_password("密" * 30, hashed) is False
    assert verify_password("GoodPass123!", hashed) is True


async def test_token_version_and_is_active_revocation(monkeypatch):
    fake_user = SimpleNamespace(id=42, email="u@example.com", role="user", is_active=True, token_version=0)

    async def fake_get_user(_db, uid: int):
        return fake_user if uid == 42 else None

    monkeypatch.setattr("app.deps.get_user_by_id", fake_get_user)

    tok_v0 = create_access_token("42", token_version=0)
    assert await _user_from_bearer(None, tok_v0) is fake_user

    # 登出/改密递增 token_version 后旧令牌立即失效
    fake_user.token_version = 1
    assert await _user_from_bearer(None, tok_v0) is None

    tok_v1 = create_access_token("42", token_version=1)
    assert await _user_from_bearer(None, tok_v1) is fake_user

    # 停用账号后新旧令牌全部失效
    fake_user.is_active = False
    assert await _user_from_bearer(None, tok_v1) is None


async def test_require_jwt_user_blocks_api_key():
    req = _make_request()
    req.state.auth_method = "api_key"
    user = SimpleNamespace(id=1, role="user")
    with pytest.raises(HTTPException) as exc:
        await require_jwt_user(req, user)
    assert exc.value.status_code == 403


# ---- 3. 暴露面收敛、安全响应头与全站强登录 ----
@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", "/api/templates"),
        ("GET", "/api/templates/t1"),
        ("GET", "/api/voices"),
        ("GET", "/api/media-models"),
        ("GET", "/api/works"),
        ("GET", "/api/billing/skus"),
        ("POST", "/api/writing/deai-lint"),
        ("GET", "/api/threejs/catalog"),
        ("GET", "/api/threejs/models/ai-status"),
        ("GET", "/api/threejs/models/image3d-status"),
        ("POST", "/api/threejs/lint"),
        ("GET", "/api/threejs/math-curriculum"),
        ("GET", "/api/threejs/math-curriculum/g1_01/scenes/0/audio"),
        ("GET", "/api/admin/health"),
    ],
)
def test_business_and_status_endpoints_require_login(method: str, path: str):
    client = TestClient(app)
    resp = client.request(method, path, json={} if method == "POST" else None)
    assert resp.status_code == 401, f"{method} {path} returned {resp.status_code}"


def test_health_endpoint_minimal_and_security_headers_present():
    client = TestClient(app)
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert set(body.keys()) == {"ok", "app"}
    assert "db_pool" not in body and "task_runtime" not in body and "models" not in body
    assert resp.headers.get("x-content-type-options") == "nosniff"
    assert resp.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert resp.headers.get("x-request-id")


def test_marketplace_creator_schemas_reject_share_bps_mass_assignment():
    with pytest.raises(ValidationError):
        WorkInput(title="test", price_fen=100, share_bps=0)
    with pytest.raises(ValidationError):
        SeriesInput(title="test", share_bps=0)
    with pytest.raises(ValidationError):
        EpisodeInput(episode_no=1, title="ep1", share_bps=0)


# ---- 4. RCE / XSS / SSRF / 注入 / 上传防护 ----
def test_admin_settings_cannot_override_ffmpeg_binaries():
    assert "ffmpeg_path" not in AdminModelSettingsPatch.model_fields
    assert "ffprobe_path" not in AdminModelSettingsPatch.model_fields
    assert "ffmpeg_path" not in model_config_field_names()
    assert "ffprobe_path" not in model_config_field_names()


def test_threejs_planner_strips_glb_local_path_and_external_ssrf_urls():
    raw_spec = {
        "series": "测试",
        "theme": "cyber_lab",
        "aspect": "9:16",
        "scenes": [
            {
                "base": "glb_showcase",
                "title": "场景1",
                "duration": 6,
                "config": {
                    "modelUrl": "http://169.254.169.254/latest/meta-data/",
                    "mascot": {
                        "enabled": True,
                        "mode": "2d_sprite",
                        "imageUrl": "http://127.0.0.1:8000/secret.png",
                        "talkImageUrl": "/static/generated/ok.png",
                    },
                    "actors": [
                        {
                            "name": "a1",
                            "glbLocalPath": "/etc/passwd",
                            "glbUrl": "http://10.10.1.84:8205/evil.glb",
                        },
                        {
                            "name": "a2",
                            "glbUrl": "/static/threejs-studio/models/safe.glb",
                        },
                    ],
                },
            }
        ],
    }
    norm = normalize_threejs_spec(raw_spec)
    cfg = norm["scenes"][0]["config"]
    assert "modelUrl" not in cfg
    assert "imageUrl" not in cfg["mascot"]
    assert cfg["mascot"]["talkImageUrl"] == "/static/generated/ok.png"
    assert "glbLocalPath" not in cfg["actors"][0]
    assert "glbUrl" not in cfg["actors"][0]
    assert cfg["actors"][1]["glbUrl"] == "/static/threejs-studio/models/safe.glb"


def test_ffmpeg_drawtext_escape_neutralizes_single_quote():
    escaped = _escape_drawtext("hello':fontcolor=red:text='pwn")
    assert "'" not in escaped
    assert "\\:" in escaped


def test_cli_resolve_server_url_ignores_attacker_override_and_xff(monkeypatch):
    monkeypatch.setattr(get_settings(), "public_base_url", "https://yc.apiunion.com")
    req = _make_request(
        headers={"x-forwarded-host": "evil.example", "x-forwarded-proto": "http"},
    )
    resolved = _resolve_server_url(req, 'https://evil.example/$(whoami)')
    assert resolved == "https://yc.apiunion.com"


async def test_upload_guard_bounds_size_and_validates_magic():
    # 1. 超限直接拒绝
    big_file = UploadFile(filename="big.png", file=io.BytesIO(b"A" * 2048))
    with pytest.raises(HTTPException) as exc:
        await read_upload_limited(big_file, max_bytes=1024)
    assert exc.value.status_code == 400

    # 2. 伪装 HTML 的假 PNG 被 Pillow 魔数校验拒绝
    with pytest.raises(HTTPException):
        detect_and_validate_image(b"<html><script>alert(1)</script></html>")

    # 3. 合法 PNG 通过校验
    img_buf = io.BytesIO()
    Image.new("RGB", (8, 8), color=(255, 0, 0)).save(img_buf, format="PNG")
    assert detect_and_validate_image(img_buf.getvalue()) == ".png"

    # 4. GLB/Blend 魔数校验
    with pytest.raises(HTTPException):
        validate_glb_or_blend_magic(b"NOT_A_GLB_FILE_HEADER", ".glb")
    validate_glb_or_blend_magic(b"glTF\x02\x00\x00\x00\x00\x00\x00\x00", ".glb")
    with pytest.raises(HTTPException):
        validate_glb_or_blend_magic(b"import os; os.system('id')", ".blend")
    validate_glb_or_blend_magic(b"BLENDER-v3000000", ".blend")


def test_static_hardening_guards_in_studio_renderer_nginx_and_blender():
    hud_js = (REPO_ROOT / "backend/static/threejs-studio/engine/hud.js").read_text(encoding="utf-8")
    assert "function safeColor(" in hud_js

    studio_html = (REPO_ROOT / "backend/static/threejs-studio/studio.html").read_text(encoding="utf-8")
    assert "event.origin !== window.location.origin" in studio_html
    assert "safeSameOriginPath(" in studio_html

    for mjs in (
        REPO_ROOT / "backend/app/services/threejs_studio/render_cli.mjs",
        REPO_ROOT / "renderer/scripts/render.mjs",
    ):
        txt = mjs.read_text(encoding="utf-8")
        assert "setRequestInterception(true)" in txt

    nginx_fe = (REPO_ROOT / "frontend/nginx.conf").read_text(encoding="utf-8")
    assert "location ^~ /api/admin/" in nginx_fe
    assert "server_tokens off;" in nginx_fe
    assert "limit_req_zone" in nginx_fe
    assert "X-Content-Type-Options" in nginx_fe

    blender_srv = (REPO_ROOT / "services/blender_gpu/server.py").read_text(encoding="utf-8")
    assert blender_srv.count("--disable-autoexec") >= 3
    assert "hmac.compare_digest" in blender_srv

    backend_df = (REPO_ROOT / "backend/Dockerfile").read_text(encoding="utf-8")
    assert "USER appuser" in backend_df and "--proxy-headers" in backend_df and "--no-server-header" in backend_df

    renderer_df = (REPO_ROOT / "renderer/Dockerfile").read_text(encoding="utf-8")
    assert "USER appuser" in renderer_df and "npm ci --omit=dev" in renderer_df


def test_pii_masking_and_sql_like_escaping():
    from app.services.pii import mask_email, mask_phone
    from app.services.sql_safe import escape_like

    assert mask_email("alice@example.com") == "al***@example.com"
    assert mask_email("a@b.cn") == "*@b.cn"
    assert mask_phone("13812345678") == "138****5678"
    assert escape_like(r"100%_test\ok") == r"100\%\_test\\ok"


def test_admin_audit_and_pii_reveal_require_auth():
    client = TestClient(app)
    assert client.get("/api/admin/audit-logs").status_code == 401
    assert client.get("/api/admin/users/1/pii").status_code == 401


def test_drama_and_user_media_dirs_isolated_and_unguessable(tmp_path, monkeypatch):
    from app.services import storage

    monkeypatch.setattr(storage, "GENERATED_ROOT", tmp_path)
    p_dir = storage.project_dir(7)
    d_dir = storage.drama_project_dir(7)
    u_dir = storage.user_dir(9)

    assert p_dir != d_dir
    assert d_dir.parent.name == "drama" and d_dir.name.startswith("d7_") and len(d_dir.name) == len("d7_") + 16
    assert u_dir.parent.name == "users" and u_dir.name.startswith("u9_") and len(u_dir.name) == len("u9_") + 16


def test_url_guard_blocks_rfc2544_in_production(monkeypatch):
    from app.services import url_guard

    monkeypatch.setattr(get_settings(), "debug", False)
    assert url_guard._is_blocked_ip("198.18.0.1") is True
    assert url_guard._is_blocked_ip("169.254.169.254") is True
    assert url_guard._is_blocked_ip("127.0.0.1") is True

