import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { slope } from './sumAngleA.ts'

import { phaseWave } from './sectorAreaA.ts'
const {sin,cos,tan,atan,acos,sqrt}=Math
function factors(a:Stage,t:number,top:number,bottom:number,label:string,excluded:number[]){
  circle(a);arm(a,0,t,0,sky);projections(a,t,0)
  for(const d of excluded){
    const p=point(rad(d))
    a.ring(p[0],p[1],.23,.133,red,0,d+"° 不在共同定义域内",.032)
  }
  const d=Math.max(1,Math.abs(top),Math.abs(bottom))
  for(const [i,w] of [top,bottom].entries()){
    const h=1.34-i*1.62
    a.rod([1.2,h,0],[4.1,h,0],.023,cream,1,'以中间为零')
    const c=Math.abs(w)<1e-7?red:i?gold:green
    a.move(a.ball(2.65,h,.19,.12,c,1,'当前值 '+roundTrig(w)),1,[2.65+w*1.35/d,h])
    a.label((i?'分母 ':'分子 ')+roundTrig(w),[2.62,h-.43],1,.39)
  }
  if(Math.abs(bottom)<1e-7)a.ring(2.65,-.28,.26,.221,red,2,'分母为零')
  else arm(a,t,atan(top/bottom),2,gold)
  result(a,label)
}
export const identityA:Entry[]=[
  adjust('平方展开的交叉项 · 二倍角再加倍',['原角度数',0,90,15],['作差','平方','合成'],n=>{
    const t=rad(2*n),x=cos(t),y=sin(t)
    return {steps:['取'+n+'度，先让二倍角的正弦减余弦。','平方展开，两个平方和为一，交叉项是负的两倍正弦乘余弦。','交叉项是四倍角正弦的相反数。两边都约为'+roundTrig((x-y)**2)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      arm(a,t,2*t,1,gold)
      segment(a,1.23,2.53,.86,1,cream,'平方和一')
      if(Math.abs(x*y)>.0001)segment(a,2.53,2.53-2.6*x*y,1.08,1,gold,'交叉项')
      a.ball(1.23+1.3*(x-y)**2,.84,.23,.136,green,2,'差的平方')
      result(a,'(sin 2α − cos 2α)² = 1 − sin 4α')
    }}
  }),
  adjust('两个相差直角的正切相加 · 公分母',['整角度数',-90,90,60],['两角','通分','化简'],n=>{
    const t=rad(n)/2
    return {steps:['取'+n+'度的一半，分别加减四十五度。','通分后分子合成整角正弦，分母是两余弦的积，等于整角余弦的一半。',Math.abs(n)===90?'有一个正切不存在，等式不能代入。':'商等于两倍整角正切，约为'+roundTrig(2*tan(2*t))+'。'],demo:a=>{
      arm(a,0,t+pi/4,0,gold);factors(a,2*t,sin(2*t),cos(2*t)/2,'tan(x/2 + π/4) + tan(x/2 − π/4)',[-90,90])
      arm(a,0,t-pi/4,0,green)
    }}
  }),
  adjust('正弦与余弦之和作分母 · 看清完全平方',['原角度数',-90,135,30],['拼方','分母','约分'],n=>{
    const t=rad(n),v=cos(t)+sin(t)
    return {steps:['一加二倍角正弦，可以写成原角正弦与余弦之和的平方。','取'+n+'度，分母约为'+roundTrig(v)+'。',Math.abs(v)<1e-6?'原式无定义，不能直接填入约分后的零。':'消去一个非零因子，结果约为'+roundTrig(v)+'。'],demo:a=>factors(a,t,v*v,v,'(1 + sin 2φ) / (cos φ + sin φ)',[-45,135])}
  }),
  adjust('斜率化简 · 左右两边都要有意义',['原角度数',-90,90,45],['平方差','同除','例外'],n=>{
    const t=rad(n),v=cos(t)-sin(t)
    return {steps:['取'+n+'度。分子是余弦减正弦的平方，分母是两个平方之差。','先消去余弦减正弦，再把分子分母同除以余弦。',Math.abs(n)===45?'平方差为零，左式无定义。':Math.abs(n)===90?'右侧的正切不存在，也要排除。':'在共同定义域上，两式都约为'+roundTrig(v*v/cos(2*t))+'。'],demo:a=>factors(a,t,v*v,cos(2*t),'(1 − tan α) / (1 + tan α)',[-90,-45,45,90])}
  }),
  adjust('两种半角平方的比 · 正负号上下对应',['原角度数',0,180,60],['分子','分母','作商'],n=>{
    const t=rad(n)
    return {steps:['原角取'+n+'度。一减二倍角余弦等于两倍原角正弦平方。','一加二倍角余弦等于两倍原角余弦平方。',n===90?'分母为零，正切平方无定义。':'作商得到原角正切平方，约为'+roundTrig(tan(t)**2)+'。'],demo:a=>factors(a,t,1-cos(2*t),1+cos(2*t),'(1 − cos 2θ)/(1 + cos 2θ)',[90])}
  }),
  adjust('分子分母都加二倍角正弦 · 哪个因子相同',['原角度数',-45,90,30],['分组','提取','限制'],n=>{
    const t=rad(n),v=2*(cos(t)+sin(t))
    return {steps:['原角取'+n+'度。分子把一减二倍角余弦放在一起，分母把一加二倍角余弦放在一起。','公共因子是两倍原角正弦与余弦之和。剩下的分别是正弦与余弦。',n===-45||n===90?'分母为零，不可约分求值。':'约分后为原角正切，约为'+roundTrig(tan(t))+'。'],demo:a=>factors(a,t,v*sin(t),v*cos(t),'(1 + sin 2θ − cos 2θ)/(1 + sin 2θ + cos 2θ)',[-45,90])}
  }),
  adjust('和角与差角都已知 · 解出两项交叉乘积',['验证路线',1,2,1],['设元','联立','比值'],n=>({
    steps:['两项分别是第一角正弦乘第二角余弦，第一角余弦乘第二角正弦。两项之和为二分之一，差为三分之一。',n===1?'相加再折半，第一项为十二分之五。':'相减再折半，第二项为十二分之一。','第一项是第二项的5倍。两项都非零，所以两个余弦都非零，可以同除以它们的积，得到正切也满足这个关系。'],
    demo:a=>{
      const w=.94
      for(const i of [0,1]){
        segment(a,-3,-3+5*w,1.44-i,0,green,'第一项')
        segment(a,-3+5*w,-3+(i?4:6)*w,1.65-i,1,gold,i?'减第二项':'加第二项')
      }
      for(const i of range(n===1?5:1))a.box(-2.53+w*i,-.65,.1,.83,.54,.28,green,2,'十二分之一')
      result(a,'tan α = 5 tan β')
    }
  })),
  ['分式等于一 · 两条正切路线核对','反求 一减正切与二加正切相等，得到正切为负二分之一，代回分母不为零。','加倍 倍角正切为负三分之四。','平移 原角加四十五度的正切是三分之一，乘负四后与倍角正切相同。',a=>{
    const t=atan(-.5)
    slope(a,t,pi/4,'tan 2θ = −4 tan(θ + π/4) = −4/3')
    arm(a,t,2*t,2,green)
  }],
  adjust('圆周角与圆心角 · 同一条小弧',['圆心角余弦的分子，分母五',-4,4,3],['圆弧','折半','比值'],n=>{
    const t=acos(n/5)
    return {steps:['圆心角余弦是五分之'+n+'，取小于一百八十度的圆心角。','同一小弧所对的圆周角是它的一半，是锐角。','正弦约为'+roundTrig(sin(t/2))+'，余弦约为'+roundTrig(cos(t/2))+'，正切约为'+roundTrig(tan(t/2))+'。'],demo:a=>{
      circle(a);arc(a,0,t,r,0,gold);arm(a,0,t,0,sky)
      a.path([point(0),point(pi),point(t)],green,1,.044,'同一弧所对的圆周角')
      pair(a,t/2);result(a,'tan(θ/2) = √('+ (5-n)+' / '+(5+n)+')')
    }}
  }),
  ['根号十五与根号五 · 公共因子先提取','提出 从两个系数中提出三倍根号五，剩下根号三倍正弦加余弦。','归一 再提出二，得到三十度的相位。','结果 振幅六倍根号五，图象左移三十度。',a=>phaseWave(a,3*sqrt(15),3*sqrt(5))],
  ['二分之三与负二分之根号三 · 改写成余弦','模长 二分之三与负二分之根号三的平方和为三。','配角 提出根号三，余弦系数变成二分之根号三，正弦系数变成负二分之一。','合并 结果是根号三乘自变量加三十度的余弦。',a=>phaseWave(a,-sqrt(3)/2,1.5)],
  ['自变量先除以二 · 周期也要跟着变','归一 根号三乘半角正弦加半角余弦，提出二。','相位 合成半角加三十度的正弦，再乘二。','周期 自变量增加四倍圆周率，内部才正好转满一周。',a=>{
    const g=plot(a,[-2*pi,2*pi,-2.4,2.4])
    g.curve(x=>sqrt(3)*sin(x/2),-2*pi,2*pi)
    g.curve(x=>cos(x/2),-2*pi,2*pi,0,cream)
    const f=(x:number)=>2*sin(x/2+pi/6)
    g.curve(f,-2*pi,2*pi,1,green);g.trace(f,-2*pi,2*pi,1)
    g.mark(2*pi/3,2,2);g.mark(-4*pi/3,-2,2)
    result(a,'2 sin(x/2 + π/6)    T = 4π')
  }],
  ['共同内角四十五度减自变量 · 合角后再化简','归一 根号二除以四与根号六除以四，对应振幅二分之根号二。','合并 把四十五度减自变量看作整体，加上六十度得到一百零五度减自变量。','互余 也可写成二分之根号二乘自变量减十五度的余弦。',a=>{
    const g=plot(a,[-pi,pi,-1,1])
    const f=(x:number)=>sqrt(.5)*sin(rad(105)-x)
    g.curve(x=>sqrt(2)/4*sin(pi/4-x),-pi,pi)
    g.curve(x=>sqrt(6)/4*cos(pi/4-x),-pi,pi,0,cream)
    g.curve(f,-pi,pi,1,gold)
    g.trace(x=>sqrt(.5)*cos(x-pi/12),-pi,pi,2,green)
    result(a,'(√2 / 2) cos(x − π/12)')
  }]
]
