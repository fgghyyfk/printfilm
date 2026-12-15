import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

const cube=(x:number)=>x**3
const reciprocal=(x:number)=>1/x
export const powerPracticeA:Entry[]=[
  adjust('一元一千克 · 为什么总价是一次幂',['质量（半千克）',1,10,5],['称量','付款','形式'],n=>({
    steps:['假设单价每千克一元。放入'+n+'份蔬菜，每份半千克，总共'+n/2+'千克。','每份配半元，付款'+n/2+'元。单价是一，付款数值就等于质量的数值。','任意正质量都能代入。把质量写成底数，指数是一，系数也恰好是一。'],
    demo:a=>{
      for(const i of range(n)){
        const x=(i%5-2)*1.4,y=Math.floor(i/5)*.76
        const g=a.group(x,1.77-y,0,0,'半千克')
        g.add(a.ball(0,0,0,.281,green),a.ball(-.16,.13,.06,.174,0x329963),a.ball(.16,.13,.06,.184,0x9cdb69))
        const coin=a.drum(x,1.77-y,.2,.243,.119,gold,1,'五角')
        coin.rotation.x=pi/2
        a.move(coin,1,[x,-.25-y,.24])
      }
      segment(a,-3.29,-3.29+n*.658,-1.57,2,gold,'总价 '+n/2+' 元')
      result(a,'p = w¹ = '+n/2+' 元')
    }
  })),
  adjust('固定路程一千米 · 为什么时间的指数是负一',['用时（分钟）',1,12,5],['相同路程','时间','平均速度'],n=>({
    steps:['两辆示意车分别用六分钟和'+n+'分钟走完一千米。跑道上的终点相同。','按各自匀速演示。用时越短，单位时间走的路就越长。','一千米除以'+n+'分钟，得到平均速度每分钟'+n+'分之一千米。时间必须大于零。'],
    demo:a=>{
      for(const [j,t] of [6,n].entries()){
        const y=1.37-j*1.7
        a.rod([-3.73,y-.41,0],[3.73,y-.41,0],.052,cream,0,'路长一千米')
        const car=a.size(a.cart(-3.1,y,j?green:sky,0,t+' 分钟'),.56)
        a.animate(1,u=>{car.position.x=-3.1+6.2*Math.min(1,u*Math.max(6,n)/t)})
      }
      segment(a,-3.52,-3.52+7.04/n,-1.42,2,green,'每分钟走全程的 '+n+' 分之一')
      result(a,'v = 1/t    t > 0')
    }
  })),
  ['五条幂曲线 · 哪一个点一定重合','先画 在第一象限先画一次、平方、立方三条曲线，点线条查看指数。','加入 再画平方根和倒数。尽管形状不同，五条线仍然通过同一点。','说明 底数取一时，这五个幂的值都等于一。原点不行，因为倒数函数在那里无定义。',a=>{
    const g=plot(a,[0,2,0,3])
    g.curve(x=>x,0,2,0,cream,'一次幂')
    g.curve(x=>x*x,0,Math.sqrt(3),0,sky,'平方')
    g.curve(cube,0,Math.cbrt(3),0,green,'立方')
    g.curve(Math.sqrt,0,2,1,gold,'二分之一次幂')
    g.curve(reciprocal,1/3,2,1,red,'负一次幂')
    g.mark(1,1,2);g.project(1,1,2);a.ring(g.X(1),g.Y(1),.22,.237,gold,2,'公共点')
    result(a,'公共点 (1, 1)')
  }],
  adjust('底数跨过一 · 三条曲线的高低怎样互换',['底数乘十',1,20,15],['定底','读高','排序'],n=>{
    const x=n/10
    return {steps:['取正底数'+x+'，同一个底数分别取一次幂、平方和立方。','一次幂等于'+x+'，平方等于'+n*n/100+'，立方等于'+n**3/1000+'。','每提高一次指数，就再乘一次底数。'+(n>10?'乘以大于一的数，结果增大。':n<10?'乘以小于一的正数，结果减小。':'乘以一，结果不变。')],demo:a=>{
      const m=Math.max(x,x*x,x**3)
      for(const [i,v] of [x,x*x,x**3].entries()){
        const h=3.04*v/m,u=(i-1)*2.36
        const bar=a.box(u,-1.4,0,1.13,h,.9,[sky,green,gold][i],0,'数值 '+Number(v.toFixed(3)))
        a.animate(1,t=>{bar.scale.y=t;bar.position.y=-1.4+t*h/2})
        a.label('x'+['¹','²','³'][i],[u,-1.76],0,.34)
        a.ring(u,-1.4+h,.48,.143,red,2,'比较高度')
      }
      result(a,n===10?'x = x² = x³':n>10?'x < x² < x³':'x > x² > x³')
    }}
  }),
  ['负小数的立方 · 不展开小数也能比较吗','排序 从负一点五到负一点四，原数增大了零点一。','递增 立方在实数集上严格递增，因此较小的底数对应较小的立方。','核算 两个立方分别是负三点三七五和负二点七四四，次序与底数相同。',a=>{
    const x=axis(a,-4,0,-1.06)
    for(const [i,v] of [-1.5,-1.4].entries()){
      const y=1.68-i*1.13
      a.rod([x(v),y,0],[x(cube(v)),y,0],.04,i?green:sky,0,'取立方')
      a.move(a.ball(x(v),y,.17,.133,gold,0,'原数 '+v),1,[x(cube(v)),y])
      a.rod([x(cube(v)),y-.18,0],[x(cube(v)),-.98,0],.028,cream,2,'立方 '+Number(cube(v).toFixed(3)))
    }
    result(a,'(−1.5)³ < (−1.4)³')
  }],
  ['负小数的倒数 · 为什么这一次次序反过来','比较 仍用负一点五和负一点四，两个底数都在负半轴。','倒数 倒数函数在负半轴递减。因此输入从小变大，倒数反而变小。','验算 负三分之二大于负七分之五。用二十一作公分母，分子分别是负十四和负十五。',a=>{
    const g=plot(a,[-2,0,-2,0])
    g.curve(reciprocal,-2,-.5);g.mark(-1.5,-2/3,0)
    g.trace(reciprocal,-1.5,-1.4,1)
    segment(a,-3.55,-3.55+14*.43,-1.39,2,green,'负十四个单位的绝对值')
    segment(a,-3.55,-3.55+15*.43,-1.75,2,red,'负十五个单位的绝对值')
    result(a,'−14/21 > −15/21')
  }],
  adjust('立方差证明 · 两个输入跨零也能比吗',['较小的整数',-3,1,-1],['作差','配方','严格'],n=>{
    const b=n+2,s=n*n+n*b+b*b
    return {steps:['选'+n+'和'+b+'，立方差拆成输入差，乘以两数平方和再加两数乘积。','第二个因子可改写为两个平方与两数之和的平方相加，再除以二。这一次该因子等于'+s+'。','两个输入不同，不可能同时为零，第二个因子严格为正。立方差和输入差同号，所以全域递增。'],demo:a=>{
      const g=plot(a,[-3,3,-27,27])
      g.curve(cube,-3,3);g.mark(n,cube(n),0)
      g.trace(cube,n,b,1)
      a.rod(g.point(b,cube(n)),g.point(b,cube(b)),.048,green,2,'立方差 '+s*2)
      result(a,'b³ − a³ = 2 × '+s+' = '+s*2)
    }}
  }),
  adjust('负二次幂的值域 · 给定高度怎样找原像',['指定高度',1,9,4],['正值','反求','成对'],n=>{
    const x=1/Math.sqrt(n),h=(x:number)=>1/(x*x)
    return {steps:['非零实数平方的倒数严格为正。反过来，任给一个正数，能否找到原像？这次选'+n+'。','把等式两边乘上输入的平方，得输入平方等于指定高度的倒数。','开平方得到一正一负两个数，绝对值约为'+Number(x.toFixed(3))+'。因此每个正高度都可达到，零永远取不到。'],demo:a=>{
      const g=plot(a,[-2,2,0,10])
      for(const d of [-1,1])g.curve(h,d/Math.sqrt(10),d*2)
      a.rod(g.point(-2,n),g.point(2,n),.032,cream,1,'给定高度')
      for(const d of [-1,1])g.mark(d*x,n,2,d===1?gold:green)
      result(a,'x = ±1/√'+n+'    值域 (0,+∞)')
    }}
  }),
  ['倒数图象靠近坐标轴 · 会不会碰到横轴','靠近 让正输入从一增加到十，倒数从一减小到十分之一。','交换 此时交换横纵坐标，仍在同一条曲线上，靠近的方向变成纵轴。','不相交 两坐标的乘积恒为一。如果有一个坐标为零，乘积就不可能等于一。',a=>{
    const g=plot(a,[0,10,0,10])
    g.curve(reciprocal,.1,10);g.trace(reciprocal,1,10,0)
    const p=a.ball(g.X(10),g.Y(.1),.16,.125,green,1,'交换坐标')
    a.animate(1,t=>{
      const x=10**(1-2*t)
      p.position.set(g.X(x),g.Y(1/x),.16)
    })
    g.mark(10,.1,2);g.mark(.1,10,2)
    result(a,'xy = 1    x > 0，y > 0')
  }],
]

