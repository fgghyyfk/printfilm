import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const spending=(y:number)=>10+.8*y
export const revised=(y:number)=>y<=100?spending(y):90+.6*(y-100)

// 每摞相同厚度的筹码对应一项金额，第二、三步保留第一摞方便比较。
function stacks(a:Stage,amounts:number[],names:string[],unit:number){
  const height=3.04/Math.ceil(Math.max(...amounts)/unit)
  for(const [i,v] of amounts.entries()){
    const x=(i-1)*2.77
    a.drum(x,-1.42,0,.89,.13,wood,0,'比较台')
    for(const j of range(Math.ceil(v/unit))){
      const h=height*Math.min(1,v/unit-j)
      const coin=a.drum(x,1.98,.08,.596,h*.93,[sky,gold,green][i],i,names[i]+' '+v)
      a.move(coin,i,[x,-1.35+height*j+h/2,.08])
    }
    a.label(names[i]+' '+v,[x,1.985],i,.36)
  }
}
export const incomeModelB:Entry[]=[
  adjust('怎么量增长 · 先固定比较的基准',['第二期比第一期多多少',-15,20,10],['基准','第二期','作差'],n=>({
    steps:['在教材的简化问题里，用收入变化表示增长。第一期为一百，固定相同的时期长度和单位。','第二期收入为'+(100+n)+'。把两组筹码按同样的刻度排好。','用第二期减第一期，相差的绝对量是'+Math.abs(n)+'个单位。'+(n>0?'收入增长了。':n<0?'带符号的增量为负，收入下降了。':'两期相等，没有增长。')],
    demo:a=>{
      const x=(v:number)=>-3.6+.058*v
      for(const [i,v] of [100,100+n].entries()){
        const y=1.41-1.29*i
        for(const j of range(Math.ceil(v/10))){
          const end=Math.min(10*j+10,v)
          segment(a,x(10*j),x(end)-.023,y,i,i?gold:sky,'第'+(i+1)+'期')
        }
        a.label(String(v),[x(v),y+.39],i,.4)
        a.rod([x(v),y,0],[x(v),-.99,0],.019,cream,i,'比较末端')
      }
      if(n)segment(a,x(100),x(100+n),-.99,2,n>0?green:red,'增量 '+n)
      else a.ring(x(100),-.99,.14,.218,green,2,'相同')
      result(a,'ΔY = '+(100+n)+' − 100 = '+n)
    }
  })),
  adjust('单位对齐 · 一大摞代表多少小份',['投资有几个十',1,6,3],['读数','换算','合并'],n=>({
    steps:['设消费六十个单位，记录投资时却以十个单位为一组。','投资共'+n+'组，也就是'+10*n+'个单位。','用相同单位才能相加。按收入只用于消费和投资的假设，收入为'+(60+10*n)+'。'],
    demo:a=>{
      stacks(a,[60,10*n,60+10*n],['消费','投资','收入'],10)
      result(a,'Y = 60 + 10 × '+n+' = '+(60+10*n))
    }
  })),
  adjust('核对用途 · 基本消费能再加一次吗',['固定消费',5,20,10],['拆分','合并','查重'],n=>({
    steps:['收入一百，随收入变化的消费为七十，基本消费为'+n+'。','总消费是'+(70+n)+'，余下的'+(30-n)+'是投资，三段恰好占满。','若在总消费与投资之外又加一次基本消费，就会重复计算'+n+'。红色多出的部分要去掉。'],
    demo:a=>{
      const x=(v:number)=>-3.66+.059*v
      segment(a,x(0),x(100),1.55,0,cream,'总收入')
      segment(a,x(0),x(n),.42,0,gold,'基本消费')
      segment(a,x(n),x(70+n),.42,0,sky,'按比例消费')
      segment(a,x(70+n),x(100),.42,1,green,'投资')
      a.rod([x(100),1.76,0],[x(100),-.94,0],.026,cream,1,'总额上限')
      const extra=a.box(x(100+n/2),.42,.15,n*.059,.17,.22,red,2,'重复的一段')
      a.move(extra,2,[x(100+n/2),-.91,.15])
      result(a,'C + I = '+(70+n)+' + '+(30-n)+' = 100')
    }
  })),
  adjust('总消费占比等于边际消费倾向吗',['收入',50,150,100],['比例项','加固定项','区分'],y=>{
    const c=roundTrig(spending(y)),rate=roundTrig(100*c/y,2)
    return {steps:['模型每增加一单位收入，消费增加零点八。这是边际消费倾向。','当收入为'+y+'时，比例部分为'+roundTrig(.8*y)+'，加上固定的十，总消费为'+c+'。','总消费占收入约'+rate+'%。只要基本消费为正，这个比值就大于百分之八十。'],
    demo:a=>{
      const g=plot(a,[-9,159,-8,146])
      g.curve(x=>.8*x,0,150,0,sky,'比例部分')
      g.curve(spending,0,150,1,gold,'完整消费')
      a.rod(g.point(y,.8*y),g.point(y,c),.039,cream,1,'固定项十')
      a.rod(g.point(0,0),g.point(y,c),.035,green,2,'原点到观测点的斜率')
      g.mark(y,c,2)
      result(a,'C / Y ≈ '+rate+'%    ΔC / ΔY = 80%')
    }}
  }),
  adjust('不透支有门槛 · 斜率小于一就够吗',['收入',20,100,40],['两条线','交点','检验'],y=>{
    const gap=roundTrig(y-spending(y))
    return {steps:['蓝线表示收入本身，金线表示基本消费十加收入的八成。消费不超过收入，金线就不能高过蓝线。','两线相交时，剩下的两成正好等于十，收入是五十。','收入取'+y+'，'+(gap<0?'还差'+(-gap)+'，条件不成立。':gap===0?'刚好够用，投资为零。':'剩余'+gap+'，满足不透支条件。')],
    demo:a=>{
      const g=plot(a,[-5,108,-5,108])
      g.curve(x=>x,0,100,0,sky,'收入')
      g.curve(spending,0,100,0,gold,'消费')
      g.mark(50,50,1,cream)
      g.trace(spending,50,y,1)
      if(gap)a.rod(g.point(y,y),g.point(y,spending(y)),.057,gap<0?red:green,2,'收支差')
      a.ring(g.X(y),g.Y(y),.18,.16,gap<0?red:green,2,'收入 '+y)
      result(a,'Y − C = '+gap+'    Y ≥ 50 才不透支')
    }}
  }),
  adjust('基本消费变化 · 最低收入跟着变多少',['基本消费',1,18,9],['预留','反推','检验'],n=>({
    steps:['把收入平均分成五份，四份用于随收入变化的消费。','剩下的一份至少要容纳基本消费'+n+'，所以收入至少为'+5*n+'。','调大固定项，临界收入也会升高。每多一个单位基本消费，门槛提高五个单位。'],
    demo:a=>{
      const w=.082*n
      for(const i of range(5)){
        const x=(i-2)*w
        a.box(x,1.42,0,w*.96,.43,.54,i<4?sky:gold,0,'五分之一')
        a.move(a.ball(x,1.42,.43,.091,cream,1,'每份 '+n),1,[x,.25,.52])
      }
      segment(a,-2.5*w,2.5*w,-.72,2,green,'五份相加')
      result(a,'Y ≥ 5 × '+n+' = '+5*n)
    }
  })),
  adjust('两次记录 · 反求消费直线的参数',['收入增加十时消费增加量',2,9,8],['观测','斜率','截距'],n=>{
    const b=50-5*n
    return {steps:['用模拟记录。收入五十时消费五十，收入六十时消费'+(50+n)+'。','收入多十，消费多'+n+'，所以斜率是'+n/10+'。','从第一笔消费中扣掉随收入变化的'+5*n+'，得到固定项'+b+'。回代第二个点也相符。'],
    demo:a=>{
      const g=plot(a,[-4,72,-4,70]),f=(x:number)=>b+x*n/10
      for(const x of [50,60])g.mark(x,f(x),0,cream)
      a.rod(g.point(50,50),g.point(60,50),.043,sky,1,'横向增加十')
      a.rod(g.point(60,50),g.point(60,50+n),.043,gold,1,'消费增量')
      g.curve(f,0,65,2,green,'拟合直线')
      g.trace(f,50,0,2)
      result(a,'C = '+b+' + '+n/10+'Y')
    }}
  }),
  adjust('由消费反推 · 哪些结果同时符合预算',['给定消费',30,80,35],['反解','回代','约束'],c=>{
    const y=(c-10)*1.25
    return {steps:['从消费'+c+'扣掉固定项十，再除以零点八，得收入'+y+'。','把收入代回原式，消费仍是'+c+'，代数计算通过。','投资是收入减消费，等于'+(y-c)+'。'+(y<c?'出现透支，不能再假设消费不超过收入。':'满足不透支约束。')],
    demo:a=>{
      const g=plot(a,[-5,85,-6,95]),f=(x:number)=>(x-10)*1.25
      g.curve(f,10,85,0,sky,'由消费反推收入')
      g.trace(f,10,c,1)
      g.curve(x=>x,10,85,2,cream,'收支相等')
      g.mark(c,y,2,y<c?red:green)
      result(a,'Y = '+y+'   I = '+(y-c))
    }}
  }),
  adjust('投资和消费反推的收入一致吗',['投资',1,20,15],['消元','补回','反查'],i=>{
    const y=5*i+50,c=y-i
    return {steps:['消去消费，五分之一的收入等于投资加十。投资是'+i+'，收入就是'+y+'。','从收入扣除投资得到消费'+c+'。','反过来用消费减十，再乘四分之五，也得到'+y+'。两条反推路径指向同一收入。'],
    demo:a=>{
      stacks(a,[y,c,(c-10)*1.25],['从投资求','消费','从消费求'],10)
      a.rod([-2.75,1.78,0],[2.75,1.78,0],.027,cream,2,'等高')
      result(a,'5I + 50 = 1.25(C − 10) = '+y)
    }}
  }),
  adjust('两种乘数为何都大于一 · 找到等高点',['比例系数的十分数分子',1,9,4],['逆消费','逆投资','比较'],n=>{
    const p=10/n,q=10/(10-n)
    return {steps:['比例系数是'+n/10+'，用消费反推收入的斜率为它的倒数，约'+roundTrig(p)+'。','另一条斜率是一减系数的倒数，约'+roundTrig(q)+'。两种分母都在零和一之间，因此倒数都大于一。',n===5?'两个分母相同，两种乘数都是二。':'分母越小倒数越大。这次'+(n<5?'消费':'投资')+'反推的斜率更大。'],
    demo:a=>{
      const g=plot(a,[-.05,1.04,-.45,10.45])
      g.curve(x=>1/x,.1,.9,0,sky,'消费反推')
      g.curve(x=>1/(1-x),.1,.9,1,gold,'投资反推')
      g.mark(.5,2,1,cream)
      g.mark(n/10,p,2,sky)
      g.mark(n/10,q,2,gold)
      a.ring(g.X(n/10),g.Y(Math.max(p,q)),.24,.2,green,2,'较大值')
      result(a,'1/a '+(n===5?'=':n<5?'>':'<')+' 1/(1−a)')
    }}
  }),
  adjust('改进消费模型 · 一条直线够用吗',['新观测收入',105,150,140],['旧预测','补测','修正'],y=>({
    steps:['原模型按收入的八成加十估算。收入为'+y+'时预测消费'+roundTrig(spending(y))+'。','假设另测得消费'+roundTrig(revised(y))+'，原模型偏高'+roundTrig(spending(y)-revised(y))+'个单位。','试让收入超过一百的部分只取六成。两段在一百处相接。这能解释新点，还要用其他独立记录验证。'],
    demo:a=>{
      const g=plot(a,[-8,160,-10,140])
      g.curve(spending,0,150,0,sky,'原直线')
      g.mark(y,revised(y),1,gold)
      a.rod(g.point(y,spending(y)),g.point(y,revised(y)),.056,red,1,'预测误差')
      g.curve(revised,100,150,2,green,'调整后的斜率')
      g.trace(revised,100,y,2)
      result(a,'Y > 100 时 C = 90 + 0.6(Y − 100)')
    }
  })),
]
