import { type Entry } from './books.ts'
import { adjust,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const plotControlsA:Entry[]=[
  adjust('滑块刻度 · 小数步长怎样决定能取的值',['从左端移动的格数',0,8,5],['范围','步长','代入'],n=>{
    const b=-1+n/4
    return {steps:['把系数限制在负一到一之间，步长设为0.25，含两端一共九个位置。','从左端向右移'+n+'格，得到系数'+b+'。','横坐标取二，对应高度是系数的四倍，即'+b*4+'。系数为零时退化为横轴。'],demo:a=>{
      const g=plot(a,[-2.5,2.5,-6,6])
      for(const j of range(9))a.ball(j*.76-3.04,-1.59,0,.068,cream,0,'系数 '+(-1+j/4))
      a.move(a.ball(-3.04,-1.59,.12,.138,gold,1,'滑块'),1,[n*.76-3.04,-1.59])
      g.curve(x=>b*x*x,-2.4,2.4,1,sky)
      g.mark(2,b*4,2,green);result(a,'b = '+b+'    y = bx²')
    }}
  }),
  adjust('只变二次项 · 开口与顶点能一起动吗',['非零首项系数档位',-3,2,1],['固定两项','配方','开口'],n=>{
    const k=n>=0?n+1:n
    return {steps:['固定一次项系数为二，常数为一。首项系数取'+k+'，跳过零。','配方可知对称轴是首项系数的负倒数，约为'+roundTrig(-1/k)+'，顶点高度约为'+roundTrig(1-1/k)+'。','开口向'+(k>0?'上':'下')+'，系数绝对值越大，同样偏离对称轴时，高度差越大。'],demo:a=>{
      const g=plot(a,[-2.1,2.1,-12,14]),f=(x:number)=>k*x*x+2*x+1
      g.curve(x=>2*x+1,-2,2,0,cream)
      g.curve(f,-1.6,1.6,1,sky);g.trace(f,-1.6,-1/k)
      a.rod(g.point(-1/k,-12),g.point(-1/k,14),.026,green,2,'对称轴')
      g.mark(0,1,2,gold);result(a,'a = '+k+'    x = −1/a')
    }}
  }),
  adjust('只变一次项 · 追踪顶点经过的曲线',['一次项系数',-4,4,2],['截距','顶点','轨迹'],b=>({
    steps:['二次项系数和常数固定为一。改变一次项系数，纵截距仍为一。','一次项系数是'+b+'，配方后顶点的横坐标是'+(-b/2)+'，纵坐标是'+(1-b*b/4)+'。','消去参数，顶点沿一减横坐标平方的曲线移动。滑块只能取其中九个位置。'],
    demo:a=>{
      const g=plot(a,[-3,3,-4,10])
      g.mark(0,1,0,green)
      const f=(x:number)=>x*x+b*x+1,d=Math.sqrt(b*b/4+9)
      g.curve(f,Math.max(-3,-b/2-d),Math.min(3,-b/2+d),0,sky)
      g.trace(x=>1-x*x,-2,-b/2)
      g.curve(x=>1-x*x,-2,2,2,green)
      for(const i of range(9))g.mark(i/2-2,1-(i/2-2)**2,2,i===4-b?gold:cream)
      result(a,'V = ('+(-b/2)+', '+(1-b*b/4)+')')
    }
  })),
  adjust('只变常数 · 同一条对称轴上的平移',['常数项',-3,4,1],['基准曲线','同向移动','不变量'],n=>({
    steps:['从平方减两倍自变量开始，顶点在横坐标一处。','常数项改为'+n+'，纵截距为'+n+'。对应点的纵坐标都同时加这个常数。','顶点高度变成'+(n-1)+'。对称轴不动，开口方向和宽度也不变。'],
    demo:a=>{
      const g=plot(a,[-1.5,3.5,-5,10]),f=(x:number)=>x*x-2*x
      g.curve(f,-1.4,3.4,0,sky)
      a.rod(g.point(1,-5),g.point(1,10),.025,cream,0,'对称轴')
      for(const x of [-1,0,1,2,3])a.move(a.ball(g.X(x),g.Y(f(x)),.14,.101,gold,1,'竖直平移'),1,[g.X(x),g.Y(f(x)+n)])
      g.curve(x=>f(x)+n,-1.4,3.4,2,green);result(a,'y = x² − 2x + c    c = '+n)
    }
  })),
  adjust('退化成直线 · 为什么首项系数不能为零',['首项系数的十分数',-3,3,0],['控制变量','检查弯曲','分界'],n=>{
    const k=n/10
    return {steps:['固定一次项系数为一，常数为负一。首项系数取'+k+'。','比较横坐标为负二、零和二的三点。两端高度的平均数比中间高度多'+roundTrig(4*k)+'。',k?'这个差不为零，三点不共线，仍是二次函数。':'这个差为零，平方项消失，剩下一次函数，没有抛物线的顶点。'],demo:a=>{
      const g=plot(a,[-3,3,-7,5]),f=(x:number)=>k*x*x+x-1
      g.curve(f,-2.8,2.8)
      g.trace(f,-2,2)
      a.rod(g.point(-2,f(-2)),g.point(2,f(2)),.035,green,2,'连接两端')
      g.mark(0,-1,2,cream);a.ring(g.X(0),g.Y(4*k-1),.16,.17,gold,2,'弦中点')
      result(a,'a = '+k+'    '+(k?'二次函数':'y = x − 1'))
    }}
  })
]
