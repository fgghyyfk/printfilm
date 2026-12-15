"""工具类注册表、智能体 Schema 导出（JSON / OpenAI / MCP）与 SKILL.md 生成器。"""

from __future__ import annotations

from typing import Any

from . import __version__
from .base import ActionSpec, BaseTool
from .client import YingChuangClient
from .tools import ALL_TOOL_CLASSES


def get_tool_map() -> dict[str, type[BaseTool]]:
    """返回 {工具组名: 工具类} 映射。"""
    return {cls.name: cls for cls in ALL_TOOL_CLASSES}


def find_action_by_full_name(full_name: str) -> tuple[type[BaseTool], ActionSpec] | None:
    """根据全局工具名（如 media__generate_image）定位对应的工具类与动作声明。"""
    for cls in ALL_TOOL_CLASSES:
        for spec in cls.actions():
            if spec.full_tool_name(cls.name) == full_name:
                return cls, spec
    return None


def invoke_tool_action(client: YingChuangClient, full_name: str, arguments: dict[str, Any] | None = None) -> Any:
    """供 MCP 服务或 Python 智能体按全局工具名直接调用。"""
    found = find_action_by_full_name(full_name)
    if not found:
        raise ValueError(f"未找到工具动作: {full_name}")
    cls, spec = found
    return cls(client).invoke(spec.name, arguments or {})


def build_manifest(server_url: str = "") -> dict[str, Any]:
    """构建完整 CLI 工具类清单（前端下载配置页与智能体自发现共用）。"""
    modules = [cls.to_manifest_dict() for cls in ALL_TOOL_CLASSES]
    total_actions = sum(len(m["actions"]) for m in modules)
    return {
        "name": "yingchuang-cli",
        "command": "yc",
        "aliases": ["yingchuang", "printfilm"],
        "version": __version__,
        "python_requires": ">=3.9",
        "zero_dependencies": True,
        "server_url": server_url.rstrip("/") if server_url else "",
        "module_count": len(modules),
        "action_count": total_actions,
        "modules": modules,
    }


def export_schemas(fmt: str = "openai", module: str | None = None) -> list[dict[str, Any]]:
    """将全部或指定模块的 CLI 工具类导出为 OpenAI / MCP / 标准 JSON 工具定义。"""
    classes = [cls for cls in ALL_TOOL_CLASSES if not module or cls.name == module]
    items: list[dict[str, Any]] = []
    for cls in classes:
        for spec in cls.actions():
            tool_name = spec.full_tool_name(cls.name)
            description = f"[{cls.title}] {spec.summary}"
            parameters = spec.to_parameters_schema()
            if fmt == "openai":
                items.append(
                    {
                        "type": "function",
                        "function": {
                            "name": tool_name,
                            "description": description,
                            "parameters": parameters,
                        },
                    }
                )
            elif fmt == "mcp":
                items.append(
                    {
                        "name": tool_name,
                        "description": description,
                        "inputSchema": parameters,
                    }
                )
            else:
                items.append(
                    {
                        "module": cls.name,
                        "class_name": cls.__name__,
                        "action": spec.name,
                        "tool_name": tool_name,
                        "description": description,
                        "requires_auth": spec.requires_auth,
                        "parameters": parameters,
                        "examples": list(spec.examples),
                    }
                )
    return items


def render_skill_markdown(server_url: str = "http://localhost:8000") -> str:
    """生成可直接放入 Claude Code / Cursor / Codex / Antigravity 的标准 SKILL.md。"""
    base = (server_url or "http://localhost:8000").rstrip("/")
    lines: list[str] = [
        "---",
        "name: yingchuang-cli",
        "description: 调用映创（YingChuang）AI 视频、图片、漫剧、电商套图、Three.js 3D 科普动画、去 AI 味写作、任务与团队协作能力的统一 CLI 工具集。",
        "---",
        "",
        "# 映创（YingChuang）智能体 CLI 技能手册",
        "",
        "当用户希望在本地或智能体工作流中生成图片、视频、配音、AI 短视频、数字人口播、AI 漫剧、电商套图/精修/翻译、Three.js 3D 科普动画、对剧本去 AI 味或管理平台任务与团队时，直接调用 `yc` 命令行工具。",
        "",
        "## 1. 环境准备与鉴权",
        "",
        "支持以下任一方式配置服务端地址与个人 API 密钥：",
        "",
        "```bash",
        "# 方式 A：环境变量（推荐用于无状态智能体与 CI）",
        f'export YINGCHUANG_API_URL="{base}"',
        'export YINGCHUANG_API_KEY="yc_live_YOUR_API_KEY"',
        "",
        "# 方式 B：持久化到 ~/.yingchuang/config.json",
        f'yc account config-set --server-url "{base}" --api-key "yc_live_YOUR_API_KEY"',
        "",
        "# 验证连通性与登录态",
        "yc --json account test",
        "```",
        "",
        "## 2. 智能体调用约定",
        "",
        "- **始终建议加上 `--json` 全局参数**：输出严格单对象 JSON，失败时退出码非 0 并在 stderr/stdout 返回结构化错误信息。",
        "- **长文本与复杂 JSON 参数支持 `@文件路径`**：例如 `--text @./script.txt`、`--spec @./spec.json`。",
        "- **异步任务自动等待**：图片/视频/短视频/电商套图/3D 渲染命令均支持 `--wait` 阻塞轮询，配合 `--out` / `--out-zip` 可直接把成片下载到本地。",
        "- **需要完整参数 Schema 时**：运行 `yc schema --format openai` 或 `yc <module> <action> --help`。",
        "- **支持 MCP 协议**：运行 `yc mcp-serve` 可直接作为标准 MCP stdio 服务器接入 Claude / Cursor / Antigravity。",
        "",
        "## 3. 全量功能模块速查",
        "",
    ]

    for cls in ALL_TOOL_CLASSES:
        lines.append(f"### `{cls.name}` — {cls.title}（`{cls.__name__}`）")
        lines.append(f"{cls.description}")
        lines.append("")
        for spec in cls.actions():
            auth_tag = "" if spec.requires_auth else "（公开免登录）"
            lines.append(f"- `yc {cls.name} {spec.name}`: {spec.summary}{auth_tag}")
        examples = [ex for spec in cls.actions() for ex in spec.examples][:2]
        if examples:
            lines.append("")
            lines.append("```bash")
            lines.extend(examples)
            lines.append("```")
        lines.append("")

    return "\n".join(lines).strip() + "\n"
