/**
 * 影院级 3D 数学课程播放器弹窗：左侧 studio.html?preview=1 实时渲染整集 3~5 分钟动画
 * （16:9 / 9:16 一键切换、播放暂停、上一幕/下一幕、可拖动总进度条），
 * 右侧章节大纲（实时高亮、点击跳转）+ 本集学习卡片（知识要点、易错提醒、万能口诀）+ 工作台二创入口；
 * 顶栏「老师讲解」开关：edge-tts 温柔女声配音 + 课堂 BGM，与画面字幕逐句同步，自动播放被拦截时一点即响。
 */
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, ChevronLeft, ChevronRight, LoaderCircle, Monitor, Pause, Play, Smartphone, Sparkles,
  Volume2, VolumeX, X,
} from 'lucide-react'
import { resolveThreejsUrl } from '../../../api/threejs'
import { mathStudioLink } from './mathStudioLink'
import { formatClock, useMathCoursePlayer, type PlayerAspect } from './useMathCoursePlayer'

interface Props {
  /** 要播放的课程 ID；null 时弹窗关闭 */
  courseId: string | null
  onClose: () => void
}

/** 课程播放器弹窗（courseId 为空时不渲染）。 */
export default function MathCoursePlayerModal({ courseId, onClose }: Props) {
  if (!courseId) return null
  return <PlayerDialog key={courseId} courseId={courseId} onClose={onClose} />
}

