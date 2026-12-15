import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,red,cream,gold,navy,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {prop} from './storiesFive.ts'

function fact(title:string,x:number,y:number,add:boolean,start:string,act:string,reason:string,build:(a:Stage)=>void):Entry{
  const answer=add?x+y:x-y
  const eq=x+(add?' + ':' − ')+y
  return adjust(title+' · '+eq,['我算得几',0,5,answer],['看条件','动手算','验算'],n=>({
    steps:[start+'。',act+'，你算得'+n+'。',(n===answer?'答对了':'再看一遍')+'，'+reason+'，'+x+(add?'加':'减')+y+'等于'+answer+'。'],demo:a=>{
      build(a)
      const pos=(i:number)=>(i-2.5)*1.261
      for(const i of range(6))a.label(String(i),[pos(i),-1.337],1,.403)
      a.ring(pos(n),-1.337,.164,.364,gold,1,'我选了'+n,.036)
      const check=a.ring(pos(n),-1.337,.211,.456,green,2,'正确得数是'+answer,.048)
      a.animate(2,t=>{
        check.position.x=pos(n)*(1-t)+pos(answer)*t
        check.position.y=-1.337+.512*Math.sin(pi*t)
      })
      result(a,eq+' = '+answer)
    }
  }))
}

function fruit(add:boolean):Entry{
  const x=add?3:4,answer=add?4:3
  const name=add?'桃':'香蕉'
  return fact(add?'摘桃到同样多':'吃香蕉到同样多',x,1,add,
    add?'左边有三个桃，右边有四个桃':'左边有四根香蕉，右边有三根',
    add?'左边再摘一个，右边保持不动':'左边吃掉一根，右边保持不动',
    '两只小猴现在有同样多的'+name,a=>{
      for(const d of [-1,1]){
        const monkey=item(a,'小猴',d*3.373,.792,0)
        a.size(monkey,1.411)
        for(const i of range(d===1?answer:4)){
          const y=-.299+i*.772
          const extra=i===3&&d===-1
          const g=item(a,name,extra&&add?-2.483:d*.94,y,extra&&add?1:0)
          a.size(g,.706)
          if(extra){
            if(add)a.move(g,1,[-.94,y,0],.362)
            else{
              a.move(g,1,[-3.36,1.021,.437],.431)
              a.animate(1,t=>g.scale.setScalar(.706*(1-t**4)))
            }
          }
          if(d===1){
            const bar=a.box(0,y,.056,.902,.048,.096,green,2,'一一配成第'+(i+1)+'对')
            a.animate(2,t=>bar.scale.x=t)
          }
        }
      }
    })
}

