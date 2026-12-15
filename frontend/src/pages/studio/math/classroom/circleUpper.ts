import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,green,gold,red,cream,blue,range,pi } from './stage.ts'

const rad=pi/180
function arc(a:Stage,x:number,y:number,r:number,d:number,s:number){
  return a.solid(new a.T.TorusGeometry(r,.061,10,84,d*rad),gold,[x,y,.13],s,'弧长')
}
function centers(a:Stage){
  for(const [i,x] of [-2.25,2.25].entries()){
    a.ring(x,.38,0,1.41,sky,0,'同样大小的圆')
    a.ball(x,.38,.12,.14,gold,0,'圆心')
    for(const j of range(6)){
      const g=a.group(x,.38,.12,1,'半径')
      g.add(a.rod([0,0,0],[1.41,0,0],.035,cream))
      a.animate(1,t=>g.rotation.z=j*pi/3*t)
    }
    if(i)a.ring(x,.38,.11,1.94,green,2,'半径改变')
  }
  result(a,'圆心决定位置    半径决定大小')
}
function mirror(a:Stage,d:number){
  const g=a.group(0,.29,0,0,'沿直径对折')
  g.rotation.z=d*rad
  for(const i of [0,1]){
    const m=a.solid(new a.T.CircleGeometry(1.97,64,i*pi,pi),i?sky:green,[0,0,0],0)
    g.add(m)
    if(i)a.animate(1,t=>m.rotation.x=-t*pi)
  }
  g.add(a.rod([-2.33,0,.08],[2.33,0,.08],.056,gold))
  a.ball(0,.29,.13,.14,cream,2,'圆心')
  result(a,'每条直径所在的直线都是对称轴')
}
function sector(a:Stage,n:number,fold:boolean){
  const y=.24
  const r=2.61,d=n*rad/2
  for(const i of [-1,1]){
    const part=a.solid(new a.T.CircleGeometry(r,54,i<0?-d:0,d),i<0?sky:green,[0,0,0],0)
    const g=a.group(-1.21,y,0,0,'半个扇形')
    g.add(part)
    if(fold&&i<0)a.animate(2,t=>part.rotation.x=-pi*t)
    a.rod([-1.21,y,.04],[-1.21+r*Math.cos(d),y+i*r*Math.sin(d),.04],.051,cream,0,'半径')
  }
  arc(a,-1.21,y,r,n,1).rotation.z=-d
  if(fold)segment(a,-1.21,1.74,y,1,gold,'对称轴').position.z=.19
  else arc(a,-1.21,y,.72,n,2).rotation.z=-d
  result(a,fold?'对称轴平分圆心角':'圆心角 '+n+'°    占全圆 '+n+'/360')
}
function wheel(a:Stage,square:boolean){
  const r=1.08
  const g=a.group(-3.17,.07,0,0,square?'正方形轮':'圆轮')
  if(square)g.add(a.box(0,0,0,2*r,2*r,.47,sky))
  else{
    const tire=a.drum(0,0,0,r,.39,blue)
    tire.rotation.x=pi/2;g.add(tire)
  }
  g.add(a.rod([0,-r,.26],[0,r,.26],.048,cream),a.rod([-r,0,.26],[r,0,.26],.048,cream))
  g.add(a.ball(0,0,.34,.159,gold),a.ball(0,-r,.34,.12,red))
  segment(a,-4.48,4.48,-1.08,0,cream,'平地')
  const pos=(t:number)=>{
    if(!square)return [-3.17+2*pi*r*t,.085,.22]
    const u=t*3,theta=(u-Math.floor(u))*pi/2
    return [-3.17+r*(2*Math.floor(u)+1-Math.cos(theta)+Math.sin(theta)),.085+r*(Math.sin(theta)+Math.cos(theta)-1),.22]
  }
  a.animate(1,t=>{g.position.fromArray(pos(t));g.rotation.z=-pi*t*(square?1.5:2)})
  a.path(range(73).map(i=>pos(i/72)),gold,2,.032,'轮轴的轨迹')
  result(a,square?'轮轴时高时低':'滚动一周    前进一个周长')
}
function ratio(a:Stage,n:number){
  const r=n*.21,x=-2.34
  a.ring(x,.39,0,r,green,0,'圆周')
  segment(a,x-r,x+r,.39,1,sky,'直径')
  for(const i of range(3))segment(a,.38,.38+2*r,1.42-i*.71,2,gold,'一段直径')
  segment(a,.38,.38+2*r*(pi-3),-.71,2,red,'还多一点')
  result(a,'C ÷ d = π ≈ 3.14')
}
function mileage(a:Stage,n:number){
  const r=7.42/(2*pi*n)
  const g=a.group(-3.71,r-.56,0,0,'直径六十厘米的示意轮')
  g.add(a.ring(0,0,0,r,sky,0,'',.036),a.rod([0,-r,0],[0,r,0],.033,cream),a.ball(0,-r,.1,.064,gold))
  a.animate(1,t=>{g.rotation.z=-t*n*2*pi;g.position.x=-3.71+7.42*t})
  for(const i of range(n))segment(a,-3.71+i*7.42/n,-3.71+(i+1)*7.42/n,-.56,2,i%2?sky:gold,'一圈')
  result(a,'0.6 × 3.14 × '+n+' = '+ +(1.884*n).toFixed(3)+' m')
}
function bend(a:Stage,n:number,straight:boolean){
  const x=-.64,y=.29,r=1.92
  a.ring(x,y,0,r,blue,0,'整圆',.024)
  for(const d of [0,n*rad])a.rod([x,y,0],[x+r*Math.cos(d),y+r*Math.sin(d),0],.04,cream,0,'半径')
  arc(a,x,y,r,n,1)
  if(straight){
    a.rod([x+r,y,0],[x+r,y-1.61,0],.084,green,2,'一段直管')
    const t=n*rad
    a.rod([x+r*Math.cos(t),y+r*Math.sin(t),0],[x+r*Math.cos(t)-1.61*Math.sin(t),y+r*Math.sin(t)+1.61*Math.cos(t),0],.084,green,2,'另一段直管')
    result(a,'展直长度 = 直线段总长 + 弧长')
  }else{
    arc(a,x,y,.68,n,2)
    result(a,'l = '+n+'/360 × 2πr')
  }
}
function grid(a:Stage,n:number){
  const r=1.89,k=r/n
  a.ring(0,.36,0,r,cream,0,'圆周')
  let count=0
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    if(Math.hypot(i+.5,j+.5)>n)continue
    count++
    const first=i>=0&&j>=0
    a.box((i+.5)*k,.36+(j+.5)*k,0,k*.93,k*.93,.16,first?gold:blue,first?1:2,'中心在圆内的方格')
  }
  result(a,'数格估计    S ≈ '+(count/n/n).toFixed(3)+' r²')
}
function rearrange(a:Stage,n:number){
  const r=1.87,d=pi/n,w=2*r*Math.sin(d/2)
  for(const i of range(2*n)){
    const initial=i*d
    const m=a.solid(new a.T.CircleGeometry(r,28,-d/2,d),i%2?green:sky,[0,.39,0],0,'等分扇形')
    const to=i%2?-pi/2:pi/2
    a.animate(1,t=>{
      m.position.set((i-n+.5)*w*t/2,.39+(i%2?1:-1)*r*Math.cos(d/2)*t/2,Math.sin(t*pi)*(i%2?.56:-.49))
      m.rotation.z=initial+(to-initial)*t
    })
  }
  segment(a,-n*w/2,n*w/2,-.96,2,gold,'近似半周长')
  a.rod([3.54,-.54,0],[3.54,1.32,0],.053,cream,2,'近似半径')
  result(a,'S = πr × r = πr²')
}
function wind(a:Stage,n:number){
  const g=a.group(0,.48,.22,0,'叶轮')
  const r=.22*n
  a.drum(0,-.64,0,.12,2.24,cream,0,'支架')
  for(const i of range(3)){
    const b=a.solid(new a.T.ConeGeometry(.14,r,16),sky,[r/2*Math.cos(i*2*pi/3),r/2*Math.sin(i*2*pi/3),0],0)
    b.rotation.z=i*2*pi/3-pi/2;g.add(b)
  }
  g.add(a.ball(0,0,0,.22,gold))
  a.animate(1,t=>g.rotation.z=pi*2*t)
  a.ring(0,.48,0,r,green,1,'叶尖轨迹')
  a.drum(0,.48,-.2,r,.06,blue,2,'扫风面积').rotation.x=pi/2
  result(a,'S = π × '+n+'² = '+n*n+'π m²')
}
function area(a:Stage,n:number,byArc:boolean){
  const r=2.04
  a.ring(0,.39,0,r,sky,0,'半径三米的圆')
  const theta=n*rad
  const m=a.solid(new a.T.CircleGeometry(r,64,0,theta),green,[0,.39,0],1,'扇形')
  a.animate(1,t=>m.rotation.z=(1-t)*pi)
  arc(a,0,.39,r,n,2)
  a.rod([0,.39,.24],[r,.39,.24],.044,cream,2,'三米')
  result(a,byArc?'l = '+n/60+'π    S = l × 3 ÷ 2 = '+n/40+'π':'S = '+n+'/360 × 9π = '+n/40+'π')
}
function ring(a:Stage,n:number){
  const r=n*.39
  const hole=a.drum(0,.39,.18,r,.12,gold,0,'内圆')
  hole.rotation.x=pi/2
  a.solid(new a.T.RingGeometry(r,1.95,72),green,[0,.39,0],0,'圆环')
  a.move(hole,1,[3.27,.39,1.12],.45)
  for(const v of [r,1.95])a.ring(0,.39,.13,v,cream,2,'边界')
  result(a,'S = π × (5² − '+n+'²) = '+(25-n*n)+'π')
}
function coin(a:Stage){
  const shape=new a.T.Shape()
  shape.absarc(0,0,1.99,0,2*pi,false)
  const hole=new a.T.Path()
  hole.moveTo(-.6,-.6);hole.lineTo(-.6,.6);hole.lineTo(.6,.6);hole.lineTo(.6,-.6);hole.closePath()
  shape.holes.push(hole)
  const m=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.21,bevelEnabled:false}),gold,[0,.37,0],0,'圆形方孔钱')
  a.animate(0,t=>m.rotation.y=(1-t)*pi)
  a.move(a.box(0,.37,.09,1.19,1.19,.22,red,1,'方孔'),1,[3.33,.37,.33])
  a.ring(0,.37,.26,1.99,cream,2,'外圆')
  result(a,'圆形方孔面积 = πr² − a²')
}
function polygon(a:Stage,n:number){
  const r=1.91
  a.ring(0,.34,0,r,cream,0,'圆周')
  for(const d of [1,1/Math.cos(pi/n)]){
    const f=(j:number)=>[d*r*Math.cos((2*j+(d>1?1:0))*pi/n),.34+d*r*Math.sin((2*j+(d>1?1:0))*pi/n),0]
    for(const i of range(n))a.rod(f(i),f(i+1),.028,d>1?gold:sky,d>1?2:1,'正'+n+'边形')
  }
  result(a,(n*Math.sin(pi/n)).toFixed(4)+' < π < '+(n*Math.tan(pi/n)).toFixed(4))
}
export const circleUpper:[string,Entry[]][]=[
  ['第二章',[
    ['等圆 · 圆心与半径各决定什么','位置 两个圆的圆心不同，位置就不同。','比较 同一圆内半径都相等，两个等圆的半径也相等。','变化 右边另画一个同心圆。增大半径，位置不变，大小变了。',centers],
    adjust('沿不同的直径对折圆',['折线角度',0,170,35],['直径','对折','对称轴'],n=>({
      steps:['选择一条与水平方向成'+n+'度角的直径。','把一边沿直径翻到另一边，两半完全重合。','改变方向仍然成立。通过圆心的直线有无数条。'],demo:a=>mirror(a,n)
    })),
    adjust('同圆中扇形和圆心角的关系',['圆心角',30,120,84],['边界','圆弧','大小'],n=>({
      steps:['两条半径和它们之间的一段圆弧围成一个扇形。','金色曲线就是弧。','这里的圆心角为'+n+'度。保持半径不变，增大圆心角，扇形也变大。'],demo:a=>sector(a,n,false)
    })),
    ['扇形的对称轴怎样找','两边 先看扇形的两条半径。','平分 把圆心角平分，画出平分线所在的直线。','折叠 沿这条直线翻折，两半重合，弧的两个端点也重合。',a=>sector(a,86,true)],
    ['圆轮为什么能让车轴保持同一高度','圆心 轮轴安在圆心，圆心到轮缘各点的距离相同。','滚动 看红点从接触地面到再次接触地面。','轨迹 平地上圆心离地高度等于半径，轨迹是一条水平线。',a=>wheel(a,false)],
    ['换成正方形轮 · 顶点和边轮流着地','起始 边贴地时，轮轴离地等于边长的一半。','翻动 绕顶点转动，轮轴先升高后降低。','比较 轮轴到顶点比到边的中点远，所以轨迹上下起伏。',a=>wheel(a,true)],
    adjust('周长总是直径的几倍',['直径',4,9,7],['圆周','直径','比较'],n=>({
      steps:['量一量这个圆一周的长度。','它的直径是'+n+'个单位。','右边按直径分段，三段后还多一点。圆周长除以直径等于圆周率。'],demo:a=>ratio(a,n)
    })),
    adjust('记录转数计算行驶里程',['转数',1,6,3],['车轮','转数','路程'],n=>({
      steps:['车轮直径零点六米，假设没有打滑。','轮子转'+n+'圈，图上每段代表一个周长。','圆周率取三点一四，路程约'+ +(n*1.884).toFixed(3)+'米。'],demo:a=>mileage(a,n)
    })),
    adjust('弧长占整圆周长的几分之几',['圆心角',20,330,120],['圆','弧','比例'],n=>({
      steps:['先找完整的圆周。','取圆心角为'+n+'度的弧。','用圆心角除以三百六十度，再乘整个圆的周长，就是弧长。'],demo:a=>bend(a,n,false)
    })),
    ['弯管展直 · 别漏算两端的直管','取中线 把弯曲部分的中心线看成圆弧。','计算弧长 九十度的弧长是四分之一个圆周长。','相加 把两端绿色直管长度也加上，得到总长度。',a=>bend(a,90,true)],
    adjust('用方格估计圆面积',['半径格数',3,10,6],['圆面','计数','估计'],n=>({
      steps:['用'+n+'个小格的边长作为半径。','先数右上角四分之一圆内的格子，这里按格心是否在圆内判断。','用计数乘四估计圆面积。改变格子的粗细，边界附近仍会带来误差。'],demo:a=>grid(a,n)
    })),
    adjust('剪拼圆面 · 长方形的长和宽从哪里来',['半圆等分数',4,24,12],['等分','交错拼接','推导'],n=>({
      steps:['把圆切成'+2*n+'个相同扇形。','一上一下交错排列。切得越细，拼成的图形越接近长方形。','长接近圆周长的一半，宽接近半径。圆面积等于圆周率乘半径的平方。'],demo:a=>rearrange(a,n)
    })),
    adjust('叶轮扫过的面积',['旋转半径（米）',3,9,7],['叶片','旋转','圆面'],n=>({
      steps:['从轮轴中心到叶尖的距离为'+n+'米。','转一周，叶尖描出一个圆。','扫风面积是整个圆的面积，等于'+n*n+'乘圆周率平方米。'],demo:a=>wind(a,n)
    })),
    adjust('扇形面积 · 先求全圆再按角度取份',['圆心角',30,330,120],['全圆','取份','计算'],n=>({
      steps:['半径三米，整圆面积是九乘圆周率平方米。','圆心角为'+n+'度，按它占周角的比例取份。','扇形面积是'+n/40+'乘圆周率平方米。'],demo:a=>area(a,n,false)
    })),
    ['已知弧长和半径求扇形面积','半径 选半径三米的圆。','扇形 取六十度，弧长是整个圆周长的六分之一，也就是圆周率米。','公式 弧长和面积取的是同一比例，所以扇形面积等于弧长乘半径再除以二。',a=>area(a,60,true)],
    adjust('圆环面积要减去哪个圆',['内半径',1,3,2],['同心圆','移出','相减'],n=>({
      steps:['外圆半径五，内圆半径'+n+'。','移出中间的小圆，留下绿色圆环。','先分别算半径的平方，相减后再乘圆周率。结果是'+(25-n*n)+'乘圆周率。'],demo:a=>ring(a,n)
    })),
    ['圆形方孔钱的正面面积','外形 外边界是圆，内边界是正方形。','补形 给方孔补上正方形，再把它移出来。','求差 从完整的圆面积中扣掉方孔面积，注意用方孔边长的平方。',coin],
    adjust('数学史 · 用内接与外切多边形估计圆周率',['边数',5,36,8],['同一个圆','内接','外切'],n=>({
      steps:['用两个正多边形从内外接近同一个圆。','内接正'+n+'边形的周长小于圆周长。','外切正多边形的周长更大。分别除以直径，看看增加边数时两个近似值怎样靠近。'],demo:a=>polygon(a,n)
    })),
  ]],
]
