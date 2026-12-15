/** Forma AI 参数化 3D 造模（.glb + 四视图 + 蓝图）与 3D 分镜确定性自动 Lint API 客户端。 */
import { API_BASE, createJsonRequester } from './client'
import type { ThreejsSpec } from './threejs'

const request = createJsonRequester()

export interface Image3dStatus {
  available: boolean
  provider: string
  engine_label: string
  supports_texture: boolean
  setup_hint: string
}

export interface Image3dGenerateResponse {
  id: string
  name: string
  url: string
  reference_url: string
  size: number
  provider: string
  elapsed_sec: number
}

export interface FormaAiStatus {
  available: boolean
  version: string
  workers: number
}

export interface FormaGenerateResponse {
  id: string
  name: string
  url: string
  preview_url: string
  blueprint_url: string
  code: string
  size: number
  verts: number
  faces: number
  watertight: boolean
  exec_ms: number
  attempts: number
  used_fallback: boolean
  task_id: number | null
}

export interface ThreejsLintIssue {
  scene_idx: number
  severity: 'error' | 'warning' | 'info'
  code: string
  message: string
  fixable: boolean
}

export interface ThreejsLintResponse {
  ok: boolean
  score: number
  issues: ThreejsLintIssue[]
  auto_fixed_count: number
  fixed_spec: ThreejsSpec
}

/** 查询隔离 Forma 3D 建模服务是否在线。 */
export function getFormaAiStatus(): Promise<FormaAiStatus> {
  return request<FormaAiStatus>('/api/threejs/models/ai-status')
}

/** AI 一句话生成多部件水密 .glb 精模，或直接执行微调后的 Forma-Pipe 脚本。 */
export function generateAiGlbModel(body: {
  prompt?: string
  name?: string
  style_hint?: string
  code?: string
}): Promise<FormaGenerateResponse> {
  return request<FormaGenerateResponse>('/api/threejs/models/generate-ai', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

/** 对 Three.js 3D 分镜做零成本确定性静态体检与一键修复。 */
export function lintThreejsSpec(spec: ThreejsSpec): Promise<ThreejsLintResponse> {
  return request<ThreejsLintResponse>('/api/threejs/lint', {
    method: 'POST',
    body: JSON.stringify({ spec }),
  })
}

/** 查询图生 3D（Image-to-3D）引擎在线状态与配置指引。 */
export function getImage3dStatus(): Promise<Image3dStatus> {
  return request<Image3dStatus>('/api/threejs/models/image3d-status')
}

/** 上传单张角色参考图生成带贴图 .glb 模型（支持本地 RTX 3090 Hunyuan3D/TRELLIS 或云端 Tripo/Meshy）。 */
export async function generateGlbFromImage(
  file: File,
  opts?: { name?: string; style?: string; withTexture?: boolean },
): Promise<Image3dGenerateResponse> {
  const form = new FormData()
  form.append('image', file)
  if (opts?.name) form.append('name', opts.name)
  form.append('style', opts?.style || 'chibi_clay')
  form.append('with_texture', opts?.withTexture === false ? 'false' : 'true')

  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}/api/threejs/models/image-to-3d`, {
    method: 'POST',
    headers,
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(String((data as { detail?: string }).detail || `图生 3D 失败（HTTP ${res.status}）`))
  }
  return data as Image3dGenerateResponse
}
