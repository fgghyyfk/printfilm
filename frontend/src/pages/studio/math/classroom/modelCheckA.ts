import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const counts=[52,61,68,74,78,83]
const parabola=(t:number)=>41+12*t-t*t
const shifted=(t:number)=>92.5-40.5*(7/9)**(t-1)
const supply=[7690,7850,8000,8150,8310,8460,8620,8770,8920,9080,9230]
const people=[100,101.2,102.4,103.6,104.9,106.1,107.4,108.7,110,111.3,112.7]

export const modelCheckA:Entry[]=[
  ['二次模型的二阶差 · 三个观测值怎样定曲线','观测 点击三根柱子，读出头三个月的记录。相邻两次分别增加九和七。','相减 增量的变化是负二。相邻月份等距，二次项系数等于二阶差的一半，也就是负一。','求解 把前两个月代回去，一次项系数是十二，常数项是四十一。这个模型到第六个月就不再上升。',a=>{
    for(const i of range(3)){
      const x=i*2.82-2.82,h=(counts[i]-40)*.091
      a.box(x,-1.31+h/2,0,1.12,h,.82,sky,0,'第 '+(i+1)+' 月 '+counts[i])
      a.label(String(counts[i]),[x,h-.97],0,.43)
      if(i){
        const y=-1.31+(counts[i-1]-40)*.091
        a.rod([x-1.41,y,0],[x-1.41,h-1.31,0],.065,gold,1,'增加 '+(counts[i]-counts[i-1]))
        a.label('+'+(counts[i]-counts[i-1]),[x-1.41,h-.91],1,.45)
      }
    }
    a.label('柱高从 40 起算',[-2.68,2.03],0,.35)
    for(const i of range(2))a.move(a.ball(-1.41,.4,.3,.17,red,2,'增量少一'),2,[1.21+i*.41,-1.71],.31)
    result(a,'7 − 9 = −2    y = −x² + 12x + 41')
  }],
  ['指数模型带常数项 · 为什么不能直接除相邻记录','差值 给指数函数加上固定常数，原来相邻两项的比会改变。先相减，把常数消去。','倍率 相邻增量分别是九与七。后一个增量除以前一个就是底数九分之七。','还原 从首月五十二出发，初始缺口为九除以九分之二，等于四十点五。加回去得到上界九十二点五。',a=>{
    for(const j of [0,1]){
      const y=1.61-j*1.13
      for(const k of range(9))a.box(-3.58+k*.84,y,0,.74,.55,.37,j&&k>=7?red:sky,0,j&&k>=7?'少掉的两份':'一份增量')
      segment(a,-3.97,-3.97+(9-2*j)*.84,y-.46,1,gold,j?'增量七':'增量九')
    }
    segment(a,-3.97,3.59,-.96,2,cream,'上界 92.5')
    segment(a,-3.97,-3.97+7.56*52/92.5,-.96,2,green,'首项 52')
    result(a,'y = 92.5 − 40.5 × (7/9)^(x−1)')
  }],
  adjust('逐月核对 · 两个预测模型谁更接近记录',['核对月份',4,6,6],['留出','估计','误差'],n=>{
    const actual=counts[n-1],p=parabola(n),q=shifted(n)
    return {steps:['先只用前三个月建模，再打开第'+n+'月的记录，实际是'+actual+'。','蓝色二次模型给出'+p+'，金色带常数项的指数模型约为'+q.toFixed(2)+'。','按未舍入值比较，两个绝对误差分别是'+Math.abs(p-actual)+'和约'+Math.abs(q-actual).toFixed(2)+'。这三个月里指数模型更接近，但不能据此保证长期准确。'],demo:a=>{
      const g=plot(a,[0,6.3,0,47])
      for(const i of range(3))g.mark(i+1,counts[i]-40,0,cream)
      a.label('纵轴为记录减 40',[1.53,2.21],0,.37)
      for(const [i,f] of [parabola,shifted].entries()){
        const c=i?gold:sky
        g.curve(t=>f(t)-40,1,6,1,c,i?'指数模型':'二次模型')
        g.trace(t=>f(t)-40,3,n,1,c)
        const x=g.X(n)+(i?.09:-.09)
        a.rod([x,g.Y(f(n)-40),.12],[x,g.Y(actual-40),.12],.046,c,2,'误差 '+Math.abs(f(n)-actual).toFixed(3))
      }
      a.ring(g.X(n),g.Y(actual-40),.22,.19,green,2,'记录 '+actual)
      result(a,'记录 '+actual+'   二次 '+p+'   指数 '+q.toFixed(2))
    }}
  }),
  adjust('供应记录怎样拟合直线 · 十个间隔的平均增量',['观测年份',2008,2018,2015],['年份','斜率','检验'],year=>{
    const i=year-2008,v=7690+154*i
    return {steps:['横轴以二〇〇八年为零，十一条记录跨十个整年。'+year+'年上市量为'+supply[i]+'吨。','十年增加一千五百四十吨，平均每年增加一百五十四吨。用首尾两点连成近似直线。','模型给出'+v+'吨，记录减去估计为'+(supply[i]-v)+'吨。中间年份不一定落在连线上。'],demo:a=>{
      const g=plot(a,[0,10,0,1700])
      supply.forEach((v,j)=>g.mark(j,v-7600,0,sky))
      g.curve(t=>90+154*t,0,10,1,cream,'相对 7600 吨的增量')
      g.trace(t=>90+154*t,0,i)
      a.ring(g.X(i),g.Y(supply[i]-7600),.19,.19,green,2,'记录 '+supply[i]+' 吨')
      segment(a,-3.65,3.65,-1.5,2,green,'十年')
      result(a,year+' 年    7690 + 154 × '+i+' = '+v)
    }}
  }),
  adjust('人口序列的年倍率 · 固定比例能否描述数据',['统计年份',2009,2018,2018],['选年','相除','试拟合'],year=>{
    const i=year-2008,r=people[i]/people[i-1],f=(t:number)=>100*1.012**t
    return {steps:['课本人口表以万人为单位。'+year+'年为'+people[i]+'，上年为'+people[i-1]+'。','本年除以上年，倍率约为'+r.toFixed(5)+'。切换年份，观察倍率是否接近一点零一二。','用年倍率一点零一二试算，本年约为'+f(i).toFixed(2)+'万人。表中保留一位小数，微小偏差不必强行消除。'],demo:a=>{
      const g=plot(a,[0,10,0,13.2])
      people.forEach((v,j)=>g.mark(j,v-100,0,sky))
      a.label('纵轴为比 100 万多出的量',[.67,2.17],0,.31)
      a.rod(g.point(i-1,people[i-1]-100),g.point(i,people[i]-100),.054,gold,1,'年倍率 '+r.toFixed(5))
      g.curve(t=>f(t)-100,0,10,2,green,'试拟合');g.trace(t=>f(t)-100,0,i,2)
      result(a,'100 × 1.012^'+i+' ≈ '+f(i).toFixed(2)+' 万人')
    }}
  }),
  adjust('人均需求不变 · 怎样判断供给是否足够',['比较年份',2008,2018,2018],['基准','推算','判断'],year=>{
    const i=year-2008,q=9080*people[i]/111.3,d=supply[i]-q
    return {steps:['假定二〇一七年供需恰好平衡，用九千零八十吨除以一百一十一点三万人，得到每万人的需求量。','沿用这个人均需求，'+year+'年按人口推算需求约为'+q.toFixed(2)+'吨，记录的供应是'+supply[i]+'吨。',Math.abs(d)<.00001?'这是基准年份，供需相等。':'依照这个假设，供应比估计需求'+(d>0?'多':'少')+Math.abs(d).toFixed(2)+'吨。改变人均需求，判断也可能改变。'],demo:a=>{
      for(const [j,v] of [9080,q,supply[i]].entries()){
        const x=(j-1)*2.7,h=v/3200,c=[cream,gold,sky][j]
        const bar=a.box(x,-1.21,0,1.36,h,.92,c,j,['基准','需求','供应'][j]+' '+v.toFixed(2)+' 吨')
        a.animate(j,t=>{bar.scale.y=t;bar.position.y=-1.21+h*t/2})
        a.label(['基准','需求','供应'][j],[x,-1.57],j,.42)
      }
      a.rod([-.78,-1.21+q/3200,.54],[3.67,-1.21+q/3200,.54],.024,red,2,'预计需求水平')
      result(a,year+' 年   供给减需求 '+(Math.abs(d)<.00001?'0':d.toFixed(2))+' 吨')
    }}
  }),
  adjust('直线与人口倍率外推 · 缺口会一直缩小吗',['距基准年数',1,65,55],['假设','对照','限制'],n=>{
    const line=(x:number)=>9080+154*x,need=(x:number)=>9080*1.012**x,d=line(n)-need(n)
    return {steps:['只比较假设。以二〇一七年平衡量为起点，供应每年多一百五十四吨，需求每年乘一点零一二。','走过'+n+'年，模型中供应减需求约为'+d.toFixed(1)+'吨。','指数模型的每年增量会增加。远期得出的缺口依赖这些假设，应定期核对人口、人均需求和实际供应。'],demo:a=>{
      const g=plot(a,[0,65,0,20500])
      g.curve(line,0,65,0,sky,'恒定增量');g.curve(need,0,65,0,gold,'恒定倍率')
      g.trace(line,0,n,1,sky);g.trace(need,0,n,1,gold)
      a.rod(g.point(n,line(n)),g.point(n,need(n)),.07,d>0?green:red,2,'相差 '+Math.abs(d).toFixed(1)+' 吨')
      a.ring(g.X(n),g.Y(need(n)),.18,.18,cream,2,'第 '+n+' 年')
      result(a,'假设差额 '+d.toFixed(1)+' 吨')
    }}
  }),
]
