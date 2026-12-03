/**
 * 数学课程播放器引擎（非 React）：单实例 <audio> 老师配音 + studio.html iframe 画面 + 主时钟三者同步。
 * - 有配音的幕以 audio.currentTime 为主时钟，画面漂移超过阈值即 STUDIO_SEEK 纠偏；无配音时用 performance 时钟
 * - 进入未缓存的幕：拉取/合成该幕配音，未静音时画面停在本幕起点等待（老师备课中），就绪后即开讲；
 *   某幕就绪后静默预取下一幕。新到配音只在「切幕」时合并进剧本并重发 STUDIO_LOAD_SPEC，避免播放中途闪烁
 * - 浏览器拦截自动播放时画面照常播放，autoplayBlocked=true，用户点一次即恢复出声
 */
import { getMathSceneAudio, resolveThreejsUrl, type MathCurriculumDetail } from '../../../api/threejs'
import {
  buildAudioSpec, buildTimeline, sceneIndexAt, toReadyAudio,
  type AppliedAudio, type ReadySceneAudio, type SceneTimeline,
} from './mathAudioTimeline'

export type PlayerAspect = '16:9' | '9:16'

/** 引擎向 React 层同步的界面状态。 */
export interface PlayerUiState {
  time: number
  playing: boolean
  loading: boolean
  muted: boolean
  audioLoading: boolean
  autoplayBlocked: boolean
  applied: AppliedAudio
}

export const INITIAL_UI: PlayerUiState = {
  time: 0, playing: true, loading: true, muted: false, audioLoading: false, autoplayBlocked: false, applied: {},
}

/** 跳到某幕/结尾时略微留余量，避免落在上一幕最后一帧 */
const SEEK_LEAD = 0.05
/** 画面与语音允许的最大漂移（秒），超过即纠偏 */
const DRIFT_SEC = 0.35
/** 等待某幕配音合成的最长时间，超时后画面先静音继续 */
const HOLD_MAX_MS = 25000
/** 进度时间向 React 同步的最小间隔（毫秒） */
const EMIT_MS = 100

/** 播放器引擎：持有音频、时钟与 iframe 通信状态，通过 emit 回传界面状态。 */
export class MathPlayerEngine {
  private course: MathCurriculumDetail | null = null
  private aspect: PlayerAspect = '16:9'
  private readonly audio = new Audio()
  private audioUrl = ''
  /* 配音：known 为已拿到的全部配音，applied 为已合并进当前剧本的配音 */
  private known = new Map<number, ReadySceneAudio>()
  private applied: AppliedAudio = {}
  private tl: SceneTimeline = { starts: [], durations: [], total: 0 }
  private inflight = new Set<number>()
  private failed = new Set<number>()
  /* 主时钟：frozen 表示等待 iframe 加载或等待配音，期间秒数不前进 */
  private clock = { offset: 0, startPerf: 0, playing: true, frozen: true }
  /* studio.html 内部时钟的最近一次对齐点，用于漂移检测 */
  private studio = { offset: 0, startPerf: 0 }
  private ready = false
  private loads = 0
  private pushedSec = 0
  private scene = -1
  private hold: number | null = null
  private holdTimer = 0
  private muted = false
  private blocked = false
  private raf = 0
  private lastEmit = 0
  private alive = true
  private readonly getWin: () => Window | null | undefined
  private readonly emit: (patch: Partial<PlayerUiState>) => void

  /**
   * @param getWin 返回播放器 iframe 的 contentWindow
   * @param emit 界面状态增量回调
   */
  constructor(getWin: () => Window | null | undefined, emit: (patch: Partial<PlayerUiState>) => void) {
    this.getWin = getWin
    this.emit = emit
    this.audio.preload = 'auto'
    this.audio.addEventListener('ended', this.onEnded)
    this.raf = requestAnimationFrame(this.tick)
  }

  /** 载入课程与清单里已缓存的配音（一次性合并进初始剧本）。 */
  setCourse(course: MathCurriculumDetail, cached: Array<[number, ReadySceneAudio]>) {
    this.course = course
    this.known = new Map(cached)
    this.applied = Object.fromEntries(cached)
    this.tl = buildTimeline(course.spec.scenes, this.applied)
    this.clock = { offset: 0, startPerf: performance.now(), playing: true, frozen: true }
    this.scene = -1
    this.pushedSec = 0
    this.emit({ applied: this.applied, time: 0, playing: true })
    if (this.ready) this.pushSpec(0)
  }

