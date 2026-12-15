/** Three.js 科普底座工作台 API 客户端（支持 18 套底座、3 种风格类型、分类、搭配组合、1~6 年级数学课与 36 集数学案例馆）。 */
import { API_BASE, createJsonRequester } from './client'

const request = createJsonRequester()

export type ThreejsBaseId =
  | 'knowledge_charts'
  | 'stage_pk'
  | 'exploded_anatomy'
  | 'micro_particles'
  | 'orbit_ecosystem'
  | 'factory_pipeline'
  | 'globe_route'
  | 'timeline_evolution'
  | 'cartoon_island'
  | 'cartoon_classroom'
  | 'cartoon_town'
  | 'cartoon_versus'
  | 'cartoon_office'
  | 'math_tenframe'
  | 'math_array_grid'
  | 'math_bar_model'
  | 'math_fraction_pie'
  | 'math_geometry_net'
  | 'math_balance_scale'
  | 'sci_circuit_lab'
  | 'sci_solar_orrery'
  | 'sci_molecule_bond'
  | 'sci_optics_prism'
  | 'biz_funnel_flow'
  | 'biz_compound_tower'
  | 'biz_radar_matrix'
  | 'biz_supply_hub'
  | 'glb_showcase'

export type ThreejsMascotMode = 'none' | '2d_sprite' | 'procedural'

export interface ThreejsGlbModel {
  id: string
  name: string
  category: string
  desc: string
  url: string
  default_animation?: 'turntable' | 'explode' | 'floating_scan' | 'hero_orbit' | 'chibi_idle'
  default_theme?: string
  is_custom?: boolean
}

/** 渲染引擎档位：threejs 标准版（WebGL） / blender 电影级 EEVEE GPU / blender_cycles 漫剧光追 Cycles GPU */
export type ThreejsRenderEngine = 'threejs' | 'blender' | 'blender_cycles'

export interface ThreejsRenderEngineMeta {
  id: ThreejsRenderEngine
  name: string
  badge: string
  desc: string
  rate_fen_per_sec: number
  available: boolean
  active_jobs?: number
}

/** 底座一级风格类型：小学数学 / 理化生实验 / 商业财经 / 卡通微缩风 / 科技信息流 */
export type ThreejsStyleGroupId = 'math_edu' | 'science_lab' | 'biz_finance' | 'cartoon' | 'tech'

export interface ThreejsStyleGroup {
  id: ThreejsStyleGroupId
  name: string
  badge: string
  desc: string
}

export interface ThreejsBaseCategory {
  id: string
  name: string
}

export interface ThreejsStyleTone {
  id: string
  name: string
  desc: string
}

export interface ThreejsComboPreset {
  id: string
  name: string
  desc: string
  base_ids: ThreejsBaseId[]
  style_group?: ThreejsStyleGroupId
}

export interface ThreejsKpiItem {
  label: string
  from?: number
  to: number
  decimals?: number
  prefix?: string
  suffix?: string
  badge?: string
  note?: string
}

export interface ThreejsSceneSpec {
  id: string
  base: ThreejsBaseId
  theme?: string
  stepLabel?: string
  title: string
  subtitle?: string
  start?: number
  duration: number
  kpis?: ThreejsKpiItem[]
  subtitles?: Array<{ text: string; start?: number; end?: number }>
  config: Record<string, unknown>
}

export interface ThreejsBaseMeta {
  id: ThreejsBaseId
  category: string
  /** 一级风格类型（旧数据缺省视为 tech） */
  style_group?: ThreejsStyleGroupId
  name: string
  tag: string
  description: string
  default_theme: string
  thumbnail?: string
  sample_scene?: ThreejsSceneSpec
}

export interface ThreejsThemeMeta {
  id: string
  name: string
  primary: string
  secondary: string
}

export interface ThreejsMascotModeMeta {
  id: ThreejsMascotMode
  name: string
  desc: string
}

export interface ThreejsSpec {
  series: string
  theme: string
  aspect: '9:16' | '16:9'
  fps: number
  bpm?: number
  total_duration?: number
  scenes: ThreejsSceneSpec[]
}

export interface ThreejsPresetItem {
  id: string
  name: string
  summary: string
  /** 预设所属分组：'math_edu' 为小学数学课程，缺省为综合科普示例 */
  group?: string
  /** 年级徽章（一年级 ~ 六年级），仅数学课程有 */
  grade?: string
  spec: ThreejsSpec
}

export interface ThreejsCatalog {
  /** 一级风格类型（先选类型，再选底座）；旧后端可能缺省 */
  style_groups?: ThreejsStyleGroup[]
  categories: ThreejsBaseCategory[]
  bases: ThreejsBaseMeta[]
  combos: ThreejsComboPreset[]
  style_tones: ThreejsStyleTone[]
  themes: ThreejsThemeMeta[]
  mascot_modes: ThreejsMascotModeMeta[]
  presets: ThreejsPresetItem[]
  glb_models?: ThreejsGlbModel[]
  studio_url: string
  /** 双档位渲染引擎目录与在线状态 */
  render_engines?: ThreejsRenderEngineMeta[]
}

