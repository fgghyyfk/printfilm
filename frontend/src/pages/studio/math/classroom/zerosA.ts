import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const quadratic=(x:number)=>x*x-2*x-3
const mixed=(x:number)=>Math.log(x)+2*x-6
export const zerosA:Entry[]=[
  ['零点是横坐标 · 与交点怎样区分','对象 画出平方减两倍自变量再减三的抛物线，观察横轴。','交点 曲线在负一和三处穿过横轴。两个交点的纵坐标都等于零。','读数 函数零点是实数负一和三。交点是坐标对，方程的解是相应的横坐标。',a=>{
    const g=plot(a,[-2,4,-4,5])
    g.curve(quadratic,-2,4,0,sky,'二次函数')
    for(const x of [-1,3]){
      g.mark(x,0,1);a.ring(g.X(x),g.Y(0),.1,.21,gold,1,'交点 ('+x+', 0)')
      a.move(a.ball(g.X(x),g.Y(0),.18,.13,green,2,'零点 '+x),2,[g.X(x),-1.31])
      a.label(String(x),[g.X(x),-1.7],2,.44)
    }
    result(a,'f(x) = 0    ⇔    x = −1 或 3')
  }],
  adjust('抛物线两端的符号 · 能否只看乘积断定有根',['区间左端',-2,2,2],['取段','乘积','判据'],n=>{
    const l=quadratic(n),r=quadratic(n+2),p=l*r
    return {steps:['在连续的抛物线上截取从'+n+'到'+(n+2)+'的部分。','左端值为'+l+'，右端值为'+r+'，相乘得到'+p+'。',p<0?'两端异号，开区间内至少有一个零点。':p===0?'端点本身就是零点，不能套用严格异号来判断内部。':'两端同号，异号判据不能给出结论。这一段实际在横轴下方。'],demo:a=>{
      const g=plot(a,[-2,4,-4,5])
      g.curve(quadratic,-2,4,0,cream,'连续抛物线')
      g.curve(quadratic,n,n+2,0,sky,'所选区间')
      for(const x of [n,n+2])g.mark(x,quadratic(x),1,quadratic(x)<0?red:green)
      g.trace(quadratic,n,n+2,2)
      segment(a,g.X(n),g.X(n+2),-1.54,2,green,'区间宽度二')
      result(a,'f('+n+') × f('+(n+2)+') = '+p)
    }}
  }),
  ['端点同号也可能有零点 · 反过来推行吗','同号 取负二与四为左右端点，两边的函数值都等于五。','穿过 抛物线的最低点在横轴下方，从左到右会先穿入再穿出，产生两个零点。','相切 再画一条最低点刚好在横轴上的抛物线，两端也同号，却只有一个零点。同号不能排除零点。',a=>{
    const g=plot(a,[-2,4,-4,9])
    for(const x of [-2,4])g.mark(x,5,0)
    g.curve(quadratic,-2,4,1,sky,'两次过轴');g.trace(quadratic,-2,4)
    g.curve(x=>(x-1)**2,-2,4,2,green,'只相切一次')
    for(const x of [-1,1,3])g.mark(x,0,2,x===1?green:sky)
    result(a,'闭区间连续时，异号充分但非必要')
  }],
  adjust('对数加直线的数值表 · 哪两个整数夹着根',['左端整数',1,8,2],['列点','相邻','异号'],n=>{
    const l=mixed(n),r=mixed(n+1)
    return {steps:['自变量为正。将自然对数、两倍自变量和负六相加，在一到九取整数列表。','在'+n+'和'+(n+1)+'这两个输入处，结果约为'+l.toFixed(4)+'和'+r.toFixed(4)+'。',l*r<0?'两端异号，函数在这段连续，因此二和三之间至少有一个零点。':'当前两端同号。将左端改成二，能找到一对异号值。'],demo:a=>{
      const g=plot(a,[0,9,-5,15])
      for(const i of range(9))g.mark(i+1,mixed(i+1),0,sky)
      for(const x of [n,n+1])a.ring(g.X(x),g.Y(mixed(x)),.21,.18,mixed(x)<0?red:green,1,'函数值 '+mixed(x).toFixed(4))
      g.curve(mixed,1,9,2,cream,'ln x + 2x − 6')
      g.trace(mixed,n,n+1,2)
      result(a,'f('+n+') × f('+(n+1)+') '+(l*r<0?'<':'>')+' 0')
    }}
  }),
  ['找到根之后怎样证明唯一 · 两个递增量相加','拆开 自变量为正，自然对数严格递增，两倍自变量减六也严格递增。','相加 两个输入从小到大排列时，两部分都增加，所以它们的和也严格递增。','结论 曲线最多穿过横轴一次。再结合二和三处函数值异号，方程恰好有一个实数解。',a=>{
    const g=plot(a,[0,5,-6,6])
    for(const [i,f] of [Math.log,(x:number)=>2*x-6].entries()){
      g.curve(f,.15,5,0,i?green:sky,i?'线性部分':'对数部分')
      g.trace(f,2,3,1,i?green:sky)
    }
    g.curve(mixed,.62,5,2,gold,'严格递增的和');g.mark(2,mixed(2),2,red);g.mark(3,mixed(3),2,green)
    result(a,'ln x + 2x − 6 = 0    唯一解在 (2, 3)')
  }],
  adjust('同一曲线三种尺度 · 缩小画面会漏掉零点吗',['放大档位',1,3,3],['示例','局部','核对'],n=>{
    const m=[200,20,2][n-1],f=(x:number)=>x*(x-.5)*(x-1.5)
    return {steps:['用一个有三个零点的多项式复现读图问题。当前窗口横纵范围都从负'+m+'到正'+m+'。','拖动档位，观察原点附近三次过轴的细节在大范围里怎样挤到一起。','用乘积为零复核，三个根是零、零点五和一点五。单张图看似只交一次，不能用来证明唯一。'],demo:a=>{
      const g=plot(a,[-m,m,-m,m])
      const points=range(801).map(i=>Math.cbrt(m)*1.6*(i/400-1)).filter(x=>Math.abs(f(x))<=m)
      g.curve(f,points[0],points[points.length-1],0,sky,'示例 x(x−0.5)(x−1.5)')
      g.trace(f,0,1.5)
      for(const x of [0,.5,1.5])g.mark(x,0,2,green)
      result(a,'x(x − 0.5)(x − 1.5) = 0')
    }}
  }),
  ['负立方减三倍再加五 · 递减曲线怎样夹根','走势 负的立方项和负三倍自变量都严格递减，加五只平移图象。','试值 一处得到一，二处得到负九，曲线连续，根在一和二之间。','缩小 一点一处为正，一点二处为负。再用严格递减说明只会有这一个根。',a=>{
    const f=(x:number)=>5-x**3-3*x,g=plot(a,[0,2,-9,5])
    g.curve(f,0,2,0,sky,'严格递减')
    g.trace(f,1,2);g.mark(1,1,1,green)
    for(const x of [1.1,1.2])g.mark(x,f(x),2,f(x)>0?green:red)
    segment(a,g.X(1.1),g.X(1.2),-1.56,2,gold,'宽度 0.1')
    result(a,'−x³ − 3x + 5 = 0   根在 (1.1, 1.2)')
  }],
  ['平移对数后再乘自变量 · 先排除哪一段','限制 二倍自变量乘以自变量减二的自然对数，最后减三。输入必须大于二。','排除 大于二且不超过三时，对数不为正，乘以正数后再减三必为负。','夹根 三和四处异号。三以后两个正因子都严格递增，因而三与四之间恰有一个根。',a=>{
    const f=(x:number)=>2*x*Math.log(x-2)-3,g=plot(a,[0,5,-14,9])
    a.rod(g.point(2,-14),g.point(2,9),.021,cream,0,'边界 x = 2')
    g.curve(f,2.08,5,0,sky,'定义在二的右侧')
    g.curve(f,2.08,3,1,red,'不可能为零');g.mark(3,-3,1)
    g.trace(f,3,4,2,green);g.mark(4,f(4),2,green)
    result(a,'2x ln(x−2) − 3 = 0   根在 (3, 4)')
  }],
  ['自然指数加四倍直线 · 零与一之间怎样验算','构造 自然常数的自变量减一次幂，加四倍自变量，再减四。指数部分与直线部分都递增。','左端 输入零，得到自然常数的倒数减四，小于零。','右端 输入一，指数项为一，其余两项抵消，结果是正一。连续递增保证根在零与一之间且唯一。',a=>{
    const f=(x:number)=>Math.exp(x-1)+4*x-4,g=plot(a,[-.2,1.5,-4.5,4])
    g.curve(f,-.2,1.5,0,sky,'自然指数与一次项的和')
    g.project(0,f(0),1,red);g.mark(0,f(0),1,red)
    g.trace(f,0,1,2,green);g.project(1,1,2,green)
    result(a,'e^(x−1) + 4x − 4 = 0   根在 (0, 1)')
  }],
  adjust('三次乘积末尾加一项 · 三个零点各在哪里',['查找区间序号',1,3,2],['展开前','异号','个数'],n=>{
    const f=(x:number)=>3*(x+2)*(x-3)*(x+4)+x,k=[-4,-3,2][n-1]
    return {steps:['三个一次因子的乘积再乘三，最后还加了自变量。因子为零时，整个式子未必为零。','第'+n+'段从'+k+'到'+(k+1)+'，两端值分别为'+f(k)+'和'+f(k+1)+'，符号相反。','三个互不重叠的开区间各有根。三次多项式至多有三个不同实根，所以各段恰有一个。'],demo:a=>{
      const g=plot(a,[-4.5,3.35,-94,45])
      g.curve(f,-4.5,3.35,0,sky,'乘积加 x')
      g.trace(f,k,k+1);g.mark(k,f(k),1,gold)
      for(const j of [-4,-3,2])segment(a,g.X(j)+.05,g.X(j+1)-.05,-1.52,2,k===j?gold:green,'开区间 ('+j+', '+(j+1)+')')
      result(a,'(−4, −3)    (−3, −2)    (2, 3)')
    }}
  }),
]
