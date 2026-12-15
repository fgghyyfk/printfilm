import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'
import { turns,end } from './directedA.ts'
import { layArc,multiple } from './radianScaleA.ts'

function sameNumber(a:Stage,t:number,cosine:boolean){
  circle(a)
  const f=cosine?Math.cos:Math.tan
  for(const [v,s,c] of [[rad(t),1,sky],[t,2,gold]]){
    arm(a,0,v,s,c)
    const [x,y]=point(v)
    if(cosine)a.rod([x,y,.19],[x,cy,.19],.034,c,s,'垂足的横坐标')
    else{
      const p=point(v,.54/Math.cos(v))
      a.rod([cx,cy,.18],p,.037,c,s,'与竖线相交')
      a.rod([cx+.54,cy,.21],p,.05,c,s,'高度除以水平距离')
    }
    segment(a,1.14,1.14+f(v)*(cosine?2.8:.97),2.44-1.46*s,s,c,cosine?'余弦值':'正切值')
    a.label((cosine?'cos ':'tan ')+t+(s===1?'°':'')+' ≈ '+f(v).toFixed(4),[2.52,2.02-1.46*s],s,.33)
  }
}

export const arcPracticeA:Entry[]=[
  adjust('从度到弧度 · 负角和多周角也要换算',['换算编号',1,7,3],['输入','换算','保留'],n=>{
    const d=[22.5,-210,1200,36,-150,1095,1440][n-1]
    return {steps:['要换算的是'+d+'度。角度符号和整圈数都保留。','每一百八十度对应圆周率弧度。这里要把'+2*d+'除以三百六十，再乘圆周率。','得到约'+rad(d).toFixed(4)+'弧度。精确结果可以保留圆周率的倍数。'],demo:a=>{
      circle(a);turns(a,d);end(a,d)
      const parts=Math.ceil(Math.abs(d)/180)
      for(const j of range(parts))segment(a,1.26,1.26+2.53*Math.min(1,Math.abs(d)/180-j),1.89-.33*j,2,d<0?red:green,'按半周计量')
      result(a,d+'° = '+multiple(d*2,360)+' rad')
    }}
  }),
  adjust('圆周率倍数转度数 · 把半周分成小段',['分数编号',1,5,3],['分母','分子','方向'],n=>{
    const [p,q]=[[1,12],[-4,3],[3,10],[-7,6],[-10,3]][n-1],d=p*180/q
    return {steps:['把半周等分为'+q+'份，每份是'+180/q+'度。','取带符号的'+p+'份，按指定方向走完。','所以这个角是'+d+'度，方向由原来的正负号决定。'],demo:a=>{
      circle(a)
      for(const i of range(q+1))a.rod([cx,cy,0],point(pi*i/q),.014,cream,0,'半周刻度')
      turns(a,d)
      for(const i of range(Math.abs(p)))a.box(1.28+i%4*.67,1.63-.67*Math.floor(i/4),0,.49,.4,.18,p<0?red:green,2,180/q+' 度一份')
      result(a,multiple(p,q)+' rad = '+d+'°')
    }}
  }),
  adjust('十进制弧度反算 · 结果保留到百分之一度',['弧度编号',1,2,2],['单位','比值','取舍'],n=>{
    const t=n===1?1.4:2/3,d=t*180/pi
    return {steps:['已知角为'+(n===1?'一点四':'三分之二')+'弧度。','把单位圆上的弧长与半周长相比，约占半周的百分之'+(t/pi*100).toFixed(3)+'。','再乘一百八十度，四舍五入约得'+d.toFixed(2)+'度。'],demo:a=>{
      circle(a);arc(a,0,pi,r,0,sky);arm(a,0,t,1,gold);arc(a,0,t,r,1,gold)
      segment(a,1.1,4,.51,1,cream,'一百八十度');layArc(a,t,2.9*t/pi)
      result(a,(n===1?'1.4':'2/3')+' × 180°/π ≈ '+d.toFixed(2)+'°')
    }}
  }),
  adjust('轴上角的弧度集合 · 每半圈交替方向',['直角数',-4,6,3],['轴线','旋转','通式'],n=>{
    const odd=n%2!==0
    return {steps:['目标角是'+n+'个直角。每个直角是二分之一倍圆周率。',odd?'奇数个直角的终边在纵轴上。':'偶数个直角的终边在横轴上。','同一条轴上两种方向相差一个平角。全部角由'+(odd?'半个圆周率':'零')+'加整数倍的圆周率得到。'],demo:a=>{
      circle(a);turns(a,90*n);end(a,90*n)
      a.rod(point(odd?pi/2:0),point(odd?-pi/2:pi),.053,green,2,'整条坐标轴')
      a.label(multiple(n,2),[2.4,1.27],1,.49)
      result(a,odd?'π/2 + kπ，k ∈ Z':'kπ，k ∈ Z')
    }}
  }),
  ['比较两种零点七五的余弦 · 角度模式和弧度模式','核对 同样按零点七五，先看度数模式和弧度模式分别给出多大的角。','角度 零点七五度离横轴很近，余弦约为零点九九九九。','弧度 零点七五弧度约为四十三度。垂足离原点更近，余弦约为零点七三一七，更小。',a=>{
    sameNumber(a,.75,true);result(a,'cos 0.75° > cos 0.75')
  }],
  ['比较两种一点二的正切 · 固定水平距离比高度','准备 正切是纵向距离与横向距离的有向比。把两条射线截在同一条竖线上。','小角 一点二度射线几乎平放，正切约为零点零二一。','大角 一点二弧度的交点更高，正切约为二点五七二。计算前要检查角度单位。',a=>{
    a.rod([cx+.54,cy,0],[cx+.54,cy+1.63,0],.02,cream,0,'横向距离固定')
    sameNumber(a,1.2,false);result(a,'tan 1.2° < tan 1.2')
  }],
  adjust('六十度弧长双算 · 周长份额与半径倍数',['半径（米）',1,8,1],['圆周','角度法','弧度法'],n=>({
    steps:['圆的半径是'+n+'米，六十度正好是一周的六分之一。','将周长除以六，弧长约为'+(n*pi/3).toFixed(4)+'米。','改用三分之一倍圆周率弧度，再乘半径，两根量尺的终点重合。'],
    demo:a=>{
      circle(a)
      for(const i of range(6))a.rod([cx,cy,0],point(i*pi/3),.021,cream,0,'分成六份')
      arc(a,0,pi/3,r,1,gold);segment(a,1.12,1.12+.34*n,.47,1,gold,'周长的六分之一')
      layArc(a,pi/3,.34*n)
      result(a,'2π × '+n+' / 6 = '+n+' × π/3 m')
    }
  })),
  adjust('等弧长求角 · 半径一百二十毫米',['弧长（毫米）',60,240,144],['半径','量弧','相除'],n=>{
    const t=n/120
    return {steps:['一条半径长一百二十毫米，取正向圆心角。','量得弧长为'+n+'毫米，与半径统一单位后相除。','圆心角约为'+Number(t.toFixed(4))+'弧度。拖动弧长，观察终边怎样变化。'],demo:a=>{
      circle(a);segment(a,1.12,1.12+r,.44,0,cream,'120 毫米')
      arm(a,0,t,1,gold);arc(a,0,t,r,1,gold);layArc(a,t,t*r)
      result(a,'θ = '+n+' / 120 ≈ '+Number(t.toFixed(4))+' rad')
    }}
  }),
  ['弦长等于半径 · 弧和弦不能混用','相等 把两条半径与端点间的直线段连成等边三角形，三条边一样长。','圆心角 劣弧对应六十度，等于三分之一倍圆周率弧度，略大于一弧度。','弧长 把弧拉直和弦比较。整条曲线更长，另一侧优弧对应三分之五倍圆周率，也不等于一弧度。',a=>{
    circle(a)
    for(const v of [0,pi/3])a.rod([cx,cy,0],point(v),.046,cream,0,'半径')
    a.rod(point(0),point(pi/3),.047,gold,0,'弦长等于半径')
    arc(a,0,pi/3,r,1,green);arm(a,0,pi/3,1,green)
    segment(a,1.12,1.12+2.66,.28,1,gold,'弦');layArc(a,pi/3,2.66*pi/3)
    result(a,'π/3 > 1    5π/3 > 1')
  }]
]
