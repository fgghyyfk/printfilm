import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { green,sky,gold,navy,red,violet,cream,wood,range,pi } from './stage.ts'
import { bird } from './fivePractice.ts'
import { frame } from './hundredLab.ts'

function pinwheel(a:Stage,n:number){
  a.drum(0,-.91,-.21,.067,2.1,wood,0,'把手')
  a.ball(0,.42,.43,.17,cream,0,'转轴')
  for(const i of range(n)){
    const p=new a.T.Shape([new a.T.Vector2(0,0),new a.T.Vector2(1.16,.23),new a.T.Vector2(1.72,1.29)])
    const blade=a.solid(new a.T.ExtrudeGeometry(p,{depth:.113,bevelEnabled:false}),[red,gold,green,sky,violet,cream][i],[0,.42,0],i?1:0,'第'+(i+1)+'片三角形')
    a.animate(1,t=>{blade.rotation.z=t*i*2*pi/n})
    a.animate(2,t=>{if(t)blade.rotation.z=(i/n+t)*2*pi})
  }
  result(a,n+' 个三角形共用一个顶点')
}
function sail(a:Stage){
  // 两个大三角形做帆。其余五片的面积依次为大三角形的 1/4、1/2、1/2、1/2、1/4。
  const parts=[
    [[-2,.07],[0,.07],[0,2.07]],[[.046,.07],[2.046,.07],[.046,2.07]],
    [[-2.5,0],[-1.5,0],[-1.5,-1]],[[-1.5,0],[-.5,0],[-.5,-1],[-1.5,-1]],
    [[-.5,0],[1.5,0],[.5,-1]],[[1.5,0],[2.5,0],[1.5,-1],[.5,-1]],[[-.5,0],[-.5,-1],[.5,-1]],
  ]
  parts.forEach((points,i)=>{
    const shape=new a.T.Shape(points.map(([x,y])=>new a.T.Vector2(x,y)))
    const obj=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.178,bevelEnabled:false}),[sky,green,gold,red,violet,wood,cream][i],[0,0,0],0,i<2?'船帆':'船身')
    obj.position.set(i<2?i?1:-1:(i===6?-.15:(i-4)*.38),i<2?.36:i===6?-1.13:-.39,0)
    a.move(obj,i<2?1:2,[0,0],.26)
  })
  result(a,'两片做帆，五片做船身')
}
function flock(a:Stage,left:boolean){
  const white=[0,2,5,7,11,14]
  for(const i of range(15)){
    const onLeft=i<7,k=onLeft?i:i-7,bright=white.includes(i)
    const swan=a.size(bird(a,(onLeft?-3.73:.49)+k%4*.993,1.4-Math.floor(k/4)*1.54,bright?cream:navy,0,bright?'白天鹅':'黑天鹅'),.48)
    const number=left?k:bright?white.indexOf(i):i-white.filter(v=>v<i).length
    const upper=left?onLeft:bright
    const x=(number-((upper?left?7:6:left?8:9)-1)/2)*.894
    a.move(swan,1,[x,upper?1.41:-.32,.21])
    if(!upper)a.ring(x,-.32,.72,.414,gold,2,left?'原来在右边':'黑天鹅')
  }
  result(a,left?'15 − 7 = 8 只':'15 − 6 = 9 只')
}
function water(a:Stage,n:number){
  a.box(0,-.865,-.41,8.2,1.72,.23,0x21658f,0,'水面以下')
  segment(a,-4.1,4.1,.035,0,sky,'水面')
  for(const i of range(12)){
    const x=(i%6-2.5)*1.258
    const f=a.group(x,-.52-Math.floor(i/6)*.721,0,0,'小鱼')
    f.add(a.ball(0,0,0,.283,gold),a.ball(.119,.097,.236,.057,navy))
    for(const d of [-1,1])f.add(a.ball(-.318,d*.097,0,.134,red))
    if(i<n){
      a.move(f,1,[x,1.37],.414)
      a.animate(1,t=>{f.rotation.z=t*.532})
    }else a.ring(x,f.position.y,.37,.372,cream,2,'水下的一条',.023)
  }
  result(a,'12 − '+n+' = '+(12-n)+' 条')
}
function gap(a:Stage,n:number){
  for(const j of range(3)){
    const y=1.65-j*1.36,k=11+j,b=k-n
    for(const i of range(k)){
      const x=-3.97+i*.52
      const token=a.ball(x,y,0,.188,i>=n?red:sky,0,'一个计数点')
      if(i>=n)a.animate(1,t=>{token.scale.setScalar(1-t)})
    }
    a.label(k+'−'+b,[3.34,y],1,.382)
    segment(a,-4.19,-4.19+.52*n,y-.454,2,gold,'一样长')
  }
  result(a,'三道题的差都是 '+n)
}
function garden(a:Stage,n:number){
  const values=[14,13,15,12,16],other=[3,9,4,8,7]
  const value=values[n-1],best=other.indexOf(value-5)
  for(const j of [0,1])for(const i of range(5)){
    const x=(i-2)*1.54,y=j?-.49:1.63,num=(j?other:values)[i]
    const g=a.group(x,y,0,0,j&&i===best?'答对了 · 两数相差五':'白菜上的数是'+num)
    g.add(a.ball(0,0,0,.428,green),a.ball(0,-.13,.153,.357,cream))
    for(const d of [-1,1])g.add(a.ball(.298*d,.143,0,.222,0x2aa26b))
    a.label(String(num),[x,y-.044,.581],0,.328,'#183739')
  }
  a.ring((n-3)*1.54,1.63,.271,.608,gold,1,'先选这一棵')
  if(best<0)for(const i of range(5))a.box((i-2)*1.54,-1.24,0,.588,.095,.183,red,2,'不符合')
  else a.ring((best-2)*1.54,-.49,.271,.608,gold,2,'差是五')
  result(a,best<0?'要找 '+(value-5)+'，这一排没有':value+' − '+(value-5)+' = 5')
}
function story(a:Stage,n:number){
  for(const i of range(16)){
    const x=(i%8-3.5)*.872,y=i<8?1.424:.285
    const apple=a.size(a.fruit(x,y,0,i<n?red:green),.778)
    const c=i<n?n:16-n
    a.move(apple,1,[((i<n?i:i-n)-(c-1)/2)*.776,i<n?1.28:-.174])
  }
  segment(a,-.388*n,.388*n,.562,2,red,'第一部分')
  segment(a,-.388*(16-n),.388*(16-n),-.982,2,green,'第二部分')
  result(a,n+' + '+(16-n)+' = 16，16 − '+n+' = '+(16-n))
}
function page(a:Stage){
  const book=a.book(-2.11,.32,0,sky,0,'第100页是顺序')
  a.size(book,2.32)
  a.animate(0,t=>{book.rotation.x=t*pi/2})
  a.label('第 100 页',[-2.11,.33,.53],0,.38,'#133333')
  for(const i of range(100)){
    const p=a.ball(.35+i%10*.35,1.98-Math.floor(i/10)*.35,0,.128,gold,1,'每粒代表一个')
    a.animate(1,t=>{p.scale.setScalar(Math.min(1,Math.max(0,t*100-i)))})
  }
  segment(a,-3.76,-.53,-1.28,2,sky,'位置')
  segment(a,.161,3.68,-1.28,2,gold,'数量')
  result(a,'第 100 页表示顺序，100 粒表示数量')
}
function flags(a:Stage,n:number){
  for(const i of range(8)){
    const x=-3.81+i*1.088
    a.label(String(i*10),[x,-.797],0,.388)
    a.box(x,-.22,0,.044,.44,.114,cream,0,'一大格表示十')
    if(i<7)for(let j=1;j<10;j++)a.box(x+j*.1088,-.22,0,.017,.162,.08,cream,0,'一小格表示一')
  }
  const x=-3.81+n*.1088
  a.box(0,-.22,0,7.68,.047,.095,cream)
  const g=a.group(-3.81,.641,0,0,'旗杆位置')
  g.add(a.drum(0,0,0,.034,1.66,wood),a.box(.46,.497,0,.901,.528,.072,red))
  a.move(g,1,[x,.641])
  const right=n%10>=5
  const close=Math.round(n/10)*10
  if(n%10===5)segment(a,x-.544,x+.544,-1.311,2,gold,'两边一样近')
  else segment(a,x,x+.1088*(close-n),-1.311,2,right?gold:green,'更短的一边')
  result(a,n%10===5?'旗在两端的正中间':n+' 更接近 '+close)
}
function digit(a:Stage,n:number){
  frame(a,-1.94,.31,50+n,0,2)
  frame(a,1.94,.31,58,1,2)
  const side=n<8?1:n>8?-1:0
  if(side)a.ring(-side*1.94+.524,.074,.412,1.167,gold,2,'个位数字较小')
  else segment(a,-3.24,3.24,-1.63,2,green,'一样多')
  result(a,58+(n<8?' > ':n===8?' = ':' < ')+(50+n))
}
function score(a:Stage,n:number){
  for(const [i,m] of [5,28,40,8,52].entries()){
    const x=(i-2)*1.51
    a.box(x,-.49,0,1.32,.99,.51,wood,0,'得数是'+m+'的算式放这里')
    a.label(String(m),[x,-.497,.362],0,.437)
    if(m!==8){
      const chip=a.ball(x,1.6,0,.279,green,1,'已有匹配的算式')
      a.move(chip,1,[x,.31,.1])
    }
  }
  const b=a.ball(1.51,1.6,0,.279,gold,2,'可送到八号盒')
  a.move(b,2,[1.51,.31,.1])
  for(const i of range(n))a.ball((i-(n-1)/2)*.369,1.76,.1,.126,i<8?sky:red,2,'红色表示拿走的')
  result(a,n+' − '+(n-8)+' = 8')
}
function fishing(a:Stage,n:number){
  a.box(0,.36,-.43,7.672,3.64,.36,0x245a6b,0,'鱼塘')
  for(const i of range(28)){
    const x=(i%7-3)*.983,y=1.567-Math.floor(i/7)*.801
    const c=i<n?gold:sky,obj=a.group(x,y,0,0,i<n?'已钓到':'还需要钓')
    obj.add(a.ball(0,0,0,.251,c),a.ball(-.245,.082,0,.111,c),a.ball(-.245,-.082,0,.111,c),a.ball(.088,.061,.204,.041,navy))
    if(i<n)a.animate(1,t=>{obj.scale.setScalar(1-.76*t)})
    else a.ring(x,y,.33,.348,cream,2,'还差的一条',.023)
  }
  result(a,'28 − '+n+' = '+(28-n)+' 条')
}
export const moreLower:[string,Entry[]][]=[
  ['第一单元',[
    adjust('图案设计 · 三角形风车',['叶片数',3,6,4],['定中心','排一圈','转起来'],n=>({
      steps:['把三角形的一个顶点放到转轴处。','让'+n+'个一样的三角形绕同一个点排好。','转动风车，每一片的形状都没变。'],demo:a=>pinwheel(a,n)
    })),
    ['七巧板自由拼 · 扬帆出海','选板 先把七块板分开看。','上半部 用两块大三角形拼成船帆。','下半部 其余五片顺次靠拢，拼出船身。',sail],
  ]],
  ['第二单元',[
    ['天鹅在哪一边 · 按位置分','看全图 十五只天鹅分在左右两边。','按位置排 左边的七只排在上排，右边的排在下排。','求右边 十五减七得八，和天鹅的颜色无关。',a=>flock(a,true)],
    ['天鹅是什么颜色 · 同一群换个分法','仍是同一群 这次不看位置，按颜色分。','找白天鹅 白天鹅六只，排在上面。','求黑天鹅 十五减六，黑天鹅是九只。',a=>flock(a,false)],
    adjust('水上和水下 · 补上跃起的条数',['跃起几条',3,6,5],['合计','观察','求水下'],n=>({
      steps:['池中一共十二条小鱼。','假设有'+n+'条跳出水面。','水面下是另一部分，还有'+(12-n)+'条。'],demo:a=>water(a,n)
    })),
    adjust('写出三道差相同的减法',['指定得数',6,8,7],['确定差','去掉多的','验证'],n=>({
      steps:['从十一、十二、十三分别减去一个数，差都要是'+n+'。','三排应分别拿走'+(11-n)+'个、'+(12-n)+'个和'+(13-n)+'个。','留下的部分一样长，都有'+n+'个。'],demo:a=>gap(a,n)
    })),
    adjust('帮小兔挑白菜 · 能否配出差五',['上排位置',1,5,1],['读菜地','看上排','检查下排'],n=>{
      const value=[14,13,15,12,16][n-1],want=value-5
      return {steps:['上排和下排各选一棵，两数要相差五。','上面选择'+value+'，下面应该找'+want+'。',want>9?'下排没有这个数，换一个试试。':'点选下排的'+want+'，正好相差五。'],demo:a=>garden(a,n)}
    }),
    adjust('用三个数讲一个加减故事',['红苹果数',6,10,7],['说总数','编加法','编减法'],n=>({
      steps:['篮子里有十六个苹果。','红苹果'+n+'个和绿苹果'+(16-n)+'个，合起来十六个。','如果只知道总数和红苹果数，十六减'+n+'就能求出绿苹果数。'],demo:a=>story(a,n)
    })),
  ]],
  ['第三单元',[
    ['生活中的一百 · 顺序还是数量','看书页 翻到第一百页，说的是页码。','数物品 一百粒珠子说的是珠子的数量。','辨别 带第字通常指顺序，要结合情境理解。',page],
    adjust('估计旗杆的位置 · 接近哪一个整十数',['旗杆位置',31,39,36],['读刻度','找旗杆','看距离'],n=>({
      steps:['大刻度每格十，小刻度每格一。','旗杆在三十右边第'+(n-30)+'个小格。',n===35?'正好在三十与四十中间。':n<35?'更靠近三十。':'更靠近四十。'],demo:a=>flags(a,n)
    })),
    adjust('给不等式填个位 · 五十八要更大',['右边个位',0,9,7],['条件','试填','判断'],n=>({
      steps:['想让五十八大于右边的五十几。','十位相同，只比八和'+n+'。',n<8?'这次成立，零到七都可以填。':n===8?'两个数相等，不符合要求。':'右边反而更大了，把个位改小一些。'],demo:a=>digit(a,n)
    })),
    adjust('给空盒送算式 · 得数要是八',['从几开始减',10,17,13],['看盒号','找缺口','补充算式'],n=>({
      steps:['盒子上标的是要放进去的算式的得数。','四个盒子都收到了算式，只有八号没有。','从'+n+'里去掉'+(n-8)+'个红点，就能给八号盒送一道减法。'],demo:a=>score(a,n)
    })),
    adjust('钓满二十八条 · 还差几条',['已经钓到',15,25,20],['目标','已完成','剩下'],n=>({
      steps:['要钓够二十八条鱼。','金色的'+n+'条表示已经钓到的。','还要钓'+(28-n)+'条，合起来才够。'],demo:a=>fishing(a,n)
    })),
  ]],
  ['第四单元',[
    adjust('把和与一个数比较 · 超过四十了吗',['加几',1,9,4],['先算左边','再看标线','填符号'],n=>({
      steps:['三十六加'+n+'，得到'+(36+n)+'。','图中的竖线标出四十。',n===4?'正好到线，填等号。':n>4?'越过了线，填大于号。':'还没到线，填小于号。'],demo:a=>limit(a,36,n,40)
    })),
    adjust('先猜差的十位 · 是七还是八',['减去几个一',1,9,6],['看个位','判断退位','算差'],n=>({
      steps:['八十四的个位是四。',n>4?'四不够减，十位会退成七。':'四够减，十位还是八。','八十四减'+n+'，得'+(84-n)+'。'],demo:a=>predict(a,n)
    })),
    adjust('包点心 · 从计划里减去已经做的',['包好的个数',1,9,7],['计划','去掉做完的','还要做'],n=>({
      steps:['一共要包三十个点心。','已经做好'+n+'个。','没有完成的还剩'+(30-n)+'个。'],demo:a=>pastry(a,n)
    })),
    adjust('一批货换两种箱子 · 哪种能装满更多箱',['一共有几个',21,40,30],['看总数','大箱','小箱'],n=>({
      steps:['同样的'+n+'件货，比较两种装法。','每箱十个，可以装满'+Math.floor(n/10)+'箱。','每箱六个，可以装满'+Math.floor(n/6)+'箱，剩下'+n%6+'个。'],demo:a=>packing(a,n)
    })),
    adjust('家长会排座位 · 缺了几把椅子',['要来几人',37,45,42],['看安排','数空位','补齐'],n=>({
      steps:['要来'+n+'人，每人需要一把椅子。','原来放了三十把。','还得再摆'+(n-30)+'把，才能刚好坐下。'],demo:a=>chairs(a,n)
    })),
    adjust('算式里的空格 · 加几和减几才相等',['两边同时填几',0,10,5],['出发','相向走','检查'],n=>({
      steps:['左边从二十五开始加，右边从三十五开始减。','两边都填'+n+'，得到'+(25+n)+'和'+(35-n)+'。',n===5?'都到了三十，等式成立。':n<5?'两边还没相遇，应把填的数调大。':'两边已经交错，应把填的数调小。'],demo:a=>meet(a,n)
    })),
  ]],
  ['第五单元',[
    ['同一张卡片 · 两个数的和与差','看卡片 选出四十五和二十七。','合起来 相加得到七十二。','比较 用四十五减二十七，差是十八。',a=>sumDifference(a,45,27)],
    adjust('选算式 · 得数比五十大还是小',['减去的数',35,48,44],['算差','对照','分类'],n=>({
      steps:['九十减'+n+'，先算出差是'+(90-n)+'。','拿差和五十比较。',n===40?'相等，两边都不放。':n<40?'比五十大，放进大于五十的一组。':'比五十小，放进小于五十的一组。'],demo:a=>limit(a,90,-n,50)
    })),
    ['体育活动统计 · 三组人数怎样合计','看前两组 三组同学不重复，前两组有二十八人和十一人。','先求两组 二十八加十一是三十九。','再加第三组 再加五十九，参加活动的共有九十八人。',a=>clubs(a,28,11,59)],
    ['比算式 · 一个数增加，另一个减少','先算 六十七加九等于七十六。','移一移 把第二部分的两个移到第一部分，变成六十九加七。','检查 只改变分法，和还是七十六。',a=>conserve(a,67,9,2)],
    adjust('飞出鸽舍 · 二十四只里飞出几只',['飞出只数',5,12,8],['数鸽子','飞走','留下'],n=>({
      steps:['原来有二十四只鸽子。','飞出'+n+'只，鸽舍里就少了'+n+'只。','现在还有'+(24-n)+'只。'],demo:a=>doves(a,n)
    })),
  ]],
  ['第六单元',[
    adjust('两年记录 · 后一年比前一年多',['多几次',10,19,16],['找参照','接上多的','核对'],n=>({
      steps:['看发射次数统计，假设第一年三十九次。','第二年比第一年多'+n+'次。','合并同样多的和新增的，共'+(39+n)+'次。'],demo:a=>years(a,n)
    })),
  ]],
  ['欢乐购物街',[
    adjust('交换角色 · 买两件又卖两件',['第二次卖出收入',2,9,5],['开始','买入','卖出'],n=>({
      steps:['带二十元参加班里的购物活动。','先买两件，分别花三元和四元，还剩十三元。','卖掉两件旧玩具，收到两元和'+n+'元，手里现在有'+(15+n)+'元。'],demo:a=>ledger(a,n)
    })),
  ]],
  ['复习与关联',[
    ['九十的两个邻居 · 跨过整十','先摆中间 九个十是九十。','往前一个 九十减一，退一个十，变成八十九。','往后一个 九十加一是九十一。',a=>{
      for(const [s,num] of [90,89,91].entries()){
        const x=(num-90)*2.84
        frame(a,x,.31,num,s,2);a.label(String(num),[x,2.19],s,.48)
      }
    }],
    adjust('计算接力 · 先减再加再减',['第一步减几',11,19,16],['第一棒','第二棒','第三棒'],n=>({
      steps:['二十先减'+n+'，得'+(20-n)+'。','把上一步的数加三十七，得到'+(57-n)+'。','最后再减五，得到'+(52-n)+'。'],demo:a=>relay(a,n)
    })),
    adjust('拼四辆车 · 已有的图形够不够',['每辆用几个圆',3,5,4],['先看一辆','总需要','还缺'],n=>({
      steps:['假设每辆车要'+n+'个圆。','四辆合起来需要'+4*n+'个。','已经有九个，还需要'+(4*n-9)+'个。'],demo:a=>wheels(a,n)
    })),
    adjust('学期回顾 · 记录自己的学习表现',['给自己几朵花',1,5,3],['想一想','选一选','说一说'],n=>({
      steps:['回忆一次你发现并改正计算错误的经历。','根据检查习惯给自己选'+n+'朵花。','想想下次怎样检查个位和十位，有疑问可以和同学讨论。'],demo:a=>review(a,n)
    })),
  ]],
]
function limit(a:Stage,x:number,b:number,k:number){
  const total=x+b
  for(const i of range(Math.max(x,total))){
    const j=i%50,r=Math.floor(i/50)
    const y=1.13-r*1.11
    const o=a.box((j-24.5)*.144,y,0,.125,.688,.274,i<Math.min(x,total)?sky:b>0?gold:red,0,'一个单位')
    if(i>=Math.min(x,total))a.animate(0,t=>{o.scale.setScalar(b>0?t:1-t)})
  }
  a.box((k-25)*.144,.523,0,.055,2.747,.38,cream,1,'比较标准')
  a.label(String(k),[(k-25)*.144,2.2],1,.394)
  a.ring(((total-1)%50-24.5)*.144,total>50?.02:1.13,.288,.39,gold,2,'最后一格')
  result(a,x+(b>0?' + ':' − ')+Math.abs(b)+(total===k?' = ':total>k?' > ':' < ')+k)
}
function predict(a:Stage,n:number){
  frame(a,-2,.18,84,0,2)
  a.ring(-1.474,-.549,.25,.68,n>4?red:green,1,'个位有四颗')
  frame(a,2,.18,84-n,2,2)
  result(a,'84 − '+n+' = '+(84-n))
}
function pastry(a:Stage,n:number){
  for(const i of range(30)){
    const x=(i%10-4.5)*.752,y=1.657-Math.floor(i/10)*1.062
    a.ring(x,y,0,.316,cream,0,'一个空位',.029)
    if(i<n){
      const g=a.group(x,y,.18,1,'做好的点心')
      for(const j of range(6))g.add(a.ball(.119*Math.cos(j*pi/3),.119*Math.sin(j*pi/3),0,.149,gold))
      g.add(a.ball(0,0,.078,.133,red))
    }else a.ball(x,y,.19,.102,sky,2,'还要做一个')
  }
  result(a,'30 − '+n+' = '+(30-n)+' 个')
}
function packing(a:Stage,n:number){
  for(const [side,k] of [10,6].entries()){
    const x=side?2.16:-2.16
    for(const i of range(n)){
      const j=Math.floor(i/k)
      const obj=a.ball(x+(i%5-2)*.29,2.13-Math.floor(i/5)*.444,0,.14,side?gold:sky,0,'一件货')
      a.move(obj,side+1,[x+(i%k-(k-1)/2)*.336,1.94-j*.583])
      if(i%k===k-1)a.box(x,1.94-j*.583,-.19,k*.345,.467,.227,wood,side+1,'一只装满的箱子')
    }
  }
  result(a,'大箱 '+Math.floor(n/10)+' 箱，小箱 '+Math.floor(n/6)+' 箱')
}
function chairs(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i%10-4.5)*.769,y=1.97-Math.floor(i/10)*.799
    a.box(x,y,-.211,.66,.71,.061,navy,0,'一个座位')
    if(i>=30)a.ring(x,y,.09,.325,gold,1,'还差的椅子',.023)
    const seat=a.group(x,y,0,i>=30?2:0,'一把椅子')
    seat.add(a.box(0,.162,0,.386,.217,.081,wood),a.box(0,-.047,.103,.44,.089,.27,sky))
    for(const d of [-1,1])seat.add(a.drum(.14*d,-.176,0,.031,.264,cream))
  }
  result(a,n+' − 30 = '+(n-30)+' 把')
}
function meet(a:Stage,n:number){
  for(const i of range(11)){
    const x=(i-5)*.716
    a.label(String(i+25),[x,.34],0,.382)
    a.box(x,.34,-.19,.04,2.335,.11,0x367e7a,0,'一个刻度')
  }
  a.move(a.ball(-3.58,1.16,0,.286,gold,0,'从二十五往右'),1,[-3.58+n*.716,1.16])
  a.move(a.ball(3.58,-.494,0,.286,sky,0,'从三十五往左'),1,[3.58-n*.716,-.494])
  if(!n)for(const d of [-1,1])a.ring(3.58*d,d<0?1.16:-.494,.31,.371,cream,1,'填零，停在原地')
  a.rod([-3.58+n*.716,1.16,.24],[3.58-n*.716,-.494,.24],.047,n===5?green:red,2,'上下对齐时相等')
  result(a,'25 + '+n+(n===5?' = ':n>5?' > ':' < ')+'35 − '+n)
}
function sumDifference(a:Stage,x:number,y:number){
  for(const i of range(x+y)){
    const k=i<x?i:i-x
    const o=a.ball(-3.69+k%15*.516,(i<x?1.94:-.177)-Math.floor(k/15)*.538,0,.187,i<x?sky:gold,0,'一颗计数珠')
    a.move(o,1,[-3.69+i%15*.516,1.94-Math.floor(i/15)*.538])
    if(i<y||i>=x)a.animate(2,t=>{o.scale.setScalar(1-.79*t)})
    else a.ring(-3.69+k%15*.516,1.94-Math.floor(k/15)*.538,.21,.222,green,2,'多出的一颗',.023)
  }
  result(a,'和是 '+(x+y)+'，差是 '+(x-y))
}
function clubs(a:Stage,x:number,y:number,z:number){
  for(const i of range(x+y+z)){
    const g=i<x?0:i<x+y?1:2
    const o=a.ball((i%10-4.5)*.427,2.121-Math.floor(i/10)*.382,0,.162,[sky,gold,red][g],g,'一个人')
    a.move(o,g,[o.position.x,o.position.y],.47)
  }
  result(a,x+' + '+y+' + '+z+' = '+(x+y+z)+' 人')
}
function conserve(a:Stage,x:number,y:number,n:number){
  for(const i of range(x+y)){
    const px=-3.761+i%19*.408,py=1.778-Math.floor(i/19)*.721
    const o=a.box(px,py,0,.383,.583,.269,i<x?sky:gold,0,'一格')
    if(i>=x&&i<x+n){
      a.animate(1,t=>{o.position.z=t*.328})
      a.box(px,py,.485,.355,.538,.093,sky,1,'从第二部分移来的')
    }
  }
  segment(a,-3.96,3.79,-1.137,2,cream,'总量不变')
  result(a,x+' + '+y+' = '+(x+n)+' + '+(y-n))
}
function doves(a:Stage,n:number){
  for(const i of range(24)){
    const x=(i%8-3.5)*.892,y=1.71-Math.floor(i/8)*1.178
    const dove=a.size(bird(a,x,y,cream,0,'鸽子'),.644)
    if(i<n)a.animate(1,t=>{dove.position.set(x+t,y+1.44*t,0);dove.scale.setScalar(.644*(1-t))})
  }
  segment(a,-3.717,3.717,-1.402,2,green,'留在鸽舍的')
  result(a,'24 − '+n+' = '+(24-n)+' 只')
}
function years(a:Stage,n:number){
  for(const row of [0,1])for(const i of range(row?39+n:39)){
    const x=(i%10-4.5)*.34+(row?2.19:-2.19),y=-1.36+Math.floor(i/10)*.568
    const g=a.group(x,y,0,row,'一次记录')
    g.add(a.drum(0,0,0,.097,.297,i<39?sky:gold),a.solid(new a.T.ConeGeometry(.096,.154,8),red,[0,.209,0],0))
    if(i>=39)a.animate(2,t=>{g.position.y=y+.19*t})
  }
  result(a,'39 + '+n+' = '+(39+n)+' 次')
}
function ledger(a:Stage,n:number){
  for(const i of range(15+n)){
    const x=(i%9-4)*.815,y=1.72-Math.floor(i/9)*1.149
    const coin=a.drum(x,y,0,.322,.152,i<13?gold:sky,i<13?0:2,'一元')
    coin.rotation.x=pi/2
  }
  for(let i=13;i<20;i++){
    const out=a.drum((i%9-4)*.815,1.72-Math.floor(i/9)*1.149,0,.322,.152,red,0,'要花的一元')
    out.rotation.x=pi/2
    a.animate(1,t=>{out.scale.setScalar(1-t)})
  }
  result(a,'20 − 3 − 4 + 2 + '+n+' = '+(15+n)+' 元')
}
function relay(a:Stage,n:number){
  for(const [i,v] of [20-n,57-n,52-n].entries()){
    const x=(i-1)*2.48
    for(const j of range(v)){
      const o=a.box(x+(j%5-2)*.383,-1.39+Math.floor(j/5)*.352,0,.347,.316,.28,[sky,gold,green][i],i,'第'+(i+1)+'步')
      a.animate(i,t=>{o.scale.y=t})
    }
    a.label(String(v),[x,2.205],i,.44)
  }
  result(a,'20 − '+n+' + 37 − 5 = '+(52-n))
}
function wheels(a:Stage,n:number){
  for(const i of range(4*n)){
    const cx=Math.floor(i/n)%2*3.98-1.99,y=1.27-Math.floor(i/(2*n))*1.612
    if(i%n===0)a.box(cx,y+.468,0,3.38,.609,.544,sky,0,'车身')
    const rim=a.ring(cx+(i%n-(n-1)/2)*.661,y,.337,.223,i<9?gold:red,i<9?1:2,i<9?'已有的轮子':'还缺的轮子')
    a.animate(i<9?1:2,t=>{rim.scale.setScalar(t)})
  }
  result(a,4*n+' − 9 = '+(4*n-9)+' 个')
}
function review(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.512
    a.drum(x,-.392,0,.047,1.677,green,0,'我的学习记录')
    for(const k of range(5)){
      const q=k*2*pi/5
      const o=a.ball(x+.351*Math.sin(q),.856+.351*Math.cos(q),0,.25,i<n?red:cream,1,'花瓣')
      a.animate(1,t=>{o.scale.setScalar(t)})
    }
    if(i<n)a.ball(x,.856,.065,.241,gold,2,'我选的一朵')
  }
  result(a,'我给自己 '+n+' 朵花')
}
