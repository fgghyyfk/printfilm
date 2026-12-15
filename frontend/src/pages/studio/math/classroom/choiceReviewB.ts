import { type Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'

export const choiceReviewB:Entry[]=[
  adjust('分母大小已知 · 同一个分子能不能任取',['共同分子',-5,5,-2],['倒数','同乘','反例'],n=>({
    steps:['取四大于二，两个分母都为正，四分之一小于二分之一。','同乘'+n+'，分别得到'+n/4+'和'+n/2+'。',n<0?'乘负数方向反转，左边大于右边。还要考虑零和正数，不能直接断言恒大于。':n===0?'分子为零，两边相等，严格大于不成立。':'乘正数方向不变，左边更小，不能推出大于。'],
    demo:a=>{
      const g=plot(a,[-6,6,-3.4,3.4])
      for(const d of [2,4]){
        const f=(x:number)=>x/d
        g.curve(f,-6,6,0,d===2?sky:green,'分母为 '+d)
        g.trace(f,1.2,n)
        a.ring(g.X(n),g.Y(f(n)),.2,d===2?.155:.225,d===2?sky:green,2,'商为 '+f(n),.029)
      }
      result(a,n+'/4 '+(n<0?'>':n?' < ':' = ')+n+'/2')
    }
  })),
  adjust('正数作乘数 · 乘积能小于较小数的平方吗',['较大数',3,7,5],['两边','乘二','比较'],n=>({
    steps:['取两个正数'+n+'和二。把它们作为两个长方形的底边。','高度都取二。一个面积是'+2*n+'，另一个是四。','底边更长的面积更大。同乘较小的正数，乘积应当大于较小数的平方。'],
    demo:a=>{
      for(const [i,d] of [n,2].entries()){
        const y=1.02-1.59*i
        segment(a,-2.72,-2.72+.77*d,y-.43,0,cream,'底边 '+d)
        const b=a.box(-2.72+.385*d,y,0,.77*d,.86,.19,i?sky:green,1,'面积 '+2*d)
        a.animate(1,t=>{b.scale.y=t;b.position.y=y-.43+.43*t})
      }
      a.box(-1.18+(n-2)*.385,1.02,.19,(n-2)*.77,.86,.08,gold,2,'多出的面积 '+2*(n-2))
      result(a,n+' × 2 > 2²')
    }
  })),
  adjust('四个距离条件 · 先辨中心再看半径',['选项序号',1,4,4],['读式','端点','核对'],n=>{
    const middle=[-10,10,-30,30][n-1],r=n<=2?50:20
    return {steps:['第'+n+'种写法表示到'+middle+'的距离严格小于'+r+'。绝对值里的加号对应负的中心。','向左右各量一次，开区间两端是'+(middle-r)+'和'+(middle+r)+'。','题给区间是十到五十，不含端点。中心必须是三十，半宽是二十，所以选第四种。'],demo:a=>{
      const x=axis(a,-60,60,-1.18,20)
      a.ball(x(middle),1.48,.14,.139,gold,0,'中心 '+middle)
      for(const d of [-1,1]){
        const pos=x(middle+d*r)
        segment(a,x(middle),pos,1.48,1,sky,'半径 '+r)
        a.ring(pos,1.48,.14,.126,cream,1,'不取',.034)
        a.ring(x(30+20*d),.23,.14,.126,cream,2,'目标端点',.034)
      }
      segment(a,x(10),x(50),.23,2,green,'目标区间')
      result(a,'|x − 30| < 20    ⇔    10 < x < 50')
    }}
  }),
  adjust('两边减一再取倒数 · 哪里断开了',['较小数的两倍',1,5,2],['平移','断点','分类'],n=>{
    const x=n/2,f=(t:number)=>1/(t-1)
    return {steps:['较大数固定为三，较小数为'+x+'，两数都为正。两边减一后，分别为二和'+(x-1)+'。',n===2?'较小数减一为零，倒数无意义。':n===1?'平移后异号，取倒数后左边为正，右边为负。':'平移后同为正数，取倒数后左边较小。','原有正数条件不足以保证平移后仍同号且非零。图中的两段不能跨过一连接。'],demo:a=>{
      const g=plot(a,[0,3.5,-4.3,4.3])
      g.curve(f,0,.76);g.curve(f,1.24,3.5,0,green,'一右侧')
      g.trace(f,3.5,3)
      a.rod(g.point(1,-4.1),g.point(1,4.1),.023,red,1,'输入一时没有定义')
      if(n===2)a.ring(g.X(1),g.Y(0),.15,.171,red,2,'分母为零')
      else g.mark(x,f(x),2,sky)
      result(a,n===2?'1 / 0 无意义':'1/2 '+(n<2?'>':'<')+' 1/('+x+' − 1)')
    }}
  })
]
