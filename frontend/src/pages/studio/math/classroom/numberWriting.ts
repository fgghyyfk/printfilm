import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {gold,navy,green,red,sky,cream,colors,range} from './stage.ts'

// 半格内的归一化坐标。每行是一笔，折角用直线，圆弧用贝塞尔曲线。
const strokes:number[][][][]=[
  [[[.66,1],[.12,1,-.29,0,.354,0],[.886,0,1.254,1,.66,1]]],
  [[[.788,1],[.166,0]]],
  [[[.071,.818],[.204,1.103,.976,1.047,.891,.74],[.871,.651,.131,0],[.94,0]]],
  [[[.078,.823],[.259,1.12,.927,1.014,.847,.75],[.805,.582,.503,.538,.436,.52],[1.105,.459,.995,-.075,.403,.01],[.246,.024,.128,.069,.049,.193]]],
  [[[.522,1],[.069,.326],[.964,.326]],[[.882,.837],[.43,0]]],
  [[[.316,1],[.142,.498],[.404,.626,.952,.546,.914,.278],[.881,.01,.374,-.097,.049,.117]],[[.316,.975],[.916,.975]]],
  [[[.72,1],[.053,.824,-.215,.023,.487,.009],[1.082,-.012,1.092,.56,.546,.548],[.314,.547,.14,.487,.102,.333]]],
  [[[.049,.973],[.963,.973],[.633,.602,.378,.297,.331,0]]],
  [[[.735,.959],[.341,1.111,-.287,.796,.494,.54],[1.28,.27,.779,.002,.482,.002],[.062,.002,-.151,.345,.494,.54],[.989,.701,.989,.878,.735,.959]]],
  [[[.916,.761],[.933,1.075,.063,1.102,.069,.738],[.075,.406,.873,.431,.916,.761],[.801,.562,.544,.295,.257,0]]],
]
const bound=(t:number)=>Math.max(0,Math.min(1,t))

