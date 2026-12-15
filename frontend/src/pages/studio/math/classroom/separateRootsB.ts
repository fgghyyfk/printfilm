import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const quadraticB=(m:number,x:number)=>7*x*x-(m+13)*x+m*m-m-2
export const splitB=(m:number)=>quadraticB(m,0)>0&&quadraticB(m,1)<0&&quadraticB(m,2)>0
const bounds=[[-1,2],[-2,4],[0,3]]

function band(a:Stage,X:(x:number)=>number,row:number,y:number,s:number){
  const [l,r]=bounds[row],color=[sky,gold,green][row]
  if(row===1)interval(a,X(l),X(r),y,false,false,s,color)
  else{
    interval(a,X(-3.4),X(l),y,true,false,s,color)
    interval(a,X(r),X(5.4),y,false,true,s,color)
    for(const d of [-1,1]){
      const end=d<0?X(-3.4):X(5.4)
      a.path([[end-.17*d,y+.13],[end,y],[end-.17*d,y-.13]],color,s,.03,'继续延伸')
    }
  }
}
function endpoint(i:number):Entry{
  const name=['零','一','二'][i],condition=['大于','小于','大于'][i]
  const factor=['(a + 1)(a − 2)','(a + 2)(a − 4)','a(a − 3)'][i]
  const speech=['参数加一与参数减二','参数加二与参数减四','参数与参数减三'][i]
  const answer=['小于负一或大于二','大于负二且小于四','小于零或大于三'][i]
  return adjust('把'+name+'代入 · 第'+(i+1)+'个参数限制',['参数的两倍',-6,10,7],['代入','符号','范围'],n=>{
    const m=n/2,v=quadraticB(m,i),ok=i===1?v<0:v>0
    return {steps:['在原二次式中，横坐标替换成'+name+'。结果可以写成'+speech+'的乘积。图上横轴现在表示参数。','取参数'+m+'，乘积'+(v===0?'等于零，严格条件不成立。':'是'+v+'，'+(ok?'符合':'不符合')+'要求。'),'乘积要'+condition+'零，参数须'+answer+'。临界值都不取。'],demo:a=>{
      const g=plot(a,[-3.5,5.5,-10,30]),f=(x:number)=>quadraticB(x,i)
      g.curve(f,-3.4,5.4,0,sky,'参数的二次函数')
      for(const x of bounds[i])g.mark(x,0,0,cream)
      g.trace(f,-3,m,1,ok?green:red)
      band(a,g.X,i,-1.55,2)
      result(a,'F('+i+') = '+factor+(i===1?' < 0':' > 0'))
    }}
  })
}

