/** 全量 CLI 工具类与子命令目录：支持模块切换、关键词检索与示例一键复制。 */

import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Copy, Layers, Search } from 'lucide-react'
import { filterCliModules, type CliModuleManifest } from '../../lib/cliConfig'

type Props = {
  modules: CliModuleManifest[]
  loading: boolean
  error: string
}

/** 展示全部拆分后的 CLI 工具类、子命令参数与示例，便于人类和智能体查阅。 */
export default function ToolCatalogSection({ modules, loading, error }: Props) {
  const [query, setQuery] = useState('')
  const [selectedModule, setSelectedModule] = useState('all')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ media: true, writing: true })
  const [copiedCmd, setCopiedCmd] = useState('')

  const filtered = useMemo(
    () => filterCliModules(modules, query, selectedModule),
    [modules, query, selectedModule],
  )

  /** 展开或折叠某个工具类面板。 */
  function toggleModule(name: string) {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  /** 复制单条示例命令。 */
  async function copyExample(command: string) {
    try {
      await navigator.clipboard.writeText(command)
      setCopiedCmd(command)
      window.setTimeout(() => setCopiedCmd(''), 1500)
    } catch {
      setCopiedCmd('')
    }
  }

  return (
    <section className="cli-section" aria-labelledby="cli-catalog-title">
      <div className="cli-section-head">
        <div>
          <h2 id="cli-catalog-title"><Layers size={19} aria-hidden />全量功能 CLI 工具类目录</h2>
          <p>每个业务域独立封装为 Python 工具类（<code>BaseTool</code> 子类），同时映射为 <code>yc &lt;module&gt; &lt;action&gt;</code> 命令与 MCP Tool。</p>
        </div>
      </div>

      <div className="cli-catalog-toolbar">
        <div className="cli-tabs" role="tablist" aria-label="按工具类筛选">
          <button
            type="button"
            className={`cli-scope-chip${selectedModule === 'all' ? ' is-selected' : ''}`}
            onClick={() => setSelectedModule('all')}
          >
            全部模块 ({modules.length})
          </button>
          {modules.map((mod) => (
            <button
              key={mod.name}
              type="button"
              className={`cli-scope-chip${selectedModule === mod.name ? ' is-selected' : ''}`}
              onClick={() => {
                setSelectedModule(mod.name)
                setExpanded((prev) => ({ ...prev, [mod.name]: true }))
              }}
            >
              {mod.title} ({mod.actions.length})
            </button>
          ))}
        </div>

        <div className="cli-search-wrap">
          <Search size={15} aria-hidden />
          <input
            className="cli-input"
            value={query}
            placeholder="搜索工具类、子命令或功能（如 t2i / 漫剧 / 去 AI 味）…"
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {error ? <p className="pf-error" role="alert" style={{ margin: 0 }}>{error}</p> : null}
      {loading ? (
        <p className="pf-muted" style={{ margin: 0 }}>正在加载 CLI 工具类清单…</p>
      ) : filtered.length === 0 ? (
        <p className="pf-muted" style={{ margin: 0 }}>没有匹配「{query}」的 CLI 命令，请尝试其他关键词。</p>
      ) : (
        <div className="cli-module-list">
          {filtered.map((mod) => {
            const isOpen = Boolean(query.trim()) || selectedModule !== 'all' || Boolean(expanded[mod.name])
            return (
              <article key={mod.name} className="cli-module-card">
                <button
                  type="button"
                  className="cli-module-toggle"
                  aria-expanded={isOpen}
                  onClick={() => toggleModule(mod.name)}
                >
                  <div className="cli-module-head-info">
                    <div className="cli-module-head-title">
                      <span>{mod.title}</span>
                      <code>{mod.class_name}</code>
                      <code>yc {mod.name}</code>
                      <span className="cli-badge">{mod.actions.length} 个命令</span>
                    </div>
                    <span className="cli-module-desc">{mod.description}</span>
                  </div>
                  {isOpen ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
                </button>

                {isOpen ? (
                  <div className="cli-action-list">
                    {mod.actions.map((act) => {
                      const example = act.examples[0] || `yc ${mod.name} ${act.name} --help`
                      const isCopied = copiedCmd === example
                      return (
                        <div key={act.tool_name} className="cli-action-item">
                          <div className="cli-action-top">
                            <span className="cli-action-cmd">yc {mod.name} {act.name}</span>
                            {!act.requires_auth ? (
                              <span className="cli-badge is-accent">免登录</span>
                            ) : null}
                          </div>
                          <p className="cli-action-summary">{act.summary}</p>
                          <div className="cli-action-example">
                            <code>{example}</code>
                            <button
                              type="button"
                              className="cli-mini-copy"
                              title="复制示例命令"
                              aria-label={`复制 ${example}`}
                              onClick={() => copyExample(example)}
                            >
                              {isCopied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
