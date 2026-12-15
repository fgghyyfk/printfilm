import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, range, pi } from './stage.ts'
import { plot, result, sweep, bisection } from './functions.ts'

const pow=(x:number)=>2**x
const log=Math.log2
const root=(n:number,y:number,r:number,eq:string):LessonScene=>a=>{
  const bound=n===2?6:10,low=n===2?-1:-bound
  const g=plot(a,[-2,2,low,bound])
  g.curve(x=>x**n,-2,2)
  g.curve(()=>y,-2,2,1,gold,'被开方数')
  if(n===2&&y<0){
    g.trace(x=>x*x,-2,0)
    a.rod(g.point(0,y),g.point(0,0),.055,red,2,'平方不可能为负')
  }else for(const x of n===2?[-r,r]:[r]){
    g.mark(x,y,2,green)
    g.project(x,y,2,green)
  }
  result(a,eq)
}

// 两行刻度分别按指数等距、按实际幂值等距。相同的指数增量会放大成不同的数值增量。
const ladder=(base:number,from:number,to:number,eq:string):LessonScene=>a=>{
  const min=Math.min(0,from,to),max=Math.max(2,from,to),w=7.36/(max-min)
  const x=(i:number)=>-3.68+(i-min)*w
  const y=(i:number)=>-3.68+7.36*base**(i-max)
  a.path([[-4,.93],[4,.93]],cream)
  a.path([[-4,-.79],[4,-.79]],cream,1)
  for(const i of range(max-min+1)){
    const n=min+i
    a.label(String(n),[x(n),1.38],0,.43)
    a.rod([x(n),.83,0],[x(n),1.06,0],.023,cream)
    a.ball(y(n),-.79,.08,.077,sky,1,'幂值 '+base**n)
    if(n===max||n===max-1||n===min)a.label(n<0?'1/'+base**(-n):String(base**n),[y(n),-1.13],1,.38)
  }
  const top=a.ball(x(from),.93,.14,.13,gold,0,'指数')
  const bottom=a.ball(y(from),-.79,.18,.136,green,1,'实际数值')
  a.animate(1,t=>{
    const p=from+t*(to-from)
    top.position.x=x(p);bottom.position.x=y(p)
  })
  a.path([[x(to),.93],[y(to),-.79]],gold,2,.035,'指数和幂值的对应')
  a.label('底数 '+base,[0,2.01],0,.48)
  result(a,eq)
}
const factors=(m:number,n:number,mode:'product'|'divide'|'power',eq:string):LessonScene=>a=>{
  const total=mode==='power'?m*n:mode==='divide'?m:m+n
  const pitch=7.16/total
  for(const i of range(total)){
    const j=mode==='power'?Math.floor(i/m):Number(i>=m)
    const x=(i-(total-1)/2)*pitch
    const b=a.group(x,1.16-.69*j,0,j?1:0,'因数二')
    b.add(a.ball(0,0,0,.33,j%2?green:blue),a.label('2',[0,0,.36],0,.41))
    if(mode==='divide'&&i>=m-n){
      const lower=a.group(x,-.57,0,1,'分母中可约去的因数二')
      lower.add(a.ball(0,0,0,.33,red),a.label('2',[0,0,.36],0,.41))
      a.animate(2,t=>{lower.scale.setScalar(1-t);b.scale.setScalar(1-t)})
      a.path([[x-.35,.26],[x+.35,.26]],cream,1)
    }else a.move(b,2,[x,-.38],.27)
  }
  result(a,eq)
}
const repeat=(factor:number,times:number,eq:string):LessonScene=>a=>{
  const n=factor**times
  for(const i of range(n)){
    const s=i===0?0:i<factor**(times-1)?1:2
    const x=(i%factor-(factor-1)/2)*1.13
    const y=.27+(Math.floor(i/factor)%factor-(factor-1)/2)*.94
    const z=Math.floor(i/(factor*factor))*.78
    const b=a.ball(0,.28,0,.34,[sky,green,gold][s],s,'第 '+(i+1)+' 个')
    a.move(b,s,[x+z*.53,y+z*.32,z],.46)
  }
  result(a,eq)
}
const compareBase=(b:number,d:number,x:number,eq:string):LessonScene=>a=>{
  const lo=Math.min(-1,x),hi=Math.max(1,x)
  const g=plot(a,[lo,hi,0,Math.max(b**lo,d**lo,b**hi,d**hi)])
  for(const [i,base] of [b,d].entries()){
    const f=(z:number)=>base**z,c=i?gold:sky
    g.curve(f,lo,hi,i,c,'底数 '+base)
    g.trace(f,0,x,i,c)
  }
  g.mark(0,1,2,green)
  result(a,eq)
}
const growth=(k:number,count:number,eq:string):LessonScene=>a=>{
  const pitch=7.33/(count+1),max=Math.max(1,k**count)
  for(const i of range(count+1)){
    const x=(i-count/2)*pitch,h=3.02*k**i/max
    const bar=a.box(x,-.97,0,pitch*.68,h,.62,i%2?sky:blue,i===0?0:1,'第 '+i+' 个周期')
    a.animate(1,t=>{
      const f=Math.min(1,Math.max(0,t*count-i+1))
      bar.scale.y=f
      bar.position.y=-.97+h*f/2
    })
    a.label(String(i),[x,-1.24],0,.34)
    if(i>0)a.label('×'+k,[x,-.73+h],2,.36)
  }
  result(a,eq)
}

