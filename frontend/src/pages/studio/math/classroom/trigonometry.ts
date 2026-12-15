import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, range, pi } from './stage.ts'
import { plot, result } from './functions.ts'

type Stage=Parameters<LessonScene>[0]
const {sin,cos,tan}=Math
const tau=2*pi
const rad=(degrees:number)=>degrees*pi/180
const cx=-1.23,cy=.34,r=1.49
const point=(t:number,d=r)=>[cx+d*cos(t),cy+d*sin(t),.14]

function circle(a:Stage){
  a.ring(cx,cy,0,r,sky,0,'单位圆',.039)
  a.path([[cx-2.04,cy],[cx+2.04,cy],[cx+1.87,cy+.11]],cream,0,.019,'横轴')
  a.path([[cx,cy-1.72],[cx,cy+1.79],[cx-.11,cy+1.63]],cream,0,.019,'纵轴')
  a.ball(cx,cy,.06,.075,cream,0,'圆心')
}
function arm(a:Stage,start:number,end:number,s:number,c:number){
  const hand=a.group(cx,cy,.12,s,'终边')
  hand.add(a.rod([0,0,0],[r,0,0],.035,c),a.ball(r,0,0,.108,c,0,'终边与圆的交点'))
  hand.rotation.z=start
  a.animate(s,u=>hand.rotation.z=start+(end-start)*u)
}
function arc(a:Stage,start:number,end:number,d:number,s:number,c:number){
  a.path(range(81).map(i=>point(start+(end-start)*i/80,d)),c,s,.045,'所转过的角')
}
function projections(a:Stage,t:number,s:number){
  const [x,y]=point(t)
  if(Math.abs(x-cx)>.001)a.rod([cx,cy,.17],[x,cy,.17],.05,green,s,'横坐标对应余弦')
  if(Math.abs(y-cy)>.001)a.rod([x,cy,.17],[x,y,.17],.05,red,s,'纵坐标对应正弦')
}
const turn=(deg:number,label:string,eq:string):LessonScene=>a=>{
  const t=rad(deg)
  circle(a)
  arm(a,0,t,1,gold)
  arc(a,0,t,.63,1,gold)
  a.label(deg+'°',[2.13,.83],1,.72)
  a.label(label,[2.13,-.22],2,.57)
  result(a,eq)
}
const coterminal=(first:number,extra:number,eq:string):LessonScene=>a=>{
  const t=rad(first),delta=rad(extra)
  circle(a)
  arm(a,0,t,0,green)
  if(t!==0)arc(a,0,t,.51,0,green)
  arm(a,t,t+delta,1,gold)
  arc(a,t,t+delta,.96,1,gold)
  a.label(first+'°',[2.21,.91],0,.61)
  a.label((first+extra)+'°',[2.21,-.18],1,.61)
  const [x,y]=point(t)
  a.ring(x,y,.18,.21,cream,2,'终边重合',.026)
  result(a,eq)
}
const projection=(deg:number,label:string,value:string,eq:string):LessonScene=>a=>{
  const t=rad(deg)
  circle(a)
  arm(a,0,t,0,gold)
  projections(a,t,1)
  a.label(deg+'°',[2.45,1.35],0,.56)
  a.label(label,[2.45,.54],1,.56)
  a.label(value,[2.45,-.35],2,.63)
  result(a,eq)
}
const sector=(angle:number,eq:string):LessonScene=>a=>{
  circle(a)
  arm(a,0,0,0,cream)
  arm(a,0,angle,1,gold)
  arc(a,0,angle,r,1,gold)
  if(eq.startsWith('l =')){
    const beads=range(33).map(i=>{
      const [x,y]=point(i*angle/32)
      return a.ball(x,y,.2,.051,gold,2,'把弧拉直测量')
    })
    beads.forEach((b,i)=>a.move(b,2,[1.44+r*angle*i/32,-.58,.2],.18))
    result(a,eq)
    return
  }
  const wedge=new a.T.Shape()
  wedge.moveTo(0,0);wedge.lineTo(r,0)
  wedge.absarc(0,0,r,0,angle,false);wedge.closePath()
  const part=a.solid(new a.T.ExtrudeGeometry(wedge,{depth:.132,bevelEnabled:false}),blue,[cx,cy,-.14],2,'圆心角对应的扇形')
  a.animate(2,t=>part.position.z=-.14+t*.53)
  a.label('r = 3',[2.27,1.16],0,.54)
  a.label('θ = π/3',[2.27,.15],1,.54)
  result(a,eq)
}
const tangent=(deg:number,eq:string):LessonScene=>a=>{
  const t=rad(deg)
  circle(a)
  arm(a,0,t,0,sky)
  a.path([[cx+r,cy-1.72],[cx+r,cy+1.77]],cream,1,.027,'圆的切线')
  const y=cy+r*tan(t)
  a.rod([cx,cy,.17],[cx+r,y,.17],.039,gold,1,'过原点与终点的直线')
  a.rod([cx+r,cy,.18],[cx+r,y,.18],.06,red,2,'正切值')
  a.label(deg+'°',[2.26,1.05],0,.62)
  a.label('tan θ = y/x',[2.26,.21],2,.51)
  result(a,eq)
}

