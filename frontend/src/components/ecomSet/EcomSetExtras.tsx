import { useEffect, useState } from 'react'
import { Loader2, Palette, Rows3, Type } from 'lucide-react'
import { downloadEcomSetLong, recolorEcomSet, setEcomSetTypeStyle, type EcomSet } from '../../api/ecomSet'
import { getEcomProduct, type EcomProduct } from '../../api/ecomProducts'
import { canDownloadSet, defaultZipName, isNoTextSet } from '../../lib/ecomSet'
import { useGenerationText } from '../../lib/generationMedia'
import Button from '../ui/Button'

type Props = {
  set: EcomSet
  onOpenSet: (id: number) => void
  onError: (message: string) => void
  /** 字体风格选项（来自 /options）；为空时不显示切换 */
  typeStyles?: { id: string; name: string; hint: string }[]
  /** 切换字体或纯图模式后整套图更新 */
  onUpdated?: (next: EcomSet) => void
}

/** 套图结果的额外操作：一键切换不要文字（纯图）/ 加文字、字体风格、下载详情长图；商品库套图可同款换色 */
export default function EcomSetExtras({ set, onOpenSet, onError, typeStyles, onUpdated }: Props) {
  const text = useGenerationText()
  const productId = set.styled?.product_id || null
  /* 商品颜色款与操作状态 */
  const [product, setProduct] = useState<EcomProduct | null>(null)
  const [busy, setBusy] = useState('')

  useEffect(() => {
    if (!productId) return
    const controller = new AbortController()
    void getEcomProduct(productId, controller.signal).then(setProduct).catch(() => undefined)
    return () => controller.abort()
  }, [productId])

  // 下载长图
  async function downloadLong() {
    setBusy('long')
    try { await downloadEcomSetLong(set.id, defaultZipName(set).replace(/\.zip$/, '-详情长图.jpg')) }
    catch (err) { onError(err instanceof Error ? err.message : text('下载失败', 'Download failed')) }
    finally { setBusy('') }
  }

  // 换另一个颜色款
  async function recolor(index: number) {
    setBusy(`c${index}`)
    try { const next = await recolorEcomSet(set.id, index); onOpenSet(next.id) }
    catch (err) { onError(err instanceof Error ? err.message : text('换色失败', 'Failed')) }
    finally { setBusy('') }
  }

  // 切换字体风格或纯图模式：已出图的全部重新排字（免费）
  async function switchType(id: string) {
    setBusy('type')
    try { const next = await setEcomSetTypeStyle(set.id, id); onUpdated?.(next) }
    catch (err) { onError(err instanceof Error ? err.message : text('切换失败', 'Failed')) }
    finally { setBusy('') }
  }

  const current = set.styled?.color_index ?? 0
  const noText = isNoTextSet(set)
  const fontStyle = set.styled?.type_style || 'bold'
  const fontStyles = (typeStyles || []).filter((x) => x.id !== 'none')
  const hasToggleable = set.language !== 'none' && set.items.some((it) => it.final_url && it.layout !== 'none')
  const showFont = Boolean(set.styled && fontStyles.length && hasToggleable && !noText)
  const others = (product?.colors || []).map((c, i) => ({ ...c, i })).filter((c) => c.i !== current)
  const busyOrGen = !!busy || set.status === 'generating'
  return <>
    {hasToggleable ? <div className="pf-ecom-text-toggle" role="group" aria-label={text('图上文字', 'Text on images')}>
      <button type="button" className={!noText ? 'active' : ''} disabled={busyOrGen}
        onClick={() => noText && void switchType(fontStyle)}>{text('加文字', 'With text')}</button>
      <button type="button" className={noText ? 'active' : ''} disabled={busyOrGen}
        onClick={() => !noText && void switchType('none')}>
        {busy === 'type' ? <Loader2 size={12} className="pf-tool-spin" /> : null}{text('不要文字（纯图）', 'No text')}
      </button>
    </div> : null}
    {showFont ? <label className="pf-es-type" title={fontStyles.find((x) => x.id === fontStyle)?.hint}>
      {busy === 'type' ? <Loader2 size={14} className="pf-tool-spin" /> : <Type size={14} />}
      <select value={fontStyle} disabled={busyOrGen} aria-label={text('字体风格', 'Type style')}
        onChange={(e) => void switchType(e.target.value)}>
        {fontStyles.map((x) => <option key={x.id} value={x.id}>{text(`字体：${x.name}`, x.name)}</option>)}
      </select>
    </label> : null}
    {others.map((c) => <Button key={c.i} variant="text" size="sm" disabled={!!busy} onClick={() => void recolor(c.i)}>
      {busy === `c${c.i}` ? <Loader2 size={14} className="pf-tool-spin" /> : <Palette size={14} />}{text(`换成${c.name}`, `Make ${c.name}`)}
    </Button>)}
    <Button variant="outline" size="sm" disabled={!canDownloadSet(set) || !!busy} onClick={() => void downloadLong()}>
      {busy === 'long' ? <Loader2 size={14} className="pf-tool-spin" /> : <Rows3 size={14} />}{text('下载长图', 'Long image')}
    </Button>
  </>
}
