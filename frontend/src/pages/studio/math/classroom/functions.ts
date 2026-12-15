import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, range, pi } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
type Curve=(x:number)=>number
type Window=[number,number,number,number]
const round=(x:number)=>String(Math.round(x*100)/100).replace('-','−')
export function result(a:Stage,text:string){
  a.label(text,[0,-1.77],2,Math.min(.57,16/text.length))
  a.captions()
}

// 坐标、投影和运动轨迹共用同一套变换，拖回任意一帧仍满足解析式。
export function plot(a:Stage,[x0,x1,y0,y1]:Window){
  const X=(x:number)=>-3.64+7.28*(x-x0)/(x1-x0)
  const Y=(y:number)=>-1+2.92*(y-y0)/(y1-y0)
  const point=(x:number,y:number)=>[X(x),Y(y),0]
  const u=X(0),v=Y(0)
  a.path([[-4,v],[4,v],[3.8,v+.12]],cream,0,.021,'横轴')
  a.path([[u,-1.16],[u,2.22],[u-.12,2.03]],cream,0,.021,'纵轴')
  a.label('x',[4.26,v],0,.4)
  a.label('y',[u+.27,2.2],0,.4)
  a.label('O',[u-.22,v-.2],0,.32)
  function curve(f:Curve,l:number,r:number,s=0,c=sky,note='函数图象'){
    a.path(range(97).map(i=>{const x=l+(r-l)*i/96;return point(x,f(x))}),c,s,.044,note)
  }
  function mark(x:number,y:number,s:number,c=gold,open=false){
    const note='('+round(x)+', '+round(y)+')'
    if(open)a.ring(X(x),Y(y),.12,.112,c,s,'不包含 '+note,.032)
    else a.ball(X(x),Y(y),.12,.105,c,s,note)
  }
  function trace(f:Curve,l:number,r:number,s=1,c=gold){
    const ball=a.ball(X(l),Y(f(l)),.15,.12,c,s,'沿曲线移动')
    const pole=a.box(X(l),v,.04,.033,1,.034,c,s,'函数值')
    a.animate(s,t=>{
      const x=l+(r-l)*t,y=Y(f(x))
      ball.position.set(X(x),y,.15)
      pole.position.set(X(x),(y+v)/2,.04)
      pole.scale.y=Math.abs(y-v)
    })
  }
  function project(x:number,y:number,s:number,c=gold){
    if(y!==0)a.path([point(x,0),point(x,y)],c,s,.018,'横坐标')
    if(x!==0)a.path([point(x,y),point(0,y)],c,s,.018,'纵坐标')
    if(x!==0)a.label(round(x),[X(x),v-.24],s,.36)
    if(y!==0)a.label(round(y),[u-.35,Y(y)],s,.36)
  }
  return {X,Y,point,curve,mark,trace,project}
}
export const sweep=(f:Curve,window:Window,l:number,r:number,eq:string):LessonScene=>a=>{
  const g=plot(a,window)
  g.curve(f,Math.min(l,r),Math.max(l,r))
  g.mark(l,f(l),0,green)
  g.trace(f,l,r)
  g.project(r,f(r),2)
  result(a,eq)
}
const square=(x:number)=>x*x
const cube=(x:number)=>x*x*x
const inverse=(x:number)=>1/x
const absolute=Math.abs

const mapping=(inputs:number[],outputs:number[],pairs:number[][],answer:string):LessonScene=>a=>{
  const row=(i:number,n:number)=>.37+(n-1-2*i)*.68
  for(const [side,items] of [inputs,outputs].entries()){
    const x=side?2.75:-2.75
    for(const [j,item] of items.entries()){
      const y=row(j,items.length)
      a.drum(x,y,0,.43,.18,side?blue:green,0,side?'输出候选':'输入').rotation.x=pi/2
      a.label(round(item),[x,y,.31],0,.45)
    }
  }
  for(const [j,[source,destination]] of pairs.entries()){
    const y=row(source,inputs.length),z=row(destination,outputs.length)
    const c=j===pairs.length-1?gold:sky,s=j===pairs.length-1?2:1
    a.path([[-2.29,y],[2.29,z]],c,s,.03,'对应关系')
    a.move(a.ball(-2.29,y,.09,.101,c,s,'代入 '+inputs[source]),s,[2.29,z,.09])
  }
  result(a,answer)
}

const domain=(left:number,right:number,hole:number|null,eq:string):LessonScene=>a=>{
  a.path([[-4,0],[4,0],[3.79,.12]],cream)
  for(const i of range(9)){
    a.path([[i-4,0],[i-4,.14]],cream)
    a.label(round(i-4),[i-4,-.36],0,.39)
  }
  const band=(l:number,r:number,s:number,c:number,y:number)=>{
    const part=a.box(l,y,0,r-l,.16,.16,c,s,'允许的取值')
    a.animate(s,t=>{part.scale.x=t;part.position.x=l+(r-l)*t/2})
  }
  band(left,right,1,sky,.67)
  for(const d of [-1,1]){
    const x=d<0?left:right
    if(Math.abs(x)===4){
      const y=hole===null?.67:1.31
      a.path([[x-d*.23,y-.17],[x,y],[x-d*.23,y+.17]],gold,2,.046,'继续延伸')
    }else a.ball(x,hole===null?.67:1.31,.08,.12,gold,2,'包含端点')
  }
  if(hole!==null){
    band(left,hole-.14,2,gold,1.31)
    band(hole+.14,right,2,gold,1.31)
    a.ring(hole,1.31,0,.13,red,2,'分母为零时必须排除',.033)
  }
  result(a,eq)
}

