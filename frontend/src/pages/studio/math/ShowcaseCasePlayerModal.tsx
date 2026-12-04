/**
 * 全品类 3D 案例影院级播放器弹窗（理化生 / 商业财经 / Blender 精模 / 卡通微缩 / 科技硬核）：
 * 左侧实时驱动 studio.html?preview=1 渲染 60fps 3D 动画（16:9 / 9:16 切换、播停、上一幕/下一幕、拖动进度条）；
 * 右侧展示章节大纲、当前幕口播字幕与核心指标，并提供「一键同款生成 MP4 →」与「进分镜微调」入口。
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Focus, LoaderCircle, Monitor, Pause, Play, RotateCcw, Smartphone, Sparkles, X } from 'lucide-react'
import { resolveThreejsUrl } from '../../../api/threejs'
import type { ShowcaseCaseItem } from './showcaseItems'
import { formatClock, type PlayerAspect } from './useMathCoursePlayer'

interface Props {
  /** 要播放的案例条目；null 时关闭弹窗 */
  item: ShowcaseCaseItem | null
  /** 后端返回的 studio.html 路径 */
  studioUrl: string
  onClose: () => void
}

/** 清理字幕里的 [[高亮]] 标记，用于侧栏纯文本展示。 */
function stripHighlight(text: string): string {
  return text.replace(/\[\[|\]\]/g, '')
}

/** 全品类案例播放器弹窗。 */
export default function ShowcaseCasePlayerModal({ item, studioUrl, onClose }: Props) {
  if (!item) return null
  return <PresetPlayerDialog key={item.id} item={item} studioUrl={studioUrl} onClose={onClose} />
}

