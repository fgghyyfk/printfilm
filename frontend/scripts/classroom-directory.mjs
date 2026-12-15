// Regenerate only the catalog tables. Source notes and review evidence stay handwritten.
import {readFileSync,writeFileSync} from 'node:fs'
import {directoryLessons as lessons} from '../src/pages/studio/math/classroom/curriculum.ts'
import {bookPlans} from '../src/pages/studio/math/classroom/bookPlans.ts'
const doc=new URL('../../docs/interactive-classroom.md',import.meta.url)
const old=readFileSync(doc,'utf8')
const byBook=Object.groupBy(lessons.filter(l=>l.bookId),l=>l.bookId)
const count=lessons.filter(l=>!l.bookId).length
const pending=readFileSync(new URL('../../docs/pep-books.tsv',import.meta.url),'utf8').split('\n').filter(l=>l.endsWith('待核对')).map(l=>l.split('\t')[3])
const summary='已制作 '+lessons.length+' 节有声互动课，其中 '+count+' 节是跨版本通用选编，'+(lessons.length-count)+' 节对应 '+Object.keys(byBook).length+' 个分册。'
const overview=[]
for(const [id,rows] of Object.entries(byBook)){
  const l=rows[0],url='https://book.pep.com.cn/'+id+'/'
  overview.push('| '+[l.subject,l.edition,'['+l.volume+']('+url+')',rows.length,pending.includes(url)?'未完成':'已核对'].join(' | ')+' |')
}
const locations=new Map()
for(const sections of Object.values(bookPlans))for(const [,,concept,ids] of sections){
  for(const id of ids)locations.set(id,concept)
}
const tables=[]
for(const [stage,group] of Object.entries(Object.groupBy(lessons,l=>l.stage))){
  tables.push('## '+stage+'（'+group.length+' 课）','')
  for(const rows of Object.values(Object.groupBy(group,l=>l.term))){
    tables.push('### '+rows[0].semester+'（'+rows.length+' 课）','','| 学科 | 版本与单元 | 知识点与课号 |','| --- | --- | --- |')
    const classes=Object.groupBy(rows,l=>[l.subject,l.edition,l.unitName,locations.get(Number(l.id))].join('/'))
    for(const list of Object.values(classes)){
      const l=list[0]
      const col=[l.edition,l.unitName,locations.get(Number(l.id))].filter(Boolean).join(' · ')
      tables.push('| '+l.subject+' | '+col+' | '+list.map(v=>v.title+'（'+v.id+'）').join('、')+' |')
    }
    tables.push('')
  }
}
const header=old.split('## 小学（')[0]
  .replace(/已制作 .*? 个分册。/,summary)
  .replace(/(\| --- \| --- \| --- \| ---: \| --- \|\n)[^#]+(?=## 复用与验收)/,'$1'+overview.join('\n')+'\n\n')
if(!header.includes('## 复用与验收')||header===old||!header.includes(summary))throw Error('检查课程文档标题')
writeFileSync(doc,header+tables.join('\n'))
