import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { range,sky,green,gold,red,violet,wood,blue,cream,pi } from './stage.ts'

export function plate(a:Stage,p:number[][],c:number,note:string,s=0){
  const shape=new a.T.Shape(p.map(([x,y])=>new a.T.Vector2(x,y)))
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),c,[0,0,0],s,note)
}
function pegs(a:Stage,n:number,three:boolean){
  for(const i of range(7))for(const j of range(4))a.ball(i-3,j-1,.04,.075,cream,0,'钉子')
  const pts=three?[[-3,-1],[3,-1],[n,2]]:[[-3,-1],[1,-1],[1+n,2],[-3+n,2]]
  pts.forEach(([x,y],i)=>{
    const [u,v]=pts[(i+1)%pts.length]
    const s=i===pts.length-1?2:i?1:0
    const edge=a.rod([x,y,.14],[u,v,.14],.052,i%2?sky:gold,s,'第'+(i+1)+'条边')
    a.animate(s,t=>{edge.scale.y=t;edge.position.set(x+(u-x)*t/2,y+(v-y)*t/2,.14)})
  })
  result(a,three?'三条直边首尾相连':n?'两组对边都平行':'四个角都是直角')
}
function patch(a:Stage,across:boolean){
  for(const d of [-1,1]){
    const b=a.box(d*2.26,.28,0,2.1,1.05,.28,d===1?sky:gold,0,'长方形')
    a.move(b,d===1?1:2,[across?d*1.05:0,.28+(across?0:d*.525),0],.65*d)
  }
  result(a,across?'短边相贴，拼成长方形':'长边相贴，拼成正方形')
}
function fold(a:Stage,kind:number){
  const w=1.95,h=kind<2?w:1.23,diag=kind===1||kind===4,horiz=kind===3
  const part=diag?[[-w,-h],[w,-h],[w,h]]:horiz?[[-w,-h],[w,-h],[w,0],[-w,0]]:[[0,-h],[w,-h],[w,h],[0,h]]
  const axis=new a.T.Vector3(diag?w:horiz?1:0,diag?h:horiz?0:1,0).normalize()
  const left=plate(a,part.map(([x,y])=>[-x,-y]),green,'固定的一半')
  const right=plate(a,part,gold,'移动的一半')
  const x=horiz||diag?w:0,y=horiz?0:h
  a.rod([-x,-y,.17],[x,y,.17],.038,cream,0,'剪开的位置')
  if(diag&&kind===4){
    // 非正方形的两半绕纸面法线转半圈才能重合。
    axis.set(0,0,1)
  }
  a.animate(1,t=>{
    right.setRotationFromAxisAngle(axis,-pi*t)
    right.position.set(0,0,.32*t)
  })
  a.animate(2,t=>{
    if(!t){left.position.set(0,0,0);return}
    right.setRotationFromAxisAngle(axis,-pi*(1-t))
    right.position.set(horiz?0:t*.76,horiz?-t*.55:0,.32*(1-t))
    left.position.set(horiz?0:-t*.76,horiz?t*.55:0,0)
  })
  result(a,diag?'两个一样大的三角形':'两个一样大的长方形')
}
function tangram(a:Stage){
  const pieces=[
    [[0,0],[4,0],[2,2]],[[0,0],[2,2],[0,4]],[[2,4],[4,4],[4,2]],
    [[0,4],[1,3],[2,4]],[[2,2],[3,3],[3,1]],[[1,3],[2,4],[3,3],[2,2]],[[3,1],[4,0],[4,2],[3,3]],
  ]
  pieces.forEach((p,i)=>{
    const b=plate(a,p.map(([x,y])=>[x-2,y-1.65]),[gold,red,sky,blue,violet,green,cream][i],i<5?'三角形':i===5?'正方形':'平行四边形')
    const midX=p.reduce((sum,[x])=>sum+x-2,0)/p.length
    const midY=p.reduce((sum,[,y])=>sum+y-1.65,0)/p.length
    const startX=(i%4-(i<4?1.5:1))*1.98-midX*.4,startY=(i<4?1.36:-.65)-midY*.4
    a.animate(i<5?1:2,t=>{
      b.scale.setScalar(.4+.6*t)
      b.position.set(startX*(1-t),startY*(1-t),.07*i*(1-t))
    })
  })
  result(a,'5 + 1 + 1 = 7 块')
}
function join(a:Stage,mode:number){
  const v=1.43
  const small=[[0,0],[v,0],[0,v]]
  if(mode>0)a.box(-v/2,.25-v/2,0,v,v,.16,green,0,'正方形')
  const p=plate(a,small,sky,'蓝色小三角形')
  p.position.set(-2.9,.25,0)
  a.move(p,1,[mode===3?0:mode?-v:0,mode===3?.25-v:.25,0],.41)
  if(mode!==2){
    const r=plate(a,small,gold,'黄色小三角形')
    r.position.set(2.73,-1.16,0)
    const angle=mode===0?pi/2:mode===1?0:pi
    a.animate(2,t=>{r.rotation.z=angle*t})
    a.move(r,2,mode===0?[0,.25]:mode===1?[0,.25-v]:[v,.25],.83)
  }else{
    a.ring(0,.25,.29,.22,red,2,'这里拐进去了一下')
  }
  result(a,['两块合成大三角形','三块合成大三角形','还有多余的拐角','三块拼成长方形'][mode])
}
function trace(a:Stage){
  const cube=a.box(-2,.15,0,1.58,1.58,1.58,sky,0,'正方体的每个面都是正方形')
  const can=a.drum(0,.15,0,.84,1.79,gold,0,'答对了 · 圆柱有圆形底面')
  const sphere=a.ball(2,.15,0,.92,green,0,'球没有平平的面')
  a.animate(0,t=>{cube.rotation.set(.31*t,.49*t,0);can.rotation.x=.41*t})
  a.animate(1,t=>{if(t)can.rotation.x=.41+(pi/2-.41)*t})
  a.move(sphere,1,[3,.15])
  const disc=a.drum(0,.15,.93,.84,.08,cream,2,'从圆柱上描下来的圆')
  disc.rotation.x=pi/2
  a.move(disc,2,[1.5,1.46,.94])
  result(a,'描底面得到圆')
}
function pattern(a:Stage,reverse:boolean){
  for(const i of range(6)){
    const x=(i-2.5)*1.26,s=i===5?2:0
    const obj=reverse?(i%2?a.box(x,.5,0,.82,.82,.29,sky,s,'正方形'):a.ball(x,.5,0,.45,gold,s,'球')):
      plate(a,[[-.49,-.44],[.49,-.44],[0,.44]],green,'看尖角的方向',s)
    if(!reverse){obj.position.set(x,.49,0);obj.rotation.z=i*pi/2}
    if(s)a.animate(s,t=>obj.scale.setScalar(t))
    if(i<4&&i%2===0&&reverse)a.box(x+.63,-.41,0,2.27,.08,.1,cream,1,'每两个一组')
  }
  if(!reverse)a.box(-1.26,-.41,0,4.85,.08,.1,cream,1,'转四次回到原方向')
  result(a,reverse?'球、方块，接下来放方块':'向上、向左、向下、向右，再重复')
}
function wall(a:Stage,n:number){
  for(const i of range(15)){
    const x=(i%5-2)*1.36,y=1.63-Math.floor(i/5)*.97,hole=[6,8,1,13,2].slice(0,n).includes(i)
    const b=a.box(x,y,hole?1.35:0,1.31,.91,.42,hole?gold:wood,hole?2:0,hole?'补入一块':'原来的砖')
    if(hole)a.animate(2,t=>{b.position.z=1.35*(1-t);b.scale.setScalar(t)})
    if(i%5===0)a.label('5',[3.77,y],1,.39)
  }
  a.box(-3.53,.65,0,.08,2.8,.13,green,1,'三排')
  result(a,'15 − '+(15-n)+' = '+n+' 块')
}
export const planeLab:Entry[]=[
  adjust('钉板围三角形 · 移动上面的顶点',['顶点所在列',2,6,5],['底边','接上第二条边','封口'],n=>({
    steps:['先在下方的钉子间拉一条直线。','从右端接到上方第'+n+'列的钉子。','拉回起点，顶点换了地方，围成的仍是三角形。'],demo:a=>pegs(a,n-4,true)
  })),
  adjust('钉板上的两组对边',['上边右移几格',0,2,2],['起点','上边','连起来'],n=>({
    steps:['底边横跨四格。','上边也跨四格，和底边相比向右移了'+n+'格。',n?'两条斜边方向相同，围成平行四边形。':'上边没有错开，这次围成了长方形。'],demo:a=>pegs(a,n,false)
  })),
  ['拼组 · 短边碰短边','挑选 选两块一样的长方形。','移动 把右块的短边放在中间。','拼合 左块靠拢，外面一圈还是长方形。',a=>patch(a,true)],
  ['拼组 · 长边碰长边','量一量 长边刚好是短边的两倍。','摆放 右块放上面，长边朝下。','观察 左块补到下方，外面四条边现在一样长。',a=>patch(a,false)],
  ['正方形对折 · 对边合在一起','选折线 竖着从正中间折。','折过去 右边正好盖住左边。','沿线剪开 得到两个一样大的长方形。',a=>fold(a,0)],
  ['正方形对折 · 让对角相遇','选折线 连起左下角和右上角。','对折 右下角碰到左上角。','沿线剪开 两个三角形能完全重合。',a=>fold(a,1)],
  ['七巧板 · 一套有哪几种图形','清点 分开七块板，点一点看各自的形状。','找三角形 有大有小，三角形一共有五块。','补齐 放入正方形和平行四边形各一块，拼好大正方形。',tangram],
  ['七巧板 · 两个小三角形拼大三角形','选板 选两个同样的小三角形。','定位 蓝板的一条短边竖起来。','旋转 黄板转四分之一圈，短边贴好，下面两段连成直线。',a=>join(a,0)],
  ['七巧板 · 加一块正方形再拼三角形','放好方块 先摆正方形。','补上面 蓝三角形贴着正方形的上边。','补右面 黄三角形贴住右边，两条斜边连成一条直线。',a=>join(a,1)],
  ['七巧板 · 只用一方一角够吗','选一选 拿正方形和一块小三角形。','试着拼 把一样长的边靠在一起。','数拐角 这次外面多了拐角，没有拼出三角形。',a=>join(a,2)],
  ['七巧板 · 一方两角拼长方形','选一选 先用正方形做左半边。','补一角 把蓝板放在方块的右边。','转半圈 黄板的斜边和蓝板贴合，补成右半边。',a=>join(a,3)],
  ['点选物体 · 哪个有平平的圆形面','找一找 点一下能直接描出圆的物体。','看底面 转动圆柱，让底面对着自己。','描一描 得到了圆，球的表面是弯的，不能这样描。',trace],
  ['看重复规律 · 球和方块','看顺序 球后面跟着方块。','分组 每两个物体为一组。','接着摆 第五个是球，第六个应当接方块。',a=>pattern(a,true)],
  ['看旋转规律 · 三角形的尖角','看方向 先看尖角朝上，再朝左。','转一转 每次转四分之一圈，四次回到开头。','推断 第五个又朝上，第六个就朝左。',a=>pattern(a,false)],
  adjust('修补砖墙 · 缺了几块',['缺口数量',1,5,3],['看整排','补前','补后'],n=>({
    steps:['完整的一排有五块砖。','三排应有十五块，现在能数到'+(15-n)+'块。','缺了'+n+'块，看看金色砖块能不能把空位都填满。'],demo:a=>wall(a,n)
  })),
  ['长方形剪两半 · 竖着剪','找一找 找到上下两条边的中点。','重合 让左右两端对齐。','分开 沿折痕剪，左右两块一样大。',a=>fold(a,2)],
  ['长方形剪两半 · 横着剪','选位置 从左右两边的正中间连线。','验证 把下半张往上折，两半重合。','分开 这次得到两个更细长的长方形。',a=>fold(a,3)],
  ['长方形剪两半 · 沿对角线剪','选剪法 从左下角剪到右上角。','转动 把剪下的一块在纸面上转半圈，两块完全重合。','结论 两个三角形一样大，这种剪法也行。',a=>fold(a,4)],
]
