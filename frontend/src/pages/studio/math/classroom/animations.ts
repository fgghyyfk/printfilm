import { lessons, type Lesson } from './curriculum.ts'

import { language } from './language.ts'
import { natural } from './natural.ts'
import { society } from './society.ts'
import { arts } from './arts.ts'
import { activity } from './activity.ts'
import type { LessonScene } from './stage.ts'

export const plays:Record<string,LessonScene>={...language,...natural,...society,...arts,...activity}

// 只有在场景中能看到知识点对应的实物、轨迹或数量关系，才进入互动案例计数。
export const scenes = {
  '形声字一家':'radical','分担家务':'tidy','高低音':'pitch','节奏走':'walk','整理桌面':'desk','观察天气':'forecast',
  '量词怎么选':'measure','班级公约':'loan','声音的长短':'length','线条的表情':'lines','方向游戏':'turn','折叠衣物':'fold',
  '给句子添细节':'bird','珍惜用水':'tap','强弱变化':'volume','图形重复':'repeat','球的滚动':'roll','图书归架':'shelf','校内标识':'sign',
  '拼音里的声调':'tones', '观察一片叶':'leaf', '认识新同学':'greet',
  '稳定的拍子':'beat', '认识队列':'lineup', '整理书包':'pack', '校园寻路':'campus',
  '比较材料':'bend', '辨认方向':'compass', '声音从哪里来':'string',
  '水的三态':'water', '影子的变化':'shadow', '空气占空间':'glass',
  '昼夜交替':'globe', '食物链':'chain', '水循环':'rain', '月相变化':'moon', '杠杆的平衡':'lever',
  '经纬网定位':'globe', '选修 · 地球自转':'globe', '地球内部圈层':'layers', '中国地势三级阶梯':'terrain',
  '光的反射':'mirror', '压强与受力面积':'pressure', '欧姆定律':'circuit', '电功率':'power',
  '匀变速直线运动':'accelerate', '平抛运动':'throw', '选修 · 简谐运动':'spring',
  '选修 · 波的传播':'wave', '复习 · 动量守恒':'collision', '复习 · 功与能':'work',
  '水分子的构成':'molecule', '选修 · 分子空间结构':'molecule',
  '点线面':'point', '色彩冷暖':'color', '深浅与明度':'color', '素描明暗':'color',
  '给文件分类':'sort', '数字化记录':'weather', '数据编码':'bits', '表格与图表':'chart',
  '算法的顺序':'perimeter', '循环结构':'loop', '分支判断':'branch', '流程图':'flow',
  '互联网中的数据':'packets', '信息的可信度':'source', '物联网感知':'light', '反馈控制':'heat',
  '物品的位置':'book', '问时间':'clock', '形容词比较级':'height',
  '植物细胞的结构':'cell', '细胞膜的结构':'membrane', '血液循环':'heart',
  '工业革命与交通':'train', '秦汉的统一':'china', '生产与消费':'market',
  '二进制位权':'binary', '结构稳定性':'balance', '班级小调查':'poll',
} as const

export function animationFor(l: Pick<Lesson,'subject'|'title'|'bookId'>) {
  return l.bookId || Object.hasOwn(plays,l.title) ? 'play' : l.subject === '数学' ? 'math' : scenes[l.title as keyof typeof scenes]
}
export const animatedLessons = lessons.filter(animationFor)
