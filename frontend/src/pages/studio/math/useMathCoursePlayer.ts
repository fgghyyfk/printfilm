/**
 * 数学课程 3D 播放器的 iframe 通信、播放时钟与等比缩放 Hook。
 * - 只响应本播放器 iframe 发出的 STUDIO_HOST_MOUNTED / STUDIO_READY，就绪后推送整集 spec（STUDIO_LOAD_SPEC）
 * - studio.html 不回传播放进度，由本 Hook 自持时钟：播放/暂停/拖动均先 STUDIO_SEEK 对齐再 STUDIO_PLAY
 * - 原生 1280×720 / 720×1280 按舞台宽高较小比例等比缩放（ResizeObserver），横竖屏切换会重建 iframe
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MathCourseChapter, MathCurriculumDetail } from '../../../api/threejs'

export type PlayerAspect = '16:9' | '9:16'

/** 时钟刷新间隔（毫秒）：10 Hz 足够驱动进度条与章节高亮 */
const TICK_MS = 100
/** 跳到某幕时略微越过起点，避免落在上一幕最后一帧 */
const SEEK_LEAD = 0.05

/** 根据当前秒数找出正在播放的章节序号。 */
export function chapterIndexAt(chapters: MathCourseChapter[], sec: number): number {
  let idx = 0
  for (let i = 0; i < chapters.length; i++) if (sec >= chapters[i].start) idx = i
  return idx
}

/** 秒数格式化为 mm:ss。 */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * 管理播放器 iframe 的就绪、推送、播放控制与缩放。
 * @param course 已加载的单集详情（null 表示尚未加载）
 * @param aspect 当前画幅
 * @returns iframe/舞台 ref、缩放参数、播放状态与 play/pause/toggle/seek/goChapter 控制函数
 */
export function useMathCoursePlayer(course: MathCurriculumDetail | null, aspect: PlayerAspect) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const readyRef = useRef(false)
  /* 自持时钟：offset 为最近一次对齐的秒数，startPerf 为对齐时刻 */
  const clockRef = useRef({ offset: 0, startPerf: 0, playing: true })
  /* 最近一次推送剧本时的秒数：iframe 加载完成（STUDIO_READY）才真正从这里开播，届时时钟重新对齐 */
  const pushedSecRef = useRef(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [loading, setLoading] = useState(true)
  const [box, setBox] = useState({ w: 640, h: 360 })

  const total = course?.total_duration || 0
  const chapters = useMemo(() => course?.chapters || [], [course])
  const nativeW = aspect === '9:16' ? 720 : 1280
  const nativeH = aspect === '9:16' ? 1280 : 720

  /** 向 iframe 发送消息（未就绪时忽略）。 */
  const post = useCallback((msg: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow
    if (win && readyRef.current) win.postMessage(msg, '*')
  }, [])

  /** 读取时钟当前秒数。 */
  const now = useCallback(() => {
    const c = clockRef.current
    return c.playing ? c.offset + (performance.now() - c.startPerf) / 1000 : c.offset
  }, [])

  /** 推送整集剧本并从当前秒数继续（首次就绪或横竖屏重建后调用）。 */
  const pushSpec = useCallback(() => {
    if (!course) return
    const c = clockRef.current
    const sec = Math.min(now(), Math.max(0, total - SEEK_LEAD))
    c.offset = sec
    c.startPerf = performance.now()
    pushedSecRef.current = sec
    post({ type: 'STUDIO_LOAD_SPEC', spec: { ...course.spec, aspect }, playing: c.playing, seekSec: sec })
  }, [course, aspect, total, now, post])

  /** 跳到指定秒数（保持当前播放/暂停状态）。 */
  const seek = useCallback((sec: number) => {
    const next = Math.max(0, Math.min(sec, Math.max(0, total - SEEK_LEAD)))
    const c = clockRef.current
    c.offset = next
    c.startPerf = performance.now()
    post({ type: 'STUDIO_SEEK', sec: next })
    setTime(next)
  }, [total, post])

  /** 开始播放：播完后从头开始，否则从当前秒数对齐后继续。 */
  const play = useCallback(() => {
    const c = clockRef.current
    const from = c.offset >= total - 0.3 ? 0 : c.offset
    c.offset = from
    c.startPerf = performance.now()
    c.playing = true
    post({ type: 'STUDIO_SEEK', sec: from })
    post({ type: 'STUDIO_PLAY', playing: true })
    setPlaying(true)
    setTime(from)
  }, [total, post])

  /** 暂停：冻结时钟并让画面停在当前帧。 */
  const pause = useCallback(() => {
    const c = clockRef.current
    const at = Math.min(now(), total)
    c.offset = at
    c.playing = false
    post({ type: 'STUDIO_PLAY', playing: false })
    post({ type: 'STUDIO_SEEK', sec: Math.min(at, Math.max(0, total - SEEK_LEAD)) })
    setPlaying(false)
    setTime(at)
  }, [total, now, post])

  /** 播放 / 暂停切换。 */
  const toggle = useCallback(() => {
    if (clockRef.current.playing) pause()
    else play()
  }, [play, pause])

  /** 跳到第 idx 幕开头。 */
  const goChapter = useCallback((idx: number) => {
    const ch = chapters[Math.max(0, Math.min(idx, chapters.length - 1))]
    if (ch) seek(ch.start + SEEK_LEAD)
  }, [chapters, seek])

  /* 换课：时钟归零并自动播放 */
  useEffect(() => {
    clockRef.current = { offset: 0, startPerf: performance.now(), playing: true }
    setTime(0)
    setPlaying(true)
    pushSpec()
    // 仅在课程切换时重置；pushSpec 依赖 aspect 变化另由重建流程处理
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course])

  /* 横竖屏切换会重建 iframe，需要重新等待就绪 */
  useEffect(() => {
    readyRef.current = false
    setLoading(true)
  }, [aspect])

  /* 只认本播放器 iframe 的挂载 / 就绪消息 */
  useEffect(() => {
    function onMsg(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return
      if (event.data?.type === 'STUDIO_HOST_MOUNTED') {
        readyRef.current = true
        pushSpec()
      } else if (event.data?.type === 'STUDIO_READY') {
        // 剧本加载耗时期间画面未动，时钟回到推送秒数重新计时，避免跳过片头
        const c = clockRef.current
        c.offset = pushedSecRef.current
        c.startPerf = performance.now()
        setTime(c.offset)
        setLoading(false)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [pushSpec])

  /* 播放时钟：刷新进度，播到结尾停在最后一帧 */
  useEffect(() => {
    if (!playing || !total) return
    const timer = window.setInterval(() => {
      const sec = now()
      if (sec >= total - SEEK_LEAD) {
        pause()
        return
      }
      setTime(sec)
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [playing, total, now, pause])

  /* 监听舞台尺寸，按宽高较小比例缩放原生分辨率画面 */
  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const sync = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect, course])

  const scale = Math.max(0.05, Math.min(box.w / nativeW, box.h / nativeH))
  const activeIdx = chapterIndexAt(chapters, time)

  return {
    iframeRef, boxRef, scale, nativeW, nativeH, loading,
    time, total, playing, activeIdx, chapters,
    play, pause, toggle, seek, goChapter,
  }
}
