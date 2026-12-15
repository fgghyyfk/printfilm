/** CLI 下载清单、智能体技能文档与个人 API 密钥管理接口。 */

import { API_BASE, createJsonRequester, requestResponse } from './client'
import type { CliManifest, CliScopeOption } from '../lib/cliConfig'

const request = createJsonRequester()

export type ApiKeyItem = {
  id: number
  name: string
  key_prefix: string
  scopes: string[]
  status: 'active' | 'revoked' | 'expired'
  last_used_at: string | null
  expires_at: string | null
  revoked_at: string | null
  created_at: string | null
}

export type ApiKeyListResponse = {
  items: ApiKeyItem[]
  available_scopes: CliScopeOption[]
}

export type CreateApiKeyResponse = {
  item: ApiKeyItem
  token: string
}

export type HealthCheckResponse = {
  ok: boolean
  app?: string
  ark_mock?: boolean
  models?: Record<string, string>
}

export const cliApi = {
  /** 获取全部 CLI 工具类元数据、版本与下载地址（公开）。 */
  manifest: (serverUrl?: string) => {
    const qs = serverUrl ? `?${new URLSearchParams({ server_url: serverUrl })}` : ''
    return request<CliManifest>(`/api/cli/manifest${qs}`)
  },

  /** 获取当前服务端 SKILL.md 文本内容（公开）。 */
  skillMarkdown: async (serverUrl?: string): Promise<string> => {
    const qs = serverUrl ? `?${new URLSearchParams({ server_url: serverUrl })}` : ''
    const res = await requestResponse(`/api/cli/skill${qs}`)
    return res.text()
  },

  /** 检查后端服务健康摘要，用于页面在线连通性诊断。 */
  health: () => request<HealthCheckResponse>('/api/health'),

  /** 获取当前用户的个人 API 密钥列表（需登录）。 */
  listKeys: () => request<ApiKeyListResponse>('/api/cli/keys'),

  /** 创建新的个人 API 密钥，返回一次性完整明文 token（需登录）。 */
  createKey: (body: { name: string; scopes: string[]; expires_days: number | null }) =>
    request<CreateApiKeyResponse>('/api/cli/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),

  /** 吊销指定 ID 的 API 密钥（需登录）。 */
  revokeKey: (keyId: number) =>
    request<{ ok: boolean; item: ApiKeyItem }>(`/api/cli/keys/${keyId}`, {
      method: 'DELETE',
    }),

  /** 构造直接浏览器下载 ZIP / SKILL.md 的绝对地址。 */
  downloadBundleUrl: (serverUrl?: string) => {
    const base = API_BASE.replace(/\/+$/, '')
    const qs = serverUrl ? `?${new URLSearchParams({ server_url: serverUrl })}` : ''
    return `${base}/api/cli/download/bundle${qs}`
  },

  downloadSkillUrl: (serverUrl?: string) => {
    const base = API_BASE.replace(/\/+$/, '')
    const params = new URLSearchParams({ download: '1' })
    if (serverUrl) params.set('server_url', serverUrl)
    return `${base}/api/cli/skill?${params}`
  },
}
