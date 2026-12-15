import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,asin,cos}=Math
const temp=(x:number)=>20-10*cos((x-6)*pi/8)
const depth=(x:number)=>5+2.5*sin(5*pi*x/31)
const limit=(x:number)=>5.5-.3*(x-2)
const first=asin(.2)*31/(5*pi)
function tide(a:Stage){
  const g=plot(a,[0,24,0,8])
  for(const [i,d] of [5,7.5,5,2.5,5,7.5,5,2.5,4].entries())g.mark(Math.min(24,3.1*i),d,0,sky,true)
  g.curve(depth,0,24,1,green,'课本水深模型')
  return g
}
function bisect(n:number){
  let l=6,h=8
  for(let i=0;i<n;i++){
    const m=(l+h)/2
    if(depth(m)>limit(m))l=m
    else h=m
  }
  return [l,h]
}
export const tideA:Entry[]=[
  adjust('六点到十四点 · 气温差与振幅要分清',['时刻',6,14,10],['两端','中线','读数'],n=>({
    steps:['这段时间最低十度，最高三十度，温差为二十度。','中线在二十度，振幅是温差的一半。八小时只对应半个周期。','在这段模型内，'+n+'点约为'+roundTrig(temp(n),1)+'度。不能据此外推整天气温。'],
    demo:a=>{
      const g=plot(a,[0,15,0,34])
      g.mark(6,10,0);g.mark(14,30,0)
      g.curve(()=>20,6,14,1,cream);g.curve(temp,6,14,1,green)
      g.trace(temp,6,n,1);g.mark(n,temp(n),2,red)
      result(a,'T('+n+') ≈ '+roundTrig(temp(n),1)+' °C    6 ≤ t ≤ 14')
    }
  })),
  ['最低点的相位 · 用余弦或正弦表示气温','半周 从低到高用八小时，角频率为每小时八分之一倍圆周率。','起点 以六点为低点，可用二十减去十倍余弦，时间先减六。','变换 换成正弦，初相可取四分之三倍圆周率。两条曲线在指定时段内重合。',a=>{
    const g=plot(a,[0,15,0,33])
    g.curve(temp,6,14)
    g.trace(x=>20+10*sin(pi*x/8+3*pi/4),6,14,1)
    for(const x of [6,10,14])g.mark(x,temp(x),2)
    result(a,'T = 20 + 10 sin(πt/8 + 3π/4)')
  }],
  adjust('潮汐散点 · 三小时六分是几点几小时',['六分钟的个数',0,9,1],['换算','横坐标','周期'],n=>{
    const h=3+n/10
    return {steps:['把'+n*6+'分钟除以六十，得到'+n/10+'小时。','三小时再加这些分钟，横坐标应取'+h+'小时。','原表相邻记录间隔三小时六分，四段合计十二点四小时。末条记录单独落在二十四时。'],demo:a=>{
      const g=tide(a)
      g.mark(h,depth(h),2,red)
      segment(a,g.X(0),g.X(h),-1.43,2,gold,'换算后时间')
      result(a,'3 h '+n*6+' min = '+h+' h')
    }}
  }),
  ['两次涨到最高点 · 从表中读周期','高低 最高七点五米，最低二点五米。中线五米，振幅二点五米。','相邻峰 从三点一小时到十五点五小时，间隔十二点四小时。零时从中线开始上涨。','表达 角频率是三十一分之五倍圆周率，初相取零。末尾数据与模型可能有误差。',a=>{
    const g=tide(a)
    segment(a,g.X(3.1),g.X(15.5),g.Y(7.5),2,gold,'两峰间距')
    g.curve(()=>5,0,24,2,cream,'中线')
    result(a,'h = 5 + 2.5 sin(5πt / 31)')
  }],
  adjust('潮汐的整点估算 · 逐时检查三位小数',['整点小时数',0,24,1],['模型','代入','精度'],n=>({
    steps:['课本示例采用五米的中线与二点五米振幅。','将'+n+'小时代入，内角约为'+roundTrig(5*pi*n/31,5)+'弧度。','最后舍入到千分之一米，估计值为'+depth(n).toFixed(3)+'米。这个课堂模型不用于实际航行。'],
    demo:a=>{
      const g=tide(a)
      for(const i of range(25))g.mark(i,depth(i),1,cream,true)
      g.trace(depth,0,n);g.mark(n,depth(n),2,red)
      result(a,n+' h    h ≈ '+depth(n).toFixed(3)+' m')
    }
  })),
  adjust('水深曲线与水平线 · 一天出现几个交点',['水平线高度的分米数',51,74,55],['门槛','反求','对称'],n=>{
    const t=asin((n/10-5)/2.5)*31/(5*pi)
    return {steps:['题中的四米加一点五米对应五点五米。现在将水平线调到'+n/10+'米。','减去中线再除以振幅，第一处交点约在'+roundTrig(t,4)+'小时。','第一对交点关于峰顶对称。再平移十二点四小时得到第二对。'],demo:a=>{
      const g=tide(a)
      g.curve(()=>n/10,0,24,1,cream)
      for(const x of [t,6.2-t,t+12.4,18.6-t])g.mark(x,n/10,2)
      result(a,'sin(5πt / 31) = '+roundTrig((n/10-5)/2.5))
    }}
  }),
  adjust('进出区间 · 四个交点如何配成两段',['选取时段',1,2,1],['不等式','配对','时长'],n=>{
    const x=(n-1)*12.4,l=x+first,h=x+6.2-first
    return {steps:['只在教材的假设中，取高度不低于五点五米的点，包含等号。','第'+n+'段约在'+roundTrig(l,4)+'小时至'+roundTrig(h,4)+'小时。小数部分需乘六十才是分钟。','每段理论长度约为'+roundTrig(h-l,2)+'小时。实际航行不能按这道数学题安排。'],demo:a=>{
      const g=tide(a)
      g.curve(()=>5.5,0,24,1,cream)
      g.curve(depth,l,h,2,gold);segment(a,g.X(l),g.X(h),-.68,2,gold,'符合不等式')
      result(a,'Δt ≈ '+roundTrig(h-l,3)+' h')
    }}
  }),
  adjust('卸货的直线 · 从两点开始计时',['时刻',2,9,7],['起算','比较','余量'],n=>({
    steps:['题设从两点起每小时少零点三米，经过的时间为'+(n-2)+'小时。','到'+n+'点，直线值为'+roundTrig(limit(n))+'米，曲线值约为'+roundTrig(depth(n))+'米。','模型差值约为'+roundTrig(depth(n)-limit(n))+'米。判断交点要比较同一时刻的两个值。'],
    demo:a=>{
      const g=plot(a,[0,10,0,8])
      g.curve(depth,0,10);g.curve(limit,2,9,1,red)
      g.trace(limit,2,n);g.mark(n,depth(n),2);g.mark(n,limit(n),2,green)
      result(a,'L(t) = 5.5 − 0.3(t − 2)')
    }
  })),
  adjust('二分求交 · 在六点与八点之间逐次缩小',['二分次数',1,14,10],['异号','折半','夹逼'],n=>{
    const [l,h]=bisect(n)
    return {steps:['水深减直线值在六点为正，八点为负。两线都连续，差值在这段严格递减。','每次看中点的符号。经过'+n+'次二分，区间宽度约为'+roundTrig(h-l,6)+'小时。','交点在约'+roundTrig(l,3)+'与'+roundTrig(h,3)+'小时之间。这里显示的端点已经舍入。'],demo:a=>{
      const g=plot(a,[0,9,-1.8,2.5]),f=(x:number)=>depth(x)-limit(x)
      g.curve(f,4.9,8.9)
      for(const j of range(n)){
        const k=bisect(j)
        segment(a,g.X(k[0]),g.X(k[1]),1.82-j*.246,1,green,'第'+j+'步')
      }
      g.mark(l,f(l),2,gold);g.mark(h,f(h),2,red)
      result(a,'Δt = 2 / 2^'+n+' h')
    }}
  }),
  ['交点往前移 · 四成小时换成分钟','读数 课堂模型的交点约在七点零一六小时。','换算 向前留零点四小时，也就是二十四分钟。注意零点四小时并非四十分钟。','估算 相减后约为六点六一六小时。题中按十分之一小时向前取六点六小时，不能作为真实通航依据。',a=>{
    const g=plot(a,[0,9,0,8]),t=bisect(18)[0]
    g.curve(depth,0,9);g.curve(limit,2,9,0,red)
    g.mark(t,limit(t),1);segment(a,g.X(t),g.X(t-.4),-.62,1,gold,'二十四分钟')
    g.mark(6.6,limit(6.6),2,green)
    result(a,'0.4 h = 24 min    6.6 h = 6 h 36 min')
  }]
]
