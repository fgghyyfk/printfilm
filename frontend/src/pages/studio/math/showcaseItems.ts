/**
 * 全品类 3D 案例馆数据模型与分类工具：
 * 将 /api/threejs/catalog 中的多底座成片、官方 Blender 精模 .glb 与各场景单底座样片
 * 统一转换为可筛选、可实时 3D 播放、可一键同款生成的 ShowcaseCaseItem。
 */
import type {
  ThreejsBaseMeta,
  ThreejsCatalog,
  ThreejsGlbModel,
  ThreejsPresetItem,
  ThreejsSceneSpec,
  ThreejsSpec,
} from '../../../api/threejs'
import { baseStudioLink, glbModelStudioLink, presetStudioLink, type MathStudioStep } from './mathStudioLink'

/** 案例馆一级分类 ID */
export type ShowcaseCategoryId =
  | 'all'
  | 'classroom'
  | 'science_lab'
  | 'biz_finance'
  | 'blender_glb'
  | 'cartoon'
  | 'tech'
  | 'math_edu'

/** 非数学分类 ID（由 catalog 驱动） */
export type CatalogShowcaseCategory = Exclude<ShowcaseCategoryId, 'all' | 'math_edu' | 'classroom'>

/** 分类展示元信息 */
export interface ShowcaseCategoryMeta {
  id: ShowcaseCategoryId
  label: string
  badge: string
  desc: string
  tone: 'green' | 'science' | 'finance' | 'blender' | 'cartoon' | 'tech'
}

/** 一级分类列表（按展示顺序） */
export const SHOWCASE_CATEGORIES: ShowcaseCategoryMeta[] = [
  { id: 'all', label: '全部案例', badge: '全品类总览', desc: '覆盖理化生实验、商业财经、Blender 精模、卡通微缩、科技硬核与小学数学', tone: 'green' },
  { id: 'classroom', label: '互动黑板', badge: '小学 · 初中 · 高中', desc: '按学期选课，拖动模型、点击分步讲解，或自定义课堂板书', tone: 'green' },
  { id: 'science_lab', label: '理化生实验', badge: '物理 / 化学 / 天文', desc: '电路通电、光学棱镜色散、分子断键重组与太阳系轨道仪，初高中科学动画演示', tone: 'science' },
  { id: 'biz_finance', label: '商业财经', badge: '漏斗 / 复利 / 雷达', desc: '转化漏斗、复利滚雪球阶梯、六维能力雷达与商业闭环架构，增长与财经爆款模板', tone: 'finance' },
  { id: 'blender_glb', label: 'Blender 精模', badge: 'PBR 精模 / 爆炸拆解', desc: 'Blender 4.5 精雕导出 .glb 资产，浏览器 Three.js 60fps 旋转、全息扫描与多部件爆炸拆解', tone: 'blender' },
  { id: 'cartoon', label: '卡通微缩', badge: 'Q 版 / 绘本 / 生活科普', desc: '明快粘土与绘本画风，漂浮岛、积木小课堂、微缩小镇与趣味天平对比', tone: 'cartoon' },
  { id: 'tech', label: '科技硬核', badge: '芯片 / 溯源 / 数据流', desc: '3D 柱图折线、多层结构爆炸、无菌产线、地球航线、知识星系与数据 PK 舞台', tone: 'tech' },
  { id: 'math_edu', label: '小学数学', badge: '1～6 年级 · 老师配音', desc: '36 集 1～6 年级核心知识点，凑十法、线段图、几何割补与天平方程，内置老师配音与课堂 BGM', tone: 'green' },
]

/** 「全部案例」模式下按区块展示的非数学分类顺序 */
export const CATALOG_CATEGORY_ORDER: CatalogShowcaseCategory[] = [
  'science_lab',
  'biz_finance',
  'blender_glb',
  'cartoon',
  'tech',
]

/** 通用 3D 案例条目（多底座成片 / Blender 精模 / 单底座样片） */
export interface ShowcaseCaseItem {
  id: string
  kind: 'preset' | 'glb_model' | 'base'
  category: CatalogShowcaseCategory
  categoryLabel: string
  tone: ShowcaseCategoryMeta['tone']
  badge: string
  title: string
  tagline: string
  tags: string[]
  baseNames: string[]
  sceneCount: number
  totalDuration: number
  durationLabel: string
  thumbnail: string
  defaultAspect: '16:9' | '9:16'
  spec: ThreejsSpec
  /** 生成一键同款链接 */
  studioLink: (aspect: '16:9' | '9:16', step: MathStudioStep) => string
}

const ANIM_LABELS: Record<string, string> = {
  turntable: '360° 展台旋转',
  explode: '一键爆炸拆解',
  floating_scan: '全息激光扫描',
  hero_orbit: '电影环绕运镜',
}

