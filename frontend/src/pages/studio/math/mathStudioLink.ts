/** 3D 案例馆 → 3D 工作台的一键同款链接（支持数学课程、多底座成片、单底座样片与 Blender 精模）。 */

/** 工作台可直达的步骤：2 分镜微调 / 3 确认点数生成 */
export type MathStudioStep = 2 | 3

/**
 * 拼装数学课一键同款链接。
 * @param courseId 课程 ID
 * @param aspect 画幅（横屏 16:9 / 竖屏 9:16）
 * @param step 直达步骤
 */
export function mathStudioLink(courseId: string, aspect: '16:9' | '9:16', step: MathStudioStep): string {
  const qs = new URLSearchParams({ math_course: courseId, aspect, preset_cfg: 'math', step: String(step) })
  return `/studio/threejs?${qs.toString()}`
}

/**
 * 拼装多底座成片案例的一键同款链接。
 * @param presetId 预设 ID
 * @param aspect 画幅
 * @param step 直达步骤
 */
export function presetStudioLink(presetId: string, aspect: '16:9' | '9:16', step: MathStudioStep): string {
  const qs = new URLSearchParams({ preset: presetId, aspect, step: String(step) })
  return `/studio/threejs?${qs.toString()}`
}

/**
 * 拼装单底座样片的一键同款链接。
 * @param baseId 底座 ID
 * @param aspect 画幅
 * @param step 直达步骤
 */
export function baseStudioLink(baseId: string, aspect: '16:9' | '9:16', step: MathStudioStep): string {
  const qs = new URLSearchParams({ base: baseId, aspect, step: String(step) })
  return `/studio/threejs?${qs.toString()}`
}

/**
 * 拼装官方 Blender 精模（.glb）展台的一键同款链接。
 * @param modelId 官方精模 ID
 * @param aspect 画幅
 * @param step 直达步骤
 */
export function glbModelStudioLink(modelId: string, aspect: '16:9' | '9:16', step: MathStudioStep): string {
  const qs = new URLSearchParams({ glb_model: modelId, aspect, step: String(step) })
  return `/studio/threejs?${qs.toString()}`
}
