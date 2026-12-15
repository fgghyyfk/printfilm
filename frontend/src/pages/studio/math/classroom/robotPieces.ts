import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,red,green,navy,cream,range,pi} from './stage.ts'

const names=['长方体','正方体','球','圆柱']
function robot(a:Stage){
  const face=a.group(0,1.652,0,0,'头部')
  face.add(a.box(0,0,0,.838,.838,.838,gold),a.box(0,-.203,.431,.205,.033,.017,navy))
  for(const d of [-1,1])face.add(a.box(.196*d,.133,.428,.124,.055,.015,navy))
  const joints=[[-1.361,-.241,.114],[-.563,-1.033,.664],[1.361,-.241,.114],[2.153,.551,.272]]
  const parts=[
    [a.box(0,.061,0,1.09,1.842,.862,sky,0,'躯干')],
    [face],
    joints.map(([x,y,z],i)=>a.ball(x,y,z,.141,red,0,i%2?'手腕':'手肘')),
    [
      a.drum(0,2.256,0,.117,.369,green,0,'头顶'),
      a.drum(0,1.107,0,.213,.25,green,0,'脖子'),
      a.drum(0,-1.048,0,.59,.378,green,0,'腰部'),
      a.drum(0,-1.472,0,.881,.469,green,0,'底座'),
      ...joints.map(([x,y,z],i)=>{
        const [u,v,w]=i%2?joints[i-1]:[Math.sign(x)*.532,.589,0]
        const t=.105,b=i%2?t:0
        return a.rod([u+(x-u)*b,v+(y-v)*b,w+(z-w)*b],[x+(u-x)*t,y+(v-y)*t,z+(w-z)*t],.16,green,0,'手臂')
      })
    ]
  ]
  for(const [i,d] of [-1,1].entries()){
    const [x,y,z]=joints[2*i+1]
    const glove=a.group(x+.243,y+d*.223,z+.098,0,'手套单独放，不当成球')
    const palm=a.ball(0,0,0,.192,cream)
    palm.scale.y=1.535;glove.add(palm,a.ball(-.148,.039,0,.106,cream))
    glove.position.x-=1.797
    glove.rotation.z=-d*pi/4
  }
  return parts
}
function classify(k:number):Entry{
  const detail=['只数细长的躯干','头部六个面都是相同的正方形','两只手肘和两个手腕各有一个球','头顶、颈部、腰部、底座各一个，两条手臂各两段'][k]
  const name=names[k],want=[1,1,4,8][k]
  return adjust('转动机器人找零件 · '+name,['估计有几个',1,10,want],['观察','移出同类','复核'],n=>({
    steps:['点一下机器人的'+name+'零件。手套和五官不算。',detail+'。',(n===want?'猜对了，':'再数一遍，')+name+'共有'+want+'个。'],demo:a=>{
      const parts=robot(a)
      const colors=[sky,gold,red,green]
      for(const [kind,objects] of parts.entries())for(const [j,p] of objects.entries()){
        const note=p.userData.note
        p.userData.note=names[kind]+' · '+note
        p.position.x-=1.797
        if(kind!==k)continue
        const x=want===1?2.469:1.599+Math.floor(j/4)*1.789,y=want===1?.392:2.014-(j%4)*1.052
        const q=p.quaternion.clone(),upright=new a.T.Quaternion()
        a.move(p,1,[x,y,.056],.38)
        if(k===3)a.animate(1,t=>p.scale.setScalar(1-.309*t))
        a.animate(1,t=>p.quaternion.copy(q).slerp(upright,t))
        a.ball(x+.746,y,.349,.095,colors[k],2,'第'+(j+1)+'个'+name)
      }
      for(const j of range(n))a.ball(-3.971+.859*j,-1.906,.182,.105,j<want?green:red,1,'估计第'+(j+1)+'个')
      a.label(name+'  '+want+' 个',[0,-2.391],2,.443)
    }
  }))
}
const target=[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1],[2,2]]
const missing=[[0,1,4],[5,6],[0]]
function staircase(i:number):Entry{
  const want=[2,3,1][i],size=[1,3,2],amount=7-size[want-1]
  return adjust('补齐七块阶梯 · 上排第'+(i+1)+'堆',['选下排第几堆',1,3,want],['看缺口','试配','合上'],n=>({
    steps:['目标从左到右各列高一、二、三、一块。上排这一堆有'+amount+'块。','下排第'+n+'堆有'+size[n-1]+'块，两堆共有'+(amount+size[n-1])+'块。',(n===want?'配对成功，':'改选下排第'+want+'堆，')+amount+'加'+size[want-1]+'得七，形状也补得上。'],demo:a=>{
      const g=a.group(0,.882,0,0,'一层厚的目标阶梯')
      g.rotation.set(.273,-.285,0)
      const need=missing[i]
      for(const [k,[x,y]] of target.entries()){
        const px=(x-1.5)*1.047,py=(y-1)*1.047
        const gap=need.includes(k)
        const block=a.box(px,py,0,1.012,1.012,1.012,gap?gold:sky,gap?2:0,'阶梯块'+k)
        g.add(block)
        if(gap){
          const startX=px+(i===0?-3.046:3.046)
          a.animate(2,t=>block.position.set(px+(startX-px)*(1-t),py+1.049*(1-t),0))
        }
      }
      const options=[[[0,0]],[[-.5,0],[.5,0],[.5,1]],[[0,0],[0,1]]]
      for(const [j,coords] of options.entries()){
        const p=(j-1)*3.237
        for(const [x,y] of coords){
          const b=a.box(p+x*.518,-1.481+y*.518,.063,.49,.49,.49,j===n-1?gold:cream,1,'下排第'+(j+1)+'堆')
          b.rotation.set(.156,-.201,0)
          a.move(b,1,[p+x*.518,-1.481+y*.518,.296],.234)
        }
        if(j===n-1)a.ring(p,-1.208,.141,.704,n===want?green:red,1,'试选的堆',.036)
      }
      result(a,'上排第 '+(i+1)+' 堆配下排第 '+want+' 堆')
    }
  }))
}
function build(w:number,d:number):Entry{
  const height=4/w/d
  const type=height===2?'叠成两层':d===2?'摆成方盘':'排成一行'
  return adjust('四个正方体 · '+type,['拆开距离',1,4,2],['先摆四块','对齐','转动看'],n=>({
    steps:[n===2?'四块积木一样大，拖开看每一块。':'把间距调到第'+n+'档，比较四块积木的大小。','每行摆'+w+'块，每层摆'+d+'行，一共'+height+'层。','从不同方向观察，拼成的长方体用的仍是四块。'],demo:a=>{
      const g=a.group(0,.336,0,0,'旋转整组')
      for(const j of range(4)){
        const x=(j%w-(w-1)/2)*1.425,y=(Math.floor(j/(w*d))-(height-1)/2)*1.425,z=(Math.floor(j/w)%d-(d-1)/2)*1.425
        const b=a.box((j-1.5)*(1.69+n*.258),0,0,1.399,1.399,1.399,j%2?sky:gold,0,'正方体'+(j+1))
        g.add(b)
        a.move(b,1,[x,y,z],.299)
      }
      a.animate(2,t=>g.rotation.set(.228+.347*t,-.374-.72*t,0))
      result(a,w+' 块一行，'+d+' 行一层，'+height+' 层')
    }
  }))
}
export const robotPieces:Entry[]=[...range(4).map(classify),...range(3).map(staircase),build(4,1),build(2,2),build(2,1)]
