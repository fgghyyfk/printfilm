import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Clapperboard, Download, Pause, Pencil, RefreshCw, Save, Sparkles, Upload, Volume2 } from 'lucide-react'
import { api, type Project, type Shot, type Template } from '../../api'
import ThreeJSPreviewCanvas from '../../components/studio/ThreeJSPreviewCanvas'
import { formatMmSs, statusLabel } from '../../lib/status'
import {
  THREEJS_BASES,
  THREEJS_BGM_SOURCES,
  THREEJS_MASCOT_STYLES,
  THREEJS_THEMES,
  THREEJS_TTS_PROVIDERS,
  assembleClientThreeJSSpec,
  type ThreeJSBaseId,
  type ThreeJSMascotMode,
  type ThreeJSThemeId,
} from '../../lib/threejsSpec'
import './threejsStoryboard.css'

type Props = {
  project: Project
  template: Template | null
  busy: boolean
  running: boolean
  onBack: () => void
  onSettings: () => void
  onGenerate: () => void
  onCompose: () => void
  onCancel: () => void
  onRestart: () => void
  onDownload: () => void
  onProjectChange: (next: Project) => void
}

/** Three.js 3D 科普底座专属工作台：左侧 60fps 实时 WebGL 预览 + 右侧分幕参数编辑器。 */
export default function ThreeJSStoryboard({
  project,
  template,
  busy,
  running,
  onBack,
  onSettings,
  onGenerate,
  onCompose,
  onCancel,
  onRestart,
  onDownload,
  onProjectChange,
}: Props) {
  const orderedShots = useMemo(
    () => [...(project.shots || [])].sort((a, b) => a.shot_no - b.shot_no),
    [project.shots],
  )
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [previewAspect, setPreviewAspect] = useState<'9:16' | '16:9'>(
    project.output_ratio === '16:9' ? '16:9' : '9:16',
  )
  const [audioFeatures, setAudioFeatures] = useState<Record<string, unknown> | null>(null)
  const [saving, setSaving] = useState(false)
  const [localError, setLocalError] = useState('')
  const [jsonText, setJsonText] = useState('')
  const assetInputRef = useRef<HTMLInputElement>(null)
  const assetKindRef = useRef<'glb' | '2d_sprite'>('glb')

  // 全局 3D 槽位本地草稿状态（用于 0ms 实时刷新预览）
  const rawPspec = (project.threejs_spec || {}) as Record<string, unknown>
  const [theme, setTheme] = useState<ThreeJSThemeId>(
    (String(rawPspec.theme || 'cyber_lab') as ThreeJSThemeId) || 'cyber_lab',
  )
  const rawMascot = (rawPspec.mascot && typeof rawPspec.mascot === 'object'
    ? rawPspec.mascot
    : { enabled: false, mode: 'none', style: 'bot' }) as Record<string, unknown>
  const [mascotMode, setMascotMode] = useState<ThreeJSMascotMode>(
    rawMascot.enabled ? ((String(rawMascot.mode || '3d_builtin') as ThreeJSMascotMode) || '3d_builtin') : 'none',
  )
  const [mascotStyle, setMascotStyle] = useState<'bot' | 'dr_cube' | 'cat'>(
    (String(rawMascot.style || 'bot') as 'bot' | 'dr_cube' | 'cat') || 'bot',
  )
  const [mascotImageUrl, setMascotImageUrl] = useState(String(rawMascot.imageUrl || ''))
  const [ttsProvider, setTtsProvider] = useState(String(rawPspec.tts_provider || 'platform'))
  const [bgmSource, setBgmSource] = useState(String(rawPspec.bgm_source || 'library'))

  // 当前选中幕的可编辑字段
  const activeShot: Shot | undefined = orderedShots[selectedIdx] || orderedShots[0]
  const activeScene = ((activeShot?.threejs_scene && typeof activeShot.threejs_scene === 'object'
    ? activeShot.threejs_scene
    : {}) as Record<string, unknown>)

  const [shotTitle, setShotTitle] = useState('')
  const [shotSubtitle, setShotSubtitle] = useState('')
  const [shotBase, setShotBase] = useState<ThreeJSBaseId>('knowledge_charts')
  const [shotCueText, setShotCueText] = useState('')
  const [kpiLabel, setKpiLabel] = useState('')
  const [kpiFrom, setKpiFrom] = useState('0')
  const [kpiTo, setKpiTo] = useState('100')
  const [kpiSuffix, setKpiSuffix] = useState('')
  const [kpiBadge, setKpiBadge] = useState('')

  useEffect(() => {
    if (!activeShot) return
    const sc = (activeShot.threejs_scene || {}) as Record<string, unknown>
    setShotTitle(activeShot.overlay_title || String(sc.title || ''))
    setShotSubtitle(activeShot.overlay_subtitle || String(sc.subtitle || ''))
    setShotBase((String(sc.base || 'knowledge_charts') as ThreeJSBaseId) || 'knowledge_charts')
    const subs = Array.isArray(sc.subtitles) ? sc.subtitles : []
    const firstText = subs[0] && typeof subs[0] === 'object' ? String((subs[0] as Record<string, unknown>).text || '') : activeShot.narration || ''
    setShotCueText(firstText)
    const kpis = Array.isArray(sc.kpis) ? sc.kpis : []
    const k0 = (kpis[0] && typeof kpis[0] === 'object' ? kpis[0] : {}) as Record<string, unknown>
    setKpiLabel(String(k0.label || ''))
    setKpiFrom(String(k0.from ?? 0))
    setKpiTo(String(k0.to ?? 100))
    setKpiSuffix(String(k0.suffix || ''))
    setKpiBadge(String(k0.badge || ''))
    setJsonText(JSON.stringify(sc.config || {}, null, 2))
  }, [activeShot?.id, activeShot?.version])

  const featuresUrl = typeof rawPspec.audio_features_url === 'string' ? rawPspec.audio_features_url : ''
  const masterAudioUrl = typeof rawPspec.master_audio_url === 'string' ? rawPspec.master_audio_url : ''
  const assetsReady = Boolean(featuresUrl && masterAudioUrl)
  const locked = busy || running || saving

  useEffect(() => {
    if (!featuresUrl) {
      setAudioFeatures(null)
      return
    }
    fetch(api.assetUrl(featuresUrl))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) setAudioFeatures(data) })
      .catch(() => undefined)
  }, [featuresUrl])

  // 本地实时合成 Spec，改动任意表单字段立即在左侧 WebGL 画布看到结果
  const liveSpec = useMemo(() => {
    const mergedProject: Project = {
      ...project,
      output_ratio: previewAspect,
      threejs_spec: {
        ...rawPspec,
        theme,
        tts_provider: ttsProvider,
        bgm_source: bgmSource,
        mascot: mascotMode === 'none'
          ? { enabled: false, mode: 'none' }
          : { enabled: true, mode: mascotMode, style: mascotStyle, imageUrl: mascotImageUrl },
      },
    }
    const patchedShots = orderedShots.map((s, idx) => {
      if (idx !== selectedIdx) return s
      const baseScene = { ...(s.threejs_scene || {}) } as Record<string, unknown>
      let parsedCfg = (baseScene.config && typeof baseScene.config === 'object' ? baseScene.config : {}) as Record<string, unknown>
      try {
        const candidate = JSON.parse(jsonText || '{}')
        if (candidate && typeof candidate === 'object') parsedCfg = candidate
      } catch {
        // 输入 JSON 未闭合时保持上次合法结构
      }
      const nextKpis = kpiLabel.trim()
        ? [{
            label: kpiLabel.trim(),
            from: Number(kpiFrom) || 0,
            to: Number(kpiTo) || 0,
            decimals: kpiTo.includes('.') ? 1 : 0,
            suffix: kpiSuffix,
            badge: kpiBadge,
          }]
        : []
      return {
        ...s,
        overlay_title: shotTitle,
        overlay_subtitle: shotSubtitle,
        narration: shotCueText.replace(/\[\[([^\]]+)\]\]/g, '$1'),
        threejs_scene: {
          ...baseScene,
          base: shotBase,
          kpis: nextKpis,
          subtitles: shotCueText.trim() ? [{ text: shotCueText.trim() }] : [],
          config: parsedCfg,
        },
      }
    })
    return assembleClientThreeJSSpec(mergedProject, patchedShots, previewAspect)
  }, [
    project, rawPspec, previewAspect, theme, ttsProvider, bgmSource,
    mascotMode, mascotStyle, mascotImageUrl, orderedShots, selectedIdx,
    shotTitle, shotSubtitle, shotBase, shotCueText, kpiLabel, kpiFrom, kpiTo, kpiSuffix, kpiBadge, jsonText,
  ])

  async function saveGlobalSettings() {
    setSaving(true)
    setLocalError('')
    try {
      const next = await api.updateProject(project.id, {
        output_ratio: previewAspect,
        threejs_spec: {
          ...rawPspec,
          theme,
          tts_provider: ttsProvider,
          bgm_source: bgmSource,
          mascot: mascotMode === 'none'
            ? { enabled: false, mode: 'none' }
            : { enabled: true, mode: mascotMode, style: mascotStyle, imageUrl: mascotImageUrl },
        },
      })
      onProjectChange(next)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '保存全局 3D 设置失败')
    } finally {
      setSaving(false)
    }
  }

  async function saveActiveShot() {
    if (!activeShot) return
    setSaving(true)
    setLocalError('')
    try {
      let parsedCfg: Record<string, unknown> = {}
      try {
        parsedCfg = JSON.parse(jsonText || '{}')
      } catch {
        throw new Error('底座高级配置 JSON 格式有误，请检查括号与引号')
      }
      const nextKpis = kpiLabel.trim()
        ? [{
            label: kpiLabel.trim(),
            from: Number(kpiFrom) || 0,
            to: Number(kpiTo) || 0,
            decimals: kpiTo.includes('.') ? 1 : 0,
            suffix: kpiSuffix,
            badge: kpiBadge,
          }]
        : []
      const nextScene = {
        ...activeScene,
        base: shotBase,
        kpis: nextKpis,
        subtitles: shotCueText.trim() ? [{ text: shotCueText.trim() }] : [],
        config: parsedCfg,
      }
      await api.updateShot(project.id, activeShot.id, {
        overlay_title: shotTitle,
        overlay_subtitle: shotSubtitle,
        narration: shotCueText.replace(/\[\[([^\]]+)\]\]/g, '$1'),
        threejs_scene: nextScene,
      })
      onProjectChange(await api.getProject(project.id))
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '保存当前幕参数失败')
    } finally {
      setSaving(false)
    }
  }

  async function handleAssetUpload(file: File) {
    setSaving(true)
    setLocalError('')
    try {
      const uploaded = await api.uploadThreeJSAsset(project.id, file)
      if (assetKindRef.current === '2d_sprite') {
        setMascotMode('2d_sprite')
        setMascotImageUrl(uploaded.url)
      } else {
        try {
          const parsed = JSON.parse(jsonText || '{}')
          parsed.modelUrl = api.assetUrl(uploaded.url)
          setJsonText(JSON.stringify(parsed, null, 2))
        } catch {
          setJsonText(JSON.stringify({ modelUrl: api.assetUrl(uploaded.url) }, null, 2))
        }
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '素材上传失败')
    } finally {
      setSaving(false)
    }
  }

  const totalSec = orderedShots.reduce((sum, s) => sum + Number(s.duration || 0), 0)
  const nextLabel = !orderedShots.length
    ? '生成 3D 科普分镜'
    : !assetsReady
      ? '同步配音与 32 频段频谱'
      : project.final_video_url
        ? '重新渲染导出 MP4'
        : '渲染导出 MP4 成片'

  return (
    <div className="pf-3d-board">
      <header className="pf-is-header">
        <div>
          <button type="button" className="pf-back" onClick={onBack}>
            <ArrowLeft size={16} /> 我的短片
          </button>
          <h1>{project.title}</h1>
          <p>
            {template?.name || '3D 科普底座'}
            <span>·</span>
            {previewAspect}
            <span>·</span>
            {orderedShots.length ? `${orderedShots.length} 幕 · ${formatMmSs(totalSec)}` : '待生成分镜'}
            {assetsReady ? <><span>·</span>✓ 音画频谱已对齐</> : null}
          </p>
        </div>
        <div className="pf-is-header-actions">
          <button type="button" className="pf-btn pf-btn-outline pf-btn-sm" disabled={locked} onClick={onSettings}>
            <Pencil size={14} /> 修改底座设置
          </button>
          <button type="button" className="pf-btn pf-btn-ghost pf-btn-sm" disabled={locked} onClick={onRestart}>
            <RefreshCw size={14} /> 重写 3D 分镜
          </button>
        </div>
      </header>

      {running ? (
        <section className="pf-is-progress" aria-live="polite">
          <div>
            <strong>{statusLabel(project)}</strong>
            <p>后台正在执行中，可随时离开，进度会自动保存。</p>
          </div>
          <div className="pf-is-progress-track">
            <span style={{ width: `${Math.max(4, Math.min(100, project.progress))}%` }} />
          </div>
          <span>{project.progress}%</span>
          <button type="button" className="pf-btn pf-btn-outline pf-btn-sm" onClick={onCancel}>
            <Pause size={14} /> 停止
          </button>
        </section>
      ) : null}

      {localError ? <p className="pf-error">{localError}</p> : null}

      {project.final_video_url ? (
        <section className="pf-is-final" style={{ padding: '1rem', borderRadius: 16 }}>
          <div className="pf-is-final-player">
            <video
              controls
              preload="metadata"
              src={api.assetUrl(project.final_video_url, project.updated_at)}
              poster={project.cover_url ? api.assetUrl(project.cover_url) : undefined}
            />
          </div>
          <div>
            <span className="pf-is-complete"><Check size={15} /> 3D 科普成片已导出</span>
            <h3>{project.title}</h3>
            <p>{project.output_ratio || '9:16'} · MP4 · 真实 FFT 频谱与字幕</p>
            <button type="button" className="pf-btn pf-btn-lime" disabled={busy} onClick={onDownload}>
              <Download size={16} /> 下载成片 MP4
            </button>
          </div>
        </section>
      ) : null}

      {orderedShots.length > 0 ? (
        <div className={`pf-3d-workspace${previewAspect === '16:9' ? ' is-landscape' : ''}`}>
          <ThreeJSPreviewCanvas
            spec={liveSpec}
            audioFeatures={audioFeatures}
            masterAudioUrl={masterAudioUrl ? api.assetUrl(masterAudioUrl) : null}
            aspect={previewAspect}
            onAspectChange={setPreviewAspect}
            activeSceneIndex={selectedIdx}
            onSelectScene={setSelectedIdx}
          />

          <div className="pf-3d-inspector">
            <div className="pf-3d-inspector-head">
              <h3>全局视觉与音画槽位</h3>
              <button type="button" className="pf-btn pf-btn-outline pf-btn-sm" disabled={locked} onClick={() => { void saveGlobalSettings() }}>
                <Save size={14} /> 保存全局设置
              </button>
            </div>

            <div className="pf-3d-theme-row">
              {THREEJS_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`pf-3d-theme-chip${theme === t.id ? ' is-active' : ''}`}
                  onClick={() => setTheme(t.id)}
                >
                  <span className="pf-3d-swatch" style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.primary})` }} />
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pf-3d-grid-2">
              <label className="pf-3d-field">
                <span>吉祥物槽位</span>
                <select value={mascotMode} onChange={(e) => setMascotMode(e.target.value as ThreeJSMascotMode)}>
                  <option value="none">无（极简信息流，推荐）</option>
                  <option value="3d_builtin">内置 3D 萌宠</option>
                  <option value="2d_sprite">2D 透明角色贴片</option>
                </select>
              </label>

              {mascotMode === '3d_builtin' ? (
                <label className="pf-3d-field">
                  <span>3D 角色样式</span>
                  <select value={mascotStyle} onChange={(e) => setMascotStyle(e.target.value as 'bot' | 'dr_cube' | 'cat')}>
                    {THREEJS_MASCOT_STYLES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </label>
              ) : mascotMode === '2d_sprite' ? (
                <div className="pf-3d-field">
                  <span>2D 贴片 PNG</span>
                  <button
                    type="button"
                    className="pf-btn pf-btn-outline pf-btn-sm"
                    disabled={locked}
                    onClick={() => { assetKindRef.current = '2d_sprite'; assetInputRef.current?.click() }}
                  >
                    <Upload size={13} /> {mascotImageUrl ? '更换透明贴片' : '上传 PNG/WebP'}
                  </button>
                </div>
              ) : (
                <label className="pf-3d-field">
                  <span>配音引擎</span>
                  <select value={ttsProvider} onChange={(e) => setTtsProvider(e.target.value)}>
                    {THREEJS_TTS_PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
              )}

              {mascotMode !== 'none' ? (
                <label className="pf-3d-field">
                  <span>配音引擎</span>
                  <select value={ttsProvider} onChange={(e) => setTtsProvider(e.target.value)}>
                    {THREEJS_TTS_PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
              ) : null}

              <label className="pf-3d-field">
                <span>BGM 来源</span>
                <select value={bgmSource} onChange={(e) => setBgmSource(e.target.value)}>
                  {THREEJS_BGM_SOURCES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>
              </label>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid rgba(148,163,184,0.18)', margin: '0.25rem 0' }} />

            {activeShot ? (
              <>
                <div className="pf-3d-inspector-head">
                  <h3>第 {String(activeShot.shot_no).padStart(2, '0')} 幕参数（实时联动左侧画布）</h3>
                  <button type="button" className="pf-btn pf-btn-lime pf-btn-sm" disabled={locked} onClick={() => { void saveActiveShot() }}>
                    <Save size={14} /> 保存本幕修改
                  </button>
                </div>

                <div className="pf-3d-grid-2">
                  <label className="pf-3d-field">
                    <span>3D 底座类型</span>
                    <select value={shotBase} onChange={(e) => setShotBase(e.target.value as ThreeJSBaseId)}>
                      {THREEJS_BASES.map((b) => <option key={b.id} value={b.id}>{b.label} · {b.desc}</option>)}
                    </select>
                  </label>
                  <label className="pf-3d-field">
                    <span>本幕主标题</span>
                    <input value={shotTitle} onChange={(e) => setShotTitle(e.target.value)} maxLength={40} />
                  </label>
                </div>

                <label className="pf-3d-field">
                  <span>副标题</span>
                  <input value={shotSubtitle} onChange={(e) => setShotSubtitle(e.target.value)} maxLength={64} />
                </label>

                <label className="pf-3d-field">
                  <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>口播字幕（支持 [[高亮关键词]] 胶囊）</span>
                    <button
                      type="button"
                      className="pf-btn pf-btn-ghost pf-btn-sm"
                      onClick={() => setShotCueText((prev) => `${prev}[[核心关键词]]`)}
                    >
                      <Sparkles size={12} /> 插入高亮标记
                    </button>
                  </span>
                  <textarea rows={2} value={shotCueText} onChange={(e) => setShotCueText(e.target.value)} />
                </label>

                <div className="pf-3d-grid-2">
                  <label className="pf-3d-field">
                    <span>跳动 KPI 名称（留空则隐藏）</span>
                    <input value={kpiLabel} onChange={(e) => setKpiLabel(e.target.value)} placeholder="如：算力跃升" />
                  </label>
                  <label className="pf-3d-field">
                    <span>KPI 角标</span>
                    <input value={kpiBadge} onChange={(e) => setKpiBadge(e.target.value)} placeholder="如：实测领先" />
                  </label>
                  <label className="pf-3d-field">
                    <span>起始值 → 目标值</span>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <input value={kpiFrom} onChange={(e) => setKpiFrom(e.target.value)} placeholder="0" />
                      <input value={kpiTo} onChange={(e) => setKpiTo(e.target.value)} placeholder="10.4" />
                    </div>
                  </label>
                  <label className="pf-3d-field">
                    <span>单位后缀</span>
                    <input value={kpiSuffix} onChange={(e) => setKpiSuffix(e.target.value)} placeholder="如：倍 / % / 亿" />
                  </label>
                </div>

                {shotBase === 'exploded_anatomy' ? (
                  <div>
                    <button
                      type="button"
                      className="pf-btn pf-btn-outline pf-btn-sm"
                      disabled={locked}
                      onClick={() => { assetKindRef.current = 'glb'; assetInputRef.current?.click() }}
                    >
                      <Upload size={13} /> 上传自定义 .glb 3D 模型（自动爆炸拆解）
                    </button>
                  </div>
                ) : null}

                <details>
                  <summary style={{ cursor: 'pointer', fontSize: '0.85rem', opacity: 0.85 }}>
                    高级底座数据 JSON（柱图数值 / 拆解层 / 产线工位 / PK 阵营与反转卡）
                  </summary>
                  <textarea
                    className="pf-3d-json"
                    rows={8}
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    style={{ width: '100%', marginTop: '0.5rem', padding: '0.6rem', borderRadius: 10 }}
                  />
                </details>
              </>
            ) : null}

            <input
              ref={assetInputRef}
              type="file"
              accept=".glb,.png,.webp,.jpg,.jpeg"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void handleAssetUpload(f)
                e.target.value = ''
              }}
            />
          </div>
        </div>
      ) : (
        <div className="pf-is-empty">
          <Clapperboard size={40} />
          <h3>{running ? '正在生成 3D 科普分镜 JSON' : '等待生成 3D 分镜'}</h3>
          <p>生成后可立即在浏览器内 60fps 实时预览 4 套 3D 科普底座效果。</p>
        </div>
      )}

      <footer className="pf-is-next">
        <div>
          <strong>{assetsReady ? '音频与 32 频段频谱已就绪' : '实时预演满意后，执行配音同步与成片导出'}</strong>
          <p>
            {masterAudioUrl ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Volume2 size={14} /> 可在左侧点击「试播」体验真实语音与 32 频段频谱联动。
              </span>
            ) : (
              '当前左侧使用程序化律动实时预演；生成配音后将自动对齐每幕精准时长。'
            )}
          </p>
        </div>
        <div className="pf-is-next-buttons">
          {orderedShots.length > 0 && assetsReady ? (
            <button type="button" className="pf-btn pf-btn-outline" disabled={locked} onClick={onGenerate}>
              <Volume2 size={14} /> 重新同步配音
            </button>
          ) : null}
          <button
            type="button"
            className="pf-btn pf-btn-lime"
            disabled={locked}
            onClick={assetsReady ? onCompose : onGenerate}
          >
            {running ? '处理中…' : nextLabel}
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  )
}
