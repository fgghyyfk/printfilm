/**
 * 单个分镜卡片：左侧显示当前 3D 底座 16:9 缩略图 + 名称 + 「更换底座」，
 * 右侧编辑幕标题、副标题、跳动大字 KPI、时长与旁白字幕（[[高亮词]]），并提供上移/下移/删除/预览此幕。
 */
import { ArrowDown, ArrowUp, Eye, RefreshCw, Trash2 } from 'lucide-react'
import {
  resolveThreejsUrl,
  type ThreejsBaseMeta,
  type ThreejsKpiItem,
  type ThreejsSceneSpec,
} from '../../../api/threejs'
import { SCENE_MAX_DURATION, SCENE_MIN_DURATION, subtitlesToText, textToSubtitles } from './threejsStudioModel'
import { DeAiToolbar } from '../../../components/writing/DeAiToolbar'
import ThreejsGlbControls from './ThreejsGlbControls'
import ThreejsModuleDataEditor from './ThreejsModuleDataEditor'
import ThreejsOfficeControls from './ThreejsOfficeControls'

interface Props {
  scene: ThreejsSceneSpec
  index: number
  total: number
  base?: ThreejsBaseMeta
  /** 是否为右侧预览窗当前定位的幕 */
  active: boolean
  onChange: (patch: Partial<ThreejsSceneSpec>) => void
  onChangeBase: () => void
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
  onPreview: () => void
}

/** 读取数字输入，非法时回落 0。 */
function toNumber(raw: string): number {
  const val = Number(raw)
  return Number.isFinite(val) ? val : 0
}

/** 单个分镜的可视化编辑卡片。 */
export default function ThreejsSceneCard({
  scene, index, total, base, active, onChange, onChangeBase, onMove, onRemove, onPreview,
}: Props) {
  const kpi: ThreejsKpiItem = scene.kpis?.[0] || { label: '', to: 0 }
  const extraKpis = Math.max(0, (scene.kpis?.length || 0) - 1)

  /** 只改第一个 KPI，其余指标原样保留。 */
  function patchKpi(patch: Partial<ThreejsKpiItem>) {
    const first: ThreejsKpiItem = { from: 0, ...kpi, ...patch }
    onChange({ kpis: [first, ...(scene.kpis?.slice(1) || [])] })
  }

  return (
    <article className={`t3-scene-card ${active ? 'is-active' : ''}`} aria-label={`第 ${index + 1} 幕`}>
      <div className="t3-scene-media">
        <div className="t3-scene-thumb">
          {base?.thumbnail ? (
            <img src={resolveThreejsUrl(base.thumbnail)} alt={base.name} loading="lazy" />
          ) : (
            <span className="t3-scene-thumb-empty">{scene.base}</span>
          )}
          <span className="t3-scene-index">第 {index + 1} 幕</span>
        </div>
        <div className="t3-scene-base-name" title={base?.name || scene.base}>
          {base?.name || scene.base}
        </div>
        <button type="button" className="t3-add-btn t3-scene-swap" onClick={onChangeBase}>
          <RefreshCw size={12} /> 更换底座
        </button>
      </div>

      <div className="t3-scene-fields">
        <div className="t3-scene-toolbar">
          <span className="t3-scene-step">{scene.stepLabel || `${index + 1} / ${total}`}</span>
          <div className="t3-scene-actions">
            <button type="button" className={`t3-mini-btn ${active ? 'is-on' : ''}`} onClick={onPreview}>
              <Eye size={13} /> 预览此幕
            </button>
            <button type="button" className="t3-mini-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label="上移此幕">
              <ArrowUp size={13} />
            </button>
            <button type="button" className="t3-mini-btn" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="下移此幕">
              <ArrowDown size={13} />
            </button>
            <button type="button" className="t3-mini-btn is-danger" onClick={onRemove} disabled={total <= 1} aria-label="删除此幕">
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <label className="t3-field">
          <span>幕标题</span>
          <input value={scene.title} onChange={(e) => onChange({ title: e.target.value })} placeholder="16 字以内吸睛大标题" />
        </label>
        <label className="t3-field">
          <span>副标题</span>
          <input value={scene.subtitle || ''} onChange={(e) => onChange({ subtitle: e.target.value })} placeholder="可选，18 字以内" />
        </label>

        <div className="t3-kpi-row">
          <label className="t3-field">
            <span>跳动大字 · 指标名</span>
            <input value={kpi.label} onChange={(e) => patchKpi({ label: e.target.value })} placeholder="如：能效比提升" />
          </label>
          <label className="t3-field">
            <span>目标值</span>
            <input type="number" step="0.1" value={kpi.to} onChange={(e) => patchKpi({ to: toNumber(e.target.value) })} />
          </label>
          <label className="t3-field">
            <span>单位</span>
            <input value={kpi.suffix || ''} onChange={(e) => patchKpi({ suffix: e.target.value })} placeholder="% / 倍 / km" />
          </label>
          <label className="t3-field">
            <span>时长（秒）</span>
            <input
              type="number"
              min={SCENE_MIN_DURATION}
              max={SCENE_MAX_DURATION}
              step="0.5"
              value={scene.duration}
              onChange={(e) => onChange({ duration: toNumber(e.target.value) })}
              onBlur={() => onChange({ duration: Math.max(SCENE_MIN_DURATION, Math.min(SCENE_MAX_DURATION, scene.duration || 6)) })}
            />
          </label>
        </div>
        {extraKpis > 0 && <p className="t3-field-hint">另有 {extraKpis} 个指标，可在第 3 步高级 JSON 中编辑</p>}
        {scene.base === 'glb_showcase' && <ThreejsGlbControls scene={scene} onChange={onChange} />}
        {scene.base === 'cartoon_office' && <ThreejsOfficeControls scene={scene} onChange={onChange} />}
        <ThreejsModuleDataEditor scene={scene} onChange={onChange} />

        <label className="t3-field">
          <span>旁白字幕（一行一句，用 [[关键词]] 高亮）</span>
          <textarea
            rows={2}
            value={subtitlesToText(scene.subtitles)}
            onChange={(e) => onChange({ subtitles: textToSubtitles(e.target.value, scene.subtitles) })}
            placeholder="例如：新一代封装能效比跃升[[四点八倍]]"
          />
        </label>
        <DeAiToolbar
          text={subtitlesToText(scene.subtitles)}
          mode="short_video"
          compact
          dark
          onApply={(nextText) => onChange({ subtitles: textToSubtitles(nextText, scene.subtitles) })}
        />
      </div>
    </article>
  )
}
