/**
 * Q 版办公室小剧场（cartoon_office）专属导演面板：
 * 内嵌在 ThreejsSceneCard 中，支持一键切换办公实景、导演机位、墙面标语，
 * 以及逐角色配置 Q 版原型（橘子兽/王总熊/摸鱼猫/卷王兔）、表情（翻白眼/震惊/生气/打盹/开心/尴尬）、
 * 办公动作（敲键盘/拍桌/喝咖啡/指点/瘫倒/欢呼）、对白气泡与自定义图生 3D `.glb` 角色替身。
 */
import { useState } from 'react'
import { Camera, ImagePlus, Plus, Smile, Trash2, Users } from 'lucide-react'
import type { ThreejsSceneSpec } from '../../../api/threejs'
import type { Image3dGenerateResponse } from '../../../api/threejsForma'
import ThreejsImage3dModal from './ThreejsImage3dModal'

const ROOM_PRESETS = [
  { id: 'cubicle', label: '打工人格子间' },
  { id: 'meeting', label: '会议室甩锅' },
  { id: 'boss_room', label: '老板办公室' },
] as const

const CAMERA_MODES = [
  { id: 'wide', label: '全景工位' },
  { id: 'ots_right', label: '45° 正反打（右）' },
  { id: 'ots_left', label: '45° 正反打（左）' },
  { id: 'low_angle_boss', label: '低机位仰拍' },
  { id: 'dramatic_push', label: '反转急推怼脸' },
  { id: 'speaker_closeup', label: '主角怼脸特写' },
  { id: 'over_shoulder', label: '过肩对话' },
  { id: 'orbit', label: '360° 环绕' },
] as const

const ARCHETYPES = [
  { id: 'tangerine_hippo', label: '橘子兽（主角）' },
  { id: 'boss_bear', label: '王总熊（老板）' },
  { id: 'colleague_cat', label: '摸鱼猫（同事）' },
  { id: 'intern_bunny', label: '卷王兔（实习生）' },
] as const

const EXPRESSIONS = [
  { id: 'eye_roll', label: '灵魂翻白眼' },
  { id: 'neutral', label: '呆萌日常' },
  { id: 'shock', label: '震惊瞪眼' },
  { id: 'angry', label: '怒眉鼓脸' },
  { id: 'sleepy', label: '午后打盹' },
  { id: 'happy', label: '下班开心' },
  { id: 'awkward', label: '尴尬流汗' },
] as const

const ACTIONS = [
  { id: 'typing', label: '疯狂敲键盘' },
  { id: 'talk', label: '开口说话' },
  { id: 'bang_desk', label: '双掌拍桌' },
  { id: 'sip_coffee', label: '端杯喝咖啡' },
  { id: 'point', label: '单手指点' },
  { id: 'slump', label: '瘫倒摸鱼' },
  { id: 'celebrate', label: '举手欢呼' },
  { id: 'idle', label: '站立待机' },
] as const

interface OfficeActorItem {
  id: string
  name: string
  archetype: string
  position: string
  expression: string
  action: string
  accessory?: string
  bubble?: string
  glbUrl?: string
}

interface Props {
  scene: ThreejsSceneSpec
  onChange: (patch: Partial<ThreejsSceneSpec>) => void
}