/** 秒数格式化为中文短时长，如「26 秒」「1 分 05 秒」。 */
export function formatShortDuration(sec: number): string {
  const s = Math.max(1, Math.round(sec))
  if (s < 60) return `${s} 秒`
  const m = Math.floor(s / 60)
  const rem = s % 60
  return rem ? `${m} 分 ${String(rem).padStart(2, '0')} 秒` : `${m} 分钟`
}

/** 推断预设归属的案例馆分类。 */
function resolvePresetCategory(preset: ThreejsPresetItem): CatalogShowcaseCategory {
  if (preset.id === 'blender_glb_showcase') return 'blender_glb'
  if (preset.group === 'science_lab') return 'science_lab'
  if (preset.group === 'biz_finance') return 'biz_finance'
  if (preset.id.startsWith('cartoon_') || preset.spec.scenes[0]?.base.startsWith('cartoon_')) return 'cartoon'
  return 'tech'
}

/** 推断单底座归属的案例馆分类。 */
function resolveBaseCategory(base: ThreejsBaseMeta): CatalogShowcaseCategory | null {
  if (base.id === 'glb_showcase') return null
  if (base.style_group === 'math_edu' || base.id.startsWith('math_')) return null
  if (base.style_group === 'science_lab') return 'science_lab'
  if (base.style_group === 'biz_finance') return 'biz_finance'
  if (base.style_group === 'cartoon') return 'cartoon'
  return 'tech'
}

/** 收集剧本里去重后的底座中文名。 */
function collectBaseNames(scenes: ThreejsSceneSpec[], baseMap: Record<string, ThreejsBaseMeta>): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const s of scenes) {
    const label = baseMap[s.base]?.name || s.base
    if (!seen.has(label)) {
      seen.add(label)
      names.push(label)
    }
  }
  return names
}

/** 从官方文档模型构造单幕可播放的 glb_showcase 剧本（优先复用 blender_glb_showcase 中的精调场景）。 */
export function buildGlbModelSpec(
  model: ThreejsGlbModel,
  catalog: ThreejsCatalog,
  aspect: '16:9' | '9:16' = '16:9',
): ThreejsSpec {
  const showcase = catalog.presets.find((p) => p.id === 'blender_glb_showcase')
  const matched = showcase?.spec.scenes.find((s) => s.config?.modelUrl === model.url)
  const scene: ThreejsSceneSpec = matched
    ? { ...matched, id: `glb_${model.id}`, stepLabel: `Blender 精模 · ${model.category}` }
    : {
        id: `glb_${model.id}`,
        base: 'glb_showcase',
        theme: model.default_theme || 'finance_gold',
        stepLabel: `Blender 精模 · ${model.category}`,
        title: model.name,
        subtitle: model.desc,
        duration: 8,
        kpis: [{ label: '浏览器实时帧率', from: 24, to: 60, suffix: ' fps', badge: 'Blender→Three.js', note: model.category }],
        subtitles: [{ text: `这是由 Blender 精雕导出的[[${model.name}]]，放进浏览器即可 60 帧实时互动展示。` }],
        config: {
          modelUrl: model.url,
          modelName: model.name,
          animationMode: model.default_animation || 'turntable',
          mascot: { enabled: false, mode: 'none' },
        },
      }
  return {
    series: `Blender 精模 · ${model.name}`,
    theme: scene.theme || model.default_theme || 'finance_gold',
    aspect,
    fps: 30,
    bpm: 110,
    scenes: [scene],
  }
}

/** 从单个底座的 sample_scene 构造 1 幕独立可播放剧本。 */
export function buildSingleBaseSpec(base: ThreejsBaseMeta, aspect: '16:9' | '9:16' = '16:9'): ThreejsSpec | null {
  if (!base.sample_scene) return null
  return {
    series: base.name,
    theme: base.default_theme || 'cyber_lab',
    aspect,
    fps: 30,
    bpm: 112,
    scenes: [{ ...base.sample_scene, id: `demo_${base.id}` }],
  }
}

