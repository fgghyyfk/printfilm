/**
 * 数学课程播放器的「配音时间轴」纯函数：
 * - 已应用配音的幕用真实音频时长与句级 cues 覆盖默认剧本的 duration / subtitles
 * - 由此推导每幕起点、总时长与章节大纲，保证进度条、章节高亮与老师语音严丝合缝
 */
import type {
  MathAudioCue, MathCourseChapter, MathSceneAudioItem, ThreejsSceneSpec, ThreejsSpec,
} from '../../../api/threejs'

/** 已就绪的单幕配音（字段均非空）。 */
export interface ReadySceneAudio {
  audioUrl: string
  duration: number
  cues: MathAudioCue[]
}

/** 已合并进当前剧本的配音：幕序号 → 配音。 */
export type AppliedAudio = Record<number, ReadySceneAudio>

/** 每幕起点、时长与整集总时长。 */
export interface SceneTimeline {
  starts: number[]
  durations: number[]
  total: number
}

/** 把接口返回的单幕配音转成就绪结构；缺字段（未就绪）返回 null。 */
export function toReadyAudio(item: MathSceneAudioItem | null | undefined): ReadySceneAudio | null {
  if (!item?.audio_url || !item.duration || !item.cues?.length) return null
  return { audioUrl: item.audio_url, duration: item.duration, cues: item.cues }
}

/** 单幕有效时长：有配音用真实时长，否则用默认剧本时长。 */
function sceneDuration(scene: ThreejsSceneSpec, audio?: ReadySceneAudio): number {
  return audio ? audio.duration : scene.duration
}

/** 根据已应用配音计算每幕起点与总时长。 */
export function buildTimeline(scenes: ThreejsSceneSpec[], applied: AppliedAudio): SceneTimeline {
  const starts: number[] = []
  const durations: number[] = []
  let cursor = 0
  scenes.forEach((sc, i) => {
    const d = sceneDuration(sc, applied[i])
    starts.push(cursor)
    durations.push(d)
    cursor += d
  })
  return { starts, durations, total: cursor }
}

/** 生成推送给 studio.html 的有效剧本：配音幕改用真实时长与 cues，并去掉固定起点/总时长让引擎重新累加。 */
export function buildAudioSpec(spec: ThreejsSpec, applied: AppliedAudio, aspect: ThreejsSpec['aspect']): ThreejsSpec {
  const scenes = spec.scenes.map((sc, i) => {
    const audio = applied[i]
    const { start: _start, ...rest } = sc
    void _start
    return audio
      ? { ...rest, duration: audio.duration, subtitles: audio.cues.map((c) => ({ ...c })) }
      : rest
  })
  const { total_duration: _total, ...base } = spec
  void _total
  return { ...base, aspect, scenes }
}

/** 用配音时间轴重算章节起点与时长（标题等其余字段沿用后端章节大纲）。 */
export function buildChapters(chapters: MathCourseChapter[], tl: SceneTimeline): MathCourseChapter[] {
  return chapters.map((ch, i) => ({
    ...ch,
    start: tl.starts[i] ?? ch.start,
    duration: tl.durations[i] ?? ch.duration,
  }))
}

/** 根据秒数找出所在幕序号。 */
export function sceneIndexAt(starts: number[], sec: number): number {
  let idx = 0
  for (let i = 0; i < starts.length; i++) if (sec >= starts[i]) idx = i
  return idx
}
