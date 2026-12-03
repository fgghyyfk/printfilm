/**
 * 小学 1～6 年级数学 3D 动画解法案例馆（/math-showcase，公开访问无需登录）。
 * Hero 数据胶囊 → 年级切换（附学段聚焦与知识图谱概览条）+ 领域筛选 + 搜索（均服务端筛选）
 * → 3 列课程卡片网格 → 点击弹出影院级 3D 播放器。
 */
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpenCheck, Clock3, GraduationCap, Layers, LoaderCircle, Search, Sparkles } from 'lucide-react'
import {
  getMathCurriculum,
  type MathCurriculumResponse,
  type MathCurriculumSummary,
} from '../../../api/threejs'
import AppShell from '../../../components/layout/AppShell'
import Button from '../../../components/ui/Button'
import MathCourseCard from './MathCourseCard'
import MathCoursePlayerModal from './MathCoursePlayerModal'
import './mathShowcase.css'

/** 搜索输入防抖（毫秒） */
const SEARCH_DEBOUNCE_MS = 300

/** 案例馆页面。 */
export default function MathShowcasePage() {
  /* 筛选条件：年级 / 领域 / 关键词（防抖后才请求） */
  const [grade, setGrade] = useState<number | null>(null)
  const [domain, setDomain] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')

  /* 列表数据三态：meta 保留年级/领域/统计，courses 为当前筛选结果 */
  const [meta, setMeta] = useState<MathCurriculumResponse | null>(null)
  const [courses, setCourses] = useState<MathCurriculumSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  /* 正在播放的课程 */
  const [playingId, setPlayingId] = useState<string | null>(null)

  /* 关键词防抖 */
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(keyword.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [keyword])

  /* 筛选条件变化即向服务端请求，旧请求结果丢弃 */
  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    getMathCurriculum({ grade, domain, q: query })
      .then((res) => {
        if (!alive) return
        setMeta(res)
        setCourses(res.courses)
      })
      .catch((cause) => {
        if (alive) setError(cause instanceof Error ? cause.message : '课程列表加载失败')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => { alive = false }
  }, [grade, domain, query, reloadKey])

  const stats = meta?.stats
  const gradeMeta = useMemo(() => meta?.grades.find((g) => g.grade === grade) || null, [meta, grade])
  const minMin = stats ? Math.floor(stats.min_duration / 60) : 3
  const maxMin = stats ? Math.ceil(stats.max_duration / 60) : 5

  /** 清空全部筛选。 */
  function resetFilters() {
    setGrade(null)
    setDomain(null)
    setKeyword('')
  }

  return (
    <AppShell active="math" wide>
      <div className="ms-page">
        <section className="ms-hero">
          <div className="ms-hero-text">
            <span className="ms-hero-kicker"><GraduationCap size={15} /> 小学数学 · 3D 动画解法</span>
            <h1>小学 1～6 年级数学 3D 动画解法案例馆</h1>
            <p>凑十破十、乘法方阵、线段图、分数通分、几何割补与天平方程——同一道题用 2～3 套 3D 教具串讲，每集一个核心知识点讲透。</p>
            <ul className="ms-capsules">
              <li><GraduationCap size={14} /><b>{stats?.grade_count ?? 6}</b> 个年级</li>
              <li><BookOpenCheck size={14} /><b>{stats?.course_count ?? 36}</b> 集全知识点</li>
              <li><Clock3 size={14} />每集 <b>{minMin}～{maxMin}</b> 分钟</li>
              <li><Layers size={14} /><b>{stats?.base_count ?? 6}</b> 套 3D 解法底座</li>
            </ul>
          </div>
          <div className="ms-hero-cta">
            <Button variant="lime" size="lg" to="/studio/threejs">
              <Sparkles size={16} /> 前往 3D 工作台创作 <ArrowRight size={16} />
            </Button>
            {stats && <small>共 {stats.scene_count} 幕 · 约 {Math.round(stats.total_minutes)} 分钟实时 3D 动画</small>}
          </div>
        </section>

        <nav className="ms-grade-tabs" aria-label="年级">
          <button type="button" className={grade === null ? 'is-active' : ''} aria-pressed={grade === null} onClick={() => setGrade(null)}>
            全部年级 <em>{stats?.course_count ?? 36}</em>
          </button>
          {(meta?.grades || []).map((g) => (
            <button key={g.grade} type="button" className={grade === g.grade ? 'is-active' : ''}
              aria-pressed={grade === g.grade} onClick={() => setGrade(g.grade)}>
              {g.label} <em>{g.course_count}</em>
            </button>
          ))}
        </nav>

        {gradeMeta && (
          <section className="ms-grade-overview" aria-label={`${gradeMeta.label}知识图谱`}>
            <div className="ms-grade-overview-head">
              <span className="ms-stage-pill">{gradeMeta.stage}</span>
              <strong>{gradeMeta.label} · 学段核心聚焦</strong>
              <small>{gradeMeta.subtitle}</small>
            </div>
            <ol className="ms-focus-map">
              {gradeMeta.focus_points.map((p, i) => (
                <li key={p}><span>{i + 1}</span>{p}</li>
              ))}
            </ol>
          </section>
        )}

        <div className="ms-filter-bar">
          <div className="ms-domain-chips" role="group" aria-label="知识领域">
            <button type="button" className={domain === null ? 'is-active' : ''} aria-pressed={domain === null} onClick={() => setDomain(null)}>
              全部领域
            </button>
            {(meta?.domains || []).map((d) => (
              <button key={d.id} type="button" title={d.desc} className={domain === d.id ? 'is-active' : ''}
                aria-pressed={domain === d.id} onClick={() => setDomain(d.id)}>
                {d.label}
              </button>
            ))}
          </div>
          <label className="ms-search">
            <Search size={15} aria-hidden />
            <input
              type="search"
              value={keyword}
              maxLength={60}
              placeholder="搜索知识点、口诀，如「鸡兔同笼」「通分」"
              aria-label="搜索课程"
              onChange={(e) => setKeyword(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <div className="ms-state ms-state-error" role="alert">
            <p>{error}</p>
            <button type="button" className="ms-btn ms-btn-ghost" onClick={() => setReloadKey((k) => k + 1)}>重新加载</button>
          </div>
        )}
        {!error && loading && courses.length === 0 && (
          <div className="ms-state" role="status"><LoaderCircle size={18} className="ms-spin" /> 正在加载 36 集数学动画课…</div>
        )}
        {!error && !loading && courses.length === 0 && (
          <div className="ms-state">
            <p>没有找到符合条件的课程，换个关键词或年级试试。</p>
            <button type="button" className="ms-btn ms-btn-ghost" onClick={resetFilters}>清空筛选</button>
          </div>
        )}
        {!error && courses.length > 0 && (
          <>
            <p className="ms-result-line" aria-live="polite">
              {loading ? '更新中…' : `共 ${courses.length} 集`}
              {(grade || domain || query) && <button type="button" onClick={resetFilters}>清空筛选</button>}
            </p>
            <div className={`ms-grid ${loading ? 'is-loading' : ''}`}>
              {courses.map((c) => <MathCourseCard key={c.id} course={c} onPlay={setPlayingId} />)}
            </div>
          </>
        )}
      </div>

      <MathCoursePlayerModal courseId={playingId} onClose={() => setPlayingId(null)} />
    </AppShell>
  )
}
