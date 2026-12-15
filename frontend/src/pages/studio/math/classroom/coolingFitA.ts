import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

import { observations,ratios } from './chapterTeaA.ts'

const {log,abs}=Math
const average=(values:number[])=>values.reduce((s,v)=>s+v,0)/values.length
const fromStart=ratios.map((_,i)=>((observations[i+1]-25)/60)**(1/(i+1)))
const fitted=[.9227,average(fromStart),fromStart[4]]
const predict=(t:number,b=.9227)=>25+60*b**t
function columns(a:Stage,values:number[],n:number,v:number){
  const y=(u:number)=>-1.34+65*(u-.89)
  for(const [i,q] of values.entries()){
    const x=1.48*(i-2),h=y(q)+1.34,c=i<n?sky:cream
    a.box(x,-1.34+h/2,0,.66,h,.45,c,0,'第'+(i+1)+'项 '+roundTrig(q,6))
    if(i<n)a.move(a.ball(x,y(q),.32,.126,gold,1,'平均位置'),1,[x,y(v)],.36)
  }
  a.rod([-3.87,y(v),.22],[3.87,y(v),.22],.034,green,2,'平均倍率 '+roundTrig(v,6))
  a.label('基线 0.89',[-2.96,-1.69],0,.31)
}
function cup(a:Stage,t:number){
  const g=a.group(-2.28,.06,0,0,'杯内水温变化，水量固定')
  g.rotation.x=.28
  g.add(a.drum(0,-.17,0,1,1.8,cream),a.drum(0,.74,0,.92,.048,wood))
  const rim=a.ring(0,.78,0,.98,cream,0,'杯口',.063)
  rim.rotation.x=pi/2
  g.add(rim,a.ring(1,-.09,0,.59,cream,0,'杯柄',.108))
  for(const i of range(4)){
    const x=(i-1.5)*.31
    const steam=a.ball(x,1,0,.096,cream,0,'水汽示意')
    g.add(steam)
    a.animate(1,u=>{
      const h=(u+i/4)%1
      steam.position.set(x+.094*Math.sin(pi*h),.85+1.2*h,.15)
      steam.scale.setScalar((1-h)*(.9227**(u*t)))
    })
  }
  const y=(v:number)=>-1.24+.047*(v-20)
  a.rod([.35,-1.57,0],[.35,2.06,0],.109,cream,0,'温度计')
  const col=a.box(.35,0,.127,.129,1,.092,red,1,'温度读数')
  a.animate(1,u=>{
    const h=y(predict(u*t))+1.57
    col.position.y=-1.57+h/2;col.scale.y=h
  })
  for(const v of [25,60,85]){
    a.rod([.54,y(v),0],[.87,y(v),0],.022,gold,0,'刻度 '+v)
    a.label(v+'°C',[1.44,y(v)],0,.39)
  }
  a.rod([2.51,y(25),0],[2.51,y(predict(t)),0],.059,green,2,'与室温的差')
  a.ball(2.51,y(predict(t)),.16,.123,gold,2,'当前温度')
  result(a,t+' min    '+roundTrig(predict(t),2)+' ℃')
}
export const coolingFitA:Entry[]=[
  adjust('零点九二二七怎么来 · 先舍入还是最后舍入',['各段先保留几位小数',2,6,4],['原始比值','舍入','复现'],n=>{
    const v=ratios.map(ratio=>roundTrig(ratio,n)),mean=average(v)
    return {steps:['六次读数得到五个温差比。保留内部精度再求平均，约为'+roundTrig(average(ratios),6)+'。','若每个比先保留'+n+'位小数，平均约为'+roundTrig(mean,7)+'。','课本表格先取四位小数，均值为零点九二二六六，再保留四位得到零点九二二七。'],demo:a=>{
      columns(a,v,5,mean)
      segment(a,.18,.18+.79*(n-1),-1.69,2,gold,'保留位数示意')
      result(a,'平均 '+roundTrig(mean,7)+' → '+mean.toFixed(4))
    }}
  }),
  adjust('从同一起点估算 · 每条记录各给一个倍率',['用前几个非零时刻',1,5,5],['温差','还原单步','平均'],n=>{
    const mean=average(fromStart.slice(0,n))
    return {steps:['各次温差都跟初始的六十度比较。第几分钟就开几次方，得到每分钟保留倍率。','第'+n+'个倍率约为'+roundTrig(fromStart[n-1],6)+'。右侧浅色柱暂不计入。','前'+n+'项平均约为'+roundTrig(mean,6)+'。这种算法反复使用起点数据，和只比较相邻两次的方法权重不同。'],demo:a=>{
      columns(a,fromStart,n,mean);result(a,'平均倍率 ≈ '+roundTrig(mean,6))
    }}
  }),
  adjust('相邻温差比连乘 · 中间读数为何相消',['经过的整分钟数',1,5,5],['连乘','抵消','开方'],n=>{
    const p=ratios.slice(0,n).reduce((s,v)=>s*v,1)
    return {steps:['把前'+n+'段的温差比相乘，每个分子是本次温差，分母是上次温差。','中间项上下相消，只剩末次温差除以最初的六十度，约为'+roundTrig(p,6)+'。','要用一个固定倍率复现首尾两点，开相应次数的方，得到几何平均约'+roundTrig(p**(1/n),6)+'。'],demo:a=>{
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.52
        a.rod([x-.64,.24,0],[x+.64,.24,0],.02,cream,0,'温差比')
        for(const [j,d] of [[i,-1],[i+1,1]]){
          const y=.24+d*.69
          a.box(x,y,0,(observations[j]-25)/52,.25,.19,j===0||j===n?gold:sky,0,'温差 '+roundTrig(observations[j]-25))
          if(j>0&&j<n)a.rod([x-.36,y-.27,.16],[x+.36,y+.27,.16],.033,red,1,'分子分母抵消')
        }
        a.move(a.ball(x,-.45,.18,.082,green,1,'下一次读数'),1,[x,.93])
      }
      segment(a,-3.4,-3.4+6.8*p,-1.45,2,green,'连乘结果')
      result(a,'a^'+n+' ≈ '+roundTrig(p,6))
    }}
  }),
  adjust('三种倍率代回 · 达到同一温度的时间相差多少',['估计方法编号',1,3,2],['方法','求交','检验'],n=>{
    const b=fitted[n-1],t=log(35/60)/log(b)
    return {steps:[['使用表格的逐段平均。','使用各次相对起点估算的倍率平均。','只根据首尾两点取几何平均。'][n-1]+'倍率约为'+roundTrig(b,6)+'。','温差从六十降到三十五，反解时间约为'+roundTrig(t,4)+'分钟。','三条曲线都通过起点，预测却有差异。可在第六、七分钟追加观测，比较实际偏差。'],demo:a=>{
      const g=plot(a,[0,9,-10,28])
      for(const [i,v] of fitted.entries())g.curve(x=>predict(x,v)-60,0,9,0,n===i+1?gold:sky,'相对六十度的温差')
      g.trace(x=>predict(x,b)-60,0,t)
      a.ring(g.X(t),g.Y(0),.18,.185,green,2,'过零时刻')
      result(a,'t ≈ '+roundTrig(t,4)+' min')
    }}
  }),
  adjust('杯中温度与室温之差 · 刻度何时经过目标线',['经过分钟数',0,18,7],['温度计','降温','比较'],n=>({
    steps:['用教材的示例数据，起点八十五度，室温二十五度，目标线在60度。模型按温差缩小。','第'+n+'分钟，预测水温约为'+roundTrig(predict(n),2)+'度，绿色线段表示与室温的差。','该读数'+(predict(n)>60?'高于':'低于')+'目标线。模型连续变化，但按整分钟观察，首次不高于目标是在第七分钟。'],
    demo:a=>cup(a,n)
  })),
  adjust('留出最后一次读数 · 检查模型预测',['用前几段估算',1,5,4],['训练范围','预测','样本边界'],n=>{
    const b=average(ratios.slice(0,n)),v=predict(5,b)
    return {steps:['取前'+n+'个相邻温差比求平均，倍率约为'+roundTrig(b,6)+'。','预测第五分钟约为'+roundTrig(v,3)+'度，对照记录65.1度，绝对误差约为'+roundTrig(abs(v-65.1),3)+'度。',n===5?'第五分钟的数据也参与了估计，这次只能说明样本内偏差。':'第五分钟没有参与估计，可以用于检验，但单个点不足以判断稳定性。'],demo:a=>{
      const g=plot(a,[0,5.4,0,29]),h=(x:number)=>predict(x,b)-58
      for(let i=0;i<=n;i++)g.mark(i,observations[i]-58,0,sky)
      g.curve(h,0,5,1,gold,'高于五十八度的部分');g.trace(h,0,5)
      g.mark(5,7.1,2,red);a.rod(g.point(5,h(5)),g.point(5,7.1),.054,green,2,'预测误差')
      result(a,'第 5 分钟    '+roundTrig(v,3)+' ℃')
    }}
  }),
  adjust('短期直线能一直用下去吗 · 与室温作比较',['外推到第几分钟',5,25,16],['平均降幅','延长','范围'],n=>{
    const line=(x:number)=>60-3.98*x
    return {steps:['前五分钟共降十九点九度。按每分钟降三点九八度作直线，纵轴减去室温25度。','第'+n+'分钟，直线预测约'+roundTrig(line(n)+25,2)+'度，指数模型约'+roundTrig(predict(n),2)+'度。','直线最终穿过室温线。按题设没有额外制冷，长期外推不合理。'],demo:a=>{
      const g=plot(a,[0,25,-41,64])
      g.curve(line,0,25,0,sky)
      g.curve(x=>predict(x)-25,0,25,1,gold);g.trace(line,0,n)
      a.rod(g.point(n,line(n)),g.point(n,predict(n)-25),.056,green,2,'模型差异')
      result(a,'直线  T − 25 = 60 − 3.98t')
    }}
  }),
  adjust('测室温偏一度 · 同一批读数的比值会变吗',['假设室温读数偏差，度',-3,3,1],['固定水温','重算温差','影响'],n=>{
    const u=ratios.map((_,i)=>(observations[i+1]-25-n)/(observations[i]-25-n))
    return {steps:['保留六次水温读数，只把室温记录改为'+(25+n)+'度。','首个温差变为'+(60-n)+'度，第二个为'+roundTrig(54.19-n,2)+'度，二者比值约为'+roundTrig(u[0],5)+'。','五段平均倍率约为'+roundTrig(average(u),6)+'。同一个读数偏差会传到多段，所以应核对室温记录。'],demo:a=>{
      for(const [i,v] of u.entries()){
        const x=(i-2)*1.41,y=(q:number)=>-1.48+50*(q-.88)
        a.ball(x,y(ratios[i]),.16,.13,sky,0,'原比值')
        a.move(a.ball(x,y(ratios[i]),.23,.096,gold,1,'重算值'),1,[x+.34,y(v)],.24)
      }
      segment(a,-3.52,3.52,-1.48+50*(average(u)-.88),2,green,'平均比值')
      result(a,'室温 '+(25+n)+' ℃    平均 '+roundTrig(average(u),6))
    }}
  }),
  adjust('选题中的测量位置 · 表面与中心能互相替代吗',['模拟观测序号',1,5,3],['分层','两处记录','选择指标'],n=>({
    steps:['用一块自编的冷材料模拟回温，红点放在外层，金点放在中心。样本只说明测点差异。','第'+n+'次读数，外层示意值为'+(2*n+2)+'，中心为'+(n-1)+'。两个位置的变化速度不同。','若问题关心内部变化，只观察表面就不够。报告应记下材料尺寸、测点位置和每次读数。'],
    demo:a=>{
      const g=a.group(-1.76,.04,0,0,'分层样本')
      g.rotation.set(.32,-.49,.08)
      for(const d of [-1,1]){
        const b=a.box(0,d*.64,0,2.44,1.22,2.38,sky,0,'外层')
        g.add(b);a.move(b,1,[0,d*1.32,0])
      }
      const p=a.ball(0,1.3,0,.135,red,0,'外部测点')
      g.add(p,a.ball(0,0,0,.13,gold,1,'中心测点'));a.move(p,1,[0,1.98,0])
      for(const i of range(n)){
        const x=1+i*.62
        a.box(x,-1.4+.12*(2*i+4),0,.21,.24*(2*i+4),.25,red,2,'外层')
        a.box(x+.23,-1.4+.12*i,0,.21,.24*i,.25,gold,2,'中心')
      }
      result(a,'第 '+n+' 次    差 '+(n+3))
    }
  })),
  adjust('小组复测记录 · 同一时刻怎样对齐数据',['复测的分钟数',1,5,2],['对齐','作差','评价'],n=>{
    const delta=[.5,-.2,.3,-.4,.1],v=observations[n]
    return {steps:['甲组参考教材记录，乙组为演示另拟一组复测值，两组都从零分钟开始。','第'+n+'分钟读数分别为'+v+'与'+roundTrig(v+delta[n-1],2)+'，乙减甲的差值是'+delta[n-1]+'。','把五个差值画在零线两侧。报告要保留偏差方向、单位和测量条件，才能复查差异来源。'],demo:a=>{
      const g=plot(a,[0,6,-.68,.68])
      for(const [i,d] of delta.entries()){
        g.mark(i+1,0,0,cream)
        a.move(a.ball(g.X(i+1),g.Y(0),.18,.113,i===n-1?gold:sky,1,'乙减甲'),1,[g.X(i+1),g.Y(d)])
        a.rod(g.point(i+1,0),g.point(i+1,d),.03,d>0?green:red,2,'带符号差值')
      }
      a.ring(g.X(n),g.Y(delta[n-1]),.2,.18,gold,2,'当前记录')
      result(a,'ΔT = '+delta[n-1]+' ℃')
    }}
  })
]
