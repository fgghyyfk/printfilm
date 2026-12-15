import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { appleDay } from './appleLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 反例把第二天到第三天的降幅延续下去，按日比较，不作实际预测。
export const otherStock=(t:number)=>t<=3?appleDay(t).stock:(9198-130*(t-3))/1000
export const deviation=(t:number)=>appleDay(t).stock-otherStock(t)
export const batchNet=(sold:number)=>(14*sold-4*8)/10
const net=(t:number)=>appleDay(t).net

export const appleReportB:Entry[]=[
  adjust('卖苹果能选什么 · 日期和市面货量',['出售日',1,35,12],['选择','市场','比较'],n=>{
    const v=appleDay(n)
    return {steps:['把可决定的出售日定在第'+n+'天。货架代表市场上的苹果，果农无法直接指定市场总量。','蓝色线表示单位售价，红线表示单位保鲜成本。按本题模型，这天两项分别是'+v.price+'元和'+v.cost+'元。','两线的竖直间距是'+v.net+'元。想使单位收益最大，就在允许的日期里找最大的间距。'],demo:a=>{
      const g=plot(a,[-1,37,-.1,1.8])
      for(const i of range(4))a.size(a.fruit(-2.6+i*.6,1.52,0,i===1?green:red),.64)
      g.curve(x=>appleDay(x).price,1,35,1,sky,'单位售价')
      g.curve(x=>appleDay(x).cost,1,35,1,red,'单位费用')
      const gap=a.box(0,0,.16,.1,1,.13,gold,2,'售价扣掉保鲜费')
      a.animate(2,t=>{
        const x=1+t*(n-1),d=appleDay(x)
        gap.position.set(g.X(x),g.Y((d.cost+d.price)/2),.16)
        gap.scale.y=g.Y(d.price)-g.Y(d.cost)
      })
      result(a,'第 '+n+' 天 · '+v.price+' − '+v.cost+' = '+v.net)
    }}
  }),
  adjust('苹果有损耗 · 单位最优和整批最优一致吗',['第三十天能卖几份',1,8,7],['今天卖','明天卖','比较'],n=>({
    steps:['扩展试验，第二十九天八份苹果都能卖出。每份收益零点九九九元，合计七点九九二元。','假设再等一天只能卖出'+n+'份，每份售价一点四元，剩下的没有收入。保鲜成本仍按八份计，共三点二元。','第三十天整批收益为'+batchNet(n)+'元。比较这两天，'+(n===8?'没有损耗，第三十天更好。':'虽然第三十天每份赚得更多，但有损耗，第二十九天卖更好。')],
    demo:a=>{
      a.box(0,-.42,0,7.74,.16,1.25,wood,0,'八份都付保鲜费')
      for(const i of range(8)){
        const x=.89*(i-3.5)
        const fruit=a.size(a.fruit(x,.03,0,i%2?red:green),.91)
        a.move(fruit,1,[x,i<n?1.56:-1.07,0])
        a.drum(x,-.29,0,.37,.09,cream,1,'每份保鲜费四角')
        a.move(a.drum(x,i<n?1.47:-1.12,0,.21,.14,i<n?gold:red,2,i<n?'售出':'损耗'),2,[x,.44,.35])
      }
      result(a,'1.4 × '+n+' − 3.2 = '+batchNet(n)+' 元')
    }
  })),
  adjust('只知道价格递减就能断定有峰值吗',['存量二次项符号 1正 2负',1,2,1],['假设','合成','判断'],n=>{
    const positive=n===1,f=(x:number)=>(positive?-1:1)*.001*x*x+.06*x+.1
    return {steps:['单价对存量的斜率为负。把存量二次项系数设成'+(positive?'正':'负')+'的千分之二，其他参数不变。','复合以后，二次项系数是价格斜率乘存量二次项系数。扣掉一次成本不改变它。','所以曲线'+(positive?'开口向下，第三十天是顶点。':'开口向上，在图示日期内持续增加，不能沿用第三十天最好的结论。')],demo:a=>{
      const g=plot(a,[-2,37,-.15,positive?1.3:3.75])
      g.curve(net,1,35,0,cream,'原模型')
      g.trace(f,1,35,1,sky)
      g.curve(f,1,35,2,gold,'所选模型')
      g.mark(positive?30:35,f(positive?30:35),2,green)
      result(a,'k₁a = '+(positive?'−':'')+'0.001')
    }}
  }),
  adjust('按最近降幅直线延长 · 偏差怎样积累',['对照日期',4,10,7],['吻合','扰动','分离'],n=>({
    steps:['纵轴显示超过八万吨的部分。前三天两条曲线都经过同样的观测点。','第二天到第三天减少零点一三万吨。假设以后每天都减少这么多，黄线从第三天起沿直线向下，蓝线的降幅却在缩小。','到了第'+n+'天，两个预测相差'+roundTrig(deviation(n),3)+'万吨。要辨别模型，就要补充新日期的记录。'],
    demo:a=>{
      const g=plot(a,[-.5,11,-.06,1.7]),f=(x:number)=>appleDay(x).stock-8,h=(x:number)=>otherStock(x)-8
      g.curve(f,1,10,0,sky,'二次假设')
      for(const x of [1,2,3])g.mark(x,f(x),0,cream)
      g.curve(h,3,10,1,gold,'保持最近降幅')
      g.trace(h,1,n,1)
      g.mark(n,f(n),2,green)
      a.rod(g.point(n,f(n)),g.point(n,h(n)),.053,red,2,'新日期的预测差')
      result(a,'相差 '+roundTrig(deviation(n),3)+' 万吨')
    }
  })),
  adjust('留出第四天 · 实测与预测相差多少',['模拟实测比九万吨多几百吨',1,9,6],['预测','另测','检验'],n=>{
    const measured=9+n/100,predicted=appleDay(4).stock,d=roundTrig(predicted-measured,3)
    return {steps:['前三天用来确定系数。第四天的预测是'+predicted+'万吨，图上从九万吨开始量。','假设另外测得'+measured+'万吨。这个数只用来演示检验，没有参加拟合。','预测'+(d>0?'偏高':d<0?'偏低':'正好吻合')+'，绝对误差为'+Math.abs(d)+'万吨。还应检查其他日子是否反复出现同方向的偏差。'],demo:a=>{
      const x=(q:number)=>-3.32+62*(q-9)
      for(const [i,v] of [predicted,measured].entries()){
        const y=1.33-1.4*i
        segment(a,x(9),x(v),y,i,i?green:sky,i?'模拟记录':'模型预测')
        a.label(v+' 万吨',[x(v),y+.41],i,.37)
        a.rod([x(v),y,0],[x(v),-1.17,0],.023,cream,i,'读数投影')
      }
      if(d)segment(a,x(predicted),x(measured),-1.17,2,red,'绝对误差')
      else a.ring(x(predicted),-1.17,.1,.22,gold,2,'两值相同')
      result(a,'预测 − 实测 = '+d+' 万吨')
    }}
  }),
  adjust('四段式报告 · 让检验结果回到问题',['再观察第几天',4,10,8],['提出问题','建模并求解','验证改进'],n=>({
    steps:['第一部分提出问题，哪一天出售能使单位收益最高。第二部分说明存量随时间变化的假设。','第三部分列出前三天的数据，算出蓝色存量曲线，再用价格和成本找出推荐日期。','第四部分补测第'+n+'天。黄色点是假想的新观测，若偏差持续增大，就回到第二部分修改假设，重新计算。'],
    demo:a=>{
      const g=plot(a,[-1,11,-.1,1.7]),f=(t:number)=>appleDay(t).stock-8
      for(const x of [1,2,3])g.mark(x,f(x),0,cream)
      g.curve(f,1,10,1,sky,'超过八万吨的部分')
      g.trace(f,1,n,1)
      const y=otherStock(n)-8
      a.move(a.ball(g.X(n),g.Y(f(n)),.2,.12,gold,2,'模拟补测'),2,[g.X(n),g.Y(y),.2])
      g.curve(t=>otherStock(t)-8,3,n,2,green,'另一条候选曲线')
      result(a,'第 '+n+' 天补测 · 再比较候选模型')
    }
  })),
  adjust('三段式报告 · 结论中写明限制',['提前几天到期',1,14,7],['分析问题','建立计算','解答反思'],n=>{
    const limit=30-n
    return {steps:['开头交代目标和条件。假如果品只能保鲜'+limit+'天，日期必须在这个范围内。','中段写出收益模型和计算。没有这一限制时顶点在第三十天，但红色部分已经不可选。','末段给出可行结论，第'+limit+'天出售，单位收益为'+net(limit)+'元。反思如果保鲜期改变，推荐日期是否还适用。'],demo:a=>{
      const g=plot(a,[-1,35,-.1,1.15])
      g.curve(net,1,limit,0,green,'可选日期')
      g.curve(net,limit,33,1,red,'到期以后')
      g.mark(30,1,1)
      g.trace(net,30,limit,2)
      g.project(limit,net(limit),2)
      result(a,'t ≤ '+limit+' · 最大值 '+net(limit))
    }}
  }),
  adjust('七段式报告 · 分工复核同一条收益曲线',['小组人数',3,5,4],['交代依据','复算','评价'],n=>({
    steps:['小组有'+n+'人。前三部分依次写背景、问题分析、假设和符号。数据整理者标清日期和单位。','第四和第五部分写建模与求解。计算者画出收益曲线，标出顶点。','第六部分检验，第七部分评价。撰写者核对顶点附近两天的值，并说明数据少、外推有风险。按需附上原始表格和资料来源。'],
    demo:a=>{
      const g=plot(a,[-1,36,-.18,1.2])
      for(const i of range(n))a.size(a.fruit(-2.9+.64*i,1.65,0,i%2?green:red),.62)
      g.curve(net,1,35,1,sky,'计算组的曲线')
      g.trace(net,1,30,1)
      for(const x of [29,30,31])a.move(a.ball(g.X(x),g.Y(0),.22,.092,x===30?gold:green,2,'第'+x+'天 '+net(x)+'元'),2,[g.X(x),g.Y(net(x)),.22])
      result(a,'复核 0.999 → 1 → 0.999')
    }
  })),
]
