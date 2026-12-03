/**
 * 第 1 步 · 选题与脚本规划：只关心内容（选题/口播、表达风格、幕数），不让用户先挑底座；
 * AI 生成分镜脚本时由后端按选题自动推荐每幕底座。另提供官方示例模板一键直达第 2 步。
 */
import { LayoutTemplate, LoaderCircle, Sparkles } from 'lucide-react'
import type { ThreejsCatalog } from '../../../api/threejs'
import Button from '../../../components/ui/Button'
import { SCENE_COUNT_OPTIONS } from './threejsStudioModel'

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

      <section className="t3-card">
        <div className="t3-card-head">
          <h2><LayoutTemplate size={17} /> 直接套用官方示例模板</h2>
          <span className="t3-muted-line">载入完整剧本，直达第 2 步</span>
        </div>
        <div className="t3-preset-grid">
          {catalog.presets.map((p) => (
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
