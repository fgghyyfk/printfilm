import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

function reverse(a:Stage,n:number,sign:number){
  const x=axis(a,-3,3,.19)
  for(const i of range(2)){
    const v=.5+i,y=sign/v,c=1<<i
    a.ball(x(v),1.48,.17,.14,sky,0,'原根 '+v)
    a.label(String(v),[x(v),1.95],0,.32)
    a.move(a.ball(x(v),1.48,.19,.122,n&c?gold:cream,1,'变换后 '+roundTrig(y,4)),1,[x(y),-.85])
    if(n&c)a.rod([x(v),1.48,0],[x(y),-.85,0],.037,green,2,'乘积为 '+sign)
  }
  result(a,'和 = '+(sign<0?'−':'')+'8/3    积 = 4/3')
}
const big=(3+Math.sqrt(5))/2,small=1/big
export const reverseRootsB:Entry[]=[
  adjust('常数与首项交换 · 两根怎样变化',['标出第一根、第二根或两根',1,3,3],['原根','倒数','韦达关系'],n=>({
    steps:['已知两根的和是二，积是四分之三。可用二分之一与二分之三验证。两根都不是零。','把原式除以未知数的平方，交换首尾系数后，根变为原来的倒数。'+['二分之一变为二。','二分之三变成三分之二。','两对数连线，每对相乘为一。'][n-1],'倒数之和等于原和除以原积，得到三分之八。新积为三分之四。'],
    demo:a=>reverse(a,n,1)
  })),
  adjust('首尾互换再改一次项符号 · 哪个量变号',['检查左边、右边或两条连线',1,3,2],['倒数','变号','和与积'],n=>({
    steps:['原来的根是二分之一和二分之三。先取倒数，再把两个新根同时变号。','因为代入相反数只改变一次项符号。'+['左边标出二分之一与负二。','右边标出二分之三与负三分之二。','每条线连接的两数相乘都得负一。'][n-1],'新根之和是负的三分之八。两根都变号，积仍然是三分之四。'],
    demo:a=>reverse(a,n,-1)
  })),
  adjust('两根的立方和 · 一立方体中拿掉六块',['两根和的整数值',2,4,3],['分块','扣除','剩下'],n=>{
    const x=(n+Math.sqrt(n*n-4))/2,y=1/x
    return {steps:['令两根的积为一，和为'+n+'。用这两个根将大立方体沿三个方向切开。','除去两块立方体，另六块的体积和等于三倍根积乘根和，即'+3*n+'。','两根立方和是整体体积'+n**3+'减去'+3*n+'，得到'+(n**3-3*n)+'。原题取根和三。'],demo:a=>{
      const frame=a.group(-.49,.07,0,0,'棱长为两根的和')
      frame.rotation.set(.4,-.52,0)
      for(const i of range(8)){
        const bits=[i&1,(i>>1)&1,i>>2],side=bits.map(b=>.81*(b?y:x))
        const p=bits.map(b=>.405*(b?x:-y)),keep=i===0||i===7
        const b=a.box(p[0],p[1],p[2],side[0]-.02,side[1]-.02,side[2]-.02,keep?i?gold:sky:green,0,keep?'保留的立方体':'混合项')
        frame.add(b)
        a.animate(1,u=>b.position.fromArray(p.map((v,j)=>v+(bits[j]-.5)*u*.53)))
        a.animate(2,u=>b.scale.setScalar(keep?1:1-u))
      }
      a.animate(2,u=>frame.rotation.y=-.52+.97*u)
      result(a,'x₁³ + x₂³ = '+n+'³ − 3 × '+n+' = '+(n**3-3*n))
    }}
  }),
  adjust('平方除以另一根 · 通分后接上立方和',['跟踪第一项或第二项',1,2,1],['倒数','通分','复用'],n=>{
    const v=n===1?big:small,w=1/v
    return {steps:['两根积为一。选中的分子是约'+roundTrig(v,4)+'的平方，分母为另一根，约'+roundTrig(w,4)+'。','分子分母同乘选中的根，分母化为一。分子升为立方，此项约'+roundTrig(v**3,4)+'。','两项相加就是立方和，等于三的立方减三倍根和，结果是18。'],demo:a=>{
      const h=.69*v
      for(const [i,u] of [v,w].entries()){
        const L=.69*u
        a.box(-2.46,i?-.34:.92,0,L,L,.115,i===0?sky:green,0,'边长约 '+roundTrig(u,4)+' 的平方')
      }
      const g=a.group(.97,.27,.12,1,'立方项')
      g.rotation.set(.27,-.46,0)
      const cube=a.box(0,0,0,h,h,h,gold,0,'立方约 '+roundTrig(v**3,4))
      g.add(cube)
      a.animate(1,t=>cube.scale.z=.04+.96*t)
      segment(a,-3.62,-3.62+.4*v**3,-1.65,2,gold,'所选项')
      segment(a,-3.62+.4*v**3,3.58,-1.65,2,green,'另一项')
      result(a,'(x₁³ + x₂³) / (x₁x₂) = 18')
    }}
  }),
  adjust('两根平方和比积多二十一 · 两个参数都行吗',['候选或验证数',-2,18,17],['转写','候选','实根'],n=>{
    const f=(x:number)=>(x+1)*(x-17)
    return {steps:['把平方和写成根和的平方减两倍根积。再减一次根积，应当得到二十一。','根和是四减两倍参数，积为参数平方加四。整理为参数加一乘参数减十七等于零。试'+n+'，乘积为'+f(n)+'。','原方程的判别式等于负十六倍参数。'+(n===-1?'负一满足，保留。':n===17?'十七使判别式为负，须舍去。':'试值不是候选。')+'最终只有负一。'],demo:a=>{
      const g=plot(a,[-3,19,-90,48])
      g.curve(f,-3,19);g.trace(f,-3,n)
      for(const u of [-1,17])g.mark(u,0,1)
      segment(a,g.X(-3),g.X(0),-1.48,2,green,'参数非正才有实根')
      a.ring(g.X(17),g.Y(0),.19,.208,red,2,'舍去十七',.042)
      result(a,'m = '+n+'    Δ = '+(-16*n))
    }}
  }),
  adjust('三个未知数只求一个比 · 消掉共同倍数',['第二个未知数',-3,3,1],['消元','比例','约分'],n=>({
    steps:['两式相减可得第一个数是第二个数的两倍。再回代，第三个数是第二个数的五倍。','第二个数取'+n+'时，分子为'+5*n*n+'，分母为'+15*n*n+'。',n?'上下都有第二个数的平方，约去后比值恒为三分之一。':'三数全为零虽符合方程组，分母却为零，不能用来计算比值。'],
    demo:a=>{
      for(const [i,k] of [2,1,5].entries()){
        const y=1.52-i*.66
        a.rod([-3.74,y,0],[3.74,y,0],.018,cream,0,'中间为零')
        if(n)segment(a,0,.231*k*n,y,0,sky,'数值 '+k*n)
        a.ball(.231*k*n,y,.12,.102,gold,0,'坐标 '+k*n)
      }
      if(n){
        for(const i of range(15))a.box((i%5-2)*.43,-.54-.44*Math.floor(i/5),0,.4,.39,.07*n*n,i<5?green:sky,1,'一块代表 '+n*n)
        a.rod([-1.2,-.54,.4],[1.2,-.54,.4],.03,gold,2,'分子对应第一排')
      }else{
        a.ring(0,-.91,.1,.46,red,1,'分母等于零')
        a.rod([-.5,-1.41,.1],[.5,-.41,.1],.06,red,2,'不能约分')
      }
      result(a,n?'5y² / (15y²) = 1/3':'0 / 0 无意义')
    }
  })),
  adjust('根的绝对值相等 · 重合还是对称',['参数的两倍',-4,1,-3],['分类','判别式','根和'],n=>{
    const k=n/2,f=(x:number)=>x*x-2*(k+1)*x+k*k-2
    return {steps:['两个实根绝对值相同，要么相等，要么互为相反数。当前参数是'+k+'。','判别式等于四倍的两倍参数加三。令它为零得到负一点五，对应重根负零点五。','另一种情况令根和为零，参数负一，实根为正负一。'+(n===-2?'当前两根相反。':n===-3?'当前两根重合。':'当前参数不符合。')],demo:a=>{
      const g=plot(a,[-3.2,4.2,-5,9])
      g.curve(f,Math.max(-3.2,k-1.76),Math.min(4.2,k+3.76))
      g.trace(f,Math.max(-3.2,k-1.76),k+1)
      a.rod(g.point(k+1,-4),g.point(k+1,8),.026,cream,1,'对称轴')
      if(n>=-3)for(const x of new Set([k+1+Math.sqrt(n+3),k+1-Math.sqrt(n+3)]))g.mark(x,0,2,green)
      else g.mark(k+1,f(k+1),2,red)
      result(a,'k = '+k+'    Δ = '+4*(n+3))
    }}
  }),
  adjust('零乘未知数 · 两边都是零和只有一边为零',['等号右侧整数',-3,3,0],['特殊系数','重合或平行','解集'],n=>({
    steps:['讨论字母系数的一次式时，先让未知数的系数等于零。无论输入怎样变，左边始终为零。','右边等于'+n+'。'+(n?'两条水平线互不相交。':'两条水平线完全重合。'),n?'任何输入都不满足，解集为空集。':'所有实数都满足，解集是实数集。'],
    demo:a=>{
      const g=plot(a,[-4,4,-4,4])
      g.curve(()=>0,-4,4);g.trace(()=>0,-4,4)
      g.curve(()=>n,-4,4,1,green,'给定常数')
      if(n)a.rod(g.point(2,0),g.point(2,n),.06,red,2,'非零间隔')
      else for(const i of range(7))g.mark(i-3,0,2)
      result(a,'0x = '+n+'    S = '+(n?'∅':'ℝ'))
    }
  })),
  adjust('系数不为零 · 同一个商怎样随符号改变',['非零系数的编号',1,6,4],['系数','同除','唯一性'],n=>{
    const m=[-3,-2,-1,1,2,3][n-1],x=6/m
    return {steps:['令右边为六，未知数系数取'+m+'。系数不等于零，才可以作除数。','两侧同除这个数，商为'+x+'。负系数也可以直接同除，等号仍然成立。','斜线与水平线只有一个交点，所以这是唯一解。一般写作右端常数除以非零系数。'],demo:a=>{
      const g=plot(a,[-7,7,-3,10])
      g.curve(u=>u*m,-2/m,7/m)
      g.curve(()=>6,-7,7,0,green,'右端常数')
      g.trace(u=>m*u,0,x)
      g.project(x,6,2);g.mark(x,6,2)
      result(a,m+'x = 6    x = '+x)
    }}
  })
]
