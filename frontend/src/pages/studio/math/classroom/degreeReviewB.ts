import { type Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const degreeReviewB:Entry[]=[
  adjust('两条斜线 · 什么时候左边更大',['试代横坐标',-9,2,-6],['作图','相减','分界'],n=>({
    steps:['把三倍横坐标和两倍横坐标减六画在同一坐标系里。','两边都减掉两倍横坐标，原来的严格大于就变成横坐标大于负六。','两线相交处不取。代入'+n+'，左边比右边'+(n===-6?'既不高也不低。':n> -6?'高'+(n+6)+'。':'低'+(-6-n)+'。')],
    demo:a=>{
      const g=plot(a,[-10,3,-31,10]),f=(x:number)=>3*x
      g.curve(f,-10,3);g.curve(x=>2*x-6,-10,3,0,green,'右式')
      g.trace(f,-10,n)
      g.mark(-6,-18,2,red,true)
      g.mark(n,2*n-6,2,green)
      segment(a,g.X(-6),g.X(3),-1.49,2,gold,'右侧取到，向右延伸')
      result(a,'3x > 2x − 6   ⇔   x > −6')
    }
  })),
  adjust('半个未知数 · 同乘二之后还要除几',['横坐标的三倍',-12,6,-7],['去分母','合并','检验'],n=>({
    steps:['两倍横坐标加一要大于横坐标的一半减三。同时乘正数二，不等号方向不变。','四倍横坐标加二大于横坐标减六，移项后得到三倍横坐标大于负八。','分界是负的三分之八，等号不取。这次三倍横坐标为'+n+'，'+(n> -8?'满足。':'不满足。')],
    demo:a=>{
      const x=axis(a,-4,2,-.93)
      for(const k of range(19))a.rod([x(k/3-4),-.93,0],[x(k/3-4),-.81,0],.019,sky,0,'每小格三分之一')
      a.move(a.ball(x(0),1.24,0,.13,gold,1,'三倍输入为 '+n),1,[x(n/3),-.93])
      segment(a,x(-8/3),x(2),-.39,2,green,'向右延伸')
      a.ring(x(-8/3),-.39,.18,.143,cream,2,'分界不取',.034)
      result(a,'3x > −8   ⇔   x > −8/3')
    }
  })),
  adjust('三次方程 · 相切会少几个不同的根',['水平线高度的一半',-1,1,0],['课题','交点','因式'],n=>{
    const f=(x:number)=>x**3-3*x,h=n*2,roots=n?[2*n,-n]:[-Math.sqrt(3),0,Math.sqrt(3)]
    return {steps:['课题从一元二次方程的求根公式问到三次。先看横坐标的立方减去三倍横坐标。','用高度'+h+'的水平线截曲线。相切处只算一个不同的交点。',n?'移项后可以提出横坐标减'+2*n+'这个因式，余下是完全平方。另一个根是'+(-n)+'，它是重根。':'提出横坐标，另外一项是平方减三。得到三个不同实根，零和正负根号三。'],demo:a=>{
      const g=plot(a,[-2.6,2.6,-5,5])
      g.curve(f,-2.25,2.25)
      a.rod(g.point(-2.48,h),g.point(2.48,h),.033,cream,1,'水平线')
      g.trace(f,-2.25,2.25)
      for(const x of roots)g.mark(x,h,2,green)
      result(a,'x³ − 3x = '+h+'    '+roots.length+' 个不同实根')
    }}
  }),
  adjust('配成立方和 · 怎样消掉交叉项',['已知实根，用来核验',1,4,2],['设和','约束','还原'],n=>{
    const k=n**3+3*n,u=Math.cbrt(k/2+Math.sqrt(k*k/4+1)),v=-1/u
    return {steps:['研究立方加三倍未知数等于'+k+'。令未知数是两个数的和，约定这两个数的积为负一。','展开立方时的交叉项正好抵消一次项。两个立方的和是'+k+'，积为负一，因此它们是一个二次方程的两根。','分别取实立方根，约为'+roundTrig(u,4)+'和'+roundTrig(v,4)+'。相加还原为'+n+'，立方为'+n**3+'，代回成立。'],demo:a=>{
      const g=plot(a,[-1.5,5,-1.6,5])
      g.curve(x=>-1/x,.69,4.86,0,sky,'积为负一')
      g.trace(x=>-1/x,.69,u)
      g.mark(u,v,1)
      segment(a,g.X(0),g.X(u),1.56,2,green,'正的立方根')
      segment(a,g.X(u),g.X(n),1.18,2,red,'加上负的立方根')
      a.rod(g.point(n,0),g.point(n,3.4),.024,gold,2,'两数之和')
      result(a,'t² − '+k+'t − 1 = 0    x = '+n)
    }}
  }),
  adjust('四次也能换元 · 两个平方值各还原几次',['第二个平方值',2,6,4],['换元','筛选','开方'],n=>{
    const u=Math.sqrt(n),f=(x:number)=>(x*x-1)*(x*x-n)
    return {steps:['把四次式中的平方整体当成新未知数。得到新未知数减一与它减'+n+'的乘积等于零。','两个候选平方值都是正数，各有一对相反数可以还原。',n===4?'一和四分别还原成正负一、负二与二，四个都符合。':'四个实根是正负一和正负根号'+n+'。一般四次方程也有根式公式，但未必能这样直接换元。'],demo:a=>{
      const h=Math.sqrt(n+.7),g=plot(a,[-3,3,-7,7])
      g.curve(f,-h,h)
      for(const x of [1,u]){
        g.mark(x,0,1)
        a.move(a.ball(g.X(x),g.Y(0),.15,.114,green,2,'相反数'),2,[g.X(-x),g.Y(0)],1.03)
      }
      result(a,'x⁴ − '+(1+n)+'x² + '+n+' = 0')
    }}
  }),
  adjust('没有通用根式公式 · 个别五次方程还能解吗',['指定正整数根',1,4,2],['例子','分解','范围'],n=>{
    const k=n**5
    return {steps:['取五次方等于'+k+'。开实五次方根，得到'+n+'。','也可以利用五次方差分解，提取横坐标减'+n+'。五次幂在实数上严格递增，实根只有一个。','阿贝尔的不可能定理说明，从五次起，没有仅靠有限次四则运算和开方解决同次数所有一般方程的公式。某些具体方程仍可用根式解。'],demo:a=>{
      const g=plot(a,[-.7,5,-.24*n**5,1.7*n**5]),f=(x:number)=>x**5
      g.curve(f,-.6,n*1.1)
      a.rod(g.point(0,k),g.point(4.6,k),.034,cream,1,'高度 '+k+'，纵轴自适应')
      g.trace(f,n*1.1,n)
      g.mark(n,0,2,green)
      a.ring(g.X(n),g.Y(f(n)),.19,.191,gold,2,'唯一实交点',.032)
      result(a,'x⁵ = '+k+'    x = '+n)
    }}
  })
]
