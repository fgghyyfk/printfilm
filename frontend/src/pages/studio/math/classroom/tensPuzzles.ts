import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {gold,green,red,sky,cream,navy,wood,violet,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {flower} from './storiesFive.ts'

function patch(name:string,start:number,minus:boolean,initial:number,comment:string):Entry{
  return adjust('小院里的问号 · '+name,[minus?'已经取出几个':'右边有几个',1,minus?start-1:7-start,initial],['读图','看问号','列式'],n=>{
    const answer=start+(minus?-n:n)
    return {steps:[comment+'。',minus?'共有'+start+'个，去掉已知的'+n+'个，求另一部分。':'左边'+start+'个，右边'+n+'个，求两边合起来的数量。',start+(minus?'减':'加')+n+'得'+answer+'。'],demo:a=>{
      const total=minus?start:answer
      for(const i of range(total)){
        const second=i>=(minus?answer:start),u=(i-(total-1)/2)*1.259
        const x=minus?u:u+(second?.268:-.268)
        const g=name==='玉米'?item(a,'玉米',x,1.166,0):name==='茄子'?a.group(x,1.166,0,0,name):flower(a,x,1.166,name==='向日葵'?gold:violet,0)
        if(name==='茄子'){
          const fruit=a.ball(0,0,0,.322,violet)
          fruit.scale.y=1.569
          g.add(fruit,a.drum(0,.486,0,.107,.282,green))
        }
        if(name==='向日葵')g.add(a.drum(0,-.587,-.235,.048,.447,green),a.ball(0,0,.183,.222,wood))
        if(minus&&second)a.move(g,1,[x,-.457,.414],.125)
        if(!minus)a.move(g,1,[u,.591,.149],.165)
        if(!minus||!second){
          const dot=a.ball(u,-1.273,.195,.146,green,2,'问号里面的一个')
          a.move(dot,2,[u,-1.273,.195],.502)
        }
      }
      segment(a,-total*.63,(answer-total/2)*1.259,-1.593,2,cream,'要求的部分')
      result(a,start+(minus?' − ':' + ')+n+' = '+answer)
    }}
  })
}
function mystery(pear:boolean):Entry{
  return adjust('水果代数 · '+(pear?'梨表示几':'菠萝表示几'),['试填几',1,7,pear?3:5],['算已知一边','试放','查等式'],n=>{
    const other=pear?4:7,actual=pear?7-n:n+2
    return {steps:[pear?'先算右边，六减二得四。':'先算左边，三加四得七。',pear?'梨表示'+n+'，七减'+n+'得'+actual+'。':'菠萝表示'+n+'，加二后得'+actual+'。',actual===other?'填对了，两边的得数都是'+other+'。':'两边还不相等，试试把水果表示的数'+((actual>other)===pear?'调大。':'调小。')],demo:a=>{
      if(pear)item(a,'梨',-2.866,1.735,0)
      else{
        const g=a.group(2.886,1.624,0,0,'菠萝')
        for(const j of range(3))for(const i of range(3))g.add(a.ball((i-1)*.215,(j-1)*.224,0,.179,gold))
        for(const d of [-1,0,1])g.add(a.rod([0,.279,0],[d*.233,.817,0],.067,green))
      }
      a.label(pear?'6 − 2':'3 + 4',[pear?2.147:-2.148,1.698],0,.501)
      a.label(pear?'7 −':' + 2',[pear?-3.813:3.897,1.698],0,.438)
      a.label('试填 '+n,[pear?-1.636:1.532,1.69],1,.36)
      const pick=a.ring(pear?-2.866:2.886,1.71,.518,.699,cream,1,'试填的水果',.024)
      a.animate(1,t=>pick.scale.setScalar(t))
      for(const [j,m] of [other,actual].entries()){
        const k=pear?1-j:j,y=.438-.977*k
        for(const i of range(pear?j?7:6:m)){
          const x=(i-4)*.782
          const b=a.ball(x,y,0,.265,pear?i>=m?red:sky:i<(j?n:3)?sky:gold,j,'算式中的一个')
          a.animate(j,t=>b.scale.setScalar(i>=m?1-t:t))
        }
        const line=a.box(-3.516+.782*m,y,0,.061,.692,.165,actual===other?green:red,2,'比较两行终点')
        a.animate(2,t=>line.scale.y=t)
      }
      result(a,(pear?'7 − '+n:'3 + 4')+(actual===other?' = ':' ≠ ')+(pear?'6 − 2':n+' + 2'))
    }}
  })
}
function rods(horizontal:boolean):Entry{
  return adjust('算筹'+(horizontal?'横式':'纵式')+' · 试摆一至九',['表示几',1,9,horizontal?8:4],['确定数量','摆主筹','看方向'],n=>{
    const rest=n>5?n-5:n
    return {steps:['先数出'+n+'颗珠子。',n>5?'先用一根'+(horizontal?'竖':'横')+'筹代替五个一。':'不超过五，一根筹就表示一个一。','排好'+rest+'根'+(horizontal?'横':'竖')+'筹'+(n>5?'，连同表示五的那根':'')+'，共表示'+n+'。'],demo:a=>{
      for(const i of range(n)){
        const u=-3.415+(i%3)*.704,v=1.463-Math.floor(i/3)*.938
        const b=a.ball(u,v,0,.259,i<5?sky:gold,0,'一个一')
        if(i<5&&n>5)a.ring(u,v,.129,.319,cream,1,'五个一中的一个',.022)
        a.animate(0,t=>b.scale.setScalar(Math.min(1,Math.max(0,n*t-i))))
      }
      const X=1.856,Y=.413
      if(n>5){
        const five=a.drum(X,Y+(horizontal?.495:.907),0,.079,horizontal?1.363:2.808,gold,1,'代表五')
        if(!horizontal)five.rotation.z=pi/2
        a.animate(1,t=>five.scale.y=t)
      }else segment(a,-3.867,-1.637,-.891,1,cream,'没有用到代表五的筹')
      for(const i of range(rest)){
        const d=(i-(rest-1)/2)*.435
        const b=a.drum(X+(horizontal?0:d),Y+(horizontal?(n>5?-.678-i*.392:d):n>5?-.134:0),0,.073,horizontal?2.68:1.958,wood,2,'代表一')
        if(horizontal)b.rotation.z=pi/2
        a.animate(2,t=>b.scale.y=t)
      }
      result(a,(n>5?'5 + '+rest+' = ':'表示 ')+n)
    }}
  })
}
function ancient(x:number,y:number):Entry{
  return ['古埃及数字 · '+x+' 减 '+y,'看符号 '+(x===10?'弯拱形代表十，可以改用十根短线表示。':'每根短线表示一，这里有'+x+'根。'),'划去 移走其中的'+y+'根短线。','看余下 '+x+'减'+y+'得'+(x-y)+'。',a=>{
    if(x===10){
      for(const d of [-1,1])a.drum(-3.071+d*.698,.33,0,.064,1.721,cream,0,'十的两边')
      const arch=a.solid(new a.T.TorusGeometry(.698,.064,8,28,pi),cream,[-3.071,1.189,0],0,'十的上部')
      a.animate(0,t=>arch.scale.x=t)
    }else for(const i of range(x))a.drum(-3.847+i%3*.632,1.32-Math.floor(i/3)*1.218,0,.075,.863,cream,0,'一个一')
    for(const i of range(x)){
      const u=(i%5-2)*.767+1.674,v=1.362-Math.floor(i/5)*1.519
      const o=a.drum(u,v,0,.094,1.083,i<x-y?sky:red,1,'一根短线')
      if(i>=x-y)a.animate(1,t=>{o.rotation.z=-t*pi/2;o.scale.y=1-.812*t})
      else a.move(o,2,[(i-(x-y-1)/2)*.684+.821,-1.433,.142],.273)
    }
    result(a,x+' − '+y+' = '+(x-y))
  }]
}
const points=[[-2.917,1.854],[-4.127,.548],[-2.917,.548],[-1.707,.548],[-2.917,-.784]]
const triangle=[[-2.847,2.026],[-3.626,.594],[-2.068,.594],[-4.405,-.838],[-2.847,-.838],[-1.289,-.838]]
function tenLine(title:string,index:number,triple:number[],expected:number,tri=false):Entry{
  return adjust('每条线凑十 · '+title,['空位填几',0,9,expected],['找一条线','填空位','看十格'],n=>{
    const values=tri?[1,6,4,3,2,5]:[7,3,2,5,1]
    values[index]=n
    const sum=triple.reduce((t,i)=>t+values[i],0)
    const other=triple.filter(i=>i!==index).map(i=>values[i])
    const layout=tri?triangle:points
    return {steps:['沿着'+title+'数三个位置，已经知道'+other.join('和')+'。','试填'+n+'，三个数合起来是'+sum+'。',sum===10?'填对了，十个格子正好排满。':'再试一次，'+(sum<10?'还差'+(10-sum)+'。':'多出'+(sum-10)+'。')],demo:a=>{
      layout.forEach(([x,y],i)=>{
        const s=i===index?1:0
        const c=i===index?gold:triple.includes(i)?sky:cream
        if(tri)a.drum(x,y,0,.49,.165,c,s,'这一格').rotation.x=pi/2
        else a.box(x,y,0,1.104,1.117,.16,c,s,'这一格')
        a.label(String(values[i]),[x,y,.157],s,.472,'#163648')
      })
      const [x,y]=layout[index]
      const pin=a.ring(x,y,.237,.593,gold,1,'试填'+n,.03)
      a.animate(1,t=>pin.scale.setScalar(t))
      let start=0
      for(const i of triple){
        const [u,v]=layout[i]
        for(const j of range(values[i])){
          const k=start+j
          const b=a.ball(u,v,.32,.196,k>=10?red:i===index?gold:sky,2,'一格一个')
          a.move(b,2,[.399+k%5*.833,1.468-Math.floor(k/5)*.847,.319],.283)
        }
        start+=values[i]
      }
      for(const k of range(10))a.box(.399+k%5*.833,1.468-Math.floor(k/5)*.847,-.113,.756,.737,.156,navy,0,'空格')
      result(a,triple.map(i=>values[i]).join(' + ')+' = '+sum)
    }}
  })
}
export const tensPuzzles:Entry[]=[
  patch('向日葵',7,true,4,'把摘下的和还长着的合起来才是全部'),
  patch('玉米',6,true,3,'用总数减去手上拿的，才是篮里的数量'),
  patch('门边的花',2,false,5,'大门两旁的花都要数'),
  patch('茄子',3,false,2,'把左右两棵上的茄子合起来'),
  mystery(false),mystery(true),rods(false),rods(true),
  ancient(10,1),ancient(6,5),ancient(7,4),ancient(10,3),
  tenLine('十字横行',1,[1,2,3],3),tenLine('十字竖列',0,[0,2,4],7),
  tenLine('三角形底边',5,[3,4,5],5,true),tenLine('三角形左边',1,[3,1,0],6,true),tenLine('三角形右边',2,[0,2,5],4,true),
]
