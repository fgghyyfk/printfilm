import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,red,violet,wood,cream,navy,pi } from './stage.ts'

export function frame(a:Stage,x:number,y:number,n:number,s:number,columns=3){
  const digits=String(n).padStart(columns,'0')
  const g=a.group(x,y,0,s,'计数器上的数是'+n)
  g.add(a.box(0,-1.35,0,columns*1.08,.2,.5,wood))
  for(const j of range(columns)){
    const px=(j-(columns-1)/2)*1.05,d=Number(digits[j]),place=columns-j-1
    const name=['个位','十位','百位'][place]
    g.add(a.drum(px,.06,0,.039,2.64,cream))
    a.label(name,[x+px,y-1.68],s,.317)
    for(const i of range(d)){
      const bead=a.drum(px,-1.12+.26*i,0,.356,.218,[sky,gold,green][place],0,name+'上有'+d+'颗')
      g.add(bead)
      a.animate(s,t=>{bead.position.y=-1.12+.26*i+(1-t)*(2.19-.23*i)})
    }
  }
  return g
}
function hundreds(a:Stage,n:number,mode:number){
  const hx=(i:number)=>(i%10-4.5)*.514,hy=(i:number)=>2.17-Math.floor(i/10)*.396
  for(const i of range(100)){
    const v=i+1,d=Math.floor(v/10),r=v%10
    const first=mode===0?d===3:mode===1?d===r:v===n
    const second=mode===0?r===3:mode===1?v%10===0:Math.abs(v-n)===(mode===2?1:10)
    const obj=a.box(hx(i),hy(i),0,.475,.367,.16,0x24676b,0,'第'+v+'格')
    if(first||second){
      const mark=a.box(hx(i),hy(i),.15,.47,.36,.12,first&&second?violet:second?gold:green,first&&!second?1:2,'第'+v+'格')
      a.animate(first&&!second?1:2,t=>{mark.scale.x=t})
    }
    if(mode<2||first||second)a.label(String(v),[obj.position.x,obj.position.y,.25],first&&mode>1?1:second&&mode>1?2:0,.218)
  }
  result(a,mode===0?'33 两个条件都满足':mode===1?'同数码排成斜线，整十数在最右':mode===2?(n-1)+' ← '+n+' → '+(n+1):(n-10)+' 在上，'+(n+10)+' 在下')
}
function buttons(a:Stage,n:number,kind:number){
  for(const i of range(n)){
    const u=i%10,v=Math.floor(i/10),x=(u-4.5)*.69,y=1.93-v*.635
    const g=a.group(x+(v%2?.24:-.24),y+.17*Math.sin(3*i),0,0,'一粒纽扣')
    const token=a.drum(0,0,0,.223,.108,kind===0?sky:i<n-n%10?gold:green)
    token.rotation.x=pi/2
    g.add(token)
    for(const d of [-1,1])g.add(a.ball(d*.083,0,.057,.041,navy))
    a.move(g,v===0?1:2,[x,y,0])
    if(u===9)segment(a,-3.42,3.42,y-.283,v===0?1:2,gold,'整整十粒')
  }
  result(a,Math.floor(n/10)+' 个十，'+n%10+' 个一，共 '+n+' 粒')
}
function tensGrid(a:Stage,n:number,how:number){
  const full=Math.floor(n/10)
  for(const j of range(full+1)){
    if(10*j===n)break
    const g=a.group((j-4.5)*.66,0,0,0,'这一列有'+Math.min(10,n-10*j)+'个')
    for(const i of range(Math.min(10,n-10*j))){
      const y=-1.4+i*.366
      if(how)g.add(a.box(0,y,.01,.53,.245,.34,j>=full?sky:green),a.box(.035,y,.171,.465,.146,.084,cream))
      else g.add(a.box(0,y,0,.47,.335,.32,j>=full?sky:gold))
    }
    if(j<full){
      if(how)a.box((j-4.5)*.66,.238,.244,.092,3.69,.062,gold,1,'十本一捆')
      else a.box((j-4.5)*.66,.238,-.22,.575,3.76,.11,wood,1,'每十个一盒')
      a.label(String(j+1),[(j-4.5)*.66,2.42],1,.31)
    }
    if(j===full)a.move(g,2,[3.77,.4,0],.25)
    if(n%10===0)a.move(g,2,[(j-(full-1)/2)*.66,0])
  }
  if(!how)result(a,'装满 '+full+' 盒，剩下 '+n%10+' 个')
  else result(a,n+' = '+10*full+' + '+n%10)
}
function neighbours(a:Stage,n:number){
  for(const i of range(11)){
    const x=(i-5)*.74
    a.box(x,.16,0,.048,i%5?.24:.52,.18,cream,0,String(70+i))
    a.label(String(70+i),[x,-.48],0,.38)
  }
  const target=(n-75)*.74
  a.move(a.ball(-3.7,.66,0,.25,sky,0,'定位'+n),0,[target,.66],.47)
  segment(a,-3.7,target,1.21,1,green,'离七十有'+(n-70)+'格')
  segment(a,target,3.7,1.21,2,gold,'离八十有'+(80-n)+'格')
  result(a,n===75?'两边一样远':n+' 更接近 '+(n<75?70:80))
}
function numberCards(a:Stage,n:number,seven:boolean){
  const l=seven?7:5,r=n
  for(const i of range(2)){
    const d=i?r:l,x=i?.89:-.89,swap=!seven||n>0
    const card=a.box(x,.45,0,1.58,1.96,.18,i?green:gold,0,'数字'+d)
    const glyph=a.label(String(d),[x,.738,.19],0,.74,'#123632')
    for(const o of [card,glyph])a.move(o,1,[swap?-x:x,o.position.y,o.position.z],i?-1.18:1.18)
    for(const j of range(d)){
      const dx=(j%3-1)*.267,dy=-.255+.156*Math.floor(j/3)
      a.move(a.ball(x+dx,dy,.134,.066,navy,0,'数字对应的点数'),1,[(swap?-x:x)+dx,dy,.134],i?-1.18:1.18)
    }
    if(!swap&&i===1)a.ring(x,.45,.35,.673,red,1,'这张零不能放在十位')
    a.box(x,-1.01,0,.92,.1,.21,cream,2,i?'个位':'十位')
  }
  result(a,r===l?'交换后仍是 '+l+r:r===0?'70，零不能排在两位数的开头':''+l+r+' 和 '+r+l)
}
function transfer(a:Stage,n:number,extremes=false){
  for(const i of range(n+1)){
    const x=(i-n/2)*.84
    a.box(x,.44,-.21,.78,3.11,.23,wood,0,'十位放'+i+'颗')
    for(const j of range(n)){
      const dot=a.ball(x+.173,1.7-.312*j,0,.139,sky,0,'个位的一颗')
      if(j<i){
        a.animate(1,t=>{dot.scale.setScalar(1-t)})
        a.move(a.ball(x+.173,1.7-.312*j,.05,.139,gold,1,'移动到十位'),1,[x-.173,1.7-.312*j],.06)
      }
    }
    a.label(String(n+i*9),[x,-1.43],2,.401)
    if(extremes&&(i===0||i===n))a.ring(x,-1.43,.15,.39,gold,2,i?'最大值':'最小值')
    else a.box(x,-1.71,0,.58,.063,.11,green,2,'第'+(i+1)+'种')
  }
  result(a,n+' 颗珠，能摆 '+(n+1)+' 个数')
}
function scores(a:Stage,n:number){
  for(const side of [-1,1]){
    const x=1.98*side
    const disc=a.drum(x,.28,0,1.47,.17,side<0?sky:green,0,'得分区')
    disc.rotation.x=pi/2
    a.label(side<0?'10 分':'1 分',[x,2.22],0,.44)
    const count=side<0?n:6-n
    for(const i of range(count)){
      const bag=a.box(0,-1.37,.21,.42,.4,.37,gold,side<0?1:2,'命中一个沙包')
      a.move(bag,side<0?1:2,[x+.66*Math.cos(i*2*pi/count),.28+.66*Math.sin(i*2*pi/count)],1)
      bag.rotation.z=i*.37
    }
  }
  result(a,n*10+' + '+(6-n)+' = '+(9*n+6)+' 分')
}
function order(a:Stage){
  for(const [i,n] of [87,31,25,99].entries()){
    const x=(n-60)*.093
    const b=a.ball((i-1.5)*1.84,1.61,0,.22,[red,green,sky,gold][i],0,'数'+n)
    a.move(b,1,[x,.22],.54)
    a.label(String(n),[x,i%2?.86:-.46],1,.39)
  }
  a.box(0,0,-.34,7.61,.066,.18,cream,0,'二十到一百')
  segment(a,(25-60)*.093,(31-60)*.093,-1,2,green,'大一些')
  segment(a,(25-60)*.093,(87-60)*.093,-1.42,2,red,'大得多')
  result(a,'25 < 31 < 87 < 99')
}
function swapTen(a:Stage,n:number,mode:number){
  const a1=mode===0?10*n:mode===1?10*n+ n:n
  const a2=n*10
  if(!mode){
    for(const j of range(10)){
      const x=(j-4.5)*.57
      const obj=a.group(x,j<n?.69:-.19,0,j<n?0:1,'十个小格')
      for(const k of range(10))obj.add(a.box(0,-1.43+k*.317,0,.52,.293,.28,j<n?gold:sky))
      a.move(obj,2,[x,.34])
    }
    result(a,a1+' + '+(100-a1)+' = 100')
  }else{
    frame(a,-2,.21,a1,0,2)
    frame(a,2,.21,a2,1,2)
    a.move(a.ring(-1.47,.24,.42,.45,gold,2,'观察珠子的位置'),2,[1.48,.24])
    result(a,mode===1?a1+' − '+n+' = '+a2:n+' 个一和 '+n+' 个十')
  }
}
export const hundredLab:Entry[]=[
  adjust('估纽扣 · 先排出十粒作参照',['纽扣数',21,56,46],['先估','选一排','再数'],n=>({
    steps:['看这堆纽扣，大约有几十粒？','先对齐十粒，看看这样的十粒能排几排。','整排有'+Math.floor(n/10)+'排，另外有'+n%10+'粒，共'+n+'粒。'],demo:a=>buttons(a,n,0)
  })),
  adjust('整排与散粒 · 判断几十几',['纽扣数',21,49,27],['辨色','按十数','合起来'],n=>({
    steps:['金色纽扣每十粒能排一排。','数出'+Math.floor(n/10)+'个十。','另有'+n%10+'个一，合起来是'+n+'。'],demo:a=>buttons(a,n,1)
  })),
  adjust('相同的数字 · 两个三意思相同吗',['重复的数字',1,9,3],['拨珠','去掉个位','发现'],n=>({
    steps:['两个位置各有'+n+'颗珠子。','拿掉个位的'+n+'颗，十位上的珠子不动。','十位上的'+n+'表示'+n+'个十，也就是'+10*n+'。'],demo:a=>swapTen(a,n,1)
  })),
  adjust('我说你摆 · 几个十和八个一',['十的个数',1,9,5],['听描述','摆珠','写数'],n=>({
    steps:['用计数器摆出'+n+'个十和八个一。','先在十位放'+n+'颗，再在个位放八颗。','从高位读起，写成'+(10*n+8)+'。'],demo:a=>{
      frame(a,-2,.23,n*10,0,2);frame(a,2,.23,n*10+8,1,2)
      const rim=a.ring(2.53,.13,.44,1.08,gold,2,'八个一')
      a.animate(2,t=>{rim.scale.x=t*.41})
      result(a,10*n+' + 8 = '+(10*n+8))
    }
  })),
  ['从九十九到一百 · 百位怎么来','起点 十位、个位都是九。','个位满十 添一颗，个位清空，十位也凑满十颗。','再进一 用十个十换一个百，十位和个位都写零。',a=>{
    const before=frame(a,-2,.15,99,0)
    frame(a,2,.15,100,2)
    const bead=a.ball(-.96,1.83,0,.19,red,1,'新添的一个')
    a.move(bead,1,[-.95,1.36]);a.move(a.ring(-2,.18,.36,.42,green,2,'十个十换成一百'),2,[.95,-.95,.36])
    const ten=a.drum(-2,1.36,0,.35,.21,gold,1,'十个一换一个十')
    a.animate(1,t=>{
      const u=Math.min(1,Math.max(0,(t-.5)*2))
      bead.scale.setScalar(1-u)
      ten.scale.setScalar(u)
      for(const item of before.children)if(item.userData.note.startsWith('十位上'))item.scale.setScalar(1)
      before.userData.note=u===1?'十个十，可以再换成一百':'九个十和九个一'
      for(const item of before.children)if(item.userData.note.startsWith('个位上'))item.scale.setScalar(1-u)
    })
    a.animate(2,t=>{
      if(!t)return
      ten.scale.setScalar(1-t)
      before.userData.note='换成一个百后，十位和个位都是零'
      for(const item of before.children)if(item.userData.note.startsWith('十位上'))item.scale.setScalar(1-t)
    })
    result(a,'99 + 1 = 100')
  }],
  ['一个一、一个十、一个百 · 一颗珠子换位置','右边 个位拨一颗表示一。','中间 放在十位上，一颗表示十。','左边 同样一颗，放在百位就是一百。',a=>{
    for(const i of range(3)){
      const x=(i-1)*3.19
      frame(a,x,.3,10**i,i)
      a.label(String(10**i),[x,2.14],i,.49)
    }
  }],
  adjust('整十合并 · 还缺几个十才是一百',['已经有几个十',1,9,7],['金色','补蓝色','拼成方阵'],n=>({
    steps:['已经摆出'+n+'个十。','再补'+(10-n)+'个十就够十列。','十个十合起来是一百。'],demo:a=>swapTen(a,n,0)
  })),
  adjust('十位与个位 · 数字一样，位置不同',['每次数几颗',1,9,4],['右边','左边','计算'],n=>({
    steps:['看左图，个位'+n+'颗是'+n+'。','右图把'+n+'颗都摆在十位。','同样多的珠子，右图表示'+10*n+'。'],demo:a=>swapTen(a,n,2)
  })),
  adjust('数字和是九 · 从个位倒推十位',['个位数字',0,8,1],['已知','找十位','检验'],n=>({
    steps:['十位和个位两个数字加起来是九，个位是'+n+'。','九减'+n+'得'+(9-n)+'，这是十位数字。','写成'+(90-9*n)+'，合起来恰好九颗。'],demo:a=>{
      frame(a,-2,.28,n,0,2);frame(a,2,.28,90-9*n,1,2)
      segment(a,.94,3.08,-1.67,2,gold,'一共九颗')
      result(a,(9-n)+' 个十和 '+n+' 个一')
    }
  })),
  ['三颗珠 · 怎样得到最大数和最小数','最小 全部放在个位，只表示三。','移动 每次从个位拿一颗放到十位，表示的数增加九。','最大 三颗全在十位是三十，不能再增加了。',a=>transfer(a,3,true)],
  ['百数表涂色 · 两种条件都符合','找规律 每行十格，从一排到一百。','找十位 十位是三的数从三十到三十九。','找个位 个位是三的数每行都有，三十三同时满足两种条件。',a=>hundreds(a,0,0)],
  ['百数表里的斜线与直列','找一找 看看十一、二十二、三十三。','斜线 十位和个位相同的两位数斜着排。','直列 再看最右一列，个位都是零。',a=>hundreds(a,0,1)],
  adjust('百数表填空 · 左右邻居',['中心个位',2,8,5],['定位','看中间','补左右'],n=>({
    steps:['找出五十几所在的一行。','中间是'+(50+n)+'。','左边少一，是'+(49+n)+'，右边多一，是'+(51+n)+'。'],demo:a=>hundreds(a,50+n,2)
  })),
  adjust('百数表填空 · 上下邻居',['中心十位',1,8,4],['找列','找数','填空'],n=>({
    steps:['第八列的个位都是八。','中心格是'+(10*n+8)+'。','上一格减十，是'+(10*n-2)+'，下一格加十，是'+(10*n+18)+'。'],demo:a=>hundreds(a,10*n+8,3)
  })),
  ['比一比 · 二十九为何小于三十','个位 二十九有九个一。','看十位 三十没有零散的珠子，却有三个十。','判断 三个十比两个十和九个一还多一。',a=>{
    frame(a,-2,.26,29,0,2);frame(a,2,.26,30,1,2)
    a.ring(1.47,-.61,.36,.54,gold,2,'三个十')
    result(a,'29 < 30')
  }],
  ['大一些和大得多 · 看数轴上的距离','先摆 四个数是八十七、三十一、二十五和九十九。','排序 越靠右，数越大。','比较 用二十五作参照，三十一只大一些，八十七就大得多。',order],
  adjust('接近哪一个整十数 · 向左右数格',['选一个数',71,79,77],['定位','向左','向右'],n=>({
    steps:['把'+n+'放到七十和八十之间。','往左走'+(n-70)+'格到七十。','往右走'+(80-n)+'格到八十，'+(n===75?'两边一样远。':n<75?'离七十更近。':'离八十更近。')],demo:a=>neighbours(a,n)
  })),
  adjust('先看十位 · 六十两边各有哪些数',['个位上的数字',1,9,3],['左边','右边','比较'],n=>({
    steps:['左边五个十和'+n+'个一，还没到六十。','右边六个十和'+n+'个一，已经超过六十。','所以'+(50+n)+'小于六十，六十小于'+(60+n)+'。'],demo:a=>{
      frame(a,-2,.31,50+n,0,2);frame(a,2,.31,60+n,1,2)
      a.box(0,.26,0,.072,3.2,.098,red,2,'六十分界')
      result(a,(50+n)+' < 60 < '+(60+n))
    }
  })),
  adjust('整十加零散 · 拆出一组加减法',['零散几个',1,9,2],['数整列','分组','读算式'],n=>({
    steps:['三列各有十个，还有'+n+'个没排满一列。','三个十与'+n+'个一合成'+(30+n)+'。','反过来，拿掉三十个还有'+n+'个，拿掉零散的还剩三十。'],demo:a=>tensGrid(a,30+n,1)
  })),
  adjust('系统摆数 · 九颗能摆出几个数',['珠子总数',1,9,9],['都放在右边','每次移动一颗','记录结果'],n=>({
    steps:['一开始把'+n+'颗都放个位。','移到十位的珠子，从零颗到'+n+'颗，逐个试。','连同最开始的摆法，有'+(n+1)+'种。'],demo:a=>transfer(a,n)
  })),
  adjust('十个一盒 · 不够十个怎么办',['物品数量',31,79,56],['点数','圈整盒','剩余'],n=>({
    steps:['把'+n+'个物品每十个排成一列。','完整的列有'+Math.floor(n/10)+'列，能装满'+Math.floor(n/10)+'盒。',n%10?'还有'+n%10+'个，不够再装一整盒。':'正好全部装完。'],demo:a=>tensGrid(a,n,0)
  })),
  adjust('扔沙包 · 分区算总分',['投进十分区的个数',1,5,4],['认分区','数十分区','加一分区'],n=>({
    steps:['六个沙包落在两个得分区。','左边有'+n+'个，每个十分，得'+10*n+'分。','右边再添'+(6-n)+'分，总共'+(9*n+6)+'分。'],demo:a=>scores(a,n)
  })),
  adjust('抽两张数字卡 · 对调位置',['和五搭配的数字',1,9,8],['先摆','交换','判断'],n=>({
    steps:['先把五放在十位，组成'+(50+n)+'。','两张卡换位后是'+(10*n+5)+'。',n===5?'两张卡一样，只能摆出一个数。':'十位变了，组成两个不同的数。'],demo:a=>numberCards(a,n,false)
  })),
  adjust('有一张七 · 另一张是零时怎么办',['另一张数字卡',0,9,0],['先摆','试着交换','判断'],n=>({
    steps:['先让七站十位，得到'+(70+n)+'。',n?'换过来得到'+(10*n+7)+'。':'零不能当两位数的开头，七要留在十位。',!n||n===7?'只能得到一个两位数。':'这次有两个不同的两位数。'],demo:a=>numberCards(a,n,true)
  })),
]
