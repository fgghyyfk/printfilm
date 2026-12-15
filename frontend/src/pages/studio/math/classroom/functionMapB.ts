import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

const topics=['概念','表示','单调','奇偶','零点','方程与不等式']
const hints=['定义域为全体实数，一个输入确定一个高度。','把负一、零、一代入，分别得到零、负一、零，表格与曲线相符。','单调区间不一定按零点划分。这里要看顶点，零的左侧递减，右侧递增。','左右等距的两点高度相同，关于纵轴对称。','在负一和一处高度为零，恰有两个零点。','负一到一之间的开区间里，曲线在横轴下方，函数值小于零。']

function wheel(a:Stage,choice:number){
  const hub=a.group(-2.15,.38,0,0,'函数的六个分支')
  const at=(i:number)=>-i*pi/3
  for(const i of range(6)){
    const u=at(i),x=1.42*Math.cos(u),y=1.42*Math.sin(u)
    const c=i===choice?gold:sky
    hub.add(a.rod([0,0,0],[x,y,0],.037,c),a.ball(x,y,0,.18,c))
    hub.add(a.label(String(i+1),[x,y,.26],0,.258))
  }
  hub.add(a.ball(0,0,0,.37,green))
  a.animate(0,t=>{hub.rotation.z=(choice+.46*(t-1))*pi/3})
  a.rod([-.51,.38,0],[.01,.38,0],.041,gold,1,'进入所选分支')
  const p=(x:number)=>[2.09+.95*x,-.16+.56*(x*x-1),.08]
  a.rod([.19,-.16,0],[4.01,-.16,0],.023,cream,1,'横轴')
  a.rod([2.09,-1.26,0],[2.09,1.98,0],.023,cream,1,'纵轴')
  a.path(range(81).map(i=>p(-1.96+3.92*i/80)),sky,1,.042,'平方减一')
  if(choice===0){
    const dot=a.ball(0,0,.19,.119,gold,2,'输入对应唯一高度')
    a.animate(2,t=>dot.position.fromArray(p(-1.65+3.3*t)))
  }else if(choice===1){
    for(const x of [-1,0,1])a.move(a.ball(p(x)[0],1.86,.17,.112,gold,2,'代入 '+x),2,p(x))
  }else if(choice===2){
    for(const d of [-1,1])a.path(range(41).map(i=>p(d*i*.049)),d<0?red:green,2,.066,d<0?'递减':'递增')
  }else if(choice===3){
    a.rod(p(-1.6),p(1.6),.044,gold,2,'等高')
    for(const d of [-1,1])a.ball(p(1.6*d)[0],p(1.6*d)[1],.16,.14,gold,2,'对称点')
  }else if(choice===4){
    for(const x of [-1,1])a.ring(p(x)[0],-.16,.2,.195,gold,2,'零点 '+x)
  }else interval(a,p(-1)[0],p(1)[0],-.16,false,false,2,gold)
  result(a,'第 '+(choice+1)+' 支 · '+topics[choice]+'    y = x² − 1')
}

function correspondence(a:Stage,input:number,mode:'missing'|'double'|'share'){
  const y=(n:number)=>1.9-n*.89
  for(const i of [1,2,3,4]){
    for(const d of [-1,1]){
      const x=d*2.83
      a.ball(x,y(i),.11,.223,d<0?sky:green,0,d<0?'输入 '+i:'候选输出 '+i)
      a.label(String(i),[x+d*.55,y(i)],0,.36)
    }
    const j=mode==='share'?(i===input||i===input+1?2:i===2?3:i):i
    if(i===input&&mode==='missing')continue
    a.rod([-2.58,y(i),0],[2.58,y(j),0],.026,cream,1,'已有对应')
    a.move(a.ball(-2.58,y(i),.16,.092,gold,1,'查找像'),1,[2.58,y(j),.16])
  }
  if(mode==='double'){
    const other=input===4?1:input+1
    a.rod([-2.59,y(input),.14],[2.59,y(other),.14],.048,red,2,'多出的对应')
    a.ring(2.83,y(other),.32,.29,red,2,'第二个结果')
  }
  if(mode==='share')a.ring(2.83,y(2),.32,.32,gold,2,'多个输入共用一个输出')
  else a.ring(-2.83,y(input),.32,.32,red,2,mode==='missing'?'没有输出':'不唯一')
}

