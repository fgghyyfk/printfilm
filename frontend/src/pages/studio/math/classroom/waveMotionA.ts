import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,red,gold,green,cream,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos}=Math
function track(a:Stage,R:number,w:number,p:number,t:number){
  const x=-2.8,y=.32,k=1.43/Math.max(1,R),X=(v:number)=>-.94+5*v/Math.max(2*pi,2*pi/w)
  a.ring(x,y,0,k,cream,0,'单位圆',.023)
  a.ring(x,y,0,k*R,sky,0,'半径等于振幅',.032)
  a.rod([x-1.53,y,0],[4.16,y,0],.018,cream,0,'水平直径')
  a.rod([X(0),-1.2,0],[X(0),1.96,0],.018,cream,0,'计时起点')
  const g=a.group(x,y,.16,0,'动半径')
  g.add(a.rod([0,0,0],[R*k,0,0],.041,gold),a.ball(R*k,0,0,.111,gold))
  const dot=a.ball(X(0),y,.14,.12,green,1,'函数值')
  const line=a.box(X(0),y,.1,1,.022,.02,gold,1,'同一纵坐标')
  a.animate(1,u=>{
    const theta=p+t*w*u,h=y+R*k*sin(theta),l=x+R*k*cos(theta),q=X(u*t)
    g.rotation.z=theta;dot.position.set(q,h,.15)
    line.position.set((q+l)/2,h,.1);line.scale.x=q-l
  })
  a.path(range(121).map(i=>{const z=i*pi/60;return [X(z),y+k*sin(z)]}),cream,0,.021,'标准正弦')
  a.path(range(121).map(i=>{const z=i*pi/60;return [X(z/w),y+R*k*sin(p+z)]}),green,2,.042,'一周期')
  a.ring(X(t),y+R*k*sin(p+t*w),.15,.168,gold,2,'选中的点')
}
const scales=[1/3,1/2,2,3]
export function reshape(a:Stage,w:number,p:number,R:number,scaleFirst:boolean){
  const g=plot(a,[-pi,2*pi,-2.45,2.45])
  const f=(x:number)=>sin(w*x+p)
  g.curve(sin,-pi,2*pi)
  g.curve(x=>scaleFirst?sin(w*x):sin(x+p),-pi,2*pi,0,cream,scaleFirst?'先横向伸缩':'先平移')
  g.curve(f,-pi,2*pi,1,gold,'平移与横向伸缩后')
  g.curve(x=>R*f(x),-pi,2*pi,2,green,'纵向伸缩后')
  for(const i of range(9)){
    const t=i*pi/4,x=(t-p)/w,y=sin(t)
    if(x>2*pi)continue
    const b=a.ball(g.X(t),g.Y(y),.24,.088,gold,0,'随变换移动的点')
    const u=scaleFirst?t/w:t-p
    a.animate(0,v=>b.position.x=g.X(t+(u-t)*v))
    const m=a.ball(g.X(u),g.Y(y),.26,.079,green,1,'最后位置')
    a.animate(1,v=>m.position.x=g.X(u+(x-u)*v))
    a.animate(2,v=>m.position.y=g.Y(y*(1+v*(R-1))))
  }
}
export const waveMotionA:Entry[]=[
  adjust('匀速运动的三个参数 · 回到单位圆',['经过的十二分之一圈数',0,12,4],['特例','投影','曲线'],n=>({
    steps:['半径是一，角速度是每秒一弧度，起点在正右方，初相为零。','走过'+n*30+'度，经过约'+roundTrig(n*pi/6)+'秒。此时的高度就是对应角的正弦。','让时间沿横轴增加，把高度记在纵轴上，一周画出一个周期。'],
    demo:a=>{track(a,1,1,0,n*pi/6);result(a,'A = 1    ω = 1    φ = 0')}
  })),
  adjust('同一个终点 · 起点提前了多少',['初始方向度数',-60,60,30],['起点','到达','横移'],n=>({
    steps:['起始位置相对正右方转过'+n+'度。角速度取每秒一弧度，目标是最高点。','走到目标需要约'+roundTrig(pi/2-rad(n))+'秒。',n===0?'与标准曲线重合。':n>0?'到达提前，整条曲线向左平移。':'到达推迟，整条曲线向右平移。'],
    demo:a=>{track(a,1,1,rad(n),pi/2-rad(n));a.ring(-2.8,1.75,.23,.15,red,0,'共同目标');result(a,'Δx = −φ ≈ '+roundTrig(-rad(n)))}
  })),
  adjust('角速度翻倍或减半 · 位置相同时间不同',['速度档位',1,4,3],['起点','时间比','周期'],n=>{
    const w=scales[n-1]
    return {steps:['从三十度开始，角速度为每秒约'+roundTrig(w)+'弧度。','达到同一位置的时间是原来的约'+roundTrig(1/w)+'倍，点的高度不变。','一个周期也是原来的约'+roundTrig(1/w)+'倍，约为'+roundTrig(2*pi/w)+'秒。'],demo:a=>{
      track(a,1,w,pi/6,pi/w);result(a,'T = 2π/ω ≈ '+roundTrig(2*pi/w))
    }}
  }),
  adjust('半径决定振幅 · 同时抵达两个最高点',['半径档位',1,4,3],['同向','放缩','值域'],n=>{
    const R=scales[n-1]
    return {steps:['半径变为单位长度的约'+roundTrig(R)+'倍，保持角速度为二，初相为六分之一倍圆周率。','转过相同角度所需时间不变。任意时刻高度也变为原来的约'+roundTrig(R)+'倍。','纵坐标介于正负'+roundTrig(R)+'之间，周期仍是圆周率。'],demo:a=>{
      track(a,R,2,pi/6,pi/6);result(a,'A ≈ '+roundTrig(R)+'    T = π')
    }}
  }),
  adjust('从标准曲线出发 · 先移再缩再拉',['横向压缩倍数',2,4,2],['先移','横压','纵伸'],n=>({
    steps:['先把标准正弦左移六分之一倍圆周率，观察白线上的标记。','再把横坐标都除以'+n+'。原来的平移距离也要跟着缩小。','最后把每个纵坐标乘二，得到新曲线。'],
    demo:a=>{reshape(a,n,pi/6,2,false);result(a,'y = 2 sin('+n+'x + π/6)')}
  })),
  adjust('变换次序对照 · 后移时距离会不同',['变换顺序',1,2,1],['起步','对齐','振幅'],n=>({
    steps:[n===1?'先向右移六分之一倍圆周率。':'先把横坐标压到原来的三分之一。',n===1?'再把所有横坐标除以三，零点移到十八分之一倍圆周率。':'此时只需右移十八分之一倍圆周率，零点便能对齐。','两种顺序最后都把纵坐标乘二。最小正周期是三分之二倍圆周率。'],
    demo:a=>{reshape(a,3,-pi/6,2,n===2);result(a,'y = 2 sin(3x − π/6)')}
  })),
  adjust('内角从零到一周 · 反求五个横坐标',['五点编号，从零起',0,4,1],['内角','反解','落点'],n=>({
    steps:['令三倍自变量减六分之一倍圆周率，依次等于零到四个直角。现在看第'+n+'个直角。','先加六分之一倍圆周率再除以三，横坐标为'+(3*n+1)+'倍圆周率除以十八。','纵坐标是'+[0,2,0,-2,0][n]+'。连接五点时按正弦走势平滑过渡。'],
    demo:a=>{
      const g=plot(a,[0,pi*.8,-2.38,2.38]),f=(x:number)=>2*sin(3*x-pi/6)
      for(const i of range(5))g.mark((3*i+1)*pi/18,0,0,cream,true)
      const x=(3*n+1)*pi/18
      a.move(a.ball(g.X(x),g.Y(0),.18,.14,gold,1,'选中点'),1,[g.X(x),g.Y(f(x))],.24)
      g.curve(f,pi/18,13*pi/18,2,green)
      for(const i of range(5))g.mark((3*i+1)*pi/18,2*sin(i*pi/2),2,i===n?gold:sky)
      result(a,'x = '+(3*n+1)+'π / 18    y = '+[0,2,0,-2,0][n])
    }
  }))
]
