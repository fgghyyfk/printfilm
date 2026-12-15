import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,sqrt,hypot,atan2}=Math
export function phaseWave(a:Stage,u:number,v:number){
  const R=hypot(u,v),b=atan2(v,u)
  const g=plot(a,[-2*pi,2*pi,-R*1.2,R*1.2])
  g.curve(x=>u*sin(x),-2*pi,2*pi)
  g.curve(x=>v*cos(x),-2*pi,2*pi,0,cream,'余弦部分')
  const f=(x:number)=>u*sin(x)+v*cos(x)
  g.curve(f,-2*pi,2*pi,1,green,'逐点相加')
  const t=pi/2-b
  g.trace(f,t-pi,t,1)
  g.mark(t,R,2);g.mark(t-pi,-R,2)
  a.rod(g.point(t-pi,-R),g.point(t-pi,R),.024,gold,2,'两倍振幅')
  result(a,'T = 2π    A ≈ '+roundTrig(R))
}
function sector(a:Stage,t:number){
  const u=-3.78,v=-1.13,R=3.48,x=u+R*cos(t),y=v+R*sin(t),left=u+R*sin(t)/sqrt(3)
  a.path([[u,v],...range(61).map(j=>[u+R*cos(rad(j)),v+R*sin(rad(j))]),[u,v]],sky,0,.043,'半径一，圆心角六十度')
  const dot=a.ball(u+R,v,.18,.137,gold,0,'圆弧上的点')
  a.animate(0,p=>dot.position.set(u+R*cos(t*p),v+R*sin(t*p),.18))
  a.rod([u,v,0],[x,y,0],.028,cream,0,'动半径')
  if(t>0&&t<pi/3)a.box((left+x)/2,(v+y)/2,-.13,x-left,y-v,.16,green,1,'内接矩形')
  a.rod([left,v,.1],[x,y,.1],.033,gold,1,'对角线')
  a.ball(left,v,.14,.109,red,1,'左下角')
  return (cos(t)-sin(t)/sqrt(3))*sin(t)
}
export const sectorAreaA:Entry[]=[
  ['正弦加根号三倍余弦 · 从峰顶看相位','提出 正弦和余弦的系数分别为一与根号三，平方和为四。','配角 提出二，得到自变量加六十度的正弦。波峰在三十度。','读图 最大值为二，最小值为负二，最小正周期为二倍圆周率。',a=>phaseWave(a,1,sqrt(3))],
  adjust('两个系数决定振幅 · 三与四怎样变成五',['余弦系数',1,8,4],['配对','相位','极值'],n=>{
    const R=hypot(3,n)
    return {steps:['正弦系数是三，余弦系数是'+n+'。系数分别等于振幅乘相位的余弦和正弦。','平方相加可消去相位，振幅约为'+roundTrig(R)+'。再由两个系数同为正确定相位在第一象限。','最小正周期为二倍圆周率，最高和最低分别约为'+roundTrig(R)+'与'+roundTrig(-R)+'。'],demo:a=>phaseWave(a,3,n)}
  }),
  adjust('扇形里的矩形 · 沿弧拖动右上顶点',['动半径角度',0,60,30],['顶点','宽高','面积'],n=>{
    const t=rad(n),h=sin(t),w=cos(t)-h/sqrt(3)
    return {steps:['半径是一。右上顶点的方向为'+n+'度，矩形高约为'+roundTrig(h)+'。','左边落在六十度斜边上，横坐标等于高除以根号三。右端余弦减去这段，宽约为'+roundTrig(w)+'。',n===0||n===60?'一条边缩成零，矩形退化。':'宽乘高，面积约为'+roundTrig(w*h)+'。'],demo:a=>{
      const S=sector(a,t)
      for(const [i,d] of [w,h,S].entries()){
        const y=1.51-i*1.17
        a.label(['宽','高','面积'][i],[.66,y],2,.37)
        a.rod([1.27,y,0],[4.19,y,0],.016,cream,2,'单位刻度')
        a.move(a.ball(1.27,y,.18,.123,i===2?gold:green,2,String(roundTrig(d))),2,[1.27+2.89*d,y])
      }
      result(a,'S = (cos α − sin α / √3) sin α ≈ '+roundTrig(S))
    }}
  }),
  adjust('扇形的面积峰值 · 合角后先看范围',['动半径角度',1,59,25],['降次','合角','峰值'],n=>({
    steps:['用二倍角把宽与高的乘积改成二分之一倍正弦，加六分之根号三倍余弦，再减六分之根号三。','合成的角是两倍动半径角加三十度，现在为'+(2*n+30)+'度，范围在三十度与一百五十度之间。','九十度在范围内，对应原角三十度，面积最大为六分之根号三。'],
    demo:a=>{
      const s=sector(a,rad(n)),x=(k:number)=>.39+.062*k,y=(z:number)=>-.94+8.8*z
      a.path(range(61).map(k=>[x(k),y(sin(rad(2*k+30))/sqrt(3)-sqrt(3)/6)]),green,1,.039,'横轴是角度，纵轴是面积')
      a.rod([x(0),y(0),0],[x(60),y(0),0],.021,cream,1,'零面积')
      a.ball(x(n),y(s),.18,.12,sky,1,'当前面积')
      a.ring(x(30),y(sqrt(3)/6),.23,.16,gold,2,'最大值')
      a.rod([x(30),y(0),0],[x(30),y(sqrt(3)/6),0],.026,gold,2,'面积上界')
      result(a,'α = 30°   Smax = √3 / 6')
    }
  })),
  ['五倍余弦减十二倍正弦 · 负号改变什么','模长 两系数平方和是一百六十九。','象限 写成十三倍正弦的形式，相位的余弦为负十二除以十三，正弦为五除以十三。','范围 最大十三，最小负十三，最小正周期为二倍圆周率。',a=>phaseWave(a,-12,5)],
  ['余弦加二倍正弦 · 振幅可以不是整数','系数 正弦系数二，余弦系数一。','合成 振幅为根号五，相位在第一象限，正切为二分之一。','读图 最高为根号五，最低为负根号五，最小正周期为二倍圆周率。',a=>phaseWave(a,2,1)],
  adjust('圆形场地 · 矩形花坛怎样占地最多',['对角线与底边夹角',1,89,45],['直径','面积','最优'],n=>{
    const t=rad(n)
    return {steps:['内接矩形的对角线是直径。取夹角'+n+'度，两边分别是直径乘余弦与正弦。','面积除以半径平方等于二倍角正弦的两倍，目前约为'+roundTrig(2*sin(2*t))+'。','四十五度时花坛为正方形，面积最大，为半径平方的两倍。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.044,gold,0,'对角线')
      a.box(cx,cy,-.13,2*r*cos(t),2*r*sin(t),.14,green,1,'当前花坛')
      a.path([1,3,5,7,1].map(k=>point(k*pi/4)),cream,2,.035,'面积最大的正方形')
      segment(a,1.34,4.04,1.23,2,cream,'最大面积');segment(a,1.34,1.34+2.7*sin(2*t),.57,2,green,'当前面积')
      result(a,'S = 2R² sin '+2*n+'°')
    }}
  }),
  adjust('两条半径的和 · 正多边形边心距',['边数',3,18,6],['截半','相加','半角'],n=>{
    const t=pi/n
    return {steps:['取正'+n+'边形，连圆心到顶点与邻边中点。直角三角形的圆心角是圆周率除以边数。','外半径乘余弦等于内半径，乘正弦等于半边长。外半径取一时，两半径之和约为'+roundTrig(1+cos(t))+'。','半边长除以两半径之和，正好是这个圆心角一半的正切。移项即得所求。'],demo:a=>{
      const R=1.71
      a.ring(0,.25,0,R,sky,0,'外接圆')
      a.path(range(n+1).map(i=>[R*cos((2*i-1)*t),.25+R*sin((2*i-1)*t),.1]),cream,0,.029,'正多边形')
      a.ring(0,.25,.07,R*cos(t),green,1,'内切圆',.029)
      a.path([[0,.25],[R*cos(t),.25],[R*cos(t),.25+R*sin(t)],[0,.25]],gold,1,.048,'直角三角形')
      a.rod([-R,.25,.19],[R*cos(t),.25+R*sin(t),.19],.033,red,2,'所对圆周角是圆心角的一半')
      a.rod([-R,.25,.19],[0,.25,.19],.033,gold,2,'向左延长一个外半径')
      result(a,'R + r = a / [2 tan(π / '+2*n+')]')
    }}
  })
]
