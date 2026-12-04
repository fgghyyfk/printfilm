/**
 * 3D 舞台直点属性检查器（嵌在右侧实时 3D 预览窗下方）：
 * - 始终提供「3D 部件速选」下拉与「复位视角」按钮，提示用户可在画面中悬停、点选或 360° 拖拽
 * - 选中 3D 部件：实时改色、显示/隐藏、金属度/粗糙度/自发光、缩放比例与 X/Y/Z 位置偏移（60fps 零闪烁 + 导出 MP4 生效）
 * - 选中 HUD 模块（标题 / 副标题 / KPI / 字幕 / 标注）：就地直改文案与数值，或一键定位到分镜编辑区
 */
import { Eye, EyeOff, Focus, Layers, Plus, RotateCcw, SlidersHorizontal, Trash2, X } from 'lucide-react'
import type { ThreejsKpiItem, ThreejsSceneSpec } from '../../../api/threejs'
import type { PartOverridePatch, ScenePartInfo, ThreejsPreviewState } from './useThreejsPreview'
import { subtitlesToText, textToSubtitles } from './threejsStudioModel'

const QUICK_COLORS = ['#22d3ee', '#facc15', '#f97316', '#10b981', '#a855f7', '#f43f5e', '#f8fafc']

interface Props {
  preview: ThreejsPreviewState
  scene: ThreejsSceneSpec | null
  sceneIdx: number
  /** 更新当前幕字段（标题、KPI、字幕或 config） */
  onScenePatch?: (sceneIdx: number, patch: Partial<ThreejsSceneSpec>) => void
  /** 跳转到第 2 步分镜精细编辑 */
  onJumpToEdit?: () => void
}

