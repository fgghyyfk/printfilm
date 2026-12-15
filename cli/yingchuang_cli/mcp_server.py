"""零依赖标准 MCP (Model Context Protocol) JSON-RPC 2.0 stdio 服务器。"""

from __future__ import annotations

import json
import sys
from typing import Any

from . import __version__
from .client import CliApiError, YingChuangClient
from .registry import export_schemas, invoke_tool_action

PROTOCOL_VERSION = "2024-11-05"


class McpStdioServer:
    """将全部映创 CLI 工具类自动暴露为 MCP Tools，支持 stdio 双向 JSON-RPC 2.0 通信。"""

    def __init__(self, client: YingChuangClient) -> None:
        self.client = client

    def handle_message(self, message: dict[str, Any]) -> dict[str, Any] | None:
        """处理单条 JSON-RPC 请求并返回响应（通知类消息返回 None）。"""
        method = str(message.get("method") or "")
        msg_id = message.get("id")
        params = message.get("params") if isinstance(message.get("params"), dict) else {}

        # 通知（无 id）无需回包
        if msg_id is None:
            return None

        if method == "initialize":
            return {
                "jsonrpc": "2.0",
                "id": msg_id,
                "result": {
                    "protocolVersion": PROTOCOL_VERSION,
                    "capabilities": {"tools": {}},
                    "serverInfo": {"name": "yingchuang-cli", "version": __version__},
                },
            }

        if method == "ping":
            return {"jsonrpc": "2.0", "id": msg_id, "result": {}}

        if method == "tools/list":
            return {
                "jsonrpc": "2.0",
                "id": msg_id,
                "result": {"tools": export_schemas(fmt="mcp")},
            }

        if method == "tools/call":
            tool_name = str(params.get("name") or "")
            arguments = params.get("arguments") if isinstance(params.get("arguments"), dict) else {}
            try:
                output = invoke_tool_action(self.client, tool_name, arguments)
                return {
                    "jsonrpc": "2.0",
                    "id": msg_id,
                    "result": {
                        "content": [{"type": "text", "text": json.dumps(output, ensure_ascii=False, indent=2)}],
                        "isError": False,
                    },
                }
            except CliApiError as exc:
                return {
                    "jsonrpc": "2.0",
                    "id": msg_id,
                    "result": {
                        "content": [{"type": "text", "text": json.dumps(exc.to_dict(), ensure_ascii=False, indent=2)}],
                        "isError": True,
                    },
                }
            except Exception as exc:  # noqa: BLE001
                return {
                    "jsonrpc": "2.0",
                    "id": msg_id,
                    "result": {
                        "content": [{"type": "text", "text": json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False)}],
                        "isError": True,
                    },
                }

        return {
            "jsonrpc": "2.0",
            "id": msg_id,
            "error": {"code": -32601, "message": f"Method not found: {method}"},
        }

    def serve_forever(self) -> int:
        """循环读取 stdin 的换行 JSON-RPC 消息并写出到 stdout（兼容标准 MCP stdio 传输）。"""
        for raw_line in sys.stdin:
            line = raw_line.strip()
            if not line:
                continue
            try:
                message = json.loads(line)
            except ValueError as exc:
                err = {
                    "jsonrpc": "2.0",
                    "id": None,
                    "error": {"code": -32700, "message": f"Parse error: {exc}"},
                }
                sys.stdout.write(json.dumps(err, ensure_ascii=False) + "\n")
                sys.stdout.flush()
                continue
            if not isinstance(message, dict):
                continue
            response = self.handle_message(message)
            if response is not None:
                sys.stdout.write(json.dumps(response, ensure_ascii=False) + "\n")
                sys.stdout.flush()
        return 0
