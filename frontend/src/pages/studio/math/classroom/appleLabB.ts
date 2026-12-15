import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,navy,wood,range } from './stage.ts'

// 3.4 表格以万吨和元记数，内部用千分之一单位，避免相邻日比较受浮点误差影响。
export function appleDay(t:number){
  const stock=2*t*t-140*t+9600
  const price=5000-stock/2,cost=100+10*t
  return {stock:stock/1000,price:price/1000,cost:cost/1000,net:(price-cost)/1000}
}
function fruitStand(a:Stage,n:number){
  const data=appleDay(n)
  for(const i of range(3)){
    const y=1.473-1.276*i
    a.box(-1.388,y-.379,-.147,4.397,.123,.874,wood,0,'果架')
    for(const j of range(6))a.size(a.fruit(-3.26+.738*j,y,0,j%3?red:green),.762)
  }
  const bars=[data.stock*.374,data.price*2.175,data.cost*4.715]
  for(const [i,w] of bars.entries()){
    const y=1.465-1.267*i
    const b=a.box(1.147,y,.386,w,.256,.247,[sky,gold,green][i],i,['市场存量','单价','单位保鲜成本'][i])
    a.animate(i,t=>{b.scale.x=t;b.position.x=1.147+t*w/2})
    a.label(['存量 ','单价 ','成本 '][i]+[data.stock,data.price,data.cost][i],[2.614,y+.415],i,.327)
  }
  result(a,'第 '+n+' 天 · 单位收益 '+data.net+' 元')
}
function stockChart(a:Stage,n:number){
  const g=plot(a,[-1,36,-1,11]),f=(t:number)=>appleDay(t).stock
  for(const j of [1,2,3])g.mark(j,f(j),0,cream)
  g.curve(f,0,35,1)
  g.trace(f,0,n,1)
  g.project(n,f(n),2)
  a.ring(g.X(n),g.Y(f(n)),.227,.257,gold,2,'模型中的市场存量')
  result(a,'h('+n+') = '+f(n)+' 万吨')
}
function netChart(a:Stage,n:number,neighbors:boolean){
  const g=plot(a,[-1,37,-.05,1.1]),f=(t:number)=>appleDay(t).net
  g.curve(f,0,36)
  if(neighbors){
    for(const d of [-1,0,1]){
      const x=n+d
      g.mark(x,f(x),1,d?cream:gold)
      const diff=Math.round((1-f(x))*1000)
      const px=(d+1)*1.55-.82,h=diff*.118+.035
      a.box(px,.376-h/2,.214,.862,h,.286,d?sky:gold,2,'距峰值差'+diff+'厘')
      a.label(x+'日',[px,.722],2,.277)
    }
    result(a,[n-1,n,n+1].map(t=>f(t)).join('   /   ')+' 元')
  }else{
    g.trace(f,0,n)
    a.rod(g.point(30,0),g.point(30,1),.036,gold,2,'对称轴')
    g.mark(30,1,2,green)
    a.ring(g.X(n),g.Y(f(n)),.237,.193,cream,2,'选中日期')
    result(a,'z('+n+') = '+f(n)+' 元 ≤ 1 元')
  }
}
function costChange(a:Stage,n:number){
  const g=plot(a,[-2,36,-.4,1.5])
  const f=(x:number)=>appleDay(x).price-(100+n*x)/1000
  const best=(70-n)/2
  g.curve(x=>appleDay(x).net,0,35,0,cream,'原模型')
  g.curve(f,0,35,1,sky,'改动后的模型')
  g.mark(30,1,0,cream)
  a.move(a.ball(g.X(30),g.Y(1),.19,.151,gold,2,'新顶点'),2,g.point(best,f(best)))
  g.project(best,f(best),2)
  result(a,'每日增加 '+n+' 厘 · 最优日 '+best)
}
export const appleLabB:Entry[]=[
  ['苹果建模 · 货量和单价怎么配对','取点 按例题记录，市场上八点四万吨时单价零点八元。','配对 七点六万吨时，单价一点二元。','比较 数量减少零点八万吨，单价增加零点四元。先假设单价关于数量成一次函数。',a=>{
    for(const [i,[stock,price]] of [[8.4,.8],[7.6,1.2]].entries()){
      const y=1.17-1.741*i
      for(const j of range(5))a.size(a.fruit(-3.528+j*.596,y,i,i?green:red),.592)
      segment(a,-3.861,-3.861+stock*.435,y-.456,i,sky,'存量 '+stock+' 万吨')
      a.label(stock+' 万吨',[-2.012,y+.507],i,.343)
      for(const j of range(price*10))a.drum(2.184,y-.738+.111*j,.127,.447,.1,gold,i,'单价的一角')
      a.label(price+' 元',[3.207,y],i,.369)
    }
    a.move(a.ball(.692,.959,.21,.159,green,2,'反向变化'),2,[.692,-.742])
    result(a,'Δy / Δx = 0.4 ÷ (−0.8) = −0.5')
  }],
  adjust('两点求苹果单价模型 · 截距从哪来',['存量（千吨）',70,96,84],['斜率','截距','代入'],n=>({steps:['横轴用万吨，纵轴用元，两个已知点之间的斜率是负零点五。','代入其中一点，算出截距是五。','市场存量为'+n/10+'万吨时，按模型单价为'+(100-n)/20+'元。'],demo:a=>{
    const g=plot(a,[-.5,10.3,-.5,5.4]),f=(x:number)=>5-.5*x
    g.mark(8.4,.8,0);g.mark(7.6,1.2,0)
    g.curve(f,0,10,1);g.mark(0,5,1,cream)
    g.trace(f,0,n/10,2,green)
    g.project(n/10,f(n/10),2)
    result(a,'f(x) = 5 − 0.5x')
  }})),
  adjust('保鲜成本 · 固定部分和每天增量',['保鲜天数',1,35,12],['记录','差分','建式'],n=>({steps:['第一天单位成本零点一一元，第二天零点一二元。','按直线模型，每天增加一分，反推固定部分是一角。','保鲜'+n+'天的单位成本为'+appleDay(n).cost+'元。'],demo:a=>{
    a.box(-2.834,.168,0,1.746,2.89,.668,sky,0,'冷藏柜')
    a.box(-2.834,.612,.393,1.54,.082,.16,cream,0,'隔层')
    a.size(a.fruit(-2.824,-.419,1),.938)
    for(const j of range(10+n)){
      const x=-1.178+.543*(j%10),y=1.676-.683*Math.floor(j/10)
      a.move(a.drum(x,2.07,0,.224,.307,j<10?cream:gold,j<10?1:2,'一分'),j<10?1:2,[x,y])
    }
    result(a,'g(t) = 0.1 + 0.01t')
  }})),
  ['存量为什么试用二次模型 · 连续两次差分','记录 前三天市场存量按万吨依次为九点四六二、九点三二八、九点一九八。','作差 第一次减少零点一三四，第二次减少零点一三零。','再差 两个变化量之差是零点零零四。假设用二次模型，二次项系数就是一半。',a=>{
    for(const [j,v] of [9.462,9.328,9.198].entries()){
      const h=(v-9)*6.54
      const x=(j-1)*2.51
      a.box(x,-1.428+h/2,0,.773,h,.45,sky,0,'从九万吨起算')
      a.label(String(v),[x,h-1.053],0,.35)
      if(j){
        const y=-1.428+h
        a.rod([x-1.242,y,0],[x-1.242,y+[0,.134,.13][j]*6.54,0],.061,gold,1,'相邻日的下降量')
      }
    }
    segment(a,-1.251,1.251,-1.735,2,green,'二阶差零点零零四')
    result(a,'2a = 0.004，a = 0.002')
  }],
  ['从三天数据还原市场存量的三个系数','二次项 二次项系数零点零零二，先从每天的存量中减去二次项。','一次项 剩余部分前两天是九点四六和九点三二，相差负零点一四。','常数项 再倒推一天，截距为九点六，带回第三天也符合。',a=>{
    for(const j of range(3)){
      const t=j+1,x=(j-1)*2.268
      const y=(appleDay(t).stock-9)*5-1.027
      a.ball(x,y,0,.155,sky,0,'原来的存量')
      a.move(a.ball(x,y,.253,.116,gold,1,'减去二次项'),1,[x,y-.01*t*t,.255])
    }
    a.rod([-3.402,1.623,0],[3.402,-.477,0],.046,green,2,'去掉二次项后共线')
    result(a,'h(t) = 0.002t² − 0.14t + 9.6')
  }],
  adjust('验证模型 · 存量在观察区间内如何变化',['第几天',1,35,3],['观测值','拟合','回查'],n=>({steps:['图中三个白点是最初提供的记录。','用二次函数连出假设的趋势，代入第'+n+'天。','得到'+appleDay(n).stock+'万吨。'+(n<=3?'与原始记录相符。':'这是模型推算，还要用新的实测值验证。')],demo:a=>stockChart(a,n)})),
  adjust('复合函数 · 先查存量，再算售价',['出售日',1,35,20],['时间','存量','定价'],n=>({steps:['第'+n+'天是输入，不能直接把天数当成市场货量。','先算市场存量，等于'+appleDay(n).stock+'万吨。','再交给单价函数，得到每单位'+appleDay(n).price+'元。'],demo:a=>{
    const v=appleDay(n)
    for(const [i,h] of [n/35,v.stock/10,v.price/1.5].entries()){
      const x=(i-1)*2.882
      a.drum(x,-1.44,.072,.842,.213,wood,i,'计算步骤')
      const b=a.drum(x,-1.323,0,.651,2.592*h,[cream,sky,gold][i],i,'相对刻度')
      a.animate(i,t=>{b.scale.y=t;b.position.y=-1.331+1.296*h*t})
      a.label([n+' 天',v.stock+' 万吨',v.price+' 元'][i],[x,1.864],i,.327)
      if(i)a.move(a.ball(x-2.141,.138,.297,.147,green,i,'传入上一步的输出'),i,[x-.816,.138])
    }
    result(a,'t → h(t) → f(h(t))')
  }})),
  adjust('苹果的单位收益 · 要从售价扣掉什么',['存储天数',1,35,30],['数量','价格','净额'],n=>({steps:['第'+n+'天，市场存量按模型为'+appleDay(n).stock+'万吨。','将数量代入，所得单价为'+appleDay(n).price+'元。','扣除单位保鲜成本'+appleDay(n).cost+'元，得到单位收益'+appleDay(n).net+'元。'],demo:a=>fruitStand(a,n)})),
  ['合并同类项 · 为什么得到开口向下的抛物线','定价 把存量模型代入价格模型，天数平方项的系数变成负零点零零一。','扣费 价格的一次项系数是零点零七，减去每天零点零一的成本增量。','整理 一次项系数剩零点零六，常数项是一角，平方项为负，曲线开口向下。',a=>{
    const g=plot(a,[-1,36,-.2,1.6])
    g.curve(t=>appleDay(t).price,0,35,0,gold,'单价')
    g.curve(t=>appleDay(t).cost,0,35,1,red,'单位保鲜成本')
    g.curve(t=>appleDay(t).net,0,35,2,green,'单位收益')
    g.trace(t=>appleDay(t).net,0,30,2)
    result(a,'z(t) = −0.001t² + 0.06t + 0.1')
  }],
  adjust('苹果何时出售 · 配方找出模型顶点',['选择第几天',1,35,30],['配方','比较','顶点'],n=>({steps:['把单位收益配成一减零点零零一乘以天数与三十之差的平方。','第'+n+'天单位收益是'+appleDay(n).net+'元。','在假定模型及允许存储三十天的条件下，第三十天达到峰值一元。'],demo:a=>netChart(a,n,false)})),
  adjust('最优整数日 · 在顶点两侧逐日试算',['中央日期',28,32,30],['选日','邻日','复核'],n=>({steps:['选第'+n+'天和相邻两天，比较三次单位收益。','相邻两天分别为'+appleDay(n-1).net+'元和'+appleDay(n+1).net+'元。','中间一天为'+appleDay(n).net+'元。'+(n===30?'两侧都低一厘，符合顶点结论。':'向第三十天靠近，单位收益更高。')],demo:a=>netChart(a,n,true)})),
  adjust('保鲜期有限 · 最迟日期会改变选择吗',['可存天数上限',15,35,25],['可行范围','比较','限制'],n=>({steps:['作为扩展，最多只允许存放'+n+'天。','曲线在第三十天以前递增，之后递减。','允许范围内最优日期为第'+Math.min(30,n)+'天，单位收益'+appleDay(Math.min(n,30)).net+'元。'],demo:a=>{
    const g=plot(a,[-1,36,-.12,1.21]),best=Math.min(n,30)
    g.curve(x=>appleDay(x).net,0,35,0,navy,'完整曲线')
    g.curve(x=>appleDay(x).net,0,n,1,sky,'允许区间')
    a.rod(g.point(n,0),g.point(n,1.1),.039,red,1,'截止日')
    a.move(a.ball(g.X(30),g.Y(1),.286,.152,gold,2,'受限最优点'),2,[g.X(best),g.Y(appleDay(best).net),.243])
    result(a,'最优日 min(30, '+n+') = '+best)
  }})),
  adjust('检验成本假设 · 每天增加的费用翻倍会怎样',['每天增加几分',1,5,2],['基准','改动','重算'],n=>({steps:['原先每单位每天增加一分保鲜费。','保持其他假设不变，改为每天增加'+n+'分。','新的最优日是第'+(35-5*n)+'天。实际应用要先验证模型假设。'],demo:a=>costChange(a,10*n)})),
  ['模型能外推到任意日期吗','初段 三天记录都在下降，二次模型在三十五天以前也下降。','转向 模型在第三十五天达到最低存量，继续延长时间，曲线反而上升。','检验 三个点能够确定这条抛物线，但不能证明它能描述所有日期，需收集更多记录。',a=>{
    const g=plot(a,[-2,66,-1,11]),f=(x:number)=>appleDay(x).stock
    g.curve(f,0,35,0,sky)
    g.mark(35,f(35),1)
    g.curve(f,35,65,1,red)
    g.trace(f,35,65,2,gold)
    a.rod(g.point(35,0),g.point(35,f(35)),.053,cream,2,'趋势改变')
    result(a,'外推部分需要独立数据验证')
  }],
]
