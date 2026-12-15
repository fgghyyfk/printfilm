import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,range } from './stage.ts'

type Graph=ReturnType<typeof plot>
function secant(a:Stage,g:Graph,f:(x:number)=>number,l:number,r:number){
  const u=f(l),v=f(r)
  g.mark(l,u,0);g.mark(r,v,0)
  a.rod(g.point(l,u),g.point(r,v),.038,gold,1,'两点之间的割线')
  a.move(a.ball(g.X(l),g.Y(u),.227,.125,cream,1,'方向'),1,[g.X(r),g.Y(v),.227])
  segment(a,g.X(l),g.X(r),g.Y(u),2,green,'自变量变化量')
  if(v!==u)a.rod(g.point(r,u),g.point(r,v),.047,red,2,'函数值变化量')
}
function squareSlope(a:Stage,n:number,flip:boolean){
  const g=plot(a,[-4,4,-2,10])
  const f=(x:number)=>x*x
  g.curve(f,-3.139,3.139)
  const x=n/2
  secant(a,g,f,flip?x:-2,flip?-2:x)
  result(a,'Δy / Δx = '+(x-2))
}
function unitRate(a:Stage,n:number){
  const g=plot(a,[-1,6,-1,30])
  const f=(x:number)=>x*x+2*x
  g.curve(f,0,4.538,0,sky,'速度随时间变化')
  secant(a,g,f,0,n)
  a.label('v',[g.X(0)-.432,1.911],0,.323)
  result(a,'平均加速度 '+(n+2)+' m/s²')
}
function reciprocal(a:Stage,n:number,neg:boolean){
  const g=plot(a,[-5,5,-4,4]),d=neg?-1:1
  const f=(x:number)=>1/x
  g.curve(f,-5,-.25,0,neg?sky:cream)
  g.curve(f,.25,5,0,neg?cream:sky)
  const x=d*n/2
  secant(a,g,f,Math.min(x,d),Math.max(x,d))
  result(a,'平均变化率 = −1/(x₁x₂) < 0')
}
function vertex(a:Stage,n:number,down:boolean){
  const d=down?-1:1,h=-n/2
  const g=plot(a,[-5,5,-6,6]),f=(x:number)=>d*((x-h)**2-h*h)
  const delta=Math.sqrt(6+h*h)
  const l=Math.max(-5,h-delta),r=Math.min(5,h+delta)
  g.curve(f,l,h,0,sky)
  g.curve(f,h,r,1,gold)
  g.trace(f,h,r,1,green)
  a.rod(g.point(h,-6),g.point(h,6),.027,cream,2,'对称轴')
  g.mark(h,f(h),2,green)
  result(a,'x = '+h+'，'+(down?'最大值 ':'最小值 ')+f(h))
}
export const slopeLabB:Entry[]=[
  adjust('平均变化率 · 看割线怎样转动',['右端横坐标的两倍',-3,6,3],['两点','割线','斜率'],n=>({steps:['在平方函数图象上固定横坐标负二的点。','另一个点的横坐标是'+n/2+'，作两点的连线。','平方差除以横坐标之差，正好等于两个横坐标之和，为'+(n/2-2)+'。'],demo:a=>squareSlope(a,n,false)})),
  adjust('调换两点顺序会改变平均变化率吗',['起点横坐标的两倍',-3,6,-1],['顺序','反向','商'],n=>({steps:['从横坐标'+n/2+'的点出发，终点横坐标是负二。','调换顺序时，纵坐标差和横坐标差都变号。','它们的商仍然等于'+(n/2-2)+'，平均变化率不变。'],demo:a=>squareSlope(a,n,true)})),
  ['一个区间的平均变化率为正就一定单调递增吗','端点 观察平方函数从负一到二，端点函数值从一增到四。','割线 整段的平均变化率是正一。','反例 从负一到零却在下降，单调递增必须检查区间内任意两个不同的点。',a=>{
    const g=plot(a,[-2,3,-1,5]),f=(x:number)=>x*x
    g.curve(f,-1,2);secant(a,g,f,-1,2)
    g.trace(f,-1,0,2,red)
    result(a,'一条割线上升，整段仍可能先降后升')
  }],
  adjust('物理中的变化率 · 速度图上读平均加速度',['经过秒数',1,4,3],['速度','时间差','相除'],n=>({steps:['模拟速度等于时间的平方加两倍时间，初速度为零。','经过'+n+'秒，速度增加了'+n*(n+2)+'米每秒。','速度改变量除以时间，平均加速度为'+(n+2)+'米每二次方秒。'],demo:a=>unitRate(a,n)})),
  adjust('正半轴上的反比例函数 · 单调性证明',['右端点的两倍',3,10,6],['两点','作商','符号'],n=>({steps:['取一和'+n/2+'两个正数作为示范。','一般地，两个不同自变量对应的平均变化率是它们乘积的负倒数。','两个正数的乘积为正，所以任取两点作商都为负，函数在正半轴递减。'],demo:a=>reciprocal(a,n,false)})),
  adjust('负半轴上的反比例函数 · 两个负号怎样消去',['左端绝对值的两倍',3,10,8],['负数','乘积','结论'],n=>({steps:['在负半轴选取负'+n/2+'和负一。','两个不同负数的乘积为正，乘积的负倒数仍为负。','所以函数在负半轴也递减。跨过零时不能沿用同号的条件。'],demo:a=>reciprocal(a,n,true)})),
  adjust('一次函数的斜率 · 平移为何不改变单调性',['斜率',-3,3,2],['斜率','平移','判断'],n=>({steps:['取斜率为'+n+'的直线。','图象上移两个单位，两点的纵坐标差不变。',n===0?'斜率为零，得到常数函数，不再是一次函数。':n>0?'斜率为正，仍然递增。':'斜率为负，仍然递减。'],demo:a=>{
    const g=plot(a,[-2,2,-7,9])
    g.curve(x=>n*x,-2,2)
    g.curve(x=>n*x+2,-2,2,1,green)
    for(const x of [-1.5,1.5])a.move(a.ball(g.X(x),g.Y(n*x),.187,.154,gold,1,'同增二'),1,g.point(x,n*x+2))
    a.rod(g.point(-1.5,-1.5*n+2),g.point(1.5,1.5*n+2),.061,cream,2,'斜率不变')
    result(a,'k = '+n+(n>0?' 递增':n<0?' 递减':' 常数函数'))
  }})),
  adjust('开口向上的二次函数 · 对称轴与最小值',['一次项系数',-4,4,2],['左侧','右侧','顶点'],n=>({steps:['二次项系数为一，一次项系数为'+n+'，常数项为零。','对称轴左侧递减，右侧递增。','在横坐标'+(-n/2)+'处取得最小值'+(-n*n/4)+'，全体实数上没有最大值。'],demo:a=>vertex(a,n,false)})),
  adjust('开口向下 · 单调区间怎样交换',['一次项系数',-4,4,2],['开口','变化','最值'],n=>({steps:['二次项系数负一，一次项系数是'+n+'，常数项为零。','过对称轴时，从递增转为递减。','在横坐标'+n/2+'处取得最大值'+n*n/4+'。'],demo:a=>vertex(a,-n,true)})),
  ['有界不代表一定有最大值','画图 在零到三的左闭右开区间内，输出等于输入。','靠近 沿直线无限靠近右端点，仍然不能等于三。','区分 三是上界，却没有输入使输出等于三，因此没有最大值。',a=>{
    const g=plot(a,[-1,4,-1,4])
    g.curve(x=>x,0,2.927)
    g.mark(0,0,0,green);g.mark(3,3,0,red,true)
    g.trace(x=>x,0,2.843)
    g.curve(()=>3,0,3,2,gold,'上界')
    result(a,'0 ≤ x < 3 · 最小值 0，无最大值')
  }],
  ['限定区间的二次函数 · 两个端点都得看','范围 在负五到三之间研究两倍平方加六倍未知数。','顶点 对称轴是负一点五，在区间里，最小值为负四点五。','比较 左端函数值二十，右端三十六，最大值是三十六。',a=>{
    const g=plot(a,[-5,3,-7,38]),f=(x:number)=>2*x*x+6*x
    g.curve(f,-5,3)
    g.trace(f,-5,-1.5)
    for(const x of [-5,3]){g.mark(x,f(x),2);g.project(x,f(x),2)}
    result(a,'−4.5 ≤ f(x) ≤ 36')
  }],
  ['已知值域反推定义域 · 递减时谁对应谁','函数 输出是自变量的相反数再减一，函数递减。','左端 输出最大为二，对应输入负三。','右端 输出最小为负六，对应输入五，得到从负三到五的闭区间。',a=>{
    const g=plot(a,[-4,6,-7,4])
    g.curve(x=>-x-1,-3,5)
    g.project(-3,2,1);g.mark(-3,2,1)
    g.project(5,-6,2);g.mark(5,-6,2)
    segment(a,g.X(-3),g.X(5),-1.563,2,green,'定义域')
    result(a,'值域 [−6,2] → 定义域 [−3,5]')
  }],
  ['相同投入增加量 · 每次收获相等吗','线性关系 蓝线每向右走一格，增加量相同。','另一模型 金色曲线始终在增长，但同样走一格增加得越来越少。','比较 观察相邻几段的竖直高度，函数递增与增长越来越快是两个问题。',a=>{
    const g=plot(a,[-.5,6,-1,6]),f=(x:number)=>2*Math.sqrt(x)
    g.curve(x=>x,0,6)
    g.curve(f,0,6,1,gold)
    for(const j of range(6)){
      g.mark(j,f(j),1,gold)
      a.rod(g.point(j+1,f(j)),g.point(j+1,f(j+1)),.047,green,2,'每一步的增量')
    }
    result(a,'相等的横向间隔，比较纵向增量')
  }],
]
