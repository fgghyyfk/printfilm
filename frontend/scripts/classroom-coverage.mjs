// Run with node --experimental-strip-types scripts/classroom-coverage.mjs [--release]
import {readFileSync, statSync} from 'node:fs'
import {bookPlans} from '../src/pages/studio/math/classroom/bookPlans.ts'
import {lessons} from '../src/pages/studio/math/classroom/curriculum.ts'
import {animationFor} from '../src/pages/studio/math/classroom/animations.ts'
import {narration,scriptKey} from '../src/pages/studio/math/classroom/narration.ts'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const catalog=read('../../docs/pep-books.tsv').trim().split(/\r?\n/).slice(1)
const voices=JSON.parse(read('../src/pages/studio/math/classroom/voices.json'))
const books=new Map()
for(const row of catalog) {
  const [stage,subject,title,url,reviewed]=row.split('\t')
  const id=url.match(/^https:\/\/book\.pep\.com\.cn\/(\d+)\/$/)?.[1]
  if(!id || books.has(id)) throw Error('书目链接缺失或重复 '+url)
  books.set(id,{stage,subject,title,reviewed,points:0})
}
if(!books.size)throw Error('教材目录为空')
for(const lesson of lessons) {
  const {model,steps}=lesson.example(lesson.initial)
  const [key,b,c]=voices[lesson.id]??[]
  const script=narration(lesson,steps,model.labels)
  const audio=new URL('../public/classroom-audio/'+lesson.id+'-'+key+'.mp3',import.meta.url)
  if(!animationFor(lesson)||key!==scriptKey(script)||!(0<b&&b<c&&c<statSync(audio).size/6000)) {
    throw Error('缺少动画或有效配音 '+lesson.title)
  }
  if(!lesson.bookId)continue
  const book=books.get(lesson.bookId)
  if(!book||book.subject!==lesson.subject||!lesson.unitName||!model.demo)throw Error('分册对应错误 '+lesson.title)
  book.points++
}
const mapped=new Set()
for(const [bookId,sections] of Object.entries(bookPlans)) {
  const book=books.get(bookId)
  if(!book)throw Error('知识点清单缺少分册 '+bookId)
  for(const [unit,pages,concept,ids] of sections){
    if(!unit||!pages||!concept)throw Error('缺少章节或知识点 '+bookId)
    for(const id of ids){
      const lesson=lessons[id-1]
      if(lesson?.bookId!==bookId||lesson.unitName!==unit||mapped.has(id))throw Error('知识点课号重复或错册 '+id)
      mapped.add(id)
    }
  }
}
for(const lesson of lessons){
  if(lesson.bookId&&!mapped.has(Number(lesson.id)))throw Error('分册课程未登记章节 '+lesson.id)
}
for(const [id,book] of books){
  const sections=bookPlans[id]
  if(book.reviewed==='待核对')continue
  if(!/^\d{4}-\d{2}-\d{2}$/.test(book.reviewed)||!sections?.length||sections.some(row=>!row[3].length)
    ||book.points!==sections.flatMap(row=>row[3]).length)throw Error('核对记录或知识点映射不完整 '+id)
}
let pending=0
for(const [stage,volumes] of Object.entries(Object.groupBy([...books.values()],b=>b.stage))) {
  const started=volumes.filter(b=>b.points)
  const verified=started.filter(b=>/^\d{4}-\d{2}-\d{2}$/.test(b.reviewed))
  pending+=volumes.length-verified.length
  console.log(stage,volumes.length+' 条书目，已关联 '+started.length+' 条，逐点核对完成 '+verified.length+' 条')
}
console.log('通用选编',lessons.filter(l=>!l.bookId).length,'分册课程',lessons.filter(l=>l.bookId).length)
if(pending){
  console.log(pending+' 条书目未完成逐点核对，不能标记为全册完成。')
  if(process.argv.includes('--release'))process.exitCode=1
}
