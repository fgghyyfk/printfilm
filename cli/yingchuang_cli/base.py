"""CLI 工具类基类与声明式动作注册机制（一份定义同时驱动 CLI、Python SDK、JSON Schema 与 MCP）。"""

from __future__ import annotations

import argparse
import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from .client import YingChuangClient


def load_json_arg(raw: str | None) -> Any:
    """解析 JSON 字符串或 `@文件路径` 形式的 JSON 参数，便于命令行与智能体传结构化对象。"""
    if raw is None:
        return None
    if not isinstance(raw, str):
        return raw
    text = raw.strip()
    if not text:
        return None
    if text.startswith("@"):
        path = Path(text[1:]).expanduser()
        if not path.is_file():
            raise ValueError(f"JSON 文件不存在: {path}")
        text = path.read_text(encoding="utf-8")
    return json.loads(text)


def load_text_arg(raw: str | None) -> str:
    """支持直接传正文或 `@文件路径` 读取长文本（如剧本、口播文案）。"""
    if raw is None:
        return ""
    text = str(raw)
    if text.startswith("@") and len(text) > 1:
        path = Path(text[1:]).expanduser()
        if path.is_file():
            return path.read_text(encoding="utf-8")
    return text


@dataclass(frozen=True)
class ArgSpec:
    """单个命令行/智能体工具参数的声明。"""

    name: str
    help: str
    type: str = "string"  # string | integer | number | boolean | array | object
    required: bool = False
    default: Any = None
    choices: tuple[Any, ...] | None = None
    short: str | None = None
    is_file: bool = False

    def cli_flag(self) -> str:
        """返回标准 `--kebab-case` 命令行选项名。"""
        return f"--{self.name.replace('_', '-')}"

    def to_json_schema(self) -> dict[str, Any]:
        """转换为 OpenAI / MCP 兼容的 JSON Schema 属性定义。"""
        schema_type = self.type if self.type in {"string", "integer", "number", "boolean", "array", "object"} else "string"
        prop: dict[str, Any] = {"type": schema_type, "description": self.help}
        if schema_type == "array":
            prop["items"] = {"type": "string"}
        if self.choices:
            prop["enum"] = list(self.choices)
        if self.default is not None and not self.required:
            prop["default"] = self.default
        return prop


@dataclass(frozen=True)
class ActionSpec:
    """单个工具动作元数据：绑定工具类方法、CLI 子命令名与参数声明。"""

    name: str
    method_name: str
    summary: str
    args: tuple[ArgSpec, ...] = field(default_factory=tuple)
    examples: tuple[str, ...] = field(default_factory=tuple)
    requires_auth: bool = True

    def full_tool_name(self, group: str) -> str:
        """返回 MCP / Function Calling 使用的全局唯一工具名。"""
        return f"{group.replace('-', '_')}__{self.name.replace('-', '_')}"

    def to_parameters_schema(self) -> dict[str, Any]:
        """生成标准 JSON Schema parameters 对象。"""
        properties = {arg.name: arg.to_json_schema() for arg in self.args}
        required = [arg.name for arg in self.args if arg.required]
        schema: dict[str, Any] = {
            "type": "object",
            "properties": properties,
            "additionalProperties": False,
        }
        if required:
            schema["required"] = required
        return schema

    def to_manifest_dict(self, group: str) -> dict[str, Any]:
        """生成面向前端文档与智能体目录的动作元数据。"""
        return {
            "name": self.name,
            "tool_name": self.full_tool_name(group),
            "method": self.method_name,
            "summary": self.summary,
            "requires_auth": self.requires_auth,
            "args": [
                {
                    "name": arg.name,
                    "flag": arg.cli_flag(),
                    "type": arg.type,
                    "required": arg.required,
                    "default": arg.default,
                    "choices": list(arg.choices) if arg.choices else None,
                    "is_file": arg.is_file,
                    "help": arg.help,
                }
                for arg in self.args
            ],
            "examples": list(self.examples),
        }


def tool_action(
    name: str,
    summary: str,
    *,
    args: tuple[ArgSpec, ...] | list[ArgSpec] = (),
    examples: tuple[str, ...] | list[str] = (),
    requires_auth: bool = True,
) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    """装饰工具类方法，自动将其暴露为 CLI 子命令、JSON Schema 与 MCP 工具。"""

    def decorator(func: Callable[..., Any]) -> Callable[..., Any]:
        spec = ActionSpec(
            name=name,
            method_name=func.__name__,
            summary=summary,
            args=tuple(args),
            examples=tuple(examples),
            requires_auth=requires_auth,
        )
        setattr(func, "_action_spec", spec)
        return func

    return decorator


