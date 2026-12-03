import type { DeAiLintIssue, DeAiLintResult, WritingMode } from '../../api/writing'

type LintRule = {
  id: string
  category: string
  pattern: RegExp
  reason: string
  suggestion: string
}

// 通用中文 AI 味规则（与后端 writing_guard.py 保持同步）
const COMMON_ZH_RULES: LintRule[] = [
  {
    id: 'binary_contrast',
    category: '模板句式',
    pattern: /(?:不是|并非|不在于|不只是|与其说)[^，。！？\n]{1,18}[，,]?\s*(?:而是|而在于|更是|不如说)/g,
    reason: '典型的二分对照壳，连续出现会显得像讲义模板。',
    suggestion: '若前半句只是铺垫，直接删去，直说后半句的核心判断。',
  },
  {
    id: 'essence_claim',
    category: '空洞拔高',
    pattern: /(?:真正重要的?是|真正决定[^，。！？\n]{0,8}的?是|核心在于|本质上来说|归根结底|底层逻辑)/g,
    reason: '替读者宣布“深度洞察”的常见 AI 拔高句式。',
    suggestion: '去掉拔高壳，直接点出具体原因、对象或结果。',
  },
  {
    id: 'route_marker',
    category: '讲义路标',
    pattern: /(?:下面我们来|接下来我们将|接下来我会|我们可以看到|值得注意的是|不可否认的是?|换句话说|总而言之|总的来说|综上所述|众所周知)/g,
    reason: '明显的助手讲义或总结口吻，打断自然叙事或口播节奏。',
    suggestion: '直接删除路标词，从后面的正文内容切入。',
  },
  {
    id: 'lecture_verb',
    category: '讲义腔动作',
    pattern: /(?:拆一拆|捋一捋|盘一盘|聊一聊|划重点|敲黑板|让我们一起(?:来看|走进|探索|揭开))/g,
    reason: '高频模板开场词，容易让观众一秒出戏。',
    suggestion: '换成具体的问题、反差现象或直接亮结论。',
  },
  {
    id: 'buzzword_slop',
    category: '空洞热词',
    pattern: /(?:赋能|抓手|闭环|颗粒度|降维打击|生态位|双向奔赴|完美融合|极致体验|前所未有的|革命性(?:的)?创新|令人惊叹)/g,
    reason: '脱离具体动作与事实的宣传或黑话词。',
    suggestion: '换成具体能看到、能核查的动作、效果或数字。',
  },
  {
    id: 'empty_adverb',
    category: '装饰性修饰',
    pattern: /(?:非常认真地|深刻地揭示|有效地说明|极大地提升|显得格外|变得更加|清晰地展现了|充分地体现了)/g,
    reason: '删掉后句意几乎不变的“加音量”修饰语。',
    suggestion: '删去空泛副词，让动词和具体结果直接承担画面感。',
  },
]

// 短剧/影视剧本专属规则
const DRAMA_EXTRA_RULES: LintRule[] = [
  {
    id: 'cliche_micro_expr',
    category: '套路微表情',
    pattern: /(?:嘴角勾起一抹|唇角微扬|眼中闪过一丝|眼神骤冷|瞳孔骤缩|眉头微蹙|眸光一沉)/g,
    reason: 'AI 网文高频微表情套话，镜头里千篇一律。',
    suggestion: '改写为贴合当下情境和道具的具体动作（如停下筷子、移开视线、手指敲桌面）。',
  },
  {
    id: 'cliche_atmosphere',
    category: '套路氛围句',
    pattern: /(?:空气仿佛凝固|气氛瞬间凝固|时间仿佛静止|心中涌起一阵|心里五味杂陈|内心掀起了?惊涛骇浪|一股暖流涌上心头)/g,
    reason: '抽象情绪总结，摄影机无法直接拍摄。',
    suggestion: '用环境声、停顿或角色可见的身体反应替代抽象形容。',
  },
  {
    id: 'cliche_filler_action',
    category: '高频水动作',
    pattern: /(?:深吸了一?口气|不由自主地|下意识地|缓缓地抬起头|轻轻地叹了口气)/g,
    reason: 'AI 编剧用来凑字数的惯性动作。',
    suggestion: '仅在真正推动节奏时保留，否则直接删去或换成推进剧情的动作。',
  },
  {
    id: 'dramatic_reveal',
    category: '戏剧化宣判',
    pattern: /(?:撕下.{0,6}面具|扯下.{0,6}遮羞布|揭开.{0,6}真面目|戳穿.{0,6}真相)/g,
    reason: '生硬的台词或旁白宣判式修辞。',
    suggestion: '让角色直接摆出证据或说破具体破绽。',
  },
]

