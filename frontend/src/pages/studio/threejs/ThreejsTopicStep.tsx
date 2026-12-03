/**
 * 第 1 步 · 选题与脚本规划：只关心内容（选题/口播、表达风格、幕数），不让用户先挑底座；
 * AI 生成分镜脚本时由后端按选题自动推荐每幕底座。下方预设区分两块：
 * 「小学数学 1～6 年级动画课程」与「综合科普示例模板」，点击即载入完整剧本直达第 2 步。
 */
import { useState } from 'react'
import { GraduationCap, LayoutTemplate, LoaderCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ThreejsCatalog } from '../../../api/threejs'
import Button from '../../../components/ui/Button'
import { SCENE_COUNT_OPTIONS, presetBaseNames, splitPresets } from './threejsStudioModel'

interface Props {
  catalog: ThreejsCatalog
  sourceMode: 'idea' | 'copy'
  onSourceMode: (mode: 'idea' | 'copy') => void
  topic: string
  onTopic: (value: string) => void
  styleTone: string
  onStyleTone: (id: string) => void
  sceneCount: number
  onSceneCount: (n: number) => void
  planning: boolean
  onPlan: () => void
  activePresetId: string
  onApplyPreset: (presetId: string) => void
}

/** 第 1 步表单。 */
export default function ThreejsTopicStep({
  catalog, sourceMode, onSourceMode, topic, onTopic, styleTone, onStyleTone,
  sceneCount, onSceneCount, planning, onPlan, activePresetId, onApplyPreset,
}: Props) {
  const { mathCourses, generalPresets } = splitPresets(catalog.presets)
  const [presetTab, setPresetTab] = useState<'all' | 'science_lab' | 'biz_finance' | 'general'>('all')
  const visiblePresets = generalPresets.filter((p) => {
    if (presetTab === 'all') return true
    if (presetTab === 'general') return !p.group || (p.group !== 'science_lab' && p.group !== 'biz_finance')
    return p.group === presetTab
  })

  return (
    <>
      <section className="t3-card">
        <div className="t3-card-head">
          <h2><span className="t3-step-num">01</span> 选题与脚本规划</h2>
          <div className="t3-seg-tabs" role="tablist" aria-label="输入方式">
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === 'idea'}
              className={`t3-seg-tab ${sourceMode === 'idea' ? 'is-active' : ''}`}
              onClick={() => onSourceMode('idea')}
            >
              输入选题想法
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === 'copy'}
              className={`t3-seg-tab ${sourceMode === 'copy' ? 'is-active' : ''}`}
              onClick={() => onSourceMode('copy')}
            >
              粘贴已有口播文案
            </button>
          </div>
        </div>

        <label className="t3-field">
          <span>{sourceMode === 'idea' ? '科普选题或核心知识点' : '完整口播文案（AI 会忠实拆镜并提炼数字）'}</span>
          <textarea
            rows={sourceMode === 'idea' ? 3 : 7}
            value={topic}
            maxLength={6000}
            onChange={(e) => onTopic(e.target.value)}
            placeholder={sourceMode === 'idea' ? '例如：讲清楚固态电池为什么更安全，顺便拆解结构并和传统锂电 PK…' : '直接粘贴准备好的口播逐字稿…'}
          />
        </label>

        <div className="t3-field t3-field-block">
          <span>表达风格</span>
          <div className="t3-tone-grid">
            {catalog.style_tones.map((tone) => (
              <button
                key={tone.id}
                type="button"
                aria-pressed={styleTone === tone.id}
                className={`t3-tone-chip ${styleTone === tone.id ? 'is-active' : ''}`}
                onClick={() => onStyleTone(tone.id)}
              >
                <strong>{tone.name}</strong>
                <small>{tone.desc}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="t3-field t3-field-block">
          <span>预计分镜幕数</span>
          <div className="t3-count-group" role="radiogroup" aria-label="预计分镜幕数">
            {SCENE_COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={sceneCount === n}
                className={`t3-count-chip ${sceneCount === n ? 'is-active' : ''}`}
                onClick={() => onSceneCount(n)}
              >
                {n} 幕
                <small>约 {n * 6}~{n * 8} 秒</small>
              </button>
            ))}
          </div>
        </div>

        <div className="t3-plan-cta">
          <p className="t3-muted-line">AI 会按选题自动拆镜，并为每一幕推荐最合适的 3D 底座，下一步可随时更换。</p>
          <Button variant="lime" onClick={onPlan} disabled={planning || topic.trim().length < 2}>
            {planning ? <LoaderCircle size={15} className="sv-spin" /> : <Sparkles size={15} />}
            {planning ? '正在拆镜并推荐底座…' : 'AI 生成分镜脚本 →'}
          </Button>
        </div>
      </section>

      {mathCourses.length > 0 && (
        <section className="t3-card t3-course-card">
          <div className="t3-card-head">
            <h2><GraduationCap size={17} /> 小学数学 1～6 年级动画课程（同分类多底座）</h2>
            <span className="t3-course-head-side">
              <span className="t3-muted-line">点击载入整课，直达第 2 步实时播放 3D 解法动画</span>
              <Link className="t3-course-more" to="/math-showcase">查看 36 集全知识点案例馆 →</Link>
            </span>
          </div>
          <div className="t3-course-grid">
            {mathCourses.map((p) => {
              const names = presetBaseNames(p)
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`t3-course-item ${activePresetId === p.id ? 'is-active' : ''}`}
                  onClick={() => onApplyPreset(p.id)}
                >
                  <span className="t3-course-top">
                    <span className="t3-grade-badge">{p.grade || '数学'}</span>
                    <span className="t3-course-count">{p.spec.scenes.length} 幕 · {names.length} 个底座</span>
                  </span>
                  <strong>{p.name.replace(/^.+?·\s*/, '')}</strong>
                  <small>{p.summary}</small>
                  <span className="t3-course-tags">
                    {names.map((n) => <em key={n}>{n}</em>)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="t3-card">
        <div className="t3-card-head">
          <h2><LayoutTemplate size={17} /> 多场景示例模板（26 套 3D 底座）</h2>
          <div className="t3-seg-tabs" role="tablist" aria-label="场景模板分类">
            {([
              ['all', '全部'],
              ['science_lab', '理化生实验'],
              ['biz_finance', '商业财经'],
              ['general', '科技与卡通'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={presetTab === id}
                className={`t3-seg-tab ${presetTab === id ? 'is-active' : ''}`}
                onClick={() => setPresetTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="t3-preset-grid">
          {visiblePresets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`t3-preset-card ${activePresetId === p.id ? 'is-active' : ''}`}
              onClick={() => onApplyPreset(p.id)}
            >
              <strong>{p.name}</strong>
              <small>{p.summary}</small>
              <span className="t3-preset-meta">{p.spec.scenes.length} 幕 · 一键载入 →</span>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
