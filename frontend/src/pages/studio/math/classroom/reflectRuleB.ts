import type { Entry } from './books.ts'
import { adjust,result,signed,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 绕纵轴翻面对照偶函数，绕垂直黑板的轴转半圈对照奇函数。
export function reflect(a:Stage,f:(x:number)=>number,x:number,odd:boolean,r:number,h:number,lo=0){
  const g=plot(a,[-r*1.17,r*1.17,-h,h])
  g.curve(f,lo,r,0,sky,'已知右半图')
  g.mark(x,f(x),0,gold)
  const copy=a.group(g.X(0),g.Y(0),.11,1,odd?'绕原点半周':'沿纵轴翻面')
  for(const i of range(41)){
    const u=lo+(r-lo)*i/40
    copy.add(a.ball(g.X(u)-g.X(0),g.Y(f(u))-g.Y(0),0,.047,green))
  }
  copy.add(a.ball(g.X(x)-g.X(0),g.Y(f(x))-g.Y(0),.1,.109,gold))
  a.animate(1,t=>{if(odd)copy.rotation.z=t*pi;else copy.rotation.y=-t*pi})
  g.curve(f,-r,-lo,2,green,'检验另一侧')
  a.rod(g.point(x,f(x)),g.point(-x,f(-x)),.024,cream,2,'两个对应点')
  g.mark(-x,f(-x),2,gold)
  result(a,'f('+signed(-x)+') ≈ '+signed(roundTrig(f(-x)))+'    f('+x+') ≈ '+signed(roundTrig(f(x))))
}
export const reflectRuleB:Entry[]=[
  ...[false,true].map(odd=>adjust(odd?'原点旋转半圈 · 两个坐标同时变号':'关于纵轴对折 · 高度会改变吗',['原纵坐标',-4,4,3],['定位','变换','读坐标'],y=>({
    steps:['放置一点，横坐标负二，纵坐标'+y+'。',odd?'绕原点旋转半周。两点连线的中点应该是原点。':'沿纵轴翻面。两点到纵轴距离相等，高度不变。','新点的横坐标是二，纵坐标是'+(odd?-y:y)+'。'+(odd?'两个坐标都取相反数。':'只把横坐标取相反数。')],
    demo:a=>{
      const g=plot(a,[-4,4,-5,5]),v=odd?-y:y
      g.mark(-2,y,0,sky)
      const pivot=a.group(g.X(0),g.Y(0),.13,1,'变换')
      pivot.add(a.rod([0,0,0],[g.X(-2),g.Y(y)-g.Y(0),0],.032,cream),a.ball(g.X(-2),g.Y(y)-g.Y(0),0,.131,gold))
      a.animate(1,t=>{if(odd)pivot.rotation.z=t*pi;else pivot.rotation.y=t*pi})
      a.rod(g.point(-2,y),g.point(2,v),.035,green,2,'对称点连线')
      g.project(2,v,2)
      result(a,'(−2, '+signed(y)+')  →  (2, '+signed(v)+')')
    }
  }))),
  adjust('平方表 · 相反数放在同一行',['正输入',1,3,2],['配对','平方','镜像'],n=>({
    steps:['选一、二、三中的'+n+'和它的相反数配对。','两数平方都等于'+n*n+'。换任意实数，两个负号也会相消。','定义域是全体实数，输入成对，成对的输出相等，所以平方函数是偶函数。'],
    demo:a=>reflect(a,x=>x*x,n,false,3,10)
  })),
  adjust('绝对值的倒数 · 偶函数可以缺原点吗',['正输入',1,3,3],['分母','同值','对称'],n=>({
    steps:['取一、二、三及其相反数，分别求绝对值的倒数。零不能作分母。','输入正负'+n+'，输出都约为'+roundTrig(1/n)+'。两条曲线都在横轴上方。','非零实数的集合仍然关于原点对称。相反数的绝对值一样，因此这个函数是偶函数。'],
    demo:a=>reflect(a,x=>1/Math.abs(x),n,false,3.4,4.2,.25)
  })),
  adjust('立方曲线 · 高度与左右一起翻转',['正输入',1,3,2],['正值','相反数','奇性'],n=>({
    steps:['正'+n+'的立方是'+n**3+'。','原点旋转半周后，横坐标变成'+(-n)+'，高度也变成'+(-(n**3))+'。','任意实数换成相反数，立方也变为相反数。图象关于原点对称，它是奇函数。'],
    demo:a=>reflect(a,x=>x**3,n,true,3,29)
  })),
  adjust('倒数两支 · 奇函数一定经过原点吗',['正输入',1,4,2],['排零','变号','定义域'],n=>({
    steps:['倒数的定义域排除零，但任意非零实数的相反数仍然允许输入。','取'+n+'的倒数约为'+roundTrig(1/n)+'，相反数的倒数也与它互为相反数。','两支关于原点对称，函数为奇函数。零不在定义域内，所以图象不经过原点。'],
    demo:a=>reflect(a,x=>1/x,n,true,4,4.2,.25)
  })),
  ...[false,true].map(odd=>adjust(odd?'奇数次幂 · 配对后剩一个负号':'偶数次幂 · 负号两两抵消',['正整数序号',1,5,2],['次数','换号','归类'],n=>{
    const p=2*n-(odd?1:0)
    return {steps:['正整数取'+n+'，幂的次数取'+p+'。','自变量换成相反数后，乘积多出'+p+'个负号。',odd?'两两配对还剩一个负号，输出变成原来的相反数，所以是奇函数。':'负号全部两两抵消，输出不变，所以是偶函数。'],demo:a=>reflect(a,x=>x**p,1,odd,1.1,2.8)}
  })),
  adjust('一、三、五次项相加 · 负号能否一起提出',['正输入',1,3,2],['合并','提负号','判断'],n=>{
    const f=(x:number)=>x+x**3+x**5
    return {steps:['输入、输入的立方和五次方相加。代入'+n+'得到'+f(n)+'。','把输入换成相反数，每一项都变号，三项的和变成'+f(-n)+'。','整个式子可以提出一个负号，且定义域为全体实数，所以它是奇函数。'],demo:a=>reflect(a,f,n,true,n+.1,f(n+.1)+1)}
  }),
  adjust('平方加一 · 竖直平移是否破坏轴对称',['正输入',1,3,2],['上移','比较','结论'],n=>({
    steps:['把平方曲线整体向上移动一个单位。','输入正负'+n+'，两个输出都等于'+(n*n+1)+'。','对任意输入都成立。加常数不改变关于纵轴的对称性，得到的仍是偶函数。'],
    demo:a=>reflect(a,x=>x*x+1,n,false,3,11)
  })),
  adjust('输入加一 · 一对点同时否定两种对称',['正输入',1,4,1],['定义域','检验','反例'],n=>({
    steps:['输入加一的定义域是全体实数，允许成对输入。','代入'+n+'和'+(-n)+'，输出为'+(n+1)+'和'+(1-n)+'，它们不相等。','两个值的和为二，互不为相反数。这个函数既不是偶函数，也不是奇函数。'],
    demo:a=>{
      const g=plot(a,[-5,5,-6,6])
      g.curve(x=>x+1,-5,5);g.mark(n,n+1,0,gold)
      g.trace(x=>x+1,n,-n)
      for(const d of [-1,1])g.mark(-n,d*(1+n),2,red,true)
      g.mark(-n,1-n,2,green)
      result(a,'f(x) + f(−x) = 2     f(x) − f(−x) = '+2*n)
    }
  })),
  adjust('只留负一到三 · 还能靠平方断定偶性吗',['试配对的数',1,3,3],['截断','试配对','全域'],n=>({
    steps:['只保留负一到三的闭区间内的平方曲线。','检查'+n+'与它的相反数。'+(n===1?'这两个数都在区间内。':'负'+n+'没有包含在区间里。'),'三在定义域内，负三不在。整个定义域不能配对，因此既不奇也不偶。'],
    demo:a=>{
      const g=plot(a,[-4,4,-1,10]),f=(x:number)=>x*x
      g.curve(f,-1,3);g.mark(n,n*n,0,gold)
      a.move(a.ring(g.X(n),g.Y(n*n),.18,.151,n===1?green:red,1,'待检查的像'),1,[g.X(-n),g.Y(n*n),.18],.19)
      g.mark(-3,9,2,red,true);g.project(-3,9,2,red)
      result(a,'3 ∈ D    −3 ∉ D')
    }
  })),
  adjust('原点上方另放一点 · 奇性还成立吗',['零处的函数值',-3,3,0],['替换','转半圈','必要条件'],n=>({
    steps:['除零以外，输出等于输入。把输入为零处的输出单独改成'+n+'。','关于原点对称时，这个点要和高度为'+(-n)+'的点对应。',n?'同一输入不能有两个输出，奇性被破坏。':'零恰好等于自己的相反数。奇函数只要在零处有定义，该处就只能取零。'],
    demo:a=>{
      const g=plot(a,[-4,4,-4,4])
      g.curve(x=>x,-4,-.12);g.curve(x=>x,.12,4);g.mark(0,0,0,cream,true)
      g.mark(0,n,0,gold)
      const point=a.ring(0,g.Y(n),.24,.167,green,1,'原点对称像')
      a.animate(1,t=>{point.position.set(-n*.365*Math.sin(pi*t),g.Y(n*Math.cos(pi*t)),.24)})
      a.ring(0,g.Y(0),.22,.242,n?red:green,2,'唯一允许的高度')
      result(a,'f(0) = −f(0)    ⇒    f(0) = 0')
    }
  }))
]