// 从同一个锐角出发，按对称关系把终点送到目标象限。
const induct=(target:number,relation:string,eq:string):LessonScene=>a=>{
  const first=pi/6,last=rad(target)
  circle(a)
  arm(a,first,first,0,green)
  projections(a,first,0)
  arm(a,first,last,1,gold)
  projections(a,last,2)
  const p=point(first),q=point(last)
  if(Math.hypot(p[0]-q[0],p[1]-q[1])>.001)a.path([p,q],cream,1,.019,'比较对应坐标')
  a.label('α = 30°',[2.37,1.25],0,.49)
  a.label(relation,[2.37,.43],1,.55)
  a.label(target+'°',[2.37,-.41],2,.54)
  result(a,eq)
}

export { circle,arm,arc,projections,rad,point,cx,cy,r }

export const angles:Entry[]=[
  ['任意角的正方向','始边 以横轴正半轴为起始位置。','逆时针 让射线逆时针转一百二十度，记作正角。','终边 射线落在第二象限，正角不一定是锐角。',turn(120,'第二象限','120° = 2π/3')],
  ['顺时针旋转与负角','起始 从横轴正方向出发。','转动 顺时针转六十度，角的大小记作负六十度。','位置 终边在第四象限，角的正负由转动方向决定。',turn(-60,'第四象限','−60° = −π/3')],
  ['零角和周角的终边','静止 始边没有转动，对应零角。','整周 逆时针转动一整圈，角度增加三百六十度。','比较 这两个角的终边重合，转过的角却不相等。',coterminal(0,360,'0° ≠ 360°')],
  ['终边相同的角如何表示','基准 先逆时针旋转四十五度。','再转 再多走一整圈，来到四百零五度。','推广 加上三百六十度的任意整数倍，终边都与四十五度角相同。',coterminal(45,360,'45° + k·360°    k ∈ ℤ')],
  ['把负角换成同终边正角','负角 顺时针转一百五十度。','换向 从终边再逆时针转一圈。','定位 正二百一十度与原角终边相同，都在第三象限。',coterminal(-150,360,'−150° + 360° = 210°')],
  ['轴线上的角不属于任何象限','观察 象限是坐标轴分开的四个区域。','转动 逆时针转二百七十度，终边正好朝下。','辨别 终边落在纵轴负半轴，不能把它归入第三或第四象限。',turn(270,'纵轴负半轴','270° = 3π/2')],
  ['一弧度对应多长的弧','半径 先拿一段和半径一样长的金色线段。','弯曲 把线段沿圆周弯成弧，长度始终不变。','定义 弧长刚好等于半径，对应的正圆心角就是一弧度。',a=>{
    circle(a)
    const links=range(26).map(i=>a.ball(cx+r,cy+r*i/25,.14,.052,gold,0,'等长弧段'))
    a.animate(1,t=>links.forEach((link,i)=>{
      const u=i/25
      link.position.set(cx+r+(t?r*(cos(t*u)-1)/t:0),cy+(t?r*sin(t*u)/t:r*u),.14)
    }))
    arm(a,0,1,2,green)
    a.label('l = r',[2.33,.73],1,.63)
    result(a,'θ = l/r = 1 rad')
  }],
  ['角度和弧度的换算','圆周 半圈的弧长是圆周率乘半径。','换算 一百八十度对应圆周率弧度。','应用 角度乘圆周率再除以一百八十，就得到了弧度数。',turn(180,'半圆','180° = π rad    1° = π/180 rad')],
  ['弧度制下的弧长公式','半径 设圆的半径为三厘米。','角度 取六十度的圆心角，也就是三分之一个圆周率弧度。','弧长 半径乘这个正角的弧度数，得到弧长约三点一四厘米。',sector(pi/3,'l = rθ = 3 × π/3 = π cm')],
  ['由弧长求扇形面积','比例 半径三厘米，扇形面积与所对弧长成正比。','份额 圆心角六十度，占整圆六分之一。','公式 半径乘弧长再除以二，得到二分之三倍圆周率平方厘米。',sector(pi/3,'S = lr/2 = r²θ/2 = 3π/2')],
  ['单位圆上的正弦值','终点 逆时针旋转三十度，定位圆上的点。','纵坐标 看红线表示的有向高度，正弦取纵坐标。','结果 三十度的正弦是二分之一。',projection(30,'纵坐标','y = 1/2','sin 30° = 1/2')],
  ['单位圆上的余弦值','定位 在单位圆上找到六十度角的终点。','横坐标 将点投影到横轴，绿色线段对应横坐标。','结果 六十度的余弦是二分之一。',projection(60,'横坐标','x = 1/2','cos 60° = 1/2')],
  ['把正切看作直线的斜率','终边 找到四十五度角的终边。','延长 与单位圆最右端的竖直切线相交，横向距离是一。','比值 高度也是一，纵坐标除以横坐标等于一。',tangent(45,'tan 45° = 1')],
  ['正切值为什么有时为负','观察 一百三十五度角的终边朝左上方。','延伸 沿直线向另一侧延伸，与竖直切线交在横轴下方。','符号 横坐标与纵坐标异号，正切值是负一。',tangent(135,'tan 135° = −1')],
  ['正切函数的定义域','终点 九十度角的终点位于纵轴正半轴。','分母 它的横坐标是零，纵坐标不能除以零。','排除 每隔一百八十度又会落在纵轴上，这些角都要排除。',projection(90,'横坐标','x = 0','θ ≠ π/2 + kπ    k ∈ ℤ')],
  ['由象限判断三角函数符号','位置 二百四十度的终边位于第三象限。','坐标 横坐标和纵坐标都是负数，余弦和正弦都为负。','相除 两个负数相除为正，所以正切为正。',projection(240,'第三象限','x < 0, y < 0','sin θ < 0    cos θ < 0    tan θ > 0')],
  ['同角正弦余弦的平方和','构造 单位圆上的点与原点相连，长度是一。','勾股 两条直角边长度分别等于横纵坐标的绝对值。','恒等式 平方后相加得到半径的平方，也就是一。',projection(45,'斜边为一','x² + y² = 1','sin²α + cos²α = 1')],
  ['同角正弦与余弦的商','定位 找到单位圆上三十度角的终点。','相除 用纵坐标正弦值除以横坐标余弦值，要求余弦非零。','结果 三十度正弦除以余弦，得到根号三除以三，也就是正切。',projection(30,'y ÷ x','√3/3','sin α / cos α = tan α    cos α ≠ 0')],
  ['已知正弦值还要看余弦的符号','条件 正弦是二分之一，终边已知在第二象限。','求幅值 平方和为一，余弦的绝对值是二分之根号三。','选符号 第二象限横坐标为负，余弦取负值。',projection(150,'第二象限','x < 0','cos 150° = −√3/2')],
  ['诱导公式中的整周变化','起点 先标出三十度对应的点。','整周 再逆时针转一周，终点回到原处。','不变 终边相同，正弦和余弦都不变。',induct(390,'2π + α','sin(2π + α) = sin α')],
  ['加半周后坐标同时变号','起点 从三十度角出发。','半周 加上一百八十度，终点变成关于圆心对称的点。','符号 横纵坐标同时变号，正弦和余弦都变为原来的相反数。',induct(210,'π + α','sin(π + α) = −sin α    cos(π + α) = −cos α')],
  ['负角与横轴对称','基准 以三十度角为例。','镜像 负三十度的终点与它关于横轴对称。','比较 横坐标不变，纵坐标反号，所以余弦不变，正弦反号。',induct(-30,'−α','sin(−α) = −sin α    cos(−α) = cos α')],
  ['互补角与纵轴对称','原角 三十度的补角是一百五十度。','对称 单位圆上两点关于纵轴对称。','坐标 纵坐标不变，横坐标变号，补角的正弦相等。',induct(150,'π − α','sin(π − α) = sin α    cos(π − α) = −cos α')],
  ['互余角交换正弦和余弦','原角 标出三十度角的终点。','互余 用九十度减去三十度，得到六十度。','交换 两点关于横纵坐标相等的直线对称，正弦与余弦互换。',induct(60,'π/2 − α','sin(π/2 − α) = cos α')],
  ['转过四分之一周后的坐标','出发 从三十度的终点出发。','转动 逆时针再转九十度，落在第二象限。','变换 新纵坐标等于原横坐标，新横坐标等于原纵坐标的相反数。',induct(120,'π/2 + α','sin(π/2 + α) = cos α    cos(π/2 + α) = −sin α')],
]

