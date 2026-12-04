/**
 * 分镜卡片内的「3D 场景业务模块直编器」：
 * 自动识别当前底座在 scene.config 中的结构化业务模块（柱图、漏斗层、复利阶梯、商业架构层、
 * 行星轨道、电路参数、PK 阵营、Blender 精模标注、卡通路标/站点、时间轴/星系等），
 * 支持直接修改文字/数值/颜色，以及一键新增或删除条目，右侧 3D 画面同步更新。
 */
import { useState } from 'react'
import { ChevronDown, ChevronRight, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
import type { ThreejsSceneSpec } from '../../../api/threejs'

interface Props {
  scene: ThreejsSceneSpec
  onChange: (patch: Partial<ThreejsSceneSpec>) => void
}

type FieldKind = 'text' | 'number' | 'color'

interface FieldDef {
  key: string
  label: string
  kind: FieldKind
  placeholder?: string
}

interface ArraySchema {
  configKey: string
  title: string
  fields: FieldDef[]
  makeNew: (count: number) => Record<string, unknown>
}

const ARRAY_SCHEMAS: Array<{ match: (cfg: Record<string, unknown>, base: string) => boolean; schema: ArraySchema }> = [
  {
    match: (c, b) => b === 'knowledge_charts' || Array.isArray(c.bars),
    schema: {
      configKey: 'bars',
      title: '3D 数据柱条目',
      fields: [
        { key: 'label', label: '标签', kind: 'text', placeholder: '2026' },
        { key: 'value', label: '数值', kind: 'number' },
        { key: 'suffix', label: '单位', kind: 'text', placeholder: 'x / %' },
      ],
      makeNew: (n) => ({ label: `项 ${n + 1}`, value: 60, suffix: '' }),
    },
  },
  {
    match: (c, b) => b === 'biz_funnel_flow' || Array.isArray(c.stages),
    schema: {
      configKey: 'stages',
      title: '转化漏斗层级',
      fields: [
        { key: 'label', label: '层级名', kind: 'text' },
        { key: 'value', label: '规模', kind: 'text' },
        { key: 'rate', label: '转化率', kind: 'text' },
        { key: 'color', label: '颜色', kind: 'color' },
        { key: 'desc', label: '说明', kind: 'text' },
      ],
      makeNew: (n) => ({ label: `阶段 ${n + 1}`, value: '1万', rate: '20%', color: '#38bdf8', desc: '关键转化动作' }),
    },
  },
  {
    match: (c, b) => b === 'biz_compound_tower' || Array.isArray(c.steps),
    schema: {
      configKey: 'steps',
      title: '复利阶梯节点',
      fields: [
        { key: 'year', label: '时间', kind: 'text' },
        { key: 'value', label: '资产值', kind: 'number' },
        { key: 'unit', label: '单位', kind: 'text' },
      ],
      makeNew: (n) => ({ year: `第${n + 1}年`, value: 120, unit: '万' }),
    },
  },
  {
    match: (c, b) => b === 'biz_supply_hub' || Array.isArray(c.layers),
    schema: {
      configKey: 'layers',
      title: '商业分层架构',
      fields: [
        { key: 'title', label: '层名称', kind: 'text' },
        { key: 'metric', label: '核心指标', kind: 'text' },
        { key: 'color', label: '颜色', kind: 'color' },
        { key: 'desc', label: '说明', kind: 'text' },
      ],
      makeNew: (n) => ({ title: `架构层 ${n + 1}`, metric: '协同增效', desc: '核心能力支撑', color: '#38bdf8' }),
    },
  },
  {
    match: (c, b) => b === 'sci_solar_orrery' || Array.isArray(c.planets),
    schema: {
      configKey: 'planets',
      title: '天体轨道行星',
      fields: [
        { key: 'name', label: '天体名', kind: 'text' },
        { key: 'metric', label: '周期', kind: 'text' },
        { key: 'speed', label: '速度', kind: 'number' },
        { key: 'color', label: '颜色', kind: 'color' },
        { key: 'desc', label: '说明', kind: 'text' },
      ],
      makeNew: (n) => ({ name: `行星 ${n + 1}`, radius: 0.22, orbit: 2.4 + n * 0.4, speed: 0.8, color: '#38bdf8', metric: '1 年', desc: '轨道演示天体' }),
    },
  },
  {
    match: (c, b) => b === 'glb_showcase' || Array.isArray(c.annotations),
    schema: {
      configKey: 'annotations',
      title: 'Blender 精模 3D 标注',
      fields: [
        { key: 'title', label: '标题', kind: 'text' },
        { key: 'metric', label: '亮点指标', kind: 'text' },
        { key: 'color', label: '颜色', kind: 'color' },
        { key: 'desc', label: '说明', kind: 'text' },
      ],
      makeNew: (n) => ({ title: `卖点标注 ${n + 1}`, metric: '核心工艺', desc: '点击修改结构亮点', color: '#22d3ee' }),
    },
  },
  {
    match: (c, b) => b === 'stage_pk' || b === 'cartoon_versus' || Array.isArray(c.contenders),
    schema: {
      configKey: 'contenders',
      title: 'PK 对比阵营',
      fields: [
        { key: 'name', label: '阵营名', kind: 'text' },
        { key: 'tag', label: '标签', kind: 'text' },
        { key: 'score', label: '分数', kind: 'number' },
        { key: 'color', label: '颜色', kind: 'color' },
      ],
      makeNew: (n) => ({ name: `方案 ${n + 1}`, tag: 'NEW', score: 85, unit: '分', color: '#22d3ee', perks: ['表现稳定'] }),
    },
  },
  {
    match: (c) => Array.isArray(c.landmarks) || Array.isArray(c.stops) || Array.isArray(c.blocks) || Array.isArray(c.milestones) || Array.isArray(c.stations) || Array.isArray(c.nodes),
    schema: {
      configKey: '__dynamic__',
      title: '场景节点模块',
      fields: [
        { key: 'title', label: '名称', kind: 'text' },
        { key: 'metric', label: '指标', kind: 'text' },
        { key: 'color', label: '颜色', kind: 'color' },
        { key: 'desc', label: '说明', kind: 'text' },
      ],
      makeNew: (n) => ({ title: `节点 ${n + 1}`, metric: '高亮', desc: '核心步骤说明', color: '#38bdf8' }),
    },
  },
]

const DYNAMIC_KEYS = ['landmarks', 'stops', 'blocks', 'milestones', 'stations', 'nodes'] as const

/** 自动匹配当前幕可编辑的业务数组 Schema。 */
function resolveArraySchema(scene: ThreejsSceneSpec): { key: string; schema: ArraySchema } | null {
  const cfg = (scene.config || {}) as Record<string, unknown>
  for (const item of ARRAY_SCHEMAS) {
    if (!item.match(cfg, scene.base)) continue
    if (item.schema.configKey === '__dynamic__') {
      const foundKey = DYNAMIC_KEYS.find((k) => Array.isArray(cfg[k]))
      if (!foundKey) return null
      return { key: foundKey, schema: { ...item.schema, configKey: foundKey } }
    }
    return { key: item.schema.configKey, schema: item.schema }
  }
  return null
}

/** 单个分镜内嵌的 3D 业务模块可视化编辑器。 */
export default function ThreejsModuleDataEditor({ scene, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const cfg = (scene.config || {}) as Record<string, unknown>
  const matched = resolveArraySchema(scene)
  const isCircuit = scene.base === 'sci_circuit_lab'
  const isMolecule = scene.base === 'sci_molecule_bond'
  const isOptics = scene.base === 'sci_optics_prism'
  const isRadar = scene.base === 'biz_radar_matrix' && Array.isArray(cfg.axes)

  if (!matched && !isCircuit && !isMolecule && !isOptics && !isRadar) return null

  const rows = matched && Array.isArray(cfg[matched.key])
    ? (cfg[matched.key] as Array<Record<string, unknown>>)
    : []

  const patchCfg = (patch: Record<string, unknown>) => {
    onChange({ config: { ...scene.config, ...patch } })
  }

  function updateRow(idx: number, key: string, value: unknown) {
    if (!matched) return
    const next = rows.map((row, i) => (i === idx ? { ...row, [key]: value } : row))
    patchCfg({ [matched.key]: next })
  }

  function addRow() {
    if (!matched) return
    patchCfg({ [matched.key]: [...rows, matched.schema.makeNew(rows.length)] })
  }

  function removeRow(idx: number) {
    if (!matched || rows.length <= 1) return
    patchCfg({ [matched.key]: rows.filter((_, i) => i !== idx) })
  }

  const summary = matched
    ? `${matched.schema.title}（${rows.length} 项）`
    : isCircuit
      ? '电路参数（电压 / 电阻 / 串并联）'
      : isMolecule
        ? '化学方程式与能量标注'
        : isOptics
          ? '光学色散入射与光谱标注'
          : '六维雷达维度与双方案分数'

  return (
    <div className="t3-mod-box">
      <button type="button" className="t3-mod-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span><SlidersHorizontal size={13} /> 3D 业务模块直编：{summary}</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>

      {open && (
        <div className="t3-mod-body">
          {/* 标量物理/化学参数编辑器 */}
          {isCircuit && (
            <div className="t3-ins-grid2">
              <label className="t3-field">
                <span>电源电压 (V)</span>
                <input type="number" value={Number(cfg.voltage ?? 12)} onChange={(e) => patchCfg({ voltage: Number(e.target.value) || 1 })} />
              </label>
              <label className="t3-field">
                <span>负载电阻 (Ω)</span>
                <input type="number" value={Number(cfg.resistance ?? 4)} onChange={(e) => patchCfg({ resistance: Math.max(0.5, Number(e.target.value) || 1) })} />
              </label>
              <label className="t3-field">
                <span>连接方式</span>
                <select value={String(cfg.mode || 'series')} onChange={(e) => patchCfg({ mode: e.target.value })}>
                  <option value="series">串联电路</option>
                  <option value="parallel">并联电路</option>
                </select>
              </label>
              <label className="t3-field">
                <span>公式展示</span>
                <input value={String(cfg.formula || '')} onChange={(e) => patchCfg({ formula: e.target.value })} />
              </label>
            </div>
          )}

          {isMolecule && (
            <div className="t3-ins-grid2">
              <label className="t3-field">
                <span>化学方程式</span>
                <input value={String(cfg.equation || '')} onChange={(e) => patchCfg({ equation: e.target.value })} />
              </label>
              <label className="t3-field">
                <span>能量说明</span>
                <input value={String(cfg.energyLabel || '')} onChange={(e) => patchCfg({ energyLabel: e.target.value })} />
              </label>
            </div>
          )}

          {isOptics && (
            <div className="t3-ins-grid2">
              <label className="t3-field">
                <span>入射光标注</span>
                <input value={String(cfg.incidentLabel || '')} onChange={(e) => patchCfg({ incidentLabel: e.target.value })} />
              </label>
              <label className="t3-field">
                <span>色散光谱标注</span>
                <input value={String(cfg.focalLabel || '')} onChange={(e) => patchCfg({ focalLabel: e.target.value })} />
              </label>
            </div>
          )}

          {isRadar && (
            <RadarQuickEditor cfg={cfg} patchCfg={patchCfg} />
          )}

          {/* 通用结构化列表模块编辑器 */}
          {matched && (
            <>
              <div className="t3-mod-list">
                {rows.map((row, idx) => (
                  <div key={idx} className="t3-mod-row">
                    <span className="t3-mod-idx">#{idx + 1}</span>
                    <div className="t3-mod-fields">
                      {matched.schema.fields.map((f) => (
                        <label key={f.key} className={`t3-mod-field ${f.kind === 'color' ? 'is-color' : ''}`}>
                          <span>{f.label}</span>
                          {f.kind === 'color' ? (
                            <input
                              type="color"
                              value={String(row[f.key] || '#38bdf8')}
                              onChange={(e) => updateRow(idx, f.key, e.target.value)}
                            />
                          ) : f.kind === 'number' ? (
                            <input
                              type="number"
                              step="0.1"
                              value={Number(row[f.key] ?? 0)}
                              onChange={(e) => updateRow(idx, f.key, Number(e.target.value) || 0)}
                            />
                          ) : (
                            <input
                              value={String(row[f.key] ?? '')}
                              placeholder={f.placeholder}
                              onChange={(e) => updateRow(idx, f.key, e.target.value)}
                            />
                          )}
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="t3-mini-btn is-danger"
                      disabled={rows.length <= 1}
                      onClick={() => removeRow(idx)}
                      aria-label="删除此模块"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" className="t3-mini-btn" onClick={addRow}>
                <Plus size={12} /> 新增一条{matched.schema.title}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** 六维雷达图快速编辑器。 */
function RadarQuickEditor({
  cfg,
  patchCfg,
}: {
  cfg: Record<string, unknown>
  patchCfg: (patch: Record<string, unknown>) => void
}) {
  const axes = (cfg.axes as string[]) || []
  const sA = (cfg.seriesA as { name: string; color: string; values: number[] }) || { name: '方案 A', color: '#22d3ee', values: [] }
  const sB = (cfg.seriesB as { name: string; color: string; values: number[] }) || { name: '方案 B', color: '#f97316', values: [] }

  return (
    <div className="t3-mod-list">
      <div className="t3-ins-grid2">
        <label className="t3-field">
          <span>方案 A 名称</span>
          <input value={sA.name} onChange={(e) => patchCfg({ seriesA: { ...sA, name: e.target.value } })} />
        </label>
        <label className="t3-field">
          <span>方案 B 名称</span>
          <input value={sB.name} onChange={(e) => patchCfg({ seriesB: { ...sB, name: e.target.value } })} />
        </label>
      </div>
      {axes.map((ax, i) => (
        <div key={i} className="t3-mod-row">
          <span className="t3-mod-idx">轴{i + 1}</span>
          <div className="t3-mod-fields">
            <label className="t3-mod-field">
              <span>维度</span>
              <input
                value={ax}
                onChange={(e) => patchCfg({ axes: axes.map((x, idx) => (idx === i ? e.target.value : x)) })}
              />
            </label>
            <label className="t3-mod-field">
              <span>{sA.name}</span>
              <input
                type="number"
                min={0}
                max={100}
                value={sA.values?.[i] ?? 80}
                onChange={(e) =>
                  patchCfg({
                    seriesA: { ...sA, values: axes.map((_, idx) => (idx === i ? Number(e.target.value) || 0 : sA.values?.[idx] ?? 80)) },
                  })
                }
              />
            </label>
            <label className="t3-mod-field">
              <span>{sB.name}</span>
              <input
                type="number"
                min={0}
                max={100}
                value={sB.values?.[i] ?? 65}
                onChange={(e) =>
                  patchCfg({
                    seriesB: { ...sB, values: axes.map((_, idx) => (idx === i ? Number(e.target.value) || 0 : sB.values?.[idx] ?? 65)) },
                  })
                }
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  )
}