  /** 切换横竖屏：iframe 将重建，冻结时钟与配音等待重新就绪。 */
  setAspect(aspect: PlayerAspect) {
    if (aspect === this.aspect) return
    this.aspect = aspect
    this.ready = false
    this.loads = 0
    this.audio.pause()
    const at = this.now()
    Object.assign(this.clock, { offset: at, frozen: true })
    this.pushedSec = at
    this.emit({ loading: true })
  }

  /** 处理 iframe 消息（只认本播放器 iframe）。 */
  handleMessage(event: MessageEvent) {
    if (!this.alive || event.source !== this.getWin()) return
    if (event.data?.type === 'STUDIO_HOST_MOUNTED') {
      this.ready = true
      this.loads = 0
      this.pushSpec(this.pushedSec)
    } else if (event.data?.type === 'STUDIO_READY') {
      if (this.loads > 0) this.loads--
      if (this.loads > 0 || !this.course) return
      this.emit({ loading: false })
      const idx = sceneIndexAt(this.tl.starts, this.pushedSec)
      this.enterScene(idx, this.pushedSec - this.tl.starts[idx])
    }
  }

  /** 当前主时钟秒数。 */
  now(): number {
    const c = this.clock
    return c.playing && !c.frozen ? c.offset + (performance.now() - c.startPerf) / 1000 : c.offset
  }

  /** 开始播放：播完后从头开始。 */
  play() {
    const from = this.clock.offset >= this.tl.total - 0.3 ? 0 : this.clock.offset
    this.clock.playing = true
    this.emit({ playing: true })
    this.seek(from)
  }

  /** 暂停：冻结时钟、停语音、画面停在当前帧。 */
  pause() {
    const at = Math.min(this.now(), this.tl.total)
    Object.assign(this.clock, { offset: at, playing: false, frozen: false })
    this.clearHold()
    this.audio.pause()
    this.playStudio(Math.min(at, Math.max(0, this.tl.total - SEEK_LEAD)), false)
    this.emit({ playing: false, time: at })
    this.refreshLoading()
  }

  /** 播放 / 暂停切换；自动播放被拦截时，第一次点击用于恢复出声而不是暂停。 */
  toggle() {
    if (this.blocked && this.clock.playing) this.unlockAudio()
    else if (this.clock.playing) this.pause()
    else this.play()
  }

  /** 跳到整集第 sec 秒（保持播放/暂停状态）。 */
  seek(sec: number) {
    const s = Math.max(0, Math.min(sec, Math.max(0, this.tl.total - SEEK_LEAD)))
    const idx = sceneIndexAt(this.tl.starts, s)
    this.enterScene(idx, s - this.tl.starts[idx])
  }

  /** 跳到第 idx 幕开头。 */
  goChapter(idx: number) {
    const n = this.tl.starts.length
    if (n) this.enterScene(Math.max(0, Math.min(idx, n - 1)), 0)
  }

  /** 静音切换：静音时不再等待配音合成；取消静音时立即出声。 */
  toggleMute() {
    this.muted = !this.muted
    this.audio.muted = this.muted
    this.emit({ muted: this.muted })
    if (this.muted) {
      this.releaseHold()
      return
    }
    const offset = this.now() - (this.tl.starts[this.scene] ?? 0)
    if (this.scene >= 0 && !this.applied[this.scene] && this.known.has(this.scene)) this.enterScene(this.scene, offset)
    else if (this.audio.paused) this.startAudio()
  }

  /** 用户手势解锁被拦截的自动播放（需在点击回调中同步调用）。 */
  unlockAudio() {
    this.setBlocked(false)
    if (this.muted) this.toggleMute()
    else if (!this.clock.playing) this.play()
    else this.startAudio()
  }

  /** 销毁：停止语音、清空 src、取消动画帧，杜绝关闭后仍出声。 */
  destroy() {
    this.alive = false
    cancelAnimationFrame(this.raf)
    window.clearTimeout(this.holdTimer)
    this.audio.removeEventListener('ended', this.onEnded)
    this.clearAudioSrc()
  }

