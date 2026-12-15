import type { Entry } from './books.ts'
import { type Stage,result,adjust,segment } from './mathLab.ts'
import { sky,green,gold,cream,blue,red,range,pi } from './stage.ts'

function axisChoice(a:Stage){
  for(const [i,r] of [1,1.71].entries()){
    const x=i?1.94:-2.06,h=i?1:1.71
    const g=a.group(x,.41,0,0,'转轴')
    g.rotation.x=.36
    const sheet=a.box(r/2,0,0,r,h,.027,gold)
    const rot=a.group(0,0,0)
    rot.add(sheet);g.add(rot,a.drum(0,0,0,.049,h+1.32,cream))
    a.animate(1,t=>rot.rotation.y=pi*2*t)
    const trail=a.ring(0,h/2,0,r,cream,0,'旋转一周的轨迹')
    g.add(trail);trail.rotation.x=pi/2
    a.actions.push(s=>trail.visible=s>0)
    const solid=a.drum(0,0,0,r,h,i?green:sky)
    g.add(solid)
    a.animate(2,t=>{solid.scale.setScalar(t);sheet.scale.x=1-t})
    a.label(i?'短边为轴':'长边为轴',[x,-1.31],2,.45)
  }
  result(a,'转轴是高    另一边是半径')
}
function hat(a:Stage,n:number){
  const r=1.13,h=n*.115
  const side=a.solid(new a.T.CylinderGeometry(r,r,h,60,1,true),sky,[0,.16,0],0,'帽身')
  const lid=a.drum(0,.16+h/2,0,r,.1,gold,1,'帽顶')
  a.move(lid,1,[0,.16+h/2+.43])
  const edge=a.ring(0,.16-h/2,0,r,cream,2,'开口')
  for(const m of [side,lid,edge])a.animate(2,t=>m.rotation.x=(m===edge?pi/2:0)-t*.51)
  a.animate(2,t=>{
    side.position.y=.16
    lid.position.set(0,.16+(h/2+.43)*Math.cos(.51*t),-(h/2+.43)*Math.sin(.51*t))
    edge.position.set(0,.16-h/2*Math.cos(.51*t),h/2*Math.sin(.51*t))
  })
  result(a,'2π × 10 × '+n+' + 100π = '+(20*n+100)+'π cm²')
}
function cut(a:Stage,n:number){
  const r=1.96,d=pi/n,w=2*r*Math.sin(d/2)
  const g=a.group(0,.42,0,0,'等高扇形柱')
  g.rotation.set(-.52,.15,0)
  const shape=new a.T.Shape()
  shape.moveTo(0,0);shape.lineTo(r*Math.cos(d/2),-r*Math.sin(d/2))
  shape.absarc(0,0,r,-d/2,d,false);shape.closePath()
  for(const i of range(2*n)){
    const m=a.solid(new a.T.ExtrudeGeometry(shape,{depth:1.62,bevelEnabled:false}),i%2?green:sky,[0,0,-.81],0)
    g.add(m)
    a.animate(1,t=>{
      m.rotation.z=i*d*(1-t)+(i%2?-1:1)*pi*t/2
      m.position.set((i-n+.5)*w*t/2,(i%2?1:-1)*r*Math.cos(d/2)*t/2,-.81+Math.sin(pi*t)*(i%2?1:-1))
    })
  }
  segment(a,-3.01,3.01,-1.32,2,gold,'半周长')
  a.rod([3.54,-.91,0],[3.54,.67,0],.058,cream,2,'原高不变')
  result(a,'V = πr × r × h = πr²h')
}
function capacity(a:Stage,n:number){
  const g=a.group(0,.23,0,0,'内径八厘米')
  g.rotation.x=.39
  for(const d of [-1,1]){
    const rim=a.ring(0,d*1.44,0,1.23,cream,0,'杯口或杯底')
    rim.rotation.x=pi/2;g.add(rim)
    g.add(a.rod([1.23*d,-1.44,0],[1.23*d,1.44,0],.043,cream))
  }
  const liquid=a.drum(0,0,0,1.21,1,sky)
  g.add(liquid)
  const h=Math.min(2.88,2.88*n/(16*3.14*10))
  a.animate(1,t=>{liquid.scale.y=t*h;liquid.position.y=-1.44+t*h/2})
  for(const d of [-1,1])a.move(a.ball(1.61*d,1.72,.21,.119,n>502?sky:gold,2,n>502?'超出容量':'未超出'),2,[d*1.81,n>502?-1.17:1.72])
  result(a,'容积 ≈ 502.4 cm³ = 502.4 mL')
}
function sphere(a:Stage){
  const g=a.group(0,.43,0,0,'高和直径相等的圆柱')
  g.rotation.x=.39
  for(const d of [-1,1]){
    const rim=a.ring(0,1.44*d,0,1.44,cream,0)
    rim.rotation.x=pi/2;g.add(rim)
    g.add(a.rod([d*1.44,-1.44,0],[d*1.44,1.44,0],.04,sky))
  }
  const b=a.ball(-3.21,0,0,1.44,gold)
  g.add(b);a.move(b,1,[0,0])
  for(const i of range(3))a.drum(3.22,-.67+i*.91,0,.69,.86,i<2?green:blue,2,'圆柱体积的三分之一').rotation.x=.21
  result(a,'球的体积 : 圆柱的体积 = 2 : 3')
}
function height(a:Stage){
  a.solid(new a.T.ConeGeometry(1.46,2.87,44),sky,[0,.31,0],0,'圆锥')
  a.box(0,-1.21,0,6.45,.15,2.87,blue,0,'水平面')
  a.move(a.box(0,2.55,0,6.45,.16,1.31,gold,1,'水平板'),1,[0,1.83])
  for(const i of range(7))a.box(2.54,-1.12+.477*i,.29,.38,.042,.14,cream,2,'等距刻度')
  a.rod([2.49,-1.12,.12],[2.49,1.74,.12],.071,green,2,'垂直距离')
  result(a,'平板到底面的垂直距离就是高')
}
function unwrap(a:Stage,n:number){
  const k=2/n,r=1.18,l=r/k,h=Math.sqrt(l*l-r*r),scale=2.53/l
  const g=a.group(0,1.57,0,0,'沿母线展开')
  const unit=new a.T.Vector3(0,1,0)
  for(const i of range(65)){
    const u=2*pi*(i/64-.5)
    const line=a.drum(0,0,0,.057,l*scale,i%8?sky:gold)
    g.add(line)
    a.animate(1,t=>{
      const angle=k+(1-k)*t
      const alpha=u*k/angle
      const theta=Math.asin(angle)
      const end=new a.T.Vector3(Math.sin(theta)*Math.sin(alpha),-Math.cos(theta),Math.sin(theta)*Math.cos(alpha))
      end.applyAxisAngle(new a.T.Vector3(1,0,0),t*pi/2)
      line.position.copy(end).multiplyScalar(l*scale/2)
      line.quaternion.setFromUnitVectors(unit,end)
    })
  }
  a.animate(1,t=>g.rotation.x=.31*(1-t))
  const perimeter=a.ring(0,1.57-h*scale,0,r*scale,gold,0,'底面圆周')
  perimeter.rotation.x=pi/2+.31
  a.actions.push(s=>perimeter.visible=s===0)
  const arc=a.solid(new a.T.TorusGeometry(l*scale,.06,8,75,2*pi*k),gold,[0,1.57,.09],2,'弧长等于底面周长')
  arc.rotation.z=-pi/2-pi*k
  result(a,'圆心角 = 360° × 2/'+n+' ≈ '+ +(360*k).toFixed(2)+'°')
}
function surface(a:Stage,full:boolean){
  const sector=a.solid(new a.T.CircleGeometry(2.43,64,0,pi),sky,[-1.21,1.52,0],0,'半径为母线长的扇形')
  sector.rotation.z=pi
  const border=a.solid(new a.T.TorusGeometry(2.43,.057,8,64,pi),gold,[-1.21,1.52,.21],1,'底面周长')
  border.rotation.z=pi
  a.rod([-1.21,1.52,.13],[1.22,1.52,.13],.056,cream,1,'母线')
  if(full)a.drum(2.96,.36,0,1.215,.12,green,2,'底面').rotation.x=pi/2
  else a.ring(2.96,.36,0,1.215,gold,2,'等长圆周')
  result(a,full?'S = πrl + πr² = πr(l+r)':'S侧 = 2πr × l ÷ 2 = πrl')
}
function tent(a:Stage){
  const wall=a.solid(new a.T.CylinderGeometry(1.69,1.69,1.83,48,1,true),sky,[0,-.41,0],0,'圆柱形围墙')
  wall.rotation.x=.21
  const top=a.solid(new a.T.ConeGeometry(1.69,1.28,48,1,true),gold,[0,2.16,0],1,'圆锥形顶')
  top.rotation.x=.21
  a.move(top,1,[0,1.11,.33])
  const join=a.ring(0,.49,.19,1.69,cream,2,'公共圆周不算底面')
  join.rotation.x=pi/2+.21
  result(a,'外部覆盖面积 = 2πrh + πrl')
}
function pile(a:Stage,n:number){
  const h=.53*n
  const body=a.solid(new a.T.ConeGeometry(1.89,h,48),gold,[0,-1.14+h/2*Math.cos(.31),-.37+h/2*Math.sin(.31)],0,'圆锥形沙堆')
  body.rotation.x=.31
  a.drum(0,-1.14,-.37,1.9,.06,green,1,'底面积十二平方米').rotation.x=.31
  for(const i of range(n))a.box(-3.57,-.9+i*.51,0,.54,.48,.51,red,2,'四立方米')
  result(a,'12 × '+n+' ÷ 3 = '+4*n+' m³')
}
export const volumeUpper:[string,Entry[]][]=[
  ['第三章',[
    ['长方形换一条边作轴会怎样','同一张纸 两个长方形完全相同，分别固定长边和短边。','旋转 保持转轴不动，让纸片旋转一整周。','比较 长边为轴得到高而细的圆柱，短边为轴得到矮而粗的圆柱。',axisChoice],
    adjust('开口的圆柱帽需要多少布',['帽高（厘米）',12,30,24],['侧面','帽顶','开口'],n=>({
      steps:['假设帽身半径十厘米，高'+n+'厘米。侧面积是'+20*n+'乘圆周率平方厘米。','帽顶再加一个底面积。','下方开口，不加下面的圆。不计接缝，需要'+(20*n+100)+'乘圆周率平方厘米。'],demo:a=>hat(a,n)
    })),
    adjust('把圆柱切拼成近似长方体',['半个底面的份数',4,20,10],['切开','重排','体积'],n=>({
      steps:['沿高把圆柱切成'+2*n+'块相同的扇形柱。','和推导圆面积一样，交错拼排，切得越细越接近长方体。','底面积不变，高不变，所以体积等于圆周率乘半径的平方再乘高。'],demo:a=>cut(a,n)
    })),
    adjust('杯子能装下多少毫升',['倒入量（毫升）',400,620,510],['内部尺寸','容积','比较'],n=>({
      steps:['杯内直径八厘米，深十厘米。算容积要用里面的尺寸。','圆周率取三点一四，容积约五百零二点四立方厘米，也就是五百零二点四毫升。','倒入'+n+'毫升，按这个近似值判断，'+(n>502?'会超过容量。':'能够装下。')],demo:a=>capacity(a,n)
    })),
    ['阅读 · 圆柱容球','条件 圆柱的高和底面直径相等。','放入 球的直径等于圆柱的高，恰好与上下两个底面和侧面相切。','体积 把这个圆柱的体积看作三份，球的体积就是其中两份。',sphere],
    ['用平板测量圆锥的高','摆正 圆锥底面水平放置。','平移 平板始终与底面平行，慢慢下降到刚接触顶点。','测量 在旁边测出两个平面间的垂直距离，不能沿斜面量。',height],
    adjust('圆锥侧面展开 · 弧长怎样确定圆心角',['母线长',4,9,6],['剪开','展开','圆心角'],n=>({
      steps:['底面半径是二，母线长为'+n+'。沿一条母线剪开侧面。','展开得到一个扇形，扇形半径等于母线长，弧长等于底面周长。','圆心角等于三百六十度乘二再除以'+n+'，约为'+ +(720/n).toFixed(2)+'度。'],demo:a=>unwrap(a,n)
    })),
    ['从弧长推导圆锥侧面积','扇形 半圆形的展开图只是一个例子。扇形的半径就是圆锥的母线长。','弧长 金色的弧和底面圆周长度相同。','计算 弧长乘母线长除以二，就是圆周率乘底面半径再乘母线长。',a=>surface(a,false)],
    ['圆锥表面积 · 别漏掉底面','侧面 先画展开的扇形。','计算 扇形面积等于圆周率乘底面半径再乘母线长。','底面 再加一个绿色圆的面积，才是完整的圆锥表面积。',a=>surface(a,true)],
    ['圆柱墙和圆锥顶 · 哪些面需要覆盖','围墙 假设围墙是圆柱的侧面，先求底面周长乘墙高。','屋顶 屋顶按圆锥的侧面计算，用圆周率乘半径再乘母线长。','合计 两部分的接合面在里面，地面也不覆盖，只加两个侧面积。',tent],
    adjust('已知底面积和高度估算沙堆体积',['高度（米）',1,6,3],['近似形状','底面积','体积'],n=>({
      steps:['把沙堆近似看作圆锥，高'+n+'米。','已知底面积是十二平方米，无需再求半径。','底面积乘高再除以三，体积大约是'+4*n+'立方米。'],demo:a=>pile(a,n)
    })),
  ]],
]
