import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'

const {sin,cos,tan,acos,sqrt}=Math
function halve(a:Stage,t:number){
  circle(a);arm(a,0,t,0,sky)
  if(t)arc(a,0,t,.91,0,sky)
  arm(a,t,t/2,1,gold);projections(a,t/2,1)
}
function midpoint(a:Stage,t:number,b:number,vertical:boolean,diff:boolean,label:string){
  circle(a)
  const p=point(t+b),q=point(t-b),m=[(p[0]+q[0])/2,(p[1]+q[1])/2,.2]
  for(const u of [t-b,t+b])arm(a,0,u,0,sky)
  a.rod(p,q,.043,cream,1,'和角、差角两点相连')
  a.move(a.ball(q[0],q[1],.25,.11,gold,1,'中点'),1,m)
  const k=vertical?1:0,o=vertical?cy:cx
  const v=diff?p[k]-m[k]:m[k]-o
  const to=(x:number)=>vertical?[2.5,.34+x,.18]:[2.5+x,.34,.18]
  const target=to(v)
  a.rod(to(-r),to(r),.022,cream,0,'半和或半差')
  a.ring(2.5,.34,.14,.08,gold,0,'零点')
  if(Math.abs(v)>.001)a.rod(to(0),target,.047,green,2,'有向长度 '+roundTrig(v/r))
  const from=diff?p:m
  a.move(a.ball(from[0],from[1],.23,.13,green,2,diff?'坐标半差':'坐标半和'),2,target,.47)
  result(a,label)
}
export const halfAngleA:Entry[]=[
  adjust('半角的两个平方 · 直径如何分成两段',['整角度数',10,350,120],['整角','分段','除二'],n=>{
    const t=rad(n),v=cos(t)
    return {steps:['整角为'+n+'度，观察终点在水平直径上的投影。','投影到右端长一减余弦，到左端长一加余弦。它们分别等于半角正弦平方、余弦平方的两倍。','半角正弦平方约为'+roundTrig((1-v)/2)+'，余弦平方约为'+roundTrig((1+v)/2)+'。'],demo:a=>{
      halve(a,t);const x=cx+r*v
      if(Math.abs(sin(t))>.001)a.rod(point(t),[x,cy,.08],.02,cream,0,'投影')
      segment(a,x,cx+r,-1.49,1,red,'一减余弦')
      if(n!==180)segment(a,cx-r,x,-1.49,1,green,'一加余弦')
      for(const [i,u] of [1-v,1+v].entries())if(u>.0001)segment(a,1.26,1.26+1.31*u,1.12-1.33*i,2,i?green:red,'除以二')
      result(a,'sin²(α/2) + cos²(α/2) = 1')
    }}
  }),
  adjust('半角正切平方 · 为什么要排除奇数个半周',['整角度数',150,210,180],['平方','分母','比值'],n=>{
    const t=rad(n)
    return {steps:['把半角正弦平方除以半角余弦平方。','约去二分之一，分母为一加整角余弦，约为'+roundTrig(1+cos(t),5)+'。',n===180?'横坐标为负一，分母消失，半角正切不存在。':'分子是一减整角余弦，除后得到正切平方约为'+roundTrig(tan(t/2)**2)+'。'],demo:a=>{
      halve(a,t);const x=cx+r*cos(t)
      a.ring(x,cy,.2,.15,n===180?red:green,1,'左端重合时分母为零')
      a.rod([1.24,0,0],[4.11,0,0],.028,cream,1,'分母刻度')
      a.move(a.ball(1.24,0,.14,.136,gold,2,'分母 '+roundTrig(1+cos(t),5)),2,[1.24+16*(1+cos(t)),0])
      result(a,n===180?'1 + cos α = 0':'tan²(α/2) = (1 − cos α)/(1 + cos α)')
    }}
  }),
  adjust('半角开方 · 整角同终边还够吗',['整角度数',-360,360,300],['先减半','看符号','选根'],n=>{
    const t=rad(n)/2
    return {steps:['把'+n+'度先除以二，得到'+n/2+'度。','给整角再加一周，半角只增加半周。两个候选点互为对径点，平方相同。','按原半角的位置取根，正弦约为'+roundTrig(sin(t))+'，余弦约为'+roundTrig(cos(t))+'。'],demo:a=>{
      halve(a,t*2);a.rod(point(t),point(t+pi),.03,cream,1,'两种候选')
      a.ring(point(t+pi)[0],point(t+pi)[1],.2,.14,red,1,'另一根')
      pair(a,t);result(a,'θ = '+n/2+'°')
    }}
  }),
  adjust('交叉项相消 · 两个高度取平均',['偏离中心的角度',5,85,40],['两侧','相加','折半'],n=>({
    steps:['以五十度为中心，向两边各偏'+n+'度。','两个正弦展开后，余弦乘正弦的两项一正一负，正好相消。','剩余两项相同，取平均得到五十度的正弦乘偏角余弦，约为'+roundTrig(sin(rad(50))*cos(rad(n)))+'。'],
    demo:a=>midpoint(a,rad(50),rad(n),true,false,'[sin(α+β) + sin(α−β)]/2 = sin α cos β')
  })),
  adjust('和差换元 · 怎么找到中间角',['较大角度数',50,140,80],['联立','反求','相乘'],n=>({
    steps:['两个原角是'+n+'度和四十度。分别看成新角的和与差。','相加再减半得到中心角'+(n+40)/2+'度，相减再减半得到偏角'+(n-40)/2+'度。','两正弦之和等于二倍中心角正弦乘偏角余弦，约为'+roundTrig(sin(rad(n))+sin(rad(40)))+'。'],
    demo:a=>{
      midpoint(a,rad((n+40)/2),rad((n-40)/2),true,false,'sin θ + sin φ = 2 sin((θ+φ)/2) cos((θ−φ)/2)')
      arm(a,0,rad((n+40)/2),1,green)
    }
  })),
  adjust('半角的正切 · 两个有理式的适用范围',['整角度数',0,360,120],['同除','再除','限制'],n=>{
    const t=rad(n)
    return {steps:['整角是'+n+'度。正弦除以一加余弦，化成半角的正切，要求半角余弦非零。','一减余弦除以整角正弦，也能约成半角的正切，但原分母必须非零。',n===180?'两个商都因分母为零而失效。':n%180===0?'半角正切等于零，第二个商没有定义。':'两个商相等，约为'+roundTrig(tan(t/2))+'。'],demo:a=>{
      halve(a,t)
      for(const [i,u] of [1+cos(t),sin(t)].entries()){
        const h=1.24-i*1.5
        a.rod([1.16,h,0],[4.1,h,0],.026,cream,0,'分母刻度')
        a.move(a.ball(2.18,h,.14,.13,Math.abs(u)<.0001?red:green,2,'分母 '+roundTrig(u)),2,[2.18+.93*u,h])
        a.label(i?'sin α':'1 + cos α',[2.6,h-.44],2,.43)
      }
      result(a,n%180?'tan(α/2) ≈ '+roundTrig(tan(t/2)):'sin α = 0')
    }}
  }),
  ['第四象限角取半 · 正弦与余弦一正一负','限制 整角在二百七十度与三百六十度之间，余弦为三分之一。','减半 半角在一百三十五度与一百八十度之间，因此正弦取正，余弦取负。','结果 正弦为三分之根号三，余弦为负三分之根号六。',a=>{
    const t=2*pi-acos(1/3)
    halve(a,t);pair(a,t/2);result(a,'sin(θ/2) = √3/3    cos(θ/2) = −√6/3')
  }],
  adjust('等腰三角形的顶角 · 底角正弦是哪一条边',['顶角余弦的分子，分母二十五',-20,20,7],['作高','互余','取正'],n=>{
    const u=sqrt((1+n/25)/2),v=sqrt(1-u*u)
    return {steps:['顶角余弦为二十五分之'+n+'。两腰都取一，作到底边的高。','高平分顶角。底角与半个顶角互余，底角正弦等于半个顶角的余弦。','取一加顶角余弦的一半，再取正平方根，约为'+roundTrig(u)+'。'],demo:a=>{
      const top=[0,1.85,0],y=1.85-3*u
      a.path([top,[-3*v,y],[3*v,y],top],cream,0,.042,'腰长为一')
      a.rod(top,[0,y,0],.047,green,1,'高')
      a.path([[0,y+.14],[.14,y+.14],[.14,y]],gold,1,.02,'直角')
      a.move(a.ball(0,1.85,.17,.119,gold,2,'底角正弦'),2,[0,y])
      result(a,'sin B = cos(A/2) ≈ '+roundTrig(u))
    }}
  }),
  ['余弦乘正弦 · 两高度相减','展开 把和角与差角的正弦分别展开。','相减 含第一个角正弦的两项被消去。','折半 剩下二倍第一角余弦乘第二角正弦，除以二得到原积。',a=>midpoint(a,pi/3,pi/4,true,true,'cos α sin β = [sin(α+β) − sin(α−β)]/2')],
  ['两个余弦相乘 · 两横坐标取平均','展开 分别写出和角与差角的余弦。','相加 正弦相乘的两项正好抵消。','折半 弦中点的横坐标等于两个余弦相乘。',a=>midpoint(a,pi/4,pi/6,false,false,'cos α cos β = [cos(α+β) + cos(α−β)]/2')],
  ['两个正弦相乘 · 横坐标差的次序','展开 先写差角余弦，再写和角余弦。','相减 前者减后者，余弦乘积被消去，正弦乘积出现两次。','取半 蓝点从差角起算，先取差角余弦才会得到正号。',a=>midpoint(a,pi/3,-pi/6,false,true,'sin α sin β = [cos(α−β) − cos(α+β)]/2')],
  ['两个正弦相减 · 半和取余弦','替换 九十度与三十度，半和是六十度，半差是三十度。','纵差 高度差的一半等于半和的余弦乘半差的正弦。','还原 高度差是它的两倍，即二分之一。',a=>midpoint(a,pi/3,pi/6,true,true,'sin 90° − sin 30° = 2 cos 60° sin 30°')],
  ['两个余弦相加 · 半和半差都取余弦','换元 一百二十度与二十度的半和为七十度，半差为五十度。','中点 弦中点的横坐标等于这两个新角的余弦之积。','加倍 原来的两个横坐标和，是中点横坐标的两倍。',a=>midpoint(a,rad(70),rad(50),false,false,'cos 120° + cos 20° = 2 cos 70° cos 50°')],
  ['余弦差的负号 · 两个正弦相乘','观察 八十度余弦小于二十度余弦，前者减后者为负。','换元 半和五十度，半差三十度，两者正弦都为正。','符号 两个正弦相乘再乘负二，才是原来的横坐标差。',a=>midpoint(a,rad(50),pi/6,false,true,'cos 80° − cos 20° = −2 sin 50° sin 30°')]
]
