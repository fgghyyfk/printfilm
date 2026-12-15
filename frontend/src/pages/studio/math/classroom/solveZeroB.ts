import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval } from './setLabB.ts'
import { bisectB,halveView } from './halveB.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const needsNegative=(m:number)=>m<0&&(m+9)*(m+1)<0
const strict=(m:number,x:number)=>m*x*x-(m+3)*x-1
export const accuracyCubic=(x:number)=>x**3-x*x+5
const approx=bisectB(accuracyCubic,-2,-1,.1)
export const solveZeroB:Entry[]=[
  adjust('立方减八倍输入 · 除掉输入会漏根吗',['试代整数',-3,3,0],['提取','分支','合并'],n=>({
    steps:['从立方减八倍输入中提出输入，剩下平方减八。不能直接两边同除以输入。','代入'+n+'得到'+(n**3-8*n)+'。第一个因子等于零给出零根。','第二个因子为零给出正负二倍根号二。三个不同的根都要保留。'],
    demo:a=>{
      const g=plot(a,[-3.5,3.5,-11,11]),f=(x:number)=>x**3-8*x
      g.curve(f,-3.3,3.3);g.trace(f,-3,n)
      for(const x of [-Math.sqrt(8),0,Math.sqrt(8)])g.mark(x,0,2,x?gold:red)
      result(a,'x(x² − 8) = 0    x = 0, ±2√2')
    }
  })),
  adjust('负四次加两倍平方 · 重根处不穿轴',['从左数第几个根',1,3,2],['提平方','零点','符号'],n=>{
    const x=(n-2)*Math.SQRT2,f=(t:number)=>2*t*t-t**4
    return {steps:['提出输入的平方，剩下二减去输入平方。','从左数第'+n+'个根约为'+roundTrig(x)+'。零是重根，正负根号二是单根。','重根零两侧平方因子都为正，曲线在此折回；另外两处穿越横轴。'],demo:a=>{
      const g=plot(a,[-2,2,-3,1.5]);g.curve(f,-1.72,1.72)
      g.trace(f,-1.72,x)
      for(const u of [-Math.SQRT2,0,Math.SQRT2])g.mark(u,0,2,green)
      a.ring(g.X(x),g.Y(0),.14,.165,gold,2,'第 '+n+' 个根')
      result(a,'x²(2 − x²) = 0    x = 0, ±√2')
    }}
  }),
  adjust('两个公式各自解完 · 哪个根用错了分支',['候选编号',1,3,2],['左段','右段','筛选'],n=>{
    const x=[-1,2-Math.sqrt(3),2+Math.sqrt(3)][n-1]
    return {steps:['输入不超过一时输出输入加一，解得负一，满足条件。','右段平方减四倍输入加一，两根为二加减根号三。当前候选约为'+roundTrig(x)+'。','右段只接受大于一的数，舍去二减根号三。实际零点是负一和二加根号三。'],demo:a=>{
      const g=plot(a,[-2,5,-4,4]),f=(u:number)=>u*u-4*u+1
      g.curve(u=>u+1,-2,1);g.mark(1,2,0,sky)
      g.curve(f,1,4.5,1,green);g.mark(1,-2,1,green,true)
      a.move(a.ring(g.X(x),g.Y(0),.22,.181,n===2?red:gold,2,'按实际分支代回'),2,[g.X(x),g.Y(x<=1?x+1:0),.22],.45)
      for(const u of [-1,2+Math.sqrt(3)])g.mark(u,0,2,gold)
      result(a,'x = −1    或    x = 2 + √3')
    }}
  }),
  adjust('所有输入都为负 · 先排除直线和向上开口',['参数',-3,3,0],['降次','开口','必要条件'],m=>({
    steps:['首项系数为参数，一次项系数是参数加三的相反数，常数负一。','参数取'+m+'。'+(m===0?'退化成斜率负三的直线，有正值。':m>0?'开口向上，两边会升到横轴上方。':'开口向下，还要检查顶点。'),'要对所有实数严格为负，必须开口向下，且最高点严格低于零。'],
    demo:a=>{
      const g=plot(a,[-3,3,-17,22]),f=(x:number)=>strict(m,x)
      g.curve(f,-2,2);g.mark(0,-1,0,gold)
      g.trace(f,0,-2,1,green)
      g.trace(f,0,2,2,red)
      result(a,'m = '+signed(m)+'     '+(needsNegative(m)?'恒负':'不恒负'))
    }
  })),
  adjust('恒负的第二关 · 碰到横轴也要排除',['参数',-11,0,-5],['判别式','分解','取交集'],m=>({
    steps:['参数先要小于零。判别式等于参数加三的平方，再加四倍参数。','分解为参数加九乘参数加一。现在参数为'+m+'，这个乘积为'+(m+9)*(m+1)+'。','严格为负要求判别式小于零，排除相切的两个端点。参数大于负九且小于负一。'],
    demo:a=>{
      const g=plot(a,[-12,1,-20,23]),f=(u:number)=>(u+9)*(u+1)
      g.curve(f,-11,0);g.trace(f,-11,m)
      interval(a,g.X(-9),g.X(-1),-1.36,false,false,2,green)
      a.ball(g.X(m),-1.36,.17,.122,needsNegative(m)?gold:red,2,'实际参数')
      result(a,'Δ = (m + 9)(m + 1)    −9 < m < −1')
    }
  })),
  adjust('三次式知道三个根 · 常数项跟谁一起变',['第三根的十倍',21,29,25],['分解','取零','范围'],n=>{
    const x=n/10,f=(u:number)=>(u+1)*(u-1)*(u-x)
    return {steps:['首项系数是一，三个根为负一、一和'+x+'。三次式分解为三个首一的一次因式相乘。','求常数只要代入零，得到一乘负一再乘第三根的相反数，恰好等于'+x+'。','第三根在二与三之间，所以常数也在这个开区间。反过来逐个选根，就能取遍这些值。'],demo:a=>{
      const g=plot(a,[-2,4,-7,9]);g.curve(f,-1.5,3)
      for(const u of [-1,1,x])g.mark(u,0,0,sky)
      g.trace(f,x,0)
      a.rod(g.point(0,0),g.point(0,x),.061,gold,2,'常数项')
      interval(a,g.X(2),g.X(3),-1.38,false,false,2,green)
      result(a,'c = '+x+'    2 < c < 3')
    }}
  }),
  adjust('相邻零点之间 · 有一点为正就够了吗',['内部输入的十倍',11,19,14],['相邻','反设','矛盾'],n=>{
    const x=n/10,f=(t:number)=>4*(t-1)*(2-t)
    return {steps:['连续函数的相邻零点是一和二，中间没有别的零点。已知在'+x+'处函数值为正。','假设另有一点为负。连接这一正一负的两个点，连续性迫使它们之间还出现零点。','这与相邻矛盾。内部既不能等于零也不能为负，所以全部为正。'],demo:a=>{
      const g=plot(a,[0,2.5,-1.2,1.3])
      g.curve(f,1,2);g.mark(x,f(x),0,gold)
      const y=x<=1.5?1.93:1.07
      const u=x+(y-x)*f(x)/(f(x)+.71)
      a.rod(g.point(x,f(x)),g.point(y,-.71),.034,red,1,'反设的连续连线')
      g.mark(y,-.71,1,red);g.mark(u,0,1,red)
      interval(a,g.X(1),g.X(2),-1.39,false,false,2,green)
      result(a,'1 < x < 2    ⇒    f(x) > 0')
    }}
  }),
  adjust('六除以输入再减平方 · 在哪一段过零',['候选区间',1,4,3],['排零','转化','定位'],n=>{
    const [l,r]=[[-2,-1],[0,1],[1,2],[2,3]][n-1],f=(x:number)=>6/x-x*x
    return {steps:['先排除零。把方程两边乘输入，得到立方等于六。','立方严格递增，一的立方小于六，二的立方大于六。第'+n+'段'+(n===3?'包含这个零点。':'不含这个零点。'),'所以选第三个区间，一到二之间。负数的立方为负，零处原式没有定义。'],demo:a=>{
      const g=plot(a,[-2.6,3.4,-15,14])
      g.curve(f,-2.6,-.42);g.curve(f,.43,3.3)
      if(n===4){segment(a,g.X(l)+.12,g.X(r),-1.38,1,red,'向右延伸');a.ring(g.X(l),-1.38,.14,.11,red,1,'开端点')}
      else interval(a,g.X(l),g.X(r),-1.38,false,false,1,n===3?green:red)
      if(n===4)a.label('→',[g.X(3.24),-1.38],1,.4)
      g.trace(f,1,Math.cbrt(6),2);g.mark(Math.cbrt(6),0,2,gold)
      result(a,'1 < ∛6 < 2    C')
    }}
  }),
  adjust('立方加输入减一 · 有根之后怎样排除第二根',['观察输入的十分位',1,9,5],['异号','递增','唯一'],n=>{
    const x=n/10,f=(u:number)=>u**3+u-1
    return {steps:['多项式连续。零处输出负一，一处输出一，所以两点之间至少有一个根。','取'+x+'，输出为'+roundTrig(f(x))+'。对任意增大的输入，立方项和一次项都严格增大。','因此函数严格递增，不能在两个不同位置都取零。刚找到的根就是唯一实根。'],demo:a=>{
      const g=plot(a,[-.4,1.4,-1.6,1.6]);g.curve(f,0,1)
      g.mark(0,-1,0,red);g.mark(1,1,0,green)
      g.trace(f,0,x)
      g.mark(bisectB(f,0,1,.00001).m,0,2,gold)
      a.ring(g.X(x),g.Y(f(x)),.2,.161,cream,2,'当前取值')
      result(a,'f('+x+') = '+signed(roundTrig(f(x)))+'    唯一根在 (0, 1)')
    }}
  }),
  adjust('立方减平方加五 · 追踪异号端点',['折半轮次',1,3,1],['连续','代入','保留'],n=>{
    const {l,r,m}=approx.rows[n-1],y=accuracyCubic(m)
    return {steps:['负二处函数值为负七，负一处为三。多项式连续，端点异号，所以中间存在零点。','第'+n+'轮中点为'+m+'，代入得到'+roundTrig(y,6)+'。','保留两端异号的一半，即从'+approx.rows[n].l+'到'+approx.rows[n].r+'。'],demo:a=>{
      const g=plot(a,[-2.3,.1,-8,5])
      g.curve(accuracyCubic,-2,-1);g.trace(accuracyCubic,l,m)
      g.mark(m,y,1,gold)
      segment(a,g.X(l),g.X(r),-1.2,0,cream,'折半前')
      segment(a,g.X(approx.rows[n].l),g.X(approx.rows[n].r),-1.61,2,green,'异号部分')
      result(a,'f('+m+') ≈ '+signed(roundTrig(y,6)))
    }}
  }),
  adjust('精确度零点一 · 两端和中点算几次',['已经折半几次',0,3,3],['目标','计数','停止'],n=>({
    steps:['要让误差小于零点一，区间长不超过零点二就够了。初始长度为一，先计算两个端点。','已折半'+n+'次，长度为'+2**(-n)+'，一共算了'+(n+2)+'次函数值。','按区间长度判断，三次折半后才够短，连同端点至少五次。最后取中点'+approx.m+'，不必再求函数值。'],
    demo:a=>{
      halveView(a,approx.rows,n+1)
      for(let j=0;j<n+2;j++)a.ball((j-2)*.42,-1.58,.13,.124,j<2?sky:gold,1,j<2?'端点':'中点')
      result(a,'2 + '+n+' = '+(n+2)+' 次    '+(n===3?'停止':'继续'))
    }
  }))
]
