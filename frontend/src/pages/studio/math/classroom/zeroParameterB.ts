import type { Entry } from './books.ts'
import { adjust,result,axis,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval,endPoint } from './setLabB.ts'
import { region } from './zeroProfileB.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const emptyDiscriminant=(m:number)=>(1+m)*(1-3*m)
const quad=(m:number,x:number)=>m*x*x+(m-1)*x+m
export const zeroParameterB:Entry[]=[
  adjust('所有一次函数都有零点吗 · 旋转过固定点的直线',['斜率',-4,4,-2],['固定截距','交点','结论'],n=>({
    steps:['一次函数的斜率不为零。把截距固定为二，转动直线。',n?'斜率为'+n+'，零点约为'+roundTrig(-2/n)+'。':'斜率为零时成为常数函数，已经超出一次函数的范围。','一般地，把截距取相反数再除以非零斜率，总有唯一实数解。'],
    demo:a=>{
      const g=plot(a,[-3,3,-11,15]);g.mark(0,2,0,gold)
      const beam=a.group(0,g.Y(2),0,1,'变化斜率')
      beam.add(a.rod([-3.25,0,0],[3.25,0,0],.038,sky))
      a.animate(1,t=>{
        const slope=(g.Y(n)-g.Y(0))/(g.X(1)-g.X(0))*t
        beam.rotation.z=Math.atan(slope);beam.scale.x=Math.hypot(1,slope)
      })
      if(n)g.mark(-2/n,0,2,green)
      else a.rod(g.point(2,0),g.point(2,2),.05,red,2,'不再是一次函数')
      result(a,n?'x = −2/('+signed(n)+')':'k = 0    常数函数')
    }
  })),
  adjust('只知道负值区间 · 能还原二次式吗',['向右移的格数',0,4,0],['边界','因式','系数'],n=>{
    const l=-3+n,r=-1+n,f=(x:number)=>(x-l)*(x-r)
    return {steps:['首项系数为一，负值开区间从负三到负一。抛物线开口向上，两个边界就是零点。','把两个边界一起右移'+n+'格，它们变成'+l+'和'+r+'。一次项系数是两根和的相反数，常数是两根乘积。','移回原题，输入加三乘输入加一，展开得一次项系数四，常数三。'],demo:a=>{
      const g=plot(a,[-4,4,-2,5]);g.curve(f,l-1,r+1)
      region(a,g,f,l,r,1,red,'负值开区间')
      interval(a,g.X(l),g.X(r),-1.39,false,false,2,green)
      for(const x of [l,r])g.mark(x,0,2,gold)
      result(a,'a = '+signed(-l-r)+'     b = '+signed(l*r))
    }}
  }),
  adjust('二次项也含参数 · 先查零再用判别式',['参数',-2,2,0],['次数','分类','无根条件'],m=>({
    steps:['二次项和常数都是参数，一次项系数为参数减一。参数现在为'+m+'。',m?'二次项存在，判别式等于'+emptyDiscriminant(m)+'。':'参数为零后只剩负的输入，是一次函数，在零处有根。','所以参数零不能入选。参数非零时，要让判别式严格小于零。'],
    demo:a=>{
      const g=plot(a,[-2,2,-13,11]),f=(x:number)=>quad(m,x)
      g.curve(f,-1.8,1.8)
      g.trace(f,-1.8,0)
      if(!m)g.mark(0,0,2,gold)
      else{const x=(1-m)/(2*m);g.mark(x,f(x),2,green);g.project(x,f(x),2,green)}
      result(a,m?'Δ = '+signed(emptyDiscriminant(m)):'m = 0    y = −x')
    }
  })),
  adjust('判别式也画成曲线 · 两个临界值',['参数的三倍',-6,5,1],['展开','因式','分界'],n=>{
    const m=n/3
    return {steps:['把一次项系数的平方减去四倍首尾系数的积。判别式等于一减两倍参数再减三倍参数平方。','分解成一加参数乘一减三倍参数。现在参数为'+n+'除以三，判别式约为'+roundTrig(emptyDiscriminant(m))+'。','负一和三分之一使判别式为零，原式有重根，两个临界值都不能取。'],demo:a=>{
      const g=plot(a,[-2.1,1.8,-12,3]);g.curve(emptyDiscriminant,-2,5/3)
      g.trace(emptyDiscriminant,-2,m)
      for(const x of [-1,1/3])g.mark(x,0,2,gold)
      result(a,'Δ = (1 + m)(1 − 3m)')
    }}
  }),
  adjust('无实根的参数范围 · 开口可以向下吗',['参数的三倍',-6,6,-4],['分区','检验','取并集'],n=>{
    const m=n/3,ok=m< -1||m>1/3
    return {steps:['判别式的图象开口向下，在两个临界值外侧为负。','参数取'+n+'除以三，'+(ok?'原函数无根。':m===0?'一次函数有一个零点。':'判别式非负，存在零点。'),'无根只需要图象不接触横轴，开口可以向下。参数小于负一或大于三分之一。'],demo:a=>{
      const g=plot(a,[-2.2,2.2,-13,13]),f=(x:number)=>quad(m,x)
      g.curve(f,-1.75,1.75)
      g.trace(f,-1.75,1.75)
      for(const [l,r] of [[-2,-1],[1/3,2]])segment(a,g.X(l),g.X(r),-1.35,2,green,'合格参数')
      for(const x of [-1,1/3])endPoint(a,g.X(x),-1.35,false,2,gold)
      a.move(a.ball(g.X(0),-1.35,.18,.12,ok?green:red,2,'所选参数'),2,[g.X(m),-1.35,.18],.33)
      result(a,'m ∈ (−∞, −1) ∪ (1/3, +∞)')
    }}
  }),
  adjust('一和负一处异号 · 怎样避开全部零点',['跳变位置的四倍',-3,3,0],['构造','端点','全域'],n=>{
    const x=n/4
    return {steps:['让输出始终只取负一和一。把跳跃点放在'+x+'，左侧取负一，从此处起取一。','负一处输出负一，一处输出一，乘积为负一。','这个函数在实数集上没有零点。跳跃使图象不连续，所以与零点存在定理不矛盾。'],demo:a=>{
      const g=plot(a,[-2,2,-2,2]);g.curve(()=>-1,-2,x,0,red);g.curve(()=>1,x,2,0,green)
      g.mark(x,-1,0,red,true);g.mark(x,1,0,green)
      for(const d of [-1,1])g.mark(d,d,1,gold)
      const dot=a.ball(g.X(-1),g.Y(-1),.16,.124,cream,2,'沿函数取值')
      a.animate(2,t=>{const u=2*t-1;dot.position.set(g.X(u),g.Y(u<x?-1:1),.16)})
      result(a,'f(−1) f(1) = −1    0 ∉ 值域')
    }}
  }),
  adjust('全实数上的奇函数 · 能没有零点吗',['直线斜率',-3,3,2],['定义域','对称','必有根'],n=>({
    steps:['定义域为全体实数，所以零一定可以代入。示范用斜率'+n+'的过原点直线。','奇函数在零处的值，等于它自己的相反数。两倍的这个值就等于零。','因此零必定是一个零点。若去掉定义域条件，倒数函数就可以没有零点。'],
    demo:a=>{
      const g=plot(a,[-3,3,-7,7]);g.curve(x=>n*x,0,2)
      const arm=a.group(0,g.Y(0),.12,1,'绕原点转动')
      arm.add(a.rod([0,0,0],[g.X(2),g.Y(2*n)-g.Y(0),0],.047,green))
      a.animate(1,t=>{arm.rotation.z=pi*t})
      g.mark(0,0,2,gold);a.ring(0,g.Y(0),.19,.204,gold,2,'必有的根')
      result(a,'2f(0) = 0    ⇒    f(0) = 0')
    }
  })),
  adjust('偶函数四个交点 · 原点能占一个吗',['较大的正根',2,5,3],['配对','排除零','求和'],n=>({
    steps:['偶函数的非零根都成对出现，正负互为相反数。','如果四个不同根中有零，就剩三个非零根，无法两两配对。','所以必为两对相反数，和为零。示意选正一和正'+n+'，负侧就是负一和负'+n+'。'],
    demo:a=>{
      const X=axis(a,-5,5,-.34)
      for(const x of [1,n]){
        a.ball(X(x),-.34,.17,.135,sky,0,'正根')
        a.move(a.ball(X(x),-.34,.17,.135,green,1,'负根'),1,[X(-x),-.34,.17],x===1?.84:1.85)
        for(const d of [-1,1])a.move(a.ring(X(x*d),-.34,.19,.183,gold,2,'相反数相消'),2,[0,-.34,.19],x===1?.42:1.07)
      }
      result(a,'−'+n+' − 1 + 1 + '+n+' = 0')
    }
  }))
]
