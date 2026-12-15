import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,green,cream,red,blue,wood,violet,range,pi } from './stage.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'

function abstract(a:Stage){
  const tin=a.group(-2.57,.29,0,0,'茶叶罐')
  tin.add(a.drum(0,0,0,1.02,2.51,blue),a.drum(0,1.22,0,1.09,.27,gold))
  for(const d of [-1,1])tin.add(a.drum(0,d*.87,0,1.04,.11,cream))
  tin.rotation.x=.35
  const cylinder=a.drum(-2.57,.29,0,1.02,2.51,green,1,'圆柱')
  cylinder.rotation.x=.35
  a.move(cylinder,1,[2.12,.29])
  const disk=a.drum(2.12,1.47,.44,1.02,.051,gold,2,'一个圆面')
  a.move(disk,2,[-.21,.39,1.06],.45)
  a.animate(2,t=>disk.rotation.x=.35+t*(pi/2-.35))
  result(a,'茶叶罐 → 圆柱 → 圆面')
}
function solids(a:Stage){
  const shapes=[new a.T.BoxGeometry(2.13,2.13,2.13),new a.T.CylinderGeometry(1.06,1.06,2.61,40),new a.T.SphereGeometry(1.25,32,24)]
  for(const [i,geo] of shapes.entries()){
    const m=a.solid(geo,[sky,green,gold][i],[(i-1)*3,.41,0],i,['正方体','圆柱','球'][i])
    a.animate(i,t=>m.rotation.set(.32,-.42+pi*(1-t),0))
    if(i===2)a.ring(3,.41,0,1.251,cream,2,'球面上的圆').rotation.x=1.21
  }
  result(a,'平面         平面与曲面         曲面')
}
function prisms(a:Stage,n:number,pyramid=false){
  const ring=(i:number,h:number)=>[1.48*Math.sin(2*pi*i/n),h,1.48*Math.cos(2*pi*i/n)]
  const g=a.group(0,.18,0,0,pyramid?'棱锥':'棱柱')
  g.rotation.set(.32,-.39,0)
  for(const i of range(n)){
    const b=ring(i,-1.26),c=ring(i+1,-1.26),u=pyramid?[0,1.43,0]:ring(i,1.43)
    g.add(a.rod(b,c,.046,sky),a.ball(b[0],b[1],b[2],.086,cream))
    const r=a.rod(b,u,.041,gold)
    g.add(r)
    a.animate(1,t=>{r.scale.y=t;r.position.fromArray(b).lerp(new a.T.Vector3().fromArray(u),t*.5)})
    if(!pyramid){
      const side=a.rod(u,ring(i+1,1.43),.046,sky)
      g.add(side)
      a.animate(1,t=>side.position.y=-1.26+2.69*t)
    }
  }
  const solid=a.solid(new a.T.CylinderGeometry(pyramid?0:1.46,1.46,2.65,n),blue,[0,.084,0],0)
  g.add(solid)
  a.animate(2,t=>{solid.scale.setScalar(t);g.rotation.y=-.39+2*pi*t/n})
  result(a,n+' 边形底面    '+n+' 个侧面    '+(pyramid?2:3)*n+' 条棱')
}
function cone(a:Stage){
  for(const [i,x] of [-2.06,2.06].entries()){
    const shape=a.solid(new a.T.ConeGeometry(1.48,2.87,i?40:4),i?green:blue,[x,.31,0],i,i?'圆锥':'四棱锥')
    shape.rotation.set(.29,-.52,0)
    a.ball(x,1.69,.41,.12,gold,i,'顶点')
  }
  for(const [i,x] of [-2.06,2.06].entries()){
    const base=a.solid(new a.T.CylinderGeometry(1.48,1.48,.083,i?64:4),gold,[x,-1.06,-.42],2,i?'圆':'四边形')
    base.rotation.set(.29,-.52,0)
    a.move(base,2,[x,-.09,1.94])
    a.animate(2,t=>base.rotation.x=.29+(pi/2-.29)*t)
  }
  result(a,'四边形底面         圆形底面')
}
function view(which:number):LessonScene{
  return a=>{
    const g=a.group(-2.27,.33,0,0,'七个小正方体')
    const layers=[[2,1,0],[1,0,3]]
    const occupied=new Set<string>()
    for(const [j,row] of layers.entries())for(const [i,h] of row.entries())for(const k of range(h)){
      const p=[i-1,k-1,j-.5]
      g.add(a.box(p[0]*.94,p[1]*.94,p[2]*.94,.91,.91,.91,[blue,green,gold][i]))
      const [x,y]=which===0?p:which===1?[p[2],p[1]]:[p[0],-p[2]]
      if(occupied.has(x+','+y))continue
      occupied.add(x+','+y)
      a.move(a.box(-2.27+x*.94,.33+y*.94,1.61,.88,.88,.073,sky,2,'可见一格'),2,[2.22+x*.94,.33+y*.94])
    }
    a.animate(1,t=>g.rotation.set(.41*(1-t)+(which===2?t*pi/2:0),-.62*(1-t)+(which===1?t*pi/2:0),0))
    result(a,['从正面看','从左面看','从上面看'][which]+'    '+occupied.size+' 格')
  }
}
function fold(a:Stage,width:number,height:number,depth:number){
  const root=a.group(-.66,.38,0,0,'展开图')
  root.add(a.box(0,0,0,width,height,.039,blue))
  for(const d of [-1,1]){
    const side=a.group(d*width/2,0,0)
    side.add(a.box(d*depth/2,0,0,depth,height,.039,d>0?sky:green))
    const lid=a.group(0,d*height/2,0)
    lid.add(a.box(0,d*depth/2,0,width,depth,.039,d>0?red:violet))
    root.add(lid,side)
    a.animate(1,t=>{side.rotation.y=-d*pi*t/2;lid.rotation.x=d*pi*t/2})
    if(d===1){
      const back=a.group(depth,0,0)
      back.add(a.box(width/2,0,0,width,height,.039,gold))
      side.add(back)
      a.animate(2,t=>back.rotation.y=-pi*t/2)
    }
  }
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1
    root.rotation.set(.46*u,-.72*u,0)
    root.position.x=-.66+.97*u
  })
  result(a,'六个面    三组相对面')
}
function roll(a:Stage){
  const g=a.group(0,.41,0,0,'展开圆柱的侧面')
  const radius=.79,parts=48,w=2*pi*radius/parts
  for(const i of range(parts)){
    const sheet=a.box(0,0,0,w+.003,1.42,.036,i%6?sky:blue)
    g.add(sheet)
    a.animate(1,t=>{
      const curvature=(1-t)/radius,u=(i+.5-parts/2)*w,angle=u*curvature
      sheet.position.set(curvature?Math.sin(angle)/curvature:u,0,curvature?(Math.cos(angle)-1)/curvature+radius*(1-t):0)
      sheet.rotation.y=angle
    })
  }
  for(const d of [-1,1]){
    const cap=a.drum(0,d*.71,0,radius,.049,gold)
    g.add(cap)
    a.animate(1,t=>{cap.position.set(d*1.51*t,d*(.71+.79*t),.12*t);cap.rotation.x=t*pi/2})
  }
  a.animate(1,t=>g.rotation.x=.46*(1-t))
  segment(a,-2.48,2.48,-.31,2,cream,'长等于底面周长')
  result(a,'侧面长 2πr      宽 h')
}
function faces(a:Stage){
  const cube=a.group(0,.22,0,0,'正方体')
  cube.rotation.set(.36,-.56,0)
  cube.add(a.box(0,0,0,2.67,2.67,2.67,blue))
  const side=a.box(1.36,0,0,.028,2.69,2.69,green)
  const top=a.box(0,1.36,0,2.69,.028,2.69,sky)
  const edge=a.rod([1.36,1.36,-1.36],[1.36,1.36,1.36],.067,gold)
  const vertex=a.ball(1.36,1.36,1.36,.153,red)
  cube.add(side,top,edge,vertex)
  a.animate(1,t=>edge.scale.y=t)
  a.animate(2,t=>vertex.scale.setScalar(t))
  result(a,'面相交成线     线相交成点')
}
function sweep(a:Stage,mode:number){
  if(mode===0){
    const dot=a.ball(-3.61,.32,.18,.19,gold,0,'动点')
    const path=range(49).map(i=>[-3.61+i*.15,.32+1.33*Math.sin(i*pi/24),.12])
    for(const i of range(48)){
      const line=a.rod(path[i],path[i+1],.051,sky,1,'轨迹')
      a.actions.push((s,t)=>line.visible=s>1||s===1&&i<48*t)
    }
    a.animate(1,t=>dot.position.set(-3.61+t*7.2,.32+1.33*Math.sin(t*pi*2),.18))
    a.ring(3.59,.32,.09,.37,gold,2,'终点')
  }else if(mode===1){
    const line=a.rod([-2.76,-1.21,0],[-2.76,1.86,0],.073,gold,0,'线段')
    a.move(line,1,[2.76,.325])
    const surface=a.box(-2.76,.325,0,5.52,3.07,.046,blue,1,'扫过的面')
    a.animate(1,t=>{surface.position.x=-2.76+2.76*t;surface.scale.x=t})
    a.rod([-2.76,1.86,0],[2.76,1.86,0],.066,cream,2,'边界')
  }else{
    const g=a.group(0,.21,0,0,'平移形成直棱柱')
    g.rotation.set(.47,-.69,0)
    const plate=a.box(0,0,-1.51,2.74,2.11,.061,gold)
    const body=a.box(0,0,0,2.72,2.09,3.02,blue)
    g.add(body,plate)
    a.animate(1,t=>{plate.position.z=-1.51+3.02*t;body.position.z=-1.51+1.51*t;body.scale.z=t})
    a.animate(2,t=>g.rotation.y=-.69+1.3*t)
  }
  result(a,['点动成线','线动成面','面动成体'][mode])
}
function spin(triangle:boolean):LessonScene{
  return a=>{
    const g=a.group(0,.29,0,0,'旋转轴')
    g.rotation.x=.33
    g.add(a.drum(0,0,0,.042,3.81,cream))
    const pivot=a.group(0,0,0)
    const edge=a.rod([1.42,-1.27,0],[triangle?0:1.42,1.27,0],.071,gold)
    pivot.add(edge,a.rod([0,-1.27,0],[1.42,-1.27,0],.046,gold))
    if(!triangle)pivot.add(a.rod([0,1.27,0],[1.42,1.27,0],.046,gold))
    g.add(pivot)
    for(const i of range(48)){
      const panel=a.solid(new a.T.CylinderGeometry(triangle?0:1.42,1.42,2.54,2,1,false,pi/2+i*pi/24,pi/24),triangle?green:blue,[0,0,0],0)
      g.add(panel)
      a.actions.push((s,t)=>panel.visible=s===2||s===1&&i<48*t)
    }
    a.animate(1,t=>pivot.rotation.y=2*pi*t)
    a.animate(2,t=>g.rotation.x=.33+.46*t)
    result(a,triangle?'直角三角形 → 圆锥':'长方形 → 圆柱')
  }
}
function land(a:Stage){
  const panel=a.group(0,.24,0,0,'地块')
  panel.rotation.set(.61,-.39,0)
  panel.add(a.box(0,0,0,5.32,3.17,.19,green))
  for(const d of [-1,1])for(const k of [-1,1])panel.add(a.rod([d*2.66,k*1.59,.12],[d*2.66,k*1.59,.89],.076,wood))
  a.animate(1,t=>panel.rotation.set(.61*(1-t),-.39*(1-t),0))
  for(const i of range(6))a.rod([-2.66+i*1.064,-1.35,.21],[-2.66+i*1.064,1.83,.21],.029,cream,2,'一列')
  for(const i of range(4))a.rod([-2.66,-1.35+i*1.06,.21],[2.66,-1.35+i*1.06,.21],.029,cream,2,'一行')
  result(a,'5 × 3 = 15 平方单位')
}
export const spatialSix:[string,Entry[]][]=[
  ['第十章',[
    ['从实物中抽象几何图形','看实物 先看茶叶罐的外形。','看形状 忽略花纹、材料和盖子的突起，可以把它看成圆柱。','取一个面 取下圆柱的一个底面，它是平面图形。',abstract],
    ['按表面认识正方体、圆柱和球','正方体 外面由六个平面围成。','圆柱 上下两个平的圆面之间是曲面。','球 球面是曲面。试着旋转，看看能否找到平的底面。',solids],
    adjust('数一数直棱柱的面和棱',['底面边数',3,7,5],['底面','侧棱','合围'],n=>({
      steps:['底面是一个'+n+'边形。','每个顶点向上引一条侧棱，在上方得到完全相同的底面。','共有'+(n+2)+'个面，两个底面各有'+n+'条边，加上侧棱共有'+(n*3)+'条棱。'],
      demo:a=>prisms(a,n)
    })),
    adjust('棱锥的侧面为什么都是三角形',['底面边数',3,6,4],['多边形','顶点','数面'],n=>({
      steps:['先看底面的'+n+'条边。','把底面各顶点与底面外同一个点连接。','每一条底边都和顶点确定一个侧面，'+n+'个三角形加一个底面，共'+(n+1)+'个面。'],
      demo:a=>prisms(a,n,true)
    })),
    ['区分圆锥和四棱锥','四棱锥 左边的侧面是四个三角形。','圆锥 右边的侧面是连续的曲面。','比较底面 把两个底面转向自己，一个是四边形，一个是圆。',cone],
    ['从正面观察叠放的方块','立体 看七块小正方体，前后可能有遮挡。','对正 视线从正前方看，前后重合的方格只看见一个。','投影 从左到右最高分别是二、一、三格，共看见六格。',view(0)],
    ['从左边观察叠放的方块','分排 看清前排和后排，左边观察时要沿左右方向看。','左视 转过来后，靠后的那排在画面左边。','投影 两排最高分别为二和三，共看见五格。',view(1)],
    ['从上方观察叠放的方块','识别 上下两块可能占用同一处地面。','俯视 从正上方看，只记录有方块的位置。','投影 两排各占两个位置，俯视图共有四格。',view(2)],
    ['正方体展开图 · 哪两面相对','铺开 找到蓝色底面，右边隔一格是黄色面。','折侧面 四个侧面分别绕公共边转九十度。','合盖 黄色面与蓝色面相对。拖动回看，还有哪两组相对面？',a=>fold(a,1.39,1.39,1.39)],
    ['用展开图折成长方体粉笔盒','剪裁 六个长方形中，对面两两相同。','折起 观察侧面如何沿公共边折起，长和宽必须对得上。','封盒 最后一面合上，形成一个扁长的盒子。',a=>fold(a,2.37,1.29,.86)],
    ['圆柱的侧面展开成长方形','圆柱 上下两面是一样大的圆。','展开 沿竖直方向剪开侧面，再把曲面展开。','对照 长方形的一边等于圆柱的高，另一边等于底面周长。',roll],
    ['面、线和点之间的关系','面 看蓝色正方体相邻的两个面。','棱 两个平面部分相交的公共边是一条线段。','顶点 两条相邻的棱交于一点。转动正方体检查其余顶点。',faces],
    ['点的运动留下线','点 先找金色的小点。','轨迹 点沿着弯曲的路线前进，身后留下曲线。','终点 看起点到终点的轨迹，可以是直线的一段，也可以是曲线。',a=>sweep(a,0)],
    ['线段平移扫出面','线段 从直立的金色线段开始。','平移 保持方向不变，向右平移。','面 线段扫出长方形，边界上的横线是端点的轨迹。',a=>sweep(a,1)],
    ['平面图形平移扫出体','面 观察黄色长方形。','移动 让它垂直于所在平面移动。','体 从不同方向看，新形成的是长方体。',a=>sweep(a,2)],
    ['长方形绕一条边旋转','轴 选择长方形的一条边当转轴。','旋转 对边上每一点离轴一样远，转一周都画出一样大的圆。','结果 扫出的立体是圆柱。',spin(false)],
    ['直角三角形绕直角边旋转','转轴 固定一条直角边。','旋转 另一条直角边扫出底面，斜边扫出侧面。','结果 旋转一周得到圆锥，固定的直角边就是高。',spin(true)],
    ['阅读 · 从丈量土地到计算面积','地块 先找四个角上的界桩。','俯看 把地块看作长方形，转到上方观察。','度量 用同样大的正方形覆盖，共十五格。面积记录了多少个单位面。',land],
  ]],
]
