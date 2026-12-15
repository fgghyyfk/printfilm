"""映创（YingChuang）统一 CLI 入口：供人类开发者与各类 AI 智能体直接调用全部系统功能。"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Sequence

from . import __version__
from .client import CliApiError, YingChuangClient
from .config import CliConfig
from .mcp_server import McpStdioServer
from .registry import build_manifest, export_schemas, render_skill_markdown
from .tools import ALL_TOOL_CLASSES

SKILL_INSTALL_TARGETS = {
    "claude": Path.home() / ".claude" / "skills" / "yingchuang-cli" / "SKILL.md",
    "cursor": Path.cwd() / ".cursor" / "rules" / "yingchuang-cli.mdc",
    "codex": Path.home() / ".codex" / "skills" / "yingchuang-cli" / "SKILL.md",
    "antigravity": Path.home() / ".gemini" / "config" / "skills" / "yingchuang-cli" / "SKILL.md",
}


def build_parser() -> argparse.ArgumentParser:
    """构建顶层命令行解析器并自动挂载全部工具类。"""
    parser = argparse.ArgumentParser(
        prog="yc",
        description="映创（YingChuang）全功能 CLI 工具类与智能体接口（支持直接执行、JSON 输出、Schema 导出与 MCP 服务）。",
    )
    parser.add_argument("--version", action="version", version=f"yingchuang-cli {__version__}")
    parser.add_argument("--server-url", default=None, help="覆盖服务端地址（默认读配置或 YINGCHUANG_API_URL）")
    parser.add_argument("--api-key", default=None, help="覆盖 API Key（默认读配置或 YINGCHUANG_API_KEY）")
    parser.add_argument("--team-id", default=None, help="覆盖团队空间 ID（默认个人空间）")
    parser.add_argument("--timeout", type=float, default=None, help="HTTP 超时秒数")
    parser.add_argument("--config", default=None, help="指定配置文件路径")
    parser.add_argument("--json", dest="as_json", action="store_true", help="输出紧凑单行 JSON（适合智能体与管道解析）")
    parser.add_argument("--pretty", action="store_true", help="格式化缩进 JSON 输出（默认）")

    subparsers = parser.add_subparsers(dest="command", metavar="<module>")

    # 1. 注册全部 11 个业务功能 CLI 工具类
    for tool_cls in ALL_TOOL_CLASSES:
        tool_cls.register_cli(subparsers)

    # 2. 注册智能体集成专用命令：schema / manifest / skill / mcp-serve
    schema_p = subparsers.add_parser("schema", help="导出智能体可用的工具 Schema（OpenAI / MCP / JSON）")
    schema_p.add_argument("--format", choices=("openai", "mcp", "json"), default="openai", help="导出格式")
    schema_p.add_argument("--module", default=None, help="只导出指定模块，如 media / drama / ecom")
    schema_p.add_argument("--out", default=None, help="可选写入到本地 JSON 文件")

    manifest_p = subparsers.add_parser("manifest", help="输出全量 CLI 工具类能力清单 JSON")
    manifest_p.add_argument("--out", default=None, help="可选写入到本地 JSON 文件")

    skill_p = subparsers.add_parser("skill", help="打印或安装智能体技能文档 SKILL.md（Claude/Cursor/Codex/Antigravity）")
    skill_p.add_argument(
        "--install",
        default=None,
        help="安装目标：claude / cursor / codex / antigravity，或自定义文件路径",
    )

    subparsers.add_parser("mcp-serve", help="以标准 MCP stdio 服务器模式运行，供支持 MCP 的智能体直接调用")

    return parser


def _print_result(data: Any, *, compact: bool) -> None:
    if isinstance(data, str):
        sys.stdout.write(data if data.endswith("\n") else data + "\n")
        return
    if compact:
        sys.stdout.write(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    else:
        sys.stdout.write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def main(argv: Sequence[str] | None = None) -> int:
    """CLI 主入口函数，返回标准 POSIX 退出码。"""
    parser = build_parser()
    ns = parser.parse_args(list(argv) if argv is not None else None)

    if not ns.command:
        parser.print_help()
        return 0

    cfg = CliConfig.load(
        config_path=ns.config,
        server_url=ns.server_url,
        api_key=ns.api_key,
        team_id=ns.team_id,
        timeout=ns.timeout,
    )
    client = YingChuangClient(cfg)
    compact = bool(ns.as_json and not ns.pretty)

    try:
        if ns.command == "schema":
            data = export_schemas(fmt=ns.format, module=ns.module)
            if ns.out:
                dest = Path(ns.out).expanduser()
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                _print_result({"ok": True, "count": len(data), "saved_to": str(dest.resolve())}, compact=compact)
            else:
                _print_result(data, compact=compact)
            return 0

        if ns.command == "manifest":
            data = build_manifest(server_url=cfg.server_url)
            if ns.out:
                dest = Path(ns.out).expanduser()
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                _print_result({"ok": True, "saved_to": str(dest.resolve())}, compact=compact)
            else:
                _print_result(data, compact=compact)
            return 0

        if ns.command == "skill":
            md = render_skill_markdown(server_url=cfg.server_url)
            if ns.install:
                target = SKILL_INSTALL_TARGETS.get(ns.install.lower(), Path(ns.install).expanduser())
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(md, encoding="utf-8")
                _print_result({"ok": True, "installed_to": str(target.resolve())}, compact=compact)
            else:
                sys.stdout.write(md)
            return 0

        if ns.command == "mcp-serve":
            return McpStdioServer(client).serve_forever()

        tool_cls = getattr(ns, "_tool_cls", None)
        action_spec = getattr(ns, "_action_spec", None)
        if tool_cls is None or action_spec is None:
            group_parser = getattr(ns, "_group_parser", None)
            if group_parser is not None:
                group_parser.print_help()
            else:
                parser.print_help()
            return 2

        params = {arg.name: getattr(ns, arg.name, arg.default) for arg in action_spec.args}
        result = tool_cls(client).invoke(action_spec.name, params)
        _print_result(result, compact=compact)
        return 0

    except CliApiError as exc:
        err_payload = exc.to_dict()
        if compact:
            sys.stderr.write(json.dumps(err_payload, ensure_ascii=False, separators=(",", ":")) + "\n")
        else:
            sys.stderr.write(json.dumps(err_payload, ensure_ascii=False, indent=2) + "\n")
        return 1
    except Exception as exc:  # noqa: BLE001
        err_payload = {"ok": False, "error": str(exc)}
        sys.stderr.write(json.dumps(err_payload, ensure_ascii=False) + "\n")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
