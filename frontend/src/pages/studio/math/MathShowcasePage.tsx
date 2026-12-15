import { Link, useSearchParams } from 'react-router-dom'
import { ClassDirectory, Classroom } from './classroom/Classroom'
import { animatedLessons, animationFor } from './classroom/animations'
import { lessons, searchLessons } from './classroom/curriculum'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Atom,
  BookOpenCheck,
  Box,
  Cpu,
  GraduationCap,
  Layers,
  LoaderCircle,
  Search,
  Sparkles,
  TrendingUp,
  Wand2,
} from 'lucide-react'
import {
  getMathCurriculum,
  getThreejsCatalog,
  type MathCurriculumResponse,
  type MathCurriculumSummary,
  type ThreejsCatalog,
} from '../../../api/threejs'
import AppShell from '../../../components/layout/AppShell'
import Button from '../../../components/ui/Button'
import MathCourseCard from './MathCourseCard'
import MathCoursePlayerModal from './MathCoursePlayerModal'
import ShowcaseCaseCard from './ShowcaseCaseCard'
import ShowcaseCasePlayerModal from './ShowcaseCasePlayerModal'
import {
  buildShowcaseCatalogItems,
  CATALOG_CATEGORY_ORDER,
  filterShowcaseCases,
  SHOWCASE_CATEGORIES,
  type CatalogShowcaseCategory,
  type ShowcaseCaseItem,
  type ShowcaseCategoryId,
} from './showcaseItems'
import './mathShowcase.css'
import './showcaseCatalog.css'

/** 搜索输入防抖（毫秒） */
const SEARCH_DEBOUNCE_MS = 280

/** 分类标签图标 */
function CategoryIcon({ id }: { id: ShowcaseCategoryId }) {
  if (id === 'classroom') return <BookOpenCheck size={15} />
  if (id === 'science_lab') return <Atom size={15} />
  if (id === 'biz_finance') return <TrendingUp size={15} />
  if (id === 'blender_glb') return <Box size={15} />
  if (id === 'cartoon') return <Wand2 size={15} />
  if (id === 'tech') return <Cpu size={15} />
  if (id === 'math_edu') return <GraduationCap size={15} />
  return <Sparkles size={15} />
}

/** 全品类 3D 动画案例馆页面。 */
export default function MathShowcasePage() {
  const [params] = useSearchParams()
  const lesson = lessons.find(l => l.id === params.get('lesson'))
  const proof=lesson?.id==='46' && params.get('proof')==='1'
  if (lesson) return <Classroom key={lesson.id+(proof?'-proof':'')} lesson={lesson} proof={proof} />
  return <Gallery key={params.get('term')} directory={params.has('term')} />
}