/** 从 /api/threejs/catalog 提取全部非数学分类案例（多底座成片 + Blender 精模 + 单底座样片）。 */
export function buildShowcaseCatalogItems(catalog: ThreejsCatalog | null): ShowcaseCaseItem[] {
  if (!catalog) return []
  const metaByCat = Object.fromEntries(SHOWCASE_CATEGORIES.map((c) => [c.id, c])) as Record<ShowcaseCategoryId, ShowcaseCategoryMeta>
  const baseMap: Record<string, ThreejsBaseMeta> = {}
  for (const b of catalog.bases || []) baseMap[b.id] = b

  const items: ShowcaseCaseItem[] = []

  /* 1. 多底座综合成片（跳过 math_edu，由 36 集数学课程列表完整承载） */
  for (const preset of catalog.presets || []) {
    if (preset.group === 'math_edu' || !preset.spec?.scenes?.length) continue
    const cat = resolvePresetCategory(preset)
    const meta = metaByCat[cat]
    const scenes = preset.spec.scenes
    const totalSec = scenes.reduce((sum, s) => sum + Number(s.duration || 6), 0)
    const firstBase = baseMap[scenes[0].base]
    const tags = scenes
      .map((s) => (s.stepLabel || s.title).replace(/^\d+\s*\/\s*\d+\s*·?\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 3)

    items.push({
      id: `preset:${preset.id}`,
      kind: 'preset',
      category: cat,
      categoryLabel: meta.label,
      tone: meta.tone,
      badge: cat === 'blender_glb' ? '4 款精模联展' : `${scenes.length} 幕多底座成片`,
      title: preset.name,
      tagline: preset.summary,
      tags,
      baseNames: collectBaseNames(scenes, baseMap),
      sceneCount: scenes.length,
      totalDuration: totalSec,
      durationLabel: formatShortDuration(totalSec),
      thumbnail: firstBase?.thumbnail || '/static/threejs-studio/thumbnails/knowledge_charts.jpg',
      defaultAspect: preset.spec.aspect === '9:16' ? '9:16' : '16:9',
      spec: preset.spec,
      studioLink: (aspect, step) => presetStudioLink(preset.id, aspect, step),
    })
  }

  /* 2. 官方 Blender 4.5 PBR .glb 独立精模展台（4 款） */
  const glbMeta = metaByCat.blender_glb
  const glbThumb = baseMap.glb_showcase?.thumbnail || '/static/threejs-studio/thumbnails/glb_showcase.jpg'
  for (const model of catalog.glb_models || []) {
    const spec = buildGlbModelSpec(model, catalog, '16:9')
    const totalSec = spec.scenes.reduce((sum, s) => sum + Number(s.duration || 6.5), 0)
    const animTag = ANIM_LABELS[model.default_animation || 'turntable'] || '60fps 展台'
    items.push({
      id: `glb:${model.id}`,
      kind: 'glb_model',
      category: 'blender_glb',
      categoryLabel: glbMeta.label,
      tone: glbMeta.tone,
      badge: 'Blender PBR 精模',
      title: model.name,
      tagline: model.desc,
      tags: [model.category, animTag, '在线 60fps 互动'],
      baseNames: ['Blender 精模 .glb 展台'],
      sceneCount: spec.scenes.length,
      totalDuration: totalSec,
      durationLabel: formatShortDuration(totalSec),
      thumbnail: glbThumb,
      defaultAspect: '16:9',
      spec,
      studioLink: (aspect, step) => glbModelStudioLink(model.id, aspect, step),
    })
  }

  /* 3. 各场景单底座独立精讲样片（20 套：理化生 4 + 商业财经 4 + 卡通微缩 4 + 科技硬核 8） */
  for (const base of catalog.bases || []) {
    const cat = resolveBaseCategory(base)
    if (!cat || !base.sample_scene) continue
    const spec = buildSingleBaseSpec(base, '16:9')
    if (!spec) continue
    const meta = metaByCat[cat]
    const totalSec = Number(base.sample_scene.duration || 6.5)
    const tags = base.tag
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3)

    items.push({
      id: `base:${base.id}`,
      kind: 'base',
      category: cat,
      categoryLabel: meta.label,
      tone: meta.tone,
      badge: '单底座精讲样片',
      title: base.sample_scene.title || base.name,
      tagline: base.description,
      tags,
      baseNames: [base.name],
      sceneCount: 1,
      totalDuration: totalSec,
      durationLabel: formatShortDuration(totalSec),
      thumbnail: base.thumbnail || '/static/threejs-studio/thumbnails/knowledge_charts.jpg',
      defaultAspect: '16:9',
      spec,
      studioLink: (aspect, step) => baseStudioLink(base.id, aspect, step),
    })
  }

  return items
}

/** 按分类与搜索词过滤非数学案例（大小写不敏感，匹配标题、简介、标签与底座名）。 */
export function filterShowcaseCases(
  items: ShowcaseCaseItem[],
  category: ShowcaseCategoryId,
  query: string,
): ShowcaseCaseItem[] {
  const q = query.trim().toLowerCase()
  return items.filter((item) => {
    if (category !== 'all' && category !== 'math_edu' && item.category !== category) return false
    if (!q) return true
    const haystack = [item.title, item.tagline, item.categoryLabel, item.badge, ...item.tags, ...item.baseNames]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}
