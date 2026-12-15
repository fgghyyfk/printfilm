import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,range } from './stage.ts'


export const equationHistoryA:Entry[]=[
  adjust('从面积开方到求根 · 方田的边长怎样反求',['每边格数',2,6,4],['面积','拼方','求根'],n=>({
    steps:['古代算书中的开方问题可以用今天的方程表示。给定正方形面积'+n*n+'，要求它的边长。','把单位方块拼成等行等列的正方形，每行放'+n+'块，恰好摆满。','边长是'+n+'。纯代数方程还有一个负根，但表示长度时只取正根。'],
    demo:a=>{
      for(const i of range(n*n)){
        const x=(i%n-(n-1)/2)*.61,y=(Math.floor(i/n)-(n-1)/2)*.61+.23
        a.move(a.box((i%9-4)*.82,1.65-Math.floor(i/9)*.77,0,.56,.56,.32,i<n?gold:sky,0,'单位面积'),1,[x,y],.27)
      }
      segment(a,-n*.305,n*.305,.02-n*.305,2,green,'边长 '+n)
      result(a,'x² = '+n*n+'    边长 '+n)
    }
  })),
  adjust('开立方求正根 · 相同的小块怎样堆满',['棱长',2,5,3],['体积','分层','棱长'],n=>({
    steps:['给定体积'+n**3+'，用单位立方体拼回一个大立方体。开立方也能看作求三次方程的正根。','每层有'+n*n+'块，共'+n+'层。拖动黑板，从侧面观察层数。','三个方向长度相等，棱长是'+n+'。把它连乘三次就还原体积。'],
    demo:a=>{
      const g=a.group(0,.28,0,0,'体积 '+n**3)
      g.rotation.set(.39,.56,0)
      const p=(v:number)=>(v-(n-1)/2)*.62
      for(const i of range(n**3)){
        const k=Math.floor(i/n/n)
        const block=a.box(p(i%n)+k*.28,p(k),p(Math.floor(i/n)%n),.55,.55,.55,k%2?gold:sky,0,'第 '+(k+1)+' 层')
        g.add(block);a.move(block,1,[p(i%n),p(k)])
      }
      for(const i of range(n))a.ball(2.96,p(i)+.28,.2,.21,green,2,'棱长一个单位')
      result(a,'x³ = '+n**3+'    x = '+n)
    }
  })),
  ['一般公式和个别方程 · 五次方程就不能求解吗','区分 三次和四次方程都有一般的根式解法。五次及以上没有适用于所有方程的通用根式公式。','反例 取五次方减三十二。只要把二连乘五次，就能得到三十二，这个方程有容易写出的实根。','数值 图上曲线在二穿过横轴。即使遇到没有方便表达式的根，满足条件时仍能用二分法逼近。',a=>{
    const g=plot(a,[0,2.3,-32,33]),f=(x:number)=>x**5-32
    g.curve(f,0,2.3,0,sky,'五次方减三十二')
    for(const i of range(5))a.ball(-3.1+i*.71,1.49,0,.23,gold,1,'因子二')
    g.trace(f,1.7,2,2);g.mark(2,0,2,green)
    result(a,'x⁵ − 32 = 0    实根 x = 2')
  }],
  ['数值求根路径 · 取中点还是看割线','区间 对平方减二，在一与二之间寻找正根。蓝线两端函数值为负一和二。','二分 先看二分法。取横坐标的平均数一点五，它对应的函数值大于零。','割线 连接两端点，直线与横轴交于三分之四。它和中点是两种不同的试探位置，都还要代回原式检验。',a=>{
    const g=plot(a,[0,2.2,-2,3]),f=(x:number)=>x*x-2
    g.curve(f,0,2.2,0,sky,'平方减二')
    g.mark(1,-1,0);g.mark(2,2,0)
    g.project(1.5,.25,1,gold);g.mark(1.5,.25,1)
    g.curve(x=>3*x-4,1,2,2,green,'两端点的割线')
    g.mark(4/3,0,2,green);a.ring(g.X(1.5),g.Y(0),.13,.15,red,2,'二分中点')
    result(a,'中点 3/2    割线交轴 4/3')
  }],
  ['牛顿法的第一步 · 在右端作切线','取点 仍用平方减二，在横坐标二处取曲线上的点，纵坐标是二。','切线 过这个点画斜率为四的直线。曲线高度减去直线高度的结果可以用横坐标与二的差的平方检验。','试值 直线与横轴相交在一点五。以交点横坐标作新试值，再回到曲线上，离零点更近了。',a=>{
    const g=plot(a,[0,2.4,-2,4]),f=(x:number)=>x*x-2
    g.curve(f,0,2.4,0,sky,'平方减二');g.mark(2,2,0)
    g.curve(x=>4*x-6,1,2.4,1,gold,'切线 y = 4x − 6')
    g.trace(x=>4*x-6,2,1.5,1)
    a.move(a.ball(g.X(1.5),g.Y(0),.2,.14,green,2,'新试值'),2,[g.X(1.5),g.Y(.25)])
    g.project(1.5,.25,2,green)
    result(a,'x₁ = 1.5    f(x₁) = 0.25')
  }],
]
