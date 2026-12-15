import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'

import { bisect } from './bisectA.ts'

export const chapterFourA:Entry[]=[
  adjust('负号在幂外和指数里 · 绕原点转半周',['指数',-2,2,1],['取点','反向','图象'],n=>({
    steps:['在二的指数图象上，横坐标'+n+'对应纵坐标'+2**n+'。','先把横坐标变成相反数，再让纵坐标也变号，得到横坐标'+(-n)+'，纵坐标'+(-(2**n))+'。','新图象是二的负自变量次幂再取负，与原图关于原点对称。'],
    demo:a=>{
      const g=plot(a,[-2,2,-4,4])
      g.curve(x=>2**x,-2,2,0,sky,'原曲线');g.mark(n,2**n,0)
      const p=a.ball(g.X(n),g.Y(2**n),.17,.14,gold,1,'中心对称')
      a.animate(1,t=>{
        const c=Math.cos(t*Math.PI),s=Math.sin(t*Math.PI)
        p.position.set(g.X(n*c)-g.X(0),g.Y(2**n*c),.17+Math.hypot(g.X(n),g.Y(2**n)-g.Y(0))*s)
      })
      g.curve(x=>-(2**(-x)),-2,2,2,green,'对称曲线')
      a.rod(g.point(n,2**n),g.point(-n,-(2**n)),.031,cream,2,'中点是原点')
      result(a,'(x, 2^x) ↔ (−x, −2^x)')
    }
  })),
  ['负半轴上的指数曲线 · 排除哪一条','定点 二、六和二分之一作底，三条曲线在横坐标零处都应经过高度一。','走向 在负半轴，二分之一作底时幂值大于一。二和六作底时都小于一，六的对应高度更低。','排除 增补一条靠近原点时高度趋于零的下降曲线，它不符合固定点条件，正是题图第二条的特征。',a=>{
    const g=plot(a,[-2,0,0,4])
    g.mark(0,1,0);g.curve(x=>.5**x,-2,0,0,sky,'二分之一作底')
    for(const b of [2,6])g.curve(x=>b**x,-2,0,1,b===2?green:gold,'底数 '+b)
    g.curve(x=>x*x,-1.8,0,2,red,'示意不合格曲线');g.mark(0,0,2,red)
    result(a,'x < 0    6^x < 2^x < 1 < (½)^x')
  }],
  ['四条对数曲线辨认 · 哪条缺少互为倒数的伙伴','配对 真数相同，二为底和二分之一为底的两个对数互为相反数。把它们画在横轴两侧。','余下 再画三分之一为底的曲线。它向右下降，在真数大于一时比二分之一为底的曲线靠近横轴。','判断 三为底的曲线是它的镜像。给定的三个式子里没有这一条，对应题图第三条。',a=>{
    const g=plot(a,[0,3,-3,3])
    for(const d of [-1,1])g.curve(x=>d*Math.log2(x),.125,3,0,d<0?sky:gold,d<0?'底数 1/2':'底数 2')
    g.curve(x=>-Math.log(x)/Math.log(3),.04,3,1,green,'底数 1/3')
    g.curve(x=>Math.log(x)/Math.log(3),.04,3,2,red,'底数 3')
    a.move(a.ball(g.X(3),g.Y(-1),.16,.15,green,2,'镜像'),2,[g.X(3),g.Y(1)])
    result(a,'log₃ x = −log_(1/3) x')
  }],
  ['互换底数和指数 · 用一隔开两个幂','第一项 自然常数大于一，取零点八次幂，仍大于一。','第二项 零点八在零和一之间，取自然常数次幂，得到一个小于一的正数。','比较 一条水平线分开了两个幂。交换两个正数在底数和指数的位置可能改变数值。',a=>{
    const g=plot(a,[0,3,0,3])
    g.curve(Math.exp,0,1,0,sky,'自然指数');g.mark(.8,Math.exp(.8),0)
    g.curve(x=>.8**x,0,3,1,green,'底数 0.8');g.trace(x=>.8**x,0,Math.E)
    g.curve(()=>1,0,3,2,cream,'高度一');g.mark(Math.E,.8**Math.E,2,green)
    result(a,'e^0.8 > 1 > 0.8^e')
  }],
  adjust('指数里多一项 · 除以同一个正数再比较',['参数的十分数',20,40,25],['约分','临界','推论'],n=>{
    const t=n/10
    return {steps:['要比较二的参数加一次幂和三的参数次幂。两者都除以二的参数次幂，左边只剩二。','参数为二时，右边已经等于二点二五。现在取'+t+'，右边约为'+(1.5**t).toFixed(4)+'。','底数一点五大于一，所以参数大于二时，右边一定更大。'],demo:a=>{
      const g=plot(a,[0,4,0,5.2])
      g.curve(()=>2,0,4,0,sky,'约分后左边')
      g.curve(x=>1.5**x,0,4,1,gold,'约分后右边');g.mark(2,2.25,1)
      g.trace(x=>1.5**x,2,t,2,green)
      a.rod(g.point(t,2),g.point(t,1.5**t),.04,green,2,'右边多出的量')
      result(a,'2 < (3/2)^'+t+'    2^(a+1) < 3^a')
    }}
  }),
  adjust('同一个小底数 · 零点二次和零点三次',['底数乘十',1,9,5],['作图','取值','方向'],n=>{
    const b=n/10
    return {steps:['用'+b+'作底数。它在零和一之间，指数图象从左向右下降。','走到零点二时约为'+(b**.2).toFixed(4)+'，再走到零点三时约为'+(b**.3).toFixed(4)+'。','同一小底数下，指数较小的零点二次幂更大。'],demo:a=>{
      const g=plot(a,[0,.5,0,1]),f=(x:number)=>b**x
      g.curve(f,0,.5,0,sky,'递减曲线')
      g.mark(.2,f(.2),1);g.trace(f,.2,.3)
      for(const x of [.2,.3])a.rod(g.point(x,0),g.point(x,f(x)),.032,green,2,String(f(x)))
      result(a,b+'^0.2 > '+b+'^0.3')
    }}
  }),
  ['常用对数与自然对数 · 正负先行','参照 两种底数都大于一，两条曲线都在真数为一时过横轴。','正负 自然常数大于一，所以它的常用对数为正。零点八小于一，所以它的自然对数为负。','比较 把零放在两个值中间，可以直接判断前一个更大。',a=>{
    const g=plot(a,[0,3,-1,1.2])
    g.curve(Math.log10,.1,3,0,sky,'常用对数');g.curve(Math.log,.37,3,0,green,'自然对数')
    g.trace(Math.log10,1,Math.E,1,sky);g.trace(Math.log,1,.8,1,green)
    for(const [x,y] of [[Math.E,Math.LOG10E],[.8,Math.log(.8)]])a.rod(g.point(x,0),g.point(x,y),.068,gold,2,'与零的间隔')
    result(a,'lg e > 0 > ln 0.8')
  }],
  ['底数和真数对调 · 两个对数谁超过一','基准 以二为底，真数三比底数二大，得到的对数超过一。','交换 改成以三为底，真数二比底数三小，得到的对数在零到一之间。','核实 换底可知二者互为倒数。它们分别在高度一的两侧。',a=>{
    const g=plot(a,[0,4,0,2])
    g.curve(Math.log2,1,4,0,sky,'以二为底');g.mark(3,Math.log2(3),0,sky)
    g.curve(x=>Math.log(x)/Math.log(3),1,4,1,green,'以三为底')
    g.trace(x=>Math.log(x)/Math.log(3),3,2)
    g.curve(()=>1,0,4,2,cream,'参照线')
    g.mark(2,Math.LN2/Math.log(3),2,green)
    result(a,'log₂ 3 > 1 > log₃ 2')
  }],
  adjust('真数都是小数 · 同底对数比较是否反向',['底数',2,8,3],['底数','真数','顺序'],b=>({
    steps:['两个真数是零点二和零点三，都是小于一的正数。底数是'+b+'。','在曲线上从较小的真数移动到较大的真数。两个点都在横轴下方。','底数大于一，函数严格递增，零点二的对数仍小于零点三的对数。'],
    demo:a=>{
      const g=plot(a,[0,1,-3.5,.3]),f=(x:number)=>Math.log(x)/Math.log(b)
      g.curve(f,.1,1,0,sky,'底数 '+b)
      g.trace(f,.2,.3)
      for(const x of [.2,.3])g.mark(x,f(x),2,green)
      result(a,'log_'+b+' 0.2 < log_'+b+' 0.3 < 0')
    }
  })),
  ['先锁定最大根 · 三次式还有更右边的根吗','试值 代入负一、零、一、二、三，三次式在负一与零、零与一、二与三之间分别变号。','个数 每一段都至少有一个根。非零三次多项式至多有三个不同实根，三段已经全部找到。','最大 因此最大根在二和三之间。接下来只对最右边一段做二分。',a=>{
    const g=plot(a,[-1,3,-6,10]),f=(x:number)=>2*x**3-4*x*x-3*x+1
    for(const x of [-1,0,1,2,3])g.mark(x,f(x),0,f(x)>0?green:red)
    g.curve(f,-1,3,1,sky,'三次多项式')
    for(const x of [-1,0,2])segment(a,g.X(x)+.04,g.X(x+1)-.04,-1.5,1,cream,'变号段')
    g.trace(f,2,3,2);g.curve(f,2,3,2,gold,'最大根所在段')
    result(a,'最大根在 (2, 3)')
  }],
  bisect('最大根精确到百分位区间 · 七轮判号','2x³−4x²−3x+1','从二到三锁定最大根。',x=>2*x**3-4*x*x-3*x+1,2,7,.01),
  bisect('常用对数与倒数交点 · 以横坐标为未知数','lg x − 1/x','在正半轴上，常用对数递增，倒数递减。两者的差在二和三处异号。',x=>Math.log10(x)-1/x,2,4,.1),
  adjust('水平线数交点 · 分段函数的端点算几次',['水平线高度乘十',-50,-10,-30],['两支','截线','计数'],n=>{
    const k=n/10,d=Math.sqrt(Math.max(0,k+4)),roots=k< -4?[]:k===-4?[-1]:k<=-3?[-1-d,-1+d]:[-1-d]
    return {steps:['左支是顶点在负一、负四的抛物线，包含横坐标零处的端点。右支是自然对数下移二，取遍所有实数。','水平线移到高度'+k+'。左支有'+roots.length+'个交点，右支恒有一个。','合计'+['一个','两个','三个'][roots.length]+'交点。高度为负四时相切，高度为负三时端点也算进去。'],demo:a=>{
      const g=plot(a,[-3,3,-5.5,1])
      g.curve(x=>(x+1)**2-4,-3,0,0,sky,'左支');g.mark(0,-3,0,sky)
      g.curve(x=>Math.log(x)-2,.031,3,0,gold,'右支')
      g.curve(()=>k,-3,3,1,cream,'水平线 '+k)
      for(const x of roots)g.mark(x,k,2,green)
      g.mark(Math.exp(k+2),k,2,red)
      result(a,'k = '+k+'    解的个数 '+(roots.length+1))
    }}
  }),
]
