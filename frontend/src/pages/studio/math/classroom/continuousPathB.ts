import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const cubicB=(x:number)=>x**3-2*x+2
export const continuousPathB:Entry[]=[
  adjust('一次方程的根 · 斜率能不能取零',['一次项系数',-3,3,2],['移项','解方程','条件'],k=>({
    steps:['令一次项加三等于零，把三移到等号右边。现在系数取'+k+'。',k?'两边除以'+k+'，根是'+(-3/k)+'。':'系数为零时变成三等于零，式子无解。','真正的一次方程要求一次项系数非零。根等于常数项的相反数除以一次项系数。'],
    demo:a=>{
      const g=plot(a,[-4,4,-9,15]),f=(x:number)=>k*x+3
      g.curve(f,-4,4);g.mark(0,3,0,gold)
      g.trace(f,0,k?-3/k:3)
      if(k)g.mark(-3/k,0,2,green)
      else a.rod(g.point(3,0),g.point(3,3),.038,red,2,'与横轴平行')
      result(a,k?'x = −3 / ('+signed(k)+') = '+signed(-3/k):'k = 0    3 ≠ 0')
    }
  })),
  ...['一条直路','中间变平','起伏三次'].map((name,i)=>adjust('异号端点之间 · '+name,['观察位置的四倍',-4,4,2],['端点','连续连接','数零点'],n=>{
    const f=[(u:number)=>u,(u:number)=>u**3,(u:number)=>u*(4*u*u-1)/3][i],x=n/4
    return {steps:['把端点固定在负一、负一和一、一。左低右高，两端函数值异号。',[
      '用直线连接。','用立方曲线连接，原点附近较平。','用有起伏的三次曲线连续连接。'
    ][i]+'横坐标'+x+'，高度约为'+roundTrig(f(x))+'。',i===2?'这条曲线有三个零点，负二分之一、零和二分之一。定理保证至少一个，不能保证唯一。':'这条曲线只经过一次横轴，有一个零点。换一条连续曲线，零点个数未必相同。'],demo:a=>{
      const g=plot(a,[-1.25,1.25,-1.16,1.16])
      for(const d of [-1,1]){g.mark(d,d,0,d<0?red:green);g.project(d,d,0,cream)}
      g.curve(f,-1,1,1,sky,'连续曲线')
      g.trace(f,-1,x)
      for(const u of i===2?[-.5,0,.5]:[0])a.ring(g.X(u),g.Y(0),.16,.134,gold,2,'零点 '+u)
      result(a,'f(−1) f(1) = −1 < 0     '+(i===2?'3':'1')+' 个零点')
    }}
  })),
  adjust('跳过零 · 两端异号还缺什么',['跳跃高度的一半',1,4,2],['异号','断开','检验'],n=>({
    steps:['左半段输出负'+n+'，从零开始输出正'+n+'，两端异号。','零左侧的端点不取，右侧的端点取到。中间没有一段竖线连接。','这个函数到处非零。在闭区间上的连续性是使用零点存在定理时必须检查的条件。'],
    demo:a=>{
      const g=plot(a,[-3,3,-5,5]);g.curve(()=>-n,-2,0,0,red)
      g.curve(()=>n,0,2,0,green)
      g.mark(0,-n,1,red,true);g.mark(0,n,1,green)
      const dot=a.ball(g.X(-2),g.Y(-n),.16,.125,gold,2,'直接跳跃')
      a.animate(2,t=>{dot.position.set(g.X(4*t-2),g.Y(t<.5?-n:n),.16)})
      result(a,'f(−2) f(2) = −'+n*n+'    无零点')
    }
  })),
  adjust('两端同号 · 中间可以有几个零点',['向下平移量',-2,3,2],['同号','移顶点','反例'],n=>({
    steps:['看负二到二上的平方曲线，让它竖直移动。两端始终同高。','向下移动量为'+n+'，两端高度都为'+(4-n)+'，乘积为正。','现在'+(n>0?'有两个零点。':n===0?'只有原点一个零点。':'没有零点。')+'只知道两端同号，无法断定内部有没有零点。'],
    demo:a=>{
      const g=plot(a,[-2.6,2.6,-4,7]),f=(x:number)=>x*x-n
      for(const d of [-2,2])g.mark(d,f(d),0,gold)
      g.curve(f,-2,2,1,sky);g.trace(f,-2,2,1,green)
      if(n>=0)for(const x of new Set([Math.sqrt(n),-Math.sqrt(n)]))g.mark(x,0,2,gold)
      else a.rod(g.point(0,0),g.point(0,-n),.051,red,2,'离横轴最近的点')
      result(a,'f(−2) f(2) = '+(4-n)**2+'    '+(n>0?2:n===0?1:0)+' 个零点')
    }
  })),
  adjust('端点乘积恰为零 · 开区间里面一定有根吗',['右端点',1,5,3],['端点','检查内部','严格异号'],n=>({
    steps:['在零到'+n+'的闭区间研究输入的平方。左端函数值为零，右端为'+n*n+'。','乘积等于零，已知的零点就在左端点。内部每个数都严格大于零，平方也大于零。','要用异号条件推出开区间里有零点，端点乘积必须严格小于零。'],
    demo:a=>{
      const g=plot(a,[-1,6,-3,27]);g.curve(x=>x*x,0,n)
      g.mark(0,0,0,red);g.mark(n,n*n,0,green)
      g.trace(x=>x*x,0,n)
      segment(a,g.X(0)+.11,g.X(n)-.11,-1.34,2,sky,'开区间')
      for(const x of [0,n])a.ring(g.X(x),-1.34,.16,.103,gold,2,'开端点',.026)
      result(a,'f(0) = 0     (0, '+n+') 内无零点')
    }
  })),
  adjust('立方减两倍输入加二 · 先确认能否折半',['试代整数',-2,0,-1],['连续','代入','夹根'],n=>({
    steps:['立方减两倍输入加二是多项式，在负二到零上连续。','代入'+n+'，立方项为'+n**3+'，减去两倍输入再加二，结果是'+cubicB(n)+'。','左端负二，右端正二，乘积为负四。开区间内至少存在一个零点，可以继续折半。'],
    demo:a=>{
      const g=plot(a,[-2.5,.5,-3,4])
      g.curve(cubicB,-2,0);g.trace(cubicB,-2,n)
      for(const x of [-2,0])g.mark(x,cubicB(x),2,x?red:green)
      segment(a,g.X(-2),g.X(0),-1.32,2,gold,'含根区间')
      result(a,'f(−2) f(0) = −4 < 0')
    }
  })),
  adjust('为什么选中点 · 比较可能的最远距离',['区间内第几格',1,7,3],['误差','左右距离','最优位置'],n=>{
    const x=-2+n/4,l=x+2,r=-x
    return {steps:['只知道根在负二和零之间，任取一个内部点作为估计，误差小于区间长度二。','当前估计为'+x+'，离左端'+l+'，离右端'+r+'。最远的一侧给出误差上界'+Math.max(l,r)+'。','取中点负一，左右一样远，能把误差限制在区间长度的一半以内。'],demo:a=>{
      const X=(v:number)=>3.5*(v+1)
      for(const i of range(9))a.box(X(-2+i/4),1.48,0,.043,.26,.12,cream,0,'刻度 '+(-2+i/4))
      segment(a,-3.5,X(x),.65,1,sky,'左侧距离');segment(a,X(x),3.5,.65,1,red,'右侧距离')
      a.ball(X(x),.65,.17,.13,gold,1,'所选点')
      for(const d of [-1,1])segment(a,0,3.5*d,-.75,2,green,'一半长度')
      a.move(a.ball(X(x),.65,.2,.14,gold,2,'中点'),2,[0,-.75,.2])
      result(a,'max('+l+', '+r+') = '+Math.max(l,r)+' ≥ 1')
    }}
  })
]