const waveFromCircle=(cosine:boolean):LessonScene=>a=>{
  const x=-2.9,y=.36,d=1.26,start=cosine?pi/2:0
  a.ring(x,y,0,d,sky,0,'单位圆',.04)
  a.path([[x-d-.18,y],[4.31,y]],cream,0,.024)
  a.path([[-1.11,-1.19],[-1.11,1.95]],cream,0,.023)
  const pointer=a.group(x,y,0,0,'旋转半径')
  pointer.add(a.rod([0,0,0],[d,0,0],.036,gold),a.ball(d,0,0,.106,gold))
  const beam=a.box(0,0,0,1,.031,.03,green,1,'同一高度')
  const end=a.ball(-1.11,y,0,.11,red,1,'图象上的对应点')
  const trail=range(89).map(i=>a.ball(-1.11+5.33*i/88,y+d*sin(start+tau*i/88),0,.047,sky,1,'取样点'))
  a.actions.push((s,t)=>{
    const p=s===0?0:s===1?t:1
    const u=start+tau*p,px=x+d*cos(u),py=y+d*sin(u),right=-1.11+5.33*p
    pointer.rotation.z=u
    beam.position.set((px+right)/2,py,0)
    beam.scale.x=right-px
    end.position.set(right,py,.13)
    trail.forEach((dot,i)=>dot.visible=s>0&&i<=88*p)
  })
  for(const i of range(5)){
    const u=-1.11+5.33*i/4,v=y+d*sin(start+pi*i/2)
    a.ball(u,v,.12,.091,gold,2,'五个关键点')
    a.label(['0','π/2','π','3π/2','2π'][i],[u,y-.33],2,.36)
  }
  result(a,cosine?'cos x = sin(x + π/2)':'y = sin x    0 ≤ x ≤ 2π')
}

