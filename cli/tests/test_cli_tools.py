"""映创 CLI 工具类库、HTTP 编解码、Schema 导出与 MCP 服务单元测试。"""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

CLI_ROOT = Path(__file__).resolve().parents[1]
if str(CLI_ROOT) not in sys.path:
    sys.path.insert(0, str(CLI_ROOT))

from yingchuang_cli.base import load_json_arg, load_text_arg
from yingchuang_cli.client import YingChuangClient, encode_multipart
from yingchuang_cli.config import CliConfig
from yingchuang_cli.main import build_parser, main
from yingchuang_cli.mcp_server import McpStdioServer
from yingchuang_cli.registry import build_manifest, export_schemas, invoke_tool_action, render_skill_markdown
from yingchuang_cli.tools import ALL_TOOL_CLASSES, MediaTool, WritingTool


class _FakeClient(YingChuangClient):
    """记录请求参数并返回桩数据的测试客户端。"""

    def __init__(self) -> None:
        super().__init__(CliConfig(server_url="https://api.example.com", api_key="yc_live_test_1234567890"))
        self.calls: list[dict] = []

    def request(self, method: str, path: str, **kwargs):  # type: ignore[override]
        record = {"method": method, "path": path, **kwargs}
        self.calls.append(record)
        return {"ok": True, "echo_method": method, "echo_path": path, "echo_body": kwargs.get("json_body")}


class CliToolkitTests(unittest.TestCase):
    """验证 11 个 CLI 工具类、配置持久化、多协议导出与 MCP 调度。"""

    def test_manifest_covers_all_11_tool_classes(self) -> None:
        manifest = build_manifest("https://yc.example.com/")
        self.assertEqual(manifest["module_count"], 11)
        self.assertGreaterEqual(manifest["action_count"], 100)
        self.assertEqual(manifest["server_url"], "https://yc.example.com")
        names = [m["name"] for m in manifest["modules"]]
        for expected in ("account", "media", "short-video", "drama", "ecom", "threejs", "writing", "tasks", "billing", "team", "marketplace"):
            self.assertIn(expected, names)

    def test_config_save_load_and_masking(self) -> None:
        with TemporaryDirectory() as tmp:
            cfg_path = Path(tmp) / "config.json"
            cfg = CliConfig(server_url="https://demo.yc.cn/", api_key="yc_live_abcdef1234567890", team_id="9", timeout=60.0)
            saved = cfg.save(cfg_path)
            self.assertEqual(saved, cfg_path)
            loaded = CliConfig.load(config_path=cfg_path)
            self.assertEqual(loaded.server_url, "https://demo.yc.cn")
            self.assertEqual(loaded.api_key, "yc_live_abcdef1234567890")
            self.assertEqual(loaded.team_id, "9")
            masked = loaded.masked_dict()
            self.assertTrue(masked["api_key_configured"])
            self.assertNotIn("abcdef123456", masked["api_key"])

    def test_encode_multipart_and_at_file_loaders(self) -> None:
        with TemporaryDirectory() as tmp:
            txt_file = Path(tmp) / "script.txt"
            txt_file.write_text("第一幕：深海发光水母", encoding="utf-8")
            json_file = Path(tmp) / "spec.json"
            json_file.write_text(json.dumps({"series": "科普测试"}), encoding="utf-8")

            self.assertEqual(load_text_arg(f"@{txt_file}"), "第一幕：深海发光水母")
            self.assertEqual(load_json_arg(f"@{json_file}"), {"series": "科普测试"})

            body, content_type = encode_multipart(
                fields={"tool_id": "t2i", "no_text": True},
                files=[("files", txt_file)],
            )
            self.assertIn("multipart/form-data; boundary=", content_type)
            self.assertIn(b'name="tool_id"', body)
            self.assertIn(b'filename="script.txt"', body)

    def test_tool_classes_dispatch_and_schemas(self) -> None:
        fake = _FakeClient()
        res = WritingTool(fake).deai_lint("不仅如此，更值得一提的是", mode="drama")
        self.assertTrue(res["ok"])
        self.assertEqual(fake.calls[-1]["path"], "/api/writing/deai-lint")
        self.assertEqual(fake.calls[-1]["json_body"]["mode"], "drama")

        media_res = MediaTool(fake).config()
        self.assertEqual(media_res["echo_path"], "/api/tools/config")

        openai_tools = export_schemas(fmt="openai")
        mcp_tools = export_schemas(fmt="mcp")
        self.assertEqual(len(openai_tools), len(mcp_tools))
        self.assertEqual(openai_tools[0]["type"], "function")
        self.assertIn("inputSchema", mcp_tools[0])

    def test_mcp_stdio_server_protocol(self) -> None:
        fake = _FakeClient()
        server = McpStdioServer(fake)

        init_resp = server.handle_message({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}})
        self.assertIsNotNone(init_resp)
        assert init_resp is not None
        self.assertEqual(init_resp["result"]["serverInfo"]["name"], "yingchuang-cli")

        list_resp = server.handle_message({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
        assert list_resp is not None
        tool_names = [t["name"] for t in list_resp["result"]["tools"]]
        self.assertIn("writing__deai_lint", tool_names)
        self.assertIn("media__generate_image", tool_names)

        call_resp = server.handle_message(
            {
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "writing__deai_lint", "arguments": {"text": "测试台词", "mode": "drama"}},
            }
        )
        assert call_resp is not None
        self.assertFalse(call_resp["result"]["isError"])
        payload = json.loads(call_resp["result"]["content"][0]["text"])
        self.assertEqual(payload["echo_path"], "/api/writing/deai-lint")

    def test_invoke_tool_action_and_skill_markdown(self) -> None:
        fake = _FakeClient()
        out = invoke_tool_action(fake, "threejs__catalog", {})
        self.assertEqual(out["echo_path"], "/api/threejs/catalog")

        md = render_skill_markdown("https://yc.example.com")
        self.assertIn("https://yc.example.com", md)
        self.assertIn("yc media", md)
        self.assertIn("yc mcp-serve", md)

    def test_cli_parser_registers_all_modules(self) -> None:
        parser = build_parser()
        ns = parser.parse_args(["--json", "writing", "deai-lint", "--text", "hello", "--mode", "en"])
        self.assertTrue(ns.as_json)
        self.assertEqual(ns.command, "writing")
        self.assertEqual(ns.text, "hello")
        self.assertEqual(ns.mode, "en")
        self.assertEqual(len(ALL_TOOL_CLASSES), 11)
        self.assertEqual(main(["manifest"]) , 0)


if __name__ == "__main__":
    unittest.main()
