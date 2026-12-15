import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {tan,atan}=Math
export function tangentBoard(a:Stage,N=1,h=4,w=1,p=0,A=1,b=0){
  const span=pi/w,edge=atan(h/Math.abs(A))/w
  const g=plot(a,[-(N+.5)*span-p,(N+.5)*span-p,b-h-.5,b+h+.5])
  const f=(x:number)=>b+A*tan(w*(x+p))
  for(let j=-N;j<=N+1;j++){
    const x=(j-.5)*span-p
    for(const i of range(9))a.box(g.X(x),-.96+i*.352,0,.027,.19,.044,red,0,'渐近线，不属于图象')
  }
  function branch(j:number,s:number,c=sky){
    const x=j*span-p
    g.curve(f,x-edge,x+edge,s,c)
  }
  return {g,f,edge,span,branch}
}
function tangentScale(a:Stage,t:number){
  const u=-2.78,v=-.83,radius=1.08,x=u+radius,y=v+radius*tan(t)
  a.ring(u,v,0,radius,sky,0,'单位圆')
  a.rod([u,v,0],[x,v,0],.043,cream,0,'水平距离为一')
  a.rod([x,-1.76,.04],[x,2.14,.04],.023,cream,0,'右端切线')
  a.rod([u,v,.1],[x,y,.1],.039,gold,1,'终边延长线')
  if(t)a.rod([x,v,.14],[x,y,.14],.056,green,1,'切线上的正切线段')
  a.ball(x,y,.23,.116,gold,1,'切点上方的交点')
  return {u,v,x,y,radius}
}
export const tangentLabA:Entry[]=[
  adjust('正切的最小正周期 · 为什么只需半圈',['附加半圈数',-4,4,1],['斜率','对径','周期'],n=>({
    steps:['从三十度出发。终边所在直线的斜率等于正切。','再加'+n+'个半圈，角为'+(30+180*n)+'度。终点'+(n%2?'到了对面':'仍在原处')+'，斜率相同。','任意可取角增加半圈，正切不变。零点只出现在半圈的整数倍处，最近正零点给出最小正周期。'],
    demo:a=>{
      circle(a);const t=pi/6
      a.rod(point(t),point(t+pi),.046,green,0,'同一条直线')
      arm(a,t,t+n*pi,1,gold)
      for(const k of range(Math.abs(n)))arc(a,t+k*pi,t+(k+1)*pi,.44+.23*k,1,n<0?red:sky)
      projections(a,t+n*pi,2);a.ring(cx+r,cy,.23,.151,green,2,'零点')
      a.ring(cx-r,cy,.23,.151,green,2,'相邻零点')
      result(a,'tan(α + π) = tan α    T = π')
    }
  })),
  adjust('正切为何是奇函数 · 分母符号不变',['锐角度数',10,75,35],['对称域','负角','取商'],d=>({
    steps:['取'+d+'度，横坐标非零。若一个角的正切有定义，相反角也有定义。','关于横轴反射，横坐标不变，纵坐标变成相反数。','两条直线的斜率互为相反数。原角正切约为'+roundTrig(tan(rad(d)))+'。'],
    demo:a=>{
      const t=rad(d)
      circle(a);a.rod(point(t),point(t+pi),.038,sky,0,'原来的直线')
      a.rod(point(-t),point(pi-t),.038,gold,1,'反射后的直线')
      a.rod(point(t),point(-t),.023,cream,1,'同一横坐标')
      for(const k of [-1,1])a.move(a.ball(2.54,.26,.2,.148,k<0?red:green,2,'斜率 '+roundTrig(tan(k*t))),2,[2.54,.26+k*.42*tan(t)])
      result(a,'tan(−α) = −tan α')
    }
  })),
  adjust('切线上读正切 · 单位长度的邻边',['锐角度数',5,67,45],['单位圆','相似','高'],d=>({
    steps:['取'+d+'度。从圆的最右端向上作切线，横向距离为一。','把半径延长，得到两个相似的直角三角形。高度与底边之比相同。','大三角形的底边是一，高就是正切，近似等于'+roundTrig(tan(rad(d)))+'。'],
    demo:a=>{
      const t=rad(d),{u,v,x,y,radius}=tangentScale(a,t)
      const m=u+radius*Math.cos(t),n=v+radius*Math.sin(t)
      a.rod([m,v,.13],[m,n,.13],.04,red,1,'正弦')
      a.ball(m,n,.23,.104,red,1,'圆上点')
      a.move(a.ball(x,y,.16,.115,green,2,'把高度搬到量尺'),2,[2.28,y])
      a.rod([2.28,v,0],[2.28,y,0],.047,green,2,'正切长度')
      result(a,'tan '+d+'° ≈ '+roundTrig(tan(t)))
    }
  })),
  adjust('切线上的点怎样画出曲线 · 角度对应横坐标',['目标度数',10,68,60],['截取','搬运','描点'],d=>({
    steps:['看'+d+'度终边与切线的交点。','把交点水平移到函数图上，横坐标取角的弧度数约'+roundTrig(rad(d))+'。','改变角度，把每个交点的高度记录下来，就能画出正切曲线在第一象限的一部分。'],
    demo:a=>{
      const t=rad(d),{x,y,v,radius}=tangentScale(a,t)
      const X=(p:number)=>-.7+2.95*p
      a.rod([X(0),v,0],[X(pi/2),v,0],.034,cream,0,'弧度')
      a.rod([X(0),v,0],[X(0),2,0],.031,cream,0,'正切')
      a.move(a.ball(x,y,.23,.141,red,1,'同高点'),1,[X(t),y])
      a.rod([x,y,0],[X(t),y,0],.02,sky,1,'同一高度')
      a.path(range(69).map(i=>[X(rad(i)),v+radius*tan(rad(i)),.08]),green,2,.047,'函数曲线的一段')
      result(a,'('+roundTrig(t)+', '+roundTrig(tan(t))+')')
    }
  })),
  adjust('越靠近直角 · 有没有最高点',['输入角度',75,90,89],['距离','靠近','极限'],d=>{
    const t=rad(d)
    return {steps:['从左边靠近九十度。现在距离直角还有'+(90-d)+'度。',d===90?'在九十度，终边与切线平行，没有交点，正切没有定义。':'角为'+d+'度，正切约为'+roundTrig(tan(t),4)+'。','曲线能够超过任意指定的高度，竖直红线是渐近线，永远不会被这一支碰到。'],demo:a=>{
      const g=plot(a,[0,pi/2,-3,63])
      g.curve(tan,0,rad(89.08));a.rod(g.point(pi/2,0),g.point(pi/2,62),.031,red,0,'不可取')
      g.trace(tan,rad(65),Math.min(t,rad(89.08)),1)
      if(d===90)g.mark(pi/2,0,2,red,true)
      else g.project(t,tan(t),2,green)
      result(a,d===90?'tan 90° 无定义':'tan '+d+'° ≈ '+roundTrig(tan(t),4))
    }}
  }),
  ['由半支生成一族正切曲线 · 不要跨过竖线连接','起点 先画从零向右、逐渐靠近半个圆周率的那半支。','中心对称 绕原点旋转半圈，补出左下方的另一半，合起来是一支。','平移 横向平移圆周率的整数倍，画出各个分支。每条红线两侧的曲线必须断开。',a=>{
    const {g,branch,edge}=tangentBoard(a,2)
    g.curve(tan,0,edge);g.curve(tan,-edge,0,1,gold)
    for(const k of [-2,-1,1,2])branch(k,2,green)
    result(a,'x ≠ π/2 + kπ')
  }],
  adjust('跨过渐近线还能比较吗 · 递增的范围',['第二点放在同支或下一支',1,2,2],['选点','分支','比较'],n=>{
    const y=n===1?pi/3:3*pi/4
    return {steps:['第一个点在四十五度处，正切为一。','第二个角为'+(n===1?60:135)+'度。'+(n===1?'两个点位于同一条连续上升的分支。':'中间隔着九十度处的渐近线。'),n===1?'六十度的正切更大。每支分别递增，不能直接推广到整个定义域。':'一百三十五度的正切是负一，反而更小。不能跨过断点套用递增结论。'],demo:a=>{
      const {g,branch}=tangentBoard(a,1,2.75)
      branch(0,0);g.mark(pi/4,1,0);branch(1,1,green);g.mark(y,tan(y),1,gold)
      for(const t of [pi/4,y])a.rod(g.point(0,tan(t)),g.point(t,tan(t)),.026,cream,2,'函数值高度')
      result(a,n===1?'tan 45° < tan 60°':'tan 45° > tan 135°')
    }}
  }),
  adjust('每支覆盖所有高度 · 水平线和正切曲线',['目标高度',-6,6,-2],['分支','截线','值域'],n=>({
    steps:['在两条相邻渐近线之间，函数连续递增，从任意低处升到任意高处。','给定高度'+n+'，横线在每个分支上恰好截到一点。','把横线继续上移或下移，总能相交。正切值域为全体实数，没有最大值，也没有最小值。'],
    demo:a=>{
      const {g,branch}=tangentBoard(a,1,7)
      for(const k of [-1,0,1]){branch(k,0);g.mark(k*pi+atan(n),n,2,green)}
      const line=a.rod(g.point(-1.5*pi,n),g.point(1.5*pi,n),.03,gold,1,'任意高度')
      a.animate(1,u=>line.position.y=g.Y(n*u))
      result(a,'tan x = '+n+'    每支一个解')
    }
  })),
  adjust('内角含圆周率的正切 · 解出被排除的点',['整数编号',-2,2,0],['禁角','还原','删除'],k=>({
    steps:['先把二分之一倍圆周率乘输入再加三分之一倍圆周率，看作新的角。','取整数'+k+'。令内角等于半个圆周率加这个整数倍的圆周率。','两边减去三分之一倍圆周率，再除以半个圆周率。要去掉的输入是三分之'+(6*k+1)+'。'],
    demo:a=>{
      const X=axis(a,-5,5,-.88),x=2*k+1/3
      for(const j of range(5))a.ring(X(2*j-4+1/3),-.88,.18,.126,red,0,'禁点')
      a.move(a.ball(X(k),1.26,0,.15,gold,1,'从整数求禁点'),1,[X(x),-.56])
      a.ring(X(x),-.88,.29,.24,gold,2,'不属于定义域')
      result(a,'x ≠ 2k + 1/3    k ∈ Z')
    }
  })),
  ['平移两格的正切 · 内角只要增加半周','基准 观察内角为二分之一倍圆周率乘输入，再加三分之一倍圆周率的图象。','增量 输入增加二，内角正好增加一个圆周率。分支向右平移两格，就和下一支重合。','核对 相邻零点间距为二，内角系数非零，所以二是最小正周期。',a=>{
    const {g,f,branch,edge}=tangentBoard(a,1,4,pi/2,2/3)
    branch(0,0);branch(-1,0);branch(1,1,green)
    for(const j of range(25)){
      const x=-2/3+edge*(j/12-1)
      a.move(a.ball(g.X(x),g.Y(f(x)),.13,.055,gold,1,'平移两格'),1,[g.X(x+2),g.Y(f(x))])
    }
    segment(a,g.X(-2/3),g.X(4/3),-1.39,2,gold,'相邻零点')
    result(a,'tan(πx/2 + π/3)    T = 2')
  }],
  adjust('由内角开区间反求单调段 · 两端不能取',['分支编号',-1,1,0],['两端','变形','递增'],k=>({
    steps:['选第'+k+'号分支。内角严格落在负半个到正半个圆周率之间，再整体加整数倍的圆周率。','减去三分之一倍圆周率，再除以正系数，得到左端三分之'+(6*k-5)+'，右端三分之'+(6*k+1)+'。','两个端点都使正切没有定义。这一开区间里函数严格递增。'],
    demo:a=>{
      const {g,f,edge,branch}=tangentBoard(a,1,4,pi/2,2/3)
      for(const j of [-1,0,1])branch(j,0)
      const x=2*k-2/3
      segment(a,g.X(x-1),g.X(x+1),-1.41,1,green,'开区间')
      for(const j of [-1,1])a.ring(g.X(x+j),-1.41,.18,.118,red,1,'排除')
      g.trace(f,x-edge,x+edge,2)
      result(a,'('+ (6*k-5)+'/3, '+(6*k+1)+'/3)')
    }
  }))
]
