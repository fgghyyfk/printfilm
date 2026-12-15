import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { spring } from './vibrationA.ts'

const {cos,sin,exp}=Math
const position=(t:number)=>2*sin(t+pi/4)
export const waveUseA:Entry[]=[
  adjust('横波右行 · 波峰移动时原来的点去了哪里',['经过的四分之一周期数',0,4,2],['跟踪','平移','位移'],n=>({
    steps:['图上标出的乙点起初在波峰，纵坐标为四。沿水平方向固定观察这个点。','经过'+n+'个四分之一周期，波形向右平移相应比例的波长。介质中的点只上下运动。','乙点此时的纵坐标为'+roundTrig(4*cos(n*pi/2))+'。半周期后它在原横坐标的最低处。'],
    demo:a=>{
      const g=plot(a,[0,8,-5,5]),f=(x:number)=>-4*cos(x*pi/2)
      g.curve(f,0,8,0,cream)
      const balls=range(41).map(i=>a.ball(g.X(i/5),g.Y(f(i/5)),.2,i===10?.157:.054,i===10?gold:green,1,i===10?'乙点':'介质质点'))
      a.animate(1,u=>balls.forEach((b,i)=>b.position.y=g.Y(f(i/5-n*u))))
      a.rod(g.point(2,-4),g.point(2,4),.023,red,2,'乙点的竖直轨迹')
      g.curve(x=>f(x-n),0,8,2,green);result(a,'y = '+roundTrig(f(2-n)))
    }
  })),
  adjust('假设三个周期 · 曲线能证明什么',['示例天数',1,66,23],['假设','比较','证据'],n=>({
    steps:['把二十三、二十八和三十三天作为三条人为设定的正弦曲线周期。','第'+n+'天，对应的三个函数值约为'+[23,28,33].map(p=>roundTrig(sin(2*pi*n/p))).join('、')+'。','这些数由假设决定。研究不支持用这三个固定周期预测体力、情绪或智力，不能据此做个人判断。'],
    demo:a=>{
      const g=plot(a,[0,66,-1.28,1.28])
      for(const [j,p] of [23,28,33].entries()){
        const f=(x:number)=>sin(2*pi*x/p),c=[sky,green,gold][j]
        g.curve(f,0,66,0,c,'假设周期 '+p+' 天');g.trace(f,0,n,1,c);g.mark(n,f(n),2,c)
      }
      a.rod(g.point(n,-1.22),g.point(n,1.22),.023,cream,2,'同一天')
      result(a,'仅作周期函数比较')
    }
  })),
  adjust('视星等坐标倒置 · 哪个位置反而更亮',['第几天',0,20,4],['读轴','找峰','估计'],n=>{
    const days=[0,3.7,5.4,9.1,10.8,14.5,16.2,19.9,20],mag=[3.7,4.48,3.7,4.48,3.7,4.48,3.7,4.45,4.45]
    return {steps:['纵轴从上往下，视星等数值变大，图上更高处反而更亮。','相邻亮峰大约相隔五点四天。按原图粗读，最亮约三点七等，最暗约4.5等。','标出第'+n+'天。折线只按图中转折点近似连接，用来读周期，不是逐日实测。'],demo:a=>{
      const X=(v:number)=>-3.45+.34*v,Y=(m:number)=>1.72-(m-3.7)*3.26
      for(const z of [3.7,4.5]){
        a.rod([-3.45,Y(z),0],[3.5,Y(z),0],.017,cream,0,'星等刻度')
        a.label(String(z),[-3.95,Y(z)],0,.36)
      }
      a.path(days.map((v,i)=>[X(v),Y(mag[i])]),sky,1,.038,'读图近似')
      segment(a,X(5.4),X(10.8),1.94,1,gold,'相邻亮峰')
      const j=days.findIndex(v=>v>=n),m=j?mag[j-1]+(mag[j]-mag[j-1])*(n-days[j-1])/(days[j]-days[j-1]):mag[0]
      a.rod([X(n),Y(4.5),0],[X(n),Y(m),0],.027,green,2,'选定日期')
      a.ball(X(n),Y(m),.12,.145,gold,2,'曲线示意')
      result(a,'T ≈ 5.4 天')
    }}
  }),
  adjust('悬挂弹簧小球 · 初始位移和相位',['经过的八分之一周期数',0,8,0],['初相','方向','位置'],n=>({
    steps:['初相四十五度。零时刻小球高于平衡位置，位移为根号二厘米。','经过'+n+'个八分之一周期后，相位为'+(n+1)*45+'度。','向上为正，当前位移约为'+roundTrig(position(n*pi/4))+'厘米。'],
    demo:a=>{
      spring(a,n/8,pi/4,true)
      a.ring(-1.58+5.49*n/8,.23+1.19*position(n*pi/4)/2,.22,.166,gold,2,'当前位移')
      result(a,'h = 2 sin(t + π/4) cm')
    }
  })),
  ['最高与最低 · 位移和距离有什么不同','观察 最远离平衡位置时正弦取正一或负一。','位置 最高位移为正二厘米，最低位移为负二厘米。','距离 两处到平衡位置的距离都是二厘米，最高与最低相距四厘米。',a=>{
    spring(a,1,pi/4,true)
    for(const j of [-1,1])a.rod([-1.68,.23,.21],[-1.68,.23+1.19*j,.21],.045,j===1?green:gold,2,'距离二厘米')
    result(a,'−2 cm ≤ h ≤ 2 cm')
  }],
  ['一次完整振动 · 回到原高度还要同向','起点 小球最初在平衡位置上方，正在上升。','排除 再次经过同一高度时，若方向朝下，还没有完成一次振动。','周期 相位增加一整周才同向回到起点。角频率为一，所以周期为二倍圆周率秒。',a=>{
    const g=plot(a,[0,2*pi,-2.45,2.45])
    g.curve(position,0,2*pi)
    g.trace(position,0,2*pi)
    for(const x of [0,pi/2,2*pi])g.mark(x,position(x),2,x===pi/2?red:green)
    result(a,'T = 2π s')
  }],
  adjust('每秒振动多少次 · 一秒不足一周',['观察秒数',1,12,1],['周期','计数','频率'],n=>({
    steps:['周期为二倍圆周率秒。','观察'+n+'秒，相当于经过约'+roundTrig(n/(2*pi))+'个周期。','每秒平均约0.159次。初相改变起点，不改变频率。'],
    demo:a=>{
      const g=plot(a,[0,4*pi,-2.42,2.42])
      g.curve(position,0,4*pi)
      g.trace(position,0,n,1)
      segment(a,g.X(0),g.X(n),-1.36,2,green,'观察时段')
      result(a,'f = 1/(2π) Hz')
    }
  })),
  adjust('振幅衰减 · 声音为什么逐渐变弱',['衰减档位',0,5,2],['振幅','包络','间隔'],n=>({
    steps:['用一条简化的波形观察振动，衰减档位取'+n+'。','把原来的正弦乘随时间变化的系数。上下边界给出振幅范围。',n?'振幅逐渐变小，但相邻同向过零点间隔不变。':'这一档保持等幅，作为比较。'],
    demo:a=>{
      const g=plot(a,[0,8*pi,-1.23,1.23]),h=(x:number)=>exp(-n*x/38),f=(x:number)=>h(x)*sin(x)
      g.curve(sin,0,8*pi,0,cream);g.curve(h,0,8*pi,1,gold);g.curve(x=>-h(x),0,8*pi,1,gold)
      g.curve(f,0,8*pi,2,green);g.trace(f,0,8*pi,2)
      result(a,'y = A(x) sin x')
    }
  })),
  adjust('叠加谐波 · 基频不变时波形怎样变',['叠加到第几次谐波',1,6,3],['基频','叠加','比较'],n=>({
    steps:['先取一个周期的基波。','示例中第二次谐波频率加倍，振幅减半。第三次谐波振幅是基波的三分之一。','当前保留前'+n+'项，每个时刻把纵坐标相加。基频相同，波形仍可能不同。'],
    demo:a=>{
      const g=plot(a,[0,2*pi,-1.94,1.94]),f=(x:number)=>range(n).reduce((s,j)=>s+sin((j+1)*x)/(j+1),0)
      g.curve(sin,0,2*pi);g.curve(x=>sin(n*x)/n,0,2*pi,1,gold)
      g.curve(f,0,2*pi,2,green);g.trace(f,0,2*pi,2)
      result(a,'n = '+n+'    Σ sin(kx)/k')
    }
  })),
  adjust('同一基频不同音色 · 改变泛音的相对强弱',['第二次谐波的十分数',0,9,6],['保持','改变','合成'],n=>({
    steps:['基波的频率和幅度固定。','让第二次谐波的振幅变为基波的'+n/10+'倍。','两条波形仍以同样的间隔重复，局部起伏发生变化。这里只比较音色相关的波形。'],
    demo:a=>{
      const g=plot(a,[0,4*pi,-2.1,2.1]),f=(x:number)=>sin(x)+n/10*sin(2*x)
      g.curve(sin,0,4*pi);g.curve(x=>n/10*sin(2*x),0,4*pi,1,cream)
      g.curve(f,0,4*pi,2,gold);g.trace(f,0,4*pi,2)
      result(a,'sin x + '+n/10+' sin 2x')
    }
  }))
]
