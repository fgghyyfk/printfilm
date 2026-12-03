import { createJsonRequester } from './client'

export type WritingMode = 'drama' | 'short_video' | 'en'

export type DeAiLintIssue = {
  id: string
  rule: string
  category: string
  match: string
  line: number
  reason: string
  suggestion: string
}

export type DeAiLintResult = {
  mode: WritingMode
  issue_count: number
  severity: 'clean' | 'mild' | 'high'
  issues: DeAiLintIssue[]
}

export type DeAiAnnotation = {
  quote: string
  problem: string
  suggestion: string
}

export type DeAiPolishResult = {
  mode: WritingMode
  only_annotate: boolean
  polished: string
  annotations: DeAiAnnotation[]
  before_lint: DeAiLintResult
  after_lint: DeAiLintResult
  task_id: number
}

const request = createJsonRequester()

/** 剧本/台词/口播去 AI 味接口客户端。 */
export const writingApi = {
  /** 0 成本服务端规则体检（前端已有本地实时体检，此接口供批量或脚本调用）。 */
  deaiLint(payload: { text: string; mode?: WritingMode }): Promise<DeAiLintResult> {
    return request<DeAiLintResult>('/api/writing/deai-lint', {
      method: 'POST',
      body: JSON.stringify({ text: payload.text, mode: payload.mode || 'drama' }),
    })
  },

  /** 按一次标准 LLM 计费：一键去 AI 味润色或只标问题。 */
  deaiPolish(payload: {
    text: string
    mode?: WritingMode
    only_annotate?: boolean
    project_id?: number
  }): Promise<DeAiPolishResult> {
    return request<DeAiPolishResult>('/api/writing/deai-polish', {
      method: 'POST',
      body: JSON.stringify({
        text: payload.text,
        mode: payload.mode || 'drama',
        only_annotate: Boolean(payload.only_annotate),
        project_id: payload.project_id,
      }),
    })
  },
}
