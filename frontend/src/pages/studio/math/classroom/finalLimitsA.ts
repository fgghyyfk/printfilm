import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,tan,atan,sqrt}=Math
const crest=(x:number)=>cos(2*x)-sin(2*x)
const twin=(x:number)=>2*sin(x+pi/6)-1
function band(a:Stage,k:number,increasing:boolean){
  const left=(2*k-(increasing?2/3:0))*pi,right=(2*k+(increasing?1/3:2/3))*pi
  const g=plot(a,[-3*pi,3*pi,-3.4,1.5])
  g.curve(twin,-3*pi,3*pi)
  g.trace(twin,left,right)
  for(const j of [-1,0,1]){
    const shift=2*(j-k)*pi
    segment(a,g.X(left+shift),g.X(right+shift),g.Y(0),2,j===k?gold:green,'闭区间')
    g.mark(left+shift,twin(left),2,cream);g.mark(right+shift,twin(right),2,cream)
  }
  result(a,increasing?'[−2π/3, π/3] + 2kπ':'[0, 2π/3] + 2kπ')
}
function corner(a:Stage,p:number,q:number,proof:boolean){
  const A=[-2,-1.43,0],B=[1.45,-1.43,0],C=[1.45,2.02,0],D=[-2,2.02,0]
  const P=[-2+3.45*p,A[1],.04],Q=[-2,A[1]+3.45*q,.04]
  a.path([A,B,C,D,A],sky,0,.042,'边长为一')
  a.path([P,A,Q],green,0,.063,'两条直角边')
  a.move(a.ball(P[0],P[1],.14,.104,gold,0,'沿斜边连接'),0,Q)
  a.path([P,Q],green,1,.045,'斜边')
  a.label('p = '+p,[P[0],-1.76],0,.37);a.label('q ≈ '+roundTrig(q),[-3,Q[1]],0,.37)
  if(proof){
    a.path([P,C,Q],gold,1,.042,'从顶点引两条线')
    const t=atan(1-p)
    a.path(range(37).map(i=>[C[0]-.88*sin(t+i*pi/144),C[1]-.88*cos(t+i*pi/144),.08]),red,2,.06,'四十五度角')
    a.label('45°',[2.34,1.27],2)
    result(a,'tan(α + β) = (u + v)/(1 − uv) = 1')
  }else{
    let x=1.98
    for(const [length,color] of [[p,green],[q,cream],[2-p-q,gold]]){
      segment(a,x,x+length,0,2,color,'拼成总长二');x+=length
    }
    a.label('p + q + PQ',[3,.6],2,.36);result(a,'(2 − p)(2 − q) = 2')
  }
}
const triples=[[5,12,13],[3,4,5],[8,15,17]]
function intersect(a:Stage,n:number,double:boolean){
  const [b,h,d]=triples[n-1],v=(h-b)/d,t=pi-atan(h/b)
  circle(a)
  a.path([[cx-r,cy+r*(1+v)],[cx+r,cy+r*(v-1)]],cream,0,.032,'横纵坐标之和固定')
  arm(a,0,t,1,gold);projections(a,t,1)
  if(double){
    arm(a,t,2*t,2,green);arc(a,t,2*t,.68,2,green)
    result(a,'sin 2β = '+roundTrig(-2*b*h/d**2))
  }else{
    a.ring(cx+r*h/d,cy-r*b/d,.15,.15,red,2,'舍去下半圆的点')
    result(a,'tan β = −'+h+'/'+b)
  }
}
function slant(a:Stage,deg:number,h:number){
  const t=rad(deg),k=Math.min(3.3/(h+2),5/Math.max(h*tan(t),2/tan(t)))
  const A=[-2.61,(2-h)*k/2,0],y=(h+2)*k/2
  const B=[A[0]+2*k/tan(t),-y,0],C=[A[0]+h*k*tan(t),y,0]
  for(const j of [y,-y])a.rod([-3.6,j,0],[3.65,j,0],.03,sky,0,'平行线')
  a.rod([A[0],-y,0],[A[0],y,0],.028,cream,0,'两段高度')
  a.path([B,A,C],gold,1,.048,'垂直的两条边')
  a.move(a.ball(A[0],A[1],.16,.12,gold,1,'动点'),1,B)
  const v=[.24*cos(t),-.24*sin(t)],w=[.24*sin(t),.24*cos(t)]
  a.path([v,[v[0]+w[0],v[1]+w[1]],w].map(p=>[A[0]+p[0],A[1]+p[1]]),cream,1,.021,'直角')
  a.path([B,C],green,2,.053,'斜边')
  a.label('α = '+deg+'°',[B[0],-y-.25],1,.34)
  result(a,'S = '+(2*h)+' / sin 2α ≈ '+roundTrig(2*h/sin(2*t)))
}
export const finalLimitsA:Entry[]=[
  adjust('四次幂降次 · 两个波峰的间隔',['起点的圆周率倍数',-2,2,0],['降次','合并','周期'],n=>({
    steps:['四次幂之差拆成平方和乘平方差，得到二倍角的余弦。再减去二倍角的正弦。','合并得到根号二乘以二倍角加四分之一圆周率的余弦。从约'+roundTrig(n*pi)+'处走完一圈。','相邻峰相隔一个圆周率，频率因子为二，所以这就是最小正周期。'],
    demo:a=>{
      const g=plot(a,[-2.3*pi,3.3*pi,-1.8,1.8])
      g.curve(crest,-2.3*pi,3.3*pi);g.trace(crest,n*pi,(n+1)*pi)
      segment(a,g.X((n-.125)*pi),g.X((n+.875)*pi),g.Y(sqrt(2)),2,gold,'峰间距')
      result(a,'cos 2x − sin 2x = √2 cos(2x + π/4)')
    }
  })),
  adjust('半周期内的谷底 · 先限相位再取最小',['横坐标以八分之一圆周率为单位',0,4,3],['范围','试值','谷底'],n=>{
    const x=n*pi/8
    return {steps:['自变量从零到二分之一圆周率，余弦的相位从四分之一走到四分之五圆周率。','在第'+n+'格，函数值约为'+roundTrig(crest(x))+'。','相位等于圆周率时取到负根号二，区间内只有八分之三圆周率符合。'],demo:a=>{
      const g=plot(a,[-.07,1.66,-1.6,1.3])
      g.curve(crest,0,pi/2);g.trace(crest,0,x);g.mark(x,crest(x),1,gold)
      g.project(3*pi/8,-sqrt(2),2,green);result(a,'f(3π/8) = −√2')
    }}
  }),
  adjust('对称移相消项 · 由最高点反求常数',['指定最高点',0,4,1],['抵消','平移','反求'],n=>({
    steps:['把加减三十度的两个正弦展开，余弦项互相抵消，合计为根号三倍正弦。','再加余弦，合成振幅二、相位提前三十度的正弦。目标峰高为'+n+'。','最高点减二，常数为'+(n-2)+'。'],
    demo:a=>{
      const g=plot(a,[-pi,pi,-4.3,4.3])
      g.curve(x=>twin(x)+1,-pi,pi)
      a.move(a.ball(g.X(pi/3),g.Y(2),.15,.13,gold,1,'平移波峰'),1,[g.X(pi/3),g.Y(n)])
      g.curve(x=>twin(x)+n-1,-pi,pi,2,green)
      result(a,'2 sin(x + π/6) + a    a = '+(n-2))
    }
  })),
  adjust('从谷底到峰顶 · 平移递增区间',['周期编号',-1,1,0],['标准区间','还原','周期延拓'],k=>({
    steps:['正弦从负九十度到九十度递增。整个区间左移三十度。','在第'+k+'个周期，左端约为'+roundTrig(2*k-2/3)+'倍圆周率，右端约为'+roundTrig(2*k+1/3)+'倍圆周率。','每隔两个圆周率重复，纵向常数不改变递增区间。'],demo:a=>band(a,k,true)
  })),
  adjust('波形在横轴上方的闭区间',['整周编号',-1,1,0],['门槛','两根','并集'],k=>({
    steps:['二倍正弦减一非负，要求正弦至少为二分之一。','相位介于三十度与一百五十度之间，减三十度并平移整周。当前左右端为'+(2*k)+'和约'+roundTrig(2*k+2/3)+'倍圆周率。','两个交点都保留，取所有整数周期对应区间的并集。'],demo:a=>band(a,k,false)
  })),
  adjust('余弦平方降幂 · 区间最高点与参数',['最高点高度',4,8,6],['降幂','峰在区间内','解参'],n=>({
    steps:['二倍余弦平方换成一加二倍角的余弦。再与根号三倍的二倍角正弦合并。','相位从三十度走到二百一十度，中途经过九十度，振幅二能取满。','峰高为'+n+'，减去一再减二，常数为'+(n-3)+'。'],
    demo:a=>{
      const g=plot(a,[-.1,1.75,-1.3,8.4]),f=(x:number)=>1+2*sin(2*x+pi/6)
      g.curve(f,0,pi/2)
      a.move(a.ball(g.X(pi/6),g.Y(3),.15,.13,gold,1,'最高点'),1,[g.X(pi/6),g.Y(n)])
      g.curve(x=>f(x)+n-3,0,pi/2,2,green);result(a,'x = π/6    m = '+(n-3))
    }
  })),
  adjust('从局部峰高六推到全域谷底',['谷底编号',-2,2,0],['平移','负峰','全体解'],k=>({
    steps:['常数为三，中线在四，振幅为二。把自变量范围扩大到所有实数。','当二倍角加三十度等于二百七十度加整数周时，函数取最小值二。','第'+k+'个谷底的横坐标约为'+roundTrig(k+2/3)+'倍圆周率，每隔半圈重复。'],
    demo:a=>{
      const g=plot(a,[-1.9*pi,3.1*pi,0,6.6]),f=(x:number)=>4+2*sin(2*x+pi/6),x=(k+2/3)*pi
      g.curve(f,-1.9*pi,3.1*pi);g.trace(f,x-pi/2,x)
      g.project(x,2,2,green);result(a,'x = 2π/3 + kπ    min = 2')
    }
  })),
  adjust('正方形切角 · 定周长控制第二个动点',['第一条直角边的十分数',1,9,5],['周长','消根','联动'],n=>{
    const p=n/10,q=2-2/(2-p)
    return {steps:['在单位正方形一角切出直角三角形，周长为二，斜边长就是二减去两条边之和。','勾股关系代入，平方整理，二分别减去两边长，两个差相乘等于二。','第一边长'+p+'时，第二边长约为'+roundTrig(q)+'，三段长度相加仍是二。'],demo:a=>corner(a,p,q,false)}
  }),
  adjust('对角顶点看切口 · 两个小角之和',['第一条直角边的十分数',1,9,6],['余段','正切和','固定角'],n=>{
    const p=n/10,q=2-2/(2-p)
    return {steps:['两条余段长分别为'+roundTrig(1-p)+'和约'+roundTrig(1-q)+'。除以正方形边长一，就是顶点处两侧小角的正切。','定周长关系等价于两余段之和加它们的积等于一，故两角和的正切是一。','两角和为45度，直角再减去它，中间的夹角也为45度。'],demo:a=>corner(a,p,q,true)}
  }),
  adjust('正弦与余弦之和 · 在上半圆选交点',['勾股数组编号',1,3,2],['斜线','交点','斜率'],n=>{
    const [b,h,d]=triples[n-1]
    return {steps:['单位圆上横纵坐标之和为'+(h-b)+'除以'+d+'，画出斜率负一的直线。','坐标互换也满足条件，但正弦为正，只保留第二象限的点。','纵坐标除以横坐标，正切约为'+roundTrig(-h/b)+'。'],demo:a=>intersect(a,n,false)}
  }),
  adjust('由同一条件另问二倍角正弦',['勾股数组编号',1,3,2],['构题','平方','核对'],n=>{
    const [b,h,d]=triples[n-1]
    return {steps:['把已知和改作求二倍角正弦，当前和为'+(h-b)+'除以'+d+'。','和的平方减一，留下二倍正弦余弦乘积。','结果约为'+roundTrig(-2*b*h/d**2)+'。旋转半径到两倍角，核对纵坐标。'],demo:a=>intersect(a,n,true)}
  }),
  adjust('平行线间的动直角 · 由高度求两条斜边',['锐角度数',20,70,30],['高度','边长','面积'],n=>({
    steps:['上方高一，下方高二，移动底点，让底角为'+n+'度。','下方斜边长为二除以正弦，上方斜边长为一除以余弦。','相乘除以二，分母用二倍角公式，面积约为'+roundTrig(2/sin(rad(2*n)))+'。'],demo:a=>slant(a,n,1)
  })),
  adjust('面积曲线 · 锐角两端的增长',['锐角度数',5,85,45],['定义域','描点','对称'],n=>{
    const f=(x:number)=>2/sin(rad(2*x))
    return {steps:['角在零度和九十度之间，端点都取不到。曲线只画中间可见的一段。','在'+n+'度时，面积约为'+roundTrig(f(n))+'。','换成余角，二倍角正弦不变。图象关于四十五度的竖线对称，靠近两端时面积无限增大。'],demo:a=>{
      const g=plot(a,[0,90,0,13])
      g.curve(f,5,85);g.trace(f,5,n);g.mark(n,f(n),1,gold)
      g.curve(()=>2,0,90,2,green);g.mark(90-n,f(n),2,red)
      result(a,'0° < α < 90°    S = 2 / sin 2α')
    }}
  }),
  adjust('高度改变时的最小面积',['上方距离',1,5,2],['固定高度','上界','等号'],n=>({
    steps:['固定点到上方的距离是'+n+'，到下方的距离是二。','面积等于两段距离的乘积除以二倍角正弦。正弦最大为一。','底角四十五度时分母取到一，最小面积是'+(2*n)+'。'],demo:a=>{
      slant(a,45,n)
      for(const i of range(n))for(const j of range(2))a.box(3+j*.33,1.27-i*.33,.12,.3,.3,.19,green,2,'一单位面积')
    }
  }))
]
