/** 3D 案例馆「一键同款生成」直达第 3 步时的醒目提示条：说明已带入的全套参数，并提供返回第 2 步微调入口。 */

interface Props {
  /** 案例/课程名 */
  title: string
  /** 剧本幕数 */
  scenes: number
  /** 配音与 BGM 摘要（缺省默认显示数学课参数） */
  audioSummary?: string
  aspect: '9:16' | '16:9'
  fps: number
  /** 返回第 2 步微调 */
  onBack: () => void
}

/** 一键同款提示条。 */
export default function ThreejsOneClickBanner({
  title,
  scenes,
  audioSummary = '温柔网课女老师配音 + 课堂纯音乐 BGM',
  aspect,
  fps,
  onBack,
}: Props) {
  return (
    <div className="t3-oneclick-banner" role="status">
      已一键带入《{title}》全套参数：{scenes} 幕剧本 + {audioSummary} + {aspect} / {fps}fps，
      确认点数即可生成 MP4；如需改文案可
      <button type="button" onClick={onBack}>点此返回第 2 步微调</button>
    </div>
  )
}
