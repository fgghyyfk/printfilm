import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,navy,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

function run(a:Stage,v:number,second:boolean){
  const d=v*(v-10)/(second?200:100),goal=second?10:6
  const X=(m:number)=>-3.54+.429*m
  a.box(0,-.61,0,8,.18,1.3,navy,0,'模型中的水平路段')
  for(const m of range(17)){
    a.box(X(m),-.45,.39,.039,m%2?.11:.22,.04,cream,0,m+' 米')
    if(m%2===0)a.label(String(m),[X(m),-.99],0,.31)
  }
  const car=a.size(a.cart(X(0),-.22,second?green:sky,1,'按题给函数计算的路程'),.59)
  a.animate(1,t=>car.position.x=X(d*t*(2-t)))
  a.rod([X(goal),-.59,-.2],[X(goal),1.44,-.2],.047,gold,0,'给出的下界 '+goal+' 米')
  a.label(goal+' m',[X(goal),1.82],0,.4)
  a.rod([X(d),.56,.1],[X(d),1.08,.1],.053,d>goal?green:red,2,'车中心对应 '+roundTrig(d,4)+' 米')
  segment(a,X(0),X(d),-1.53,2,sky,'模型值')
  result(a,v+' km/h    '+roundTrig(d,4)+' m '+(d>goal?'>':d===goal?'=':'<')+' '+goal+' m')
}
export const roadIntervalsB:Entry[]=[
  adjust('先去掉三分之一 · 哪个端点是空心的',['检验的整数',-7,0,-3],['下界','上界','回代'],n=>({
    steps:['两倍横坐标加一不小于负九，得到横坐标不小于负五。','横坐标的三分之一减二大于两倍横坐标加三。同乘三再移项，负五倍横坐标大于十五，同除负五得到小于负三。','试'+n+'，'+(n< -5?'不满足第一条。':n>=-3?'不满足第二条。':'满足两条。')+'公共部分包含负五，不含负三。'],
    demo:a=>{
      const x=axis(a,-7,1,-1.15)
      segment(a,x(-5),x(1),1.64,0,sky,'含负五向右')
      a.ball(x(-5),1.64,.12,.117,sky,0,'取负五')
      segment(a,x(-7),x(-3),.87,1,green,'负三左边')
      a.ring(x(-3),.87,.14,.15,cream,1,'不含负三',.032)
      segment(a,x(-5),x(-3),-.02,2,gold,'交集')
      a.move(a.ball(x(n),-1.15,.22,.131,gold,2,'试代 '+n),2,[x(n),-.02])
      result(a,'[−5, −3)')
    }
  })),
  adjust('绝对值大于三 · 分类后为什么取并集',['试代位置',-5,5,-4],['非负','负数','并集'],n=>({
    steps:['绝对值大于三。在非负半轴上绝对值就是原数，只有三的右侧满足。','在负半轴上，绝对值等于原数的相反数，因此原数小于负三。','合并两侧，端点都不取。'+n+'到零有'+Math.abs(n)+'格，'+(Math.abs(n)>3?'符合。':'不符合。')],
    demo:a=>{
      const g=plot(a,[-6,6,-1,6])
      g.curve(x=>x,0,6);g.curve(()=>3,-6,6,0,cream,'距离三')
      g.curve(x=>-x,-6,0,1,sky,'负半轴取相反数')
      g.trace(Math.abs,n<0?6:-6,n)
      for(const k of [-1,1]){
        g.curve(Math.abs,k*3,k*6,2,green,'严格高于三')
        g.mark(3*k,3,2,gold,true)
      }
      result(a,'x < −3 或 x > 3    |'+n+'| = '+Math.abs(n))
    }
  })),
  adjust('把差当成新量 · 从零平移到一',['原来的位置',-4,5,-2],['代换','还原','检验'],n=>({
    steps:['把未知数减一看成一个整体。它的绝对值不超过二，就是说它落在负二到二的闭区间内。','两端各加一，区间平移至负一到三。中心由零移到一，长度不变。','试'+n+'，它到一的距离是'+Math.abs(n-1)+'，'+(Math.abs(n-1)<=2?'在范围内。':'在范围外。')],
    demo:a=>{
      const x=axis(a,-5,5,-1.08,2)
      segment(a,x(-2),x(2),1.62,0,sky,'整体的范围')
      a.move(a.box(x(0),1.62,.19,x(2)-x(-2),.19,.21,green,1,'两端都加一'),1,[x(1),.55])
      for(const v of [-2,0,2])a.move(a.ball(x(v),1.62,.31,.121,cream,1,'平移后 '+(v+1)),1,[x(v+1),.55])
      a.rod([x(n),-1.08,.13],[x(n),.98,.13],.034,gold,2,'试代 '+n)
      result(a,'|a − 1| ≤ 2    −1 ≤ a ≤ 3')
    }
  })),
  adjust('模型甲 · 大于六能推出速度大于四十吗',['甲的模型输入',20,45,35],['代入','分解','判断'],n=>({
    steps:['只按课本给的数学模型，甲的路程等于速度平方减十倍速度，再除以一百。输入'+n+'，结果为'+roundTrig(n*(n-10)/100)+'米，'+(n>30?'超过六米。':'未超过六米。'),'要求大于六，整理为速度加二十与速度减三十的乘积为正。速度非负，只能超过三十。','三十五和四十五都符合，所以仅凭大于六不能确定甲是否超过四十。'],
    demo:a=>run(a,n,false)
  })),
  adjust('模型乙 · 何时刚好到达十米线',['乙的模型输入',35,60,50],['代入','两根','判断'],n=>({
    steps:['同一课本情境，乙的模型把速度平方减十倍速度的差除以二百。输入'+n+'，模型值为'+roundTrig(n*(n-10)/200,4)+'米，'+(n>50?'超过十米。':'未超过十米。'),'模型值大于十，要求速度加四十与速度减五十的乘积为正。负数分支没有意义。','必须大于五十，恰好五十只能达到十米。因此满足题中条件的乙一定超过四十。'],
    demo:a=>run(a,n,true)
  })),
  adjust('连续两因子 · 乘积为正有两种情况',['横坐标的两倍',-4,6,1],['分界','符号','并集'],n=>{
    const x=n/2
    return {steps:['横坐标乘横坐标减一的差，要严格大于零。两个分界点为零和一。','代入'+x+'，两个因式'+(n===0||n===2?'有一个是零。':n===1?'异号，乘积为负。':n<0?'同为负数。':'同为正数。'),'两个因式同号才符合，解为零的左边和一的右边，两端不取。'],demo:a=>{
      const g=plot(a,[-2.3,3.3,-1,6.5]),f=(t:number)=>t*(t-1)
      g.curve(f,-2,3);g.trace(f,-2.03,x)
      for(const k of [0,1]){
        g.curve(f,k,k===0?-2:3,2,green,'两因式同号')
        g.mark(k,0,2,gold,true)
      }
      result(a,x+' × ('+(x-1)+') = '+roundTrig(f(x)))
    }}
  }),
  adjust('要求异号 · 两套条件都有解吗',['检验横坐标',-3,3,0],['排除','相交','检验'],n=>({
    steps:['横坐标加一与横坐标减一要异号。若前者为负而后者为正，就得同时小于负一且大于一，不可能。','改为前者为正、后者为负，要求大于负一且小于一。','公共部分是负一与一之间的开区间。试'+n+'，乘积为'+(n*n-1)+'，'+(n===0?'满足。':'不满足。')],
    demo:a=>{
      const x=axis(a,-4,4,-1.25)
      for(const d of [-1,1]){
        segment(a,x(d),x(4*d),1.56,0,d>0?sky:green,'第一种情况，两段不交')
        segment(a,x(d),x(-4*d),.51+.31*d,1,d>0?sky:green,'交换符号后的限制')
        a.ring(x(d),-.46,.17,.14,gold,2,'边界排除',.034)
      }
      segment(a,x(-1),x(1),-.46,2,gold,'可行交集')
      a.ball(x(n),-1.25,.17,.117,cream,2,'测试值 '+n)
      result(a,'(x + 1)(x − 1) < 0    −1 < x < 1')
    }
  })),
  adjust('一次项负一 · 找到一负一正的两个根',['试代的整数',-3,4,2],['和与积','交点','严格正'],n=>{
    const f=(x:number)=>x*x-x-2
    return {steps:['平方减一次项减二。找两个和为负一、积为负二的数，可用一和负二。','因式为横坐标加一和横坐标减二。图线在负一和二穿过横轴。','严格大于零，两个根不取。试'+n+'，函数值'+f(n)+'，'+(f(n)>0?'在解集中。':'应排除。')],demo:a=>{
      const g=plot(a,[-3.4,4.4,-3,11])
      g.curve(f,-3,4);g.trace(f,-3.09,n)
      for(const k of [-1,2]){
        g.mark(k,0,1,cream,true)
        segment(a,g.X(k),g.X(k<0?-3:4),-1.44,2,green,'根外的解')
      }
      result(a,'x < −1   或   x > 2')
    }}
  }),
  adjust('平方与负数比较 · 不急着开方',['选择第几问',1,3,2],['非负','比较','结论'],n=>{
    const v=[-1,-2,9][n-1]
    return {steps:['平方的最小值是零，图象的顶点在原点。','画出高度为'+v+'的水平线，观察抛物线在它上面和下面的部分。',['要求平方小于负一，没有点在下面，解集是空集。','要求平方大于负二，整条抛物线都符合，解集为实数集。','平方小于九时横坐标的绝对值小于三，两个根之间符合，端点排除。'][n-1]],demo:a=>{
      const g=plot(a,[-4,4,-3,14]),f=(x:number)=>x*x
      g.curve(f,-3.7,3.7);g.trace(f,-3,0)
      g.curve(()=>v,-4,4,1,cream,'比较线 '+v)
      if(n===1)g.mark(0,0,2,red)
      else g.curve(f,n===2?-3.7:-3,n===2?3.7:3,2,green,'满足条件')
      if(n===3)for(const k of [-3,3])g.mark(k,9,2,gold,true)
      result(a,['x² < −1    ∅','x² > −2    ℝ','x² < 9    (−3, 3)'][n-1])
    }}
  })
]
