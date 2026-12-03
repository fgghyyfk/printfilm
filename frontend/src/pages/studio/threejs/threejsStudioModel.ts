/**
 * Three.js 科普底座工作台纯函数模型层：切底座保文案、整片统一/推荐组合分配、
 * 分镜增删移、字幕文本互转、最终提交剧本拼装与预览定位计算。页面只做编排，不在组件里拼数据。
 */
import type {
  ThreejsBaseId,
  ThreejsBaseMeta,
  ThreejsMascotMode,
  ThreejsSceneSpec,
  ThreejsSpec,
} from '../../../api/threejs'

/** 工作台三步：1 选题脚本 / 2 分镜与底座 / 3 风格与导出 */
export type StudioStep = 1 | 2 | 3

/** 画幅 */
export type StudioAspect = '9:16' | '16:9'

/** 色盘取值：auto 表示各幕跟随底座默认配色，其余为目录中的主题 ID（含 3 套卡通白天主题） */
export const THEME_AUTO = 'auto'

/** 第 1 步可选的预计分镜幕数 */
export const SCENE_COUNT_OPTIONS = [3, 4, 5] as const

/** 单条视频最多分镜数（与后端 normalize 上限 10 保持一致） */
export const MAX_SCENES = 10

/** 预览默认定位到幕起点后多少秒（让入场动效基本展开） */
const PREVIEW_SEEK_LEAD = 2.4

let sceneSeq = 0

/** 生成本地唯一分镜 ID（用作 React key 与剧本 scene.id）。 */
export function newSceneId(prefix = 'scene'): string {
  sceneSeq += 1
  return `${prefix}_${Date.now().toString(36)}${sceneSeq}`
}

/** 深拷贝底座示例 config，避免多幕共享同一个对象引用。 */
function cloneConfig(cfg: Record<string, unknown> | undefined): Record<string, unknown> {
  return cfg ? (JSON.parse(JSON.stringify(cfg)) as Record<string, unknown>) : {}
}

/** 提取底座完整短名（斜杠前部分，避免按字数硬截断出现「3D 拆」）。 */
function shortBaseName(name: string): string {
  return (name || '').split('/')[0].replace(/底座$/, '').trim() || name
}

/**
 * 切换单幕底座：保留 title / subtitle / kpis / subtitles / duration / id，
 * 用新底座 sample_scene 的 config 与配色作为初始结构，并同步刷新 stepLabel 中的底座短名。
 */
export function swapSceneBase(scene: ThreejsSceneSpec, base: ThreejsBaseMeta): ThreejsSceneSpec {
  const sample = base.sample_scene
  const shortName = shortBaseName(base.name)
  const label = scene.stepLabel || ''
  const nextStepLabel = /^\s*\d{1,2}\s*\/\s*\d{1,2}\s*·/.test(label)
    ? label.replace(/·.*$/, `· ${shortName}`)
    : scene.stepLabel
  return {
    ...scene,
    base: base.id,
    stepLabel: nextStepLabel,
    theme: sample?.theme || base.default_theme || scene.theme,
    config: cloneConfig(sample?.config),
  }
}

/** 把整片全部分镜统一切换为同一底座（逐幕保留文案；本就是该底座的幕原样保留其 config）。 */
export function applyBaseToAll(spec: ThreejsSpec, base: ThreejsBaseMeta): ThreejsSpec {
  return { ...spec, scenes: spec.scenes.map((sc) => (sc.base === base.id ? sc : swapSceneBase(sc, base))) }
}

/** 按推荐组合顺序循环分配底座给各分镜；底座本就相同的幕原样保留（不重置其 config）。 */
export function applyComboToScenes(
  spec: ThreejsSpec,
  baseIds: ThreejsBaseId[],
  baseMap: Record<string, ThreejsBaseMeta>,
): ThreejsSpec {
  if (!baseIds.length) return spec
  return {
    ...spec,
    scenes: spec.scenes.map((sc, i) => {
      const meta = baseMap[baseIds[i % baseIds.length]]
      if (!meta || meta.id === sc.base) return sc
      return swapSceneBase(sc, meta)
    }),
  }
}

/** 两位补零 */
function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

/** 分镜顺序或数量变化后，把形如「01 / 04 · xx」的幕序号刷新为新位置；自定义标签不动。 */
export function renumberStepLabels(scenes: ThreejsSceneSpec[]): ThreejsSceneSpec[] {
  const total = scenes.length
  return scenes.map((sc, i) => {
    const label = sc.stepLabel || ''
    if (!/^\s*\d{1,2}\s*\/\s*\d{1,2}/.test(label)) return sc
    return { ...sc, stepLabel: label.replace(/^\s*\d{1,2}\s*\/\s*\d{1,2}/, `${pad2(i + 1)} / ${pad2(total)}`) }
  })
}

/** 局部更新第 idx 幕。 */
export function patchScene(spec: ThreejsSpec, idx: number, patch: Partial<ThreejsSceneSpec>): ThreejsSpec {
  return { ...spec, scenes: spec.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc)) }
}

/** 替换第 idx 幕的底座（保文案）。 */
export function replaceSceneBase(spec: ThreejsSpec, idx: number, base: ThreejsBaseMeta): ThreejsSpec {
  return { ...spec, scenes: spec.scenes.map((sc, i) => (i === idx ? swapSceneBase(sc, base) : sc)) }
}

