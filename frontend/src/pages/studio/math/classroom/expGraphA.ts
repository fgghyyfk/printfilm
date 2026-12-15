import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const expGraphA:Entry[]=[
  adjust('每日增长百分之六点二五 · 一个月后的倍率',['累计天数',0,30,30],['单位','累乘','检验'],n=>{
    const f=(x:number)=>1.0625**x,v=Number(f(n).toFixed(4))
    return {steps:['把最初的数量记作一，每天比前一天多百分之六点二五，当天倍率是一点零六二五。','把这个倍率连乘'+n+'次。蓝线给出每天的倍数，橙线表示每天只增加起始量的百分之六点二五。','经过'+n+'天，实际按固定比例增长到原来的约'+v+'倍。头一天两种算法相同，第二天起出现差距。'],demo:a=>{
      const g=plot(a,[0,30,0,6.5])
      g.curve(f,0,30,0,sky,'按前一天增长')
      g.mark(0,1,0)
      g.curve(x=>1+x/16,0,30,1,red,'按起始量增长')
      g.trace(f,0,n)
      g.project(n,f(n),2)
      a.ring(g.X(n),g.Y(f(n)),.2,.21,green,2,'第 '+n+' 天')
      result(a,'1.0625^'+n+' ≈ '+v)
    }}
  }),
  adjust('半格描点 · 为什么中间的高度不是算术平均',['横坐标的两倍',-4,4,1],['整数点','插入','复原'],n=>{
    const x=n/2,f=(t:number)=>2**t
    return {steps:['从负二到二，横坐标每增加一，高度就翻一番。点击蓝点查坐标。','半步的倍率连续用两次才得到二，所以每半步乘根号二。横坐标取'+x+'时，高度约为'+Number(f(x).toFixed(3))+'。','补上平滑曲线。相邻两个整数点之间，半格处的高度是两端高度乘积的正平方根。'],demo:a=>{
      const g=plot(a,[-2.5,2.5,0,5.8])
      for(const i of range(9))g.mark(i/2-2,f(i/2-2),i%2,i%2?gold:sky)
      g.trace(f,-2,x)
      g.curve(f,-2.5,2.5,2,green,'连续指数函数')
      g.project(x,f(x),2)
      result(a,'2^('+x+') ≈ '+Number(f(x).toFixed(3)))
    }}
  }),
  adjust('倒数底数的对称 · 把点绕纵轴转半圈',['底数',2,5,3],['原图','翻转','验证'],b=>({
    steps:['蓝线的底数是'+b+'。选横坐标为一的点，高度也等于'+b+'。','让金球绕纵轴旋转半圈。横坐标变成负一，高度不变，拖动黑板看看旋转轨迹。','以原底数的倒数为底，相当于把指数变成相反数。两条图象关于纵轴对称。'],
    demo:a=>{
      const g=plot(a,[-1.5,1.5,0,b**1.5]),p=a.ball(g.X(1),g.Y(b),.12,.14,gold,1,'高度保持 '+b)
      g.curve(x=>b**x,-1.5,1.5,0,sky,'底数 '+b)
      g.mark(1,b,0)
      a.animate(1,t=>p.position.set(g.X(Math.cos(Math.PI*t)),g.Y(b),.12+g.X(1)*Math.sin(Math.PI*t)))
      g.curve(x=>b**(-x),-1.5,1.5,2,green,'底数 1/'+b)
      a.rod(g.point(-1,b),g.point(1,b),.021,cream,2,'同一高度')
      result(a,'(1/'+b+')^x = '+b+'^(−x)')
    }
  })),
  ['六条指数曲线的交点 · 横坐标取零会怎样','上升 分别以二、三、四为底画图。在横轴右半边，底数越大曲线越高。','下降 补上三个倒数底数对应的图象，它们都从左向右下降。','定点 所有正底数的零次幂都等于一。六条图象穿过同一个点，横坐标零，纵坐标一。',a=>{
    const g=plot(a,[-1.5,1.5,0,8])
    for(const b of [2,3,4]){
      g.curve(x=>b**x,-1.5,1.5,0,sky,'底数 '+b)
      g.curve(x=>b**(-x),-1.5,1.5,1,red,'底数 1/'+b)
    }
    g.curve(()=>1,-1.5,1.5,2,cream,'高度一')
    a.move(a.ring(g.X(0),g.Y(8),.2,.23,gold,2,'公共点'),2,[g.X(0),g.Y(1)])
    result(a,'a⁰ = 1     P(0, 1)')
  }],
  adjust('越靠近横轴会碰到零吗 · 放大尾部',['向左移动格数',1,12,6],['追踪','放大','正值'],n=>({
    steps:['沿二的指数曲线向左走'+n+'格，每格高度减半。','金点的高度是'+2**n+'分之一。把这一小段高度放大'+2**n+'倍，在右侧量尺上看。','放大后仍有一个单位高。每个实数指数都给出正数，曲线无限接近横轴也不会取到零。'],
    demo:a=>{
      const g=plot(a,[-12,4,0,1.25])
      g.curve(x=>2**x,-12,0)
      g.trace(x=>2**x,0,-n)
      g.mark(-n,2**(-n),1)
      const bar=a.box(g.X(2),-1,0,.46,1,.33,green,2,'放大后高度 1')
      a.animate(2,t=>{const h=2.336*(2**(-n)*(1-t)+t);bar.position.y=-1+h/2;bar.scale.y=h})
      a.label('×'+2**n,[g.X(2),1.77],2,.4)
      result(a,'2^(−'+n+') = 1/'+2**n+' > 0')
    }
  })),
  ['同底比较 · 一点七的两次幂值','选底 底数一点七大于一，曲线从左向右上升。','移动 从二点五走到三，注意竖杆变长。','读数 两个高度分别约为三点七七和四点九一。因此二点五次幂较小。',a=>{
    const g=plot(a,[0,3.4,0,6.2]),f=(x:number)=>1.7**x
    g.curve(f,0,3.4,0,sky,'底数 1.7')
    g.project(2.5,f(2.5),0)
    g.trace(f,2.5,3,1,green)
    g.project(3,f(3),2,green)
    result(a,'1.7^2.5 < 1.7³')
  }],
  ['负根号怎样排序 · 小底数反向比较','横坐标 负根号三在负根号二左边。先确定两个输入的顺序。','曲线 以零点八为底，指数增加时函数值减小。沿曲线从左边的点滑向右边。','比较 左端较高，因此负根号三次幂更大。两个结果都比一大。',a=>{
    const g=plot(a,[-2,0,0,1.65]),f=(x:number)=>.8**x
    g.mark(-Math.sqrt(3),0,0,green);g.mark(-Math.SQRT2,0,0)
    g.curve(f,-2,0,1,sky,'底数 0.8')
    g.trace(f,-Math.sqrt(3),-Math.SQRT2)
    for(const k of [2,3])g.project(-Math.sqrt(k),f(-Math.sqrt(k)),2,k===3?green:gold)
    result(a,'0.8^(−√3) > 0.8^(−√2)')
  }],
  ['底数指数都不同 · 用一作分界线','起点 两条曲线在纵轴上都从一出发，蓝线底数一点七，绿线底数零点九。','正指数 蓝线走到零点三时升到一的上方，绿线走到三点一时降到一的下方。','传递 把一放在中间，就能比较两个幂，无需精算小数。',a=>{
    const g=plot(a,[-.5,3.5,0,1.75])
    g.curve(()=>1,-.5,3.5,0,cream,'比较标准')
    for(const [b,x,c] of [[1.7,.3,sky],[.9,3.1,green]]){
      g.curve(t=>b**t,0,x,0,c,'底数 '+b);g.trace(t=>b**t,0,x,1,c)
      a.rod(g.point(x,1),g.point(x,b**x),.066,gold,2,'与一的差')
    }
    result(a,'1.7^0.3 > 1 > 0.9^3.1')
  }],
  adjust('人口翻番 · 换个起点要等多久',['起始年序',0,80,80],['定标','跨度','估计'],n=>{
    const f=(x:number)=>5*2**(x/20),v=(t:number)=>Number(f(t).toFixed(2))
    return {steps:['按题图估读，第二十年约十万人，第四十年约二十万人。假定保持指数增长。','取第'+n+'年为起点，约有'+v(n)+'万人。横向再走二十年，指数就增加一。','第'+(n+20)+'年约有'+v(n+20)+'万人。固定倍率对应相同的时间间隔，人口数只是模型估计。'],demo:a=>{
      const g=plot(a,[0,100,0,165])
      g.curve(f,0,100,0,sky,'每二十年翻番')
      g.mark(20,10,0);g.mark(40,20,0)
      segment(a,g.X(n),g.X(n+20),-.62,1,green,'二十年')
      g.trace(f,n,n+20,1);g.project(n+20,f(n+20),2)
      a.ring(g.X(n),g.Y(f(n)),.14,.18,cream,2,'起点 '+v(n))
      result(a,v(n)+' → '+v(n+20)+' 万人')
    }}
  }),
]
