import type { Entry } from './books.ts'
import { type Stage,result,segment,adjust } from './mathLab.ts'
import { sky,gold,green,red,cream,blue,range,pi } from './stage.ts'

function grid(a:Stage,n:number,reverse:boolean){
  for(const i of range(100)){
    const x=(i%10-4.5)*.39,y=2.04-Math.floor(i/10)*.39
    const m=a.box(x,y,0,.37,.37,.24,i<n?green:blue,0,'百分之一')
    if(i<n)a.move(m,1,[x+(reverse?-1.09:1.09),y,.34])
  }
  a.move(a.ball(reverse?3.71:-3.71,1.54,.12,.13,gold,2,'小数点移动两位'),2,[reverse?2.14:-2.14,1.54])
  result(a,reverse?n+'% = '+n+'/100 = '+n/100:n/100+' = '+n+'/100 = '+n+'%')
}
function fraction(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.41
    const c=i<n?green:blue
    a.box(x,1.62,0,1.29,.63,.41,c,0,'五分之一')
    for(const j of range(20))a.ball(x+(j%4-1.5)*.31,.67-Math.floor(j/4)*.43,0,.133,c,1,'百分之一')
    if(i<n)a.box(x,-1.44,0,1.22,.09,.21,gold,2,'百分之二十')
  }
  result(a,n+'/5 = '+20*n+'/100 = '+20*n+'%')
}
function reduce(a:Stage){
  for(const i of range(8)){
    const x=(i%4-1.5)*1.64,y=i<4?1.28:-.52
    const m=a.box(x,y,0,1.47,1.47,.25,i<3?sky:blue,0,'占百分之十二点五')
    a.animate(1,t=>m.rotation.y=t*pi/2*2)
    a.label('12.5%',[x,y,.19],1,.37)
    if(i<3)a.box(x,y+.72,.16,1.47,.1,.13,gold,2,'取三份')
  }
  result(a,'37.5% = 375/1000 = 3/8')
}
function baskets(a:Stage){
  for(const [i,count] of [4,5].entries()){
    const x=i?2.11:-2.11
    a.ring(x,1.57,.24,.54,red,0,'篮筐').rotation.x=.91
    for(const j of range(i?8:5)){
      const u=x+(j%4-1.5)*.74,y=.46-Math.floor(j/4)*.83
      a.ball(u,y,0,.29,j<count?gold:blue,0,j<count?'投中':'未中')
      if(j<count)a.ring(u,y,.21,.33,green,1,'投中')
    }
    segment(a,x-1.56,x-1.56+(i?.625:.8)*3.12,-1.12,2,green,'命中率')
    a.label(i?'5/8':'4/5',[x,2.29],1,.5)
  }
  result(a,'4 ÷ 5 = 80% > 62.5% = 5 ÷ 8')
}
function food(a:Stage,n:number){
  for(const i of range(10)){
    const x=(i-4.5)*.78
    a.drum(x,-.59,0,.36,.44,blue,0,'消费支出的一份')
    if(i<n)a.move(a.size(a.fruit(x,1.66,1),.81),1,[x,.24])
  }
  segment(a,-3.9,-3.9+.78*n,-1.33,2,gold,'食品支出占比')
  result(a,'食品支出 ÷ 消费支出 = '+10*n+'%')
}
function sale(a:Stage,n:number){
  a.size(a.book(-2.68,.46,0,sky,0,'练习册'),1.56)
  for(const i of range(10)){
    const x=(i%5-2)*.84+1.64,y=i<5?1.25:.25
    const m=a.drum(x,y,0,.36,.14,gold,0,'每份八元')
    m.rotation.x=pi/2
    if(i>=n)a.move(m,1,[x,-1.17])
    if(i<n)a.ring(x,y,.23,.39,green,2,'应付')
  }
  result(a,'80 × '+n*10+'% = '+n*8+' 元')
}
function interest(a:Stage,n:number){
  for(const i of range(n+1)){
    const m=a.drum((i-n/2)*1.42,.12,0,.57,.44,i?gold:blue,i?1:0,i?'一年利息':'本金')
    a.move(m,2,[0,-1.09+.49*i])
    a.animate(2,t=>m.rotation.x=t*.31)
    a.label(i?'20':'1000',[(i-n/2)*1.42,2.06],i?1:0,.41)
  }
  result(a,'1000 × 2% × '+n+' = '+20*n+' 元')
}
function change(a:Stage,n:number,less:boolean){
  const v=100+(less?-n:n)
  segment(a,-3.62,1.38,1.39,0,sky,'原计划一百')
  segment(a,-3.62,-3.62+v*.05,.19,1,green,'实际 '+v)
  segment(a,1.38,-3.62+v*.05,-1.06,2,less?red:gold,'差量')
  a.rod([1.38,-1.44,0],[1.38,1.83,0],.029,cream,0,'比较标准')
  result(a,(less?'(100 − '+v+')': '('+v+' − 100)')+' ÷ 100 = '+n+'%')
}
function original(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.18
    a.box(x,.46,0,1.14,1.61,.62,i===5?gold:sky,0,'增加后的一份')
    a.move(a.ball(x,1.97,.16,.14,cream,1,'每份十五'),1,[x,1.54])
    a.label('15',[x,.46,.38],1,.52)
    if(i<5)a.box(x,-.71,0,1.09,.11,.14,green,2,'原来的五份')
  }
  result(a,'90 ÷ (1 + 20%) = 75')
}
function tax(a:Stage,n:number){
  for(const i of range(20)){
    const x=(i%10-4.5)*.76,y=i<10?1.46:.57
    const m=a.box(x,y,0,.65,.66,.53,sky,0,'计税金额的百分之五')
    if(i<n)a.move(m,1,[x,-.92])
    if(i<n)a.ring(x,-.92,.31,.48,gold,2,'计入税额')
  }
  result(a,'假设税额 = 200 × '+5*n+'% = '+10*n+' 元')
}
function harvest(a:Stage){
  for(const i of range(13)){
    const x=(i%7-3)*1.08,y=i<7?1.24:-.64
    const g=a.group(x,y,0,i>=10?1:0,'一份产量')
    g.add(a.rod([0,-.61,0],[0,.54,0],.035,green))
    for(const j of range(6))g.add(a.ball(j%2?.14:-.14,j*.16-.25,0,.141,i<10?gold:sky))
    if(i>=10)a.ring(x,y,.16,.49,cream,2,'新增一成').userData.scale.y=1.41
  }
  result(a,'增产三成 = 增加 30%   现为 130%')
}
function chart(a:Stage,mode:number){
  const colors=[sky,gold,green],values=[.45,.35,.2]
  let start=0
  for(const [i,v] of values.entries()){
    const mid=start+pi*v
    const geo=mode===2?new a.T.CylinderGeometry(1.89,1.89,.83,64,1,false,start,2*pi*v):new a.T.CircleGeometry(1.89,56,start,2*pi*v)
    const g=a.solid(geo,colors[i],[0,.38,0],i,'占 '+v*100+'%')
    if(mode===2)g.rotation.x=.69
    if(mode===1)a.move(g,i,[.32*Math.cos(mid),.38+.32*Math.sin(mid)])
    if(mode!==2)a.label(v*100+'%',[1.37*Math.cos(mid),.38+1.37*Math.sin(mid),.21],i,.43,'#17304a')
    start+=v*pi*2
  }
  result(a,mode===2?'从上方看扇形占比':'100% − 45% − 35% = 20%')
}
function trend(a:Stage){
  const values=[15,20,14,25]
  a.graph(values,-3,-1.42,6,0)
  const pts=values.map((v,i)=>[-3+2*i,-1.42+2.7*v/25,.48])
  for(const [i,p] of pts.entries())a.ball(p[0],p[1],p[2],.127,gold,1,'数量 '+values[i])
  a.path(pts,gold,2,.049,'变化趋势')
  result(a,'条形比多少    折线看变化')
}
function meter(a:Stage,n:number){
  for(const i of [0,1]){
    const x=i?2.21:-2.21
    const dial=a.drum(x,.49,0,1.35,.41,i?green:blue,i,'水表读数')
    dial.rotation.x=pi/2
    const hand=a.group(x,.49,.29,i,'指针')
    hand.add(a.rod([0,0,0],[0,1.11,0],.052,gold))
    a.animate(i,t=>hand.rotation.z=-2*pi*t*(i?n:1)/20)
    a.label(String(i?120+n:120),[x,-1.27],i,.51)
  }
  segment(a,-.71,.71,.49,2,cream,'两次读数相减')
  result(a,(120+n)+' − 120 = '+n+' m³')
}
function faucet(a:Stage,n:number){
  a.rod([-3.11,2.11,0],[0,2.11,0],.181,cream,0,'水管')
  a.drum(0,1.86,0,.23,.61,cream,0,'水龙头')
  a.drum(0,.88,0,.018*n,1.46,sky,1,'出水')
  const h=.16*n
  const water=a.drum(0,-1.51,0,1.19,h,sky,1,'一段时间收集的水量')
  a.animate(1,t=>{water.scale.y=t;water.position.y=-1.51+h*t/2})
  for(const d of [-1,1])a.rod([1.31*d,-1.51,0],[1.31*d,.43,0],.045,cream,0,'量筒')
  for(const i of range(11))a.box(1.57,i*.16-1.51,0,.33,.04,.06,gold,2,'每格一百毫升')
  result(a,'10 秒 '+100*n+' mL    1 分钟 '+6*n/10+' L')
}
function saving(a:Stage,n:number){
  for(const i of [0,1]){
    const v=i?n:20
    const tank=a.drum(i?1.57:-1.57,-1.47,0,.91,.14*v,i?green:sky,i,'日均 '+v+' 升')
    a.animate(i,t=>{tank.scale.y=t;tank.position.y=-1.47+.07*v*t})
    a.label(v+' L',[i?1.57:-1.57,.14*v-.96],i,.5)
  }
  a.rod([2.77,1.33,0],[2.77,-1.47+.14*n,0],.079,gold,2,'节省量')
  result(a,'(20 − '+n+') ÷ 20 = '+5*(20-n)+'%')
}
export const percentUpper:[string,Entry[]][]=[
  ['第四章',[
    ...[false,true].map(reverse=>adjust(reverse?'百分数化成小数':'小数化成百分数',['涂色格数',1,99,36],['一百格','对应','转换'],n=>({
      steps:['整个正方形表示一，共一百格。','绿色部分是其中的'+n+'格。',reverse?'去掉百分号，小数点向左移两位，写作'+n/100+'。':'把'+n/100+'的小数点向右移两位，再写百分号，读作百分之'+n+'。'],demo:a=>grid(a,n,reverse)
    }))),
    adjust('分数化成百分数 · 扩分到一百',['取的份数',1,4,3],['分组','扩分','读数'],n=>({
      steps:['平均分成五组，取其中'+n+'组。','每组有二十格，五组合计一百格。','所取部分是百分之'+20*n+'。'],demo:a=>fraction(a,n)
    })),
    ['带小数的百分数怎样化成分数','分份 把整体分成八份，取三份。','百分比 每份占百分之十二点五，三份是百分之三十七点五。','约分 写成千分之三百七十五，再约成八分之三。',reduce],
    ['投中次数多就更准吗','记录 左边五次投中四次，右边八次投中五次。','分母 投中次数要分别除以自己的投篮总次数。','比较 左边命中率百分之八十，高于右边的百分之六十二点五。',baskets],
    adjust('阅读 · 恩格尔系数的分母是哪个量',['食品支出份数',1,9,3],['总额','食品','占比'],n=>({
      steps:['把家庭消费支出总额分成同样的十份。','其中有'+n+'份用于购买食物。','食品支出占消费支出的百分之'+10*n+'，这个比率就是恩格尔系数。'],demo:a=>food(a,n)
    })),
    adjust('几折表示应付原价的百分之几',['折数',5,9,8],['原价','折扣','应付'],n=>({
      steps:['原价八十元，分成十份，每份八元。',n+'折就是付其中的'+n+'份。','应付'+8*n+'元，节省了'+(80-8*n)+'元。'],demo:a=>sale(a,n)
    })),
    adjust('假设利率不变 · 计算单利与本息',['存期（年）',1,5,3],['本金','利息','本息'],n=>({
      steps:['假设本金一千元，年利率百分之二，按单利计算。','每年都按本金算，利息二十元，'+n+'年合计'+n*20+'元。','把利息加回本金，共'+(1000+20*n)+'元。'],demo:a=>interest(a,n)
    })),
    ...[false,true].map(less=>adjust(less?'比计划少百分之几':'比计划多百分之几',['相差件数',1,40,25],['基准','实际','变化率'],n=>({
      steps:['比较基准是计划的一百件。','实际完成'+(less?100-n:100+n)+'件。','用相差的'+n+'件除以计划数，'+(less?'减少':'增加')+'了百分之'+n+'。'],demo:a=>change(a,n,less)
    }))),
    ['增长后是九十 · 原来是多少','增长 原来占五份，增长百分之二十，相当于多了一份。','还原 六份合计九十，每份十五。','原来的五份是七十五。相当于用九十除以百分之一百二十。',original],
    adjust('阅读 · 用假设税率计算税额',['每百元中五元的份数',1,5,2],['计税金额','税率','税额'],n=>({
      steps:['只做数学练习，假设计税金额是二百元。','假设税率是百分之'+5*n+'。','计税金额乘假设税率，得'+10*n+'元。'],demo:a=>tax(a,n)
    })),
    ['增产三成和达到三成有什么区别','基数 上一年的产量表示为十份，一份就是一成。','增产 三成是百分之三十，增产三成表示多了三份。','总量 现在达到原来的百分之一百三十。如果只是达到原来的三成，就只有三份。',harvest],
    ['补全扇形统计图的空缺','第一项 蓝色占百分之四十五。','第二项 黄色占百分之三十五。','整体 所有部分合起来是百分之百，绿色应占百分之二十。',a=>chart(a,0)],
    ['选统计图 · 数量与趋势','条形图 先看四年校园树木数量，柱高可以比较多少。','数据点 标出每根柱子的顶点。','折线图 按时间连接，看到先增加、后减少、再增加的趋势。若要表现构成，可以用扇形图。',trend],
    ['分离型扇形图 · 移开后占比变了吗','移动 蓝色扇形移出一点，角度没有改变。','比较 黄色扇形也移开，不能把中间空白算进整体。','合计 比例仍然按各个圆心角计算，三项合计百分之百。',a=>chart(a,1)],
    ['立体扇形图 · 为什么要从上方看','立体 底面圆被切成几块厚度相同的扇形柱。','观察 斜看时前面的侧面可见，不能按可见侧面积判断比例。','俯视 拖动空白处转向上方，比较顶面的圆心角。点击色块查看占比。',a=>chart(a,2)],
  ]],
  ['综合与实践',[
    adjust('水表调查 · 怎样求一周的用水量',['本周用水量（立方米）',1,12,5],['起始','结束','用量'],n=>({
      steps:['记录第一天同一时刻的读数，一百二十立方米。','一周后读数是'+(120+n)+'立方米。','后一次读数减前一次读数，这周用了'+n+'立方米水。'],demo:a=>meter(a,n)
    })),
    adjust('定时量水 · 把十秒出水量换算成每分钟流量',['十秒水量（百毫升）',1,10,6],['计时','读数','换算'],n=>({
      steps:['假设水流稳定，用容器收集十秒。','量得'+100*n+'毫升水。','一分钟有六个十秒，每分钟出水'+6*n/10+'升。换个开度再测，才好比较。'],demo:a=>faucet(a,n)
    })),
    adjust('检验节水方案 · 同样条件下比较',['实施后日均用量（升）',8,19,15],['记录','复测','检验'],n=>({
      steps:['假设某项用水原来每天平均二十升。','保持人数、天数和统计范围一致，实施后每天平均'+n+'升。','节省量除以原用量，节水率为百分之'+5*(20-n)+'。还要记录可能影响结果的其他变化。'],demo:a=>saving(a,n)
    })),
  ]],
]
