import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval,endPoint,bead } from './setLabB.ts'
import { sky,green,gold,cream,red,range } from './stage.ts'

function translation(a:Stage,n:number){
  const x=axis(a,-5,5,-.882)
  for(const j of range(2)){
    const v=j?2:-2,w=v+n
    const c=j?gold:sky
    const p=bead(a,x(v),1.477,String(v),0,c)
    a.move(p,1,[x(w),.477])
    a.rod([x(v),1.477,-.043],[x(w),.477,-.043],.03,c,1,'相同的平移')
    a.label(signed(w),[x(w),-.213],2,.359)
  }
  segment(a,x(-2+n),x(2+n),1.967,2,green,'间距仍是四')
  result(a,signed(-2+n)+' < '+signed(2+n))
}
function powers(a:Stage,n:number,root:boolean){
  for(const [j,v] of [2,n].entries()){
    const w=v*.535,x=(j-.5)*3.87
    const b=a.box(x,.207,0,w,w,root?.202:w,j?green:sky,j,root?'正方形':'正方体')
    a.animate(j,t=>{b.rotation.y=(1-t)*.743+(root?0:.294)})
    if(!root)b.rotation.x=.209
    a.label(String(root?v*v:v*v*v),[x,.207,w*.72+.13],j,.427)
    segment(a,x-w/2,x+w/2,-1.617,2,gold,'边长')
  }
  result(a,root?'√4 < √'+n*n:'2³ < '+n+'³')
}
function transfer(a:Stage,n:number,reverse:boolean){
  const x=axis(a,-5,5,-1.397)
  const first=reverse?-3:-1,second=reverse?-1:1
  for(const [j,v] of [first,second].entries()){
    const p=bead(a,x(v),1.635,String(v),0,j?gold:sky)
    const d=reverse?1/v:v*n
    a.move(p,1,[x(d),.183,.15],j?.434:0)
    a.rod([x(v),1.623,0],[x(d),.184,0],.043,j?gold:sky,1,'变换轨迹')
  }
  if(reverse)segment(a,x(-1),x(-1/3),-.66,2,cream,'负数区间内次序反转')
  else if(n)a.move(a.ring(x(-n),.189,.44,.397,green,2,'较小的数'),2,[x(n),.189,.44])
  else a.ring(x(0),.198,.441,.55,red,2,'重合')
  result(a,reverse?'−3 < −1，−1/3 > −1':n?'−1 < 1，'+(-n)+' > '+signed(n):'乘零以后 0 = 0')
}
function dist(a:Stage,n:number,center:number,outer:boolean,closed:boolean){
  const x=axis(a,-6,6,-1.343)
  const l=center-n,r=center+n
  a.ball(x(center),1.551,0,.162,green,0,'中心'+center)
  for(const v of [l,r]){
    a.move(a.ball(x(center),1.551,.16,.128,gold,1,'等距离'),1,[x(v),1.551])
    segment(a,x(center),x(v),.809,1,sky,'距离'+n)
    if(outer){
      const d=v===l?-1:1
      endPoint(a,x(v),-.248,closed,2)
      segment(a,x(v)+(closed?0:.132*d),4.197*d,-.248,2,gold,'外侧')
    }
  }
  if(!outer)interval(a,x(l),x(r),-.248,closed,closed,2,gold)
  const left=closed?'[':'(',right=closed?']':')'
  result(a,outer?'(−∞, '+signed(l)+right+' ∪ '+left+signed(r)+', +∞)':left+signed(l)+', '+signed(r)+right)
}
function midpoint(a:Stage,n:number,inverse:boolean){
  const x=axis(a,-5,5,-.931)
  const u=inverse?3:-5,v=inverse?2*n-u:n,m=(u+v)/2
  a.ball(x(u),1.382,.217,.152,sky,0,'已知端点')
  a.ball(x(inverse?m:v),1.382,.217,.152,gold,0,inverse?'已知中点':'另一个端点')
  segment(a,x(u),x(m),.641,1,sky,'一半')
  segment(a,x(m),x(v),.641,2,gold,'另一半')
  a.move(bead(a,x(u),1.382,String(inverse?v:m),2,green),2,[x(inverse?v:m),-.182])
  result(a,inverse?'另一端 2 × '+m+' − 3 = '+signed(v):'中点 '+signed(m)+'，距离 '+(v-u))
}
export const orderLabB:Entry[]=[
  adjust('同加一个数 · 两点之间的次序变吗',['平移量',-3,3,-2],['原位置','同加','间距'],n=>({steps:['负二在二的左边。','两个数同时加上'+n+'，横向移动量一样。','新位置是'+(n-2)+'和'+(n+2)+'，仍相隔四个单位。'],demo:a=>translation(a,n)})),
  adjust('同乘非正数 · 为什么零必须单独看',['乘数',-5,0,-3],['原式','同乘','判断'],n=>({steps:['负一比一小。','把两个数同时乘'+n+'。',n?'原来较小的数移到右边，不等号必须反向。':'两点都落到零上，原来的严格不等号消失了。'],demo:a=>transfer(a,n,false)})),
  ['同号负数取倒数 · 次序如何变化','定位 负三在负一左侧。','取倒数 负三变为负三分之一，负一不变。','比较 负三分之一反而靠右，两个非零同号数取倒数后大小颠倒。',a=>transfer(a,1,true)],
  ['异号数取倒数 · 为什么不能照搬反向规则','两侧 负二小于三，两个数分在零两侧。','倒数 负二变成负二分之一，三变成三分之一。','观察 两数各自的符号不变，前者仍小于后者。',a=>{
    const x=axis(a,-3,4,-.758)
    for(const v of [-2,3]){
      const c=v<0?sky:gold
      a.move(a.ball(x(v),1.348,.17,.149,c,0,'变成倒数'),1,[x(1/v),.363])
      segment(a,x(0),x(1/v),-.183,2,c,'仍在原来的一侧')
    }
    result(a,'−1/2 < 1/3')
  }],
  ['作差后配方 · 差值最小也大于零','作差 用未知数平方减未知数，减去未知数减二，合并同类项。','配方 差写成未知数减一的平方再加一。','判断 图象最低点也比零高一个单位，所以前式恒大于后式。',a=>{
    const g=plot(a,[-2,4,-1,6])
    const f=(x:number)=>(x-1)**2+1
    g.curve(f,-1.21,3.21)
    g.trace(f,-1.21,1)
    g.project(1,1,2)
    a.rod(g.point(1,0),g.point(1,1),.072,green,2,'最小差值')
    result(a,'(x² − x) − (x − 2) = (x − 1)² + 1 > 0')
  }],
  ['同向不等式相乘 · 为什么要检查正数条件','条件 三大于二，四大于三，四个数都为正。','面积 把小矩形长宽分别增大，原来的六个单位格仍在里面。','推广 先增一边，再增另一边，面积从六增到十二。',a=>{
    for(const i of range(4))for(const j of range(3)){
      const x=(i-1.5)*.971,y=(j-1)*.972+.187,s=i===3?2:j===2?1:0
      a.move(a.box(x,y,0,.943,.944,.38,[sky,gold,green][s],s,'单位面积'),s,[x,y,.19],.372)
    }
    result(a,'2 × 3 < 3 × 3 < 3 × 4')
  }],
  ['直接把两个负数不等式相乘会出错吗','已知 负一比负三大，负二比负四大。','乘积 较大两个数的积是二，另两个数的积是十二。','反例 二小于十二，所以不能随意把同向不等式相乘。',a=>{
    for(const j of range(2)){
      const w=(j?12:2)*.562
      for(const k of range(j?12:2))a.ball(-3.183+.562*k,1.29-j*1.491,0,.223,j?green:gold,j,'乘积中的一个单位')
      segment(a,-3.481,-3.481+w,-1.045-j*.462,2,j?green:gold,'乘积')
    }
    result(a,'(−1)(−2) < (−3)(−4)')
  }],
  adjust('正数同次乘方 · 用立方体验证',['较大边长',3,5,4],['边长二','放大','对比'],n=>({steps:['小正方体边长为二，体积为八。','大正方体边长是'+n+'，体积是'+n**3+'。','正因数重复相乘，原来的大小关系保持不变。'],demo:a=>powers(a,n,false)})),
  adjust('正数同开平方 · 从面积比较边长',['大正方形边长',3,5,5],['面积四','面积增大','比较边'],n=>({steps:['面积为四的正方形边长是二。','另一个正方形面积为'+n*n+'。','边长为'+n+'，更大。如果边长不大于二，平方就不会大于四。'],demo:a=>powers(a,n,true)})),
  ['一次不等式组 · 一个端点取到，一个端点舍去','下界 第一个不等式要求不小于负五。','上界 第二个不等式要求小于负三。','取交 两者之间的部分保留，负五能取到，负三要排除。',a=>{
    const x=axis(a,-7,1,-1.24)
    endPoint(a,x(-5),1.69,true,0,sky)
    segment(a,x(-5),4.058,1.69,0,sky,'不小于负五')
    endPoint(a,x(-3),.672,false,1)
    segment(a,-4.058,x(-3)-.131,.672,1,gold,'小于负三')
    interval(a,x(-5),x(-3),-.265,true,false,2,green)
    result(a,'[−5, −3)')
  }],
  adjust('绝对值小于给定数 · 中间还是两端',['距离上限',1,5,3],['原点','边界','解集'],n=>({steps:['绝对值是到原点的距离。','左右各量出'+n+'个单位。','要求小于'+n+'，选两个界点之间，界点都不取。'],demo:a=>dist(a,n,0,false,false)})),
  adjust('绝对值大于给定数 · 用并集写两支',['距离下限',1,5,2],['距离','界点','外侧'],n=>({steps:['仍然以零为中心。','距离等于'+n+'的两个位置在左右两侧。','要严格大于'+n+'，就向两边延伸，用并集连接两个开区间。'],demo:a=>dist(a,n,0,true,false)})),
  adjust('含平移的绝对值 · 距一不超过几格',['最多几格',1,5,2],['中心','左右','端点'],n=>({steps:['未知数减一的绝对值表示这个数到一的距离。','向左和向右各走'+n+'格。','选中间的闭区间，从'+(1-n)+'到'+(1+n)+'，两个端点都要。'],demo:a=>dist(a,n,1,false,true)})),
  adjust('到负一的距离至少为给定数',['至少几格',1,5,3],['中心','距离','并集'],n=>({steps:['未知数加一可以写成未知数减负一。','从负一向两边量出'+n+'格。','距离至少这么大，取不大于'+(-1-n)+'或不小于'+(n-1)+'的所有实数。'],demo:a=>dist(a,n,-1,true,true)})),
  adjust('两点距离与中点坐标为什么不同',['右端点',-4,5,3],['端点','折半','区分'],n=>({steps:['端点是负五和'+n+'。','两数差的绝对值是'+(n+5)+'，表示整段长度。','两数相加再除以二，中点坐标是'+((n-5)/2)+'。'],demo:a=>midpoint(a,n,false)})),
  adjust('已知中点和端点 · 对折找回另一端',['中点坐标',-1,2,0],['条件','半长','反射'],n=>({steps:['右端是三，中点是'+n+'。','往左到达中点走了'+(3-n)+'格。','再向左走同样远，另一端是'+(2*n-3)+'。'],demo:a=>midpoint(a,n,true)})),
]