export const separateRootsB:Entry[]=[
  adjust('为什么两根分居要求正负正',['左根的十分数',1,9,4],['位置','因式','必要'],n=>{
    const r=n/10,f=(x:number)=>7*(x-r)*(x-1.5)
    return {steps:['先画一条符合根的位置要求的示例曲线。左根为'+r+'，右根为一点五，首项系数七。','零在两根左侧，两个因式都负。一在两根中间，两个因式异号。二在两根右侧，两个因式都正。','因此三个端点依次正负正。只要两根分别在这两个开区间里，因式的符号就不变。'],demo:a=>{
      const g=plot(a,[-.22,2.25,-4.2,12])
      g.curve(f,0,2)
      for(const x of [r,1.5])g.mark(x,0,0,cream)
      g.trace(f,0,2,1)
      for(const x of [0,1,2])a.rod(g.point(x,0),g.point(x,f(x)),.05,x===1?red:green,2,'端点值 '+roundTrig(f(x)))
      result(a,'0 < r₁ < 1 < r₂ < 2   ⇒   +  −  +')
    }}
  }),
  adjust('反过来三点验号为什么足够',['符合条件的参数序号',1,8,6],['验号','存在','唯一'],n=>{
    const m=n<=4?-2+n/5:3+(n-4)/5,f=(x:number)=>quadraticB(m,x)
    const center=(m+13)/14,d=Math.sqrt(-f(center)/7)
    return {steps:['在题设多项式里取参数'+m+'，代入零、一、二，依次得到'+[0,1,2].map(x=>roundTrig(f(x))).join('、')+'。','二次函数连续，两段的端点各自异号。每段内部至少出现一个零点，两个区间没有公共点。','二次方程最多只有两个实根。所以这里每段恰有一个，三点符号条件也充分。'],demo:a=>{
      const g=plot(a,[-.25,2.2,-5,11])
      for(const x of [0,1,2])g.mark(x,f(x),0,x===1?red:green)
      g.curve(f,0,1,1,sky,'第一个区间')
      g.curve(f,1,2,1,gold,'第二个区间')
      for(const sign of [-1,1])a.move(a.ball(g.X(sign<0?0:2),g.Y(0),.2,.138,green,2,'不同的零点'),2,[g.X(center+sign*d),g.Y(0),.2])
      result(a,'每段至少一个 · 合计至多两个')
    }}
  }),
  endpoint(0),endpoint(1),endpoint(2),
  adjust('三个范围叠起来 · 留下几段',['参数的两倍',-6,10,-3],['外侧','内侧','交集'],n=>{
    const m=n/2
    return {steps:['第一行取负一左侧或二右侧。第二行限制在负二和四之间。','第三行还要小于零或者大于三。把探针移到'+m+'，'+(splitB(m)?'三行都符合。':'至少缺一行。'),'得到两个开区间，负二到负一，以及三到四。所有端点都排除。'],demo:a=>{
      const X=axis(a,-3,5,-1.44)
      for(const i of [0,1,2])band(a,X,i,1.91-.73*i,i===2?1:0)
      const probe=a.rod([X(-3),-.93,.18],[X(-3),2.19,.18],.035,cream,1,'参数位置')
      a.animate(1,t=>{probe.position.x=X(-3+(m+3)*t)})
      for(const l of [-2,3])interval(a,X(l),X(l+1),-.46,false,false,2,green)
      a.ball(X(m),-.46,.23,.108,splitB(m)?gold:red,2,'交集判定')
      result(a,'a ∈ (−2, −1) ∪ (3, 4)')
    }}
  }),
  adjust('四个不能取的参数 · 哪个根压在边界',['从左到右选第几个端点',1,4,3],['代入','定位','排除'],n=>{
    const m=[-2,-1,3,4][n-1],root=[1,0,2,1][n-1],other=(m+13)/7-root
    const f=(x:number)=>quadraticB(m,x)
    return {steps:['把参数改为边界数'+m+'，依次检验横坐标零、一、二。','有一个根正好在'+['左端点零','两个区间的公共边界一','右端点二'][root]+'，另一个根约为'+roundTrig(other)+'。','题目要求两个根都在开区间内部。即使还有另一个根符合，也必须舍去这个参数。'],demo:a=>{
      const g=plot(a,[-.3,2.4,-5,13])
      g.curve(f,0,2,0)
      for(const x of [0,1,2])a.rod(g.point(x,-3.7),g.point(x,10),.022,cream,0,'开区间边界')
      g.mark(other,0,1,green)
      g.trace(f,other,root,1)
      a.ring(g.X(root),g.Y(0),.19,.21,red,2,'端点根不计入')
      result(a,'a = '+m+'   F('+root+') = 0')
    }}
  }),
  adjust('判别式为正 · 为什么仍可能不合题意',['反例中的参数',0,2,1],['判别式','实根','位置'],m=>{
    const f=(x:number)=>quadraticB(m,x),delta=(m+13)**2-28*f(0)
    const roots=[-1,1].map(d=>(m+13+d*Math.sqrt(delta))/14)
    return {steps:['参数取'+m+'，判别式为'+delta+'，为正。','方程有两个不同的实根，约为'+roundTrig(roots[0])+'和'+roundTrig(roots[1])+'。','左根没有落在零和一之间。只判断根的个数，不能保证根所在的位置。'],demo:a=>{
      const g=plot(a,[-.5,2.6,-10,10])
      g.curve(f,-.4,2.35)
      for(const r of roots)g.mark(r,0,1,r<=0?red:gold)
      interval(a,g.X(0),g.X(1),-1.46,false,false,2,sky)
      interval(a,g.X(1),g.X(2),-1.46,false,false,2,green)
      result(a,'Δ = '+delta+' > 0    仍须检查根的位置')
    }}
  }),
]
