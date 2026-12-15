import type { Entry } from './books.ts'
import { adjust,result,signed,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const lines=[(x:number)=>4*x+1,(x:number)=>x+2,(x:number)=>4-2*x]
export const lowerLine=(x:number)=>Math.min(...lines.map(f=>f(x)))
export const limitedSquare=(a:number)=>{
  const f=(x:number)=>x*x+2*a*x
  const v=Math.min(3,Math.max(1,-a))
  return {f,v,min:f(v),max:Math.max(f(1),f(3))}
}
export const lowestLineB:Entry[]=[
  ...[false,true].map(peak=>adjust(peak?'沿最低的折线 · 最高能到哪里':'三条直线逐点取小 · 哪个交点会被跳过',['横坐标的六倍',-6,12,peak?4:3],['叠图','逐点取小','分段'],n=>{
    const x=n/6
    return {steps:['画出四倍输入加一、输入加二、四减两倍输入。每个位置取三者的最小值。','输入约为'+roundTrig(x)+'，最低高度约为'+roundTrig(lowerLine(x))+'。'+(peak?'前两段上升，第三段下降。':'第一条和第三条在二分之一处相交，但此时第二条更低。'),peak?'最高处是第二条与第三条的交点。输入三分之二时取最大值三分之八。':'在三分之一和三分之二处分段。先取第一条，再取第二条，最后取第三条，边界处两式等值。'],demo:a=>{
      const g=plot(a,[-1.2,2.2,-4,10])
      lines.forEach((f,i)=>{g.curve(f,-1,2,0,[sky,red,green][i]);g.mark(x,f(x),1,cream)})
      const bar=a.box(g.X(-1),g.Y(3),.03,.039,2.94,.11,cream,1,'竖直截线')
      a.animate(1,t=>{bar.position.x=g.X(-1+(x+1)*t)})
      for(const [l,r] of [[-1,1/3],[1/3,2/3],[2/3,2]])g.curve(lowerLine,l,r,2,gold,'下方折线')
      if(peak){g.trace(lowerLine,-1,2/3,2);g.mark(2/3,8/3,2,gold)}
      else g.mark(.5,3,2,red,true)
      result(a,peak?'max f = 8/3    x = 2/3':'x ≤ 1/3    1/3 < x ≤ 2/3    x > 2/3')
    }}
  })),
  adjust('偶函数左侧递减 · 怎样圈出负值区间',['试代整数',-3,3,1],['找根','两侧','开区间'],n=>({
    steps:['已知二处为零。由偶性，负二处也为零。用绝对值减二示意。','左侧递减，右侧递增。输入'+n+'，输出'+(Math.abs(n)<2?'为负。':Math.abs(n)>2?'为正。':'等于零。'),'严格小于零的部分在负二和二之间，两个端点都不能取。'],
    demo:a=>{
      const g=plot(a,[-4,4,-3,3]),f=(x:number)=>Math.abs(x)-2
      g.curve(f,-4,0);g.mark(-2,0,0,sky)
      g.curve(f,0,4,1,green);g.trace(f,-3,n)
      segment(a,g.X(-2),g.X(2),g.Y(0),2,gold,'负值区间')
      for(const x of [-2,2])g.mark(x,0,2,red,true)
      result(a,'−2 < x < 2')
    }
  })),
  adjust('倒数向右移一 · 中心也移动吗',['到一的距离',1,4,2],['中心','旋转','判据'],n=>({
    steps:['用一除以输入减一的差，输入不能等于一。','在一左右各走'+n+'格，两边分母互为相反数，两个倒数之和为零。','任意非零距离都如此。对称点的中点固定在横坐标一、纵坐标零处。'],
    demo:a=>{
      const g=plot(a,[-4,6,-4,4]),f=(x:number)=>1/(x-1)
      g.curve(f,1.25,6)
      const p=a.group(g.X(1),g.Y(0),.13,1,'围绕一和零旋转')
      p.add(a.ball(g.X(n+1)-g.X(1),g.Y(1/n)-g.Y(0),0,.13,gold))
      a.animate(1,t=>{p.rotation.z=pi*t})
      g.curve(f,-4,.75,2,green)
      a.rod(g.point(1-n,-1/n),g.point(1+n,1/n),.031,cream,2,'连接对应点')
      g.mark(1,0,2,red,true)
      result(a,'f(1+h) + f(1−h) = 0    h ≠ 0')
    }
  })),
  ...[false,true].map(maximum=>adjust(maximum?'轴过区间中点 · 最大值换到哪一端':'移动对称轴 · 顶点离开区间怎么办',['参数的两倍',-8,2,maximum?-4:-3],['配方','定位','极值'],n=>{
    const k=n/2,{f,v,min,max}=limitedSquare(k)
    return {steps:['在一到三的闭区间研究平方加两倍参数乘输入。参数为'+k+'，对称轴在'+(-k)+'。',maximum?'比较两个端点到轴的距离。参数为负二时相等，更小时左端较远，更大时右端较远。':'轴在区间左边就选一，右边就选三。参数从负三到负一时，直接取顶点。',maximum?'两端高度分别是'+f(1)+'和'+f(3)+'，最大值为'+max+'。':'离轴最近的输入为'+v+'，最小值为'+min+'。'],demo:a=>{
      const g=plot(a,[-2,5,-18,18])
      g.curve(f,1,3)
      a.rod(g.point(-k,-18),g.point(-k,18),.024,green,0,'对称轴')
      g.trace(f,1,3)
      for(const x of new Set([1,3,v]))if(f(x)===(maximum?max:min))g.mark(x,f(x),2,gold)
      if(maximum)a.rod(g.point(1,f(1)),g.point(3,f(3)),.026,red,2,'端点对照')
      result(a,'a = '+signed(k)+'    '+(maximum?'max f = '+signed(max):'min f = '+signed(min)))
    }}
  }))
]