  /* ---------- 内部实现 ---------- */

  /** 向 iframe 发送消息（未就绪时忽略）。 */
  private post(msg: Record<string, unknown>) {
    const win = this.getWin()
    if (win && this.ready) win.postMessage(msg, '*')
  }

  /** 让画面对齐到 sec 并设置播放/暂停，同时记录 studio 时钟对齐点。 */
  private playStudio(sec: number, playing: boolean) {
    this.post({ type: 'STUDIO_SEEK', sec })
    this.post({ type: 'STUDIO_PLAY', playing })
    this.studio = { offset: sec, startPerf: performance.now() }
  }

  /** 推送当前有效剧本（含已应用配音）并冻结时钟，等待 STUDIO_READY 后再开播。 */
  private pushSpec(sec: number) {
    if (!this.course) return
    const s = Math.max(0, Math.min(sec, Math.max(0, this.tl.total - SEEK_LEAD)))
    this.pushedSec = s
    Object.assign(this.clock, { offset: s, frozen: true })
    this.audio.pause()
    if (!this.ready) return
    this.loads++
    const spec = buildAudioSpec(this.course.spec, this.applied, this.aspect)
    this.post({ type: 'STUDIO_LOAD_SPEC', spec, playing: false, seekSec: s })
  }

  /** 把已拿到但未应用的配音合并进剧本；有变化返回 true。 */
  private applyPending(): boolean {
    if (!this.course) return false
    let changed = false
    const next = { ...this.applied }
    for (const [i, item] of this.known) {
      if (!next[i]) { next[i] = item; changed = true }
    }
    if (changed) {
      this.applied = next
      this.tl = buildTimeline(this.course.spec.scenes, next)
    }
    return changed
  }

  /** 进入第 idx 幕的 offset 秒处（切幕/拖动/跳章/开播的统一入口）。 */
  private enterScene(idx: number, offset: number) {
    if (!this.course || !this.alive) return
    this.clearHold()
    const changed = this.applyPending()
    const tl = this.tl
    const off = Math.max(0, Math.min(offset, Math.max(0, tl.durations[idx] - SEEK_LEAD)))
    const sec = Math.min(tl.starts[idx] + off, Math.max(0, tl.total - SEEK_LEAD))
    const c = this.clock
    Object.assign(c, { offset: sec, startPerf: performance.now(), frozen: false })
    this.scene = idx
    this.audio.pause()
    const item = this.applied[idx]
    if (!item) {
      this.clearAudioSrc()
      this.ensureAudio(idx)
      if (c.playing && !this.muted && this.inflight.has(idx)) this.startHold(idx)
    } else {
      this.ensureAudio(idx + 1)
    }
    this.emit(changed ? { time: sec, applied: this.applied } : { time: sec })
    this.refreshLoading()
    if (changed) this.pushSpec(sec)
    else if (!this.ready || this.loads > 0) {
      this.pushedSec = sec
      c.frozen = true
    } else {
      this.playStudio(sec, c.playing && !c.frozen)
      this.startAudio()
    }
  }

  /** 拉取（必要时合成）第 idx 幕配音；就绪后若正等待该幕则开讲，并预取下一幕。 */
  private ensureAudio(idx: number) {
    const course = this.course
    if (!course || idx < 0 || idx >= course.spec.scenes.length) return
    if (this.known.has(idx) || this.inflight.has(idx) || this.failed.has(idx)) return
    this.inflight.add(idx)
    const courseId = course.id
    getMathSceneAudio(courseId, idx)
      .then((res) => {
        if (!this.alive || this.course?.id !== courseId) return
        const ready = toReadyAudio(res)
        if (!ready) throw new Error('配音为空')
        this.known.set(idx, ready)
        if (this.hold === idx) this.enterScene(idx, this.clock.offset - this.tl.starts[idx])
        else if (idx === this.scene) this.ensureAudio(idx + 1)
      })
      .catch(() => {
        if (!this.alive || this.course?.id !== courseId) return
        this.failed.add(idx)
        if (this.hold === idx) this.releaseHold()
      })
      .finally(() => {
        this.inflight.delete(idx)
        if (this.alive) this.refreshLoading()
      })
  }

