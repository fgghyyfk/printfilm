/**
 * 第 3 步 · 画面风格与渲染导出：画幅、主视觉色盘、吉祥物槽位、配音、BGM、帧率、高级 JSON，
 * 预计消耗点数明细卡 + 标价主按钮提交渲染，并展示实时进度、内嵌成片播放下载与最近渲染历史。
 */
import { Download, Film, LoaderCircle, Sparkles } from 'lucide-react'
import type { VoicePreset } from '../../../api'
import {
  resolveThreejsUrl,
  type ThreejsBgmMode,
  type ThreejsCatalog,
  type ThreejsMascotMode,
  type ThreejsQuoteResponse,
  type ThreejsRenderEngine,
  type ThreejsRenderEngineMeta,
  type ThreejsRenderTask,
  type ThreejsSpec,
} from '../../../api/threejs'
import Button from '../../../components/ui/Button'
import ThreejsCostCard from './ThreejsCostCard'
import ThreejsJsonEditor from './ThreejsJsonEditor'
import { EDGE_VOICE_OPTIONS, formatYuan } from './threejsMathPreset'
import { THEME_AUTO, type StudioAspect } from './threejsStudioModel'

export type BgmMode = ThreejsBgmMode

/** 任务状态中文名 */
const STATUS_LABEL: Record<string, string> = {
  pending: '排队中',
  leased: '准备中',
  running: '渲染中',
  succeeded: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

interface Props {
  catalog: ThreejsCatalog
  spec: ThreejsSpec | null
  voices: VoicePreset[]
  aspect: StudioAspect
  onAspect: (v: StudioAspect) => void
  theme: string
  onTheme: (v: string) => void
  mascotMode: ThreejsMascotMode
  onMascotMode: (v: ThreejsMascotMode) => void
  mascotImageUrl: string
  onMascotImageUrl: (v: string) => void
  voiceId: string
  onVoiceId: (v: string) => void
  bgmMode: BgmMode
  onBgmMode: (v: BgmMode) => void
  fps: 30 | 60
  onFps: (v: 30 | 60) => void
  renderEngine: ThreejsRenderEngine
  onRenderEngine: (v: ThreejsRenderEngine) => void
  onApplyJson: (spec: ThreejsSpec) => void
  rendering: boolean
  onRender: () => void
  activeTask: ThreejsRenderTask | null
  history: ThreejsRenderTask[]
  /* 实时报价 */
  quote: ThreejsQuoteResponse | null
  quoteLoading: boolean
  quoteError: string
  loggedIn: boolean
}

/** 主按钮文案：计费开启时标出预计费用，否则保持原文案。 */
function renderButtonLabel(rendering: boolean, quote: ThreejsQuoteResponse | null): string {
  if (rendering) return '正在后台渲染 MP4…'
  if (quote?.billing_enabled) return `确认消耗 ${formatYuan(quote.estimated_fen)} · 生成 MP4 成片`
  return '提交渲染导出成片 MP4'
}

/** 缺省三档位目录（兼容未返回 render_engines 的旧后端） */
const FALLBACK_ENGINES: ThreejsRenderEngineMeta[] = [
  {
    id: 'threejs',
    name: '标准版（Three.js WebGL）',
    badge: '所见即所得',
    desc: '与浏览器预览完全一致，速度快、消耗点数低',
    rate_fen_per_sec: 1,
    available: true,
  },
  {
    id: 'blender',
    name: '电影级精渲（Blender GPU）',
    badge: 'RTX 3090 光影',
    desc: 'EEVEE Next 物理光影、柔和阴影与次表面粘土质感',
    rate_fen_per_sec: 3,
    available: false,
  },
  {
    id: 'blender_cycles',
    name: '漫剧光追档（Cycles GPU）',
    badge: '皮克斯级光追',
    desc: 'RTX 3090 Cycles 路径追踪 + AI 降噪 + 浅景深，自动挂载全彩 2K PBR 角色高模',
    rate_fen_per_sec: 6,
    available: false,
  },
]

/** 第 3 步风格与导出面板。 */
export default function ThreejsRenderStep(props: Props) {
  const {
    catalog, spec, voices, aspect, onAspect, theme, onTheme, mascotMode, onMascotMode,
    mascotImageUrl, onMascotImageUrl, voiceId, onVoiceId, bgmMode, onBgmMode, fps, onFps,
    renderEngine, onRenderEngine, onApplyJson, rendering, onRender, activeTask, history,
    quote, quoteLoading, quoteError, loggedIn,
  } = props
  const engines = catalog.render_engines?.length ? catalog.render_engines : FALLBACK_ENGINES
  const totalSec = (spec?.scenes || []).reduce((sum, sc) => sum + (sc.duration || 6), 0)
  /* 已登录且计费开启、报价明确余额不足时禁用提交（未登录点击会引导登录） */
  const blockedByBalance = Boolean(loggedIn && quote?.billing_enabled && !quote.sufficient)

  return (
    <>
      <section className="t3-card">
        <div className="t3-card-head">
          <h2><span className="t3-step-num">03</span> 画面风格</h2>
          {spec && <span className="t3-muted-line">{spec.scenes.length} 幕 · 约 {Math.round(totalSec)} 秒</span>}
        </div>

        <div className="t3-field t3-field-block">
          <span>输出画幅</span>
          <div className="t3-count-group">
            {(['9:16', '16:9'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={aspect === v}
                className={`t3-count-chip ${aspect === v ? 'is-active' : ''}`}
                onClick={() => onAspect(v)}
              >
                {v === '9:16' ? '9:16 竖屏' : '16:9 横屏'}
                <small>{v === '9:16' ? '抖音 / 视频号' : 'B 站 / 演示'}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="t3-field t3-field-block">
          <span>主视觉色盘</span>
          <div className="t3-theme-dots">
            <button
              type="button"
              aria-pressed={theme === THEME_AUTO}
              className={`t3-theme-pill ${theme === THEME_AUTO ? 'is-active' : ''}`}
              onClick={() => onTheme(THEME_AUTO)}
            >
              <span className="t3-swatch t3-swatch-auto" />
              各幕跟随底座
            </button>
            {catalog.themes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={theme === item.id}
                className={`t3-theme-pill ${theme === item.id ? 'is-active' : ''}`}
                onClick={() => onTheme(item.id)}
              >
                <span className="t3-swatch" style={{ background: `linear-gradient(135deg, ${item.primary}, ${item.secondary})` }} />
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div className="t3-form-row">
          <label className="t3-field">
            <span>吉祥物槽位</span>
            <select value={mascotMode} onChange={(e) => onMascotMode(e.target.value as ThreejsMascotMode)}>
              {catalog.mascot_modes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="t3-field">
            <span>配音音色</span>
            <select value={voiceId} onChange={(e) => onVoiceId(e.target.value)}>
              <optgroup label="免费老师声（推荐）">
                {EDGE_VOICE_OPTIONS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
              </optgroup>
              <optgroup label="平台配音">
                <option value="">平台默认配音</option>
                {voices.map((v) => <option key={v.id} value={v.speaker || v.id}>{v.label}</option>)}
              </optgroup>
            </select>
          </label>
          <label className="t3-field">
            <span>背景音乐</span>
            <select value={bgmMode} onChange={(e) => onBgmMode(e.target.value as BgmMode)}>
              <option value="math_bgm">小学课堂轻快纯音乐（推荐）</option>
              <option value="auto">平台本地曲库</option>
              <option value="acestep">ACE-Step 1.5 纯音乐</option>
              <option value="none">纯旁白无 BGM</option>
            </select>
          </label>
        </div>

        {mascotMode === '2d_sprite' && (
          <label className="t3-field">
            <span>2D 精致立绘 URL（透明 PNG/WebP）</span>
            <input
              value={mascotImageUrl}
              onChange={(e) => onMascotImageUrl(e.target.value)}
              placeholder="/static/... 或 https://..."
            />
          </label>
        )}

        <div className="t3-field t3-field-block">
          <span>渲染画质档位</span>
          <div className="t3-engine-grid">
            {engines.map((eng) => {
              const active = renderEngine === eng.id
              const disabled = !eng.available
              const isGpu = eng.id === 'blender' || eng.id === 'blender_cycles'
              return (
                <button
                  key={eng.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  className={`t3-engine-card ${active ? 'is-active' : ''} ${isGpu ? 'is-cinema' : ''}`}
                  onClick={() => onRenderEngine(eng.id)}
                >
                  <div className="t3-engine-head">
                    <strong>
                      {isGpu && <Sparkles size={14} />}
                      {eng.name}
                    </strong>
                    <span className={`t3-engine-badge ${eng.available ? 'is-online' : 'is-offline'}`}>
                      {isGpu ? (eng.available ? (eng.id === 'blender_cycles' ? '光追在线' : 'GPU 在线') : '节点离线') : eng.badge}
                    </span>
                  </div>
                  <p className="t3-engine-desc">{eng.desc}</p>
                  <div className="t3-engine-price">
                    ¥{(eng.rate_fen_per_sec / 100).toFixed(2)} / 秒
                    <small>{eng.id === 'blender_cycles' ? ' · 皮克斯级光追 + 全彩高模' : (isGpu ? ' · 含配音与高亮字幕合成' : ' · 极速经济')}</small>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="t3-field t3-field-block">
          <span>帧率</span>
          <div className="t3-count-group">
            {([30, 60] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={fps === v}
                className={`t3-count-chip ${fps === v ? 'is-active' : ''}`}
                onClick={() => onFps(v)}
              >
                {v} fps
                <small>{v === 30 ? '渲染更快' : '极度丝滑'}</small>
              </button>
            ))}
          </div>
        </div>

        <ThreejsJsonEditor spec={spec} onApply={onApplyJson} />
      </section>

      <section className="t3-card">
        <div className="t3-card-head">
          <h2><Film size={17} /> 渲染导出</h2>
        </div>
        <ThreejsCostCard quote={quote} loading={quoteLoading} error={quoteError} bgmMode={bgmMode} loggedIn={loggedIn} />
        <Button variant="lime" block disabled={rendering || !spec || blockedByBalance} onClick={onRender}>
          {rendering ? <LoaderCircle size={16} className="sv-spin" /> : <Film size={16} />}
          {renderButtonLabel(rendering, quote)}
        </Button>
        {quote?.billing_enabled && (
          <p className="t3-cost-footnote">按成片实际时长结算，渲染失败自动全额退回</p>
        )}

        {activeTask && (
          <div className="t3-progress-wrap" aria-live="polite">
            <div>
              <strong>{STATUS_LABEL[activeTask.status] || activeTask.status}</strong>
              {' · '}{activeTask.stage || '排队中'}（{activeTask.progress}%）
            </div>
            <div className="t3-progress-track">
              <div className="t3-progress-fill" style={{ width: `${activeTask.progress}%` }} />
            </div>
            {activeTask.error_message && <p className="t3-error">{activeTask.error_message}</p>}
            {activeTask.video_url && (
              <div className="t3-video-result">
                <video src={resolveThreejsUrl(activeTask.video_url)} controls playsInline />
                <a href={resolveThreejsUrl(activeTask.video_url)} download className="t3-mini-btn t3-download">
                  <Download size={14} /> 下载 MP4 成片
                </a>
              </div>
            )}
          </div>
        )}

        <div className="t3-history">
          <h3>最近渲染记录</h3>
          {history.length === 0 ? (
            <p className="t3-muted-line">暂无渲染记录，提交后会出现在这里。</p>
          ) : (
            <div className="t3-history-list">
              {history.map((item) => (
                <div key={item.task_id} className="t3-history-row">
                  <span>{item.title}（{item.aspect}）</span>
                  {item.video_url ? (
                    <a href={resolveThreejsUrl(item.video_url)} target="_blank" rel="noreferrer">查看成片</a>
                  ) : (
                    <span className="t3-muted-line">{STATUS_LABEL[item.status] || item.status}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
