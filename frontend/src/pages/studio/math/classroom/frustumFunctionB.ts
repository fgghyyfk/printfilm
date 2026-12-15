import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 上下半径比为 2:1 的圆台。水面半径为 1+h 时，已注体积占比为 ((1+h)³−1)/7。
export const waterLevel=(t:number)=>Math.cbrt(1+7*t)-1
export const narrowLevel=(t:number)=>2-Math.cbrt(8-7*t)
export function pour(a:Stage,n:number,compare:boolean,shape:'wide'|'narrow'|'cylinder'='wide'){
  const cylinder=shape==='cylinder',wide=shape==='wide'
  const level=cylinder?(t:number)=>t:wide?waterLevel:narrowLevel
  const vessel=a.group(-2.48,.17,0,0,cylinder?'横截面不变':wide?'半径向上均匀增大':'半径向上均匀减小')
  vessel.rotation.x=.22
  const bottom=-1.46,height=2.92
  const y=(h:number)=>bottom+height*h,r=(h:number)=>cylinder?.94:.625*(wide?1+h:2-h)
  for(const j of [0,1]){
    const rim=a.ring(0,y(j),0,r(j),cream,0,j?'杯口':'杯底',.031)
    rim.rotation.x=pi/2
    vessel.add(rim)
  }
  for(const d of [-1,1])vessel.add(a.rod([d*r(0),bottom,0],[d*r(1),-bottom,0],.026,cream,0,'杯壁'))
  const t0=compare?(n-1)/10:0,t1=n/10
  for(const i of range(n)){
    const h0=level(i/10),h1=level((i+1)/10)
    const geo=new a.T.CylinderGeometry(r(h1),r(h0),height*(h1-h0),48)
    const vertices=geo.getAttribute('position'),rest=vertices.array.slice()
    const layer=a.solid(geo,i/10<t0?sky:i%2?green:0x459ae3,[0,(y(h0)+y(h1))/2,0],0,'第 '+(i+1)+' 份等体积的水')
    vessel.add(layer)
    a.animate(1,t=>{
      const h=level(Math.min((i+1)/10,Math.max(i/10,t*t1)))
      // 当前这层尚未注满时，顶圈半径由所在高度决定，不能只压低整层。
      const ratio=r(h)/r(h1)
      for(let j=0;j<vertices.count;j++)if(rest[j*3+1]>0){
        vertices.setX(j,rest[j*3]*ratio)
        vertices.setZ(j,rest[j*3+2]*ratio)
      }
      vertices.needsUpdate=true
      layer.position.y=(y(h0)+y(h))/2
      layer.scale.y=(h-h0)/(h1-h0)
      layer.visible=h>h0
    })
  }
  const X=(t:number)=>-.58+4.37*t,Y=(v:number)=>-1.18+3*v
  a.path([[X(0),Y(1)+.25],[X(0),Y(0)],[X(1)+.22,Y(0)]],cream,0,.022,'横轴时间，纵轴水高')
  a.label('t',[4.1,-1.39],0,.35);a.label('h',[-.81,2.09],0,.35)
  a.path(range(101).map(i=>[X(i/100),Y(level(i/100)),0]),sky,0,.037,'实际高度曲线')
  if(!compare&&wide)a.path(range(51).map(i=>[X(i/50),Y((i/50)**2),0]),red,0,.021,'越升越快的假设')
  const dot=a.ball(X(0),Y(0),.17,.114,gold,1,'水高约占 '+roundTrig(100*level(t1),2)+'%')
  a.animate(1,t=>{dot.position.set(X(t*t1),Y(level(t*t1)),.17)})
  for(const v of (compare?[t0,t1]:[t1])){
    a.rod([X(v),Y(level(v)),0],[X(v),Y(0)-.03,0],.022,gold,2,'时间占比 '+v)
    a.rod([X(v),Y(level(v)),0],[X(0)-.04,Y(level(v)),0],.019,green,2,'高度 '+roundTrig(level(v),4))
  }
}
export const innovationIndex=[116.5,125.5,131.8,139.6,148.2,152.6,158.2,171.5]
export const frustumFunctionB:Entry[]=[
  adjust('宽口窄底 · 同样的水能升到哪里',['已经注入的份数',1,10,5],['看杯形','注水','选图'],n=>({
    steps:['按导语图搭一只上宽下窄的圆台杯。取杯口半径为杯底两倍，匀速注水，装满共需十份。','注入'+n+'份，占容量百分之'+n*10+'，水面高度已占杯高约百分之'+roundTrig(waterLevel(n/10)*100,2)+'。半杯水时，液面高于杯高的一半。','水面越来越宽，相同水量使液面上升得越来越慢。应选向上增长却逐渐变平的图三。'],
    demo:a=>{pour(a,n,false);result(a,'V / V满 = '+n+' / 10    h / H ≈ '+roundTrig(waterLevel(n/10),4))}
  })),
  adjust('每十秒倒入一份 · 曲线上哪一段最陡',['观察第几个十秒',1,10,8],['等时','量高度','比较'],n=>{
    const before=waterLevel((n-1)/10),after=waterLevel(n/10)
    return {steps:['假设一百秒装满，比较相邻的十秒段，每段体积相同。','第'+n+'段，液面从杯高的百分之'+roundTrig(before*100,2)+'升至百分之'+roundTrig(after*100,2)+'，增高约占杯高百分之'+roundTrig(100*(after-before),2)+'。','第一段增高最多，以后增量逐段变小。高度一直增加，变小的是相同时间内增加的高度。'],demo:a=>{
      pour(a,n,true)
      result(a,(n-1)*10+' s → '+n*10+' s     Δh / H ≈ '+roundTrig(after-before,4))
    }}
  }),
  adjust('只给投入能确定产出吗 · 先明确模型的假设',['假设投入的份数',1,5,3],['输入','条件','模型'],n=>({
    steps:['用自编数字讨论投入与产出，以下没有采用真实经济统计。投入取'+n+'份。','假设每份带来两份产出，结果为'+2*n+'。若换成每份三份，结果变为'+3*n+'。','把两种条件混在一起，同一投入不能唯一确定产出。先固定假设，才能分别讨论两条函数关系。'],
    demo:a=>{
      const g=plot(a,[-1,6,-1,16])
      g.curve(x=>2*x,0,5);g.trace(x=>2*x,0,n,0)
      g.curve(x=>3*x,0,5,1,green);g.mark(n,3*n,1,green)
      a.rod(g.point(n,2*n),g.point(n,3*n),.043,gold,2,'同一投入，两种条件')
      result(a,'A('+n+') = '+2*n+'    B('+n+') = '+3*n)
    }
  })),
  adjust('正比例函数 · 输入为负数也会翻倍吗',['输入',-4,4,2],['规则','对应','过原点'],n=>({
    steps:['输出规定为输入的两倍，取'+n+'得到'+2*n+'。','在横轴上从零走到选定的位置，纵坐标随之按两倍变化。','输入为零，输出也为零。图象经过原点，负输入的输出也为负。'],
    demo:a=>{
      const g=plot(a,[-5,5,-10,10])
      g.curve(x=>2*x,-4,4);g.trace(x=>2*x,0,n)
      g.mark(n,2*n,2);a.ring(g.X(0),g.Y(0),.18,.21,green,2,'原点')
      result(a,'y = 2x    ('+n+', '+2*n+')')
    }
  })),
  adjust('一次函数 · 每走一步下降三格',['输入',-3,3,-1],['截距','步长','到达'],n=>({
    steps:['输入为零时输出负一。向右走一格，纵坐标就下降三格。','从零走到'+n+'，输出变化量是'+(-3*n)+'。','加上起点负一，得到'+(-3*n-1)+'。图象与纵轴相交于负一的位置。'],
    demo:a=>{
      const g=plot(a,[-4,4,-11,10]),f=(x:number)=>-3*x-1
      g.curve(f,-3,3);g.mark(0,-1,0,green);g.trace(f,0,n)
      a.ring(g.X(n),g.Y(f(n)),.18,.175,gold,2,'读数 '+f(n))
      result(a,'y = −3x − 1    y('+n+') = '+f(n))
    }
  })),
  adjust('反比例函数 · 两支曲线为什么断开',['输入',-5,5,-2],['分母','分支','乘积'],n=>({
    steps:['输出等于负二除以输入。分母不能为零，横轴原点排除。','负输入对应正输出，正输入对应负输出。取'+n+'，'+(n?'输出约为'+roundTrig(-2/n,4)+'。':'没有对应输出。'),'只要有定义，输入和输出的乘积恒为负二。不可把两支连起来。'],
    demo:a=>{
      const g=plot(a,[-6,6,-5,5]),f=(x:number)=>-2/x
      g.curve(f,-5,-.42);g.curve(f,.42,5,1,green)
      if(n)g.trace(f,n<0?-5:5,n)
      else a.ring(g.X(0),g.Y(0),.2,.18,red,1,'零不能代入')
      if(n)g.mark(n,f(n),2);else a.rod(g.point(0,-4),g.point(0,4),.033,red,2,'没有交点')
      result(a,'y = −2/x    xy = −2    x ≠ 0')
    }
  })),
  adjust('二次函数 · 两个不同的输入会有同一输出吗',['输入',-4,2,-1],['配方','取点','对称'],n=>{
    const f=(x:number)=>(x+1)**2-4
    return {steps:['输入平方加两倍输入减三，配成输入加一的平方减四。最低点的横坐标是负一。','代入'+n+'，函数值是'+f(n)+'。','关于负一对称的位置是'+(-2-n)+'。'+(n===-1?'最低点和自己重合。':'两个输入的输出相同，仍满足函数定义。')],demo:a=>{
      const g=plot(a,[-5,3,-5,6]);g.curve(f,-4,2);g.trace(f,-4,n)
      a.rod(g.point(-1,-4),g.point(-1,5),.024,cream,2,'对称轴')
      g.mark(-2-n,f(n),2,green)
      result(a,'x² + 2x − 3 = (x + 1)² − 4')
    }}
  }),
  adjust('中国创新指数 · 从表格查函数值',['年份',2008,2015,2015],['确定年份','查表','定义域'],n=>({
    steps:['用教材所列历史数据，二零零五年为一百。这里只讨论二零零八年至二零一五年八个年度。','选'+n+'年，查到指数'+innovationIndex[n-2008]+'。同一年只对应一个表中数值。','每个年份有唯一结果，表格本身就能给出函数。横轴只取八个年份，不补造中途数据。'],
    demo:a=>{
      const x=(i:number)=>(i-3.5)*.923,y=(i:number)=>-1.27+innovationIndex[i]*.016
      for(const [i,v] of innovationIndex.entries()){
        const h=.016*v
        a.box(x(i),-1.27+h/2,0,.46,h,.37,n-2008===i?gold:sky,0,(2008+i)+' 年 '+v)
        a.label(String(2008+i),[x(i),-1.61],0,.262)
      }
      const i=n-2008
      a.move(a.ball(x(i),-1.28,.24,.106,green,1,'读数 '+innovationIndex[i]),1,[x(i),y(i)])
      a.label(String(innovationIndex[i]),[x(i),y(i)+.42],2,.384)
      a.ring(x(i),y(i),.19,.194,cream,2,'只有一个读数',.027)
      result(a,'i('+n+') = '+innovationIndex[i])
    }
  })),
  adjust('沿一条记录曲线读数 · 横坐标是时刻',['取样时刻（示意刻度）',0,60,25],['时间','截取','唯一'],n=>{
    const wave=(t:number)=>{
      const u=t%20,bump=(v:number,s:number)=>Math.exp(-(((u-v)/s)**2))
      return .17*bump(3,1)-.13*bump(6,.43)+1.25*bump(7,.34)-.31*bump(8,.45)+.26*bump(13,1.6)
    }
    return {steps:['图中用自绘的单条波形示意时间和记录值的对应关系，仅用于数学读图。','把竖线移到第'+n+'个刻度，与曲线相交一次。示意读数约为'+roundTrig(wave(n))+'。','固定时刻，对应的纵坐标唯一。不同时间的记录值可以相同，不要求先写出解析式。'],demo:a=>{
      const X=(v:number)=>-3.86+v*.128,Y=(v:number)=>-.66+v*1.87
      for(const i of range(13))a.rod([X(5*i),-1.44,0],[X(5*i),2.06,0],.01,0x377766,0,'时间刻度')
      a.path(range(601).map(i=>[X(i/10),Y(wave(i/10)),.03]),sky,0,.03,'自绘示意曲线')
      const b=a.rod([0,-1.42,.1],[0,2.06,.1],.026,gold,1,'选定时刻')
      a.animate(1,t=>{b.position.x=X(t*n)})
      a.ring(X(n),Y(wave(n)),.22,.154,green,2,'示意值 '+roundTrig(wave(n)))
      result(a,'t = '+n+'    v ≈ '+roundTrig(wave(n)))
    }}
  })
]
