import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

export const ratioProofA:Entry[]=[
  adjust('离开坐标轴 · 已知一个坐标能否唯一反推',['已知横坐标或纵坐标',1,2,1],['固定','交点','选符号'],n=>{
    const x=n===1
    return {steps:['设已知的'+(x?'余弦':'正弦')+'是零点六。先画一条'+(x?'竖直':'水平')+'的直线。','另一坐标的平方为一减已知量的平方，开方要保留正负两个根。这里是正负零点八。',x?'正切等于所选的正弦除以余弦，得到正负三分之四。':'正切要除以所选的余弦，得到正负四分之三。原题排除坐标轴，分母非零。'],demo:a=>{
      circle(a)
      const t=x?Math.acos(.6):Math.asin(.6),u=x?-t:pi-t
      a.rod(point(t),point(u),.042,gold,0,'直线上的已知坐标相同')
      for(const [i,v] of [t,u].entries()){
        arm(a,0,v,i+1,i?sky:green)
        a.label('tan ≈ '+roundTrig(Math.tan(v)),[2.41,1.22-1.52*i],i+1,.41)
      }
      result(a,x?'sin α = ±√(1 − cos² α)':'cos α = ±√(1 − sin² α)')
    }}
  }),
  adjust('分解前后 · 哪些角只能代进一边',['角度',0,180,45],['平方差','公因子','定义域'],d=>{
    const t=rad(d),s=Math.sin(t),c=Math.cos(t)
    const valid=![45,90,135].includes(d)
    return {steps:['取'+d+'度。一减两倍正弦余弦的乘积，可以写成余弦与正弦之差的平方。','分母是平方差。在公共定义域内约去一个差因子，再同除以余弦，得到一减正切与一加正切之比。',valid?'当前两式都有定义，值约为'+roundTrig((c-s)/(c+s))+'。':d===90?'正切没有定义，右式不能使用。':d===45?'原式分母为零。即使右式可算，也不能补入原式。':'两式分母为零，不能代入。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      for(const [i,v] of [c-s,c+s].entries()){
        segment(a,2.5,2.5+v,1.47-1.06*i,1,i?sky:green,'分母因子')
        a.ball(2.5+v,1.47-1.06*i,.16,.113,Math.abs(v)<1e-7?red:cream,1,'因子约 '+roundTrig(v))
      }
      for(const u of [pi/4,pi/2,pi*3/4]){
        const [x,y]=point(u)
        a.ring(x,y,.24,.17,red,2,'不在公共定义域内')
      }
      result(a,valid?'(1 − tan x) / (1 + tan x) ≈ '+roundTrig((c-s)/(c+s)):'不能同时代入')
    }}
  }),
  adjust('正切平方减正弦平方 · 从差到积',['锐角度数',10,75,45],['改写','提出','还原'],d=>{
    const t=rad(d),u=Math.sin(t)**2,v=Math.tan(t)**2,b=3.42/Math.max(1,v)
    return {steps:['取'+d+'度。把正弦平方写成正切平方乘余弦平方。','从两项提出正切平方，剩下的一减余弦平方等于正弦平方。','所以原差等于正切平方乘正弦平方，约为'+roundTrig(v*u)+'。整个推导要求余弦非零。'],demo:a=>{
      segment(a,-3.6,-3.6+b*v,1.68,0,sky,'正切平方')
      segment(a,-3.6,-3.6+b*u,.93,0,gold,'正弦平方')
      a.move(a.box(-3.6+b*u/2,.93,.2,b*u,.18,.2,gold,1,'扣去部分'),1,[-3.6+b*u/2,1.68,.2])
      a.box(-3.6+b*v/2,-.42,0,b*v,1.84,.18,sky,1,'以正切平方为底')
      a.box(-3.6+b*v/2,-1.34+.92*u,.21,b*v,1.84*u,.17,green,2,'底乘正弦平方')
      segment(a,-3.6+b*u,-3.6+b*v,1.68,2,green,'剩下的差')
      a.label('sin² α ≈ '+roundTrig(u),[2.05,.47],1,.38)
      result(a,'tan² α − sin² α ≈ '+roundTrig(v-u))
    }}
  }),
  adjust('单位圆上的弦长平方 · 到最右端有多远',['圆心角',0,180,120],['水平差','竖直差','展开'],d=>{
    const t=rad(d),x=Math.cos(t)
    return {steps:['圆心角取'+d+'度，最右端的横坐标是一，另一端是余弦。','两端横坐标之差的平方，加上纵坐标之差的平方，就得到这条弦的长度平方。','展开后正弦平方和余弦平方合成一，结果是二减两倍余弦，约为'+roundTrig(2-2*x)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky)
      const [u,v]=point(t)
      a.ball(cx+r,cy,.23,.13,gold,0,'固定端点')
      if(d)a.rod([cx+r,cy,.09],[u,cy,.09],.043,green,1,'水平差')
      if(d>0&&d<180)a.rod([u,cy,.14],[u,v,.14],.038,red,1,'竖直差')
      a.ring(u,cy,.2,.16,green,1,'投影点')
      if(d)a.rod(point(0),point(t),.054,gold,2,'弦')
      a.box(2.47,.48,0,Math.max(.02,Math.sqrt(2-2*x)),Math.max(.02,Math.sqrt(2-2*x)),.23,gold,2,'弦长为边的正方形')
      result(a,'弦长² = 2 − 2cos β ≈ '+roundTrig(2-2*x))
    }}
  }),
  adjust('四次方相加 · 哪两块面积被扣去',['锐角度数',5,85,45],['单位方形','混合项','余下'],d=>{
    const u=Math.sin(rad(d))**2
    return {steps:['用'+d+'度的正弦平方与余弦平方分割两条边，边长之和是一。','沿切口取出两个相同面积的长方形。每块面积等于正弦平方乘余弦平方。','留下的两个正方形面积之和就是四次方和，约为'+roundTrig(1-2*u*(1-u))+'。'],demo:a=>{
      const w=3.23*u,h=3.23-w
      a.box(-1.78+w/2,-1.36+w/2,0,w,w,.18,green,0,'正弦四次方')
      a.box(1.45-h/2,1.87-h/2,0,h,h,.18,sky,0,'余弦四次方')
      a.move(a.box(-1.78+w/2,1.87-h/2,0,w,h,.18,gold,0,'一个混合项'),1,[-1.78-w/2,1.87-h/2,.3])
      a.move(a.box(1.45-h/2,-1.36+w/2,0,h,w,.18,gold,0,'另一个混合项'),1,[1.45+h/2,-1.36+w/2,.3])
      a.rod([-1.78,-1.36,.16],[1.45,1.87,.16],.023,cream,2,'两个正方形的对角线')
      result(a,'sin⁴ α + cos⁴ α ≈ '+roundTrig(u*u+(1-u)**2))
    }}
  }),
  adjust('和差同除 · 正切已知怎样求分式',['正切值',-3,5,2],['方向','同除','分母'],n=>{
    const t=Math.atan(n)
    return {steps:['正切为'+n+'。求正弦与余弦的和除以它们的差。正切存在，所以余弦非零。','分子和分母都除以余弦，得到正切加一除以正切减一。这里分子变为'+(n+1)+'，分母变为'+(n-1)+'。',n===1?'分母为零，原式没有定义。':'代入得到的比值按三位小数取近似，约等于'+roundTrig((n+1)/(n-1))+'。把方向换到对面，比值也不变。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.04,sky,0,'正切决定斜率')
      for(const i of [1,-1]){
        const y=.4+.63*i
        segment(a,2.24,2.24+(n+i)*.32,y,1,i>0?gold:green,'同除后的有向量')
        a.ball(2.24+(n+i)*.32,y,.2,.117,n+i?cream:red,1,'值 '+(n+i))
      }
      arm(a,t,t+pi,2,gold)
      result(a,n===1?'tan α − 1 = 0':'(tan α + 1)/(tan α − 1) ≈ '+roundTrig((n+1)/(n-1)))
    }}
  }),
  adjust('根号内配方 · 第二象限要保留绝对值',['第二象限角度',95,175,150],['同分母','开平方','相减'],d=>{
    const t=rad(d),s=Math.sin(t),c=Math.cos(t)
    return {steps:['角取'+d+'度。把一加正弦与一减正弦之比的平方根，减去倒数的平方根。','两个根式内部都配成以余弦平方为分母的式子。开方后分母是余弦的绝对值，第二象限等于负余弦。','分子相减剩两倍正弦，所以得到负二倍正切，约为'+roundTrig(-2*Math.tan(t))+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,0)
      const [u]=point(t)
      a.move(a.ball(u,cy,.2,.14,green,1,'横坐标取绝对值'),1,[cx-c*r,cy],.53)
      segment(a,1.18,1.18+1.43*(1+s),1.46,1,sky,'一加正弦')
      segment(a,1.18,1.18+1.43*(1-s),.55,1,gold,'一减正弦')
      segment(a,1.18,1.18+2.86*s,-.54,2,green,'分子之差')
      result(a,'2sin α / |cos α| ≈ '+roundTrig(-2*Math.tan(t)))
    }}
  }),
  ['从平方和构造等式 · 换一个分母试试','配对 将一减余弦和一加余弦配成一对，它们的积是一减余弦平方。','换元 利用单位圆的平方和，乘积等于正弦平方。','分式 假设正弦不为零，就能同时除以正弦和一减余弦，得到另一条分式等式。',a=>{
    circle(a);arm(a,0,pi/3,0,cream);projections(a,pi/3,0)
    segment(a,cx-r,cx+r/2,cy-.2,0,green,'一加余弦')
    segment(a,cx+r/2,cx+r,cy-.2,0,gold,'一减余弦')
    a.box(2.37,.97,0,2.7,.9,.17,green,1,'长方形面积对应正弦平方')
    const w=1.8*Math.sqrt(.75)
    a.box(2.37,-.71,.2,w,w,.17,gold,2,'等面积正方形')
    result(a,'sin x/(1 − cos x) = (1 + cos x)/sin x')
  }],
  adjust('两种幂差 · 先算六十度再换角',['角度',0,180,60],['平方差','四次差','比较'],d=>{
    const t=rad(d),u=Math.sin(t)**2,v=Math.cos(t)**2
    return {steps:['代入'+d+'度。正弦平方减余弦平方约为'+roundTrig(u-v)+'。','分别将两个平方再平方，然后相减，约为'+roundTrig(u*u-v*v)+'。','两项之差按当前精度都等于'+roundTrig(u-v)+'。数值试验可以提出猜想，仍要证明。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      for(const j of [1,2]){
        const y=2.47-1.33*j
        segment(a,1.24,1.24+2.74*u**j,y,j-1,green,'正弦的幂')
        segment(a,1.24,1.24+2.74*v**j,y-.4,j-1,red,'余弦的幂')
        a.ball(2.61+1.37*(u**j-v**j),y-.73,.22,.126,gold,2,'有向差')
      }
      result(a,'sin² α − cos² α = sin⁴ α − cos⁴ α')
    }}
  }),
  ['用平方差证明幂差相同 · 因子一从哪里来','拆开 以正弦平方和余弦平方作两条边长。把较小正方形从较大正方形中去掉。','拼接 剩下的两条长方形拼到一起，宽为两边之差，长为两边之和。','恒等 两边之和恒为一。代数分解也允许差为零或负数，所以正弦四次方减余弦四次方恒等于对应的平方差。',a=>{
    a.box(-2,.89,0,1,1,.23,red,0,'要去掉的正方形')
    const strip=a.box(-.5,.89,.05,2,1,.24,sky,0,'上方横条')
    a.move(strip,1,[1.86,1.24,.12])
    const shift=a.group(0,0,0,0,'接到右边')
    shift.add(strip)
    a.animate(2,u=>{shift.position.set(1.5*u,-1.5*u,.5*Math.sin(pi*u));strip.rotation.z=pi*u/2})
    a.move(a.box(-1,-.61,0,3,2,.24,green,0,'下方长条'),1,[1.36,-.26,.12])
    result(a,'(sin² α − cos² α)(sin² α + cos² α)')
  }]
]