export interface ThreejsRenderTask {
  task_id: number
  status: string
  progress: number
  stage: string
  error_message?: string | null
  title: string
  aspect: '9:16' | '16:9'
  render_engine?: ThreejsRenderEngine
  duration?: number | null
  video_url?: string | null
  cover_url?: string | null
  spec_url?: string | null
  synced_spec?: ThreejsSpec | null
  created_at?: string | null
  finished_at?: string | null
  /** 提交时预扣（冻结）的点数，单位分 */
  billing_estimate_fen?: number
  /** 计费状态：none / frozen / settled / skipped 等 */
  billing_status?: string
}

/** 配音引擎策略：auto 平台默认 / edge_tts 免费老师声 / local_indextts 局域网 / none 无配音 */
export type ThreejsTtsProvider = 'auto' | 'edge_tts' | 'local_indextts' | 'none'

/** 背景音乐策略：auto 平台曲库 / math_bgm 小学课堂纯音乐 / acestep / none */
export type ThreejsBgmMode = 'auto' | 'math_bgm' | 'acestep' | 'none'

/** 提交渲染请求体 */
export interface ThreejsRenderRequest {
  spec: ThreejsSpec
  aspect: '9:16' | '16:9'
  fps: number
  render_engine?: ThreejsRenderEngine
  voice_id: string
  tts_provider?: ThreejsTtsProvider
  bgm_mode?: ThreejsBgmMode
  mascot_mode?: ThreejsMascotMode
  mascot_image_url?: string
}

/** 报价请求体：只含影响价格的参数 */
export type ThreejsQuoteRequest = Pick<
  ThreejsRenderRequest,
  'spec' | 'aspect' | 'fps' | 'render_engine' | 'voice_id' | 'tts_provider' | 'bgm_mode'
>

/** 渲染导出报价（金额单位：分） */
export interface ThreejsQuoteResponse {
  billing_enabled: boolean
  render_engine?: ThreejsRenderEngine
  total_seconds: number
  scene_count: number
  fps: number
  rate_fen_per_sec: number
  fps_multiplier: number
  render_fen: number
  tts_fen: number
  estimated_fen: number
  aspect: '9:16' | '16:9'
  bgm_mode: ThreejsBgmMode
  /** 当前可用余额（余额 - 冻结）；未登录为 null */
  balance_fen: number | null
  sufficient: boolean
}

/** 将后端 /static 相对地址解析为完整可访问地址。 */
export function resolveThreejsUrl(url?: string | null): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  return `${API_BASE}${url.startsWith('/') ? url : `/${url}`}`
}

/** 获取可用 Three.js 科普底座、分类、推荐组合、风格、主题与预设目录。 */
export function getThreejsCatalog(): Promise<ThreejsCatalog> {
  return request<ThreejsCatalog>('/api/threejs/catalog')
}

/**
 * 调用平台 LLM 按选题与表达风格规划结构化 3D 科普分镜 JSON。
 * base_ids 为空（或省略）时由后端按 scene_count（1~8）自动推荐每幕底座。
 */
export function planThreejsSpec(body: {
  topic: string
  source_mode: 'idea' | 'copy'
  style_tone: string
  scene_count?: number
  base_ids?: ThreejsBaseId[]
  theme: string
  aspect: '9:16' | '16:9'
  mascot_mode: ThreejsMascotMode
  mascot_image_url?: string
}): Promise<{ task_id: number; spec: ThreejsSpec; used_fallback: boolean }> {
  return request('/api/threejs/plan', { method: 'POST', body: JSON.stringify(body) })
}

/** 提交 Three.js 科普底座异步渲染任务（余额不足返回 402，由全局计费提示接管）。 */
export function submitThreejsRender(body: ThreejsRenderRequest): Promise<ThreejsRenderTask> {
  return request('/api/threejs/render', { method: 'POST', body: JSON.stringify(body) })
}

/** 获取渲染导出点数报价；已登录时附带可用余额与是否足额。 */
export function quoteThreejsRender(body: ThreejsQuoteRequest): Promise<ThreejsQuoteResponse> {
  return request<ThreejsQuoteResponse>('/api/threejs/quote', { method: 'POST', body: JSON.stringify(body) })
}

/** 查询单个 Three.js 渲染任务状态。 */
export function getThreejsTask(taskId: number): Promise<ThreejsRenderTask> {
  return request<ThreejsRenderTask>(`/api/threejs/tasks/${taskId}`)
}

/** 查询用户最近的 Three.js 科普渲染记录。 */
export function listThreejsHistory(limit = 10): Promise<{ items: ThreejsRenderTask[] }> {
  return request<{ items: ThreejsRenderTask[] }>(`/api/threejs/history?limit=${limit}`)
}

/** 查询官方 Blender 精模 .glb 与当前用户个人上传模型库。 */
export function listGlbModels(): Promise<{ official: ThreejsGlbModel[]; custom: ThreejsGlbModel[] }> {
  return request<{ official: ThreejsGlbModel[]; custom: ThreejsGlbModel[] }>('/api/threejs/models')
}

