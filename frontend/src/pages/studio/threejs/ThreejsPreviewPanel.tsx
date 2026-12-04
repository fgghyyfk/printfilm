/**
 * 右侧常驻粘性「实时 3D 预览窗」：原生分辨率 iframe 等比缩放、播放/暂停、
 * 「第 1 幕..第 N 幕」快捷胶囊，以及底座试看状态条（可一键回到整片剧本）。
 */
import { Pause, Play, Undo2 } from 'lucide-react'
import type { ThreejsSceneSpec, ThreejsSpec } from '../../../api/threejs'
import type { ThreejsPreviewState } from './useThreejsPreview'
import type { StudioAspect } from './threejsStudioModel'
import ThreejsPartInspector from './ThreejsPartInspector'

interface Props {
  preview: ThreejsPreviewState
  /** studio.html 完整地址（目录未加载时为空） */
  iframeSrc: string
  aspect: StudioAspect
  spec: ThreejsSpec | null
  /** 直点修改某幕参数（3D 部件覆写 / HUD 文案 / KPI） */
  onScenePatch?: (sceneIdx: number, patch: Partial<ThreejsSceneSpec>) => void
  /** 切换到第 2 步精细分镜编辑 */
  onJumpToEdit?: () => void
}

/** 实时 3D 预览窗。 */
export default function ThreejsPreviewPanel({
  preview,
  iframeSrc,
  aspect,
  spec,
  onScenePatch,
  onJumpToEdit,
}: Props) {
  const nativeW = aspect === '9:16' ? 720 : 1280
  const nativeH = aspect === '9:16' ? 1280 : 720
  const scale = (preview.stageBoxWidth / nativeW).toFixed(4)
  const sampling = Boolean(preview.sampleBase)

  return (
    <aside className="t3-preview-col">
      <section className="t3-card t3-preview-card">
        <div className="t3-preview-bar">
          <h2>实时 3D 预览</h2>
          <button type="button" className="t3-mini-btn" onClick={preview.togglePlay}>
            {preview.playing ? <Pause size={13} /> : <Play size={13} />} {preview.playing ? '暂停' : '播放'}
          </button>
        </div>

        {sampling && (
          <div className="t3-sample-bar" role="status">
            <span>正在试看：<strong>{preview.sampleBase?.name}</strong></span>
            <button type="button" className="t3-mini-btn" onClick={() => preview.exitSample()}>
              <Undo2 size={12} /> 回到剧本
            </button>
          </div>
        )}

        <div ref={preview.stageBoxRef} className={`t3-stage-box ${aspect === '9:16' ? 'is-portrait' : 'is-landscape'}`}>
          {iframeSrc && (
            <iframe
              key={aspect}
              ref={preview.iframeRef}
              src={iframeSrc}
              title="Three.js 科普底座实时预览"
              className="t3-stage-iframe"
              style={{ width: nativeW, height: nativeH, transform: `scale(${scale})` }}
            />
          )}
        </div>

        {spec && spec.scenes.length > 0 && (
          <div className="t3-scene-pills" role="tablist" aria-label="预览分镜切换">
            {spec.scenes.map((sc, idx) => {
              const on = !sampling && preview.activeIdx === idx
              return (
                <button
                  key={sc.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={`t3-scene-pill ${on ? 'is-active' : ''}`}
                  title={sc.title}
                  onClick={() => preview.jumpToScene(idx)}
                >
                  第 {idx + 1} 幕
                </button>
              )
            })}
          </div>
        )}
        {spec && !sampling && (
          <p className="t3-preview-caption">{spec.scenes[preview.activeIdx]?.title || spec.series}</p>
        )}

        <ThreejsPartInspector
          preview={preview}
          scene={spec?.scenes[preview.activeIdx] || null}
          sceneIdx={preview.activeIdx}
          onScenePatch={onScenePatch}
          onJumpToEdit={onJumpToEdit}
        />
      </section>
    </aside>
  )
}
