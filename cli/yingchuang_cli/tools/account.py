"""账号、配置与 API Key 管理工具类（yc account ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, tool_action
from ..config import CliConfig


class AccountTool(BaseTool):
    """管理 CLI 服务端配置、账号登录、健康检查与个人 API 密钥。"""

    name = "account"
    title = "账号与配置"
    description = "管理服务器地址、API 密钥、登录态、系统健康状态与账号资料"
    scope = "account"

    @tool_action(
        "config-show",
        "查看当前 CLI 配置（API Key 自动脱敏）",
        examples=["yc account config-show"],
        requires_auth=False,
    )
    def config_show(self) -> dict[str, Any]:
        return self.client.config.masked_dict()

    @tool_action(
        "config-set",
        "写入或更新本地 CLI 配置文件（~/.yingchuang/config.json）",
        args=[
            ArgSpec("server_url", "映创后端服务地址，例如 https://your-domain.com 或 http://localhost:8000"),
            ArgSpec("api_key", "个人 API Key（yc_live_...）或 Bearer JWT"),
            ArgSpec("team_id", "默认团队空间 ID（留空切回个人空间；传 clear 清空）"),
            ArgSpec("timeout", "请求超时时间（秒）", type="number"),
        ],
        examples=[
            "yc account config-set --server-url https://yc.example.com --api-key yc_live_xxx",
            "yc account config-set --team-id 12",
        ],
        requires_auth=False,
    )
    def config_set(
        self,
        server_url: str | None = None,
        api_key: str | None = None,
        team_id: str | None = None,
        timeout: float | None = None,
    ) -> dict[str, Any]:
        cfg = CliConfig.load()
        if server_url is not None:
            cfg.server_url = server_url.strip().rstrip("/")
        if api_key is not None:
            cfg.api_key = api_key.strip()
        if team_id is not None:
            cfg.team_id = "" if team_id.strip().lower() in {"clear", "none", "personal"} else team_id.strip()
        if timeout is not None:
            cfg.timeout = max(5.0, float(timeout))
        saved_path = cfg.save()
        self.client.config = cfg
        return {"ok": True, "saved_to": str(saved_path), "config": cfg.masked_dict()}

    @tool_action(
        "login",
        "使用邮箱和密码登录，并可选将访问令牌写入本地配置",
        args=[
            ArgSpec("email", "登录邮箱", required=True),
            ArgSpec("password", "登录密码", required=True),
            ArgSpec("save", "登录成功后自动写入本地配置文件", type="boolean", default=True),
        ],
        examples=["yc account login --email user@example.com --password yourpass"],
        requires_auth=False,
    )
    def login(self, email: str, password: str, save: bool = True) -> dict[str, Any]:
        res = self.client.post("/api/auth/login", json_body={"email": email, "password": password}, auth=False)
        token = res.get("access_token", "") if isinstance(res, dict) else ""
        saved_to = None
        if save and token:
            cfg = self.client.config
            cfg.api_key = token
            saved_to = str(cfg.save())
        return {
            "ok": bool(token),
            "token_type": res.get("token_type", "bearer") if isinstance(res, dict) else "bearer",
            "saved_to": saved_to,
            "access_token_preview": f"{token[:12]}..." if len(token) > 12 else "",
        }

    @tool_action(
        "health",
        "检查映创服务端健康状态与模型配置摘要",
        examples=["yc account health"],
        requires_auth=False,
    )
    def health(self) -> Any:
        return self.client.get("/api/health", auth=False)

    @tool_action(
        "capabilities",
        "获取当前服务端公开功能开关",
        examples=["yc account capabilities"],
        requires_auth=False,
    )
    def capabilities(self) -> Any:
        return self.client.get("/api/capabilities", auth=False)

    @tool_action(
        "me",
        "获取当前登录用户资料、套餐与余额概览",
        examples=["yc account me"],
    )
    def me(self) -> Any:
        return self.client.get("/api/auth/me")

    @tool_action(
        "quota",
        "获取当前用户可用额度",
        examples=["yc account quota"],
    )
    def quota(self) -> Any:
        return self.client.get("/api/quota")

    @tool_action(
        "test",
        "端到端测试服务端连通性与当前凭证是否有效",
        examples=["yc account test"],
        requires_auth=False,
    )
    def test_connection(self) -> dict[str, Any]:
        health = self.client.get("/api/health", auth=False)
        user = None
        auth_ok = False
        auth_error = None
        if self.client.config.api_key:
            try:
                user = self.client.get("/api/auth/me")
                auth_ok = True
            except Exception as exc:
                auth_error = str(exc)
        return {
            "ok": bool(health.get("ok", True)) and (auth_ok or not self.client.config.api_key),
            "server_url": self.client.config.server_url,
            "health": health,
            "auth_configured": bool(self.client.config.api_key),
            "auth_ok": auth_ok,
            "auth_error": auth_error,
            "user": user,
        }

    @tool_action(
        "keys-list",
        "列出当前账号名下的所有个人 API 密钥",
        examples=["yc account keys-list"],
    )
    def keys_list(self) -> Any:
        return self.client.get("/api/cli/keys")

    @tool_action(
        "keys-create",
        "创建新的长期有效个人 API 密钥（仅返回一次明文，请妥善保存）",
        args=[
            ArgSpec("name", "密钥名称，例如 Claude Code / 自动化脚本", required=True),
            ArgSpec("scopes", "可选权限模块（可多次传入或逗号分隔，默认 * 全权限）", type="array"),
            ArgSpec("expires_days", "有效天数（留空表示永不过期）", type="integer"),
        ],
        examples=["yc account keys-create --name 'Claude Code' --expires-days 90"],
    )
    def keys_create(
        self,
        name: str,
        scopes: list[str] | None = None,
        expires_days: int | None = None,
    ) -> Any:
        payload: dict[str, Any] = {"name": name}
        if scopes:
            payload["scopes"] = scopes
        if expires_days is not None:
            payload["expires_days"] = expires_days
        return self.client.post("/api/cli/keys", json_body=payload)

    @tool_action(
        "keys-revoke",
        "吊销指定 ID 的个人 API 密钥",
        args=[ArgSpec("key_id", "API 密钥 ID", type="integer", required=True)],
        examples=["yc account keys-revoke --key-id 3"],
    )
    def keys_revoke(self, key_id: int) -> Any:
        return self.client.delete(f"/api/cli/keys/{key_id}")
