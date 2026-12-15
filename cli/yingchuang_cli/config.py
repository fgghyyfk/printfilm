"""CLI 配置文件与环境变量管理（默认 ~/.yingchuang/config.json）。"""

from __future__ import annotations

import json
import os
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

DEFAULT_API_URL = "http://localhost:8000"
DEFAULT_TIMEOUT = 120.0
DEFAULT_CONFIG_DIR = Path.home() / ".yingchuang"
DEFAULT_CONFIG_FILE = DEFAULT_CONFIG_DIR / "config.json"


@dataclass
class CliConfig:
    """映创 CLI 运行时配置，优先级：命令行参数 > 环境变量 > 配置文件 > 默认值。"""

    server_url: str = DEFAULT_API_URL
    api_key: str = ""
    team_id: str = ""
    timeout: float = DEFAULT_TIMEOUT

    @classmethod
    def config_path(cls, custom_path: str | Path | None = None) -> Path:
        """返回生效的配置文件路径，支持通过 YINGCHUANG_CONFIG 覆盖。"""
        if custom_path:
            return Path(custom_path).expanduser()
        env_path = os.environ.get("YINGCHUANG_CONFIG", "").strip()
        if env_path:
            return Path(env_path).expanduser()
        return DEFAULT_CONFIG_FILE

    @classmethod
    def load(
        cls,
        *,
        config_path: str | Path | None = None,
        server_url: str | None = None,
        api_key: str | None = None,
        team_id: str | None = None,
        timeout: float | None = None,
    ) -> "CliConfig":
        """从配置文件、环境变量与显式覆写参数合并加载配置。"""
        path = cls.config_path(config_path)
        file_data: dict[str, Any] = {}
        if path.is_file():
            try:
                loaded = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    file_data = loaded
            except (OSError, ValueError):
                file_data = {}

        resolved_url = (
            (server_url or "").strip()
            or os.environ.get("YINGCHUANG_API_URL", "").strip()
            or str(file_data.get("server_url") or "").strip()
            or DEFAULT_API_URL
        ).rstrip("/")
        resolved_key = (
            (api_key or "").strip()
            or os.environ.get("YINGCHUANG_API_KEY", "").strip()
            or str(file_data.get("api_key") or "").strip()
        )
        resolved_team = (
            (team_id or "").strip()
            or os.environ.get("YINGCHUANG_TEAM_ID", "").strip()
            or str(file_data.get("team_id") or "").strip()
        )
        raw_timeout = (
            timeout
            if timeout is not None
            else os.environ.get("YINGCHUANG_TIMEOUT") or file_data.get("timeout") or DEFAULT_TIMEOUT
        )
        try:
            resolved_timeout = max(5.0, float(raw_timeout))
        except (TypeError, ValueError):
            resolved_timeout = DEFAULT_TIMEOUT

        return cls(
            server_url=resolved_url,
            api_key=resolved_key,
            team_id=resolved_team,
            timeout=resolved_timeout,
        )

    def save(self, config_path: str | Path | None = None) -> Path:
        """将当前配置安全写入本地 JSON 文件（POSIX 下限制 0600 权限）。"""
        path = self.config_path(config_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        payload = asdict(self)
        payload["server_url"] = (self.server_url or DEFAULT_API_URL).rstrip("/")
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        try:
            os.chmod(path, 0o600)
        except OSError:
            pass
        return path

    def masked_dict(self) -> dict[str, Any]:
        """返回脱敏后的配置字典，避免日志或终端直接泄露完整 API Key。"""
        key = self.api_key or ""
        if len(key) > 14:
            masked = f"{key[:10]}...{key[-4:]}"
        elif key:
            masked = "***"
        else:
            masked = ""
        return {
            "server_url": self.server_url,
            "api_key": masked,
            "api_key_configured": bool(key),
            "team_id": self.team_id or None,
            "timeout": self.timeout,
            "config_path": str(self.config_path()),
        }
