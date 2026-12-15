import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,red,green,cream,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export function scanIntervals(a:Stage,xs:number[],ys:number[],n:number){
  const g=plot(a,[xs[0]-.35,xs.at(-1)!+.35,-2.6,2.8])
  const l=xs[n],r=xs[n+1],up=ys[n]<ys[n+1]
  for(const [i,x] of xs.entries()){
    g.mark(x,ys[i],0,sky)
    a.label(signed(x),[g.X(x),-1.27],0,.38)
    if(i===xs.length-1)continue
    const f=(t:number)=>ys[i]+(ys[i+1]-ys[i])*(1-Math.cos(pi*(t-x)/(xs[i+1]-x)))/2
    g.curve(f,x,xs[i+1])
    if(n===i){
      g.trace(f,l,r,1,gold)
      for(const j of [n,n+1])a.rod([g.X(xs[j]),-1,.02],[g.X(xs[j]),g.Y(ys[j]),.02],.022,cream,1,'分段边界')
    }
  }
  segment(a,g.X(l),g.X(r),-.99,2,up?green:red,'选择的单调区间')
  result(a,'['+signed(l)+', '+signed(r)+']   '+(up?'递增 ↗':'递减 ↘'))
}
const line=(x:number)=>3*x+5
export const orderScanB:Entry[]=[
  adjust('记忆保持量 · 下降得越来越慢',['经过的小时数',1,9,3],['读轴','比较','趋势'],n=>({
    steps:['横轴表示经过的时间，纵轴表示记忆保持量。示意曲线只用来观察趋势。','从学习结束到第'+n+'小时，图上的点向右下方移动，表示保持量减小。','比较相等的时间段，开始时下降较快，后来逐渐变缓。不能把示意图当成每个人的实测结果。'],
    demo:a=>{
      const g=plot(a,[-.4,10,0,1.08]),f=(x:number)=>.32+.68/(1+8*x)
      g.curve(f,0,10);g.trace(f,0,n)
      for(const j of [0,n]){
        a.rod(g.point(j,f(j)),g.point(j,f(j+1)),.061,j?green:red,2,'一小时的下降量')
        a.rod(g.point(j,f(j+1)),g.point(j+1,f(j+1)),.026,gold,2,'经过一小时')
      }
      result(a,'前 1 小时  ↘     第 '+n+' 至 '+(n+1)+' 小时  ↘')
    }
  })),
  adjust('输入加一格 · 正比例直线升几格',['向右走几格',1,6,4],['选起点','沿直线','归纳'],n=>({
    steps:['从横坐标负三出发，纵坐标是它的两倍，等于负六。','沿横轴增加'+n+'个单位，纵坐标增加'+2*n+'个单位。','无论起点在哪，正的输入增量乘二仍然是正数。因此这条直线在全体实数上递增。'],
    demo:a=>{
      const g=plot(a,[-4,4,-8,8]),x=n-3
      g.curve(u=>2*u,-4,4);g.mark(-3,-6,0,green)
      g.trace(u=>2*u,-3,x)
      a.rod(g.point(-3,-6),g.point(x,-6),.035,cream,2,'向右')
      a.rod(g.point(x,-6),g.point(x,2*x),.062,gold,2,'向上')
      result(a,'Δx = '+n+'    Δy = '+2*n)
    }
  })),
  ...[1,-1].map(d=>adjust(d>0?'递增的定义 · 每一对点都保序':'递减的定义 · 每一对点都反序',['第二个横坐标',2,7,5],['任取','比较','全称'],n=>({
    steps:['在同一区间内任取两个横坐标，规定前一个小于后一个。示范选一和'+n+'。','这里函数把输入先开平方，再乘'+d+'。比较高度，后一个函数值约为'+roundTrig(d*Math.sqrt(n))+'。','只有对任意一对有序的输入，输出都严格'+(d>0?'同向增大，才能说函数递增。':'反向减小，才能说函数递减。')],
    demo:a=>{
      const g=plot(a,[-1,8,-3,3]),f=(x:number)=>d*Math.sqrt(x)
      g.curve(f,0,8);g.project(1,d,0,green)
      g.trace(f,1,n);g.project(n,f(n),2)
      a.rod(g.point(0,d),g.point(0,f(n)),.064,d>0?green:red,2,'函数值之差')
      result(a,'x₁ < x₂    ⇒    f(x₁) '+(d>0?'<':'>')+' f(x₂)')
    }
  }))),
  adjust('出现一段水平线 · 还能严格递增吗',['平台长度',1,5,2],['上坡','平台','反例'],n=>({
    steps:['从左到右看，这条折线有两段向上倾斜。','中间从一到'+(n+1)+'保持水平。挑出两个端点，横坐标不同，纵坐标都等于一。','严格递增要求后一个值更大。一对相等的函数值就足以推翻整个区间严格递增的判断。'],
    demo:a=>{
      const g=plot(a,[-1,8,-1,4])
      g.curve(x=>x,0,1);g.curve(x=>x-n,n+1,n+2)
      g.curve(()=>1,1,n+1,1,gold);g.trace(()=>1,1,n+1)
      for(const x of [1,n+1]){g.mark(x,1,2,red);g.project(x,1,2,red)}
      result(a,'f(1) = f('+(n+1)+') = 1')
    }
  })),
  adjust('倒数在两边都减 · 为什么不能合并',['两点距零',1,4,2],['分支','跨零','反例'],n=>({
    steps:['倒数在正半轴和负半轴上分别递减。零没有倒数，图象分成两支。','跨过零，选负'+n+'和正'+n+'。前一个倒数为负数，后一个倒数为正数。','输入增大，输出反而增大。这一对点就说明不能把两段合起来说全域递减。'],
    demo:a=>{
      const g=plot(a,[-4.5,4.5,-3.2,3.2])
      g.curve(x=>1/x,-4.5,-.32);g.curve(x=>1/x,.32,4.5)
      for(const d of [-1,1]){g.mark(n*d,d/n,1,gold);g.project(n*d,d/n,1,gold)}
      a.move(a.ball(g.X(-n),g.Y(-1/n),.12,.095,red,2,'比较两点，跳过零'),2,[g.X(n),g.Y(1/n),.2],.87)
      result(a,'−'+n+' < '+n+'    但    −1/'+n+' < 1/'+n)
    }
  })),
  adjust('五段山谷 · 单调区间可以共用转折点',['从左起第几段',1,5,4],['分段','追踪','判别'],n=>{
    const xs=[-6,-4,-2,1,3,6]
    return {steps:['在负四、负二、一和三处观察到方向改变，分出五段。','跟随光点，从'+xs[n-1]+'到'+xs[n]+'，函数值逐渐'+(n%2?'增大。':'减小。'),'这段是递'+(n%2?'增':'减')+'区间。转折点可以同时属于相邻两段，但不能把方向不同的两段合起来。'],demo:a=>scanIntervals(a,xs,[-1,1,-1,1.6,-1.8,2.3],n-1)}
  }),
  adjust('先小减大 · 负二怎样把差变正',['两点的横向间隔',1,6,3],['取点','作差','判号'],n=>({
    steps:['任取左点和右点。用左点的横坐标减右点，差小于零。这次差为负'+n+'。','函数等于输入乘负二。左点的函数值减右点的函数值，等于负二乘刚才的差，得到'+2*n+'。','正的差表示左边高。任意两点都满足这个关系，所以函数在实数集上递减。'],
    demo:a=>{
      const g=plot(a,[-4,4,-8,8]),x=n-3
      g.curve(t=>-2*t,-4,4);g.mark(x,-2*x,0,gold)
      a.move(a.ball(g.X(x),g.Y(-2*x),.14,.12,red,1,'先横向向左'),1,g.point(-3,-2*x))
      a.rod(g.point(-3,-2*x),g.point(-3,6),.069,green,2,'再向上')
      result(a,'f(x₁) − f(x₂) = 2(x₂ − x₁) = '+2*n)
    }
  })),
  adjust('上下界贴到图象 · 什么时候才是最值',['上界高度',3,6,4],['全体','达到','最值'],n=>({
    steps:['观察定义在负二到二之间、包括端点的一段拱线。最高点的高度是三。','高度'+n+'能压住全部点。'+(n===3?'在零处恰好达到，所以它是最大值。':'没有点达到它，所以只是上界。'),'最低处高度为负一。这是全体函数值的下界，又能在两个端点取到，所以是最小值。'],
    demo:a=>{
      const g=plot(a,[-3,3,-2,7])
      g.curve(x=>3-x*x,-2,2)
      a.move(a.box(0,g.Y(7),.02,5,.068,.45,gold,1,'检验上界'),1,[0,g.Y(n),.02])
      g.mark(0,3,1,gold)
      a.box(0,g.Y(-1),0,5,.06,.54,green,2,'达到下界')
      for(const d of [-2,2])g.mark(d,-1,2,green)
      result(a,'min f = −1     max f = 3 '+(n===3?'=':'<')+' '+n)
    }
  })),
  adjust('三倍加五 · 两次平移为何能抵消',['右点横坐标',0,6,3],['端点','作差','斜率'],x=>({
    steps:['定义域从负一到六，包括两端。把左端代入三倍加五，得到二。','再代入'+x+'得到'+line(x)+'。两个结果相减，两个五相互抵消，差为'+3*(x+1)+'。','任意两点的函数值差都等于横坐标差的三倍，所以函数递增。'],
    demo:a=>{
      const g=plot(a,[-2,7,-4,25])
      g.curve(t=>3*t,-1,6);g.curve(line,-1,6,1,green,'三倍加五')
      for(const u of [-1,x])a.move(a.ball(g.X(u),g.Y(3*u),.12,.106,gold,1,'都上移五'),1,g.point(u,line(u)))
      g.trace(line,-1,x,2)
      result(a,'Δy = 3 × '+(x+1)+' = '+3*(x+1))
    }
  })),
  adjust('限定一段直线 · 不等式三边一起变',['区间内输入',-1,6,4],['乘三','加五','两端'],x=>({
    steps:['负一到六的闭区间，每个数都乘三，范围从负三到十八。所选的数变成'+3*x+'。','再统一加五，所得的值为'+line(x)+'，范围从二到二十三。','取负一和六就能分别达到两个界，所以最小值为2，最大值为23。'],
    demo:a=>{
      const X=(v:number)=>(v-10)/3.55
      for(const [s,[l,r,v,c]] of [[-1,6,x,sky],[-3,18,3*x,green],[2,23,line(x),gold]].entries()){
        const y=1.55-1.33*s
        segment(a,X(l),X(r),y,s,c,'两端都能取到')
        for(const j of [l,r])a.label(signed(j),[X(j),y+.37],s,.39)
        a.ball(X(v),y,.17,.148,cream,s,'对应点 '+v)
        if(s>0)a.rod([X(s===1?x:3*x),y+1.33,.14],[X(v),y,.14],.031,c,s,'逐步变换')
      }
      result(a,'2 ≤ '+line(x)+' ≤ 23')
    }
  }))
]
