/** CLI 下载安装与多智能体一键配置生成器（SKILL.md / MCP / Python SDK / Env）。 */

import { useState } from 'react'
import { Bot, Download, FileCode2, Settings2, Terminal } from 'lucide-react'
import { cliApi } from '../../api/cli'
import {
  buildCliConfigJson,
  buildEnvSnippet,
  buildInitCommand,
  buildInstallCommand,
  buildMcpConfigJson,
  buildPythonSdkSnippet,
  buildSkillInstallCommand,
  type AgentMode,
  type InstallPlatform,
  type SkillTarget,
} from '../../lib/cliConfig'
import CodeSnippetCard from './CodeSnippetCard'

type Props = {
  serverUrl: string
  onServerUrlChange: (value: string) => void
  apiKey: string
  teamId: string
  onTeamIdChange: (value: string) => void
}

/** 提供跨平台下载安装指令，并实时生成兼容主流智能体框架的配置片段。 */
export default function AgentConfigSection({
  serverUrl,
  onServerUrlChange,
  apiKey,
  teamId,
  onTeamIdChange,
}: Props) {
  const [platform, setPlatform] = useState<InstallPlatform>('unix')
  const [agentMode, setAgentMode] = useState<AgentMode>('skill')
  const [skillTarget, setSkillTarget] = useState<SkillTarget>('claude')

  const installCmd = buildInstallCommand(platform, serverUrl, apiKey)
  const initCmd = buildInitCommand(serverUrl, apiKey, teamId)
  const mcpJson = buildMcpConfigJson(serverUrl, apiKey, teamId)
  const configJson = buildCliConfigJson(serverUrl, apiKey, teamId)
  const envSnippet = buildEnvSnippet(serverUrl, apiKey, teamId)
  const pythonSnippet = buildPythonSdkSnippet(serverUrl, apiKey)
  const skillCmd = buildSkillInstallCommand(skillTarget, serverUrl)

  return (
    <div className="cli-grid-2">
      {/* 左栏：下载与安装 */}
      <section className="cli-section" aria-labelledby="cli-install-title">
        <div className="cli-section-head">
          <div>
            <h2 id="cli-install-title"><Terminal size={19} aria-hidden />第二步：下载与安装 CLI</h2>
            <p>纯 Python 3.9+ 标准库实现，零第三方依赖，安装后全局获得 <code>yc</code> 与 <code>yingchuang</code> 命令。</p>
          </div>
        </div>

        <div className="cli-form-row">
          <div className="cli-field">
            <label htmlFor="cli-server-url">服务端 API 地址</label>
            <input
              id="cli-server-url"
              className="cli-input"
              value={serverUrl}
              placeholder="http://localhost:8000"
              onChange={(e) => onServerUrlChange(e.target.value)}
            />
          </div>
          <div className="cli-field" style={{ flex: '0 1 150px' }}>
            <label htmlFor="cli-team-id">默认团队 ID（可选）</label>
            <input
              id="cli-team-id"
              className="cli-input"
              value={teamId}
              placeholder="留空为个人空间"
              onChange={(e) => onTeamIdChange(e.target.value)}
            />
          </div>
        </div>

        <div className="cli-tabs" role="tablist" aria-label="安装方式">
          <button
            type="button"
            role="tab"
            aria-selected={platform === 'unix'}
            className={`cli-tab-btn${platform === 'unix' ? ' is-active' : ''}`}
            onClick={() => setPlatform('unix')}
          >
            macOS / Linux 一键安装
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={platform === 'windows'}
            className={`cli-tab-btn${platform === 'windows' ? ' is-active' : ''}`}
            onClick={() => setPlatform('windows')}
          >
            Windows PowerShell
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={platform === 'zip'}
            className={`cli-tab-btn${platform === 'zip' ? ' is-active' : ''}`}
            onClick={() => setPlatform('zip')}
          >
            离线 ZIP / pip
          </button>
        </div>

        <CodeSnippetCard
          label={platform === 'unix' ? 'Shell 一键安装' : platform === 'windows' ? 'PowerShell 一键安装' : '离线包 / pip 安装'}
          code={installCmd}
        />

        <CodeSnippetCard
          label="初始化凭证并测试连通性"
          code={initCmd}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <a href={cliApi.downloadBundleUrl(serverUrl)} className="pf-btn pf-btn-lime pf-btn-sm">
            <Download size={15} aria-hidden />
            <span>下载完整工具包 (.zip)</span>
          </a>
          <a href={cliApi.downloadSkillUrl(serverUrl)} className="pf-btn pf-btn-ghost pf-btn-sm">
            <FileCode2 size={15} aria-hidden />
            <span>下载 SKILL.md</span>
          </a>
        </div>
      </section>

      {/* 右栏：智能体接入配置 */}
      <section className="cli-section" aria-labelledby="cli-agent-title">
        <div className="cli-section-head">
          <div>
            <h2 id="cli-agent-title"><Bot size={19} aria-hidden />第三步：接入你的 AI 智能体</h2>
            <p>支持 CLI Skill、标准 MCP Server（<code>yc mcp-serve</code>）与 Python 工具类直接调用。</p>
          </div>
        </div>

        <div className="cli-tabs" role="tablist" aria-label="智能体接入模式">
          <button
            type="button"
            role="tab"
            aria-selected={agentMode === 'skill'}
            className={`cli-tab-btn${agentMode === 'skill' ? ' is-active' : ''}`}
            onClick={() => setAgentMode('skill')}
          >
            Agent Skill (SKILL.md)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={agentMode === 'mcp'}
            className={`cli-tab-btn${agentMode === 'mcp' ? ' is-active' : ''}`}
            onClick={() => setAgentMode('mcp')}
          >
            MCP Server JSON
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={agentMode === 'python'}
            className={`cli-tab-btn${agentMode === 'python' ? ' is-active' : ''}`}
            onClick={() => setAgentMode('python')}
          >
            Python 工具类 SDK
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={agentMode === 'env'}
            className={`cli-tab-btn${agentMode === 'env' ? ' is-active' : ''}`}
            onClick={() => setAgentMode('env')}
          >
            <Settings2 size={14} aria-hidden />
            config.json / 环境变量
          </button>
        </div>

        {agentMode === 'skill' ? (
          <>
            <div className="cli-tabs" aria-label="选择智能体客户端">
              {([
                ['claude', 'Claude Code'],
                ['antigravity', 'Antigravity'],
                ['cursor', 'Cursor'],
                ['codex', 'Codex'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`cli-scope-chip${skillTarget === id ? ' is-selected' : ''}`}
                  onClick={() => setSkillTarget(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <CodeSnippetCard label={`安装 ${skillTarget} 技能文档`} code={skillCmd} />
            <p className="pf-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
              安装后，直接对智能体说「帮我用映创做一张 3:4 的极简陶瓷杯主图」或「把这段剧本去一下 AI 味」，智能体会自动调用对应的 <code>yc</code> 工具类命令。
            </p>
          </>
        ) : null}

        {agentMode === 'mcp' ? (
          <>
            <CodeSnippetCard
              label="mcpServers 配置（Claude Desktop / Claude Code / Cursor / Antigravity）"
              code={mcpJson}
              downloadFilename="yingchuang-mcp.json"
            />
            <p className="pf-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
              内置零依赖 JSON-RPC 2.0 MCP 服务器，启动 <code>yc mcp-serve</code> 即可把全部 11 个工具类的上百个能力自动注册为原生 MCP Tools。
            </p>
          </>
        ) : null}

        {agentMode === 'python' ? (
          <CodeSnippetCard
            label="Python 智能体直接导入工具类与导出 OpenAI Tool Schema"
            code={pythonSnippet}
          />
        ) : null}

        {agentMode === 'env' ? (
          <>
            <CodeSnippetCard
              label="~/.yingchuang/config.json"
              code={configJson}
              downloadFilename="config.json"
            />
            <CodeSnippetCard
              label="Shell / Docker / CI 环境变量"
              code={envSnippet}
            />
          </>
        ) : null}
      </section>
    </div>
  )
}
