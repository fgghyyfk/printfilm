import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { bead,interval } from './setLabB.ts'
import { sky,green,gold,red,cream,range } from './stage.ts'

const cubic=(x:number)=>x**3-2*x+2
function split(n:number){
  let l=-2,r=0
  for(let i=0;i<n;i++){
    const m=(l+r)/2
    if(cubic(m)<0)l=m
    else r=m
  }
  return {l,r,m:(l+r)/2}
}
function zoom(a:Stage,n:number){
  const {l,r,m}=split(n-1),next=split(n)
  const x=(v:number)=>(v-m)/(r-l)*6.814
  segment(a,x(l),x(r),1.579,0,cream,'本轮区间')
  for(const v of [l,r]){
    a.ball(x(v),1.579,.193,.139,v===l?red:sky,0,v===l?'负值':'正值')
    a.label(String(v),[x(v),1.989],0,.32)
  }
  a.move(a.ball(x(m),1.579,.19,.156,cubic(m)>0?sky:red,1,'中点的函数值'),1,[0,.367])
  a.label(String(m),[0,.853],1,.343)
  segment(a,x(next.l),x(next.r),-.947,2,green,'异号的一半')
  a.move(a.ring(0,.379,.188,.219,gold,2,'新的中点'),2,[x(next.m),-.931,.211])
  for(const i of range(n))a.box(-3.207+.419*i,-1.562,.08,.354,.121,.205,green,2,'第'+(i+1)+'次折半')
  result(a,'第 '+n+' 次 · 新区间长度 '+(next.r-next.l))
}
function find(a:Stage,n:number){
  let l=1,r=15
  const mids:number[]=[]
  while(l<=r){
    const m=Math.floor((l+r)/2)
    mids.push(m)
    if(m===n)break
    if(n<m)r=m-1
    else l=m+1
  }
  for(const j of range(15)){
    const x=(j-7)*.536
    a.size(bead(a,x,1.53,String(j+1),0,cream),.756)
    const k=mids.indexOf(j+1)
    if(k!==-1){
      const y=.687-.649*k
      a.move(a.ball(x,1.539,.397,.142,sky,1,'第'+(k+1)+'次比较'),1,[x,y,.379])
      if(j+1===n)a.ring(x,y,.407,.266,gold,2,'找到目标')
    }else a.move(a.box(x,1.546,-.12,.492,.562,.17,red,1,'排除的候选'),1,[x,1.546,-.12],.217)
  }
  result(a,'比较顺序 '+mids.join(' → '))
}
function moving(a:Stage,n:number){
  const g=plot(a,[-3,3,-6,7])
  const f=(x:number)=>x*x+n*x+1
  const k=-n/2,t=Math.sqrt(6+k*k)
  g.curve(f,Math.max(-3,k-t),Math.min(3,k+t))
  for(const x of [-1,1])g.project(x,f(x),1)
  interval(a,g.X(-1),g.X(1),-1.451,false,false,1,cream)
  if(Math.abs(n)>2)g.mark(k+Math.sign(n)*Math.sqrt(k*k-1),0,2,green)
  else a.ring(g.X(k),g.Y(f(k)),.174,.257,red,2,'顶点不在横轴下方')
  result(a,'a = '+n+' · '+(Math.abs(n)>2?'开区间内恰有一根':'开区间内没有根'))
}
export const zeroLabB:Entry[]=[
  adjust('用零点把定义域分成正、负、零三部分',['一次函数零点',-2,2,1],['图象','过零','分区'],n=>({steps:['画一条斜率为一的直线。','当横坐标是'+n+'，函数值等于零。','零点左边函数值为负，右边为正，三部分合起来才是定义域。'],demo:a=>{
    const g=plot(a,[-4,4,-6,6])
    g.curve(x=>x-n,-4,4)
    g.mark(n,0,1)
    segment(a,g.X(-4),g.X(n)-.107,-1.364,2,red,'负值区间')
    segment(a,g.X(n)+.107,g.X(4),-1.364,2,green,'正值区间')
    result(a,'x < '+n+' 时为负，x > '+n+' 时为正')
  }})),
  ['有两个零点 · 函数非负时要不要包含交点','分解 把二次函数写成未知数加二乘以未知数减三。','找根 横轴交点对应的零点是负二和三。','非负 开口向上，外侧为正，两根处等于零，也要保留。',a=>{
    const g=plot(a,[-4,5,-7,8])
    g.curve(x=>(x+2)*(x-3),-3.233,4.233)
    for(const x of [-2,3])g.mark(x,0,1)
    segment(a,g.X(-4),g.X(-2),-1.473,2,green,'左段')
    segment(a,g.X(3),g.X(5),-1.473,2,green,'右段')
    for(const x of [-2,3])a.ball(g.X(x),-1.473,.154,.114,green,2,'包含端点')
    result(a,'x ≤ −2 或 x ≥ 3')
  }],
  ['端点函数值异号，断开的图象也能用零点定理吗','观察 在负一处倒数为负，在一处倒数为正。','断点 原点没有定义，左右两支在这里断开。','结论 整个区间上不连续，不能用端点异号推出有零点。',a=>{
    const g=plot(a,[-3,3,-4,4])
    g.curve(x=>1/x,-3,-.25)
    g.curve(x=>1/x,.25,3,0)
    for(const d of [-1,1])g.mark(d,d,0,gold)
    a.rod(g.point(0,-4),g.point(0,4),.039,red,1,'不在定义域内')
    a.ring(g.X(0),g.Y(0),.17,.287,gold,2,'没有零点')
    result(a,'1/x ≠ 0')
  }],
  ['异号端点之间可以有三个零点吗','端点 取三次函数，未知数的立方减去未知数，左右端点的值异号。','连续 多项式连续，所以中间至少有一个零点。','计数 负一、零和一都是零点，至少一个不能理解成只有一个。',a=>{
    const g=plot(a,[-1.6,1.6,-2,2]),f=(x:number)=>x**3-x
    g.curve(f,-1.5,1.5)
    g.trace(f,-1.5,1.5)
    for(const x of [-1,0,1])g.mark(x,0,2,green)
    result(a,'x³ − x = x(x − 1)(x + 1)')
  }],
  ['同时证明存在与唯一 · 两件事各用什么条件','存在 立方加原数再减一，在零处为负，在一处为正，且连续。','单调 自变量增大，立方与原数都增大，所以函数严格递增。','唯一 已知至少有一个，又不可能有两个，零点恰好一个。',a=>{
    const g=plot(a,[-.5,1.37,-2,3]),f=(x:number)=>x**3+x-1
    g.curve(f,-.5,1.37)
    g.mark(0,-1,0);g.mark(1,1,0);g.trace(f,0,1)
    g.mark(.6823278038,0,2,green)
    a.ring(g.X(.6823278038),g.Y(0),.177,.244,gold,2,'唯一交点')
    result(a,'0 < x₀ < 1')
  }],
  ['二分法第一步 · 先核验端点','函数 研究立方减两倍未知数再加二，它的图象连续。','代入 负二处的值是负二，零处的值是二。','中点 中点负一处的值是三，所以保留从负二到负一这一半。',a=>{
    const g=plot(a,[-2.2,.3,-3,4])
    g.curve(cubic,-2.078,.3)
    for(const x of [-2,0]){g.mark(x,cubic(x),1);g.project(x,cubic(x),1)}
    g.mark(-1,cubic(-1),2,green)
    segment(a,g.X(-2),g.X(-1),-1.44,2,gold,'一半')
    result(a,'f(−2) < 0 < f(−1)')
  }],
  adjust('逐次放大异号区间 · 中点符号决定保留哪边',['折半轮次',1,8,4],['旧区间','验中点','新区间'],n=>{
    const prev=split(n-1),now=split(n)
    return {steps:['继续研究立方减两倍未知数再加二。第'+n+'轮从'+prev.l+'到'+prev.r+'。','中点为'+prev.m+'，函数值为'+(cubic(prev.m)>0?'正，保留左半段。':'负，保留右半段。'),'新区间长度为'+(now.r-now.l)+'，两端仍然异号。'],demo:a=>zoom(a,n)}
  }),
  adjust('取中点估计根 · 误差和区间长度相同吗',['折半次数',1,6,3],['原区间','缩小','误差'],n=>({steps:['零点在长度二的开区间内。','折半'+n+'次，长度变成'+2/2**n+'。','取新区间中点估计，误差小于半个区间长，也就是'+1/2**n+'。'],demo:a=>{
    const x=axis(a,-2,0,-1.371),p=split(n)
    segment(a,x(-2),x(0),1.631,0,sky,'初始范围')
    for(const j of range(n)){
      const {l,r}=split(j+1)
      segment(a,x(l),x(r),1.284-j*.367,1,j%2?green:gold,'第'+(j+1)+'步')
    }
    a.move(a.ball(0,1.641,.151,.119,cream,2,'新区间中点'),2,[x(p.m),-.841])
    result(a,'误差 < '+1/2**n)
  }})),
  ['中点恰好是零点 · 还要再分吗','端点 取平方减四，在一处为负，在三处为正。','中点 中点为二，代入正好得到零。','停止 已经找到精确解，不能再按异号规则丢掉这个点。',a=>{
    const g=plot(a,[-.5,3.25,-5,7]),f=(x:number)=>x*x-4
    g.curve(f,0,3.25)
    for(const x of [1,3])g.mark(x,f(x),0)
    interval(a,g.X(1),g.X(3),-1.467,false,false,1,sky)
    a.move(a.ball(g.X(2),-1.467,.21,.141,gold,2,'精确根二'),2,g.point(2,0))
    result(a,'f(2) = 0，停止折半')
  }],
  adjust('二分搜索 · 排过序的十五个号码',['要查的号码',1,15,12],['有序','排除','查到'],n=>({steps:['从一到十五的号码已经按大小排好，目标是'+n+'。','先和中间的八比较，'+(n<8?'排除八和右边所有号码。':n>8?'排除八和左边所有号码。':'第一次就能找到。'),'每次都在留下的范围内找中间位置，这里最多比较四次。'],demo:a=>find(a,n)})),
  adjust('参数与零点 · 开区间里的唯一交点',['一次项系数',-4,4,3],['二次式','代端点','筛选'],n=>({steps:['二次项系数和常数项都是一，一次项系数为'+n+'。','在负一和一处的值是'+(2-n)+'和'+(2+n)+'。',Math.abs(n)>2?'端点异号，顶点在区间外，区间内单调，所以恰有一个零点。':Math.abs(n)===2?'重根在端点上，开区间不能取。':'判别式为负，无实数根。'],demo:a=>moving(a,n)})),
  ['偶函数有四个不同零点 · 零点之和是多少','右侧 在正半轴上标出两个零点一和二。','对称 偶函数的非零零点成对出现，负一和负二也是零点。','求和 四个不同零点必然能两两抵消，和为零。',a=>{
    const g=plot(a,[-2.5,2.5,-4,7]),f=(x:number)=>(x*x-1)*(x*x-4)
    g.curve(f,0,2.292)
    g.curve(f,-2.292,0,1,green)
    for(const i of [1,2])for(const d of [-1,1]){
      g.mark(d*i,0,d<0?1:0)
      a.move(a.ball(g.X(d*i),g.Y(0),.29,.12,cream,2,'零点配对'),2,[g.X(0),-1.144-.298*i])
    }
    result(a,'−2 − 1 + 1 + 2 = 0')
  }],
]
