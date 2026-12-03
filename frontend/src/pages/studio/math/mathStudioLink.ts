/** 数学案例馆 → 3D 工作台的一键同款链接（课程、画幅、数学全套参数预设与目标步骤）。 */

/** 工作台可直达的步骤：2 分镜微调 / 3 确认点数生成 */
export type MathStudioStep = 2 | 3

/**
 * 拼装一键同款链接。
 * @param courseId 课程 ID
 * @param aspect 画幅（横屏 16:9 / 竖屏 9:16）
 * @param step 直达步骤
 * @returns 形如 /studio/threejs?math_course=x&aspect=16:9&preset_cfg=math&step=3 的站内路径
 */
export function mathStudioLink(courseId: string, aspect: '16:9' | '9:16', step: MathStudioStep): string {
  const qs = new URLSearchParams({ math_course: courseId, aspect, preset_cfg: 'math', step: String(step) })
  return `/studio/threejs?${qs.toString()}`
}