class BaseTool:
    """所有业务域 CLI 工具类的抽象基类。"""

    name: str = ""
    title: str = ""
    description: str = ""
    scope: str = ""

    def __init__(self, client: YingChuangClient) -> None:
        self.client = client

    @classmethod
    def actions(cls) -> list[ActionSpec]:
        """按定义顺序收集本工具类声明的所有 @tool_action。"""
        found: list[ActionSpec] = []
        seen: set[str] = set()
        for klass in reversed(cls.__mro__):
            for attr in klass.__dict__.values():
                spec = getattr(attr, "_action_spec", None)
                if isinstance(spec, ActionSpec) and spec.name not in seen:
                    seen.add(spec.name)
                    found.append(spec)
        return found

    @classmethod
    def register_cli(cls, subparsers: Any) -> None:
        """把当前工具类及其全部动作注册到 argparse 子命令树。"""
        group_parser = subparsers.add_parser(
            cls.name,
            help=f"{cls.title} — {cls.description}",
            description=f"{cls.title}\n{cls.description}",
        )
        action_subparsers = group_parser.add_subparsers(dest="action", metavar="<action>")
        for spec in cls.actions():
            action_parser = action_subparsers.add_parser(
                spec.name,
                help=spec.summary,
                description=spec.summary,
            )
            for arg in spec.args:
                flags = [arg.cli_flag()]
                if arg.short:
                    flags.insert(0, arg.short)
                kwargs: dict[str, Any] = {"dest": arg.name, "help": arg.help}
                if arg.type == "boolean":
                    if arg.default is True:
                        kwargs["action"] = "store_false"
                    else:
                        kwargs["action"] = "store_true"
                        kwargs["default"] = bool(arg.default)
                elif arg.type == "array":
                    kwargs["action"] = "append"
                    kwargs["default"] = None
                    if arg.required:
                        kwargs["required"] = True
                else:
                    if arg.type == "integer":
                        kwargs["type"] = int
                    elif arg.type == "number":
                        kwargs["type"] = float
                    else:
                        kwargs["type"] = str
                    if arg.choices:
                        kwargs["choices"] = list(arg.choices)
                    if arg.required:
                        kwargs["required"] = True
                    else:
                        kwargs["default"] = arg.default
                action_parser.add_argument(*flags, **kwargs)
            action_parser.set_defaults(_tool_cls=cls, _action_spec=spec)
        group_parser.set_defaults(_group_parser=group_parser)

    def invoke(self, action_name: str, params: dict[str, Any]) -> Any:
        """按动作名与参数字典执行工具方法（CLI 与 MCP 共用入口）。"""
        spec_map = {spec.name: spec for spec in self.actions()}
        if action_name not in spec_map:
            raise ValueError(f"未知动作: {self.name}.{action_name}")
        spec = spec_map[action_name]
        call_kwargs: dict[str, Any] = {}
        for arg in spec.args:
            raw_val = params.get(arg.name, arg.default)
            if raw_val is None and arg.required:
                raise ValueError(f"缺少必填参数: {arg.name}")
            if arg.type == "object" and isinstance(raw_val, str):
                raw_val = load_json_arg(raw_val)
            elif arg.type == "array" and isinstance(raw_val, str):
                # 兼容逗号分隔或 JSON 数组
                trimmed = raw_val.strip()
                if trimmed.startswith("["):
                    raw_val = json.loads(trimmed)
                elif trimmed:
                    raw_val = [item.strip() for item in trimmed.split(",") if item.strip()]
                else:
                    raw_val = []
            elif arg.type == "integer" and raw_val is not None and not isinstance(raw_val, bool):
                raw_val = int(raw_val)
            elif arg.type == "number" and raw_val is not None and not isinstance(raw_val, bool):
                raw_val = float(raw_val)
            elif arg.type == "boolean" and isinstance(raw_val, str):
                raw_val = raw_val.strip().lower() in {"1", "true", "yes", "on"}
            call_kwargs[arg.name] = raw_val
        method = getattr(self, spec.method_name)
        return method(**call_kwargs)

    @classmethod
    def to_manifest_dict(cls) -> dict[str, Any]:
        """导出该工具类的完整元数据，供前端展示与智能体发现。"""
        return {
            "name": cls.name,
            "class_name": cls.__name__,
            "title": cls.title,
            "description": cls.description,
            "scope": cls.scope or cls.name,
            "actions": [spec.to_manifest_dict(cls.name) for spec in cls.actions()],
        }
