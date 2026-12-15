import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,wood,range,pi } from './stage.ts'

const fmt=(x:number)=>Math.round(x*100)/100
function semicircle(a:Stage,n:number){
  const r=2.503,y=-1.104,x=r*(n-5)/5,h=Math.sqrt(r*r-x*x)
  const p=(t:number)=>[r*Math.cos(t*pi),y+r*Math.sin(t*pi),0]
  a.path(range(97).map(i=>p(i/96)),sky,0,.049,'半径五')
  segment(a,-r,x,y,0,gold,'第一段')
  segment(a,x,r,y,0,green,'第二段')
  const foot=a.rod([x,y,0],[x,y+h,0],.044,cream,1,'几何平均值')
  a.animate(1,t=>{foot.scale.y=t;foot.position.y=y+h*t/2})
  a.rod([0,y,.073],[x,y+h,.073],.032,red,2,'算术平均值')
  a.ball(x,y+h,.222,.109,gold,2,'垂足正上方')
  result(a,'√('+n+' × '+(10-n)+') ≈ '+fmt(Math.sqrt(n*(10-n)))+' ≤ 5')
}
function equalSquare(a:Stage,n:number,area:boolean){
  const w=.424*n,h=.424*4,m=.424*(area?Math.sqrt(4*n):(4+n)/2)
  a.box(-2.114,.253,0,w,h,.315,sky,0,'原矩形')
  a.box(1.937,.253,0,m,m,.311,area?gold:green,1,area?'面积相同':'周长相同')
  segment(a,-2.114-w/2,-2.114+w/2,-1.347,1,sky,'长')
  segment(a,-2.114-w/2,-2.114-w/2+h,-1.725,1,gold,'宽')
  segment(a,1.937-m/2,1.937+m/2,-1.347,2,green,'新边长')
  result(a,area?'正方形边长 √'+4*n+' ≈ '+fmt(Math.sqrt(4*n)):'正方形边长 ('+n+' + 4) ÷ 2 = '+(n+4)/2)
}
function enclosure(a:Stage,n:number,mode:number){
  const h=mode===0?100/n:mode===1?18-n:20-2*n
  const k=mode===0?.174:mode===1?.209:.212
  const w=h*k,l=n*k
  const yy=.17
  a.box(0,yy,-.31,w,l,.171,0x287652,0,'围出的矩形')
  for(const d of [-1,1]){
    a.box(d*w/2,yy,0,.09,l,.481,wood,0,'相对的边')
    const wall=mode===2&&d===1
    a.box(0,yy+d*l/2,0,wall?6.24:w,.122,wall?.863:.452,wall?cream:wood,1,wall?'靠墙不用篱笆':'横边')
  }
  a.label(String(n),[-w/2-.427,yy],0,.349)
  a.label(String(fmt(h)),[0,yy-l/2-.36],1,.342)
  const best=mode===0?10:mode===1?9:5
  const base=mode===2?10:best
  for(const d of [-1,1]){
    segment(a,-base*k/2,base*k/2,yy+d*best*k/2,2,gold,'最优边界').position.z=.444
    a.rod([d*base*k/2,yy-best*k/2,.443],[d*base*k/2,yy+best*k/2,.443],.055,gold,2,'最优边界')
  }
  result(a,mode===0?'周长约 '+fmt(2*(h+n))+' ≥ 40':'面积 '+n*h+' ≤ '+best*base)
}
function reciprocal(a:Stage,n:number,negative:boolean){
  const g=plot(a,negative?[-5,1,-6,1]:[-1,5,-1,6])
  const f=(x:number)=>x+1/x
  const d=negative?-1:1
  g.curve(f,d*.191,d*4.918)
  g.trace(f,d*.21,d*n/4)
  g.mark(d,d*2,2,green)
  a.ring(g.X(d),g.Y(2*d),.21,.249,green,2,'取等点')
  result(a,'x = '+d*n/4+'   x + 1/x ≈ '+fmt(f(d*n/4))+(negative?' ≤ −2':' ≥ 2'))
}
function diffSquare(a:Stage,n:number){
  const x=axis(a,-5,5,-1.29)
  a.ball(x(2),1.434,.13,.174,sky,0,'固定一个数为二')
  a.ball(x(n),1.434,.19,.173,gold,0,'另一个数')
  const d=Math.abs(n-2)
  if(d)segment(a,x(n),x(2),.892,1,cream,'差的绝对值')
  else a.ring(x(n),1.434,.275,.299,green,1,'相等')
  for(const j of range(d*d))a.box((j%d-(d-1)/2)*.264,-.018+(.5*(d-1)-Math.floor(j/d))*.264,.231,.244,.244,.38,green,2,'差的平方')
  if(!d)a.ball(0,0,.19,.128,green,2,'差为零')
  result(a,'a² + b² − 2ab = (a − b)² = '+d*d)
}
export const meanLabB:Entry[]=[
  adjust('算术平均值 · 把周长保持不变',['长',1,8,6],['原图','周长','均分'],n=>({steps:['长为'+n+'、宽为四的矩形，周长是'+2*(n+4)+'。','让四条边变成一样长，周长保持不变。','正方形边长等于'+(n+4)/2+'，就是原来两边的算术平均值。'],demo:a=>equalSquare(a,n,false)})),
  adjust('几何平均值 · 改成长宽相同且等面积',['原边长',1,8,3],['面积','变形','开方'],n=>({steps:['长方形两边是'+n+'和四，面积为'+n*4+'。','正方形要保持同样面积，边长的平方就等于这个乘积。','取正平方根，边长约为'+fmt(Math.sqrt(n*4))+'。'],demo:a=>equalSquare(a,n,true)})),
  adjust('半圆里的均值不等式 · 垂线与半径',['左段长度',1,9,3],['直径','作垂线','比较'],n=>({steps:['直径十，分为'+n+'和'+(10-n)+'两段。','过分点作垂线到半圆，用勾股定理算得垂线长是两段乘积的平方根。','垂线长不超过半径五，'+(n===5?'这次分点正是圆心，取到等号。':'只有移到圆心才能取等号。')],demo:a=>semicircle(a,n)})),
  adjust('正数与倒数的和 · 下界能取到吗',['四分之一的倍数',1,19,4],['正数','变化','取等'],n=>({steps:['正数与它的倒数相乘，积恒为一。','取'+n/4+'，两数的和约为'+fmt(n/4+4/n)+'。','由均值不等式，和不小于二。正数等于一时恰好取到。'],demo:a=>reciprocal(a,n,false)})),
  adjust('负数与倒数 · 取相反数求最大值',['负四分之一的倍数',1,19,8],['负值','代入','上界'],n=>({steps:['两个负数不能直接套正数的均值不等式，先取相反数。','原数取负'+n/4+'，与倒数之和约为负'+fmt(n/4+4/n)+'。','把正数之和的下界变回上界，最大值是负二，在负一处取到。'],demo:a=>reciprocal(a,n,true)})),
  ['两个同号数的比与倒比 · 何时相等','正性 取两个同号非零数，两个比都是正数。','定积 两个比互为倒数，积是一。','相等 两数相等时，两个比都是一，和达到最小值二。',a=>{
    for(const [i,h] of [2,.5].entries()){
      const x=(i*2-1)*1.513
      const b=a.drum(x,.122,0,.473,h*1.683,i?green:sky,0,'比值')
      a.animate(2,t=>{const v=h**(1-t);b.scale.y=v/h;b.position.y=-1.467+v*.8415})
    }
    a.box(0,-1.521,0,5.729,.125,.376,wood,0,'公共基准')
    segment(a,-2.666,2.666,.216,1,gold,'比值一').position.z=.555
    a.ring(0,.217,.424,.321,gold,2,'比值相等')
    result(a,'a/b + b/a ≥ 2，ab > 0')
  }],
  adjust('面积一百的矩形 · 最短周长',['一边长度',5,16,8],['定积','求和','取等'],n=>({steps:['矩形的一边为'+n+'，另一边是一百除以'+n+'。','面积始终一百，当前周长约'+fmt(2*(n+100/n))+'。','两边相等时，周长最小为四十。金框是最优位置。'],demo:a=>enclosure(a,n,0)})),
  adjust('周长三十六 · 面积最多有多少',['一边的长度',1,16,9],['定和','求积','比较'],n=>({steps:['周长三十六，所以长宽和为十八。','两条边分别为'+n+'和'+(18-n)+'，面积为'+n*(18-n)+'。','面积不超过九的平方，也就是八十一。两边各为九就能达到。'],demo:a=>enclosure(a,n,1)})),
  adjust('靠墙围地 · 为什么宽要算两遍',['垂直墙的边长',1,9,4],['两侧','第三边','最大'],n=>({steps:['二十米篱笆只围三面，垂直墙面的两条边各长'+n+'米。','平行墙的那条边剩下'+(20-2*n)+'米，面积为'+n*(20-2*n)+'平方米。','让两条短边之和等于另一边，各占十米，得到最大面积五十平方米。'],demo:a=>enclosure(a,n,2)})),
  adjust('两个一次式相乘 · 先验证两项为正',['自变量的四倍',-3,11,4],['区间','定和','取等'],n=>({steps:['未知数在负一和三之间，两个因数都为正。','代入'+n/4+'，两项是'+(1+n/4)+'和'+(3-n/4)+'，和恒为四。','两项相等时乘积最大，未知数取一，乘积为四。'],demo:a=>{
    const x=axis(a,-2,4,-1.381)
    const m=x(n/4)
    segment(a,x(-1),m,1.81,0,sky,'一加未知数')
    segment(a,m,x(3),1.81,1,gold,'三减未知数')
    a.box((x(-1)+m)/2,.248,0,m-x(-1),.475*(3-n/4),.232,sky,1,'用面积表示乘积')
    a.move(a.ball(m,1.81,.224,.152,green,2,'等分点'),2,[x(1),1.81])
    a.ring(x(1),-1.23,.168,.194,green,2,'最优取值')
    result(a,'(1 + x)(3 − x) ≤ 4')
  }})),
  adjust('平方和不小于两倍积 · 负数也能用吗',['第二个数',-5,5,-2],['实数','求差','平方'],n=>({steps:['第一项取二，另一个数取'+n+'。','两数差的绝对值是'+Math.abs(n-2)+'。','平方和减两倍积等于差的平方，即'+(n-2)**2+'，对任意实数都非负。'],demo:a=>diffSquare(a,n)})),
]
