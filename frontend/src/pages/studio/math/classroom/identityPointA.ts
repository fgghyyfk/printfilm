import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'

import { circle,arm,projections,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

function candidates(a:Stage,y:number){
  const x=Math.sqrt(1-y*y),h=cy+y*r
  a.rod([cx-r,h,0],[cx+r,h,0],.035,cream,0,'正弦给出高度')
  for(const k of [-1,1]){
    const b=cx+k*r*x
    a.ball(b,h,.21,.126,k<0?sky:gold,1,k<0?'余弦为负':'余弦为正')
    a.rod([b,h,.1],[b,cy,.1],.027,k<0?sky:gold,1,'横坐标的两种可能')
  }
}
function strip(a:Stage,x:number,h:number,s:number,c:number){
  if(x)segment(a,2.45,2.45+1.42*x,h,s,c,'有向数值')
  a.ball(2.45+1.42*x,h,.18,.11,c,s,String(roundTrig(x)))
}
export const identityPointA:Entry[]=[
  adjust('单位圆的平方和 · 轴上的角还成立吗',['直角的六分之几',0,24,8],['投影','平方','相加'],k=>{
    const t=k*pi/12,u=Math.cos(t)**2,v=Math.sin(t)**2
    return {steps:['取'+15*k+'度，单位圆的横纵坐标分别对应余弦和正弦。','以两条投影的长度为边作正方形，面积分别约为'+roundTrig(u)+'和'+roundTrig(v)+'。','面积和等于半径的平方，恒为一。即使一个投影为零，另一个平方仍等于一。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      for(const [x,w,c] of [[1.76,u,green],[3.37,v,red]]){
        const b=1.39*Math.sqrt(w)
        if(b>.001)a.box(x,1,0,b,b,.16,c,1,'面积约 '+roundTrig(w))
      }
      segment(a,1.1,1.1+3*u,-.69,2,green,'余弦平方');segment(a,1.1+3*u,4.1,-.69,2,red,'正弦平方')
      result(a,'cos² α + sin² α = 1')
    }}
  }),
  adjust('正弦给定负五分之三 · 余弦的两个符号',['所在象限',3,4,3],['水平线','开方','选择'],n=>{
    const x=n===3?-.8:.8
    return {steps:['纵坐标固定为负零点六，水平线和圆相交两次。','余弦平方等于一减零点三六，开方以后绝对值为零点八。','选择第'+n+'象限，余弦为'+x+'，正切为'+(-.6/x).toFixed(2)+'。若没有象限条件，两组答案要一起保留。'],demo:a=>{
      circle(a);candidates(a,-.6);arm(a,0,Math.atan2(-.6,x),2,green)
      strip(a,x,1.1,2,green);strip(a,0-.6/x,-.13,2,gold)
      result(a,'cos α = '+x+'    tan α = '+(-.6/x).toFixed(2))
    }}
  }),
  adjust('共轭因子消去分母 · 先排除竖直方向',['角度',60,120,75],['范围','配对','约分'],d=>{
    const t=rad(d),s=Math.sin(t),c=Math.cos(t)
    return {steps:['取'+d+'度，比较余弦除以一减正弦，与一加正弦除以余弦。先检查两个分母。',d===90?'余弦等于零，一减正弦也是零。':'左式分子和分母同乘一加正弦。分母化为一减正弦平方，也就是余弦平方。',d===90?'原式没有定义，不能约分。':'约去非零的余弦后得到右式，两个值都约为'+roundTrig((1+s)/c)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      strip(a,(1+s)/2,1.45,1,sky);strip(a,(1-s)/2,.51,1,gold)
      strip(a,c*c,-.59,2,d===90?red:green)
      result(a,d===90?'分母为 0':'cos x / (1 − sin x) = (1 + sin x) / cos x')
    }}
  }),
  adjust('交叉相乘的面积证明 · 两个矩形等积',['正弦的十分数',-9,9,6],['边长','等积','反推'],n=>{
    const s=n/10,c=Math.sqrt(1-s*s)
    return {steps:['取正弦为'+s+'，作长宽为一加正弦和一减正弦的矩形。','面积为一减正弦平方，即'+roundTrig(c*c)+'，等于以余弦绝对值为边的正方形面积。','这就验证了交叉相乘的等式。反推分式相等时，仍要确认分母不等于零。'],demo:a=>{
      a.box(-2,.42,0,1.82*(1+s),1.82*(1-s),.18,sky,0,'一加正弦乘一减正弦')
      a.box(2,.42,0,1.82*c,1.82*c,.18,gold,1,'余弦平方')
      for(const x of [-2,2])segment(a,x-1.21,x-1.21+2.42*c*c,-1.58,2,green,'同一面积')
      result(a,'(1 − sin x)(1 + sin x) = cos² x')
    }}
  }),
  adjust('余弦已知且在第三象限 · 选择负平方根',['分母为五时的分子绝对值',1,4,4],['横坐标','开方','商'],n=>{
    const x=-n/5,y=-Math.sqrt(1-x*x)
    return {steps:['横坐标为'+x+'，穿过上下两点。','第三象限的纵坐标取负平方根，正弦约为'+roundTrig(y)+'。','负数除以负数，正切为正，约为'+roundTrig(y/x)+'。'],demo:a=>{
      circle(a)
      const u=cx+x*r
      a.rod([u,cy-r,.1],[u,cy+r,.1],.028,cream,0,'已知横坐标')
      for(const h of [y,-y])a.ball(u,cy+h*r,.17,.13,h<0?green:red,1,h<0?'保留':'排除')
      arm(a,0,Math.atan2(y,x),2,gold);strip(a,y,.83,2,green)
      result(a,'sin α ≈ '+roundTrig(y)+'    tan α ≈ '+roundTrig(y/x))
    }}
  }),
  adjust('正切等于负根号三 · 直线的两条射线',['选择第二或第四象限',1,2,1],['斜率','交点','两解'],n=>{
    const t=n===1?2*pi/3:-pi/3
    return {steps:['正切等于负根号三，所以过原点的直线向右下倾斜。','与单位圆相交两次，两个点都符合这个斜率。','选第'+(n===1?'二':'四')+'象限，余弦为'+roundTrig(Math.cos(t))+'，正弦约为'+roundTrig(Math.sin(t))+'。另一组的两个符号同时反过来。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.038,sky,0,'斜率为负根号三')
      for(const v of [t,t+pi]){
        const [x,y]=point(v)
        a.ring(x,y,.22,.18,cream,1,'同一个正切')
      }
      arm(a,0,t,2,gold);projections(a,t,2)
      result(a,n===1?'(−1/2, √3/2)':'(1/2, −√3/2)')
    }}
  }),
  adjust('正弦近似值 · 正负两组都要算',['正弦的百分数',1,99,35],['数值','符号','精度'],n=>{
    const y=n/100,x=Math.sqrt(1-y*y)
    return {steps:['正弦为'+y+'，终边可能在第一或第二象限。','用平方关系求得余弦的绝对值约为'+x.toFixed(2)+'。','保留中间精度计算正切，绝对值约为'+(y/x).toFixed(2)+'。正弦为正，所以正切和余弦同号。'],demo:a=>{
      circle(a);candidates(a,y)
      strip(a,x,1.23,2,gold);strip(a,-x,.17,2,sky)
      result(a,'|cos θ| ≈ '+x.toFixed(2)+'    |tan θ| ≈ '+(y/x).toFixed(2))
    }}
  }),
  adjust('同角约分 · 上下同式还要查零点',['锐角度数',15,75,45],['分子','分母','边界'],n=>{
    const t=rad(n),v=n===45?0:Math.cos(2*t)
    return {steps:['取'+n+'度，分子是两倍余弦平方减一。用平方和替换一，得到余弦平方减正弦平方。','分母是一减两倍正弦平方。一样替换，得到相同的差，约为'+roundTrig(v)+'。',n===45?'分母为零，原分式没有定义。':'分母非零，相同两式相除等于一。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      strip(a,v,1.28,0,sky);strip(a,v,.41,1,gold)
      a.ring(2.45+1.42*v,.41,.29,.22,v?green:red,2,v?'可以相除':'分母为零')
      result(a,v?'(2cos² α − 1) / (1 − 2sin² α) = 1':'0 / 0 无定义')
    }}
  })
]