const wave=(f:(x:number)=>number,l:number,h:number,eq:string):LessonScene=>a=>{
  const lo=Math.min(0,l),hi=Math.max(tau,h)
  const g=plot(a,[lo,hi,-1.1,1.1])
  g.curve(f,lo,hi)
  g.curve(f,l,h,1,gold,'选定区间')
  g.trace(f,l,h,1,red)
  for(const t of [l,h]){
    g.mark(t,f(t),2,green)
    if(Math.abs(f(t))>.01)a.path([g.point(t,0),g.point(t,f(t))],green,2,.025)
  }
  result(a,eq)
}
const tangentBranches=(kind:'gap'|'period'|'rise'):LessonScene=>a=>{
  const g=plot(a,[-pi,pi,-3.5,3.5]),b=Math.atan(3.5)
  for(const d of [-1,1]){
    const x=g.X(d*pi/2)
    for(const i of range(10))a.rod([x,-1+i*.31,0],[x,-.86+i*.31,0],.018,red,0,'不在定义域内')
    a.label(d===1?'π/2':'−π/2',[x+.34,1.78],0,.35)
  }
  g.curve(tan,-b,b)
  g.curve(tan,-pi,-pi+b,1,green)
  g.curve(tan,pi-b,pi,1,green)
  if(kind==='gap'){
    g.trace(tan,0,b,1)
    g.trace(tan,pi-b,pi,2)
  }else if(kind==='period'){
    const x=-pi/4
    g.mark(x,-1,0)
    a.move(a.ball(g.X(x),g.Y(-1),.15,.11,gold,1,'向右平移半圈'),1,g.point(x+pi,-1),.43)
    g.project(x+pi,-1,2)
  }else{
    g.trace(tan,-b,b,1)
    g.project(pi/4,1,2)
  }
  result(a,kind==='period'?'tan(x + π) = tan x':kind==='gap'?'x ≠ π/2 + kπ    k ∈ ℤ':'−π/2 < x < π/2    tan x ↗')
}

