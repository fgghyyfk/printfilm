import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'
import { multiple } from './radianScaleA.ts'

const {sin,cos}=Math
const tau=2*pi
function projectionBoard(a:Stage){
  const x=-3.15,y=.26,radius=1.08
  a.ring(x,y,0,radius,sky,0,'单位圆')
  a.rod([-4.41,y,0],[4.24,y,0],.024,cream,0,'横轴刻度按弧度')
  a.rod([-1.59,-1.43,0],[-1.59,2.02,0],.023,cream,0,'函数纵轴')
  for(const k of range(5))a.label(multiple(k,2),[-1.59+1.4*k,y-.31],0,.32)
  return {onCircle:(t:number)=>[x+radius*cos(t),y+radius*sin(t),.12],onWave:(t:number)=>[-1.59+5.6*t/tau,y+radius*sin(t),.12],x,y}
}
export function five(a:Stage,f:(x:number)=>number,l:number,h:number,eq:string){
  const g=plot(a,[l,l+tau,-1.3,h])
  for(const i of range(5)){
    const t=l+i*pi/2
    const b=a.ball(g.X(t),g.Y(0),.16,.123,gold,0,'第 '+(i+1)+' 点，纵坐标 '+roundTrig(f(t)))
    a.move(b,1,[g.X(t),g.Y(f(t))])
    a.label(multiple(Math.round(l*2/pi)+i,2),[g.X(t),-1.43],0,.35)
  }
  g.curve(f,l,l+tau,2,green);g.trace(f,l,l+tau,2,gold)
  result(a,eq)
}
function transform(a:Stage,f:(x:number)=>number,target:(x:number)=>number,l:number,h:number,formula:string){
  const g=plot(a,[l,l+tau,-1.4,h])
  g.curve(f,l,l+tau)
  for(const i of range(33)){
    const x=l+tau*i/32
    a.move(a.ball(g.X(x),g.Y(f(x)),.12,i%8?.045:.107,i%8?cream:gold,1,'横坐标不变'),1,[g.X(x),g.Y(target(x))])
  }
  g.curve(target,l,l+tau,2,green)
  result(a,formula)
}
export const waveDrawA:Entry[]=[
  adjust('弧度与横坐标 · 把一个点的高度搬过去',['从零走过的三十度数',0,12,3],['圆周','对齐','坐标'],k=>{
    const t=k*pi/6
    return {steps:['从最右端沿单位圆走过'+30*k+'度，走过的弧长约为'+roundTrig(t)+'。','函数图象用走过的弧度数作横坐标。保持圆上点的高度不动，把球水平移过去。','新点横坐标约为'+roundTrig(t)+'，按三位小数近似，纵坐标为'+roundTrig(sin(t))+'。它和圆周点有不同的横坐标含义。'],demo:a=>{
      const b=projectionBoard(a),[x,y]=b.onCircle(t),[u]=b.onWave(t)
      const m=a.ball(x,y,.26,.122,gold,0,'单位圆上的点')
      a.animate(0,v=>m.position.fromArray(b.onCircle(v*t)))
      a.rod([b.x,b.y,.12],[x,y,.12],.043,sky,0,'转动半径的终点方向')
      a.rod([x,y,.13],[u,y,.13],.021,green,1,'同一纵坐标')
      a.move(a.ball(x,y,.29,.128,red,1,'图象上的点'),1,[u,y])
      if(Math.abs(sin(t))>.001)a.rod([u,b.y,.04],[u,y,.04],.027,cream,2,'函数值')
      a.ring(u,b.y,.27,.154,gold,2,'弧度数 '+roundTrig(t))
      result(a,'T('+multiple(k,6)+', '+roundTrig(sin(t))+')')
    }}
  }),
  adjust('十二等分的取样表 · 一周包含几个端点',['一周分成几段',4,24,12],['等分','搬运','连线'],n=>({
    steps:['把一周等分为'+n+'段。每一段对应的弧度数是二倍圆周率除以'+n+'。','把每个分点按原来的高度送到右边。起点和终点在圆上重合，弧度数却不同。','连同两端，图上有'+(n+1)+'个采样点。用光滑曲线经过这些点，得到一个周期。'],
    demo:a=>{
      const b=projectionBoard(a)
      for(const i of range(n+1)){
        const t=tau*i/n,p=b.onCircle(t),q=b.onWave(t)
        if(i<n)a.rod([b.x,b.y,0],p,.016,sky,0,'等分半径')
        a.move(a.ball(p[0],p[1],.16,.074,i%n?gold:red,0,'第 '+(i+1)+' 个点'),1,q)
      }
      a.path(range(121).map(i=>b.onWave(i*tau/120)),green,2,.034,'一周的正弦曲线')
      result(a,n+' 段，'+(n+1)+' 个横坐标')
    }
  })),
  adjust('折线和正弦曲线 · 加密能看清什么',['每个四分之一周的段数',1,12,1],['取点','折线','误差'],n=>{
    const h=pi/2/n,t=pi/2-h/2,v=(1+cos(h))/2
    return {steps:['每个四分之一周分成'+n+'段，在端点取样。','先用线段连起来。观察波峰左边最后一段的中点，折线给出的高度约为'+roundTrig(v,5)+'。','正弦曲线在同一位置约为'+roundTrig(sin(t),5)+'，相差约'+roundTrig(sin(t)-v,5)+'。加密后这个差缩小。'],demo:a=>{
      const g=plot(a,[0,tau,-1.3,1.34])
      const p=range(4*n+1).map(i=>g.point(i*h,sin(i*h)))
      for(const [x,y] of p)a.ball(x,y,.13,.065,gold,0,'等距取样点')
      a.path(p,sky,1,.027,'直线插值')
      g.mark(t,v,1,red);g.curve(sin,0,tau,2,green);g.mark(t,sin(t),2,green)
      result(a,'局部差值 ≈ '+roundTrig(sin(t)-v,6))
    }}
  }),
  adjust('相邻周期首尾相接 · 一段曲线移向两侧',['目标周期编号',-2,2,-1],['基准','复制','拼接'],n=>({
    steps:['从零到二倍圆周率取出一个完整波形。','将整段沿横轴平移'+n+'个周期，所有点的纵坐标保持不变。','补上相邻几段。交接处前一段从下向上回到零，下一段继续向上，曲线光滑相接。'],
    demo:a=>{
      const g=plot(a,[-2*tau,3*tau,-1.3,1.3])
      g.curve(sin,0,tau)
      for(const j of range(41)){
        const x=tau*j/40
        a.move(a.ball(g.X(x),g.Y(sin(x)),.15,.054,gold,1,'整段平移'),1,[g.X(x+n*tau),g.Y(sin(x))])
      }
      for(const j of [-2,-1,0,1,2])if(j!==n)g.curve(sin,j*tau,j*tau+tau,2,green)
      result(a,'['+multiple(2*n,1)+', '+multiple(2*n+2,1)+']')
    }
  })),
  ['正弦五点 · 两端和中间都在横轴上','等分 取零到二倍圆周率之间的五个等距横坐标。','定位 依次取高度零、一、零、负一、零。三个零点夹着一个波峰和一个波谷。','连线 依照上升和下降的方向用光滑线连接。五点法用来画简图。',a=>five(a,sin,0,1.26,'y = sin x')],
  adjust('向左平移成余弦 · 括号里的加号',['向左移的三十度数',1,6,3],['出发','横移','辨认'],n=>{
    const h=n*pi/6
    return {steps:['从正弦波峰出发，起点的横坐标是半个圆周率。','向左平移'+n*30+'度对应的弧度。波峰新的横坐标约为'+roundTrig(pi/2-h)+'。',n===3?'波峰移到纵轴，整条曲线就是余弦图象。':'这次波峰没有落在纵轴。把滑杆调到三份，观察正弦怎样变成余弦。'],demo:a=>{
      const g=plot(a,[-pi,tau,-1.33,1.33])
      g.curve(sin,0,tau)
      for(const i of range(65)){
        const x=tau*i/64
        a.move(a.ball(g.X(x),g.Y(sin(x)),.14,i%16?.045:.122,i%16?gold:red,1,'向左移动'),1,[g.X(x-h),g.Y(sin(x))])
      }
      g.curve(x=>sin(x+h),-h,tau-h,2,green);g.mark(pi/2-h,1,2)
      result(a,'y = sin(x + '+multiple(n,6)+')'+(n===3?' = cos x':''))
    }}
  }),
  ['负半周到正半周的余弦 · 让峰顶居中','取点 区间从负圆周率到正圆周率，将它四等分。','高度 两端的余弦都为负一。两个直角对应零，中点对应一。','成图 从左端上升到中间，再下降到右端。两侧关于纵轴对称。',a=>five(a,cos,-pi,1.29,'y = cos x')],
  adjust('正弦的中线抬高 · 五个点各移动多少',['上移的半单位数',1,4,2],['定位','上移','范围'],n=>({
    steps:['先找正弦曲线的三个零点和两个极值点。','每个点都上移'+n/2+'个单位，横坐标不变。','新的最低点高度为'+(n/2-1)+'，最高点高度为'+(n/2+1)+'，波峰到中线的距离仍为一。'],
    demo:a=>transform(a,sin,x=>sin(x)+n/2,0,3.25,'y = '+n/2+' + sin x')
  })),
  ['负余弦的简图 · 峰谷互换','观察 在零到二倍圆周率之间，余弦曲线从一出发，经过负一再回到一。','翻转 把每一个纵坐标换成它的相反数。横轴上的两个点不动。','核对 两端都是负一，中点为一。整条曲线关于横轴翻转。',a=>transform(a,cos,x=>-cos(x),0,1.32,'y = −cos x')],
  ['两段波形并排看 · 同形却从不同位置开始','正弦 先取正弦曲线从零开始的一周。','余弦 再画余弦从负半个圆周率到一点五倍圆周率的一周。两段都先上升。','比较 把第一段向左移动四分之一周，波峰、波谷和零点分别重合。',a=>{
    const g=plot(a,[-pi/2,tau,-1.36,1.36])
    g.curve(sin,0,tau);g.curve(cos,-pi/2,1.5*pi,1,gold)
    for(const j of range(5)){
      const x=j*pi/2
      a.move(a.ball(g.X(x),g.Y(sin(x)),.17,.119,green,2,'相应关键点'),2,[g.X(x-pi/2),g.Y(sin(x))],.21)
    }
    result(a,'sin(x + π/2) = cos x')
  }],
  ['负正弦五点 · 从左端先上升还是先下降','区间 这次把负圆周率放在左端，正圆周率放在右端。','取反 负半个圆周率的正弦是负一，取反得到一。正半个圆周率处则得到负一。','连线 从零开始先上升，中间穿过原点，越过波谷后回到零。',a=>five(a,x=>-sin(x),-pi,1.3,'y = −sin x')],
  ['二减余弦 · 先翻转再平移','原图 取从负圆周率到正圆周率的一段余弦曲线。','翻转 先关于横轴翻转，纵轴处的高度由一变为负一。','上移 整段再上移两格。五点依次为三、二、一、二、三。',a=>{
    const g=plot(a,[-pi,pi,-1.25,3.3])
    g.curve(cos,-pi,pi);g.curve(x=>-cos(x),-pi,pi,1,gold)
    for(const j of range(5)){
      const x=(j-2)*pi/2
      a.move(a.ball(g.X(x),g.Y(-cos(x)),.19,.128,cream,2,'加二'),2,[g.X(x),g.Y(2-cos(x))])
    }
    g.curve(x=>2-cos(x),-pi,pi,2,green);result(a,'y = 2 − cos x')
  }],
  adjust('折起负半波 · 绝对值保留哪一段',['观察角度',0,360,270],['符号','翻折','合并'],d=>{
    const t=rad(d),v=roundTrig(sin(t))
    return {steps:['给定'+d+'度，正弦约为'+v+'。在一周内，后半段位于横轴下方或端点。','沿横轴把负半波翻起来，非负部分固定。','观察点的纵坐标'+(v<0?'变成'+(-v):'保持为'+v)+'。两座相邻的峰相隔半周。'],demo:a=>{
      const g=plot(a,[0,tau,-1.39,1.38])
      g.curve(sin,0,pi);g.mark(t,sin(t),0,gold)
      for(const i of range(65)){
        const x=pi+i*pi/64,y=g.Y(sin(x))-g.Y(0)
        const p=a.ball(g.X(x),g.Y(sin(x)),.1,.055,red,0,'暂时离开黑板再落回上半平面')
        a.animate(1,u=>p.position.set(g.X(x),g.Y(0)+y*cos(pi*u),.1-y*sin(pi*u)))
      }
      g.curve(x=>-sin(x),pi,tau,2,green);g.mark(t,Math.abs(sin(t)),2,cream)
      result(a,'|sin '+d+'°| ≈ '+Math.abs(v))
    }}
  }),
  adjust('开区间截线 · 左端高度与波峰能否计数',['水平线高度的十分数',-2,22,15],['端点','水平线','计数'],n=>{
    const h=n/10,roots=n<=0?n===0?[pi]:[]:n>=20?[]:[Math.acos(h-1),tau-Math.acos(h-1)].filter(x=>x>pi/3+1e-8)
    return {steps:['在三分之一倍圆周率到二倍圆周率的开区间画一加余弦。左端高度一点五，右端高度二，都用空圈。','把水平线移到'+h+'。'+(n===0?'它在最低点与曲线相切。':n===15?'左侧空圈要排除。':n===20?'右端波峰没有取到。':'分别检查下降段与上升段。'),'共有'+roots.length+'个交点。高度严格介于零和一点五之间才有两个。'],demo:a=>{
      const g=plot(a,[0,tau,-.42,2.44]),f=(x:number)=>1+cos(x)
      g.curve(f,pi/3+.068,tau-.073)
      g.mark(pi/3,1.5,0,red,true);g.mark(tau,2,0,red,true)
      const line=a.rod(g.point(0,h),g.point(tau,h),.035,gold,1,'高度 '+h)
      a.animate(1,t=>line.position.y=g.Y(h*t))
      roots.forEach(x=>g.mark(x,h,2,green))
      a.ring(g.X(0),g.Y(h),.14,.118,roots.length?green:red,2,'交点数 '+roots.length)
      result(a,'y = '+h+'    '+roots.length+' 个交点')
    }}
  })
]