const level=(b:number,value:number,n:number,eq:string):LessonScene=>a=>{
  const lo=Math.min(-1,n),hi=Math.max(1,n)
  const g=plot(a,[lo,hi,0,Math.max(b**hi,b**lo)])
  const f=(x:number)=>b**x
  g.curve(f,lo,hi)
  const end=g.point(n,value)
  const ball=a.ball(g.X(n===0?lo:0),g.Y(value),.13,.121,gold,0,'给定的幂值')
  a.move(ball,1,[end[0],end[1],.13])
  g.project(n,value,2)
  if(n===0)g.mark(0,1,2,green)
  result(a,eq)
}
const logAxis=(m:number,n:number,eq:string):LessonScene=>a=>{
  const unit=1.24,x=(p:number)=>-3.72+p*unit
  a.path([[x(0),0],[x(6),0]],cream)
  for(const i of range(7)){
    a.rod([x(i),-.1,0],[x(i),.1,0],.031,cream)
    a.label(String(2**i),[x(i),-.41],0,.4)
    a.label(String(i),[x(i),1.51],1,.4)
  }
  const span=(l:number,d:number,y:number,s:number,c:number)=>{
    const bar=a.box(x(l),y,0,Math.abs(d)*unit,.23,.15,c,s,'指数变化 '+d)
    a.animate(s,t=>{bar.scale.x=t;bar.position.x=x(l+d*t/2)})
    a.move(a.ball(x(l),y,.14,.12,c,s,'移动 '+d+' 格'),s,[x(l+d),y,.14])
  }
  span(0,m,.43,0,sky)
  span(m,n,.91,1,gold)
  a.ring(x(m+n),-.41,0,.36,green,2,'最终真数',.03)
  result(a,eq)
}
const logGraph=(b:number,l:number,r:number,eq:string):LessonScene=>a=>{
  const f=(x:number)=>Math.log(x)/Math.log(b)
  const g=plot(a,[0,r,Math.min(f(l),f(r)),Math.max(f(l),f(r))])
  g.curve(f,l,r)
  g.trace(f,l,r)
  g.mark(1,0,2,green)
  g.project(1,0,2)
  result(a,eq)
}

