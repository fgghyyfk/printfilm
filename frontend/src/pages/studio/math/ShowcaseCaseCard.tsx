/**
 * 通用 3D 案例卡片（理化生实验 / 商业财经 / Blender 精模 / 卡通微缩 / 科技硬核）：
 * 16:9 真实 3D 渲染封面 + 分类色彩标签 + 时长 + 核心卖点与底座芯片 + 「观看 3D 动画」「一键同款生成」双入口。
 */
import { Link } from 'react-router-dom'
import { Clapperboard, Layers, Play } from 'lucide-react'
import { resolveThreejsUrl } from '../../../api/threejs'
import type { ShowcaseCaseItem } from './showcaseItems'

interface Props {
  item: ShowcaseCaseItem
  /** 点击打开 3D 影院播放器 */
  onPlay: (item: ShowcaseCaseItem) => void
}

/** 非数学全品类 3D 案例卡片。 */
export default function ShowcaseCaseCard({ item, onPlay }: Props) {
  return (
    <article className={`ms-card ms-card-${item.tone}`}>
      <button
        type="button"
        className="ms-card-cover"
        onClick={() => onPlay(item)}
        aria-label={`观看 ${item.title}`}
      >
        <img src={resolveThreejsUrl(item.thumbnail)} alt="" loading="lazy" />
        <span className="ms-card-badges">
          <em className={`ms-tag ms-tag-${item.tone}`}>{item.categoryLabel}</em>
          <em className="ms-tag ms-tag-kind">{item.badge}</em>
        </span>
        <span className="ms-card-duration">{item.durationLabel}</span>
        <span className="ms-card-play" aria-hidden><Play size={22} /></span>
      </button>

      <div className="ms-card-body">
        <h3 className="ms-card-title">{item.title}</h3>
        <p className="ms-card-tagline">{item.tagline}</p>
        {item.tags.length > 0 && (
          <ul className="ms-chip-row" aria-label="案例亮点">
            {item.tags.map((t) => <li key={t} className="ms-chip">{t}</li>)}
          </ul>
        )}
        <p className="ms-card-bases">
          <Layers size={13} aria-hidden />
          {item.baseNames.slice(0, 3).map((n) => <span key={n}>{n}</span>)}
          <small>{item.sceneCount} 幕</small>
        </p>
      </div>

      <div className="ms-card-actions">
        <button type="button" className="ms-btn ms-btn-primary" onClick={() => onPlay(item)}>
          <Play size={14} /> 观看 3D 动画
        </button>
        <Link
          className="ms-btn ms-btn-ghost"
          to={item.studioLink(item.defaultAspect, 3)}
          title="带齐完整剧本与默认参数，直达工作台确认点数生成 MP4"
        >
          <Clapperboard size={14} /> 一键同款生成
        </Link>
      </div>
    </article>
  )
}
