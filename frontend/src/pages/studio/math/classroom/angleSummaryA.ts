import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { combine } from './chordProofA.ts'

const {sin,cos}=Math
export const angleSummaryA:Entry[]=[
  adjust('用一天作刻度 · 周期长短怎样比较',['周期档位',1,3,2],['参照','观察','区分'],n=>{
    const h=[12,24,48][n-1]
    return {steps:['在时间轴上标出一天。用三条假设曲线比较节律的时间尺度。','选中的曲线每'+h+'小时重复，一天相当于'+24/h+'个周期。','生理节律有的短于一天，有的接近一天，有的长于一天。这里只比较周期，具体节律需要观测。'],demo:a=>{
      const g=plot(a,[0,48,-1.26,1.26]),f=(x:number)=>sin(2*pi*x/h)
      g.curve(f,0,48);a.rod(g.point(24,-1.22),g.point(24,1.22),.023,cream,0,'一天')
      g.trace(f,0,24,1);segment(a,g.X(0),g.X(h),-1.5,2,gold,'一周期')
      result(a,'T = '+h+' h    24 / T = '+24/h)
    }}
  }),
  adjust('弧度是弧长与半径的比 · 为何能作实数输入',['角度数',5,175,60],['弧长','等比','实数'],n=>{
    const t=rad(n)
    return {steps:['取'+n+'度，在半径一与二的两个圆上截弧。','外弧长约为'+roundTrig(2*t)+'，内弧长约为'+roundTrig(t)+'。分别除以半径，结果一样。','弧度数约为'+roundTrig(t)+'。把这个实数送入正弦函数，才能用统一的实数刻度画图。'],demo:a=>{
      for(const [j,R] of [.81,1.62].entries()){
        a.ring(cx,cy,0,R,cream,0,'同心圆',.02)
        arc(a,0,t,R,j,j?gold:sky)
        a.rod([cx,cy,.1],point(t,R),.024,j?gold:sky,j,'半径 '+(j+1))
        segment(a,1.15,1.15+.45*t*(j+1),1.42-j*.98,j,j?gold:sky,'弧长')
        segment(a,1.15,1.15+.45*t,1.09-j*.98,2,green,'弧长除以半径')
      }
      result(a,n+'° ≈ '+roundTrig(t)+' rad')
    }}
  }),
  adjust('相同输入的三种去处 · 平方、指数与正弦',['输入的整数值',-2,3,2],['对应','三值','差别'],n=>({
    steps:['输入'+n+'。平方函数把输入作为底数，得到'+n*n+'。指数函数以二为底，得到'+2**n+'。','正弦函数把输入看作弧度数，取单位圆终点的纵坐标，约为'+roundTrig(sin(n))+'。','三者在这里都给出唯一函数值。正弦能周期重复，另两条示例曲线不具备这种性质。'],
    demo:a=>{
      const g=plot(a,[-2,3,-2,10])
      for(const [j,f] of [(x:number)=>x*x,(x:number)=>2**x,sin].entries()){
        const c=[sky,gold,green][j]
        g.curve(f,-2,3,j===2?1:0,c,['平方','二的指数','正弦'][j])
        g.mark(n,f(n),2,c)
      }
      a.rod(g.point(n,-1),g.point(n,9),.028,cream,1,'同一个输入')
      result(a,'x² = '+n*n+'    2^x = '+2**n+'    sin x ≈ '+roundTrig(sin(n)))
    }
  })),
  adjust('单位圆上找正切的例外 · 先定定义域',['终边方向度数',0,180,90],['坐标','比值','结论'],n=>{
    const t=rad(n)
    return {steps:['从右端转到'+n+'度。横纵坐标给出余弦和正弦，两者对所有实数角有定义。','横坐标约为'+roundTrig(cos(t))+'。求正切要用纵坐标除以横坐标。',n===90?'横坐标为零，正切没有定义。每隔半周都会遇到同类断点。':'斜率约为'+roundTrig(Math.tan(t))+'。先排除纵轴上的两点，才能研究各段的增减。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky)
      for(const k of [-1,1])a.ring(cx,cy+k*r,.23,.163,red,1,'正切禁点')
      a.rod(point(t),point(t+pi),.031,gold,1,'终边所在直线')
      pair(a,t);result(a,'x ≠ π/2 + kπ   (k ∈ ℤ)')
    }}
  }),
  adjust('从一圈推广到整条曲线 · 同高与同向',['整圈数',-2,2,1],['圆上','横移','对照'],k=>({
    steps:['用四十五度作为起点，取相同高度的另一点，一百三十五度。两个终点不同。','把四十五度再转'+k*360+'度，这一次终点与原来重合。','转过整圈让全部坐标同时重复，对每个输入都成立。两点同高本身不能证明周期。'],
    demo:a=>{
      const g=plot(a,[-5*pi,5*pi,-1.37,1.37])
      g.curve(sin,-5*pi,5*pi)
      for(const t of [pi/4,3*pi/4])g.mark(t,sin(t),0)
      g.trace(sin,pi/4,pi/4+2*k*pi)
      a.ring(g.X(pi/4+2*k*pi),g.Y(sin(pi/4)),.16,.17,green,2,'平移整周后的同高点',.032)
      a.rod(g.point(pi/4,-.1),g.point(pi/4,sin(pi/4)),.024,cream,2,'原高度')
      result(a,'sin(x + '+2*k+'π) = sin x')
    }
  })),
  adjust('公式间的联系 · 固定一角还是让两角相等',['第一角度数',0,180,90],['出发','代入','特例'],n=>({
    steps:['从两角差的余弦开始，第一角取'+n+'度，第二角是三十度。','分别把横坐标相乘和纵坐标相乘，再相加。结果约为'+roundTrig(cos(rad(n-30)))+'。',n===90?'第一角是直角，只剩第二角的正弦，得到诱导公式。':'若把第二角改成第一角的相反数，就从差角余弦得到余弦倍角公式。'],
    demo:a=>{
      combine(a,rad(n),-pi/6,'cos('+n+'° − 30°) ≈ '+roundTrig(cos(rad(n-30))))
      if(n!==90)arm(a,rad(n),rad(n*2),2,red)
      else a.ring(cx,cy+r,.2,.164,gold,2,'横坐标为零')
    }
  })),
  adjust('用相位区分运动状态 · 同一高度也能反向',['已经过的八分之一周数',0,8,6],['高度','方向','相位'],n=>{
    const t=n*pi/4
    return {steps:['取半径二，匀速转动，经过'+n+'个八分之一周。','当前高度约为'+roundTrig(2*sin(t))+'，'+(n===2||n===6?'到达极值，瞬时竖直速度为零。':cos(t)>0?'此时还在上升。':'此时还在下降。'),'高度的正负说明在中线哪一侧。相位还能告诉我们接下来怎么动。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky)
      const p=point(t)
      a.rod(p,[p[0]-.52*sin(t),p[1]+.52*cos(t),.18],.04,gold,1,'切向运动')
      const b=a.ball(p[0],p[1],.27,.12,green,2,'下一小段')
      a.animate(2,u=>b.position.set(cx+r*cos(t+u*pi/6),cy+r*sin(t+u*pi/6),.27))
      pair(a,t);result(a,'y = 2 sin φ ≈ '+roundTrig(2*sin(t)))
    }}
  }),
  adjust('用观测点搭一个周期模型 · 用下一轮检验',['假设周期的秒数',3,7,4],['观测','拟合','检验'],n=>({
    steps:['示例中零秒在最高点三，两秒后降至负一，四秒又回到三。中线是一，振幅是二。','试用周期'+n+'秒，从最高点出发画余弦曲线。','检查八秒处，预测约为'+roundTrig(1+2*cos(16*pi/n))+'。'+(n===4?'与示例保留点一致，还要用更多周期检验。':'和保留点三有偏差。')],
    demo:a=>{
      const g=plot(a,[0,8,-1.5,3.5]),f=(x:number)=>1+2*cos(2*pi*x/n)
      for(const x of range(5))g.mark(x,1+2*cos(pi*x/2),0,sky)
      g.curve(f,0,8,1,green);g.trace(f,0,8,1)
      a.ring(g.X(8),g.Y(3),.16,.17,red,2,'留出的检验点',.032)
      result(a,'y = 1 + 2 cos(2πt / '+n+')')
    }
  }))
]
