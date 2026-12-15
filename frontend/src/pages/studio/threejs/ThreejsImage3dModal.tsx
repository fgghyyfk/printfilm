/**
 * 参考图一键转 3D 角色（Image-to-3D）弹窗：
 * - 上传单张 Q 版角色参考图（如橘子兽、卡通动物/盲盒立绘）
 * - 自动探测服务端图生 3D 引擎（本地 RTX 3090 Hunyuan3D-2/TRELLIS、Tripo3D 或 Meshy）
 * - 生成带 PBR 贴图的 `.glb` 后一键挂载到 3D 展台或办公室小剧场角色位
 */
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Download, ImagePlus, LoaderCircle, Sparkles, Wand2, X } from 'lucide-react'
import { resolveThreejsUrl } from '../../../api/threejs'
import {
  generateGlbFromImage,
  getImage3dStatus,
  type Image3dGenerateResponse,
  type Image3dStatus,
} from '../../../api/threejsForma'
import './threejsForma.css'

interface Props {
  open: boolean
  onClose: () => void
  /** 将生成的 `.glb` 应用到当前 3D 舞台或办公室角色位 */
  onApplyModel: (model: Image3dGenerateResponse) => void
}

export default function ThreejsImage3dModal({ open, onClose, onApplyModel }: Props) {
  const [status, setStatus] = useState<Image3dStatus | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [name, setName] = useState('橘子兽角色')
  const [style, setStyle] = useState<'chibi_clay' | 'anime' | 'realistic'>('chibi_clay')
  const [withTexture, setWithTexture] = useState(true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState<Image3dGenerateResponse | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    let alive = true
    getImage3dStatus()
      .then((res) => { if (alive) setStatus(res) })
      .catch(() => {})
    return () => { alive = false }
  }, [open])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  if (!open) return null

  function handlePickFile(next: File | null) {
    if (!next) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(next)
    setPreviewUrl(URL.createObjectURL(next))
    setErr('')
    setResult(null)
    if (!name.trim()) {
      setName(next.name.replace(/\.[^.]+$/, '').slice(0, 20) || '3D角色')
    }
  }

  async function handleGenerate() {
    if (!file) {
      setErr('请先选择一张角色参考图（建议纯色背景、正面或微侧全身图）')
      return
    }
    if (!localStorage.getItem('token')) {
      setErr('请先登录后再使用参考图转 3D 模型功能')
      return
    }
    setBusy(true)
    setErr('')
    try {
      const res = await generateGlbFromImage(file, { name: name.trim(), style, withTexture })
      setResult(res)
    } catch (cause) {
      setErr(cause instanceof Error ? cause.message : '参考图转 3D 失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="t3-forma-backdrop" role="presentation" onClick={onClose}>
      <section className="t3-forma-modal" role="dialog" aria-modal="true" aria-label="参考图一键转 3D 角色" onClick={(e) => e.stopPropagation()}>
        <header className="t3-forma-head">
          <div>
            <h3><ImagePlus size={16} /> 参考图转 3D 角色（Image-to-3D）</h3>
            <p>上传一张 Q 版萌兽或人物参考图，自动生成带贴图 `.glb` 角色资产，可直接载入展台或办公室小剧场</p>
          </div>
          <button type="button" className="t3-mini-btn" onClick={onClose} aria-label="关闭"><X size={16} /></button>
        </header>

        {status && (
          <div className="t3-forma-badges" style={{ marginBottom: 8 }}>
            <span className={`t3-forma-badge ${status.available ? 'is-ok' : ''}`}>
              {status.available ? `已就绪 · ${status.engine_label}` : `待配置 · ${status.engine_label}`}
            </span>
          </div>
        )}

        {status && !status.available && (
          <div className="t3-field-hint" style={{ whiteSpace: 'pre-line', marginBottom: 10 }}>
            {status.setup_hint}
          </div>
        )}

        <div className="t3-forma-row" style={{ alignItems: 'center' }}>
          <button type="button" className="t3-mini-btn is-on" onClick={() => inputRef.current?.click()}>
            <ImagePlus size={14} /> {file ? '更换参考图' : '选择参考图（PNG / JPG / WebP）'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => handlePickFile(e.target.files?.[0] || null)}
          />
          {file && <span className="t3-field-hint">{file.name}（{Math.round(file.size / 1024)} KB）</span>}
        </div>

        {previewUrl && (
          <div style={{ margin: '10px 0', display: 'flex', gap: 12, alignItems: 'center' }}>
            <img
              src={previewUrl}
              alt="参考图预览"
              style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 12, border: '1px solid rgba(255,255,255,0.16)' }}
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label className="t3-field">
                <span>角色模型名称</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：橘子兽主角" />
              </label>
              <div className="t3-forma-chips">
                <span>质感偏好：</span>
                {[
                  { id: 'chibi_clay', label: 'Q 版软陶粘土' },
                  { id: 'anime', label: '二次元盲盒' },
                  { id: 'realistic', label: '写实 PBR' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`t3-mini-btn ${style === opt.id ? 'is-on' : ''}`}
                    onClick={() => setStyle(opt.id as 'chibi_clay' | 'anime' | 'realistic')}
                  >
                    {opt.label}
                  </button>
                ))}
                <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <input type="checkbox" checked={withTexture} onChange={(e) => setWithTexture(e.target.checked)} />
                  生成彩色贴图
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="t3-forma-row" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="t3-forma-go"
            disabled={busy || !file}
            onClick={() => void handleGenerate()}
          >
            {busy ? <LoaderCircle size={15} className="sv-spin" /> : <Wand2 size={15} />}
            {busy ? '正在生成 3D 角色模型（约 20~40s）…' : '一键生成 3D 角色 .glb'}
          </button>
        </div>

        {err && <div className="t3-glb-err" role="alert">{err}</div>}

        {result && (
          <div className="t3-forma-result">
            <div className="t3-forma-meta">
              <h4><CheckCircle2 size={14} /> {result.name}</h4>
              <div className="t3-forma-badges">
                <span className="t3-forma-badge is-ok">生成成功 · {result.provider}</span>
                <span className="t3-forma-badge">{Math.round(result.size / 1024)} KB</span>
                <span className="t3-forma-badge">耗时 {result.elapsed_sec}s</span>
              </div>
              <div className="t3-forma-links">
                <a className="t3-mini-btn" href={resolveThreejsUrl(result.url)} download={`${result.name}.glb`}>
                  <Download size={12} /> 下载 .glb
                </a>
                <button
                  type="button"
                  className="t3-forma-apply"
                  onClick={() => {
                    onApplyModel(result)
                    onClose()
                  }}
                >
                  <Sparkles size={14} /> 立即应用到当前 3D 角色 / 展台 →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