  /** 冻结画面等待第 idx 幕配音（超时自动放行）。 */
  private startHold(idx: number) {
    this.hold = idx
    this.clock.frozen = true
    window.clearTimeout(this.holdTimer)
    this.holdTimer = window.setTimeout(() => this.releaseHold(), HOLD_MAX_MS)
  }

  /** 取消等待标记（不改动画面）。 */
  private clearHold() {
    this.hold = null
    window.clearTimeout(this.holdTimer)
  }

  /** 放弃等待配音，画面静音继续播放。 */
  private releaseHold() {
    if (this.hold === null) return
    this.clearHold()
    const c = this.clock
    if (this.ready && this.loads === 0) {
      Object.assign(c, { startPerf: performance.now(), frozen: false })
      this.playStudio(c.offset, c.playing)
    }
    this.refreshLoading()
  }

  /** 同步「老师配音加载中」状态。 */
  private refreshLoading() {
    this.emit({ audioLoading: this.hold !== null || (this.scene >= 0 && this.inflight.has(this.scene)) })
  }

  /** 按主时钟定位并播放当前幕配音；被浏览器拦截时标记 autoplayBlocked，画面照常继续。 */
  private startAudio() {
    const item = this.applied[this.scene]
    const c = this.clock
    if (!item || !c.playing || c.frozen) return
    const off = this.now() - this.tl.starts[this.scene]
    if (off >= item.duration - 0.05) return
    const url = resolveThreejsUrl(item.audioUrl)
    if (this.audioUrl !== url) {
      this.audio.src = url
      this.audioUrl = url
    }
    this.audio.muted = this.muted
    try {
      this.audio.currentTime = Math.max(0, off)
    } catch {
      /* 元数据未就绪时个别浏览器会抛错，忽略即可（从头播放） */
    }
    this.audio.play()
      .then(() => this.setBlocked(false))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'NotAllowedError') this.setBlocked(true)
      })
  }

  /** 记录并同步「自动播放被拦截」状态。 */
  private setBlocked(blocked: boolean) {
    if (!this.alive) return
    this.blocked = blocked
    this.emit({ autoplayBlocked: blocked })
  }

  /** 停止并清空音频源。 */
  private clearAudioSrc() {
    this.audio.pause()
    if (this.audioUrl) {
      this.audio.removeAttribute('src')
      this.audio.load()
      this.audioUrl = ''
    }
  }

  /** 本幕语音结束：时钟吸附到本幕结尾，交给 tick 无缝推进下一幕。 */
  private onEnded = () => {
    if (this.scene < 0 || !this.clock.playing || this.clock.frozen) return
    this.clock.offset = this.tl.starts[this.scene] + this.tl.durations[this.scene]
    this.clock.startPerf = performance.now()
  }

  /** 动画帧主循环：语音驱动时钟、纠正画面漂移、跨幕切换与播完停止。 */
  private tick = () => {
    this.raf = requestAnimationFrame(this.tick)
    const c = this.clock
    if (!this.course || !c.playing || c.frozen || !this.tl.total) return
    const t = performance.now()
    let sec = this.now()
    const a = this.audio
    if (this.applied[this.scene] && this.audioUrl && !a.paused && !a.ended && a.readyState >= 2) {
      sec = this.tl.starts[this.scene] + a.currentTime
      c.offset = sec
      c.startPerf = t
      const studioSec = this.studio.offset + (t - this.studio.startPerf) / 1000
      if (Math.abs(studioSec - sec) > DRIFT_SEC) {
        this.post({ type: 'STUDIO_SEEK', sec })
        this.studio = { offset: sec, startPerf: t }
      }
    }
    if (sec >= this.tl.total - SEEK_LEAD) {
      this.pause()
      return
    }
    const idx = sceneIndexAt(this.tl.starts, sec)
    if (idx !== this.scene) {
      this.enterScene(idx, sec - this.tl.starts[idx])
      return
    }
    if (t - this.lastEmit >= EMIT_MS) {
      this.lastEmit = t
      this.emit({ time: sec })
    }
  }
}
