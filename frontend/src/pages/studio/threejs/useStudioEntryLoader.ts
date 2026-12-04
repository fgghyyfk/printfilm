/**
 * 3D 工作台 URL 入口载入 Hook：
 * 统一处理从全品类 3D 案例馆跳转过来的 4 类一键同款链接：
 * - ?math_course=<id>：拉取数学单集详情并带入老师配音 + 课堂 BGM
 * - ?preset=<id>：载入多底座综合成片预设
 * - ?glb_model=<id>：载入官方 Blender 精模 .glb 展台
 * - ?base=<id>：载入单底座精讲样片
 */
import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getMathCourse, type ThreejsCatalog, type ThreejsSpec } from '../../../api/threejs'
import { buildGlbModelSpec, buildSingleBaseSpec } from '../math/showcaseItems'
import { MATH_TEACHER_VOICE, parseStudioEntryParams } from './threejsMathPreset'
import { MATH_PRESET_GROUP, THEME_AUTO, type StudioAspect, type StudioStep } from './threejsStudioModel'
import type { BgmMode } from './ThreejsRenderStep'

export interface OneClickInfo {
  title: string
  scenes: number
  audioSummary?: string
}

interface Options {
  catalog: ThreejsCatalog | null
  loadSpec: (next: ThreejsSpec) => void
  applyMathPreset: () => void
  setAspect: (next: StudioAspect) => void
  setTheme: (next: string) => void
  setFps: (next: 30 | 60) => void
  setVoiceId: (next: string) => void
  setBgmMode: (next: BgmMode) => void
  setActivePresetId: (next: string) => void
  setNotice: (next: string) => void
  setError: (next: string) => void
  setOneClick: (next: OneClickInfo | null) => void
  setStep: (next: StudioStep) => void
}

/** 监听工作台 URL 查询参数并在目录就绪后自动载入对应案例。 */
export function useStudioEntryLoader(opts: Options): void {
  const {
    catalog,
    loadSpec,
    applyMathPreset,
    setAspect,
    setTheme,
    setFps,
    setVoiceId,
    setBgmMode,
    setActivePresetId,
    setNotice,
    setError,
    setOneClick,
    setStep,
  } = opts
  const [searchParams] = useSearchParams()
  const entry = useMemo(() => parseStudioEntryParams(searchParams), [searchParams])
  const loadedKeyRef = useRef('')

  useEffect(() => {
    if (!catalog) return
    const key = [entry.mathCourseId, entry.presetId, entry.glbModelId, entry.baseId, entry.aspect || '', entry.step || ''].join('|')
    if (!entry.mathCourseId && !entry.presetId && !entry.glbModelId && !entry.baseId) return
    if (loadedKeyRef.current === key) return
    loadedKeyRef.current = key

    const targetStep: StudioStep = entry.step ?? 2
    const applyGeneralAudio = () => {
      setTheme(THEME_AUTO)
      setFps(30)
      setVoiceId(MATH_TEACHER_VOICE)
      setBgmMode('auto')
    }

    /* 1. 小学数学单集课程 */
    if (entry.mathCourseId) {
      let alive = true
      getMathCourse(entry.mathCourseId)
        .then((course) => {
          if (!alive) return
          loadSpec(course.spec)
          if (entry.aspect) setAspect(entry.aspect)
          applyMathPreset()
          setActivePresetId('')
          setNotice(`已载入数学课「${course.grade_label} · ${course.title}」（${course.scene_count} 幕 · ${course.duration_label}），已带入老师配音与课堂 BGM，可逐幕改文案或更换底座后导出 MP4。`)
          setError('')
          setOneClick(targetStep === 3 ? { title: course.title, scenes: course.scene_count } : null)
          setStep(targetStep)
        })
        .catch((cause) => {
          if (alive) setError(cause instanceof Error ? cause.message : '数学课程载入失败')
        })
      return () => { alive = false }
    }

    /* 2. 多底座综合成片预设 */
    if (entry.presetId) {
      const found = catalog.presets.find((p) => p.id === entry.presetId)
      if (!found) {
        setError(`未找到案例模板：${entry.presetId}`)
        return
      }
      loadSpec(found.spec)
      if (entry.aspect) setAspect(entry.aspect)
      if (found.group === MATH_PRESET_GROUP) applyMathPreset()
      else applyGeneralAudio()
      setActivePresetId(found.id)
      setNotice(`已载入案例「${found.name}」（${found.spec.scenes.length} 幕），可逐幕修改字幕、更换底座或直接导出 MP4。`)
      setError('')
      setOneClick(targetStep === 3 ? {
        title: found.name,
        scenes: found.spec.scenes.length,
        audioSummary: found.group === MATH_PRESET_GROUP ? undefined : 'AI 配音 + 自动匹配 BGM',
      } : null)
      setStep(targetStep)
      return
    }

    /* 3. 官方 Blender 精模 .glb 展台 */
    if (entry.glbModelId) {
      const model = catalog.glb_models?.find((m) => m.id === entry.glbModelId)
      if (!model) {
        setError(`未找到 Blender 精模：${entry.glbModelId}`)
        return
      }
      const nextSpec = buildGlbModelSpec(model, catalog, entry.aspect || '16:9')
      loadSpec(nextSpec)
      if (entry.aspect) setAspect(entry.aspect)
      applyGeneralAudio()
      setActivePresetId('')
      setNotice(`已载入 Blender 精模「${model.name}」，支持切换展台旋转 / 爆炸拆解 / 全息扫描，也可上传你自己的 .glb 或 .blend。`)
      setError('')
      setOneClick(targetStep === 3 ? {
        title: model.name,
        scenes: nextSpec.scenes.length,
        audioSummary: 'AI 解说配音 + 自动匹配 BGM',
      } : null)
      setStep(targetStep)
      return
    }

    /* 4. 单底座精讲样片 */
    if (entry.baseId) {
      const base = catalog.bases.find((b) => b.id === entry.baseId)
      const nextSpec = base ? buildSingleBaseSpec(base, entry.aspect || '16:9') : null
      if (!base || !nextSpec) {
        setError(`未找到底座样片：${entry.baseId}`)
        return
      }
      loadSpec(nextSpec)
      if (entry.aspect) setAspect(entry.aspect)
      applyGeneralAudio()
      setActivePresetId('')
      setNotice(`已载入「${base.name}」精讲样片，可直接导出或继续添加分镜扩展为多幕视频。`)
      setError('')
      setOneClick(targetStep === 3 ? {
        title: nextSpec.scenes[0]?.title || base.name,
        scenes: nextSpec.scenes.length,
        audioSummary: 'AI 解说配音 + 自动匹配 BGM',
      } : null)
      setStep(targetStep)
    }
  }, [
    catalog, entry, loadSpec, applyMathPreset, setAspect, setTheme, setFps,
    setVoiceId, setBgmMode, setActivePresetId, setNotice, setError, setOneClick, setStep,
  ])
}
