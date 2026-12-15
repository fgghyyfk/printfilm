import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,pi } from './stage.ts'

function mirror(a:Stage,n:number,odd:boolean){
  const g=plot(a,[-3,3,-5,5])
  const f=(x:number)=>odd?x**3/4:x*x/2
  const x=n/2,y=f(x)
  const v=g.X(x)-g.X(0),w=g.Y(y)-g.Y(0)
  g.curve(f,0,2.678)
  g.mark(x,y,0)
  const p=a.ball(g.X(x),g.Y(y),.226,.139,gold,1,'对应点')
  a.animate(1,t=>{
    const theta=pi*t
    p.position.set(g.X(0)+v*Math.cos(theta)-(odd?w*Math.sin(theta):0),g.Y(0)+(odd?w*Math.cos(theta)+v*Math.sin(theta):w),odd?.226:.226+v*Math.sin(theta))
  })
  g.curve(f,-2.678,0,2,green)
  g.mark(-x,f(-x),2,cream)
  a.rod(g.point(x,y),g.point(-x,f(-x)),.028,cream,2,'连结两个对应点')
  result(a,odd?'关于原点对称 · f(−x) = −f(x)':'关于纵轴对称 · f(−x) = f(x)')
}
function combine(a:Stage,op:number){
  const f=(x:number)=>x+1
  const g=plot(a,[-3,3,-6,6])
  const h=(x:number)=>[f(x)+f(-x),f(x)-f(-x),f(x)*f(-x),x*x*x/3][op]
  const r=[2.75,2.75,2.61,2.57][op]
  g.curve(op===3?x=>x*x/3:f,-r,r,0,sky,'第一个函数')
  g.curve(op===3?x=>x:x=>f(-x),-r,r,1,gold,'第二个函数')
  g.curve(h,-r,r,2,green,'合成后的图象')
  for(const d of [-1,1])g.trace(h,0,2*d,2,green)
  result(a,['f(x) + f(−x) = 2，偶','f(x) − f(−x) = 2x，奇','f(x)f(−x) = 1 − x²，偶','(x²/3) · x = x³/3，奇'][op])
}
function shifted(a:Stage,h:number,central:boolean){
  const g=plot(a,central?[-1,7,-4,6]:[-6,2,-1,12])
  const x=central?3:-2
  const f=(v:number)=>central?(v-3)**3/6+1:(v+2)**2+2
  g.curve(f,x-3.1,x+3.1)
  const d=h/2
  g.mark(x-d,f(x-d),0)
  g.mark(x+d,f(x+d),1)
  a.rod(g.point(x-d,f(x-d)),g.point(x+d,f(x+d)),.036,gold,1,'成对的点')
  if(central)a.ring(g.X(x),g.Y(1),.225,.231,cream,2,'线段中点')
  else a.rod(g.point(-2,-1),g.point(-2,12),.037,green,2,'对称轴')
  result(a,central?'f(3 − h) + f(3 + h) = 2':'f(−2 ± h) = h² + 2 = '+f(x+d))
}
export const symmetryLabB:Entry[]=[
  adjust('偶函数 · 绕纵轴翻转点的轨迹',['正横坐标的两倍',1,5,4],['右侧','翻转','对应'],n=>({steps:['看二分之一倍平方函数，取横坐标'+n/2+'。','绕纵轴翻转半圈，横坐标变为负'+n/2+'，高度不变。','输入变成相反数时，平方值不变，图象关于纵轴对称。'],demo:a=>mirror(a,n,false)})),
  adjust('奇函数 · 绕原点旋转半圈',['正横坐标的两倍',1,5,3],['正侧','旋转','补全'],n=>({steps:['取四分之一倍立方函数上横坐标为'+n/2+'的点。','绕原点转半圈，横纵坐标都变为原来的相反数。','对应点仍在图象上。两侧从左到右都是递增的。'],demo:a=>mirror(a,n,true)})),
  ['判断奇偶性的第一步 · 先看定义域','局部 平方函数只保留负一到二这一段。','配对 横坐标二在定义域里，负二却不在。','结论 输入不能全部成对，所以限定后的函数既不奇也不偶。',a=>{
    const g=plot(a,[-3,3,-1,5])
    g.curve(x=>x*x,-1,2)
    g.mark(2,4,0)
    a.move(a.ball(g.X(2),g.Y(4),.229,.131,gold,1,'寻找对应点'),1,[g.X(-2),g.Y(4)])
    g.mark(-2,4,2,red,true)
    segment(a,g.X(-1),g.X(2),-1.462,2,sky,'定义域')
    result(a,'[−1, 2] 不关于原点对称')
  }],
  ['定义域对称就一定有奇偶性吗','输入 整条实数轴关于原点对称。','检查 把一和负一分别代入未知数加二，得到三和一。','反例 两个值既不相等也不互为相反数，定义域对称只是必要条件。',a=>{
    const g=plot(a,[-3,3,-1,5])
    g.curve(x=>x+2,-3,3)
    for(const v of [-1,1]){g.mark(v,v+2,1);g.project(v,v+2,1)}
    a.rod(g.point(-1,1),g.point(-1,3),.06,red,2,'高度不同')
    result(a,'f(1) = 3，f(−1) = 1')
  }],
  ['平方倒数 · 用右边的图象补左边','限制 分母为平方，所以零必须排除，定义域关于原点对称。','正半轴 右边随着自变量增大，平方倒数逐渐变小。','负半轴 这是偶函数，关于纵轴对称，左边从左到右递增。',a=>{
    const g=plot(a,[-4,4,-1,5])
    const f=(x:number)=>1/(x*x)
    g.mark(0,0,0,red,true)
    for(const d of [1,-1]){
      const s=d>0?1:2
      g.curve(f,.45*d,4*d,s,d>0?sky:green)
      g.trace(f,d>0?.45:-4,d>0?4:-.45,s)
    }
    result(a,'y = 1/x²    值域 (0, +∞)')
  }],
  adjust('对称轴不在原点 · 在负二两侧等距取点',['距离的两倍',1,6,4],['左点','右点','恒等'],n=>({steps:['对二次式配方，得到未知数加二的平方再加二。','在负二左右各移动'+n/2+'，两点的函数值都是'+(n*n/4+2)+'。','用任意距离代入也成立，所以图象关于横坐标负二这条直线对称。'],demo:a=>shifted(a,n,false)})),
  adjust('中心对称 · 两个函数值的和为什么是常数',['偏移量的两倍',1,6,3],['取点','求和','中点'],n=>({steps:['沿横轴离三左右各'+n/2+'取一点。','把两点的函数值相加，立方项抵消，结果为二。','对应线段的中点恒为三、一，所以图象关于这个点中心对称。'],demo:a=>shifted(a,n,true)})),
  ['镜像函数相加 · 保留偶对称部分','原式 取输出为输入加一的函数。','镜像 将输入换成它的相反数。','求和 两个输出相加，总是二。一般地，换号只交换两个加数，所以和是偶函数。',a=>combine(a,0)],
  ['镜像函数相减 · 为什么得到奇函数','原式 从输入加一开始。','交换 把输入换成相反数，得到一减输入。','作差 原式减镜像得到两倍输入。一般地，交换被减数和减数会使结果变号。',a=>combine(a,1)],
  ['镜像函数相乘 · 两因数交换位置','初始 两个因数分别取一加输入和一减输入。','配对 自变量变号时，两个因数互换。','相乘 乘积与顺序无关，得到一减输入的平方，图象关于纵轴对称。',a=>combine(a,2)],
  ['一个偶函数和一个奇函数相乘','偶性 三分之一倍平方函数在输入变号时不变。','奇性 输出等于输入的函数在输入变号时变号。','乘积 两者相乘，得到三分之一倍立方函数，乘积是奇函数。',a=>combine(a,3)],
  ['已知奇函数右侧的最值 · 左侧怎样换','右侧 在一到六上递增，最小值四，最大值十。','对称 按原点对称补出负六到负一这一段。','对调 左侧最小值负十，最大值负四，仍是递增的。',a=>{
    const g=plot(a,[-7,7,-12,12])
    const f=(x:number)=>1.2*x+Math.sign(x)*2.8
    g.curve(f,1,6,0,sky,'右侧的一种示意')
    g.curve(f,-6,-1,1,green)
    for(const x of [1,6])a.move(a.ball(g.X(x),g.Y(f(x)),.213,.152,gold,1,'对应点'),1,g.point(-x,f(-x)))
    g.project(-1,-4,2);g.project(-6,-10,2)
    result(a,'x ∈ [−6, −1]，−10 ≤ f(x) ≤ −4')
  }],
]