/** 3D 部件与 HUD 模块直点检查器。 */
export default function ThreejsPartInspector({
  preview,
  scene,
  sceneIdx,
  onScenePatch,
  onJumpToEdit,
}: Props) {
  const { selection, parts, cameraOrbited, selectPart, resetCamera, patchPartLive, resetPartLive } = preview
  const sampling = Boolean(preview.sampleBase)
  const canEdit = Boolean(scene && onScenePatch && !sampling)

  /** 实时下发到 WebGL 画面，同时写回 scene.config.partOverrides 供导出 MP4 生效。 */
  function updatePart(partId: string, patch: PartOverridePatch) {
    if (!scene || !onScenePatch) return
    patchPartLive(sceneIdx, partId, patch)
    const prevOverrides = (scene.config?.partOverrides as Record<string, PartOverridePatch> | undefined) || {}
    onScenePatch(sceneIdx, {
      config: {
        ...scene.config,
        partOverrides: {
          ...prevOverrides,
          [partId]: { ...(prevOverrides[partId] || {}), ...patch },
        },
      },
    })
  }

  /** 还原单个或全部 3D 部件覆写。 */
  function resetPart(partId: string) {
    if (!scene || !onScenePatch) return
    resetPartLive(sceneIdx, partId)
    const prevOverrides = { ...((scene.config?.partOverrides as Record<string, PartOverridePatch> | undefined) || {}) }
    if (partId === '*') {
      const nextCfg = { ...scene.config }
      delete nextCfg.partOverrides
      onScenePatch(sceneIdx, { config: nextCfg })
      return
    }
    delete prevOverrides[partId]
    onScenePatch(sceneIdx, { config: { ...scene.config, partOverrides: prevOverrides } })
  }

  const selectedPart: ScenePartInfo | null =
    selection?.target === 'part'
      ? parts.find((p) => p.partId === selection.partId) || selection.current || null
      : null

  const overrideCount = Object.keys(
    (scene?.config?.partOverrides as Record<string, unknown> | undefined) || {},
  ).length

  return (
    <div className="t3-ins-wrap">
      <div className="t3-ins-bar">
        <span className="t3-ins-hint">
          <Focus size={13} /> 点击 3D 部件或文字直编 · 拖拽 360° 旋转 · 滚轮缩放
        </span>
        <div className="t3-ins-bar-actions">
          {cameraOrbited && (
            <button type="button" className="t3-mini-btn" onClick={resetCamera} title="恢复脚本原生运镜">
              <RotateCcw size={12} /> 复位视角
            </button>
          )}
          {parts.length > 0 && (
            <label className="t3-ins-part-select">
              <Layers size={12} aria-hidden />
              <select
                aria-label="选择 3D 部件"
                value={selection?.target === 'part' ? selection.partId || '' : ''}
                onChange={(e) => selectPart(e.target.value || null)}
              >
                <option value="">3D 部件 ({parts.length})</option>
                {parts.map((p) => (
                  <option key={p.partId} value={p.partId}>
                    {p.visible ? '' : '[隐藏] '}
                    {p.partLabel}
                    {p.hasOverride ? ' *' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {/* 选中了某个 3D 部件 */}
      {selectedPart && (
        <div className="t3-ins-panel">
          <div className="t3-ins-head">
            <strong><SlidersHorizontal size={13} /> {selectedPart.partLabel}</strong>
            <div className="t3-ins-head-btns">
              {canEdit && (
                <button
                  type="button"
                  className="t3-mini-btn"
                  onClick={() => updatePart(selectedPart.partId, { visible: !selectedPart.visible })}
                  title={selectedPart.visible ? '隐藏此部件' : '显示此部件'}
                >
                  {selectedPart.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                  {selectedPart.visible ? '可见' : '已隐藏'}
                </button>
              )}
              <button type="button" className="t3-mini-btn" onClick={() => selectPart(null)} aria-label="取消选中">
                <X size={12} />
              </button>
            </div>
          </div>

          {!canEdit ? (
            <p className="t3-ins-readonly">试看模式仅支持 360° 检视；退出试看后可直接修改并导出 MP4。</p>
          ) : (
            <>
              <div className="t3-ins-color-row">
                <span className="t3-ins-lbl">颜色</span>
                <input
                  type="color"
                  className="t3-ins-color-input"
                  value={selectedPart.color}
                  onChange={(e) => updatePart(selectedPart.partId, { color: e.target.value })}
                  aria-label="部件颜色"
                />
                <div className="t3-ins-swatches">
                  {QUICK_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className={`t3-ins-swatch ${selectedPart.color.toLowerCase() === hex ? 'is-on' : ''}`}
                      style={{ background: hex }}
                      aria-label={`设为 ${hex}`}
                      onClick={() => updatePart(selectedPart.partId, { color: hex })}
                    />
                  ))}
                </div>
              </div>

              <div className="t3-ins-sliders">
                <label className="t3-ins-slider">
                  <span>缩放 <em>{selectedPart.scale.toFixed(2)}×</em></span>
                  <input
                    type="range"
                    min={0.2}
                    max={2.4}
                    step={0.05}
                    value={selectedPart.scale}
                    onChange={(e) => updatePart(selectedPart.partId, { scale: Number(e.target.value) })}
                  />
                </label>
                <label className="t3-ins-slider">
                  <span>金属度 <em>{Math.round(selectedPart.metalness * 100)}%</em></span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={selectedPart.metalness}
                    onChange={(e) => updatePart(selectedPart.partId, { metalness: Number(e.target.value) })}
                  />
                </label>
                <label className="t3-ins-slider">
                  <span>粗糙度 <em>{Math.round(selectedPart.roughness * 100)}%</em></span>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={selectedPart.roughness}
                    onChange={(e) => updatePart(selectedPart.partId, { roughness: Number(e.target.value) })}
                  />
                </label>
                <label className="t3-ins-slider">
                  <span>自发光 <em>{selectedPart.emissiveIntensity.toFixed(1)}</em></span>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={selectedPart.emissiveIntensity}
                    onChange={(e) => updatePart(selectedPart.partId, { emissiveIntensity: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className="t3-ins-xyz">
                {(['offsetX', 'offsetY', 'offsetZ'] as const).map((axis, i) => (
                  <label key={axis} className="t3-ins-slider">
                    <span>{['左右 X', '上下 Y', '前后 Z'][i]} <em>{selectedPart[axis].toFixed(2)}</em></span>
                    <input
                      type="range"
                      min={-1.8}
                      max={1.8}
                      step={0.05}
                      value={selectedPart[axis]}
                      onChange={(e) => updatePart(selectedPart.partId, { [axis]: Number(e.target.value) })}
                    />
                  </label>
                ))}
              </div>

              <div className="t3-ins-footer">
                <button type="button" className="t3-mini-btn" onClick={() => resetPart(selectedPart.partId)}>
                  <RotateCcw size={12} /> 还原此部件
                </button>
                {overrideCount > 0 && (
                  <button type="button" className="t3-mini-btn is-danger" onClick={() => resetPart('*')}>
                    还原全部 ({overrideCount})
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* 选中了 HUD 标题 / 副标题 / KPI / 字幕 / 标注卡 */}
      {selection && selection.target !== 'part' && canEdit && scene && onScenePatch && (
        <HudQuickEditor
          target={selection.target}
          index={selection.index || 0}
          scene={scene}
          onPatch={(patch) => onScenePatch(sceneIdx, patch)}
          onClose={() => preview.setSelection(null)}
          onJumpToEdit={onJumpToEdit}
        />
      )}
    </div>
  )
}

/** 点击 HUD 文案/数字/标注后在预览下方弹出的即时编辑卡片。 */
function HudQuickEditor({
  target,
  index,
  scene,
  onPatch,
  onClose,
  onJumpToEdit,
}: {
  target: 'title' | 'subtitle' | 'caption' | 'kpi' | 'callout'
  index: number
  scene: ThreejsSceneSpec
  onPatch: (patch: Partial<ThreejsSceneSpec>) => void
  onClose: () => void
  onJumpToEdit?: () => void
}) {
  const kpis = scene.kpis || []
  const kpi: ThreejsKpiItem = kpis[index] || kpis[0] || { label: '', to: 0 }

  function updateKpi(patch: Partial<ThreejsKpiItem>) {
    const next = [...kpis]
    const safeIdx = index < next.length ? index : 0
    next[safeIdx] = { from: 0, ...kpi, ...patch }
    onPatch({ kpis: next })
  }

  function addKpi() {
    onPatch({ kpis: [...kpis, { label: '新增指标', from: 0, to: 100, suffix: '%', badge: '亮点' }] })
  }

  function removeKpi() {
    if (kpis.length <= 1) return
    onPatch({ kpis: kpis.filter((_, i) => i !== index) })
    onClose()
  }

  return (
    <div className="t3-ins-panel">
      <div className="t3-ins-head">
        <strong>
          {target === 'title' && '直编 · 幕标题与副标题'}
          {target === 'subtitle' && '直编 · 幕副标题'}
          {target === 'caption' && '直编 · 旁白高亮字幕'}
          {target === 'kpi' && `直编 · KPI 大字指标 #${index + 1}`}
          {target === 'callout' && `直编 · 3D 标注模块 #${index + 1}`}
        </strong>
        <button type="button" className="t3-mini-btn" onClick={onClose} aria-label="关闭"><X size={12} /></button>
      </div>

      {(target === 'title' || target === 'subtitle') && (
        <div className="t3-ins-stack">
          <label className="t3-field">
            <span>幕标题</span>
            <input value={scene.title} onChange={(e) => onPatch({ title: e.target.value })} />
          </label>
          <label className="t3-field">
            <span>副标题</span>
            <input value={scene.subtitle || ''} onChange={(e) => onPatch({ subtitle: e.target.value })} />
          </label>
        </div>
      )}

      {target === 'caption' && (
        <label className="t3-field">
          <span>旁白字幕（用 [[关键词]] 高亮）</span>
          <textarea
            rows={2}
            value={subtitlesToText(scene.subtitles)}
            onChange={(e) => onPatch({ subtitles: textToSubtitles(e.target.value, scene.subtitles) })}
          />
        </label>
      )}

      {target === 'kpi' && (
        <div className="t3-ins-stack">
          <div className="t3-ins-grid2">
            <label className="t3-field">
              <span>指标名</span>
              <input value={kpi.label} onChange={(e) => updateKpi({ label: e.target.value })} />
            </label>
            <label className="t3-field">
              <span>目标数值</span>
              <input type="number" step="0.1" value={kpi.to} onChange={(e) => updateKpi({ to: Number(e.target.value) || 0 })} />
            </label>
            <label className="t3-field">
              <span>单位后缀</span>
              <input value={kpi.suffix || ''} onChange={(e) => updateKpi({ suffix: e.target.value })} />
            </label>
            <label className="t3-field">
              <span>角标</span>
              <input value={kpi.badge || ''} onChange={(e) => updateKpi({ badge: e.target.value })} />
            </label>
          </div>
          <div className="t3-ins-footer">
            <button type="button" className="t3-mini-btn" onClick={addKpi}><Plus size={12} /> 新增指标</button>
            {kpis.length > 1 && (
              <button type="button" className="t3-mini-btn is-danger" onClick={removeKpi}><Trash2 size={12} /> 删除此项</button>
            )}
          </div>
        </div>
      )}

      {target === 'callout' && (
        <div className="t3-ins-stack">
          <p className="t3-ins-readonly">
            3D 场景内的结构化数据模块（漏斗层、柱图、行星、架构层、精模标注等）可在左侧分镜卡片的「3D 场景业务模块编辑」中逐条修改或增删。
          </p>
          {onJumpToEdit && (
            <button type="button" className="t3-mini-btn is-on" onClick={onJumpToEdit}>
              定位到分镜模块编辑区 →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
