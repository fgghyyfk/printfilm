import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'

const {sin,cos,tan,atan,acos}=Math
function ratio(a:Stage,n:number,u:number,v:number,label:string){
  const t=atan(n/3)
  circle(a);arm(a,0,t,0,gold);projections(a,t,0)
  const d=Math.max(Math.abs(u),Math.abs(v),1)
  for(const [j,x] of [u,v].entries()){
    const y=1.45-j*1.47
    a.rod([1.14,y,0],[4.1,y,0],.025,cream,1,'以中点为零')
    a.move(a.ball(2.62,y,.16,.132,j?green:gold,1,'值 '+roundTrig(x)),1,[2.62+1.38*x/d,y])
    a.label((j?'分母 ':'分子 ')+roundTrig(x),[2.62,y-.44],1,.4)
  }
  a.rod(point(t),point(t+pi),.028,sky,2,'相同斜率的两条射线')
  a.ring(point(t+pi)[0],point(t+pi)[1],.22,.156,sky,2,'同时反号，商不变')
  result(a,label+' ≈ '+roundTrig(u/v,4))
}
export const finalRatiosA:Entry[]=[
  adjust('三周范围里的同终边角 · 左闭右开',['原角编号',1,4,3],['换算','整数圈','筛选'],n=>{
    const t=[45,-120,432,0][n-1],d=(t%360+360)%360,all=[d-360,d,d+360]
    return {steps:['第'+n+'个原角是'+t+'度。同终边角都可写成原角加整数个三百六十度。','从负三百六十度起，到七百二十度之前，包含左端，排除右端。','恰有三个，分别是'+all.join('度、')+'度。'],demo:a=>{
      const X=axis(a,-360,720,-1.11,180)
      a.ball(X(-360),-1.11,.18,.117,green,0,'左端包含');a.ring(X(720),-1.11,.16,.13,red,0,'右端不取')
      const g=a.group(0,.92,.07,0,'原角')
      g.add(a.rod([0,0,0],[1,0,0],.037,gold))
      a.ring(0,.92,0,1,cream,0,'单位圆')
      a.animate(0,p=>g.rotation.z=p*rad(t))
      for(const k of all){
        a.move(a.ball(X(t),-.59,.2,.115,gold,1,'同向角 '+k+'°'),1,[X(k),-.59],.34)
        a.rod([X(k),-.59,.12],[X(k),-1.11,.12],.025,green,2,'区间内')
      }
      result(a,all.join('°    ')+'°')
    }}
  }),
  adjust('扇形的弧长与面积数值相同 · 反求圆心角',['相同的数值',1,12,5],['半径','弧度','角度'],n=>{
    const t=n/2
    return {steps:['弧长和面积的数值都是'+n+'。面积等于半径乘弧长的一半，因此半径数值是二。','弧长除以半径，圆心角为'+t+'弧度。','乘一百八十再除以圆周率，四舍五入到一度，约为'+Math.round(t*180/pi)+'度。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);arc(a,0,t,r,1,gold)
      for(const i of range(38))a.rod([cx,cy,0],point(i*t/37),.017,green,1,'扇形内部')
      segment(a,1.21,1.21+n*.22,1,2,gold,'弧长');segment(a,1.21,1.65,.33,2,green,'半径')
      result(a,'θ = '+t+' rad ≈ '+Math.round(t*180/pi)+'°')
    }}
  }),
  adjust('横坐标四分之一 · 纵坐标有几种符号',['上方或下方',1,2,1],['竖线','两根','正切'],n=>{
    const t=acos(.25)*(n===1?1:-1)
    return {steps:['在横坐标四分之一处作竖线，它与圆交于两点。','选择'+(n===1?'上':'下')+'方，正弦是'+(n===1?'':'负')+'四分之根号十五。','正切的符号与正弦相同，约为'+roundTrig(tan(t))+'。'],demo:a=>{
      circle(a);a.rod(point(t),point(-t),.031,sky,0,'同一横坐标')
      arm(a,0,t,1,gold);pair(a,t);result(a,'tan φ = '+(n===1?'':'−')+'√15')
    }}
  }),
  adjust('正弦是余弦的两倍 · 先排除轴上的点',['对径点编号',1,2,2],['非零','斜率','坐标'],n=>{
    const t=atan(2)+(n-1)*pi
    return {steps:['假如余弦为零，正弦也必须为零。这与平方和为一矛盾。','可以相除得到正切为二。过原点的直线与单位圆有两个交点。','第'+n+'个点的余弦约为'+roundTrig(cos(t))+'，正弦约为'+roundTrig(sin(t))+'。二者同号。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.043,green,0,'斜率为二')
      arm(a,0,t,1,gold);pair(a,t);result(a,'sin x = 2 cos x    tan x = 2')
    }}
  }),
  adjust('齐次分式 · 同除余弦后代入',['正切的分子，分母三',-6,6,-1],['同除','代入','结果'],n=>({
    steps:['已知正切是三分之'+n+'，余弦非零。分子分母都除以余弦。','分子为正切加二，分母为五减正切。再同乘三。','结果为'+(n+6)+'除以'+(15-n)+'，约为'+roundTrig((n+6)/(15-n),4)+'。'],
    demo:a=>ratio(a,n,n+6,15-n,'(tan α + 2)/(5 − tan α)')
  })),
  adjust('倒数中的平方项 · 一也能化成平方和',['正切的分子，分母三',-6,6,-1],['补齐','约去','商'],n=>({
    steps:['正切取三分之'+n+'。把分子一换成正弦平方加余弦平方。','同除以余弦平方，分子是一加正切平方，分母是一加二倍正切。','本组分母非零，比值约为'+roundTrig((n*n+9)/(9+6*n))+'。'],
    demo:a=>ratio(a,n,n*n+9,9+6*n,'(1 + tan²α)/(1 + 2 tan α)')
  })),
  adjust('同角乘积 · 斜率如何消去半径',['正切的分子，分母三',-6,6,-1],['归一','分解','乘积'],n=>({
    steps:['取终边上一点，坐标为三与'+n+'。到原点的距离平方是'+(n*n+9)+'。','把两个坐标都除以半径，分别得到余弦和正弦。','乘积为三乘纵坐标再除以半径平方，约为'+roundTrig(3*n/(n*n+9))+'。'],
    demo:a=>ratio(a,n,3*n,n*n+9,'sin α cos α')
  })),
  adjust('和的平方 · 合并一和两倍乘积',['正切的分子，分母三',-6,6,-1],['展开','归并','平方'],n=>({
    steps:['把正弦加余弦的和平方，两个平方项合计一。','正切为三分之'+n+'，乘积约为'+roundTrig(3*n/(n*n+9))+'。','一加两倍乘积约为'+roundTrig((n+3)**2/(n*n+9))+'，一定非负。'],
    demo:a=>{ratio(a,n,(n+3)**2,n*n+9,'(sin α + cos α)²');a.rod(point(-pi/4),point(3*pi/4),.021,cream,0,'正弦与余弦的和为零')}
  })),
  ['三个大角各走几圈 · 先换小角再相加','还原 前两角分别减去两整周与四整周，落在三十度和六十度。','斜率 第三个角加上六个半周，得到负四十五度，正切是负一。','合计 前两项分别为二分之一，相加再减一，得到零。',a=>{
    circle(a);arm(a,0,pi/6,0,sky);arm(a,0,pi/3,0,green)
    arm(a,0,-pi/4,1,gold)
    for(const [i,v] of [.5,.5,-1].entries())segment(a,1.52+(i===2?2:i),1.52+(i===2?2:i)+2*v,1.15-i*.48,2,[sky,green,gold][i],'有向加法')
    result(a,'1/2 + 1/2 − 1 = 0')
  }],
  adjust('计算器先定弧度 · 三项相加再舍入',['第一项的弧度数',1,5,2],['单位','分项','末位'],n=>({
    steps:['三个输入是'+n+'、三和四，单位都是弧度。','分别取正弦、余弦和正切，第三项约为'+roundTrig(tan(4),5)+'。','保留中间精度，最后取四位小数，和约为'+(sin(n)+cos(3)+tan(4)).toFixed(4)+'。'],
    demo:a=>{
      circle(a);arm(a,0,n,0,sky);arm(a,0,3,1,green);arm(a,0,4,1,gold)
      for(const [j,v] of [sin(n),cos(3),tan(4)].entries())segment(a,2.51,2.51+1.16*v,1.22-.87*j,2,[sky,green,gold][j],'数值 '+roundTrig(v,5))
      result(a,'sin '+n+' + cos 3 + tan 4 ≈ '+(sin(n)+cos(3)+tan(4)).toFixed(4))
    }
  })),
  adjust('正弦值再取余弦 · 内层输出直接作弧度',['内层弧度数',1,6,2],['内层','新角','输出'],n=>({
    steps:['先算'+n+'弧度的正弦，约为'+roundTrig(sin(n),6)+'。','把这个数直接作为弧度数，不换成度也不提前截断。','读取新终点的横坐标，约为'+cos(sin(n)).toFixed(4)+'。'],
    demo:a=>{
      circle(a);arm(a,0,n,0,sky);projections(a,n,0)
      arm(a,0,sin(n),1,gold);arc(a,0,sin(n),.73,1,gold);pair(a,sin(n))
      result(a,'cos(sin '+n+') ≈ '+cos(sin(n)).toFixed(4))
    }
  })),
  adjust('下半圆六列 · 从一个函数值还原整列',['列号',1,6,4],['条件','象限','补齐'],n=>{
    const d=[210,225,240,270,315,330][n-1],t=rad(d)
    return {steps:['限制在一百八十度与三百六十度之间。已知'+['六分之七倍圆周率','余弦为负二分之根号二','正切为根号三','正弦为负一','四分之七倍圆周率','余弦为二分之根号三'][n-1]+'。','这一列对应'+d+'度。正弦约为'+roundTrig(sin(t))+'，余弦约为'+roundTrig(cos(t))+'。',n===4?'正切无定义，因为横坐标是零。':'正切约为'+roundTrig(tan(t))+'。'],demo:a=>{
      circle(a);arc(a,pi,2*pi,r,0,green);arm(a,pi,t,1,gold)
      pair(a,t);result(a,'x = '+d+'°    '+(n===4?'tan x 无定义':'tan x ≈ '+roundTrig(tan(t))))
    }}
  })
]
