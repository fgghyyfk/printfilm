import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'
import { combine } from './chordProofA.ts'

const {sqrt,cos,sin,tan,asin,acos,atan2}=Math
function fourth(a:Stage,t:number,label:string){
  circle(a);arm(a,0,t,0,sky)
  arm(a,t,2*t,1,gold)
  const v=cos(t)**4,w=sin(t)**4
  for(const [j,q] of [v,w].entries()){
    if(q>1e-7)segment(a,1.34,1.34+q*2.6,1.42-.53*j,1,j?sky:green,j?'正弦四次方':'余弦四次方')
  }
  segment(a,1.34,1.34+2.6*(v+w),.14,2,gold,'四次方之和')
  result(a,label)
}
export const finalPowersA:Entry[]=[
  adjust('第三象限取半 · 差的平方只需要原角正弦',['余弦分子，分母五',-4,-1,-3],['符号','平方','相减'],n=>{
    const t=2*pi-acos(n/5)
    return {steps:['原角在第三象限，余弦是五分之'+n+'，正弦约为'+roundTrig(sin(t))+'。','把半角正弦减余弦的差平方。两个平方和为一，交叉项是原角正弦的相反数。','一减负数得到约'+roundTrig(1-sin(t))+'，结果大于一。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0);arm(a,t,t/2,1,gold)
      segment(a,1.17,2.58,.87,1,cream,'一');segment(a,2.58,2.58-1.41*sin(t),.87,2,green,'减负正弦')
      result(a,'(sin(θ/2) − cos(θ/2))² = 1 − sin θ')
    }}
  }),
  adjust('给半角的差反求正弦 · 平方消掉符号',['差的分子，分母五',-5,5,1],['有向差','平方','反求'],n=>{
    const d=n/5,t=pi/4+asin(d/sqrt(2))
    return {steps:['已知半角正弦减余弦等于五分之'+n+'。','平方后等于一减原角正弦。差为负时，平方仍然非负。','因此正弦为'+roundTrig(1-d*d)+'。这里画出一组满足条件的角。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      arm(a,t,2*t,1,green)
      a.rod([1.27,.52,0],[4.09,.52,0],.028,cream,0,'一')
      a.move(a.ball(4.09,.52,.12,.125,green,2,'扣去平方'),2,[4.09-2.82*d*d,.52])
      result(a,'sin α = 1 − ('+n+'/5)²')
    }}
  }),
  adjust('四次和等于九分之五 · 二倍角有两个符号',['符号编号',1,2,1],['完全平方','乘积','取根'],n=>{
    const v=(n===1?1:-1)*sqrt(8)/3
    return {steps:['把正弦平方与余弦平方的和再平方，得一。它比四次和多两倍的平方乘积。','四次和为九分之五，得到二倍角正弦的平方为九分之八。','第'+n+'个候选值约为'+roundTrig(v)+'。没有象限条件，正负两个值都保留。'],demo:a=>{
      fourth(a,asin(v)/2,'sin 2θ = ±2√2 / 3')
      a.ring(point(-asin(v))[0],point(-asin(v))[1],.23,.152,red,1,'另一种符号')
    }}
  }),
  adjust('二倍角余弦求四次和 · 和差各平方',['余弦分子，分母五',-5,5,3],['和差','相加','折半'],n=>{
    const t=acos(n/5)
    return {steps:['正弦平方与余弦平方相加为一，余弦平方减正弦平方为五分之'+n+'。','和与差分别平方再相加，交叉项消去，得到两倍四次和。','取平均，四次和等于'+roundTrig((1+(n/5)**2)/2)+'。'],demo:a=>fourth(a,t/2,'cos⁴θ + sin⁴θ = (1 + cos²2θ)/2')}
  }),
  adjust('两条余弦式相除 · 先确认分母非零',['和角余弦分子，分母五',-3,3,1],['相加','相减','作商'],n=>({
    steps:['差角余弦为五分之三，和角余弦为五分之'+n+'。两式相加得两倍余弦乘积。','差角余弦减和角余弦，得两倍正弦乘积。',n===-3?'余弦乘积为零，正切乘积不存在。':'用差除以和，正切乘积约为'+roundTrig((3-n)/(3+n))+'。'],
    demo:a=>{
      circle(a)
      const t=acos(n/5),u=acos(.6)
      arm(a,0,t,0,sky);arm(a,0,u,0,green)
      if(n!==3)segment(a,1.37,1.37+.41*(3-n),1.19,1,gold,'分子')
      if(n!==-3)segment(a,1.37,1.37+.41*(3+n),.22,1,green,'分母')
      a.ring(1.37+.41*(3+n),.22,.16,.179,n===-3?red:green,2,'和为零时不能除')
      result(a,n===-3?'cos α cos β = 0':'tan α tan β = '+(3-n)+' / '+(3+n))
    }
  })),
  adjust('两个单位向量相加 · 已知终点求夹角余弦',['横坐标和的分母',1,6,2],['合向量','平方','消去'],n=>{
    const x=1/n,y=1/3,L=Math.hypot(x,y),t=atan2(y,x),d=acos(L/2)
    return {steps:['两个单位圆点的横坐标之和为'+n+'分之一，纵坐标之和为三分之一。','合向量的长度平方约为'+roundTrig(L*L)+'。展开也等于二加两倍差角余弦。','减二除以二，余弦约为'+roundTrig((L*L-2)/2)+'。'],demo:a=>{
      circle(a)
      const p=point(t+d),q=point(t-d),v=point(t,r*L)
      for(const m of [p,q]){a.rod([cx,cy,.14],m,.036,sky,0,'单位向量');a.rod(m,v,.026,cream,1,'平移另一向量')}
      a.rod([cx,cy,.17],v,.054,gold,1,'合向量');arc(a,t-d,t+d,.6,2,green)
      result(a,'cos(α − β) ≈ '+roundTrig((L*L-2)/2))
    }}
  }),
  adjust('四倍角与二倍角的正号组合 · 反推余弦四次方',['原角度数',0,90,30],['降倍','配方','还原'],n=>{
    const t=rad(n)
    return {steps:['原角为'+n+'度。用两倍二倍角余弦平方减一替换四倍角余弦。','加四倍二倍角余弦与三，配成二乘一加二倍角余弦的和的平方。','括号内为两倍余弦平方，所以原式为八倍余弦四次方，约为'+roundTrig(8*cos(t)**4)+'。'],demo:a=>{
      fourth(a,t,'cos 4α + 4 cos 2α + 3 = 8 cos⁴α')
      arm(a,2*t,4*t,2,red)
    }}
  }),
  adjust('完全平方除以公共因子 · 别把负四十五度放回来',['原角度数',-90,90,15],['分解','约分','排除'],n=>({
    steps:['原角取'+n+'度。分子一加二倍角正弦，等于原角正弦与余弦之和的平方。','分母是两倍余弦乘这个和，先看两因子是否为零。',n===-45||Math.abs(n)===90?'原式无定义，不能约掉零因子。':'约分得二分之一加二分之一倍正切，约为'+roundTrig((1+tan(rad(n)))/2)+'。'],
    demo:a=>{
      const t=rad(n)
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      for(const j of [-90,-45,90]){
        const p=point(rad(j));a.ring(p[0],p[1],.2,.171,red,1,'禁点 '+j+'°')
      }
      const v=2*cos(t)*(sin(t)+cos(t))
      a.rod([1.21,.6,0],[4,.6,0],.023,cream,1,'分母刻度')
      a.move(a.ball(1.76,.6,.21,.12,gold,2,'分母 '+roundTrig(v)),2,[1.76+.89*v,.6])
      result(a,'cos α (sin α + cos α) ≠ 0')
    }
  })),
  adjust('夹在两角中间的余弦 · 通分后用正弦差',['第一角度数',-40,90,25],['分母','和差化积','相消'],n=>({
    steps:['第一角取'+n+'度，第二角三十度。先检查第一角的正弦。','把二倍第一角加第二角的正弦，减去第二角的正弦，得到两倍第一角正弦乘两角和的余弦。',n===0?'分母为零，两边分式都无定义。':'移项再除以第一角正弦，结果为第二角正弦与第一角正弦之比，约为'+roundTrig(.5/sin(rad(n)))+'。'],
    demo:a=>{
      circle(a);const t=rad(n),b=pi/6
      arm(a,0,b,0,sky);arm(a,0,2*t+b,0,gold)
      arm(a,0,t+b,1,green)
      if(n)a.rod(point(b),point(2*t+b),.033,cream,1,'纵坐标差')
      projections(a,t,2);a.ring(point(t)[0],point(t)[1],.22,.156,n?green:red,2,'确认分母')
      result(a,n?'sin β / sin α ≈ '+roundTrig(.5/sin(t)):'sin α = 0')
    }
  })),
  adjust('四次幂相除 · 分母何时为零',['原角度数',0,90,40],['上式','下式','相除'],n=>{
    const t=rad(n)
    return {steps:['原角为'+n+'度，分子三减四倍二倍角余弦再加四倍角余弦，可化成八倍正弦四次方。','分母中间一项是加号，得到八倍余弦四次方。',n===90?'余弦为零，商无定义。':'约去八，得正切四次方，约为'+roundTrig(tan(t)**4)+'。'],demo:a=>{
      fourth(a,t,n===90?'cos A = 0':'sin⁴A / cos⁴A = tan⁴A')
      a.ring(1.34+2.6*cos(t)**4,1.42,.18,.142,n===90?red:green,2,'分母中的余弦四次方')
    }}
  }),
  adjust('正弦减余弦已知 · 乘积与和的符号',['差的分子，分母五',-4,4,1],['平方','定号','差角'],n=>{
    const d=n/5,u=sqrt(2-d*d),t=pi/4+asin(d/sqrt(2))
    return {steps:['原角在零到半周之间，正弦减余弦为五分之'+n+'。平方后得二倍角正弦为'+roundTrig(1-d*d)+'。','正弦非负，且差的绝对值小于一，因此余弦也为正。和为'+roundTrig(u)+'左右。','二倍角余弦等于差乘和的相反数。二倍角减四十五度的正弦约为'+roundTrig(sin(2*t-pi/4))+'。'],demo:a=>{
      combine(a,2*t,-pi/4,'sin(2α − π/4) ≈ '+roundTrig(sin(2*t-pi/4)),true)
      arm(a,0,t,0,cream)
    }}
  }),
  adjust('给出偏移角余弦 · 先辨认第四象限',['余弦的分子，分母五',3,4,3],['范围','还原','代入'],n=>{
    const u=2*pi-acos(n/5),t=u-pi/4,v=(sin(2*t)+2*sin(t)**2)/(1-tan(t))
    return {steps:['原角大于二百五十五度且小于三百一十五度。加四十五度后在第四象限，余弦为五分之'+n+'，正弦取负。','减回四十五度，原角正切约为'+roundTrig(tan(t))+'。分母是一减这个值。','把二倍角正弦与两倍正弦平方相加再除以分母，结果约为'+roundTrig(v)+'。'],demo:a=>{
      combine(a,u,-pi/4,'x ≈ '+roundTrig(t*180/pi)+'°    商 ≈ '+roundTrig(v))
      arc(a,rad(255),rad(315),r,0,green)
    }}
  }),
  adjust('把两条已知式合在一起 · 消去中间角',['中间角度数',0,90,30],['平方','代换','二倍角'],n=>{
    const t=rad(n),x=sin(t)*cos(t),v=1-2*x
    return {steps:['中间角取'+n+'度。正弦加余弦等于两倍第一角正弦，平方得到一加两倍乘积。','乘积等于第二角正弦平方。移项得到二倍第一角的余弦乘二，等于二倍第二角的余弦。','双方再平方，都约为'+roundTrig(v*v)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      const p=asin((sin(t)+cos(t))/2),q=asin(sqrt(x))
      arm(a,0,2*p,1,green);arm(a,0,2*q,1,gold)
      for(const [j,u] of [2*cos(2*p),cos(2*q)].entries())a.move(a.ball(1.25,1-j*.66,.22,.125,j?gold:green,2,'相等的值'),2,[1.25+2.51*u,1-j*.66])
      result(a,'4 cos²(2α) = cos²(2β)')
    }}
  })
]
