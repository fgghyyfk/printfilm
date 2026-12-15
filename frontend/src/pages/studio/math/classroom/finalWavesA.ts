import { type Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,sqrt}=Math
function transform(title:string,w:number,p:number,A:number,b:number,explain:string,label:string){
  return adjust(title,['关键点编号，从零起',0,4,1],['变换','横坐标','纵坐标'],n=>{
    const start=-p/w,t=start+n*pi/(2*w),v=roundTrig(b+A*sin(n*pi/2))
    return {steps:[explain,'从'+roundTrig(start)+'附近起，每隔约'+roundTrig(pi/(2*w))+'取一点。第'+n+'号横坐标约为'+roundTrig(t)+'。','它的纵坐标为'+v+'，其余各点也由同一个变换得到。'],demo:a=>{
      const g=plot(a,[Math.min(0,start)-.24,start+2*pi/w+.21,Math.min(-1,b-Math.abs(A))-.28,Math.max(1,b+Math.abs(A))+.28])
      for(const j of range(5)){
        const x=start+j*pi/(2*w),h=sin(j*pi/2)
        a.ring(g.X(x),g.Y(h),.12,.112,cream,0,'纵坐标变换前',.032)
        a.move(a.ball(g.X(x),g.Y(h),.24,j===n?.143:.093,j===n?gold:sky,1,'变换后的第'+j+'号点'),1,[g.X(x),g.Y(b+A*h)],.21)
      }
      g.curve(x=>b+A*sin(w*x+p),start,start+2*pi/w,2,green)
      a.ring(g.X(t),g.Y(v),.15,.19,gold,2,'纵坐标 '+v,.032);result(a,label)
    }}
  })
}
export const finalWavesA:Entry[]=[
  adjust('根号二上下各有多宽 · 正弦除以圆周率',['整周编号',-2,2,0],['中线','最高','最低'],k=>({
    steps:['中线是根号二，振幅是圆周率的倒数。','横坐标取'+(2*k+.5)+'倍圆周率时，正弦为一，最大值约为1.733。','再过半周达到最低点，最小值约为1.096。加上任意整周就得到全部同类位置。'],
    demo:a=>{
      const g=plot(a,[-5*pi,6*pi,0,1.96]),f=(x:number)=>sqrt(2)+sin(x)/pi
      g.curve(f,-5*pi,6*pi);g.curve(()=>sqrt(2),-5*pi,6*pi,0,cream)
      for(const j of [1,2]){
        const t=(2*k+j-.5)*pi
        a.rod(g.point(t,sqrt(2)),g.point(t,f(t)),.041,gold,j,'振幅')
        g.mark(t,f(t),j,green)
      }
      result(a,'y = √2 ± 1/π')
    }
  })),
  adjust('三减二倍余弦 · 奇偶半周谁更高',['半周个数',-4,4,1],['负系数','定位','集合'],k=>({
    steps:['乘以负二再加三，余弦的最大值对应新函数的最小值。','取'+k+'倍圆周率，余弦为'+(k%2?-1:1)+'，新高度为'+(k%2?5:1)+'。','所有奇数倍圆周率处取五，所有偶数倍圆周率处取一。'],
    demo:a=>{
      const g=plot(a,[-5*pi,5*pi,-1.4,5.5]),x=k*pi,f=(t:number)=>3-2*cos(t)
      g.curve(cos,-5*pi,5*pi);g.curve(f,-5*pi,5*pi,1,green)
      a.move(a.ball(g.X(x),g.Y(cos(x)),.17,.131,gold,1,'同一输入'),1,[g.X(x),g.Y(f(x))])
      for(const j of [-2,0,2])if(Math.abs(k+j)<=5)a.ring(g.X(x+j*pi),g.Y(f(x)),.15,.17,red,2,'同类极值点',.032)
      result(a,'y = 3 − 2 cos x    1 ≤ y ≤ 5')
    }
  })),
  transform('三倍速右移 · 半幅的一个周期',3,-pi/3,.5,0,'横坐标除以三，右移九分之一倍圆周率。纵坐标缩为一半。','y = sin(3x − π/3) / 2'),
  transform('左移四十五度 · 翻转后波峰变波谷',1,pi/4,-2,0,'左移四分之一倍圆周率。纵坐标乘负二，曲线关于横轴翻转再拉高。','y = −2 sin(x + π/4)'),
  transform('中线在一 · 先翻转还是先上移',2,-pi/5,-1,1,'横坐标减半后右移十分之一倍圆周率。纵坐标先取负，再加一。','y = 1 − sin(2x − π/5)'),
  transform('反向的三分之一速度 · 先用奇函数性质',1/3,-pi/6,-3,0,'把内角的负号移到正弦外。横坐标乘三后右移半个圆周率，纵坐标乘负三。','y = 3 sin(π/6 − x/3)'),
  adjust('只采第一段 · 等角距不等于等高度差',['四分之一周的等分数',2,16,6],['等分','投影','观察'],n=>({
    steps:['把第一个直角分为'+n+'份。两端都要算在内，共'+(n+1)+'个点。','把每个点的角度作横坐标，圆上的高度作纵坐标。','越靠近最高点，同样角度带来的高度增量越小。连线时注意逐渐变平。'],
    demo:a=>{
      const g=plot(a,[0,pi/2,0,1.2])
      for(const j of range(n+1)){
        const t=j*pi/(2*n)
        a.ring(g.X(t),g.Y(0),.12,.112,cream,0,'采样位置 '+roundTrig(t),.032)
        a.move(a.ball(g.X(t),g.Y(0),.16,.109,sky,1,'高度 '+roundTrig(sin(t))),1,[g.X(t),g.Y(sin(t))])
      }
      g.curve(sin,0,pi/2,2,green);result(a,n+' 等分    '+(n+1)+' 个采样点')
    }
  })),
  adjust('把第一象限折成整周 · 哪一次需要取反',['目标象限',2,4,3],['第一段','镜像','补齐'],n=>({
    steps:['已知零到直角这一段的正弦曲线。','绕直角处的竖线翻折，第二象限与第一象限等高。','目标为第'+n+'象限。'+(n===2?'保持正值。':'后半周由前半周平移再取负得到。')],
    demo:a=>{
      const g=plot(a,[0,2*pi,-1.25,1.25])
      g.curve(sin,0,pi/2)
      for(const j of range(21)){
        const v=j*pi/40,x=g.X(v),q=g.X(pi/2),h=g.Y(sin(v))
        const b=a.ball(x,h,.14,.071,gold,1,'绕竖线翻转')
        a.animate(1,t=>b.position.set(q+(x-q)*cos(pi*t),h,.14+(q-x)*sin(pi*t)))
        const u=n===4?pi-v:v
        if(n!==2)a.move(a.ball(g.X(u),h,.2,.069,green,2,'半周变号'),2,[g.X(u+pi),g.Y(-sin(u))])
      }
      g.curve(sin,pi/2,2*pi,2,cream);g.curve(sin,(n-1)*pi/2,n*pi/2,2,green)
      result(a,'sin(x + π) = −sin x')
    }
  })),
  adjust('坐标原点也可以动 · 注意最后的定义域',['相位的三十度数',-3,3,2],['移动坐标','等效变换','裁剪'],n=>{
    const p=n*pi/6
    return {steps:['相位取'+n*30+'度，纵向常数取一。若曲线保持不动，就把原点移到旧坐标下相位与负一组成的点。','固定坐标轴来看，曲线等效于'+(n<0?'右移':n>0?'左移':'水平不移')+(n?Math.abs(n*30)+'度对应的弧度数':'')+'，再上移一。','先把正弦曲线按周期接长，最后只截取横坐标零到二倍圆周率这一段。'],demo:a=>{
      const g=plot(a,[-pi/2,2.5*pi,-1.45,2.33])
      g.curve(sin,-pi/2,2.5*pi)
      const old=g.point(0,0),q=g.point(p,-1)
      a.move(a.ball(old[0],old[1],.18,.127,gold,1,'新原点'),1,q)
      a.rod(g.point(p,-1.31),g.point(p,1.4),.024,gold,1,'新纵轴')
      a.rod(q,g.point(p+2*pi,-1),.024,gold,1,'新横轴')
      g.curve(x=>1+sin(x+p),0,2*pi,2,green)
      for(const x of [0,2*pi])g.mark(x,1+sin(x+p),2,green)
      result(a,'y = sin(x + φ) + 1    0 ≤ x ≤ 2π')
    }}
  }),
  adjust('不画曲线读初相 · 五倍角里的六分之一',['正频率系数',1,6,5],['初相','周期','位移'],n=>({
    steps:['振幅为一，相位常数是六分之一倍圆周率。','系数是'+n+'，周期约为'+roundTrig(2*pi/n)+'。','先横向伸缩，再左移约'+roundTrig(pi/(6*n))+'个单位。'],
    demo:a=>{
      const X=axis(a,-1,7,-.51)
      segment(a,X(0),X(-pi/(6*n)),.42,1,gold,'左移量')
      segment(a,X(-pi/(6*n)),X(11*pi/(6*n)),1.21,2,green,'一个周期')
      result(a,'T = 2π/'+n+'    Δx = −π/'+6*n)
    }
  })),
  adjust('角速度六分之一 · 先读参数再估周期',['振幅',1,5,2],['频率','周期','伸缩'],n=>({
    steps:['保持初相为零，角速度为六分之一。','周期为12倍圆周率。即使不作图，也能知道横坐标需扩大六倍。','纵坐标乘以'+n+'，振幅为'+n+'。'],
    demo:a=>{
      const X=axis(a,0,12,-.68,2)
      segment(a,X(0),X(2),.2,0,sky,'标准周期，单位为圆周率')
      for(const i of range(6))segment(a,X(2*i),X(2*i+2)-.041,.73,1,gold,'原周期的一倍')
      a.rod([X(3),-.68,.21],[X(3),-.68+.54*n,.21],.058,green,2,'振幅 '+n)
      result(a,'A = '+n+'    T = 12π    φ = 0')
    }
  }))
]