const symmetry=(f:Curve,bound:number,height:number,odd:boolean,answer:string):LessonScene=>a=>{
  const g=plot(a,[-bound,bound,-height,height])
  g.curve(f,0,bound)
  const group=a.group(0,g.Y(0),.07,1,odd?'绕原点旋转半周':'关于纵轴翻折')
  for(const i of range(35)){
    const x=bound*i/34
    group.add(a.ball(g.X(x),g.Y(f(x))-g.Y(0),0,.061,gold))
  }
  a.animate(1,t=>{
    if(odd){
      group.rotation.z=pi*t
      group.scale.setScalar(1-.57*Math.sin(pi*t))
    }
    else group.rotation.y=pi*t
  })
  const x=bound*.75
  for(const k of [-1,1])g.mark(k*x,f(k*x),2,green)
  result(a,answer)
}

const segmented=(left:Curve,right:Curve,k:number,window:Window,eq:string):LessonScene=>a=>{
  const g=plot(a,window)
  g.curve(left,window[0],k)
  g.mark(k,left(k),0,sky,true)
  g.curve(right,k,window[1],1,gold)
  g.mark(k,right(k),1)
  g.trace(right,window[1],k,2,green)
  g.project(k,right(k),2)
  result(a,eq)
}

const table=(xs:number[],f:Curve,window:Window,continuous:boolean,eq:string):LessonScene=>a=>{
  const g=plot(a,window)
  for(const [i,x] of xs.entries()){
    const y=f(x),u=g.X(x)
    const bead=a.ball(u,g.Y(0),.12,.111,gold,0,'输入 '+x+'，输出 '+y)
    a.move(bead,1,[u,g.Y(y),.12])
    a.label(round(x),[u,g.Y(0)-.25],0,.35)
    a.label(round(y),[u,g.Y(y)+.24],1,.38)
    if(!continuous)a.ring(u,g.Y(y),.1,.19,green,2,'第 '+(i+1)+' 个独立数据点',.022)
  }
  if(continuous)g.curve(f,window[0],window[1],2)
  result(a,eq)
}

const turning=(vertex:number,sign:number,r:number,eq:string):LessonScene=>a=>{
  const f=(x:number)=>sign*(square(x-vertex)-2)
  const g=plot(a,[vertex-r,vertex+r,-2.5,2.5])
  g.curve(f,vertex-r,vertex)
  g.trace(f,vertex-r,vertex,0)
  g.curve(f,vertex,vertex+r,1,green)
  g.trace(f,vertex,vertex+r,1)
  g.mark(vertex,f(vertex),2,red)
  g.project(vertex,f(vertex),2)
  result(a,eq)
}

const powerSize=(dimension:number,edge:number):LessonScene=>a=>{
  const s=.69,group=a.group(0,.21,0,0,'单位格')
  group.rotation.set(.38,-.52,0)
  for(const i of range(edge**dimension)){
    const coord=(k:number)=>dimension>k?s*(Math.floor(i/edge**k)%edge-(edge-1)/2):0
    const block=a.box(coord(0),coord(1),coord(2),s-.027,s-.027,dimension===3?s-.027:.1,i%2?blue:sky,0,'单位格 '+(i+1))
    group.add(block)
    a.animate(1,t=>{block.visible=i<1+t*(edge**dimension-1)})
  }
  a.animate(1,t=>group.rotation.y=-.52+.68*t)
  a.label('x = '+edge,[-2.59,.21],0,.53)
  result(a,dimension===3?'V = x³ = '+edge**3:'S = x² = '+edge**2)
}

const reciprocalGraph=(k:number,eq:string):LessonScene=>a=>{
  const g=plot(a,[-4,4,-4,4]),f=(x:number)=>k/x
  for(const [i,[l,r]] of [[-4,-Math.abs(k)/4],[Math.abs(k)/4,4]].entries()){
    g.curve(f,l,r,i,i?green:sky)
    g.trace(f,l,r,i)
  }
  a.ring(0,g.Y(0),.09,.15,red,2,'原点不在图象上',.028)
  result(a,eq)
}

const tank=(drain:boolean):LessonScene=>a=>{
  for(const d of [-1,1]){
    a.ring(-1.65,.29+1.44*d,0,1.38,cream,0,'容器截面').rotation.x=pi/2+.14
    a.rod([-1.65+1.38*d,-1.15,0],[-1.65+1.38*d,1.73,0],.034,cream)
  }
  const fluid=a.drum(-1.65,-1.15,0,1.31,2.88,sky,0,'水量')
  const f=(x:number)=>drain?1-x:x
  a.animate(1,t=>{fluid.scale.y=f(t);fluid.position.y=-1.15+1.44*f(t)})
  a.path([[.59,1.92],[.59,-1.15],[3.87,-1.15]],cream)
  a.path([[.59,-1.15+2.88*f(0)],[3.57,-1.15+2.88*f(1)]],gold,1,.05,'水量随时间变化')
  const dot=a.ball(.59,-1.15+2.88*f(0),.18,.12,green,0,'当前时刻')
  a.animate(1,t=>dot.position.set(.59+2.98*t,-1.15+2.88*f(t),.18))
  result(a,drain?'V = 12 − 3t    0 ≤ t ≤ 4':'V = 2t    0 ≤ t ≤ 6')
}

