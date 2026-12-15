import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,gold,green,red,cream,navy,wood,pi } from './stage.ts'

function combine(a:Stage,x:number,y:number,kind:string){
  for(const i of range(x+y)){
    const left=i<x
    const g=a.group((left?-1:1)*2.16+((left?i:i-x)%3-1)*.98,1.49-Math.floor((left?i:i-x)/3)*1.19,0,left?0:1,kind)
    if(kind==='花'){
      for(const j of range(6))g.add(a.ball(.23*Math.sin(j*pi/3),.23*Math.cos(j*pi/3),0,.162,left?sky:red))
      g.add(a.ball(0,0,.15,.178,gold))
    }else if(kind==='盒'){
      g.add(a.box(0,0,0,.81,.64,.5,left?sky:green),a.box(0,.25,0,.88,.16,.55,cream),a.box(0,0,.26,.147,.66,.06,red))
    }else{
      g.add(a.ball(0,0,0,.376,0xf1933c))
      for(const t of [0,pi/2]){
        const rim=a.ring(0,0,0,.377,navy,0,'篮球',.022)
        rim.rotation.x=pi/2;rim.rotation.y=t
        g.add(rim)
      }
    }
    a.move(g,2,[((i%6)-2.5)*1.047,1.26-1.27*Math.floor(i/6),.21],.37)
  }
  segment(a,-3.15,3.15,-1.46,2,gold,'两部分合起来')
  result(a,x+' + '+y+' = '+(x+y))
}
function flags(a:Stage,n:number,mode:number){
  const m=mode===0||mode===1?n:mode===2?12+n:12-n
  const short=Math.min(12,m),long=Math.max(12,m)
  for(const row of [0,1]){
    const k=row?m:12
    for(const i of range(k)){
      const s=!row?0:mode<2?0:mode===2&&i>=short?2:1
      const x=-3.93+i*.484,y=1.25-row*1.74
      const g=a.group(x+(row&&mode<2?.89:0),y,0,s,row?'另一个班的旗':'一班的旗')
      g.add(a.drum(0,0,0,.02,.77,cream),a.box(.18,.22,0,.35,.25,.098,row?gold:red))
      if(row)a.move(g,s||1,[x,y],.28)
      if(i>=short)a.ring(x+.166,y+.18,.13,.237,green,2,'相差的一面',.03)
    }
  }
  for(const i of range(short))a.box(-3.82+i*.484,.42,0,.026,.66,.066,green,1,'一一对应')
  segment(a,-3.99+short*.484,-3.99+long*.484,-1.41,2,gold,'相差的部分')
  result(a,mode===2?'12 + '+n+' = '+m:mode===3?'12 − '+n+' = '+m:mode?'二班少 '+(12-m)+' 面':'一班多 '+(12-m)+' 面')
  if(mode===1)a.box(-4.2,-.48,0,.13,.92,.22,sky,2,'从二班的角度说')
}
function twoPart(a:Stage,n:number,more:boolean,kind:string){
  const x=kind==='志愿活动'?14:kind==='图书'?28:24
  const y=more?x+n:x-n,total=x+y
  for(const i of range(total)){
    const row=i<x?0:1,index=i-row*x
    const px=-3.76+index%18*.442,py=1.82-row*1.91-Math.floor(index/18)*.764
    const g=a.group(px,py,0,row,row?'先求出的另一部分':'已知部分')
    const color=row?gold:sky
    if(kind==='志愿活动'){
      g.add(a.ball(0,0,0,.213,color),a.ball(0,0,.18,.095,red))
    }else if(kind==='图书'){
      g.add(a.box(0,0,0,.337,.56,.23,color),a.box(0,-.18,.12,.337,.051,.035,cream))
    }else{
      g.add(a.ball(0,.13,0,.126,cream),a.drum(0,-.092,0,.156,.292,color))
    }
    a.move(g,2,[(i%18-8.5)*.442,1.64-.918*Math.floor(i/18),.14],.26)
  }
  segment(a,-3.97,-3.97+.442*Math.min(x,y,18),.38,1,green,'两组数量先分别算出')
  result(a,x+' + '+y+' = '+total)
}
function shells(a:Stage,n:number){
  for(const j of [0,1])for(const i of range(j?25:n)){
    const x=-3.98+i%17*.486,y=1.94-Math.floor(i/17)*.633-j*1.97
    const shell=a.group(x,y,0,0,j?'小亮的贝壳':'小欣的贝壳')
    for(const k of [-2,-1,0,1,2]){
      shell.add(a.rod([0,-.146,0],[k*.081,.157-.019*k*k,0],.05,j?cream:gold))
    }
    if(i<25)a.animate(1,t=>shell.scale.setScalar(1-.7*t))
    else a.move(shell,2,[(i-25-(n-26)/2)*.726,.49,.24],.37)
  }
  result(a,n+' − 25 = '+(n-25)+' 个')
}
function silk(a:Stage,n:number){
  for(const row of [0,1])for(const i of range(row?n:14)){
    const x=-3.77+i*.57,y=1.22-row*1.67
    const g=a.group(x,y,0,0,'一条蚕')
    for(const k of range(5))g.add(a.ball(.04*Math.sin(k),.18*(k-2),0,.129,cream))
    g.add(a.ball(.061,.383,.107,.035,navy))
    if(i<n)a.rod([x,.68,0],[x,.077,0],.022,green,1,'两条配对')
    else a.move(g,2,[x,.38],.51)
  }
  result(a,'一边多 '+(14-n)+' 条，另一边就少 '+(14-n)+' 条')
}
function crates(a:Stage,k:number,pear:boolean){
  const second=pear?45+k:45-k
  for(const row of [0,1]){
    for(const i of range(row?second:45)){
      const x=-3.84+(i%16)*.514,y=(row?-.087:1.97)-Math.floor(i/16)*.445
      const obj=a.group(x,y,0,row,row?pear?'梨':'橘子':'苹果')
      obj.add(a.box(0,0,0,.451,.361,.24,wood),a.ball(0,0,.136,.134,row?pear?gold:0xec832a:red))
      if(i>=Math.min(45,second))a.ring(x,y,.298,.204,cream,2,'相差的一箱',.022)
    }
  }
  result(a,'45 '+(pear?'+':'−')+' '+k+' = '+second+' 箱')
}
function pumpkin(a:Stage,n:number){
  for(const i of range(84)){
    const x=(i%14-6.5)*.58,y=1.97-Math.floor(i/14)*.634
    const g=a.group(x,y,0,0,'南瓜')
    for(const k of [-1,0,1])g.add(a.ball(k*.088,0,0,.17,k===0?gold:0xf58b27))
    g.add(a.drum(0,.174,0,.028,.17,green))
    if(i<40+n)a.animate(i<40?1:2,t=>{g.position.x=x+1.13*t;g.scale.setScalar(1-t)})
  }
  result(a,'84 − 40 − '+n+' = '+(44-n))
}
function desks(a:Stage,sum:boolean){
  for(const row of [0,1,2]){
    for(const i of range([12,9,6][row])){
      const x=-3.67+.657*i,y=1.67-row*1.25
      const g=a.group(x,y,0,0,row===2?'椅子，不是课桌':'课桌')
      g.add(a.box(0,0,0,.571,.12,.46,row===2?red:wood))
      for(const d of [-1,1])g.add(a.box(d*.21,-.22,0,.073,.44,.24,cream))
      if(row===2){
        g.add(a.box(0,.21,-.18,.51,.4,.12,red))
        a.animate(1,t=>{g.scale.setScalar(1-t)})
      }else if(!sum&&i<9)a.animate(2,t=>{g.scale.setScalar(1-.81*t)})
      else a.move(g,2,[x,y-.35],.31)
    }
  }
  result(a,sum?'12 + 9 = 21 张':'12 − 9 = 3 张')
}
function days(a:Stage,n:number,after:boolean){
  const list=after?[28,21,21+n]:[28,28-n]
  for(const [j,k] of list.entries()){
    const y=1.74-1.38*j
    a.label(['鸭','鸡','鹅'][j],[-3.97,y],j,.38)
    for(const i of range(k)){
      const tile=a.box(-3.39+.225*i,y,0,.192,.64,.156,[sky,gold,green][j],j,'第'+(i+1)+'天')
      a.animate(j,t=>{tile.scale.y=Math.min(1,Math.max(0,t*k-i))})
    }
    a.label(k+' 天',[3.94,y],j,.364)
  }
  if(!after)segment(a,-3.5+.225*(28-n),-3.5+.225*28,.995,2,gold,'少用的天数')
  result(a,after?'21 + '+n+' = '+(21+n)+' 天':'28 − '+n+' = '+(28-n)+' 天')
}
export const relationLab:Entry[]=[
  adjust('合并左右两束花 · 知道两部分求总数',['右边几朵',1,6,4],['看左边','看右边','合起来'],n=>({
    steps:['左边有三朵蓝花。','右边有'+n+'朵红花。','两边合起来，共有'+(3+n)+'朵花。'],demo:a=>combine(a,3,n,'花')
  })),
  ['再拿来一盒 · 增加后有多少','原来 桌上放着五盒礼物。','拿来 又拿来一盒，原来的没有少。','现在 两部分合起来有六盒。',a=>combine(a,5,1,'盒')],
  adjust('篮球领走了一些 · 求原来为什么要加',['领走几个',2,6,6],['领走','剩下','还原'],n=>({
    steps:['一组领走了'+n+'个篮球。','仓库里还有五个。','把领走的放回来，就能看出原来有'+(5+n)+'个。'],demo:a=>combine(a,n,5,'篮球')
  })),
  adjust('卫生评比 · 一班多了几面旗',['二班旗数',5,11,9],['看数量','配对','看多出'],n=>({
    steps:['一班十二面旗，二班'+n+'面。','先从左端开始对齐，两排有'+n+'对。','一班多出'+(12-n)+'面。'],demo:a=>flags(a,n,0)
  })),
  adjust('卫生评比 · 换个方向问少几面',['二班旗数',5,11,9],['换问法','对齐','看缺口'],n=>({
    steps:['二班有'+n+'面，一班有十二面。','从二班的角度看，还有几个位置没有旗？','二班少'+(12-n)+'面，正好等于一班多的数量。'],demo:a=>flags(a,n,1)
  })),
  adjust('知道多几面旗 · 求较大的数',['多几面',1,5,3],['参照','先放同样多','再添'],n=>({
    steps:['一班有十二面旗。','三班先摆和一班一样多的十二面。','再加多的'+n+'面，三班共有'+(12+n)+'面。'],demo:a=>flags(a,n,2)
  })),
  adjust('知道少几面旗 · 求较小的数',['少几面',1,6,4],['参照','对齐比较','反查'],n=>({
    steps:['一班有十二面，四班少'+n+'面。','从十二里面去掉'+n+'面，算出四班有'+(12-n)+'面。','四班再加'+n+'面能凑到十二面，计算正确。'],demo:a=>flags(a,n,3)
  })),
  adjust('志愿活动 · 先求个人次数再求总次数',['比妈妈少几次',1,8,5],['先读条件','算孩子的次数','算总次数'],n=>({
    steps:['妈妈参加十四次，孩子少'+n+'次。','十四减'+n+'，孩子参加了'+(14-n)+'次。','第二步用刚求出的数加十四，两人一共参加'+(28-n)+'次。'],demo:a=>twoPart(a,n,false,'志愿活动')
  })),
  adjust('捡贝壳 · 划去同样多的部分',['小欣捡了几个',26,34,32],['分两堆','划掉','点数'],n=>({
    steps:['小亮捡了二十五个，小欣捡了'+n+'个。','把两边都有的二十五个先缩小。','剩下的'+(n-25)+'个，就是小欣多捡的。'],demo:a=>shells(a,n)
  })),
  adjust('养蚕记录 · 同一个差能回答两个问题',['小宁养了几条',5,12,8],['看图','一一对应','说两种话'],n=>({
    steps:['小兰养了十四条蚕，小宁养了'+n+'条。','两边能配成'+n+'对。','小兰比小宁多'+(14-n)+'条，也可以说小宁比小兰少'+(14-n)+'条。'],demo:a=>silk(a,n)
  })),
  adjust('水果店 · 梨比苹果多',['多几箱',10,19,17],['读参照','加多的','反查'],n=>({
    steps:['苹果四十五箱。','梨比苹果多'+n+'箱，要用四十五加'+n+'。','梨有'+(45+n)+'箱，减掉多的正好四十五箱。'],demo:a=>crates(a,n,true)
  })),
  adjust('水果店 · 橘子比苹果少',['少几箱',1,9,8],['找参照','比较','检查'],n=>({
    steps:['仍与四十五箱苹果比较。','橘子少'+n+'箱，用四十五减'+n+'。','橘子有'+(45-n)+'箱，加上少的就是苹果的箱数。'],demo:a=>crates(a,n,false)
  })),
  adjust('运南瓜 · 第二次从多少里面减',['第二次运走',15,34,26],['起点','第一次','第二次'],n=>({
    steps:['南瓜原有八十四个。','第一次运走四十个，还剩四十四个。','第二次从四十四个里运走'+n+'个，剩下'+(44-n)+'个。'],demo:a=>pumpkin(a,n)
  })),
  adjust('两种图书 · 多的六本能直接算总数吗',['多几本',1,8,6],['已知','补全信息','求和'],n=>({
    steps:['故事书有二十八本，科普书多'+n+'本。','先得到科普书有'+(28+n)+'本。','两类相加，一共有'+(56+n)+'本。'],demo:a=>twoPart(a,n,true,'图书')
  })),
  ['擦桌椅 · 求一共擦了多少张桌子','读单位 一人擦十二张桌子，另一人擦九张桌子和六把椅子。','去掉干扰 椅子不计入桌子的总数。','相加 十二加九，两人共擦二十一张桌子。',a=>desks(a,true)],
  ['擦桌椅 · 同一组数换个问题','找问题 两人擦的桌子相差多少张？','只看桌子 比较十二和九，椅子不用数。','作差 十二减九，多擦了三张。',a=>desks(a,false)],
  adjust('孵化日历 · 少几天要用减法',['少用天数',3,9,7],['参照','短一段','验证'],n=>({
    steps:['用二十八天这条时间带作参照。','假设第二条比第一条短'+n+'天。','二十八减'+n+'，第二条表示'+(28-n)+'天。'],demo:a=>days(a,n,false)
  })),
  adjust('孵化日历 · 第二步比较对象变了',['比第二条多几天',1,10,9],['第一条','第二条','第三条'],n=>({
    steps:['第一条表示二十八天。','第二条比它少七天，是二十一天。','第三条比第二条多'+n+'天，要用二十一加'+n+'，得到'+(21+n)+'天。'],demo:a=>days(a,n,true)
  })),
  adjust('美术小组 · 先减后加',['女生比男生少几人',4,10,7],['看人数','求女生','求全组'],n=>({
    steps:['男生二十四人。','女生少'+n+'人，所以女生有'+(24-n)+'人。','再把两部分合起来，小组有'+(48-n)+'人。'],demo:a=>twoPart(a,n,false,'小组')
  })),
]
