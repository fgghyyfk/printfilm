import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'

import { circle,arm,arc,projections,point,cx,cy,r,rad } from './trigonometry.ts'

export const roundTrig=(x:number,n=3)=>Number(x.toFixed(n))
export function pair(a:Stage,t:number,s=2){
  const x=roundTrig(Math.cos(t)),y=roundTrig(Math.sin(t))
  projections(a,t,s)
  for(const [k,v,c] of [[1,x,green],[0,y,red]]){
    const h=1.55-1.53*k
    a.rod([1.07,h,0],[4.07,h,0],.02,cream,s,k?'横坐标':'纵坐标')
    a.move(a.ball(2.57,h,.13,.11,c,s,String(v)),s,[2.57+1.5*v,h],.19)
    a.label((k?'cos ≈ ':'sin ≈ ')+v,[2.57,h-.43],s,.41)
  }
}
function onRay(a:Stage,t:number,d:number){
  const [x,y]=point(t,d)
  a.rod([cx,cy,0],[x,y,.05],.045,gold,0,'原点到任意非零点')
  a.rod([cx,cy,.06],[x,cy,.06],.035,green,0,'横坐标')
  a.rod([x,cy,.06],[x,y,.06],.035,red,0,'纵坐标')
  a.move(a.ball(x,y,.18,.13,cream,1,'缩放到单位圆'),1,point(t))
  pair(a,t)
}

