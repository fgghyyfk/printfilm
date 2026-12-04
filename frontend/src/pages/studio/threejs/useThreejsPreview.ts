/**
 * 右侧常驻实时 3D 预览窗的状态与 iframe 通信 Hook。
 * - 原生 720x1280 / 1280x720 iframe 经 ResizeObserver 测宽后用 transform: scale 等比缩放
 * - 剧本变化自动（120ms 防抖）推送到 studio.html，并定位到当前选中幕
 * - 支持「试看 3D」临时切到某底座示例场景，退出后恢复整片剧本
 * - 接收 studio.html 互动消息：3D 部件/HUD 模块点击选中（STUDIO_SELECT）、部件列表（STUDIO_PARTS_LIST）与自由视角状态
 * - 提供 patchPartLive / resetPartLive，拖动滑块/改色时 60fps 零重载即时生效
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ThreejsBaseMeta, ThreejsSpec } from '../../../api/threejs'
import { buildBaseSampleSpec, sceneSeekSec, type StudioAspect } from './threejsStudioModel'

/** 单个可编辑 3D 部件的属性快照 */
export interface ScenePartInfo {
  partId: string
  partLabel: string
  color: string
  metalness: number
  roughness: number
  emissiveIntensity: number
  visible: boolean
  scale: number
  offsetX: number
  offsetY: number
  offsetZ: number
  hasOverride: boolean
}

/** 单个部件的局部覆写补丁（持久化在 scene.config.partOverrides[partId]） */
export type PartOverridePatch = Partial<
  Pick<ScenePartInfo, 'color' | 'metalness' | 'roughness' | 'emissiveIntensity' | 'visible' | 'scale' | 'offsetX' | 'offsetY' | 'offsetZ'>
>

/** 用户在 3D 舞台中点选的目标（3D 网格部件 或 HUD 文案/KPI/标注模块） */
export interface StudioSelection {
  target: 'part' | 'title' | 'subtitle' | 'caption' | 'kpi' | 'callout'
  sceneIdx: number
  base?: string
  index?: number
  partId?: string
  partLabel?: string
  current?: ScenePartInfo | null
}

interface PreviewOptions {
  /** 用于预览/渲染的最终剧本 */
  effectiveSpec: ThreejsSpec | null
  aspect: StudioAspect
  fps: number
  /** 目录加载完成、预览窗已挂载 */
  ready: boolean
}

