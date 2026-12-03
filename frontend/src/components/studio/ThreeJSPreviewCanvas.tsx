import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { baseLabel } from '../../lib/threejsSpec'

type SceneSummary = {
  id: string
  base: string
  title: string
  start: number
  duration: number
}

type Props = {
  spec: Record<string, unknown>
  audioFeatures?: Record<string, unknown> | null
  masterAudioUrl?: string | null
  aspect: '9:16' | '16:9'
  onAspectChange?: (next: '9:16' | '16:9') => void
  activeSceneIndex?: number
  onSelectScene?: (idx: number) => void
}

/** 独立隔离的 Three.js 科普底座实时 WebGL 预览器（与后端渲染同源像素级一致）。 */
export default function ThreeJSPreviewCanvas({
  spec,
  audioFeatures = null,
  masterAudioUrl = null,
  aspect,
  onAspectChange,
  activeSceneIndex,
  onSelectScene,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const rafRef = useRef<number | null>(null)
  const clockRef = useRef({ startedAt: 0, offset: 0 })

  const [booted, setBooted] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  const nativeW = aspect === '16:9' ? 1280 : 720
  const nativeH = aspect === '16:9' ? 720 : 1280
  const displayW = aspect === '16:9' ? 560 : 324
  const scale = displayW / nativeW
  const displayH = Math.round(nativeH * scale)

  const scenes: SceneSummary[] = useMemo(() => {
    const raw = Array.isArray(spec.scenes) ? spec.scenes : []
    let cursor = 0
    return raw.map((item, idx) => {
      const s = (item || {}) as Record<string, unknown>
      const duration = Math.max(1, Number(s.duration || 5.5))
      const start = typeof s.start === 'number' ? s.start : cursor
      cursor = start + duration
      return {
        id: String(s.id || `scene_${idx + 1}`),
        base: String(s.base || 'knowledge_charts'),
        title: String(s.title || `第 ${idx + 1} 幕`),
        start,
        duration,
      }
    })
  }, [spec])

  const totalDuration = useMemo(() => {
    const t = Number(spec.total_duration || 0)
    if (t > 0) return t
    return scenes.reduce((acc, s) => Math.max(acc, s.start + s.duration), 10)
  }, [spec, scenes])

  useEffect(() => {
    function onMessage(ev: MessageEvent) {
      if (!iframeRef.current || ev.source !== iframeRef.current.contentWindow) return
      const msg = ev.data || {}
      if (msg.type === 'STUDIO_BOOTED') {
        setBooted(true)
      } else if (msg.type === 'STUDIO_READY') {
        setReady(true)
        setError('')
      } else if (msg.type === 'STUDIO_ERROR') {
        setError(String(msg.error || '3D 预览加载失败'))
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // 同步最新 Spec 与音频特征至 iframe 引擎（0ms 响应改参）
  useEffect(() => {
    if (!booted || !iframeRef.current?.contentWindow) return
    setReady(false)
    iframeRef.current.contentWindow.postMessage(
      { type: 'LOAD_SPEC', spec: { ...spec, aspect }, audioFeatures },
      '*',
    )
  }, [booted, spec, audioFeatures, aspect])

  // 当外部切换分辨率比例时同步调整 WebGL 画布尺寸
  useEffect(() => {
    if (!ready || !iframeRef.current?.contentWindow) return
    iframeRef.current.contentWindow.postMessage(
      { type: 'RESIZE', width: nativeW, height: nativeH, t: currentTime },
      '*',
    )
  }, [ready, nativeW, nativeH])

  function renderFrame(t: number) {
    const clamped = Math.max(0, Math.min(totalDuration, t))
    setCurrentTime(clamped)
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'RENDER_AT', t: clamped, frameIdx: Math.round(clamped * 30) },
      '*',
    )
  }

  // 点击右侧分镜卡片时自动跳转至该幕最佳预览时刻
  useEffect(() => {
    if (!ready || activeSceneIndex == null) return
    const sc = scenes[activeSceneIndex]
    if (!sc || playing) return
    renderFrame(sc.start + sc.duration * 0.55)
  }, [activeSceneIndex, ready])

  useEffect(() => {
    if (!playing) {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      audioRef.current?.pause()
      return
    }
    const audio = audioRef.current
    if (masterAudioUrl && audio) {
      audio.currentTime = Math.min(currentTime, Math.max(0, totalDuration - 0.1))
      void audio.play().catch(() => undefined)
    } else {
      clockRef.current = { startedAt: performance.now(), offset: currentTime }
    }
    const tick = () => {
      let nextT: number
      if (masterAudioUrl && audioRef.current && !audioRef.current.paused) {
        nextT = audioRef.current.currentTime
      } else {
        nextT = clockRef.current.offset + (performance.now() - clockRef.current.startedAt) / 1000
      }
      if (nextT >= totalDuration) {
        setPlaying(false)
        renderFrame(0)
        return
      }
      renderFrame(nextT)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, masterAudioUrl, totalDuration])

  return (
    <div className="pf-3d-preview">
      <div className="pf-3d-preview-bar">
        <span className="pf-3d-badge">{ready ? 'WebGL 实时预览' : '引擎初始化中…'}</span>
        {onAspectChange ? (
          <div className="pf-3d-aspect-switch" role="group" aria-label="画幅切换">
            {(['9:16', '16:9'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={aspect === r ? 'is-active' : ''}
                onClick={() => onAspectChange(r)}
              >
                {r === '9:16' ? '9:16 竖屏' : '16:9 横屏'}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pf-3d-stage-shell" style={{ width: displayW, height: displayH }}>
        <iframe
          ref={iframeRef}
          title="Three.js 3D 科普实时预览"
          src="/threejs-studio/studio.html?embed=1"
          style={{
            width: nativeW,
            height: nativeH,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            border: 0,
            display: 'block',
          }}
        />
        {error ? <div className="pf-3d-stage-error">{error}</div> : null}
      </div>

      {masterAudioUrl ? <audio ref={audioRef} src={masterAudioUrl} preload="metadata" /> : null}

      <div className="pf-3d-controls">
        <button
          type="button"
          className="pf-btn pf-btn-outline pf-btn-sm"
          disabled={!ready}
          onClick={() => setPlaying((v) => !v)}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? '暂停' : '试播'}
        </button>
        <button
          type="button"
          className="pf-btn pf-btn-ghost pf-btn-sm"
          disabled={!ready}
          onClick={() => {
            setPlaying(false)
            renderFrame(0)
          }}
          title="回到开头"
        >
          <RotateCcw size={14} />
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0.1, totalDuration)}
          step={0.05}
          value={currentTime}
          disabled={!ready}
          onChange={(e) => {
            setPlaying(false)
            renderFrame(Number(e.target.value))
          }}
          aria-label="预览时间轴"
        />
        <span className="pf-3d-time">
          {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
        </span>
      </div>

      {scenes.length > 0 ? (
        <div className="pf-3d-scene-pills">
          {scenes.map((sc, idx) => {
            const isCurrent = currentTime >= sc.start && currentTime < sc.start + sc.duration
            return (
              <button
                key={sc.id}
                type="button"
                className={`pf-3d-scene-pill${isCurrent || activeSceneIndex === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setPlaying(false)
                  onSelectScene?.(idx)
                  renderFrame(sc.start + sc.duration * 0.55)
                }}
              >
                <span>0{idx + 1}</span>
                <strong>{baseLabel(sc.base)}</strong>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
