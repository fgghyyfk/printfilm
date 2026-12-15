import type { Entry } from './books.ts'
import { adjust,result,segment,signed,axis } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval,endPoint } from './setLabB.ts'
import { bisectB } from './halveB.ts'
import { sky,green,gold,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const parameterFor=(x:number)=>(1-2*x*x)/(2*(x+1)**2)
export const inUnit=(m:number,x:number)=>2*(m+1)*x*x+4*m*x+2*m-1
const ratio=(x:number)=>(3*x*x+2*x+2)/(x*x+x+1)
export const rootConditionsB:Entry[]=[
  adjust('两端同为正 · 增加一个检查点找两个根',['中间点的两倍',0,3,0],['端点','中间值','两次用定理'],n=>{
    const x=n/2,f=(u:number)=>u**4-4*u-2
    return {steps:['四次方减四倍输入再减二，在负一处为三，在二处为六。只看端点，两边同为正数。','再代入'+x+'，得到'+f(x)+'，为负数。把原区间切成两段。','两段都连续，且各自两端异号，所以两个开区间里各有一个或更多的根。它们不重合，至少两个实根。'],demo:a=>{
      const g=plot(a,[-1.3,2.3,-6,7])
      g.curve(f,-1,2);g.mark(-1,3,0,green);g.mark(2,6,0,green)
      g.trace(f,-1,x);g.mark(x,f(x),1,red)
      for(const [l,r] of [[-1,x],[x,2]]){
        interval(a,g.X(l),g.X(r),-1.42,false,false,2,l===-1?sky:green)
        g.mark(bisectB(f,l,r,.00001).m,0,2,gold)
      }
      result(a,'f(−1) > 0    f('+x+') < 0    f(2) > 0')
    }}
  }),
  adjust('两根一和参数 · 负值落在一的哪一边',['参数',-1,4,2],['两根','负区间','方向'],m=>{
    const f=(x:number)=>(x-1)*(x-m)
    return {steps:['输入减一和输入减参数相乘。现在参数为'+m+'。',m===1?'两根重合，平方没有负值。':m>1?'参数大于一，负值区间在一的右侧。':'参数小于一，负值区间在一的左侧。','要包含从一到二的整个开区间，负值区域必须在一的右侧，而且一直延伸到二或更远。'],demo:a=>{
      const g=plot(a,[-2,5,-4,10])
      g.curve(f,-1.25,4.25);g.mark(1,0,0,gold)
      g.trace(f,1,m)
      if(m!==1)interval(a,g.X(Math.min(1,m)),g.X(Math.max(1,m)),-1.23,false,false,1,red)
      interval(a,g.X(1),g.X(2),-1.67,false,false,2,green)
      result(a,'m = '+signed(m)+'    '+(m>=2?'包含 (1, 2)':'不能覆盖 (1, 2)'))
    }}
  }),
  adjust('开区间被包含 · 右端点等于二行不行',['参数的两倍',3,7,4],['对齐','缺口','等号'],n=>{
    const m=n/2
    return {steps:['参数大于一时，严格负值集合是一到参数的开区间。目标集合是一到二的开区间。','现在参数为'+m+'。'+(m<2?'参数本身就在目标内，却不在负值区间。':m===2?'两个开区间重合。':'目标区间完全在负值区间内。'),'目标没有要求二本身也满足，所以参数等于二可以。答案为大于等于二。'],demo:a=>{
      const X=axis(a,0,4,-1.38)
      interval(a,X(1),X(2),1.51,false,false,0,sky)
      interval(a,X(1),X(m),.31,false,false,1,green)
      a.move(a.ring(X(m),.31,.21,.164,gold,2,'右端对比'),2,[X(m),1.51,.21])
      a.rod([X(2),-.87,0],[X(2),1.86,0],.019,cream,2,'目标右端')
      result(a,'(1, 2) ⊆ (1, m)    ⇔    m ≥ 2')
    }}
  }),
  adjust('分式里拆出常数二 · 剩下的项是什么符号',['试代整数',-3,3,0],['分母','拆分','最小值'],n=>({
    steps:['分母平方加输入加一，配方后是输入加二分之一的平方再加四分之三，恒正。','分子减去分母的两倍，只剩输入的平方。代入'+n+'，原式约为'+roundTrig(ratio(n))+'。','原分式等于二加上非负的分数，输入零时恰好等于二，最小值就是二。'],
    demo:a=>{
      const g=plot(a,[-4,4,-.5,4])
      g.curve(ratio,-4,4)
      g.trace(ratio,-3,n)
      a.box(0,g.Y(2),.03,7.33,.055,.23,green,2,'可达到的下界')
      g.mark(0,2,2,gold)
      result(a,'2 + x²/(x² + x + 1) ≥ 2')
    }
  })),
  adjust('水平线始终不高于曲线 · 筛选自然数',['自然数',0,5,3],['下界','反例','筛选'],n=>({
    steps:['要让函数值始终不小于参数，参数最多等于函数的最小值二。','尝试自然数'+n+'。'+(n<=2?'水平线没有超过曲线上任何一点。':'只看零处，函数值二就已经低于这条线。'),'按自然数包括零，能选零、一和二。'],
    demo:a=>{
      const g=plot(a,[-4,4,-1,6]);g.curve(ratio,-4,4)
      a.move(a.box(0,g.Y(0),.03,7.36,.062,.2,n<=2?green:red,1,'候选水平线'),1,g.point(0,n))
      for(let i=0;i<=2;i++)g.mark(0,i,2,gold)
      a.ring(0,g.Y(n),.2,.164,cream,2,'所选自然数')
      result(a,'m ∈ {0, 1, 2}')
    }
  })),
  adjust('两个不同实根 · 都是正数吗',['参数',-5,4,-4],['判别式','看乘积','排除'],m=>{
    const p=m+3,d=p*(m-1),f=(x:number)=>x*x-p*x+p
    return {steps:['首项系数为一，根的和与积都等于参数加三。取参数'+m+'，判别式为'+d+'。',d<=0?'没有两个不同实根。':p<0?'乘积为负，两根异号。':'两根乘积与和都为正，两个根都为正。','判别式大于零只说明有两个不同实根。还要看和与积，排除参数小于负三的情形。'],demo:a=>{
      const g=plot(a,[-4,8,-7,14])
      g.curve(f,Math.min(0,p)-.75,Math.max(0,p)+.75)
      g.trace(f,0,p/2)
      if(d>=0)for(const x of new Set([(p-Math.sqrt(d))/2,(p+Math.sqrt(d))/2]))g.mark(x,0,2,x>0?green:red)
      else a.ring(g.X(p/2),g.Y(f(p/2)),.2,.18,red,2,'顶点高于横轴')
      result(a,'Δ = '+signed(d)+'    x₁x₂ = '+signed(p))
    }}
  }),
  adjust('正实根条件取交集 · 两处分界都要排除',['参数',-5,4,2],['两实根','同正','交集'],m=>({
    steps:['判别式分解为参数加三乘参数减一。要求两个不同实根，参数小于负三或者大于一。','根的和与积都要为正，所以参数大于负三。','两条件取交集，得到参数严格大于一。当前参数'+m+(m>1?'符合。':'不符合。')],
    demo:a=>{
      const X=axis(a,-5,4,-1.35)
      for(const [x,y] of [[-3,-5],[1,4]]){segment(a,X(x),X(y),1.69,0,sky,'判别式为正');endPoint(a,X(x),1.69,false,0,sky)}
      segment(a,X(-3),X(4),.79,1,green,'和与积为正');endPoint(a,X(-3),.79,false,1,green)
      segment(a,X(1),X(4),-.2,2,gold,'交集');endPoint(a,X(1),-.2,false,2,gold)
      a.move(a.ball(X(m),1.69,.22,.123,m>1?green:red,2,'验证参数'),2,[X(m),-.2,.22])
      result(a,'m > 1')
    }
  })),
  adjust('根在零到一之间 · 先把参数单独解出来',['给定根的十分位',1,9,5],['合并','反解','定位'],n=>{
    const x=n/10,m=parameterFor(x)
    return {steps:['把含参数的三项合并，得到两倍参数乘输入加一的平方，再加两倍输入平方减一。','若选'+x+'为根，除以两倍的输入加一的平方，可以反求参数约为'+roundTrig(m,5)+'。','根必须严格在零和一之间，分母恒正。这条曲线把根的位置对应到参数上。'],demo:a=>{
      const g=plot(a,[-.2,1.2,-.25,.65]);g.curve(parameterFor,0,1)
      g.trace(parameterFor,0,x)
      g.project(x,m,2,green)
      for(const u of [0,1])g.mark(u,parameterFor(u),2,red,true)
      result(a,'m = (1 − 2x²) / [2(x + 1)²]')
    }}
  }),
  adjust('反求参数的两个严格界 · 为什么取不到',['给定根的十分位',1,9,4],['上界','下界','合并'],n=>{
    const x=n/10,m=parameterFor(x)
    return {steps:['用二分之一减参数，通分后分子为输入乘三倍输入加二，分母为两倍的输入加一的平方，严格为正。','参数再加八分之一，通分后分子是一减输入的差乘七倍输入加五，分母也为正。','根为'+x+'时参数约为'+roundTrig(m,4)+'。参数必须严格大于负八分之一，严格小于二分之一。'],demo:a=>{
      const X=(u:number)=>10*(u-.1875)
      segment(a,X(m),X(.5),1.34,0,sky,'到上界距离')
      segment(a,X(-.125),X(m),.35,1,green,'到下界距离')
      a.rod([X(m),-.6,0],[X(m),1.74,0],.026,cream,1,'当前参数')
      interval(a,X(-.125),X(.5),-.85,false,false,2,gold)
      a.ball(X(m),-.85,.17,.129,green,2,'可取值')
      result(a,'−1/8 < m < 1/2')
    }}
  }),
  adjust('端点异号 · 检验参数范围是否足够',['参数的八倍',-3,6,1],['端点','检验','充分性'],n=>{
    const m=n/8,f=(x:number)=>inUnit(m,x)
    return {steps:['零处函数值是两倍参数减一，一处是八倍参数加一。','参数为'+m+'，两个端点的值分别是'+f(0)+'和'+f(1)+'。','在刚求出的开区间内，前者严格为负，后者严格为正。函数连续，内部必有零点。端点取等号时不满足前面的严格界。'],demo:a=>{
      const g=plot(a,[-.24,1.24,-3,8])
      g.curve(f,0,1)
      for(const x of [0,1])g.mark(x,f(x),1,f(x)>0?green:red,true)
      g.trace(f,0,1)
      if(f(0)*f(1)<0)g.mark(bisectB(f,0,1,.00001).m,0,2,gold)
      else segment(a,g.X(0),g.X(1),-1.35,2,red,'无内部根')
      result(a,'m = '+signed(m)+'    '+(m>-.125&&m<.5?'有内部根':'不满足'))
    }}
  })
]
