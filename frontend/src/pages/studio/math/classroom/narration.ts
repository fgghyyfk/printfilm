import type { Lesson } from './curriculum'

export function narration(lesson: Lesson, steps: string[], labels: string[] = []) {
  return steps.map((step, i) => {
    const term = labels[i]?.replaceAll('·', ' ') ?? ''
    const bilingual = lesson.subject === '英语' && lesson.bookId && term
    const prefix = term && !bilingual && lesson.title !== '拼音里的声调' ? term + '，' : ''
    // 中文语音可能跳过插值负数的 ASCII 负号。只调整数学口述，不修改板书。
    const spoken = lesson.subject === '数学' ? step.replace(/(?<![\d.])-(?=\d)/g, '负') : step
    const explanation = (prefix + spoken)
      .replace(/([。？！!?]|\.(?!\d))\s*$/u, '')
      .replace(/[。？！!?]|\.(?!\d)/gu, '，')
      .replaceAll('x(10 − x)', 'x 乘以括号十减 x')
      .replaceAll('2t(x − t)', '二 t 乘以括号 x 减 t')
      .replaceAll('²', '的平方').replaceAll('π', '派').replaceAll('ω', '欧米伽')
      .replaceAll('α', '阿尔法').replaceAll('°', '度').replaceAll('−', '减')
      .replaceAll('=', '等于').replaceAll('+', '加').replace(/[÷/]/g, '除以').replaceAll('×', '乘以')
      .replaceAll('mā', '妈').replaceAll('má', '麻').replaceAll('mǎ', '马').replaceAll('mà', '骂')
      .replaceAll('qīng', '青') + '。'
    // 分册英语先读示范词句，再切换到中文说明。分隔符也参与录音指纹。
    return bilingual ? term + '\n' + explanation : explanation
  })
}

// 对默认讲稿做内容校验，修改后的讲稿不能误用旧的配音。
export function scriptKey(lines: string[]) {
  let hash = 2166136261
  for (const c of lines.join('')) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(36)
}
