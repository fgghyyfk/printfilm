/** 工作台顶部三步进度条：可随时自由切换，已到达的步骤标记完成。 */
import { Check } from 'lucide-react'
import type { StudioStep } from './threejsStudioModel'

const STEPS: Array<{ id: StudioStep; title: string; desc: string }> = [
  { id: 1, title: '选题与脚本规划', desc: '先专注内容，AI 拆镜' },
  { id: 2, title: '分镜编辑与 3D 底座', desc: '整片统一 / 逐幕独立选底座' },
  { id: 3, title: '画面风格与渲染导出', desc: '画幅色盘配音，一键成片' },
]

interface Props {
  step: StudioStep
  /** 是否已有可编辑剧本（无剧本时第 2/3 步只提示不阻断） */
  hasSpec: boolean
  onChange: (step: StudioStep) => void
}

/** 三步进度条。 */
export default function ThreejsStepper({ step, hasSpec, onChange }: Props) {
  return (
    <nav className="t3-stepper" aria-label="创作步骤">
      {STEPS.map((item, i) => {
        const done = hasSpec && item.id < step
        return (
          <button
            key={item.id}
            type="button"
            className={`t3-step ${step === item.id ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
            aria-current={step === item.id ? 'step' : undefined}
            onClick={() => onChange(item.id)}
          >
            <span className="t3-step-dot">{done ? <Check size={14} /> : item.id}</span>
            <span className="t3-step-text">
              <strong>{item.title}</strong>
              <small>{item.desc}</small>
            </span>
            {i < STEPS.length - 1 && <span className="t3-step-line" aria-hidden="true" />}
          </button>
        )
      })}
    </nav>
  )
}