function sticks(x:number,y:number):Entry{
  return fact('合拢小棒',x,y,true,'先摆'+x+'根蓝棒，再拿'+y+'根黄棒','把两堆并成一排','从'+x+'接着往后数'+y+'个数',a=>{
    for(const i of range(x+y)){
      const first=i<x
      const g=a.drum((first?-2.348:2.348)+(first?i-(x-1)/2:i-x-(y-1)/2)*.629,.839,0,.119,2.035,first?sky:gold,0,first?'先摆的小棒':'要添的小棒')
      a.animate(1,t=>g.rotation.z=(1-t)*(first?-.482:.474))
      const end=(i-(x+y-1)/2)*1.214
      a.move(g,1,[end,.787,0],.52)
      const dot=a.ball(end,2.207,0,.21,first?sky:gold,2,'合起来第'+(i+1)+'根')
      a.animate(2,t=>dot.visible=t*(x+y)>i)
    }
  })
}
function shade(x:number,y:number):Entry{
  return fact('涂掉圆圈',x,y,false,'一排有'+x+'个空心圆','从左起涂掉'+y+'个','只数没被涂掉的圆圈',a=>{
    for(const i of range(x)){
      const p=(i-(x-1)/2)*1.614
      a.ring(p,.96,.083,.621,cream,0,'原来的第'+(i+1)+'个圆')
      if(i<y){
        const disc=a.drum(p,.96,.103,.611,.133,gold,1,'涂掉这个')
        disc.rotation.x=pi/2
        a.animate(1,t=>{
          const k=Math.max(0,Math.min(1,y*t-i))
          disc.scale.set(k,1,k)
        })
      }else{
        const mark=a.ball(p,-.191,0,.178,green,2,'一个空心圆')
        a.move(mark,2,[p,.96,.103],.163)
      }
    }
  })
}
function jump(x:number,change:number):Entry{
  const add=change>0,y=Math.abs(change),sign=add?1:-1
  return fact('青蛙跳格',x,y,add,'青蛙站在标着'+x+'的荷叶上','每次跳一格，向'+(add?'右':'左')+'跳'+y+'次','落脚点是'+(x+change),a=>{
    const pos=(k:number)=>(k-2.5)*1.441
    for(const i of range(6)){
      const leaf=a.solid(new a.T.CylinderGeometry(.624,.615,.104,40,1,false,0,pi*1.846),i===x?gold:green,[pos(i),.534,0],0,'标着'+i+'的荷叶')
      leaf.rotation.x=.478
      a.label(String(i),[pos(i),-.157],0,.407)
    }
    const frog=a.size(prop(a,'青蛙',pos(x),1.046,0,false),.847)
    a.animate(1,t=>{
      frog.position.x=pos(x+t*change)
      frog.position.y=1.046+1.073*Math.abs(Math.sin(t*y*pi))
      frog.rotation.z=sign*.241*Math.sin(t*y*2*pi)
    })
    for(const j of range(y)){
      const arc=a.solid(new a.T.TorusGeometry(.719,.034,8,32,0.999*pi),sky,[pos(x+sign*(j+.5)),.852,-.335],1,'第'+(j+1)+'跳')
      a.animate(1,t=>arc.visible=y*t>j)
    }
    a.ring(pos(x+change),-.157,.124,.326,gold,2,'跳到这里',.04)
  })
}
function column(k:number,add:boolean):Entry{
  const x=add?k:5,y=add?1:k
  return fact('整列算式找规律',x,y,add,
    add?'蓝块从上往下每排少一块，找到有'+k+'块的那排':'每排都有五块，从上往下分别拿走四、三、二、一块',
    add?'每排都添一块，先看圈出的这一排':'圈出的这排拿走'+k+'块',
    add?'添一块后还是逐排少一块':'拿走的越少，留下的越多',a=>{
      for(const r of [4,3,2,1]){
        const h=(r-1)*.758-.199
        const total=add?r+1:5,keep=add?total:5-r
        for(const i of range(total)){
          const newMember=add&&i===r
          const p=-2.977+i*1.019
          const cube=a.box(newMember?2.77:p,h,0,.537,.537,.549,newMember?gold:sky,0,newMember?'每排再添的一块':'第'+(i+1)+'块')
          cube.rotation.set(.167,-.244,0)
          if(newMember)a.move(cube,1,[p,h,0])
          if(!add&&i>=keep){
            a.move(cube,1,[p+2.626,h,-.31])
            a.animate(1,t=>cube.scale.setScalar(1-.537*t))
          }
        }
        a.label(String(keep),[-4.085,h],2,.406)
        if(k===r){
          const mark=a.ring(-3.964,h,.11,.292,gold,0,'这排算式',.034)
          a.animate(2,t=>{mark.position.x=-3.964-.121*t;mark.scale.setScalar(1+t*.115)})
          for(const i of range(keep))a.ball(-2.977+i*1.019,h,.442,.107,cream,2,'保留一块')
        }
      }
    })
}

