import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const two=(x:number)=>x<0?2*x+2:2-x
const three=(x:number)=>x<=0?2+x*2/3:Math.abs(x-2)
function chevron(a:Stage,x:number,left:boolean){
  const g=plot(a,[-1.6,2.6,-.5,2.5])
  for(const t of [-1,0,2])g.mark(t,two(t),0,cream)
  const l=left?-1:0,h=left?0:2
  g.curve(two,l,h,1,sky,'当前分支')
  g.trace(two,x===l?h:l,x)
  g.mark(x,two(x),2,gold)
  g.curve(two,left?0:-1,left?2:0,2,green,'另一段')
  result(a,'f('+x+') = '+two(x))
}
function broken(a:Stage){
  const g=plot(a,[-3.5,3.5,-.4,2.5])
  for(const [l,h] of [[-3,0],[0,2],[2,3]])g.curve(three,l,h,0,sky,'从 '+l+' 到 '+h)
  for(const x of [-3,0,2,3])g.mark(x,three(x),0,cream)
  return g
}
function readLine(a:Stage,x:number){
  const g=broken(a),y=three(x)
  a.move(a.ball(g.X(x),g.Y(0),.19,.12,gold,1,'向上读数'),1,[g.X(x),g.Y(y)])
  a.rod(g.point(x,0),g.point(x,y),.034,gold,1,'给定的输入')
  a.move(a.ball(g.X(x),g.Y(y),.23,.115,green,2,'对应纵坐标'),2,[g.X(0),g.Y(y)])
  result(a,'f('+x+') = '+(x===-2?'2/3':x===-.5?'5/3':roundTrig(y)))
}
const square=(x:number)=>x*x,line=(x:number)=>x+2
function compare(a:Stage,x:number,regions:boolean){
  const g=plot(a,[-3.5,3.5,-1.6,9.5])
  g.curve(square,-3,3);g.curve(line,-3,3,0,green,'一次函数')
  for(const k of [-1,2])g.mark(k,square(k),1)
  g.trace(square,x===-3?3:-3,x)
  if(regions){
    for(const [l,h] of [[-3,-1],[-1,2],[2,3]])segment(a,g.X(l),g.X(h),-1.45,2,l===-1?green:red,l===-1?'不超过':'严格大于，交点除外')
    for(const k of [-1,2])a.ball(g.X(k),-1.45,.17,.095,green,2,'等号归入中间区间')
  }else g.mark(x,line(x),2,green)
  result(a,'x = '+x+'    f(x) '+(square(x)===line(x)?'=':square(x)>line(x)?'>':'<')+' g(x)')
}
export const polylineReviewB:Entry[]=[
  adjust('折线左支 · 从起点读到纵轴',['左支横坐标的十分数',-10,0,-5],['起点','斜率','代入'],n=>({
    steps:['左端点在负一和零，折点在零和二。','横坐标增加一，纵坐标增加二，斜率是二。纵截距也是二。','左支用两倍横坐标加二。代入'+n/10+'，得到'+roundTrig(two(n/10))+'。'],
    demo:a=>chevron(a,n/10,true)
  })),
  adjust('折线右支 · 分界能写进哪一段',['右支横坐标',0,2,1],['终点','下降','接合'],n=>({
    steps:['从零和二出发，到达二和零。横向两格，纵向下降两格。','斜率负一，截距二。用二减去'+n+'，得到'+two(n)+'。','两段在零处的值都为二。可以把零归给左段，右段只取大于零且不超过二的输入。'],
    demo:a=>chevron(a,n,false)
  })),
  adjust('三段折线 · 整格与半格怎样读',['第一组输入序号',1,3,3],['找横坐标','沿竖线','读高度'],n=>{
    const x=[0,1,2.5][n-1]
    return {steps:['三个输入依次是零、一、二点五。本次从横轴上的'+x+'出发。',n===1?'在纵轴上直接读到最高的折点。':n===2?'落在中间下降的一段，横向走一格，高度也降一格。':'最后一段从二开始上升。走半格，高度增加半格。','对应高度为'+three(x)+'。先找所在的线段才能使用它的变化率。'],demo:a=>readLine(a,x)}
  }),
  adjust('三段折线 · 不是整格时按比例插值',['第二组输入序号',1,4,1],['所在段','用斜率','精确值'],n=>{
    const x=[-2,.5,-.5,2.2][n-1]
    return {steps:['从横轴的'+x+'出发。落在'+(x<0?'左边的上升段。':x<2?'中间的下降段。':'右边的上升段。'),x<0?'从负三算起，横向每走一格，高度增加三分之二。':x<2?'从二的高度减去横坐标。':'横坐标减二，得到相对谷底上升的高度。','准确值是'+['三分之二','1.5','三分之五','0.2'][n-1]+'。不能只挑最接近的整数刻度。'],demo:a=>readLine(a,x)}
  }),
  adjust('沿两个方向投影 · 值域会有空隙吗',['动点横坐标',-3,3,2],['折线','水平范围','竖直范围'],n=>({
    steps:['从横坐标'+n+'观察折线。每个输入只对应一个高度，同一高度却可以出现多次。','所有线段投影到横轴，覆盖负三到三，两个端点都在，定义域是闭区间。','折线连续连接，最低零，最高二，中间每个高度都能到达，值域是零到二的闭区间。'],
    demo:a=>{
      const g=broken(a)
      a.move(a.ball(g.X(n),g.Y(three(n)),.22,.12,gold,1,'横坐标'),1,[g.X(n),g.Y(0)])
      segment(a,g.X(-3),g.X(3),g.Y(0),1,gold,'定义域')
      a.rod(g.point(0,0),g.point(0,2),.064,green,2,'值域')
      a.move(a.ball(g.X(n),g.Y(three(n)),.24,.13,green,2,'高度'),2,[g.X(0),g.Y(three(n))])
      result(a,'D = [−3, 3]     y ∈ [0, 2]')
    }
  })),
  adjust('给抛物线画水平线 · 等于和不小于',['水平线高度',1,6,4],['水平线','交点','两侧'],n=>{
    const u=Math.sqrt(n)
    return {steps:['图上的抛物线顶点在原点，经过一和一，对应平方函数。画高度为'+n+'的水平线。',n===4?'交点横坐标是负二和二。这两个数构成方程的解集。':'交点的横坐标互为相反数，右侧约为'+roundTrig(u)+'。','不小于这个高度要取两侧，两个交点也算上，向左右无限延伸。'],demo:a=>{
      const g=plot(a,[-3.6,3.6,-1,9.5])
      g.curve(square,-3,3)
      a.rod(g.point(-3,n),g.point(3,n),.033,cream,0,'水平线')
      for(const d of [-1,1]){
        g.trace(square,0,d*u)
        g.curve(square,d*u,d*3,2,green,'高于或等于水平线')
        g.mark(d*u,n,2,gold)
      }
      result(a,'x ≤ −√'+n+'   或   x ≥ √'+n)
    }}
  }),
  adjust('直线穿过抛物线 · 读两个共同点',['试读横坐标',-3,3,-1],['两条图线','同一输入','交点'],n=>({
    steps:['从图读出直线经过零和二，每向右一格上升一格。抛物线表示横坐标的平方。','取'+n+'，两者高度分别是'+line(n)+'和'+square(n)+'。','两条图线只在负一和二处高度相等。把它们代回，两边分别同为一、同为四。'],
    demo:a=>compare(a,n,false)
  })),
  adjust('两个交点分三区 · 谁在上方',['比较的横坐标',-3,3,1],['分界','判别','取等'],n=>({
    steps:['抛物线与直线在横坐标负一和二处相交。','横坐标是'+n+'。抛物线'+(n===-1||n===2?'与直线重合于一点。':n< -1||n>2?'在直线上方。':'在直线下方。'),'严格大于取负一左侧或二右侧。不超过取负一到二之间，包含两个端点。'],
    demo:a=>compare(a,n,true)
  }))
]
