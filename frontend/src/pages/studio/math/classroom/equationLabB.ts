import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { bead } from './setLabB.ts'
import { sky,green,gold,cream,red,navy,wood,range,pi } from './stage.ts'

function square(a:Stage,n:number,diff:boolean){
  const u=.428,b=u*n,x=-1.66,y=-1.453,w=diff?3.424-b:1.712
  a.box(x+w/2,y+w/2,0,w,w,.304,sky,0,'蓝色正方形')
  const top=a.box(x+w/2,y+w+b/2,0,w,b,.303,gold,1,'横条')
  a.box(x+w+b/2,y+w/2,0,b,w,.302,green,1,'竖条')
  if(diff){
    a.box(x+w+b/2,y+w+b/2,-.344,b,b,.193,navy,0,'要减去的小正方形')
    a.animate(2,t=>{
      top.rotation.z=pi*t/2
      top.position.set(x+w/2-(w+b)/2*t,y+w+b/2-(w+b)/2*t,.448*Math.sin(pi*t))
    })
    result(a,'8² − '+n+'² = '+(8-n)+' × '+(8+n)+' = '+(64-n*n))
  }else{
    a.move(a.box(2.847,1.443,0,b,b,.304,cream,2,'补一个小正方形'),2,[x+w+b/2,y+w+b/2])
    result(a,'(4 + '+n+')² = 16 + '+(8*n)+' + '+n*n)
  }
}
function product(a:Stage,n:number,m:number){
  const w=.45,h=.45
  const x=-.5*w*(4+n),y=.24-.5*h*(4+m)
  for(const j of range(4+n))for(const i of range(4+m)){
    const k=Number(j>=4)+2*Number(i>=4),s=k===3?2:k?1:0
    const px=x+w*(j+.5),py=y+h*(i+.5)
    const b=a.box(px,py,0,w-.037,h-.034,.314,[sky,green,gold,cream][k],s,['长方形主体','竖条','横条','常数部分'][k])
    a.animate(s,t=>{b.position.z=(1-t)*.76})
  }
  result(a,'(x + '+n+')(x + '+m+') = x² + '+(n+m)+'x + '+n*m)
}
function cross(a:Stage,n:number){
  for(const [j,term] of ['2x','3','x',String(n)].entries()){
    const x=j%2?2.149:-2.149,y=j<2?1.547:-.873
    a.size(bead(a,x,y,term,0,j%2?gold:sky),1.254)
  }
  for(const j of range(2)){
    const y=j?-.873:1.547,z=j?1.547:-.873
    a.rod([-1.709,y,0],[1.709,z,0],.044,j?green:cream,1,'交叉相乘')
    a.move(a.ball(-1.709,y,.19,.132,j?green:cream,1,'对应项'),1,[1.709,z,.19])
    a.label(j?'3x':2*n+'x',[3.321,z],1,.379)
    segment(a,-1.711,-1.711+(j?3:2*n)*.306,-1.431-j*.301,2,j?green:cream,'一次项')
  }
  result(a,'(2x + 3)(x + '+n+') = 2x² + '+(2*n+3)+'x + '+3*n)
}
function param(a:Stage,n:number,mode:number){
  const g=plot(a,[-4,4,-4,4])
  const c=mode===0?2:mode===1?0:-1
  const k=mode===2?n-1:n
  const extent=Math.min(4,4/Math.abs(n||1))
  g.curve(x=>mode===2?x-1:c,mode===2?-3:-4,4,0,cream,'右边')
  g.curve(x=>n*x,-extent,extent,1,sky,'左边')
  g.trace(x=>n*x,-extent,extent,1)
  if(k!==0){
    const x=c/k
    g.mark(x,n*x,2)
    a.ring(g.X(x),g.Y(n*x),.193,.289,gold,2,'交点')
    result(a,'x = '+(Number.isInteger(x)?String(x):c+'/'+k))
  }else if(c===0){
    for(let i=-3;i<=3;i++)g.mark(i,0,2,green)
    result(a,'两边恒等 · 解集 R')
  }else{
    a.rod(g.point(0,0),g.point(0,c),.097,red,2,'平行不相交')
    result(a,'左右两边永不相等 · ∅')
  }
}
function factor(a:Stage,n:number){
  const x=axis(a,-4,5,-1.272)
  const factors=[-3,-1,2,n]
  for(const [j,v] of factors.entries()){
    const b=bead(a,(j-1.5)*1.829,1.732,String(v),0,j===3?gold:sky,'使第'+(j+1)+'个因式为零')
    a.move(b,1,[x(v),.662-(j===3?.728:0)])
    if(factors.indexOf(v)===j)a.move(a.ball(x(v),.274,.189,.125,green,2,'只计一个解'),2,[x(v),-1.156])
  }
  result(a,'解集 {'+[...new Set(factors)].sort((a,b)=>a-b).join(',')+'}')
}
function roots(a:Stage,n:number,k:number){
  const g=plot(a,[-3+k,3+k,-2,7])
  const f=(x:number)=>(x-k)**2
  g.curve(f,k-2.61,k+2.61)
  g.curve(()=>n,k-3,k+3,1,cream,'等式右边')
  g.trace(()=>n,k-3,k+3)
  if(n<0){
    a.rod(g.point(k,n),g.point(k,0),.061,red,2,'与顶点仍有距离')
    result(a,'平方不能为负，解集 ∅')
  }else{
    for(const d of n?[-1,1]:[0]){
      const x=k+d*Math.sqrt(n)
      g.mark(x,n,2,green)
      a.move(a.ball(g.X(k),g.Y(n),.226,.113,gold,2,'从对称轴找根'),2,[g.X(x),g.Y(n),.226])
    }
    result(a,'x = '+(n?(k?k+' ± ':'±')+'√'+n:k))
  }
}
function vieta(a:Stage,n:number){
  const w=2.676,u=w/(n+2),x=-1.448,y=-1.042
  for(const i of range(n+2))for(const j of range(n+2)){
    const side=(i<n)!==(j<n)
    const b=a.box(x+u*(i+.5),y+u*(j+.5),0,u-.022,u-.022,.227,side?gold:i<n?sky:green,0,side?'两根的积':'平方项')
    if(side)a.move(b,1,[b.position.x+(i<n?-2.03:2.053),b.position.y,.275])
  }
  segment(a,x,x+w,-1.534,2,green,'两个平方相加')
  result(a,'u² + v² = '+(n+2)+'² − 2 × '+n*2+' = '+(n*n+4))
}
export const equationLabB:Entry[]=[
  adjust('两数和的平方 · 中间为什么有两份积',['增加的边长',1,4,2],['原方','两条边','补角'],n=>({steps:['原正方形边长四。','把两条边都增加'+n+'，多出两条面积各为'+4*n+'的长方形。','还要补面积为'+n*n+'的方块才拼成大正方形。'],demo:a=>square(a,n,false)})),
  adjust('平方差公式 · 旋转一条边拼成长方形',['小方边长',1,6,3],['挖角','拆分','拼接'],n=>({steps:['边长八的大正方形挖掉边长'+n+'的小正方形。','把剩下的部分分成长条和一块长方形。','旋转上方长条，拼成宽'+(8-n)+'、长'+(8+n)+'的长方形。'],demo:a=>square(a,n,true)})),
  adjust('用面积读出二次三项式的两个因式',['一边增加量',1,5,4],['主体','一次项','常数'],n=>({steps:['从一个边长相同的正方形出发。','两条边分别延长'+n+'和三，一次项系数就是两数的和。','常数项是两数乘积，等于'+n*3+'。从和与积可以反找因式。'],demo:a=>product(a,n,3)})),
  adjust('十字相乘 · 首项系数不为一',['右下角常数',1,5,4],['选因数','交叉','核对'],n=>({steps:['首项拆成二倍未知数和未知数，常数拆成三和'+n+'。','两条斜线相乘，一次项系数分别是'+2*n+'和三。','它们的和为'+(2*n+3)+'，要和原式一次项系数一致。'],demo:a=>cross(a,n)})),
  ['平方差里的整体替换','识别 两个平方相减，被平方的两个式子分别是二倍未知数加一、未知数减一。','作差 两式相减得到未知数加二，第二个括号里的负号也要变号。','求和 两式相加是三倍未知数，乘起和与差就得到原式。',a=>{
    a.box(0,.433,0,3.212,3.212,.232,sky,0,'第一项的平方')
    a.box(1.071,1.504,.231,1.07,1.07,.274,navy,0,'减去第二项的平方')
    segment(a,-1.606,.536,1.569,1,gold,'两式的差').position.z=.355
    segment(a,-1.606,2.676,-1.578,2,green,'两式的和')
    result(a,'(2x+1)² − (x−1)² = (x+2) · 3x')
  }],
  adjust('零乘积方程 · 四个因式给出几个解',['第四个根',-4,5,2],['因式','置零','去重'],n=>({steps:['前三个因式分别在负三、负一、二时为零。','第四个因式在'+n+'时为零。','乘积为零只需至少一个因式为零，去重后有'+([-3,-1,2].includes(n)?3:4)+'个不同的解。'],demo:a=>factor(a,n)})),
  adjust('字母系数方程 · 什么时候不能除',['系数',-4,4,2],['常量','斜率','分类'],n=>({steps:['右边恒等于二，画成一条水平直线。','左边是未知数的'+n+'倍。',n?'系数非零，唯一解等于二除以'+n+'。':'左边恒为零，不可能等于二，解集为空。'],demo:a=>param(a,n,0)})),
  adjust('零乘未知数等于零有几个解',['系数',-4,4,0],['右边','左边','交集'],n=>({steps:['把右边改成零。','左边系数为'+n+'，在图中观察两条直线。',n?'只有原点重合，唯一解是零。':'两条直线完全重合，所有实数都符合。'],demo:a=>param(a,n,1)})),
  adjust('移项后再检查系数 · 特殊值是一还是零',['参数',-3,4,1],['右式','左式','移项'],n=>({steps:['右边是未知数减一。','左边是未知数的'+n+'倍，移项后系数变为'+(n-1)+'。',n===1?'系数为零却要得到负一，所以无解。':'新系数不为零，方程有唯一解。'],demo:a=>param(a,n,2)})),
  adjust('平方等于给定数 · 三种实数解集',['右侧常数',-2,6,4],['平方','横线','交点'],n=>({steps:['先画平方函数，最低点在原点。','将水平线放在纵坐标'+n+'处。',n<0?'没有交点，无实根。':n===0?'只有一个交点，解集只含零。':'有两个交点，正负两个平方根都要保留。'],demo:a=>roots(a,n,0)})),
  adjust('配方后 · 从新的对称轴向两边找根',['配方后右端',-2,6,2],['平移','比较','求根'],n=>({steps:['未知数减一再平方，对称轴移到一。','让这个平方等于'+n+'。',n>0?'两个根以一为中心，分别向左、向右移动根号'+n+'。':n?'平方非负，无实数解。':'两根重合，唯一的解是一。'],demo:a=>roots(a,n,1)})),
  ['含根式的方程 · 换元后别忘非负条件','换元 把根号下的未知数开方以后记为新变量，新变量不能是负数。','解方程 设新变量的平方减新变量减六等于零，得到负二和三。','回代 负二舍去，只有三能作算术平方根，原来的未知数等于九。',a=>{
    const x=axis(a,-3,4,-.725)
    segment(a,x(0),x(4),1.667,0,sky,'新变量非负')
    for(const v of [-2,3])a.move(bead(a,0,.637,String(v),1,v<0?red:gold),1,[x(v),.637])
    a.ring(x(3),.637,.553,.471,green,2,'正根')
    for(const j of range(9))a.box(-1.321+(j%3)*.309,1.294-Math.floor(j/3)*.309,.234,.279,.279,.205,gold,2,'三的平方')
    result(a,'t = √x ≥ 0，t = 3，x = 9')
  }],
  adjust('不求根先算两根的平方和',['例题参数',3,7,5],['根的和','减去两积','核对'],n=>({steps:['两根之和为'+(n+2)+'，积为'+2*n+'。先画和的平方。','移走两块面积等于两根乘积的长方形。','剩下两块正方形，面积和等于'+(n*n+4)+'。'],demo:a=>vieta(a,n)})),
  ['判别式与两根距离 · 注意绝对值','根与系数 两根之和为负二分之三，积为负二。','平方差距 差的平方等于和的平方减四倍积，得到四分之四十一。','距离 取非负平方根，两个根之间的距离是二分之根号四十一。',a=>{
    const x=axis(a,-4,3,-.872)
    for(const d of [-1,1]){
      const v=-.75+d*Math.sqrt(41)/4
      a.move(a.ball(x(-.75),.534,.149,.16,sky,0,'二次方程的根'),1,[x(v),.534])
      segment(a,x(-.75),x(v),1.496,2,d<0?green:gold,'间距的一半')
    }
    result(a,'|u − v| = √41 / 2')
  }],
  ['古算题 · 门高、门宽和竹竿长','条件 一根竹竿比门宽多四尺，比门高多两尺，斜着正好卡在对角线上。','建模 设竿长为未知数，用门宽和门高的平方和等于竿长的平方，解得二或十。','取舍 竿长二尺会使门宽为负，舍去。竿长十尺，门宽六尺，高八尺。',a=>{
    const w=2.517,h=3.356
    a.path([[-w/2,-1.49],[-w/2,h-1.49],[w/2,h-1.49],[w/2,-1.49],[-w/2,-1.49]],wood,0,.093,'门框')
    const stick=a.rod([-2.098,.187,.218],[2.098,.187,.218],.072,gold,0,'长十尺')
    a.animate(1,t=>{stick.rotation.z=-pi/2+t*Math.atan2(8,6)})
    a.label('8 尺',[-2.041,.243],2,.374)
    segment(a,-w/2,w/2,-1.783,2,green,'六尺')
    result(a,'6² + 8² = 10²')
  }],
]
