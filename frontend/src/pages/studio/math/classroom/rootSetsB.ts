import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { endPoint } from './setLabB.ts'

function rootsOnAxis(a:Stage,n:number,union:boolean){
  const x=axis(a,-5,5,-1.06)
  for(const [j,roots] of [[-4,4],[-3,4]].entries()){
    const y=1.78-j*.84
    for(const r of roots){
      a.ball(x(r),y,0,.17,j?gold:sky,j,'根 '+r)
      if(r===n)a.ring(x(r),y,.08,.252,cream,j,'选中 '+r,.024)
      if((union&&r!==4)||r===4)a.move(a.ball(x(r),y,.19,.13,green,2,'保留 '+r),2,[x(r),-1.06])
    }
  }
  a.ring(x(n),-1.06,.18,.24,(union?[-4,-3,4]:[4]).includes(n)?green:red,2,'检验 '+n,.038)
  result(a,union?'A ∪ B = {−4, −3, 4}':'A ∩ B = {4}')
}

export const rootSetsB:Entry[]=[
  adjust('两个方程的根集 · 谁能同时过关',['检验整数',-4,4,4],['第一式','第二式','交集'],n=>({
    steps:['平方减十六为零，根为正负四。取'+n+'，左边是'+(n*n-16)+'。','另一式分解成减四与加三两个因式。左边是'+(n-4)*(n+3)+'，根为四与负三。','求交集，两行必须同时出现。唯一的公共根是四。'+(n===4?'当前满足。':'当前不满足。')],
    demo:a=>rootsOnAxis(a,n,false)
  })),
  adjust('同一个根出现两次 · 合并以后数几个',['检验整数',-4,4,-3],['第一行','第二行','并集'],n=>({
    steps:['第一行收集负四、四。'+n+(Math.abs(n)===4?'在':'不在')+'这一行。','第二行收集负三、四。'+n+(n===-3||n===4?'在':'不在')+'这一行。','求并集只需至少一行有它。重复的四合到一处，留下负四、负三、四三个数。'],
    demo:a=>rootsOnAxis(a,n,true)
  })),
  adjust('两个不同实根 · 判别式等于零能不能留下',['参数的三倍',-5,5,2],['首项','判别式','边界'],n=>{
    const d=n*n-4
    return {steps:['二次项系数与常数项都是一，一次项系数为负三倍参数，当前为'+(-n)+'。','判别式为九倍参数平方减四，本次是'+d+'。'+(d>0?'有两个不同的实根。':d===0?'出现重根，不能留下。':'没有实根。'),'判别式必须严格为正，所以参数小于负三分之二，或者大于三分之二。两个端点都空心。'],demo:a=>{
      const x=axis(a,-6,6,-.48,2)
      a.label('3m',[4.08,-1.13],0,.35)
      a.ball(x(n),1.56,.13,.16,gold,0,'三倍参数 '+n)
      a.rod([x(n),1.56,0],[x(n),-.48,0],.026,d>0?green:red,1,'判别式 '+d)
      for(const u of [-2,2]){
        segment(a,x(u),x(u*3),.43,2,green,'严格大于零')
        endPoint(a,x(u),.43,false,2,cream)
      }
      result(a,'m < −2/3    或    m > 2/3')
    }}
  }),
  adjust('双二次方程 · 先在平方轴上找两个点',['平方候选的两倍',0,8,1],['代换','分解','取值'],n=>{
    const v=n/2,f=(t:number)=>(2*t-1)*(t-3)
    return {steps:['四次项是平方的平方。把平方整体看成新变量，新变量不能为负。','二倍新变量的平方减七倍新变量加三，分解成二倍新变量减一与新变量减三的乘积。','取'+v+'，积为'+f(v)+'。新变量可取二分之一和三，两个数都非负。'],demo:a=>{
      const g=plot(a,[-.5,4.3,-4,8])
      g.curve(f,0,4);g.trace(f,0,v)
      for(const x of [.5,3])g.mark(x,0,2,green)
      result(a,'u = x² ≥ 0    (2u − 1)(u − 3) = 0')
    }}
  }),
  adjust('两个正的平方值 · 还原出四个实根',['选择小平方或大平方',1,2,2],['选平方','左右分开','还原'],n=>{
    const u=n===1?.5:3
    return {steps:['现在选平方值'+u+'，原来的输入到零的距离约为'+roundTrig(Math.sqrt(u),4)+'。','开平方时正负两种都需要。另一个平方值也按同样规则还原。','四个不同实根是正负二分之根号二和正负根号三。'],demo:a=>{
      const x=axis(a,-2,2,-.9)
      a.ball(0,1.58,0,.17,cream,0,'原点')
      for(const d of [-1,1])for(const v of [.5,3]){
        const p=d*Math.sqrt(v),c=u===v?gold:green
        a.move(a.ball(0,1.58,.13,.147,c,u===v?1:2,'根 '+roundTrig(p,4)),u===v?1:2,[x(p),-.9],.43)
        if(u===v)a.rod([0,1.58,0],[x(p),-.9,0],.023,c,1,'取两支')
      }
      result(a,'S = {−√3, −√2/2, √2/2, √3}')
    }}
  }),
  adjust('以倒数为新变量 · 最后一步不能漏',['选择负根或正根',1,2,2],['限制','因式','取倒数'],n=>{
    const v=n===1?-1:.5
    return {steps:['分母含输入的平方，所以输入不能为零。用它的倒数作为新变量。','新方程二倍平方加一次项减一等于零。分解成二倍新变量减一乘以新变量加一，得负一与二分之一。','当前选'+v+'，再取一次倒数，原来的输入为'+1/v+'。合并得到负一和二。'],demo:a=>{
      const x=axis(a,-2,3,-.99)
      endPoint(a,x(0),-.99,false,0,red)
      for(const y of [-1,.5]){
        a.ball(x(y),1.62,.12,.168,v===y?gold:sky,1,'倒数 '+y)
        a.move(a.ball(x(y),1.62,.23,.134,v===y?gold:green,2,'原数 '+1/y),2,[x(1/y),-.99])
      }
      result(a,'2u² + u − 1 = 0    x = 1/u')
    }}
  }),
  adjust('同一分式题用去分母法 · 检查零这条界线',['原式试代整数',-3,4,0],['定义域','整式','回查'],n=>({
    steps:['原式是二除以输入平方，加上输入的倒数，再减一。'+(n===0?'输入零时分母为零，原式无意义。':'取'+n+'，可以同乘输入的平方。'),'乘完得到二加输入再减平方，代入当前数得到'+(2+n-n*n)+'。','整理得输入减二与输入加一的乘积为零。负一和二都不在禁点，均保留。'],
    demo:a=>{
      const g=plot(a,[-3.4,4.4,-11,4]),f=(x:number)=>2+x-x*x
      g.mark(0,0,0,red,true)
      g.curve(f,-3,4,1);g.trace(f,0,n)
      for(const x of [-1,2])g.mark(x,0,2,green)
      result(a,'x ≠ 0    x² − x − 2 = 0')
    }
  })),
  adjust('含参方程要无解 · 先检查它是否降次',['二次项系数',-2,4,0],['检查次数','代入','判断'],n=>{
    const f=(x:number)=>n*x*x-3*x+1
    return {steps:['参数乘输入的平方，减三倍输入再加一。参数为'+n+'。','令参数为零，剩下一次方程，三倍输入等于一。它有实根三分之一。',!n?'这次确实降次，不符合空集要求。':'这次二次项存在，可以计算判别式，为'+(9-4*n)+'。'],demo:a=>{
      const g=plot(a,[-1,2,-8,13]);g.curve(f,-1,2)
      g.curve(x=>1-3*x,-1,2,1,cream,'参数为零');g.trace(f,-1,1/3)
      a.ring(g.X(1/3),g.Y(0),.2,.17,gold,2,'一次方程的解')
      result(a,'m = 0    ⇒    S = {1/3}')
    }}
  }),
  adjust('无实根的参数范围 · 空集与重根相隔一个端点',['参数的四倍',1,14,10],['判别式','边界','取舍'],n=>{
    const m=n/4
    return {steps:['对于非零参数，判别式是九减四倍参数。当前参数为'+m+'。','判别式是'+(9-n)+'。'+(n===9?'等于零时有重根，不能取。':n>9?'小于零，实数解集是空集。':'大于零，有两个实根。'),'要得到空集，参数必须大于四分之九。零已另行检验，不会漏解。'],demo:a=>{
      const x=axis(a,0,4,-.76,.5)
      a.ball(x(m),1.53,0,.147,gold,0,'参数 '+m)
      a.move(a.ball(x(m),1.53,.18,.126,n>9?green:red,1,'判别式 '+(9-n)),1,[x(m),-.76])
      segment(a,x(2.25),x(4),.42,2,green,'参数严格大于四分之九')
      endPoint(a,x(2.25),.42,false,2,cream)
      result(a,'Δ = 9 − 4m < 0    ⇔    m > 9/4')
    }}
  }),
  adjust('两根平方交叉相乘 · 哪个因数能同时提出',['先选较小根或较大根',1,2,1],['根和积','提公因式','替换'],n=>{
    const r=Math.SQRT2+(n===1?-1:1)
    return {steps:['一次项系数是负的两倍根号二，常数项是一。两根之和是两倍根号二，积是一。','每项都有两个根的乘积。提出来，一项剩下一个根，另一项剩下另一个根。选中项剩约'+roundTrig(r)+'。','根积乘根和等于一乘两倍根号二，得到两倍根号二。'],demo:a=>{
      for(const [j,v] of [Math.SQRT2-1,Math.SQRT2+1].entries()){
        const w=1.57*v,h=1.57/v*.245,x=j?1.02:-2.46
        a.box(x,.89,0,w,h,.36,j?sky:green,0,'两根乘积为一，图中纵向压缩显示')
        a.move(a.box(x,.89,.31,w,.26,.17,j===n-1?gold:cream,1,'剩下的根约 '+roundTrig(v)),1,[j?-2.22+1.57*(Math.SQRT2-1)+w/2:-2.22+w/2,-.71])
      }
      segment(a,-2.22,-2.22+3.14*Math.SQRT2,-1.28,2,green,'两根之和')
      result(a,'x₁²x₂ + x₁x₂² = x₁x₂(x₁ + x₂) = 2√2')
    }}
  }),
  adjust('两个倒数的和 · 根积为什么一定能作分母',['选择第一项或第二项',1,2,2],['检查','通分','交换'],n=>{
    const v=Math.SQRT2+(n===1?1:-1)
    return {steps:['两根的乘积是一，所以两根各自都不为零，倒数有意义。','通分后分母是根积，分子是两根之和。取约'+roundTrig(v,4)+'的倒数，就得到另一根约'+roundTrig(1/v,4)+'。','根积为一，两个倒数交换了位置。和仍为两倍根号二。'],demo:a=>{
      const x=axis(a,0,3,-1.02,.5)
      for(const d of [-1,1]){
        const r=Math.SQRT2+d
        a.ball(x(r),1.73,.08,.15,r===v?gold:sky,0,'根 '+roundTrig(r))
        a.rod([x(r),1.73,0],[x(1/r),-.18,0],.027,r===v?gold:sky,1,'倒数配对')
        a.move(a.ball(x(r),1.73,.21,.138,r===v?gold:sky,1,'倒数 '+roundTrig(1/r)),1,[x(1/r),-.18])
      }
      segment(a,x(0),x(2*Math.SQRT2),-.58,2,green,'倒数之和')
      result(a,'1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = 2√2')
    }}
  }),
  adjust('两根同号 · 只看根积会多出哪些参数',['参数的两倍',-2,7,4],['实根','同号','取交集'],n=>{
    const m=n/2
    return {steps:['根和是二，积是参数减一。先要有实根，判别式八减四倍参数不能为负，所以参数不超过二。','同号要求乘积严格为正，参数要大于一。本次参数'+m+'，根积'+(m-1)+'，判别式'+(8-4*m)+'。','交集是大于一且不超过二。等于二时两个根都是一，重根也同号。等于一时出现零根，应舍去。'],demo:a=>{
      const x=axis(a,-1,4,-1.07)
      segment(a,x(-1),x(2),1.53,0,sky,'判别式非负')
      endPoint(a,x(2),1.53,true,0,sky)
      segment(a,x(1),x(4),.72,1,gold,'根积为正')
      endPoint(a,x(1),.72,false,1,gold)
      segment(a,x(1),x(2),-.13,2,green,'同时成立')
      endPoint(a,x(1),-.13,false,2,green);endPoint(a,x(2),-.13,true,2,green)
      a.rod([x(m),-1.07,.23],[x(m),1.81,.23],.026,m>1&&m<=2?green:red,2,'参数 '+m)
      result(a,'1 < m ≤ 2')
    }}
  }),
  adjust('平方加参数为零 · 先把参数移到右边',['参数',-5,4,1],['移项','水平线','解集'],n=>({
    steps:['输入平方加参数等于零，移项后平方应等于参数的相反数。','参数是'+n+'，所以水平线高度为'+(-n)+'。',n>0?'参数为正，平方却要为负，解集为空集。':n===0?'参数为零，只有零一个解。':'参数为负，得到正负根号'+(-n)+'两个解。'],
    demo:a=>{
      const g=plot(a,[-3,3,-5,7])
      g.curve(x=>x*x,-2.6,2.6);g.curve(()=>-n,-3,3,1,green,'高度 '+(-n));g.trace(()=>-n,-3,0)
      if(n>0)a.rod(g.point(0,0),g.point(0,-n),.064,red,2,'低于最低点')
      else for(const v of n?[-Math.sqrt(-n),Math.sqrt(-n)]:[0])g.mark(v,-n,2,gold)
      result(a,'x² = '+(-n)+'    |S| = '+(1-Math.sign(n)))
    }
  }))
]
