/**
 * 第 2 步 · 分镜编辑与 3D 底座配置：
 * 顶部整片底座配置栏（整片统一用一类底座 / 一键套用推荐组合，含数学低/高年级两套），下方逐分镜卡片可独立换底座与改文案。
 * 推荐组合按钮上的底座链用 BASE_SHORT_NAMES 中文简称展示。
 */
import { ArrowRight, Layers, Plus, Wand2 } from 'lucide-react'
import type {
  ThreejsBaseMeta,
  ThreejsComboPreset,
  ThreejsSceneSpec,
  ThreejsSpec,
} from '../../../api/threejs'
import Button from '../../../components/ui/Button'
import ThreejsSceneCard from './ThreejsSceneCard'
import ThreejsSpecLintBar from './ThreejsSpecLintBar'
import { BASE_SHORT_NAMES, MAX_SCENES } from './threejsStudioModel'

interface Props {
  spec: ThreejsSpec | null
  baseMap: Record<string, ThreejsBaseMeta>
  combos: ThreejsComboPreset[]
  /** 预览窗当前定位幕 */
  activeIdx: number
  /** 最近一次套用的推荐组合 ID（高亮用） */
  activeComboId: string
  /** 规划兜底等提示文案 */
  notice: string
  canUndo: boolean
  canRedo: boolean
  undoCount: number
  onUndo: () => void
  onRedo: () => void
  onApplyFixed: (fixed: ThreejsSpec) => void
  onOpenForma: () => void
  onOpenUnifyPicker: () => void
  onApplyCombo: (combo: ThreejsComboPreset) => void
  onSceneChange: (idx: number, patch: Partial<ThreejsSceneSpec>) => void
  onSceneBase: (idx: number) => void
  onMove: (idx: number, dir: -1 | 1) => void
  onRemove: (idx: number) => void
  onPreviewScene: (idx: number) => void
  onAddScene: () => void
  onBackToTopic: () => void
  onNext: () => void
}

/** 第 2 步分镜编辑区。 */
export default function ThreejsStoryboardStep({
  spec, baseMap, combos, activeIdx, activeComboId, notice,
  canUndo, canRedo, undoCount, onUndo, onRedo, onApplyFixed, onOpenForma,
  onOpenUnifyPicker, onApplyCombo, onSceneChange, onSceneBase, onMove, onRemove,
  onPreviewScene, onAddScene, onBackToTopic, onNext,
}: Props) {
  if (!spec) {
    return (
      <section className="t3-card t3-empty">
        <p>还没有分镜脚本。先在第 1 步输入选题让 AI 拆镜，或套用一个官方示例模板。</p>
        <Button variant="outline" onClick={onBackToTopic}>返回第 1 步</Button>
      </section>
    )
  }

  const usedBases = Array.from(new Set(spec.scenes.map((sc) => sc.base)))

  return (
    <>
      {/* 整片底座配置栏 */}
      <section className="t3-card t3-unify-card">
        <div className="t3-card-head">
          <h2><span className="t3-step-num">02</span> 整片底座配置</h2>
          <span className="t3-muted-line">
            《{spec.series}》共 {spec.scenes.length} 幕 · 已用 {usedBases.length} 类底座
          </span>
        </div>
        {notice && <div className="t3-notice" role="status">{notice}</div>}
        <ThreejsSpecLintBar
          spec={spec}
          canUndo={canUndo}
          canRedo={canRedo}
          undoCount={undoCount}
          onUndo={onUndo}
          onRedo={onRedo}
          onApplyFixed={onApplyFixed}
          onJumpScene={onPreviewScene}
          onOpenForma={onOpenForma}
        />
        <div className="t3-unify-grid">
          <div className="t3-unify-block">
            <div className="t3-unify-title"><Layers size={15} /> 整片统一用一类底座</div>
            <p>先选小学数学、理化生实验、商业财经、卡通微缩风或科技信息流，再从 27 套底座里挑一个，所有分镜一键切换（每幕文案保留）。</p>
            <Button variant="outline" size="sm" onClick={onOpenUnifyPicker}>打开底座库选择</Button>
          </div>
          <div className="t3-unify-block">
            <div className="t3-unify-title"><Wand2 size={15} /> 一键套用推荐组合</div>
            <p>按顺序循环分配给各分镜，多底座混切更有节奏。</p>
            <div className="t3-combo-list">
              {combos.map((cb) => (
                <button
                  key={cb.id}
                  type="button"
                  className={`t3-combo-btn ${activeComboId === cb.id ? 'is-active' : ''}`}
                  title={cb.desc}
                  onClick={() => onApplyCombo(cb)}
                >
                  <strong>{cb.name}</strong>
                  <small>{cb.base_ids.map((id) => BASE_SHORT_NAMES[id] || baseMap[id]?.tag.split('/')[0].trim() || id).join(' → ')}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 逐分镜卡片 */}
      <section className="t3-card">
        <div className="t3-card-head">
          <h2>逐幕分镜（每幕可独立选底座）</h2>
          <button type="button" className="t3-mini-btn" onClick={onAddScene} disabled={spec.scenes.length >= MAX_SCENES}>
            <Plus size={13} /> 添加一幕
          </button>
        </div>
        <div className="t3-scene-list">
          {spec.scenes.map((sc, idx) => (
            <ThreejsSceneCard
              key={sc.id || idx}
              scene={sc}
              index={idx}
              total={spec.scenes.length}
              base={baseMap[sc.base]}
              active={activeIdx === idx}
              onChange={(patch) => onSceneChange(idx, patch)}
              onChangeBase={() => onSceneBase(idx)}
              onMove={(dir) => onMove(idx, dir)}
              onRemove={() => onRemove(idx)}
              onPreview={() => onPreviewScene(idx)}
            />
          ))}
        </div>
        <button
          type="button"
          className="t3-add-scene"
          onClick={onAddScene}
          disabled={spec.scenes.length >= MAX_SCENES}
        >
          <Plus size={15} /> {spec.scenes.length >= MAX_SCENES ? `最多 ${MAX_SCENES} 幕` : '添加一幕'}
        </button>
      </section>

      <div className="t3-step-nav">
        <Button variant="ghost" onClick={onBackToTopic}>← 返回选题</Button>
        <Button variant="lime" onClick={onNext}>
          下一步：画面风格与导出 <ArrowRight size={15} />
        </Button>
      </div>
    </>
  )
}
