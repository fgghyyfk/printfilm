import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const daily=(n:number)=>[40,10*n,.4*2**(n-1)]
const total=(n:number)=>[40*n,5*n*(n+1),.4*(2**n-1)]
const best=(values:number[])=>values.map((v,i)=>v===Math.max(...values)?['甲','乙','丙'][i]:'').filter(Boolean).join('和')
const show=(values:number[])=>values.map(v=>Number(v.toFixed(1))).join('、')
export const comparePlansA:Entry[]=[
  adjust('三组每日回报 · 第七天谁的增量最大',['天数',2,12,7],['规则','差分','比较'],n=>{
    const v=daily(n),d=v.map((x,i)=>x-daily(n-1)[i])
    return {steps:['教材假设甲每天四十，乙从十开始每天多十，丙从零点四开始每天翻番。第'+n+'天各为'+show(v)+'。','各自减去前一天，三组日增量分别是'+show(d)+'。','当天增量最大的是'+best(d)+'。增量变大和当天数值领先，可能发生在不同日期。'],demo:a=>{
      for(const [i,x] of v.entries()){
        const u=i*2.73-2.73,h=3.08*x/Math.max(...v),p=h*(x-d[i])/x
        a.box(u,-1.26+p/2,0,1.49,p,.81,sky,0,'前一天 '+(x-d[i]).toFixed(1))
        if(d[i])a.box(u,-1.26+(p+h)/2,0,1.49,h-p,.81,gold,1,'增量 '+d[i].toFixed(1))
        a.label(['甲','乙','丙'][i],[u,-1.63],0,.39)
        if(d[i]===Math.max(...d))a.ring(u,-1.29+h,.56,.33,green,2,'增量最大')
      }
      result(a,'日增量   '+show(d))
    }}
  }),
  adjust('只比较当天 · 第几天翻番方案领先',['第几天',1,12,9],['三列','当天','排名'],n=>{
    const v=daily(n)
    return {steps:['观察题设三个数列。蓝色恒定，金色每天增加十，绿色每天翻番。','第'+n+'天从甲到丙依次为'+show(v)+'。图中只取整数天数。','当天最大的是'+best(v)+'。第四天甲乙相等，第九天开始丙超过另外两组。'],demo:a=>{
      const g=plot(a,[0,12,0,Math.max(120,...v)])
      for(const [i,c] of [sky,gold,green].entries()){
        for(let k=1;k<=n;k++)g.mark(k,daily(k)[i],0,c)
        g.trace(x=>daily(x)[i],1,n,1,c)
      }
      a.ring(g.X(n),g.Y(Math.max(...v)),.21,.25,cream,2,'当天最大 '+best(v))
      result(a,'第 '+n+' 天   '+show(v))
    }}
  }),
  adjust('累计回报 · 为什么第九天还没反超',['累计天数',1,11,9],['累加','总量','判断'],n=>{
    const sums=total(n)
    return {steps:['固定方案把四十重复相加，等差方案从十加到'+10*n+'。翻番方案从零点四开始逐项累加。','累计'+n+'天，甲乙丙三组依次合计'+show(sums)+'。点柱子可以查看某一天的贡献。','此时累计最高的是'+best(sums)+'。第七天甲乙持平，第十一天丙的累计数才超过另外两组。'],demo:a=>{
      for(const i of range(3)){
        const x=(i-1)*2.83,s=3.16/Math.max(...sums)
        for(let k=1;k<=n;k++){
          const h=daily(k)[i]*s
          a.box(x,-1.36+total(k-1)[i]*s+h/2,0,1.43,h,.73,k%2?[sky,gold,green][i]:cream,k===1?0:1,'第 '+k+' 天 '+daily(k)[i].toFixed(1))
        }
        a.ring(x,-1.36+sums[i]*s,.45,.16,cream,1,"累计 "+sums[i].toFixed(1))
        a.label(['甲','乙','丙'][i],[x,-1.67],0,.36)
        if(sums[i]===Math.max(...sums))segment(a,x-.92,x+.92,2.04,2,green,'总量最大')
      }
      result(a,'合计   '+show(sums))
    }}
  }),
  ['奖金模型有两道上限 · 哪条线先限制','区间 教材假设利润在十到一千万元之间。先放大十到三十这一段，横轴是利润，纵轴是奖金。','约束 奖金既不能超过五万元，也不能超过利润的四分之一。两条线在利润二十万元处相交。','选择 当利润小于二十万元，比例限制更紧。超过二十万元，固定上限更紧，两项要求要同时满足。',a=>{
    const g=plot(a,[0,30,0,8])
    g.curve(()=>5,10,30,0,sky,'总额上限')
    g.curve(x=>x/4,10,30,1,gold,'比例上限');g.mark(20,5,1,cream)
    g.trace(x=>Math.min(5,x/4),10,30,2,green)
    g.curve(x=>Math.min(5,x/4),10,30,2,green,'上限取小')
    result(a,'y ≤ min(5, 0.25x)')
  }],
  adjust('四分之一的直线 · 达到五万元就违规吗',['利润万元',10,30,20],['线性','试值','边界'],n=>({
    steps:['若奖金一直等于利润的四分之一，比例要求始终取等号。','利润为'+n+'万元时，奖金为'+n/4+'万元。','此时'+(n>20?'超过五万元。':n===20?'恰好等于五万元，允许取等。':'仍低于五万元。')+'不过超过二十万元后会违反总额上限，不能覆盖题设整个区间。'],
    demo:a=>{
      const g=plot(a,[0,30,0,8])
      g.curve(x=>x/4,10,30,0,sky,'固定比例')
      g.trace(x=>x/4,10,n);g.mark(n,n/4,1)
      g.curve(()=>5,0,30,2,cream,'五万元')
      g.curve(x=>x/4,20,30,2,red,'超过二十万元的部分不合格')
      g.mark(20,5,2,green)
      result(a,'0.25 × '+n+' = '+n/4+' 万元')
    }
  })),
  adjust('指数奖金的界线 · 八百零五和八百零六差在哪',['利润万元',800,810,806],['单调','局部','判定'],n=>{
    const f=(x:number)=>1.002**x
    return {steps:['底数一点零零二大于一，奖金随利润增加。把利润八百到八百一十万元这段放大。','纵向以五万元为零线。利润'+n+'万元时，模型约给出'+f(n).toFixed(5)+'万元。','当前'+(f(n)>5?'超过':'没有超过')+'总额限制。临界值在八百零五和八百零六之间，所以这个方案也不能覆盖整个区间。'],demo:a=>{
      const X=(x:number)=>(x-805)*.7,Y=(x:number)=>(f(x)-5)*28
      a.rod([-4,0,0],[4,0,0],.04,cream,0,'五万元参考线')
      a.path(range(81).map(i=>[X(800+i/8),Y(800+i/8),0]),sky,0,.045,'相对五万元的差')
      for(const x of [800,805,810])a.label(String(x),[X(x),-1.76],0,.39)
      a.move(a.ball(X(n),0,.17,.18,gold,1,'奖金 '+f(n).toFixed(5)),1,[X(n),Y(n)])
      for(const x of [805,806])a.ring(X(x),Y(x),.18,.21,x===805?green:red,2,String(x))
      result(a,'1.002^'+n+' ≈ '+f(n).toFixed(5))
    }}
  }),
  adjust('对数奖金两次核对 · 总额达标后还要比什么',['利润是十万元的几倍',1,100,1],['总额','比例','全段'],n=>{
    const x=n*10,f=(t:number)=>1+Math.log(t)/Math.log(7)
    return {steps:['奖金为七为底的利润对数再加一。它递增，在一千万元处最大，约四点五五万元，没有超过五万元。','利润'+x+'万元，奖金约'+f(x).toFixed(4)+'万元，四分之一的上限为'+x/4+'万元。','再看奖金减去四分之一利润的差，题图区间上递减。最大差在十万元处，约负零点三一六七，所以全段符合要求。'],demo:a=>{
      const g=plot(a,[0,1000,0,5.2])
      g.curve(f,10,1000,0,sky,'对数奖金');g.curve(()=>5,0,1000,0,cream,'上限五万')
      g.trace(f,10,x);g.mark(x,f(x),1)
      const len=7.2*f(x)/(x/4)
      segment(a,-3.6,3.6,-1.38,2,cream,'四分之一利润')
      segment(a,-3.6,-3.6+len,-1.69,2,green,'奖金所占比例')
      result(a,'差额 ≈ '+(f(x)-x/4).toFixed(4)+' 万元')
    }}
  }),
]