/** 上传自定义 .glb 或 Blender .blend（服务端自动用 Blender 4.5 转为网页 .glb）。 */
export async function uploadGlbOrBlend(file: File): Promise<{
  id: string
  name: string
  url: string
  size: number
  converted_from_blend: boolean
}> {
  const form = new FormData()
  form.append('file', file)
  const token = localStorage.getItem('token')
  const resp = await fetch(`${API_BASE}/api/threejs/models/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  })
  const data = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(String((data as { detail?: string }).detail || '上传或转换模型失败'))
  }
  return data
}

/* ---------- 小学数学 1~6 年级 3D 动画课程案例馆（公开只读） ---------- */

export type MathDomainId = 'number_ops' | 'word_problems' | 'geometry' | 'algebra_ratio'

export interface MathCurriculumGrade {
  grade: number
  label: string
  stage: string
  subtitle: string
  focus_points: string[]
  course_count: number
}

export interface MathCurriculumDomain {
  id: MathDomainId
  label: string
  desc: string
  course_count: number
}

export interface MathCurriculumSummary {
  id: string
  grade: number
  grade_label: string
  stage: string
  episode_no: number
  domain: MathDomainId
  domain_label: string
  title: string
  tagline: string
  knowledge_points: string[]
  pitfall: string
  mantra: string
  bases_used: ThreejsBaseId[]
  base_names: string[]
  primary_base: ThreejsBaseId
  scene_count: number
  total_duration: number
  duration_label: string
  thumbnail: string
}

export interface MathCourseChapter {
  index: number
  id: string
  title: string
  subtitle: string
  step_label: string
  base: ThreejsBaseId
  base_name: string
  start: number
  duration: number
}

export interface MathCurriculumDetail extends MathCurriculumSummary {
  spec: ThreejsSpec
  chapters: MathCourseChapter[]
  studio_url: string
}

export interface MathCurriculumResponse {
  grades: MathCurriculumGrade[]
  domains: MathCurriculumDomain[]
  bases: Array<{ id: ThreejsBaseId; name: string; thumbnail: string }>
  stats: {
    course_count: number
    grade_count: number
    base_count: number
    scene_count: number
    total_minutes: number
    min_duration: number
    max_duration: number
  }
  studio_url: string
  filters: { grade: number | null; domain: string | null; q: string }
  courses: MathCurriculumSummary[]
}

/** 获取数学课程案例馆（可按年级、领域、关键词筛选；只含摘要，不含完整 spec）。 */
export function getMathCurriculum(params: { grade?: number | null; domain?: string | null; q?: string } = {}): Promise<MathCurriculumResponse> {
  const qs = new URLSearchParams()
  if (params.grade) qs.set('grade', String(params.grade))
  if (params.domain) qs.set('domain', params.domain)
  if (params.q?.trim()) qs.set('q', params.q.trim())
  const query = qs.toString()
  return request<MathCurriculumResponse>(`/api/threejs/math-curriculum${query ? `?${query}` : ''}`)
}

/** 获取单集数学课程完整详情（含可直接播放 / 二创的 spec 与章节大纲）。 */
export function getMathCourse(courseId: string): Promise<MathCurriculumDetail> {
  return request<MathCurriculumDetail>(`/api/threejs/math-curriculum/${encodeURIComponent(courseId)}`)
}

/** 老师配音的一句字幕（秒数相对本幕起点，text 保留 [[高亮]] 标记）。 */
export interface MathAudioCue {
  text: string
  start: number
  end: number
}

/** 单幕配音：清单中未就绪时 audio_url / duration / cues 为 null。 */
export interface MathSceneAudioItem {
  scene_idx: number
  ready?: boolean
  audio_url: string | null
  duration: number | null
  cues: MathAudioCue[] | null
  has_bgm?: boolean
  voice?: string
}

/** 单集配音缓存清单（只读，不触发合成）。 */
export interface MathCourseAudioManifest {
  course_id: string
  ready_count: number
  total_count: number
  scenes: MathSceneAudioItem[]
}

/** 查询单集各幕老师配音是否已缓存。 */
export function getMathAudioManifest(courseId: string): Promise<MathCourseAudioManifest> {
  return request<MathCourseAudioManifest>(`/api/threejs/math-curriculum/${encodeURIComponent(courseId)}/audio-manifest`)
}

/** 获取某一幕老师配音（未缓存时后端即时合成，可能耗时数秒）。 */
export function getMathSceneAudio(courseId: string, sceneIdx: number): Promise<MathSceneAudioItem> {
  return request<MathSceneAudioItem>(
    `/api/threejs/math-curriculum/${encodeURIComponent(courseId)}/scenes/${sceneIdx}/audio`,
  )
}

/** Three.js 工作台与数学案例馆 API 聚合对象。 */
export const threejsApi = {
  getCatalog: getThreejsCatalog,
  planSpec: planThreejsSpec,
  submitRender: submitThreejsRender,
  quoteRender: quoteThreejsRender,
  getTask: getThreejsTask,
  listHistory: listThreejsHistory,
  getMathCurriculum,
  getMathCourse,
  getMathAudioManifest,
  getMathSceneAudio,
}
