/**
 * 18 底座可视化选择弹窗（居中宽屏大弹窗）：
 * Step A 先选底座类型（小学数学动画解法 / 卡通微缩风 / 科技信息流 / 全部）→
 * Step B 再选底座（仅科技与全部可按二级分类细分，数学与卡通类型不显示无关二级分类）。
 * 左侧 2 列 16:9 封面大卡片，右侧弹窗内嵌实时 3D 试看（studio.html?preview=1 等比缩放 iframe），
 * 底部「确认选用当前底座」。整片统一与单幕更换共用本组件，由 title/currentBaseId 区分语义。
 */
import { useEffect, useMemo, useState } from 'react'
import { Box, Check, Cpu, Eye, FlaskConical, GraduationCap, Layers, Play, RotateCcw, Sparkles, TrendingUp, X } from 'lucide-react'
import {
  resolveThreejsUrl,
  type ThreejsBaseCategory,
  type ThreejsBaseId,
  type ThreejsBaseMeta,
  type ThreejsStyleGroup,
  type ThreejsStyleGroupId,
} from '../../../api/threejs'
import type { StudioAspect } from './threejsStudioModel'
import { useBasePickerPreview } from './useBasePickerPreview'
import './threejsBasePicker.css'

/** Step A 取值：三种风格类型或全部 */
type GroupFilter = ThreejsStyleGroupId | 'all'

/** Step A 风格类型展示顺序 */
const GROUP_ORDER: ThreejsStyleGroupId[] = ['math_edu', 'science_lab', 'biz_finance', 'cartoon', 'tech']

/** 封面角标上的风格类型短名 */
const GROUP_CHIP: Record<ThreejsStyleGroupId, string> = {
  math_edu: '小学数学',
  science_lab: '理化生实验',
  biz_finance: '商业财经',
  cartoon: '卡通微缩风',
  tech: '科技信息流',
}

interface Props {
  open: boolean
  /** 弹窗标题，如「整片统一底座」「更换第 2 幕底座」 */
  title: string
  /** 标题下的说明文字 */
  hint: string
  bases: ThreejsBaseMeta[]
  categories: ThreejsBaseCategory[]
  /** 一级风格类型目录（旧后端缺省时按内置文案兜底） */
  styleGroups?: ThreejsStyleGroup[]
  /** 当前已选底座（单幕更换时高亮、默认试看） */
  currentBaseId?: ThreejsBaseId | null
  /** studio.html 地址（不含 query） */
  studioUrl: string
  aspect: StudioAspect
  fps: number
  onPick: (base: ThreejsBaseMeta) => void
  onClose: () => void
}

/** 旧目录缺少 style_groups 时的兜底文案 */
const FALLBACK_GROUPS: ThreejsStyleGroup[] = [
  { id: 'math_edu', name: '小学数学动画解法', badge: '1~6年级 / 3D演练', desc: '十格阵、乘法方阵、线段图、分数切分、几何割补与天平方程' },
  { id: 'science_lab', name: '理化生科学实验', badge: '物理 / 化学 / 天文', desc: '电路通电、天体轨道、分子断键重组与三棱镜色散' },
  { id: 'biz_finance', name: '商业财经增长', badge: '漏斗 / 复利 / 雷达', desc: '流量漏斗、复利阶梯、六维雷达与商业架构闭环' },
  { id: 'cartoon', name: '卡通微缩风', badge: 'Q版 / 绘本 / 粘土', desc: '明亮亲和、故事感强，适合生活科普、亲子自然与日常避坑' },
  { id: 'tech', name: '科技信息流', badge: '数据 / 工业 / 拆解', desc: '硬核高级、数据可视化强，适合芯片医药、产品溯源与测评' },
]

/** 底座所属风格类型（未知或缺省视为科技信息流）。 */
const groupOf = (b: ThreejsBaseMeta): ThreejsStyleGroupId =>
  b.style_group === 'math_edu' ||
  b.style_group === 'science_lab' ||
  b.style_group === 'biz_finance' ||
  b.style_group === 'cartoon'
    ? b.style_group
    : 'tech'