function zero(k:number,kind:number):Entry{
  const add=kind<2,x=kind===0?0:k,y=kind===0||kind===3?k:0
  return fact('果盘里的零',x,y,add,
    ['左边是空盘，右边装了'+k+'个苹果','左盘有'+k+'个苹果，右盘是空的','左盘有'+k+'个苹果，右盘用来装拿走的苹果','把左边的'+k+'个苹果都分给右边'][kind],
    ['把右盘里的苹果全倒进左盘','要把右边的苹果添到左边，可右边一个也没有','一个也不拿走，数数左盘还剩几个','把苹果一个一个移入右盘'][kind],
    kind===3?'左盘一个也没留下':kind===0?'左盘现在有'+k+'个苹果':'左盘的数量没变',a=>{
      for(const d of [-1,1]){
        const tray=a.group(2.248*d,.738,-.424,0,d<0?'左盘':'右盘')
        const plate=a.drum(0,0,0,1.864,.151,navy)
        plate.rotation.x=pi/2
        tray.add(plate,a.ring(0,0,.081,1.86,cream,0,'',.078))
        a.animate(1,t=>{
          tray.rotation.y=d*.49*Math.sin(t*pi)
          tray.position.z=-.424-.797*Math.sin(t*pi)
        })
        tray.userData.scale.y=.797
      }
      if(!y){
        const dir=add?-1:1
        const arrow=a.group(-dir*.712,.738,.507,1,add?'右盘没有可添的苹果':'没有苹果移到右盘')
        arrow.add(a.rod([-.433*dir,0,0],[.22*dir,0,0],.046,sky))
        const head=a.solid(new a.T.ConeGeometry(.156,.336,16),sky,[.337*dir,0,0],0)
        head.rotation.z=-dir*pi/2
        arrow.add(head)
        a.move(arrow,1,[dir*.712,.738,.507],.177)
        a.label('0',[0,1.396,.298],1,.538)
      }
      for(const i of range(k)){
        const u=i<3?i-1:i-(k+2)/2
        const h=k===3?.739:i<3?1.213:.218
        const fruit=item(a,'苹果',(kind===0?2.248:-2.248)+u*1.016,h,0)
        a.size(fruit,.814)
        if(y){
          a.animate(1,t=>{
            const q=Math.max(0,Math.min(1,k*t-(kind===0?i:k-1-i)))
            fruit.position.x=(kind===0?1:-1)*2.248*(1-2*q)+u*1.016
            fruit.position.y=h+.756*Math.sin(pi*q)
            fruit.position.z=.491*Math.sin(pi*q)
          })
        }
      }
      const ring=a.ring(-2.248,.738,.285,1.851,green,2,'只数左盘的苹果',.067)
      a.animate(2,t=>ring.scale.set(t,t*.795,1))
      if(kind===3)a.label('0',[-2.248,.739,.219],2,.84)
    })
}
function counters(x:number,y:number,add:boolean):Entry{
  const total=add?x+y:x,answer=add?total:x-y
  return fact('五格盘验算',x,y,add,
    x?'先在五格盘里摆'+x+'颗蓝珠':'从空盘开始，一个珠子也没有',
    y?(add?'再放进':'往上取走')+y+'颗':add?'没有新珠子放进来':'没有取走珠子',
    answer?'格子里有'+answer+'颗':'盘里是空的',a=>{
      const X=(i:number)=>(i-2)*1.559
      for(const i of range(5)){
        const u=X(i)
        const slot=a.box(u,.547,-.426,1.473,1.432,.246,navy,0,'从左往右第'+(i+1)+'格')
        slot.rotation.x=.136
        a.ring(u,.547,-.175,.571,cream,0,'放一颗珠子',.036)
        if(i<total){
          const arriving=add&&i>=x,leaving=!add&&i>=answer
          const token=a.ball(u,arriving?1.986:.547,0,.459,arriving?gold:sky,0,arriving?'添进来的珠子':leaving?'要拿走的珠子':'原有的珠子')
          if(arriving||leaving)a.move(token,1,[u,arriving?.547:1.986,0])
        }
        if(i<answer)a.ball(u,-.45,0,.121,green,2,'这一格还有珠子')
      }
      if(y===0){
        const scoop=a.group(-3.133,1.987,0,1,'空勺里有零颗珠子')
        scoop.add(a.ring(0,0,0,.432,gold),a.rod([.406,0,0],[1.201,0,0],.062,wood))
        a.move(scoop,1,[2.785,1.987,0],.211)
      }
      if(!answer)a.box(0,.547,.138,7.628,.071,.152,red,2,'五格全空')
    })
}

export const calculateFive:Entry[]=[
  fruit(true),fruit(false),sticks(1,1),sticks(2,1),sticks(2,3),shade(3,1),shade(4,1),shade(5,2),
  ...[[1,2],[2,3],[2,2],[1,4],[3,-1],[5,-2],[4,-2],[5,-1]].map(([x,y])=>jump(x,y)),
  ...[true,false].flatMap(add=>[4,3,2,1].map(k=>column(k,add))),
  ...[5,4,3].flatMap(k=>range(4).map(kind=>zero(k,kind))),
  counters(1,0,false),counters(2,3,true),counters(0,0,true),counters(5,3,false),
  counters(3,2,false),counters(2,2,false),counters(4,3,false),counters(4,1,false),
  counters(1,3,true),counters(3,1,true),counters(0,2,true),counters(5,5,false),
]
