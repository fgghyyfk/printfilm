import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {green,gold,sky,cream,red,wood,navy,range,pi} from './stage.ts'
import {flower} from './storiesFive.ts'

function choice(a:Stage,n:number){
  for(const j of range(n)){
    const dot=a.ball((j-(n-1)/2)*.617,-1.42,0,.162,gold,1,'我填的数是'+n)
    a.animate(1,t=>dot.visible=t*n>j)
  }
}
function swap(total:number,left:number):Entry{
  const right=total-left,unit=total<8?'朵':'个',name=total<8?'红花':total===8?'圆片':'三角形'
  return adjust('分'+total+unit+name+' · 左边放'+left+unit,['右边有几个',1,total-1,right],['点总数','分两组','换位置'],n=>({
    steps:['先看'+total+unit+name+'，每一组至少有一'+unit+'。','左边放'+left+unit+'，你猜右边还有'+n+unit+'。',(n===right?'答对了':'再数右边')+'，'+left+'和'+right+'合成'+total+'，'+(left===right?'两组一样多，互换只记一次。':'交换位置还能得到'+right+'和'+left+'。')],demo:a=>{
      for(const i of range(total)){
        const x=(i-(total-1)/2)*.946,side=i<left?-1:1
        const g=total<8?a.size(flower(a,x,.569,red,0),.806):total===8?a.drum(x,.569,0,.363,.147,red,0,'第'+(i+1)+'个圆片'):a.solid(new a.T.CylinderGeometry(.471,.471,.166,3),red,[x,.569,0],0,'第'+(i+1)+'个三角形')
        if(total>=8)g.rotation.x=-pi/2
        const j=i<left?i:i-left,count=i<left?left:right
        const u=(j%4-(Math.min(4,count-4*Math.floor(j/4))-1)/2)*.969
        const y=count>4?1.408-1.242*Math.floor(j/4):.844
        a.move(g,1,[side*2.384+u,y,0],.542)
        a.animate(2,t=>{
          if(t>0)g.position.set(side*2.384*Math.cos(t*pi)+u,y+.532*side*Math.sin(t*pi),1.493*side*Math.sin(t*pi))
        })
        const mark=a.ball(side*2.384+(j-(count-1)/2)*.479,-.656,0,.153,side<0?sky:green,1,'记录这一份')
        a.animate(2,t=>mark.position.x=side*2.384*Math.cos(t*pi)+(j-(count-1)/2)*.479)
      }
      a.box(0,.729,-.171,.052,2.805,.179,cream,1,'分成两组')
      choice(a,n)
      result(a,left+' 和 '+right+(left===right?'  交换后不变':'　换成　'+right+' 和 '+left))
    }
  }))
}
function partners(total:number):Entry{
  return adjust('两人对数 · 合起来是'+total,['第一张卡点数',1,total-1,1],['先报数','数还差几个','翻开'],n=>({
    steps:['两张卡片上的点合起来是'+total+'，你先报'+n+'。','从'+n+'往后数到'+total+'，还要数'+(total-n)+'下。','把盖住的卡片翻过来，'+n+'和'+(total-n)+'果然合成'+total+'。'],demo:a=>{
      for(const d of [-1,1]){
        const x=d*1.534,count=d<0?n:total-n
        a.actor(d*3.749,.141,d<0?red:sky,0,d<0?'提问的同学':'回答的同学',.887)
        const card=a.group(x,.789,0,0,d<0?'先报'+n:'翻开看答案')
        card.add(a.box(0,0,0,2.361,2.138,.142,cream))
        for(const i of range(count))card.add(a.ball((i%3-1)*.636,.384-Math.floor(i/3)*.769,.087,.236,d<0?red:navy))
        if(d>0)a.animate(2,t=>card.rotation.y=pi*(1-t))
      }
      for(const i of range(total)){
        const token=a.ball((i-(total-1)/2)*.706,-1.039,0,.222,i<n?red:sky,i<n?0:1,'一共有'+total+'个位置')
        if(i>=n)a.animate(1,t=>token.visible=t*(total-n)>i-n)
      }
      result(a,n+' + '+(total-n)+' = '+total)
    }
  }))
}
// 缺项可在总数或任一部分。转动分合图时，三组珠子跟着各自的节点移动。
function branch(x:number,y:number,missing:number,side:number):Entry{
  const values=[x+y,x,y],answer=values[missing],name=['上','下','左','右'][side]
  const locations=[[[0,1.616],[-2.279,-.053],[2.279,-.053]],[[0,-.263],[-2.279,1.628],[2.279,1.628]],[[-2.543,.651],[1.729,1.646],[1.729,-.37]],[[2.543,.651],[-1.729,1.646],[-1.729,-.37]]][side]
  return adjust('总数在'+name+' · '+values.map((v,i)=>i===missing?'□':v).join('、'),['空格填几',1,9,answer],['找总数','补空格','看三处'],n=>({
    steps:['分合图的总数在'+name+'边，'+(missing?'已知总数是'+(x+y)+'，一份是'+values[3-missing]+'。':'给出两份，分别是'+x+'和'+y+'。'),'你填了'+n+'，看蓝珠和黄珠怎样合成一组。',(n===answer?'答对了':'再看两种颜色')+'，'+x+'和'+y+'合成'+(x+y)+'，空格填'+answer+'。'],demo:a=>{
      const [u,v]=locations[0]
      for(const [i,[p,q]] of locations.entries()){
        if(i)a.rod([u,v,-.227],[p,q,-.227],.036,cream,0,'两份连到总数')
        a.box(p,q,-.066,.773,.708,.186,missing===i?green:navy,0,missing===i?'待填':'已知')
        a.label(String(values[i]),[p,q,.11],i===missing?2:0,.491,missing===i?'#12342b':'#fff3d6')
      }
      for(const i of range(x+y)){
        const left=i<x,[p,q]=locations[left?1:2],j=left?i:i-x
        const dot=a.ball(p+(j-((left?x:y)-1)/2)*.358,q+.561,0,.151,left?sky:gold,1,'第'+(i+1)+'颗')
        a.move(dot,1,[u+(i-(x+y-1)/2)*.358,v+.618,0],.292)
      }
      const [p,q]=locations[missing]
      a.ring(p,q,.175,.539,n===answer?green:red,2,'核对答案',.041)
      choice(a,n)
      result(a,x+' + '+y+' = '+(x+y))
    }
  }))
}
function berries(total:number,first:number):Entry{
  const amounts=[3,1,4,2,5,6,3],answer=total-first
  return adjust('两盘草莓凑'+total+' · 先选'+first+'颗',['另一盘有几颗',1,6,answer],['看七盘','找另一盘','合起来'],n=>({
    steps:['七盘草莓中挑出两盘，合起来要有'+total+'颗。第一盘选'+first+'颗。',n===first&&n<3?'只有一盘是'+n+'颗，不能把同一盘拿两次。':'你选的另一盘有'+n+'颗，数数两盘共有'+(n+first)+'颗。',(n===answer?'答对了':'换一盘试试')+'，'+first+'加'+answer+'等于'+total+'。'+(first===answer?'要拿两盘不同的三颗。':answer===3||first===3?'两盘三颗的任选一盘。':'')],demo:a=>{
      const index=amounts.indexOf(first),other=amounts.lastIndexOf(n)
      for(const [j,q] of amounts.entries()){
        const x=(j<3?j-1:j-4.5)*2.216,y=j<3?1.732:.187
        const g=a.group(x,y,0,0,'盘里有'+q+'颗草莓')
        const plate=a.drum(0,0,0,1.035,.113,cream)
        plate.scale.z=.631;plate.rotation.x=pi/2;g.add(plate)
        for(const i of range(q)){
          const p=(i%3-(Math.min(3,q-3*Math.floor(i/3))-1)/2)*.521,v=q>3?.198-.434*Math.floor(i/3):0
          const tip=a.solid(new a.T.ConeGeometry(.195,.349,12),red,[p,v-.066,.198],0)
          tip.rotation.z=pi
          g.add(tip,a.ball(p,v+.052,.189,.184,red),a.ball(p,v+.183,.28,.081,green),a.ball(p,v,.354,.027,gold))
        }
        if(j===index||j===other){
          const mark=a.ring(x,y,.327,1.049,j===index?sky:gold,j===index?0:1,'已选一盘',.046)
          a.animate(1,t=>mark.scale.set(t,.636*t,1))
          if(j!==index)a.animate(2,t=>{if(t>0)mark.visible=false})
        }
        if(j===other&&other===index)a.ring(x,y,.347,.562,red,1,'不能重复拿同一盘')
        if(j===amounts.lastIndexOf(answer)){
          const mark=a.ring(x,y,.501,1.054,green,2,'正确的另一盘',.049)
          a.animate(2,t=>mark.scale.set(t,.636*t,1))
          a.move(g,2,[x,y,.292],.293)
        }
      }
      for(const i of range(total)){
        const dot=a.ball((i-(total-1)/2)*.628,-1.24,0,.198,i<first?sky:green,2,'正确搭配')
        a.animate(2,t=>dot.visible=t*total>i)
      }
      result(a,first+' + '+answer+' = '+total)
    }
  }))
}
export const splitNine:Entry[]=[
  ...[6,7,8,9].flatMap(k=>range(k-1).map(i=>swap(k,i+1))),partners(6),partners(7),
  branch(3,3,2,0),branch(2,4,0,0),branch(3,4,2,0),branch(2,5,0,0),
  branch(3,5,0,0),branch(2,7,0,1),branch(2,6,2,2),branch(4,5,1,3),
  ...[6,7].flatMap(k=>[1,2,3].map(n=>berries(k,n)))
]