// 把两次旋转分开，第二根半径用第一根作为局部坐标系。
const compose=(alpha:number,beta:number,kind:'sin'|'cos'|'tan',eq:string):LessonScene=>a=>{
  const u=rad(alpha),v=rad(beta),t=u+v
  circle(a)
  arm(a,0,u,0,sky)
  arc(a,0,u,.64,0,sky)
  arm(a,u,t,1,gold)
  arc(a,u,t,.98,1,gold)
  const [x,y]=point(t)
  const foot=point(u,r*cos(v))
  a.path([[cx,cy,.14],foot,[x,y,.14]],green,1,.027,'在旋转后的坐标系里分解')
  if(kind==='sin'){
    a.path([[cx,cy,.21],[cx,foot[1],.21],[x,foot[1],.21],[x,y,.21]],red,2,.043,'纵坐标的两部分')
  }else if(kind==='cos'){
    a.path([[cx,cy,.24],[foot[0],cy,.24],[foot[0],y,.24],[x,y,.24]],red,2,.043,'横坐标的两部分')
  }else projections(a,t,2)
  a.label('α = '+alpha+'°',[2.45,1.26],0,.49)
  a.label('β = '+beta+'°',[2.45,.53],1,.49)
  a.label(kind+' '+(alpha+beta)+'°',[2.45,-.37],2,.56)
  result(a,eq)
}
const adjust=(amp:number,w:number,phase:number,offset:number,eq:string):LessonScene=>a=>{
  const limit=Math.max(2.3,amp+Math.abs(offset)+.3)
  const initial=phase===0?1:w
  const g=plot(a,[0,tau,-limit,limit])
  g.curve(x=>sin(initial*x),0,tau,0,sky,'原来的正弦曲线')
  for(const i of range(101)){
    const x=tau*i/100
    const dot=a.ball(g.X(x),g.Y(sin(x)),.13,.046,gold,1,'参数变化后的图象')
    a.animate(1,t=>{
      const u=initial+(w-initial)*t
      dot.position.y=g.Y((1+(amp-1)*t)*sin(u*x+phase*t)+offset*t)
    })
  }
  const peak=(pi/2-phase)/w
  if(peak>=0&&peak<=tau){
    g.mark(peak,amp+offset,2,green)
    a.path([g.point(peak,offset),g.point(peak,amp+offset)],green,2,.03,'振幅')
  }
  result(a,eq)
}

