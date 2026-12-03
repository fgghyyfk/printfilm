/**
 * 高级 JSON 剧本折叠编辑器：未改动时实时镜像当前剧本；改动后保留草稿，点「应用」校验并回写，
 * 「放弃修改」恢复为当前剧本。不使用 effect 同步，避免覆盖用户正在编辑的文本。
 */
import { useState } from 'react'
import type { ThreejsSpec } from '../../../api/threejs'

interface Props {
  spec: ThreejsSpec | null
  /** 校验通过后回写剧本 */
  onApply: (spec: ThreejsSpec) => void
}

/** 解析 JSON 剧本，返回剧本或错误文案。 */
function parseSpec(text: string): { spec?: ThreejsSpec; error?: string } {
  try {
    const parsed = JSON.parse(text) as ThreejsSpec
    if (!parsed || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
      return { error: 'JSON 必须包含非空的 scenes 数组' }
    }
    return { spec: parsed }
  } catch {
    return { error: 'JSON 格式有误，请检查括号与逗号' }
  }
}

/** 折叠式完整 JSON 剧本编辑器。 */
export default function ThreejsJsonEditor({ spec, onApply }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const text = draft ?? (spec ? JSON.stringify(spec, null, 2) : '')

  /** 应用草稿。 */
  function apply() {
    if (draft === null) return
    const res = parseSpec(draft)
    if (res.error || !res.spec) {
      setError(res.error || '剧本无效')
      return
    }
    onApply(res.spec)
    setDraft(null)
    setError('')
  }

  return (
    <details className="t3-json-box">
      <summary>高级：直接编辑完整 JSON 剧本{draft !== null ? '（有未应用的修改）' : ''}</summary>
      <textarea
        className="t3-json-editor"
        rows={14}
        spellCheck={false}
        value={text}
        onChange={(e) => {
          setDraft(e.target.value)
          setError('')
        }}
        aria-label="完整 JSON 剧本"
      />
      {error && <p className="t3-error" role="alert">{error}</p>}
      <div className="t3-json-actions">
        <button type="button" className="t3-mini-btn" onClick={apply} disabled={draft === null}>
          应用 JSON 到实时预览
        </button>
        <button
          type="button"
          className="t3-mini-btn"
          onClick={() => {
            setDraft(null)
            setError('')
          }}
          disabled={draft === null}
        >
          放弃修改
        </button>
      </div>
    </details>
  )
}
