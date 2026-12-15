/**
 * Blender 精模 / 自定义 .glb 场景专属配置面板：
 * 内嵌在 ThreejsSceneCard 中（仅 scene.base === 'glb_showcase' 时展示），
 * 支持一键切换官方 4 款 Blender 精雕 .glb 模型、切换 4 种展示动画（含一键爆炸拆解），
 * 以及在线上传用户自己的 .glb 或 Blender .blend（服务端自动转网页 .glb 并立即 60fps 预览）。
 */
import { useEffect, useRef, useState } from 'react'
import { Box, ImagePlus, LoaderCircle, Sparkles, Upload } from 'lucide-react'
import {
  listGlbModels,
  uploadGlbOrBlend,
  type ThreejsGlbModel,
  type ThreejsSceneSpec,
} from '../../../api/threejs'
import type { FormaGenerateResponse, Image3dGenerateResponse } from '../../../api/threejsForma'
import ThreejsFormaModal from './ThreejsFormaModal'
import ThreejsImage3dModal from './ThreejsImage3dModal'

const ANIMATION_MODES = [
  { id: 'turntable', label: '360° 影棚展台' },
  { id: 'chibi_idle', label: 'Q 版呼吸待机' },
  { id: 'explode', label: '一键爆炸拆解' },
  { id: 'floating_scan', label: '全息激光扫描' },
  { id: 'hero_orbit', label: '电影低角环绕' },
] as const

interface Props {
  scene: ThreejsSceneSpec
  onChange: (patch: Partial<ThreejsSceneSpec>) => void
}

/** Blender 精模选择、展示动画与 .glb/.blend 在线上传面板。 */
export default function ThreejsGlbControls({ scene, onChange }: Props) {
  const [models, setModels] = useState<ThreejsGlbModel[]>([])
  const [uploading, setUploading] = useState(false)
  const [formaOpen, setFormaOpen] = useState(false)
  const [img3dOpen, setImg3dOpen] = useState(false)
  const [tip, setTip] = useState('')
  const [err, setErr] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const cfg = (scene.config || {}) as Record<string, unknown>
  const currentUrl = String(cfg.modelUrl || '')
  const currentAnim = String(cfg.animationMode || 'turntable')

  useEffect(() => {
    let alive = true
    listGlbModels()
      .then((res) => {
        if (!alive) return
        setModels([...(res.custom || []), ...(res.official || [])])
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  function patchConfig(next: Record<string, unknown>, extra?: Partial<ThreejsSceneSpec>) {
    onChange({ ...extra, config: { ...cfg, ...next } })
  }

  function handleSelectModel(model: ThreejsGlbModel) {
    setErr('')
    patchConfig(
      {
        modelUrl: model.url,
        modelName: model.name,
        animationMode: model.default_animation || currentAnim,
      },
      model.default_theme ? { theme: model.default_theme } : undefined,
    )
    setTip(`已载入「${model.name}」，右侧预览窗已实时切换`)
  }

  async function handleFileChange(file: File | null) {
    if (!file) return
    if (!localStorage.getItem('token')) {
      setErr('请先登录后再上传自定义 .glb 或 .blend 模型')
      return
    }
    setUploading(true)
    setErr('')
    setTip(file.name.toLowerCase().endsWith('.blend') ? '正在调用 RTX 3090 Blender 4.5 在线转为 .glb…' : '正在上传 .glb 模型…')
    try {
      const res = await uploadGlbOrBlend(file)
      const created: ThreejsGlbModel = {
        id: res.id,
        name: res.name,
        category: '我的上传',
        desc: `${Math.round(res.size / 1024)} KB`,
        url: res.url,
        default_animation: 'turntable',
        is_custom: true,
      }
      setModels((prev) => [created, ...prev])
      patchConfig({ modelUrl: res.url, modelName: res.name })
      setTip(
        res.converted_from_blend
          ? `已用 Blender 4.5 自动将 .blend 转为 .glb（${Math.round(res.size / 1024)} KB），右侧已实时显示！`
          : `模型「${res.name}」上传成功，右侧已实时显示！`,
      )
    } catch (cause) {
      setErr(cause instanceof Error ? cause.message : '模型上传失败')
      setTip('')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function handleApplyFormaModel(res: FormaGenerateResponse) {
    const created: ThreejsGlbModel = {
      id: res.id,
      name: res.name,
      category: 'AI 精模',
      desc: `${res.faces} 面 · ${Math.round(res.size / 1024)} KB`,
      url: res.url,
      default_animation: 'explode',
      is_custom: true,
    }
    setModels((prev) => [created, ...prev])
    patchConfig({ modelUrl: res.url, modelName: res.name, animationMode: 'explode' })
    setErr('')
    setTip(`已载入 AI 精模「${res.name}」（${res.faces} 面 · ${res.exec_ms.toFixed(1)}ms 水密生成），右侧已实时开启爆炸拆解预览！`)
  }

  function handleApplyImage3dModel(res: Image3dGenerateResponse) {
    const created: ThreejsGlbModel = {
      id: res.id,
      name: res.name,
      category: '图生 3D 角色',
      desc: `${res.provider} · ${Math.round(res.size / 1024)} KB`,
      url: res.url,
      default_animation: 'chibi_idle',
      is_custom: true,
    }
    setModels((prev) => [created, ...prev])
    patchConfig({ modelUrl: res.url, modelName: res.name, animationMode: 'chibi_idle' })
    setErr('')
    setTip(`已将参考图转为 3D 角色「${res.name}」（${res.elapsed_sec}s），右侧已实时开启 Q 版呼吸待机预览！`)
  }

  return (
    <div className="t3-glb-box">
      <div className="t3-glb-head">
        <span><Box size={13} /> Blender / Forma / 图生 3D 精模资产（在线 60fps 实时驱动）</span>
        <div className="t3-lint-group">
          <button type="button" className="t3-mini-btn is-on" onClick={() => setImg3dOpen(true)}>
            <ImagePlus size={12} /> 参考图转 3D 角色
          </button>
          <button type="button" className="t3-mini-btn is-on" onClick={() => setFormaOpen(true)}>
            <Sparkles size={12} /> AI 造 3D 精模
          </button>
          <button
            type="button"
            className="t3-mini-btn"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? <LoaderCircle size={12} className="sv-spin" /> : <Upload size={12} />}
            {uploading ? '处理中…' : '上传 .glb / .blend'}
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".glb,.blend"
          style={{ display: 'none' }}
          onChange={(e) => void handleFileChange(e.target.files?.[0] || null)}
        />
      </div>

      {models.length > 0 && (
        <div className="t3-glb-chips">
          {models.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`t3-glb-chip ${currentUrl === m.url ? 'is-active' : ''}`}
              onClick={() => handleSelectModel(m)}
              title={m.desc}
            >
              {m.is_custom ? '★ ' : ''}{m.name}
            </button>
          ))}
        </div>
      )}

      <div className="t3-glb-anims">
        <span>展示动画：</span>
        {ANIMATION_MODES.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`t3-mini-btn ${currentAnim === a.id ? 'is-on' : ''}`}
            onClick={() => patchConfig({ animationMode: a.id })}
          >
            {a.label}
          </button>
        ))}
      </div>

      {tip && <p className="t3-field-hint">{tip}</p>}
      {err && <p className="t3-glb-err">{err}</p>}
      <ThreejsFormaModal open={formaOpen} onClose={() => setFormaOpen(false)} onApplyModel={handleApplyFormaModel} />
      <ThreejsImage3dModal open={img3dOpen} onClose={() => setImg3dOpen(false)} onApplyModel={handleApplyImage3dModel} />
    </div>
  )
}
