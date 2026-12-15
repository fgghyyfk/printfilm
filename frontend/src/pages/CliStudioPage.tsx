/** 映创 CLI 工具类下载与智能体配置中心页面（/cli）。 */

import { useCallback, useEffect, useState } from 'react'
import { Activity, CheckCircle2, Download, FileCode2, Sparkles, Terminal, XCircle } from 'lucide-react'
import AppShell from '../components/layout/AppShell'
import { API_BASE } from '../api/client'
import { cliApi, type ApiKeyItem } from '../api/cli'
import { resolvePublicApiOrigin, type CliManifest, type CliScopeOption } from '../lib/cliConfig'
import ApiKeyManagerSection from './cli/ApiKeyManagerSection'
import AgentConfigSection from './cli/AgentConfigSection'
import ToolCatalogSection from './cli/ToolCatalogSection'
import '../styles/cliStudio.css'

type DiagState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'ok'; ms: number; app: string; moduleCount: number; actionCount: number }
  | { status: 'fail'; message: string }

/** 集中提供 CLI 工具类下载、API 密钥管理、智能体配置生成与全量命令手册。 */
export default function CliStudioPage() {
  const defaultOrigin = resolvePublicApiOrigin(
    API_BASE,
    typeof window === 'undefined' ? 'http://localhost:8000' : window.location.origin,
  )

  /* manifest 服务端工具类清单；keys 当前用户的个人密钥；serverUrl/activeToken/teamId 联动驱动所有配置模板。 */
  const [manifest, setManifest] = useState<CliManifest | null>(null)
  const [manifestLoading, setManifestLoading] = useState(true)
  const [manifestError, setManifestError] = useState('')
  const [serverUrl, setServerUrl] = useState(defaultOrigin)
  const [activeToken, setActiveToken] = useState('')
  const [teamId, setTeamId] = useState('')

  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('token')))
  const [keys, setKeys] = useState<ApiKeyItem[]>([])
  const [scopes, setScopes] = useState<CliScopeOption[]>([])
  const [keysLoading, setKeysLoading] = useState(false)
  const [keysError, setKeysError] = useState('')
  const [diag, setDiag] = useState<DiagState>({ status: 'idle' })

  /** 加载公开 CLI 清单（无需登录）。 */
  useEffect(() => {
    let alive = true
    setManifestLoading(true)
    cliApi
      .manifest(defaultOrigin)
      .then((data) => {
        if (!alive) return
        setManifest(data)
        if (data.scopes?.length) setScopes(data.scopes)
        setManifestError('')
      })
      .catch((err) => {
        if (!alive) return
        setManifestError(err instanceof Error ? err.message : '加载 CLI 工具清单失败')
      })
      .finally(() => {
        if (alive) setManifestLoading(false)
      })
    return () => { alive = false }
  }, [defaultOrigin])

  /** 拉取当前账号名下的个人 API 密钥列表。 */
  const refreshKeys = useCallback(() => {
    const hasToken = Boolean(localStorage.getItem('token'))
    setIsLoggedIn(hasToken)
    if (!hasToken) {
      setKeys([])
      return
    }
    setKeysLoading(true)
    setKeysError('')
    cliApi
      .listKeys()
      .then((res) => {
        setKeys(res.items || [])
        if (res.available_scopes?.length) setScopes(res.available_scopes)
      })
      .catch((err) => {
        setKeysError(err instanceof Error ? err.message : '加载 API 密钥列表失败')
      })
      .finally(() => setKeysLoading(false))
  }, [])

  useEffect(() => {
    refreshKeys()
  }, [refreshKeys])

  /** 实时检测当前服务端健康状态与 CLI 分发接口连通性。 */
  async function runDiagnostics() {
    setDiag({ status: 'checking' })
    const start = performance.now()
    try {
      const [health, freshManifest] = await Promise.all([
        cliApi.health(),
        cliApi.manifest(serverUrl),
      ])
      const ms = Math.round(performance.now() - start)
      setDiag({
        status: 'ok',
        ms,
        app: health.app || '映创',
        moduleCount: freshManifest.module_count,
        actionCount: freshManifest.action_count,
      })
    } catch (err) {
      setDiag({
        status: 'fail',
        message: err instanceof Error ? err.message : '无法连接到服务端',
      })
    }
  }

  return (
    <AppShell active="cli">
      <div className="cli-page">
        <section className="cli-hero">
          <div className="cli-hero-copy">
            <div className="cli-hero-badges">
              <span className="cli-badge is-accent">
                <Terminal size={13} aria-hidden />
                yingchuang-cli v{manifest?.version || '1.0.0'}
              </span>
              <span className="cli-badge">
                <Sparkles size={13} aria-hidden />
                {manifest?.module_count ?? 11} 个工具类 · {manifest?.action_count ?? 150}+ 个命令
              </span>
              <span className="cli-badge">Python 3.9+ 零第三方依赖</span>
              <span className="cli-badge">支持 CLI / MCP / Python SDK / SKILL.md</span>
            </div>
            <h1>映创 CLI 与智能体工具箱</h1>
            <p>
              已将映创现有全部功能（独立媒体生成、AI 短视频与数字人口播、AI 漫剧与自由画布、电商套图与批量任务、Three.js 3D 科普工坊、去 AI 味写作、任务中心、钱包账单、团队空间与数字资产市场）拆分为独立 CLI 工具类。下载后即可让 Claude Code、Cursor、Codex、Antigravity 或你的自定义智能体直接调用。
            </p>
          </div>

          <div className="cli-hero-actions">
            <a href={cliApi.downloadBundleUrl(serverUrl)} className="pf-btn pf-btn-lime">
              <Download size={16} aria-hidden />
              <span>下载完整工具包</span>
            </a>
            <a href={cliApi.downloadSkillUrl(serverUrl)} className="pf-btn pf-btn-ghost">
              <FileCode2 size={16} aria-hidden />
              <span>下载 SKILL.md</span>
            </a>
            <button
              type="button"
              className="pf-btn pf-btn-ghost"
              disabled={diag.status === 'checking'}
              onClick={runDiagnostics}
            >
              <Activity size={16} aria-hidden />
              <span>{diag.status === 'checking' ? '检测中…' : '测试服务端连通性'}</span>
            </button>
          </div>

          {diag.status === 'ok' ? (
            <div style={{ width: '100%' }}>
              <span className="cli-diag-pill ok" role="status">
                <CheckCircle2 size={15} aria-hidden />
                {diag.app} 连接正常（{diag.ms}ms）· 已就绪 {diag.moduleCount} 个工具类 / {diag.actionCount} 个动作
              </span>
            </div>
          ) : null}
          {diag.status === 'fail' ? (
            <div style={{ width: '100%' }}>
              <span className="cli-diag-pill fail" role="alert">
                <XCircle size={15} aria-hidden />
                连通性检测失败：{diag.message}
              </span>
            </div>
          ) : null}
        </section>

        <ApiKeyManagerSection
          isLoggedIn={isLoggedIn}
          keys={keys}
          scopes={scopes}
          loading={keysLoading}
          error={keysError}
          activeToken={activeToken}
          onTokenChange={setActiveToken}
          onRefresh={refreshKeys}
        />

        <AgentConfigSection
          serverUrl={serverUrl}
          onServerUrlChange={setServerUrl}
          apiKey={activeToken}
          teamId={teamId}
          onTeamIdChange={setTeamId}
        />

        <ToolCatalogSection
          modules={manifest?.modules || []}
          loading={manifestLoading}
          error={manifestError}
        />
      </div>
    </AppShell>
  )
}
