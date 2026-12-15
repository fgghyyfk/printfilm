/** CLI 下载与智能体配置生成纯函数（无副作用，便于单测）。 */

export type CliScopeOption = {
  id: string
  label: string
  desc: string
}

export type CliActionArg = {
  name: string
  flag: string
  type: string
  required: boolean
  default: unknown
  choices: string[] | null
  is_file: boolean
  help: string
}

export type CliActionManifest = {
  name: string
  tool_name: string
  method: string
  summary: string
  requires_auth: boolean
  args: CliActionArg[]
  examples: string[]
}

export type CliModuleManifest = {
  name: string
  class_name: string
  title: string
  description: string
  scope: string
  actions: CliActionManifest[]
}

export type CliManifest = {
  name: string
  command: string
  aliases: string[]
  version: string
  python_requires: string
  zero_dependencies: boolean
  server_url: string
  module_count: number
  action_count: number
  modules: CliModuleManifest[]
  scopes: CliScopeOption[]
  downloads: {
    bundle_zip: string
    skill_md: string
    install_sh: string
    install_ps1: string
  }
}

export type InstallPlatform = 'unix' | 'windows' | 'zip'
export type AgentMode = 'skill' | 'mcp' | 'python' | 'env'
export type SkillTarget = 'claude' | 'cursor' | 'codex' | 'antigravity'

export const API_KEY_PLACEHOLDER = 'yc_live_YOUR_API_KEY'

/** 将前端 API_BASE（空串表示同源）解析为面向 CLI 的完整服务端 URL。 */
export function resolvePublicApiOrigin(apiBase: string, browserOrigin = 'http://localhost:8000'): string {
  const trimmed = (apiBase || '').trim().replace(/\/+$/, '')
  if (trimmed) return trimmed
  return (browserOrigin || 'http://localhost:8000').trim().replace(/\/+$/, '')
}

/** 根据所选密钥值返回用于配置片段的 token（未填写时回落占位符）。 */
export function effectiveApiKey(rawKey?: string): string {
  const clean = (rawKey || '').trim()
  return clean || API_KEY_PLACEHOLDER
}

/** 生成跨平台一键安装命令。 */
export function buildInstallCommand(
  platform: InstallPlatform,
  serverUrl: string,
  apiKey?: string,
): string {
  const base = serverUrl.replace(/\/+$/, '')
  const key = (apiKey || '').trim()
  if (platform === 'unix') {
    const envPrefix = key
      ? `YINGCHUANG_API_URL="${base}" YINGCHUANG_API_KEY="${key}" `
      : `YINGCHUANG_API_URL="${base}" `
    return `${envPrefix}curl -fsSL "${base}/api/cli/install.sh" | sh`
  }
  if (platform === 'windows') {
    const lines = [`$env:YINGCHUANG_API_URL = "${base}"`]
    if (key) lines.push(`$env:YINGCHUANG_API_KEY = "${key}"`)
    lines.push(`irm "${base}/api/cli/install.ps1" | iex`)
    return lines.join('\n')
  }
  return [
    `# 解压下载的 yingchuang-cli-*.zip 后进入目录`,
    `cd yingchuang-cli-*`,
    `# 方式 A：直接运行（零依赖，无需 pip）`,
    `./yc --version`,
    `# 方式 B：安装到本机 Python 环境，全局获得 yc / yingchuang 命令`,
    `pip install .`,
  ].join('\n')
}

/** 生成本地配置文件初始化与连通性验证命令。 */
export function buildInitCommand(serverUrl: string, apiKey?: string, teamId?: string): string {
  const base = serverUrl.replace(/\/+$/, '')
  const key = effectiveApiKey(apiKey)
  const teamPart = (teamId || '').trim() ? ` --team-id "${teamId?.trim()}"` : ''
  return [
    `yc account config-set --server-url "${base}" --api-key "${key}"${teamPart}`,
    `yc --json account test`,
  ].join('\n')
}

/** 生成 ~/.yingchuang/config.json 内容，可直接保存或导入。 */
export function buildCliConfigJson(serverUrl: string, apiKey?: string, teamId?: string): string {
  return JSON.stringify(
    {
      server_url: serverUrl.replace(/\/+$/, ''),
      api_key: effectiveApiKey(apiKey),
      team_id: (teamId || '').trim(),
      timeout: 120,
    },
    null,
    2,
  )
}

