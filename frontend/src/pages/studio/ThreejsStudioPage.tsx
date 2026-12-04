import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, type VoicePreset } from '../../api'
import {
  getThreejsCatalog, getThreejsTask, listThreejsHistory, planThreejsSpec, resolveThreejsUrl, submitThreejsRender,
  type ThreejsBaseMeta, type ThreejsCatalog, type ThreejsComboPreset, type ThreejsMascotMode,
  type ThreejsRenderEngine, type ThreejsRenderTask, type ThreejsSceneSpec, type ThreejsSpec,
} from '../../api/threejs'
import AppShell from '../../components/layout/AppShell'
import ThreejsBasePickerModal from './threejs/ThreejsBasePickerModal'
import ThreejsFormaModal from './threejs/ThreejsFormaModal'
import ThreejsOneClickBanner from './threejs/ThreejsOneClickBanner'
import ThreejsPreviewPanel from './threejs/ThreejsPreviewPanel'
import ThreejsRenderStep, { type BgmMode } from './threejs/ThreejsRenderStep'
import ThreejsStepper from './threejs/ThreejsStepper'
import ThreejsStoryboardStep from './threejs/ThreejsStoryboardStep'
import ThreejsTopicStep from './threejs/ThreejsTopicStep'
import type { FormaGenerateResponse } from '../../api/threejsForma'
import { useSpecHistory } from './threejs/useSpecHistory'
import { MATH_PRESET_CONFIG, formatYuan, loginHref, ttsProviderForVoice } from './threejs/threejsMathPreset'
import { useStudioEntryLoader, type OneClickInfo } from './threejs/useStudioEntryLoader'
import {
  MATH_PRESET_GROUP, THEME_AUTO, appendScene, applyBaseToAll, applyComboToScenes, buildEffectiveSpec,
  ensureUniqueSceneIds, moveScene, patchScene, removeScene, replaceSceneBase,
  type StudioAspect, type StudioStep,
} from './threejs/threejsStudioModel'
import { useThreejsPreview } from './threejs/useThreejsPreview'
import { useThreejsQuote } from './threejs/useThreejsQuote'
import './threejsStudio.css'
import './threejs/threejsWorkbench.css'
import './threejs/threejsInspector.css'

/** 渲染任务仍在进行中的状态 */
const RUNNING_STATUSES = ['pending', 'leased', 'running']

/** 底座选择弹窗目标：整片统一，或替换某一幕 */
type PickerTarget = { mode: 'all' } | { mode: 'scene'; idx: number }

/**
 * Three.js 科普底座工作台：三步渐进式创作
 * 1 选题与脚本规划（AI 自动拆镜并推荐底座）→ 2 分镜编辑与底座配置（整片统一 / 推荐组合 / 逐幕换底座）
 * → 3 画面风格与渲染导出；右侧常驻粘性实时 3D 预览窗。
 */
