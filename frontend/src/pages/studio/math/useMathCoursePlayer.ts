/**
 * 数学课程 3D 播放器 Hook：加载课程与配音清单、驱动播放引擎、等比缩放舞台。
 * - 并行拉取单集详情与 audio-manifest，已缓存的幕一次性合并进初始剧本后才推送 STUDIO_LOAD_SPEC
 * - 播放/音画同步/预取/静音逻辑在 MathPlayerEngine（单实例 <audio>），本 Hook 只做 React 编排
 * - 课程切换与组件卸载时销毁引擎：pause() + 清空 src，杜绝关闭后仍出声或双轨串音
 * - 原生 1280×720 / 720×1280 按舞台宽高较小比例等比缩放（ResizeObserver），横竖屏切换会重建 iframe
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getMathAudioManifest, getMathCourse, type MathCourseChapter, type MathCurriculumDetail,
} from '../../../api/threejs'
import { buildChapters, buildTimeline, toReadyAudio, type ReadySceneAudio } from './mathAudioTimeline'
import { INITIAL_UI, MathPlayerEngine, type PlayerAspect, type PlayerUiState } from './mathPlayerEngine'

export type { PlayerAspect } from './mathPlayerEngine'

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
 * 管理课程加载、播放器 iframe 通信、老师配音与缩放。
 * @param courseId 课程 ID
 * @param aspect 当前画幅
 * @returns 课程/错误、iframe 与舞台 ref、缩放参数、播放与声音状态及控制函数
 */
export function useMathCoursePlayer(courseId: string, aspect: PlayerAspect) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<MathPlayerEngine | null>(null)
  /* 课程加载三态 */
  const [course, setCourse] = useState<MathCurriculumDetail | null>(null)
  const [error, setError] = useState('')
  /* 引擎回传的播放 / 声音状态 */
  const [ui, setUi] = useState<PlayerUiState>(INITIAL_UI)
  const [box, setBox] = useState({ w: 640, h: 360 })

  /* 每门课一个引擎：并行拉取详情与配音清单，卸载/换课时彻底停声 */
  useEffect(() => {
    let alive = true
    const engine = new MathPlayerEngine(
      () => iframeRef.current?.contentWindow,
      (patch) => { if (alive) setUi((s) => ({ ...s, ...patch })) },
    )
    engineRef.current = engine
    setCourse(null)
    setError('')
    setUi(INITIAL_UI)
    Promise.all([getMathCourse(courseId), getMathAudioManifest(courseId).catch(() => null)])
      .then(([detail, manifest]) => {
        if (!alive) return
        const cached: Array<[number, ReadySceneAudio]> = []
        for (const item of manifest?.scenes || []) {
          const ready = toReadyAudio(item)
          if (ready && item.scene_idx < detail.spec.scenes.length) cached.push([item.scene_idx, ready])
        }
        engine.setCourse(detail, cached)
        setCourse(detail)
      })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : '课程加载失败') })
    return () => {
      alive = false
      engine.destroy()
      if (engineRef.current === engine) engineRef.current = null
    }
  }, [courseId])

  /* 横竖屏切换会重建 iframe，引擎冻结时钟等待重新就绪 */
  useEffect(() => {
    engineRef.current?.setAspect(aspect)
  }, [aspect])

  /* 只认本播放器 iframe 的挂载 / 就绪消息 */
  useEffect(() => {
    const onMsg = (event: MessageEvent) => engineRef.current?.handleMessage(event)
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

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

  /* 配音时间轴：已应用配音的幕用真实时长，章节起点随之重算 */
  const timeline = useMemo(
    () => (course ? buildTimeline(course.spec.scenes, ui.applied) : { starts: [], durations: [], total: 0 }),
    [course, ui.applied],
  )
  const chapters = useMemo(() => (course ? buildChapters(course.chapters, timeline) : []), [course, timeline])

  /* 控制函数：统一转发给引擎 */
  const play = useCallback(() => engineRef.current?.play(), [])
  const pause = useCallback(() => engineRef.current?.pause(), [])
  const toggle = useCallback(() => engineRef.current?.toggle(), [])
  const seek = useCallback((sec: number) => engineRef.current?.seek(sec), [])
  const goChapter = useCallback((idx: number) => engineRef.current?.goChapter(idx), [])
  const toggleMute = useCallback(() => engineRef.current?.toggleMute(), [])
  const unlockAudio = useCallback(() => engineRef.current?.unlockAudio(), [])

  const nativeW = aspect === '9:16' ? 720 : 1280
  const nativeH = aspect === '9:16' ? 1280 : 720
  const scale = Math.max(0.05, Math.min(box.w / nativeW, box.h / nativeH))
  const activeIdx = chapterIndexAt(chapters, ui.time)

  return {
    course, error,
    iframeRef, boxRef, scale, nativeW, nativeH, loading: ui.loading,
    time: ui.time, total: timeline.total, playing: ui.playing, activeIdx, chapters,
    muted: ui.muted, audioLoading: ui.audioLoading, autoplayBlocked: ui.autoplayBlocked,
    play, pause, toggle, seek, goChapter, toggleMute, unlockAudio,
  }
}
