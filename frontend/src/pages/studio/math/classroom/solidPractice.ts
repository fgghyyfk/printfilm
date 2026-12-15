import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { range,sky,gold,green,blue,red,wood,cream,pi } from './stage.ts'

const names=['长方体','正方体','圆柱','球']
function solid(a:Stage,i:number,x:number,y:number,s:number,note=names[i]){
  if(i===3)return a.ball(x,y,0,.65,gold,s,note)
  if(i===2)return a.drum(x,y,0,.57,1.43,green,s,note)
  return a.box(x,y,0,i?1.19:1.67,i?1.19:.9,i?1.19:.81,i?red:sky,s,note)
}
function pick(a:Stage,n:number){
  const clues=['六个平面，像一块长砖，长宽高都不同','六个面都是一样大的正方形','上下两个圆面，侧面是弯的','没有平平的面，向哪个方向都能滚']
  for(const i of range(4)){
    const x=(i-1.5)*2.11
    const g=solid(a,i,x,.46,0,(n===i?'选对了 · ':'再想想 · ')+names[i]+'，'+clues[i])
    a.animate(1,t=>g.rotation.set(.14+.35*t,.39+1.62*pi*t,0))
    if(n===i){
      if(i<2){
        const w=i?1.19:1.67,h=i?1.19:.9,d=i?1.19:.81
        for(const u of [-1,1])for(const v of [-1,1]){
          g.add(a.rod([u*w/2,v*h/2,-d/2],[u*w/2,v*h/2,d/2],.023,cream),
            a.rod([u*w/2,-h/2,v*d/2],[u*w/2,h/2,v*d/2],.023,cream),
            a.rod([-w/2,u*h/2,v*d/2],[w/2,u*h/2,v*d/2],.023,cream))
        }
      }else for(const d of [-1,1]){
        const circle=a.ring(0,i===2?d*.715:0,0,i===2?.57:.65,cream,0,'',.023)
        circle.rotation.x=i===2?pi/2:d*pi/4
        g.add(circle)
      }
      for(const edge of g.children)a.animate(1,t=>edge.visible=t>0)
      a.ring(x,.46,0,1.04,cream,2,'答案')
      a.label(names[i],[x,-1.17],2,.48)
    }
  }
  result(a,clues[n])
}
function classify(a:Stage){
  for(const j of range(4)){
    const x=(j-1.5)*2.11,v=(1.5-j)*2.11
    const g=a.group(x,1.51,0,0,['文件盒','方块玩具','笔筒','弹珠'][j])
    if(j===0)g.add(a.box(0,0,0,1.57,.81,.76,cream),a.box(0,.17,.39,1.58,.19,.062,blue))
    if(j===1){
      for(const i of range(8))g.add(a.box((i%2-.5)*.53,(Math.floor(i/2)%2-.5)*.53,(Math.floor(i/4)-.5)*.53,.5,.5,.5,i%2?sky:gold))
    }
    if(j===2){
      g.add(a.solid(new a.T.CylinderGeometry(.51,.51,1.1,32,1,true),wood,[0,0,0],0))
      for(const d of [-1,0,1])g.add(a.drum(d*.21,.26,0,.066,1.43,d?red:sky))
    }
    if(j===3)g.add(a.ball(0,0,0,.53,blue),a.ball(-.14,.28,.41,.09,cream))
    const m=solid(a,j,v,-.4,1)
    a.size(m,.73)
    a.animate(1,t=>m.rotation.set(.28,.48+t*pi*2,0))
    a.move(m,2,[x,-.4,.12],.38)
    a.label(names[j],[x,-1.54],2,.39)
  }
  result(a,'换颜色、换大小，看整体形状')
}
function roll(a:Stage,n:number){
  a.box(0,-.62,0,8.46,.22,2.2,wood,0,'桌面')
  const g=a.group(-2.52,.23,0,0,'横着放的圆柱')
  const can=a.drum(0,0,0,.73,1.5,sky)
  can.rotation.x=pi/2
  g.add(can,a.rod([0,0,.764],[0,.68,.764],.049,gold))
  a.drum(2.38,.34,0,.73,1.71,green,0,'竖起的圆柱')
  a.rod([1.65,-.41,.75],[3.11,-.41,.75],.066,cream,1,'平平的底')
  a.animate(1,t=>{g.position.x=-2.52+n*t;g.rotation.z=-n*t/.73})
  const cap=a.ring(2.38,1.25,0,.73,gold,2,'圆形的面')
  cap.rotation.x=pi/2
  a.animate(2,t=>cap.rotation.x=(1-t)*pi/2)
  result(a,'曲面着地能滚，平面着地能立稳')
}
function rollBall(a:Stage,n:number){
  const angle=.41*n
  const board=a.group(0,.13,0,0,'平面')
  board.rotation.x=.51
  board.add(a.box(0,-.5,0,7.63,.17,5.62,wood))
  const ball=a.group(0,.17,0,0,'滚球')
  ball.add(a.ball(0,0,0,.59,sky),a.ring(0,0,0,.59,cream,0,'',.034),a.ball(0,.57,0,.089,red))
  board.add(ball)
  const axis=new a.T.Vector3(Math.sin(angle),0,-Math.cos(angle))
  a.animate(1,t=>{
    ball.position.set(2.06*t*Math.cos(angle),.17,2.06*t*Math.sin(angle))
    ball.quaternion.setFromAxisAngle(axis,2.06*t/.59)
  })
  for(const i of range(6)){
    const u=.31*i
    const mark=a.ball(u*Math.cos(angle),-.38,u*Math.sin(angle),.075,gold)
    board.add(mark)
    a.animate(2,t=>mark.scale.setScalar(Math.min(1,Math.max(0,t*6-i))))
  }
  a.label('换个方向再试',[0,2.05],2,.47)
  result(a,'球可以向不同方向滚')
}
function stack(a:Stage){
  a.box(0,-1.54,0,7.66,.19,1.97,wood,0,'底板')
  const parts=[solid(a,0,-2.61,.51,0,'长方体在下面'),solid(a,1,0,.51,0,'正方体在中间'),solid(a,2,2.61,.51,0,'圆柱在上面')]
  a.move(parts[0],1,[0,-.995])
  a.move(parts[1],1,[0,.05],.41)
  a.move(parts[2],2,[0,1.36],1.21)
  a.label('从下往上',[2.69,.19],2,.43)
  result(a,'长方体 → 正方体 → 圆柱')
}
function support(a:Stage,all:boolean){
  const base=all?-1.65:-1.23
  const g=a.group(0,base,0,0,'围出一个小空隙')
  const edge=all?.28:.54,height=all?1.06:1.85,r=all?.53:.91
  const offset=all?1.99:.21,gap=all?.29:.51
  if(all){
    g.add(a.box(0,.09,0,2.82,.18,2.21,wood),a.box(0,.48,0,.6,.6,.6,sky),
      a.box(0,.84,0,2.25,.12,1.61,wood),a.box(0,1.07,0,1.68,.34,1.23,green),
      a.drum(0,1.55,0,.52,.62,blue),a.box(0,1.925,0,1.89,.13,1.71,wood))
  }else g.add(a.box(0,.105,0,3.1,.21,2.71,wood))
  for(const i of range(3)){
    const d=i*2*pi/3
    const bar=a.box(0,height/2+offset,0,edge,height,edge,i===0?green:sky)
    bar.rotation.y=d
    g.add(bar)
    a.animate(1,t=>bar.position.set(Math.sin(d)*(gap+edge/2+1.16*(1-t)),height/2+offset,Math.cos(d)*(gap+edge/2+1.16*(1-t))))
  }
  const y=height+offset+Math.sqrt(r*r-gap*gap)
  const sphere=a.ball(2.98,1.64,0,r,gold,2,'球接触三条内边')
  a.move(sphere,2,[0,base+y,0],.47)
  if(!all)g.rotation.y=.59
  result(a,all?'3 块板、3 根柱条、1 方块、1 砖、1 圆柱、1 球':'三根柱条围住下方，球就不会轻易滚开')
}
function towers(a:Stage){
  const n=2
  for(const d of [-1,1]){
    const x=2.05*d
    a.box(x,-1.57,0,3.25,.16,1.61,wood,0,'相同起点')
    for(const i of range(n)){
      const b=a.box(x,-1.14+i*.7,0,1.29,.7,.96,i%2?red:sky,0,'同样大小的砖')
      if(d>0)a.animate(1,t=>{
        const angle=t*pi/2
        b.rotation.z=angle
        b.position.y=-1.49+(.7*Math.cos(angle)+1.29*Math.sin(angle))*(i+.5)
      })
    }
    a.rod([x-1.18,-1.4+n*(d<0?.7:1.29),0],[x+1.18,-1.4+n*(d<0?.7:1.29),0],.056,cream,2,'最高处')
  }
  result(a,'每边 '+n+' 块，摆放方式改变高度')
}
function four(a:Stage){
  const arrays=[[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],[[0,0,0],[1,0,0],[0,0,1],[1,0,1],[1,1,0]],[[0,0,0],[1,0,0],[0,0,1],[0,1,0]]]
  for(const [i,list] of arrays.entries()){
    const x=(i-1)*2.81
    const g=a.group(x,.41,0,0,i===1?'中间多了一块':'正好四块')
    a.animate(1,t=>g.rotation.set(.32+.43*t,-.5+pi*t,0))
    for(const [u,v,w] of list)g.add(a.box((u-.5)*.88,(v-.5)*.88,(w-.5)*.88,.845,.845,.845,v?sky:gold))
    a.label(list.length+' 块',[x,-1.29],2,.44)
    if(i!==1)a.ring(x,.41,0,1.33,green,2,'四个正方体')
  }
  result(a,'数完底层，再看上面添了几块')
}
function fit(a:Stage){
  const g=a.group(0,.46,0,0,'每个空位需要一个小正方体')
  g.rotation.set(.39,-.43,0)
  for(const x of [-1,0,1])for(const y of [-.5,.5])for(const z of [-.5,.5]){
    const top=y>0&&x!==1||y<0&&x===-1
    const cube=a.box(x+(top?-1.59:1.59),y,z,.969,.969,.969,top?sky:gold)
    g.add(cube)
    a.move(cube,1,[x,y,z])
  }
  a.animate(2,t=>g.rotation.y=-.43+pi*t)
  a.label('6 + 6 = 12',[0,-1.39],2,.47)
  result(a,'拼合后外面平整，里面也没有空位')
}
function bricks(a:Stage,n:number){
  const g=a.group(0,.37,0,0,'四块完全一样的长方体')
  const [width,depth]=[[4,1],[2,2],[1,4],[2,1]][n-1]
  for(const i of range(4)){
    const brick=a.box((i-1.5)*1.97,0,0,1.57,.77,.77,i%2?green:sky)
    g.add(brick)
    const x=(i%width-(width-1)/2)*1.6,z=(Math.floor(i/width)%depth-(depth-1)/2)*.8,y=n===4?(Math.floor(i/2)-.5)*.8:0
    a.move(brick,1,[x,y,z],.54)
    const label=a.label(String(i+1),[(i-1.5)*1.97,-1.16],0,.39)
    a.animate(1,t=>label.visible=t<.5)
  }
  a.animate(2,t=>g.rotation.set(.49*t,-.56*t,0))
  result(a,['排成一长条','两块一排，摆两排','四块并排','每层两块，叠成两层'][n-1])
}
function reveal(a:Stage){
  const g=a.group(0,.28,0,0,'下面还有一块')
  for(const d of [-1,1])for(const k of [-1,1])g.add(a.box(d*.69,-.57,k*.69,1.34,1.34,1.34,d===1&&k===-1?red:blue))
  const top=a.box(.69,.81,-.69,1.34,1.34,1.34,gold)
  g.add(top)
  a.animate(1,t=>g.rotation.set(.18+.63*t,-.21+.51*t,0))
  a.move(top,2,[2.98,1,-.69],.41)
  a.label('1',[2.85,1.99],2,.48)
  result(a,'下面 4 块，上面 1 块，共 5 块')
}
function repeat(a:Stage,recurring:boolean){
  const shape=recurring?[0,2,2]:[3,1,2]
  for(const i of range(8)){
    const x=(i-3.5)*1.04
    const part=solid(a,shape[i%3],x,.56,0)
    a.size(part,.58)
    a.animate(0,t=>part.rotation.y=t*pi*.32)
    if(i===0||i===3)a.path([[x-.48,-.24],[x-.48,-.62],[x+2.56,-.62],[x+2.56,-.24]],cream,1,.046,'每三个一组')
  }
  a.move(a.size(solid(a,2,3.65,1.89,2),.58),2,[3.65,-1.16],.42)
  a.label('第 9 个',[2.13,-1.19],2,.33)
  result(a,recurring?'盒子、罐子、罐子    还要接一个罐子':'球、正方体、圆柱    接下来是圆柱')
}
export const solidPractice:[string,Entry[]][]=[
  ['第三单元',[
    ['看身边的物品 · 给形状找朋友','先看 文件盒、方块玩具、笔筒和弹珠。','看轮廓 先不管颜色和花纹，看看整体像哪种立体图形。','配对 从左到右，分别像长方体、正方体、圆柱和球。',classify],
    ...['长方体','正方体','圆柱','球'].map((name,i):Entry=>[
      '听描述点实物 · '+name,
      '猜一猜 '+['有六个面，像砖块，三个方向的长短都不同。','六个面，每个面都是一样大的正方形。','上面下面是同样大的圆，侧面弯弯的。','摸上去处处都是弯的，从各个方向看都圆圆的。'][i],
      '转一转 请点出它，拖动空白处也可以换个方向观察。','核对 目标是'+name+'。看看与你选的是不是同一个。',a=>pick(a,i),
    ]),
    adjust('横放和竖放 · 圆柱什么时候容易滚动',['横放圆柱前进格数',1,3,2],['摆好','推一推','找平面'],n=>({
      steps:['一个圆柱横放，一个圆柱竖放。','横放的滚过'+n+'格，圆面上的标记跟着转。','竖放时圆形底面贴着桌子，不容易滚动。'],demo:a=>roll(a,n)
    })),
    adjust('球可以沿哪些方向滚动',['滚动方向',1,7,3],['球面','试滚','换向'],n=>({
      steps:['球的表面没有平平的一面。','这里选择第'+n+'个方向。看看球上红点的运动。','换一个方向再试，球也可以滚过去。'],demo:a=>rollBall(a,n)
    })),
    ['听口令搭三层 · 说清上下关系','选材料 准备一个长方体、一个正方体和一个圆柱。','搭两层 底下横放长方体，上面放正方体。','最后一层 把圆柱竖起来放在最上方。请从上往下反着说一遍。',stack],
    ['哪边搭得高 · 同样的长方体换个面','比较 两边各有两块一样的长方体。','换面 把右边两块都改成长边朝上。','检查 底面对齐以后看顶部。同样两块，右边更高。',towers],
    ['球总是滚开 · 用三根柱条托住它','难题 平面上放球，轻轻一碰就滚开。','围住 把三根小柱条靠近，中间留的空隙要比球窄。','试放 球的下部落进空隙，三根柱条一起托住球。转到上面看一看。',a=>support(a,false)],
    ['十件积木全用上 · 先搭稳再放球','准备 用三块薄板、一个正方体、一个较大的长方体和一个圆柱分层搭好。','搭高 再立三根细长方体，把它们围在一起。','核对 最后把球放在上面，数数是不是十件都用上了。',a=>support(a,true)],
    ['转动三堆积木 · 哪些正好四块','猜测 先从前面看，点一点你认为是四块的造型。','验证 转到斜上方，看看后面有没有被挡住的。','比较 左右两堆都是四块，中间底下有四块，上面还有一块。',four],
    ['两堆积木能拼成长方体吗','先看凹口 一边多出来的部分，能填进另一边的空位吗？','推近 蓝色和黄色各六块，推到一起。','核对 转一圈看六个面。每层两排，每排三个，两层正好十二个。',fit],
    adjust('四块相同的长方体 · 怎样拼成新的长方体',['拼法',1,4,2],['材料','对齐','观察'],n=>({
      steps:['每次都用同样的四块，边要对齐。','第'+n+'种摆法，'+['首尾接起来。','两块一排，放两排。','长边靠在一起，四块并排。','每层两块，叠成两层。'][n-1],'从上面和侧面看看，拼成的长方体有多长、多宽、多高。试着找一找，哪两种转一下就一样。'],demo:a=>bricks(a,n)
    })),
    ['移走顶块 · 有几块被挡在后面','初看 从前面看，上面那块好像悬着。','换角度 往上转，后面还有红色的小正方体托着它。','分层 移走上面一块，下面仍有四块，合起来五块。',reveal],
    ['一盒两罐 · 重复的罐子会不会少摆','看物体 用长方体代表盒子，圆柱代表罐子。','找一组 一盒两罐是完整的一组。','接下去 最后只有一盒一罐，还要再接一个罐子。',a=>repeat(a,true)],
    ['三种立体轮流出现 · 找第九个','看形状 球、正方体、圆柱轮流摆。','分组 每三个一组，每组的最后一个都是圆柱。','补齐 第九个是第三组的最后一个，接上圆柱。',a=>repeat(a,false)],
  ]],
]