function Gallery({ directory }: { directory: boolean }) {
  /* 一级分类 + 数学二级筛选 + 全局关键词 */
  const [category, setCategory] = useState<ShowcaseCategoryId>(directory ? 'classroom' : 'all')
  const [grade, setGrade] = useState<number | null>(null)
  const [domain, setDomain] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')

  /* 两套后端公开目录：36 集数学课程 + 全品类底座/预设/Blender 精模目录 */
  const [meta, setMeta] = useState<MathCurriculumResponse | null>(null)
  const [courses, setCourses] = useState<MathCurriculumSummary[]>([])
  const [catalog, setCatalog] = useState<ThreejsCatalog | null>(null)
  const [loadingMath, setLoadingMath] = useState(true)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  /* 当前打开的播放器（二选一：数学课程播放器 / 全品类 3D 播放器） */
  const [playingMathId, setPlayingMathId] = useState<string | null>(null)
  const [playingCase, setPlayingCase] = useState<ShowcaseCaseItem | null>(null)

  /* 关键词防抖 */
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(keyword.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [keyword])

  /* 拉取全品类底座、预设与 Blender 精模目录（一次加载，本地瞬时筛选） */
  useEffect(() => {
    let alive = true
    setLoadingCatalog(true)
    getThreejsCatalog()
      .then((cat) => { if (alive) setCatalog(cat) })
      .catch(() => { /* 数学目录仍可独立展示 */ })
      .finally(() => { if (alive) setLoadingCatalog(false) })
    return () => { alive = false }
  }, [reloadKey])

  /* 数学课程按年级/领域/关键词走服务端筛选 */
  useEffect(() => {
    let alive = true
    setLoadingMath(true)
    setError('')
    const activeGrade = category === 'math_edu' ? grade : null
    const activeDomain = category === 'math_edu' ? domain : null
    getMathCurriculum({ grade: activeGrade, domain: activeDomain, q: query })
      .then((res) => {
        if (!alive) return
        setMeta(res)
        setCourses(res.courses)
      })
      .catch((cause) => {
        if (alive) setError(cause instanceof Error ? cause.message : '案例列表加载失败')
      })
      .finally(() => {
        if (alive) setLoadingMath(false)
      })
    return () => { alive = false }
  }, [category, grade, domain, query, reloadKey])

  const matches = useMemo(() => searchLessons(query), [query])
  const animatedMatches = matches.filter(animationFor)
  const allCatalogCases = useMemo(() => buildShowcaseCatalogItems(catalog), [catalog])
  const filteredCatalogCases = useMemo(
    () => filterShowcaseCases(allCatalogCases, category, query),
    [allCatalogCases, category, query],
  )

  /* 各分类数量统计 */
  const counts = useMemo(() => {
    const map: Record<ShowcaseCategoryId, number> = {
      all: 0,
      classroom: animatedLessons.length,
      science_lab: 0,
      biz_finance: 0,
      blender_glb: 0,
      cartoon: 0,
      tech: 0,
      math_edu: meta?.stats.course_count ?? 36,
    }
    for (const item of allCatalogCases) map[item.category] += 1
    map.all = map.math_edu + map.classroom + allCatalogCases.length
    return map
  }, [allCatalogCases, meta?.stats.course_count])

  /* 「全部案例」模式下按分类分组 */
  const groupedCatalog = useMemo(() => {
    const groups: Record<CatalogShowcaseCategory, ShowcaseCaseItem[]> = {
      science_lab: [],
      biz_finance: [],
      blender_glb: [],
      cartoon: [],
      tech: [],
    }
    for (const item of filteredCatalogCases) groups[item.category].push(item)
    return groups
  }, [filteredCatalogCases])

  const activeCategoryMeta = useMemo(
    () => SHOWCASE_CATEGORIES.find((c) => c.id === category) || SHOWCASE_CATEGORIES[0],
    [category],
  )
  const gradeMeta = useMemo(() => meta?.grades.find((g) => g.grade === grade) || null, [meta, grade])
  const baseCount = catalog?.bases.length ?? 27
  const glbCount = catalog?.glb_models?.length ?? 4
  const loading = loadingMath || loadingCatalog
  const studioUrl = catalog?.studio_url || meta?.studio_url || '/static/threejs-studio/studio.html'

  /** 切换一级分类并回到顶部附近。 */
  function selectCategory(next: ShowcaseCategoryId) {
    setCategory(next)
    if (next !== 'math_edu') {
      setGrade(null)
      setDomain(null)
    }
  }

  /** 清空全部筛选条件。 */
  function resetFilters() {
    setCategory('all')
    setGrade(null)
    setDomain(null)
    setKeyword('')
  }

  const totalVisible = category === 'math_edu'
    ? courses.length
    : category === 'all'
      ? filteredCatalogCases.length + courses.length + animatedMatches.length
      : filteredCatalogCases.length

  return (
    <AppShell active="math" wide>
      <div className="ms-page">
        <section className="ms-hero">
          <div className="ms-hero-text">
            <span className="ms-hero-kicker"><Sparkles size={15} /> 实时 3D 动画 · 互动教学</span>
            <h1>映创全品类 3D 动画案例馆</h1>
            <p>
              从小学到高中，按学期挑选互动课，转动模型、分步讲解或改写板书。还可浏览理化生实验、商业财经、Blender 精模等动画案例。
            </p>
            <ul className="ms-capsules">
              <li><Layers size={14} /><b>{SHOWCASE_CATEGORIES.length - 1}</b> 大场景分类</li>
              <li><BookOpenCheck size={14} /><b>{counts.all}</b> 集精选案例</li>
              <li><Cpu size={14} /><b>{baseCount}</b> 套 3D 底座</li>
              <li><Box size={14} /><b>{glbCount}</b> 款 Blender 精模</li>
            </ul>
          </div>
          <div className="ms-hero-cta">
            <Button variant="lime" size="lg" to="/studio/threejs">
              <Sparkles size={16} /> 前往 3D 工作台创作 <ArrowRight size={16} />
            </Button>
            <small>支持标准版 Three.js 极速导出 · Blender 4.5 GPU 电影级精渲</small>
          </div>
        </section>

        {/* 一级分类导航 */}
        <nav className="ms-cat-tabs" aria-label="案例分类">
          {SHOWCASE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`ms-cat-tab is-${c.tone} ${category === c.id ? 'is-active' : ''}`}
              aria-pressed={category === c.id}
              onClick={() => selectCategory(c.id)}
            >
              <CategoryIcon id={c.id} />
              <span>{c.label}</span>
              <em>{counts[c.id]}</em>
            </button>
          ))}
        </nav>

        {/* 分类说明 + 全局统一搜索 */}
        <div className="ms-toolbar-row">
          <div className="ms-cat-banner">
            <span className={`ms-tag ms-tag-${activeCategoryMeta.tone}`}>{activeCategoryMeta.badge}</span>
            <strong>{activeCategoryMeta.label}</strong>
            <span>{activeCategoryMeta.desc}</span>
          </div>
          <label className="ms-search">
            <Search size={15} aria-hidden />
            <input
              type="search"
              value={keyword}
              maxLength={60}
              placeholder="搜索全馆案例，如「浑天仪」「漏斗」「电路」「鸡兔同笼」"
              aria-label="搜索全部案例"
              onChange={(e) => setKeyword(e.target.value)}
            />
          </label>
        </div>

        {/* 仅在「小学数学」分类下展示 1~6 年级子标签、学段知识图谱与 4 领域筛选 */}
        {category === 'math_edu' && (
          <>
            <nav className="ms-grade-tabs" aria-label="年级">
              <button type="button" className={grade === null ? 'is-active' : ''} aria-pressed={grade === null} onClick={() => setGrade(null)}>
                全部年级 <em>{meta?.stats.course_count ?? 36}</em>
              </button>
              {(meta?.grades || []).map((g) => (
                <button
                  key={g.grade}
                  type="button"
                  className={grade === g.grade ? 'is-active' : ''}
                  aria-pressed={grade === g.grade}
                  onClick={() => setGrade(g.grade)}
                >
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
                  <button
                    key={d.id}
                    type="button"
                    title={d.desc}
                    className={domain === d.id ? 'is-active' : ''}
                    aria-pressed={domain === d.id}
                    onClick={() => setDomain(d.id)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {category === 'classroom' && <ClassDirectory matches={matches} />}
        {category === 'all' && matches.length > 0 && (
          <section className="cl-feature" aria-label="互动黑板">
            <div><strong>互动黑板</strong><span>{query ? `找到 ${animatedMatches.length} 节互动动画` : '小学 · 初中 · 高中　24 个学期'}</span></div>
            {(query ? animatedMatches.slice(0, 3) : [lessons[208], lessons[45], lessons[60]]).map(l =>
              <Link key={l.id} to={'?lesson=' + l.id}>{l.title}<ArrowRight size={15}/></Link>)}
            <button onClick={() => selectCategory('classroom')}>按学期选课 <ArrowRight size={15}/></button>
          </section>
        )}

        {category !== 'classroom' && error && (
          <div className="ms-state ms-state-error" role="alert">
            <p>{error}</p>
            <button type="button" className="ms-btn ms-btn-ghost" onClick={() => setReloadKey((k) => k + 1)}>重新加载</button>
          </div>
        )}

        {category !== 'classroom' && !error && loading && totalVisible === 0 && (
          <div className="ms-state" role="status"><LoaderCircle size={18} className="ms-spin" /> 正在加载全品类 3D 案例馆…</div>
        )}

        {category !== 'classroom' && !(category === 'all' && matches.length) && !error && !loading && totalVisible === 0 && (
          <div className="ms-state">
            <p>没有找到符合条件的 3D 案例，换个关键词或切换分类试试。</p>
            <button type="button" className="ms-btn ms-btn-ghost" onClick={resetFilters}>查看全部案例</button>
          </div>
        )}

        {/* 模式 A：全部案例 —— 按分类分块展示，一眼浏览全部能力 */}
        {!error && category === 'all' && totalVisible > 0 && (
          <div className="ms-sections">
            <p className="ms-result-line" aria-live="polite">
              {loading ? '更新中…' : `当前共展示 ${totalVisible} 集全品类 3D 案例`}
              {query && <button type="button" onClick={resetFilters}>清空搜索</button>}
            </p>

            {CATALOG_CATEGORY_ORDER.map((catId) => {
              const items = groupedCatalog[catId]
              if (!items.length) return null
              const info = SHOWCASE_CATEGORIES.find((c) => c.id === catId)!
              return (
                <section key={catId} aria-label={info.label}>
                  <header className="ms-section-head">
                    <div className="ms-section-title">
                      <span className={`ms-tag ms-tag-${info.tone}`}>{info.badge}</span>
                      <h2>{info.label}</h2>
                      <span className="ms-section-count">{items.length} 集</span>
                      <p>{info.desc}</p>
                    </div>
                    <button type="button" className="ms-section-more" onClick={() => selectCategory(catId)}>
                      仅看{info.label} <ArrowRight size={14} />
                    </button>
                  </header>
                  <div className="ms-grid">
                    {items.map((item) => <ShowcaseCaseCard key={item.id} item={item} onPlay={setPlayingCase} />)}
                  </div>
                </section>
              )
            })}

            {courses.length > 0 && (
              <section aria-label="小学数学 1～6 年级">
                <header className="ms-section-head">
                  <div className="ms-section-title">
                    <span className="ms-tag ms-tag-green">1～6 年级 · 老师配音</span>
                    <h2>小学数学 3D 动画解法</h2>
                    <span className="ms-section-count">{courses.length} 集</span>
                    <p>每集 3～5 分钟多底座串讲，内置温柔女老师配音与课堂纯音乐，支持按年级与知识领域精细筛选</p>
                  </div>
                  <button type="button" className="ms-section-more" onClick={() => selectCategory('math_edu')}>
                    按年级/领域筛选 <ArrowRight size={14} />
                  </button>
                </header>
                <div className={`ms-grid ${loadingMath ? 'is-loading' : ''}`}>
                  {courses.map((c) => <MathCourseCard key={c.id} course={c} onPlay={setPlayingMathId} />)}
                </div>
              </section>
            )}
          </div>
        )}

        {/* 模式 B：单独浏览小学数学分类 */}
        {!error && category === 'math_edu' && courses.length > 0 && (
          <>
            <p className="ms-result-line" aria-live="polite">
              {loadingMath ? '更新中…' : `共 ${courses.length} 集小学数学动画课`}
              {(grade || domain || query) && <button type="button" onClick={() => { setGrade(null); setDomain(null); setKeyword('') }}>清空筛选</button>}
            </p>
            <div className={`ms-grid ${loadingMath ? 'is-loading' : ''}`}>
              {courses.map((c) => <MathCourseCard key={c.id} course={c} onPlay={setPlayingMathId} />)}
            </div>
          </>
        )}

        {/* 模式 C：单独浏览任意非数学分类（理化生 / 商业财经 / Blender 精模 / 卡通微缩 / 科技硬核） */}
        {!error && category !== 'all' && category !== 'math_edu' && filteredCatalogCases.length > 0 && (
          <>
            <p className="ms-result-line" aria-live="polite">
              {loadingCatalog ? '更新中…' : `共 ${filteredCatalogCases.length} 集「${activeCategoryMeta.label}」3D 案例`}
              {query && <button type="button" onClick={() => setKeyword('')}>清空搜索</button>}
            </p>
            <div className="ms-grid">
              {filteredCatalogCases.map((item) => (
                <ShowcaseCaseCard key={item.id} item={item} onPlay={setPlayingCase} />
              ))}
            </div>
          </>
        )}
      </div>

      <MathCoursePlayerModal courseId={playingMathId} onClose={() => setPlayingMathId(null)} />
      <ShowcaseCasePlayerModal item={playingCase} studioUrl={studioUrl} onClose={() => setPlayingCase(null)} />
    </AppShell>
  )
}
