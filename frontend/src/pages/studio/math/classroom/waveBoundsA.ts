import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { multiple } from './radianScaleA.ts'

const {sin,cos}=Math
export function incline(a:Stage,f:(x:number)=>number,bounds:number[],h:number,up:boolean){
  const l=bounds[0],u=bounds.at(-1)!
  const g=plot(a,[Math.min(0,l),Math.max(0,u),-h,h])
  g.curve(f,l,u)
  bounds.slice(1).forEach((hi,i)=>{
    const lo=bounds[i],rise=f(hi)>f(lo),c=rise?green:red,s=up===rise?2:1
    g.trace(f,lo,hi,s,c)
    g.curve(f,lo,hi,s,c)
    segment(a,g.X(lo),g.X(hi),-1.38+(rise?.04:-.19),s,c,rise?'递增':'递减')
  })
}
export function compareWave(a:Stage,f:(x:number)=>number,l:number,h:number,x:number,y:number){
  const g=plot(a,[Math.min(l,0),Math.max(h,0),-1.3,1.26])
  g.curve(f,l,h)
  g.mark(x,f(x),0);g.mark(y,f(y),1,green);g.trace(f,x,y,1)
  for(const [j,t] of [x,y].entries()){
    const v=f(t)
    a.move(a.ball(g.X(t),g.Y(v),.21,.098,j?green:gold,2,'移到纵轴比较'),2,[g.X(0),g.Y(v)])
    if(t!==0)a.rod(g.point(t,v),g.point(0,v),.017,j?green:gold,2,'等高线')
  }
}
export const waveBoundsA:Entry[]=[
  adjust('从波谷排到下一个波谷 · 正弦的两个半周',['平移整周数',-2,2,0],['取段','下降','上升'],k=>{
    const b=4*k,l=(b-1)*pi/2
    return {steps:['从负半个圆周率到一点五倍圆周率，再平移'+k+'个整周。','后一半从一降到负一，经过的中间零点是'+(1+2*k)+'倍圆周率。','前一半从负一升到一，中间零点是'+2*k+'倍圆周率。两个区间都包含各自端点。'],demo:a=>{
      const g=plot(a,[-5*pi,6*pi,-1.3,1.3])
      g.curve(sin,-5*pi,6*pi)
      g.trace(sin,l+pi,l+2*pi,1,red);g.trace(sin,l,l+pi,2,green)
      for(const i of [0,1])segment(a,g.X(l+pi*i),g.X(l+pi*(i+1)),-1.46,i?1:2,i?red:green,i?'递减':'递增')
      result(a,'增 ['+multiple(b-1,2)+', '+multiple(b+1,2)+']   减 ['+multiple(b+1,2)+', '+multiple(b+3,2)+']')
    }}
  }),
  adjust('从负圆周率起填表 · 余弦的五个高度',['周期编号',-2,2,0],['取样','递增','递减'],k=>{
    const m=2*k*pi
    return {steps:['把从负圆周率到圆周率的一段向右平移'+k+'个完整周期。五个高度依次是负一、零、一、零、负一。','到达横坐标'+2*k+'倍圆周率之前，左半段上升。','从这个波峰到'+(2*k+1)+'倍圆周率，右半段下降到负一。'],demo:a=>{
      const g=plot(a,[-5*pi,5*pi,-1.3,1.3])
      g.curve(cos,-5*pi,5*pi)
      for(const i of range(5)){const x=m+(i-2)*pi/2;g.mark(x,cos(x),0,cream)}
      g.trace(cos,m-pi,m,1,green);g.trace(cos,m,m+pi,2,red)
      segment(a,g.X(m-pi),g.X(m),-1.45,1,green,'递增段')
      segment(a,g.X(m),g.X(m+pi),-1.45,2,red,'递减段')
      result(a,multiple(2*k-1,1)+' ↗ '+multiple(2*k,1)+' ↘ '+multiple(2*k+1,1))
    }}
  }),
  adjust('所有峰顶与谷底 · 不能只报一个横坐标',['选择极值类型',1,4,1],['定位','重复','全体'],n=>{
    const f=n<=2?sin:cos,m=[1,-1,0,2][n-1],t=m*pi/2
    return {steps:['找'+(n<=2?'正弦':'余弦')+'的'+(n%2?'最大':'最小')+'值，它等于'+(n%2?1:-1)+'。','在相邻周期里，相同的极值点相隔二倍圆周率。','把'+['半个圆周率','负半个圆周率','零','圆周率'][n-1]+'加上任意整数倍的二倍圆周率，就得到全部横坐标。'],demo:a=>{
      const g=plot(a,[-3*pi,3*pi,-1.35,1.35])
      g.curve(f,-3*pi,3*pi);g.mark(t,f(t),0)
      for(const k of [-2,-1,1,2])if(Math.abs(m+4*k)<=6)a.move(a.ball(g.X(t),g.Y(f(t)),.2,.134,gold,1,'同一极值'),1,[g.X(t+k*2*pi),g.Y(f(t))])
      a.rod(g.point(-3*pi,f(t)),g.point(3*pi,f(t)),.025,green,2,'极值线')
      result(a,'x = '+multiple(m,2)+' + 2kπ，k ∈ Z')
    }}
  }),
  adjust('一加余弦的最值 · 平移会改变取值点吗',['竖直平移量',-2,2,1],['平移','最大值','最小值'],k=>({
    steps:['把余弦函数的每一个函数值增加'+k+'，原来的横坐标不动。','在偶数倍圆周率处达到最大值'+(k+1)+'。','在奇数倍圆周率处达到最小值'+(k-1)+'。'],
    demo:a=>{
      const g=plot(a,[-2*pi,2*pi,-3.5,3.5])
      g.curve(cos,-2*pi,2*pi)
      g.curve(x=>cos(x)+k,-2*pi,2*pi,1,green)
      for(const i of [-2,-1,0,1,2]){
        const x=i*pi,y=cos(x)
        a.move(a.ball(g.X(x),g.Y(y),.2,.128,i%2?red:gold,i%2?2:1,'极值位置不变'),i%2?2:1,[g.X(x),g.Y(y+k)])
      }
      result(a,'值域 ['+(k-1)+', '+(k+1)+']')
    }
  })),
  adjust('负系数的峰谷 · 二倍角反求输入',['负系数绝对值',1,5,3],['反转','取最大','取最小'],n=>({
    steps:['将二倍角的正弦乘负'+n+'，高低顺序反转。','正弦为负一时最大值为'+n+'。解出输入为负四分之一倍圆周率加整数倍圆周率。','正弦为一时最小值为-'+n+'，输入为四分之一倍圆周率加整数倍圆周率。'],
    demo:a=>{
      const g=plot(a,[-pi,pi,-5.6,5.6])
      g.curve(x=>sin(2*x),-pi,pi);g.curve(x=>-n*sin(2*x),-pi,pi,1,sky)
      for(const i of [-3,-1,1,3]){
        const t=i*pi/4,y=sin(2*t)
        a.move(a.ball(g.X(t),g.Y(y),.14,.126,y<0?gold:red,y<0?1:2,'翻转后的极值点'),y<0?1:2,[g.X(t),g.Y(-n*y)])
      }
      result(a,'y = −'+n+'sin 2x    ['+(-n)+', '+n+']')
    }
  })),
  adjust('两个负锐角的正弦 · 负分数怎样排序',['与负十八度比较',-30,-1,-10],['排序','增区间','结论'],d=>({
    steps:['比较负十八度与'+d+'度的正弦。两角都在负九十度与零之间。','在这里从左向右，正弦严格递增。','所以第二个正弦值'+(d===-18?'与第一个相等':d<-18?'更小':'更大')+'。'],
    demo:a=>{
      compareWave(a,sin,-pi/2,0,-pi/10,rad(d))
      result(a,'sin('+d+'°) '+(d===-18?'=':d<-18?'<':'>')+' sin(−18°)')
    }
  })),
  ['负的大角比较余弦 · 偶性与周期一起用','化正 两角分别是负的五分之二十三倍圆周率和负的四分之十七倍圆周率。余弦是偶函数，先去掉负号。','化小 分别减去四倍圆周率，留下五分之三倍圆周率和四分之一倍圆周率。','比较 它们都在零到圆周率之间，余弦在此递减。第二个角较小，余弦反而较大。',a=>{
    compareWave(a,cos,0,pi,3*pi/5,pi/4);result(a,'cos(−23π/5) < cos(−17π/4)')
  }],
  ['区间换元第一步 · 内层角究竟走到哪里','左端 输入负二倍圆周率，取一半再加三分之一倍圆周率，得到负三分之二倍圆周率。','右端 输入二倍圆周率，得到三分之四倍圆周率。内层系数为正，端点顺序不变。','找段 把内层范围和正弦上升段取交集。只剩负半个圆周率到正半个圆周率。',a=>{
    const g=plot(a,[-pi,1.5*pi,-1.36,1.32])
    g.curve(sin,-pi,1.5*pi);g.mark(-2*pi/3,sin(-2*pi/3),0);g.mark(4*pi/3,sin(4*pi/3),1)
    segment(a,g.X(-2*pi/3),g.X(4*pi/3),-1.52,1,gold,'内层范围')
    g.trace(sin,-pi/2,pi/2,2,green);segment(a,g.X(-pi/2),g.X(pi/2),-1.26,2,green,'递增部分')
    result(a,'−π/2 ≤ u ≤ π/2')
  }],
  ['还原到原来的输入 · 两端都要乘二','起点 正弦递增时，内层角从负半个圆周率走到正半个圆周率。','还原 两端同时减去三分之一倍圆周率，再乘二。得到负三分之五倍圆周率到三分之一倍圆周率。','回看 在原来的范围内，只有这段从负一上升到一。两端极值都能取到。',a=>{
    incline(a,x=>sin(x/2+pi/3),[-2*pi,-5*pi/3,pi/3,2*pi],1.29,true)
    result(a,'递增 [−5π/3, π/3]')
  }],
  adjust('内层反向 · 为什么上升区间会分开',['内层方向（反向或正向）',1,2,1],['方向','分段','取交集'],n=>({
    steps:[n===1?'内层是负二分之一倍输入加三分之一倍圆周率。输入增加时内层减小。':'内层是二分之一倍输入加三分之一倍圆周率。内层随输入增加。',n===1?'在内层正弦递增处，合成函数反而递减。中间的下降段从负三分之一倍圆周率到三分之五倍圆周率。':'直接保留内层正弦递增的部分，再把两端还原。',n===1?'与限定范围相交后，递增部分剩下左右两段，要分别列出。':'在给定范围内，只得到中间一段递增区间。'],
    demo:a=>{
      const k=n===1?-1:1
      incline(a,x=>sin(k*x/2+pi/3),n===1?[-2*pi,-pi/3,5*pi/3,2*pi]:[-2*pi,-5*pi/3,pi/3,2*pi],1.37,true)
      result(a,n===1?'增 [−2π, −π/3] 和 [5π/3, 2π]':'增 [−5π/3, π/3]')
    }
  }))
]
