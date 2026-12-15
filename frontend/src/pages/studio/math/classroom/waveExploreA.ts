import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { turns,region } from './directedA.ts'
import { multiple } from './radianScaleA.ts'

import { incline,compareWave } from './waveBoundsA.ts'

const {sin,cos}=Math
function quadrants(a:Stage,k:number,f:(x:number)=>number){
  const t=(k-1)*pi/2
  circle(a);arc(a,t,t+pi/2,r,0,sky);arm(a,t,t+pi/2,1,gold)
  const p=a.ball(cx,cy,.23,.123,red,1,'投影的移动方向')
  a.animate(1,u=>{
    const theta=t+u*pi/2
    p.position.set(cx+(f===cos?r*cos(theta):0),cy+(f===sin?r*sin(theta):0),.23)
  })
  a.path(range(49).map(j=>[1.21+j*2.81/48,.28+1.39*f(t+j*pi/96),0]),green,2,.042,'对应的四分之一段曲线')
  a.rod([1.2,.28,0],[4.02,.28,0],.02,cream,2,'零线')
}
export const waveExploreA:Entry[]=[
  adjust('沿横轴截取符号区间 · 零点用空圈',['所求符号编号',1,4,1],['符号','零点','平移'],n=>{
    const f=n<3?sin:cos,b=[0,2,-1,1][n-1],l=b*pi/2
    return {steps:['求'+(n<3?'正弦':'余弦')+(n%2?'大于':'小于')+'零的区间。','找相邻的两个零点，所要的曲线在横轴'+(n%2?'上':'下')+'方。严格不等式不含端点。','将找到的开区间两端同时加上同一个整数倍的二倍圆周率。'],demo:a=>{
      const g=plot(a,[-1.5*pi,2.5*pi,-1.33,1.33])
      g.curve(f,-1.5*pi,2.5*pi)
      for(const x of [l,l+pi])g.mark(x,0,1,red,true)
      g.trace(f,l+.08,l+pi-.08,2,green)
      segment(a,g.X(l),g.X(l+pi),-1.48,2,green,'不含两端')
      result(a,'('+multiple(b,2)+', '+multiple(b+2,2)+') + 2kπ')
    }}
  }),
  ['二倍正弦的极值 · 两个横坐标集合','观察 波峰和波谷的高度都放大到原来的两倍。','最大 从半个圆周率开始加任意整数个整周，函数值都为二。','最小 从负半个圆周率开始加任意整数个整周，函数值都为负二。',a=>{
    const g=plot(a,[-2*pi,2*pi,-2.4,2.4]),f=(x:number)=>2*sin(x)
    g.curve(f,-2*pi,2*pi)
    for(const k of [-3,-1,1,3]){
      const x=k*pi/2,y=f(x)
      g.mark(x,y,y>0?1:2,y>0?gold:green)
      a.rod(g.point(x,0),g.point(x,y),.031,y>0?gold:green,y>0?1:2,'峰谷高度')
    }
    result(a,'最大 2    最小 −2    间隔 2π 重复')
  }],
  ['二减半角余弦 · 取到三时横坐标是多少','周期 输入先除以二，余弦走一周需要输入增加四倍圆周率。','最大 余弦为负一时，整体得到三。横坐标是二倍圆周率加任意整数个周期。','最小 余弦为一时，整体得到一。横坐标是四倍圆周率的整数倍。',a=>{
    const g=plot(a,[-4*pi,4*pi,-.3,3.36])
    g.curve(x=>2-cos(x/2),-4*pi,4*pi)
    for(const j of [-2,-1,0,1,2])g.mark(j*2*pi,j%2?3:1,j%2?1:2,j%2?gold:green)
    segment(a,g.X(-2*pi),g.X(2*pi),-1.42,1,gold,'峰间距')
    result(a,'最大值点 2π + 4kπ    最小值点 4kπ')
  }],
  ['四倍正弦的分段 · 两个上升段为何要分开','转折 在一周内，四倍正弦在半个圆周率处达到四，在一点五倍圆周率处达到负四。','中段 两个极值点之间函数下降。','两端 左端到波峰、波谷到右端分别递增。如果把两段合在一起，左边的最高值反而大于右边的最低值。',a=>{
    incline(a,x=>4*sin(x),[0,pi/2,1.5*pi,2*pi],4.39,true)
    result(a,'递增 [0, π/2] 和 [3π/2, 2π]')
  }],
  ['化掉负号比较余弦 · 七分之二和五分之三','偶性 负五分之三倍圆周率的余弦与正五分之三倍圆周率的余弦相同。','排序 七分之二小于五分之三。两个角都处在零和圆周率之间。','比较 这段余弦从一降到负一，所以七分之二倍圆周率的余弦更大。',a=>{
    compareWave(a,cos,0,pi,2*pi/7,3*pi/5);result(a,'cos(2π/7) > cos(−3π/5)')
  }],
  adjust('二百五十度附近的正弦 · 同在第三象限',['比较角度',210,270,260],['定位','方向','比较'],d=>({
    steps:['把'+d+'度与二百五十度放在一百八十度到二百七十度之间。','这段曲线从零向下走到负一，角越大，正弦越小。','相比二百五十度的正弦，所选正弦'+(d===250?'相等':d>250?'更小':'更大')+'。'],
    demo:a=>{
      compareWave(a,sin,pi,1.5*pi,rad(250),rad(d));result(a,'sin '+d+'° '+(d===250?'=':d>250?'<':'>')+' sin 250°')
    }
  })),
  ['相位先加四分之一圆周率 · 反求下降区间','变元 输入从零到圆周率，二倍输入加四分之一倍圆周率，范围从四分之一到四分之九倍圆周率。','还原 其中的正弦下降段从半个圆周率到一点五倍圆周率。减掉相位，再除以二。','核对 得到八分之一倍圆周率到八分之五倍圆周率。外面的正系数三不会改变下降方向。',a=>{
    incline(a,x=>3*sin(2*x+pi/4),[0,pi/8,5*pi/8,pi],3.36,false)
    result(a,'递减 [π/8, 5π/8]')
  }],
  adjust('右半圆与左半圆 · 追踪横坐标的变化',['所走的四分之一周',1,4,2],['取弧','投影','余弦'],k=>({
    steps:['从'+90*(k-1)+'度出发，看逆时针走过第'+k+'段圆弧时的横坐标。','横坐标从'+[1,0,-1,0][k-1]+'移到'+[0,-1,0,1][k-1]+'。','第'+k+'段余弦'+(k>2?'递增':'递减')+'。走完整周，前两段递减，后两段递增。'],
    demo:a=>{quadrants(a,k,cos);result(a,'cos x    '+[1,0,-1,0][k-1]+' → '+[0,-1,0,1][k-1])}
  })),
  adjust('上升的圆弧 · 用高度读正弦',['四分之一周编号',1,4,3],['取弧','高度','正弦'],k=>({
    steps:['选择第'+k+'个四分之一周，跟踪纵轴上的红球。','纵坐标由'+[0,1,0,-1][k-1]+'变到'+[1,0,-1,0][k-1]+'。','这一段正弦'+(k===1||k===4?'递增':'递减')+'。第一、第四段升高，中间两段降低。'],
    demo:a=>{quadrants(a,k,sin);result(a,'sin x    '+[0,1,0,-1][k-1]+' → '+[1,0,-1,0][k-1])}
  })),
  adjust('圆周的四个端点 · 哪个坐标达到极值',['四分之一圈数',0,11,3],['定位','投影','极值'],k=>{
    const t=k*pi/2,d=k%4,v=d<2?1:-1
    return {steps:['沿正方向转'+k+'个直角，终点在'+region(k*90)+'。','这个位置的'+(d%2?'纵':'横')+'坐标为'+v+'，另一个坐标是零。','对应'+(d%2?'正弦':'余弦')+'的'+(v>0?'最大':'最小')+'值。加任意整周，仍回到同一点。'],demo:a=>{
      circle(a);turns(a,90*k,0,sky);projections(a,t,1)
      const [x,y]=point(t)
      a.ring(x,y,.22,.196,gold,1,'极值点')
      arm(a,t,t+2*pi,2,green)
      a.rod([x-(d%2?1:0),y-(d%2?0:1),.06],[x+(d%2?1:0),y+(d%2?0:1),.06],.035,cream,2,'坐标的边界')
      result(a,(d%2?'sin':'cos')+'('+multiple(k,2)+') = '+v)
    }}
  })
]
