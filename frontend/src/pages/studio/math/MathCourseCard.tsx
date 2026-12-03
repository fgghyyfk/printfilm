/**
 * 数学课程卡片：16:9 真实 3D 底座封面 + 年级/领域标签 + 精确时长，
 * 标题、一句话亮点、知识要点 chips、所用底座芯片，以及「观看 3D 动画课」「一键同款生成」两个入口。
 */
import { Link } from 'react-router-dom'
import { Clapperboard, Layers, Play } from 'lucide-react'
import { resolveThreejsUrl, type MathCurriculumSummary } from '../../../api/threejs'
import { mathStudioLink } from './mathStudioLink'

interface Props {
  course: MathCurriculumSummary
  /** 打开播放器观看本集 */
  onPlay: (courseId: string) => void
}

/** 单集课程卡片。 */
export default function MathCourseCard({ course, onPlay }: Props) {
  return (
    <article className="ms-card">
      <button type="button" className="ms-card-cover" onClick={() => onPlay(course.id)} aria-label={`观看 ${course.title}`}>
        <img src={resolveThreejsUrl(course.thumbnail)} alt="" loading="lazy" />
        <span className="ms-card-badges">
          <em className="ms-tag ms-tag-grade">{course.grade_label} · 第 {course.episode_no} 集</em>
          <em className="ms-tag ms-tag-domain">{course.domain_label}</em>
        </span>
        <span className="ms-card-duration">{course.duration_label}</span>
        <span className="ms-card-play" aria-hidden><Play size={22} /></span>
      </button>

      <div className="ms-card-body">
        <h3 className="ms-card-title">{course.title}</h3>
        <p className="ms-card-tagline">{course.tagline}</p>
        <ul className="ms-chip-row" aria-label="知识要点">
          {course.knowledge_points.slice(0, 3).map((p) => <li key={p} className="ms-chip">{p}</li>)}
        </ul>
        <p className="ms-card-bases">
          <Layers size={13} aria-hidden />
          {course.base_names.map((n) => <span key={n}>{n}</span>)}
          <small>{course.scene_count} 幕</small>
        </p>
      </div>

      <div className="ms-card-actions">
        <button type="button" className="ms-btn ms-btn-primary" onClick={() => onPlay(course.id)}>
          <Play size={14} /> 观看 3D 动画课
        </button>
        <Link className="ms-btn ms-btn-ghost" to={mathStudioLink(course.id, '16:9', 3)} title="带齐剧本、老师配音、课堂 BGM 与画幅，直达确认点数生成 MP4">
          <Clapperboard size={14} /> 一键同款生成
        </Link>
      </div>
    </article>
  )
}
