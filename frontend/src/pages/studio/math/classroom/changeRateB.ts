import type { Entry } from './books.ts'
import { adjust,result,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { narrowLevel,pour } from './frustumFunctionB.ts'

const f=(x:number)=>x*x+2*x
export const changeRateB:Entry[]=[
  adjust('匀速注水 · 圆柱里的水面为什么匀速上升',['已倒入几份',1,10,6],['横截面','水高','图象'],n=>({
    steps:['从空杯开始，水流量恒定。圆柱从底到顶的横截面面积相同。','每十秒倒一份，十份正好装满。经过'+n*10+'秒，水面高度占杯高的百分之'+n*10+'。','等体积的水占相等高度，所以水高与时间成正比。在装满前画出过原点的线段。'],
    demo:a=>{pour(a,n,true,'cylinder');result(a,'t = '+10*n+' s     h / H = '+n+' / 10')}
  })),
  adjust('宽底窄口 · 半杯水能到半杯高吗',['注入的份数',1,10,5],['比较杯口','注入','判断'],n=>({
    steps:['换一只底面半径是杯口半径两倍的圆台杯。下面宽，上面窄。','注入'+n+'份，每份是容量的十分之一。液面约在杯高的百分之'+roundTrig(100*narrowLevel(n/10),2)+'。','当体积达到一半时，下半截更宽，液面还不到杯高的一半。越往上，增长越快。'],
    demo:a=>{pour(a,n,true,'narrow');result(a,'V / V满 = '+n+' / 10    h / H ≈ '+roundTrig(narrowLevel(n/10),4))}
  })),
  adjust('等时注水 · 窄口杯哪一层最厚',['比较第几层',1,10,9],['等时间','算增高','变化率'],n=>{
    const delta=narrowLevel(n/10)-narrowLevel((n-1)/10)
    return {steps:['同样长的十秒，倒进的水一样多。注意窄口杯的水面在缩小。','第'+n+'层厚度约占杯高的百分之'+roundTrig(100*delta,2)+'。第一层只占约百分之'+roundTrig(100*narrowLevel(.1),2)+'。','每段增高量逐渐增加，平均变化率越来越大，图象越来越陡，最后一层最厚。'],demo:a=>{
      pour(a,n,true,'narrow')
      a.rod([-.58+4.37*n/10,-1.18+3*narrowLevel((n-1)/10),.12],[-.58+4.37*n/10,-1.18+3*narrowLevel(n/10),.12],.071,red,2,'这十秒内增高的量')
      result(a,'Δh / H ≈ '+roundTrig(delta,4))
    }}
  }),
  ...[-1,1].map(d=>adjust(d<0?'负一左边 · 割线为什么都向下':'负一右边 · 割线为什么都向上',['距对称轴的格数',1,5,3],['平方差','定位','符号'],n=>{
    const x=-1+d*n
    return {steps:['对于平方加二倍输入，用两点的函数值差除以输入差。约分后得到两个输入之和再加二。','选负一和'+x+'，斜率为'+d*n+'。两点不同，不能同时等于负一。',d<0?'当两个输入都不超过负一，它们的和严格小于负二。所以斜率为负，左侧递减。':'当两个输入都不小于负一，它们的和严格大于负二。所以斜率为正，右侧递增。'],demo:a=>{
      const g=plot(a,[-7,5,-4,26])
      g.curve(f,-6,4)
      g.mark(-1,-1,0,gold)
      g.trace(f,Math.min(x,-1),Math.max(x,-1))
      a.rod(g.point(-1,-1),g.point(x,f(x)),.054,d>0?green:red,2,'割线斜率 '+n*d)
      result(a,'k = x₁ + x₂ + 2 = '+signed(n*d))
    }}
  })),
  adjust('最低处能到达 · 最高处为何找不到',['距顶点的格数',1,6,4],['配方','对称点','无界'],n=>({
    steps:['平方加二倍输入等于输入加一的平方减一。平方最小为零，输入负一时取到最小值负一。','离负一左右各'+n+'格，两点一样高，函数值为'+(n*n-1)+'。','离对称轴越远，平方可以任意大。整条抛物线没有最大值。'],
    demo:a=>{
      const g=plot(a,[-8,6,-5,40])
      g.curve(f,-7,5);g.mark(-1,-1,0,green)
      for(const d of [-1,1])g.trace(f,-1,-1+n*d)
      a.rod(g.point(-1-n,n*n-1),g.point(-1+n,n*n-1),.035,green,2,'等高弦')
      a.rod(g.point(-1,-1),g.point(-1,38),.025,cream,2,'对称轴')
      result(a,'f(x) = (x + 1)² − 1 ≥ −1')
    }
  })),
  ...[1,-1].map(d=>adjust(d>0?'向上开口 · 配方求一般二次函数最小值':'向下开口 · 二次项为负时的最大值',['二次项系数的绝对值',1,5,2],['系数','顶点','区间'],n=>{
    const q=n*d,x=-2/q,y=3-4/q,F=(v:number)=>q*v*v+4*v+3
    return {steps:['二次项系数为'+q+'，一次项系数为四，常数为三。配方后，对称轴的位置是负的一次项系数除以二次项系数的两倍。','顶点横坐标为'+roundTrig(x)+'左右，代入得到顶点高度约为'+roundTrig(y)+'。',d>0?'正系数乘平方不小于零，先减后增，顶点给出最小值，没有最大值。':'负系数乘平方不大于零，先增后减，顶点给出最大值，没有最小值。'],demo:a=>{
      const g=plot(a,[-5,5,-20,28])
      g.curve(F,x-2,x+2)
      a.rod(g.point(x,-19),g.point(x,27),.022,cream,1,'对称轴')
      g.trace(F,x-2,x,1,red);g.trace(F,x,x+2,2,green)
      g.mark(x,y,2,gold)
      result(a,'f(−b/2a) = (4ac − b²)/(4a) ≈ '+signed(roundTrig(y)))
    }}
  })),
  ...['每份收获相同','还在增长但增量减小','投入过多时反而减少'].map((title,i)=>adjust('投入与收获 · '+title,['投入的份数',1,8,6],['示意模型','总量','再加一份'],n=>{
    const F=[(x:number)=>3*x,(x:number)=>24*x/(x+2),(x:number)=>x*(10-x)][i]
    const delta=F(n+1)-F(n)
    return {steps:['用示意曲线比较投入与收获。横轴表示投入，纵轴表示收获，单位都自行约定。','投入'+n+'份，收获约为'+roundTrig(F(n))+'。再投一份，收获的变化量约为'+roundTrig(delta)+'。',['等量投入总能增加三份收获，直线斜率不变。','每次多得的量不断变少，但变化量仍为正，所以总收获仍在增加。','投入五份时达到最高点。此后继续投入，总收获反而下降。'][i]],demo:a=>{
      const g=plot(a,[-1,10,-3,29])
      g.curve(F,0,9)
      g.trace(F,0,n)
      for(let j=0;j<=n;j++){
        const c=F(j+1)>F(j)?green:red
        a.rod(g.point(j+1,F(j)),g.point(j+1,F(j+1)),.054,c,2,'本次增量 '+roundTrig(F(j+1)-F(j)))
        a.rod(g.point(j,F(j)),g.point(j+1,F(j)),.021,j===n?gold:sky,2,'一份投入')
      }
      result(a,'f('+(n+1)+') − f('+n+') ≈ '+signed(roundTrig(delta)))
    }}
  }))
]