/** 播放器主体：加载单集详情与配音并编排舞台、控制条与右侧学习栏。 */
function PlayerDialog({ courseId, onClose }: { courseId: string; onClose: () => void }) {
  const [aspect, setAspect] = useState<PlayerAspect>('16:9')
  const pv = useMathCoursePlayer(courseId, aspect)
  const { course, error, toggle, goChapter, activeIdx } = pv

  /* 打开期间锁定页面滚动；Esc 关闭、空格播放暂停、左右键切换上一幕/下一幕 */
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (e.key === 'Escape') onClose()
      if (tag === 'INPUT' || tag === 'BUTTON') return
      if (e.key === ' ') { e.preventDefault(); toggle() }
      if (e.key === 'ArrowLeft') goChapter(activeIdx - 1)
      if (e.key === 'ArrowRight') goChapter(activeIdx + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, toggle, goChapter, activeIdx])

  const iframeSrc = course ? `${resolveThreejsUrl(course.studio_url)}?preview=1` : ''
  const chapter = pv.chapters[pv.activeIdx]
  const progress = pv.total ? Math.min(100, (pv.time / pv.total) * 100) : 0

  return (
    <div className="ms-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="ms-player"
        role="dialog"
        aria-modal="true"
        aria-label={course ? `${course.grade_label} · ${course.title}` : '数学 3D 动画课'}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="ms-player-head">
          <div className="ms-player-titles">
            {course && (
              <span className="ms-player-badges">
                <em className="ms-tag ms-tag-grade">{course.grade_label} · 第 {course.episode_no} 集</em>
                <em className="ms-tag ms-tag-domain">{course.domain_label}</em>
                <em className="ms-tag">{course.duration_label} · {course.scene_count} 幕</em>
              </span>
            )}
            <h2>{course?.title || '正在加载课程…'}</h2>
          </div>
          <div className="ms-aspect-switch" role="radiogroup" aria-label="画幅">
            {(['16:9', '9:16'] as const).map((a) => (
              <button key={a} type="button" role="radio" aria-checked={aspect === a}
                className={aspect === a ? 'is-active' : ''} onClick={() => setAspect(a)}>
                {a === '16:9' ? <Monitor size={14} /> : <Smartphone size={14} />}
                {a === '16:9' ? '横屏 16:9' : '竖屏 9:16'}
              </button>
            ))}
          </div>
          <SoundButton pv={pv} disabled={!course} />
          <button type="button" className="ms-icon-btn" aria-label="关闭播放器" onClick={onClose}><X size={18} /></button>
        </header>

        <div className="ms-player-body">
          <div className="ms-player-main">
            <div ref={pv.boxRef} className={`ms-stage ${aspect === '9:16' ? 'is-portrait' : ''}`}>
              {error && <div className="ms-stage-msg ms-stage-error" role="alert"><AlertTriangle size={18} />{error}</div>}
              {!error && iframeSrc && (
                <div className="ms-stage-frame" style={{ width: pv.nativeW * pv.scale, height: pv.nativeH * pv.scale }}>
                  <iframe
                    key={aspect}
                    ref={pv.iframeRef}
                    src={iframeSrc}
                    title="数学 3D 动画课实时播放"
                    className="ms-stage-iframe"
                    style={{ width: pv.nativeW, height: pv.nativeH, transform: `scale(${pv.scale.toFixed(4)})` }}
                  />
                </div>
              )}
              {!error && (pv.loading || !course) && (
                <div className="ms-stage-msg"><LoaderCircle size={18} className="ms-spin" />3D 引擎加载中…</div>
              )}
            </div>

            <div className="ms-controls">
              <button type="button" className="ms-icon-btn" aria-label="上一幕" disabled={!course || pv.activeIdx === 0}
                onClick={() => goChapter(pv.activeIdx - 1)}><ChevronLeft size={18} /></button>
              <button type="button" className="ms-play-btn" aria-label={pv.playing ? '暂停' : '播放'} disabled={!course} onClick={toggle}>
                {pv.playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button type="button" className="ms-icon-btn" aria-label="下一幕"
                disabled={!course || pv.activeIdx >= pv.chapters.length - 1}
                onClick={() => goChapter(pv.activeIdx + 1)}><ChevronRight size={18} /></button>
              <span className="ms-clock">{formatClock(pv.time)} / {formatClock(pv.total)}</span>
              <div className="ms-progress" style={{ '--ms-progress': `${progress}%` } as CSSProperties}>
                {pv.chapters.slice(1).map((ch) => (
                  <i key={ch.id} className="ms-progress-tick" style={{ left: `${pv.total ? (ch.start / pv.total) * 100 : 0}%` }} />
                ))}
                <input
                  type="range"
                  min={0}
                  max={pv.total || 1}
                  step={0.1}
                  value={pv.time}
                  aria-label="播放进度"
                  disabled={!course}
                  onChange={(e) => pv.seek(Number(e.target.value))}
                />
              </div>
              <span className="ms-scene-now">{chapter ? `第 ${pv.activeIdx + 1} / ${pv.chapters.length} 幕` : '—'}</span>
            </div>
          </div>

          <aside className="ms-player-side">
            <h3>课程章节</h3>
            <ol className="ms-chapter-list">
              {pv.chapters.map((ch) => (
                <li key={ch.id}>
                  <button type="button" className={`ms-chapter ${ch.index === pv.activeIdx ? 'is-active' : ''}`}
                    aria-current={ch.index === pv.activeIdx ? 'step' : undefined} onClick={() => goChapter(ch.index)}>
                    <span className="ms-chapter-no">{String(ch.index + 1).padStart(2, '0')}</span>
                    <span className="ms-chapter-text">
                      <strong>{ch.title}</strong>
                      <small>{ch.base_name} · {Math.round(ch.duration)} 秒 · {formatClock(ch.start)}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {course && (
              <div className="ms-study-card">
                <h3>本集学习卡片</h3>
                <ul className="ms-points">
                  {course.knowledge_points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p className="ms-pitfall"><AlertTriangle size={14} /><span><b>易错提醒</b>{course.pitfall}</span></p>
                <p className="ms-mantra"><Sparkles size={14} /><span><b>万能口诀</b>{course.mantra}</span></p>
              </div>
            )}

            <div className="ms-cta-group">
              <Link className="ms-cta" to={mathStudioLink(courseId, aspect, 3)} onClick={onClose}
                title="带齐剧本、温柔女老师配音、课堂 BGM 与当前画幅，直达确认点数生成">
                一键同款生成 MP4 →
              </Link>
              <Link className="ms-cta ms-cta-ghost" to={mathStudioLink(courseId, aspect, 2)} onClick={onClose}>
                进分镜微调
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

/** 顶栏「老师讲解」声音开关：加载中转圈；自动播放被拦截时高亮提示，一点即响。 */
function SoundButton({ pv, disabled }: { pv: ReturnType<typeof useMathCoursePlayer>; disabled: boolean }) {
  const { muted, audioLoading, autoplayBlocked, toggleMute, unlockAudio } = pv
  if (autoplayBlocked) {
    return (
      <button type="button" className="ms-sound-btn is-blocked" disabled={disabled} onClick={unlockAudio}>
        <Volume2 size={14} />点击开启讲解声
      </button>
    )
  }
  const label = muted ? '已静音' : audioLoading ? '老师备课中…' : '老师讲解'
  return (
    <button type="button" className={`ms-sound-btn ${muted ? 'is-muted' : ''}`} aria-pressed={!muted}
      title={muted ? '点击开启老师讲解' : '点击静音'} disabled={disabled} onClick={toggleMute}>
      {muted ? <VolumeX size={14} /> : audioLoading ? <LoaderCircle size={14} className="ms-spin" /> : <Volume2 size={14} />}
      {label}
    </button>
  )
}