/** 生成标准 MCP Server JSON 配置（兼容 Claude Desktop / Claude Code / Cursor / Windsurf / Antigravity）。 */
export function buildMcpConfigJson(serverUrl: string, apiKey?: string, teamId?: string): string {
  const env: Record<string, string> = {
    YINGCHUANG_API_URL: serverUrl.replace(/\/+$/, ''),
    YINGCHUANG_API_KEY: effectiveApiKey(apiKey),
  }
  if ((teamId || '').trim()) env.YINGCHUANG_TEAM_ID = teamId!.trim()
  return JSON.stringify(
    {
      mcpServers: {
        yingchuang: {
          command: 'yc',
          args: ['mcp-serve'],
          env,
        },
      },
    },
    null,
    2,
  )
}

/** 生成环境变量导出脚本片段（适用于无状态智能体、Docker 与 CI）。 */
export function buildEnvSnippet(serverUrl: string, apiKey?: string, teamId?: string): string {
  const lines = [
    `export YINGCHUANG_API_URL="${serverUrl.replace(/\/+$/, '')}"`,
    `export YINGCHUANG_API_KEY="${effectiveApiKey(apiKey)}"`,
  ]
  if ((teamId || '').trim()) lines.push(`export YINGCHUANG_TEAM_ID="${teamId!.trim()}"`)
  return lines.join('\n')
}

/** 生成针对特定 AI 智能体客户端的 SKILL.md 安装命令。 */
export function buildSkillInstallCommand(target: SkillTarget, serverUrl: string): string {
  const base = serverUrl.replace(/\/+$/, '')
  const pathMap: Record<SkillTarget, string> = {
    claude: '$HOME/.claude/skills/yingchuang-cli/SKILL.md',
    cursor: '.cursor/rules/yingchuang-cli.mdc',
    codex: '$HOME/.codex/skills/yingchuang-cli/SKILL.md',
    antigravity: '$HOME/.gemini/config/skills/yingchuang-cli/SKILL.md',
  }
  const dest = pathMap[target]
  const dir = dest.slice(0, dest.lastIndexOf('/'))
  return [
    `# 已安装 yc 时一行完成：`,
    `yc skill --install ${target}`,
    ``,
    `# 或直接从服务端拉取 SKILL.md：`,
    `mkdir -p "${dir}" && curl -fsSL "${base}/api/cli/skill" -o "${dest}"`,
  ].join('\n')
}

/** 生成 Python 智能体 SDK 直接导入工具类的调用示例。 */
export function buildPythonSdkSnippet(serverUrl: string, apiKey?: string): string {
  const base = serverUrl.replace(/\/+$/, '')
  const key = effectiveApiKey(apiKey)
  return [
    `from yingchuang_cli import CliConfig, YingChuangClient`,
    `from yingchuang_cli.tools import MediaTool, ShortVideoTool, DramaTool, EcomTool, WritingTool`,
    `from yingchuang_cli.registry import export_schemas`,
    ``,
    `client = YingChuangClient(CliConfig(server_url="${base}", api_key="${key}"))`,
    ``,
    `# 1. 去 AI 味规则体检（0 成本即时返回）`,
    `print(WritingTool(client).deai_lint("不仅如此，更值得一提的是，这是一次灵魂的蜕变。", mode="drama"))`,
    ``,
    `# 2. 文生图并等待下载到本地`,
    `print(MediaTool(client).generate_image("极简陶瓷咖啡杯，棚拍柔光", ratio="3:4", wait=True, out="./cup.png"))`,
    ``,
    `# 3. 导出全部 OpenAI Tool Calling Schema 交给任意 LLM Agent`,
    `openai_tools = export_schemas(fmt="openai")`,
    `print(f"已加载 {len(openai_tools)} 个映创智能体工具")`,
  ].join('\n')
}

/** 按模块标签与关键词过滤 CLI 工具类与子命令清单。 */
export function filterCliModules(
  modules: CliModuleManifest[],
  query: string,
  selectedModule: string,
): CliModuleManifest[] {
  const q = query.trim().toLowerCase()
  return modules
    .filter((mod) => !selectedModule || selectedModule === 'all' || mod.name === selectedModule)
    .map((mod) => {
      if (!q) return mod
      const modMatch =
        mod.name.toLowerCase().includes(q)
        || mod.class_name.toLowerCase().includes(q)
        || mod.title.toLowerCase().includes(q)
        || mod.description.toLowerCase().includes(q)
      if (modMatch) return mod
      const actions = mod.actions.filter(
        (act) =>
          act.name.toLowerCase().includes(q)
          || act.tool_name.toLowerCase().includes(q)
          || act.summary.toLowerCase().includes(q)
          || act.examples.some((ex) => ex.toLowerCase().includes(q)),
      )
      return { ...mod, actions }
    })
    .filter((mod) => mod.actions.length > 0)
}
