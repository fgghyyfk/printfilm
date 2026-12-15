/** 个人 API 密钥管理区块：创建、按模块授权、一次性明文展示与吊销。 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, KeyRound, Plus, ShieldAlert, Trash2 } from 'lucide-react'
import { cliApi, type ApiKeyItem } from '../../api/cli'
import type { CliScopeOption } from '../../lib/cliConfig'
import { dialog } from '../../lib/dialog'

type Props = {
  isLoggedIn: boolean
  keys: ApiKeyItem[]
  scopes: CliScopeOption[]
  loading: boolean
  error: string
  activeToken: string
  onTokenChange: (token: string) => void
  onRefresh: () => void
}

/** 格式化 ISO 时间字符串为简明本地时间。 */
function formatTime(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString()
}

/** 管理当前用户的长期 API 密钥，并将新生成密钥自动填入下方配置模板。 */
export default function ApiKeyManagerSection({
  isLoggedIn,
  keys,
  scopes,
  loading,
  error,
  activeToken,
  onTokenChange,
  onRefresh,
}: Props) {
  /* 创建表单状态：密钥名称、模块权限集合、有效天数、提交态与一次性明文展示。 */
  const [name, setName] = useState('')
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['*'])
  const [expiresDays, setExpiresDays] = useState<string>('90')
  const [creating, setCreating] = useState(false)
  const [formError, setFormError] = useState('')
  const [freshToken, setFreshToken] = useState('')
  const [copiedFresh, setCopiedFresh] = useState(false)
  const [revokingId, setRevokingId] = useState<number | null>(null)

  /** 切换权限范围芯片；选中「全部功能 *」时自动清空细分项。 */
  function toggleScope(scopeId: string) {
    if (scopeId === '*') {
      setSelectedScopes(['*'])
      return
    }
    setSelectedScopes((prev) => {
      const withoutAll = prev.filter((item) => item !== '*')
      const exists = withoutAll.includes(scopeId)
      const next = exists ? withoutAll.filter((item) => item !== scopeId) : [...withoutAll, scopeId]
      return next.length ? next : ['*']
    })
  }

  /** 提交创建个人 API 密钥请求，成功后立刻高亮展示一次性明文并同步到配置生成器。 */
  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setFormError('请输入密钥名称，例如「Claude Code 本机」')
      return
    }
    setCreating(true)
    setFormError('')
    try {
      const days = expiresDays === 'never' ? null : Number(expiresDays)
      const res = await cliApi.createKey({
        name: cleanName,
        scopes: selectedScopes,
        expires_days: days,
      })
      setFreshToken(res.token)
      onTokenChange(res.token)
      setName('')
      onRefresh()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '创建 API 密钥失败')
    } finally {
      setCreating(false)
    }
  }

  /** 吊销已签发的 API 密钥前弹出二次确认。 */
  async function handleRevoke(item: ApiKeyItem) {
    const ok = await dialog.confirm({
      title: '吊销 API 密钥',
      message: `确定要吊销密钥「${item.name}」（${item.key_prefix}…）吗？吊销后使用该密钥的智能体将立即失效。`,
      tone: 'danger',
    })
    if (!ok) return
    setRevokingId(item.id)
    try {
      await cliApi.revokeKey(item.id)
      onRefresh()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '吊销密钥失败')
    } finally {
      setRevokingId(null)
    }
  }

  /** 复制刚创建的一次性完整密钥。 */
  async function copyFreshToken() {
    if (!freshToken) return
    try {
      await navigator.clipboard.writeText(freshToken)
      setCopiedFresh(true)
      window.setTimeout(() => setCopiedFresh(false), 1800)
    } catch {
      setCopiedFresh(false)
    }
  }

  return (
    <section className="cli-section" aria-labelledby="cli-keys-title">
      <div className="cli-section-head">
        <div>
          <h2 id="cli-keys-title"><KeyRound size={19} aria-hidden />第一步：创建个人 API 密钥</h2>
          <p>供 CLI 与你的 AI 智能体长期免密调用。数据库仅保存 SHA-256 哈希，可随时按模块授权或一键吊销。</p>
        </div>
      </div>

      {!isLoggedIn ? (
        <div className="cli-login-prompt">
          <div>
            <strong>登录后即可创建专属 API 密钥</strong>
            <p className="pf-muted" style={{ margin: '0.25rem 0 0' }}>
              你仍可先浏览下方 CLI 工具类与下载离线包；登录后生成的密钥会自动填入所有配置模板。
            </p>
          </div>
          <Link to="/auth?next=/cli" className="pf-btn pf-btn-lime pf-btn-sm">前往登录</Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="cli-form-row">
              <div className="cli-field">
                <label htmlFor="cli-key-name">密钥名称</label>
                <input
                  id="cli-key-name"
                  className="cli-input"
                  value={name}
                  maxLength={80}
                  placeholder="例如：Claude Code / Cursor / 公司自动化 Agent"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="cli-field" style={{ flex: '0 1 180px' }}>
                <label htmlFor="cli-key-expire">有效期</label>
                <select
                  id="cli-key-expire"
                  className="cli-select"
                  value={expiresDays}
                  onChange={(e) => setExpiresDays(e.target.value)}
                >
                  <option value="30">30 天</option>
                  <option value="90">90 天（推荐）</option>
                  <option value="365">365 天</option>
                  <option value="never">永不过期</option>
                </select>
              </div>
              <button type="submit" className="pf-btn pf-btn-lime pf-btn-sm" disabled={creating}>
                <Plus size={15} aria-hidden />
                <span>{creating ? '生成中…' : '生成 API 密钥'}</span>
              </button>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--pf-ink-soft)' }}>
                授权业务模块（可按需最小化授权）
              </span>
              <div className="cli-scope-grid">
                {scopes.map((scope) => {
                  const selected = selectedScopes.includes(scope.id)
                  return (
                    <button
                      key={scope.id}
                      type="button"
                      className={`cli-scope-chip${selected ? ' is-selected' : ''}`}
                      title={scope.desc}
                      onClick={() => toggleScope(scope.id)}
                    >
                      <span>{scope.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {formError ? <p className="pf-error" role="alert" style={{ margin: 0 }}>{formError}</p> : null}
          </form>

          {freshToken ? (
            <div className="cli-token-reveal" role="status">
              <div className="cli-token-reveal-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldAlert size={17} aria-hidden />
                  密钥已生成（完整明文仅展示这一次，已自动填入下方配置模板）
                </span>
              </div>
              <div className="cli-token-box">
                <code>{freshToken}</code>
                <button type="button" className="pf-btn pf-btn-dark pf-btn-sm" onClick={copyFreshToken}>
                  {copiedFresh ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                  <span>{copiedFresh ? '已复制密钥' : '复制完整密钥'}</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="cli-field">
            <label htmlFor="cli-active-token">配置模板预览密钥（可选粘贴你已保存的 yc_live_… 密钥，仅在浏览器本地生效）</label>
            <input
              id="cli-active-token"
              className="cli-input"
              value={activeToken}
              placeholder="留空时下方配置将使用占位符 yc_live_YOUR_API_KEY"
              onChange={(e) => onTokenChange(e.target.value)}
            />
          </div>

          {error ? <p className="pf-error" role="alert" style={{ margin: 0 }}>{error}</p> : null}
          {loading ? (
            <p className="pf-muted" style={{ margin: 0 }}>正在加载密钥列表…</p>
          ) : keys.length === 0 ? (
            <p className="pf-muted" style={{ margin: 0 }}>暂未创建个人 API 密钥。点击上方「生成 API 密钥」即可开始接入智能体。</p>
          ) : (
            <div className="cli-key-list">
              {keys.map((item) => (
                <div key={item.id} className={`cli-key-row${item.status !== 'active' ? ' is-revoked' : ''}`}>
                  <div className="cli-key-meta">
                    <div className="cli-key-title">
                      <strong>{item.name}</strong>
                      <span className="cli-key-prefix">{item.key_prefix}…</span>
                      <span className={`cli-status-dot ${item.status}`}>
                        {item.status === 'active' ? '生效中' : item.status === 'revoked' ? '已吊销' : '已过期'}
                      </span>
                    </div>
                    <div className="cli-key-sub">
                      <span>权限：{item.scopes.includes('*') ? '全部功能' : item.scopes.join(', ')}</span>
                      <span>创建：{formatTime(item.created_at)}</span>
                      <span>最近调用：{formatTime(item.last_used_at)}</span>
                      <span>到期：{item.expires_at ? formatTime(item.expires_at) : '永不过期'}</span>
                    </div>
                  </div>
                  {item.status === 'active' ? (
                    <button
                      type="button"
                      className="pf-btn pf-btn-ghost pf-btn-sm"
                      disabled={revokingId === item.id}
                      onClick={() => handleRevoke(item)}
                    >
                      <Trash2 size={14} aria-hidden />
                      <span>{revokingId === item.id ? '吊销中…' : '吊销'}</span>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
