import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { sky,green,gold,red,cream } from './stage.ts'
import { bead,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { roundTrig } from './unitPointA.ts'

export const domainOutputB:Entry[]=[
  adjust('每个输入都要有且只有一个输出',['中间输入连出的线数',0,2,1],['取遍','唯一','判定'],n=>({
    steps:['左边三个数构成定义域的候选集合。最上、最下两个数都对应右边的一。','从中间的零画出'+n+'条连线。'+(!n?'没有连线，缺少输出。':n===1?'只有一个输出。':'同时连到两个不同的值。'),'两个输入可以共用一个输出，但不能有输入没有输出，或同时对应多个输出。'+(n===1?'这次是函数。':'这次不是函数。')],
    demo:a=>{
      for(const j of [-1,0,1])bead(a,-2.69,.26-j*1.39,String(j))
      for(const v of [0,1])bead(a,2.69,1.07-v*1.62,String(v),0,green)
      for(const j of [-1,1])a.rod([-2.32,.26-j*1.39,0],[2.32,-.55,0],.03,cream,0,'对应到一')
      for(let j=0;j<n;j++){
        a.rod([-2.32,.26,0],[2.32,1.07-j*1.62,0],.035,gold,1,'零的输出 '+j)
        a.move(a.ball(-2.32,.26,.16,.11,gold,1,'追踪'),1,[2.32,1.07-j*1.62])
      }
      a.ring(-2.69,.26,.18,.45,gold,1,'考察零')
      a.ring(2.69,1.07,.18,.47,n===1?green:red,2,'检查对应')
      result(a,n===1?'f(−1) = f(1) = 1    f(0) = 0':n?'0 → 0    0 → 1':'0 没有输出')
    }
  })),
  adjust('从依赖关系到有序对 · 同一规则的几种写法',['输入',-2,2,1],['变化','对应','关系'],n=>({
    steps:['从变量变化的角度看，输入变一，输出就变二。这里输出比输入的两倍多一。','用对应的语言，输入'+n+'唯一地得到'+(2*n+1)+'。','用集合的语言，把输入输出组成有序对。所有这样的有序对构成图象。函数名改了，定义域和对应都相同，仍是同一个函数。'],
    demo:a=>{
      const g=plot(a,[-3,3,-5,7]),f=(x:number)=>2*x+1
      g.curve(f,-3,3);g.trace(f,-2,n)
      a.rod(g.point(0,f(n)),g.point(n||.02,f(n)),.032,cream,1,'对应的纵坐标')
      a.ring(g.X(n),g.Y(f(n)),.2,.19,green,2,'有序对')
      result(a,'f(x) = 2x + 1    ('+n+', '+f(n)+')')
    }
  })),
  adjust('平方再开方 · 与哪一条折线完全重合',['输入',-4,4,-3],['定义域','配对','相同函数'],n=>({
    steps:['实数的平方总非负，先平方再开平方与取绝对值都允许输入全部实数。','输入'+n+'，平方得'+n*n+'，取算术平方根得到'+Math.abs(n)+'。','正负两侧都与绝对值相同，零也相同。两个函数的定义域、对应关系都相同。'],
    demo:a=>{
      const g=plot(a,[-5,5,-1,5])
      g.curve(x=>Math.sqrt(x*x),-4,4);g.trace(Math.abs,-4,n)
      for(const j of [-1,1])a.rod(g.point(0,0),g.point(j*4,4),.021,green,2,'绝对值图象')
      g.mark(n,Math.abs(n),2,gold)
      result(a,'√(x²) = |x| = '+Math.abs(n))
    }
  })),
  adjust('先看根号再看分母 · 负一能留下吗',['试代数',-3,5,-1],['开方','分母','结果'],n=>({
    steps:['分母是输入加一的算术平方根。先要求输入不小于负一。','取'+n+'。'+(n< -1?'被开方数为负。':n===-1?'可以开方，但分母为零。':'分母为正，函数值约'+roundTrig(1/Math.sqrt(n+1))+'。'),'合并限制，只能取大于负一的实数。空心端点表示负一要去掉。'],
    demo:a=>{
      const x=axis(a,-3,5,-.86)
      for(const j of [0,1]){
        const y=1.57-.91*j
        segment(a,x(-1),x(5),y,j,j?green:sky,'开方要求与分母要求')
        endPoint(a,x(-1),y,!j,j,cream)
      }
      a.move(a.ball(x(n),1.57,.13,.159,n> -1?gold:red,1,'试代 '+n),1,[x(n),.66])
      a.ring(x(n),-.86,.2,.206,n> -1?green:red,2,'最终判定')
      result(a,'f(x) = 1/√(x + 1)    x > −1')
    }
  })),
  adjust('分式相加 · 其中一个没定义还能求和吗',['试代数',-5,3,-2],['第一项','第二项','取交集'],n=>({
    steps:['第一项是输入的倒数，所以排除零。第二项是输入加二的倒数，所以排除负二。','取'+n+'，两个分母为'+n+'和'+(n+2)+'。'+(n*(n+2)?'两项之和约为'+roundTrig(1/n+1/(n+2))+'。':'至少一个分母为零，不可求和。'),'两个条件要同时满足。实数轴上挖去负二与零，留下三个开区间。'],
    demo:a=>{
      const x=axis(a,-5,3,-1.07)
      for(const [j,d] of [0,-2].entries()){
        const y=1.72-.8*j
        for(const u of [-5,3])segment(a,x(d)+Math.sign(u-d)*.14,x(u),y,j,j?gold:sky,'单个分式有定义')
        endPoint(a,x(d),y,false,j,cream)
      }
      for(const [u,v] of [[-5,-2],[-2,0],[0,3]])segment(a,x(u)+.12,x(v)-.12,.11,2,green,'两个分式都有定义')
      for(const d of [-2,0])endPoint(a,x(d),.11,false,2,red)
      a.rod([x(n),-1.07,.17],[x(n),1.96,.17],.028,n*(n+2)?green:red,2,'代入 '+n)
      result(a,'g(x) = 1/x + 1/(x + 2)    x ≠ −2, 0')
    }
  })),
  adjust('负根号二和三 · 先看输出再找输入',['选择负根号二或三',1,2,1],['目标','反求','验证'],n=>{
    const v=n===1?-Math.SQRT2:3
    return {steps:['输出是输入加一的非负平方根。目标先后考虑负根号二和三。',n===1?'若直接平方会得到输入一。但一代回去输出是正根号二，与目标符号相反。':'要求输出三，平方得输入加一等于九，输入为八。','负根号二不在值域中，三在值域中。反求之后还要检查原式的符号。'],demo:a=>{
      const g=plot(a,[-2,10,-2,4])
      g.curve(x=>Math.sqrt(x+1),-1,10)
      g.curve(()=>v,-1,10,1,gold,'目标输出');g.trace(()=>v,-1,n===1?1:8)
      g.mark(n===1?1:8,Math.abs(v),2,n===1?red:green)
      result(a,n===1?'√(1 + 1) = √2 ≠ −√2':'√(8 + 1) = 3')
    }}
  }),
  adjust('一个分式的三个函数值 · 先平方再加一',['输入编号',1,3,3],['输入','分母','取倒数'],n=>{
    const t=[-1,0,2][n-1],f=(x:number)=>1/(x*x+1)
    return {steps:['三个输入分别为负一、零、二。选第'+n+'项，对应'+t+'。','输入平方以后再加一，分母为'+(t*t+1)+'。','取倒数得到'+f(t)+'。三个数值依次为二分之一、一、五分之一。'],demo:a=>{
      const g=plot(a,[-3,3,-.15,1.2])
      g.curve(f,-3,3);g.trace(f,-3,t)
      for(const x of [-1,0,2])a.ring(g.X(x),g.Y(f(x)),.2,x===t?.222:.113,x===t?gold:green,2,'函数值 '+f(x),.032)
      result(a,'f('+t+') = 1 / ('+t*t+' + 1) = '+f(t))
    }}
  }),
  adjust('假定函数值已知 · 反求平方还能非负吗',['候选函数值的五倍',-2,15,15],['设输出','反求','值域'],n=>{
    const v=n/5,ok=v>0&&v<=1
    return {steps:['分子是一，分母是输入平方加一。函数值必为正。当前候选输出为'+v+'。',!n?'零不能取倒数，原分式也不可能等于零。':'反求输入的平方，等于候选的倒数减一，约为'+roundTrig(1/v-1)+'。'+(ok?'非负，有实数输入。':'得到负数，无实数输入。'),'正的候选不能超过一，零不可取，一可以取。因此值域为左开右闭的零到一。'],demo:a=>{
      const g=plot(a,[-3,3,-.6,3.2]),f=(x:number)=>1/(x*x+1)
      g.curve(f,-3,3);g.curve(()=>v,-3,3,1,gold,'候选输出');g.trace(()=>v,-3,0)
      if(ok)for(const x of (v===1?[0]:[-Math.sqrt(1/v-1),Math.sqrt(1/v-1)]))g.mark(x,v,2,green)
      else a.ring(g.X(0),g.Y(v),.2,.193,red,2,'无交点')
      result(a,n?'x² = 1/t − 1 ≥ 0    0 < t ≤ 1':'t ≠ 0    0 < t ≤ 1')
    }}
  })
]
