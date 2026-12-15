import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,red,wood,cream,navy,pi } from './stage.ts'

// 一列为十。加法先补空格再排新列，减法从最后一列向回拿。
function squares(a:Stage,x:number,b:number,shape:string){
  const end=x+b,more=b>0
  for(const i of range(Math.max(x,end))){
    const row=i%10,col=Math.floor(i/10),changed=i>=Math.min(x,end)
    const px=(col-4.5)*.669,py=-1.47+row*.362
    const obj=a.group(px,py,0,changed&&more?1:0,changed?(more?'加上':'拿走'):'保留')
    const color=changed?(more?gold:red):sky
    if(shape==='球'){
      obj.add(a.ball(0,0,0,.166,color),a.ball(0,0,.113,.069,navy))
    }else if(shape==='书'){
      obj.add(a.box(0,0,0,.56,.27,.39,color),a.box(.04,0,.18,.41,.17,.09,cream))
    }else if(shape==='瓶'){
      obj.add(a.drum(0,0,0,.111,.25,color),a.drum(0,.14,0,.066,.066,cream))
    }else obj.add(a.box(0,0,0,.54,.308,.28,color))
    if(changed)a.animate(1,t=>{
      const f=Math.max(0,Math.min(1,1.85*t-.85*(more?i-x:x-i-1)/Math.abs(b)))
      const u=more?1-f:f
      obj.position.set(px+u*1.26,py+u*.58,u*.64)
      obj.scale.setScalar(1-u)
    })
    if(row===9&&i<end)a.box(px,.16,-.25,.623,3.62,.12,green,2,'十个一组成一个十')
  }
  if(end%10)segment(a,(Math.floor(end/10)-4.5)*.669-.28,(Math.floor(end/10)-4.5)*.669+.28,-1.78,2,gold,'零散的'+end%10+'个')
  result(a,x+(more?' + ':' − ')+Math.abs(b)+' = '+end)
}
function split(a:Stage,x:number,y:number){
  const more=y>0,k=Math.abs(y),d=Math.floor(k/10),r=k%10
  for(const j of [0,1]){
    const b=j?x%10:Math.floor(x/10),m=j?r:d
    const count=more?b+m:b
    const off=j?1.84:-2.04
    a.label(j?'几个一':'几个十',[off,2.28],0,.4)
    for(const i of range(count)){
      const change=i>=(more?b:b-m),u=off+(i%3-1)*.89,v=1.39-Math.floor(i/3)*1.06
      const g=a.group(u,v,0,more&&change?2-j:0,j?'一颗':'一捆有十根')
      const c=change?(more?gold:red):j?sky:green
      if(j)g.add(a.ball(0,0,0,.32,c))
      else{
        for(const t of range(10))g.add(a.drum((t%5-2)*.116,0,Math.floor(t/5)*.103,.051,.87,c))
        g.add(a.box(0,0,.07,.65,.13,.31,cream))
      }
      if(change)a.animate(2-j,t=>{g.scale.setScalar(more?t:1-t);g.position.x=u+(more?1-t:t)*.57})
    }
    segment(a,off-1.27,off+1.27,-1.56,2-j,j?sky:green,'只看这边')
  }
  result(a,x+(more?' + ':' − ')+k+' = '+(x+y))
}
function groupFruit(a:Stage,n:number,k:number,kind:string){
  const full=Math.floor(n/k),perGroup=7.69/Math.ceil(n/k)
  for(const i of range(n)){
    const j=Math.floor(i/k),part=i%k,packed=j<full
    const g=a.group((i%9-4)*.84,1.82-Math.floor(i/9)*.81,0,0,kind)
    if(kind==='橘子'){
      g.add(a.ball(0,0,0,.214,0xff9e37),a.ball(.026,.185,0,.072,green))
    }else if(kind==='羽毛'){
      g.add(a.rod([-.12,-.29,0],[.17,.36,0],.022,cream))
      for(const h of range(3))g.add(a.ball(.048*h,.1*h,0,.103,sky))
    }else if(kind==='箱子'){
      g.add(a.box(0,0,0,.51,.47,.41,wood),a.box(0,0,.21,.16,.47,.048,gold))
    }else{
      g.add(a.solid(new a.T.ConeGeometry(.19,.38,8),cream,[0,.05,0],0),a.ball(0,.224,0,.105,navy))
    }
    const cx=(j+.5)*perGroup-3.845
    a.move(g,1,[cx+(part%2-.5)*.563,1.76-Math.floor(part/2)*.599,.35],.38)
    if(!part){
      if(packed){
        a.box(cx,1.76-(k/2-1)*.2995,-.12,1.27,k*.3+.18,.22,0x267562,2,'完整的一组')
        a.label(String(j+1),[cx,-1.59],2,.41)
      }else a.ring(cx,1.76-Math.floor((n%k-1)/2)*.3,.134,.39+.121*(n%k),gold,2,'剩下的，不够一组')
    }
  }
  result(a,kind==='箱子'?'每次运 '+k+' 箱，要运 '+full+' 次':full+' 组，还剩 '+n%k+' 个')
}
function repeat(a:Stage,n:number){
  for(const i of range(11)){
    const x=(i-5)*.786
    a.box(x,-.24,0,.04,.49,.18,cream,0,'从右向左数')
    a.label(String(i*7),[x,-.84],i===10?0:1,.39)
    if(i<n){
      const arc=range(17).map(t=>[(5-i-t/16)*.786,.23+.6*Math.sin(t*pi/16),0])
      a.path(arc,gold,1,.048,'减七')
    }
  }
  const o=a.ball(3.93,.23,.15,.17,sky,0,'每次少七')
  a.animate(1,t=>o.position.set((5-t*n)*.786,.23+.6*Math.abs(Math.sin(t*n*pi)),.15))
  a.ring((5-n)*.786,.23,.24,.31,green,2,'最后落在这里')
  result(a,'从 70 连减 '+n+' 次 7，得到 '+(70-7*n))
}
function capacity(a:Stage,n:number){
  a.box(0,-1.31,0,7.84,.25,.73,wood,0,'船舱')
  for(const d of [-1,1]){
    const end=a.box(d*3.98,-1,0,.26,.99,.79,wood,0,'船头')
    end.rotation.z=-d*.41
  }
  const groups=[[30,32],[30,20],[32,20]][n-1],sum=groups[0]+groups[1]
  for(const i of range(sum)){
    const x=(i%14-6.5)*.52,y=-.81+Math.floor(i/14)*.633
    const seat=a.actor(x,y,i>=56?red:i<groups[0]?sky:gold,i<groups[0]?0:1,i>=56?'没座位':'一名乘客',.241)
    a.move(seat,i<groups[0]?0:1,[x,y,.18],.42)
    if(i>=56)a.ring(x,y,.24,.254,red,2,'超出座位')
  }
  if(sum<=56)for(let i=sum;i<56;i++)a.box((i%14-6.5)*.52,1.09,0,.43,.16,.35,green,2,'空位')
  segment(a,-3.71,3.71,1.42,2,cream,'最多四排，每排十四人')
  result(a,groups.join(' + ')+' = '+sum+(sum>56?'，超出 '+(sum-56):'，还空 '+(56-sum)))
}
function bags(a:Stage,n:number){
  for(const i of range(3)){
    const x=(i-1)*2.65
    a.box(x,.19,-.3,2.46,2.8,.26,wood,i,'第'+(i+1)+'袋')
    for(const j of range(n)){
      const o=a.size(a.fruit(x+(j%3-1)*.67,1.07-.79*Math.floor(j/3),i),.68)
      a.move(o,i,[o.position.x,o.position.y],.49)
    }
    a.label(String(n*(i+1)),[x,-1.58],i,.41)
  }
  result(a,n+' + '+n+' + '+n+' = '+(3*n))
}
export const mentalLab:Entry[]=[
  adjust('加几个一 · 新写的字还不到十个',['再写几个',1,3,2],['看原数','加个位','合计'],n=>({
    steps:['已经写了二十六个字，有两个十和六个一。','再写'+n+'个，先算六加'+n+'。','十位还是二，合起来是'+(26+n)+'个字。'],demo:a=>split(a,26,n)
  })),
  adjust('加整十 · 两个人写了多少字',['另一人写了几个十',1,7,2],['同样的起点','只加十位','合计'],n=>({
    steps:['先看第一个人写的二十六个字。','第二个人写了'+10*n+'个，把'+n+'捆放到十位。','六个一不变，总数是'+(26+10*n)+'个。'],demo:a=>split(a,26,10*n)
  })),
  ['口算两位数相加 · 分开再合起来','看算式 二十六加二十二。','先看一 六个一加两个一是八个一。','再看十 两个十加两个十是四个十，合起来四十八。',a=>split(a,26,22)],
  adjust('饮料瓶 · 哪些新瓶正好凑满十',['增加瓶数',2,9,5],['原来','先补','再数'],n=>({
    steps:['二十八瓶已经排好了两整列。','再放'+n+'瓶，只要两瓶就能补满第三列。','三整列和另外'+(n-2)+'瓶合起来是'+(28+n)+'瓶。'],demo:a=>squares(a,28,n,'瓶')
  })),
  adjust('加法诊断 · 个位满十能丢掉一个十吗',['个位加几',6,9,8],['观察','算个位','判断'],n=>({
    steps:['在二十三的基础上接着加'+n+'。','三个一和'+n+'个一合起来是'+(3+n)+'个一。',n>=7?'凑出的一整列也要数，答案是'+(23+n)+'。':'这次没有凑出新的十，得'+(23+n)+'。'],demo:a=>squares(a,23,n,'块')
  })),
  ['加法诊断 · 为什么不能把二当二十','先判断 六十七加二，只加两个一。','看右边 七颗再放两颗是九颗。','看左边 六捆不变，所以得六十九，不能写成八十七。',a=>split(a,67,2)],
  ['回收箱 · 原来的瓶子加上新放的','看起点 箱里原来十六瓶。','看变化 又放进十一瓶，数量增加。','核对 两整列和七瓶，一共二十七瓶。',a=>squares(a,16,11,'瓶')],
  adjust('借阅 · 借走几本故事书',['借走本数',1,5,2],['清点','拿走','还剩'],n=>({
    steps:['三十五本故事书，一列有十本。','从五本零散的书里借走'+n+'本。','三整列不用动，还剩'+(35-n)+'本。'],demo:a=>squares(a,35,-n,'书')
  })),
  adjust('借阅 · 一次借走整十本',['借走几列',1,3,2],['原来','按十减','还剩'],n=>({
    steps:['这次也是三十五本，借走'+10*n+'本。','每十本算一捆，抽走'+n+'捆。','五个一没有变，剩下'+(35-10*n)+'本。'],demo:a=>split(a,35,-10*n)
  })),
  ['口算两位数相减 · 分两部分减','读数 七十六减四十五。','先减五 六个一减五个一，剩一个一。','再减四十 七个十减四个十，剩三个十，结果是三十一。',a=>split(a,76,-45)],
  adjust('借足球 · 零散的不够怎么办',['借几个球',6,9,8],['原来','取球','看整列'],n=>({
    steps:['三十六个球里，零散的有六个。',n===6?'六个刚好够，不必动整列。':'六个不够，还得从整列再取'+(n-6)+'个。','最后还有'+(36-n)+'个足球。'],demo:a=>squares(a,36,-n,'球')
  })),
  adjust('从整十里拿 · 个位是零也能减',['拿几个',1,9,6],['原有','拆十','还剩'],n=>({
    steps:['三整列是三十个。','拆开一列，从十个里拿'+n+'个，留下'+(10-n)+'个。','加上没动的二十个，还剩'+(30-n)+'个。'],demo:a=>squares(a,30,-n,'块')
  })),
  adjust('橘子每八个一袋 · 数满袋再数剩余',['橘子总数',17,32,26],['清点','圈袋','反查'],n=>({
    steps:['有'+n+'个橘子，一袋要装八个。','每次拿走八个，能装满'+Math.floor(n/8)+'袋。','袋里一共有'+(n-n%8)+'个，加上剩下的'+n%8+'个正好是'+n+'。'],demo:a=>groupFruit(a,n,8,'橘子')
  })),
  ['羽毛球分筒 · 每十二个一筒','条件 四十个球，假设每筒装十二个。','装筒 三筒装了三十六个。','判断 还剩四个，不够再装满一筒。',a=>groupFruit(a,40,12,'羽毛球')],
  adjust('连续减七 · 从七十走到零',['减几次',1,10,6],['出发','向左跳','检查'],n=>({
    steps:['从七十出发，相邻两个刻度相差七。','每减七就往左跳一格，跳'+n+'次。','最后停在'+(70-7*n)+'，'+(n===10?'正好减完。':'还能继续减七。')],demo:a=>repeat(a,n)
  })),
  ['减法诊断 · 得数能比原来还大吗','估一估 五十二减九，得数一定比五十二小。','算一算 去掉两个，再从五十里减七。','检查 四十三比五十二小，五十三不可能对。',a=>squares(a,52,-9,'块')],
  ['从剩余反推运走多少箱','读题 仓库原来六十八箱，还剩十二箱。','找部分 在总数里去掉留下的十二箱。','解答 运走的是另外五十六箱。',a=>split(a,68,-12)],
  adjust('三袋苹果 · 相同的数连续加',['每袋几个',3,9,6],['一袋','两袋','三袋'],n=>({
    steps:['每袋都是'+n+'个苹果。','两袋合起来是'+2*n+'个。','再添一袋，三袋一共'+3*n+'个。'],demo:a=>bags(a,n)
  })),
  adjust('扎毽子 · 最多做几个',['羽毛根数',12,20,18],['材料','分组','核对'],n=>({
    steps:['有'+n+'根羽毛，每个毽子用四根。','四根一组，能分出'+Math.floor(n/4)+'个完整的组。','余下'+n%4+'根，不够再做一个。'],demo:a=>groupFruit(a,n,4,'羽毛')
  })),
  ['分批运箱子 · 运完需要几次','已知 有二十四箱苹果，每次运八箱。','分批 一次一组，分成三组。','验算 三个八加起来是二十四，三次刚好运完。',a=>groupFruit(a,24,8,'箱子')],
  adjust('选两个班坐船 · 不能超过空位',['组合序号',1,3,1],['试选','加起来','与空位比'],n=>{
    const [x,y]=[[30,32],[30,20],[32,20]][n-1]
    return {steps:['船上有五十六个空位，选'+['一班和二班','一班和三班','二班和三班'][n-1]+'。',x+'人加'+y+'人，一共'+(x+y)+'人。',x+y>56?'超出六人，不能一起上船。':'还能空出'+(56-x-y)+'个座位，可以一起坐。'],demo:a=>capacity(a,n)}
  }),
]