export const waves:Entry[]=[
  ['用单位圆画出正弦曲线','起点 从圆的最右端出发，初始高度为零。','展开 圆上点转动时，右边的点同步向右走，并保持和它一样高。','五点 一周内依次经过零、最高点、零、最低点和零。',waveFromCircle(false)],
  ['从正弦图象得到余弦图象','起点 把圆周运动的起点提前四分之一周，改从最高点出发。','记录 记录它的纵坐标，曲线先从最高处往下降。','关系 这条曲线就是余弦图象，等于把正弦图象向左平移四分之一周。',waveFromCircle(true)],
  ['正弦函数的最小正周期','观察 一个周期里有一次波峰和一次波谷。','移动 横坐标增加两倍圆周率，经过完整一轮变化。','重复 图象从此开始重复，最小正周期是两倍圆周率。',wave(sin,0,tau,'sin(x + 2π) = sin x    T = 2π')],
  ['余弦函数的最值和取值范围','起点 从零处的最高点开始，纵坐标是一。','最低点 横坐标增加到圆周率，纵坐标降到负一。','范围 余弦值在负一和一之间，两个端点都可以取到。',wave(cos,0,pi,'−1 ≤ cos x ≤ 1')],
  ['正弦函数的一段递增区间','左端 从负二分之一个圆周率开始，正弦值为负一。','上升 经过原点，继续增大到一。','区间 左右各平移整周期，仍然得到递增区间。',wave(sin,-pi/2,pi/2,'[−π/2 + 2kπ, π/2 + 2kπ]    k ∈ ℤ')],
  ['正弦函数的一段递减区间','开始 从正弦曲线的第一个正向最高点出发。','下降 经过横轴后继续下降，直到最低点。','推广 这个区间整体平移整数个周期，仍然保持递减。',wave(sin,pi/2,3*pi/2,'[π/2 + 2kπ, 3π/2 + 2kπ]    k ∈ ℤ')],
  ['余弦函数的递增区间','出发 从圆周率处的最低点出发。','上升 在后半个周期，纵坐标由负一升到一。','推广 加上周期的整数倍，得到所有这样的递增区间。',wave(cos,pi,tau,'[π + 2kπ, 2π + 2kπ]    k ∈ ℤ')],
  ['用相反角检查正弦的奇偶性','取点 对照正负两个二分之一个圆周率。','配对 曲线上互为相反数的两个输入，对应的函数值也互为相反数。','对称 整条图象关于原点对称，正弦函数是奇函数。',wave(sin,-pi/2,pi/2,'sin(−x) = −sin x')],
  ['用相反角检查余弦的奇偶性','取点 观察横坐标互为相反数的一对波谷。','配对 余弦值都是负一，左右两侧的图象可以重合。','对称 每一对相反数的余弦值都相等，图象关于纵轴对称。',wave(cos,-pi,pi,'cos(−x) = cos x')],
  ['正切图象为何分成多支','断点 红色虚线表示余弦为零的位置。','靠近 从左边靠近虚线，正切值可以变得任意大。','分支 到虚线右边时，正切值会从很小的负数开始增加，不能把两边连起来。',tangentBranches('gap')],
  ['正切的周期只有半圈','出发 在中间一支上选择横坐标为负四分之一个圆周率的点。','平移 向右平移一个圆周率，落在下一支的同一高度。','重复 每一支都按这个间距重复，最小正周期是圆周率。',tangentBranches('period')],
  ['正切的单调性要分支讨论','区间 两条红色虚线之间有完整的一支。','移动 横坐标从左向右增加，纵坐标也一直增大。','范围 每一支分别递增，断点两侧不能并成同一个递增区间。',tangentBranches('rise')],
  ['两角和的余弦公式','第一角 先把半径旋转四十五度。','第二角 再转三十度，把新半径沿原方向和垂直方向分解。','横投影 两段横向分量相加，第二段向左，所以是余弦乘积减去正弦乘积。',compose(45,30,'cos','cos(α+β) = cos α cos β − sin α sin β')],
  ['两角差的余弦公式','选角 从六十度出发。','回转 顺时针转四十五度，角度变成十五度。','换号 把和角公式里的第二个角改成负角，正弦变号，两个乘积之间变成加号。',compose(60,-45,'cos','cos(60°−45°) = cos60°cos45° + sin60°sin45°')],
  ['两角和的正弦公式','方向 先转三十度，再准备转四十五度。','分解 用绿色折线表示第二次旋转后的两段分量。','纵投影 把两段有向高度相加，就是和角的正弦。',compose(30,45,'sin','sin(α+β) = sin α cos β + cos α sin β')],
  ['两角差的正弦公式','出发 先取四十五度角。','转动 再沿顺时针转三十度，终边对应十五度。','高度 后一段竖直分量向下，从第一段的高度中减去它的长度。',compose(45,-30,'sin','sin(45°−30°) = sin45°cos30° − cos45°sin30°')],
  ['两角和的正切公式','构造 两次各转三十度，得到六十度。','相除 用和角正弦除以和角余弦，分子分母再同除以两个余弦的积。','条件 相关正切有定义且分母非零时，分子是正切的和，分母是一减正切的乘积。',compose(30,30,'tan','tan(α+β) = (tan α + tan β)/(1 − tan α tan β)')],
  ['两角差的正切公式','角度 用六十度减去三十度。','改写 在和角的正切公式中，把第二个角改为负角。','结果 在等式两边都有意义时，分子变为差，分母变为一加正切的乘积。',compose(60,-30,'tan','tan(α−β) = (tan α − tan β)/(1 + tan α tan β)')],
  ['正弦二倍角公式','转角 从三十度转到两倍的角。','合并 和角公式变成两个相等的正弦与余弦的乘积相加。','结果 二倍角的正弦等于原角正弦乘余弦再乘二。',compose(30,30,'sin','sin 2α = 2sin α cos α')],
  ['余弦二倍角公式的三种写法','倍角 两次各转四十五度，终点位于纵轴上。','作差 余弦和角公式化为余弦的平方减去正弦的平方。','代换 利用同角平方和为一，可以消去其中任何一个平方项。',compose(45,45,'cos','cos 2α = cos²α − sin²α = 2cos²α − 1 = 1 − 2sin²α')],
  ['正切二倍角与分母条件','初始 取二十度角，准备再转相同的角度。','代换 在正切和角公式里令两个角相等。','限制 分子成为两倍的正切，分母是一减正切的平方，必须保证各式有意义。',compose(20,20,'tan','tan 2α = 2tan α /(1 − tan²α)')],
  ['用降幂公式改写正弦平方','观察 将同一个角转两次。','变形 余弦二倍角等于一减两倍正弦平方。','整理 移项再除以二，就能用一次的余弦表示原来的正弦平方。',compose(60,60,'cos','sin²α = (1 − cos 2α)/2')],
  ['振幅如何改变波峰和波谷','原图 蓝线是正弦函数图象。','伸长 保持横坐标不变，把每个纵坐标扩大到两倍。','振幅 波峰升到二，波谷降到负二，相邻波峰的距离保持不变。',adjust(2,1,0,0,'y = 2sin x    A = 2'),{
    control:['振幅',1,4,2],calculate:n=>({
      demo:adjust(n,1,0,0,'y = '+n+'sin x    A = '+n),
      steps:['蓝色是原来的正弦曲线。','把各点的纵坐标变为原来的'+n+'倍，横坐标不变。','现在振幅是'+n+'，最高点的纵坐标为'+n+'，最低点的纵坐标为负'+n+'。'],
    }),
  }],
  ['角频率改变周期','起点 蓝线在一个圆周内完成一次起伏。','加快 把角频率改为二，同一范围内就完成两次起伏。','周期 周期是两倍圆周率除以角频率的绝对值，这里变成圆周率。',adjust(1,2,0,0,'y = sin 2x    T = π'),{
    control:['角频率',1,4,2],calculate:n=>({
      demo:adjust(1,n,0,0,'y = sin('+n+'x)    T = 2π/'+n),
      steps:['蓝色曲线在两倍圆周率的区间内完成一次起伏。','角频率取'+n+'，在同样的范围内有'+n+'次起伏。','周期就是两倍圆周率除以'+n+'。'],
    }),
  }],
  ['初相变化与水平平移','起点 原正弦图象的第一个波峰位于二分之一个圆周率处。','左移 角度里加上四分之一个圆周率，波峰向左移。','距离 此时角频率为一，平移距离就是四分之一个圆周率。',adjust(1,1,pi/4,0,'y = sin(x + π/4)'),{
    control:['初相（°）',-90,90,45],calculate:n=>({
      demo:adjust(1,1,rad(n),0,'y = sin(x '+(n<0?'−':'+')+' '+Math.abs(n)+'°)'),
      steps:['先看蓝线的最高点。','初相改成'+(n<0?'负':'')+Math.abs(n)+'度。',n===0?'初相为零，两条曲线重合。':'角频率是一，波峰向'+(n>0?'左':'右')+'移动了'+Math.abs(n)+'度。'],
    }),
  }],
  ['水平位移还要除以角频率','起点 目标函数的角频率是二。','提取 把二提到括号外，括号内只剩自变量加四分之一个圆周率。','读图 相对于二倍角的正弦图象，实际左移了四分之一个圆周率。',adjust(1,2,pi/2,0,'sin(2x + π/2) = sin 2(x + π/4)'),{
    control:['角频率',1,5,2],calculate:n=>({
      demo:adjust(1,n,pi/2,0,'sin('+n+'x + π/2) = sin('+n+'(x + π/'+(2*n)+'))'),
      steps:['蓝线的角频率是'+n+'。','在角度中加上九十度，再将角频率提到括号外。','向左平移的角度为九十度除以'+n+'，也就是'+90/n+'度。'],
    }),
  }],
  ['竖直平移改变平衡位置','起点 原来的波峰和波谷关于横轴对称。','上移 每个点的纵坐标都加一，图象整体向上平移一个单位。','结果 新的平衡位置在高度一，振幅仍然是一。',adjust(1,1,0,1,'y = sin x + 1    0 ≤ y ≤ 2'),{
    control:['竖直位移',-3,3,1],calculate:n=>({
      demo:adjust(1,1,0,n,'y = sin x '+(n<0?'−':'+')+' '+Math.abs(n)),
      steps:['原来的波形以横轴为中心。',n===0?'位移为零，两条曲线重合。':'所有点向'+(n>0?'上':'下')+'移动'+Math.abs(n)+'个单位。','新的平衡位置为'+String(n).replace('-','负')+'，振幅仍然是一。'],
    }),
  }],
]