/** 播放器主体：封装 iframe 通信、主时钟与右侧分镜栏。 */
function PresetPlayerDialog({
  item,
  studioUrl,
  onClose,
}: {
  item: ShowcaseCaseItem
  studioUrl: string
  onClose: () => void
}) {
  const [aspect, setAspect] = useState<PlayerAspect>(item.defaultAspect)
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)
  const [box, setBox] = useState({ w: 640, h: 360 })
  const [inspectedLabel, setInspectedLabel] = useState('')
  const [cameraOrbited, setCameraOrbited] = useState(false)

  const iframeRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const readyRef = useRef(false)
  const playingRef = useRef(true)
  const timeRef = useRef(0)
  const lastPerfRef = useRef(0)

  /* 计算每幕起点与总时长 */
  const timeline = useMemo(() => {
    const starts: number[] = []
    let cursor = 0
    for (const s of item.spec.scenes) {
      starts.push(cursor)
      cursor += Math.max(1, Number(s.duration || 6.5))
    }
    return { starts, total: Math.max(1, cursor) }
  }, [item])

  const activeIdx = useMemo(() => {
    let idx = 0
    for (let i = 0; i < timeline.starts.length; i++) {
      if (time >= timeline.starts[i]) idx = i
    }
    return idx
  }, [timeline.starts, time])

  const post = useCallback((msg: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow
    if (win && readyRef.current) win.postMessage(msg, '*')
  }, [])

  const pushSpec = useCallback((seekSec: number, playNow: boolean) => {
    const win = iframeRef.current?.contentWindow
    if (!win || !readyRef.current) return
    const nextSpec = { ...item.spec, aspect }
    win.postMessage({ type: 'STUDIO_LOAD_SPEC', spec: nextSpec, playing: playNow, seekSec }, '*')
  }, [item.spec, aspect])

  /* 监听 studio.html 挂载与就绪消息 */
  useEffect(() => {
    readyRef.current = false
    setLoading(true)
    const onMsg = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return
      if (event.data?.type === 'STUDIO_HOST_MOUNTED') {
        readyRef.current = true
        pushSpec(timeRef.current, playingRef.current)
      } else if (event.data?.type === 'STUDIO_READY') {
        setLoading(false)
        lastPerfRef.current = performance.now()
      } else if (event.data?.type === 'STUDIO_CAMERA_STATE') {
        setCameraOrbited(Boolean(event.data.active))
      } else if (event.data?.type === 'STUDIO_SELECT') {
        if (!event.data.target) setInspectedLabel('')
        else if (event.data.target === 'part') setInspectedLabel(String(event.data.partLabel || event.data.partId || '3D 部件'))
        else {
          const map: Record<string, string> = { title: '幕标题', subtitle: '幕副标题', caption: '旁白高亮字幕', kpi: 'KPI 大字指标', callout: '3D 标注模块' }
          setInspectedLabel(map[String(event.data.target)] || '场景模块')
        }
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [aspect, pushSpec])

  /* 主时钟推进（纯本地高精度 RAF，不抢占 WebGL 渲染线程） */
  useEffect(() => {
    let raf = 0
    let lastEmit = 0
    lastPerfRef.current = performance.now()
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!readyRef.current || loading || !playingRef.current) return
      const now = performance.now()
      const dt = Math.max(0, (now - lastPerfRef.current) / 1000)
      lastPerfRef.current = now
      let next = timeRef.current + dt
      if (next >= timeline.total) {
        next = 0
        post({ type: 'STUDIO_SEEK', sec: 0 })
        post({ type: 'STUDIO_PLAY', playing: true })
      }
      timeRef.current = next
      if (now - lastEmit >= 100) {
        lastEmit = now
        setTime(next)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [loading, timeline.total, post])

  /* 等比缩放原生 1280×720 / 720×1280 舞台 */
  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const sync = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect])

  const seek = useCallback((sec: number) => {
    const clamped = Math.max(0, Math.min(sec, Math.max(0, timeline.total - 0.05)))
    timeRef.current = clamped
    lastPerfRef.current = performance.now()
    setTime(clamped)
    post({ type: 'STUDIO_SEEK', sec: clamped })
  }, [timeline.total, post])

  const toggle = useCallback(() => {
    const next = !playingRef.current
    playingRef.current = next
    lastPerfRef.current = performance.now()
    setPlaying(next)
    post({ type: 'STUDIO_PLAY', playing: next })
  }, [post])

  const goScene = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(idx, timeline.starts.length - 1))
    seek(timeline.starts[clamped] ?? 0)
  }, [timeline.starts, seek])

  /* 键盘快捷键与滚动锁定 */
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (e.key === 'Escape') onClose()
      if (tag === 'INPUT' || tag === 'BUTTON') return
      if (e.key === ' ') { e.preventDefault(); toggle() }
      if (e.key === 'ArrowLeft') goScene(activeIdx - 1)
      if (e.key === 'ArrowRight') goScene(activeIdx + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, toggle, goScene, activeIdx])

  const iframeSrc = `${resolveThreejsUrl(studioUrl)}?preview=1`
  const nativeW = aspect === '9:16' ? 720 : 1280
  const nativeH = aspect === '9:16' ? 1280 : 720
  const scale = Math.max(0.05, Math.min(box.w / nativeW, box.h / nativeH))
  const progress = Math.min(100, (time / timeline.total) * 100)
  const currentScene = item.spec.scenes[activeIdx] || item.spec.scenes[0]
  const subtitleLine = currentScene?.subtitles?.[0]?.text ? stripHighlight(currentScene.subtitles[0].text) : ''

  return (
    <div className="ms-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="ms-player"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="ms-player-head">
          <div className="ms-player-titles">
            <span className="ms-player-badges">
              <em className={`ms-tag ms-tag-${item.tone}`}>{item.categoryLabel}</em>
              <em className="ms-tag ms-tag-kind">{item.badge}</em>
              <em className="ms-tag">{item.durationLabel} · {item.sceneCount} 幕</em>
            </span>
            <h2>{item.title}</h2>
          </div>
          <div className="ms-aspect-switch" role="radiogroup" aria-label="画幅">
            {(['16:9', '9:16'] as const).map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={aspect === a}
                className={aspect === a ? 'is-active' : ''}
                onClick={() => setAspect(a)}
              >
                {a === '16:9' ? <Monitor size={14} /> : <Smartphone size={14} />}
                {a === '16:9' ? '横屏 16:9' : '竖屏 9:16'}
              </button>
            ))}
          </div>
          <button type="button" className="ms-icon-btn" aria-label="关闭播放器" onClick={onClose}><X size={18} /></button>
        </header>

        <div className="ms-player-body">
          <div className="ms-player-main">
            <div ref={boxRef} className={`ms-stage ${aspect === '9:16' ? 'is-portrait' : ''}`}>
              <div className="ms-stage-frame" style={{ width: nativeW * scale, height: nativeH * scale }}>
                <iframe
                  key={`${item.id}-${aspect}`}
                  ref={iframeRef}
                  src={iframeSrc}
                  title={`${item.title} 实时 3D 播放`}
                  className="ms-stage-iframe"
                  style={{ width: nativeW, height: nativeH, transform: `scale(${scale.toFixed(4)})` }}
                />
              </div>
              {loading && (
                <div className="ms-stage-msg"><LoaderCircle size={18} className="ms-spin" />3D 实时引擎加载中…</div>
              )}
            </div>

            <div className="ms-controls">
              <button type="button" className="ms-icon-btn" aria-label="上一幕" disabled={activeIdx === 0}
                onClick={() => goScene(activeIdx - 1)}><ChevronLeft size={18} /></button>
              <button type="button" className="ms-play-btn" aria-label={playing ? '暂停' : '播放'} onClick={toggle}>
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button type="button" className="ms-icon-btn" aria-label="下一幕"
                disabled={activeIdx >= item.spec.scenes.length - 1}
                onClick={() => goScene(activeIdx + 1)}><ChevronRight size={18} /></button>
              <span className="ms-clock">{formatClock(time)} / {formatClock(timeline.total)}</span>
              <div className="ms-progress" style={{ '--ms-progress': `${progress}%` } as CSSProperties}>
                {timeline.starts.slice(1).map((st, idx) => (
                  <i key={idx} className="ms-progress-tick" style={{ left: `${(st / timeline.total) * 100}%` }} />
                ))}
                <input
                  type="range"
                  min={0}
                  max={timeline.total}
                  step={0.1}
                  value={time}
                  aria-label="播放进度"
                  onChange={(e) => seek(Number(e.target.value))}
                />
              </div>
              <span className="ms-scene-now">第 {activeIdx + 1} / {item.spec.scenes.length} 幕</span>
            </div>
          </div>

          <aside className="ms-player-side">
            <h3>分镜章节（{item.spec.scenes.length} 幕）</h3>
            <ol className="ms-chapter-list">
              {item.spec.scenes.map((sc, idx) => (
                <li key={sc.id || idx}>
                  <button
                    type="button"
                    className={`ms-chapter ${idx === activeIdx ? 'is-active' : ''}`}
                    aria-current={idx === activeIdx ? 'step' : undefined}
                    onClick={() => goScene(idx)}
                  >
                    <span className="ms-chapter-no">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="ms-chapter-text">
                      <strong>{sc.title}</strong>
                      <small>{sc.stepLabel || sc.base} · {Math.round(sc.duration || 6.5)} 秒 · {formatClock(timeline.starts[idx] ?? 0)}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="ms-study-card">
              <h3>当前幕亮点</h3>
              {currentScene?.subtitle && <p className="ms-scene-sub">{currentScene.subtitle}</p>}
              {subtitleLine && (
                <p className="ms-mantra"><Sparkles size={14} /><span><b>参考解说词</b>{subtitleLine}</span></p>
              )}
              <ul className="ms-chip-row">
                {item.tags.map((t) => <li key={t} className="ms-chip">{t}</li>)}
              </ul>
            </div>

            <div className="ms-inspect-card">
              <div className="ms-inspect-head">
                <strong><Focus size={13} /> {inspectedLabel ? `已选中：${inspectedLabel}` : '3D 画面可交互'}</strong>
                {cameraOrbited && (
                  <button type="button" className="ms-btn ms-btn-ghost" onClick={() => post({ type: 'STUDIO_RESET_CAMERA' })}>
                    <RotateCcw size={12} /> 复位视角
                  </button>
                )}
              </div>
              <p className="ms-inspect-tip">
                {inspectedLabel
                  ? '可左键拖拽 360° 观察此部件细节，或进入工作台直接改色、缩放、隐藏与改文案。'
                  : '悬停或点击左侧 3D 模型任意部件即可高亮检视，拖拽 360° 旋转、滚轮缩放、双击复位。'}
              </p>
              {inspectedLabel && (
                <div className="ms-inspect-actions">
                  <Link className="ms-inspect-link" to={item.studioLink(aspect, 2)} onClick={onClose}>
                    进入工作台直接编辑此部件 →
                  </Link>
                </div>
              )}
            </div>

            <div className="ms-cta-group">
              <Link
                className="ms-cta"
                to={item.studioLink(aspect, 3)}
                onClick={onClose}
                title="带齐完整剧本与当前画幅，直达工作台确认点数生成 MP4（可选标准版或电影级 Blender GPU 精渲）"
              >
                一键同款生成 MP4 →
              </Link>
              <Link
                className="ms-cta ms-cta-ghost"
                to={item.studioLink(aspect, 2)}
                onClick={onClose}
              >
                进分镜微调 / 换底座
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
