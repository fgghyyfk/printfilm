import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {log,log10}=Math
export const logInverseA:Entry[]=[
  adjust('二十五到一百二十五 · 二十七在几次幂之间',['真数',26,35,27],['夹住','换底','代回'],n=>{
    const x=log(n)/log(5)
    return {steps:['五的平方是二十五，五的立方是一百二十五。真数'+n+'在两者之间。','指数在二和三之间，换底计算约为'+roundTrig(x)+'。','五的这个次幂等于'+n+'。用未舍入的指数代回校验。'],demo:a=>{
      const g=plot(a,[0,3.15,0,135])
      g.curve(t=>5**t,0,3)
      g.mark(2,25,0,cream);g.mark(3,125,0,cream)
      g.trace(t=>5**t,2,x)
      g.project(x,n,2,green);g.mark(x,n,2,gold)
      result(a,'5^x = '+n+'    x ≈ '+roundTrig(x))
    }}
  }),
  adjust('把二和三的常用对数拼成六的刻度',['第二个因数',1,5,3],['读数','相接','反查'],n=>({
    steps:['在一到十的常用对数尺上，二离起点约零点三零一单位。','从二出发，再向右移动'+n+'的常用对数所对应的距离。','相加约为'+roundTrig(log10(2*n))+'，反查得到'+2*n+'。'],
    demo:a=>{
      const X=(x:number)=>-3.62+7.24*log10(x)
      a.rod([X(1),0,0],[X(10),0,0],.036,cream,0,'对数尺')
      for(let i=1;i<=10;i++){
        a.rod([X(i),-.19,0],[X(i),.19,0],.021,cream,0,'刻度 '+i)
        a.label(String(i),[X(i),-.5],0,.31)
      }
      segment(a,X(1),X(2),.53,0,sky,'第一段')
      segment(a,X(2),X(2*n),.53,1,gold,'第二段')
      a.move(a.ball(X(2),.53,.18,.108,gold,1,'终点'),1,[X(2*n),.53])
      a.ring(X(2*n),0,.17,.196,green,2,'反查乘积')
      result(a,'lg 2 + lg '+n+' = lg '+2*n)
    }
  })),
  adjust('任意三底轮换 · 三个比相乘为什么恒为一',['第三个底数',2,8,5],['条件','换底','相消'],n=>({
    steps:['三个数都为正且不等于一。示例依次取二、三、'+n+'，循环作底数和真数。','统一换成自然对数之比。每个数的自然对数恰好在分子、分母各出现一次。','三个分母都不为零，逐对约掉，乘积是一。这个证明也适用于小于一的合法底数。'],
    demo:a=>{
      const values=[2,3,n],colors=[sky,gold,green]
      for(const j of range(3)){
        const x=(j-1)*2.46,k=(j+1)%3
        a.rod([x-1,0,0],[x+1,0,0],.023,cream,0,'分数线')
        for(const [i,u] of [[j,-.53],[k,.53]]){
          const len=log(values[i])*.85
          a.box(x,u,0,len,.22,.28,colors[i],0,'自然对数 '+roundTrig(log(values[i])))
          a.label('ln '+values[i],[x,2.15*u],0,.33)
        }
        a.move(a.ball(x,.53,.24,.11,colors[k],1,'相同因子配对'),1,[(k-1)*2.46,-.53,.24],.49)
        a.rod([x-.38,-.82,.24],[x+.38,-.22,.24],.04,red,2,'非零因子可以约去')
      }
      result(a,'(ln b/ln a)(ln c/ln b)(ln a/ln c) = 1')
    }
  })),
  adjust('对数乘未知数等于一 · 倒数换底还原幂',['四的幂所要达到的真数',2,8,3],['取倒数','换底','代回'],n=>{
    const x=log(n)/log(4)
    return {steps:['未知数乘以'+n+'为底四的对数等于一，所以未知数是这个对数的倒数。','用换底公式交换底数与真数，指数约为'+roundTrig(x)+'。','四的这个次幂等于'+n+'，负指数给出它的倒数，两者之和约为'+roundTrig(n+1/n)+'。'],demo:a=>{
      const g=plot(a,[-1.7,1.7,0,9])
      g.curve(t=>4**t,-1.62,1.56)
      g.trace(t=>4**t,-x,x)
      g.mark(-x,1/n,2,green);g.mark(x,n,2,green)
      result(a,'4^x + 4^(−x) = '+n+' + 1/'+n)
    }}
  }),
  adjust('把底数取倒数 · 换底以后谁变号',['底数',2,6,2],['互换','变号','检验'],n=>({
    steps:['先看以'+n+'为底二的对数，约为'+roundTrig(log(2)/log(n))+'。','新底数是原底数的倒数。换底公式中分母变号，分子不变。','所以两个对数互为相反数，以同一个数为底的两个幂相乘时指数和为零，结果是1。'],demo:a=>{
      const g=plot(a,[-1.25,1.25,0,7]),x=log(2)/log(n)
      g.curve(t=>n**t,-1,1)
      g.curve(t=>n**(-t),-1,1,1,gold)
      a.move(a.ball(g.X(x),g.Y(2),.16,.11,green,1,'相反数'),1,[g.X(-x),g.Y(2)])
      a.rod(g.point(-x,2),g.point(x,2),.039,green,2,'关于纵轴对称')
      result(a,n+'^x × '+n+'^(−x) = 1')
    }
  }))
]
