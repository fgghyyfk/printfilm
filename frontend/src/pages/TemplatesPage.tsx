import { useI18n } from '../i18n'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import type { Template } from '../api'
import BillingErrorNotice from '../components/billing/BillingErrorNotice'
import AppShell from '../components/layout/AppShell'
import { shortVideoCreatePath } from '../lib/shortVideoRoutes'

export default function TemplatesPage() {
  const { t: translateUi } = useI18n()
  const nav = useNavigate()
  const [tab, setTab] = useState<'media' | 'threejs_base'>('media')
  const [mediaTemplates, setMediaTemplates] = useState<Template[]>([])
  const [threejsTemplates, setThreejsTemplates] = useState<Template[]>([])
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    Promise.all([
      api.templates(),
      api.templates('threejs_base').catch(() => [] as Template[]),
    ])
      .then(([media, threejs]) => {
        setMediaTemplates(media)
        setThreejsTemplates(threejs)
      })
      .catch((e) => setError(String(e.message || e)))
  }, [])

  const templates = tab === 'threejs_base' ? threejsTemplates : mediaTemplates

  const filtered = useMemo(() => {
    let list = templates
    if (q.trim()) {
      const s = q.trim().toLowerCase()
      list = list.filter(
        (t) => t.name.toLowerCase().includes(s) || t.description.toLowerCase().includes(s),
      )
    }
    return list
  }, [templates, q])

  function openTemplate(t: Template) {
    const mode = t.render_engine === 'threejs_base' ? 'threejs_base' : undefined
    const path = shortVideoCreatePath(t.id, mode)
    nav(localStorage.getItem('token') ? path : `/auth?next=${encodeURIComponent(path)}`)
  }

  return (
    <AppShell active="templates">
      <div className="pf-section-head">
        <div>
          <h2>{translateUi("workflow.templateLibrary")}</h2>
          <p>
            {tab === 'threejs_base'
              ? 'JSON 驱动 Three.js 3D 科普底座，支持 9:16 竖屏 & 16:9 横屏实时预览与 4 套底座无缝混切。'
              : '四种精选动画与插画风格，从想法、文案分镜到画面配音，分步完成短片。默认使用 3D 动画。'}
          </p>
        </div>
        <div className="pf-tabs" role="tablist" aria-label="模板引擎分类" style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'media'}
            className={`pf-btn ${tab === 'media' ? 'pf-btn-lime' : 'pf-btn-outline'} pf-btn-sm`}
            onClick={() => setTab('media')}
          >
            AI 动画短片 ({mediaTemplates.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'threejs_base'}
            className={`pf-btn ${tab === 'threejs_base' ? 'pf-btn-lime' : 'pf-btn-outline'} pf-btn-sm`}
            onClick={() => setTab('threejs_base')}
          >
            3D 科普底座 ({threejsTemplates.length})
          </button>
        </div>
      </div>
      <div className="pf-search" style={{ maxWidth: 420, marginBottom: '1rem' }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={translateUi("workflow.searchTemplateNamesOrDescriptions")}
        />
      </div>
      {error ? <BillingErrorNotice message={error} /> : null}
      <div className="pf-template-grid" style={{ marginTop: '1rem' }}>
        {filtered.map((t) => (
          <button key={t.id} type="button" className="pf-template-card" onClick={() => openTemplate(t)}>
            <img src={api.assetUrl(t.preview_cover)} alt="" />
            <div className="body">
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <div className="pf-tags">
                {t.category.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 ? <p className="pf-muted">{translateUi("workflow.noMatchingTemplates")}</p> : null}
    </AppShell>
  )
}
