/**
 * Forma AI 一句话造 3D 精模弹窗：
 * - 输入自然语言描述 → AI 自动编写 Forma-Pipe 参数化脚本 → 隔离 Rust 引擎毫秒级校验生成水密多部件 .glb
 * - 展示四视图预览 PNG、水密/面数/耗时体检结果、.glb 与 .svg 工程蓝图下载
 * - 支持展开直接微调 Forma-Pipe 代码并 3ms 零扣费重新烘焙，一键载入工作台 60fps 旋转与爆炸拆解
 */
import { useState } from 'react'
import { Box, CheckCircle2, Code2, Download, LoaderCircle, Sparkles, Wand2, X } from 'lucide-react'
import { resolveThreejsUrl } from '../../../api/threejs'
import { generateAiGlbModel, type FormaGenerateResponse } from '../../../api/threejsForma'
import { handleBillingError } from '../../../lib/billingError'
import './threejsForma.css'

const SAMPLE_PROMPTS = [
  { label: '咬合金属齿轮组', prompt: '一组高精度双咬合渐开线机械齿轮，含黑曜石底座、拉丝黄铜大齿轮、钛银小齿轮和中心轴承柱，适合机械原理科普展示' },
  { label: 'AI 芯片散热盒', prompt: '带多片散热鳍片、四个倒角螺丝安装孔、发光芯片内核与阳极氧化铝外壳的旗舰 AI 算力芯片模组' },
  { label: '奢华凹槽精华瓶', prompt: '带有旋转成型圆润瓶身、鎏金颈环、玻璃滴管帽与内胆液体的高端护肤品精华瓶，适合美妆带货爆炸拆解' },
  { label: '带把手工陶瓷杯', prompt: '带圆润抽壳杯体、弧形手柄、杯垫底座与鎏金杯口镶边的极简现代咖啡杯' },
]

interface Props {
  open: boolean
  onClose: () => void
  /** 将新生成的 .glb 精模直接应用到当前 3D 舞台 */
  onApplyModel: (model: FormaGenerateResponse) => void
}

