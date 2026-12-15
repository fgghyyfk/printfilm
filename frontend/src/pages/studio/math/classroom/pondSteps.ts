import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {bird} from './fivePractice.ts'

function item(a:Stage,k:number,i:number,x:number,y:number){
  if(k===0){
    const g=a.drum(x,y,0,.135,1.17,i<4?sky:i<7?green:gold,0,'第'+(i+1)+'根小棒')
    g.rotation.z=-.35
    return g
  }
  if(k===1||k===5){
    const shape=new a.T.Shape()
    if(k===1){
      for(const j of range(10)){
        const t=j*pi/5,r=j%2?.201:.46
        if(!j)shape.moveTo(0,r)
        else shape.lineTo(r*Math.sin(t),r*Math.cos(t))
      }
    }else{
      shape.moveTo(-.136,.36).quadraticCurveTo(0,.148,.136,.36)
      for(const [u,v] of [[.39,.21],[.31,.03],[.225,.08],[.225,-.36],[-.225,-.36],[-.225,.08],[-.31,.03],[-.39,.21]])shape.lineTo(u,v)
    }
    shape.closePath()
    const c=k===1?gold:[sky,red,green,cream][i%4]
    return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false}),c,[x,y,0],0,k===1?'五角星':'第'+(i+1)+'件衣服')
  }
  if(k===4)return a.size(bird(a,x,y,gold,0,'小鸭'),.77)
  const swallow=k===6,c=swallow?navy:cream
  const g=a.group(x,y,0,0,swallow?'燕子':'天鹅')
  const body=a.ball(0,0,0,.31,c)
  body.scale.set(1.29,.66,.7)
  const h=swallow?.137:.59
  g.add(body,a.ball(.219,h,0,.149,c),a.ball(.286,h+.04,.121,.034,swallow?cream:navy))
  g.add(a.rod([.324,h-.03,0],[.491,h-.08,0],.048,red))
  if(!swallow)g.add(a.rod([.221,.015,0],[.123,.321,0],.082,c),a.rod([.123,.321,0],[.219,h,0],.08,c))
  for(const d of [-1,1]){
    const wing=a.ball(-.095,.094,.228*d,.283,swallow?blue:0xd1e8f4)
    wing.scale.set(1.07,.305,.569)
    g.add(wing)
    if(swallow)g.add(a.rod([-.201,0,0],[-.52,.131*d,0],.034,c))
    a.animate(1,t=>wing.rotation.z=-.44-.38*Math.sin(t*4*pi+i))
  }
  return g
}

export function estimate(a:Stage,n:number,answer:number){
  const x=(v:number)=>(v-5)*.802
  for(const v of range(11)){
    a.drum(x(v),-1.081,0,.032,.203,cream,1,'刻度'+v)
    a.label(String(v),[x(v),-1.454,0],1,.334)
  }
  const mark=a.ring(x(n),-1.425,.139,.3,n===answer?green:red,1,'试填'+n,.043)
  a.move(mark,2,[x(answer),-1.425,.139],.36)
  a.ball(x(answer),-1.023,.071,.103,gold,2,'算出的数')
}

function picture(k:number,start:number,b:number,c:number,name:string,ask:string,first:string,second:string):Entry{
  const mid=start+b,end=mid+c
  const sign=(v:number)=>(v<0?'−':'+')+Math.abs(v)
  const formula=start+sign(b)+sign(c)
  return adjust(name+' · '+formula,['你算出几',0,10,end],['读图','先算','再算'],n=>({
    steps:[ask,first+'，现在有'+mid+'，你猜最后有'+n+'。',(n===end?'答对了':'再数一数')+'，'+second+'，'+mid+(c>0?'加':'减')+Math.abs(c)+'等于'+end+'。'],
    demo:a=>{
      const x=(i:number)=>(i-4.5)*.848
      if(k>=2&&k<=4){
        const pond=a.ball(0,.369,-.47,1,blue,0,'只数水里的')
        pond.userData.scale.set(4.56,.764,.233)
        for(const j of range(4))a.rod([-4.25,.54,0],[-4.31+.16*j,1.16+.49*Math.sin(j),0],.046,green,0,'芦苇')
      }
      if(k===5||k===6){
        a.rod([-4.32,k===5?.991:.378,-.121],[4.32,k===5?.991:.378,-.121],.041,wood,0,k===5?'挂衣杆':'电线')
      }
      const total=start+Math.max(b,0)+Math.max(c,0)
      const pool=range(start)
      const before=pool.slice()
      if(b<0)pool.splice(mid)
      else pool.push(...range(b).map(i=>i+start))
      const after=pool.slice()
      if(c<0)pool.splice(end)
      else pool.push(...range(c).map(i=>i+total-c))
      const phases=[before,after,pool]
      for(const i of range(total)){
        const positions=phases.map((row,s)=>{
          const idx=row.indexOf(i)
          if(idx>=0)return [x(idx+(10-row.length)/2),.58,0]
          const out=i<start||s===2
          const side=out?-1:1
          const order=out?i-Math.min(mid,end):i-start
          if(k===5)return [1.77+.86*(order%3),order===3?1.502:2.341,0]
          if(k===6&&i>=7)return [2.19+1.04*(i-7),2.025,0]
          if(k===0&&i===7)return [4.016,2.09,0]
          return [side*(3.72-.82*order),1.946+.15*(i%2),0]
        })
        const g=item(a,k,i,positions[0][0],positions[0][1])
        for(const s of [1,2]){
          const [u,v]=positions[s-1],[p,q]=positions[s]
          a.animate(s,t=>{
            if(t===0&&s===2)return
            g.position.set(u+(p-u)*t,v+(q-v)*t+.306*Math.sin(pi*t),.16*Math.sin(pi*t))
          })
          if(k===1&&phases[s-1].includes(i)&&!phases[s].includes(i)){
            a.rod([p-.308,q+.32,.203],[p+.308,q-.32,.203],.054,red,s,'划去这颗星')
          }
        }
      }
      a.label(String(start),[-2.42,-.42,0],0,.439)
      a.label(sign(b)+' = '+mid,[0,-.42,0],1,.439)
      a.label(sign(c)+' = '+end,[2.42,-.42,0],2,.439)
      estimate(a,n,end)
      result(a,formula+' = '+end)
    }
  }))
}
export const pondSteps:Entry[]=[
  picture(0,4,3,1,'三组小棒','有四根、三根和一根小棒，合起来多少根？','先合并四根和三根','别漏了单独的一根'),
  picture(1,10,-3,-2,'分两次划去星星','十颗星要分两次划掉，剩下多少颗？','第一批划去三颗','再划掉两颗'),
  picture(2,4,3,-2,'天鹅先落下再飞走','水里四只天鹅，先飞来三只，再飞走两只。','先把天上落下来的三只算进去','从七只里去掉两只'),
  picture(3,4,-2,3,'天鹅先飞走再落下','水里四只天鹅，先飞走两只，后来飞来三只。','先减掉离开的两只','把飞来的三只加进去'),
  picture(4,6,3,-4,'小鸭下水又上岸','水里六只小鸭，三只下水，后来四只上岸，水里还有几只？','下水的三只要加上','上岸的四只要减掉'),
  picture(5,6,3,1,'衣架的上下两层','横杆六件衣服，旁边还有三件和一件，一共多少件？','添上另一个架子上层的三件','再算下层的一件'),
  picture(6,9,-2,-4,'电线上的燕子','电线上原来有九只燕子，分两批飞走，还剩几只？','先飞走两只','又飞走四只')
]
