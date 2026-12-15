import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { gold,green,red,cream,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

import { five } from './waveDrawA.ts'
import { compareWave,incline } from './waveBoundsA.ts'

const {sin,cos}=Math
function extrema(a:Stage,f:(x:number)=>number,k:number,peak:number,valley:number,T:number,h:number){
  const x=peak+k*T,y=valley+k*T
  const g=plot(a,[Math.min(peak,valley)-1.25*T,Math.max(peak,valley)+1.25*T,-h,h])
  g.curve(f,Math.min(peak,valley)-1.25*T,Math.max(peak,valley)+1.25*T)
  for(const [j,t] of [x,y].entries()){
    const c=j?red:gold
    a.move(a.ball(g.X(t),g.Y(0),.19,.136,c,j+1,'横坐标 '+roundTrig(t)),j+1,[g.X(t),g.Y(f(t))])
    segment(a,g.X(t)-.42,g.X(t)+.42,g.Y(f(t)),j+1,c,j?'谷底':'峰顶')
  }
}
export const waveReviewA:Entry[]=[
  ['一减正弦的五点 · 先下降的波形','分段 从零到二倍圆周率，五个关键点的横坐标相隔半个圆周率。','取值 一减正弦得到一、零、一、二、一。原来的峰值变成谷底。','作图 把各点光滑连起来。曲线在半个圆周率处与横轴相切，没有穿过横轴。',a=>five(a,x=>1-sin(x),0,2.36,'y = 1 − sin x')],
  ['三倍余弦加一 · 中线两侧各三格','定位 把零到二倍圆周率这段四等分，列出余弦的五个关键值。','变换 每个值乘三再加一，得到四、一、负二、一、四。','核对 上下极值到中线的距离都是三。最高点到最低点的高度差是六。',a=>{
    const f=(x:number)=>3*cos(x)+1,g=plot(a,[0,2*pi,-2.48,4.4])
    a.rod(g.point(0,1),g.point(2*pi,1),.025,cream,0,'中线')
    for(const i of range(5)){
      const x=i*pi/2
      a.move(a.ball(g.X(x),g.Y(1),.15,.124,gold,0,'高度 '+f(x).toFixed(0)),1,[g.X(x),g.Y(f(x))])
    }
    g.curve(f,0,2*pi,2,green);result(a,'y = 3cos x + 1')
  }],
  adjust('慢正弦和快余弦 · 看横向间距',['函数编号',1,2,1],['系数','相邻','周期'],n=>{
    const f=n===1?(x:number)=>sin(2*x/3):(x:number)=>cos(4*x)/2,T=n===1?3*pi:pi/2
    return {steps:[n===1?'正弦的输入乘三分之二，横向被拉长。':'余弦的输入乘四，外面再乘二分之一。','找相邻两个同向经过中线的点，或者相邻两个波峰。水平间距约为'+roundTrig(T)+'。',n===1?'最小正周期是三倍圆周率。':'最小正周期是半个圆周率，外面的二分之一不影响周期。'],demo:a=>{
      const g=plot(a,[0,3*pi,-1.3,1.3])
      g.curve(f,0,3*pi);g.mark(0,f(0),0);g.trace(f,0,T,1);g.mark(T,f(T),1)
      segment(a,g.X(0),g.X(T),-1.32,2,green,'一个周期')
      result(a,n===1?'T = 3π':'T = π/2')
    }}
  }),
  adjust('四种奇偶判断 · 平移后的正切还能算奇函数吗',['判断编号',1,4,4],['取反','对照','判断'],n=>{
    const f=[(x:number)=>Math.abs(sin(x)),(x:number)=>1-cos(2*x),(x:number)=>-3*sin(2*x),(x:number)=>1+2*Math.tan(x)][n-1]
    const t=pi/4
    return {steps:[['正弦取绝对值，相反数的绝对值相等。','一减二倍角余弦，输入换成相反数后结果不变。','负三倍二倍角正弦，负号和倍数没有改变奇性。','一加两倍正切，先观察零处的值为一，已经排除奇函数。'][n-1],'取正负四分之一倍圆周率，函数值约为'+roundTrig(f(t))+'和'+roundTrig(f(-t))+'。',n===4?'两值又不相等，也排除偶函数，所以非奇非偶。':n===3?'任意对称点都关于原点对称，这是奇函数。':'逐项取反证明任意一对输出相等，这是偶函数。'],demo:a=>{
      const l=n===4?1.02:pi,g=plot(a,[-l,l,-3.62,4.42])
      g.curve(f,-l,l);g.mark(t,f(t),0);g.mark(-t,f(-t),1,green)
      a.rod(g.point(t,f(t)),g.point(-t,f(-t)),.03,cream,1,'对称输入的两个输出')
      g.mark(0,f(0),2,red);a.ring(g.X(0),g.Y((f(t)+f(-t))/2),.22,.16,gold,2,'连线中点')
      result(a,['|sin x| 偶','1 − cos 2x 偶','−3sin 2x 奇','1 + 2tan x 非奇非偶'][n-1])
    }}
  }),
  adjust('周期六的余弦 · 负半倍让哪一点最高',['周期编号',-1,1,0],['周期','最高','最低'],k=>({
    steps:['角是输入乘三分之一倍圆周率，所以周期为六。','负半倍余弦加一，余弦取负一时最高。取第'+k+'个周期，横坐标为'+(3+6*k)+'，高度一点五。','横坐标为'+6*k+'时最低，高度零点五。编号可以遍历所有整数。'],
    demo:a=>{
      extrema(a,x=>1-cos(pi*x/3)/2,k,3,0,6,1.82)
      result(a,'峰 3 + 6k    谷 6k')
    }
  })),
  adjust('三倍正弦的峰谷 · 先减相位再除以二',['周期编号',-1,1,0],['相位','最高','最低'],k=>({
    steps:['内角为二倍输入加四分之一倍圆周率，每隔圆周率重复。','令内角为半个圆周率加整周，输入为八分之一倍圆周率加'+k+'倍圆周率，最大值为三。','从峰顶向右移动半个周期，到八分之五倍圆周率加'+k+'倍圆周率处，最小值为负三。'],
    demo:a=>{
      extrema(a,x=>3*sin(2*x+pi/4),k,pi/8,5*pi/8,pi,3.4)
      result(a,'峰 π/8 + kπ    谷 5π/8 + kπ')
    }
  })),
  adjust('余弦半速再反向 · 先找相位为零的位置',['周期编号',-1,1,0],['相位','最高','最低'],k=>({
    steps:['角为输入的一半减六分之一倍圆周率。相位为零时，输入为三分之一倍圆周率。','外层是负一点五倍，最高要让内角余弦为负一。取整数'+k+'，横坐标约为'+roundTrig(7*pi/3+4*pi*k)+'，最大值为一点五。','最小值为负一点五，横坐标约为'+roundTrig(pi/3+4*pi*k)+'。每组位置都相隔四倍圆周率。'],
    demo:a=>{
      extrema(a,x=>-1.5*cos(x/2-pi/6),k,7*pi/3,pi/3,4*pi,1.82)
      result(a,'峰 7π/3 + 4kπ    谷 π/3 + 4kπ')
    }
  })),
  adjust('一半的振幅与一半的角速率 · 分开看两个系数',['周期编号',-1,1,0],['幅度','峰','谷'],k=>({
    steps:['外层二分之一决定上下极值为正负零点五。内角是输入的一半加三分之一倍圆周率。','取整数'+k+'，波峰横坐标约为'+roundTrig(pi/3+4*k*pi)+'，间距是四倍圆周率。','左侧最近的波谷横坐标约为'+roundTrig(-5*pi/3+4*k*pi)+'，与峰相隔半个周期。'],
    demo:a=>{
      extrema(a,x=>.5*sin(x/2+pi/3),k,pi/3,-5*pi/3,4*pi,.71)
      result(a,'峰 π/3 + 4kπ    谷 −5π/3 + 4kπ')
    }
  })),
  adjust('四组正余弦比较 · 化入同一段再排序',['题目编号',1,4,3],['化简','同段','排序'],n=>{
    const [x,y]=[[103.25,164.5],[54,80],[148,144],[126,160]][n-1],s=n%2
    return {steps:[['把十五分和三十分分别写成四分之一度和半度。','余弦是偶函数，两个角先分别去掉负号。','五百零八度去掉一周，得到一百四十八度。','两个角都去掉两周。'][n-1],'得到'+x+'度和'+y+'度，在当前区间，'+(s?'正弦':'余弦')+'随角度增大而减小。','所以第一项'+(x<y?'大于':'小于')+'第二项。'],demo:a=>{
      compareWave(a,s?sin:cos,s?pi/2:0,pi,rad(x),rad(y))
      result(a,(s?'sin ':'cos ')+x+'° '+(x<y?'>':'<')+(s?' sin ':' cos ')+y+'°')
    }}
  }),
  ['一加正弦的增减 · 上移不改变方向','区间 从零到二倍圆周率给正弦整体加一。','下降 从半个圆周率到一点五倍圆周率，函数从二降到零。','上升 左端到峰顶和谷底到右端分别上升，上移只改变高度。',a=>{
    incline(a,x=>1+sin(x),[0,pi/2,1.5*pi,2*pi],2.34,true)
    result(a,'1 + sin x    减 [π/2, 3π/2]')
  }],
  ['负余弦的两半段 · 从最低点开始','端点 负余弦在零和二倍圆周率处取负一，中点取一。','左侧 从零到圆周率，余弦递减，乘负一就变成递增。','右侧 从圆周率到二倍圆周率，负余弦逐渐减小。',a=>{
    incline(a,x=>-cos(x),[0,pi,2*pi],1.29,false)
    result(a,'−cos x    增 [0, π]    减 [π, 2π]')
  }]
]
