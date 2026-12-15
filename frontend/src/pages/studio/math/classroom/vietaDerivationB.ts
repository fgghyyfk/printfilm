import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { sky,gold,green,cream,red } from './stage.ts'
import { plot } from './functions.ts'
import { roundTrig } from './unitPointA.ts'

const pair=[(Math.sqrt(41)-3)/4,(-Math.sqrt(41)-3)/4]
export const vietaDerivationB:Entry[]=[
  adjust('根号里的输入 · 先给新变量划出半条数轴',['检验较小根或较大根',1,2,1],['换元','两个解','筛选'],n=>{
    const y=1+(n===1?-1:1)*Math.SQRT2
    return {steps:['输入减两倍算术平方根再减一等于零。用新变量表示算术平方根，它必须非负。','新变量的平方减它的两倍再减一等于零。配方得到一加减根号二。本次检查约'+roundTrig(y,4)+'。',n===1?'一减根号二是负数，不可能是算术平方根，必须舍去。':'一加根号二是正数，可以用它还原输入。'],demo:a=>{
      const x=axis(a,-1,3,-.73)
      segment(a,x(0),x(3),-.37,0,green,'图中非负的部分')
      for(const j of [-1,1]){
        const u=1+j*Math.SQRT2
        a.move(a.ball(x(1),1.3,0,.15,sky,1,'候选 '+roundTrig(u)),1,[x(u),1.3],.39)
        a.rod([x(u),1.3,0],[x(u),-.73,0],.022,j>0?green:red,1,j>0?'可以还原':'舍去负值')
      }
      a.ring(x(y),-.73,.21,.23,n===1?red:gold,2,'当前候选')
      result(a,'y = √x ≥ 0    (y − 1)² = 2')
    }}
  }),
  adjust('把平方根平方 · 另一个候选为何验不过',['检查负支或正支',1,2,2],['还原','检验','保留'],n=>{
    const y=1+(n===1?-1:1)*Math.SQRT2,x=y*y
    return {steps:['把一加减根号二平方，可能得到三加减两倍根号二。当前输入约为'+roundTrig(x,4)+'。','代回原式，算术平方根始终非负，所以要使用'+roundTrig(Math.abs(y),4)+'。左边约为'+roundTrig(x-2*Math.abs(y)-1,4)+'。','只保留三加两倍根号二。把负候选直接平方，会引入不符合原式的值。'],demo:a=>{
      const g=plot(a,[-.5,7,-2.6,1.3]),f=(v:number)=>v-2*Math.sqrt(v)-1
      const tmax=Math.sqrt(7)
      a.path(Array.from({length:121},(_,j)=>{const u=j*tmax/120;return g.point(u*u,f(u*u))}),sky,0,.04,'原式左端')
      g.trace(f,0,x)
      a.ring(g.X(x),g.Y(f(x)),.19,.202,n===1?red:green,2,n===1?'没有落在横轴上':'验算通过')
      result(a,'x − 2√x − 1 = 0    x = 3 + 2√2')
    }}
  }),
  adjust('求根公式相加 · 两段根号项去哪了',['判别式的平方根',0,6,4],['对称中心','反向移动','根和'],n=>{
    const u=n/4
    return {steps:['两个实根共用分母。负的一次项系数除以两倍首项系数，就是它们的中点。示例首项系数二，一次项系数负四。','判别式的平方根取'+n+'。从一出发，两个点各向相反方向走'+u+'，落在'+(1-u)+'和'+(1+u)+'。','相加时一正一负抵消，根和为二，即负的一次项系数除以首项系数。'+(!n?'重根也按两次相加。':'两个根的平均数仍为一。')],demo:a=>{
      const x=axis(a,-1,3,-.62)
      a.ball(x(1),1.17,.18,.169,cream,0,'中点一')
      for(const d of [-1,1]){
        const y=1.17+d*.39
        a.move(a.ball(x(1),y,.18,.154,d>0?sky:gold,1,'根 '+(1+d*u)),1,[x(1+d*u),y])
        a.rod([x(1+d*u),y,0],[x(1+d*u),-.62,0],.023,d>0?sky:gold,2,'投影')
      }
      a.ring(x(1),-.62,.16,.18,green,2,'平均数')
      result(a,'x₁ + x₂ = −b/a = '+((1-u)+(1+u)))
    }}
  }),
  adjust('求根公式相乘 · 平方差消去判别式',['常数项',-2,4,2],['两根','平方差','根积'],n=>{
    const d=4-n,t=Math.sqrt(d)
    return {steps:['取首项系数一，一次项系数负四，常数项'+n+'。两根是二加减根号'+d+'。','和乘差等于平方差。根积等于四减'+d+'，得到'+n+'。','一般式的分子是一次项系数的平方减判别式，剩下四倍首项系数乘常数项。除以分母，得到常数项除以首项系数。'],demo:a=>{
      const x=axis(a,-2,5,-1)
      for(const [j,v] of [2-t,2+t].entries())a.ball(x(v),1.85-.43*j,0,.14,j?gold:sky,0,'根约 '+roundTrig(v))
      segment(a,x(0),x(4),.93,1,sky,'中心的平方')
      if(d)segment(a,x(4),x(n),.44,1,red,'减去半根距的平方')
      a.move(a.ball(x(4),.44,.15,.156,green,2,'根积 '+n),2,[x(n),-1])
      result(a,'x₁x₂ = (b² − Δ)/(4a²) = c/a')
    }}
  }),
  adjust('二倍平方加三倍输入减四 · 先直接求两个根',['选较大根或较小根',1,2,1],['系数','求根','回代'],n=>{
    const x=pair[n-1]
    return {steps:['判别式为九加三十二，即四十一。分母为四。','两根是负三加减根号四十一的结果除以四。当前检查的根约为'+roundTrig(x,5)+'。','用精确值代入，左边等于零。两根的和为负一点五，积为负二，可以用来核对后面的计算。'],demo:a=>{
      const g=plot(a,[-3.1,1.7,-6,6]),f=(v:number)=>2*v*v+3*v-4
      g.curve(f,-3,1.5);g.trace(f,-.75,x)
      for(const v of pair)g.mark(v,0,2,v===x?green:cream)
      result(a,'x = (−3 ± √41)/4')
    }}
  }),
  adjust('根积为负 · 平方和为何比和的平方大',['分几次扣除根积',1,2,2],['和的平方','扣除','验算'],n=>({
    steps:['两根之和是负一点五，平方是二点二五。展开和的平方，里面多了两份根积。','每份根积是负二，减去一份就要加二。目前去掉'+n+'份，得到'+(2.25+2*n)+'。','去掉两份以后才是平方和，结果是四分之二十五。两根异号，平方和比和的平方大。'],
    demo:a=>{
      const x=axis(a,0,7,-.93)
      segment(a,x(0),x(2.25),1.49,0,sky,'和的平方')
      for(let i=0;i<n;i++)segment(a,x(2.25+i*2),x(4.25+i*2),1.49,1,gold,'减去负二')
      segment(a,x(0),x(pair[0]**2),.39,2,green,'较大根的平方')
      segment(a,x(pair[0]**2),x(6.25),.39,2,cream,'较小根的平方')
      result(a,'x₁² + x₂² = 9/4 − 2(−2) = 25/4')
    }
  })),
  adjust('交换两个根 · 有向差与距离有什么区别',['从左向右或从右向左',1,2,1],['有向差','交换','距离'],n=>{
    const l=pair[n%2],r=pair[n-1]
    return {steps:['从约'+roundTrig(l,4)+'出发，走到约'+roundTrig(r,4)+'，终点减起点约为'+roundTrig(r-l,4)+'。','交换起点终点，差变号，差的平方不变。用和的平方减四倍根积，得到四分之四十一。','距离要取非负的平方根，等于根号四十一除以二。'],demo:a=>{
      const x=axis(a,-3,2,-.96)
      for(const [j,[v,w]] of [[l,r],[r,l]].entries()){
        const y=1.47-j*.85
        segment(a,x(v),x(w),y,j,j?sky:gold,'终点减起点约 '+roundTrig(w-v))
        a.move(a.ball(x(v),y,.17,.16,cream,j,'移动点'),j,[x(w),y])
      }
      for(const v of [l,r])a.rod([x(v),-.96,0],[x(v),1.5,0],.025,green,2,'根 '+roundTrig(v))
      result(a,'|x₁ − x₂| = √41 / 2 ≈ '+roundTrig(Math.abs(r-l),4))
    }}
  })
]
