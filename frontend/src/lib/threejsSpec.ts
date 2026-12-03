/** Three.js 3D 科普底座常量、主题色盘与客户端实时 Spec 拼装纯函数。 */
import type { Project, Shot } from '../api'

export type ThreeJSBaseId = 'knowledge_charts' | 'exploded_anatomy' | 'factory_pipeline' | 'stage_pk'
export type ThreeJSThemeId = 'cyber_lab' | 'neon_pk' | 'emerald_bio' | 'warm_studio' | 'clean_light'
export type ThreeJSMascotMode = 'none' | '3d_builtin' | '2d_sprite' | 'glb'

export const THREEJS_BASES: Array<{ id: ThreeJSBaseId; label: string; desc: string }> = [
  { id: 'knowledge_charts', label: '3D 数据图表', desc: '发光柱图 + 曲线折线 + 跳动 KPI' },
  { id: 'exploded_anatomy', label: '3D 结构拆解', desc: '爆炸分层视图 + 空间引线 + .glb 槽位' },
  { id: 'factory_pipeline', label: '3D 智能产线', desc: '传送带 + 多工位顺轨推演' },
  { id: 'stage_pk', label: '3D 能量 PK', desc: '多阵营能量柱 + 32 频段频谱 + 反转卡' },
]

export const THREEJS_THEMES: Array<{ id: ThreeJSThemeId; label: string; bg: string; primary: string; secondary: string }> = [
  { id: 'cyber_lab', label: '赛博实验室', bg: '#071326', primary: '#22d3ee', secondary: '#f59e0b' },
  { id: 'neon_pk', label: '霓虹高反差', bg: '#120824', primary: '#ff2e63', secondary: '#00f5d4' },
  { id: 'emerald_bio', label: '翠绿生科', bg: '#041d1a', primary: '#34d399', secondary: '#38bdf8' },
  { id: 'warm_studio', label: '暖金演播室', bg: '#1b1429', primary: '#fbbf24', secondary: '#fb7185' },
  { id: 'clean_light', label: '极简浅色', bg: '#e8f1fb', primary: '#2563eb', secondary: '#f97316' },
]

export const THREEJS_MASCOT_STYLES: Array<{ id: 'bot' | 'dr_cube' | 'cat'; label: string }> = [
  { id: 'bot', label: '科技小智 (Bot)' },
  { id: 'dr_cube', label: '盲盒博士 (Dr.Cube)' },
  { id: 'cat', label: '科普橘喵 (Cat)' },
]

export const THREEJS_TTS_PROVIDERS: Array<{ id: string; label: string; hint: string }> = [
  { id: 'platform', label: '平台默认商用配音', hint: '豆包 / TokenFree 音色，稳定计费' },
  { id: 'voxcpm', label: 'GPU · VoxCPM2 (8192)', hint: '支持风格词声音设计，不可达自动回退' },
  { id: 'indextts', label: 'GPU · IndexTTS 2.5 (8191)', hint: '高表现力中文配音，不可达自动回退' },
  { id: 'none', label: '无配音（纯视觉/音乐）', hint: '跳过语音合成，按卡片时长匀速演示' },
]

export const THREEJS_BGM_SOURCES: Array<{ id: string; label: string }> = [
  { id: 'library', label: '平台曲库匹配（默认）' },
  { id: 'acestep', label: 'GPU · ACE-Step 1.5 原创纯器乐 (8194)' },
  { id: 'synth', label: '内置极简电子律动' },
  { id: 'none', label: '无背景音乐' },
]

export function baseLabel(base?: string): string {
  return THREEJS_BASES.find((b) => b.id === base)?.label || base || '3D 底座'
}

/** 前端即时拼装与后端 assemble_runtime_spec 一致的运行期 Spec，供 0ms 实时 WebGL 预览。 */
export function assembleClientThreeJSSpec(
  project: Project,
  shotsOverride?: Shot[],
  aspectOverride?: '9:16' | '16:9',
): Record<string, unknown> {
  const pspec = (project.threejs_spec || {}) as Record<string, unknown>
  const aspect = aspectOverride || (project.output_ratio === '16:9' ? '16:9' : '9:16')
  const topTheme = String(pspec.theme || 'cyber_lab')
  const mascot = (pspec.mascot && typeof pspec.mascot === 'object'
    ? pspec.mascot
    : { enabled: false, mode: 'none' }) as Record<string, unknown>

  const ordered = [...(shotsOverride ?? project.shots ?? [])].sort((a, b) => a.shot_no - b.shot_no)
  let cursor = 0
  const scenes = ordered.map((shot, idx) => {
    const sc = ((shot.threejs_scene && typeof shot.threejs_scene === 'object' ? shot.threejs_scene : {}) as Record<string, unknown>)
    const duration = Math.max(2.5, Number(shot.duration || sc.duration || sc.min_duration || 5.5))
    const start = typeof sc.start === 'number' ? sc.start : cursor
    cursor = start + duration
    const rawSubs = Array.isArray(sc.subtitles) && sc.subtitles.length > 0
      ? sc.subtitles
      : shot.narration ? [{ text: shot.narration }] : []
    const rawCfg = (sc.config && typeof sc.config === 'object' ? { ...sc.config } : {}) as Record<string, unknown>
    if (!mascot.enabled || mascot.mode === 'none') {
      rawCfg.mascot = { enabled: false }
    } else if (!rawCfg.mascot || typeof rawCfg.mascot !== 'object') {
      rawCfg.mascot = { ...mascot }
    } else {
      rawCfg.mascot = { ...mascot, ...(rawCfg.mascot as Record<string, unknown>), enabled: true }
    }
    return {
      id: String(sc.id || `shot_${shot.shot_no}`),
      base: String(sc.base || 'knowledge_charts'),
      theme: String(sc.theme || topTheme),
      stepLabel: String(sc.stepLabel || `${String(idx + 1).padStart(2, '0')} / ${String(ordered.length).padStart(2, '0')}`),
      title: shot.overlay_title || String(sc.title || ''),
      subtitle: shot.overlay_subtitle || String(sc.subtitle || ''),
      start: Number(start.toFixed(3)),
      duration: Number(duration.toFixed(3)),
      min_duration: Number(sc.min_duration || duration),
      kpis: Array.isArray(sc.kpis) ? sc.kpis : [],
      subtitles: rawSubs,
      config: rawCfg,
    }
  })

  return {
    series: String(pspec.series || project.title || '3D 科普'),
    theme: topTheme,
    aspect,
    fps: Number(pspec.fps || 30),
    bpm: Number(pspec.bpm || 112),
    showSpectrum: pspec.show_spectrum !== false,
    total_duration: Number((Number(pspec.total_duration) || cursor || 10).toFixed(3)),
    scenes,
  }
}
