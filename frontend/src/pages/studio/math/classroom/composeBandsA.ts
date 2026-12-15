import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

import { caps, rates, offsets, due } from './stepModelA.ts'

// 仅复现教材例题里的分段函数。单位为元，分界属于前一段。
const low=[0,...caps.slice(0,-1)]
const input=(t:number)=>(t+70160)*5/4
const f=(x:number)=>due(Math.max(0,.8*x-70160))
const slope=(i:number)=>rates[i]*.008
const intercept=(i:number)=>rates[i]*701.6+offsets[i]
function overview(a:Stage,j:number){
  const g=plot(a,[0,1500000,0,340000])
  g.curve(()=>0,0,input(0),0,cream,'零值段')
  for(const [i,t] of low.entries()){
    const start=input(t),stop=Math.min(1500000,input(caps[i]))
    g.curve(f,start,stop,0,i===j?gold:i%2?sky:green,'第'+(i+1)+'档')
  }
  return g
}
export const composeBandsA:Entry[]=[
  adjust('从余额轴搬到收入轴 · 七档的起点在哪里',['档位',1,7,3],['余额','反解','落点'],n=>{
    const j=n-1,t=low[j],x=input(t)
    return {steps:['按书中模型，正余额等于收入的八成减七万零一百六十。第'+n+'档从余额超过'+t+'元开始。','反过来，加回固定扣除，再除以零点八，得到收入分界'+x+'元。','收入恰好在分界时仍按前段计算，右移才进入所选档。'],demo:a=>{
      const X=(v:number)=>-3.8+v/200000
      for(const [i,w] of low.entries()){
        a.ball(X(w),1.18,.17,.087,sky,0,'余额分界 '+w)
        a.move(a.ball(X(w),1.18,.19,j===i?.141:.084,j===i?gold:green,1,'收入分界 '+input(w)),1,[X(input(w)),-.71],.31)
      }
      for(const y of [1.18,-.71])a.rod([-4,y,0],[3.8,y,0],.022,cream,0,'金额轴')
      a.rod([X(t),1.18,0],[X(x),-.71,0],.045,gold,2,'对应的一对分界')
      a.label(String(t),[X(t),1.64],0,.43);a.label(String(x),[X(x),-1.22],2,.43)
      result(a,'x = (t + 70160) / 0.8')
    }}
  }),
  adjust('把两层一次式合并 · 新斜率和常数项',['段号',1,7,7],['代入','分配','区间'],n=>{
    const j=n-1,x=input(low[j]),endX=Math.min(input(caps[j]),1500000),b=roundTrig(intercept(j),1)
    return {steps:['按教材例题，第'+n+'档把余额乘百分之'+rates[j]+'，再减'+offsets[j]+'。把余额换成收入的八成减七万零一百六十。','先乘再减，新斜率为'+roundTrig(slope(j))+'，常数项为负'+b+'。','只在收入大于'+x+(n===7?'的部分使用，图上只展示其中一段。':'且不超过'+endX+'元时使用。')],demo:a=>{
      const g=overview(a,j)
      g.trace(f,x,endX)
      a.rod(g.point(x,f(x)),g.point(endX,f(x)),.03,cream,2,'输入的变化')
      a.rod(g.point(endX,f(x)),g.point(endX,f(endX)),.038,red,2,'输出的变化')
      a.ring(g.X(endX),g.Y(f(endX)),.19,.156,red,2,'选段终点或视窗截点')
      result(a,'y = '+roundTrig(slope(j))+'x − '+b)
    }}
  }),
  adjust('代回两边的式子 · 同一个接点归哪边',['分界编号',1,6,2],['找端点','核算','归属'],n=>{
    const t=caps[n-1],x=input(t),v=due(t)
    return {steps:['沿用教材模型。选收入'+x+'元，对应余额'+t+'元。','分别代入第'+n+'档和下一档的延长式，结果都是'+v+'元。','相等保证图象接上，等号按题设归在前段。图中纵向表示与接点的差，横向表示收入的变化。'],demo:a=>{
      const g=plot(a,[-200,200,-80,80]),h=(d:number)=>f(x+d)-v
      g.curve(h,-200,0,0,sky);g.trace(h,-200,0,0)
      g.curve(h,0,200,1,gold);g.trace(h,200,0)
      g.mark(0,0,2,green);a.ring(g.X(0),g.Y(0),.15,.195,green,2,'接点归前段')
      result(a,x+' → '+t+' → '+v)
    }}
  }),
  adjust('分界两侧各增加一百元 · 增量为什么会变',['分界编号',1,6,5],['左侧','右侧','对比'],n=>{
    const left=roundTrig(slope(n-1)*100),right=roundTrig(slope(n)*100)
    return {steps:['按教材条件，收入到达第'+n+'档末端前的一百元，余额只增加八十元。按百分之'+rates[n-1]+'计算，函数值增加'+left+'。','跨过接点再增加一百元，按百分之'+rates[n]+'计算，函数值增加'+right+'。','两次输入增量相同，输出增量却不同。这是折线斜率的改变。'],demo:a=>{
      for(const [i,v] of [left,right].entries()){
        const x=i?1.56:-1.56,h=v*.087
        a.box(x,-1.42,0,1.76,.1,1,cream,0,'一百元输入')
        const bar=a.box(x,-1.42,.13,.87,h,.59,i?gold:sky,i,'增加 '+v)
        a.animate(i,t=>{bar.scale.y=t;bar.position.y=-1.42+t*h/2})
        a.label(String(v),[x,h-1.1,.22],i,.42)
      }
      a.rod([0,-1.42+.087*left,0],[0,-1.42+.087*right,0],.079,green,2,'差额')
      result(a,'Δ₁ = '+left+'    Δ₂ = '+right)
    }}
  }),
  adjust('整段累计和速算式 · 两种算法能对齐吗',['最后落入的档位',1,7,4],['分摊','累加','核对'],n=>{
    const j=n-1,t=low[j]+18000,v=due(t),parts=range(n).map(i=>(Math.min(t,caps[i])-low[i])*rates[i]/100)
    return {steps:['按课本的分段模型，取余额'+t+'元，落在第'+n+'档，超过这一档的下界一万八千元。','前面各段只算各自的长度乘本段比例，末段贡献'+parts[j]+'元。','累计为'+v+'元，恰好等于全部余额乘百分之'+rates[j]+'再减'+offsets[j]+'。'],demo:a=>{
      const X=(w:number)=>-3.65+7.3*w/t,Y=(z:number)=>-3.65+7.3*z/(v+offsets[j])
      let s=0
      for(const [i,q] of parts.entries()){
        const c=[sky,gold,green][i%3]
        segment(a,X(low[i]),X(Math.min(t,caps[i])),1.34,0,c,'余额分段')
        segment(a,Y(s),Y(s+q),.31,1,c,'本段贡献 '+q)
        s+=q
      }
      segment(a,Y(0),Y(v),-.74,2,green,'速算结果')
      if(j)segment(a,Y(v),Y(v+offsets[j]),-.74,2,red,'减去的部分')
      a.rod([Y(v),.66,.1],[Y(v),-1.13,.1],.032,cream,2,'两种算法的共同结果')
      result(a,t+' × '+rates[j]+'% − '+offsets[j]+' = '+v)
    }}
  }),
  adjust('两次收入之间 · 不能把全部增量乘末段斜率',['相对原收入增加几份，每份三万六',0,4,1],['起点','切开','合计'],n=>{
    const x=117600+36000*n,v=roundTrig(f(x),2)
    return {steps:['按课本扣除条件，初始收入十一万七千六百元，模型输出七百一十七点六元。','输入改为'+x+'元。'+(n?'先把增加的金额在十三万二千七百处分开，前一部分乘零点零二四，后一部分乘零点零八。':'没有增量，仍在第一档。'),'输出为'+v+'元，增量是'+roundTrig(v-717.6,2)+'元。只用末档斜率乘跨档增量会高估。'],demo:a=>{
      const g=plot(a,[0,265000,0,12000])
      g.curve(f,0,87700,0,cream);g.curve(f,87700,132700,0,sky);g.curve(f,132700,265000,0,green)
      g.mark(117600,717.6,0,cream);g.trace(f,117600,x)
      a.rod(g.point(132700,0),g.point(132700,12000),.02,gold,1,'费用分界')
      g.mark(x,v,2,red);a.ring(g.X(x),g.Y(v),.14,.18,gold,2,'模型结果')
      result(a,'y = '+v+'    Δy = '+roundTrig(v-717.6,2))
    }}
  })
]