// 同一条线的长度决定粉笔尖位置和已经写出的部分。10 在两个相邻半格里依次写。
export function writeNumber(a:Stage,digit:number,x:number,s:number,stop?:number,place?:number){
  const lines=strokes[digit]
  const left=x-1
  a.path([[left,-1.45],[x+1,-1.45],[x+1,1.44],[left,1.44],[left,-1.45]],0x5b8782,s,.022)
  a.path([[left,0],[x+1,0]],0x5b8782,s,.018)
  const tip=a.group(x,0,.214,s,'起笔和收笔')
  tip.add(a.ball(0,0,0,.087,gold))
  if(stop!==undefined){
    tip.add(a.rod([0,0,.066],[.411,.563,.649],.085,cream),a.rod([.366,.506,.591],[.431,.596,.683],.089,red))
  }
  const strokes3D=lines.map((line,j)=>{
    const path=new a.T.Path()
    for(const [i,[u,v,b,c,d,e]] of line.entries()){
      if(!i)path.moveTo(u,v)
      else if(d!==undefined)path.bezierCurveTo(u,v,b,c,d,e)
      else if(b!==undefined)path.quadraticCurveTo(u,v,b,c)
      else path.lineTo(u,v)
    }
    const points=path.getPoints(10).map(p=>[x+1.473*(p.x-.5),2.54*(p.y-.5),.105])
    let distance=0
    const pieces=points.slice(1).map(([u,v],i)=>{
      const [px,py]=points[i],dx=u-px,dy=v-py
      const start=distance,len=Math.hypot(dx,dy)
      distance+=len
      const rod=a.rod(points[i],points[i+1],.066,colors[s+j],s,'第 '+(j+1)+' 笔')
      return {rod,px,py,dx,dy,start,len}
    })
    return {pieces,distance}
  })
  a.actions.push((phase,t)=>{
    const f=stop===undefined?phase-s+t:phase===0?t*stop:stop+(1-stop)*(phase-1+t)
    const progress=place===undefined?f:f*2-place
    tip.visible=phase>=s&&(place===0?progress<=1:place===1?progress>0:progress>=0)
    strokes3D.forEach(({pieces,distance},j)=>{
      const q=bound(progress*lines.length-j)*distance
      for(const {rod,px,py,dx,dy,start,len} of pieces){
        const u=bound((q-start)/len)
        rod.visible=phase>=s&&u>0
        rod.scale.y=u
        rod.position.set(px+dx*u/2,py+dy*u/2,.105)
        if(q>=start&&(j===0||q>0))tip.position.set(px+dx*u,py+dy*u,.214)
      }
    })
  })
}
const tips=[
  '从上面出发，先向左下绕，绕回起点封口。',
  '从右上方向左下斜着写，一笔到底。',
  '先写上面的弯，斜向左下，到底后向右写平。',
  '上面一个弯，下面一个弯，中间收窄，一笔写完。',
  '先斜下再向右横着写，提笔，第二笔斜着往下穿过横线。',
  '从左上往下写，接着写下半圈，提笔后补上面的一横。',
  '从上面起笔，向左下转，绕出下面的圆圈。',
  '先从左往右写横，再向左下方斜着写。',
  '从上圈右上方起笔，先向左弯，在中间交叉，绕回起点。',
  '先绕出上面的圆圈，再从右侧向左下方写。',
  '先在左边写一，提笔，在右边写零。两个数字合起来表示十。'
]
function digitLesson(value:number):Entry{
  return adjust('跟着粉笔写数字 · '+value,['第一步写到几成',1,9,5],['看起笔','接着写','看数量'],n=>({
    steps:['先写到'+n+'成，看看笔尖停在哪里。',tips[value],value?'写好数字'+value+'，再数数珠子，一颗对应一个。':'小盘里一颗珠子也没有，用零表示。'],demo:a=>{
      if(value===10){
        writeNumber(a,1,-1,0,n/10,0)
        writeNumber(a,0,1,0,n/10,1)
      }else writeNumber(a,value,0,0,n/10)
      const tray=a.box(0,-1.92,0,6.274,.09,.784,navy,2,'计数盘')
      a.animate(2,t=>tray.scale.x=t)
      for(const i of range(value)){
        const p=(i-(value-1)/2)*.585
        const token=a.ball(p,-1.642,.082,.209,i<5?gold:green,2,'第'+(i+1)+'颗')
        a.animate(2,t=>{
          const v=bound(t*value-i)
          token.visible=v>0
          token.position.y=-1.642+.448*(1-v)
        })
      }
      result(a,value===10?'1 个十，0 个一':value+' 颗')
    }
  }))
}
function signLesson(k:number):Entry{
  const word=['等于','大于','小于'][k]
  return adjust('比较符号 · 写'+word+'号',['右边有几颗',1,5,[3,2,4][k]],['配一配','写符号','检查'],n=>{
    const op=n===3?0:n<3?1:2
    return {steps:['左边三颗，右边'+n+'颗，把两边按行对齐。',k?'尖角朝'+(k===1?'右':'左')+'。先从上端写到尖角，再折向下端。':'从左到右写两条一样长的横线，上下平行。',(op===k?'符合，':'这次要换符号，')+'三'+['等于','大于','小于'][op]+n+'。'],demo:a=>{
      for(const d of [-1,1])for(const i of range(d<0?3:n)){
        const p=d*2.694,q=2.027-i*.813
        a.move(a.ball(p+.393*d,q,0,.325,d<0?sky:gold,0,'第'+(i+1)+'颗'),0,[p,q,.147],.226)
        if(d===1&&i<3)segment(a,-2.279,2.279,q,0,navy,'一对')
      }
      for(const i of [0,1]){
        const v=k===1?1:-1
        const p=k?[i?v:-v,i?.548:1.794,.384]:[-1.156,1.013-.862*i,.384]
        const q=k?[i?-v:v,i?-.698:.548,.384]:[1.156,p[1],.384]
        const line=a.rod(p,q,.079,cream,1,word+'号')
        a.animate(1,t=>{
          const f=bound(2*t-i)
          line.scale.y=f
          line.position.set(p[0]+(q[0]-p[0])*f/2,p[1]+(q[1]-p[1])*f/2,.384)
        })
      }
      const mark=a.ring(0,.543,.406,1.736,k===op?green:red,2,'检验符号',.034)
      a.animate(2,t=>mark.scale.setScalar(t))
      result(a,'3 '+['=','>','<'][op]+' '+n)
    }}
  })
}
export const smallWriting:Entry[]=[...[1,2,3,4,5,0].map(digitLesson),...range(3).map(signLesson)]
export const largeWriting:Entry[]=[6,7,8,9,10].map(digitLesson)
