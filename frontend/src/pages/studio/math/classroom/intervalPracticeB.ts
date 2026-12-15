import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

import { quadraticCheck } from './quadraticSignsB.ts'

function outside(a:Stage,n:number,first:boolean){
  const x=axis(a,-4,6,-1.17,2)
  const h=first?.5:1,d=first?1.5:2
  a.ball(x(h),1.37,.16,.148,cream,0,'中心 '+h)
  for(const k of [-1,1]){
    const u=x(h+k*d)
    a.move(a.ball(x(h),1.37,.19,.119,gold,1,'界点 '+(h+k*d)),1,[u,1.37])
    a.rod([u,1.37,.08],[u,.21,.08],.024,gold,1,'端点取到')
    segment(a,u,x(k>0?6:-4),.21,2,green,'向外延伸')
    a.ball(u,.21,.14,.109,green,2,'等号成立')
  }
  a.rod([x(n),-1.17,0],[x(n),.48,0],.037,sky,2,'当前值')
  result(a,'x ≤ −1 或 x ≥ '+(h+d))
}
export const intervalPracticeB:Entry[]=[
  adjust('两边还有负的半倍 · 先乘正二',['横坐标的七倍',-2,14,6],['清分母','移项','端点'],n=>{
    const f=(x:number)=>3*x-1,g=(x:number)=>2-x/2
    return {steps:['要让三倍横坐标减一大于负的二分之一倍横坐标加二。同时乘二，方向不变。','合并得到七倍横坐标大于六。这次七倍横坐标为'+n+'，'+(n>6?'符合。':'不符合。'),'分界为七分之六。题目没有等号，要取它右边的开区间。'],demo:a=>{
      const p=plot(a,[-.6,2.4,-3,7])
      p.curve(f,-.6,2.4);p.curve(g,-.6,2.4,0,green,'右端')
      p.trace(f,-.6,n/7)
      p.mark(6/7,f(6/7),2,red,true);p.curve(f,6/7,2.4,2,gold,'左端较大')
      result(a,'7x > 6    x > 6/7')
    }}
  }),
  adjust('作差后只剩平方 · 题设不等有什么用',['第一项的值',-2,6,3],['作差','配方','排除'],n=>{
    const v=(n-2)**2
    return {steps:['第二项取二，第一项取'+n+'。前式是第一项平方加两数的积，后式是三倍积减第二项平方。','前式减后式，得到差的平方，本次为'+v+'。',n===2?'虽然此时两式相等，但题设排除两数相等。':'题设排除等号，所以差严格大于零。'],demo:a=>{
      const g=plot(a,[-3,7,-1,26]),f=(x:number)=>(x-2)**2
      g.curve(f,-3,7);g.trace(f,-3,n)
      g.mark(2,0,2,red,true)
      if(v)g.mark(n,v,2,green)
      result(a,'a² + ab − (3ab − b²) = (a − b)²')
    }}
  }),
  adjust('商为正与积为正 · 两个方向都成立吗',['分母',-4,4,-2],['论域','同乘平方','逆向'],n=>({
    steps:['把分子取为二，分母取'+n+'。'+(n?'这次可以作商。':'分母为零时商无意义，须排除。'),'在分母不为零的范围，商乘分母的平方就是积，乘数严格为正。','反过来，积为正保证分母非零，同除这个平方就得到商为正。两者互为充要条件。'],
    demo:a=>{
      const g=plot(a,[-5,5,-10,10]),f=(x:number)=>2/x
      for(const d of [-1,1])g.curve(f,d*.21,5*d,0,sky,'商')
      g.curve(x=>2*x,-5,5,1,green,'积')
      if(n){
        a.move(a.ball(g.X(n),g.Y(f(n)),.13,.13,gold,1,'乘以分母平方'),1,g.point(n,2*n))
        g.mark(n,2*n,2,gold)
      }else{
        g.trace(x=>2*x,-4,0)
        g.mark(0,0,2,red,true)
      }
      result(a,'b ≠ 0    a/b > 0 ⇔ ab > 0')
    }
  })),
  adjust('三个区间求交 · 下界只保留更强的一条',['检验数的两倍',-4,8,-1],['下界','上界','合并'],n=>({
    steps:['第一条要求大于负一，第二条要求不小于负二分之一。满足第二条时就已满足第一条。','第三条为负的横坐标加三大于零，要求横坐标小于三。','检验'+n/2+'，'+(n>=-1&&n<6?'同时满足三条。':'不能同时满足。')+'左端闭，右端开。'],
    demo:a=>{
      const x=axis(a,-2,4,-1.45)
      for(const [i,[l,h]] of [[-1,4],[-.5,4],[-2,3],[-.5,3]].entries()){
        const y=1.83-.79*i
        segment(a,x(l),x(h),y,i<2?0:i-1,i===3?gold:sky,'范围 '+l+' 到 '+h)
        if(l===-.5)a.ball(x(l),y,.14,.119,green,i===1?0:2,'可取')
        if(i!==1)a.ring(x(i===0?-1:3),y,.15,.13,cream,i===0?0:i-1,'不可取',.029)
      }
      a.rod([x(n/2),-1.45,.17],[x(n/2),1.93,.17],.021,gold,2,'试代位置')
      result(a,'[−1/2, 3)')
    }
  })),
  quadraticCheck(['因式顺序与根的左右顺序','(x−1)(x+8)','两个因式的零点按书写顺序是一、负八。标数轴时负八在左。',1,7,-8,'≤','[−8, 1]','异号部分加上两个零点，就是从负八到一的闭区间。',0]),
  quadraticCheck(['和为五积为四 · 两个负根的外侧','x²+5x+4','因式为横坐标加一与横坐标加四，两根为负四和负一。',1,5,4,'>','x < −4 或 x > −1','严格大于零，取外侧，不含两个根。',-2]),
  quadraticCheck(['配方补四 · 到二的距离大于多少','x²−4x−7','补四再减四，写成横坐标减二的平方减十一。',1,-4,-7,'>','|x − 2| > √11','到二的距离要大于根号十一，取开区间的两条外侧射线。',2]),
  quadraticCheck(['配方后最小值为八 · 能小于零吗','2x²−8x+16','写成二倍的横坐标减二的平方再加八。',2,-8,16,'<','S = ∅','最小值是八，整个图象高于横轴，解集为空集。',2]),
  adjust('绝对值里有负二倍 · 半径要一起缩小',['试代整数',-4,5,2],['提出二','距离','外侧'],n=>({
    steps:['一减两倍横坐标的绝对值至少为三。提出负二时，绝对值外面要用正二。','改写成到二分之一的距离至少为一点五。试代'+n+'，距离是'+Math.abs(n-.5)+'。','向两侧延伸，取不超过负一或不小于二，含两个端点。'],demo:a=>outside(a,n,true)
  })),
  adjust('先把绝对值移到右边 · 方向怎样读',['试代整数',-4,5,3],['移项','距离','合并'],n=>({
    steps:['二减去一与横坐标之差的绝对值，要求不大于零。移项后绝对值要大于或等于二。','检验'+n+'，到一的距离为'+Math.abs(n-1)+'。','距离至少是二。解为不大于负一或不小于三。'],demo:a=>outside(a,n,false)
  })),
  adjust('平方与平方的倒数 · 正负两处都能取等',['试代数的两倍',-5,5,2],['定积','下界','还原'],n=>{
    const x=n/2,f=(t:number)=>4*t*t+1/t**2
    return {steps:['四倍平方加上平方的倒数，要先排除零。'+(n?'取'+x+'，和为'+roundTrig(f(x),4)+'。':'当前是零，不能代入。'),'两项为正且乘积是四，所以和至少为四。取等要求平方为二分之一。','正负二分之根号二都能取到最小值。图象在零的左右各有一个最低点。'],demo:a=>{
      const g=plot(a,[-3,3,-1,28])
      for(const d of [-1,1]){
        g.curve(f,.2*d,2.6*d);g.trace(f,2.6*d,d*Math.SQRT1_2)
        g.mark(d*Math.SQRT1_2,4,2,green)
      }
      if(n)g.mark(x,f(x),1,cream)
      else g.mark(0,0,1,red,true)
      result(a,'x = ±√2/2    最小值 4')
    }}
  }),
  adjust('先拆分子 · 常数二留到最后加回',['正输入的两倍',1,10,4],['拆分','取界','常量'],n=>{
    const x=n/2,f=(t:number)=>t+3/t
    return {steps:['将平方加两倍一次项再加三的和除以正的横坐标。得到横坐标加三除以它，再加二。','前两项积为三，和至少为两倍根号三。取'+x+'，前两项之和约'+roundTrig(f(x))+'。','最后把常数二加回来，整条曲线上移两格。最小值二加两倍根号三，在根号三处取得。'],demo:a=>{
      const g=plot(a,[0,6,0,10])
      g.curve(f,.41,5.7)
      g.trace(f,.42,x)
      g.curve(t=>f(t)+2,.41,5.7,1,green,'整体加二')
      a.move(a.ball(g.X(x),g.Y(f(x)),.18,.129,gold,2,'同一输入加二'),2,[g.X(x),g.Y(f(x)+2)])
      g.mark(Math.sqrt(3),2*Math.sqrt(3)+2,2)
      result(a,'y ≥ 2 + 2√3')
    }}
  })
]
