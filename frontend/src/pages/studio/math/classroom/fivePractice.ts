import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,gold,green,red,wood,cream,navy,pi } from './stage.ts'

export function bird(a:Stage,x:number,y:number,c:number,s=0,note='小鸟'){
  const g=a.group(x,y,0,s,note)
  g.add(a.ball(0,-.11,0,.36,c),a.ball(.16,.19,0,.27,c),a.ball(.24,.26,.21,.054,navy))
  const beak=a.solid(new a.T.ConeGeometry(.092,.24,8),gold,[.49,.14,.01],0)
  beak.rotation.z=-pi/2;g.add(beak)
  for(const d of [-1,1]){
    const wing=a.ball(-.13,-.08,d*.27,.269,cream)
    wing.scale.set(1,.61,.43)
    wing.rotation.z=-.39
    g.add(wing,a.rod([d*.13,-.34,0],[d*.13,-.54,0],.039,gold))
  }
  return g
}
export function monkey(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'小猴')
  g.add(a.ball(0,-.29,0,.38,wood),a.ball(0,.29,0,.45,wood),a.ball(0,.25,.24,.35,cream))
  for(const d of [-1,1]){
    g.add(a.ball(d*.408,.29,0,.165,wood),a.ball(d*.13,.31,.561,.041,navy),
      a.ball(d*.15,-.63,.11,.14,wood),a.rod([0,-.27,0],[.43*d,-.06,.08],.099,wood))
  }
  g.add(a.ball(0,.15,.57,.068,red))
  return g
}
function courtyard(a:Stage){
  for(const i of range(2)){
    const h=a.group(-2.41+i*3.4,1,0,0,'房子')
    h.add(a.box(0,0,0,2.02,1.43,1.75,cream),a.box(0,-.26,.92,.51,.91,.14,wood))
    const roof=a.solid(new a.T.ConeGeometry(1.76,.85,4),red,[0,1.1,0],0)
    roof.rotation.y=pi/4;h.add(roof)
  }
  for(const i of range(3))a.move(bird(a,-3.51+i*1.59,-.92,gold,1),1,[-1.64+i*1.58,-.92],.54)
  for(const x of [-2.41,.99])a.label('1',[x,.92,1.14],2,.46,'#122425')
  for(const i of range(3))a.ring(-1.64+i*1.58,-.92,.27,.66,sky,2,'只圈小鸟')
  result(a,'2 座房子    3 只小鸟')
}
function represent(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.43
    a.fruit(x,1.48,0,red)
    a.move(a.ring(x,1.38,.19,.33,cream,1,'一个圈对一个苹果'),1,[x,-.12])
    a.rod([x,.91,0],[x,.31,0],.021,gold,1,'对应')
  }
  a.label(''+n,[0,-1.35],2,.91)
  result(a,n+' 个苹果，画 '+n+' 个圈')
}
function one(a:Stage){
  a.tree(-2.97,-1.01,0,1.18)
  bird(a,0,.33,sky,1)
  const pile=a.group(2.96,.28,0,2,'一盘苹果，盘里有三个')
  pile.add(a.drum(0,-.47,0,1.17,.19,cream))
  for(const [x,y] of [[-.45,-.03],[.45,-.03],[0,.56]])pile.add(a.fruit(x,y,0))
  for(const i of range(3))a.label(['1 棵','1 只','1 盘'][i],[(i-1)*2.97,-1.54],i,.45)
  result(a,'先说清楚，数的是盘还是苹果')
}
function slide(a:Stage,n:number){
  a.rod([-4.01,.29,0],[4.01,.29,0],.079,cream,0,'数珠杆')
  for(const d of [-1,1])a.box(4*d,.29,0,.19,1.57,.5,wood,0,'挡板')
  for(const i of range(5)){
    const x=.48+i*.75
    const b=a.ball(x,.29,0,.35,i<n?gold:sky,0,'第'+(i+1)+'颗')
    if(i<n){
      a.animate(1,t=>b.position.x=x-3.98*Math.max(0,Math.min(1,t*n-i)))
      a.label(String(i+1),[x-3.98,1.14],2,.43)
    }
  }
  result(a,'拨过来 '+n+' 颗，另一边 '+(5-n)+' 颗')
}
function circle(a:Stage,n:number){
  for(const i of range(6)){
    const x=(i-2.5)*1.29
    const c=a.group(x,.42,0,0,'第'+(i+1)+'根黄瓜')
    c.add(a.drum(0,0,0,.26,1.49,green))
    for(const d of [-1,1])c.add(a.ball(0,.74*d,0,.26,green))
    c.rotation.z=-.13
    for(const j of range(4))c.add(a.ball(.08,j*.38-.61,.26,.038,cream))
    if(i<n)a.label(String(i+1),[x,1.91],1,.42)
  }
  const loop=a.group(-3.225+.645*(n-1),.39,.41,2,'数够就停')
  const x=.645*(n-1)+.59
  for(const d of [-1,1]){
    loop.add(a.rod([-x,1.28*d,0],[x,1.28*d,0],.046,red),a.rod([x*d,-1.28,0],[x*d,1.28,0],.046,red))
  }
  a.animate(2,t=>loop.scale.set(t,t,1))
  result(a,'一共 6 根，圈出 '+n+' 根')
}
function share(a:Stage,n:number){
  for(const i of range(3))monkey(a,(i-1)*1.8,1.44,0)
  for(const i of range(n)){
    const x=(i-1)*1.8
    a.move(a.fruit((i-(n-1)/2)*1.31,-1.04,1),1,[x,-.59])
    if(i<3)a.rod([x,.54,0],[x,.11,0],.051,cream,1,'每只分一个')
    else a.ring(x,-.53,.51,.63,gold,2,'多出来')
  }
  for(const i of range(3))if(i>=n)a.ring((i-1)*1.8,-.59,.26,.57,sky,2,'还缺一个')
  if(n===3)a.rod([-2.24,-1.41,0],[2.24,-1.41,0],.063,gold,2,'正好分完')
  result(a,'小猴 3 '+(n>3?'＜':n<3?'＞':'＝')+' '+n+' 苹果')
}
function signs(a:Stage,n:number){
  for(const [j,count] of [3,n].entries()){
    const x=(j?1:-1)*2.21
    for(const i of range(count))a.ball(x+(i%2-.5)*.83,1.49-.93*Math.floor(i/2),0,.34,j?green:sky,0,'数一数')
    a.label(String(count),[x,-1.18],1,.57)
  }
  for(const d of [-1,1]){
    const arm=a.rod([-.64,.25*d,.17],[.64,.25*d,.17],.064,gold,2,'开口朝向多的一边')
    a.animate(2,t=>{
      arm.position.y=.25*d
      arm.rotation.z=-pi/2+d*(n>3?1:n===3?0:-1)*.37*t
    })
  }
  result(a,n===3?'3 = 3':n>3?'3 < '+n+'    '+n+' > 3':'3 > '+n+'    '+n+' < 3')
}
function hidden(a:Stage,n:number){
  for(const i of range(3)){
    const x=-3.51+i*1.1
    a.fruit(x,1.37,0)
    a.fruit(x,-.81,0)
    a.rod([x,.76,0],[x,-.14,0],.043,cream,1,'露在外面的一样多')
  }
  a.box(2.03,-.84,.97,3.51,1.41,.18,wood,0,'篮子前沿')
  for(const i of range(n))a.move(a.fruit(1.01+i*1.02,-.73,2),2,[1.01+i*1.02,.57,.51])
  result(a,'上面 3 个，下面共有 '+(3+n)+' 个')
}
function line(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.47
    a.actor(x,.23,i===n-1?gold:sky,0,'排第'+(i+1)+'位',.8)
    a.label(''+(i+1),[x,1.61],1,.46)
    const step=a.ball(x,1.19,.16,.105,gold,1,'从队首逐人报数')
    a.animate(1,t=>step.visible=t*n>=i&&i<n)
    if(i!==n-1)a.ball(x,-1.21,0,.17,i<n-1?sky:green,2,i<n-1?'前面的人':'后面的人')
  }
  a.label('队首',[-3.68,2.27],0,.43)
  result(a,'第 '+n+' 位，前面 '+(n-1)+' 人，后面 '+(5-n)+' 人')
}
function right(a:Stage,n:number){
  a.rod([-4.07,-.52,0],[4.07,-.52,0],.092,wood,0,'树枝')
  for(const i of range(5)){
    const x=(i-2)*1.61
    const p=bird(a,x,.11,sky,0,i===5-n?'对了 · 从右数第'+n+'只':'从最右边重新数')
    a.label(''+(5-i),[x,-1.19],1,.47)
    if(i===5-n){
      a.move(p,2,[x+.47,1.96],.26)
      a.ring(x,.12,.29,.59,gold,2,'原来的位置')
    }
  }
  result(a,'从右数第 '+n+' 只飞起来了')
}
function group(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.38
    bird(a,x,.37,sky)
    if(i<4)a.ring(x,.37,0,.64,cream,1,'前四只')
  }
  a.move(a.solid(new a.T.ConeGeometry(.2,.46,12),gold,[.69,2.21,0],2,'第四只'),2,[.69,1.43]).rotation.z=pi
  result(a,'4 只是四只鸟，第 4 只是一只鸟')
}
function palm(a:Stage,n:number){
  for(const d of [-1,1]){
    const x=2.02*d
    const hand=a.group(x,.08,0,0,'手心')
    hand.add(a.ball(0,0,0,1.02,0xf8bc82))
    for(const i of range(4))hand.add(a.drum((i-1.5)*.43,1.03,0,.19,1.38-.19*Math.abs(i-1.5),0xf8bc82))
    hand.add(a.ball(-d*.91,.39,0,.34,0xf8bc82))
    for(const i of range(d<0?n:3-n)){
      const b=a.drum(x+(i?1:-1)*.36,.09,1.07,.288,.12,navy,d<0?1:2,'棋子')
      b.rotation.x=pi/2
    }
    a.label(d<0?String(n):String(3-n),[x,-1.36],d<0?1:2,.52)
  }
  result(a,'一共 3 颗    '+n+' 和 '+(3-n)+' 组成 3')
}
function sheds(a:Stage,n:number){
  for(const d of [-1,1]){
    const x=2.11*d
    a.box(x,.51,-.34,3.83,2.42,.14,wood,0,'鸽舍')
    a.path([[x-1.95,1.69],[x,2.39],[x+1.95,1.69]],cream,0,.081,'屋檐')
    const m=d<0?n:5-n
    for(const i of range(m)){
      const b=bird(a,0,-1.39,d<0?sky:gold,1)
      a.size(b,.81)
      a.move(b,1,[x+(i-(m-1)/2)*.91,.34],.68)
    }
    a.label(m+' 只',[x,-1.27],2,.48)
  }
  result(a,'5 只分两家，总有一家多')
}
function split(a:Stage,n:number){
  a.ring(0,1.61,0,.61,cream,0,'总数')
  a.label('5',[0,1.61],0,.56)
  for(const d of [-1,1]){
    a.rod([0,.99,0],[2.06*d,-.03,0],.043,cream,0,'分成两份')
    const m=d<0?n:5-n
    for(const i of range(m))a.move(a.ball(0,1.58,0,.24,d<0?gold:green,1),1,[2.06*d+(i-(m-1)/2)*.59,-.57])
    a.label(String(m),[2.06*d,-1.38],d<0?1:2,.45)
  }
  result(a,'5 可以分成 '+n+' 和 '+(5-n))
}
function balloon(a:Stage,minus:boolean){
  for(const i of range(4)){
    const x=(i-1.5)*1.5
    const special=i===3
    const g=a.group(x,special&&!minus?-1.21:.63,0,special&&!minus?1:0,special?'变动的一个':'留下的气球')
    const b=a.ball(0,.38,0,.56,special?sky:red)
    b.scale.y=1.18
    g.add(b,a.rod([0,-.27,0],[0,-1.53,0],.022,cream))
    if(special)a.move(g,1,[minus?3.66:x,minus?2.23:.63])
    if(!special||!minus)a.move(a.ball(x,.4,.18,.225,special?sky:red,2,'一个点对应一个气球'),2,[x,-1.47])
  }
  if(minus)a.path([[3.17,1.96],[4.11,1.06]],cream,2,.045,'划去一个')
  result(a,minus?'4 − 1 = 3':'3 + 1 = 4')
}
function equalize(a:Stage,minus:boolean){
  for(const j of range(2)){
    const y=j?-.89:1.28
    monkey(a,-3.46,y,0)
    if(!j||minus)for(const i of range(2))a.fruit(-1.66+i*1.52,y,0,gold)
    a.label('2',[3.48,y],2,.54)
  }
  if(minus)a.move(a.fruit(1.38,1.28,0,gold),1,[-3.46,1.76,.62],.39)
  else{
    for(const d of [-1,1])a.move(a.fruit(1.38+1.41*(d>0?1:0),1.28,1,green),1,[d===-1?-1.66:-.14,-.89,.53])
  }
  result(a,minus?'3 − 1 = 2    现在一样多':'2 + 2 = 4    两份一样多')
}
function squirrel(a:Stage,n:number,kind:number){
  const total=3+n
  for(const i of range(total)){
    const x=(i-(total-1)/2)*1.49
    const extra=i>=3
    const q=a.group(x,.38,0,extra&&kind!==2?1:0,extra?'另一组':'原来这一组')
    const c=extra?gold:wood
    q.add(a.ball(0,-.19,0,.41,c),a.ball(.1,.26,0,.36,c),a.ball(-.38,.16,-.14,.41,c),a.ball(.25,.31,.29,.056,navy))
    if(kind===2&&i>=n)a.move(q,1,[x+.41,1.98],.32)
    if(kind!==2&&extra){
      q.position.y=1.93
      a.move(q,1,[x,.38],.31)
    }
    if(kind===0||kind===1&&i>=3)a.label(String(i+1),[x,-.92],2,.46)
    if(kind===2&&i<n)a.ring(x,.38,.32,.72,cream,2,'留下的')
  }
  if(kind===1){
    a.label('3',[-(n*.5)*1.49,-.92],1,.54)
    segment(a,-(n+2)*.745,-(n-2)*.745,-.52,1,sky,'已知的三只不用重数')
  }
  if(kind!==2){
    const start=kind===0?0:3
    const pointer=a.solid(new a.T.ConeGeometry(.16,.38,12),cream,[0,1.49,0],2,'数到这里')
    pointer.rotation.z=pi
    a.animate(2,t=>pointer.position.x=(start+Math.min(total-start-1,Math.floor(t*(total-start)))-(total-1)/2)*1.49)
  }
  result(a,kind===2?total+' − 3 = '+n:kind===1?'从 3 后面接着数到 '+total:'从 1 数到 '+total)
}
function equal(a:Stage,n:number){
  a.drum(0,-1.28,0,.36,1.07,wood,0,'支点')
  const beam=a.group(0,-.65,0,0,'两边结果相等')
  beam.add(a.box(0,0,0,7.87,.2,.57,cream))
  for(const i of range(n)){
    beam.add(a.ball(-2.31+(i-(n-1)/2)*.69,.48,0,.32,i===0?gold:sky))
    const chip=a.ball(2.31+(i-(n-1)/2)*.69,.48,0,.32,green)
    beam.add(chip)
    a.animate(1,t=>chip.scale.setScalar(t))
  }
  const lost=a.ball(2.31,1.21,0,.31,green,1,'减去一个')
  a.move(lost,2,[3.87,2.12],.38)
  a.actions.push((s,t)=>beam.rotation.z=s===0?.17:s===1?.17-.23*t:(t-1)*.06)
  result(a,'1 + '+(n-1)+' = '+(n+1)+' − 1')
}
function zero(a:Stage,n:number){
  a.rod([-4,-.33,0],[4,-.33,0],.073,wood,0,'树枝')
  const nest=a.ring(0,-.11,0,1.87,wood,0,'鸟窝',.18)
  nest.rotation.x=pi*.41
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.03
    const b=bird(a,x,.38,sky)
    a.move(b,1,[x*1.44,2.06],.48)
  }
  a.label('0',[0,.33,.32],2,.69)
  result(a,n+' − '+n+' = 0')
}
function ruler(a:Stage,n:number){
  a.box(0,.37,0,7.94,1.08,.19,gold,0,'刻度尺')
  for(const i of range(6)){
    const x=(i-2.5)*1.32
    a.box(x,.72,.14,.044,.41,.09,navy,0,'刻度线')
    a.label(String(i),[x,.18,.23],0,.43,'#123442')
  }
  const stick=a.rod([-2.71,1.51,0],[-2.71+1.32*n,1.51,0],.098,red,1,'左端对准零')
  a.move(stick,1,[.66*n-3.3,1.16])
  for(const i of range(n))segment(a,-3.3+i*1.32,-3.3+(i+1)*1.32,-.82,2,i%2?sky:cream,'一段')
  result(a,'从 0 到 '+n+'，共有 '+n+' 段')
}
function cards(a:Stage,n:number,sub:boolean){
  for(const i of range(n+1)){
    const y=2.01-.71*i
    for(const j of range(n)){
      const x=(j-(n-1)/2)*.75-.79
      const dot=a.ball(x,y,0,.275,sub?green:j<i?gold:sky,0,'一个')
      if(sub&&j>=n-i)a.move(dot,1,[x+1.43,y],.13)
      if(!sub&&j<i)a.move(dot,1,[x-.38,y])
    }
    a.label(sub?n+' − '+i+' = '+(n-i):i+' + '+(n-i)+' = '+n,[2.99,y],2,.41)
  }
  result(a,sub?'每次多减 1，剩下的少 1':'每行的两组加起来都是 '+n)
}
export const fivePractice:[string,Entry[]][]=[
  ['第一单元',[
    ['小院里数一数 · 先选要数的东西','找房子 小院里有两座房子。','看小鸟 又来了三只小鸟。','分开数 数鸟时只圈小鸟，数房子时只看房子。答案要说清楚数的是什么。',courtyard],
    adjust('苹果、圆圈和数字 · 三种表示法',['苹果个数',1,5,4],['实物','圆圈','数字'],n=>({
      steps:['从左往右数，有'+n+'个苹果。','每个苹果下面画一个圈，正好画'+n+'个圈。','苹果和圈的个数都可以用数字'+n+'表示。'],demo:a=>represent(a,n)
    })),
    ['一个和一盘 · 数字一可以表示什么','看树 一棵树有许多树叶，数树时还是一棵。','看鸟 一只小鸟比树小得多，也用一表示。','看盘 数盘子是一盘，改数里面的苹果就有三个了。',one],
    adjust('拨一拨 · 一次移动一颗珠子',['要拨的颗数',1,5,3],['准备','拨珠','检查'],n=>({
      steps:['数珠杆上有五颗珠子。','一边拨一边数，拨到第'+n+'颗就停。','左边拨过来'+n+'颗，右边还有'+(5-n)+'颗。'],demo:a=>slide(a,n)
    })),
    adjust('圈出指定数量 · 数够了就停',['要圈的根数',1,5,5],['看清要求','点数','圈起来'],n=>({
      steps:['这里有六根黄瓜，要求圈出'+n+'根。','从左边起，数到'+n+'就停。','只把数过的圈起来，外面还有'+(6-n)+'根。'],demo:a=>circle(a,n)
    })),
    adjust('小猴分苹果 · 正好、多了和少了',['苹果个数',1,4,4],['看小猴','每只一个','比较'],n=>({
      steps:['来了三只小猴。','把'+n+'个苹果分给它们，每只分一个。',n===3?'正好分完，猴和苹果同样多。':n<3?'还差'+(3-n)+'个，猴的只数大于苹果个数。':'还剩一个，猴的只数小于苹果个数。'],demo:a=>share(a,n)
    })),
    adjust('换个方向读大小关系 · 开口朝哪边',['右边个数',1,5,5],['点数','看两边','选符号'],n=>({
      steps:['左边三个球，右边'+n+'个球。','把两个个数写在对应的一边。',n===3?'一样多，中间写等号。':n>3?'三小于'+n+'，反过来读，'+n+'大于三。开口对着右边。':'三大于'+n+'，反过来读，'+n+'小于三。开口对着左边。'],demo:a=>signs(a,n)
    })),
    adjust('篮子挡住的苹果也要数吗',['篮内个数',1,3,2],['看得到的','还缺什么','打开看'],n=>({
      steps:['上面和下面都看得见三个苹果。','露在外面的同样多，能断定两边总数也相等吗？','篮里还有'+n+'个，所以下面共有'+(3+n)+'个。没有打开之前不能断定。'],demo:a=>hidden(a,n)
    })),
    adjust('排队时前面和后面各有几人',['黄衣同学的名次',1,5,2],['队首','定位','分别数'],n=>({
      steps:['队首在左边，一共有五人。','黄衣同学排第'+n+'。','不把他自己算进去，前面有'+(n-1)+'人，后面有'+(5-n)+'人。'],demo:a=>line(a,n)
    })),
    ['前四只和第四只 · 圈的范围一样吗','起点 从树枝的左边开始数。','前四只 数过的前四只，每只都画一个圈。','第四只 箭头只指向第四只。第四只只表示一个位置。',group],
    adjust('从右边数第几只小鸟飞起来',['从右数的位置',1,5,2],['点选','倒过来数','核对'],n=>({
      steps:['请点一下从右边数第'+n+'只鸟。','最右边那只算第一只，往左数。','飞起来的这只，从右排第'+n+'，从左排第'+(6-n)+'。'],demo:a=>right(a,n)
    })),
    adjust('猜棋子 · 另一只手里有几颗',['左边的棋子',1,2,1],['总数','打开一只手','猜另一只'],n=>({
      steps:['两只手里一共握着三颗棋子。','看左边，手里有'+n+'颗。','还要'+(3-n)+'颗才能凑够三颗，另一只手里就有'+(3-n)+'颗。'],demo:a=>palm(a,n)
    })),
    adjust('分合图缺一个数 · 怎样补齐',['左边的份数',1,4,3],['总数','分开','补数'],n=>({
      steps:['上面的五表示一共有五个。','左边放'+n+'个，其余的往右边放。','右边填'+(5-n)+'。再从下面往上读，两份合起来是五。'],demo:a=>split(a,n)
    })),
    adjust('五只鸽子住两间 · 能一样多吗',['左边住几只',1,4,2],['鸽舍','入住','比较'],n=>({
      steps:['五只鸽子住两间，每间都要有。','左边住'+n+'只，右边住'+(5-n)+'只。','把滑块从一拨到四，每种分法两边都不一样多。'],demo:a=>sheds(a,n)
    })),
    ['从气球到圆点 · 为什么要写加号','原来 三个红气球。','添上 再添一个蓝气球，要合在一起数。','用点表示 每个气球用一个点表示。三个点再加一个点，三加一等于四。',a=>balloon(a,false)],
    ['两只小猴得到同样多 · 怎样求一共','第一份 第一只小猴得到两个果子。','第二份 第二只小猴得到同样多，也有两个。','一共 把两份合起来，二加二等于四。',a=>equalize(a,false)],
    ...['从头数','接着数','看分合'].map((name,i)=>adjust('小松鼠算一算 · '+name,['另一组的只数',1,2,2],['先看','变化','想办法'],n=>({
      steps:[i===2?'树下原有'+(3+n)+'只松鼠。':'先来三只松鼠。',i===2?'有三只跳到了高处。':'又来了'+n+'只。',i===0?'从第一只开始重新数，数到'+(3+n)+'。':i===1?'记住三，不必从头数，再数'+n+'只就到'+(3+n)+'。':(3+n)+'可以分成三和'+n+'，所以还剩'+n+'只。'],demo:a=>squirrel(a,n,i)
    }))),
    ['气球飞走 · 为什么要写减号','原来 三个红气球和一个蓝气球，共四个。','飞走 蓝气球飞走了，要从四个里面去掉一个。','划去 用划线表示去掉。四减一等于三。',a=>balloon(a,true)],
    ['小猴吃掉一个果子 · 现在同样多','看两组 一只小猴有三个果子，另一只有两个。','去掉 上面的小猴吃掉一个。','比较 三减一等于二，两只小猴剩下的果子就同样多了。',a=>equalize(a,true)],
    adjust('等号两边都能写算式吗',['左边合起来的数',2,4,3],['合并','去掉前','平衡'],n=>({
      steps:['左边一个加'+(n-1)+'个，合起来是'+n+'个。','右边原来有'+(n+1)+'个。','右边拿掉一个，两边都是'+n+'个。只要结果相同，两道算式之间就能写等号。'],demo:a=>equal(a,n)
    })),
    adjust('尺子上的零 · 从哪里开始量',['小棒跨几段',1,5,4],['零线','对齐','数间隔'],n=>({
      steps:['找刻度零。零在第一条刻度线上。','把小棒左端对齐零，右端到'+n+'。','从零到'+n+'，一共跨了'+n+'段。这里的零表示起点。'],demo:a=>ruler(a,n)
    })),
    adjust('小鸟全都飞走 · 两个相同的数相减',['鸟的只数',1,4,3],['鸟窝','全飞走','空了'],n=>({
      steps:['窝里原来有'+n+'只小鸟。','这'+n+'只全飞走了。','窝里一只也没有，'+n+'减'+n+'等于零。'],demo:a=>zero(a,n)
    })),
    ...[false,true].map(sub=>adjust(sub?'整理减法 · 每次多拿走一个':'整理加法 · 不同两份怎样得到同一个数',['每行总数',2,5,4],['每行','移动','发现'],n=>({
      steps:['每一行都有'+n+'个球。',sub?'第一行不拿走，第二行拿走一个，以后每行比上一行多拿走一个。':'每下一行，左边那一份多一个，右边那一份少一个。',sub?'从'+n+'减零到'+n+'减'+n+'，剩下的每次少一个。':'两份合起来总是'+n+'。'],demo:a=>cards(a,n,sub)
    }))),
  ]],
]
