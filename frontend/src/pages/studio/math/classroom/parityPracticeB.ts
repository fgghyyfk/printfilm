import type { Entry } from './books.ts'
import { adjust,result,axis,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red } from './stage.ts'
import { reflect } from './reflectRuleB.ts'
import { compareOpposites } from './mirrorOrderB.ts'

export const parityPracticeB:Entry[]=[
  adjust('输入都能配对 · 足以证明奇性吗',['正输入',1,4,2],['假设','检验','反例'],n=>({
    steps:['全体实数关于原点对称。考察平方函数。','输入'+n+'和'+(-n)+'，两边都得到正数'+n*n+'。','两个正数不可能互为相反数。这就是反例，定义域对称不能保证函数为奇函数。'],
    demo:a=>{
      const g=plot(a,[-5,5,-17,17])
      g.curve(x=>x*x,-4,4);g.mark(n,n*n,0,sky)
      a.move(a.ball(g.X(n),g.Y(n*n),.17,.11,gold,1,'实际对应点'),1,g.point(-n,n*n),.3)
      g.mark(-n,-n*n,2,red,true)
      a.rod(g.point(-n,n*n),g.point(-n,-n*n),.03,red,2,'高度不符')
      result(a,'f(−'+n+') ≠ −f('+n+')')
    }
  })),
  adjust('从奇函数定义 · 读出成对的输入',['给定输入',1,4,3],['任取','反向','必要性'],n=>({
    steps:['若已知函数是奇函数，任取定义域中的数，这次取'+n+'。','要比较两个相反输入的函数值，'+(-n)+'也必须在定义域中。','这对定义域内每个数都成立，因此定义域关于原点对称是奇性的必要条件。'],
    demo:a=>{
      const X=axis(a,-4,4,-.6)
      segment(a,X(0),X(n),.37,0,sky,'选定距离')
      segment(a,X(0),X(-n),.37,1,green,'同样距离')
      for(const x of [n,-n])a.move(a.ball(0,.37,.17,.14,gold,2,'成对出现'),2,[X(x),-.6,.17],.73)
      result(a,'x ∈ D    ⇒    −x ∈ D')
    }
  })),
  adjust('从纵轴对称的图 · 反推偶性',['横向距离',1,4,3],['图上点','对应点','定义'],n=>({
    steps:['假设函数图象关于纵轴对称。从图上任选一点，示例横坐标取'+n+'。','关于纵轴的对称点必在图上，它的横坐标为'+(-n)+'，高度与原来一样。','每个输入的输出唯一，所以对任一输入，它的相反数也有定义，且两值相等。函数为偶函数。'],
    demo:a=>reflect(a,x=>Math.sqrt(16-x*x),n,false,4,5)
  })),
  adjust('输入加立方 · 两项都换号',['正整数',1,3,2],['定义域','代入','判断'],n=>({
    steps:['输入取任意实数，输入和它的立方相加。','代入'+n+'得到'+(n+n**3)+'。代入它的相反数，两项一起取相反数。','整个和也换号，对所有实数成立，所以是奇函数。'],
    demo:a=>reflect(a,x=>x+x**3,n,true,3,32)
  })),
  adjust('平方前的负号 · 会把偶函数变奇吗',['正整数',1,4,2],['原式','成对计算','判断'],n=>({
    steps:['输出等于先平方再取相反数。','正负'+n+'的平方都为'+n*n+'，取相反数后都为'+(-n*n)+'。','负号同时作用在两个相等的数上，仍然相等，函数保持偶性。'],
    demo:a=>reflect(a,x=>-x*x,n,false,4,18)
  })),
  adjust('立方加一 · 对称中心移到哪里',['正输入',1,3,1],['原点','对称点','结论'],n=>({
    steps:['把立方曲线向上平移一个单位。输入零得到一，已经不可能为奇函数。','取'+n+'，输出为'+(n**3+1)+'。取相反输入，输出为'+(1-n**3)+'，也不相等。','它既非奇函数也非偶函数。两个对应点的中点固定在纵轴高度一处。'],
    demo:a=>{
      const g=plot(a,[-4,4,-30,30]),f=(x:number)=>x**3+1
      g.curve(f,-3,3);g.mark(0,1,0,gold)
      g.trace(f,-n,n)
      a.rod(g.point(-n,f(-n)),g.point(n,f(n)),.04,green,2,'关于零和一对称')
      a.ring(0,g.Y(1),.21,.185,gold,2,'对称中心')
      result(a,'f(x) + f(−x) = 2    f(0) = 1')
    }
  })),
  adjust('分母平方加一 · 再看区间是否对称',['右边输入的两倍',1,4,3],['截取','检查','反例'],n=>{
    const x=n/2,f=(v:number)=>1/(1+v*v)
    return {steps:['把平方加一的倒数限制在从负一到二的闭区间。','选'+x+'，它的相反数'+(x>1?'不在这个区间。':'也在这个区间，两者输出相同。'),'无论怎样选，二在区间而负二不在。限定后的定义域不对称，所以既不奇也不偶。'],demo:a=>{
      const g=plot(a,[-2.5,2.5,-.2,1.3]);g.curve(f,-1,2)
      g.trace(f,0,x);g.mark(-x,f(-x),1,x>1?red:green,x>1)
      g.mark(-2,.2,2,red,true);g.mark(2,.2,2,gold)
      a.rod(g.point(-2,.2),g.point(2,.2),.021,red,2,'缺少左端对应点')
      result(a,'D = [−1, 2]    −2 ∉ D')
    }}
  }),
  compareOpposites(false,true),compareOpposites(true,true),
  adjust('零处不为零 · 还能是哪类函数',['非零常数',1,5,2],['必要条件','构造','验证'],n=>({
    steps:['设定义域为全体实数，且输入零的输出是'+n+'。这和奇函数在零处的必要条件矛盾。','可以构造一个偶函数。让每个实数都对应常数'+n+'。','任意一对相反输入都输出相同数，满足偶性。零处非零排除了奇性，但不能据此断定一定是偶函数。'],
    demo:a=>{
      const g=plot(a,[-4,4,-6,6])
      g.mark(0,n,0,sky);g.mark(0,-n,0,red,true)
      g.curve(()=>n,-4,4,1,green)
      for(const d of [-1,1])g.trace(()=>n,0,d*3,2,gold)
      result(a,'f(x) = '+n+'    f(0) ≠ 0')
    }
  }))
]
