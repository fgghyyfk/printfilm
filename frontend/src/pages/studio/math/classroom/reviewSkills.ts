import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {cream,green,sky,gold,red,navy,wood,pi,range} from './stage.ts'

const faceInfo=[
  ['长方体','长方形','对边一样长，四角都是直角'],
  ['圆柱','圆','边界弯弯的，没有角'],
  ['底面是平行四边形的柱体','平行四边形','两组对边分别平行'],
  ['正方体','正方形','四条边一样长，四角都是直角'],
  ['三棱柱','三角形','数一数，只有三条直边'],
]
function printFace(i:number):Entry{
  const [name,flat,hint]=faceInfo[i]
  return ['给立体印个章 · '+flat,'选物体 拿起'+name+'，先转一转。','找平面 看朝向我们的平平的面，把它印下来。','辨一辨 '+hint+'，印出的图形是'+flat+'。',a=>{
    const shape=new a.T.Shape()
    if(i===1)shape.absarc(0,0,1.271,0,2*pi,false)
    else{
      const pts=[
        [[-1.565,-.939],[1.565,-.939],[1.565,.939],[-1.565,.939]],
        [],
        [[-1.735,-.95],[.71,-.95],[1.735,.95],[-.71,.95]],
        [[-1.056,-1.056],[1.056,-1.056],[1.056,1.056],[-1.056,1.056]],
        [[-1.451,-1.11],[1.451,-1.11],[0,1.11]],
      ][i]
      shape.setFromPoints(pts.map(([x,y])=>new a.T.Vector2(x,y)))
      shape.closePath()
    }
    const depth=i===3?2.112:1.569
    const body=new a.T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    body.translate(0,0,-depth/2)
    const solid=a.solid(body,sky,[-2.119,.385,0],0,name)
    const stamp=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:false}),gold,[-2.119,.385,depth/2+.032],1,flat)
    a.actions.push((s,t)=>{
      const turn=s===0?1-t:s===2?t:0
      solid.rotation.set(.39*turn,-.661*turn,0)
    })
    a.move(stamp,1,[2.193,.385,.077],.463)
    const outline=shape.getPoints(16)
    for(const [j,p] of outline.slice(1).entries()){
      const prev=outline[j]
      if(p.distanceTo(prev)<.001)continue
      const line=a.rod([2.193+prev.x,.385+prev.y,.184],[2.193+p.x,.385+p.y,.184],.037,cream,2,'平面图形的边界')
      a.animate(2,t=>line.scale.y=t)
    }
    result(a,flat)
  }]
}
type Example=(a:Stage)=>void
function reflect(title:string,task:string,check:string,scene:Example):Entry{
  return adjust('自我评价 · '+title,['选几朵花',1,3,2],['试一试','想一想','评一评'],n=>({
    steps:[task,check,'这次给自己选了'+n+'朵花，说一件你做过的事，再说说下次想怎么做。'],
    demo:a=>{
      scene(a)
      for(const i of range(3)){
        const x=(i-1)*1.496
        const g=a.group(x,-1.18,.361,2,i<n?'选中的花':'没有选的花')
        for(const j of range(5))g.add(a.ball(.247*Math.sin(j*.4*pi),.247*Math.cos(j*.4*pi),0,.184,i<n?red:navy))
        g.add(a.ball(0,0,.171,.137,i<n?gold:cream))
        a.animate(2,t=>g.scale.setScalar(Math.min(1,Math.max(0,t*3-i))))
      }
      result(a,title)
    }
  }))
}
export const reviewSkills:Entry[]=[
  ...range(5).map(printFace),
  reflect('主动学数学','转一转风车，找一找你喜欢的图形。','数数绕着中心排了几片叶子，想一想还有什么拼法。',a=>{
    const pin=a.group(0,1.046,0,0,'四片风车')
    for(const i of range(4)){
      const angle=i*pi/2
      const blade=a.box(.697*Math.cos(angle),.697*Math.sin(angle),0,.945,.414,.216,[red,gold,sky,green][i])
      blade.rotation.z=angle+.38
      pin.add(blade)
    }
    pin.add(a.ball(0,0,.157,.216,cream))
    a.animate(1,t=>pin.rotation.z=t*pi*1.75)
  }),
  reflect('提生活中的问题','车场原来有三辆车，又开来两辆。','你能根据画面提一个关于总数的问题吗？',a=>{
    for(const i of range(5)){
      const x=(i-2)*1.711
      const car=a.size(a.cart(x,.907,i<3?sky:gold,i<3?0:1,'一辆车'),.782)
      if(i>=3)a.move(car,1,[x,1.54],.366)
    }
    a.box(0,.384,0,8.752,.087,.668,cream,0,'停车场')
  }),
  reflect('遇到困难再试一次','十三减七，从三个散棒里拿七个够吗？','拆开一捆试一试，现在数得出剩下几根了吗？',a=>{
    for(const i of range(13)){
      const b=a.drum(i<10?-2.17+(i-4.5)*.171:(i-11)*.68+1.261,1.03,0,.078,1.266,i<10?gold:sky,0,'小棒')
      const start=b.position.x
      a.animate(1,t=>{
        const f=Math.min(t*2,1)
        b.position.x=start*(1-f)+(i-6)*.56*f
        b.scale.setScalar(i>=6?Math.min(1,2*(1-t)):1)
      })
    }
    const strap=a.box(-2.17,1.03,0,1.861,.224,.22,wood,0,'一捆十根')
    a.animate(1,t=>strap.scale.x=1-t)
  }),
  reflect('独立想办法','九个苹果每三个放一排，你能自己摆吗？','摆完再看，一共排成三排，和你的想法一样吗？',a=>{
    for(const i of range(9)){
      const item=a.size(a.fruit((i-4)*.982,1.076),.842)
      a.move(item,1,[(i%3-1)*1.235,1.912-.819*Math.floor(i/3)],.271)
    }
  }),
  reflect('说清哪里需要帮助','不清楚十位上的一为什么表示十，可以怎样问？','把一个十换成十个一，试着把没听懂的地方再问一遍。',a=>{
    a.box(-2.136,.91,0,2.154,1.619,.351,gold,0,'一个十')
    a.label('1 个十',[-2.136,.91,.238],0,.427,'#143346')
    for(const i of range(10)){
      const b=a.box(1.586+(i%5-2)*.729,1.358-Math.floor(i/5)*.819,0,.667,.668,.413,sky,1,'一个一')
      a.animate(1,t=>b.scale.setScalar(Math.min(1,Math.max(0,10*t-i))))
    }
  }),
  reflect('发现并改正错误','有同学把八加四写成二，看看少了什么。','一排十颗，还有两颗，别忘了把十位的一写上。',a=>{
    for(const i of range(12)){
      const x=(i%10-4.5)*.684,y=1.593-Math.floor(i/10)*.833
      const b=a.ball(x,y,0,.298,i<8?sky:gold,0,'一颗')
      a.move(b,1,[x,y,.359])
    }
    a.box(0,1.593,-.318,6.937,.768,.181,green,1,'整排十颗')
    a.label('8 + 4 = 12',[.963,.434],1,.498)
  }),
  reflect('讲出自己的想法','六加七，你会怎样凑十？','从七里移出四个，六和四凑十，还有三个，讲给同学听。',a=>{
    for(const i of range(13)){
      const b=a.ball((i<6?i-2.5:i-9)*.684,i<6?1.636:.563,0,.29,i<6?green:gold,0,'一颗')
      a.move(b,1,[i<10?(i-4.5)*.686:(i-11)*.686,i<10?1.636:.563,.152],.319)
    }
  }),
  reflect('听完同伴再复述','同伴说先从十二里去掉二，再去掉三。','你能照他的顺序摆一次，并说出合起来减了多少吗？',a=>{
    for(const i of range(12)){
      const b=a.box((i-5.5)*.682,1.198,0,.583,.584,.497,i<7?sky:i<10?gold:red,0,'一颗积木')
      if(i>=7)a.animate(1,t=>b.position.y=1.198-1.204*Math.min(1,Math.max(0,2*t-(i<10?1:0))))
    }
  }),
  reflect('和同伴合作','一人搭桥墩，另一人铺桥面，商量谁先开始。','桥面两端都搭在桥墩上了吗？说说自己完成了哪一部分。',a=>{
    for(const d of [-1,1])for(const i of [0,1])a.box(d*2.234,.442+i*.659,0,.956,.651,.936,sky,0,'桥墩')
    for(const i of range(6)){
      const b=a.box((i-2.5)*.899,1.602,0,.881,.346,1.344,gold,1,'桥面')
      a.animate(1,t=>b.position.y=1.602+.725*(1-t))
    }
  })
]