/** 18 底座「先选类型 → 再选底座」+ 内嵌实时 3D 试看弹窗。 */
export default function ThreejsBasePickerModal({
  open, title, hint, bases, categories, styleGroups, currentBaseId, studioUrl, aspect, fps, onPick, onClose,
}: Props) {
  const groups = styleGroups?.length ? styleGroups : FALLBACK_GROUPS
  const currentBase = useMemo(() => bases.find((b) => b.id === currentBaseId) || null, [bases, currentBaseId])

  /* 两级筛选、试看中的底座与封面加载失败记录 */
  const [group, setGroup] = useState<GroupFilter>('all')
  const [category, setCategory] = useState('all')
  const [previewId, setPreviewId] = useState<ThreejsBaseId | null>(null)
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({})

  /* 每次打开：类型定位到当前底座所属类型，试看默认当前底座（无则首个） */
  const [openedFor, setOpenedFor] = useState<string | null>(null)
  const openKey = open ? `${currentBaseId || ''}` : null
  if (openKey !== openedFor) {
    setOpenedFor(openKey)
    if (open) {
      setGroup(currentBase ? groupOf(currentBase) : 'all')
      setCategory('all')
      setPreviewId(currentBase?.id || bases[0]?.id || null)
    }
  }

  /* Esc 关闭 */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const groupCounts = useMemo(() => {
    const counts: Record<GroupFilter, number> = {
      all: bases.length, math_edu: 0, science_lab: 0, biz_finance: 0, cartoon: 0, tech: 0,
    }
    for (const b of bases) counts[groupOf(b)] += 1
    return counts
  }, [bases])

  /* 二级分类（数据/结构/流程）只对科技信息流与全部有意义 */
  const showSubTabs = group === 'tech' || group === 'all'
  const filtered = useMemo(
    () => bases.filter((b) => (group === 'all' || groupOf(b) === group) && (!showSubTabs || category === 'all' || b.category === category)),
    [bases, group, category, showSubTabs],
  )

  const previewBase = bases.find((b) => b.id === previewId) || currentBase || bases[0] || null
  const pv = useBasePickerPreview({ open, base: previewBase, aspect, fps })

  if (!open) return null

  const iframeSrc = studioUrl ? `${studioUrl}?preview=1` : ''
  const groupMeta = (id: ThreejsStyleGroupId) => groups.find((g) => g.id === id)
  const tabs: Array<{ id: GroupFilter; name: string; badge: string; desc: string }> = [
    ...GROUP_ORDER.map((id) => {
      const g = groupMeta(id) ?? FALLBACK_GROUPS.find((f) => f.id === id) ?? FALLBACK_GROUPS[0]
      return { id, name: g.name, badge: g.badge, desc: g.desc }
    }),
    { id: 'all', name: '全部底座', badge: '五大场景全览', desc: '数学、理化生、商业财经、卡通与科技全部自由混搭' },
  ]
  const tabIcon = {
    math_edu: GraduationCap,
    science_lab: FlaskConical,
    biz_finance: TrendingUp,
    cartoon: Sparkles,
    tech: Cpu,
    all: Layers,
  } as const

  /** 切换一级风格类型（二级分类重置为全部）。 */
  function pickGroup(next: GroupFilter) {
    setGroup(next)
    setCategory('all')
  }

  return (
    <>
      <div className="t3-picker-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="t3-picker" role="dialog" aria-modal="true" aria-label={title}>
        <div className="t3-picker-head">
          <div>
            <h3>{title}</h3>
            <p>{hint}</p>
          </div>
          <button type="button" className="t3-icon-btn" onClick={onClose} aria-label="关闭底座选择">
            <X size={18} />
          </button>
        </div>

        <div className="t3-pk-step-label">Step A · 选择底座类型</div>
        <div className="t3-pk-groups" role="tablist" aria-label="底座风格类型">
          {tabs.map((tab) => {
            const Icon = tabIcon[tab.id]
            const on = group === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={`t3-pk-group is-${tab.id} ${on ? 'is-active' : ''}`}
                onClick={() => pickGroup(tab.id)}
              >
                <span className="t3-pk-group-icon"><Icon size={20} /></span>
                <span className="t3-pk-group-text">
                  <strong>{tab.name}<em>（{groupCounts[tab.id]} 套）</em></strong>
                  <span className="t3-pk-group-badge">{tab.badge}</span>
                  <small>{tab.desc}</small>
                </span>
              </button>
            )
          })}
        </div>

        <div className="t3-pk-main">
          <div className="t3-pk-list">
            <div className="t3-pk-list-head">
              <span className="t3-pk-step-label is-inline">Step B · 选择底座</span>
              {showSubTabs && (
                <div className="t3-seg-tabs t3-pk-subtabs" role="tablist" aria-label="底座二级分类">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={category === cat.id}
                      className={`t3-seg-tab ${category === cat.id ? 'is-active' : ''}`}
                      onClick={() => setCategory(cat.id)}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <p className="t3-pk-empty">该分类下暂无底座，换个分类看看。</p>
            ) : (
              <div className="t3-pk-grid">
                {filtered.map((b) => {
                  const isCurrent = currentBaseId === b.id
                  const isPreviewing = previewBase?.id === b.id
                  const bg = groupOf(b)
                  const thumbOk = Boolean(b.thumbnail) && !brokenThumbs[b.id]
                  return (
                    <div key={b.id} className={`t3-pk-card ${isCurrent ? 'is-selected' : ''} ${isPreviewing ? 'is-previewing' : ''}`}>
                      <div className={`t3-pk-thumb is-${bg}`}>
                        {thumbOk ? (
                          <img
                            src={resolveThreejsUrl(b.thumbnail)}
                            alt={b.name}
                            loading="lazy"
                            onError={() => setBrokenThumbs((prev) => ({ ...prev, [b.id]: true }))}
                          />
                        ) : (
                          <span className="t3-pk-thumb-fallback"><Box size={28} />{b.name.split('/')[0].trim()}</span>
                        )}
                        <span className={`t3-pk-chip is-${bg}`}>{GROUP_CHIP[bg]}</span>
                        {isCurrent && <span className="t3-pk-current"><Check size={11} /> 当前底座</span>}
                        {isPreviewing && <span className="t3-pk-live"><Play size={10} /> 试看中</span>}
                      </div>
                      <div className="t3-pk-card-body">
                        <div className="t3-pk-card-top">
                          <strong>{b.name}</strong>
                          <span className="t3-base-tag-inline">{b.tag}</span>
                        </div>
                        <small>{b.description}</small>
                        <div className="t3-pk-card-actions">
                          <button type="button" className="t3-pk-ghost-btn" onClick={() => setPreviewId(b.id)}>
                            <Eye size={13} /> 试看 3D
                          </button>
                          <button type="button" className="t3-pk-pick-btn" onClick={() => onPick(b)}>
                            <Check size={13} /> {isCurrent ? '保持此底座' : '选用此底座'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <aside className="t3-pk-side" aria-label="实时 3D 试看">
            <div className="t3-pk-side-head">
              <strong>实时 3D 试看</strong>
              <button type="button" className="t3-mini-btn" onClick={pv.replay} disabled={!previewBase}>
                <RotateCcw size={12} /> 重播
              </button>
            </div>
            <div ref={pv.boxRef} className="t3-pk-stage">
              <div
                className="t3-pk-stage-frame"
                style={{ width: Math.round(pv.nativeW * pv.scale), height: Math.round(pv.nativeH * pv.scale) }}
              >
                {iframeSrc && (
                  <iframe
                    key={aspect}
                    ref={pv.iframeRef}
                    src={iframeSrc}
                    title="底座实时 3D 试看"
                    className="t3-stage-iframe"
                    style={{ width: pv.nativeW, height: pv.nativeH, transform: `scale(${pv.scale.toFixed(4)})` }}
                  />
                )}
                {pv.loading && <span className="t3-pk-stage-loading">3D 引擎加载中…</span>}
              </div>
            </div>
            {previewBase && (
              <div className="t3-pk-info">
                <div className="t3-pk-card-top">
                  <strong>{previewBase.name}</strong>
                  <span className={`t3-pk-chip is-static is-${groupOf(previewBase)}`}>
                    {GROUP_CHIP[groupOf(previewBase)]}
                  </span>
                </div>
                <small>{previewBase.description}</small>
                <button type="button" className="t3-pk-confirm" onClick={() => onPick(previewBase)}>
                  <Check size={15} /> {previewBase.id === currentBaseId ? '保持当前底座' : '确认选用当前底座'}
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  )
}
