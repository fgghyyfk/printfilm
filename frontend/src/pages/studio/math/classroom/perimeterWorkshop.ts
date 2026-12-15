import type { Entry } from './books.ts'
import { type Stage,adjust,segment,result } from './mathLab.ts'
import { range,sky,green,gold,red,cream,blue,wood,pi } from './stage.ts'

function divider(a:Stage,n:number){
  const radius=.36*n
  const g=a.group(0,.17,.14,0,'圆规')
  g.add(a.rod([0,0,0],[radius/2,0,1.84],.069,cream),
    a.rod([radius,0,0],[radius/2,0,1.84],.084,gold),
    a.ball(radius/2,0,1.84,.17,red),a.ball(0,0,0,.11,cream))
  segment(a,0,radius,.17,0,sky,'两脚的距离')
  const curve=new a.T.CatmullRomCurve3(range(64).map(i=>new a.T.Vector3(radius*Math.cos(i*pi/32),radius*Math.sin(i*pi/32),0)),true)
  const geo=new a.T.TubeGeometry(curve,128,.049,8,true)
  a.solid(geo,green,[0,.17,0],1,'笔尖走过的圆周')
  a.animate(1,t=>{
    g.rotation.z=t*2*pi
    geo.setDrawRange(0,Math.floor(128*t)*8*6)
  })
  a.rod([-radius,.17,.1],[radius,.17,.1],.034,cream,2,'直径')
  result(a,'r = '+n+' cm     d = '+2*n+' cm')
}
function caliper(a:Stage,n:number){
  const r=n*.23
  a.drum(0,.47,0,r,.34,sky,0,'未标中心的圆片').rotation.x=pi/2
  for(const d of [-1,1]){
    const jaw=a.box(d*3.49,.45,0,.142,4.04,.51,cream,0,'平行直尺')
    a.move(jaw,1,[d*(r+.071),.45])
  }
  segment(a,-r,r,-1.67,2,gold,'平行边的距离')
  for(const i of range(n+1))a.box(-r+.46*i,-1.67,.16,.037,.41,.18,green,2,'一厘米刻度')
  result(a,'两平行尺的内侧距离 = '+n+' cm')
}
function choice(a:Stage){
  for(const [i,v] of [0,.76].entries()){
    const x=(i?1:-1)*2.17
    const g=a.group(x,.37,0,0,i?'再找顶点 · 顶点偏离圆心':'答对了 · 顶点就在圆心')
    g.add(a.ring(0,0,0,1.57,sky),a.ball(0,0,0,.104,cream))
    for(const d of [-1,1])g.add(a.rod([v,0,.15],[-1.11,d*1.11,.15],.071,gold))
    a.ring(x+v,.37,.32,.22,red,1,'角的顶点')
    a.label(i?'乙':'甲',[x,-1.57],0,.46)
  }
  a.ring(-2.17,.37,.31,1.77,green,2,'圆心角')
  result(a,'甲的顶点与圆心重合')
}
function symmetry(a:Stage){
  a.rod([0,-1.6,-.16],[0,2.27,-.16],.04,cream,0,'对称轴')
  const points=[[-2.98,.49],[-1.47,1.96],[-.89,-1.17]]
  for(const [i,[x,y]] of points.entries()){
    a.ball(x,y,.13,.14,sky,0,'原图顶点 '+(i+1))
    a.move(a.ball(x,y,.26,.14,gold,1,'对称点 '+(i+1)),1,[-x,y],.3)
    a.rod([x,y,0],[-x,y,0],.023,green,1,'垂直且平分')
    for(const d of [-1,1]){
      const [u,v]=points[(i+1)%3]
      a.rod([x*d,y,.14],[u*d,v,.14],.062,d>0?sky:gold,d>0?0:2,'对应边')
    }
  }
  result(a,'一一对应    两点到轴的距离相同')
}
function packed(a:Stage,n:number){
  const d=7.68/n
  for(const i of range(n))a.ring(-3.84+(i+.5)*d,.29,0,d/2,sky,0,'直径相等的圆')
  for(const s of [-1,1]){
    segment(a,-3.84,3.84,.29+s*d/2,1,cream,'长十二厘米')
    a.rod([3.84*s,.29-d/2,0],[3.84*s,.29+d/2,0],.063,gold,2,'宽等于直径')
  }
  for(const i of range(n))segment(a,-3.84+i*d,-3.84+(i+1)*d,.29,1,i%2?green:gold,'一条直径')
  result(a,'d = 12 ÷ '+n+' = '+12/n+' cm')
}
function lid(a:Stage){
  const g=a.group(0,.21,0,0,'圆形井口')
  g.rotation.x=-.73
  g.add(a.solid(new a.T.RingGeometry(1.63,2.62,64),blue,[0,0,0],0))
  const pivot=a.group(0,0,1.96)
  const tilt=a.group(0,0,0)
  const cover=a.drum(0,0,0,1.87,.19,sky)
  cover.rotation.x=pi/2
  const bar=a.rod([0,-1.87,.16],[0,1.87,.16],.073,gold)
  tilt.add(cover);pivot.add(tilt,bar);g.add(pivot)
  a.animate(1,t=>tilt.rotation.y=-1.16*t)
  a.animate(2,t=>pivot.rotation.z=pi/2*t)
  result(a,'盖的直径比圆形开口的直径大')
}
function walk(a:Stage,n:number){
  a.ring(0,.36,0,1.95,sky,0,'圆亭边缘')
  segment(a,-1.95,1.95,.36,0,gold,'经过圆心')
  for(const i of range(n))a.move(a.ball(-1.95,.36,.23,.094,cream,1,'第'+(i+1)+'步'),1,[-1.95+3.9*(i+1)/n,.36],.21)
  const end=a.ball(1.95,.36,.14,.18,green,2,'一周')
  a.animate(2,t=>end.position.set(1.95*Math.cos(2*pi*t),.36+1.95*Math.sin(2*pi*t),.14))
  result(a,'C ≈ '+n+' × 0.5 × 3.14 = '+ +(1.57*n).toFixed(2)+' m')
}
function rope(a:Stage,n:number){
  const g=a.group(-2.23,.34,0,0,'圆柱形木桩')
  g.rotation.x=.41
  g.add(a.drum(0,0,0,1.16,2.7,wood))
  const rope=a.ring(0,0,0,1.22,gold)
  g.add(rope);rope.rotation.x=pi/2
  for(const i of range(2))a.rod([.48,1.26-i*1.57,0],[3.91,1.26-i*1.57,0],.049,i?sky:gold,1,'周长示意')
  a.label((3.14*n).toFixed(2)+' m',[2.15,1.92],1,.48)
  a.rod([-3.39,1.6,.61],[-1.07,1.6,.61],.071,cream,2,'直径')
  a.label('÷ 3.14',[2.11,.45],2,.47)
  result(a,'d ≈ '+(3.14*n).toFixed(2)+' ÷ 3.14 = '+n+' m')
}
function minute(a:Stage,n:number){
  const y=.31,r=1.92
  a.ring(0,y,0,r,blue,0,'钟面')
  for(const i of range(12))a.ball(r*Math.sin(i*pi/6),y+r*Math.cos(i*pi/6),.07,.083,cream,0,'五分钟')
  const arm=a.group(0,y,.17,0,'分针长十二厘米')
  arm.add(a.rod([0,0,0],[0,r,0],.067,gold),a.ball(0,r,0,.137,green))
  const theta=2*pi*n/60
  a.animate(1,t=>arm.rotation.z=-t*theta)
  const arc=a.solid(new a.T.TorusGeometry(r,.071,12,72,theta),sky,[0,y,.08],2,'针尖走过的弧')
  arc.rotation.z=pi/2-theta
  result(a,'l = '+n+'/60 × 24π = '+2*n/5+'π cm')
}
function radius(a:Stage,n:number){
  const angle=pi/n
  a.ring(0,.32,0,1.94,blue,0,'完整圆周')
  for(const j of range(n)){
    const edge=a.solid(new a.T.TorusGeometry(1.94,.073,10,46,2*angle),j?sky:gold,[0,.32,.09],j?1:0,'已知弧长')
    edge.rotation.z=j*2*angle
    a.ball(1.94*Math.cos(2*angle*j),.32+1.94*Math.sin(2*angle*j),.22,.11,cream,1,'等分点')
  }
  segment(a,0,1.94,.32,2,green,'半径')
  result(a,'r = 2π × '+n+' ÷ (2π) = '+n)
}
function belt(a:Stage,n:number){
  const d=.56*n,r=1.12,y=.37
  for(const side of [-1,1]){
    const g=a.group(d/2*side,y,0,0,'等大的传送轮')
    g.add(a.ring(0,0,0,r,sky),a.ball(0,0,0,.14,cream))
    for(const j of range(6))g.add(a.rod([0,0,0],[r*Math.cos(j*pi/3),r*Math.sin(j*pi/3),0],.037,blue))
    a.animate(1,t=>g.rotation.z=-pi*t)
    segment(a,-d/2,d/2,y+side*r,1,gold,'直段')
    const m=a.solid(new a.T.TorusGeometry(r,.089,12,54,pi),green,[d/2*side,y,0],2,'半圆弧')
    m.rotation.z=-pi/2*side
  }
  result(a,'L = 2 × '+n+' + 2π × 2')
}
function equator(a:Stage){
  const g=a.group(-1.98,.34,0,0,'球体模型')
  g.rotation.x=.41
  g.add(a.ball(0,0,0,1.83,blue))
  for(const i of range(6)){
    const circle=a.ring(0,0,0,1.84,sky,0,'',.018)
    circle.rotation.y=pi*i/6
    g.add(circle)
  }
  const eq=a.ring(0,0,0,1.86,gold)
  eq.rotation.x=pi/2;g.add(eq)
  a.animate(0,t=>g.rotation.y=t*pi/3)
  for(const i of range(7))a.rod([.78,-.93,0],[.78+2.93*Math.cos(i*pi/18),-.93+2.93*Math.sin(i*pi/18),0],.027,cream,1,'角度等分示意')
  const m=a.solid(new a.T.TorusGeometry(2.93,.077,8,30,pi/18),gold,[.78,-.93,0],2,'放大示意')
  m.rotation.z=pi/9
  a.label('1° = 60′',[2.16,1.71],2,.52)
  result(a,'一角分的弧长 = 2πr ÷ 21600')
}
function bundle(a:Stage,n:number){
  const g=a.group(0,.3,0,0,'一排圆管')
  g.rotation.x=-.29
  const r=3.86/n,x=3.86-r
  for(const i of range(n)){
    const p=a.solid(new a.T.CylinderGeometry(r,r,2.37,48,1,true),sky,[-x+2*i*r,0,0],0)
    p.rotation.x=pi/2
    const q=a.ring(-x+2*i*r,0,1.18,r,blue)
    g.add(p,q)
  }
  for(const d of [-1,1]){
    a.rod([-x,-d*r,0],[x,-d*r,0],.078,gold,1,'直段')
    const m=a.solid(new a.T.TorusGeometry(r,.087,10,36,pi),green,[d*x,0,0],2,'端部半圆')
    m.rotation.z=-d*pi/2
  }
  result(a,'L = '+2*(n-1)+'d + πd')
}
function semicircles(a:Stage,n:number){
  segment(a,-3.72,3.72,-1.36,0,cream,'总直径')
  a.solid(new a.T.TorusGeometry(3.72,.063,10,80,pi),sky,[0,-1.36,0],0,'大半圆弧')
  const r=3.72/n
  for(const i of range(n)){
    const arc=a.solid(new a.T.TorusGeometry(r,.057,10,44,pi),i%2?green:gold,[-3.72+r*(2*i+1),-1.36,0],1,'小半圆弧')
    a.animate(1,t=>arc.rotation.x=(1-t)*pi/2)
    a.ball(-3.72+2*i*r,-1.36,.13,.111,cream,2,'分界点')
  }
  result(a,'Σ 小弧长 = π × 总直径 ÷ 2')
}
export const perimeterWorkshop:[string,Entry[]][]=[
  ['第二章',[
    adjust('圆规画圆 · 两脚张开多远',['半径（厘米）',2,5,4],['定点','画弧','检查'],n=>({
      steps:['固定针尖，把笔尖到针尖的距离调到'+n+'厘米。','保持张口不变，绕针尖转一周。','经过圆心量直径，应该是'+2*n+'厘米。'],demo:a=>divider(a,n)
    })),
    adjust('没有标圆心的圆片怎样量直径',['圆片直径（厘米）',3,8,6],['圆片','夹住','读数'],n=>({
      steps:['圆片上没有标出圆心，随便找两个点量不一定准确。','让两把平行直尺从两面刚好贴住圆片。','量两尺内侧的垂直距离，得到直径'+n+'厘米。'],demo:a=>caliper(a,n)
    })),
    ['关于竖直轴补全图案','顶点 先观察左边三个点各在什么高度。','对称点 横着量出它们离竖直轴的距离，在右侧同高处标出等距离的点。','连接 按原图顺序连接新点，得到另一半。可以沿轴翻折检查。',symmetry],
    ['点选辨认 · 哪一个是圆心角','选一选 左右两个圆中的角都由两条线段画出。请点出圆心角。','找顶点 白点是圆心，红圈标出角的顶点。','条件 顶点必须在圆心，所以只有左边甲图中的角是圆心角。',choice],
    adjust('等圆排成一行 · 从总长求直径',['圆的个数',2,4,3],['排列','长度','宽度'],n=>({
      steps:['长方形里紧挨着放了'+n+'个相同的圆，两端刚好碰到边。','长十二厘米，等于'+n+'个直径。','宽恰好是一个直径，长十二除以'+n+'等于'+12/n+'厘米。'],demo:a=>packed(a,n)
    })),
    ['圆盖倾斜后为什么仍比圆口宽','尺寸 圆形开口略小于上面的圆盖。','倾斜 将圆盖倾斜，沿转轴方向的直径仍然不变。','换向 无论换到哪个方向，圆盖的直径都相等。通过盖中心的这条直径比开口宽。',lid],
    adjust('用步测直径估计圆亭周长',['直径步数',5,14,10],['路线','步长','估算'],n=>({
      steps:['沿经过圆心的直线，从一侧走到另一侧。','走了'+n+'步，每步约半米，直径约为'+n/2+'米。','用直径乘三点一四，周长约为'+ +(n*1.57).toFixed(2)+'米。'],demo:a=>walk(a,n)
    })),
    adjust('绕一圈测周长再反求直径',['目标直径（米）',1,4,2],['测量','展平','反推'],n=>({
      steps:['让软尺绕圆柱一圈，保持与底面平行。','得到周长约'+ +(3.14*n).toFixed(2)+'米。','圆周率取三点一四，用周长除以圆周率，直径约为'+n+'米。'],demo:a=>rope(a,n)
    })),
    adjust('分针尖走过的路程是弧长',['经过分钟数',5,60,20],['半径','转过','路程'],n=>({
      steps:['分针长十二厘米，一周六十分钟。','经过'+n+'分钟，转过'+6*n+'度。','针尖走的是圆弧，长度为'+2*n/5+'乘圆周率厘米。'],demo:a=>minute(a,n)
    })),
    adjust('已知弧长和圆心角反求半径',['等分数',2,6,4],['已知','还原圆周','求半径'],n=>({
      steps:['一条长为二倍圆周率的弧，对应'+360/n+'度的圆心角。','整圆由'+n+'段这样的弧组成，周长是'+2*n+'倍圆周率。','除以二倍圆周率，半径就是'+n+'。'],demo:a=>radius(a,n)
    })),
    adjust('等大传送轮外的带子有多长',['圆心距离（米）',5,10,8],['轮子','直线段','曲线段'],n=>({
      steps:['两个轮子半径均为二米，圆心相距'+n+'米。','两段直带长度相等，一共'+2*n+'米。','两段半圆弧刚好拼成一圈，所以还要加四倍圆周率米。'],demo:a=>belt(a,n)
    })),
    ['一角分对应赤道的几分之几','简化 用球体作地球模型，金色圆表示赤道。','换算 右边放大示意角度的等分。一度有六十分，整周共有两万一千六百分。','弧长 因此一角分对应的弧长，是赤道周长除以两万一千六百。',equator],
    adjust('并排捆扎圆管 · 从端面看绳长',['管数',2,6,4],['端面','平直部分','弯曲部分'],n=>({
      steps:['从端面看，'+n+'根直径相同的圆管并排相切。忽略绳结。','上下两段直线各跨'+(n-1)+'个直径。','两端各绕半个圆，合并后加上一个圆周长。'],demo:a=>bundle(a,n)
    })),
    adjust('多个小半圆的弧长之和与大半圆比较',['等分段数',2,8,4],['大圆弧','小圆弧','相加'],n=>({
      steps:['半圆弧长等于直径乘圆周率再除以二。','把大半圆的直径分成'+n+'段，每段作一个小半圆。','所有小直径相加恰好等于大直径，所以弧长相加也相等。'],demo:a=>semicircles(a,n)
    })),
  ]],
]
