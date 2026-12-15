import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,wood,navy,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const market=(p:number,base=4)=>({demand:24-2*p,supply:base+2*p})
export const distance=(v:number,delay:number,decel:number)=>v*delay+v*v/(2*decel)

function shelf(a:Stage,count:number,y:number,phase:number){
  a.box(0,y-.28,0,7.89,.12,.8,wood,phase,'记录同一时段的数量')
  for(const i of range(count)){
    const x=(i-(count-1)/2)*.67
    const fruit=a.size(a.fruit(x,y,phase,i%3?red:green),.66)
    a.animate(phase,t=>{fruit.position.y=y+1.02*(1-t)**2})
  }
}
// 一个苹果模型或一个圆环表示两份。上下按列配对，未配对的列就是供需缺口。
function stalls(a:Stage,p:number,match:boolean){
  const {demand:d,supply:s}=market(p)
  const x=(i:number)=>-3.52+i*.691
  a.box(0,.24,0,7.89,.12,.88,wood,0,'供给架')
  for(const i of range(s/2)){
    const item=a.size(a.fruit(x(i),.59,0,i%2?green:red),.66)
    if(match&&2*i<d)a.move(item,2,[x(i),1.65,.18])
  }
  for(const i of range(d/2))a.ring(x(i),1.65,0,.285,sky,1,'两份需求',.035)
  for(const i of range(Math.max(d,s)/2)){
    const covered=2*i<Math.min(d,s)
    a.move(a.ball(x(i),.14,.17,.123,covered?green:gold,2,covered?'配对成功':'未配对'),2,[x(i),-.67,.17])
  }
  a.label('供 '+s+' 份    需 '+d+' 份',[0,-1.38],2,.41)
}

