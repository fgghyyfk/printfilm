import assert from 'node:assert/strict'
import test from 'node:test'
import {
  API_KEY_PLACEHOLDER,
  buildCliConfigJson,
  buildEnvSnippet,
  buildInitCommand,
  buildInstallCommand,
  buildMcpConfigJson,
  buildPythonSdkSnippet,
  buildSkillInstallCommand,
  filterCliModules,
  resolvePublicApiOrigin,
} from '../src/lib/cliConfig.ts'

test('resolvePublicApiOrigin 正确处理同源与显式地址', () => {
  assert.equal(resolvePublicApiOrigin('', 'https://yc.example.com/'), 'https://yc.example.com')
  assert.equal(resolvePublicApiOrigin('http://127.0.0.1:8000/', 'http://localhost:5173'), 'http://127.0.0.1:8000')
})

test('安装命令、初始化命令与 MCP JSON 自动注入服务端地址与 API Key', () => {
  const unixCmd = buildInstallCommand('unix', 'https://yc.example.com', 'yc_live_secret')
  assert.match(unixCmd, /YINGCHUANG_API_KEY="yc_live_secret"/)
  assert.match(unixCmd, /curl -fsSL "https:\/\/yc\.example\.com\/api\/cli\/install\.sh" \| sh/)

  const winCmd = buildInstallCommand('windows', 'https://yc.example.com')
  assert.match(winCmd, /install\.ps1/)

  const initCmd = buildInitCommand('https://yc.example.com', '', '8')
  assert.match(initCmd, new RegExp(API_KEY_PLACEHOLDER))
  assert.match(initCmd, /--team-id "8"/)

  const mcp = JSON.parse(buildMcpConfigJson('https://yc.example.com', 'yc_live_abc', '8'))
  assert.equal(mcp.mcpServers.yingchuang.command, 'yc')
  assert.deepEqual(mcp.mcpServers.yingchuang.args, ['mcp-serve'])
  assert.equal(mcp.mcpServers.yingchuang.env.YINGCHUANG_API_KEY, 'yc_live_abc')
  assert.equal(mcp.mcpServers.yingchuang.env.YINGCHUANG_TEAM_ID, '8')

  const cfg = JSON.parse(buildCliConfigJson('https://yc.example.com/', 'yc_live_abc'))
  assert.equal(cfg.server_url, 'https://yc.example.com')
  assert.equal(cfg.api_key, 'yc_live_abc')

  assert.match(buildEnvSnippet('https://yc.example.com', 'yc_live_abc'), /export YINGCHUANG_API_KEY="yc_live_abc"/)
  assert.match(buildSkillInstallCommand('claude', 'https://yc.example.com'), /yc skill --install claude/)
  assert.match(buildPythonSdkSnippet('https://yc.example.com', 'yc_live_abc'), /from yingchuang_cli\.tools import/)
})

test('filterCliModules 支持按模块与关键词过滤动作', () => {
  const modules = [
    {
      name: 'media',
      class_name: 'MediaTool',
      title: '独立媒体生成',
      description: '文生图与文生视频',
      scope: 'media',
      actions: [
        { name: 'generate-image', tool_name: 'media__generate_image', method: 'generate_image', summary: '文生图', requires_auth: true, args: [], examples: ['yc media generate-image'] },
        { name: 'generate-audio', tool_name: 'media__generate_audio', method: 'generate_audio', summary: 'AI 配音', requires_auth: true, args: [], examples: ['yc media generate-audio'] },
      ],
    },
    {
      name: 'writing',
      class_name: 'WritingTool',
      title: '去 AI 味写作工具',
      description: '规则体检与润色',
      scope: 'writing',
      actions: [
        { name: 'deai-lint', tool_name: 'writing__deai_lint', method: 'deai_lint', summary: '0 成本规则体检', requires_auth: false, args: [], examples: ['yc writing deai-lint'] },
      ],
    },
  ]

  assert.equal(filterCliModules(modules, '', 'all').length, 2)
  assert.equal(filterCliModules(modules, '', 'writing').length, 1)
  const hit = filterCliModules(modules, '配音', 'all')
  assert.equal(hit.length, 1)
  assert.equal(hit[0].actions.length, 1)
  assert.equal(hit[0].actions[0].name, 'generate-audio')
})
