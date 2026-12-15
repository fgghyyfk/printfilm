import type {Entry} from './books.ts'
import {type Stage,segment} from './mathLab.ts'
import {green,gold,sky,red,navy,wood,cream,range,pi} from './stage.ts'
import {solve} from './factFamilies.ts'

function branches(x:number,options:number[]):Entry[]{
  return options.map((n,j)=>solve('分支加法',x,'+',n,'起初的'+x+'颗蓝珠，每次只接一条分支',
    n?'沿标记找到'+n+'颗黄珠，接到蓝珠后面':'这一支是零，不用再添珠子','按这条分支的珠子数求和',a=>{
      const h=(i:number)=>.852+(options.length-1-2*i)*.445
      for(const i of range(x))a.ball(-4.102+i*.487,.852,0,.212,sky,0,'原来的一颗')
      for(const [i,q] of options.entries()){
        const focus=i===j
        const line=a.rod([-.896,.852,0],[.581,h(i),0],focus?.066:.034,focus?gold:cream,0,'添'+q+'颗')
        if(focus)a.animate(1,t=>line.scale.x=1+.414*t)
        a.label('+'+q,[.966,h(i)],0,.419)
        for(const k of range(q)){
          const ball=a.ball(1.589+k*.489,h(i),0,.21,focus?gold:cream,0,'这一支有'+q+'颗')
          if(focus)a.move(ball,1,[-4.102+(x+k)*.487,.852,.491],.456)
        }
        if(!q){
          const empty=a.ring(1.618,h(i),0,.226,cream,0,'没有再添',.036)
          if(focus)a.move(empty,1,[-4.102+x*.487,.852,.491],.317)
        }
        if(focus){
          a.ring(3.749,h(i),.136,.349,green,2,'这一支的和',.041)
          a.label(String(x+n),[3.749,h(i)],2,.419)
        }
      }
    }))
}
function match(x:number,op:string,y:number,values:number[]):Entry{
  const sum=op==='+',answer=sum?x+y:x-y
  const end=values.indexOf(answer)
  const Y=(j:number)=>2.041-.828*j
  return solve('算式找朋友',x,op,y,'看清算式里的'+(sum?'加':'减')+'号，先放好'+x+'颗',
    (sum?'再添':'取走')+y+'颗，从右边四个数里找得数','沿线检查对应的数',a=>{
      a.label(x+' '+op+' '+y,[-3.429,1.866],0,.639)
      for(const j of range(sum?answer:x)){
        const p=-4.009+j*.626
        const add=sum&&j>=x,remove=!sum&&j>=answer
        const g=a.ball(add?.592:p,add?1.361:.281,0,.247,add?gold:sky,0,add?'要加入':'原来的珠子')
        if(remove||add)a.move(g,1,add?[p,.281,0]:[p,-.631,-.411],.358)
        if(remove)a.animate(1,t=>g.scale.setScalar(1-.675*t))
      }
      for(const [j,v] of values.entries()){
        a.drum(3.516,Y(j),0,.273,.111,navy,0,'候选数'+v).rotation.x=pi/2
        a.label(String(v),[3.516,Y(j),.211],0,.461)
      }
      const line=a.rod([-2.371,1.866,.19],[3.047,Y(end),.19],.044,green,2,'得数连到'+answer)
      a.animate(2,t=>line.scale.y=t)
      a.ring(3.516,Y(end),.242,.351,gold,2,'正确的得数',.038)
    })
}
function quick(x:number,y:number):Entry{
  const n=Math.abs(y),answer=x+y,d=Math.sign(y)
  const pos=(j:number)=>(j-4.5)*.896
  return solve('小车沿尺算',x,y>0?'+':'−',n,'小车先对准'+x,'再向'+(d>0?'右':'左')+'开'+n+'格','看车底的指针停在哪个刻度',a=>{
    segment(a,-4.386,4.386,.565,0,wood,'一格表示一')
    for(const j of range(10)){
      a.drum(pos(j),.672,0,.036,.387,cream,0,'刻度'+j)
      a.label(String(j),[pos(j),.072],0,.426)
    }
    const g=a.size(a.cart(pos(x),1.602,red,0,'小车'),.536)
    a.move(g,1,[pos(answer),1.602,.298])
    const tip=a.solid(new a.T.ConeGeometry(.181,.425,8),gold,[0,-.824,0],0)
    tip.rotation.z=pi
    g.add(tip)
    for(const i of range(n)){
      const dot=a.ball(pos(x+d*(i+.5)),.954,.147,.095,gold,1,'经过第'+(i+1)+'格')
      a.animate(1,t=>dot.visible=n*t>i)
    }
    a.ring(pos(answer),.072,.194,.326,green,2,'终点',.039)
  })
}
const routes=[[5,0,2,4,6,1,3],[3,5,7,0,2,4,6,1],[6,4,2,0,7,5,3,1,8],[6,4,2,0,9,7,5,3,1,8]]
function spinner(a:Stage,k:number,n:number){
  const numbers=routes[k-6],angle=pi*2/numbers.length
  const x=-2.183,y=.833
  const hub=a.drum(x,y,0,.539,.179,navy,0,'从'+k+'里减')
  hub.rotation.x=pi/2
  a.label(k+'−',[x,y,.23],0,.485)
  const end=numbers.indexOf(n)
  for(const [i,v] of numbers.entries()){
    const q=(i+.5)*angle
    for(const s of [0,1]){
      const arc=a.solid(new a.T.RingGeometry(.566+s*.611,1.161+s*.611,12,1,pi/2-q-angle*.48,angle*.96),i===end?gold:s?sky:green,[x,y,0],0,'这一格减'+v)
      if(i===end)a.animate(1,t=>arc.position.z=.184*t)
    }
    const label=(r:number,value:number,phase:number)=>a.label(String(value),[x+r*Math.sin(q),y+r*Math.cos(q),.251],phase,.416,'#142e38')
    label(.859,v,0)
    if(i===end)label(1.477,k-n,2)
  }
  const arm=a.group(x,y,.287,0,'沿同一条半径从内向外读')
  arm.add(a.box(0,1.442,0,.081,.48,.09,red))
  a.animate(1,t=>arm.rotation.z=-(end+.5)*angle*t)
  a.animate(2,t=>{if(t===1)arm.visible=false})
  for(const i of range(k)){
    const u=1.157+(i%3)*1.089,h=1.896-.954*Math.floor(i/3)
    const bead=a.ball(u,h,0,.316,i>=k-n?gold:sky,0,'第'+(i+1)+'颗')
    if(i>=k-n)a.animate(1,t=>bead.scale.setScalar(1-Math.max(0,Math.min(1,n*t-(k-1-i)))))
    a.ring(u,h,.134,.386,i>=k-n?cream:green,2,i>=k-n?'已移走':'留下的',.029)
  }
}
const left=[0,1,2,6],right=[2,7,1,6]
export const turnNine:Entry[]=[
  ...branches(6,[1]),...branches(5,[0,2]),...branches(4,[3,2,1]),...branches(3,[4,3,2,1]),
  match(6,'−',5,left),match(2,'+',4,left),match(5,'−',3,left),match(7,'−',7,left),
  match(7,'−',6,right),match(7,'−',1,right),match(4,'+',3,right),match(6,'−',4,right),
  ...[[5,2],[8,-4],[9,-7],[3,6],[1,8],[7,-4],[9,-3],[0,6]].map(([x,y])=>quick(x,y)),
  ...routes.flatMap((route,i)=>route.map(n=>solve('转盘减法',6+i,'−',n,'先找圆心的'+(6+i)+'，再看内圈选中的数',
    '指针转到减'+n+'这一格，右边拿走'+n+'颗','外圈填留下的数量',a=>spinner(a,6+i,n))))
]