export const functionsA:Entry[]=[
  ['用唯一对应判断函数','输入 看左边的三个数，每个数都要有去处。','对应 负一和一的平方都是一，两个输入可以共用一个输出。','结论 零的平方是零，每个输入都有唯一的输出，这就是函数。',mapping([-1,1,0],[0,1],[[0,1],[1,1],[2,0]],'f(x) = x²')],
  ['同一输入不能分叉','起点 想用一个非负数找它的所有平方根。','试配 零对应零，四可以对应二。','反例 四还对应负二，同一输入得到两个结果，这个对应关系没有定义出函数。',mapping([0,4],[0,2,-2],[[0,0],[1,1],[1,2]],'y² = x    x = 4 → y = ±2')],
  ['用根式约束确定定义域','范围 想把四减去自变量的平方再开平方根。','限制 被开方数不能为负，因此自变量的平方最多为四。','端点 负二和二都可以取，中间每个实数也可以取。',domain(-2,2,null,'√(4 − x²)    [−2, 2]')],
  ['根式与分母共同限制定义域','检查 分子是根号下自变量加一，分母是自变量减二。','取交 先保留从负一开始、向右一直延伸的部分。','挖点 再排除使分母为零的二，得到两个区间的并集。',domain(-1,4,2,'√(x + 1)/(x − 2)    [−1, 2) ∪ (2, +∞)')],
  ['从定义域推到值域','输入 自变量只取负二、零、二。','计算 把前两个数分别平方，得到四和零。','去重 二的平方也是四，所以值域中只有零和四，图中多出的九没有取到。',mapping([-2,0,2],[4,0,9],[[0,0],[1,1],[2,0]],'值域 = {0, 4}')],
  ['约分后还是同一个函数吗','原式 分子是自变量的平方减一，分母是自变量减一。','化简 除了一以外，约去公因式后就是自变量加一。','差别 直线上少了横坐标为一的点，两个函数的定义域不同。',a=>{
    const g=plot(a,[-2,3,-1,4])
    g.curve(x=>x+1,-2,.91);g.curve(x=>x+1,1.09,3)
    g.mark(1,2,0,gold,true)
    const p=a.ball(g.X(1),g.Y(2),.12,.1,green,1,'补上的点')
    a.move(p,2,[g.X(1),g.Y(2)+.83,.63])
    result(a,'(x² − 1)/(x − 1) = x + 1    x ≠ 1')
  }],
  ['从列表描点再画图','列表 选择负二到二的五个整数作为样本。','描点 把每个点抬到它的平方所对应的高度。','连线 这里的自变量还可以取中间的实数，按平方关系画出平滑曲线。',table([-2,-1,0,1,2],square,[-2,2,0,4],true,'y = x²')],
  ['整数输入下的离散图象','计数 每本练习册三元，买一本到五本。','计算 总价是三乘本数，每个点代表一种买法。','取值 不卖半本书，图象只保留五个点，不能把点连成线。',table([1,2,3,4,5],x=>3*x,[0,5,0,15],false,'y = 3x    x ∈ {1, 2, 3, 4, 5}')],
  ['分段函数的边界如何取值','左段 负数都对应负一，零处先放空心圈。','右段 零和正数都对应一，在零的上方放实心点。','代入 当输入恰好为零时，读实心点的纵坐标一。',segmented(()=>-1,()=>1,0,[-3,3,-2,2],'x < 0 → −1     x ≥ 0 → 1')],
  ['竖线检验圆能否表示函数','观察 圆心在原点，半径是二。','平移 将一条竖线从圆的左侧移到纵轴。','判断 横坐标为零时纵坐标有正二和负二两个值，整圆不能作这个函数的图象。',a=>{
    a.path([[-3,0],[3,0]],cream)
    a.ring(0,0,0,1.57,sky,0,'圆周')
    const line=a.rod([-2.27,-1.79,.14],[-2.27,1.79,.14],.036,gold,1,'固定横坐标')
    a.move(line,1,[0,0,.14])
    for(const d of [-1,1])a.ball(0,d*1.57,.11,.123,red,2,'纵坐标 '+d*2)
    a.label('x = 0   y = ±2',[2.99,.75],2,.43)
    a.captions()
  }],
  ['增函数的同向变化','区间 观察从负二到二的直线，斜率为二。','移动 横坐标逐渐变大，纵坐标也跟着增大。','定义 区间内任意两个输入，较大的输入总有较大的函数值。',sweep(x=>2*x+1,[-2,2,-3,5],-2,2,'f(x) = 2x + 1    x₁ < x₂ ⇒ f(x₁) < f(x₂)')],
  ['减函数的反向变化','选段 只看正半轴上的倒数函数。','移动 从二分之一走到四，函数值从二降到四分之一。','证明 对任意两个不同正数，较大的数有较小的倒数，因为同除以两数的积不改变不等号方向。',sweep(inverse,[0,4,0,2],.5,4,'0 < x₁ < x₂ ⇒ 1/x₁ > 1/x₂')],
  ['单调区间要在顶点分开','左侧 横坐标从负一增大到一，函数值一直减小。','右侧 过了顶点再向右，函数值开始增大。','最低点 顶点在一和负二处，最小值是负二，要分开写两个单调区间。',turning(1,1,2,'f(x) = (x − 1)² − 2    min f = −2')],
  ['闭区间上的最大值','左段 从负三走到负一，函数值升到二。','右段 从负一继续到一，函数值又降回负二。','最大值 顶点在区间内，输入负一时取得最大值二。',turning(-1,-1,2,'f(x) = 2 − (x + 1)²    max f = 2')],
  ['开区间端点与最值','取值 只取零到一之间的实数，两端都不包括。','逼近 沿直线向右靠近一，函数值能任意接近一。','结论 对每个输入，还能取它与一的平均值使结果更大，所以不存在最大值。',a=>{
    const g=plot(a,[0,1,0,1])
    g.curve(x=>x,.018,.982)
    for(const v of [0,1])g.mark(v,v,0,red,true)
    g.trace(x=>x,.2,.9)
    g.mark(.95,.95,2,green)
    result(a,'0 < x < (x + 1)/2 < 1')
  }],
  ['偶函数关于纵轴对称','右支 先画出自变量非负时的平方函数图象。','翻折 绕纵轴把曲线翻到另一边，点的高度不变。','判断 定义域关于零对称，互为相反数的输入总得到相同的值。',symmetry(square,2,4,false,'f(−x) = f(x) = x²')],
  ['奇函数关于原点对称','起点 观察立方函数在第一象限的部分。','旋转 绕原点转过半圈，横坐标和纵坐标同时变号。','判断 对每一个输入，代入它的相反数都得到原函数值的相反数。',symmetry(cube,2,8,true,'f(−x) = −f(x) = −x³')],
  ['判断奇偶性先看定义域','区间 只在负一到二的闭区间内研究平方函数。','检验 输入二可以求值，输入负二却超出了范围。','结论 定义域不关于零对称，函数既非奇函数也非偶函数。',a=>{
    const g=plot(a,[-2,2,0,4])
    g.curve(square,-1,2)
    g.mark(2,4,0)
    a.move(a.ball(g.X(2),g.Y(4),.12,.12,red,1,'镜像不在图上'),1,[g.X(-2),g.Y(4),.12])
    g.project(-2,4,2,red)
    result(a,'2 ∈ [−1, 2]     −2 ∉ [−1, 2]')
  }],
  ['幂函数中的平方模型','单位 选一个单位正方形。','铺满 大正方形边长为四，每行四格，一共四行。','指数 面积等于边长的二次幂，这里是十六个面积单位。',powerSize(2,4),{
    control:['边长',1,6,4],calculate:n=>({
      demo:powerSize(2,n),
      steps:['先观察一个面积单位。','边长取'+n+'，每行有'+n+'格，共有'+n+'行。','边长乘边长，面积为'+n*n+'个面积单位。'],
    }),
  }],
  ['幂函数中的立方模型','棱长 从一个单位正方体开始。','堆叠 每一层摆九个，向上堆三层。','指数 体积等于棱长的三次幂，棱长是三，体积为二十七。',powerSize(3,3),{
    control:['棱长',1,4,3],calculate:n=>({
      demo:powerSize(3,n),
      steps:['从一个单位正方体开始。','棱长为'+n+'，每层有'+n*n+'个小正方体，共有'+n+'层。','棱长连乘三次，体积为'+n**3+'个体积单位。'],
    }),
  }],
  ['二分之一次幂与平方根','范围 实数范围内，平方根函数只取非负输入。','移动 从零移到九，图象上升得越来越慢。','读数 九的二分之一次幂是三，取非负的平方根。',sweep(Math.sqrt,[0,9,0,3],0,9,'y = x¹ᐟ² = √x')],
  ['负一次幂在零点断开','负半轴 负数的负一次幂是负数，先画左下方的一支。','正半轴 正数的倒数为正，右上方还有一支。','限制 零没有倒数，两支不能穿过原点连起来。',reciprocalGraph(1,'y = x⁻¹ = 1/x    x ≠ 0')],
  ['比较零到一之间的幂函数','同底 画出一次幂、平方和平方根三条曲线。','截取 在横坐标四分之一处比较三个交点的高度。','顺序 平方是十六分之一，一次幂是四分之一，平方根是二分之一。',a=>{
    const g=plot(a,[0,1,0,1])
    for(const [i,f] of [square,(x:number)=>x,Math.sqrt].entries()){
      const c=[sky,green,gold][i]
      g.curve(f,0,1,0,c)
      g.trace(f,1,.25,1,c)
    }
    result(a,'1/16 < 1/4 < 1/2')
  }],
  ['用一次函数刻画匀速注水','水箱 水箱容量十二升，开始是空的。','注水 每分钟注入两升，水量和时间成正比。','范围 六分钟装满，模型的时间范围从零到六分钟。',tank(false)],
  ['用分段函数计算停车费','起步 前两小时固定收四元，先画出水平线段。','超时 两小时后每小时再加三元，按实际时长计费。','衔接 两段在两小时处接上，停车四小时共需十元。',segmented(()=>4,x=>4+3*(x-2),2,[0,4,0,10],'4 + 3 × (4 − 2) = 10')],
  ['固定周长下的矩形面积','约束 周长十二米，长和宽的和固定为六米。','变形 把长从一米增加到三米，宽从五米减到三米。','最优 面积等于九减去长与三之差的平方，正方形面积最大。',a=>{
    const panel=a.box(0,.2,0,.69,.69,.22,green,0,'矩形')
    const edge=a.box(0,-1.525,.15,.69,.057,.07,gold,0,'长')
    a.animate(1,t=>{
      panel.scale.set(1+2*t,5-2*t,1)
      edge.scale.x=1+2*t
      edge.position.y=.2-.345*(5-2*t)
    })
    a.label('x + y = 6',[2.45,1],0,.52)
    result(a,'S = x(6 − x) = 9 − (x − 3)² ≤ 9')
  }],
]

