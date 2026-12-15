import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

// 表 4.2-1 的记录以万人次计。后面的收入算例使用课本近似模型，二者分开。
const A=[600,609,620,631,641,650,661,671,681,691,702,711,721,732,743]
const B=[278,309,344,383,427,475,528,588,655,729,811,903,1005,1118,1244]
const linear=(t:number)=>1150*(600+10*t)
const exponential=(t:number)=>278000*1.11**t
const remain=(t:number)=>.5**(t/5730)
export const growthModelA:Entry[]=[
  adjust('旅游数据的年增量 · 哪一地更接近直线',['年份',2002,2015,2015],['记录','相减','趋势'],year=>{
    const i=year-2001
    return {steps:['横轴用二〇〇一年后的年数。'+year+'年，甲地记录'+A[i]+'万人次，乙地记录'+B[i]+'万人次。','用本年减上年，甲地增加'+(A[i]-A[i-1])+'万人次，乙地增加'+(B[i]-B[i-1])+'万人次。','逐年拖动比较。甲地每年约增加十万人次，可用直线近似。乙地的年增量越来越大。'],demo:a=>{
      const g=plot(a,[0,14,0,1300])
      for(const [j,series] of [A,B].entries()){
        series.forEach((v,k)=>g.mark(k,v,0,j?green:sky))
        a.rod(g.point(i,series[i-1]),g.point(i,series[i]),.052,gold,1,'年增量 '+(series[i]-series[i-1]))
        a.ring(g.X(i),g.Y(series[i]),.24,.185,cream,1,(j?'乙地 ':'甲地 ')+series[i]+' 万人次')
      }
      g.curve(t=>600+10*t,0,14,2,sky,'甲地近似模型')
      g.curve(t=>278*1.11**t,0,14,2,green,'乙地近似模型')
      result(a,year+' 年   甲 +'+(A[i]-A[i-1])+'    乙 +'+(B[i]-B[i-1])+' 万人次')
    }}
  }),
  adjust('旅游数据的年增长率 · 分母用哪一年',['年份',2002,2015,2003],['基准','相除','减一'],year=>{
    const i=year-2001,r=B[i]/B[i-1]
    return {steps:['乙地在'+year+'年记录'+B[i]+'万人次。将上一年的'+B[i-1]+'万人次作为比较基准。','本年除以上年，约为'+r.toFixed(4)+'倍。','用倍数减一，得到年增长率约百分之'+Number(((r-1)*100).toFixed(2))+'。各年比值接近，可以用固定倍率近似。'],demo:a=>{
      const w=B[i-1]/172,v=B[i]/172
      segment(a,-3.66,-3.66+w,1.64,0,sky,'上年 '+B[i-1])
      segment(a,-3.66,-3.66+v,.61,1,green,'本年 '+B[i])
      a.rod([-3.66+w,.29,.12],[-3.66+w,1.98,.12],.036,gold,1,'上一年末')
      segment(a,-3.66+w,-3.66+v,-.39,2,gold,'新增 '+(B[i]-B[i-1]))
      result(a,B[i]+' / '+B[i-1]+' − 1 ≈ '+Number(((r-1)*100).toFixed(2))+'%')
    }}
  }),
  adjust('从增长率到累计倍数 · 十一年后要乘几次',['自起点经过年数',0,14,11],['原量','迭代','模型'],n=>{
    const v=1.11**n
    return {steps:['把二〇〇一年当作第零年，原来的人次记作一份。到'+(2001+n)+'年共经过'+n+'年。','年增长率近似百分之十一，每经过一年就乘一次一点一一，累计约为原来的'+v.toFixed(3)+'倍。','乘上起点二百七十八万人次，估计为'+Number((278*v).toFixed(1))+'万人次。表中记录为'+B[n]+'万人次，近似计算会带来偏差。'],demo:a=>{
      for(const j of range(15)){
        const x=(j-7)*.502,h=.68*1.11**j
        a.box(x,-1.29+h/2,0,.409,h,.345,j===n?gold:sky,j?1:0,'经过 '+j+' 年')
      }
      a.ring((n-7)*.502,-1.29+.68*v,.26,.19,green,2,'模型与记录对照')
      result(a,'278 × 1.11^'+n+' ≈ '+Number((278*v).toFixed(1))+' 万人次')
    }}
  }),
  adjust('旅游收入的交点 · 游客人数更多就一定收入更高吗',['自起点经过年数',0,14,14],['单价','模型','比较'],n=>{
    const delta=exponential(n)-linear(n)
    return {steps:['按题设，每人带来一千元其他收入。甲地另收一百五十元门票。经过'+n+'年，按线性模型，甲地收入为'+linear(n)+'万元。','乙地按固定倍率估计人次，免门票，收入约为'+Math.round(exponential(n))+'万元。','此时'+(delta>0?'乙地':'甲地')+'高约'+Math.round(Math.abs(delta))+'万元。连续模型约在十点二二年处相交，交点前后高低互换。'],demo:a=>{
      const g=plot(a,[0,15,0,1400000])
      g.curve(linear,0,15,0,sky,'甲地含票价')
      g.curve(exponential,0,15,1,green,'乙地免门票')
      g.mark(10.22,linear(10.22),1)
      a.rod(g.point(n,linear(n)),g.point(n,exponential(n)),.056,red,2,'差约 '+Math.round(Math.abs(delta))+' 万元')
      g.mark(n,exponential(n),2,green);g.mark(n,linear(n),2,sky)
      result(a,'第 '+n+' 年   相差约 '+Math.round(Math.abs(delta))+' 万元')
    }}
  }),
  adjust('碳十四的半衰期 · 任意年数如何换成周期数',['时间（千年）',1,20,10],['周期','指数','比例'],n=>{
    const year=n*1000
    return {steps:['题中碳十四的半衰期约五千七百三十年。时间取'+year+'年。','用经过的年数除以五千七百三十，得到约'+(year/5730).toFixed(3)+'个周期，不必取整。','二分之一的这个次幂就是剩余比例。计算得到约百分之'+Number((100*remain(year)).toFixed(2))+'。'],demo:a=>{
      const g=plot(a,[0,20000,0,1])
      g.curve(remain,0,20000)
      for(const k of [1,2,3])g.mark(k*5730,.5**k,0,cream)
      g.trace(remain,0,year)
      g.mark(year,remain(year),2,green);g.project(year,remain(year),2,green)
      result(a,'(1/2)^('+year+'/5730) ≈ '+remain(year).toFixed(4))
    }}
  }),
  ['一年保留率 · 半衰期如何反求每年的倍率','设量 把初始量看成一。若每年的保留率恒定，连续五千七百三十年相乘得到二分之一。','开方 每年保留率是二分之一开五千七百三十次方，略低于一。','区分 年衰减率等于一减去保留率，约为百分之零点零一二一。画面把第一年的差值放大，便于观察。',a=>{
    segment(a,-3.67,3.67,1.71,0,sky,'初始量')
    segment(a,-3.67,0,.67,0,green,'一个周期后')
    const x=(v:number)=>-3.6+7.2*(v-.9998)/.0002
    segment(a,-3.6,3.6,-.67,1,cream,'局部放大 0.9998 到 1')
    a.ball(x(remain(1)),-.67,.18,.15,gold,1,'一年保留率 '+remain(1).toFixed(7))
    segment(a,x(remain(1)),3.6,-1.33,2,red,'年衰减率')
    result(a,'1 − (1/2)^(1/5730) ≈ 0.000121')
  }],
  ['已知三次幂是圆周率 · 不求小数也能找底数','定底 正底数的三次幂等于圆周率。开立方得到指数函数的底数。','代入 指数取零，函数值为一。指数取一，函数值就是圆周率的立方根。','倒数 指数变为负三，得到三次幂的倒数，也就是圆周率的倒数。',a=>{
    const g=plot(a,[-3,3,0,3.4]),h=(x:number)=>Math.PI**(x/3)
    g.curve(h,-3,3);g.mark(3,Math.PI,0)
    g.mark(0,1,1);g.mark(1,h(1),1)
    g.trace(h,0,-3,2,green);g.mark(-3,1/Math.PI,2,green)
    result(a,'f(x) = π^(x/3)    f(−3) = 1/π')
  }],
  ['指数函数辨图 · 能否经过原点','定点 对任意合法底数，零次幂都是一，所以图象要经过纵轴上高度为一的点。','排除 指数幂始终为正。穿过横轴的直线和抛物线、经过原点的曲线都不符合。','保留 书中四幅草图里只有第三幅可能满足条件。这里用二的指数函数演示形状。',a=>{
    const g=plot(a,[-3,3,-3,8])
    g.mark(0,1,0)
    g.curve(x=>1-x,-3,3,1,red,'出现负值')
    g.curve(x=>x*x-2,-3,3,1,red,'穿过横轴')
    g.mark(0,0,1,red,true)
    g.curve(x=>2**x,-3,3,2,green,'始终在横轴上方')
    result(a,'f(0) = 1    f(x) > 0')
  }],
  adjust('每半格翻倍 · 起点为三时怎样写出解析式',['半格数',0,6,4],['步长','底数','模型'],n=>({
    steps:['从零处的三出发。向右走'+n+'个半格，横坐标是'+n/2+'，得到'+3*2**n+'。','两个半格合成一整格。连续两次翻倍，每一整格就乘四。','题设指定按指数规律变化，所以模型为三乘四的自变量次幂。只有这些采样点，不能单独确定中间的曲线。'],
    demo:a=>{
      const g=plot(a,[0,3,0,200])
      for(const i of range(7))g.mark(i/2,3*2**i,0,cream)
      g.curve(x=>3*4**x,0,3,1)
      g.mark(n/2,3*2**n,2);g.project(n/2,3*2**n,2)
      result(a,'3 × 4^'+n/2+' = '+3*2**n)
    }
  })),
  adjust('连续两个半衰期 · 为什么没有减到零',['半衰期数',1,6,2],['初始','逐轮','剩余'],n=>({
    steps:['用六十四个小球表示最初的一份。每过一个半衰期，剩下上一轮的一半。','经过'+n+'个半衰期，示意图中还剩'+64/2**n+'个单位。','每次减掉的是当前量的一半。有限次相乘，结果仍为正，两个半衰期后还有四分之一。'],
    demo:a=>{
      for(const i of range(64)){
        const x=(i%8-3.5)*.454,y=(Math.floor(i/8)-3.5)*.454+.13
        const b=a.ball(x,y,0,.188,i<64/2**n?green:sky,0,'一份')
        if(i>=64/2**n)a.animate(1,t=>{b.scale.setScalar(Math.min(1,Math.max(0,1-t*n+Math.floor(Math.log2(64/(i+1))))))})
      }
      segment(a,-3.61,3.61,-1.84,2,cream,'初始量参照')
      segment(a,-3.61,-3.61+7.22/2**n,-1.64,2,green,'剩余比例')
      result(a,'Q / Q₀ = 1/'+2**n)
    }
  })),
]

