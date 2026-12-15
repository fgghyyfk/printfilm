import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment,signed } from './mathLab.ts'
import { interval,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream } from './stage.ts'

function outside(a:Stage,x:(v:number)=>number,l:number,r:number,left:boolean,right:boolean,y:number){
  segment(a,-4.038,x(l)-(left?0:.13),y,2,green,'左侧解')
  segment(a,x(r)+(right?0:.13),4.038,y,2,green,'右侧解')
  endPoint(a,x(l),y,left,2)
  endPoint(a,x(r),y,right,2)
}
function signs(a:Stage,n:number,positive:boolean){
  const x=axis(a,-5,5,-1.331)
  for(const [i,v] of [-2,n].entries()){
    const y=1.801-1.084*i
    endPoint(a,x(v),y,false,i,cream)
    segment(a,-3.842,x(v)-.129,y,i,red,'该因式为负')
    segment(a,x(v)+.129,3.842,y,i,sky,'该因式为正')
    for(const d of [-1,1])a.label(d<0?'−':'+',[x(v)+d*.437,y+.279],i,.311)
  }
  if(positive)outside(a,x,-2,n,false,false,-.294)
  else interval(a,x(-2),x(n),-.294,false,false,2,green)
  result(a,positive?'x < −2 或 x > '+n:'−2 < x < '+n)
}
function square(a:Stage,k:number,v:number,inside:boolean){
  const x=axis(a,k-5,k+5,-1.292)
  const d=Math.sqrt(v)
  a.ball(x(k),1.485,0,.152,green,0,'配方后的中心')
  for(const j of [-1,1]){
    a.move(a.ball(x(k),1.485,.143,.139,sky,1,'等于零的点'),1,[x(k+j*d),.681])
    segment(a,x(k),x(k+j*d),.681,1,sky,'距离为根号'+v)
  }
  if(inside)interval(a,x(k-d),x(k+d),-.339,true,true,2,gold)
  else outside(a,x,k-d,k+d,true,true,-.339)
  result(a,inside?'['+k+' − √'+v+', '+k+' + √'+v+']':'x ≤ '+signed(k)+' − √'+v+' 或 x ≥ '+signed(k)+' + √'+v)
}
function roots(a:Stage,n:number){
  const x=axis(a,-4,5,-1.273)
  const l=Math.min(1,n),r=Math.max(1,n)
  a.ball(x(1),1.517,0,.182,sky,0,'固定根一')
  a.move(a.ball(x(1),1.517,.216,.149,gold,1,'参数根'),1,[x(n),.677,.216])
  if(n===1)a.ring(x(1),-.284,.22,.215,green,2,'只有一个解')
  else interval(a,x(l),x(r),-.284,true,true,2,green)
  result(a,n===1?'解集 {1}':'解集 ['+signed(l)+', '+signed(r)+']')
}
function quotient(a:Stage,n:number){
  const x=axis(a,-5,5,-1.348)
  for(const [i,v] of [-3,2].entries()){
    const y=1.691-i*.968
    endPoint(a,x(v),y,i===0,i,i?red:sky)
    a.move(a.ball(x(n),y+.433,.21,.124,n<v?red:n===v?cream:green,i,'代入样本值'),i,[x(n),y,.224])
    a.label(i?'x − 2':'x + 3',[-3.33,y],i,.304)
  }
  outside(a,x,-3,2,true,false,-.364)
  a.ring(x(n),-.364,.292,.208,n<=-3||n>2?green:red,2,'点验结果')
  result(a,'(x + 3)/(x − 2) ≥ 0 · x = '+signed(n)+(n===2?' 无定义':n<=-3||n>2?' 成立':' 不成立'))
}
function quadratic(a:Stage,n:number){
  const g=plot(a,[-3,5,-4*n-1,6])
  const f=(x:number)=>n*(x+1)*(x-3)
  g.curve(f,1-Math.sqrt(4+6/n),1+Math.sqrt(4+6/n))
  g.mark(-1,0,1)
  g.mark(3,0,1)
  for(const [l,r] of [[-2.03,-1],[3,4.03]]){
    const b=1-Math.sqrt(4+6/n)
    g.trace(f,Math.max(l,b),Math.min(r,2-b),2,green)
  }
  result(a,n+'(x + 1)(x − 3) > 0')
}
export const signLabB:Entry[]=[
  adjust('因式同号 · 两个负数的积也为正',['较大的根',0,4,2],['第一项','第二项','同号'],n=>({steps:['第一个因式在负二左边为负，右边为正。','第二个因式在'+n+'处变号。','要求乘积为正，选负二左边和'+n+'右边，不含两个根。'],demo:a=>signs(a,n,true)})),
  adjust('因式异号 · 什么时候只取两根之间',['右边的根',0,4,3],['第一项','第二项','异号'],n=>({steps:['从左到右，第一个因式在负二变为零。','第二个因式在'+n+'变为零。','一正一负的部分在两根之间，取开区间。'],demo:a=>signs(a,n,false)})),
  adjust('配方后求外侧 · 平方不小于给定数',['距离的平方',1,14,3],['中心','界点','外侧'],n=>({steps:['配方以后，要求未知数加二的平方不小于'+n+'。','从负二向两边各量根号'+n+'。','距离不小于这个值，取两边并且保留界点。'],demo:a=>square(a,-2,n,false)})),
  adjust('配方后求内侧 · 平方不超过给定数',['右侧常数',1,15,10],['平移','开方','交集'],n=>({steps:['未知数减三的平方要小于等于'+n+'。','到三的距离不能超过根号'+n+'。','两个端点都符合，解集是中间的闭区间。'],demo:a=>square(a,3,n,true)})),
  ['开口向下且与横轴相切 · 严格小于零','图象 未知数减一的平方前添上负号，开口向下。','例外 最大值为零，只有横坐标一能取到。','选择 要求严格小于零，所以只去掉一这一个点。',a=>{
    const g=plot(a,[-2,4,-5,1])
    g.curve(x=>-((x-1)**2),-1.23,3.23)
    g.mark(1,0,1,red,true)
    outside(a,g.X,1,1,false,false,-1.427)
    result(a,'(−∞, 1) ∪ (1, +∞)')
  }],
  ['没有实根 · 二次式为什么恒正','配方 两倍的未知数加一的平方再加三，最低也有三。','轨迹 函数值从左到右先降后升，始终没有碰到横轴。','解集 因此要求它大于零，所有实数都满足。',a=>{
    const g=plot(a,[-4,2,-1,12]),f=(x:number)=>2*(x+1)**2+3
    g.curve(f,-3.09,1.09)
    g.trace(f,-3.09,1.09)
    segment(a,-3.934,3.934,-1.47,2,green,'所有实数')
    result(a,'2(x + 1)² + 3 > 0')
  }],
  adjust('参数根和固定根 · 区间端点谁在前',['参数',-4,5,1],['因式','排序','分类'],n=>({steps:['把二次式分解为未知数减一与未知数减参数的乘积。','本次参数为'+n+'。',n===1?'两个根重合，要让平方小于等于零，只能取一。':'要求乘积非正，小根是'+Math.min(n,1)+'，大根是'+Math.max(n,1)+'，两端都能取到。'],demo:a=>roots(a,n)})),
  adjust('分式不等式 · 分母为零的点永远排除',['试代数值',-5,5,2],['分子','分母','筛选'],n=>({steps:['原分式减一以后，分子是未知数加三，分母是未知数减二。','代入'+n+'，分母是'+(n-2)+'。',n===2?'分母为零，不能选二。':n<=-3||n>2?'商不小于零，代入值在解集内。':'此时商为负，代入值不符合。'],demo:a=>quotient(a,n)})),
  ['去分母 · 为什么要乘分母的平方','限制 分母是未知数减二，在二的两侧符号不同。','平方 先排除二，剩下各点的分母平方严格为正。','变形 同乘这个正数，方向不变，最后仍要排除二。',a=>{
    const g=plot(a,[-2,6,-4,10])
    g.curve(x=>x-2,-2,6,0,sky)
    g.curve(x=>(x-2)**2,-1.154,5.154,1,green)
    g.trace(x=>(x-2)**2,-1.154,5.154)
    g.mark(2,0,2,red,true)
    a.ring(g.X(2),g.Y(0),.234,.268,red,2,'仍然不能取二')
    result(a,'x ≠ 2 ⇒ (x − 2)² > 0')
  }],
  adjust('已知解集反构二次不等式',['正因数',1,5,1],['零点','开口','验证'],n=>({steps:['要让解集为负一左侧和三右侧，先构造以负一和三为根的二次式。','乘上正因数'+n+'，开口方向不改变。','在两根外侧取正值，解集仍是原来的两个开区间。'],demo:a=>quadratic(a,n)})),
]
