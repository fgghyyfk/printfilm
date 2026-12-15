import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {sky,gold,green,cream,navy,wood,red,range,pi} from './stage.ts'
import {animal} from './courtyard.ts'

function panda(x:number):Entry{
  return adjust('熊猫抽两张 · 大数是'+x,['较小的数',0,Math.max(1,x-1),0],['选大数','取较小数','作差'],trial=>{
    const y=trial===x?0:trial
    return {steps:['八张卡从零到七各一张，先拿大的'+x+'。',trial===x?'一已经拿走了，剩下的卡里只有零比一小。':'再取比它小的'+y+'，从'+x+'颗里拿走'+y+'颗。','从大的数里减去小的数，'+x+'减'+y+'等于'+(x-y)+'。'],demo:a=>{
      a.size(animal(a,'熊猫',-3.092,.652,0),1.677)
      for(const [i,v] of [2,7,5,3,4,0,1,6].entries()){
        const p=-1.126+i%4*1.45,q=1.9-Math.floor(i/4)*1.157
        const tile=a.box(p,q,0,.951,.912,.178,v===x?sky:cream,0,'数字'+v)
        const num=a.label(String(v),[p,q,.172],0,.5,'#134041')
        if(v===x||v===y){
          for(const g of [tile,num])a.move(g,v===x?0:1,[v===x?-3.843:-2.461,-.913,g===tile?.628:.793],.352)
          if(v===y)a.ring(-2.461,-.913,.896,.648,gold,1,'比第一张小',.037)
          if(v===x&&trial===x)a.ring(-3.843,-.913,.896,.652,red,1,'这一张已经用过',.036)
        }
      }
      for(const i of range(x)){
        const g=a.ball(-1.296+i*.826,-.814,0,.303,i<x-y?sky:gold,0,'原来第'+(i+1)+'颗')
        if(i>=x-y)a.animate(1,t=>g.scale.setScalar(1-t))
        else a.ring(-1.296+i*.826,-.814,.069,.349,green,2,'还剩下的',.035)
      }
      result(a,x+' − '+y+' = '+(x-y))
    }}
  })
}
export function cardSum(total:number,x:number):Entry{
  const ten=total===10,who=ten?'熊猫':'小兔'
  const cards=ten?[6,4,10,1,3,7,8,0,2,5,9,5]:[2,6,5,1,8,4,4,7,9,3,0],answer=total-x
  return adjust((ten?'熊猫':'兔子')+'拿卡 · '+x+'和几得'+total,['另一张选几',0,ten?10:9,answer],['第一张','再挑一张','换顺序'],n=>({
    steps:[who+'先拿了'+x+'，目标是两张合起来得'+total+'。',n===x&&x!==(ten?5:4)?'只有一张'+n+'，同一张不能再拿。':'你又拿了'+n+'，试着将两份合在一起。',(n===answer?'答对了':'数一数两份')+'，'+x+'加'+answer+'等于'+total+'，'+(x===answer?ten?'可以用两张五。':'可以用两张四。':answer+'加'+x+'也等于'+total+'。')],demo:a=>{
      a.size(animal(a,ten?'熊猫':'兔子',-3.344,.937,0,cream),1.329)
      for(const [i,v] of cards.entries()){
        const u=-1.904+i%6*1.126,h=1.934-Math.floor(i/6)*1.037
        const first=i===cards.indexOf(x)
        a.box(u,h,0,.921,.83,.174,first?sky:navy,0,'数字'+v)
        a.label(String(v),[u,h,.152],0,.437,first?'#123649':'#fff1cf')
        if(i===cards.lastIndexOf(n))a.ring(u,h,.246,.493,n===answer?green:red,1,'第二张卡',.039)
        if(i===cards.lastIndexOf(answer)){
          const ring=a.ring(u,h,.259,.418,green,2,'另一张是'+answer,.044)
          a.animate(2,t=>ring.scale.setScalar(t))
        }
      }
      for(const i of range(total)){
        const p=(i-(total-1)/2)*.857
        const ball=a.ball(p,-.653,0,.294,i<x?sky:gold,i<x?0:2,'合成'+total+'的一颗')
        a.animate(2,t=>{ball.position.x=p*Math.cos(t*pi);ball.position.z=p*Math.sin(t*pi)*.422})
      }
      if(!x)a.ring(-4.041,-.653,.069,.221,sky,0,'零颗',.035)
      result(a,x+' + '+answer+' = '+answer+' + '+x+' = '+total)
    }
  }))
}
function cover(add:boolean):Entry{
  const total=add?8:9
  return adjust('遮住点卡 · '+(add?'说加法':'说减法'),['盖住几个点',1,total-1,3],['先数全部','盖住一部分','揭开复核'],n=>({
    steps:['先数上面五个点，再数下面'+(total-5)+'个，共'+total+'个。','用盖片遮住'+n+'个，露出的还有'+(total-n)+'个。',add?'把两部分合起来，'+n+'加'+(8-n)+'等于八。':'从全部里面去掉盖住的，九减'+n+'等于'+(9-n)+'。'],demo:a=>{
      a.box(0,.553,-.231,8.513,3.289,.243,cream,0,'整张点卡')
      for(const i of range(total)){
        const x=(i%5-2)*1.592,y=1.329-1.531*Math.floor(i/5)
        const dot=a.drum(x,y,0,.478,.188,i<n?wood:navy,0,'第'+(i+1)+'个点')
        dot.rotation.x=pi/2
        if(i<n){
          const tile=a.box(x,y+1.087,.332,1.594,1.539,.081,sky,1,'被盖住的部分')
          a.move(tile,1,[x,y,.332])
          a.animate(2,t=>{tile.scale.y=1-t;if(t===1)tile.visible=false})
        }
        if(i>=n||add)a.ring(x,y,.113,.578,i<n?gold:green,2,'算进得数的点',.053)
      }
      result(a,add?n+' + '+(8-n)+' = 8':'9 − '+n+' = '+(9-n))
    }
  }))
}
function neighbor(x:number):Entry{
  return adjust('试填比'+x+'小的数',['填几',0,9,x-1],['看左边','试填','比较'],n=>({
    steps:['左边是'+x+'，要让它大于右边。','右边试填'+n+'，看两列是一样高还是哪边更高。',n<x?'能填，'+x+'大于'+n+'，右边最大能填'+(x-1)+'。':'不能填，右边必须比'+x+'小，最小能填零。'],demo:a=>{
      for(const d of [-1,1]){
        const count=d<0?x:n
        a.box(1.874*d,-1.249,0,1.333,.171,.947,wood,0,'从同一高度数')
        for(const j of range(count)){
          const g=a.box(d*1.874,-.966+j*.389,0,.92,.357,.664,d<0?sky:gold,d<0?0:1,'第'+(j+1)+'块')
          if(d>0)a.animate(1,t=>g.visible=t*count>j)
        }
        a.label(String(count),[d*2.992,.621],d<0?0:1,.661)
      }
      const sign=n<x?1:-1
      for(const d of [-1,1]){
        const g=n===x?a.box(0,.498+.224*d,0,1.472,.12,.163,red,2,'相等'):a.rod([.648*sign,.467,0],[-.648*sign,.467+d*.674,0],.063,n<x?green:red,2,'开口朝大数')
        a.animate(2,t=>g.scale.y=t)
      }
      const choice=a.ring(2.992,.621,.288,.547,gold,1,'试填的数')
      a.animate(1,t=>choice.scale.setScalar(t))
      result(a,x+(n<x?' > ':n===x?' = ':' < ')+n)
    }
  }))
}
export const chooseNine:Entry[]=[
  ...range(7).map(i=>panda(i+1)),...[8,9].flatMap(k=>range(5).map(x=>cardSum(k,x))),
  cover(true),cover(false),neighbor(8),neighbor(9)
]