const intersection=(f:Curve,h:Curve,window:Window,roots:number[],text:string,above=false):LessonScene=>a=>{
  const g=plot(a,window)
  g.curve(f,window[0],window[1],0,sky,'第一个函数')
  g.curve(h,window[0],window[1],1,gold,'第二个函数')
  if(!roots.length){
    g.trace(f,window[0],0,1,sky)
    g.trace(h,window[1],0,1,gold)
    a.rod(g.point(0,h(0)),g.point(0,f(0)),.061,red,2,'两图之间最小的纵向间距')
  }
  for(const x of roots){
    g.mark(x,f(x),1,green)
    g.project(x,f(x),2,green)
  }
  if(above){
    for(const i of range(45)){
      const x=window[0]+(window[1]-window[0])*i/44
      if(f(x)>h(x))a.rod(g.point(x,h(x)),g.point(x,f(x)),.017,green,2,'蓝线较高')
    }
  }
  result(a,text)
}

export const bisection=(f:Curve,l:number,r:number,eq:string):LessonScene=>a=>{
  const g=plot(a,[Math.min(l,0),r,Math.min(f(l),-1),Math.max(f(r),1)])
  g.curve(f,l,r)
  for(const i of range(3)){
    const mid=(l+r)/2,lo=l,hi=r
    const c=[sky,gold,green][i]
    const strip=a.box((g.X(lo)+g.X(hi))/2,1.84-i*.28,.07,g.X(hi)-g.X(lo),.148,.155,c,i,'第 '+(i+1)+' 个区间')
    a.animate(i,t=>strip.scale.x=t)
    g.mark(mid,f(mid),i,c)
    a.path([g.point(mid,0),g.point(mid,f(mid))],c,i,.023,'中点函数值')
    if(f(lo)*f(mid)<0)r=mid
    else l=mid
  }
  a.box((g.X(l)+g.X(r))/2,1,.05,g.X(r)-g.X(l),.148,.155,red,2,'三次二分后保留的区间')
  result(a,eq)
}
const orchard=(what:'price'|'weight'|'income'|'cost'):LessonScene=>a=>{
  a.box(-2.92,-.89,0,2.76,.21,1.42,wood,0,'果筐底')
  for(const d of [-1,1])a.box(-2.92+d*1.29,-.49,0,.1,.9,1.42,wood)
  for(const i of range(9)){
    const apple=a.fruit(-2.92+(i%3-1)*.79,-.48+Math.floor(i/3)*.77,0,i%2?red:green)
    if(what!=='price')a.animate(1,t=>apple.scale.setScalar(1-.14*t))
  }
  const amount=(x:number)=>9-x
  const price=(x:number)=>3+x
  const value=(x:number)=>what==='price'?price(x):what==='weight'?amount(x):amount(x)*price(x)-(what==='cost'?2*x:0)
  const values=range(6).map(value)
  const high=Math.max(...values),best=values.indexOf(high)
  for(const [i,v] of values.entries()){
    const x=-.75+i*.94,h=2.52*v/high
    const bar=a.box(x,-.98+h/2,0,.53,h,.41,sky,0,'第 '+i+' 天')
    a.animate(1,t=>{
      const u=Math.min(1,Math.max(0,t*5-i+1))
      bar.scale.y=u
      bar.position.y=-.98+h*u/2
    })
    a.label(String(i),[x,-1.26],0,.39)
    a.label(String(v),[x,h-.7],1,.4)
  }
  a.ring(-.75+best*.94,1.82,.25,.24,gold,2,'最大值',.031)
  result(a,{price:'p(t) = 3 + t',weight:'m(t) = 9 − t',income:'R(t) = (9 − t)(3 + t)',cost:'R(t) − 2t = 31 − (t − 2)²'}[what])
}
export const functionsB:Entry[]=[
  ['用数集之间的对应表示函数','输入 左边取一、二、三。','规则 每个数都加二，先看一和二的结果。','输出 三对应五，每个输入都有且只有一个输出。',mapping([1,2,3],[3,4,5],[[0,0],[1,1],[2,2]],'x → x + 2')],
  ['函数的输出可以重复','对应 试把负二、零、二分别换成它们的绝对值。','连线 负二对应二，零对应零。','判断 二也对应二，两个输入可以对应同一个函数值。',mapping([-2,0,2],[0,2],[[0,1],[1,0],[2,1]],'f(x) = |x|')],
  ['遗漏一个输入会怎样','集合 左边有一、二、三三个输入。','查看 一对应一，二对应四，三还没有输出。','补全 只有把三也连到唯一的输出，才在这整个输入集合上定义了函数。',mapping([1,2,3],[1,4,9],[[0,0],[1,1],[2,2]],'1 → 1     2 → 4     3 → 9')],
  ['分式函数定义域要排除零分母','分式 考察一除以自变量加二的和。','初选 在数轴上考虑所有实数。','排除 当输入为负二，分母为零，所以必须删去这个点。',domain(-4,4,-2,'1/(x + 2)    x ≠ −2')],
  ['从两道根式限制取公共定义域','左界 第一项是自变量加三的平方根，输入至少为负三。','右界 第二项是一减自变量的平方根，输入最多为一。','交集 两项都能计算，输入范围就是负三到一的闭区间。',domain(-3,1,null,'√(x + 3) + √(1 − x)    [−3, 1]')],
  ['由速度和时间列路程表','情境 小车每秒前进两米，从计时开始观察三秒。','列表 选取半秒、一秒、两秒和三秒，标出对应的路程。','画图 小车匀速行驶，中间的时刻也能取，图象是直线段。',table([.5,1,2,3],x=>2*x,[0,3,0,6],true,'s = 2t    0 ≤ t ≤ 3')],
  ['按绝对值的定义分段','负数 输入小于零时，取它的相反数。','非负 输入大于或等于零时，保留原数。','连接 两段交在原点，得到折线形的绝对值函数图象。',segmented(x=>-x,x=>x,0,[-3,3,0,3],'f(x) = |x|')],
  ['竖直读图求指定的函数值','关系 图上是一条斜率为负一的直线，纵截距为三。','代入 点沿着直线向右移动，停在横坐标为二的位置。','求值 向纵轴投影，高度为一，所以二对应的函数值是一。',sweep(x=>3-x,[0,3,0,3],0,2,'f(2) = 3 − 2 = 1')],
  ['作差判断一次函数递减','选点 从直线上任取两点，让第二个横坐标较大。','作差 后一个函数值减前一个，等于横坐标之差乘负二。','符号 差总是负数，所以这个函数在实数范围上递减。',sweep(x=>1-2*x,[-2,2,-3,5],-2,2,'Δy = −2Δx < 0    (Δx > 0)')],
  ['抛物线两侧的单调性','左边 从负二向零移动，纵坐标不断下降。','右边 过零后纵坐标开始上升。','最低处 这条曲线先减后增，在零处取得最小值负二。',turning(0,1,2,'y = x² − 2    min y = −2')],
  ['两个递减区间不能直接合并','负半轴 观察二除以自变量的图象，在负半轴上递减。','正半轴 在正半轴上也递减。','反例 负一小于一，但函数值负二小于正二，不能说它在整个定义域上递减。',reciprocalGraph(2,'f(−1) = −2 < 2 = f(1)')],
  ['单调函数的区间端点最值','范围 输入从一到四，两个端点都能取。','递增 对正数开平方，不改变大小顺序。','端点 因此最小值是一，最大值是二。',sweep(Math.sqrt,[0,4,0,2],1,4,'1 ≤ x ≤ 4 ⇒ 1 ≤ √x ≤ 2')],
  ['绝对值函数是偶函数','一侧 先画非负数对应的直线部分。','镜像 关于纵轴反射，每一对点的纵坐标相同。','检验 一个数和它的相反数到零的距离一样，所以绝对值函数是偶函数。',symmetry(absolute,3,3,false,'|−x| = |x|')],
  ['奇函数在零处的值','观察 正半轴上画一条经过原点的斜线。','对称 把图象绕原点转半圈，得到另一半。','推理 若奇函数在零处有定义，零处的函数值等于自己的相反数，只能为零。',symmetry(x=>2*x,2,4,true,'f(0) = −f(0) ⇒ f(0) = 0')],
  ['零函数的两种对称性','函数 每个实数都映射到零。','翻折 将右半边绕纵轴翻转，落到左半边。','旋转 再绕原点转半圈仍在原图上，零函数既奇又偶。',a=>{
    const g=plot(a,[-2,2,-1,1])
    g.curve(()=>0,-2,2)
    const arm=a.group(0,g.Y(0),.08,0,'正半轴')
    arm.add(a.rod([0,0,0],[3.61,0,0],.07,gold))
    a.animate(1,t=>arm.rotation.y=t*pi)
    a.animate(2,t=>{arm.rotation.z=t*pi;arm.scale.setScalar(1-.55*Math.sin(pi*t))})
    result(a,'f(−x) = f(x) = −f(x) = 0')
  }],
  ['用函数图象交点解方程','第一条 先画平方函数图象。','第二条 再画自变量加二的直线，找到两个交点。','求解 读出横坐标负一和二，分别代入，两边相等。',intersection(square,x=>x+2,[-2,2.5,0,6.25],[-1,2],'x² = x + 2 ⇒ x = −1, 2')],
  ['相切时只有一个不同的实根','抛物线 观察平方函数。','相切 画纵坐标等于横坐标两倍减一的直线，两图只在一处相接。','重根 方程化简后是一个完全平方等于零，只有一个不同的实根一。',intersection(square,x=>2*x-1,[-1,3,-3,9],[1],'(x − 1)² = 0 ⇒ x = 1')],
  ['两条曲线不相交时的解集','上方 平方加一的图象最低点也在横轴上方。','下方 另一条曲线是平方的相反数，最高只能到零。','无解 两条图象没有公共点，原方程没有实数解。',intersection(x=>x*x+1,x=>-x*x,[-2,2,-4,5],[],'x² + 1 = −x²    ∅')],
  ['看图象高低解二次不等式','蓝线 蓝色曲线是四减去自变量的平方。','交点 它与横轴交于负二和二。','判别 蓝线高于横轴的部分在两根之间，严格大于零不能取两个端点。',intersection(x=>4-x*x,()=>0,[-3,3,-5,4],[-2,2],'4 − x² > 0 ⇒ −2 < x < 2',true)],
  ['绝对值不等式的两个外侧区间','折线 绝对值函数的两支都向上延伸。','比较 画高度为二的水平线，找到交点。','选取 折线高于水平线时，输入小于负二，或者大于二。',intersection(absolute,()=>2,[-4,4,0,4],[-2,2],'|x| > 2 ⇒ x < −2 或 x > 2',true)],
  ['用一次函数估算排水时间','初值 水箱里原有十二升水。','速率 每分钟排掉三升，剩余水量随时间均匀减少。','边界 排了四分钟刚好放空，不能再用这条直线推算负水量。',tank(true)],
  ['两种计费方案的分界点','方案甲 甲方案固定费用二元，使用一小时再加二元。','方案乙 乙方案固定费用五元，每小时另加一元。','比较 三小时都要八元，超过三小时，甲方案的费用更高。',intersection(x=>2+2*x,x=>5+x,[0,6,0,14],[3],'2 + 2x > 5 + x ⇒ x > 3',true)],
  ['苹果售价随存放时间变化','记录 设今天每千克三元，比较未来五天和今天的报价。','假设 假定单价每天上涨一元，柱高表示单价。','限制 第五天单价最高，但只看单价还无法决定销售时间。',orchard('price')],
  ['苹果损耗与可售质量','起点 假设今天能出售的苹果有九千克。','损耗 每天少一千克，柱子代表各天剩余质量。','范围 五天后只剩四千克，原有的九千克不能一直用来算收入。',orchard('weight')],
  ['苹果出售收入的最优日期','模型 用可售质量乘当天单价，比较零到五天的六个整数选择。','计算 收入先增加后减少，第三天六千克，每千克六元。','最大值 第三天收入三十六元最高，配方也能验证这个结果。',orchard('income')],
  ['加入保管成本后重新选日期','新条件 每天还有两元保管成本。','重算 从每天对应的销售收入里减去累计成本。','比较 第二天剩三十一元，第三天剩三十元，最佳日期提前一天。',orchard('cost')],
]

