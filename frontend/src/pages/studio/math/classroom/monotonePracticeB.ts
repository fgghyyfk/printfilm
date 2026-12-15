import type { Entry } from './books.ts'
import { adjust,result,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { scanIntervals } from './orderScanB.ts'
const sum=(x:number)=>x+1/x
const hill=(x:number)=>-x*x+2*x
export const monotonePracticeB:Entry[]=[
  ...[1,-1].map(d=>adjust(d>0?'沿增函数向左走 · 输出如何变化':'越往左越高 · 从行进方向读出递减',['从右端往回走',1,5,3],['定方向','倒读','正读'],n=>({
    steps:['先在同一个区间内选两个输入，从右向左看。','从五退回到'+(5-n)+'，输入减小。函数值从'+d*25+'变成'+d*(5-n)**2+'。',d>0?'递增函数要求小输入对应小输出。倒着读，输入减小时，函数值也减小。':'若任意这样左移都让输出增大，反过来就是右移必定降低，符合递减的定义。'],
    demo:a=>{
      const g=plot(a,[-.5,6,d>0?-3:-28,d>0?28:3]),f=(x:number)=>d*x*x
      g.curve(f,0,5);g.mark(5,f(5),0,gold)
      g.trace(f,5,5-n)
      g.project(5-n,f(5-n),2,green)
      a.rod(g.point(5-n,f(5-n)),g.point(5-n,f(5)),.045,cream,2,'高度差')
      result(a,'f('+(5-n)+') '+(d>0?'<':'>')+' f(5)')
    }
  }))),
  adjust('含端点的双谷图 · 四段分别怎么读',['从左起第几段',1,4,2],['边界','方向','区间'],n=>({
    steps:['横坐标从负二到二，在负一、零和一处改变方向，两个端点也包括在内。','第'+n+'段从'+(n-3)+'走到'+(n-2)+'，光点向'+(n%2?'下':'上')+'移动。','从左到右，依次为递减、递增、递减、递增。这里只读转折位置，不需要知道每个点的确切高度。'],
    demo:a=>scanIntervals(a,[-2,-1,0,1,2],[0,-1.4,2,.73,2.1],n-1)
  })),
  adjust('一个谷和一个峰 · 中间能否跨过原点',['从左起第几段',1,3,2],['转折','单调','过零'],n=>{
    const xs=[-3,-1.5,1.5,3]
    return {steps:['左端负三，右端三。最低点和最高点的横坐标分别为负一点五和一点五。','从'+xs[n-1]+'到'+xs[n]+'，图象逐渐'+(n===2?'上升。':'下降。'),'中间一段穿过原点，方向没变，仍可写成一个递增区间。左右两段要分开写。'],demo:a=>scanIntervals(a,xs,[0,-1.8,1.8,0],n-1)}
  }),
  adjust('五倍加一 · 从负二走到七',['输入',-2,7,3],['斜率','代入','两端'],n=>({
    steps:['一次函数的斜率等于五，在负二到七的闭区间内严格递增。','输入'+n+'，乘五加一得到'+(5*n+1)+'。','左端点给出最小值负九，右端点给出最大值36。区间两端都包含在定义域内。'],
    demo:a=>{
      const g=plot(a,[-3,8,-12,40]),f=(x:number)=>5*x+1
      g.curve(f,-2,7);g.trace(f,-2,n)
      for(const x of [-2,7]){g.mark(x,f(x),2,green);g.project(x,f(x),2,green)}
      result(a,'−9 ≤ '+signed(f(n))+' ≤ 36')
    }
  })),
  adjust('一个数加它的倒数 · 两项变化相反怎么办',['右边的数',3,8,5],['拆差','提公因式','符号'],n=>({
    steps:['在不小于二的范围里，原数递增，倒数递减。先从二走到'+n+'，比较两项的变化。','和的改变量约为'+roundTrig(sum(n)-sum(2))+'。一般地，用右边的和减左边的和，提出两个输入的差。','余下的因子是一减去两数乘积的倒数。乘积至少是四，因子为正，所以和严格递增。'],
    demo:a=>{
      const g=plot(a,[-1,9,-1,9])
      g.curve(x=>x,2,8);g.curve(x=>1/x,2,8,0,red,'倒数减小')
      g.trace(x=>x,2,n,1,sky);g.trace(x=>1/x,2,n,1,red)
      g.curve(sum,2,8,2,green,'两项之和');g.mark(n,sum(n),2,gold)
      result(a,'Δy = (x₂ − x₁) (1 − 1/(x₁x₂)) > 0')
    }
  })),
  adjust('为什么保留区间条件 · 倒数项能否占上风',['左输入的四倍',1,7,1],['缩小输入','比较','临界点'],n=>{
    const x=n/4,y=x+.25,p=x*y
    return {steps:['把考察范围放宽到正半轴。比较输入'+x+'和'+y+'，函数仍是原数加倒数。','两数乘积为'+p+'。一减去这个乘积的倒数，结果为'+(p<1?'负，和在这两点间变小。':'正，和在这两点间变大。'),'在零与一之间函数递减，从一开始递增。去掉原来的区间限制后，不能直接沿用原结论。'],demo:a=>{
      const g=plot(a,[-.2,2.5,-.3,4.6])
      g.curve(sum,.25,2.5)
      g.trace(sum,x,y,1)
      g.mark(x,sum(x),1,sky)
      a.rod(g.point(x,sum(x)),g.point(y,sum(y)),.06,p<1?red:green,2,'实际增减')
      g.mark(1,2,2,gold)
      result(a,'x₁x₂ = '+p+'    Δy ≈ '+signed(roundTrig(sum(y)-sum(x))))
    }}
  }),
  adjust('开方是否保序 · 分母什么时候为正',['右边的数',1,9,4],['非负','有理化','保序'],n=>({
    steps:['根号下的两个数非负，右边较大。取零和'+n+'，平方根之差约为'+roundTrig(Math.sqrt(n))+'。','把平方根之差的分子和分母同乘两个平方根的和。分子变成两个原数之差，严格大于零。','分母是两个平方根的和。较大的输入一定为正，分母也为正。平方根函数在非负半轴上严格递增。'],
    demo:a=>{
      const g=plot(a,[-1,10,-.6,3.5])
      g.curve(Math.sqrt,0,9);g.trace(Math.sqrt,0,n)
      a.rod(g.point(0,0),g.point(n,0),.039,gold,2,'原数差')
      a.rod(g.point(n,0),g.point(n,Math.sqrt(n)),.052,green,2,'平方根差')
      result(a,'√b − √a = (b − a)/(√b + √a) > 0')
    }
  })),
  adjust('开口向下 · 对称轴两侧的斜率判号',['离一的距离',1,4,2],['约分','左侧','右侧'],n=>({
    steps:['负的输入平方加二倍输入，两点间斜率是二减去两输入之和。','左侧取'+(1-n)+'和一，斜率为'+n+'。任取不超过一的两个不同输入，它们的和小于二，所以左侧递增。','右侧取一和'+(1+n)+'，斜率为'+(-n)+'。任取不小于一的两个不同输入，它们的和大于二，所以右侧递减。'],
    demo:a=>{
      const g=plot(a,[-4,6,-16,3])
      g.curve(hill,-3,5)
      for(const d of [-1,1]){
        const x=1+d*n,s=d<0?1:2
        g.trace(hill,1,x,s)
        a.rod(g.point(1,1),g.point(x,hill(x)),.049,d<0?green:red,s,'斜率 '+(-d*n))
      }
      result(a,'k = 2 − (x₁ + x₂)')
    }
  })),
  adjust('一减平方 · 最大值与对称点',['离最高点多远',1,5,3],['改写','同高','最大值'],n=>({
    steps:['负的输入平方加二倍输入，配成一减去输入与一的差的平方。','向两侧各走'+n+'格，高度都下降'+n*n+'，到达'+(1-n*n)+'。','平方不小于零，所以输出不超过一。只有输入一时能取到最大值一，向两侧延伸没有最小值。'],
    demo:a=>{
      const g=plot(a,[-5,7,-25,4])
      g.curve(hill,-4,6)
      for(const x of [1-n,1+n]){g.trace(hill,x,1);g.mark(x,hill(x),1,green)}
      a.box(g.X(1),g.Y(1),0,6.8,.061,.37,cream,2,'上界为一')
      g.mark(1,1,2,gold)
      result(a,'1 − (x − 1)² ≤ 1')
    }
  }))
]
