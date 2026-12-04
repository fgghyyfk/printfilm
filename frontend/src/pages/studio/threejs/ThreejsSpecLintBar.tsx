/**
 * 第 2 步分镜编辑顶部的「快照撤销/重做 + 零成本分镜自动体检（Lint）+ AI 造 3D 精模」工具条。
 */
import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, LoaderCircle, Redo2, ShieldCheck, Sparkles, Undo2, Wrench } from 'lucide-react'
import type { ThreejsSpec } from '../../../api/threejs'
import { lintThreejsSpec, type ThreejsLintResponse } from '../../../api/threejsForma'

interface Props {
  spec: ThreejsSpec | null
  canUndo: boolean
  canRedo: boolean
  undoCount: number
  onUndo: () => void
  onRedo: () => void
  /** 应用一键自动修复后的剧本 */
  onApplyFixed: (fixed: ThreejsSpec) => void
  /** 定位到存在问题的那一幕 */
  onJumpScene: (idx: number) => void
  /** 打开 AI 一句话造 3D 精模弹窗 */
  onOpenForma: () => void
}

/** 分镜撤销/重做 + 零成本静态 Lint 体检条。 */
export default function ThreejsSpecLintBar({
  spec,
  canUndo,
  canRedo,
  undoCount,
  onUndo,
  onRedo,
  onApplyFixed,
  onJumpScene,
  onOpenForma,
}: Props) {
  const [checking, setChecking] = useState(false)
  const [report, setReport] = useState<ThreejsLintResponse | null>(null)
  const [err, setErr] = useState('')

  async function handleLint() {
    if (!spec) return
    setChecking(true)
    setErr('')
    try {
      const res = await lintThreejsSpec(spec)
      setReport(res)
    } catch (cause) {
      setErr(cause instanceof Error ? cause.message : '分镜体检失败')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="t3-lint-wrap">
      <div className="t3-lint-bar">
        <div className="t3-lint-group">
          <button
            type="button"
            className="t3-mini-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title="撤销上一步修改（Cmd/Ctrl + Z）"
          >
            <Undo2 size={13} /> 撤销{undoCount > 0 ? ` (${undoCount})` : ''}
          </button>
          <button
            type="button"
            className="t3-mini-btn"
            disabled={!canRedo}
            onClick={onRedo}
            title="重做（Cmd/Ctrl + Shift + Z）"
          >
            <Redo2 size={13} /> 重做
          </button>
        </div>

        <div className="t3-lint-group">
          <button
            type="button"
            className="t3-mini-btn"
            disabled={!spec || checking}
            onClick={() => void handleLint()}
            title="零成本检测标题防遮挡、旁白语速时长对齐、KPI 拥挤度与底座数据完整度"
          >
            {checking ? <LoaderCircle size={13} className="sv-spin" /> : <ShieldCheck size={13} />}
            {checking ? '体检中…' : '分镜体检（0 成本）'}
          </button>
          <button
            type="button"
            className="t3-mini-btn is-on"
            onClick={onOpenForma}
            title="用自然语言通过 Forma 参数化引擎 15ms 生成多部件水密 3D 精模并加入当前舞台"
          >
            <Sparkles size={13} /> AI 造 3D 精模
          </button>
        </div>
      </div>

      {err && <p className="t3-glb-err">{err}</p>}

      {report && (
        <div className={`t3-lint-report ${report.ok ? 'is-clean' : ''}`}>
          <div className="t3-lint-report-head">
            <span>
              {report.ok ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
              <strong>分镜健康度 {report.score} 分</strong>
              {report.ok ? ' · 排版防遮挡、时长与底座数据全部通过' : ` · 发现 ${report.issues.length} 项可优化建议`}
            </span>
            <div className="t3-lint-group">
              {report.auto_fixed_count > 0 && (
                <button
                  type="button"
                  className="t3-mini-btn is-on"
                  onClick={() => {
                    onApplyFixed(report.fixed_spec)
                    setReport({ ...report, ok: true, score: 100, issues: [], auto_fixed_count: 0 })
                  }}
                >
                  <Wrench size={12} /> 一键自动修复（{report.auto_fixed_count} 项）
                </button>
              )}
              <button type="button" className="t3-mini-btn" onClick={() => setReport(null)}>收起</button>
            </div>
          </div>

          {report.issues.length > 0 && (
            <ul className="t3-lint-list">
              {report.issues.map((item, idx) => (
                <li key={`${item.code}-${idx}`} className={`is-${item.severity}`}>
                  {item.severity === 'info' ? <Info size={12} /> : <AlertTriangle size={12} />}
                  <span>{item.message}</span>
                  {item.scene_idx >= 0 && (
                    <button type="button" className="t3-lint-jump" onClick={() => onJumpScene(item.scene_idx)}>
                      定位第 {item.scene_idx + 1} 幕
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