// 仅示意无量纲小车实验。以相同的时间比例移动，先匀速再匀减速。
function lane(a:Stage,y:number,s:number,v:number,lag:number,b:number,color:number){
  const stop=lag+v/b,k=.15,start=-3.65
  const end=start+k*distance(v,lag,b)
  a.box(0,y-.22,0,7.72,.09,.58,navy,s,'实验轨道')
  const car=a.size(a.cart(start,y,color,s,'模型小车'),.36)
  a.animate(s,u=>{
    const t=u*stop,r=Math.max(0,t-lag)
    car.position.x=start+k*(v*t-b*r*r/2)
  })
  if(lag)segment(a,start,start+k*v*lag,y-.44,s,sky,'反应段')
  segment(a,start+k*v*lag,end,y-.44,s,color,'减速段')
  a.label(String(roundTrig(distance(v,lag,b))),[end,y+.48],s,.34)
  return end
}
export const modelPracticeB:Entry[]=[
  adjust('怎样把好卖改成可检验的问题',['一小时卖出几份',1,10,6],['对象','计量','限制'],n=>({
    steps:['先说清对象，研究同一品种、同一规格苹果。每个苹果模型代表一份。','固定一小时，记录实际成交'+n+'份。其他小组也用相同单位和时段。','如果货架刚好售空，记录只能说明至少有'+n+'份成交，无法得知还有多少人想买。'],
    demo:a=>{
      shelf(a,n,1.24,0)
      for(const i of range(n)){
        const x=(i-(n-1)/2)*.67
        a.move(a.drum(x,1.24,.72,.193,.13,gold,1,'成交一份'),1,[x,-.27,.18])
      }
      a.move(a.actor(3.34,-1.03,sky,2,'后来询价的人',.47),2,[2.7,-1.03,.16])
      result(a,'1 小时成交 '+n+' 份 · 还要记录是否缺货')
    }
  })),
  adjust('公平比较 · 两次记录只改变价格吗',['第二次时长（小时）',1,3,2],['记录','比较','修订'],n=>({
    steps:['第一组定价五，观察一小时，记录六份成交。','另一组定价四，观察'+n+'小时，记录九份。平均每小时为'+9/n+'份。',n===1?'时长一致。还应检查货品和客流是否可比。':'价格和观察时间的变化混在一起。先统一时长，再比较其他条件。'],
    demo:a=>{
      shelf(a,6,1.67,0);shelf(a,9,.43,1)
      segment(a,-3.58,-1.48,-.54,1,sky,'一小时')
      for(const i of range(n))segment(a,-3.58+i*2.1,-1.51+i*2.1,-1.12,2,gold,'一小时')
      result(a,'6 ÷ 1 = 6    9 ÷ '+n+' = '+9/n)
    }
  })),
  adjust('三组记录怎么汇总 · 让每组回到平均高度',['第三组比六多几份',-3,4,2],['独立记录','合计','均分'],n=>{
    const values=[4,8,6+n],total=18+n,mean=total/3
    return {steps:['固定价格和时段，三组模拟记录分别为四份、八份、'+(6+n)+'份。','先核查口径，再相加，合计'+total+'份。','均分为三组，平均每组约'+roundTrig(mean)+'份。记录仍有差异，报告里要保留原始数值。'],demo:a=>{
      for(const [i,count] of values.entries()){
        const x=(i-1)*2.49
        const bar=a.box(x,0,0,.92,1,.79,sky,0,'原记录 '+count)
        a.animate(2,t=>{
          const h=.29*(count+(mean-count)*t)
          bar.position.y=-1.31+h/2;bar.scale.y=h
        })
        a.label(String(count),[x,1.96],0,.4)
        a.move(a.ball(x,1.72,.49,.112,gold,1,'汇总'),1,[0,-1.65,.49],.29)
      }
      segment(a,-3.6,3.6,-1.31+.29*mean,2,green,'平均数')
      result(a,total+' ÷ 3 ≈ '+roundTrig(mean))
    }}
  }),
  adjust('定价记录 · 同一个输入为什么有两种数量',['模拟价格',1,9,4],['角色','数量','对应'],p=>{
    const {supply:s,demand:d}=market(p)
    return {steps:['把买方和卖方分开记录。假设需求为二十四减两倍价格，供给为四加两倍价格。','价格为'+p+'，买方想买'+d+'份，卖方愿供'+s+'份。','同一价格分别交给两个函数，每个函数仍然只有一个输出。'],demo:a=>{
      const g=plot(a,[-1,10,-2,25]),f=(v:number)=>market(v).demand,h=(v:number)=>market(v).supply
      g.curve(f,1,9,0,sky,'需求')
      g.curve(h,1,9,1,gold,'供给')
      g.trace(f,1,p,1)
      g.trace(h,9,p,2,green)
      a.ring(g.X(p),g.Y(d),.22,.176,sky,2,'需求 '+d)
      result(a,'D('+p+') = '+d+'    S('+p+') = '+s)
    }}
  }),
  adjust('货架配对 · 高价和低价分别留下什么',['模拟价格',1,9,7],['供给','需求','差额'],p=>{
    const delta=market(p).supply-market(p).demand
    return {steps:['每个苹果表示卖方愿意供应两份，当前价格为'+p+'。','每个蓝环表示两份需求，上下对齐的一列可以配成一对。',delta===0?'恰好全部配对，供需相同。':(delta>0?'供给比需求多':'需求比供给多')+Math.abs(delta)+'份。金色点标出没有配对的列。'],demo:a=>{
      stalls(a,p,false)
      result(a,'S − D = '+delta)
    }}
  }),
  adjust('愿意买和实际买到 · 成交量的上限',['模拟价格',1,9,3],['上架','匹配','上限'],p=>{
    const {demand:d,supply:s}=market(p)
    return {steps:['每个苹果代表两份，架上共有'+s+'份供给。','买方需要'+d+'份。让每个能成交的苹果进入对应的蓝环。','成交量不超过两个数中的较小值。充分配对时最多成交'+Math.min(d,s)+'份。'],demo:a=>{
      stalls(a,p,true)
      result(a,'最多成交 '+Math.min(d,s)+' 份')
    }}
  }),
  adjust('供给整体增加 · 平衡点往哪走',['供给函数常数项',5,12,8],['原交点','平移','新交点'],b=>{
    const p=(24-b)/4,q=market(p).demand
    return {steps:['原来的供给常数项为四，两条直线在价格五、数量十四处相交。','把供给常数项改为'+b+'。每个价格下都多供应'+(b-4)+'份，需求线保持不变。','令两式相等，新价格是'+p+'，数量为'+q+'。这里只比较两套模拟假设。'],demo:a=>{
      const g=plot(a,[-1,10,-2,31]),d=(x:number)=>market(x).demand
      g.curve(d,1,9,0,sky,'需求')
      g.curve(x=>market(x).supply,1,9,0,cream,'原供给')
      g.mark(5,14,0)
      g.curve(x=>market(x,b).supply,1,9,1,gold,'增加后的供给')
      g.trace(d,5,p,2,green)
      g.mark(p,q,2,green)
      result(a,'4p = 24 − '+b+'   p = '+p)
    }}
  }),
  adjust('小车对照 · 延迟半个时间单位会多走多少',['相同初速',4,12,8],['基准','延迟','比较'],v=>({
    steps:['只比较无量纲小车。两车初速同为'+v+'，减速度大小同为四。上车延迟半个时间单位。','下车延迟一个时间单位。两车开始减速前速度相同，减速段一样长。','相减后只剩反应段，多走'+v/2+'个长度单位。'],
    demo:a=>{
      const x=lane(a,1.13,0,v,.5,4,gold),y=lane(a,-.26,1,v,1,4,green)
      segment(a,x,y,-1.28,2,red,'多走的距离')
      result(a,'Δs = '+v+' × 0.5 = '+v/2)
    }
  })),
  adjust('速度图上的面积 · 矩形和三角形分别代表什么',['模型初速',4,12,8],['匀速','减速','求和'],v=>({
    steps:['横轴是时间，纵轴是速度。反应时间取一，矩形面积为'+v+'。','每个时间单位速度减少四，经过'+v/4+'降到零。三角形面积为'+v*v/8+'。','两块面积之和是模型总路程，等于'+distance(v,1,4)+'。'],
    demo:a=>{
      const g=plot(a,[-.3,4.4,-1,13])
      a.box((g.X(0)+g.X(1))/2,(g.Y(v)+g.Y(0))/2,0,g.X(1)-g.X(0),g.Y(v)-g.Y(0),.19,sky,0,'矩形面积')
      const tri=new a.T.Shape()
      tri.moveTo(g.X(1),g.Y(0));tri.lineTo(g.X(1),g.Y(v));tri.lineTo(g.X(1+v/4),g.Y(0));tri.closePath()
      a.solid(new a.T.ExtrudeGeometry(tri,{depth:.19,bevelEnabled:false}),gold,[0,0,-.095],1,'三角形面积')
      const dot=a.ball(g.X(0),g.Y(v),.24,.13,green,2,'沿速度图移动')
      a.animate(2,t=>{const x=t*(1+v/4);dot.position.set(g.X(x),g.Y(v-4*Math.max(0,x-1)),.24)})
      result(a,'s = '+v+' + '+v*v/8+' = '+distance(v,1,4))
    }
  })),
  adjust('同一初速 · 减速度改变了哪一段',['模型减速度大小',2,8,6],['基准','换参数','比较'],b=>({
    steps:['无量纲实验中，初速十二，反应时间一。基准小车每个时间单位减速四，减速段长十八。','下方小车每个时间单位减速'+b+'，减速段约长'+roundTrig(72/b)+'。','减速段长度和减速度大小的乘积固定为七十二。蓝色的反应段始终长十二。'],
    demo:a=>{
      lane(a,1.13,0,12,1,4,gold)
      const x=lane(a,-.26,1,12,1,b,green)
      a.ring(x,-.26,.56,.329,cream,2,'下车停止处')
      result(a,'s = 12 + 72 / '+b+' ≈ '+roundTrig(distance(12,1,b)))
    }
  })),
  adjust('加入质量前 · 先说清保持哪个量相同',['质量倍数',1,3,2],['假设一','假设二','辨别'],m=>({
    steps:['用无量纲小车做思想实验。初速八，忽略反应段。若减速度大小固定为四，质量改变时减速段仍长八。','若改为保持同一合力，质量变为'+m+'倍，减速度大小变成原来的'+(m===1?'一倍':m===2?'一半':'三分之一')+'。','第二种假设下距离为'+8*m+'，是原来的'+['','一倍','两倍','三倍'][m]+'。要先说明不变量才能比较。'],
    demo:a=>{
      lane(a,1.13,0,8,0,4,gold)
      const x=lane(a,-.26,1,8,0,4/m,green)
      for(const i of range(m))a.move(a.box(x,-1.52,.25,.31,.19,.27,gold,2,'质量单位'),2,[x+.36*(i-(m-1)/2),-.96,.25])
      result(a,'同减速度 8    同合力 '+8*m)
    }
  })),
]