export function vertical(total:number,col:number):Entry{
  const given=(j:number)=>total===10?j+1:Math.floor(j/2)+1
  const knownRow=(j:number)=>total===10?1-j%2:j%2
  const small=given(col),answer=total-small
  const below=knownRow(col)===0
  return adjust('每列合成'+total+' · 第'+(col+1)+'列',['补哪一个数',1,total-1,answer],['找一列','看上下','补全'],n=>({
    steps:['从左往右看第'+(col+1)+'列，'+(below?'上面':'下面')+'已经给出'+small+'。','上下合起来要有'+total+'个，你选了'+n+'。',(n===answer?'答对了':'再把上下两部分拼起来')+'，'+(below?small:answer)+'和'+(below?answer:small)+'合成'+total+'。'],demo:a=>{
      const X=(i:number)=>(i-(total-2)/2)*1.024
      for(const j of range(total-1))for(const d of [0,1]){
        const val=given(j),known=knownRow(j)===d
        const x=X(j),y=1.866-d*.933
        a.box(x,y,0,.987,.884,.222,j===col?green:navy,0,'第'+(j+1)+'列')
        if(known||col===j)a.label(String(known?val:total-val),[x,y,.215],known?0:2,.485,col===j?'#12362d':'#ffefca')
      }
      const h=below?.933:1.866
      a.ring(X(col),h,.28,.401,cream,1,'本列的另一格',.035)
      for(const i of range(total)){
        const target=(i-(total-1)/2)*.829
        const fixed=below?i<small:i>=answer
        const g=a.box(X(col),fixed?2.799-h:h,.297,.716,.641,.443,fixed?sky:gold,1,'同一列的两份')
        a.move(g,1,[target,-.366,.057],.211)
      }
      const bar=a.box(0,-.819,0,total*.829,.107,.387,wood,2,'合成'+total+'块')
      a.animate(2,t=>bar.scale.x=t)
      choice(a,n)
      result(a,(below?small:answer)+' + '+(below?answer:small)+' = '+total)
    }
  }))
}
export const splitTable:Entry[]=[8,9].flatMap(k=>range(k-1).map(i=>vertical(k,i)))
