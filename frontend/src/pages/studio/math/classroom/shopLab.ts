import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,navy,wood,range,pi } from './stage.ts'

// 使用彩色教学筹码，只标面值和单位。
function cash(a:Stage,x:number,y:number,v:number,s:number,unit='元'){
  const coin=a.drum(x,y,0,.399,.131,unit==='角'?sky:unit==='分'?green:v>=10?red:gold,s,v+unit)
  coin.rotation.x=pi/2
  const face=a.label(v+unit,[x,y,.13],s,.261,'#142533')
  for(const o of [coin,face])a.move(o,s,[x,y],.39)
}
function exchange(a:Stage,from:number,to:number,unit:string,lower:string){
  const count=from*(lower===unit?1:10)/to
  cash(a,-3.46,.31,from,0,unit)
  a.label('换成',[-2.32,.31],0,.36)
  for(const i of range(count)){
    const cols=Math.min(count,5)
    const x=1.13+.99*(i%cols-(cols-1)/2),y=.37+.976*((Math.ceil(count/cols)-1)/2-Math.floor(i/cols))
    cash(a,x,y,to,1,lower)
    if(i%cols===cols-1)segment(a,x-(cols-1)*.99-.395,x+.395,y-.446,2,cream,'一排有'+cols+'个')
  }
  result(a,from+unit+' 可换 '+count+' 个 '+to+lower)
}
function pocket(a:Stage,n:number,fine:boolean){
  const count=fine?4:3
  for(const row of [0,1]){
    const k=row?n:count
    const g=a.box(0,1.23-1.84*row,-.24,7.97,1.27,.26,navy,row,row?'小单位':'大单位')
    a.animate(row,t=>{g.scale.x=t})
    for(const i of range(k))cash(a,(i-(k-1)/2)*.932,1.24-row*1.84,1,row,fine?row?'分':'角':row?'角':'元')
  }
  a.box(0,.32,0,7.31,.077,.133,cream,2,'不同单位分开数')
  result(a,count+(fine?' 角 ':' 元 ')+n+(fine?' 分':' 角'))
}
function goods(a:Stage,x:number,y:number,k:number,s:number){
  if(!k){
    const car=a.size(a.cart(x,y,red,s,'玩具车'),.78)
    a.move(car,s,[x,y],.42)
  }else if(k===1){
    const o=a.book(x,y,0,sky,s,'图画书')
    a.animate(s,t=>{o.rotation.x=.89*t})
  }else if(k===2){
    a.actor(x,y,green,s,'布娃娃',.65)
  }else{
    for(const i of range(3)){
      const g=a.group(x+(i-1)*.39,y,0,s,'彩色笔')
      g.add(a.drum(0,0,0,.119,1.07,[gold,red,green][i]),a.solid(new a.T.ConeGeometry(.12,.27,12),cream,[0,.67,0],0))
      a.animate(s,t=>{g.rotation.z=(1-i)*.3*t})
    }
  }
}
function wallet(a:Stage,k:number){
  const [i,j]=[[0,1],[1,3],[0,2],[2,3],[1,2],[0,3]][k-1]
  const prices=[14,6,8,5]
  const sum=prices[i]+prices[j]
  for(const h of range(4)){
    const x=(h-1.5)*1.98
    goods(a,x,1.42,h,0)
    a.label(prices[h]+' 元',[x,.346],0,.39)
    if(h===i||h===j)a.ring(x,1.36,.97,.932,gold,1,'购物篮里的商品',.041)
  }
  for(const h of range(20)){
    const x=(h-9.5)*.377
    a.ball(x,-.56,0,.139,h<sum?gold:green,1,h<sum?'要付的一元':'剩下的一元')
  }
  segment(a,-3.8,-3.8+sum*.377,-1.15,2,sum>20?red:green,'两件共'+sum+'元')
  result(a,prices[i]+' + '+prices[j]+' = '+sum+' 元，'+(sum>20?'差 '+(sum-20)+' 元':sum===20?'刚好够':'剩 '+(20-sum)+' 元'))
}
function stall(a:Stage){
  for(const [j,color] of [sky,gold,green].entries()){
    const x=(j-1)*2.86
    const g=a.group(x,-.27,0,j,['图书摊','玩具摊','换零钱'][j])
    g.add(a.box(0,-.43,0,2.48,1.01,1,wood))
    for(const d of [-1,1])g.add(a.drum(d*1.09,.43,0,.066,2.28,cream))
    for(const i of range(7))g.add(a.box((i-3)*.366,1.63,0,.363,.42,1.14,i%2?cream:color))
    a.label(['书摊','玩具','换零钱'][j],[x,-.74,.58],j,.38)
    if(j===2){cash(a,x-.45,.39,1,j);cash(a,x+.45,.39,5,j)}
    else goods(a,x,.296,1-j,j)
  }
  result(a,'选货、结账、换零钱')
}
function trade(a:Stage,n:number,seller:boolean){
  const price=n,change=10-n
  goods(a,-2.85,.7,seller?2:0,0)
  a.label(n+' 元',[-2.85,-.46],0,.46)
  a.actor(3.13,.6,sky,0,'顾客',.65)
  const disc=a.drum(2.02,1.04,.31,.473,.122,gold,1,'顾客付出十元')
  disc.rotation.x=pi/2
  for(const o of [disc,a.label('10 元',[2.02,1.04,.44],1,.31,'#162439')])a.move(o,1,[-1.41,1.04],.82)
  for(const i of range(change)){
    const x=.34+i*.82
    const c=a.drum(-1.43,-.61,.32,.36,.121,sky,2,'找回一元')
    c.rotation.x=pi/2
    for(const o of [c,a.label('1元',[-1.43,-.61,.45],2,.26,'#162439')])a.move(o,2,[x,-.61],.64)
  }
  if(!change)a.ring(-1.41,1.04,.52,.61,green,2,'不用找零')
  result(a,seller?'卖出 '+price+' 元，找回 '+change+' 元':'付 10 元，找回 '+change+' 元')
}
function exact(a:Stage,n:number){
  goods(a,-2.7,.53,1,0)
  a.label('3 元 '+n+' 角',[-2.7,-.57],0,.411)
  for(const i of range(3))cash(a,.27+i*1.04,1.21,1,1)
  for(const i of range(n))cash(a,1.31+(i-(n-1)/2)*.99,-.41,1,2,'角')
  result(a,'刚好付清，不用找零')
}
function books(a:Stage,n:number){
  const prices=[5,6,8,7],left=n-1,other=prices.indexOf(13-prices[left])
  for(const [i,p] of prices.entries()){
    const x=(i-1.5)*1.98
    const b=a.book(x,.58,0,[sky,gold,red,green][i],0,i===other?'答对了 · 和选中的书合计十三元':p+' 元的书')
    a.animate(0,t=>{b.rotation.x=t*1.14})
    a.label(p+' 元',[x,-.54],0,.42)
    if(i===left||i===other)a.ring(x,.57,.87,.93,i===left?gold:green,i===left?1:2,i===left?'第一本':'第二本')
  }
  result(a,prices[left]+' + '+prices[other]+' = 13 元')
}
function hall(a:Stage){
  a.box(0,-1.1,0,7.31,.31,2.23,wood,0,'正面台阶')
  for(const j of range(3))a.box(0,-1.36-j*.129,.33+j*.23,7.55+j*.27,.132,2.64,cream,0,'台阶')
  for(const i of range(12)){
    const x=(i-5.5)*.561
    const col=a.drum(x,.07,.13,.143,2.12,cream,1,'立柱示意')
    a.animate(1,t=>{col.scale.y=t;col.position.y=-.99+t*1.06})
  }
  for(const d of [-1,1])a.box(d*3.39,.12,-.22,.476,2.19,1.79,gold,1,'两侧墙体')
  a.box(0,1.34,0,7.64,.477,2.2,wood,2,'屋顶')
  a.box(0,1.66,0,7.17,.17,2.18,cream,2,'屋檐')
  const disk=a.drum(0,1.31,1.16,.317,.111,red,2,'正中位置')
  disk.rotation.x=pi/2
  result(a,'人民大会堂 · 建筑轮廓示意')
}
export const shopLab:Entry[]=[
  adjust('带二十元逛摊位 · 选两件商品',['购物组合',1,6,1],['先看标价','挑选','核对预算'],n=>{
    const pair=[[14,6],[6,5],[14,8],[8,5],[6,8],[14,5]][n-1],sum=pair[0]+pair[1]
    return {steps:['手里有二十元，换一种组合试一试。','金圈选中的两件共'+sum+'元。',sum>20?'差'+(sum-20)+'元，换便宜一些的。':sum===20?'二十元刚好够。':'还能剩'+(20-sum)+'元。'],demo:a=>wallet(a,n)}
  }),
  ['五元能换几个一元','认面值 一个筹码代表五元。','换一换 用一元的筹码换，要拿五个。','检查 数量变了，总钱数没变。',a=>exchange(a,5,1,'元','元')],
  ['二十元全换一元 · 怎样数得快','读金额 要换开二十元。','排一排 一排放五个一元的筹码。','数一数 四排共有二十个，每个一元。',a=>exchange(a,20,1,'元','元')],
  adjust('把元和角分别数清楚',['一角的个数',1,8,5],['数元','数角','合读'],n=>({
    steps:['上排是三个一元。','下排有'+n+'个一角。','把不同的单位分别读出来，是三元'+n+'角。'],demo:a=>pocket(a,n,false)
  })),
  adjust('把角和分分别数清楚',['一分的个数',1,8,6],['数角','数分','合读'],n=>({
    steps:['上排一共四角。','下排是'+n+'个一分。','合起来读作四角'+n+'分，别把分读成角。'],demo:a=>pocket(a,n,true)
  })),
  ['换零钱 · 一元换两个五角','认单位 左边是一元。','兑换 两个五角合起来是十角。','确认 十角和一元表示的钱数相同。',a=>exchange(a,1,5,'元','角')],
  ['换零钱 · 一角换成二分','认单位 一角就是十分。','分组 把十分分成每份二分。','核对 五个二分合起来正好一角。',a=>exchange(a,1,2,'角','分')],
  ['换整钞 · 两个十元合起来','原金额 有二十元。','按十数 十元再加十元。','验证 可以换两个十元。',a=>exchange(a,20,10,'元','元')],
  ['换整钞 · 二十元还能怎么换','改面额 这次都要五元的。','累加 五元、十元、十五元、二十元。','结论 四个五元就是二十元。',a=>exchange(a,20,5,'元','元')],
  ['混合兑换 · 保留一个五元','待换 有十元需要换开。','第一步 先拿一个五元。','第二步 再拿五个一元，合起来正好十元。',a=>{
    cash(a,-3.21,.46,10,0);cash(a,-1.56,.46,5,1)
    for(const i of range(5))cash(a,.14+i*.871,.46,1,2)
    result(a,'10 元 = 5 元 + 5 个 1 元')
  }],
  ['布置购物街 · 摊位和零钱兑换处','先分区 左边摆好书摊，写清楚卖什么。','再摆货 中间放玩具，买家可以到这里选货。','准备零钱 右边设置兑换处，方便买卖双方找零钱。',stall],
  adjust('买入记录 · 付款和标价分开记',['车价',6,10,7],['看车价','实际付出','实际找回'],n=>({
    steps:['玩具车标价'+n+'元。','顾客付十元，付款栏记十元。','找零栏记'+(10-n)+'元，用十元减去找零，正好是车价。'],demo:a=>trade(a,n,false)
  })),
  adjust('卖出记录 · 收到的钱全是货款吗',['玩偶价格',6,10,8],['商品','收钱','找钱'],n=>({
    steps:['布娃娃卖'+n+'元。','收到十元。','应找回'+(10-n)+'元，真正收到的货款是'+n+'元。'],demo:a=>trade(a,n,true)
  })),
  adjust('买书正好付清 · 元与角分别凑',['价格中的角',1,5,2],['读标价','先付整元','再付零头'],n=>({
    steps:['这本书的价格是三元'+n+'角。','先付三个一元。','再给'+n+'个一角，刚好付清。'],demo:a=>exact(a,n)
  })),
  adjust('两本书共十三元 · 还有哪一种选法',['第一本书的位置',1,4,1],['看价格','先选一本','找另一本'],n=>{
    const p=[5,6,8,7][n-1]
    return {steps:['要选两本，恰好用完十三元。','第一本'+p+'元，点一下价格正好是余下钱数的书。','另一本'+(13-p)+'元，换个顺序买，仍是同一对书。'],demo:a=>books(a,n)}
  }),
  ['人民币小讲堂 · 百元背面的建筑','观察 看百元人民币背面的人民大会堂，先找台阶。','看立柱 柱子在正面整齐排列，支撑上方的屋檐。','讲一讲 对照简化模型，说说从哪里能认出这座建筑。',hall],
]
