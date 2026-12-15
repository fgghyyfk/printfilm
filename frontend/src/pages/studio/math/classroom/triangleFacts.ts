import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,gold,cream,navy,red,range} from './stage.ts'

// 行号从零开始。两张表在同一位置都让第二个数等于列号。
function table(a:Stage,add:boolean,row:number,col:number,mode:number){
  const op=add?'+':'−'
  for(const r of range(6))for(const c of range(r+1)){
    const eq=(add?r-c:r)+op+c
    const pick=r===row&&c===col
    const trace=[r===row,c===col,r-c===row-col,r===c][mode]
    const x=-4.012+c*.987,y=2.037-r*.661
    const tile=a.box(x,y,-.129,.925,.586,.217,pick?gold:trace?add?green:sky:navy,0,eq+' = '+(add?r:r-c))
    const ink=a.label(eq,[x,y,.034],0,pick?.496:.434,trace?'#102f3a':'#fff4d2')
    if(trace){
      for(const piece of [tile,ink])a.animate(1,t=>{
        const h=Math.max(0,Math.min(1,t*6-(mode===0?c:r)))
        piece.position.z=(piece===tile?-.129:.034)+h*(pick?.486:.241)
        piece.position.y=y+.168*Math.sin(h*Math.PI)
      })
    }
    if(pick){
      const ring=a.ring(x,y,.581,.592,red,1,'本次核对的算式',.029)
      a.animate(1,t=>ring.scale.set(t,.652*t,1))
    }
  }
}
function model(a:Stage,add:boolean,r:number,c:number){
  const x=3.011
  a.box(x,-1.361,0,2.651,.139,.898,cream,1,'摆出算式')
  if(!r||!add&&r===c){
    const empty=a.ring(x,-.984,.15,.302,green,2,'一个也没有')
    a.animate(2,t=>empty.scale.setScalar(t))
  }
  for(const i of range(r)){
    const last=i>=r-c
    const h=-.984+i*.671
    const bead=a.ball(x+(last&&add?.912:0),h,0,.282,last?gold:sky,1,last?'第二个数对应的珠子':'一颗蓝珠')
    if(last)a.move(bead,2,[x+(add?0:.912),h,0],.233)
    if(!last||add){
      const tag=a.ring(x,h,.117,.318,green,2,'算进得数',.023)
      a.animate(2,t=>tag.scale.setScalar(t))
    }
  }
  if(!c)a.ring(x+.912,-.984,.05,.289,gold,2,'第二个数是零',.031)
  result(a,(add?r-c:r)+(add?' + ':' − ')+c+' = '+(add?r:r-c))
}
function rowLesson(add:boolean,r:number):Entry{
  return adjust(add?'加法表 · 和是 '+r:'减法表 · 从 '+r+' 开始减',['第二个数',0,r,Math.ceil(r/2)],['找一行','从左到右','移珠核对'],c=>({
    steps:[add?'找和是'+r+'的一行，先找到'+r+'加零。':'找从'+r+'减零开始的这一行。','第二个数从零数到'+c+'，'+(add?'第一个数就从'+r+'变到'+(r-c)+'。':'第一个数一直是'+r+'。'),add?(r-c)+'加'+c+'等于'+r+'，每往右移一格，两种颜色各变一颗，总数不变。':r+'减'+c+'等于'+(r-c)+'，每往右移一格，少留一颗。'],demo:a=>{
      table(a,add,r,c,0)
      model(a,add,r,c)
    }
  }))
}
function pathLesson(add:boolean,mode:number):Entry{
  const title=(add?'加法表':'减法表')+['',' · 同一列',' · 斜着读',' · 每行末项'][mode]
  return adjust(title,[['','列号，从零起','斜线起始行，从零起','行号，从零起'][mode],0,5,[0,1,2,3][mode]],['找起点','沿路读','核对'],n=>{
    const col=mode===1,row=mode===3
    const r=row?n:5,c=col||row?n:5-n
    const start=col?'从上往下看同一列，第二个数是固定的。':row?'沿最右边的斜线，找出每行最后一个算式。':'从最左边出发，一次往右下方走一格。'
    const act=col?'第二个数表示'+n+'个，找出这一列。':row?'选中从'+n+(add?'加零':'减零')+'开始的一行，看它的末尾。':'从'+n+'个开始，看沿途的得数。'
    const explain=row?(add?'这些和从零依次增加到五':'每行最后都减到零'):n===5?'这条线上只有一个算式':col?'得数往下依次多一':add?'第一份不变，第二份依次多一':'两个数一起变大，剩下的个数相同'
    return {steps:[start,act,explain+'，看选中的算式，'+(add?r-c:r)+(add?'加':'减')+c+'等于'+(add?r:r-c)+'。'],demo:a=>{
      table(a,add,r,c,mode)
      if(row)model(a,add,r,c)
      else{
        for(const i of range(6-n)){
          const count=col?(add?n+i:i):add?n+i:n
          const y=2.016-(n+i)*.664
          a.label(String(count),[4.441,y],2,.364)
          const check=a.ring(4.441,y,.141,.257,green,2,'核对得数',.024)
          a.animate(2,t=>check.scale.setScalar(t))
          const rail=a.box(2.821,y,-.169,2.444,.072,.135,cream,1,'这一行的得数是'+count)
          a.animate(1,t=>rail.scale.x=t)
          for(const j of range(count)){
            const dot=a.ball(1.846+j*.476,y,.143,.19,!add||j<(col?i:n)?sky:gold,add?2:1,'第'+(j+1)+'颗')
            a.animate(add?2:1,t=>dot.visible=t*(6-n)>i)
          }
          if(!add)for(const j of range(n+i-count)){
            const removed=a.ball(1.846+(count+j)*.476,y,.143,.19,gold,1,'要减掉的珠子')
            a.animate(2,t=>removed.scale.setScalar(1-t))
          }
          if(!count)a.ring(2.821,y,.146,.202,green,2,'得数是零',.031)
        }
        result(a,(add?r-c:r)+(add?' + ':' − ')+c+' = '+(add?r:r-c))
      }
    }}
  })
}
export const triangleFacts:Entry[]=[
  ...[true,false].flatMap(add=>range(5).map(i=>rowLesson(add,i+1))),
  ...[true,false].flatMap(add=>[1,2,3].map(mode=>pathLesson(add,mode)))
]