/** 上移(-1)/下移(+1)第 idx 幕，越界则原样返回。 */
export function moveScene(spec: ThreejsSpec, idx: number, dir: -1 | 1): ThreejsSpec {
  const target = idx + dir
  if (target < 0 || target >= spec.scenes.length) return spec
  const next = [...spec.scenes]
  ;[next[idx], next[target]] = [next[target], next[idx]]
  return { ...spec, scenes: renumberStepLabels(next) }
}

/** 删除第 idx 幕（至少保留 1 幕）。 */
export function removeScene(spec: ThreejsSpec, idx: number): ThreejsSpec {
  if (spec.scenes.length <= 1) return spec
  return { ...spec, scenes: renumberStepLabels(spec.scenes.filter((_, i) => i !== idx)) }
}

/** 在末尾追加一幕：沿用指定底座的示例场景（文案 + 配置）作为起点，无示例时给出待填提示。 */
export function appendScene(spec: ThreejsSpec, base: ThreejsBaseMeta | undefined): ThreejsSpec {
  if (spec.scenes.length >= MAX_SCENES) return spec
  const num = spec.scenes.length + 1
  const sample = base?.sample_scene
  const scene: ThreejsSceneSpec = {
    ...(sample ? JSON.parse(JSON.stringify(sample)) : {}),
    id: newSceneId(),
    base: base?.id || 'knowledge_charts',
    theme: sample?.theme || base?.default_theme || spec.theme,
    stepLabel: `${pad2(num)} / ${pad2(num)}`,
    title: sample?.title || `第 ${num} 幕科普要点`,
    duration: sample?.duration || 6,
    subtitles: sample?.subtitles?.length
      ? JSON.parse(JSON.stringify(sample.subtitles))
      : [{ text: '这里填写该幕科普旁白，用[[双括号]]标注高亮词。' }],
    config: cloneConfig(sample?.config),
  }
  return { ...spec, scenes: renumberStepLabels([...spec.scenes, scene]) }
}

/** 字幕数组 → 多行文本（一行一句）。 */
export function subtitlesToText(subs: ThreejsSceneSpec['subtitles']): string {
  return (subs || []).map((s) => s.text).join('\n')
}

/** 多行文本 → 字幕数组，按行位置保留原有 start/end 时间戳。 */
export function textToSubtitles(
  text: string,
  prev: ThreejsSceneSpec['subtitles'],
): NonNullable<ThreejsSceneSpec['subtitles']> {
  return text.split('\n').map((line, i) => ({ ...(prev?.[i] || {}), text: line }))
}

/** 根据吉祥物槽位生成写入每幕 config.mascot 的配置。 */
export function buildMascotConfig(mode: ThreejsMascotMode, imageUrl: string): Record<string, unknown> {
  if (mode === '2d_sprite' && imageUrl.trim()) {
    return { enabled: true, mode: '2d_sprite', imageUrl: imageUrl.trim(), side: 'left' }
  }
  if (mode === 'procedural') return { enabled: true, mode: 'procedural', style: 'bot' }
  return { enabled: false, mode: 'none' }
}

/**
 * 拼装用于预览与提交渲染的最终剧本。
 * @param theme THEME_AUTO 时各幕保留自身配色，否则整片统一为该主题
 * @returns 带画幅/帧率/吉祥物、时长夹到 3~20 秒、已剔除空字幕行的新剧本
 */
export function buildEffectiveSpec(
  spec: ThreejsSpec,
  opts: { aspect: StudioAspect; theme: string; fps: 30 | 60; mascotMode: ThreejsMascotMode; mascotImageUrl: string },
): ThreejsSpec {
  const unified = opts.theme !== THEME_AUTO
  const mascot = buildMascotConfig(opts.mascotMode, opts.mascotImageUrl)
  return {
    ...spec,
    aspect: opts.aspect,
    fps: opts.fps,
    theme: unified ? opts.theme : spec.theme,
    scenes: spec.scenes.map((sc) => ({
      ...sc,
      theme: unified ? opts.theme : sc.theme,
      duration: Math.max(3, Math.min(20, sc.duration || 6)),
      subtitles: (sc.subtitles || []).filter((s) => s.text.trim()),
      config: { ...sc.config, mascot },
    })),
  }
}

/** 计算第 idx 幕在整片时间线上的预览定位秒数。 */
export function sceneSeekSec(spec: ThreejsSpec | null, idx: number): number {
  if (!spec) return PREVIEW_SEEK_LEAD
  let offset = 0
  for (let i = 0; i < idx && i < spec.scenes.length; i++) offset += spec.scenes[i]?.duration || 6
  return offset + PREVIEW_SEEK_LEAD
}

/** 用某底座独立示例场景拼一个单幕剧本，供「试看 3D」驱动右侧预览。 */
export function buildBaseSampleSpec(base: ThreejsBaseMeta, aspect: StudioAspect, fps: number): ThreejsSpec | null {
  if (!base.sample_scene) return null
  return {
    series: base.name,
    theme: base.sample_scene.theme || base.default_theme || 'cyber_lab',
    aspect,
    fps,
    scenes: [{ ...base.sample_scene, config: { ...base.sample_scene.config, mascot: { enabled: false, mode: 'none' } } }],
  }
}

/** 把示例/AI 返回的剧本中重复或缺失的 scene.id 补齐唯一值（React key 依赖）。 */
export function ensureUniqueSceneIds(spec: ThreejsSpec): ThreejsSpec {
  const seen = new Set<string>()
  return {
    ...spec,
    scenes: spec.scenes.map((sc) => {
      const id = sc.id && !seen.has(sc.id) ? sc.id : newSceneId()
      seen.add(id)
      return id === sc.id ? sc : { ...sc, id }
    }),
  }
}