export const unitPointA:Entry[]=[
  adjust('单位圆上唯一的交点 · 三个角的坐标',['角的编号',1,3,3],['方向','交点','投影'],n=>{
    const d=[30,90,120][n-1],t=rad(d)
    return {steps:['把单位圆最右端作为起点，沿逆时针走过'+d+'度。','终边是射线，和单位圆只交于一点。整条直线在反方向还有交点，要排除。','横坐标约为'+roundTrig(Math.cos(t))+'，纵坐标约为'+roundTrig(Math.sin(t))+'。一个角只确定一组坐标。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.016,cream,0,'过原点的直线')
      const [x,y]=point(t+pi)
      a.ring(x,y,.2,.16,red,0,'不属于终边');arm(a,0,t,1,gold);pair(a,t)
      result(a,'P = (cos α, sin α)')
    }}
  }),
  adjust('正切的定义域 · 竖直方向为什么要删去',['九十度附近的偏移',-12,12,0],['投影','相除','排除'],n=>{
    const t=rad(90+n),v=roundTrig(Math.tan(t))
    return {steps:['角为'+(90+n)+'度。正弦和余弦是圆上的纵、横坐标。',n?'横坐标非零，纵坐标除以横坐标约为'+v+'。':'横坐标为零，纵坐标不能除以零，正切没有定义。','纵轴两端都要排除，每隔半圈再遇到一次。正弦和余弦可以取任意实数作为输入。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);pair(a,t,1)
      for(const y of [cy-r,cy+r])a.ring(cx,y,.34,.18,red,2,'正切无定义')
      result(a,n?'tan '+(90+n)+'° ≈ '+v:'x = 0    y / x 无定义')
    }}
  }),
  adjust('锐角定义的衔接 · 斜边缩到一',['锐角度数',15,55,30],['直角三角形','缩放','比值'],d=>{
    const t=rad(d)
    return {steps:['取'+d+'度锐角，先画斜边比单位长度更长的直角三角形。','三条边同时除以斜边长，角度不变。新斜边为一，顶点落在单位圆上。','对边与斜边的比约为'+roundTrig(Math.sin(t))+'，正是新顶点的纵坐标。邻边比和正切比也保持不变。'],demo:a=>{
      circle(a);onRay(a,t,2.02)
      result(a,'对边 / 斜边 = sin '+d+'°')
    }}
  }),
  ['五个三分之一圆周率 · 从第四象限读值','定位 三分之五倍圆周率对应三百度。与横轴正方向相差六十度。','投影 横坐标是二分之一，纵坐标是负的二分之根号三。','正切 纵坐标除以横坐标得到负根号三。分清坐标顺序和函数顺序。',a=>{
    const t=5*pi/3
    circle(a);arm(a,0,t,0,gold);arc(a,t,2*pi,.72,0,sky);pair(a,t,1)
    const [x,y]=point(t)
    a.ring(x,y,.27,.2,green,2,'正横坐标与负纵坐标')
    result(a,'tan(5π/3) = −√3')
  }],
  adjust('终边上任意一点 · 相似三角形与有向坐标',['终边上的距离（十分之一）',3,16,15],['非零点','归一化','符号'],n=>{
    const d=n/10
    return {steps:['第三象限里选一点，距离原点'+d+'，两坐标分别为'+roundTrig(-.8*d)+'和'+roundTrig(-.6*d)+'。','沿射线缩放到单位圆。除以正距离不会改变坐标符号，余弦为负零点八，正弦为负零点六。','两个负数相除得到正零点七五。移动点的位置，三个函数值保持不变。'],demo:a=>{
      circle(a);onRay(a,Math.atan2(-3,-4),d*r)
      result(a,'sin α = y/r    cos α = x/r    tan α = y/x')
    }}
  }),
  adjust('轴端点表 · 零值与无定义',['四分之一圈数',0,3,1],['终边','坐标','正切'],n=>{
    const t=n*pi/2,x=['一','零','负一','零'][n],y=['零','一','零','负一'][n]
    return {steps:['从零度起，沿逆时针转过'+90*n+'度。','余弦为'+x+'，正弦为'+y+'。',n%2?'横坐标为零，正切没有定义。':'分子为零，分母非零，正切等于零。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);pair(a,t,1)
      const [u,v]=point(t)
      a.ring(u,v,.23,.19,n%2?red:green,2,n%2?'不能除以零':'零除以非零数')
      result(a,'tan '+90*n+'° '+(n%2?'无定义':'= 0'))
    }}
  }),
  ['七个六分之一圆周率 · 两个负坐标','角度 六分之七倍圆周率比半圈多三十度，终边在第三象限。','坐标 横坐标为负的二分之根号三，纵坐标为负二分之一。','相除 纵横坐标同号，正切为三分之根号三。',a=>{
    const t=7*pi/6
    circle(a);arm(a,0,t,0,cream);arc(a,pi,t,r,1,gold);pair(a,t,1)
    a.rod(point(t),point(t+pi),.035,green,2,'对径两点的比值相同')
    result(a,'tan(7π/6) = √3/3')
  }],
  adjust('终边过定点 · 横坐标负十二',['纵坐标',1,10,5],['求距离','除半径','取商'],n=>{
    const d=Math.hypot(12,n),t=Math.atan2(n,-12)
    return {steps:['横坐标负十二，纵坐标'+n+'。平方相加再开方，距离约为'+roundTrig(d)+'。','正弦约为'+roundTrig(n/d)+'，余弦约为'+roundTrig(-12/d)+'，符合第二象限的符号。','正切直接用纵坐标除以负十二，约为'+roundTrig(-n/12)+'。'],demo:a=>{
      circle(a);onRay(a,t,d*.156)
      result(a,'tan α = −'+n+'/12')
    }}
  }),
  adjust('半径为二的匀速圆周运动 · 从正横轴起步',['运动时间（秒）',0,10,2],['初值','转角','还原'],n=>({
    steps:['明确起点在横轴正向，坐标是二和零。以每秒一弧度逆时针运动。','经过'+n+'秒，转角为'+n+'弧度。先在单位圆找到对应方向。','两个坐标都乘二，横坐标约'+roundTrig(2*Math.cos(n))+'，纵坐标约'+roundTrig(2*Math.sin(n))+'。'],
    demo:a=>{
      circle(a);a.ring(cx,cy,.04,r/2,cream,0,'内圈半径为一')
      const p=a.ball(cx+r/2,cy,.25,.124,gold,1,'单位圆上的点')
      a.animate(1,u=>p.position.set(cx+r/2*Math.cos(n*u),cy+r/2*Math.sin(n*u),.25))
      const [x,y]=point(n,r/2)
      a.move(a.ball(x,y,.29,.136,green,2,'实际位置'),2,point(n))
      projections(a,n,2);a.label('r = 2',[2.36,.93],0,.43)
      result(a,'P ≈ ('+roundTrig(2*Math.cos(n))+', '+roundTrig(2*Math.sin(n))+')')
    }
  }))
]