/** 管理预览 iframe 的缩放、播放、幕定位、底座试看与 3D 交互选中状态。 */
export function useThreejsPreview({ effectiveSpec, aspect, fps, ready }: PreviewOptions) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const stageBoxRef = useRef<HTMLDivElement>(null)
  const iframeReadyRef = useRef(false)
  const skipNextReloadRef = useRef(false)
  const [stageBoxWidth, setStageBoxWidth] = useState(288)

  /* 播放状态、当前幕与试看底座 */
  const [playing, setPlaying] = useState(true)
  const playingRef = useRef(true)
  const [activeIdx, setActiveIdxState] = useState(0)
  const activeIdxRef = useRef(0)
  const [sampleBase, setSampleBase] = useState<ThreejsBaseMeta | null>(null)
  const sampleSpecRef = useRef<ThreejsSpec | null>(null)
  const effectiveRef = useRef<ThreejsSpec | null>(effectiveSpec)

  /* 交互选中状态、当前幕 3D 部件清单与自由视角标记 */
  const [selection, setSelection] = useState<StudioSelection | null>(null)
  const [parts, setParts] = useState<ScenePartInfo[]>([])
  const [cameraOrbited, setCameraOrbited] = useState(false)

  /** 向 studio.html 发送消息（iframe 未就绪时丢弃，就绪后会整体重推）。 */
  const post = useCallback((msg: Record<string, unknown>) => {
    if (!iframeReadyRef.current) return
    iframeRef.current?.contentWindow?.postMessage(msg, '*')
  }, [])

  /** 加载一份剧本到预览并定位。 */
  const pushSpec = useCallback((target: ThreejsSpec | null, seekSec: number) => {
    if (!target) return
    post({ type: 'STUDIO_LOAD_SPEC', spec: target, playing: playingRef.current, seekSec })
  }, [post])

  /** 推送当前应展示的内容：试看中为底座示例，否则为整片剧本并定位到当前幕。 */
  const pushCurrent = useCallback(() => {
    if (sampleSpecRef.current) {
      pushSpec(sampleSpecRef.current, 2.5)
      return
    }
    pushSpec(effectiveRef.current, sceneSeekSec(effectiveRef.current, activeIdxRef.current))
  }, [pushSpec])

  /** 设置当前幕（同步更新 ref，保证随后的剧本推送定位正确）。 */
  const setActiveIdx = useCallback((idx: number) => {
    activeIdxRef.current = Math.max(0, idx)
    setActiveIdxState(Math.max(0, idx))
  }, [])

  /* 监听预览容器宽度，把原生分辨率 iframe 等比缩放 */
  useEffect(() => {
    const el = stageBoxRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const sync = () => setStageBoxWidth(Math.max(180, el.clientWidth))
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect, ready])

  /* 画幅切换会重建 iframe，需等新实例重新上报就绪 */
  useEffect(() => {
    iframeReadyRef.current = false
    setCameraOrbited(false)
  }, [aspect])

  /* 监听 studio.html 上报的挂载、点选、部件清单与自由视角消息 */
  useEffect(() => {
    function onMsg(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return
      const data = event.data
      if (!data || typeof data !== 'object') return

      if (data.type === 'STUDIO_HOST_MOUNTED') {
        iframeReadyRef.current = true
        pushCurrent()
      } else if (data.type === 'STUDIO_PARTS_LIST') {
        if (Array.isArray(data.allParts)) setParts(data.allParts as ScenePartInfo[])
      } else if (data.type === 'STUDIO_CAMERA_STATE') {
        setCameraOrbited(Boolean(data.active))
      } else if (data.type === 'STUDIO_SELECT') {
        if (Array.isArray(data.allParts)) setParts(data.allParts as ScenePartInfo[])
        if (!data.target) {
          setSelection(null)
          return
        }
        const sIdx = typeof data.sceneIdx === 'number' ? data.sceneIdx : activeIdxRef.current
        if (!sampleSpecRef.current && sIdx !== activeIdxRef.current) setActiveIdx(sIdx)
        setSelection({
          target: data.target,
          sceneIdx: sIdx,
          base: data.base,
          index: typeof data.index === 'number' ? data.index : 0,
          partId: data.partId,
          partLabel: data.partLabel,
          current: data.current || null,
        })
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [pushCurrent, setActiveIdx])

  /* 剧本变化防抖推送（3D 部件实时微调时走 STUDIO_PATCH_PART，跳过整包重载避免闪烁） */
  useEffect(() => {
    effectiveRef.current = effectiveSpec
    if (sampleSpecRef.current) return
    if (skipNextReloadRef.current) {
      skipNextReloadRef.current = false
      return
    }
    const timer = window.setTimeout(pushCurrent, 120)
    return () => window.clearTimeout(timer)
  }, [effectiveSpec, pushCurrent])

  /** 预览窗跳到第 idx 幕；若正在试看底座则先退回整片剧本。 */
  const jumpToScene = useCallback((idx: number) => {
    setActiveIdx(idx)
    setSelection(null)
    if (sampleSpecRef.current) {
      sampleSpecRef.current = null
      setSampleBase(null)
      pushCurrent()
      return
    }
    post({ type: 'STUDIO_SEEK', sec: sceneSeekSec(effectiveRef.current, idx) })
  }, [post, pushCurrent, setActiveIdx])

  /** 「试看 3D」：右侧预览切到某底座独立示例场景。 */
  const previewBase = useCallback((base: ThreejsBaseMeta) => {
    const single = buildBaseSampleSpec(base, aspect, fps)
    if (!single) return
    sampleSpecRef.current = single
    setSampleBase(base)
    setSelection(null)
    pushSpec(single, 2.5)
  }, [aspect, fps, pushSpec])

  /** 退出底座试看，恢复整片剧本预览。 */
  const exitSample = useCallback((silent = false) => {
    if (!sampleSpecRef.current) return
    sampleSpecRef.current = null
    setSampleBase(null)
    setSelection(null)
    if (!silent) pushCurrent()
  }, [pushCurrent])

  /** 播放 / 暂停切换。 */
  const togglePlay = useCallback(() => {
    const next = !playingRef.current
    playingRef.current = next
    setPlaying(next)
    post({ type: 'STUDIO_PLAY', playing: next })
  }, [post])

  /** 从 React 侧主动高亮并选中指定 3D 部件。 */
  const selectPart = useCallback((partId: string | null) => {
    if (!partId) {
      setSelection(null)
      post({ type: 'STUDIO_SELECT_PART', partId: null })
      return
    }
    post({ type: 'STUDIO_SELECT_PART', partId })
  }, [post])

  /** 复位 360° 自由视角。 */
  const resetCamera = useCallback(() => {
    setCameraOrbited(false)
    post({ type: 'STUDIO_RESET_CAMERA' })
  }, [post])

  /** 60fps 实时更新 3D 部件外观/偏移，并标记跳过下一次整包重载。 */
  const patchPartLive = useCallback((sceneIdx: number, partId: string, patch: PartOverridePatch) => {
    skipNextReloadRef.current = true
    post({ type: 'STUDIO_PATCH_PART', sceneIdx, partId, patch })
    setParts((prev) => prev.map((p) => (p.partId === partId ? { ...p, ...patch, hasOverride: true } : p)))
    setSelection((prev) => (prev?.target === 'part' && prev.partId === partId
      ? { ...prev, current: prev.current ? { ...prev.current, ...patch, hasOverride: true } : prev.current }
      : prev))
  }, [post])

  /** 实时还原单个或全部 3D 部件修改。 */
  const resetPartLive = useCallback((sceneIdx: number, partId: string) => {
    skipNextReloadRef.current = true
    post({ type: 'STUDIO_RESET_PART', sceneIdx, partId })
    if (partId === '*') setSelection(null)
  }, [post])

  const sceneCount = effectiveSpec?.scenes.length || 0
  return {
    iframeRef,
    stageBoxRef,
    stageBoxWidth,
    playing,
    togglePlay,
    activeIdx: sceneCount ? Math.min(activeIdx, sceneCount - 1) : 0,
    setActiveIdx,
    jumpToScene,
    sampleBase,
    previewBase,
    exitSample,
    selection,
    setSelection,
    parts,
    cameraOrbited,
    selectPart,
    resetCamera,
    patchPartLive,
    resetPartLive,
  }
}

export type ThreejsPreviewState = ReturnType<typeof useThreejsPreview>
