import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,abs}=Math
const h=(t:number)=>65-55*cos(pi*t/15)
const dt=30/48
const gap=(t:number)=>abs(h(t)-h(t-dt))
const maxGap=110*sin(pi/48)

function wheel(a:Stage,t:number,offset=0){
  const x=-2.34,y=.36,r=1.51,b=y-65*r/55
  a.box(x,b,-.1,4.24,.12,1.14,green,0,'地面')
  for(const k of [-1,1])a.rod([x,y,-.26],[x+1.06*k,b,-.26],.076,cream,0,'支架')
  const frame=a.group(x,y,0,0,'转盘')
  for(const z of [-.13,.13])frame.add(a.ring(0,0,z,r,sky,0,'轮缘',.026))
  for(const j of range(12)){
    const d=j*pi/6
    frame.add(a.rod([0,0,0],[r*cos(d),r*sin(d),0],.023,sky,0,'辐条'))
  }
  a.ball(x,y,.15,.13,cream,0,'轮心离地六十五米')
  a.animate(1,u=>frame.rotation.z=pi*t*u/15)
  for(const j of range(48)){
    const d=-pi/2-j*pi/24,c=j===0?gold:j===offset?red:cream
    const cabin=a.group(0,0,.23,0,j===0?'乘客甲':j===offset?'乘客乙':'座舱')
    cabin.add(a.box(0,-.048,0,.137,.096,.18,c),a.rod([0,0,0],[0,.066,0],.015,c))
    if(j===0||j===offset)cabin.add(a.ball(0,.066,0,.082,c))
    a.animate(1,u=>cabin.position.set(x+r*cos(d+pi*t*u/15),y+r*sin(d+pi*t*u/15)-.066,.23))
  }
  return {x,y,b,r}
}
function heightChart(a:Stage,t:number,offset:number){
  const {b,r}=wheel(a,t,offset)
  const X=(v:number)=>.03+v*.132,Y=(v:number)=>b+v*r/55
  a.rod([0,b,0],[4.14,b,0],.018,cream,0,'地面')
  for(const j of offset?[0,offset]:[0]){
    const c=j?red:gold
    a.path(range(121).map(i=>[X(i/4),Y(h(i/4-dt*j))]),c,1,.03,'座舱高度')
    const dot=a.ball(0,b,.15,.094,c,1,'与轮上座舱同步')
    a.animate(1,u=>dot.position.set(X(t*u),Y(h(t*u-j*dt)),.15))
  }
  const v=Y(h(t)),w=offset?Y(h(t-offset*dt)):b
  if(abs(w-v)>.001)a.rod([X(t),v,.19],[X(t),w,.19],.043,green,2,'竖直差')
  a.ring(X(t),v,.22,.137,green,2,'选中时刻')
}
export const cabinsA:Entry[]=[
  adjust('摩天轮的轮心 · 从最低点上车',['经过的分钟数',0,30,5],['半径','初相','高度'],n=>({
    steps:['直径一百一十米，最高点一百二十米，轮心高六十五米，最低点离地十米。','三十分钟一圈，每分钟转十二度。从最低点出发，初相取负九十度。','第'+n+'分钟，离地约'+roundTrig(h(n),2)+'米。'],
    demo:a=>{heightChart(a,n,0);result(a,'H = 65 − 55 cos(πt/15) ≈ '+roundTrig(h(n),2)+' m')}
  })),
  ['五分钟后 · 为什么还没到轮心高度','经过 从底部逆时针转过六十度，半径指向负三十度。','投影 乘客比轮心低半个半径，即二十七点五米。','加减 轮心高六十五米，减去二十七点五米，离地三十七点五米。',a=>{
    const {r,x,y,b}=wheel(a,5)
    const u=x+r*cos(pi/6)
    a.rod([x,y,.37],[u,y-r/2,.37],.036,gold,1,'半径')
    a.rod([u,y,.37],[u,y-r/2,.37],.036,red,1,'半径的一半')
    a.rod([u,y-r/2,.37],[u,b,.37],.04,green,2,'离地高度')
    a.label('65 − 27.5',[2,.26],2,.55);result(a,'H(5) = 37.5 m')
  }],
  adjust('相邻座舱的时间差 · 角度如何换成分钟',['相差座舱数',1,12,1],['等分','延迟','曲线'],n=>({
    steps:['四十八个座舱均匀分布，每格相差七点五度。','落后'+n+'格，角度差为'+7.5*n+'度，时间差为'+dt*n+'分钟。','把第一个座舱的高度曲线向右平移这段时间，就得到后一个座舱的高度曲线。'],
    demo:a=>{heightChart(a,7.5,n);result(a,'H₂(t) = H₁(t − '+n*dt+')')}
  })),
  adjust('两个座舱谁更高 · 高度差要取绝对值',['时间的十分之一分钟',0,300,50],['同刻','作差','取正'],n=>{
    const t=n/10,d=h(t)-h(t-dt)
    return {steps:['经过'+t+'分钟。甲离地约'+roundTrig(h(t),2)+'米，乙落后一格，离地约'+roundTrig(h(t-dt),2)+'米。','甲减乙约为'+roundTrig(d,2)+'米。负值表示甲更低。','两者高度差约为'+roundTrig(abs(d),2)+'米。观察轮上的两点，不能用两点直线距离替代竖直距离。'],demo:a=>{
      const {x,r,y}=wheel(a,t,1)
      const u=pi*t/15-pi/2
      for(const j of [0,1]){
        const v=u-j*pi/24,H=y+r*sin(v)
        a.rod([x+r*cos(v),H,.38],[.01,H,.38],.017,j?red:gold,1,'水平投影')
      }
      a.path(range(121).map(i=>[.08+.033*i,-1.26+.42*gap(i/4)]),green,1,.039,'高度差')
      a.ball(.08+.132*t,-1.26+.42*abs(d),.2,.124,gold,2,'当前高度差')
      result(a,'|H₁ − H₂| ≈ '+roundTrig(abs(d),2)+' m')
    }}
  }),
  adjust('最大高度差 · 一周内出现几次',['第几个峰',1,2,1],['化积','峰值','时刻'],n=>{
    const t=7.5+dt/2+(n-1)*15
    return {steps:['两高度相减，用和差化积。常数因子为一百一十乘四十八分之一倍圆周率的正弦。','再乘平均方向对应的正弦绝对值，最高为一。所以最大高度差约为7.2米。','在一周内有两个峰。第'+n+'个峰约在'+roundTrig(t,1)+'分钟，相邻两座舱的连线竖直。'],demo:a=>{
      wheel(a,t,1)
      const g=(v:number)=>-1.26+.42*gap(v)
      a.path(range(151).map(i=>[.03+.026*i,g(i/5)]),sky,0,.034,'高度差曲线')
      for(const j of [1,2]){
        const v=7.5+dt/2+(j-1)*15
        a.ring(.03+.13*v,g(v),.19,.158,j===n?gold:green,2,'高度差峰值')
      }
      a.rod([.03+.13*t,g(t),0],[.03+.13*t,-1.26,0],.027,gold,2,'最大高度差')
      result(a,'110 sin(π/48) ≈ '+roundTrig(maxGap,1)+' m')
    }}
  })
]
