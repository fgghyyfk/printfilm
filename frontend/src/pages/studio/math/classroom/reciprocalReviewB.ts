import type { Entry } from './books.ts'
import { adjust,result,axis } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const quotientB=(x:number)=>Math.abs(x)===1?undefined:(1+x*x)/(1-x*x)
export const inversePairB=(x:number)=>!x||Math.abs(x)===1?undefined:[x,1/x]
export const reciprocalReviewB:Entry[]=[
  adjust('左右代入 · 分子和分母各自怎样变化',['输入绝对值的两倍',0,5,3],['分子','分母','结论'],n=>{
    const x=n/2,y=quotientB(x)
    return {steps:['横坐标变号，平方不变。取绝对值为'+x+'的输入，分子为'+(1+x*x)+'。','分母为'+(1-x*x)+'。'+(y===undefined?'这两个输入都不允许。':'分母也保持原值，商约为'+roundTrig(y)+'。'),'原函数定义域排除正负一，其余每对相反输入都有相同的输出，所以是偶函数。'],demo:a=>{
      const g=plot(a,[-2.8,2.8,-6,8])
      for(const d of [-1,1]){
        g.curve(t=>1+t*t,0,x===0?d*2.5:d*x,0,sky,'分子')
        g.curve(t=>1-t*t,0,d*2.5,1,gold,'分母')
        g.mark(d*x,1-x*x,1,cream)
        if(y===undefined)a.ring(g.X(d),g.Y(0),.22,.19,red,2,'分母为零')
        else g.mark(d*x,y,2,green)
      }
      result(a,y===undefined?'x = ±1   分母为 0':'f(−'+x+') = f('+x+')')
    }}
  }),
  adjust('零能代入原式 · 能否代入倒数式',['试验整数',-3,3,0],['原式','倒数','共同范围'],x=>{
    const ok=Math.abs(x)!==1
    return {steps:['先查原式。取'+x+'，'+(ok?'分母不是零。':'分母为零，不能代入。'),x===0?'零没有倒数。即使原式在零处等于一，也不能把零传给倒数式。':ok?'它的倒数约为'+roundTrig(1/x)+'，仍在原定义域。':'正负一的倒数还是它本身，仍不能代入。','两个式子要同时有意义，必须排除负一、零和一。'],demo:a=>{
      const X=axis(a,-3,3,-.98)
      for(const i of [-1,1])a.ring(X(i),1.7,0,.166,red,0,'原式排除')
      a.ball(X(x),1.7,.11,.132,ok?sky:red,0,'选中的原输入')
      if(x)a.move(a.ball(X(x),1.7,.25,.13,gold,1,'换成倒数'),1,[X(1/x),.78,.25])
      else a.ring(X(0),.78,.1,.211,red,1,'零不能取倒数')
      for(const i of [-1,0,1])a.ring(X(i),-.11,0,.168,red,2,'共同排除')
      a.move(a.ball(X(x),.78,.21,.115,inversePairB(x)?green:red,2,'最后判定'),2,[X(x),-.53,.25])
      result(a,'x ≠ −1, 0, 1')
    }}
  }),
  adjust('倒数把外侧送到内侧 · 两个函数值为何相反',['带符号输入序号',1,6,2],['定位','同乘','比较'],n=>{
    const x=[-3,-2,-1.5,1.5,2,3][n-1],u=1/x
    const y=quotientB(x)!,z=quotientB(u)!
    return {steps:['输入为'+x+'，在两个禁点之外。倒数约为'+roundTrig(u)+'，在负一到一内部，但不为零。','把倒数代入，分子分母同乘原输入的平方。分子仍是平方加一，分母变成平方减一。','两次结果分别约为'+roundTrig(y)+'、'+roundTrig(z)+'。分母互为相反数，商也互为相反数。'],demo:a=>{
      const g=plot(a,[-3.5,3.5,-4,4]),f=(t:number)=>quotientB(t)!
      for(const [l,r] of [[-3.3,-1.3],[-.75,.75],[1.3,3.3]])g.curve(f,l,r,0,sky,'原式的一段')
      g.mark(x,y,0,cream)
      a.move(a.ball(g.X(x),g.Y(y),.18,.122,gold,1,'取倒数'),1,[g.X(u),g.Y(z),.18],.4)
      for(const t of [x,u])a.rod(g.point(t,0),g.point(t,f(t)),.053,green,2,'高度相反')
      result(a,'f('+x+') + f(1 / '+x+') = 0')
    }}
  }),
  adjust('为什么图中两支之间空了一段',['目标高度的两倍',-6,6,0],['目标','反求平方','判断'],n=>{
    const y=n/2,q=y===-1?undefined:(y-1)/(y+1)
    return {steps:['扩展问题，能否让原分式等于'+y+'？先排除分母为零的输入。',q===undefined?'移项后得到零等于负二，矛盾。':'移项得到输入的平方约为'+roundTrig(q)+'。',q===undefined||q<0?'这个高度无解。原函数不能取到从负一到一之间左闭右开的值。':q===0?'输入为零时取得一。':'这个平方值为正，且不等于一，两个相反输入都满足。'],demo:a=>{
      const g=plot(a,[-3.5,3.5,-4,4]),f=(t:number)=>quotientB(t)!
      for(const [l,r] of [[-3.35,-1.3],[-.76,.76],[1.3,3.35]])g.curve(f,l,r)
      g.curve(()=>y,-3.25,3.25,1,gold,'目标高度')
      if(q===undefined||q<0)a.ring(g.X(0),g.Y(y),.18,.185,red,2,'没有交点')
      else for(const d of q?[1,-1]:[1])g.mark(d*Math.sqrt(q),y,2,green)
      result(a,'值域 (−∞, −1) ∪ [1, +∞)')
    }}
  }),
  adjust('唯一零点的两侧 · 看分子还是看整式',['输入的两倍',1,9,6],['分母','分子','范围'],n=>{
    const x=n/2,f=(t:number)=>(2*t-5)/(t*t+1)
    return {steps:['横坐标平方加一永远为正，分式的正负号只取决于分子。','取'+x+'，分子为'+(n-5)+'，'+(n<5?'分式为负。':n===5?'商为零。':'分式为正。'),'在整个实数范围也只有二点五这个零点。限制在二到三之间时，左侧为负，右侧为正。'],demo:a=>{
      const g=plot(a,[-.1,5,-4,1])
      g.curve(f,.34,4.8,0,sky,'分式')
      g.trace(f,.34,x,1)
      g.curve(f,2,2.5,2,red,'负值一侧')
      g.curve(f,2.5,3,2,green,'正值一侧')
      g.mark(2.5,0,2,gold)
      result(a,'2x − 5 = '+(n-5)+'   f(x) ≈ '+roundTrig(f(x)))
    }}
  }),
]