/** AI 一句话生成多部件水密 3D 精模弹窗。 */
export default function ThreejsFormaModal({ open, onClose, onApplyModel }: Props) {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0].prompt)
  const [styleHint, setStyleHint] = useState('拉丝金属 + 阳极氧化暗黑底座 + 点缀高光亮色')
  const [busy, setBusy] = useState(false)
  const [rebaking, setRebaking] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState<FormaGenerateResponse | null>(null)
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeDraft, setCodeDraft] = useState('')

  if (!open) return null

  async function handleGenerate() {
    if (!prompt.trim()) return
    if (!localStorage.getItem('token')) {
      setErr('请先登录后再使用 AI 生成 3D 精模功能')
      return
    }
    setBusy(true)
    setErr('')
    try {
      const res = await generateAiGlbModel({ prompt: prompt.trim(), style_hint: styleHint.trim() })
      setResult(res)
      setCodeDraft(res.code)
    } catch (cause) {
      if (await handleBillingError(cause)) return
      setErr(cause instanceof Error ? cause.message : 'AI 生成 3D 精模失败')
    } finally {
      setBusy(false)
    }
  }

  async function handleRebakeCode() {
    if (!codeDraft.trim()) return
    setRebaking(true)
    setErr('')
    try {
      const res = await generateAiGlbModel({ code: codeDraft.trim(), name: result?.name || '自定义参数化精模' })
      setResult(res)
      setCodeDraft(res.code)
    } catch (cause) {
      setErr(cause instanceof Error ? cause.message : '代码重新烘焙失败')
    } finally {
      setRebaking(false)
    }
  }

  return (
    <div className="t3-forma-backdrop" role="presentation" onClick={onClose}>
      <section className="t3-forma-modal" role="dialog" aria-modal="true" aria-label="AI 一句话造 3D 精模" onClick={(e) => e.stopPropagation()}>
        <header className="t3-forma-head">
          <div>
            <h3><Sparkles size={16} /> AI 一句话造 3D 精模（Forma 参数化引擎）</h3>
            <p>毫秒级纯 Rust 严格水密建模，自动分部件独立材质，生成后可直接 60fps 旋转、一键爆炸拆解与点选改色</p>
          </div>
          <button type="button" className="t3-mini-btn" onClick={onClose} aria-label="关闭"><X size={16} /></button>
        </header>

        <div className="t3-forma-chips">
          <span>灵感示例：</span>
          {SAMPLE_PROMPTS.map((item) => (
            <button key={item.label} type="button" className="t3-mini-btn" onClick={() => setPrompt(item.prompt)}>
              {item.label}
            </button>
          ))}
        </div>

        <label className="t3-field">
          <span>描述你想生成的 3D 模型结构与部件</span>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：一个带散热鳍片、四个螺丝孔和发光芯片核心的旗舰算力盒子"
          />
        </label>

        <div className="t3-forma-row">
          <label className="t3-field" style={{ flex: 1 }}>
            <span>材质与质感偏好（可选）</span>
            <input value={styleHint} onChange={(e) => setStyleHint(e.target.value)} placeholder="如：拉丝黄铜 / 磨砂玻璃 / 哑光陶瓷" />
          </label>
          <button type="button" className="t3-forma-go" disabled={busy || !prompt.trim()} onClick={() => void handleGenerate()}>
            {busy ? <LoaderCircle size={15} className="sv-spin" /> : <Wand2 size={15} />}
            {busy ? 'AI 建模与水密校验中…' : 'AI 生成 3D 精模'}
          </button>
        </div>

        {err && <div className="t3-glb-err" role="alert">{err}</div>}

        {result && (
          <div className="t3-forma-result">
            <div className="t3-forma-preview-row">
              {result.preview_url && (
                <img
                  className="t3-forma-quad"
                  src={resolveThreejsUrl(result.preview_url)}
                  alt={`${result.name} 四视图预览`}
                />
              )}
              <div className="t3-forma-meta">
                <h4><Box size={14} /> {result.name}</h4>
                <div className="t3-forma-badges">
                  <span className="t3-forma-badge is-ok">
                    <CheckCircle2 size={12} /> {result.watertight ? '水密流形通过' : '网格就绪'}
                  </span>
                  <span className="t3-forma-badge">{result.faces.toLocaleString()} 面 / {Math.round(result.size / 1024)} KB</span>
                  <span className="t3-forma-badge">耗时 {result.exec_ms.toFixed(1)} ms</span>
                </div>
                {result.used_fallback && (
                  <p className="t3-field-hint">提示：模型结构较复杂，已启用高精度兜底机械模型，可展开下方代码微调。</p>
                )}
                <div className="t3-forma-links">
                  <a className="t3-mini-btn" href={resolveThreejsUrl(result.url)} download={`${result.name}.glb`}>
                    <Download size={12} /> 下载 .glb
                  </a>
                  {result.blueprint_url && (
                    <a className="t3-mini-btn" href={resolveThreejsUrl(result.blueprint_url)} target="_blank" rel="noreferrer">
                      <Download size={12} /> 查看 SVG 工程蓝图
                    </a>
                  )}
                  <button type="button" className="t3-mini-btn" onClick={() => setCodeOpen((v) => !v)}>
                    <Code2 size={12} /> {codeOpen ? '收起参数代码' : '微调参数代码（0 扣费）'}
                  </button>
                </div>
                <button
                  type="button"
                  className="t3-forma-apply"
                  onClick={() => {
                    onApplyModel(result)
                    onClose()
                  }}
                >
                  <Sparkles size={14} /> 载入当前 3D 舞台（60fps 旋转 & 一键爆炸拆解）→
                </button>
              </div>
            </div>

            {codeOpen && (
              <div className="t3-forma-code-box">
                <textarea rows={7} value={codeDraft} onChange={(e) => setCodeDraft(e.target.value)} spellCheck={false} />
                <button type="button" className="t3-mini-btn is-on" disabled={rebaking} onClick={() => void handleRebakeCode()}>
                  {rebaking ? <LoaderCircle size={12} className="sv-spin" /> : <Wand2 size={12} />}
                  {rebaking ? '正在重新烘焙…' : '毫秒级重新烘焙 .glb（不扣点数）'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
