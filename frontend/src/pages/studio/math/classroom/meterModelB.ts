import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi,navy,wood } from './stage.ts'
import { plot } from './functions.ts'
import { bill,revenue } from './modelLabB.ts'
import { roundTrig } from './unitPointA.ts'

// 采用教材的历史价格。三个等截面积的立筒，水高按各档用量同比缩放。
function meter(a:Stage,q:number){
  const h=(v:number)=>v*.0138
  for(const [i,[start,cap,c]] of [[0,220,sky],[220,80,green],[300,100,gold]].entries()){
    const x=(i-1)*2.65,base=-1.11,v=Math.max(0,Math.min(cap,q-start))
    const tank=a.group(x,base,0,0,'第 '+(i+1)+' 档，示意刻度 '+cap)
    tank.rotation.x=.18
    tank.add(a.drum(0,-.07,0,.84,.16,navy))
    for(const d of [-1,1])tank.add(a.rod([d*.75,0,0],[d*.75,h(cap),0],.022,cream))
    const rim=a.ring(0,h(cap),0,.75,cream,0,'分层刻度',.032)
    rim.rotation.x=pi/2;tank.add(rim)
    if(v){
      const column=a.drum(0,0,0,.73,h(v),c,0,'本档 '+v+' 立方米')
      tank.add(column)
      a.animate(1,t=>{
        const u=Math.max(0,Math.min(1,(q*t-start)/v))
        column.position.y=h(v)*u/2;column.scale.y=u;column.visible=u>0
      })
    }
    a.label(v+' m³',[x,-1.58],1,.42)
    const cost=bill(start+v)-bill(start)
    if(cost>0)segment(a,x-.92,x-.92+1.84*cost/759,base-.17,2,c,'本档 '+roundTrig(cost,2)+' 元')
  }
}
export const meterModelB:Entry[]=[
  adjust('首档水量 · 在二百二十处换价吗',['历史例题用量（立方米）',200,220,220],['读表','首档','边界'],q=>({
    steps:['只用课本的历史例题，第一档每立方米三点四五元，包含二百二十这个端点。','用量为'+q+'立方米，费用为'+bill(q)+'元。','第一筒装满恰好是759元。超过它以后，才有水量按第二档计价。'],
    demo:a=>{
      meter(a,q)
      a.ring(-2.65,-1.11+q*.0138,0,.74,gold,2,'当前水位',.042).rotation.x=pi/2
      result(a,'3.45 × '+q+' = '+bill(q)+' 元')
    }
  })),
  adjust('第二段水费 · 为什么要减三百多元',['用量（立方米）',220,300,260],['首段累计','超出部分','化简'],q=>({
    steps:['沿用教材历史数据。前二百二十立方米共七百五十九元。','用量'+q+'立方米，新增'+(q-220)+'立方米，每立方米四点八三元，新增费用'+roundTrig(bill(q)-759,2)+'元。','如果先按四点八三乘全部水量，首档就多算了303.6元，减去它才是正确费用。'],
    demo:a=>{
      const g=plot(a,[0,325,0,1550])
      g.curve(bill,0,220)
      g.curve(x=>4.83*x,0,310,1,red,'错误的全量计费')
      g.curve(bill,220,300,1,green,'分档')
      a.rod(g.point(q,4.83*q),g.point(q,bill(q)),.054,gold,2,'多出的 303.6 元')
      a.move(a.ball(g.X(q),g.Y(4.83*q),.19,.115,gold,2,'回到应计金额'),2,g.point(q,bill(q)))
      result(a,'4.83 × '+q+' − 303.6 = '+bill(q)+' 元')
    }
  })),
  adjust('越过三百 · 第三段截距从哪来',['用量（立方米）',300,400,320],['两档合计','新增','化简'],q=>({
    steps:['按历史例题，三百立方米的费用是七百五十九元，再加八十乘四点八三，合计一千一百四十五点四元。','用量为'+q+'，第三档新增'+(q-300)+'立方米，每立方米五点八三元。','展开得到五点八三乘用量再减603.6元。代入三百，和前一段刚好衔接。'],
    demo:a=>{
      meter(a,q)
      a.move(a.ball(0,1.48,.08,.131,gold,2,'第三档新增量'),2,[2.65,-1.11+(q-300)*.0138,.18],.37)
      result(a,'5.83 × '+q+' − 603.6 = '+bill(q)+' 元')
    }
  })),
  adjust('历史账单核对 · 两百六十立方米分几档',['年用量（立方米）',240,280,260],['拆开','相加','核对'],q=>({
    steps:['教材用二零一五年一户家庭的年用水量举例。原题为二百六十立方米。','改到'+q+'立方米，第一档二百二十，第二档'+(q-220)+'，费用相加为'+bill(q)+'元。','原题第二档只有四十立方米，费用一百九十三点二元。加首档后正好是952.2元。'],
    demo:a=>{
      meter(a,q)
      const seal=a.ring(2.65,1.14,.1,.48,q===260?green:gold,2,'对照原题')
      a.label(q===260?'相符':'变式',[2.65,1.14,.17],2,.31)
      a.animate(2,t=>{seal.rotation.y=(1-t)*pi/2})
      result(a,'759 + '+roundTrig(bill(q)-759,2)+' = '+bill(q)+' 元')
    }
  })),
  adjust('两年记录之间 · 年份怎样变成输入',['距一九七八年几年',0,39,39],['时间原点','年增量','估计'],n=>{
    const amount=roundTrig(1.7+.16*n,2)
    return {steps:['教材给出城镇常住人口的两个历史近似数，一九七八年一点七亿，二零一三年七点三亿。相隔三十五年。','假设每年增加量相同，五点六亿除以三十五得到零点一六亿。输入取零到三十九的整数。','第'+n+'年是'+(1978+n)+'年，线性估计值为'+amount+'亿。模型估计不能作为实际统计数。'],demo:a=>{
      const g=plot(a,[-2,41,-1,9])
      for(const i of [0,35])g.mark(i,1.7+.16*i,0,gold)
      const pin=a.ball(g.X(0),g.Y(1.7),.2,.123,green,1,'逐年移动')
      a.animate(1,t=>{const i=Math.round(n*t);pin.position.set(g.X(i),g.Y(1.7+.16*i),.2)})
      for(const i of range(40))a.ball(g.X(i),g.Y(1.7+.16*i),0,.049,i>35?red:sky,1,'第 '+i+' 年')
      g.project(n,amount,2,cream);g.mark(n,amount,2,gold)
      result(a,(1978+n)+' 年   模型估计 '+amount+' 亿')
    }}
  }),
  adjust('两端数据相同 · 估计结果一定相同吗',['距一九七八年几年',0,39,39],['等差','等比','比较'],n=>{
    const f=(x:number)=>1.7+.16*x,h=(x:number)=>1.7*(7.3/1.7)**(x/35)
    return {steps:['用课本的两个近似数，第一种假设是每年增加相同人数。','另一种假设是每年乘同一个增长倍数。三十五次相乘的总倍数应为七点三除以一点七。','第'+n+'年，两种模型分别约为'+roundTrig(f(n),2)+'亿和'+roundTrig(h(n),2)+'亿。仅靠两条记录，不能证明哪种假设更准。'],demo:a=>{
      const g=plot(a,[-2,41,-.8,9])
      g.curve(f,0,39);g.curve(h,0,39,1,green,'等比假设')
      for(const i of [0,35])g.mark(i,f(i),1,cream)
      g.trace(f,0,n,2,gold);g.trace(h,0,n,2,red)
      result(a,'等差 '+roundTrig(f(n),2)+' 亿    等比 '+roundTrig(h(n),2)+' 亿')
    }}
  }),
  adjust('房价试算表 · 七次报价怎样比',['提价次数',0,6,3],['报价','数量','日收入'],n=>({
    steps:['从每间两百元开始，每加二十元，预计少租十间，比较表中的七个选择。','提价'+n+'次，单价'+(200+20*n)+'元，预计租出'+(160-10*n)+'间，收入'+revenue(n)+'元。','提价三次，房价二百六十元，得到表中最高收入33800元。图上柱高只表示超过三万元的部分。'],
    demo:a=>{
      for(const i of range(7)){
        const x=(i-3)*1.1,h=(revenue(i)-30000)/1230
        a.label(String(200+20*i),[x,-1.62],0,.37)
        const bar=a.box(x,-1.19,-.1,.72,h,.65,i===n?gold:sky,0,'预计 '+revenue(i)+' 元')
        a.animate(1,t=>{bar.position.y=-1.19+h*t/2;bar.scale.y=t})
        if(i===n)a.move(a.ball(x,-1.19,.35,.146,green,2,'选择报价'),2,[x,-1.19+h,.35])
      }
      a.box(0,-1.24,0,7.67,.1,.83,wood,0,'基线为三万元')
      result(a,'基线 30000 元    收入 '+revenue(n)+' 元')
    }
  })),
  adjust('再涨二十元 · 补得上十间空房吗',['已经提价几次',0,6,3],['空房损失','新增收入','净变化'],n=>{
    const loss=10*(200+20*n),gain=20*(150-10*n)
    return {steps:['从第'+n+'次提价的报价出发，再提价二十元。少租十间，按原价少收'+loss+'元。','余下的'+(150-10*n)+'间每间多收二十元，共多收'+gain+'元。','两项相抵，总收入'+(gain>loss?'增加':'减少')+Math.abs(gain-loss)+'元。提价三次后再涨，总收入开始下降。'],demo:a=>{
      for(const [i,v] of [loss,gain].entries()){
        const x=i?1.68:-1.68,h=v/1050
        const bar=a.box(x,-1.17,0,1.46,h,.71,i?green:red,i,i?'多收':'少收')
        a.animate(i,t=>{bar.scale.y=t;bar.position.y=-1.17+h*t/2})
        a.label(String(v),[x,h-.84],i,.39)
      }
      a.rod([0,-1.17+loss/1050,.14],[0,-1.17+gain/1050,.14],.069,gold,2,'差额')
      result(a,gain+' − '+loss+' = '+(gain-loss)+' 元')
    }}
  }),
  adjust('对称的两档房价 · 日收入为何相同',['离最佳提价次数的距离',1,3,2],['配方','对称','整数'],n=>({
    steps:['日收入等于三万三千八百减二百乘提价次数与三的差的平方。','比较提价'+(3-n)+'次和'+(3+n)+'次，两者离三同样远，收入相同，都是'+revenue(3+n)+'元。','距离每增加一格，损失随距离的平方变化。三次是可取的整数，所以确能取得峰值。'],
    demo:a=>{
      a.box(0,-1.25,0,7.6,.12,1,navy,0,'基线三万一千元')
      for(const i of range(7)){
        const h=(revenue(i)-31000)/900,x=i-3
        a.box(x,-1.18+h/2,0,.52,h,.61,i===3?gold:sky,0,'收入 '+revenue(i))
      }
      const y=-1.18+(revenue(3+n)-31000)/900
      for(const d of [-1,1])a.move(a.ball(0,1.96,.35,.126,green,1,'同高'),1,[n*d,y,.35],.31)
      a.rod([-n,y,.35],[n,y,.35],.042,cream,2,'等收入')
      result(a,(260-20*n)+' 元 与 '+(260+20*n)+' 元   同收 '+revenue(3+n)+' 元')
    }
  }))
]