export default function ThreejsOfficeControls({ scene, onChange }: Props) {
  const [img3dActorIdx, setImg3dActorIdx] = useState<number | null>(null)
  const cfg = (scene.config || {}) as Record<string, unknown>
  const roomPreset = String(cfg.roomPreset || 'cubicle')
  const cameraMode = String(cfg.cameraMode || 'wide')
  const wallSign = String(cfg.wallSign || '准点下班')
  const screenTitle = String(cfg.screenTitle || '需求终版_v99.ppt')
  const activeSpeaker = String(cfg.activeSpeaker || '')
  const actors = (Array.isArray(cfg.actors) ? cfg.actors : []) as OfficeActorItem[]

  function patchConfig(next: Record<string, unknown>) {
    onChange({ config: { ...cfg, ...next } })
  }

  function updateActor(idx: number, patch: Partial<OfficeActorItem>) {
    const next = actors.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    patchConfig({ actors: next })
  }

  function addActor() {
    if (actors.length >= 3) return
    const nextIdx = actors.length
    const defaults: OfficeActorItem[] = [
      { id: 'orange', name: '小橘', archetype: 'tangerine_hippo', position: 'left', expression: 'eye_roll', action: 'typing', accessory: 'badge', bubble: '周五别加需求' },
      { id: 'boss', name: '王总', archetype: 'boss_bear', position: 'right', expression: 'happy', action: 'point', accessory: 'coffee', bubble: '很快的！' },
      { id: 'cat', name: '喵同事', archetype: 'colleague_cat', position: 'center', expression: 'sleepy', action: 'sip_coffee', accessory: 'coffee', bubble: '吃瓜看戏' },
    ]
    const added = defaults[nextIdx] || {
      id: `actor_${nextIdx + 1}`,
      name: `同事 ${nextIdx + 1}`,
      archetype: 'intern_bunny',
      position: 'center',
      expression: 'neutral',
      action: 'idle',
      bubble: '',
    }
    patchConfig({ actors: [...actors, added] })
  }

  function removeActor(idx: number) {
    if (actors.length <= 1) return
    patchConfig({ actors: actors.filter((_, i) => i !== idx) })
  }

  function handleApplyImg3d(res: Image3dGenerateResponse) {
    if (img3dActorIdx === null) return
    updateActor(img3dActorIdx, { glbUrl: res.url, name: res.name || actors[img3dActorIdx]?.name })
    setImg3dActorIdx(null)
  }

  return (
    <div className="t3-glb-box">
      <div className="t3-glb-head">
        <span><Users size={13} /> Q 版办公室小剧场导演台（支持翻白眼 / 多机位 / 图生 3D 替身）</span>
        {actors.length < 3 && (
          <button type="button" className="t3-mini-btn is-on" onClick={addActor}>
            <Plus size={12} /> 添加角色（{actors.length}/3）
          </button>
        )}
      </div>

      <div className="t3-glb-anims">
        <span>场景：</span>
        {ROOM_PRESETS.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`t3-mini-btn ${roomPreset === r.id ? 'is-on' : ''}`}
            onClick={() => patchConfig({ roomPreset: r.id })}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="t3-glb-anims">
        <span><Camera size={12} /> 机位：</span>
        {CAMERA_MODES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`t3-mini-btn ${cameraMode === c.id ? 'is-on' : ''}`}
            onClick={() => patchConfig({ cameraMode: c.id })}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="t3-kpi-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <label className="t3-field">
          <span>墙面标语牌</span>
          <input value={wallSign} onChange={(e) => patchConfig({ wallSign: e.target.value })} placeholder="准点下班" />
        </label>
        <label className="t3-field">
          <span>电脑屏幕文件名</span>
          <input value={screenTitle} onChange={(e) => patchConfig({ screenTitle: e.target.value })} placeholder="需求终版_v99.ppt" />
        </label>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
        {actors.map((actor, idx) => {
          const isSpeaker = activeSpeaker === actor.id || (!activeSpeaker && idx === 0)
          return (
            <div
              key={`${actor.id}_${idx}`}
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                background: 'rgba(15, 23, 42, 0.35)',
                border: isSpeaker ? '1px solid rgba(251, 146, 60, 0.7)' : '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Smile size={12} /> 角色 {idx + 1}：{actor.name || '未命名'}
                </span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    type="button"
                    className={`t3-mini-btn ${isSpeaker ? 'is-on' : ''}`}
                    onClick={() => patchConfig({ activeSpeaker: actor.id })}
                  >
                    {isSpeaker ? '正在说话' : '设为说话人'}
                  </button>
                  <button
                    type="button"
                    className="t3-mini-btn"
                    onClick={() => setImg3dActorIdx(idx)}
                    title="上传参考图生成专属 3D .glb 替换此角色"
                  >
                    <ImagePlus size={12} /> 图生 3D 替身
                  </button>
                  {actors.length > 1 && (
                    <button type="button" className="t3-mini-btn is-danger" onClick={() => removeActor(idx)} aria-label="删除角色">
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="t3-kpi-row" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                <label className="t3-field">
                  <span>角色形象</span>
                  <select value={actor.archetype} onChange={(e) => updateActor(idx, { archetype: e.target.value, glbUrl: '' })}>
                    {ARCHETYPES.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                  </select>
                </label>
                <label className="t3-field">
                  <span>表情</span>
                  <select value={actor.expression} onChange={(e) => updateActor(idx, { expression: e.target.value })}>
                    {EXPRESSIONS.map((ex) => <option key={ex.id} value={ex.id}>{ex.label}</option>)}
                  </select>
                </label>
                <label className="t3-field">
                  <span>动作</span>
                  <select value={actor.action} onChange={(e) => updateActor(idx, { action: e.target.value })}>
                    {ACTIONS.map((ac) => <option key={ac.id} value={ac.id}>{ac.label}</option>)}
                  </select>
                </label>
                <label className="t3-field">
                  <span>站位</span>
                  <select value={actor.position || 'left'} onChange={(e) => updateActor(idx, { position: e.target.value })}>
                    <option value="left">左侧工位</option>
                    <option value="center">画面居中</option>
                    <option value="right">右侧位置</option>
                  </select>
                </label>
              </div>

              <div className="t3-kpi-row" style={{ gridTemplateColumns: '1fr 2fr' }}>
                <label className="t3-field">
                  <span>称呼</span>
                  <input value={actor.name} onChange={(e) => updateActor(idx, { name: e.target.value })} placeholder="小橘" />
                </label>
                <label className="t3-field">
                  <span>头顶漫画气泡（留空不显示）</span>
                  <input value={actor.bubble || ''} onChange={(e) => updateActor(idx, { bubble: e.target.value })} placeholder="周五五点半还要改？" />
                </label>
              </div>

              {actor.glbUrl && (
                <div className="t3-field-hint" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>已挂载自定义 3D 模型：{actor.glbUrl}</span>
                  <button type="button" className="t3-mini-btn" onClick={() => updateActor(idx, { glbUrl: '' })}>恢复内置形象</button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <ThreejsImage3dModal
        open={img3dActorIdx !== null}
        onClose={() => setImg3dActorIdx(null)}
        onApplyModel={handleApplyImg3d}
      />
    </div>
  )
}
