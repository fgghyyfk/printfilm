import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'


export const growthReviewA:Entry[]=[
  ['十年从二十变四十 · 直线怎样定斜率','资料 题中两次价格记录相隔十年，分别是二十万元和四十万元。把起始时刻定为零。','斜率 纵向增加二十，横向走过十年，假设每年增加同样金额，就得到每年增加二万元。','外推 直线从二十起步，五年后为三十，十五年后为五十，二十年后为六十。图中的延长线是模型结果。',a=>{
    const g=plot(a,[0,20,0,64])
    g.mark(0,20,0);g.mark(10,40,0)
    segment(a,g.X(0),g.X(10),g.Y(20),1,sky,'十年')
    a.rod(g.point(10,20),g.point(10,40),.041,green,1,'增加二十')
    g.curve(x=>20+2*x,0,20,2,cream,'每年增加二');g.trace(x=>20+2*x,10,20,2)
    for(const x of [5,15,20])g.mark(x,20+2*x,2,green)
    result(a,'P₁(t) = 20 + 2t')
  }],
  ['同一组端点改用指数模型 · 五年增长一半吗','倍率 仍从二十到四十，改成每年按相同比例增长。十年倍率是二。','半程 两个五年倍率相乘等于二，所以五年倍率是根号二，五年后约二十八点二八万元。','延伸 二十年经历两轮翻番，模型结果为八十万元。与每年增加二万元的结果不同。',a=>{
    const g=plot(a,[0,20,0,84]),f=(t:number)=>20*2**(t/10)
    g.mark(0,20,0);g.mark(10,40,0)
    g.curve(f,0,10,1,sky,'十年翻番')
    g.trace(f,0,5);g.project(5,f(5),1)
    g.curve(f,10,20,2,green,'继续保持倍率');g.trace(f,10,20,2)
    g.project(20,80,2,green);result(a,'P₂(t) = 20 × 2^(t/10)')
  }],
  adjust('两条曲线穿过同两点 · 何时预测不一致',['经过年数',0,20,15],['数据','估计','差距'],n=>{
    const f=(t:number)=>20*2**(t/10),h=(t:number)=>20+2*t,v=f(n),u=h(n)
    return {steps:['用同一组起点与终点拟合两条曲线，蓝色每年增加固定金额，金色每年乘固定倍率。','到第'+n+'年，直线给出'+u+'万元，指数曲线给出约'+v.toFixed(2)+'万元。','当前'+(u===v?'两种结果重合。':u>v?'直线较高。':'指数曲线较高。')+'只知道两个时刻的记录，不能判断哪种模型更接近实际。'],demo:a=>{
      const g=plot(a,[0,20,0,82])
      for(const [i,p] of [h,f].entries()){
        g.curve(p,0,20,0,i?gold:sky,i?'指数模型':'直线模型')
        g.trace(p,0,n,1,i?gold:sky)
      }
      a.ring(g.X(n),g.Y(v),.26,.2,cream,2,'第 '+n+' 年')
      if(v!==u)a.rod(g.point(n,v),g.point(n,u),.05,green,2,'差额')
      result(a,'相差 '+Math.abs(v-u).toFixed(2)+' 万元')
    }}
  }),
  adjust('三条不等式求交集 · 底数只能在哪一段',['参数乘一百',-5,110,49],['指数','根式','对数'],n=>{
    const b=n/100
    return {steps:['二分之一的参数次幂小于一，说明参数为正。','参数开平方小于一，结合上一条，参数就在零和一之间。','以参数为底，二分之一的对数要小于一。因函数递减，二分之一必须大于底数。当前参数'+b+(b<=0||b===1?'作底数不合法。':b<.5?'时三条全部成立。':'不满足全部条件。')],demo:a=>{
      const X=axis(a,-.25,1.25,-1.22,.25)
      interval(a,X(0),X(1.25),1.72,false,true,0,sky)
      interval(a,X(0),X(1),.93,false,false,1,gold)
      interval(a,X(0),X(.5),.11,false,false,2,green)
      a.move(a.ball(X(b),1.7,.24,.15,b>0&&b<.5?green:red,2,'a = '+b),2,[X(b),-.57])
      result(a,'0 < a < ½')
    }}
  }),
  ['真数固定为六 · 三个小底的对数怎样排列','换底 三个底数分别为零点二、零点三、零点四。换成自然对数后，分子都是六的自然对数。','分母 三个分母都为负数，而且依次越来越接近零。相同正数除以它们，结果依次更小。','验证 三个结果约为负一点一一、负一点四九和负一点九六。最小的底数反而给出最大的对数。',a=>{
    const g=plot(a,[0,6,-2.1,1.1])
    for(const [i,b] of [.2,.3,.4].entries()){
      const f=(x:number)=>Math.log(x)/Math.log(b),c=[sky,gold,green][i]
      g.curve(f,.4,6,0,c,'底数 '+b)
      g.trace(f,1,6,1,c)
      a.ring(g.X(6),g.Y(f(6)),.24,.15,c,2,'约 '+f(6).toFixed(3))
    }
    result(a,'log₀.₂ 6 > log₀.₃ 6 > log₀.₄ 6')
  }],
  ['底数真数一起增加 · 对数怎样拆出一','对象 比较二为底的三、三为底的四、四为底的五的对数。','拆分 把真数写成底数乘一加底数的倒数。换底后，结果是一加一个分式。','比较 底数增大时，分式的正分子减小，正分母变大，所以整个值依次下降。',a=>{
    for(const [i,b] of [2,3,4].entries()){
      const x=2.74*i-2.74,h=1.83*Math.log1p(1/b)/Math.log(b)
      a.box(x,-.32,0,1.11,1.83,.6,sky,0,'公共部分一')
      const extra=a.box(x,.595+h/2,0,1.11,h,.6,gold,1,'ln(1+1/'+b+') / ln '+b)
      a.animate(1,t=>{extra.scale.y=t;extra.position.y=.595+t*h/2})
      a.label((1+h/1.83).toFixed(3),[x,.99+h],2,.44)
      a.ring(x,-1.22,.39,.21,green,2,'底数 '+b)
      a.label(String(b),[x,-1.66],0,.38)
    }
    result(a,'log₂ 3 > log₃ 4 > log₄ 5')
  }],
]
