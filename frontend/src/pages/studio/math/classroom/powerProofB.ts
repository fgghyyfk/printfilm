import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,cream,red,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export function coefficients(n:number){
  return range(n).map(i=>3**(n-1-i)*2**i)
}
export const powerProofB:Entry[]=[
  adjust('正数越大幂越大 · 把差拆成正项',['正整数次数',2,6,3],['取差','拆分','推广'],n=>{
    const pieces=coefficients(n),sum=3**n-2**n
    return {steps:['取三和二作示范，分别求'+n+'次幂再相减，得到'+sum+'。','提出三减二，括号里有'+n+'个正数。每走一项，三的次数少一，二的次数多一。','把三和二换成任意一大一小的两个正数。差和括号里的和都为正，因此较大正数的幂也较大。'],demo:a=>{
      const x=(v:number)=>-3.52+7.04*v/3**n
      segment(a,x(0),x(3**n),1.43,0,sky,'三的幂')
      segment(a,x(0),x(2**n),.79,0,gold,'二的幂')
      let acc=2**n
      for(const [i,v] of pieces.entries()){
        segment(a,x(acc),x(acc+v),.05,1,i%2?sky:green,'第'+(i+1)+'项 '+v)
        acc+=v
      }
      segment(a,x(2**n),x(3**n),-.91,2,green,'幂之差')
      a.label(pieces.join(' + '),[0,-1.47],2,.32)
      result(a,'3^'+n+' − 2^'+n+' = '+sum+' > 0')
    }}
  }),
  adjust('从正半轴补上零 · 起点会破坏严格递增吗',['指数',2,7,4],['正数','零','连起来'],n=>({
    steps:['对两个不同的正输入，较大的那个有较大的'+n+'次幂。','当左端点改成零时，零的正整数次幂还是零，所有正输入的幂都大于零。','因此整条非负半轴上严格递增。一个高度至多对应一个非负输入。'],
    demo:a=>{
      const g=plot(a,[-.14,1.26,-.09,2.25]),f=(x:number)=>x**n
      g.curve(f,.55,1.12)
      g.mark(0,0,1,cream)
      g.trace(f,0,1,1,gold)
      g.curve(f,0,.55,2,green,'补上起点到第一段')
      g.mark(1,1,2)
      result(a,'0 < x    ⇒    0ⁿ < xⁿ')
    }
  })),
  adjust('存在性另证 · 怎样包住任意正高度',['目标高度',1,6,4],['下界','上界','连续'],n=>({
    steps:['以立方曲线为例，先取零，函数值低于正的目标高度'+n+'。','一般地，取目标值加一作输入。它大于一，任意大于一的整数次幂都比它自身还大，必定高于目标。','幂函数连续，从下到上必定跨过目标高度。再结合严格递增，正根存在且唯一。图上只显示交点附近。'],
    demo:a=>{
      const g=plot(a,[-.2,2.2,-1,9]),f=(x:number)=>x**3
      g.curve(()=>n,0,2,0,cream,'正目标')
      g.mark(0,0,0,sky)
      g.curve(f,0,2,1,sky,'连续幂曲线')
      g.trace(f,2,Math.cbrt(n),2)
      a.ring(g.X(Math.cbrt(n)),g.Y(n),.23,.194,green,2,'存在交点')
      result(a,'a > 0    0 < a < (a + 1)ⁿ')
    }
  })),
  adjust('两个负输入 · 取相反数为什么要反两次',['奇数次数序号',1,4,2],['顺序','取幂','取反'],j=>{
    const n=2*j+1,x=-5,y=-4
    return {steps:['负五小于负四，取相反数后，五大于四。','用'+n+'次幂比较正数，五的幂是'+5**n+'，四的幂是'+4**n+'。','奇数次幂保留原来的负号。再取相反数后，负五的幂小于负四的幂，所以左边也递增。'],demo:a=>{
      for(const [i,num] of [x,y].entries()){
        const h=i?1.36:.32,c=i?sky:gold
        segment(a,0,-num*.68,h,0,c,'绝对值 '+(-num))
        const w=3.4*(num/x)**n
        const bar=a.box(w/2,h,.29,w,.22,.24,c,1,'正幂 '+(-num)**n)
        a.animate(2,t=>{
          bar.position.set(w*Math.cos(pi*t)/2,h,.29+w*Math.sin(pi*t)/2)
          bar.rotation.y=-pi*t
        })
        a.label(String(num**n),[-1.79,h-.43],2,.36)
      }
      a.rod([0,-1.24,0],[0,1.86,0],.023,cream,0,'零')
      result(a,'(−5)^'+n+' < (−4)^'+n)
    }}
  }),
  adjust('奇数次幂跨过零 · 两边符号能交换吗',['奇数次数序号',1,5,2],['负侧','正侧','串联'],j=>{
    const n=2*j+1,f=(x:number)=>x**n
    return {steps:['指数为'+n+'。负数作奇数次幂保留负号，左支都在横轴下方。','正数的幂为正，右支在横轴上方。输入零只对应零。','跨过零比较时，左边的值一定更小。结合两边各自严格递增，得到全体实数上严格递增。'],demo:a=>{
      const g=plot(a,[-1.22,1.22,-2.2,2.2])
      g.curve(f,-1.06,0,0,sky,'负侧')
      g.curve(f,0,1.06,1,green,'正侧')
      g.trace(f,-1.06,1.06,2,gold)
      g.mark(0,0,2,cream)
      result(a,'x < 0 < y  ⇒  x^'+n+' < 0 < y^'+n)
    }}
  }),
  adjust('负目标如何求根 · 先解相反数的方程',['正目标的大小',1,8,3],['正根','半转','唯一'],v=>{
    const r=v**.2,f=(x:number)=>x**5
    return {steps:['用五次幂演示。目标高度'+v+'有且只有一个正根，约为'+roundTrig(r)+'。','把这个交点绕原点转半圈，得到目标负'+v+'的根，约为'+roundTrig(-r)+'。','一般的奇数次也一样。正负目标各有一个根，目标为零也只有零一个根。'],demo:a=>{
      const g=plot(a,[-1.64,1.64,-10,10])
      g.curve(f,-1.57,1.57)
      g.curve(()=>v,0,1.6,0,cream)
      const dot=a.ball(g.X(r),g.Y(v),.17,.118,gold,1,'中心对称点')
      a.animate(1,t=>dot.position.set(g.X(r*Math.cos(pi*t)),g.Y(v*Math.cos(pi*t)),.17+Math.sin(pi*t)))
      g.curve(()=>-v,-1.6,0,2,green)
      g.mark(-r,-v,2)
      result(a,'x⁵ = −'+v+'    x ≈ '+roundTrig(-r))
    }}
  }),
  adjust('偶数次的根成对 · 正负两支为何等高',['偶数次数的一半',1,5,3],['正根','镜像','分开'],j=>{
    const n=2*j,r=2**(1/n),f=(x:number)=>x**n
    return {steps:['以目标二为例，指数为'+n+'，正根约为'+roundTrig(r)+'。','偶次幂中负号两两相消。关于纵轴翻到另一侧，得到负根，两个点等高。','只要目标大于零，正根不等于零，和它的相反数就是两个不同的根。'],demo:a=>{
      const g=plot(a,[-1.72,1.72,-.3,3.2]),u=3**(1/n)
      g.curve(f,0,u,0,sky)
      g.mark(r,2,0,cream)
      const dot=a.ball(g.X(r),g.Y(2),.15,.123,gold,1,'翻到另一侧')
      a.animate(1,t=>dot.position.set(g.X(r*Math.cos(pi*t)),g.Y(2),.15+Math.sin(pi*t)))
      g.curve(f,-u,0,2,green)
      a.rod(g.point(-r,2),g.point(r,2),.034,cream,2,'两个不同交点')
      result(a,'x^'+n+' = 2    x ≈ ±'+roundTrig(r))
    }}
  }),
  adjust('为什么不会出现第三个实根',['试验输入绝对值的两倍',1,6,5],['折回','比较','排除'],n=>{
    const v=n/2
    return {steps:['把任意候选根换成绝对值，偶数次幂的结果不变。','例如四次方等于十六。绝对值取'+v+'，四次方等于'+v**4+'。'+(v===2?'恰好命中。':'没有命中。'),'在非负半轴上严格递增，只有一个绝对值能命中正目标。固定非零绝对值只给出一正一负两个数。'],demo:a=>{
      const g=plot(a,[-3.4,3.4,-2,88]),f=(x:number)=>x**4
      g.curve(f,-3,3,0)
      for(const d of [-1,1])a.move(a.ball(g.X(d*v),g.Y(f(v)),.16,.118,cream,1,'折回到绝对值'),1,[g.X(v),g.Y(f(v)),.16],d<0?.41:0)
      g.curve(()=>16,-3,3,2,gold,'目标十六')
      for(const d of [-1,1])g.mark(d*2,16,2,green)
      result(a,'|x| = 2   ⇒   x = ±2')
    }}
  }),
  adjust('偶数次方程 · 正目标这个条件能删掉吗',['右端常数',-3,3,0],['非负','水平线','分类'],n=>({
    steps:['任意偶数次幂都非负，只有底数为零时才为零。用六次幂作图。','目标为'+n+'，把水平线移到相应高度。',n<0?'负数不能作为实数偶次幂的值，没有实根。':n===0?'左右两支在原点合并，只有一个零根。':'目标大于零，才有两个不同的实根。'],
    demo:a=>{
      const g=plot(a,[-1.52,1.52,-3.5,5.5])
      g.curve(x=>x**6,-1.3,1.3,0,sky)
      const bar=a.rod(g.point(-1.4,3.6),g.point(1.4,3.6),.039,gold,1,'改变右端')
      a.move(bar,1,[g.X(0),g.Y(n),.03])
      if(n>0)for(const d of [-1,1])g.mark(d*n**(1/6),n,2,green)
      else a.ring(g.X(0),g.Y(0),.21,.19,n<0?red:green,2,'最低点')
      result(a,'x⁶ = '+n+'    实根数 '+(n<0?0:n===0?1:2))
    }
  })),
]
