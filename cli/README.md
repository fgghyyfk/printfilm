# 映创 CLI 工具类与智能体集成包 (`yingchuang-cli`)

把映创（YingChuang）系统现有全部核心能力拆分为 **11 个模块化 CLI 工具类**，采用纯 Python 3.9+ 标准库实现（**零第三方依赖**），同时支持：

1. **命令行直接调用（`yc` / `yingchuang`）**：人类开发者与支持 Shell 的智能体（Claude Code、Codex、Cursor、Antigravity、OpenClaw）直接使用。
2. **Python 工具类 SDK**：直接 `from yingchuang_cli.tools import MediaTool, DramaTool, ...` 接入 LangChain / CrewAI / AutoGen / 自定义 Agent。
3. **标准 MCP stdio 服务（`yc mcp-serve`）**：将全部工具类方法自动暴露为 MCP Tools，适配 Claude Desktop / Claude Code / Cursor / Windsurf / Antigravity。
4. **结构化 Schema 与 Agent Skill**：通过 `yc schema --format openai` 导出 Function Calling 定义，通过 `yc skill --install claude` 一键安装 `SKILL.md`。

## 快速开始

```bash
# 本地源码安装（可选，亦可直接运行 ./yc 或 python3 -m yingchuang_cli）
pip install -e ./cli

# 配置服务端地址与在「/cli」页面创建的 API Key
yc account config-set --server-url "http://localhost:8000" --api-key "yc_live_YOUR_API_KEY"

# 测试连通性与身份鉴权
yc --json account test
```

## 11 个业务域 CLI 工具类

| 命令前缀 | 工具类 | 覆盖功能 |
|---|---|---|
| `yc account` | `AccountTool` | 本地配置、登录、健康检查、能力开关、个人资料、API 密钥管理 |
| `yc media` | `MediaTool` | 文生图/图生图/商品图/文生视频/参考视频/AI 配音、模特库、参考资产、历史与下载 |
| `yc short-video` | `ShortVideoTool` | AI 短视频/科普分步流水线（模板、音色、扩写、建项、拆镜/生图/生视频/合成/发布）与数字人口播 |
| `yc drama` | `DramaTool` | AI 漫剧 & 自由画布（项目、剧本、AI 编剧/对话、角色场景资产、分集分镜规划/生片/合成、Skills） |
| `yc ecom` | `EcomTool` | 一图出套图、电商精修/SKU 替换/外文翻译/风格复刻/买家秀批量任务、商品库、场景与元素库 |
| `yc threejs` | `ThreeJSTool` | Three.js 3D 科普底座工坊、小学数学 3D 课程馆、AI 剧本规划、WebGL/Blender GPU 渲染与 GLB 模型库 |
| `yc writing` | `WritingTool` | 0 成本去 AI 味规则体检（`deai-lint`）与大模型自然化润色/逐条标问题（`deai-polish`） |
| `yc tasks` | `TasksTool` | 统一异步任务查询、阻塞等待（`wait`）、取消与生成历史 |
| `yc billing` | `BillingTool` | 钱包余额、媒体报价、余额预检、月度用量、扣费明细与充值订单 |
| `yc team` | `TeamTool` | 团队空间、成员、邀请、团队钱包与用量、共享漫剧项目与编辑锁 |
| `yc marketplace` | `MarketplaceTool` | 数字资产市场作品广场浏览/上架、权属档案与创作招募需求 |

## Python SDK 示例

```python
from yingchuang_cli import CliConfig, YingChuangClient
from yingchuang_cli.tools import MediaTool, WritingTool

client = YingChuangClient(CliConfig.load())

# 0 成本去 AI 味规则体检
report = WritingTool(client).deai_lint("不仅如此，更值得一提的是，这是一场灵魂的洗礼。", mode="drama")
print(report)

# 文生图并等待下载到本地
img = MediaTool(client).generate_image("极简陶瓷咖啡杯，棚拍柔光", ratio="3:4", wait=True, out="./cup.png")
print(img)
```

## MCP 配置示例（Claude Desktop / Cursor / Antigravity）

```json
{
  "mcpServers": {
    "yingchuang": {
      "command": "yc",
      "args": ["mcp-serve"],
      "env": {
        "YINGCHUANG_API_URL": "http://localhost:8000",
        "YINGCHUANG_API_KEY": "yc_live_YOUR_API_KEY"
      }
    }
  }
}
```