export const zerosB:Entry[]=[
  ['零点是交点的横坐标','图象 画出自变量的平方减四的图象。','交轴 蓝线在两处穿过横轴。','记法 零点写成负二和二两个数，交点则要写成坐标。',intersection(x=>x*x-4,()=>0,[-3,3,-4,5],[-2,2],'f(−2) = f(2) = 0')],
  ['用端点异号确定零点区间','函数 考察三次方减三，图象连续。','符号 代入一得到负二，代入二得到五。','结论 在一和二之间至少有一个零点，再由严格递增可知只有一个。',a=>{
    const g=plot(a,[0,2,-3,5])
    g.curve(x=>cube(x)-3,0,2)
    for(const x of [1,2])g.project(x,cube(x)-3,1,x===1?red:green)
    g.mark(Math.cbrt(3),0,2)
    result(a,'f(1) < 0 < f(2)     1 < ∛3 < 2')
  }],
  ['两端同号也可能有根','判断 区间从负二到二，两端的函数值都是三。','经过 图象先降到横轴下方，再升回来。','反例 虽然两端同号，中间仍有两个不同零点。',intersection(x=>x*x-1,()=>0,[-2,2,-1,3],[-1,1],'f(−2) = f(2) = 3    f(±1) = 0')],
  ['二分法估计三的平方根','试算 从一到二，取中点一点五，平方小于三，保留右半段。','再分 新中点一点七五的平方大于三，保留左半段。','缩小 再试一点六二五，平方小于三，根在一点六二五和一点七五之间。',bisection(x=>x*x-3,1,2,'1.625 < √3 < 1.75')],
  ['二分法的次数与区间长度','开始 初始区间长为一，每次保留一半。','缩短 三次后长度是八分之一，再分四次。','精度 七次后长度是一百二十八分之一，已经小于百分之一。',a=>{
    for(const i of range(8)){
      const y=1.78-i*.42,w=7.53/2**i,s=i===0?0:i<4?1:2
      const bar=a.box(-3.88+w/2,y,0,w,.23,.24,[sky,gold,green][s],s,'第 '+i+' 次后的区间长度')
      a.animate(s,t=>{bar.scale.x=t;bar.position.x=-3.88+t*w/2})
      if(i>0)a.label('1/'+2**i,[Math.max(.92,w-2.95),y],s,.34)
    }
    result(a,'1/2⁷ = 1/128 < 0.01')
  }],
]

