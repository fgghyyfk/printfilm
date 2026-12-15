import { Check, Droplet, FileText, Hand, ImageIcon, Layers, Leaf, Shirt, UserRound } from 'lucide-react'
import type { EcomStyledCategory } from '../../api/ecomSet'
import { filterVisualSlots, formatFen, isTextOnlySlot } from '../../lib/ecomSet'
import { useGenerationText } from '../../lib/generationMedia'
import { exampleUrl } from '../../lib/ecomExamples'

type Props = {
  category: EcomStyledCategory
  frames: { id: string; name: string }[]
  frame: string
  slots: string[]
  onFrame: (id: string) => void
  onSlots: (keys: string[]) => void
  /** 是否开启「不要文字（只要纯图）」 */
  noText: boolean
  onNoText: (next: boolean) => void
  /** 出图模型（只有一个时不显示） */
  engines?: { id: string; name: string; hint: string; image_fen: number }[]
  engine?: string
  onEngine?: (id: string) => void
}

/** 第③步：选画幅 + 是否加文字 + 勾选要生成的图（整套快捷选择，或只挑一两张） */
export default function SlotStep({ category, frames, frame, slots, onFrame, onSlots, noText, onNoText, engines = [], engine, onEngine }: Props) {
  const text = useGenerationText()

  // 勾选 / 取消一张，保持注册表里的顺序
  function toggle(key: string) {
    const next = slots.includes(key) ? slots.filter((k) => k !== key) : [...slots, key]
    onSlots(category.slots.map((s) => s.key).filter((k) => next.includes(k)))
  }

  // 快速选择整套：纯图模式下自动跳过信息屏 / 成分图 / 尺寸规格等纯文字屏
  function presetSlots(n: number): string[] {
    const base = category.compositions[String(n)] || []
    return noText ? filterVisualSlots(base, category.slots) : base
  }

  const refLabel = {
    model: text('模特上身', 'On model'), product: text('商品特写', 'Product'), flat: text('免费', 'Free'),
    composite: text('原图合成', 'Composite'), texture: text('质地特写', 'Texture'), info: text('免费·信息屏', 'Free · Info'), hand: text('手持展示', 'In hand'),
    ingredients: text('成分示意', 'Ingredients'),
  }
  /* 后端新增槽位类型时前端可能缺图标：缺省回落通用图标，避免整页渲染崩溃 */
  const RefIcon = { model: UserRound, product: Shirt, flat: ImageIcon, composite: Layers, texture: Droplet, info: FileText, hand: Hand, ingredients: Leaf }

  return <div className="pf-es-step">
    <div className="pf-tool-field"><span>{text('画幅', 'Format')}</span>
      <div className="pf-tool-chips">{frames.map((f) => <button key={f.id} type="button" className={frame === f.id ? 'active' : ''} onClick={() => onFrame(f.id)}>{f.name}</button>)}</div>
    </div>
    <div className="pf-tool-field"><span>{text('图上文字', 'Text on images')}</span>
      <div className="pf-tool-chips">
        <button type="button" className={!noText ? 'active' : ''} onClick={() => onNoText(false)}>{text('加标题和卖点', 'With text')}</button>
        <button type="button" className={noText ? 'active' : ''} onClick={() => onNoText(true)}>{text('不要文字（只要纯图）', 'No text (images only)')}</button>
      </div>
      <span className="pf-muted">{noText
        ? text('纯图模式：只生成满画幅无字画面，自动取消纯文字信息屏（如需仍可手动勾选），出图后也可免费切回加文字。', 'Images only: full-bleed visuals with no overlay text; text-only screens are auto-unchecked.')
        : text('自动排版标题和卖点；如只需要纯图，可随时切到「不要文字（只要纯图）」。', 'Adds headline & bullets; switch to No text anytime for pure visuals.')}</span>
    </div>
    {engines.length > 1 ? <div className="pf-tool-field"><span>{text('出图模型', 'Image model')}</span>
      <div className="pf-tool-chips">{engines.map((e) => <button key={e.id} type="button" title={e.hint} className={engine === e.id ? 'active' : ''}
        onClick={() => onEngine?.(e.id)}>{e.name}{e.image_fen ? ` · ${formatFen(e.image_fen)}/${text('张', 'img')}` : ''}</button>)}</div>
    </div> : null}
    <div className="pf-tool-field"><span>{text('快速选择', 'Presets')}</span>
      <div className="pf-tool-chips">
        {category.counts.map((n) => {
          const target = presetSlots(n)
          return <button key={n} type="button" className={slots.join() === target.join() ? 'active' : ''}
            onClick={() => onSlots(target)}>{noText ? text(`纯图套图 ${target.length} 张`, `Pure images · ${target.length}`) : text(`整套详情页 ${n} 张`, `Full set · ${n}`)}</button>
        })}
        <button type="button" onClick={() => onSlots([])}>{text('清空，自己挑', 'Clear')}</button>
      </div>
    </div>
    <div className="pf-es-slots">
      {category.slots.map((s) => {
        const on = slots.includes(s.key)
        const textOnly = isTextOnlySlot(s)
        const Icon = RefIcon[s.ref] ?? ImageIcon
        return <button key={s.key} type="button" className={`pf-es-slot${on ? ' active' : ''}${noText && textOnly ? ' is-text-slot' : ''}`} aria-pressed={on} onClick={() => toggle(s.key)}>
          {exampleUrl(category.id, s.key) ? <img src={exampleUrl(category.id, s.key)} alt="" loading="lazy" /> : <span className="pf-es-slot-ph"><Icon size={28} /></span>}
          <strong>{s.label}</strong>
          <span className={`pf-es-ref pf-es-ref-${s.ref}`}>{noText && textOnly ? text('含文字屏', 'Text screen') : (refLabel[s.ref] ?? '')}</span>
          {on ? <span className="pf-es-tick"><Check size={14} /></span> : null}
        </button>
      })}
    </div>
    <p className="pf-muted">{category.uses_model === false
      ? text(`已选 ${slots.length} 张。「原图合成」由 AI 按所选场景搭景，商品用你上传的透明底原图贴回，包装文字不会被改；「免费」与「信息屏」直接排版，不调用 AI。信息屏的内容来自「我的商品」里整理的商品资料，资料不够的那张会自动跳过。`, `${slots.length} selected.`)
      : text(`已选 ${slots.length} 张。只要一张上身图就只勾一张；「免费」的直接用你的商品图排版，不调用 AI。`, `${slots.length} selected.`)}</p>
  </div>
}
