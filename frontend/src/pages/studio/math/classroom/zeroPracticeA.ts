import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

import { bisect } from './bisectA.ts'

const values=[136.136,15.552,-3.92,10.88,-52.488,-232.064]
const quad=(x:number)=>-x*x-3*x-2
const fourth=(x:number)=>2-quad(x)**2
export const zeroPracticeA:Entry[]=[
  ['碰到横轴却没有变号 · 二分法能找到吗','相切 开口向下的抛物线在顶点碰到横轴，顶点两侧都是负数。','多次接触 一条始终不小于零的起伏曲线也能在好几个位置碰到横轴。','判别 两图都无法在零点两侧选到异号端点。除非恰好试到零点，不能靠保留异号半段来逼近。',a=>{
    const g=plot(a,[-3,3,-2,2]),u=(x:number)=>Math.sin(x*Math.PI/2)**2
    g.curve(x=>-((x-1)**2),-.4,2.4,0,sky,'最高点为零');g.mark(1,0,0)
    g.curve(u,-3,3,1,green,'始终非负')
    g.trace(u,-3,3,1)
    for(const x of [-2,0,2])a.ring(g.X(x),g.Y(0),.19,.19,cream,2,'两边同号')
    result(a,'相切处有零点，左右未必异号')
  }],
  ['整体有断点 · 能不能局部二分','断点 两段曲线在横坐标一处断开。不要拿跨越断点的区间来套连续性条件。','局部 只看右边的连续斜线。取二和四作端点，一个在上，一个在下。','截取 这段连续且两端异号，可以二分。试三正好命中零点。',a=>{
    const g=plot(a,[0,5,-2,4])
    g.curve(()=>3,0,1,0,sky,'左段');g.mark(1,3,0)
    g.curve(x=>3-x,1,5,0,cream,'右段');g.mark(1,2,0,red,true)
    g.curve(x=>3-x,2,4,1,green,'连续子区间')
    g.mark(2,1,1);g.mark(4,-1,1)
    g.trace(x=>3-x,2,3,2);a.ring(g.X(3),g.Y(0),.2,.19,gold,2,'恰好为零')
    result(a,'[2, 4] 内可二分    x₀ = 3')
  }],
  adjust('两端异号查表 · 哪一格能保证有根',['左端整数',1,5,3],['列表','相邻','判定'],n=>{
    const l=values[n-1],r=values[n],ok=l*r<0
    return {steps:['已知图象连续，六个样本用柱子表示正负。高度按幅度的平方根压缩，点击查看原值。','从'+n+'到'+(n+1)+'，两个函数值分别是'+l+'和'+r+'。',ok?'符号相反，这段内部至少一个零点。':'两个端点同号，仅凭表格不能保证内部有根，也不能断定没有。'],demo:a=>{
      const g=plot(a,[0,6.4,-16,13])
      values.forEach((v,i)=>{
        const h=g.Y(Math.sign(v)*Math.sqrt(Math.abs(v)))-g.Y(0)
        a.box(g.X(i+1),g.Y(0)+h/2,0,.57,Math.abs(h),.55,v>0?green:red,0,'原值 '+v)
        a.label(String(i+1),[g.X(i+1),-1.38],0,.4)
      })
      for(const k of [n,n+1])a.ring(g.X(k),g.Y(0),.32,.33,gold,1,'第 '+k+' 列')
      segment(a,g.X(n),g.X(n+1),-1.7,2,ok?green:cream,'选中区间')
      result(a,'('+n+', '+(n+1)+')    '+(ok?'保证有根':'信息不足'))
    }}
  }),
  ['连续函数跨过三次 · 为什么至少三个根','检查 输入二到五依次取正、负、正、负值。四个点之间有三段相邻区间。','分段 在每一段内分别应用零点存在定理。连接样本的折线只展示一种可能。','计数 三个开区间互不重叠，所以对应三个不同的根。真实曲线还可能来回穿过横轴。',a=>{
    const g=plot(a,[0,5,-55,20])
    for(const x of [2,3,4,5])g.mark(x,values[x-1],0)
    for(const x of [2,3,4]){
      const l=values[x-1],r=values[x]
      a.rod(g.point(x,l),g.point(x+1,r),.04,sky,1,'示例折线')
      a.move(a.ring(g.X(x),g.Y(0),.21,.17,green,2,'示例交点'),2,[g.X(x+l/(l-r)),g.Y(0)])
    }
    result(a,'(2, 3)    (3, 4)    (4, 5)')
  }],
  ['方程右边还有自变量 · 怎样证明有两个解','移项 三次方减两倍自变量加一，要求函数值等于输入。减去输入，得到三次方减三倍自变量加一。','分段 在零、一、二处依次得到一、负一、三，因此零到一、一到二各有一次变号。','结论 两个开区间都落在负一到二之间。移项后的零点分别对应原图与对角线的交点。',a=>{
    const g=plot(a,[-1,2,-2,5]),f=(x:number)=>x**3-2*x+1
    g.curve(f,-1,2,0,sky,'原函数');g.curve(x=>x,-1,2,0,cream,'输出等于输入')
    g.curve(x=>f(x)-x,-1,2,1,gold,'相减后的函数')
    for(const x of [0,1,2])g.mark(x,f(x)-x,1)
    for(const x of [.347296,1.532089])a.move(a.ball(g.X(x),g.Y(0),.18,.14,green,2,'原图交点'),2,[g.X(x),g.Y(x)])
    result(a,'x³ − 3x + 1 = 0    至少两解')
  }],
  bisect('自然对数减倒数项 · 初始区间从二到三','ln x − 2/x','自然对数减去二除以自变量，二处为负，三处为正。',x=>Math.log(x)-2/x,2,4,.1),
  bisect('零点八的指数幂减一 · 和自然对数在哪相交','0.8^x − 1 − ln x','左边递减，右边递增。两边相减，取零点五和一点五作初始端点。',x=>.8**x-1-Math.log(x),.5,4,.1),
  adjust('单位换算后再翻倍 · 六十四兆需要几轮',['三分钟轮数',10,16,15],['换算','翻倍','计时'],k=>{
    const size=2*2**k
    return {steps:['用抽象容量模型。按题设一兆等于一千零二十四千字节，所以六十四兆等于六万五千五百三十六千字节。','初始量是两个千字节单位。每三分钟翻倍，'+k+'轮后为'+size+'千字节。','用时'+3*k+'分钟，'+(size===65536?'恰好达到目标。':size<65536?'还未达到目标。':'已经超过目标。')+'首次达到需要十五轮，即四十五分钟。'],demo:a=>{
      const g=plot(a,[0,16,0,135000])
      g.curve(()=>65536,0,16,0,cream,'64 MB')
      for(const i of range(k+1)){
        const h=g.Y(2**(i+1))-g.Y(0)
        a.box(g.X(i),g.Y(0)+h/2,0,.32,h,.4,i===k?gold:sky,1,2**(i+1)+' KB')
      }
      a.ring(g.X(k),g.Y(size),.25,.19,green,2,3*k+' 分钟')
      result(a,'2 × 2^'+k+' = '+size+' KB')
    }}
  }),
  adjust('只知道中点为负 · 两个端点都能不为正吗',['一次项系数',-8,2,-3],['条件','求和','过轴'],b=>{
    const f=(x:number)=>2*x*x+b*x-3-b
    return {steps:['取二次项系数为二，一次项系数取'+b+'。用中点条件确定常数项为'+(-3-b)+'，中点值为负一。','左右端点值为'+f(0)+'与'+f(2)+'。一般地两端值的和等于两倍中点值加两倍二次项系数，也就是正的二次项系数。','至少一端为正。中点为负，沿曲线走向正端，必定经过一个内部零点。'],demo:a=>{
      const g=plot(a,[0,2,-6,11])
      g.curve(f,0,2,0,sky,'中点恒为负一');g.mark(1,-1,0,red)
      for(const x of [0,2])g.mark(x,f(x),1,f(x)>0?green:gold)
      g.trace(f,1,f(0)>0?0:2,2,green)
      result(a,'f(0) + f(2) = '+f(0)+' + ('+f(2)+') = 2')
    }}
  }),
  ['平方再用二减 · 从抛物线得到四次曲线','原图 负平方减三倍自变量减二，在负二与负一处为零。','平方 每个纵坐标先平方，负值翻到上方。再用二减这个平方，原来两个零点的高度变为二。','交点 原函数的绝对值等于根号二时，新图象碰到横轴。原图最大值只有四分之一，只需要找原值等于负根号二的位置。',a=>{
    const g=plot(a,[-3.06,.5,-4.5,3.5])
    g.curve(quad,-3.05,.48,0,sky,'原函数')
    for(const x of [-2,-1])a.move(a.ball(g.X(x),g.Y(0),.21,.15,gold,1,'原值零变成二'),1,[g.X(x),g.Y(2)])
    g.curve(fourth,-3.06,.45,1,gold,'二减原值的平方')
    g.curve(()=>-Math.SQRT2,-3.06,.5,2,cream,'高度负根号二')
    for(const d of [-1,1])g.mark(-1.5+d*Math.sqrt(.25+Math.SQRT2),0,2,green)
    result(a,'g(x) = 2 − (x² + 3x + 2)²')
  }],
  bisect('四次曲线的左根 · 负三到负二','2 − (x²+3x+2)²','二减二次式的平方。在负三处为负，在负二处为正。',fourth,-3,4,.1),
  bisect('四次曲线的右根 · 负一到零','2 − (x²+3x+2)²','换到对称轴右边，负一处为正，零处为负。',fourth,-1,4,.1),
]
