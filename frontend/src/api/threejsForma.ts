/** Forma AI 参数化 3D 造模（.glb + 四视图 + 蓝图）与 3D 分镜确定性自动 Lint API 客户端。 */
import { createJsonRequester } from './client'
import type { ThreejsSpec } from './threejs'

const request = createJsonRequester()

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
