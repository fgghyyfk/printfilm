import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'

const round=(v:number)=>Number(v.toFixed(3))
const income=(n:number)=>n<=400?400*n-n*n/2:80000
const profit=(n:number)=>income(n)-20000-100*n

export const reviewFunctionA:Entry[]=[
  ['两个根式相乘 · 负负得正能合并开方吗','原式 分别对输入减二、输入加五开平方，再将两个根式相乘。原式要求两个被开方数各自非负。','交集 右侧两条射线的重叠部分从二开始。二本身让第一个因子变成零，可以取。','反例 例如负六，两个负数相乘虽为正，原式中的两个平方根却都没有实数值。',a=>{
    const x=axis(a,-7,5,-1.1)
    for(const [i,v] of [2,-5].entries()){
      const y=1.82-i*.71
      segment(a,x(v),x(5),y,0,i?sky:gold,'从 '+v+' 向右')
      a.ball(x(v),y,.1,.137,cream,0,'可以取等号')
    }
    segment(a,x(2),x(5),.26,1,green,'共同允许')
    a.rod([x(-6),-.81,0],[x(-6),2,0],.048,red,2,'两个根都没有实数值')
    result(a,'√(x−2) √(x+5)    x ≥ 2')
  }],
  ['绝对值分母 · 两个禁点为什么只需再挖一个','根式 分子是输入减四的算术平方根，先要求输入不小于四。','分母 绝对值减五不能为零。正五和负五都会让分母为零。','筛选 负五早已被根式排除，只需再去掉正五。四能取，它对应的函数值为零。',a=>{
    const x=axis(a,-6,8,-1.12)
    segment(a,x(4),x(8),1.59,0,sky,'不小于四')
    for(const d of [-1,1])a.ring(x(d*5),.74,0,.148,red,1,'分母为零')
    interval(a,x(4),x(5),-.01,true,false,2,green)
    segment(a,x(5)+.127,x(8),-.01,2,green,'大于五')
    result(a,'[4,5) ∪ (5,+∞)')
  }],
  adjust('分式加一 · 移进函数与留在外面有何区别',['整数参数',-4,4,1],['外加','内加','限制'],n=>{
    const h=(x:number)=>(1-x)/(1+x)
    return {steps:['函数是一减输入除以一加输入。先求值再加一，通分后分子为二。参数取'+n+'时，'+(n===-1?'分母为零。':'结果约为'+round(h(n)+1)+'。'),'先给输入加一再求值，分子变为参数的相反数，分母为参数加二。'+(n===-2?'本次无定义。':'本次结果约为'+round(h(n+1))+'。'),'外加一不改变原有的禁点负一。内加一使禁点向左移动一格，成为负二。'],demo:a=>{
      const x=axis(a,-5,5,-1)
      for(const [i,v] of [-1,-2].entries()){
        const y=1.71-1.18*i
        for(const [l,r] of [[-5,v-.2],[v+.2,5]])segment(a,x(l),x(r),y,i,i?green:sky,'可代入范围')
        a.ring(x(v),y,0,.134,red,i,'排除 '+v)
      }
      a.rod([x(n),-.73,.19],[x(n),2,.19],.051,gold,2,'参数 '+n)
      result(a,'f(a)+1 = 2/(1+a)    f(a+1) = −a/(2+a)')
    }}
  }),
  ['同一个分式换相反数 · 先找对称的定义域','排除 分母是一减平方，不能取一或负一。这两个空缺也关于原点对称。','代入 分子是一加平方。用相反数替换输入时，分子和分母中的平方都不变。','反射 左右两侧的值对应相等。定义域分成三段，分式仍然是偶函数。',a=>{
    const g=plot(a,[-3,3,-6,6]),h=(x:number)=>(1+x*x)/(1-x*x)
    for(const d of [-1,1]){
      g.mark(d,0,0,red,true)
      const s=d===1?1:2,c=d>0?sky:green
      g.curve(h,0,.84*d,s,c);g.curve(h,1.19*d,3*d,s,c)
      g.mark(2*d,h(2),s)
    }
    result(a,'(1+x²)/(1−x²)    ·    x ≠ ±1')
  }],
  adjust('输入换倒数 · 为什么输出恰好变号',['输入整数',2,8,2],['限制','同乘','换号'],n=>{
    const v=(1+n*n)/(1-n*n)
    return {steps:['排除零和正负一。把'+n+'代入一加平方与一减平方的比，约为'+round(v)+'。','将输入改为它的倒数。分子分母同时乘原输入的平方，分子不变，分母变成平方减一。','分母变成原来的相反数，输出约为'+round(-v)+'。一般地，互为倒数的两个输入得到相反的值。'],demo:a=>{
      const g=plot(a,[0,8,-2,2])
      g.mark(n,v,0,sky);g.project(n,v,0,sky)
      a.move(a.ball(g.X(n),g.Y(v),.14,.108,gold,1,'先比较横坐标'),1,[g.X(1/n),g.Y(v)])
      g.mark(1/n,-v,2,green)
      a.rod(g.point(1/n,v),g.point(1/n,-v),.03,green,2,'关于横轴换号')
      result(a,'f(1/'+n+') = −f('+n+')')
    }}
  }),
  adjust('区间单调的参数 · 对称轴能落在端点吗',['参数 k',32,168,40],['配方','查轴','条件'],k=>{
    const h=k/8,f=(x:number)=>4*(x-h)**2
    return {steps:['四倍平方减'+k+'倍输入再减八。配方得到对称轴横坐标'+h+'。为了看清方向，画面把顶点平移到横轴。','只观察五到二十的闭区间。'+(k<=40?'轴在左端或更左，整段递增。':k>=160?'轴在右端或更右，整段递减。':'轴在区间内部，先减后增。'),'对称轴不能严格落在区间内部。参数不超过四十，或至少一百六十。两端都能取。'],demo:a=>{
      const g=plot(a,[0,25,0,1100])
      g.curve(f,Math.max(0,h-16.5),Math.min(25,h+16.5))
      g.trace(f,5,20)
      a.rod(g.point(h,0),g.point(h,1050),.036,red,1,'对称轴')
      for(const x of [5,20])g.mark(x,f(x),2,green)
      result(a,'对称轴 x = '+h+'    k ≤ 40 或 k ≥ 160')
    }}
  }),
  ['负二分之一次幂 · 过指定点的幂函数','改写 横坐标二，纵坐标为二分之根号二，也就是根号二的倒数。','求幂 将纵坐标写成以二为底的幂，指数为负二分之一。所以函数是输入平方根的倒数。','性质 只有正数能代入，定义域不关于原点对称，非奇非偶。正数越大，平方根越大，倒数越小。',a=>{
    const g=plot(a,[0,5,0,3]),h=(x:number)=>1/Math.sqrt(x)
    g.mark(2,h(2),0)
    g.curve(h,1/9,5,1);g.project(2,h(2),1)
    g.trace(h,1/9,5,2,green)
    result(a,'y = 1/√x    x > 0')
  }],
  adjust('仪器月利润 · 超过四百台以后收入还增长吗',['月产量（台）',0,500,300],['收入','成本','相减'],n=>{
    const c=20000+100*n,p=profit(n)
    return {steps:['生产'+n+'台。'+(n<=400?'用四百倍产量减去产量平方的一半。':'超过四百台后总收入维持八万元。')+'总收入'+income(n)+'元。','固定成本两万元，每台增加一百元，总成本'+c+'元。','收入减去成本，利润为'+p+'元。超过四百台后，再多生产一台，利润就少一百元。'],demo:a=>{
      const g=plot(a,[0,500,-20000,80000])
      g.curve(income,0,400);g.curve(income,400,500,0,sky,'收入不再增长')
      g.mark(n,income(n),0,sky)
      g.curve(x=>20000+100*x,0,500,1,gold,'总成本');g.mark(n,c,1,gold)
      g.curve(profit,0,400,2,green,'利润曲线');g.curve(profit,400,500,2,green,'利润下降')
      g.mark(n,p,2,red)
      result(a,income(n)+' − '+c+' = '+p+' 元')
    }}
  }),
  ['两段利润取最大 · 分段最值还要互相比','第一段 四百台以内，利润配方后是两万五千减去产量与三百之差的平方的一半。','第二段 超过四百台后，每台增加一百元成本，收入不变，所以利润严格低于四百台时的两万元。','比较 三百台时两万五千元可以取到，且超过另一段的所有利润，因此是整体最大值。',a=>{
    const g=plot(a,[0,600,-20000,30000])
    g.curve(profit,0,400)
    g.curve(profit,400,600,1,green);g.mark(400,20000,1)
    g.trace(profit,400,300,2,red);g.project(300,25000,2)
    result(a,'P(300) = 25000 元')
  }],
]

