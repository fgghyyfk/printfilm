/**
 * 底座选择弹窗内嵌「实时 3D 试看」的 iframe 通信与缩放 Hook。
 * - 弹窗打开时挂载独立的 studio.html?preview=1，只响应来自本 iframe 的 STUDIO_HOST_MOUNTED
 * - 试看底座变化即推送该底座 sample_scene 单幕剧本，从 0 秒开始播放入场动效
 * - 原生 720x1280 / 1280x720 按容器宽高取较小比例等比缩放，竖屏横屏都完整可见
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ThreejsBaseMeta } from '../../../api/threejs'
import { buildBaseSampleSpec, type StudioAspect } from './threejsStudioModel'

interface Options {
  /** 弹窗是否打开（关闭时 iframe 卸载，需要重新等待就绪） */
  open: boolean
  /** 当前试看的底座 */
  base: ThreejsBaseMeta | null
  aspect: StudioAspect
  fps: number
}

/** 管理弹窗内试看 iframe 的就绪、推送与等比缩放。 */
export function useBasePickerPreview({ open, base, aspect, fps }: Options) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const readyRef = useRef(false)
  const baseRef = useRef<ThreejsBaseMeta | null>(base)
  const [box, setBox] = useState({ w: 320, h: 560 })
  const [loading, setLoading] = useState(true)

  const nativeW = aspect === '9:16' ? 720 : 1280
  const nativeH = aspect === '9:16' ? 1280 : 720

  /** 把当前试看底座的示例场景推给 iframe（未就绪时跳过，就绪后会补推）。 */
  const push = useCallback(() => {
    const target = baseRef.current
    const win = iframeRef.current?.contentWindow
    if (!target || !win || !readyRef.current) return
    const spec = buildBaseSampleSpec(target, aspect, fps)
    if (spec) win.postMessage({ type: 'STUDIO_LOAD_SPEC', spec, playing: true, seekSec: 0 }, '*')
  }, [aspect, fps])

  /* 试看底座切换：立即推送 */
  useEffect(() => {
    baseRef.current = base
    push()
  }, [base, push])

  /* 弹窗关闭或画幅切换都会重建 iframe，需重新等待就绪 */
  useEffect(() => {
    readyRef.current = false
    setLoading(true)
  }, [open, aspect])

  /* 只认本弹窗 iframe 发出的挂载完成消息 */
  useEffect(() => {
    if (!open) return
    function onMsg(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return
      if (event.data?.type === 'STUDIO_HOST_MOUNTED') {
        readyRef.current = true
        push()
      } else if (event.data?.type === 'STUDIO_READY') {
        setLoading(false)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [open, push])

  /* 监听试看区尺寸，按宽高较小比例缩放原生分辨率画面 */
  useEffect(() => {
    const el = boxRef.current
    if (!open || !el || typeof ResizeObserver === 'undefined') return
    const sync = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, aspect])

  const scale = Math.max(0.05, Math.min(box.w / nativeW, box.h / nativeH))
  return { iframeRef, boxRef, scale, nativeW, nativeH, loading, replay: push }
}
