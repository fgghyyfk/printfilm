import type { Entry } from './books.ts'
import { adjust,result,segment,signed,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red,pi,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const arch=(x:number)=>4-(x-1)**2
// 同一组截面从原位置走到新位置。负参数先绕纵轴转半圈。
function transfer(a:Stage,k:number,b:number,x:number){
  const g=plot(a,[-7,8,-1,5])
  g.curve(arch,-1,3,0,sky,'原来的拱形')
  g.mark(x,arch(x),0,gold)
  for(const i of range(25)){
    const u=i/6-1,y=arch(u)
    const dot=a.ball(g.X(u),g.Y(y),.16,.069,green,1,'高度不变')
    a.animate(1,t=>{
      const angle=k<0?pi*t:0
      dot.position.x=g.X(u*(1+(Math.abs(k)-1)*t)*Math.cos(angle)+b*t)
      dot.position.z=.16+(g.X(u)-g.X(0))*Math.sin(angle)
    })
  }
  const v=k*x+b
  a.move(a.ball(g.X(x),g.Y(arch(x)),.25,.124,gold,2,'跟踪同一个输出'),2,[g.X(v),g.Y(arch(x)),.25],.24)
  g.project(v,arch(x),2,cream)
  result(a,'('+signed(x)+', '+arch(x)+')   →   ('+signed(roundTrig(v))+', '+arch(x)+')')
}
export const shiftGraphB:Entry[]=[
  adjust('括号里减一 · 拱顶往哪边走',['原横坐标',-1,3,1],['原图','补一','追踪'],n=>({
    steps:['取一段拱形，横坐标从负一到三，函数值为四减去横坐标与一之差的平方。','新函数先把输入减一。要得到原来的输入'+n+'，就要先把横坐标增加一。','这个点的横坐标变成'+(n+1)+'，高度还是'+arch(n)+'。拱顶也从一移到二，整段右移一个单位。'],
    demo:a=>transfer(a,1,1,n)
  })),
  adjust('切换正负号 · 拱顶记录平移量',['平移参数',-5,5,-3],['选点','同高','方向'],b=>({
    steps:['在原图上找到最高点，横坐标为一，高度为四。','新横坐标减去参数'+b+'，应等于一。于是拱顶的新横坐标为'+(1+b)+'。','图象'+(b>0?'右移'+b+'个单位':b<0?'左移'+(-b)+'个单位':'保持原位')+'。每个点的纵坐标都不变。'],
    demo:a=>{
      transfer(a,1,b,1)
      const origin=-3.64+7.28*8/15
      segment(a,origin,origin+7.28*b/15,1.71,2,gold,'拱顶横移量')
      a.ring(origin+7.28*b/15,1.43,.2,.204,gold,2,'新拱顶')
    }
  })),
  adjust('平移以后 · 输入还能从哪里选',['横移量',-5,5,2],['允许输入','边界','新定义域'],b=>({
    steps:['原来只允许从负一到三的输入，包括两个端点。','新的输入减去参数后必须落在原区间。把不等式三边都加上'+b+'。','新定义域就是从'+(b-1)+'到'+(b+3)+'的闭区间。整条拱形保持原高，值域还是零到四。'],
    demo:a=>{
      const g=plot(a,[-7,9,-2,5])
      g.curve(arch,-1,3)
      for(const x of [-1,3]){
        g.mark(x,0,0,sky)
        a.move(a.ball(g.X(x),g.Y(0),.15,.117,gold,1,'移动端点'),1,[g.X(x+b),g.Y(0),.15],.54)
        a.rod([g.X(x+b),g.Y(0),0],[g.X(x+b),g.Y(-1.3),0],.021,gold,2,'投影')
      }
      g.curve(x=>arch(x-b),b-1,b+3,2,green,'新图象')
      a.rod(g.point(b-1,-1.3),g.point(b+3,-1.3),.089,green,2,'新定义域')
      result(a,'−1 ≤ x − a ≤ 3     ⇔     '+signed(b-1)+' ≤ x ≤ '+signed(b+3))
    }
  })),
  adjust('括号里乘二 · 横坐标为什么减半',['原横坐标',-1,3,3],['取样','压缩','验算'],x=>({
    steps:['原图上横坐标'+x+'对应的高度为'+arch(x)+'。','新函数先把输入乘二。要保持这个高度，只需让二倍的新横坐标等于原横坐标。','新横坐标就是'+x/2+'。所有点到纵轴的水平距离减半，拱高不变。'],
    demo:a=>transfer(a,.5,0,x)
  })),
  adjust('括号里乘参数 · 翻折和伸缩能否同时发生',['参数的两倍',-10,10,-4],['对应','变形','验证'],n=>{
    const k=n/2
    if(!k)return {steps:['参数为零，每个横坐标乘零都得到零。','原函数在零处有定义，输出为三。','所有输入都对应三，图象是一条水平直线。不能用除以零来找点。'],demo:a=>{
      const g=plot(a,[-4,4,-1,5]);g.curve(arch,-1,3);g.mark(0,3,1,gold)
      g.curve(()=>3,-4,4,2,green,'恒等于三');g.trace(()=>3,-4,4,2)
      result(a,'a = 0     f(ax) = f(0) = 3')
    }}
    return {steps:['参数为'+k+'。跟踪原图上横坐标三的右端点，新横坐标乘参数仍要等于三。','水平距离'+(Math.abs(k)===1?'不变':Math.abs(k)<1?'放大到两倍':'变成原来的约'+roundTrig(1/Math.abs(k),4)+'倍')+'，'+(k<0?'还要关于纵轴翻折。':'方向保持不变。'),'这个端点的新横坐标约为'+roundTrig(3/k,4)+'。参数非零时，原横坐标除以参数就得到新横坐标。'],demo:a=>{
      transfer(a,1/k,0,3)
      const x=(v:number)=>-3.64+7.28*(v+7)/15
      segment(a,x(-1/k),x(3/k),-1.32,2,green,'新跨度等于原跨度除以参数绝对值')
      a.ball(x(-1/k),-1.32,0,.096,red,2,'原左端的对应点')
    }}
  }),
  adjust('乘零以后 · 原函数在零点有值吗',['原定义域左端',-2,2,1],['截取','找零','条件'],n=>({
    steps:['只取横坐标从'+n+'到三的这段平方函数，包括端点。','新函数把所有输入先乘零。看原区间是否包含零。',n>0?'零在允许的区间外，没有输入能让新式子有意义，不能画水平直线。':'零在原定义域内，平方为零。新图象就是整个横轴。'],
    demo:a=>{
      const g=plot(a,[-4,4,-2,10])
      g.curve(x=>x*x,n,3);g.mark(n,n*n,0,sky)
      g.trace(x=>x*x,n,Math.max(0,n))
      if(n>0){
        for(const d of [-1,1])a.rod([-.17,g.Y(0)+.17*d,.2],[.17,g.Y(0)-.17*d,.2],.044,red,2,'零不在定义域内')
      }else g.curve(()=>0,-4,4,2,green,'每个输入都对应零')
      result(a,n>0?'0 ∉ D    f(0) 无定义':'0 ∈ D    f(0) = 0')
    }
  }))
]
