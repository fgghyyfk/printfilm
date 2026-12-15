import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const projectReportA:Entry[]=[
  adjust('换一个室温再试 · 哪些条件保持不变',['假设室温',15,35,25],['方案','估计','复测'],n=>{
    const f=(t:number)=>n+(85-n)*.9227**t,time=Math.log((60-n)/(85-n))/Math.log(.9227)
    return {steps:['研究不同室温的影响。设初始温度八十五度，目标六十度，当前室温'+n+'度。固定容器、水量和测量间隔。','暂时沿用课本示例的温差倍率，估计降到目标需'+time.toFixed(2)+'分钟。','这是待检验的预测。新环境下要重新记录温差比，若偏差持续同向，再重新估计倍率。'],demo:a=>{
      const g=plot(a,[0,20,0,90])
      g.curve(()=>n,0,20,0,sky,'室温')
      g.curve(()=>60,0,20,0,cream,'目标六十度')
      g.curve(f,0,20,1,gold,'假设模型');g.trace(f,0,time)
      for(const i of range(10))a.ring(g.X(i*2),g.Y(f(i*2)),.14,.112,green,2,'待验证的预测值',.032)
      result(a,'待验证    '+n+' ℃    '+time.toFixed(2)+' min')
    }}
  }),
  adjust('阅读时间怎么估 · 先把固定开销分开',['阅读页数',5,30,18],['抽样','分离','留验'],n=>{
    const f=(x:number)=>3+2*x
    return {steps:['用自拟数据做开题示范。读五页共十三分钟，读十页共二十三分钟。假定准备时间一样。','多读五页用十分钟，平均每页两分钟。扣回阅读时间，准备阶段约三分钟。','预测读'+n+'页约用'+f(n)+'分钟。另找难度相近的篇章计时，检验每页两分钟的假设。'],demo:a=>{
      const g=plot(a,[0,30,0,65])
      g.mark(5,13,0);g.mark(10,23,0)
      g.curve(f,0,30,1,sky,'固定三分钟加每页两分钟')
      g.mark(0,3,1,green)
      g.trace(f,0,n,2);g.project(n,f(n),2,green)
      result(a,'3 + 2 × '+n+' = '+f(n)+' min')
    }}
  }),
  adjust('功率和用电量 · 哪组记录支持结论',['样本序号',1,3,2],['同条件','计算','复查'],n=>{
    const w=[600,900,1200],m=[10,6,5],k=n-1
    return {steps:['三组假设数据，比较同样初始状态和相同目标下的用电量。每组记录功率和持续时间。','第'+n+'组功率'+w[k]+'瓦，持续'+m[k]+'分钟，相乘再换算，约为'+(w[k]*m[k]/60000).toFixed(3)+'千瓦时。','三个矩形的面积代表用电量。第二组样例面积最小。报告应注明这些是示例数据，实际结论要用重复观测检验。'],demo:a=>{
      for(const i of range(3)){
        const x=i*2.85-2.86,h=w[i]/420,b=m[i]*.226
        a.rod([x-b/2,-1.27,0],[x-b/2,-1.27+h,0],.035,cream,0,'功率 '+w[i])
        segment(a,x-b/2,x+b/2,-1.27,0,sky,'时间 '+m[i])
        a.box(x,-1.27+h/2,-.15,b,h,.3,i===k?gold:sky,1,'用电量 '+(w[i]*m[i]/60000))
        a.label(String(i+1),[x,-1.68],0,.38)
      }
      a.ring(0,-.16,.25,.45,green,2,'最小 0.09 千瓦时')
      result(a,'第 '+n+' 组   '+w[k]+' × '+m[k]+' / 60000 kWh')
    }}
  }),
  adjust('三到五人怎样分工 · 采样表里哪行漏了',['小组人数',3,5,4],['分工','漏项','检查'],n=>({
    steps:['把六个记录时刻分给'+n+'人。按顺序轮流负责，每个时刻都由一人登记，其他人交叉检查。','模拟漏记第三分钟。相邻记录的时间间隔变成两分钟，不能把这一段的温差比直接当成一分钟的倍率。','补查原始记录。确实没有读数时应标缺失，不能为了补齐表格把估计当成实测。'],
    demo:a=>{
      const colors=[sky,gold,green,cream,red]
      for(const i of range(n))a.actor((i-(n-1)/2)*1.42,1.46,colors[i],0,'成员 '+(i+1),.52)
      for(const k of range(6)){
        const x=(k-2.5)*1.39
        a.label(k+' 分',[x,-1.33],0,.39)
        if(k===3)a.ring(x,-.58,0,.28,red,1,'缺失记录')
        else a.move(a.ball((k%n-(n-1)/2)*1.42,.73,.24,.24,colors[k%n],1,'成员 '+(k%n+1)),1,[x,-.58])
      }
      segment(a,-.695,2.085,.14,2,red,'间隔两分钟')
      result(a,'2 min → 4 min    漏记 3 min')
    }
  })),
  ['报告里的结果和评价 · 读者能复算吗','过程 报告先交代课题、分工、研究意义与计划。以温度样本为例，附上原始数据、单位和估计倍率的方法。','结果 用曲线和散点展示模型，同时标出预测与记录之间的差，写清解决了哪个问题。','评价 请另一组独立复算第二分钟的误差。将不一致的地方、模型局限、收获和修改建议与研究结果分开记录。',a=>{
    const g=plot(a,[0,5,0,25]),f=(x:number)=>60*.9227**x-35
    const v=[85,79.19,74.75,71.19,68.19,65.1]
    v.forEach((t,i)=>g.mark(i,t-60,0,sky))
    a.label('相对 60 ℃ 的温差',[1.26,2.12],0,.4)
    g.curve(f,0,5,1,gold,'模型')
    a.rod(g.point(2,v[2]-60),g.point(2,f(2)),.064,red,2,'误差 1.33 度')
    a.ring(g.X(2),g.Y(f(2)),.22,.29,green,2,'复核点')
    result(a,'76.08 − 74.75 ≈ 1.33 ℃')
  }],
]
