/**
 * 小学数学课「一键同款」全套参数：URL 入口参数解析、数学预设（老师配音 + 课堂 BGM + 30fps + 各幕护眼主题）、
 * 音色 → 配音引擎映射，以及点数金额格式化。纯函数，页面只做编排。
 */
import type { ThreejsBgmMode, ThreejsMascotMode, ThreejsQuoteResponse, ThreejsTtsProvider } from '../../../api/threejs'
import { THEME_AUTO, type StudioAspect, type StudioStep } from './threejsStudioModel'

/** 数学课默认老师声：edge-tts 温柔网课女老师（与案例馆试听同款） */
export const MATH_TEACHER_VOICE = 'edge:zh-CN-XiaoxiaoNeural'

/** 配音下拉置顶的 edge-tts 推荐音色 */
export const EDGE_VOICE_OPTIONS: Array<{ id: string; label: string }> = [
  { id: MATH_TEACHER_VOICE, label: '温柔网课女老师（推荐 · 数学算式口语优化）' },
  { id: 'edge:zh-CN-YunxiNeural', label: '阳光男老师（数学算式口语优化）' },
]

/** 数学课全套导出参数（不含剧本与画幅） */
export interface MathPresetConfig {
  theme: string
  mascotMode: ThreejsMascotMode
  fps: 30 | 60
  voiceId: string
  bgmMode: ThreejsBgmMode
}

/** 一键带入的数学课全套参数：保留各幕专属主题、无吉祥物、30fps、女老师配音、课堂纯音乐 */
export const MATH_PRESET_CONFIG: MathPresetConfig = {
  theme: THEME_AUTO,
  mascotMode: 'none',
  fps: 30,
  voiceId: MATH_TEACHER_VOICE,
  bgmMode: 'math_bgm',
}

/** 工作台 URL 入口参数 */
export interface StudioEntryParams {
  mathCourseId: string
  /** 多底座成片预设 ID（?preset=） */
  presetId: string
  /** 单底座精讲样片 ID（?base=） */
  baseId: string
  /** 官方 Blender 精模 .glb ID（?glb_model=） */
  glbModelId: string
  /** URL 指定的画幅；未指定时沿用剧本自带画幅 */
  aspect: StudioAspect | null
  /** 是否要求套用数学课全套参数 */
  mathPreset: boolean
  /** 直达步骤；未指定时默认进第 2 步 */
  step: StudioStep | null
}

/** 解析 ?math_course=&preset=&base=&glb_model=&aspect=&preset_cfg=math&step= 入口参数，非法值一律忽略。 */
export function parseStudioEntryParams(params: URLSearchParams): StudioEntryParams {
  const rawAspect = params.get('aspect')
  const rawStep = params.get('step')
  return {
    mathCourseId: (params.get('math_course') || '').trim(),
    presetId: (params.get('preset') || '').trim(),
    baseId: (params.get('base') || '').trim(),
    glbModelId: (params.get('glb_model') || '').trim(),
    aspect: rawAspect === '16:9' || rawAspect === '9:16' ? rawAspect : null,
    mathPreset: params.get('preset_cfg') === 'math',
    step: rawStep === '2' ? 2 : rawStep === '3' ? 3 : null,
  }
}

/** 按音色前缀决定配音引擎：edge: → edge_tts，local: → local_indextts，其余走平台默认 auto。 */
export function ttsProviderForVoice(voiceId: string): ThreejsTtsProvider {
  if (voiceId.startsWith('edge:')) return 'edge_tts'
  if (voiceId.startsWith('local:')) return 'local_indextts'
  return 'auto'
}

/** 分 → 「¥X.XX」。 */
export function formatYuan(fen: number): string {
  return `¥${(Math.max(0, fen) / 100).toFixed(2)}`
}

/** 报价明细一行文案，如「电影级精渲 · 约 208 秒 × ¥0.03/秒（30fps）· 含配音与 BGM」。 */
export function describeQuote(q: ThreejsQuoteResponse, bgmMode: ThreejsBgmMode): string {
  const engineLabel =
    q.render_engine === 'blender_cycles'
      ? '漫剧光追档（Cycles GPU）'
      : q.render_engine === 'blender'
        ? '电影级精渲（Blender GPU）'
        : '标准版（Three.js）'
  const rate = `¥${(q.rate_fen_per_sec / 100).toFixed(2)}/秒`
  const fpsPart = q.fps_multiplier > 1 ? `（${q.fps}fps × ${q.fps_multiplier}）` : `（${q.fps}fps）`
  const extras = [q.tts_fen > 0 ? `平台配音约 ${formatYuan(q.tts_fen)}` : '含配音', bgmMode === 'none' ? '' : 'BGM']
  return `${engineLabel} · 约 ${Math.round(q.total_seconds)} 秒 × ${rate}${fpsPart} · ${extras.filter(Boolean).join('与')}`
}

/** 未登录时的登录跳转地址（保留当前路径与全部 URL 参数）。 */
export function loginHref(): string {
  const next = window.location.pathname + window.location.search
  return `/auth?${new URLSearchParams({ next })}`
}
