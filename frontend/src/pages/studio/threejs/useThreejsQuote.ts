/**
 * 第 3 步实时点数报价 Hook：剧本、帧率、音色、BGM、画幅任一变化时防抖调用 /api/threejs/quote，
 * 返回最新报价（含可用余额与是否足额），并提供 refresh() 供余额不足 / 提交后手动刷新。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  quoteThreejsRender,
  type ThreejsBgmMode,
  type ThreejsQuoteResponse,
  type ThreejsRenderEngine,
  type ThreejsSpec,
} from '../../../api/threejs'
import type { StudioAspect } from './threejsStudioModel'
import { ttsProviderForVoice } from './threejsMathPreset'

/** 防抖间隔（毫秒）：逐字编辑文案时不频繁请求 */
const QUOTE_DEBOUNCE_MS = 450

interface QuoteInput {
  /** 仅在第 3 步启用 */
  enabled: boolean
  spec: ThreejsSpec | null
  aspect: StudioAspect
  fps: 30 | 60
  renderEngine: ThreejsRenderEngine
  voiceId: string
  bgmMode: ThreejsBgmMode
}

/** 报价状态：quote 为最近一次成功结果，loading / error 为当前请求状态。 */
export function useThreejsQuote({ enabled, spec, aspect, fps, renderEngine, voiceId, bgmMode }: QuoteInput) {
  /* 报价结果与请求三态 */
  const [quote, setQuote] = useState<ThreejsQuoteResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [nonce, setNonce] = useState(0)
  const seqRef = useRef(0)

  /* 只序列化影响价格的字段，避免对象引用变化触发多余请求 */
  const body = useMemo(() => {
    if (!spec) return ''
    const scenes = spec.scenes.map((sc) => ({ id: sc.id, duration: sc.duration, subtitles: sc.subtitles }))
    return JSON.stringify({
      spec: { ...spec, scenes },
      aspect,
      fps,
      render_engine: renderEngine,
      voice_id: voiceId,
      tts_provider: ttsProviderForVoice(voiceId),
      bgm_mode: bgmMode,
    })
  }, [spec, aspect, fps, renderEngine, voiceId, bgmMode])

  useEffect(() => {
    if (!enabled || !body) return
    const seq = ++seqRef.current
    const timer = window.setTimeout(() => {
      setLoading(true)
      quoteThreejsRender(JSON.parse(body))
        .then((res) => {
          if (seq !== seqRef.current) return
          setQuote(res)
          setError('')
        })
        .catch((cause) => {
          if (seq === seqRef.current) setError(cause instanceof Error ? cause.message : '报价获取失败')
        })
        .finally(() => {
          if (seq === seqRef.current) setLoading(false)
        })
    }, QUOTE_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [enabled, body, nonce])

  /** 立即重新报价（如充值返回或余额不足后）。 */
  const refresh = useCallback(() => setNonce((n) => n + 1), [])

  return { quote, loading, error, refresh }
}
