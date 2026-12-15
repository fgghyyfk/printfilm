import type { Entry } from './books.ts'
import { type Stage,axis,result,segment,signed,adjust } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi,blue } from './stage.ts'

function expand(a:Stage){
  const x=axis(a,-2,2,-.42)
  for(const i of range(3))a.ball(x(i),-.42,.22,.15,sky,0,'非负整数')
  for(const d of [-1,1]){
    const half=a.solid(new a.T.CylinderGeometry(.52,.52,.21,32,1,false,0,pi),gold,[0,1.38,0],1,'半块饼')
    half.rotation.x=pi/2;half.rotation.y=d<0?pi:0
    a.move(half,1,[d>0?x(.5):-.53,1.38])
  }
  a.rod([x(.5),.8,0],[x(.5),-.42,0],.023,gold,1,'二分之一')
  a.ball(x(.5),-.42,.22,.15,gold,1,'二分之一')
  for(const n of [1,2,.5])a.move(a.ball(x(n),-.42,.22,.15,red,2,'取相反数'),2,[x(-n),-.42],.91)
  result(a,'0，1，2，…    →    1/2    →    −1/2')
}
function sort(a:Stage){
  const x=axis(a,-4,4,-.6)
  for(const [i,v] of [3,-2,0,-4,1,-1].entries()){
    const g=a.group((i-2.5)*1.34,1.76,.25,0,'数 '+signed(v))
    g.add(a.ball(0,0,0,.32,v<0?red:v?sky:gold),a.label(signed(v),[0,0,.36],0,.35,'#102c35'))
    a.move(g,1,[x(v),-.6],.23)
  }
  a.move(a.ring(x(-4),-.6,.42,.42,green,2,'越向右越大'),2,[x(3),-.6])
  result(a,'−4 < −2 < −1 < 0 < 1 < 3')
}
function quarter(a:Stage){
  a.rod([-4,0,0],[4,0,0],.035,cream,0,'零利润')
  for(const [i,v] of [-3,-5,6,2].entries()){
    const x=(i-1.5)*1.91
    const h=v*.293
    const bar=a.box(x,0,0,.94,Math.abs(h),.74,v<0?red:green,0,'第'+(i+1)+'季度')
    a.animate(0,t=>{bar.scale.y=t;bar.position.y=t*h/2})
    a.label(signed(v),[x,h+Math.sign(v)*.29,.4],0,.41)
    a.label('季度 '+(i+1),[x,-Math.sign(v)*.44,0],0,.38)
    if(i===0||i===2)a.ring(x,h,.52,.57,gold,i===0?1:2,'同号中较大的数')
  }
  result(a,'从高到低    6 > 2 > −3 > −5')
}
function rate(a:Stage,n:number){
  const v=100+n
  for(const i of [0,1]){
    const x=i?1.75:-1.75
    const h=.029*(i?v:100)
    const tank=a.drum(x,-1.52,0,.99,h,i?green:sky,i,'水量示意')
    a.animate(i,t=>{tank.scale.y=t;tank.position.y=t*h/2-1.52})
    a.label(String(i?v:100),[x,h-1.16,0],i,.48)
  }
  a.rod([-.71,1.38,0],[2.88,1.38,0],.034,cream,1,'原来的量')
  a.rod([3.15,1.38,0],[3.15,1.38+.029*n,0],.094,red,2,'减少部分')
  result(a,'100 × (1 − '+(-n)+'%) = '+v)
}
function between(a:Stage,n:number){
  const x=axis(a,-4,5,-.53)
  for(const v of [-3,n])a.ring(x(v),.56,0,.16,red,0,'不含端点')
  segment(a,x(-3)+.16,x(n)-.16,.56,1,sky,'严格在两点之间')
  for(let i=-2;i<n;i++)a.move(a.ball(x(i),1.67,.21,.167,gold,2,'整数 '+signed(i)),2,[x(i),-.53])
  result(a,'−3 < x < '+n+'    共 '+(n+2)+' 个整数')
}
function reflect(a:Stage,n:number){
  const x=axis(a,-5,5,-.38)
  for(const [i,v] of [-2,n].entries()){
    const c=i?gold:green
    a.ball(x(v),-.38,.21,.19,c,0,'原数')
    a.label(i?'b':'a',[x(v),.21],0,.54)
    const m=a.ball(x(v),-.38,.21,.19,c,i+1,'相反数')
    a.animate(i+1,t=>m.position.set(x(v)*Math.cos(t*pi),-.38+Math.abs(x(v))*.63*Math.sin(t*pi),.21))
    a.label(i?'−b':'−a',[x(-v),.21],i+1,.54)
  }
  result(a,'−b < a < −a < b')
}
function weigh(a:Stage){
  const x=axis(a,-5,5,-.98)
  for(const [i,v] of [4,-3,2,-.5,1].entries()){
    const g=a.group((i-2)*1.71,1.54,0,0,'第'+(i+1)+'个球')
    g.add(a.ball(0,0,0,.43,cream),a.ring(0,0,0,.435,blue,0,'',.031),a.label(signed(v),[0,-.83,0],0,.43))
    g.children[1].rotation.set(1,.62,.14)
    a.move(a.ball(g.position.x,.2,.19,.139,sky,1,'偏差 '+signed(v)+' 克'),1,[x(v),-.98])
  }
  a.ring(x(-.5),-.98,.22,.245,gold,2,'离零最近')
  a.ring(1.71,1.54,.14,.558,gold,2,'第四个')
  result(a,'|−0.5| = 0.5    最接近标准质量')
}
function subdivide(a:Stage,n:number){
  const x=axis(a,-1,0,-.34)
  for(let i=1;i<n;i++){
    const v=-1+i/n
    a.rod([x(v),-.34,0],[x(v),.1,0],.035,green,1,'等分点')
    a.move(a.ball(x(-1),-.34,.23,.16,gold,2,'负分数'),2,[x(v),-.34],.69)
    a.label('−'+(n-i)+'/'+n,[x(v),.69],2,.41)
  }
  result(a,'−1 与 0 之间    找到 '+(n-1)+' 个负分数')
}
function largest(a:Stage){
  const x=axis(a,-4,1,-.27)
  for(const v of [-4,-3,-2,-1])a.ball(x(v),-.27,.12,.18,red,0,'负整数')
  a.move(a.ring(x(-4),-.27,.13,.34,gold,1,'向右找到最后一个负整数'),1,[x(-1),-.27])
  a.rod([x(0),-.82,0],[x(0),1.68,0],.051,cream,2,'零不是负数')
  a.ball(x(-.5),-.27,.11,.111,sky,2,'负分数')
  a.label('−1/2',[x(-.5),.47],2,.4)
  result(a,'最大的负整数是 −1')
}
function fixed(a:Stage){
  const x=axis(a,-4,4,-.4)
  for(const d of [-1,1]){
    const dot=a.ball(x(3*d),-.4,.22,.2,d===1?green:gold,0,d===1?'原数':'相反数')
    a.move(dot,1,[0,-.4])
    a.label(d===1?'x':'−x',[x(3*d),.23],0,.56)
  }
  a.ring(0,-.4,.28,.35,cream,2,'重合在零点')
  result(a,'x = −x    →    x = 0')
}
export const reviewNumbers:[string,Entry[]][]=[
  ['第六章',[
    ['数的范围为什么要扩大','计数 先标出零和两个正整数，它们都能用来计数。','分物 把一块饼分成相等的两份，半块要用分数表示。','反向 如果还要表示相反方向，就得引入负数，例如负二分之一。',expand],
    ['在数轴上排列一组有理数','辨认 观察六个小球，先用颜色分出负数、零和正数。','落点 把球移到数轴上对应的刻度。留意有些整数刻度上没有球。','排序 从最左端的负四开始，向右依次读数，数值越来越大。',sort],
    ['怎样把四个季度的盈亏从高到低排列','零线 柱子向上表示盈利，向下表示亏损，单位是万元。','亏损 亏三万比亏五万少，所以负三大于负五。','排序 先排盈利的两个季度，再排亏损的两个季度。第三季度最高。',quarter],
    adjust('负增长意味着实际数量为负吗',['增幅（百分数）',-40,-10,-25],['基准','变化','还原'],n=>({
      steps:['设去年的水量是一百份。','今年的增幅是负百分之'+(-n)+'，说明比去年少了'+(-n)+'份。','还剩'+(100+n)+'份。负的是增长率，水量仍是正数。'],
      demo:a=>rate(a,n)
    })),
    adjust('严格不等式之间有几个整数',['右端点',1,5,3],['端点','区间','数一数'],n=>({
      steps:['左端点是负三，右端点是'+n+'。空圈提醒我们两端都不取。','只看蓝条正下方的整数刻度，零也在其中。','从负二一直数到'+(n-1)+'，一共'+(n+2)+'个整数。'],
      demo:a=>between(a,n)
    })),
    adjust('把两个数和它们的相反数一起排序',['右侧数值',3,5,4],['原数','第一次对称','第二次对称'],n=>({
      steps:['左点表示负二，右点表示'+n+'。右点离零更远。','左点关于原点对称的点表示二，落在零与右点之间。','右点的相反数是负'+n+'，排在最左端。从左向右读出四个数。'],
      demo:a=>reflect(a,n)
    })),
    ['检验五个球 · 比较小数偏差','读数 每个球的标数表示相对标准质量的偏差，单位是克。','定位 把五个偏差标到数轴上，看点到原点的距离。','判断 第四个球少了零点五克，绝对偏差最小，比多一克的球更接近标准。',weigh],
    adjust('负一和零之间还能找到负数吗',['等分份数',2,8,4],['相邻整数','等分','插入'],n=>({
      steps:['负一和零是相邻的整数，中间没有别的整数。','把这一段等分成'+n+'份。','内部的'+(n-1)+'个点都表示负分数。继续细分还能找到更多。'],
      demo:a=>subdivide(a,n)
    })),
    ['为什么最大的负整数是负一','条件 找出零左边的整数刻度。','靠右 越靠右的数越大，最后一个负整数是负一。','检验 负二分之一虽然更大，却不是整数。零是整数，却不是负数。',largest],
    ['什么数与它的相反数相等','对称 一对相反数到原点的距离相等。','靠拢 两点始终关于原点对称，逐渐缩小它们与原点的距离。','重合 只有两点都在零时才重合，零的相反数就是零。',fixed],
  ]],
]
