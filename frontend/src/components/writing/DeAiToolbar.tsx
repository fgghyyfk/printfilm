import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, ListChecks, Sparkles } from 'lucide-react'
import {
  writingApi,
  type DeAiAnnotation,
  type DeAiPolishResult,
  type WritingMode,
} from '../../api/writing'
import { handleBillingError } from '../../lib/billingError'
import { lintAiFlavorLocal } from './deAiLint'
import './deAiToolbar.css'

type DeAiToolbarProps = {
  /** 当前编辑区文本 */
  text: string
  /** 场景模式：drama 短剧剧本与分镜 / short_video 科普与口播 / en 英文 */
  mode?: WritingMode
  /** 应用改写后的回调（只读场景可省略） */
  onApply?: (nextText: string) => void
  /** 可选漫剧项目 ID，用于计费流水归属 */
  projectId?: number
  /** 是否禁用操作按钮（如只读态或父级保存中） */
  disabled?: boolean
  /** 紧凑模式（适合卡片内嵌） */
  compact?: boolean
  /** 深色容器适配（如 3D 工作室卡片） */
  dark?: boolean
}

/** 剧本/台词/口播去 AI 味工具栏：0 成本实时标红 + 一键说人话对比弹窗 + AI 只标问题。 */
export function DeAiToolbar({
  text,
  mode = 'drama',
  onApply,
  projectId,
  disabled = false,
  compact = false,
  dark = false,
}: DeAiToolbarProps) {
  const trimmed = (text || '').trim()
  const lint = useMemo(() => lintAiFlavorLocal(text || '', mode), [text, mode])

  const [showLintPanel, setShowLintPanel] = useState(false)
  const [busyMode, setBusyMode] = useState<'polish' | 'annotate' | null>(null)
  const [error, setError] = useState('')
  const [annotations, setAnnotations] = useState<DeAiAnnotation[] | null>(null)
  const [preview, setPreview] = useState<DeAiPolishResult | null>(null)
  const [editablePolished, setEditablePolished] = useState('')

  const canRunAi = Boolean(trimmed.length >= 2) && !disabled && busyMode === null

  async function runPolish(onlyAnnotate: boolean) {
    if (!canRunAi) return
    setBusyMode(onlyAnnotate ? 'annotate' : 'polish')
    setError('')
    try {
      const res = await writingApi.deaiPolish({
        text: trimmed,
        mode,
        only_annotate: onlyAnnotate,
        project_id: projectId,
      })
      if (onlyAnnotate) {
        setAnnotations(res.annotations || [])
        setShowLintPanel(false)
      } else {
        setPreview(res)
        setEditablePolished(res.polished || trimmed)
      }
    } catch (err) {
      if (await handleBillingError(err)) return
      setError(err instanceof Error ? err.message : '去 AI 味处理失败，请稍后重试')
    } finally {
      setBusyMode(null)
    }
  }

  function handleConfirmApply() {
    if (onApply && editablePolished.trim()) {
      onApply(editablePolished)
    }
    setPreview(null)
    setAnnotations(null)
  }

  const badgeClass =
    lint.severity === 'clean'
      ? 'deai-badge is-clean'
      : lint.severity === 'mild'
        ? 'deai-badge is-mild'
        : 'deai-badge is-high'

  return (
    <div className={`deai-wrap${compact ? ' is-compact' : ''}${dark ? ' is-dark' : ''}`}>
      <div className="deai-bar">
        <div className="deai-bar-left">
          <button
            type="button"
            className={badgeClass}
            onClick={() => {
              if (lint.issue_count > 0) setShowLintPanel((prev) => !prev)
            }}
            title={lint.issue_count > 0 ? '点击展开/收起 0 成本规则命中明细' : '本地规则未检出明显 AI 模板味'}
          >
            {lint.issue_count === 0 ? (
              <>
                <CheckCircle2 size={13} strokeWidth={2.2} />
                <span>{trimmed ? '规则体检：表达自然' : '规则体检就绪'}</span>
              </>
            ) : (
              <>
                <AlertTriangle size={13} strokeWidth={2.2} />
                <span>发现 {lint.issue_count} 处 AI 味{showLintPanel ? ' ▲' : ' ▼'}</span>
              </>
            )}
          </button>
        </div>

        <div className="deai-bar-actions">
          <button
            type="button"
            className="deai-btn"
            disabled={!canRunAi}
            onClick={() => void runPolish(true)}
            title="调用 AI 逐条标出问题片段与改法，不覆盖你的原文"
          >
            <ListChecks size={13} strokeWidth={2.1} />
            <span>{busyMode === 'annotate' ? '正在标问题…' : 'AI 只标问题'}</span>
          </button>
          {onApply ? (
            <button
              type="button"
              className="deai-btn is-primary"
              disabled={!canRunAi}
              onClick={() => void runPolish(false)}
              title="按一次标准文本调用计费，保留场标题、△、@asset 与 [[关键词]]，弹窗确认后再替换"
            >
              <Sparkles size={13} strokeWidth={2.1} />
              <span>{busyMode === 'polish' ? '正在说人话…' : '一键说人话'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="deai-error">{error}</p> : null}

      {showLintPanel && lint.issues.length > 0 ? (
        <div className="deai-panel">
          <div className="deai-panel-head">
            <span>0 成本实时体检（命中 {lint.issue_count} 处，供参考）</span>
            <button type="button" className="deai-panel-close" onClick={() => setShowLintPanel(false)}>
              收起
            </button>
          </div>
          <ul className="deai-issue-list">
            {lint.issues.map((item) => (
              <li key={item.id} className="deai-issue-item">
                <div className="deai-issue-top">
                  <span className="deai-issue-tag">{item.category}</span>
                  <span className="deai-issue-match">「{item.match}」</span>
                  <span className="deai-issue-line">第 {item.line} 行</span>
                </div>
                <div className="deai-issue-tip">
                  {item.reason} 建议：{item.suggestion}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {annotations !== null ? (
        <div className="deai-panel">
          <div className="deai-panel-head">
            <span>
              {annotations.length > 0
                ? `AI 审稿标注（共 ${annotations.length} 处，未改动原文）`
                : 'AI 审稿结论：这段表达已经比较自然，暂无需修改'}
            </span>
            <button type="button" className="deai-panel-close" onClick={() => setAnnotations(null)}>
              关闭
            </button>
          </div>
          {annotations.length > 0 ? (
            <ul className="deai-issue-list">
              {annotations.map((ann, index) => (
                <li key={`${ann.quote}-${index}`} className="deai-issue-item">
                  <div className="deai-issue-top">
                    <span className="deai-issue-tag">建议 #{index + 1}</span>
                    <span className="deai-issue-match">「{ann.quote}」</span>
                  </div>
                  <div className="deai-issue-tip">问题：{ann.problem}</div>
                  {ann.suggestion ? <div className="deai-issue-tip">改法：{ann.suggestion}</div> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {preview ? (
        <div className="deai-modal-backdrop" onClick={() => setPreview(null)}>
          <div className="deai-modal" onClick={(e) => e.stopPropagation()}>
            <div className="deai-modal-head">
              <h4>去 AI 味润色预览（确认后才会替换）</h4>
              <span className="deai-modal-stat">
                规则命中：{preview.before_lint.issue_count} 处 → {preview.after_lint.issue_count} 处
              </span>
            </div>
            <div className="deai-modal-grid">
              <div className="deai-modal-col">
                <label>原文</label>
                <pre className="deai-modal-pre">{trimmed}</pre>
              </div>
              <div className="deai-modal-col">
                <label>改写稿（应用前可继续微调）</label>
                <textarea
                  className="deai-modal-textarea"
                  value={editablePolished}
                  onChange={(e) => setEditablePolished(e.target.value)}
                />
              </div>
            </div>
            <div className="deai-modal-foot">
              <button type="button" className="deai-btn" onClick={() => setPreview(null)}>
                取消
              </button>
              <button type="button" className="deai-btn is-primary" onClick={handleConfirmApply}>
                应用改写
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
