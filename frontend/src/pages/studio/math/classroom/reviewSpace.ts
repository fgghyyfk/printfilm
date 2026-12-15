import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { range,red,sky,gold,green,cream,blue,pi,violet } from './stage.ts'

const rad=pi/180
function identify(a:Stage){
  for(const i of range(2)){
    a.box(-3.51,1.62-1.54*i,0,1.53,1.21,.12,sky,0,'长方形')
    a.label(i?'左':'正',[-2.29,1.62-1.54*i],0,.41)
  }
  a.drum(-3.51,-1.43,0,.76,.11,gold,1,'圆').rotation.x=pi/2
  a.label('上',[-2.29,-1.43],1,.41)
  const shapes=[new a.T.CylinderGeometry(1,1,1.58,48),new a.T.ConeGeometry(1,1.58,48),new a.T.BoxGeometry(1.39,1.58,1.39)]
  for(const [i,geo] of shapes.entries()){
    const p=[[-.73,.39],[1.51,.39],[3.61,.39]][i]
    const g=a.solid(geo,[green,sky,gold][i],[...p,0],1,['选对了 · 圆柱','再看正面 · 圆锥呈三角形','再看上面 · 这里是正方形'][i])
    a.animate(1,t=>g.rotation.set(.53,-.38+pi*(1-t),0))
  }
  a.ring(-.73,.39,0,1.42,cream,2,'三个视图都相符')
  result(a,'圆柱的两个底面是相同的圆')
}
function cable(a:Stage){
  const r=1.16,n=64,w=2*pi*r/n,h=2.71
  const g=a.group(0,.29,0,0,'沿高剪开圆柱侧面')
  for(const i of range(n)){
    const sheet=a.box(0,0,0,w+.002,h,.031,i%8?blue:sky)
    const wire=a.rod([-w/2,0,0],[w/2,(i<n/2?-1:1)*h*2/n,0],.048,gold)
    const strip=a.group(0,0,0)
    strip.add(sheet,wire);g.add(strip)
    const u=(i+.5-n/2)*w
    const y=(Math.abs(u)/(pi*r)-.5)*h
    wire.position.set(0,y,.077)
    a.animate(1,t=>{
      const c=(1-t)/r,theta=u*c
      strip.rotation.y=theta
      strip.position.set(c?Math.sin(theta)/c:u,0,c?(Math.cos(theta)-1)/c+r*(1-t):0)
    })
  }
  a.animate(0,t=>g.rotation.y=(1-t)*pi)
  a.animate(1,t=>g.rotation.x=.34*(1-t))
  for(const i of [-1,0,1]){
    const x=pi*r*i,y=i?h/2:-h/2
    a.ball(x,.29+y,.13,.141,cream,2,i?'剪缝顶点':'底边中点')
    a.label(i?'A':'C',[x,i?2.17:-1.53],2,.46)
  }
  result(a,'每段的水平跨度 = 底面周长 ÷ 2')
}
function triangle(a:Stage,spin:boolean){
  const shape=new a.T.Shape()
  shape.moveTo(0,-1.57);shape.lineTo(1.57,0);shape.lineTo(0,1.57);shape.closePath()
  const m=a.solid(new a.T.ShapeGeometry(shape),gold,[spin?0:-2.15,.28,0],0,'等腰直角三角形')
  if(spin){
    a.rod([0,-1.66,0],[0,2.22,0],.04,cream,0,'斜边所在直线')
    a.animate(1,t=>m.rotation.y=t*2*pi)
    const ring=a.ring(0,.28,0,1.57,sky,1,'直角顶点的轨迹')
    ring.rotation.x=pi/2
    for(const d of [-1,1]){
      const cone=a.solid(new a.T.ConeGeometry(1.57,1.57,48),d>0?green:sky,[0,.28+.785*d,0],2,'两个圆锥共底面')
      cone.rotation.x=d>0?0:pi
      a.animate(2,t=>{cone.scale.x=t;cone.scale.z=t})
    }
    a.actions.push(s=>m.visible=s<2)
  }else{
    const g=a.group(-2.15,.28,0,0,'垂直于三角形平面平移')
    g.add(m);m.position.set(0,0,0)
    g.rotation.set(.31,-.65,0)
    const base=a.solid(new a.T.ShapeGeometry(shape),sky,[0,0,0],0)
    g.add(base)
    a.animate(1,t=>m.position.z=-3.87*t)
    for(const [x,y] of [[0,-1.57],[0,1.57],[1.57,0]]){
      const side=a.rod([x,y,0],[x,y,-3.87],.037,cream)
      g.add(side)
      a.animate(1,t=>{side.scale.y=t;side.position.z=-3.87*t/2})
    }
    const prism=a.solid(new a.T.ExtrudeGeometry(shape,{depth:3.87,bevelEnabled:false}),green,[0,0,-3.87],0)
    g.add(prism)
    a.animate(2,t=>{prism.scale.z=t;prism.position.z=-3.87*t})
    a.actions.push(s=>prism.visible=s===2)
  }
  result(a,spin?'两条直角边分别扫出圆锥侧面':'两个三角形底面    三个长方形侧面')
}
function fold(a:Stage,n:number){
  const y=-1.47,d=n*rad
  const edge=(q:number,r:number)=>[r*Math.cos(q),y+r*Math.sin(q),0]
  const length=(q:number)=>Math.min(3.94/Math.abs(Math.cos(q)),3.41/Math.sin(q))
  const shape=new a.T.Shape()
  const right=edge(d/2,length(d/2)),left=edge((d+pi)/2,length((d+pi)/2))
  shape.moveTo(0,0);shape.lineTo(right[0],right[1]-y)
  if(right[1]<y+3.41-.001)shape.lineTo(3.94,3.41)
  if(left[1]<y+3.41-.001)shape.lineTo(-3.94,3.41)
  shape.lineTo(left[0],left[1]-y);shape.closePath()
  a.solid(new a.T.ShapeGeometry(shape),blue,[0,y,-.06],0,'长方形纸片')
  a.rod([0,y,0],edge(d,length(d)),.051,cream,0,'将两边分别折到这条线')
  for(const i of [0,1]){
    const q=(d+i*pi)/2
    const end=edge(q,length(q))
    const g=a.group(0,y,.06+i*.04,0,'纸片折角')
    const flap=new a.T.Shape()
    flap.moveTo(0,0);flap.lineTo(i?-3.94:3.94,0)
    if(end[1]>=y+3.41-.001)flap.lineTo(i?-3.94:3.94,3.41)
    flap.lineTo(end[0],end[1]-y);flap.closePath()
    g.add(a.solid(new a.T.ShapeGeometry(flap),i?green:sky,[0,0,0],0))
    const axis=new a.T.Vector3(Math.cos(q),Math.sin(q),0)
    a.animate(i+1,t=>g.quaternion.setFromAxisAngle(axis,(i?1:-1)*t*pi))
    a.rod([0,y,.22],[end[0],end[1],.22],.059,gold,i+1,'折痕是角平分线')
  }
  const b=d/2
  const p=edge(b,.46),q=edge(b+pi/2,.46)
  a.path([[p[0],p[1],.26],[p[0]+q[0],p[1]+q[1]-y,.26],[q[0],q[1],.26]],cream,2)
  result(a,n+'° ÷ 2 + '+(180-n)+'° ÷ 2 = 90°')
}
function park(a:Stage,n:number){
  a.rod([-3.95,0,0],[3.95,0,0],.034,cream,0,'东西向')
  a.rod([0,-1.82,0],[0,2.28,0],.034,cream,0,'南北向')
  a.label('北',[0,2.52],0,.44);a.label('东',[4.32,0],0,.44)
  a.box(0,0,.11,.33,.33,.37,red,0,'园门')
  for(const [i,d] of [n,135,244,315].entries()){
    const x=Math.sin(d*rad)*2.46,y=Math.cos(d*rad)*2.46
    const g=a.group(x,y,.19,i?2:1,['北偏东'+n+'度','南偏东45度','南偏西64度','北偏西45度'][i])
    g.add(a.drum(0,0,0,.226,.34,[sky,green,gold,violet][i]),a.solid(new a.T.ConeGeometry(.31,.29,6),cream,[0,.31,0],0))
    a.rod([0,0,0],[x,y,0],.042,[sky,green,gold,violet][i],i?2:1,'园门到展馆的方向')
    a.label(['水族馆','鸟园','象馆','猴山'][i],[x+.78*Math.sign(x),y],i?2:1,.4)
  }
  const arc=a.solid(new a.T.TorusGeometry(.91,.054,8,42,n*rad),sky,[0,0,.18],1,'北偏东')
  arc.rotation.z=(90-n)*rad
  result(a,'水族馆在园门的北偏东 '+n+'° 方向')
}
function quad(a:Stage,n:number){
  const pts=[[-3.56,1.38,0],[n/10,2.19,0],[3.57,-.46,0],[-1.34,-1.55,0]]
  for(const [i,p] of pts.entries()){
    a.rod(p,pts[(i+1)%4],.042,cream,0,'原四边形')
    a.ball(p[0],p[1],.14,.117,blue,0,'ABCD'[i])
  }
  return pts
}
function midpoints(a:Stage,n:number,angle:boolean){
  const p=quad(a,n)
  const mids=p.map(([x,y],i)=>[(x+p[(i+1)%4][0])/2,(y+p[(i+1)%4][1])/2,.12])
  for(const [i,m] of mids.entries()){
    const end=mids[(i+1)%4]
    a.move(a.ball(p[i][0],p[i][1],.23,.138,gold,1,'中点'),1,m)
    a.rod(m,end,.071,angle?green:i%2?sky:gold,2,'中点四边形')
    if(angle){
      const u=mids[(i+3)%4]
      const d=Math.atan2(end[1]-m[1],end[0]-m[0])
      const arc=(d-Math.atan2(u[1]-m[1],u[0]-m[0])+2*pi)%(2*pi)
      const r=a.solid(new a.T.TorusGeometry(.38,.041,8,36,arc),i%2?gold:sky,[m[0],m[1],.27],2,'内角')
      r.rotation.z=d-arc
      a.label(Math.round(arc/rad)+'°',[m[0]*.54,m[1]*.53+.12],2,.35)
    }else{
      const len=Math.hypot(m[0]-end[0],m[1]-end[1])
      a.label(len.toFixed(2),[(m[0]+end[0])*.5,(m[1]+end[1])*.5+(i===0||i===3?.31:-.32)],2,.37)
    }
  }
  result(a,angle?'测量猜想    两组对角分别相等':'测量猜想    两组对边分别相等')
}
function shortest(a:Stage,n:number){
  const [p,q,r,s]=quad(a,n)
  const dx=r[0]-p[0],dy=r[1]-p[1],ex=s[0]-q[0],ey=s[1]-q[1]
  const k=((q[0]-p[0])*ey-(q[1]-p[1])*ex)/(dx*ey-dy*ex)
  const x=p[0]+dx*k,y=p[1]+dy*k
  const ox=x+1.09,oy=y-.68
  const o=a.ball(ox,oy,.23,.181,red,0,'动点 O')
  for(const [i,v] of [p,q,r,s].entries()){
    const rod=a.rod(v,[ox,oy,0],.055,i%2?gold:sky,0,'连接顶点与动点')
    const h=rod.position.distanceTo(new a.T.Vector3(...v))*2
    a.animate(2,t=>{
      const left=new a.T.Vector3(...v)
      const right=new a.T.Vector3(ox+(x-ox)*t,oy+(y-oy)*t,0)
      rod.position.lerpVectors(left,right,.5)
      rod.scale.y=right.distanceTo(left)/h
      rod.quaternion.setFromUnitVectors(new a.T.Vector3(0,1,0),right.sub(left).normalize())
    })
  }
  a.rod(p,r,.024,cream,1,'第一条对角线')
  a.rod(q,s,.024,cream,1,'第二条对角线')
  a.move(o,2,[x,y])
  result(a,'OA + OC ≥ AC    OB + OD ≥ BD')
}
export const reviewSpace:[string,Entry[]][]=[
  ['第十章',[
    ['从三个视图猜立体图形','两个方向 正面和左面都看到同样的长方形。','再加条件 从上方看是圆。请点击符合三个条件的立体。','核对 在这三个选项里，只有竖放的圆柱符合条件。',identify],
    ['圆柱侧面绕一圈 · 展开后找最短路线','确定两点 上沿起点与下沿目标点分处相对的两侧。沿侧面经目标点绕一圈回到起点。','剪开 沿起点所在的高剪开，展开后，起点出现在矩形上边的两端，目标点在下边中点。','最短 在展开图上，两段路线各自连接端点的直线段最短。拖动回看它们怎样绕回圆柱。',cable],
    ['三角形沿垂直方向平移','底面 先把三角形转到能看出厚度的方向。','平移 沿垂直于三角形所在平面的方向移动，三个顶点分别画出三条平行线段。','结果 两个底面形状大小相同，三条边各扫出一个长方形，得到直三棱柱。',a=>triangle(a,false)],
    ['直角三角形绕斜边旋转','固定斜边 把等腰直角三角形的斜边固定在竖直方向。','顶点轨迹 旋转一周，直角顶点扫出一个圆，圆心恰好在斜边中点。','组合 两条直角边各自扫出圆锥侧面，所得立体可以看作两个同底的圆锥拼在一起。',a=>triangle(a,true)],
    adjust('折纸 · 相邻两个角的平分线为什么垂直',['右侧夹角',53,127,76],['平角','右折痕','左折痕'],n=>({
      steps:['直边上的一点引出一条线，左右两个角的和是一百八十度。','右边折向白线，折痕把'+n+'度角分成两半。','左边也这样折。两条折痕的夹角等于两个角各取一半再相加，正好是九十度。'],
      demo:a=>fold(a,n)
    })),
    adjust('自编园区图 · 从园门读出四个方向',['北偏东角度',42,68,55],['基准','第一站','其他展馆'],n=>({
      steps:['红点表示园门。先认清北和东，所有方向都从园门出发。','从正北向东转'+n+'度，是水族馆的方向。','点击其余展馆，检查方位。说方向时先说从南还是从北开始，再说向哪边偏。'],
      demo:a=>park(a,n)
    })),
    ...[false,true].map(angle=>adjust(angle?'中点四边形 · 量一量对角':'中点四边形 · 量一量对边',['上顶点横坐标（十分之一格）',-14,24,11],['改变原图','取中点','比较测量值'],n=>({
      steps:['上顶点的横坐标是'+(n<0?'负':'')+Math.abs(n)/10+'格，移动它可以改变外面四边形的形状。','取四条边的中点，按顺序连接。',angle?'同色的两个对角度数近似相等，图上取到整度。多试几次，测量只帮助我们提出猜想。':'同色的两条对边长度近似相等，图上保留两位小数。多次测量可以帮助猜想，还需要证明。'],
      demo:a=>midpoints(a,n,angle)
    }))),
    adjust('到四个顶点的距离和怎样最小',['上顶点横坐标（十分之一格）',-14,24,12],['凸四边形','两组距离','同时取等'],n=>({
      steps:['上顶点的横坐标是'+(n<0?'负':'')+Math.abs(n)/10+'格。把内部红点到四个顶点的距离按对角分成两组。','两点之间线段最短，所以每组长度之和都不小于对应的对角线长。','红点移到两条对角线的交点时，两组折线同时拉直，距离和最小。拖动回看。'],
      demo:a=>shortest(a,n)
    })),
  ]],
]