const wheel=(mode:'speed'|'period'|'height'|'centre'):LessonScene=>a=>{
  const x=-2.37,y=.47,d=1.41
  const fromBottom=mode==='height'||mode==='centre'
  const start=fromBottom?-pi/2:0
  const end=mode==='speed'?pi/2:mode==='centre'?pi:tau
  for(const sign of [-1,1])a.rod([x,y,-.35],[x+sign,-1.21,-.35],.083,wood,0,'支架')
  a.box(x,-1.31,-.25,3.66,.17,.94,wood,0,'地面')
  const rim=a.group(x,y,0,0,'转轮')
  rim.add(a.ring(0,0,0,d,sky),a.ring(0,0,-.3,d,blue),a.ball(0,0,0,.14,gold))
  for(const i of range(8)){
    const angle=start+tau*i/8
    const u=d*cos(angle),v=d*sin(angle)
    rim.add(a.rod([0,0,0],[u,v,0],.024,cream),a.rod([u,v,0],[u,v,-.3],.044,green))
    const pod=a.group(x+u,y+v,.16,0,i?'座舱':'观察座舱')
    pod.add(a.box(0,-.108,0,.37,.231,.28,i?green:gold),a.ball(0,.027,0,.087,cream))
    a.animate(1,t=>pod.position.set(x+d*cos(angle+t*end),y+d*sin(angle+t*end),.16))
  }
  a.animate(1,t=>rim.rotation.z=t*end)
  a.path([[-.1,2.07],[-.1,-1.25],[4.37,-1.25]],cream)
  a.path([[-.1,y],[4.29,y]],green,0,.017,'轮心高度')
  const curve=(t:number)=>y+d*sin(start+t*end)
  const bead=a.ball(-.1,curve(0),.18,.107,gold,0,'座舱高度随时间变化')
  const guide=a.box(0,0,0,1,.027,.03,gold,1,'当前高度')
  a.animate(1,t=>{
    const right=-.1+4.22*t,left=x+d*cos(start+t*end)
    guide.scale.x=right-left
    guide.position.set((left+right)/2,curve(t),.1)
    bead.position.set(right,curve(t),.18)
  })
  a.path(range(91).map(i=>[-.1+4.22*i/90,curve(i/90)]),sky,1,.042,'高度曲线')
  result(a,{speed:'ω = 2π/40 = π/20 rad/s',period:'T = 40 s    f = 1/40 Hz',height:'h = 12 − 10cos(πt/20)',centre:'h₀ = (22 + 2)/2 = 12 m'}[mode])
}
export const cycles:Entry[]=[
  ['匀速圆周运动的角速度','转轮 假设转一周用四十秒，从最右边的金色座舱开始看。','计时 十秒转过四分之一周，转角是二分之一个圆周率弧度。','计算 转角除以时间，角速度是每秒二十分之一个圆周率弧度。',wheel('speed')],
  ['周期和频率互为倒数','周期 摩天轮四十秒转一周。','观察 转一周后，金色座舱回到起点，运动开始重复。','频率 每秒转四十分之一周，频率是四十分之一赫兹。',wheel('period')],
  ['从最高点和最低点求轮心高度','最低 金色座舱从离地两米的最低点出发。','最高 转过半周，来到离地二十二米的最高点。','平均 轮心高度是两者的平均数十二米，半径是两者之差的一半，等于十米。',wheel('centre')],
  ['用余弦函数预测摩天轮高度','条件 半径十米，中心离地十二米，从最低点开始计时。','变化 四十秒转一周，二十秒时升到最高处，再落回起点。','模型 用十二减去十倍的余弦值，代入零秒和二十秒分别得到两米和二十二米。',wheel('height')],
  ['用三角函数拟合周期水位','观测 在简化模型里，水位平均两米，六小时升降一轮。','建模 曲线在一米和三米之间起伏，振幅为一米。','检验 三小时后达到低点，六小时回到高点，再和下一轮记录核对。',a=>{
    const g=plot(a,[0,12,0,3])
    const f=(x:number)=>2+cos(pi*x/3)
    for(const i of [0,3,6])g.mark(i,f(i),0,gold)
    g.curve(f,0,6,1,sky)
    g.trace(f,0,6,1)
    g.curve(f,6,12,2,green)
    g.trace(f,6,12,2,red)
    result(a,'h(t) = 2 + cos(πt/3)    T = 6 h')
  }],
  ['由影长和仰角估计杆高','测量 地面水平，直杆的影长是三米。','仰角 从影子的末端望向杆顶，仰角是六十度。','正切 杆高等于影长乘仰角的正切，约为五点二米。',a=>{
    const h=1.88*Math.sqrt(3)
    a.box(0,-1.24,0,7,.11,1.4,green,0,'地面')
    a.box(.06,-1.15,.12,1.88,.05,.24,blue,0,'三米的影子')
    const rod=a.drum(1,-1.13,0,.091,h,cream,0,'竖杆')
    a.animate(1,t=>{rod.scale.y=t;rod.position.y=-1.13+h*t/2})
    a.rod([-.88,-1.13,0],[1,h-1.13,0],.043,gold,1,'视线')
    a.path(range(22).map(i=>[-.88+.57*cos(pi*i/63),-1.13+.57*sin(pi*i/63),.21]),red,1,.03,'仰角')
    a.label('60°',[.05,-.57],1,.42)
    a.label('3 m',[.04,-1.39],0,.46)
    a.label('3√3 m',[1.81,.72],2,.46)
    result(a,'h = 3 tan 60° ≈ 5.20 m')
  }],
]
