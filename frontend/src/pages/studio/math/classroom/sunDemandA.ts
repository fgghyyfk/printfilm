import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { arm,arc,point,cx,cy,r } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

// 北京时间，2025 年每月 1 日、15 日，从元旦起的日数、升旗与降旗的当日分钟数。
// https://tamgw.beijing.gov.cn/sy/sjqsj/202412/t20241224_3972167.html
const dates=[
  [0,456,1020],[14,454,1034],[31,443,1054],[45,427,1070],[59,408,1086],[73,386,1101],
  [90,359,1119],[104,337,1133],[120,315,1149],[134,300,1163],[151,288,1177],[165,285,1185],
  [181,290,1187],[195,298,1182],[212,313,1168],[226,326,1151],[243,342,1126],[257,355,1104],
  [273,371,1077],[287,385,1055],[304,403,1032],[318,419,1019],[334,437,1010],[348,449,1010]
]
const clock=(v:number)=>Math.floor(Math.round(v)/60)+'时'+String(Math.round(v)%60).padStart(2,'0')+'分'
const {sin,cos}=Math
// 对除 5 月 1 日外的 23 对数据做最小二乘回归，列依次为常数、年周期与半年周期的正弦和余弦。
const fit=[
  [[368.74364,-7.37004,80.37742,0,0],[368.23826,-8.32166,80.79293,9.23777,4.62205]],
  [[1101.16914,24.60812,-81.95387,0,0],[1100.72062,23.76657,-81.60513,8.96079,2.64105]]
]
function estimate(col:number,n:number,x:number){
  const [b,u,v,p,q]=fit[col][n-1],t=2*pi*x/365
  return b+u*sin(t)+v*cos(t)+p*sin(2*t)+q*cos(2*t)
}
function fitLesson(col:number):Entry{
  const name=col?'降旗':'升旗',actual=dates[8][col+1]
  return adjust(name+'的年度曲线 · 留出五月一日',['拟合项数（年周期、另加半年周期）',1,2,1],['留出','估计','对照'],n=>{
    const f=(x:number)=>estimate(col,n,x),v=f(120)
    return {steps:['把二〇二五年五月一日留作检验。其余二十三个'+name+'时刻用距元旦的天数和当天分钟数表示。',(n===1?'用年周期的正弦、余弦与常数拟合。':'增加半年周期的一对正弦和余弦。')+'在第120天，估计时刻是'+clock(v)+'。','时刻表是'+clock(actual)+'，估计约'+(v>actual?'晚':'早')+roundTrig(Math.abs(v-actual),1)+'分钟。一天的误差不足以判断全年优劣。'],demo:a=>{
      const origin=col?1080:360,g=plot(a,[0,365,-110,130])
      for(const [i,row] of dates.entries())if(i!==8)g.mark(row[0],row[col+1]-origin,0,sky)
      g.curve(x=>f(x)-origin,0,365,1,green,'拟合值相对'+clock(origin)+'的分钟差')
      g.trace(x=>f(x)-origin,0,120)
      g.mark(120,actual-origin,2,red)
      a.ring(g.X(120),g.Y(actual-origin),.22,.17,red,2,'时刻表 '+clock(actual))
      result(a,'基准 '+clock(origin)+'    估计 '+clock(v)+'    表中 '+clock(actual))
    }}
  })
}
// Wu & Kan 2018 北京逐小时重建值，按月对同一小时求平均并换算为吉瓦时。
// https://doi.org/10.5281/zenodo.8322210  CC BY 4.0
const january=[14.433,14.254,13.876,13.643,13.520,13.618,13.806,14.856,15.802,17.014,17.637,17.939,17.851,17.697,17.604,17.511,17.709,17.937,17.901,17.847,17.916,17.750,16.967,15.712]
const july=[11.794,11.501,10.883,10.502,10.301,10.464,10.780,12.501,14.035,16.010,17.029,17.521,17.373,17.120,16.965,16.813,17.139,17.521,17.474,17.395,17.501,17.227,15.944,13.887]
function demand(a:Stage,values:number[],phase:number,selected:number){
  const y=(v:number)=>-1.28+.35*(v-10)
  for(const [i,v] of values.entries()){
    const x=-3.91+.34*i
    const bar=a.box(x,-1.42,0,.25,y(v)+1.42,.56,i===selected?gold:sky,phase,i+'时 '+v+' 吉瓦时')
    a.animate(phase,t=>{bar.position.y=-1.42+t*(y(v)+1.42)/2;bar.scale.y=t})
  }
  a.rod([-4.2,-1.28,.34],[4.2,-1.28,.34],.021,cream,phase,'基线十吉瓦时')
  for(const i of [0,6,12,18,23])a.label(i+'时',[-3.91+.34*i,-1.73],phase,.28)
  return y
}
export const sunDemandA:Entry[]=[
  adjust('天安门的升降旗时刻 · 钟面怎么变成散点',['月份',1,12,5],['样本','换算','比对'],m=>{
    const [d,u,v]=dates[2*m-2]
    return {steps:['北京二〇二五年'+m+'月一日，升旗时间为'+clock(u)+'，降旗时间为'+clock(v)+'。','小时乘六十再加分钟，分别得到'+u+'和'+v+'分钟。距元旦'+d+'天。','把每月一日和十五日放在同一坐标系中。升旗在下，降旗在上。比较两条曲线的变化方向。'],demo:a=>{
      const g=plot(a,[0,365,0,1260])
      for(const [x,p,q] of dates){g.mark(x,p,0,sky);g.mark(x,q,1,gold)}
      a.rod(g.point(d,u),g.point(d,v),.04,green,2,'同一天的时刻差')
      result(a,m+' 月 1 日    '+clock(u)+'    '+clock(v))
    }}
  }),
  adjust('同一根旗杆 · 白昼长度怎样推算',['月份',1,12,6],['日期','作差','换算'],m=>{
    const [,u,v]=dates[2*m-1],d=v-u
    return {steps:['用二〇二五年'+m+'月十五日的升降旗时刻近似表示日出和日落。','从'+clock(u)+'到'+clock(v)+'，相差'+d+'分钟。','约为'+Math.floor(d/60)+'小时'+d%60+'分钟。金色弧表示这个时段，满圈代表二十四小时。'],demo:a=>{
      const at=(w:number)=>pi/2-w*pi/720
      a.ring(cx,cy,0,r,sky,0,'二十四小时')
      for(const j of range(24))a.rod(point(at(j*60),r-.1),point(at(j*60)),.022,cream,0,'小时刻度')
      arm(a,pi/2,at(u),0,green);arm(a,at(u),at(v),1,gold);arc(a,at(u),at(v),r,1,gold)
      segment(a,1.23,1.23+2.73*d/1440,.64,2,gold,'日间')
      segment(a,1.23+2.73*d/1440,3.96,.64,2,sky,'其余时间')
      result(a,d+' min / 1440 min')
    }}
  }),
  fitLesson(0),fitLesson(1),
  adjust('五月一日的检验 · 估计能替代时刻表吗',['假设提前分钟数',0,30,10],['估计','核对','倒推'],n=>({
    steps:['只用年周期得到约五时二十四分。直接按这个数到达，已经晚了。','二〇二五年五月一日，管委会时刻表和当日升旗报道都是五时十五分。','按历史时刻倒推'+n+'分钟，得到'+clock(315-n)+'。这是数学练习，出行应查看当日公告。'],
    demo:a=>{
      const X=axis(a,280,330,.3,10)
      a.ball(X(324),.3,.14,.134,red,0,'单周期估计')
      a.ball(X(315),.3,.15,.135,gold,1,'当年实际时刻')
      segment(a,X(315),X(324),1.17,1,red,'约九分钟')
      a.move(a.ball(X(315),.81,.18,.12,green,2,'假设到达时刻'),2,[X(315-n),.81],.43)
      result(a,'315 − '+n+' = '+(315-n)+' min    '+clock(315-n))
    }
  })),
  adjust('按小时比较用电量 · 七月哪一段较低',['小时',0,23,4],['来源','定位','差幅'],n=>({
    steps:['取北京二〇一八年七月每个小时的重建用电量，分别按三十一天求平均。图中基线为十吉瓦时。','从'+n+'时开始的一小时约为'+july[n]+'吉瓦时。','四时段约十点三零一吉瓦时，十一时段约十七点五二一吉瓦时，相差约七点二二吉瓦时。'],
    demo:a=>{
      const y=demand(a,july,0,n)
      a.rod([-3.91+.34*n,-1.28,.35],[-3.91+.34*n,y(july[n]),.35],.038,gold,1,'所选小时')
      for(const i of [4,11])a.ring(-3.91+.34*i,y(july[i]),.41,.15,green,2,'峰谷参照')
      result(a,n+' 时    '+july[n]+' GWh')
    }
  })),
  adjust('季节改变以后 · 同一小时比较',['比较月份（一月、七月）编号',1,2,2],['两月','读图','限制'],n=>{
    const w=n===1?january:july
    return {steps:['比较北京二〇一八年一月和七月。现在选择'+(n===1?'一月':'七月')+'，横轴以北京时间计。','十一时段约为'+w[11]+'吉瓦时，四时段约为'+w[4]+'吉瓦时。','两个月都用了典型日曲线重建，不能从这些形状推出某一天的实际负荷。'],demo:a=>{
      const y=demand(a,w,0,11),other=n===1?july:january
      a.path(other.map((v,i)=>[-3.91+.34*i,y(v),.37]),green,1,.04,'另一个月')
      a.ring(-.17,y(other[11]),.43,.15,gold,2,'另一个月的十一时段')
      result(a,(n===1?'一':'七')+'月 11 时    '+w[11]+' GWh')
    }}
  }),
  adjust('设计峰谷分段 · 价格档位如何划分',['档数',2,3,3],['规则','分段','检查'],n=>({
    steps:['用七月重建数据做课堂方案。用量达到十七吉瓦时的小时设为高档。',n===2?'两档方案把剩余时段都设为低档。':'三档方案把低于十二吉瓦时的设为低档，其余时段为平档。','按高低档分别取基准的百分之一百二十与百分之八十，平档保持基准。这是示例，不是实际电价。'],
    demo:a=>{
      demand(a,july,0,-1)
      for(const [i,v] of july.entries()){
        const k=v>=17?1:n===2||v<12?-1:0
        a.box(-3.91+.34*i,.22+.82*k,.44,.31,.12,.14,k===1?red:k?green:cream,1,'价格指数 '+(100+20*k))
      }
      a.rod([-4.14,.22,.42],[4.14,.22,.42],.025,cream,2,'基准一百')
      result(a,n===2?'80    120':'80    100    120')
    }
  })),
  adjust('把部分负荷移到夜间 · 总量与峰谷差',['转移比例百分数',0,20,10],['假设','守恒','比较'],n=>{
    const w=july.map(v=>v>=17?v*(1-n/100):v),amount=july.reduce((s,v,i)=>s+v-w[i],0)
    const count=july.filter(v=>v<12).length
    const values=w.map(v=>v<12?v+amount/count:v)
    const diff=Math.max(...values)-Math.min(...values)
    return {steps:['假设把高档时段的'+n+'%用量均分到原来低于十二吉瓦时的时段。','总量不变，共转移约'+roundTrig(amount)+'吉瓦时。','重新求最大值减最小值，差约为'+roundTrig(diff)+'吉瓦时。转移过多可能形成新峰，价格变化并不保证这种响应。'],demo:a=>{
      const y=demand(a,values,1,-1)
      a.path(july.map((v,i)=>[-3.91+.34*i,y(v),.42]),cream,0,.035,'原始轮廓')
      for(const v of [Math.max(...values),Math.min(...values)])a.rod([-4.11,y(v),.47],[4.11,y(v),.47],.021,gold,2,'新的极值')
      result(a,'Δ ≈ '+roundTrig(diff)+' GWh')
    }}
  })
]
