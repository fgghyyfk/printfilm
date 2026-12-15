import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,green,red,cream,navy,wood,range} from './stage.ts'
import {flower} from './storiesFive.ts'

function example(a:Stage,n:number,x:number){
  if(n===1)return a.actor(x,1.432,sky,0,'一名同学',.741)
  const cat=n===2
  const g=a.group(x,1.316,0,0,cat?'一只猫':'一个菠萝')
  if(cat){
    g.add(a.ball(0,-.19,0,.397,gold),a.ball(0,.362,.096,.418,gold),a.ball(0,.301,.487,.076,wood))
    for(const d of [-1,1]){
      g.add(a.ball(.174*d,.436,.485,.049,navy),a.ball(.194*d,-.512,.179,.139,cream))
      g.add(a.solid(new a.T.ConeGeometry(.185,.414,4),gold,[.263*d,.728,.048],0))
      for(const v of [-1,1])g.add(a.rod([.077*d,.306,.517],[.562*d,.28+v*.1,.458],.017,cream))
    }
    g.add(a.rod([.151,-.462,0],[.58,-.293,0],.082,gold),a.rod([.58,-.293,0],[.611,.108,0],.082,gold))
  }else{
    const fruit=a.ball(0,0,0,.425,gold)
    fruit.scale.y=1.336
    g.add(fruit)
    for(const i of [-2,-1,0,1,2]){
      g.add(a.rod([0,.388,0],[.201*i,.981-.102*Math.abs(i),0],.078,green))
      const y=i*.19
      for(const j of [-1,0,1]){
        const u=j*.216
        const z=.417*Math.sqrt(1-(u/.425)**2-(y/.568)**2)
        const eye=a.box(u,y,z,.109,.109,.063,wood)
        eye.rotation.z=.785;g.add(eye)
      }
    }
  }
  return g
}
const counts=[1,2,3,4,5]
function objects(k:number):Entry{
  return adjust('同一个数 · 用小棒表示 '+k,['实物种类',1,3,1+(k-1)%3],['选一类','换成小棒','点数'],n=>{
    const subject=k+['名同学','只猫','个菠萝'][n-1]
    return {steps:['先数一数，这里有'+subject+'。','每个放一根小棒，一共放了'+k+'根。','每根小棒配一个点，'+subject+'也可以用'+k+'个点来表示。'],demo:a=>{
      for(const i of range(k)){
        const x=(i-(k-1)/2)*1.694
        example(a,n,x)
        const stick=a.drum(-3.926+i*.173,-1.235,.049,.079,1.227,sky,1,'一根小棒')
        a.move(stick,1,[x,-.228,.084],.488)
        a.animate(1,t=>stick.rotation.z=1.331*(1-t))
        const dot=a.ball(x,-1.298,0,.234,gold,2,'第'+(i+1)+'个点')
        a.animate(2,t=>dot.visible=t*k>i)
      }
      result(a,subject+' 和 '+k+' 根小棒一样多')
    }}
  })
}
function beads(k:number):Entry{
  return adjust('再拨一颗 · 数到 '+k,['摆几块积木',1,5,k],['看左端','拨过来','对积木'],n=>({
    steps:[(k===1?'左端还没有珠子':'左端已经有'+(k-1)+'颗珠子')+'，右端有一颗。','把右端这一颗拨到左边，就有'+k+'颗了。再摆'+n+'块积木。',n===k?'正好一颗对一块，珠子和积木都有'+k+'个。':'有'+Math.abs(k-n)+(n>k?'块积木多了':'颗珠子还没配上积木')+'，两排还不一样多。'],demo:a=>{
      a.rod([-4.104,1.208,0],[4.104,1.208,0],.073,wood,0,'珠杆')
      for(const d of [-1,1])a.box(d*4.141,1.194,0,.206,1.955,.488,gold,0,'数珠架')
      for(const i of range(Math.max(k,n))){
        const x=-3.409+1.123*i
        if(i<k){
          const last=i===k-1
          const b=a.ball(last?3.464:x,1.208,0,.519,last?red:gold,0,last?'最后拨的一颗':'已经拨到左边')
          if(last)a.move(b,1,[x,1.208,0])
        }
        if(i<n){
          const block=a.box(x,-1.024,0,.916,.916,.916,sky,1,'第'+(i+1)+'块积木')
          block.rotation.y=.151;block.rotation.x=.139
          a.move(block,1,[x,-.734,0],.324)
        }
        if(i<Math.min(k,n)){
          const link=a.drum(x,.223,0,.052,.758,green,2,'正好配成一对')
          a.animate(2,t=>link.scale.y=t)
        }else a.ring(x,i<k?1.208:-.734,.553,.647,red,2,'还没配上',.037)
      }
      result(a,k+' 颗珠子 '+(k===n?'=':k>n?'>':'<')+' '+n+' 块积木')
    }
  }))
}
function marks(k:number):Entry{
  return adjust('我的表示法 · 画出 '+k,['表示方法',1,3,1+(k+1)%3],['读数','选图案','排一排'],n=>({
    steps:['用你喜欢的图案表示数字'+k+'。','这次选'+['小棒','红花','圆圈'][n-1]+'，上排摆满三个才换到下一排。','换个排法，把它们排成一行，个数没有变，还是用数字'+k+'表示。'],demo:a=>{
      a.label(String(k),[-3.411,.582],0,1.313)
      a.ring(-3.411,.582,.144,1.052,gold,0,'要表示的数')
      for(const i of range(k)){
        const x=1.024+(i%3-(i<3?Math.min(k-1,2):k-4)/2)*1.534,y=k<=3?.614:i<3?1.423:-.333
        const g=n===1?a.drum(x,y,0,.091,1.29,sky,1,'一根小棒'):n===2?flower(a,x,y,red,1):a.ring(x,y,0,.49,cream,1,'一个圆圈')
        a.animate(1,t=>g.visible=t*k>i)
        a.move(g,2,[1.072+(i-(k-1)/2)*1.358,-.114,.231],.51)
        a.ball(1.072+(i-(k-1)/2)*1.358,1.316,0,.174,green,2,'一个点配一个图案')
      }
      result(a,'两种排法都表示 '+k)
    }
  }))
}
export const countModels:Entry[]=[...counts.map(objects),...counts.map(beads),...counts.map(marks)]
