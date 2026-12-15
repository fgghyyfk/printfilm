import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const logDomainA:Entry[]=[
  adjust('折半后反查 · 已知剩余百分数怎样推算时间',['剩余百分数',1,100,25],['范围','水平线','时间'],n=>{
    const v=n/100,t=-Math.log2(v),years=Math.round(t*5730)
    return {steps:['假定每五千七百三十年减半，初始比例是一。反查时，剩余量必须大于零并且不超过一。','把高度设为百分之'+n+'。水平线与曲线只有一个交点，表示经过约'+Number(t.toFixed(4))+'个半衰期。','用二分之一为底取对数，再乘五千七百三十，得到约'+years+'年。这里使用题设的理想模型。'],demo:a=>{
      const f=(x:number)=>.5**x,g=plot(a,[0,7,0,1.15])
      g.curve(f,0,7,0,sky,'横轴以半衰期为单位')
      g.curve(()=>v,0,7,1,cream,'剩余 '+n+'%')
      a.move(a.ball(g.X(7),g.Y(v),.16,.16,gold,1,'寻找交点'),1,[g.X(t),g.Y(v)])
      g.project(t,v,2,green)
      a.ring(g.X(t),g.Y(0),.18,.2,green,2,'约 '+years+' 年')
      result(a,n+'%  →  '+Number(t.toFixed(3))+' 个半衰期  →  '+years+' 年')
    }}
  }),
  ['真数是平方 · 哪些负数也能代入','图象 先画平方函数。横坐标负二时，平方等于四，是正数。','筛选 只有横坐标为零时曲线碰到横轴。真数必须严格大于零。','结论 取三为底，平方作真数，所有非零实数都满足条件，负半轴不能漏掉。',a=>{
    const g=plot(a,[-2.5,2.5,0,6.3])
    g.curve(x=>x*x,-2.5,2.5,0,sky,'真数')
    g.mark(-2,4,0);g.trace(x=>x*x,-2,0,1,red)
    g.mark(0,0,1,red,true)
    for(const d of [-1,1])segment(a,d*.16,d*3.64,-1.46,2,green,'输入不等于零')
    result(a,'log₃(x²)    x ≠ 0')
  }],
  adjust('常数减自变量作真数 · 端点能不能取',['常数',1,6,4],['直线','截距','正值'],n=>({
    steps:['让'+n+'减自变量作真数。先在坐标系中画出这条下降的直线。','当自变量等于'+n+'时，真数为零，不能取对数。','只保留横轴上方的部分，输入要严格小于'+n+'，这一限制与合法底数的大小无关。'],
    demo:a=>{
      const g=plot(a,[-2,7,-6,8]),f=(x:number)=>n-x
      g.curve(f,-2,7,0,sky,'真数 '+n+'−x')
      g.trace(f,7,n,1,red);g.mark(n,0,1,red,true)
      g.curve(f,-2,n,2,green,'取正的部分')
      segment(a,g.X(-2),g.X(n)-.15,g.Y(0),2,green,'左侧')
      result(a,n+' − x > 0   ⇒   x < '+n)
    }
  })),
  adjust('物价变成原来的几倍 · 最接近与首次达到',['目标倍数',2,10,2],['模型','估读','年末'],n=>{
    const t=Math.log(n)/Math.log(1.05),k=Math.ceil(t),f=(x:number)=>1.05**x
    return {steps:['题设初始指数为一，每年乘一点零五。现在要反查达到'+n+'倍需要多少年。','求一点零五为底的对数，约为'+t.toFixed(3)+'年，取最近整数是'+Math.round(t)+'年。','前一个年末只有'+f(k-1).toFixed(3)+'倍。所以若要求首次达到目标，要到第'+k+'年末。'],demo:a=>{
      const g=plot(a,[0,50,0,12])
      g.curve(f,0,50,0,sky,'年增长百分之五')
      g.curve(()=>n,0,50,1,cream,'目标 '+n)
      g.trace(f,0,t)
      g.mark(k-1,f(k-1),2,red);g.mark(k,f(k),2,green)
      a.ring(g.X(k),g.Y(f(k)),.25,.23,green,2,'年末达标')
      result(a,t.toFixed(3)+' 年    约 '+Math.round(t)+' 年    首次年末 '+k)
    }}
  }),
  adjust('同样多一倍初始量 · 后来为什么用时更短',['起始倍数',1,9,4],['反查','时间差','原因'],n=>{
    const f=(x:number)=>Math.log(x)/Math.log(1.05),d=f(n+1)-f(n)
    return {steps:['按每年增长百分之五的模型，达到初始量的'+n+'倍需要约'+f(n).toFixed(2)+'年。','从这个水平再增加一份初始量，需要约'+d.toFixed(2)+'年。用两个未取整的时刻相减。','随着基数增大，同一份初始量占比越来越小，所以所用时间逐渐缩短。'],demo:a=>{
      const g=plot(a,[0,10,0,50])
      g.curve(f,1,10,0,sky,'倍数反查时间');g.mark(n,f(n),0)
      g.trace(f,n,n+1);a.rod(g.point(n+1,f(n)),g.point(n+1,f(n+1)),.067,gold,1,'年数差')
      for(let i=1;i<10;i++){
        const h=(f(i+1)-f(i))*.1
        a.box(g.X(i),-1+h/2,.2,.35,h,.44,i===n?gold:green,2,'另尺比较 '+(10*h).toFixed(2)+' 年')
      }
      result(a,n+' → '+(n+1)+' 倍   再用 '+d.toFixed(2)+' 年')
    }}
  }),
  adjust('对数作分母 · 正真数外还要排除谁',['输入值乘十',-5,25,10],['真数','分母','试值'],n=>{
    const x=n/10
    return {steps:['分母是自变量的常用对数。先要求真数为正，所以零和所有负数都不行。','还要排除一，因为一的常用对数为零，不能放在分母。','当前输入为'+x+(x<=0?'，真数不为正。':x===1?'，分母为零。':'，允许代入，结果约为'+(1/Math.log10(x)).toFixed(3)+'。')],demo:a=>{
      const X=axis(a,-.5,2.5,-1.23,.5)
      interval(a,X(0),X(2.5),1.7,false,true,0,sky)
      interval(a,X(0),X(1),.56,false,false,1,green)
      interval(a,X(1),X(2.5),.56,false,true,1,green)
      a.ring(X(1),.56,.2,.19,red,1,'零分母')
      a.move(a.ball(X(x),1.7,.21,.19,x>0&&x!==1?gold:red,2,'x = '+x),2,[X(x),-.52])
      result(a,'1 / lg x     x > 0  且  x ≠ 1')
    }}
  }),
  ['真数是分式 · 不要先把分母乘过去','拆解 七为底，真数是一除以一减三倍自变量。分子恒正，分母也必须为正。','临界 让分母等于零，得到三分之一。这个点没有定义，必须排除。','方向 从不等式两边减去一，再除以负三要改变方向，解为小于三分之一。',a=>{
    const g=plot(a,[-1,2,-5,4]),f=(x:number)=>1-3*x
    g.curve(f,-1,2,0,sky,'分母 1−3x')
    g.mark(1/3,0,1,red,true)
    g.curve(f,1/3,2,1,red,'分母非正')
    g.trace(f,1/3,-1,2,green)
    segment(a,g.X(-1),g.X(1/3)-.15,g.Y(0),2,green,'分子分母同号')
    result(a,'1 / (1−3x) > 0   ⇒   x < ⅓')
  }],
  ['绝对值作真数 · 纵轴两边都有图象吗','折叠 输入先取绝对值，正负三都变成三。只有零不能取对数。','右支 以二为例，在正半轴画出对数曲线。','复制 把右边的点关于纵轴对称过去。两支都不会碰到纵轴，合起来是偶函数。',a=>{
    const g=plot(a,[-4,4,-3,2])
    for(const x of [-3,3])g.mark(x,0,0)
    g.curve(Math.log2,.125,4,1,sky,'右支')
    g.trace(Math.log2,1,3)
    g.curve(x=>Math.log2(-x),-4,-.125,2,green,'负半轴')
    a.move(a.ball(g.X(3),g.Y(Math.log2(3)),.11,.16,green,2,'同一高度'),2,[g.X(-3),g.Y(Math.log2(3))],.51)
    result(a,'log₂ |x|     x ≠ 0')
  }],
  ['十的常用对数次幂 · 还原后能补上零吗','先取对数 常用对数只允许正数作为输入。选取一、二、三。','再取幂 十的相应次幂把数值还原，输出和输入相同。','截断 图象落在横纵坐标相等的直线上，但只画第一象限的射线。原点挖空，不能补上负半轴。',a=>{
    const g=plot(a,[-1,4,-1,4])
    g.curve(Math.log10,.1,4,0,sky,'常用对数')
    for(const i of [1,2,3])a.move(a.ball(g.X(i),g.Y(Math.log10(i)),.15,.15,gold,1,'还原为 '+i),1,[g.X(i),g.Y(i)])
    g.curve(x=>x,.06,4,2,green,'正半轴上的恒等映射');g.mark(0,0,2,red,true)
    result(a,'10^(lg x) = x    (x > 0)')
  }],
  ['从正整数映到正偶数 · 必须覆盖所有偶数吗','筛选 输入一，平方得到一，以二为底取对数得到零，都不在正偶数集合。','比较 二的正整数次幂和两倍正整数都落在正偶数集合里。点球查看具体对应。','判断 二的正整数次幂不会等于六，仍符合映射要求。每个输入有唯一合法输出即可。',a=>{
    for(const i of range(4)){
      const x=i*2.26-3.39
      bead(a,x,1.86,String(i+1),0,cream,'输入')
      a.rod([x,1.5,0],[x,.7,0],.038,sky,1,'二的幂')
      bead(a,x,.38,String(2**(i+1)),1,sky,'二的幂')
      bead(a,x,-1.01,String(2*i+2),1,gold,'两倍输入')
    }
    a.ring(1.13,-1.01,.11,.55,green,2,'六仅在下排出现')
    segment(a,-3.75,3.75,-.27,2,cream,'两种合法对应')
    result(a,'y = 2^x    或    y = 2x')
  }],
]