export const exponents:Entry[]=[
  ['奇次方根与负数','立方 横坐标取负数时，三次方也为负。','求根 画出高度为负八的水平线，只交曲线一次。','结果 交点横坐标是负二，负八的立方根就是负二。',root(3,-8,-2,'∛(−8) = −2')],
  ['正数的偶次方根有两个','平方 先画平方函数。','求根 让纵坐标等于四，找两处交点。','区别 四有正负二两个平方根，根号四单独表示正二。',root(2,4,2,'x² = 4 ⇒ x = ±2    √4 = 2')],
  ['负数没有实数平方根','最低点 实数的平方至少是零。','寻找 把水平线放在负一的位置，它低于整条抛物线。','结论 没有交点，在实数范围内找不到负一的平方根。',root(2,-1,0,'x² = −1    ∅')],
  ['正分数指数幂先开方再乘方','底数 八是二的三次方。','开方 求八的三分之二次幂，先开立方得到二，再平方。','结果 指数从三变成二，最后得到四。',ladder(2,3,2,'8²ᐟ³ = (∛8)² = 4')],
  ['负分数指数幂与倒数','正幂 四的二分之一次幂等于二。','变号 在指数轴上从一移到负一，观察底数二的幂值。','倒数 所以四的负二分之一次幂是二分之一。',ladder(2,1,-1,'4⁻¹ᐟ² = 1/√4 = 1/2')],
  ['同底数幂相乘','第一组 二的三次方有三个因数二。','第二组 再乘二的二次方，又添两个因数二。','合并 同底数幂相乘，底数不变，指数相加。',factors(3,2,'product','2³ × 2² = 2⁵ = 32')],
  ['同底数幂相除','分子 二的五次方有五个因数二。','约分 分母有三个因数二，上下配对。','结果 约去三对还剩两个因数二，同底数幂相除时指数相减。',factors(5,3,'divide','2⁵ ÷ 2³ = 2² = 4')],
  ['幂的乘方要把指数相乘','一组 先看二的平方，这里有两个因数二。','三组 再取三次方，就有三组相同的乘积。','展开 一共六个因数二，两个指数相乘得到六。',factors(2,3,'power','(2²)³ = 2⁶ = 64')],
  ['零指数幂为什么等于一','前提 底数取非零的三。','回退 指数每减少一，原来的数就除以三。','到零 从九回到三，再回到一，得到三的零次方等于一。',ladder(3,2,0,'3⁰ = 3² ÷ 3² = 1')],
  ['用有理数夹逼无理指数幂','定位 根号二在一点四和一点五之间。','缩小 再把范围缩到一点四一和一点四二之间，观察相应幂值。','逼近 继续缩小指数区间，对应的幂值趋向同一个数，约为二点六六五。',a=>{
    const lo=1.4,hi=1.5
    const X=(x:number)=>-3.61+7.22*(x-lo)/(hi-lo)
    const Y=(x:number)=>-3.61+7.22*(pow(x)-pow(lo))/(pow(hi)-pow(lo))
    for(const [i,fn] of [X,Y].entries()){
      const y=i?-.53:1.04
      a.path([[-3.81,y],[3.81,y]],cream)
      a.label(i?'2ˣ':'x',[-4.15,y],0,.49)
      for(const d of [-1,1]){
        const start=d<0?lo:hi,next=d<0?1.41:1.42
        const b=a.ball(fn(start),y,0,.119,d<0?sky:green,0,'边界')
        a.actions.push((s,t)=>{
          const x=s===0?start:s===1?start+(next-start)*t:next+(Math.SQRT2-next)*t
          b.position.x=fn(x)
        })
        a.label(String(i?pow(start).toFixed(3):start),[fn(start),y+.38],0,.39)
      }
    }
    result(a,'2¹·⁴¹ < 2^√2 < 2¹·⁴²')
  }],
  ['指数函数中变化的是指数','初始 从一个光球开始，每轮数量翻一倍。','倍增 经过一轮变成两个。','模型 经过两轮变成四个，轮数在指数位置。',repeat(2,2,'y = 2ˣ    2² = 4')],
  ['指数函数的底数限制','观察 比较底数为二和三的两条曲线。','条件 底数要大于零，才能对任意实数指数求值。','排除 两条曲线都过零和一组成的点，若底数是一就恒等于一，不属于这里定义的指数函数。',compareBase(2,3,2,'y = aˣ    a > 0 且 a ≠ 1')],
  ['底数大于一时的单调性','底数 底数取二，观察输入从负二到二的图象。','递增 横坐标每增加一，函数值变成原来的两倍。','性质 实数范围内函数严格递增，函数值始终为正。',sweep(pow,[-2,2,0,4],-2,2,'y = 2ˣ    2² = 4'),{
    control:['底数',2,6,2],calculate:n=>({
      demo:sweep(x=>n**x,[-2,2,0,n*n],-2,2,'y = '+n+'ˣ    '+n+'² = '+n*n),
      steps:['底数改为'+n+'，从负二到二观察图象。','输入每增加一，函数值变成原来的'+n+'倍。','函数始终递增，输入二时，结果为'+n*n+'。'],
    }),
  }],
  ['底数在零与一之间的单调性','底数 取二分之一，观察函数图象。','递减 输入每增加一，函数值就变为原来的一半。','靠近 图象向右逐渐贴近横轴，但函数值不会等于零。',sweep(x=>.5**x,[-2,3,0,4],-2,3,'y = (1/2)ˣ    y > 0'),{
    control:['底数的分母',2,5,2],calculate:n=>({
      demo:sweep(x=>(1/n)**x,[-2,3,0,n*n],-2,3,'y = (1/'+n+')ˣ    y > 0'),
      steps:['底数取'+n+'分之一。','输入每增加一，结果就缩小到原来的'+n+'分之一。','函数一直递减，输入三时结果为'+n**3+'分之一，仍然大于零。'],
    }),
  }],
  ['负指数下比较不同底数的幂','比较 用同一个负指数，分别代入底数二和三。','左移 从纵轴向左移到负一，观察两条曲线的相对高度。','反向 二分之一大于三分之一，指数为负时底数越大，幂值越小。',compareBase(2,3,-1,'2⁻¹ > 3⁻¹')],
  ['用半衰期模型计算剩余比例','起点 把最初的数量看作一。','衰减 每过一个相同的周期，剩下当时的一半。','累积 四个周期后只剩起初的十六分之一，减少的量每次都不同。',growth(.5,4,'(1/2)⁴ = 1/16'),{
    control:['周期数',1,6,4],calculate:n=>({
      demo:growth(.5,n,'(1/2)^'+n+' = 1/'+2**n),
      steps:['初始总量记作一。','每过一个周期，剩余量就减半。','经过'+n+'个周期后，只剩原来的'+2**n+'分之一。'],
    }),
  }],
  ['用对数回答要乘几次','已知 底数为二，目标是八。','反查 从高度八水平移到指数函数图象。','读数 对应的指数为三，所以二为底八的对数等于三。',level(2,8,3,'2³ = 8 ⇔ log₂8 = 3')],
  ['小于一的真数也可以取对数','给定 以二为底，真数是四分之一。','反查 找到指数函数上高度为四分之一的点。','指数 二的负二次方等于四分之一，所以对数是负二。',level(2,.25,-2,'log₂(1/4) = −2')],
  ['为什么一的对数总是零','条件 底数取三，目标值是一。','交点 图象与高度为一的水平线交在纵轴上。','推广 合法底数的零次幂都等于一，所以一的对数为零。',level(3,1,0,'log₃1 = 0')],
  ['对数的真数必须为正','范围 从指数函数的左侧向右观察。','高度 无论指数是负数、零还是正数，幂值都在横轴上方。','反推 零和负数都不能作实数对数的真数。',sweep(x=>3**x,[-3,1,0,3],-3,1,'3ˣ > 0 ⇒ log₃u 要求 u > 0')],
  ['积的对数等于对数的和','刻度 下方每向右走一格，真数都乘二，从一走两格到四。','相乘 接着乘八，继续走三格，到三十二。','相加 一共走五格，积的对数等于两个正因数的对数之和。',logAxis(2,3,'log₂(4 × 8) = 2 + 3 = 5')],
  ['商的对数等于对数的差','被除数 从一向右移动五格，到达三十二。','除法 除以四相当于向左退两格。','相减 停在八的位置，对数是五减二，也就是三。',logAxis(5,-2,'log₂(32 ÷ 4) = 5 − 2 = 3')],
  ['幂的对数可以提出指数','因数 八对应三格。','平方 八的平方是八乘八，再向右走三格。','倍数 六十四的对数等于八的对数的两倍。',logAxis(3,3,'log₂(8²) = 2log₂8 = 6')],
  ['换底公式中的分子和分母','新底 在以二为底的对数刻度上，四对应两格。','测量 六十四对应六格，用两格作为一个新单位。','相除 六格中有三个新单位，以四为底六十四的对数就是三。',logAxis(2,4,'log₄64 = log₂64 ÷ log₂4 = 3')],
  ['常用对数以十为底','记法 常用对数省略底数十。','找指数 一百是十的二次方。','结论 一百的常用对数等于二。',level(10,100,2,'lg 100 = log₁₀100 = 2')],
  ['自然对数的底数','底数 自然对数的底数是自然常数，约为二点七一八。','查找 底数的一次方等于它本身。','记法 因此自然常数的自然对数等于一。',level(Math.E,Math.E,1,'ln e = 1')],
  ['对数函数是指数函数的反函数','点对 二的三次方是八，指数图象上有点三和八。','交换 交换每个点的横纵坐标，图象沿斜线对折。','互逆 新图象上的点八和三说明，以二为底八的对数是三。',a=>{
    const p=(x:number)=>.39*x-1.37,q=(y:number)=>.39*y-1.1
    a.path([[p(0),q(8.6)],[p(0),q(0)],[p(8.6),q(0)]],cream)
    a.path([[p(0),q(0)],[p(8),q(8)]],green,1,.023,'直线 y = x')
    const dots=a.group(p(0),q(0),0,1,'沿对角线翻转')
    const axis=new a.T.Vector3(1,1,0).normalize()
    for(const i of range(65)){
      const x=3*i/64
      dots.add(a.ball(.39*x,.39*pow(x),0,.048,gold))
    }
    a.path(range(65).map(i=>[p(3*i/64),q(pow(3*i/64))]),sky,0,.049,'指数函数')
    a.animate(1,t=>dots.quaternion.setFromAxisAngle(axis,t*pi))
    a.label('(3, 8)',[p(3)-.68,q(8)],0,.45)
    a.label('(8, 3)',[p(8)+.76,q(3)],2,.45)
    result(a,'2³ = 8 ⇔ log₂8 = 3')
  }],
  ['底数大于一的对数图象','正半轴 以二为底，只有正数可以输入。','移动 从四分之一走到四，函数值从负二增加到二。','定点 图象经过一和零组成的点，真数大于一时对数为正。',logGraph(2,.25,4,'y = log₂x    x > 0')],
  ['底数小于一的对数图象','条件 底数是二分之一。','反向 真数从四分之一增到四，对数从二降到负二。','定点 图象同样通过横坐标为一的零点，但始终递减。',logGraph(.5,.25,4,'y = log₀.₅x    x > 0')],
  ['对数函数比较大小要看底数','起点 取三为底，比较真数三与九。','单调 真数变大，函数值由一增到二。','依据 底数大于一，比较同底对数时可以直接比较真数。',sweep(x=>Math.log(x)/Math.log(3),[0,9,0,2],3,9,'log₃3 < log₃9')],
  ['用同一坐标系比较增长速度','起初 在一到六之间，先观察蓝色平方函数和黄色指数函数。','超过 在四处再次相等，之后指数函数逐渐超过平方函数。','比较 当输入六时，指数函数值为六十四，平方是三十六，对数还不到三。',a=>{
    const g=plot(a,[0,6,0,64])
    for(const [i,f] of [((x:number)=>x*x),pow,log].entries()){
      const c=[sky,gold,green][i]
      g.curve(f,1,6,i===2?2:0,c,['平方函数','指数函数','以二为底的对数函数'][i])
      g.trace(f,1,6,i===2?2:1,c)
    }
    g.mark(4,16,1,red)
    result(a,'log₂6 < 6² < 2⁶')
  }],
  ['指数方程的解与函数零点','移项 将二的自变量次幂等于三，改写为左边减三等于零。','观察 函数图象连续且严格递增，穿过横轴一次。','定位 零点介于一与二之间，准确值是以二为底三的对数。',a=>{
    const g=plot(a,[0,2,-2,1])
    g.curve(x=>pow(x)-3,0,2)
    g.trace(x=>pow(x)-3,0,log(3))
    g.mark(log(3),0,2,green)
    result(a,'2ˣ − 3 = 0 ⇒ x = log₂3')
  }],
  ['零点存在定理需要连续性','异号 考察倒数函数，负一与一处的函数值异号。','断开 两支图象在零的两边分开，零处没有定义。','条件 闭区间上连续且两端异号才可以用这个定理，倒数函数没有零点。',a=>{
    const g=plot(a,[-1.2,1.2,-4,4])
    for(const [i,[l,r]] of [[-1,-.25],[1,.25]].entries()){
      g.mark(l,1/l,0,i?sky:gold)
      g.curve(x=>1/x,Math.min(l,r),Math.max(l,r),1,i?sky:gold)
      g.trace(x=>1/x,l,r,1)
    }
    a.ring(0,g.Y(0),.13,.162,red,2,'函数在零处没有定义')
    result(a,'f(x) = 1/x    x ≠ 0')
  }],
  ['零点存在不等于零点唯一','条件 观察连续的三次函数，左端在横轴下，右端在横轴上。','经过 从左走到右，图象三次穿过横轴。','结论 两端异号只能保证至少有一个零点，这里有负一、零和一三个。',a=>{
    const f=(x:number)=>x*x*x-x
    const g=plot(a,[-1.35,1.35,-1.2,1.2])
    g.curve(f,-1.35,1.35)
    g.trace(f,-1.35,1.35)
    for(const x of [-1,0,1])g.mark(x,0,2,green)
    result(a,'x³ − x = x(x − 1)(x + 1)')
  }],
  ['二分法逐次逼近根号二','中点 平方减二在一和二处异号，试一点五得正值，保留左半。','再分 一点二五代入为负，保留从一点二五到一点五的区间。','继续 一点三七五代入仍为负，根在一点三七五与一点五之间。',bisection(x=>x*x-2,1,2,'1.375 < √2 < 1.5')],
  ['用二分法求指数方程的近似解','初值 要让二的自变量次幂等于三，在一和二之间取中点一点五，幂值小于三。','比较 一点七五代入幂值大于三，向左缩小区间。','第三次 一点六二五代入仍大于三，根在一点五和一点六二五之间。',bisection(x=>pow(x)-3,1,2,'1.5 < log₂3 < 1.625')],
  ['相同比例增长如何累积','模型 一株植物每周高度变成上周的一点五倍，暂时假定比例不变。','推算 第二周是最初的二点二五倍，第四周已超过五倍。','检验 这只是假设下的短期估计，延长时间要再用观测值检查。',growth(1.5,4,'h(t) = h₀ × 1.5ᵗ')],
  ['从倍增数据反推经过的周期','观察 某个图案从一颗珠子开始，每轮把每颗换成三颗。','经过 一轮后三颗，两轮后九颗。','逆推 现在有二十七颗，以三为底取对数，可知经过三轮。',repeat(3,3,'log₃27 = 3')],
  ['分辨固定增量和固定倍率','观察 三次测量值依次是二、四、八。','检验 两次增加的数量不同，但后一个数与前一个数之比都是二。','预测 如果倍率保持不变，下一次是十六，再用实测数据验证预测。',a=>{
    const heights=[2,4,8,16]
    heights.forEach((n,i)=>{
      const x=(i-1.5)*1.97,h=n*.17
      const s=i===3?2:0
      const b=a.box(x,-1,0,1.03,h,.72,s?gold:sky,s,'数值 '+n)
      a.animate(s,t=>{b.scale.y=t;b.position.y=-1+h*t/2})
      a.label(String(n),[x,-.74+h],s,.49)
      if(i)a.label('×2',[x-.98,.2],i===3?2:1,.42)
    })
    result(a,'4/2 = 8/4 = 16/8')
  }],
  ['用实测误差检查指数模型','预测 模型给出第四次测量值十六，先看蓝色柱。','复测 实际测得十四，黄色柱比预测低。','误差 预测减去实测为二，要记录偏差并重新判断倍率是否稳定。',a=>{
    for(const [i,n] of [16,14].entries()){
      const x=i?1.43:-1.43,h=n*.18
      const bar=a.box(x,-1.16,0,1.63,h,.83,i?gold:blue,i,i?'实际':'预测')
      a.animate(i,t=>{bar.position.y=-1.16+h*t/2;bar.scale.y=t})
      a.label(String(n),[x,-.88+h],i,.48)
    }
    a.path([[-.52,1.72],[.07,1.72],[.07,1.36],[.54,1.36]],red,2,.047,'误差为二')
    result(a,'16 − 14 = 2')
  }],
]
