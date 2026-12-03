/**
 * 右侧常驻实时 3D 预览窗的状态与 iframe 通信 Hook。
 * - 原生 720x1280 / 1280x720 iframe 经 ResizeObserver 测宽后用 transform: scale 等比缩放
 * - 剧本变化自动（120ms 防抖）推送到 studio.html，并定位到当前选中幕
 * - 支持「试看 3D」临时切到某底座示例场景，退出后恢复整片剧本
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ThreejsBaseMeta, ThreejsSpec } from '../../../api/threejs'
import { buildBaseSampleSpec, sceneSeekSec, type StudioAspect } from './threejsStudioModel'

interface PreviewOptions {
  /** 用于预览/渲染的最终剧本 */
  effectiveSpec: ThreejsSpec | null
  aspect: StudioAspect
  fps: number
  /** 目录加载完成、预览窗已挂载 */
  ready: boolean
}

/** 管理预览 iframe 的缩放、播放、幕定位与底座试看。 */
export function useThreejsPreview({ effectiveSpec, aspect, fps, ready }: PreviewOptions) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const stageBoxRef = useRef<HTMLDivElement>(null)
  const iframeReadyRef = useRef(false)
  const [stageBoxWidth, setStageBoxWidth] = useState(288)

  /* 播放状态、当前幕与试看底座（ref 用于异步回调读取最新值） */
  const [playing, setPlaying] = useState(true)
  const playingRef = useRef(true)
  const [activeIdx, setActiveIdxState] = useState(0)
  const activeIdxRef = useRef(0)
  const [sampleBase, setSampleBase] = useState<ThreejsBaseMeta | null>(null)
  const sampleSpecRef = useRef<ThreejsSpec | null>(null)
  const effectiveRef = useRef<ThreejsSpec | null>(effectiveSpec)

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
  }, [aspect])

  /* studio.html 挂载完成后推送当前内容 */
  useEffect(() => {
    function onMsg(event: MessageEvent) {
      // 只认右侧预览窗自己的 iframe（底座弹窗内嵌的试看 iframe 也会发同名消息）
      if (event.source !== iframeRef.current?.contentWindow) return
      if (event.data?.type !== 'STUDIO_HOST_MOUNTED') return
      iframeReadyRef.current = true
      pushCurrent()
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [pushCurrent])

  /* 剧本变化防抖推送（试看底座期间不打断试看画面） */
  useEffect(() => {
    effectiveRef.current = effectiveSpec
    if (sampleSpecRef.current) return
    const timer = window.setTimeout(pushCurrent, 120)
    return () => window.clearTimeout(timer)
  }, [effectiveSpec, pushCurrent])

  /** 预览窗跳到第 idx 幕；若正在试看底座则先退回整片剧本。 */
  const jumpToScene = useCallback((idx: number) => {
    setActiveIdx(idx)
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
    pushSpec(single, 2.5)
  }, [aspect, fps, pushSpec])

  /**
   * 退出底座试看，恢复整片剧本预览。
   * @param silent 为 true 时只清状态不立即推送（调用方随后会改剧本，由防抖推送接管，避免闪两次）
   */
  const exitSample = useCallback((silent = false) => {
    if (!sampleSpecRef.current) return
    sampleSpecRef.current = null
    setSampleBase(null)
    if (!silent) pushCurrent()
  }, [pushCurrent])

  /** 播放 / 暂停切换。 */
  const togglePlay = useCallback(() => {
    const next = !playingRef.current
    playingRef.current = next
    setPlaying(next)
    post({ type: 'STUDIO_PLAY', playing: next })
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
  }
}

export type ThreejsPreviewState = ReturnType<typeof useThreejsPreview>
