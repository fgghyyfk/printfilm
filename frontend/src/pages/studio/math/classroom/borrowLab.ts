import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,red,wood,cream,pi } from './stage.ts'
import { monkey } from './fivePractice.ts'

function balloon(a:Stage,n:number,method:number){
  const extra=n-10
  for(const i of range(n)){
    const x=-3.62+i%10*.8,y=i<10?.51:-1.01
    const g=a.group(x,y,0,0,i<10?'原来一组十个':'另外的气球')
    g.add(a.ball(0,0,0,.32,i<10?sky:gold),a.drum(0,-.49,0,.015,.47,cream))
    const give=method===1?i>=n-9:i<9
    if(give)a.move(g,method===1&&i<10?2:1,[-3.2+(method===1?i>=10?i-10:extra+i-(n-9):i)*.8,2,.2],i>=10?.22:0)
    else if(method===0)a.move(g,2,[-(n-10)*.4+(i-9)*.8,-.29,.25],.3)
  }
  if(method===1)segment(a,-3.89,-3.35+.8*(extra-1),-.54,1,gold,'先送出零散的气球，再从十里拿')
  result(a,n+' − 9 = '+(n-9))
}
function flags(a:Stage,n:number){
  for(const i of range(2*n-1)){
    const x=(i-n+1)*.44,base=i%2===0
    const g=a.group(x,base?-.43:1.39,0,base?0:1,base?'原来的一面旗':'插在两个邻居之间')
    g.add(a.drum(0,0,0,.025,1.42,cream),a.box(.177,.52,0,.35,.34,.09,base?red:gold))
    if(!base){a.move(g,1,[x,-.43]);a.ring(x,-1.14,0,.127,gold,2,'一个空隙')}
  }
  result(a,n+' 面旗，中间有 '+(n-1)+' 个空隙')
}
function take(a:Stage,n:number,k:number,kind:string){
  for(const i of range(n)){
    const x=-3.59+i%9*.89,y=1.31-Math.floor(i/9)*1.43
    const item=a.group(x,y,0,0,kind)
    if(kind==='萝卜'){
      item.add(a.solid(new a.T.ConeGeometry(.26,.86,14),0xff9253,[0,0,0],0),a.ball(0,-.46,0,.14,green))
      item.rotation.z=pi-.24
    }else if(kind==='风车'){
      item.add(a.drum(0,-.33,-.13,.037,.9,wood))
      const rotor=a.group(0,0,0,0)
      for(const j of range(4)){
        const blade=a.box(Math.cos(j*pi/2)*.21,Math.sin(j*pi/2)*.21,0,.36,.16,.07,[red,sky,gold,green][j])
        blade.rotation.z=j*pi/2+.44
        rotor.add(blade)
      }
      item.add(rotor,a.ball(0,0,.079,.08,cream))
      a.animate(0,t=>{rotor.rotation.z=t*2*pi})
    }else if(kind==='汤圆'){
      item.add(a.ball(0,0,0,.29,cream))
    }else if(kind==='松果'){
      for(const j of range(3))for(const d of [-1,1])item.add(a.ball(.1*d,.24-.24*j,0,j?.19:.14,wood))
    }else if(kind==='桃'){
      for(const d of [-1,1])item.add(a.ball(d*.107,0,0,.26,0xff948e))
      item.add(a.ball(.14,.28,0,.12,green))
    }else item.add(a.cart(0,0,i<k?gold:sky,0,'汽车'))
    const scale=kind==='汽车'?.39:1
    a.size(item,scale)
    if(i<k)a.animate(1,t=>{item.position.y=y+t;item.scale.setScalar(scale*(1-t))})
    else a.move(item,2,[(i-k-(n-k-1)/2)*.79,.42,.36],.36)
  }
  segment(a,-(n-k)*.395,(n-k)*.395,-.64,2,gold,'剩下的部分')
  result(a,n+' − '+k+' = '+(n-k))
}
function fish(a:Stage,n:number,reverse:boolean){
  a.box(0,.4,-.44,7.88,3.4,.18,0x195d76,0,'同一个池塘')
  for(const i of range(13)){
    const isRed=i<n,x=-3.06+(i%7)*1.01,y=i<7?1.12:-.29,c=isRed?red:0x172735
    const f=a.group(x,y,0,0,isRed?'红鱼':'黑鱼')
    f.add(a.ball(0,0,0,.29,c),a.ball(.105,.074,.243,.069,cream))
    for(const d of [-1,1])f.add(a.ball(-.28,.102*d,0,.13,c))
    const focus=isRed===reverse
    a.move(f,1,[(isRed?i-(n-1)/2:i-n-(12-n)/2)*.88,isRed?1.16:-.41,0],.34)
    if(focus)a.ring((isRed?i-(n-1)/2:i-n-(12-n)/2)*.88,isRed?1.16:-.41,.33,.42,gold,2,'要找的鱼')
  }
  result(a,'13 − '+(reverse?13-n:n)+' = '+(reverse?n:13-n)+' 条')
}
function grouped(a:Stage,k:number,kind:string){
  const total=kind==='团扇'?15:kind==='苹果'?16:kind==='猴子'?13:14
  if(kind==='猴子'){a.tree(-1.37,-1,0,1.24);a.tree(1.4,-1,0,1.24)}
  if(kind==='团扇')for(const i of range(4))a.actor((i-1.5)*.83,1.92,cream,0,'做扇子的人',.27)
  if(kind==='苹果')for(const i of range(2))a.ball(i*1.28-.64,2,0,.25,gold,0,'一天')
  for(const i of range(total)){
    const x=(i%8-3.5)*.95,y=.77-Math.floor(i/8)*1.21
    const pos=kind==='猴子'?i<k?1.34:-.74:y
    const row=i<k?k:total-k,u=i<k?i:i-k
    const o=a.group(kind==='猴子'?(u-(row-1)/2)*.84:x,pos,0,0,kind)
    if(kind==='团扇'){
      const disk=a.drum(0,0,0,.31,.08,i<k?red:green)
      disk.rotation.x=pi/2
      o.add(disk,a.drum(0,-.32,0,.042,.57,wood))
    }else if(kind==='苹果'){
      const fruit=a.fruit(0,0,0,i<k?green:red)
      fruit.scale.setScalar(.74)
      o.add(fruit)
    }else if(kind==='猴子'){
      const animal=monkey(a,0,0,0)
      animal.scale.setScalar(.51)
      o.add(animal)
    }
    else{
      o.add(a.box(0,0,0,.66,.19,.29,i<6?gold:sky),a.solid(new a.T.ConeGeometry(.21,.38,4),cream,[0,.21,0],0))
    }
    const target=(u-(row-1)/2)*.79
    a.move(o,1,[target,i<k?.86:-.62,.32],i<k?.32:0)
    if(i>=k)a.ring(target,-.62,.73,.387,gold,2,'要求的部分')
  }
  result(a,total+' − '+k+' = '+(total-k))
}
function grid(a:Stage,mode:number){
  for(const j of range(9))for(const i of range(9-j)){
    const diff=1+i+j,hit=mode===0?!i:mode===1?j===2:diff===7
    const x=(i-4)*.79,y=2.21-j*.437
    const b=a.box(x,y,0,.75,.4,.13,hit?gold:0x328797,0,(10+j)+'减'+(9-i)+'得'+diff)
    a.animate(1,t=>{b.position.z=hit?.21*t:0;b.scale.setScalar(hit?1:1-.34*t)})
    if(hit){
      a.label((10+j)+'−'+(9-i),[x,y,.35],1,.2,'#133239')
      const bead=a.ball(x,y,.38,.134,red,2,'差是'+diff)
      a.move(bead,2,[1.21+diff*.268,2.04-(mode===1?i:j)*.386,.44])
    }
  }
  result(a,['减数不变，差依次多 1','同一行往右，差依次多 1','两个数同时加 1，差不变'][mode])
}
export function jump(a:Stage,n:number,minus:number,extra:number){
  const x=(u:number)=>(u-10)*.42
  for(const i of range(21)){
    a.box(x(i),0,0,.039,i%5?.22:.51,.15,cream,0,String(i))
    if(i%5===0)a.label(String(i),[x(i),-.56],0,.34)
  }
  const end=n-minus+extra
  const ball=a.ball(x(n),.42,0,.24,gold,0,'从'+n+'出发')
  for(const [i,v] of [n,n-minus,end].entries())a.ring(x(v),.42,0,.31,[sky,red,green][i],i,'到'+v)
  a.animate(1,t=>ball.position.set(x(n-minus*t),.42+5*t*(1-t),0))
  a.animate(2,t=>{if(t>0)ball.position.set(x(n-minus+extra*t),.42+4*t*(1-t),0)})
  result(a,n+(minus>0?' − ':' + ')+Math.abs(minus)+(extra>0?' + ':' − ')+Math.abs(extra)+' = '+end)
}
function team(a:Stage,k:number){
  for(const i of range(15)){
    const x=(i-7)*.564
    a.actor(x,.52,i===k?red:i<k?sky:green,0,i===k?'小红':i<k?'左边同学':'右边同学',.39)
    if(i===k)a.ring(x,.52,.36,.46,gold,1,'本人也占一个位置')
  }
  segment(a,-4.18,(k-7)*.564+.23,-.41,1,sky,'左边和小红')
  segment(a,(k-7)*.564+.32,4.18,-.41,2,green,'右边')
  result(a,'15 − '+k+' − 1 = '+(14-k)+' 人')
}
function compare(a:Stage,n:number,k:number,m:number){
  for(const i of range(n)){
    const o=a.ball((i%10-4.5)*.78,i<10?1.72:.81,0,.26,i<k?red:green,0,i<k?'减去的部分':'参与比较')
    if(i<k)a.animate(1,t=>o.scale.setScalar(1-t))
    else a.move(o,1,[(i-k-4.5)*.78,.79])
  }
  for(const i of range(m))a.ball((i-4.5)*.78,-.25,0,.25,sky,1,'比较标准')
  const end=Math.max(n-k,m)
  for(let i=Math.min(n-k,m);i<end;i++)a.ring((i-4.5)*.78,n-k>m?.79:-.25,.29,.37,gold,2,'多出的一个')
  if(n-k===m)segment(a,-3.81,(m-5.5)*.78+.31,-.89,2,gold,'对齐')
  result(a,n+' − '+k+(n-k===m?' = ':n-k>m?' > ':' < ')+m)
}
export const borrowLab:Entry[]=[
  adjust('气球飞走了 · 从整十里减九',['气球总数',11,18,15],['摆两排','放飞','合在一起'],n=>({
    steps:['一共'+n+'个，先把十个放一排。','从整排送出九个，还剩一个。','它和下面的'+(n-10)+'个合起来是'+(n-9)+'个。'],demo:a=>balloon(a,n,0)
  })),
  adjust('送气球 · 先送到正好剩十个',['气球总数',11,18,15],['拆九','先送','再送'],n=>({
    steps:['九可以分成'+(n-10)+'和'+(19-n)+'。','先把零散的'+(n-10)+'个送走，剩下十个。','再从十个里送出'+(19-n)+'个，留下'+(n-9)+'个。'],demo:a=>balloon(a,n,1)
  })),
  adjust('移动减数九 · 比一比差与九',['起始数',10,19,18],['两排','对齐','比较'],n=>({
    steps:['用'+n+'减九。','剩下的'+(n-9)+'个和九个蓝球一一对应。',n===18?'正好一样多。':n>18?'上面还多一个，差比九大。':'下面还有没配成对的，差比九小。'],demo:a=>compare(a,n,9,9)
  })),
  ['拔萝卜 · 分给朋友以后','原有 拔了十六根萝卜。','分出 给朋友九根。','数一数 自己还有七根，七加九正好是十六。',a=>take(a,16,9,'萝卜')],
  adjust('两步计算 · 减九再加几',['加回几个',1,8,2],['起点','左跳','右跳'],n=>({
    steps:['从十七出发，先算十七减九。','向左跳九格，落在八。','再向右跳'+n+'格，到'+(8+n)+'。'],demo:a=>jump(a,17,9,n)
  })),
  adjust('两面旗之间插旗 · 空隙比旗少几个',['原来几面旗',2,10,10],['原来的旗','插进空隙','点数'],n=>({
    steps:['先摆一排'+n+'面红旗。','每相邻两面红旗之间插一面黄旗，两端外面不插。','从第二面红旗开始，每面前面都有一个空隙，一共插了'+(n-1)+'面。'],demo:a=>flags(a,n)
  })),
  adjust('分风车 · 十二个里拿走八个试试',['风车总数',11,17,12],['转一转','分给客人','看剩余'],n=>({
    steps:['有'+n+'个风车在转。','拿走八个，先看哪些风车还在。','剩下'+(n-8)+'个，和拿走的合起来正好是'+n+'个。'],demo:a=>take(a,n,8,'风车')
  })),
  adjust('同一池鱼 · 知道红鱼求黑鱼',['红鱼条数',5,8,6],['总数','分颜色','求黑鱼'],n=>({
    steps:['有十三条鱼。','上面有'+n+'条红鱼。','从十三里去掉红鱼，黑鱼有'+(13-n)+'条。'],demo:a=>fish(a,n,false)
  })),
  adjust('同一池鱼 · 知道黑鱼求红鱼',['黑鱼条数',5,8,7],['看全池','找黑鱼','求红鱼'],n=>({
    steps:['池里还是十三条鱼。','下排黑鱼有'+n+'条。','十三减'+n+'得'+(13-n)+'，这次求的是红鱼。'],demo:a=>fish(a,13-n,true)
  })),
  adjust('先算差再填比较符号',['被减数',11,16,14],['先算','对比','填符号'],n=>({
    steps:['先用'+n+'减七，得到'+(n-7)+'。','拿这个得数和六比较。',n===13?'两排一样长，填等号。':n<13?'不足六，填小于号。':'超过六，填大于号。'],demo:a=>compare(a,n,7,6)
  })),
  adjust('看租车记录 · 一行里的三个数',['已租出辆数',3,9,6],['找同一行','开出去','留下'],n=>({
    steps:['只读这一种车型，一共十一辆。','从十一辆里面开走'+n+'辆。','停车场还剩'+(11-n)+'辆，别减去别行的数据。'],demo:a=>take(a,11,n,'汽车')
  })),
  adjust('汤圆还要包几个 · 补全条件',['已经包好',4,9,7],['目标','补条件','求相差'],n=>({
    steps:['一共要包十二个汤圆。','假设已经包了'+n+'个，把这部分先拿开。','空出的任务还剩'+(12-n)+'个。'],demo:a=>take(a,12,n,'汤圆')
  })),
  ['连续减法 · 两次都向左跳','从左往右 十七先减八，再减七。','第一次 十七往左八格是九。','第二次 九再向左七格，最后到二。',a=>jump(a,17,8,-7)],
  ['加回原数 · 最后又回到哪里','出发 从十三开始。','减九 往左九格到四。','加九 又往右跳九格，回到十三。',a=>jump(a,13,9,9)],
  adjust('十几减小数目 · 哪道题的差是八',['减去几个',2,5,4],['看第一排','配对','检验'],n=>({
    steps:['把'+(8+n)+'个分成两部分。','先拿走'+n+'个，再和八个蓝球比一比。','两排一样长，所以'+(8+n)+'减'+n+'等于八。'],demo:a=>compare(a,8+n,n,8)
  })),
  adjust('做团扇 · 需要用到人数吗',['红扇数量',6,9,9],['看单位','分颜色','反查'],n=>({
    steps:['四个人做了十五把扇子，人数和把数不同。','其中红扇有'+n+'把，剩下的就是绿扇。','绿扇有'+(15-n)+'把，两种颜色合起来正好十五把。'],demo:a=>grouped(a,n,'团扇')
  })),
  adjust('吃苹果 · 两天不是两个',['剩下几个',6,9,7],['读题','分一分','解答'],n=>({
    steps:['两天前有十六个苹果，不用减去天数。','绿色表示剩下的'+n+'个，红色表示吃掉的。','十六减'+n+'，吃掉了'+(16-n)+'个。'],demo:a=>grouped(a,n,'苹果')
  })),
  ['松鼠分松果 · 已知妈妈采的数量','合起来 妈妈和宝宝一共采了十二个松果。','去掉已知部分 妈妈采了八个。','剩余 宝宝采了四个，八加四能核对。',a=>take(a,12,8,'松果')],
  adjust('树上树下 · 求树下的猴子',['树上只数',4,9,5],['看整体','分两层','求树下'],n=>({
    steps:['这群猴子一共有十三只。','把树上的'+n+'只和树下的分开排好。','树下还有'+(13-n)+'只。'],demo:a=>grouped(a,n,'猴子')
  })),
  ['桃子吃掉以后 · 求剩余','原来 猴子们摘了十三个桃子。','变化 吃了八个，桃子变少。','还剩 十三减八得五，还剩五个。',a=>take(a,13,8,'桃')],
  ['退位减法表 · 竖着看第一列','认表 第一列都是减九。','从上往下 被减数从十开始，每次增加一。','看得数 从一到九，得数每次也增加一。',a=>grid(a,0)],
  ['退位减法表 · 横着看同一行','找行 选出开头都是十二的那行。','看变化 从左向右，减去的数越来越小。','找规律 每少减一，得数就多一。',a=>grid(a,1)],
  ['退位减法表 · 沿着斜线找七','选得数 找一找哪些格子里的差是七。','沿斜线走 从右上往左下，被减数和减数各增加一。','发现规律 两个数同增一，差还是七。',a=>grid(a,2)],
  ['折纸船 · 按人分还是按颜色分','找问题 两人折了十四只船，其中六只黄色，求小月折了多少只。','看人 小军折了八只，按人分就不需要颜色。','验算 另外六只是小月折的，加上八只正好十四只。',a=>grouped(a,8,'纸船')],
  adjust('排队做操 · 右边还站几人',['左边人数',5,10,8],['定位','算入本人','看右边'],n=>({
    steps:['十五人站成一行，红衣同学左边有'+n+'人。','算上她自己，已经数了'+(n+1)+'人。','右边还有'+(14-n)+'人，别把本人再算一次。'],demo:a=>team(a,n)
  })),
]