export default function ThreejsStudioPage() {
  /* 目录、音色与渲染历史 */
  const [catalog, setCatalog] = useState<ThreejsCatalog | null>(null)
  const [voices, setVoices] = useState<VoicePreset[]>([])
  const [history, setHistory] = useState<ThreejsRenderTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState<StudioStep>(1)

  /* 第 1 步：选题与脚本规划 */
  const [sourceMode, setSourceMode] = useState<'idea' | 'copy'>('idea')
  const [topic, setTopic] = useState('为什么 AI 芯片算力三年翻十倍？拆解 3nm 封装与产线全流程并对比能效比')
  const [styleTone, setStyleTone] = useState('tech_hardcore')
  const [sceneCount, setSceneCount] = useState(4)
  const [planning, setPlanning] = useState(false)

  /* 第 2 步：剧本、示例/组合高亮、底座弹窗 */
  const [spec, setSpec] = useState<ThreejsSpec | null>(null)
  const [activePresetId, setActivePresetId] = useState('')
  const [activeComboId, setActiveComboId] = useState('')
  const [notice, setNotice] = useState('')
  const [picker, setPicker] = useState<PickerTarget | null>(null)
  const [formaOpen, setFormaOpen] = useState(false)

  /* 第 3 步：画面风格与导出参数 */
  const [aspect, setAspect] = useState<StudioAspect>('9:16')
  const [theme, setTheme] = useState(THEME_AUTO)
  const [mascotMode, setMascotMode] = useState<ThreejsMascotMode>('none')
  const [mascotImageUrl, setMascotImageUrl] = useState('')
  const [fps, setFps] = useState<30 | 60>(30)
  const [renderEngine, setRenderEngine] = useState<ThreejsRenderEngine>('threejs')
  const [voiceId, setVoiceId] = useState('')
  const [bgmMode, setBgmMode] = useState<BgmMode>('auto')
  const [rendering, setRendering] = useState(false)
  const [activeTask, setActiveTask] = useState<ThreejsRenderTask | null>(null)
  /* 一键同款直达第 3 步时的提示条（案例名 + 幕数），为空不展示 */
  const [oneClick, setOneClick] = useState<OneClickInfo | null>(null)

  const baseMap = useMemo(() => {
    const map: Record<string, ThreejsBaseMeta> = {}
    for (const b of catalog?.bases || []) map[b.id] = b
    return map
  }, [catalog])

  const effectiveSpec = useMemo(
    () => (spec ? buildEffectiveSpec(spec, { aspect, theme, fps, mascotMode, mascotImageUrl }) : null),
    [spec, aspect, theme, fps, mascotMode, mascotImageUrl],
  )

  const preview = useThreejsPreview({ effectiveSpec, aspect, fps, ready: !loading && Boolean(catalog) })
  const { setActiveIdx, exitSample, jumpToScene } = preview
  const specHistory = useSpecHistory({ spec, onApplySpec: (next) => setSpec(next) })
  const { recordSnapshot, clearHistory } = specHistory

  /* 第 3 步实时点数报价（剧本 / 帧率 / 渲染档位 / 音色 / BGM / 画幅变化时防抖刷新） */
  const quoteState = useThreejsQuote({ enabled: step === 3, spec: effectiveSpec, aspect, fps, renderEngine, voiceId, bgmMode })
  const loggedIn = Boolean(localStorage.getItem('token'))

  /** 一键带入数学课全套导出参数：各幕护眼主题、无吉祥物、30fps、女老师配音、课堂纯音乐。 */
  const applyMathPreset = useCallback(() => {
    setTheme(MATH_PRESET_CONFIG.theme)
    setMascotMode(MATH_PRESET_CONFIG.mascotMode)
    setFps(MATH_PRESET_CONFIG.fps)
    setVoiceId(MATH_PRESET_CONFIG.voiceId)
    setBgmMode(MATH_PRESET_CONFIG.bgmMode)
  }, [])

  /** 载入一份完整剧本（示例或 AI 规划结果），预览回到第 1 幕。 */
  const loadSpec = useCallback((next: ThreejsSpec) => {
    exitSample(true)
    clearHistory()
    setSpec(ensureUniqueSceneIds(next))
    setAspect(next.aspect === '16:9' ? '16:9' : '9:16')
    setActiveComboId('')
    setActiveIdx(0)
  }, [clearHistory, exitSample, setActiveIdx])

  /* 加载 18 套底座目录、音色与历史；默认载入第一个示例让预览窗不空 */
  useEffect(() => {
    let alive = true
    Promise.all([
      getThreejsCatalog(),
      api.voices().catch(() => [] as VoicePreset[]),
      localStorage.getItem('token')
        ? listThreejsHistory(8).catch(() => ({ items: [] }))
        : Promise.resolve({ items: [] }),
    ])
      .then(([cat, voiceRows, hist]) => {
        if (!alive) return
        setCatalog(cat)
        setVoices(voiceRows)
        setHistory(hist.items || [])
        const first = cat.presets[0]
        if (first) {
          setActivePresetId(first.id)
          setSpec(ensureUniqueSceneIds(first.spec))
          setAspect(first.spec.aspect === '16:9' ? '16:9' : '9:16')
        }
      })
      .catch((cause) => {
        if (alive) setError(cause?.message || '底座目录加载失败')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => { alive = false }
  }, [])

  /* 从 3D 案例馆一键跳转（支持 ?math_course / ?preset / ?glb_model / ?base） */
  useStudioEntryLoader({
    catalog,
    loadSpec,
    applyMathPreset,
    setAspect,
    setTheme,
    setFps,
    setVoiceId,
    setBgmMode,
    setActivePresetId,
    setNotice,
    setError,
    setOneClick,
    setStep,
  })

  /* 轮询进行中的渲染任务，结束后刷新历史 */
  useEffect(() => {
    if (!activeTask || !RUNNING_STATUSES.includes(activeTask.status)) return
    const timer = window.setInterval(async () => {
      try {
        const latest = await getThreejsTask(activeTask.task_id)
        setActiveTask(latest)
        if (!RUNNING_STATUSES.includes(latest.status)) {
          setRendering(false)
          const hist = await listThreejsHistory(8).catch(() => null)
          if (hist) setHistory(hist.items || [])
        }
      } catch {
        // 忽略偶发轮询抖动
      }
    }, 2000)
    return () => window.clearInterval(timer)
  }, [activeTask])

  /** 切换步骤并回到页面顶部。 */
  function goStep(next: StudioStep) {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /** 套用官方示例模板并直达第 2 步。 */
  function applyPreset(presetId: string) {
    const found = catalog?.presets.find((item) => item.id === presetId)
    if (!found) return
    loadSpec(found.spec)
    setActivePresetId(presetId)
    const isMath = found.group === MATH_PRESET_GROUP
    if (isMath) applyMathPreset()
    setNotice(isMath
      ? `已载入数学课「${found.name}」，并带入温柔女老师配音与课堂纯音乐 BGM，可逐幕改文案或更换底座。`
      : `已载入示例「${found.name}」，可逐幕改文案或更换底座。`)
    setError('')
    goStep(2)
  }

  /** 第 1 步主按钮：AI 按选题拆镜并推荐每幕底座，成功后进入第 2 步。 */
  async function handlePlan() {
    if (topic.trim().length < 2) return
    setPlanning(true)
    setError('')
    try {
      const res = await planThreejsSpec({
        topic: topic.trim(),
        source_mode: sourceMode,
        style_tone: styleTone,
        scene_count: sceneCount,
        base_ids: [],
        theme: theme === THEME_AUTO ? 'cyber_lab' : theme,
        aspect,
        mascot_mode: mascotMode,
        mascot_image_url: mascotImageUrl.trim(),
      })
      loadSpec(res.spec)
      setActivePresetId('')
      setNotice(
        res.used_fallback
          ? `AI 暂不可用，已按选题用结构化模板生成 ${res.spec.scenes.length} 幕，请逐幕修改文案。`
          : `AI 已拆成 ${res.spec.scenes.length} 幕并为每幕推荐了底座，可随时更换。`,
      )
      goStep(2)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'AI 分镜规划失败')
    } finally {
      setPlanning(false)
    }
  }

  /** 以纯函数更新剧本，并自动记入撤销/重做快照栈。 */
  function updateSpec(fn: (prev: ThreejsSpec) => ThreejsSpec, forceSnap = false) {
    setSpec((prev) => {
      if (!prev) return prev
      recordSnapshot(prev, forceSnap)
      return fn(prev)
    })
  }

  /** 将 Forma AI 生成的 3D 精模载入当前预览幕（自动切至 glb_showcase 并开启爆炸拆解）。 */
  function handleApplyFormaModel(model: FormaGenerateResponse) {
    const idx = preview.activeIdx
    updateSpec((prev) => patchScene(prev, idx, {
      base: 'glb_showcase',
      theme: 'finance_gold',
      title: prev.scenes[idx]?.title || model.name,
      config: {
        ...(prev.scenes[idx]?.config || {}),
        modelUrl: model.url,
        modelName: model.name,
        animationMode: 'explode',
      },
    }), true)
    setNotice(`AI 精模「${model.name}」已载入第 ${idx + 1} 幕（${model.faces} 面 · ${model.exec_ms.toFixed(1)}ms 生成），可直接在右侧 360° 旋转、点选改色或爆炸拆解。`)
  }

  /** 弹窗选中底座：整片统一或只换这一幕（均保留文案）。 */
  function handlePick(base: ThreejsBaseMeta) {
    if (!picker) return
    if (picker.mode === 'scene' && spec?.scenes[picker.idx]?.base === base.id) {
      // 保持原底座：不重置该幕 config，只退出试看并定位到这一幕
      jumpToScene(picker.idx)
      setPicker(null)
      return
    }
    exitSample(true)
    if (picker.mode === 'all') {
      updateSpec((prev) => applyBaseToAll(prev, base))
    } else {
      const idx = picker.idx
      updateSpec((prev) => replaceSceneBase(prev, idx, base))
      setActiveIdx(idx)
    }
    setActiveComboId('')
    setPicker(null)
  }

  /** 关闭弹窗（试看在弹窗内进行，右侧整片预览不受影响）。 */
  const closePicker = useCallback(() => setPicker(null), [])

  /** 一键套用推荐组合。 */
  function handleCombo(combo: ThreejsComboPreset) {
    updateSpec((prev) => applyComboToScenes(prev, combo.base_ids, baseMap))
    setActiveComboId(combo.id)
  }

  /** 上移/下移，预览焦点跟随被移动的幕。 */
  function handleMove(idx: number, dir: -1 | 1) {
    if (!spec) return
    const target = idx + dir
    if (target < 0 || target >= spec.scenes.length) return
    updateSpec((prev) => moveScene(prev, idx, dir))
    setActiveIdx(target)
  }

  /** 删除一幕（需确认），预览焦点落到相邻幕。 */
  function handleRemove(idx: number) {
    if (!spec || spec.scenes.length <= 1) return
    const title = spec.scenes[idx]?.title || `第 ${idx + 1} 幕`
    if (!window.confirm(`确定删除「${title}」这一幕吗？`)) return
    updateSpec((prev) => removeScene(prev, idx))
    setActiveIdx(Math.max(0, Math.min(preview.activeIdx, spec.scenes.length - 2)))
  }

  /** 末尾添加一幕（沿用最后一幕的底座），预览定位到新幕。 */
  function handleAdd() {
    if (!spec || !catalog) return
    const lastBase = baseMap[spec.scenes[spec.scenes.length - 1]?.base] || catalog.bases[0]
    updateSpec((prev) => appendScene(prev, lastBase))
    setActiveIdx(spec.scenes.length)
  }

  /** 提交渲染任务：未登录先引导登录（保留 URL 参数）；402 余额不足由全局计费提示接管并刷新报价。 */
  async function handleRender() {
    if (!effectiveSpec) return
    if (!localStorage.getItem('token')) {
      setError('生成 MP4 需要先登录，登录后会回到当前页面并保留全部参数。')
      window.location.assign(loginHref())
      return
    }
    setRendering(true)
    setError('')
    try {
      const task = await submitThreejsRender({
        spec: effectiveSpec, aspect, fps, render_engine: renderEngine,
        voice_id: voiceId, tts_provider: ttsProviderForVoice(voiceId),
        bgm_mode: bgmMode, mascot_mode: mascotMode, mascot_image_url: mascotImageUrl.trim(),
      })
      setActiveTask(task)
      if (!RUNNING_STATUSES.includes(task.status)) setRendering(false)
      quoteState.refresh()
    } catch (cause) {
      setRendering(false)
      // 402 余额不足：全局 BillingAlertHost 已弹充值引导，这里补一句含预计金额的提示并刷新余额
      const need = quoteState.quote ? `（本次预计 ${formatYuan(quoteState.quote.estimated_fen)}）` : ''
      const is402 = (cause as { status?: number } | null)?.status === 402
      if (is402) quoteState.refresh()
      setError(is402 ? `余额不足${need}，请前往「定价与充值」充值后再生成。`
        : cause instanceof Error ? cause.message : '提交渲染任务失败')
    }
  }

  const studioIframeSrc = catalog ? `${resolveThreejsUrl(catalog.studio_url)}?preview=1` : ''
  const pickerScene: ThreejsSceneSpec | undefined =
    picker?.mode === 'scene' ? spec?.scenes[picker.idx] : undefined

  return (
    <AppShell active="kepu" wide>
      <div className="t3-page">
        <div className="t3-header">
          <div>
            <h1>3D 科普底座工作台</h1>
            <p>先定内容，再配 3D 底座，最后调风格导出 · 右侧实时所见即所得</p>
          </div>
        </div>

        <ThreejsStepper step={step} hasSpec={Boolean(spec)} onChange={goStep} />

        {error && <div className="t3-error" role="alert">{error}</div>}
        {loading && <p className="pf-muted">正在加载 3D 科普底座引擎…</p>}

        {!loading && catalog && (
          <div className="t3-grid">
            <div className="t3-main-col">
              {step === 1 && (
                <ThreejsTopicStep
                  catalog={catalog}
                  sourceMode={sourceMode}
                  onSourceMode={setSourceMode}
                  topic={topic}
                  onTopic={setTopic}
                  styleTone={styleTone}
                  onStyleTone={setStyleTone}
                  sceneCount={sceneCount}
                  onSceneCount={setSceneCount}
                  planning={planning}
                  onPlan={() => void handlePlan()}
                  activePresetId={activePresetId}
                  onApplyPreset={applyPreset}
                />
              )}

              {step === 2 && (
                <ThreejsStoryboardStep
                  spec={spec}
                  baseMap={baseMap}
                  combos={catalog.combos}
                  activeIdx={preview.activeIdx}
                  activeComboId={activeComboId}
                  notice={notice}
                  canUndo={specHistory.canUndo}
                  canRedo={specHistory.canRedo}
                  undoCount={specHistory.undoCount}
                  onUndo={specHistory.undo}
                  onRedo={specHistory.redo}
                  onApplyFixed={(fixed) => { updateSpec(() => ensureUniqueSceneIds(fixed), true); setNotice('已按分镜体检建议完成一键自动修复（可随时按 Cmd/Ctrl+Z 撤销）。') }}
                  onOpenForma={() => setFormaOpen(true)}
                  onOpenUnifyPicker={() => setPicker({ mode: 'all' })}
                  onApplyCombo={handleCombo}
                  onSceneChange={(idx, patch) => updateSpec((prev) => patchScene(prev, idx, patch))}
                  onSceneBase={(idx) => setPicker({ mode: 'scene', idx })}
                  onMove={handleMove}
                  onRemove={handleRemove}
                  onPreviewScene={jumpToScene}
                  onAddScene={handleAdd}
                  onBackToTopic={() => goStep(1)}
                  onNext={() => goStep(3)}
                />
              )}

              {step === 3 && oneClick && (
                <ThreejsOneClickBanner {...oneClick} aspect={aspect} fps={fps} onBack={() => { setOneClick(null); goStep(2) }} />
              )}
              {step === 3 && (
                <ThreejsRenderStep
                  catalog={catalog}
                  spec={spec}
                  voices={voices}
                  aspect={aspect}
                  onAspect={setAspect}
                  theme={theme}
                  onTheme={setTheme}
                  mascotMode={mascotMode}
                  onMascotMode={setMascotMode}
                  mascotImageUrl={mascotImageUrl}
                  onMascotImageUrl={setMascotImageUrl}
                  voiceId={voiceId}
                  onVoiceId={setVoiceId}
                  bgmMode={bgmMode}
                  onBgmMode={setBgmMode}
                  fps={fps}
                  onFps={setFps}
                  renderEngine={renderEngine}
                  onRenderEngine={setRenderEngine}
                  onApplyJson={(next) => { exitSample(true); setSpec(ensureUniqueSceneIds(next)); setError('') }}
                  rendering={rendering}
                  onRender={() => void handleRender()}
                  activeTask={activeTask}
                  history={history}
                  quote={quoteState.quote}
                  quoteLoading={quoteState.loading}
                  quoteError={quoteState.error}
                  loggedIn={loggedIn}
                />
              )}
            </div>

            <ThreejsPreviewPanel
              preview={preview}
              iframeSrc={studioIframeSrc}
              aspect={aspect}
              spec={spec}
              onScenePatch={(idx, patch) => updateSpec((prev) => patchScene(prev, idx, patch))}
              onJumpToEdit={() => goStep(2)}
            />
          </div>
        )}

        {catalog && (
          <ThreejsBasePickerModal
            open={Boolean(picker)}
            title={picker?.mode === 'scene' ? `更换第 ${picker.idx + 1} 幕底座` : '整片统一用一类底座'}
            hint={
              picker?.mode === 'scene'
                ? '先选风格类型，再选底座；只替换这一幕的 3D 底座，标题、KPI、字幕与时长保留。点「试看 3D」在弹窗右侧实时播放。'
                : `先选风格类型，再选底座；选中后全部 ${spec?.scenes.length || 0} 幕切换为该底座，每幕文案保留。点「试看 3D」在弹窗右侧实时播放。`
            }
            bases={catalog.bases}
            categories={catalog.categories}
            styleGroups={catalog.style_groups}
            currentBaseId={pickerScene?.base ?? null}
            studioUrl={resolveThreejsUrl(catalog.studio_url)}
            aspect={aspect}
            fps={fps}
            onPick={handlePick}
            onClose={closePicker}
          />
        )}
        <ThreejsFormaModal open={formaOpen} onClose={() => setFormaOpen(false)} onApplyModel={handleApplyFormaModel} />
      </div>
    </AppShell>
  )
}