// 短视频/科普口播专属规则
const SHORT_VIDEO_EXTRA_RULES: LintRule[] = [
  {
    id: 'staged_sequence',
    category: '机械分步壳',
    pattern: /先[^，。！？\n]{2,14}[，,]?\s*再[^，。！？\n]{2,14}[，,]?\s*(?:最后|然后)/g,
    reason: '公式化的“先……再……最后……”三段式包装。',
    suggestion: '仅在真实操作顺序影响结果时保留，否则直接按因果展开。',
  },
  {
    id: 'fake_intimacy',
    category: '教学腔第二人称',
    pattern: /(?:你会发现|你需要知道的是?|你有没有想过|相信很多人都?|大家一定都?)/g,
    reason: '高频短视频模板起手式，连续用会显得像批量脚本。',
    suggestion: '直抛反常现象、具体数字或冲突场景，把观众拉进现场。',
  },
  {
    id: 'closing_cliche',
    category: '空洞互动收尾',
    pattern: /(?:欢迎在评论区(?:留言|告诉我|分享)|你怎么看呢|快点赞收藏吧|点个关注不迷路)/g,
    reason: '模板化尾句，常打断科普或剧情的利落收束。',
    suggestion: '若无需强引导，可停在最有力的一句结论或实用提醒上。',
  },
]

// 英文脚本规则
const ENGLISH_RULES: LintRule[] = [
  {
    id: 'en_delve',
    category: '英文高频 AI 词',
    pattern: /\b(?:delve(?:s|d|ing)?\s+into|tapestry|testament\s+to|pivotal|paramount|nuanced|multifaceted|ever-evolving)\b/gi,
    reason: 'AI 高频书面词，口播读起来生硬。',
    suggestion: '换成日常口语动词或具体名词。',
  },
  {
    id: 'en_opener',
    category: '英文模板开场',
    pattern: /\b(?:in\s+today'?s\s+fast-paced\s+world|at\s+the\s+end\s+of\s+the\s+day|let'?s\s+dive\s+(?:deep\s+)?into|navigate\s+the\s+(?:complex\s+)?landscape)\b/gi,
    reason: '拖慢节奏的套话开场白。',
    suggestion: '直接删去，从核心事实或场景起句。',
  },
  {
    id: 'en_hype',
    category: '英文夸饰套话',
    pattern: /\b(?:game-changer|unlock\s+the\s+power|seamlessly|revolutionary|unleash|elevate\s+your|cutting-edge)\b/gi,
    reason: '空泛宣传词，削弱脚本可信度。',
    suggestion: '改成可核查的具体变化或数据。',
  },
  {
    id: 'en_contrast',
    category: '英文二分模板',
    pattern: /\bit'?s\s+not\s+(?:just\s+)?about\b[^.!?\n]{1,50}\bit'?s\s+about\b/gi,
    reason: '高频 AI 二分句式壳。',
    suggestion: '删掉铺垫否定，直接说核心观点。',
  },
]

function rulesForMode(mode: WritingMode): LintRule[] {
  if (mode === 'en') return ENGLISH_RULES
  if (mode === 'short_video') return [...COMMON_ZH_RULES, ...SHORT_VIDEO_EXTRA_RULES]
  return [...COMMON_ZH_RULES, ...DRAMA_EXTRA_RULES]
}

/** 0 成本本地实时去 AI 味体检（输入即出结果，不发网络请求）。 */
export function lintAiFlavorLocal(text: string, mode: WritingMode = 'drama'): DeAiLintResult {
  const source = text || ''
  const rules = rulesForMode(mode)
  const issues: DeAiLintIssue[] = []
  const seen = new Set<string>()

  const lines = source.split(/\r?\n/)
  for (let idx = 0; idx < lines.length; idx += 1) {
    const rawLine = lines[idx]
    const trimmed = rawLine.trim()
    if (!trimmed) continue
    if (mode === 'drama' && (trimmed.startsWith('###') || trimmed.startsWith('出场人物'))) continue

    const lineNo = idx + 1
    for (const rule of rules) {
      const re = new RegExp(rule.pattern.source, rule.pattern.flags)
      let match = re.exec(rawLine)
      while (match !== null) {
        const snippet = (match[0] || '').trim()
        if (snippet) {
          const dedup = `${lineNo}|${rule.id}|${snippet}`
          if (!seen.has(dedup)) {
            seen.add(dedup)
            issues.push({
              id: `${rule.id}_${lineNo}_${match.index}`,
              rule: rule.id,
              category: rule.category,
              match: snippet.slice(0, 40),
              line: lineNo,
              reason: rule.reason,
              suggestion: rule.suggestion,
            })
          }
        }
        if (issues.length >= 30) break
        match = re.exec(rawLine)
      }
      if (issues.length >= 30) break
    }
    if (issues.length >= 30) break
  }

  const count = issues.length
  const severity: DeAiLintResult['severity'] = count === 0 ? 'clean' : count <= 2 ? 'mild' : 'high'
  return { mode, issue_count: count, severity, issues }
}
