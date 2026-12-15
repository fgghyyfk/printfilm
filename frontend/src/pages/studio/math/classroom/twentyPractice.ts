import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,gold,green,blue,red,wood,cream,pi } from './stage.ts'

function exchange(a:Stage,second:boolean){
  for(const d of [-1,1]){
    a.drum(d*1.69,.42,0,.057,3.64,cream,0,'数珠杆')
    a.label(d<0?'十位':'个位',[d*1.69,-1.77],0,.36)
  }
  if(second)a.drum(-1.69,-1.18,0,.64,.31,gold,0,'已经有一个十')
  for(const i of range(10)){
    const bead=a.drum(1.69,i===9?2.34:-1.18+i*.35,0,.64,.31,i===9?green:sky,i===9?1:0,'一个一')
    a.actions.push((s,t)=>{
      const u=s===2?t:0
      bead.position.set(1.69-3.38*u,-1.18+.35*(i*(1-u)+(second?1:0)*u)+(i===9&&s===1?.37*(1-t):0),0)
      bead.scale.setScalar(i?1-u:1)
    })
  }
  a.drum(-1.69,second?-.83:-1.18,0,.655,.33,gold,2,'一个十')
  a.label('0',[2.61,-1.21],2,.51)
  a.label(second?'2':'1',[-2.62,-1.21],2,.51)
  result(a,second?'19 + 1 = 20    2 个十':'9 + 1 = 10    10 个一换成 1 个十')
}
function boxEggs(a:Stage,n:number){
  const carton=a.box(-1.67,.19,-.31,4.91,2.19,.31,wood,0,'每盒十个')
  carton.rotation.x=.08
  for(const i of range(10+n)){
    const x=i<10?-3.56+.94*(i%5):1.52+(i-10)%3*.94
    const y=i<10?.77-Math.floor(i/5)*1.11:1.53-Math.floor((i-10)/3)*1.09
    const egg=a.ball(x,y,.14,.39,cream,i<10?0:1,i<10?'一盒里的一个':'散着的一个')
    a.animate(i<10?0:1,t=>egg.scale.set(t,1.19*t,t))
  }
  a.label('10 个',[-1.72,1.91],2,.52)
  a.label(n+' 个',[2.51,-1.48],2,.47)
  result(a,'一盒和 '+n+' 个，一共 '+(10+n)+' 个')
}
function tomatoes(a:Stage,n:number){
  for(const i of range(10+n)){
    const p=a.fruit((i%7-3)*1.18,1.91-Math.floor(i/7)*1.36,0)
    a.size(p,.71)
    const x=i<10?-3.56+.88*(i%5):1.44+.91*((i-10)%3)
    const y=i<10?1.04-1.21*Math.floor(i/5):1.51-Math.floor((i-10)/3)
    a.move(p,1,[x,y],.49)
  }
  for(const d of [-1,1]){
    a.rod([-4.13,.44+1.16*d,.31],[.54,.44+1.16*d,.31],.043,green,2,'一组十个')
    a.rod([-1.795+2.335*d,-.72,.31],[-1.795+2.335*d,1.6,.31],.043,green,2,'一组十个')
  }
  a.label('10',[-1.77,-1.34],2,.45)
  result(a,'圈出 10 个，还剩 '+n+' 个，共 '+(10+n)+' 个')
}
function digits(a:Stage,n:number){
  const tens=Math.floor(n/10),ones=n%10
  for(const [i,v] of [tens,ones].entries()){
    const x=i?1.67:-1.67
    a.box(x,.53,0,3.19,3.58,.27,wood,0,'数位')
    a.label(i?'个位':'十位',[x,1.86,.31],0,.44)
    for(const j of range(v))a.move(a.ball(x,1.23,.34,.22,i?sky:gold,1,i?'一个一':'一个十'),1,[x+(j%3-1)*.54,1.02-Math.floor(j/3)*.55])
    a.label(''+v,[x,-.72,.29],2,.58)
  }
  result(a,tens+' 个十，'+ones+' 个一，写作 '+n)
}
function same(a:Stage){
  for(const d of [-1,1]){
    const x=d*2.15
    a.label(d<0?'个位的 1':'十位的 1',[x,1.97],0,.51)
    const total=d<0?1:10
    for(const i of range(total)){
      const p=a.drum(x,.34,0,.112,1.91,d<0?sky:gold,d<0?0:1,'一根小棒')
      a.move(p,1,[x+(i-(total-1)/2)*.33,.34])
    }
    a.label(total+' 根',[x,-1.24],2,.46)
  }
  result(a,'11 里面的两个 1，表示的数量不同')
}
function sticks(a:Stage,n:number,mode:number){
  for(const i of range(10+n)){
    const loose=i>=10,x=loose?.78+.37*(i-10):-2.08+.114*(i-4.5)
    const p=a.drum(x,.37,0,loose?.082:.052,2.32,loose?sky:gold,0,loose?'散棒':'捆里的一根')
    if(mode===0)a.move(p,1,[x*.68,.37])
    else if(loose===(mode===1))a.animate(1,t=>p.position.y=.37+2.82*t)
    else a.move(p,2,[x+(loose?-2.19:2.08),.37])
  }
  const band=a.box(-2.08,.34,.12,1.27,.31,.15,red,0,'捆')
  if(mode===0)a.move(band,1,[-2.08*.68,.34])
  else if(mode===1)a.move(band,2,[0,.34])
  else a.move(band,1,[-2.08,3.16])
  const answer=[10+n,10,n][mode]
  a.label(''+answer,[0,-1.43],2,.49)
  result(a,['10 + '+n+' = '+(10+n),(10+n)+' − '+n+' = 10',(10+n)+' − 10 = '+n][mode])
}
function ruler(a:Stage,n:number,back:boolean){
  const x=(i:number)=>(i-15)*.74
  a.box(0,.13,0,8.31,.88,.13,wood,0,'从十到二十')
  for(const i of range(11)){
    const value=i+10
    a.box(x(value),.43,.13,.047,.27,.08,cream,0,'刻度')
    a.label(String(value),[x(value),-.06,.13],0,.34)
  }
  if(back){
    const bead=a.ball(x(n),.92,0,.22,gold,0,'选中的数')
    a.move(bead,1,[x(n-1),.92],.77)
    a.move(a.ball(x(n),.92,0,.22,sky,2,'后一个数'),2,[x(n+1),.92],.77)
    result(a,'前一个 '+(n-1)+'    中间 '+n+'    后一个 '+(n+1))
  }else{
    a.ball(x(n),.94,0,.247,gold,0,'起点')
    for(const i of range(10)){
      const left=i<n-10
      segment(a,x(10+i),x(11+i),-1.03,left?1:2,left?sky:gold,'一个间隔')
    }
    a.label(n-10+' 格',[(x(n)-3.7)/2,-1.59],1,.35)
    a.label(20-n+' 格',[(x(n)+3.7)/2,-1.59],2,.35)
    result(a,n===15?'两边都是 5 格':n+' 更接近 '+(n<15?10:20))
  }
}
function flags(a:Stage,n:number,apart:boolean){
  for(const i of range(15)){
    const x=.536*(i-7)
    const hit=apart?i===9:i>=9&&i<n
    a.rod([x,-.76,0],[x,1.11,0],.031,wood,0,'左起第'+(i+1)+'面')
    const flag=a.box(x+.191,.83,0,.388,.46,.076,hit?red:sky,0,'小旗')
    a.animate(0,t=>flag.rotation.y=.64*Math.sin(t*pi*4+i))
    if(apart&&i>=15-n)a.ring(x+.18,.81,.15,.326,gold,2,'从右数的那几面')
    if(hit)a.ball(x,-1.16,0,.142,gold,apart?1:i===9||i===n-1?1:2,'计入')
    if(i===9||!apart&&i===n-1)a.label(String(i+1),[x,1.71],1,.41)
  }
  result(a,apart?'左起第 10 面    右边的 '+n+' 面':'从第 10 面到第 '+n+' 面，共 '+(n-9)+' 面')
}
function train(a:Stage,n:number){
  for(const i of range(7)){
    const x=1.16*(i-3),value=13+i
    const car=a.group(x,.43,0,0,value===15+n?'选对了 · 第'+n+'步':'这是'+value+'号车厢')
    car.add(a.box(0,0,0,1.1,1.14,.75,i===2?gold:sky))
    for(const d of [-1,1])car.add(a.ball(.33*d,-.63,.21,.169,wood))
    a.label(''+value,[x,.43,.46],i===2||i===0||i===6?0:1,.43,'#143445')
  }
  const p=a.ball(-1.16,1.42,0,.177,red,1,'从十五出发')
  a.animate(1,t=>p.position.set(-1.16+1.16*n*t,1.42+.6*Math.abs(Math.sin(t*n*pi)),0))
  a.ring(1.16*(n-1),.42,.23,.78,green,2,'停在这里')
  result(a,'15 后面的第 '+n+' 个数是 '+(15+n))
}
function candy(a:Stage,n:number,remove:boolean){
  for(const i of range(13+n)){
    const k=i%10,x=(k-4.5)*.78,y=i<10?1.39:-.41
    const extra=i>=13
    const g=a.group(x,y,0,extra&&!remove?1:0,'一颗糖')
    g.add(a.ball(0,0,0,.241,extra?red:sky))
    for(const d of [-1,1]){
      const edge=a.solid(new a.T.ConeGeometry(.146,.17,4),cream,[.29*d,0,0],0)
      edge.rotation.z=pi/2*d;g.add(edge)
    }
    if(extra)a.move(g,1,[x,remove?-1.36:-.41,.07],.6)
  }
  segment(a,-3.92,3.92,.69,2,cream,'一个十不动')
  segment(a,-3.92,-3.92+.78*(remove?3:3+n),-1.04,2,gold,'只算个位')
  result(a,remove?(13+n)+' − '+n+' = 13':'13 + '+n+' = '+(13+n))
}
function lineup(a:Stage,n:number,both:boolean){
  const last=3+n
  for(const i of range(10)){
    const x=.814*(i-4.5),j=i+1
    const end=j===3||j===last,inside=j>3&&j<last
    const color=end?gold:inside?sky:green
    const p=a.actor(x,.57,color,0,'排第'+j+'位',.55)
    a.label(''+j,[x,1.71],0,.34)
    if(end)a.ring(x,.57,0,.67,gold,1,'端点')
    if(inside||both&&end){
      a.move(p,2,[x,.14])
      a.ball(x,-1.11,0,.22,color,2,'算进人数')
    }
  }
  result(a,both?'从第 3 人到第 '+last+' 人，共 '+(n+1)+' 人':'第 3 人和第 '+last+' 人之间有 '+(n-1)+' 人')
}
function floor(a:Stage,n:number){
  for(const i of range(9)){
    const j=i+1,y=-1.53+i*.468,mid=j>n&&j<9
    a.box(-1.67,y,0,3.25,.44,.91,wood,0,'第'+j+'层')
    for(const d of [-1,0,1])a.box(-1.67+d*.89,y,.47,.56,.29,.07,sky,0,'窗户')
    a.label(''+j,[.42,y],0,.32)
    if(j===9||j===n||mid)segment(a,.87,mid?2.33:3.61,y,mid?2:1,mid?green:gold,mid?'中间楼层':'两家所在的楼层')
  }
  result(a,'第 '+n+' 层和第 9 层之间有 '+(8-n)+' 层')
}
function reading(a:Stage,n:number){
  const w=7.37/(n-9)
  for(let i=10;i<=n;i++){
    const x=(i-10-(n-10)/2)*w
    const page=a.group(x,.39,0,0,'第'+i+'页')
    page.add(a.box(0,0,0,w*.93,2.54,.14,cream))
    for(const j of range(5))page.add(a.box(0,.96-j*.31,.1,w*.66,.058,.04,blue))
    a.label(String(i),[x,-.53,.19],0,.39,'#132532')
    a.animate(0,t=>page.rotation.y=(1-t)*pi/2)
    a.ball(x,-1.26,0,.19,i===10||i===n?gold:sky,i===10||i===n?1:2,'这一页也读了')
  }
  result(a,'第 10 页到第 '+n+' 页，共读 '+(n-9)+' 页')
}
function delay(a:Stage,n:number){
  for(const i of range(7)){
    const x=(i-3)*1.17
    a.box(x,.13,0,1.09,1.37,.17,cream,0,'星期'+'一二三四五六日'[i])
    a.label('一二三四五六日'[i],[x,.14,.19],0,.46,'#153235')
    if(i>0&&i<=n)a.label('+'+i,[x,-1.23],1,.35)
  }
  const baton=a.rod([-3.77,1.31,0],[-3.25,1.31,0],.123,red,0,'运动会')
  a.animate(1,t=>baton.position.set(-3.51+n*1.17*t,1.31+.61*Math.abs(Math.sin(pi*t*n)),0))
  a.ring((n-3)*1.17,.13,.21,.47,green,2,'新的日期')
  result(a,'星期一往后 '+n+' 天是星期'+'一二三四五六日'[n])
}
export const twentyPractice:[string,Entry[]][]=[
  ['第四单元',[
    ['九添一为什么换到十位','开始 个位杆上有九颗。','添一 再来一颗，个位就满十。','换珠 十个一可以换成一个十，十位拨一颗，个位写零。',a=>exchange(a,false)],
    adjust('一盒十个 · 再加散着的鸡蛋',['散着的蛋',1,9,4],['满盒','散着的','合计'],n=>({
      steps:['盒里上下各五个，一盒正好十个。','盒子外还有'+n+'个。','从十接着数，共有'+(10+n)+'个鸡蛋。'],demo:a=>boxEggs(a,n)
    })),
    adjust('散开的番茄 · 先圈十个再数',['圈外的个数',1,9,5],['观察','排一排','圈十个'],n=>({
      steps:['这么多番茄，怎样数得又快又清楚？','先把两排五个排在一起。','框里十个，框外'+n+'个，一共是'+(10+n)+'个。'],demo:a=>tomatoes(a,n)
    })),
    ['十九再添一 · 两个十写作二十','先拨 十位一颗，个位九颗，表示十九。','再添 个位添一颗，又凑满了十。','交换 换成十位的一颗。十位现在有两颗，个位一颗也没有，写作二十。',a=>exchange(a,true)],
    adjust('按口令摆数 · 哪一位写零',['要表示的数',10,20,16],['认数位','摆珠子','写数'],n=>({
      steps:['右边是个位，左边是十位。','十位放'+Math.floor(n/10)+'颗，个位放'+n%10+'颗。','合起来写作'+n+'。个位没有珠子时也要写零。'],demo:a=>digits(a,n)
    })),
    ['十一里的两个一 · 表示的数量一样吗','个位 右边的一表示一根小棒。','十位 左边的一表示一捆，摊开来有十根。','合起来 一捆加一根是十一。相同的数字，位置不同，表示的数量也不同。',same],
    ...[true,false].map(back=>adjust(back?'数尺上向前和向后各走一步':'更接近十还是二十 · 数间隔',['起点',11,19,back?17:15],['定位','往左','往右'],n=>({
      steps:['先在数尺上找到'+n+'。',back?'往左走一步，是前一个数'+(n-1)+'。':'往左回到十，要走'+(n-10)+'格。',back?'从原来的地方往右走一步，是后一个数'+(n+1)+'。':'往右到二十，要走'+(20-n)+'格。'+(n===15?'两边一样远。':'格子少的那一边更近。')],demo:a=>ruler(a,n,back)
    }))),
    adjust('小旗 · 第十面和右边的几面',['从右边圈几面',2,5,4],['队列','第十面','右边几面'],n=>({
      steps:['一排十五面小旗。','从左边数第十面，只给它做一个记号。','从右边数'+n+'面，要从最右开始，连续圈'+n+'面。'],demo:a=>flags(a,n,true)
    })),
    adjust('从第十面旗开始 · 两头都要数',['最后一面编号',12,15,15],['起点','终点','合计'],n=>({
      steps:['从左往右看，第一面要数的旗编号是十。','最后一面编号是'+n+'。','开始和结束的两面都算，连中间的一起，共'+(n-9)+'面。'],demo:a=>flags(a,n,false)
    })),
    adjust('补车厢号 · 十五后面第几个',['往后几个',1,4,3],['点选','补空','核对'],n=>({
      steps:['黄色是十五号。点一下它后面的第'+n+'节车厢。','排在十五后面的第一节是十六号。','从十六开始数，数到第'+n+'节是'+(15+n)+'号。'],demo:a=>train(a,n)
    })),
    ...['合起一捆和几根','拿走散棒剩一捆','拿走整捆剩几根'].map((name,i)=>adjust('一图三式 · '+name,['散棒数',1,9,6],['看图','操作','算式'],n=>({
      steps:['有一捆十根，另有'+n+'根散棒。',['把整捆和散棒放在一起。','把散着的全部拿走。','只拿走整整一捆。'][i],['十加'+n+'等于'+(10+n)+'。',(10+n)+'减'+n+'等于十。',(10+n)+'减十等于'+n+'。'][i]],demo:a=>sticks(a,n,i)
    }))),
    ...[false,true].map(sub=>adjust(sub?'十几减几 · 够减时保留整十':'十几加几 · 个位相加不满十',['变化颗数',1,6,3],['看整十','个位','合起来'],n=>({
      steps:['第一排十颗糖保留不动。',sub?'第二排'+(3+n)+'颗，拿走'+n+'颗，剩三颗。':'第二排三颗，添'+n+'颗，变成'+(3+n)+'颗。','再和第一排合起来，有'+(sub?13:13+n)+'颗。'],demo:a=>candy(a,n,sub)
    }))),
    ...[false,true].map(both=>adjust(both?'从一个人到另一个人 · 两头都算':'两人之间画点 · 两头都不算',['两个位置相差几位',2,7,5],['数序','端点','答案'],n=>({
      steps:['队伍从左往右排。','先找第一个位置，第三人。另一个位置是第'+(3+n)+'人。',both?'从第三人到第'+(3+n)+'人，两头也算，共'+(n+1)+'人。':'只数两人之间的点，共'+(n-1)+'人。'],demo:a=>lineup(a,n,both)
    }))),
    adjust('两家之间隔了几层',['楼下住几层',2,7,5],['楼层','标两家','数中间'],n=>({
      steps:['从楼底往上数。','一家住'+n+'层，另一家住九层。','去掉这两家所在的楼层，中间只隔了'+(8-n)+'层。'],demo:a=>floor(a,n)
    })),
    adjust('从第十页读起 · 读了几页',['最后一页',12,16,14],['翻开书','两端','一起数'],n=>({
      steps:['从第十页开始，读完了第'+n+'页。','第十页和第'+n+'页都读过，两页都算。','把中间的页数也算上，一共读了'+(n-9)+'页。'],demo:a=>reading(a,n)
    })),
    adjust('运动会推迟几天 · 从明天开始数',['推迟天数',1,6,3],['原计划','推迟','新日期'],n=>({
      steps:['本来星期一开运动会。','推迟'+n+'天，往后数的第一天是星期二。','接力棒停在星期'+'一二三四五六日'[n]+'，这就是新的日期。'],demo:a=>delay(a,n)
    })),
  ]],
]
