import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

import { tangentBoard } from './tangentLabA.ts'
const {sin,cos}=Math
const triangle=(x:number)=>Math.abs(((x+1)%2+2)%2-1)

function center(a:Stage,g:ReturnType<typeof plot>,f:(x:number)=>number,c:number,d:number){
  const x=g.X(c),y=g.Y(0),p=g.X(c-d),q=g.Y(f(c-d))
  a.ring(x,y,.21,.156,gold,0,'对称中心')
  const b=a.ball(p,q,.3,.133,green,1,'转动半周的点')
  a.animate(1,t=>{
    const u=pi*t
    b.position.set(x+(p-x)*cos(u)-(q-y)*sin(u),y+(p-x)*sin(u)+(q-y)*cos(u),.3)
  })
  a.rod([p,q,.15],[g.X(c+d),g.Y(f(c+d)),.15],.024,cream,2,'线段中点是对称中心')
  g.mark(c-d,f(c-d),2,green);g.mark(c+d,f(c+d),2,gold)
}
function mirror(a:Stage,f:(x:number)=>number,c:number){
  const g=plot(a,[-2*pi,2*pi,-1.36,1.36])
  g.curve(f,-2*pi,2*pi)
  a.rod(g.point(c,-1.27),g.point(c,1.29),.033,gold,0,'纵向对称轴')
  for(const i of range(25)){
    const t=pi*i/48,u=g.X(c-t),x=g.X(c)
    const b=a.ball(u,g.Y(f(c-t)),.17,.068,green,1,'等高点')
    a.animate(1,v=>b.position.set(x+(u-x)*cos(pi*v),g.Y(f(c-t)),.17+(x-u)*sin(pi*v)))
  }
  for(const j of [-1,1])g.mark(c+j*pi/3,f(c+j*pi/3),2)
  a.rod(g.point(c-pi/3,f(c-pi/3)),g.point(c+pi/3,f(c+pi/3)),.032,cream,2,'相隔相同距离，高度相同')
}
export const waveSymmetryA:Entry[]=[
  adjust('半径为二的圆上 · 纵坐标怎样随转角变化',['经过的三十度数',-6,12,3],['半径','投影','作图'],n=>{
    const t=n*pi/6,y=2*sin(t)
    return {steps:['角为'+n*30+'度。单位圆上的高度约为'+roundTrig(sin(t))+'。','半径加倍，同一方向的纵坐标也乘二，约为'+roundTrig(y)+'。','把不同角度的高度搬到图上，得到两倍正弦。峰谷高度变为正负二，最小正周期仍为二倍圆周率。'],demo:a=>{
      const x=-2.85,h=.26,R=1.27,X=(v:number)=>-1.14+5.29*(v+pi)/(3*pi)
      a.ring(x,h,0,R/2,cream,0,'单位圆');a.ring(x,h,0,R,sky,0,'半径为二')
      const rod=a.group(x,h,.05,0,'半径')
      rod.add(a.rod([0,0,0],[R,0,0],.044,sky))
      a.animate(0,u=>rod.rotation.z=u*t)
      const u=x+R*cos(t),v=h+R*sin(t)
      a.move(a.ball((x+u)/2,(h+v)/2,.16,.129,gold,1,'圆上点'),1,[u,v])
      a.rod([u,v,.05],[X(t),v,.05],.023,cream,1,'实际高度')
      a.move(a.ball(u,v,.21,.131,red,2,'对应点'),2,[X(t),v])
      a.rod([X(-pi),h,0],[X(2*pi),h,0],.021,cream,2,'横轴')
      a.path(range(121).map(i=>{const v=-pi+i*pi/40;return [X(v),h+R*sin(v),0]}),green,2,.04,'二倍正弦')
      result(a,'y = 2sin x ≈ '+roundTrig(y))
    }}
  }),
  adjust('三角波的折线 · 两个斜率拼一周',['输入的两倍',-8,8,-3],['分段','平移','读取'],k=>{
    const x=k/2,u=(x%2+2)%2
    return {steps:['从零到一，函数值等于输入。从一到二，函数值等于二减输入。','把输入'+x+'按周期二化回基本段，得到'+u+'。','代入相应的直线，函数值为'+triangle(x)+'。所有偶数处为零，奇数处为一。'],demo:a=>{
      const g=plot(a,[-4,4,-.23,1.34])
      g.curve(triangle,0,1);g.curve(triangle,1,2,0,gold)
      for(const i of [-4,-2,2])g.curve(triangle,i,i+2,1,green)
      a.move(a.ball(g.X(u),g.Y(triangle(x)),.16,.119,gold,2,'等高对应'),2,[g.X(x),g.Y(triangle(x))],.31)
      g.mark(x,triangle(x),2,red)
      result(a,'f('+x+') = f('+u+') = '+triangle(x))
    }}
  }),
  adjust('三角波向左移一格 · 奇偶位置交换',['左移的半格数',0,4,2],['原图','搬动','复核'],n=>({
    steps:['初始时，横坐标为一的点在波峰，坐标为零的点在谷底。','输入先增加'+n/2+'，图象向左移动'+n/2+'格。原来第一个正波峰移到'+(1-n/2)+'。',n===2?'现在奇数处是谷底，偶数处是波峰。':'平移后的零处高度为'+triangle(n/2)+'。移动一个完整周期会与原图重合。'],
    demo:a=>{
      const g=plot(a,[-4,4,-.35,1.3])
      g.curve(triangle,-4,4)
      for(const j of range(7)){
        const x=j-2
        a.move(a.ball(g.X(x),g.Y(triangle(x)),.15,.124,gold,1,'顶点左移'),1,[g.X(x-n/2),g.Y(triangle(x))])
      }
      g.curve(x=>triangle(x+n/2),-4,4,2,green);g.mark(0,triangle(n/2),2,red)
      result(a,'y = f(x + '+n/2+')')
    }
  })),
  adjust('正弦的其他对称中心 · 零点转半圈',['圆周率的倍数',-2,2,1],['中心','旋转','普遍性'],k=>({
    steps:['把中心放在横坐标为'+k+'倍圆周率的零点。','两侧相距相同的点，高度恰好互为相反数。绕这个中心旋转半周，左边落到右边。','每个零点都是对称中心。竖直方向的最高值和最低值关于零对称，中心只能在横轴上。'],
    demo:a=>{
      const g=plot(a,[-3*pi,3*pi,-1.38,1.38])
      g.curve(sin,-3*pi,3*pi);center(a,g,sin,k*pi,pi/3)
      result(a,'中心 (kπ, 0)')
    }
  })),
  adjust('正弦的所有对称轴 · 峰顶与谷底的竖线',['半周编号',-2,1,0],['顶点','翻折','等高'],k=>({
    steps:['从半个圆周率起加'+k+'个半周，经过'+(k%2?'谷底':'峰顶')+'作竖线。','把左侧一小段绕竖线翻转，落在右侧相同距离的位置。','对称轴两侧等距时正弦值相同。这样的竖线每隔一个半周出现一次。'],
    demo:a=>{mirror(a,sin,pi/2+k*pi);result(a,'对称轴 x = π/2 + kπ')}
  })),
  adjust('余弦的中心 · 把正弦中心向左移',['半周编号',-2,1,-1],['零点','对应','定位'],k=>({
    steps:['选择半个圆周率加'+k+'倍圆周率的零点。','围绕这个零点等距取两点，两个余弦值互为相反数，旋转半圈后重合。','所有中心都在横轴上，相邻中心相距圆周率。它们和正弦图象的对称轴横坐标相同。'],
    demo:a=>{
      const g=plot(a,[-2*pi,2*pi,-1.43,1.43])
      g.curve(cos,-2*pi,2*pi);center(a,g,cos,pi/2+k*pi,pi/4)
      result(a,'中心 (π/2 + kπ, 0)')
    }
  })),
  adjust('余弦的对称轴 · 纵轴之外还有哪些',['半周编号',-1,1,1],['选轴','反射','平移'],k=>({
    steps:['选横坐标为'+k+'倍圆周率的竖线。','两侧等距的自变量可以写成同一个半周倍数加减偏移量。利用余弦偶性与半周变号，两侧取值相等。','轴每隔半周重复一次。取零时，就得到最熟悉的纵轴。'],
    demo:a=>{mirror(a,cos,k*pi);result(a,'对称轴 x = kπ')}
  })),
  adjust('正切中心 · 断点也能作中心吗',['直角个数',-2,2,1],['中心','旋转','对应'],k=>({
    steps:['以横坐标为'+k+'个直角、纵坐标为零的点为中心。',k%2?'中心处正切没有定义，但渐近线两边的点仍能互相对应。':'中心在正切零点上。转半周后，同一支的两半互相对应。','原点的中心对称与半周平移可以复合，得到所有这些半圈旋转。中心本身不必在曲线上。'],
    demo:a=>{
      const {g,branch,f}=tangentBoard(a)
      for(const j of [-1,0,1])branch(j,0)
      center(a,g,f,k*pi/2,pi/4)
      result(a,'中心 (kπ/2, 0)')
    }
  })),
  ['正切曲线为什么没有竖直对称轴','条件 若有竖直对称轴，反射后竖直渐近线的集合也必须保持不变。候选轴只能是某条渐近线或两条相邻渐近线的中线。','检验 以零点或渐近线为中心，向左右各走四十五度。两边的正切值分别是一与负一，顺序可能互换。','排除 两侧取值不相等，所以没有这样的竖直对称轴。',a=>{
    const {g,branch,f}=tangentBoard(a)
    for(const j of [-1,0,1])branch(j,0)
    for(const [j,x] of [0,pi/2].entries()){
      for(const v of [x-pi/4,x+pi/4])g.mark(v,f(v),j+1,j?green:gold)
      a.rod(g.point(x-pi/4,f(x-pi/4)),g.point(x+pi/4,f(x+pi/4)),.034,j?green:gold,j+1,'两端高度不等')
    }
    result(a,'tan(−π/4) ≠ tan(π/4)')
  }]
]
