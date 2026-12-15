import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,blue,wood,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,asin}=Math
const phase=-asin(2.2/3),w=pi/20,topTime=(pi/2-phase)/w
const x=-2.29,y=.35,R=1.51
function waterWheel(a:Stage,initial:number,angle:number,H:number,speed=1){
  const base=y-R*H/3
  a.box(x,(base-1.56)/2,-.7,4.09,base+1.56,.33,blue,0,'水面以下')
  a.rod([x-2,base,.59],[x+2,base,.59],.029,sky,0,'以水面为零')
  for(const k of [-1,1]){
    a.rod([x, y,-.43],[x+1.1*k,-1.42,-.43],.075,wood,0,'轮轴支架')
  }
  const g=a.group(x,y,0,0,'筒车')
  for(const z of [-.24,.24]){
    g.add(a.ring(0,0,z,R,wood,0,'竹轮',.042))
    for(const i of range(6)){
      const t=i*pi/6,u=R*cos(t),v=R*sin(t)
      g.add(a.rod([-u,-v,z],[u,v,z],.024,cream,0,'辐条'))
    }
  }
  for(const i of range(12)){
    const t=i*pi/6,u=R*cos(t),v=R*sin(t)
    const tub=a.drum(u,v,0,.112,.62,i?green:gold,0,i?'竹筒':'观察的盛水筒')
    tub.rotation.x=pi/2
    g.add(tub)
  }
  g.add(a.ball(R,0,.37,.141,gold,0,'追踪点'))
  a.rod([x,y,-.47],[x,y,.51],.128,gold,0,'轮心')
  const dot=a.ball(.18,y,.2,.114,gold,1,'高度与时间同步')
  const u=(t:number)=>.14+t*3.82,v=(t:number)=>y+R*sin(initial+2*pi*t*speed)
  a.rod([u(0),base,0],[u(1),base,0],.025,sky,1,'水面高度')
  a.rod([u(0),y,0],[u(1),y,0],.02,cream,1,'轴心高度')
  a.path(range(121).map(i=>[u(i/120),v(i/120)]),green,1,.033,'一个观察时段的高度')
  const line=a.box(0,y,.4,1,.021,.027,gold,1,'同步投影')
  a.animate(1,t=>{
    const b=initial+angle*t,q=u(angle*t/(2*pi*speed)),h=y+R*sin(b),p=x+R*cos(b)
    g.rotation.z=b;dot.position.set(q,h,.23)
    line.position.set((q+p)/2,h,.4);line.scale.x=q-p
  })
  const q=u(angle/(2*pi*speed)),h=y+R*sin(initial+angle)
  if(Math.abs(h-base)>.001)a.rod([q,base,.12],[q,h,.12],.037,h<base?red:gold,2,'相对水面的有向高度')
  a.ring(q,h,.27,.17,gold,2,'当前测点')
}
export const waterWheelA:Entry[]=[
  adjust('盛水筒离水面多高 · 两个零点',['经过的秒数',0,40,10],['轴心','旋转','水面'],n=>{
    const h=3*sin(w*n)
    return {steps:['示例筒车半径三米，轴心高于水面二点二米。从右端与轮心等高处开始计时。','四十秒一周。经过'+n+'秒，盛水筒相对轴心的高度约为'+roundTrig(h)+'米。','换成水面为零，需要加2.2米，得到约'+roundTrig(h+2.2)+'米。'+(h+2.2<0?'负值表示浸入水中。':'')],demo:a=>{
      waterWheel(a,0,w*n,2.2)
      result(a,'H = 3 sin(πt/20) + 2.2 ≈ '+roundTrig(h+2.2)+' m')
    }}
  }),
  adjust('改变轮轴高度 · 何时还能够取水',['轴高的分米数',15,32,24],['抬升','最低点','判断'],n=>({
    steps:['筒车半径三米，轮轴离水面'+n+'分米。','最下方的高度等于轴高减半径，为'+(n-30)+'分米。','只改变轴高，周期不变。'+(n<30?'最低点能进入水中。':n===30?'轮沿恰好接触水面。':'轮沿已经离开水面。')],
    demo:a=>{
      waterWheel(a,pi/2,pi,n/10)
      result(a,'Hmin = '+n+' − 30 = '+(n-30)+' dm')
    }
  })),
  adjust('角速度换算 · 同样二十秒能走多远',['每分钟的半圈数',1,6,3],['转速','时间','读数'],n=>({
    steps:['筒车每分钟转'+n+'个半圈。每秒的弧度数就是'+n+'倍圆周率除以六十。','从最低点出发，二十秒走过'+60*n+'度。','周期约为'+roundTrig(120/n)+'秒。横向看，二十秒内完成约'+roundTrig(n/6)+'圈。'],
    demo:a=>{
      waterWheel(a,-pi/2,n*pi/3,2,n/6)
      result(a,'ω = '+n+'π / 60 rad/s    T ≈ '+roundTrig(120/n)+' s')
    }
  })),
  adjust('改变盛水筒的起点 · 初相怎样进入公式',['起始方向度数',-90,90,30],['起点','转角','合角'],n=>({
    steps:['开始计时时，半径与水平方向成'+n+'度。','经过十秒，半径逆时针转过九十度，方向变为'+(90+n)+'度。','初相加在转角里面。此时高度约为'+roundTrig(3*cos(rad(n))+2)+'米。'],
    demo:a=>{
      waterWheel(a,rad(n),pi/2,2)
      a.rod([x,y,.41],[x+R*cos(rad(n)),y+R*sin(rad(n)),.41],.031,red,0,'初始方向')
      result(a,'H = 3 sin(ωt + φ) + 2')
    }
  })),
  adjust('秒针尖离十二点标记的距离 · 弧还是弦',['经过的秒数',0,60,15],['顺转','半角','距离'],n=>{
    const t=n*pi/30,d=10*sin(t/2)
    return {steps:['秒针长五厘米。经过'+n+'秒，顺时针转过'+6*n+'度。','所求是起点和针尖的直线距离。连接圆心和弦中点，得到半弦等于半径乘半角正弦。',d<1e-7?'两个端点重合，弦长为零。':'半角在零到一百八十度之间，正弦非负。弦长约为'+roundTrig(d)+'厘米。'],demo:a=>{
      a.ring(x,y,0,R,cream,0,'钟面')
      for(const i of range(12)){
        const u=i*pi/6
        a.rod([x+1.32*cos(u),y+1.32*sin(u),0],[x+R*cos(u),y+R*sin(u),0],.034,sky,0,'五秒一格')
      }
      const g=a.group(x,y,.12,0,'秒针')
      g.add(a.rod([0,0,0],[0,R,0],.042,gold),a.ball(0,R,0,.11,gold))
      a.animate(0,u=>g.rotation.z=-t*u)
      const p=[x,y+R,.14],q=[x+R*sin(t),y+R*cos(t),.14],m=[(p[0]+q[0])/2,(p[1]+q[1])/2,.14]
      if(n!==0&&n!==60)a.rod(p,q,.04,green,1,'弦')
      if(n!==30)a.rod([x,y,.13],m,.029,cream,1,'垂直平分')
      a.ball(m[0],m[1],.21,.115,red,1,'弦中点')
      a.path(range(61).map(i=>[.14+i*.064,-1.11+3*sin(i*pi/60)]),green,2,.035,'距离随秒数变化')
      a.ball(.14+n*.064,-1.11+.3*d,.16,.13,gold,2,'当前距离')
      result(a,'d = 10 sin(πt/60) ≈ '+roundTrig(d)+' cm')
    }}
  }),
  adjust('出水时的初相 · 从两个交点里选哪一个',['出水后的秒数',0,40,0],['水线','方向','高度'],n=>{
    const h=2.2+3*sin(phase+n*w)
    return {steps:['半径三米，轮心高二点二米，每分钟转一圈半。水面与轮缘的两个交点高度都为零。','逆时针转动时右侧交点向上。初相的正弦为负十五分之十一，所以取约-0.8232弧度。',n+'秒后高度约为'+roundTrig(h,4)+'米，'+(Math.abs(h)<1e-6?'恰在水面。':h>0?'在水面上方。':'在水面下方。')],demo:a=>{
      waterWheel(a,phase,n*w,2.2)
      for(const i of [-1,1])a.ring(x+i*R*cos(phase),y+R*sin(phase),.62,.16,i>0?gold:red,0,i>0?'出水':'入水')
      result(a,'d = 3 sin(πt/20 + φ) + 2.2')
    }}
  }),
  adjust('出水后到达最高点 · 第一次与下一次',['第几次到顶',1,3,1],['角距','时间','周期'],n=>{
    const t=topTime+40*(n-1)
    return {steps:['逆时针由出水位置走到顶点，首次所转弧度为半个圆周率减初相。','除以每秒二十分之一倍圆周率，首次约为15.24秒。','每过四十秒再到达一次。第'+n+'次约为'+roundTrig(t,2)+'秒，高度五点二米。'],demo:a=>{
      waterWheel(a,phase,w*t,2.2,n)
      result(a,'t ≈ '+roundTrig(t,2)+' s    dmax = 5.2 m')
    }}
  })
]