export const functionMapB:Entry[]=[
  adjust('函数知识轮 · 从同一幅图走到六个分支',['选择分支',1,6,5],['选支','同图','联系'],n=>({
    steps:['转到第'+n+'个分支，讨论函数的'+topics[n-1]+'。','用横坐标平方减一作例子。查看右边的抛物线，顶点在纵轴上，高度是负一。',hints[n-1]],
    demo:a=>wheel(a,n-1)
  })),
  adjust('限定输入会改变哪些图象信息',['允许的最大绝对值',1,4,3],['原式','截取','投影'],n=>({
    steps:['先画平方函数，再把允许的输入限制在以零为中心的闭区间内。','保留从负'+n+'到正'+n+'的曲线，端点高度都是'+n*n+'。','把保留部分投到纵轴上。最小值仍是零，最大值是'+n*n+'。同一个公式配上不同定义域会得到不同函数。'],
    demo:a=>{
      const g=plot(a,[-4.5,4.5,-1,18]),f=(x:number)=>x*x
      g.curve(f,-4,4,0,cream,'原曲线的一部分')
      g.curve(f,-n,n,1,sky,'截取后的曲线')
      for(const d of [-1,1])a.move(a.ball(g.X(d*n),g.Y(n*n),.25,.138,gold,1,'端点投影'),2,[g.X(0),g.Y(n*n),.25])
      a.rod(g.point(0,0),g.point(0,n*n),.06,green,2,'值域')
      result(a,'[−'+n+', '+n+'] → [0, '+n*n+']')
    }
  })),
  adjust('表格能画出唯一的连续曲线吗',['拱起高度',1,4,2],['表格','连线','反例'],n=>({
    steps:['三个输入负二、零、二，表格给出的高度都是一。','连成水平直线，符合三个记录。','每段中间再拱起'+n+'，也能保持三个点不动。两条不同的连续曲线说明表格只确定了已列出的值。'],
    demo:a=>{
      const g=plot(a,[-2.6,2.6,-.3,5.6])
      for(const x of [-2,0,2])g.mark(x,1,0,cream)
      g.curve(()=>1,-2,2,1,sky,'第一种延伸')
      const f=(x:number)=>1+n*Math.abs(x)*(2-Math.abs(x))
      g.curve(f,-2,2,2,gold,'另一种延伸')
      g.trace(f,-2,2,2,green)
      result(a,'x = 1 时 · 1 或 '+(n+1))
    }
  })),
  adjust('偶函数的单调性 · 从一边读出另一边',['右边的输入',1,4,2],['右边','翻转','左边'],n=>({
    steps:['看平方减一。在零到'+n+'之间，向右走高度由负一增加到'+(n*n-1)+'。','绕纵轴翻转到左边，高度保留，左右次序交换。','按横坐标从小到大看，负'+n+'到零这一段递减。两段合起来，整个区间上不单调。'],
    demo:a=>{
      const g=plot(a,[-n-.5,n+.5,-1.8,n*n+.5]),f=(x:number)=>x*x-1
      g.curve(f,0,n)
      for(const i of range(9)){
        const x=n*(i+1)/9,r=g.X(x)-g.X(0),ball=a.ball(g.X(x),g.Y(f(x)),.1,.085,gold,1,'等高翻转')
        a.animate(1,t=>ball.position.set(g.X(0)+r*Math.cos(pi*t),g.Y(f(x)),.1+r*Math.sin(pi*t)))
      }
      g.curve(f,-n,0,2,green)
      g.trace(f,-n,0,2,green)
      result(a,'[−'+n+', 0] 递减    [0, '+n+'] 递增')
    }
  })),
  adjust('零点与方程 · 移动常数项交点会消失吗',['平方减去的数',-2,4,1],['基准','平移','根数'],n=>({
    steps:['以平方曲线为起点，解方程就看平移后的曲线和横轴的交点。',n>0?'向下移动'+n+'个单位。':n<0?'向上移动'+(-n)+'个单位。':'位移为零，顶点留在原点。',n>0?'交点有两个，横坐标互为相反数。':n===0?'只有原点一个交点，零是重根。':'曲线最低点也在横轴上方，没有实根。'],
    demo:a=>{
      const g=plot(a,[-3,3,-5,10])
      g.curve(x=>x*x,-2.7,2.7,0,cream)
      const path=new a.T.CatmullRomCurve3(range(81).map(i=>{
        const x=(i-40)*.067
        return new a.T.Vector3(g.X(x),g.Y(x*x),.1)
      }))
      const arc=a.solid(new a.T.TubeGeometry(path,80,.046,8),sky,[0,0,0],1,'上下移动')
      a.animate(1,t=>{arc.position.y=(g.Y(-n)-g.Y(0))*t})
      if(n>0)for(const d of [-1,1])g.mark(d*Math.sqrt(n),0,2)
      else a.ring(g.X(0),g.Y(-n),.25,.21,n?red:gold,2,'顶点')
      result(a,'x² = '+n+'   实根数 '+(n>0?2:n===0?1:0))
    }
  })),
  adjust('从零点过渡到不等式 · 两根之间取什么符号',['正根',1,4,2],['交点','区间','边界'],n=>({
    steps:['横坐标平方减去'+n*n+'，在负'+n+'和正'+n+'处等于零。','两个零点之间的曲线位于横轴下方，严格小于零对应一个开区间。','若改成小于或等于零，两个端点都要补回。'],
    demo:a=>{
      const g=plot(a,[-5,5,-n*n-1,8]),f=(x:number)=>x*x-n*n
      const r=Math.sqrt(n*n+7)
      g.curve(f,-r,r)
      for(const d of [-1,1])g.mark(n*d,0,0,cream)
      g.curve(f,-n,n,1,gold)
      interval(a,g.X(-n),g.X(n),-1.29,false,false,1,gold)
      interval(a,g.X(-n),g.X(n),-1.74,true,true,2,green)
      result(a,'< 0 取开区间    ≤ 0 取闭区间')
    }
  })),
  adjust('为什么先列输入集合 · 少一条对应可以吗',['漏掉的输入',1,4,3],['声明','连线','检查'],n=>({
    steps:['左边一到四都已声明属于定义域。右边是允许的输出。','其余三个输入各自找到对应，但缺少输入'+n+'的像。','按声明的定义域，这还不是函数。若删去没有对应的输入，定义域就变了。'],
    demo:a=>{correspondence(a,n,'missing');result(a,'输入 '+n+' 没有对应值')}
  })),
  adjust('为什么必须唯一 · 多出一条线会怎样',['出现冲突的输入',1,4,2],['集合','原配对','冲突'],n=>({
    steps:['给定两个数集，先看左边每个数怎样连到右边。','最初每个输入都指向与自己相等的数。','加一条红线后，输入'+n+'同时指向两个不同的输出，出现冲突，不能组成函数。'],
    demo:a=>{correspondence(a,n,'double');result(a,'同一输入有两个不同的像')}
  })),
  adjust('两个输入能否指向同一个输出',['从哪个输入开始合并',1,3,2],['观察','合并','判定'],n=>({
    steps:['先检查每个允许的输入有没有输出。','输入'+n+'和'+(n+1)+'都指向同一个输出二。','从左向右看，每个数仍只有一个结果。这是函数。右边有些数可以没有被用到。'],
    demo:a=>{correspondence(a,n,'share');result(a,'每个输入只发出一条连线')}
  })),
]