// A 版第三章探究与发现。两支曲线分开采样，不能跨越 x=0 连线。
const sum=(x:number)=>x+1/x
const frame:Window=[-5,5,-5.4,5.4]
function branches(a:Stage){
  const g=plot(a,frame)
  g.curve(sum,.2,5,0,sky,'正半轴上的一支')
  g.curve(sum,-5,-.2,0,green,'负半轴上的一支')
  return g
}
function heights(h:number):{steps:[string,string,string],demo:LessonScene}{
  const d=h*h-4
  const roots=d<0?[]:d===0?[h/2]:[(h-Math.sqrt(d))/2,(h+Math.sqrt(d))/2]
  return {
    steps:[
      '水平线的高度取'+h+'，观察它与倒数和函数的两支曲线。',
      '函数值等于这个高度时，两边乘以非零的自变量，得到二次方程。判别式是高度的平方减四。',
      d>0?'判别式为正，有两个交点，横坐标互为倒数。':d===0?'判别式等于零，只有一个交点，对应二次方程的重根。':'判别式为负，水平线与两支曲线都没有交点。',
    ],
    demo:a=>{
      const g=branches(a)
      const line=a.box(0,g.Y(0),.08,7.34,.04,.05,gold,1,'水平线')
      a.animate(1,t=>line.position.y=g.Y((1-t)*4.7+t*h))
      a.label('y = '+round(h),[3.18,g.Y(h)+.24],1,.34,'#ffdf85')
      for(const x of roots)g.mark(x,h,2,red)
      result(a,'Δ = '+round(d)+'      '+roots.length+' 个交点')
    },
  }
}
const initialLine=heights(3)
export const reciprocalSum:Entry[]=[
  ['倒数和函数为什么有两支','定义 自变量和它的倒数相加，零没有倒数。','右侧 从右边靠近零，倒数越来越大，和也越来越大。','左侧 从左边靠近零，函数值越来越小，两支曲线不能跨过纵轴连起来。',a=>{
    const g=plot(a,frame)
    a.ring(g.X(0),g.Y(0),.14,.13,red,0,'不能取零')
    g.curve(sum,.2,5,1)
    g.trace(sum,2,.2)
    g.curve(sum,-5,-.2,2,green)
    g.trace(sum,-2,-.2,2)
    result(a,'y = x + 1/x     x ≠ 0')
  }],
  ['用两段高度相加画倒数和函数','输入 在同一个横坐标上，先看直线的高度。','叠加 把倒数对应的高度叠到它上面，顶端就是两个数的和。','描点 移动横坐标，追踪顶端的轨迹。两段高度不是横着相加的。',a=>{
    const g=plot(a,[0,4.5,0,5])
    g.curve(x=>x,0,4,0,green,'自变量')
    g.curve(inverse,.25,4,1,sky,'倒数')
    const base=a.box(0,0,.1,.1,1,.1,green,0,'自变量的高度')
    const extra=a.box(0,0,.1,.1,1,.1,sky,1,'倒数的高度')
    const tip=a.ball(0,0,.24,.13,gold,1,'相加后的高度')
    a.actions.push((s,t)=>{
      const x=s<2 ? .5 : .5+t*3.5
      const lift=s<2?t*x:x
      base.position.set(g.X(x),g.Y(x/2),.1)
      base.scale.y=g.Y(x)-g.Y(0)
      extra.position.set(g.X(x),g.Y(lift+.5/x),.1)
      extra.scale.y=g.Y(1/x)-g.Y(0)
      tip.position.set(g.X(x),g.Y(lift+1/x),.24)
    })
    g.curve(sum,.25,4,2,gold)
    result(a,'4 + 1/4 = 4.25')
  }],
  ['互为倒数的输入为什么同高','输入 取二分之一，倒数是二，和是二点五。','互换 把二改作输入，倒数换成二分之一，和没有变。','联系 两点在同一条水平线上，原因是交换两个加数不改变和。',a=>{
    const g=plot(a,[0,3.5,0,4.5])
    g.curve(sum,.25,3.5)
    g.project(.5,2.5,0)
    g.mark(.5,2.5,0)
    g.trace(sum,.5,2)
    a.path([g.point(.5,2.5),g.point(2,2.5),g.point(2,0)],green,2,.022,'相同高度')
    a.label('2',[g.X(2),g.Y(0)-.24],2,.36)
    g.mark(2,2.5,2,green)
    result(a,'f(x) = f(1/x)     x ≠ 0')
  }],
  ['倒数和函数的中心对称性','换号 输入二，输出二点五。换成负二，原数和倒数一起变号。','旋转 让点绕原点转半圈，横坐标和纵坐标一起变成相反数。','验证 正半轴的整支曲线都能这样对应到负半轴上，函数是奇函数。',a=>{
    const g=plot(a,frame)
    g.curve(sum,.2,5)
    g.mark(2,2.5,0)
    const arm=a.group(g.X(0),g.Y(0),.18,1,'绕原点转半圈')
    const x=g.X(2)-g.X(0),y=g.Y(2.5)-g.Y(0)
    const rod=a.box(x/2,y/2,0,Math.hypot(x,y),.04,.04,gold)
    rod.rotation.z=Math.atan2(y,x)
    arm.add(rod,a.ball(x,y,0,.12,gold))
    a.animate(1,u=>arm.rotation.z=u*pi)
    g.curve(sum,-5,-.2,2,green)
    result(a,'f(−x) = −f(x)')
  }],
  ['正半轴上为什么先减后增','作差 取两个正数，后一个较大。用后一个函数值减去前一个。','分解 把自变量的差提出，剩下一减去两数乘积的倒数。','符号 两数都不超过一时，差为负。都不小于一时，差为正。所以先减后增。',a=>{
    const g=plot(a,[0,4,0,5.5])
    g.curve(sum,.2,1,0,red,'递减')
    g.trace(sum,.2,1,1,red)
    g.mark(1,2,1)
    g.curve(sum,1,4,2,green,'递增')
    g.trace(sum,1,4,2,green)
    result(a,'f(b) − f(a) = (b − a)(1 − 1/(ab))')
  }],
  ['负半轴上的两个单调区间','左段 从负四移到负一，曲线逐渐上升。','转向 从负一往零的方向走，曲线下降。','边界 负一处的函数值是负二，这是负半轴上的最大值。零不能作为区间里的点。',a=>{
    const g=plot(a,[-4,0,-5.5,0])
    g.curve(sum,-4,-1,0,green)
    g.trace(sum,-4,-1,0)
    g.curve(sum,-1,-.2,1,red)
    g.trace(sum,-1,-.2,1,red)
    g.mark(-1,-2,2)
    g.project(-1,-2,2)
    result(a,'↗ (−∞, −1]     ↘ [−1, 0)')
  }],
  ['倒数和函数的值域为什么有缺口','正支 正数与它的倒数的乘积为一，按基本不等式，它们的和至少为二。','负支 利用奇函数的对称性，负半轴上的函数值不超过负二。','值域 两支曲线连续地向外延伸。负二和二都能取到，它们之间的数却取不到。',a=>{
    const g=branches(a)
    for(const [s,k] of [1,-1].entries()){
      g.mark(k,2*k,s)
      a.path([g.point(k,2*k),g.point(0,2*k),g.point(0,5.4*k)],gold,s,.052,'函数值范围')
      a.label(round(2*k),[g.X(0)-k*.36,g.Y(2*k)],s,.4)
    }
    a.box(0,g.Y(0),.18,.085,g.Y(2)-g.Y(-2),.06,red,2,'取不到的开区间')
    result(a,'(−∞, −2] ∪ [2, +∞)')
  }],
  ['远离原点时曲线靠近哪条直线','对照 先看纵坐标等于横坐标的直线。','间距 曲线上一点和直线上同横坐标的点，高度之差等于这个数的倒数。','趋势 横坐标的绝对值越大，间距越小。但倒数不会等于零，两者没有交点。',a=>{
    const g=plot(a,[0,5.3,0,5.5])
    g.curve(x=>x,0,5,0,green,'直线 y = x')
    g.curve(sum,.2,5,1)
    const gap=a.box(0,0,.15,.08,1,.07,gold,1,'纵向距离')
    const dot=a.ball(0,0,.22,.1,red,1,'曲线上的点')
    a.animate(1,u=>{
      const x=.25+u*4.75
      gap.position.set(g.X(x),g.Y(x+.5/x),.15)
      gap.scale.y=g.Y(sum(x))-g.Y(x)
      dot.position.set(g.X(x),g.Y(sum(x)),.22)
    })
    result(a,'|f(x) − x| = 1/|x|')
  }],
  ['倒数和函数与水平线的交点','高度 '+initialLine.steps[0],'判别式 '+initialLine.steps[1],'交点 '+initialLine.steps[2],initialLine.demo,{
    control:['水平线高度',-4,4,3],calculate:heights,
  }],
  ['用倒数和比较两种矩形的周长','定积 让矩形面积保持为一，宽等于长的倒数。','比较 从长为四的矩形变到正方形，面积不变，周长从八点五减到四。','最小 长和宽的和至少为二，只有长宽相等才取到。周长最小是四。',a=>{
    const shape=a.box(0,.35,0,1,1,.3,green,0,'面积恒为一')
    a.animate(1,u=>{
      const x=4-3*u
      shape.scale.set(x*1.65,1.65/x,1)
    })
    a.label('4 × ¼',[0,1.89],0)
    a.label('1 × 1',[0,-.96],1)
    a.path([[-.825,-.475,.2],[.825,-.475,.2],[.825,1.175,.2],[-.825,1.175,.2],[-.825,-.475,.2]],gold,2,.042,'正方形的周长')
    result(a,'P = 2(x + 1/x) ≥ 4')
  }],
]
