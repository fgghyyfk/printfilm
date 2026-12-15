import type { Entry } from './books.ts'
import { type Stage,adjust,axis,chip,result,segment,signed } from './mathLab.ts'
import { blue,sky,red,green,gold,cream,range,pi,wood } from './stage.ts'

function sixths(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.07
    a.box(x,0,-.37,1,.09,.16,cream,0,'一格占六分之一')
    for(const d of [-1,1]){
      const used=i<(d>0?3:2)
      const bar=a.box(x,d*1.35,0,1.01,.67,.57,used?(d>0?sky:red):blue,0,used?'已取部分':'剩余部分')
      if(used)a.move(bar,1,[x,.36*d])
      if(i<2)a.animate(2,t=>bar.scale.setScalar(1-t))
    }
  }
  a.ring(-.535,.36,.44,.67,gold,2,'剩下正六分之一')
  result(a,'1/2 + (−1/3) = (3 − 2)/6 = 1/6')
}
function product(a:Stage){
  for(const i of range(4))for(const j of range(3)){
    const c=i<3&&j<2?green:i<3?sky:j<2?gold:blue
    const cell=a.box((i-1.5)*1.25,(1-j)*1.05,0,1.17,.98,.29,blue,0,'十二分之一')
    if(c!==blue)a.move(a.box(cell.position.x,cell.position.y,1,1.16,.97,.28,c,1,'两个方向取份数'),1,[cell.position.x,cell.position.y,.31])
    if(c===green)a.ring(cell.position.x,cell.position.y,.63,.28,cream,2,'重叠部分')
  }
  result(a,'(−3/4) × (−2/3) = 6/12 = 1/2')
}
function zero(a:Stage){
  const x=axis(a,-3,3,-.65)
  for(const [i,n] of [-3,1,3].entries()){
    const m=a.ball(x(n),1.33,.24,.22,[gold,sky,red][i],0,'试商 '+signed(n))
    a.label(signed(n)+' × 0',[x(n),1.94],0,.48)
    a.move(m,1,[0,-.65])
  }
  a.ring(x(2),-.65,.21,.36,green,2,'目标二')
  result(a,'2 ÷ 0 = ?     没有数乘 0 得 2')
}
function inverse(a:Stage){
  const x=axis(a,-3,3,-.92)
  const v=a.ball(x(-2),-.92,.14,.16,red,0,'负二')
  a.move(v,0,[0,-.92],.61)
  a.label('−2 + 2',[x(-2),.05],0,.47)
  for(const i of [-1,1]){
    const h=a.solid(new a.T.CylinderGeometry(.92,.92,.21,36,1,false,0,pi),i<0?sky:gold,[i*1.43,1.28,0],1,'二分之一')
    h.rotation.set(pi/2,i<0?pi:0,0)
    a.move(h,1,[0,1.28])
  }
  a.ring(0,1.28,.19,.99,cream,2,'一个整体')
  result(a,'−2 + 2 = 0    (−2) × (−1/2) = 1')
}
function absolute(a:Stage){
  const x=axis(a,-4,4,-.97)
  segment(a,x(0),x(-3),1.61,0,red,'负三')
  segment(a,x(0),x(3),.87,1,green,'负三的绝对值')
  a.label('|−3| = 3',[x(1.5),1.49],1,.44)
  for(const [i,v] of [-1,1].entries()){
    const j=i===0?3:-3
    const dot=a.ball(x(j),-.97,.18,.21,i?gold:sky,1,'从 '+signed(j)+' 出发')
    a.move(dot,2,[x(v),-.97],.45)
    if(i===1) a.rod([x(-1),-.57,0],[x(1),-.57,0],.039,gold,2,'负一和一到原点等距')
  }
  result(a,'|−3| − 2 = 1     |−3 + 2| = 1')
}
function rounding(a:Stage,n:number){
  const p=(n-5)*.71
  a.rod([-3.55,.18,0],[3.55,.18,0],.05,cream,0,'百分位之间的间隔')
  for(const i of range(11)){
    const x=(i-5)*.71
    a.box(x,.35,0,.046,i%5?.29:.62,.19,sky,0,'千分位刻度')
    if(i%5===0)a.label((4.29+i/1000).toFixed(3),[x,-.44],0,.44)
  }
  const b=a.ball(p,1.35,.24,.22,gold,1,'当前数')
  a.label((4.29+n/1000).toFixed(3),[p,1.91],1,.49)
  a.move(b,2,[n<5?-3.55:3.55,.19])
  result(a,(4.29+n/1000).toFixed(3)+' ≈ '+(n<5?'4.29':'4.30'))
}
function goals(a:Stage){
  const teams=[[-2.91,-.94],[0,1.69],[2.91,-.94]]
  for(const [i,[x,y]] of teams.entries()){
    a.drum(x,y,-.3,.68,.25,[red,blue,green][i],0,'球队 '+(i+1)).rotation.x=pi/2
    a.label(['红','蓝','绿'][i],[x,y,.32],0,.53)
    for(const k of range([3,2,1][i])){
      const [u,v]=teams[(i+1)%3]
      const ball=a.ball(x,y,.38,.127,cream,1,'进一球，对方失一球')
      a.animate(1,t=>{
        const f=t*(.27+k*.21)
        ball.position.set(x+(u-x)*f,y+(v-y)*f,.38+Math.sin(f*pi))
      })
    }
    a.label(['+2','−1','−1'][i],[x+(i===0?-1.15:1.15),y,.3],2,.53)
    a.ring(x,y,0,.74,i?gold:green,2,'净胜球')
  }
  result(a,'红 3−1     蓝 2−3     绿 1−2')
}
function average(a:Stage,n:number){
  const data=[n-3,n+1,n+5,n+1]
  for(const [i,v] of data.entries()){
    const x=(i-1.5)*1.73,h=(v-n)*.32
    a.label(String(v),[x,2.13],0,.51)
    const bar=a.box(x,0,0,.61,Math.abs(h),.39,h<0?red:sky,1,'偏差 '+signed(v-n))
    a.animate(1,t=>{bar.scale.y=t;bar.position.y=h*t/2})
    a.label(signed(v-n),[x,-1.43],1,.46)
  }
  a.rod([-3.61,0,0],[3.61,0,0],.03,cream,0,'基准 '+n)
  segment(a,-3.61,3.61,.32,2,gold,'平均值 '+(n+1))
  result(a,n+' + (−3 + 1 + 5 + 1) ÷ 4 = '+(n+1))
}
function missing(a:Stage){
  const x=axis(a,-2,7,-.98)
  const points=[0,5,3,6]
  for(const i of range(3)){
    const y=1.61-i*.79
    segment(a,x(points[i]),x(points[i+1]),y,i,[sky,red,gold][i],['首日盈利','次日亏损','第三日盈利'][i])
    a.ball(x(points[i+1]),y,.1,.14,cream,i,'累计')
    a.label(['+5','−2','?'][i],[x(points[i+1])+.45,y,.22],i,.41)
  }
  a.ring(x(6),-.98,.15,.27,gold,0,'三天共赚六元')
  result(a,'6 − [5 + (−2)] = 3 元')
}
function route(a:Stage,n:number){
  const x=axis(a,-5,7,-1.21)
  a.rod([x(-5),-.73,0],[x(7),-.73,0],.059,cream,0,'东西方向')
  a.label('西',[-4.18,.07],0,.41);a.label('东',[4.18,.07],0,.41)
  const p=a.size(a.actor(x(0),.19,sky,0,'巡视员'),.68)
  a.animate(0,t=>p.position.x=x(4*t))
  a.actions.push((s,t)=>{if(s===1)p.position.x=x(4+2*t);if(s===2)p.position.x=x(6-n*t)})
  for(const [i,v] of [4,6,6-n].entries())a.rod([x(v),-.94,.15],[x(v),-.57,.15],.066,[green,gold,red][i],i,'停靠位置')
  result(a,'4 + 2 − '+n+' = '+signed(6-n)+' km')
}
function wire(a:Stage,n:number){
  const wire=a.drum(0,0,0,.13,5.9,sky,0,'长度变化已放大')
  wire.rotation.z=-pi/2
  for(const [i,v] of [20,30,n].entries()){
    const w=5.9+(v-20)*.101
    const before=i===2?6.91:5.9
    a.actions.push((s,t)=>{
      if(s!==i)return
      const h=before+(w-before)*t
      wire.scale.y=h/5.9;wire.position.x=-3+h/2
    })
    a.rod([w-3,-.64,0],[w-3,.64,0],.045,[cream,red,gold][i],i,'温度 '+v+' 度')
    a.label(v+'℃',[w-3,i===1?1.33:-1.23],i,.41)
  }
  a.box(-3,0,0,.21,1.17,.62,wood,0,'固定端')
  result(a,'('+n+' − 20) × 0.002 = −'+((20-n)*.002).toFixed(3)+' mm')
}
function orbit(a:Stage){
  a.ball(-.4,.34,0,.54,gold,0,'太阳')
  const oval=a.ring(0,.34,0,1.77,cream,0,'距离为示意',.022)
  oval.userData.scale.x=1.92
  const earth=a.ball(3.4,.34,.14,.28,sky,0,'地球')
  a.animate(0,t=>earth.position.set(3.4*Math.cos(2*pi*t),.34+1.77*Math.sin(2*pi*t),.14))
  segment(a,-.4,3.4,.34,1,sky,'距离示意')
  a.label('1 亿 = 100 000 000',[0,-.55,.26],1,.46)
  for(const i of range(8))a.move(a.ball(-2.8,-1.61,.1,.104,gold,2,'十的一个因子'),2,[(i-3.5)*.62,-1.61])
  result(a,'1.496 亿 km = 1.496 × 10⁸ km')
}
function powers(a:Stage,n:number){
  const v=n/10
  a.rod([-4,0,0],[4,0,0],.035,cream,0,'零线')
  for(const [i,w] of [v,v*v,v*v*v].entries()){
    const x=(i-1)*2.33
    const h=2.15*w
    const b=a.box(x,0,0,.88,Math.abs(h),.68,h<0?red:green,i,'第'+(i+1)+'次幂')
    a.animate(i,t=>{b.scale.y=t;b.position.y=h*t/2})
    a.label(signed(+w.toFixed(3)),[x,h+Math.sign(h)*.37],i,.43)
  }
  result(a,n>0?'0 < a³ < a² < a < 1':'−1 < b < b³ < 0 < b²')
}
function even(a:Stage,n:number){
  for(const d of [-1,1]){
    const x=2.19*d
    a.label('('+signed(2*d)+')'+['²','⁴','⁶'][n-1],[x,2.08],0,.51)
    for(const i of range(n)){
      const y=1.29-i*1.17
      for(const k of [-1,1])a.move(chip(a,x+.84*k,y,d,0),1,[x+.31*k,y])
      a.ring(x,y,.28,.64,green,1,'两个同号因数配成一对')
    }
    a.label(''+4**n,[x,-1.68],2,.44)
  }
  a.box(0,.31,0,.12,3.67,.35,gold,2,'相同的结果')
  result(a,'(−2)'+['²','⁴','⁶'][n-1]+' = 2'+['²','⁴','⁶'][n-1]+' = '+4**n)
}
function counter(a:Stage){
  const x=axis(a,-3,3,-.12)
  for(const [i,v] of [2,-2].entries()){
    const y=i?-.94:1.06
    a.ball(x(v),-.12,.14,.2,i?red:sky,0,'原数')
    a.move(a.ball(x(v),-.12,.14,.17,gold,1,'倒数'),1,[x(1/v),y],.21)
    a.label(i?'−1/2':'1/2',[x(1/v),y+(i?-.39:.39)],1,.45)
    a.rod([x(1/v),y,0],[x(1/v),-.12,0],.033,cream,2,'符号不变')
  }
  result(a,'2 > −2    但    1/2 > −1/2')
}
function ones(a:Stage,n:number){
  for(const i of range(n))for(const j of range(n)){
    const c=a.ball((j-(n-1)/2)*.74,1.92-i*.56,0,.147,(i+j)%2?green:gold,0,'一位乘一位')
    a.move(c,1,[(i+j-n+1)*.65,-1.01+.48*Math.min(i,n-1-j)])
  }
  for(const k of range(2*n-1)){
    const x=(k-n+1)*.65
    a.box(x,-1.31,0,.59,.06,.43,sky,2,'同一数位')
    a.label(''+(n-Math.abs(k+1-n)),[x,-1.65],2,.38)
  }
  const v=Number('1'.repeat(n))
  result(a,v+' × '+v+' = '+v*v)
}
export const reviewRules:[string,Entry[]][]=[
  ['第七章',[
    ['用同一种分数单位计算异号分数的和','分割 上面取一半，下面取负三分之一，两条都分成六份。','通分 上面有三个正六分之一，下面有两个负六分之一。','相消 正负各去掉两份，还剩正六分之一，和仍是有理数。',sixths],
    ['用方格检查两个负分数的乘积','分格 把单位面积分成四列三行，共十二格。','取份 从一个方向取四分之三，再从另一个方向取三分之二。','符号 两个负数相乘得到正数，重叠的六格占整体的一半。',product],
    ['引入负数后为什么仍不能除以零','试商 要算二除以零，需要找一个数，让它乘零等于二。','逆运算 负数、正数和零，任何数乘零都只能得到零。','矛盾 乘积到不了二。零除以零又无法确定唯一的商，所以除数不能为零。',zero],
    ['相反数与倒数 · 和为零还是积为一','相加 从负二向右走两个单位，回到零。二是负二的相反数。','相乘 负二乘负二分之一，结果是正数，两个半圆拼成一个圆。','分辨 和为零看相反数，积为一看倒数。零有相反数，却没有倒数。',inverse],
    ['绝对值符号括住哪一段运算','原数 先看负三与原点的距离。','先后 第一式先取绝对值得三，第二式先算负三加二。','对照 第一式三减二得一，第二式负一的绝对值也是一。换个加数还会相同吗？',absolute],
    adjust('精确到百分位 · 跨过进位点',['千分位数字',1,9,7],['区间','千分位','取近似数'],n=>({
      steps:['放大四点二九与四点三零之间的一小段。','千分位是'+n+'，和五比较。',n<5?'不到五，保留四点二九。':'达到五，进一后是四点三零，百分位的零要写出。'],
      demo:a=>rounding(a,n)
    })),
    ['三队比赛 · 进球、失球和净胜球','球队 红队对蓝队进三球，蓝队对绿队进两球，绿队对红队进一球，其余没有进球。','方向 沿球的移动方向看，出发的一方记进球，另一方记失球。','核对 红队净胜二球，蓝绿两队各负一球。三队净胜球之和正好为零。',goals],
    adjust('先估平均值再用偏差修正',['估计的基准分',65,95,80],['基准','偏差','修正'],n=>({
      steps:['估计四个分数的平均值是'+n+'。','和基准相比，四个偏差是负三、一、五、一，合计四分。','平均每人多一分，实际平均值是'+(n+1)+'分。'],
      demo:a=>average(a,n)
    })),
    ['用合计数找回缺失的一笔盈亏','已知 三天共赚六元。第一天赚五元。','累计 第二天亏两元，两天累计赚三元。','倒推 从三元增加到六元，第三天应记正三，表示盈利三元。',missing],
    adjust('巡视折返 · 位置和路程的区别',['向西折返（千米）',7,11,9],['第一次','第二次','折返'],n=>({
      steps:['驻地记作零，向东为正。先向东走四千米。','再向东走两千米，到达正六。','向西走'+n+'千米后，位于驻地以西'+(n-6)+'千米。实际共走了'+(6+n)+'千米。'],
      demo:a=>route(a,n)
    })),
    adjust('升温再降温 · 计算长度的净变化',['最后温度（摄氏度）',1,10,5],['假设','升温','降温'],n=>({
      steps:['以二十摄氏度为基准，假设每升一度伸长零点零零二毫米。图中放大了变化。','升到三十度时，伸长零点零二毫米。','再降到'+n+'度，比起初低'+(20-n)+'度，最后比起初短'+((20-n)*.002).toFixed(3)+'毫米。'],
      demo:a=>wire(a,n)
    })),
    ['科学记数法 · 亿千米中的指数','情境 地球绕太阳公转，图中距离只作示意。','单位 一个天文单位约为一点四九六亿千米，先把亿换成一后面八个零。','指数 所以可以写成一点四九六乘十的八次方千米。',orbit],
    ...[1,-1].map(d=>adjust(d>0?'零和一之间 · 原数、平方和立方':'负一和零之间 · 三次幂的次序',['绝对值的十分位',1,9,5],['原数','平方','立方'],n=>({
      steps:[(d>0?'正':'负')+'零点'+n+'的绝对值小于一。','平方一定为正，绝对值变小。',d>0?'再乘一个大于零小于一的数，结果更小。立方最小，原数最大。':'立方回到负数一侧，比原数更靠近零。三个数中平方最大。'],
      demo:a=>powers(a,d*n)
    }))),
    adjust('相反数的同次正偶数幂为什么相等',['因数对数',1,3,2],['两边','配对','结论'],n=>({
      steps:['比较负二和二的'+(n*2)+'次幂。每枚筹的符号代表因数的正负。','每边各有'+n+'对同号因数，每对乘积都是四。','两边都等于'+4**n+'。正偶数个因数都能配对，零的情形也相等。'],
      demo:a=>even(a,n)
    })),
    ['找反例 · 大数的倒数一定更小吗','比较 二大于负二。','倒数 二的倒数是二分之一，负二的倒数是负二分之一。','反例 正的倒数仍比负的倒数大。比较倒数时，不能遗漏原来两数的符号条件。',counter],
    adjust('连写几个一再平方 · 观察对称数列',['一的个数',2,6,4],['相乘','对齐','按列数'],n=>({
      steps:['写一个由'+n+'个一组成的数，让它和自己相乘。每个小球表示一次一乘一。','竖式里同一数位的乘积排在一列，看斜排的小球怎样归到一起。','各列个数先增加再减少，中间最多有'+n+'个。超过九个时要考虑进位。'],
      demo:a=>ones(a,n)
    })),
  ]],
]
