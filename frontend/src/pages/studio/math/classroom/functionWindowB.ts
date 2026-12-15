import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { endPoint } from './setLabB.ts'
import { sky,gold,green,cream,red,violet } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const curves=[
  {name:'分式',f:(x:number)=>1/(x*x+1),span:[-2.4,3.4],color:sky,eq:'1/(x² + 1)'},
  {name:'平方根',f:Math.sqrt,span:[0,3.4],color:cream,eq:'√x'},
  {name:'平方',f:(x:number)=>x*x,span:[-2,2],color:violet,eq:'x²'},
  {name:'右移后的平方',f:(x:number)=>(x-1)**2,span:[-1,3],color:green,eq:'(x − 1)²'},
  {name:'分段',f:(x:number)=>1-Math.abs(x-1),span:[0,2],color:gold,eq:'1 − |x − 1|  (0 ≤ x ≤ 2)'}
]
export const tent=(x:number)=>x>=0&&x<=1?x:x>1&&x<=2?2-x:undefined

function restrict(a:Stage,n:number,k:number){
  const x=axis(a,-5,7,-1.06)
  const start=[-5,-2,-3][k],pole=[5,-2,0][k]
  const ok=n>=start&&n!==pole
  segment(a,x(start),x(7),1.67,0,sky,k?'被开方数非负':'变量可取实数')
  if(k)endPoint(a,x(start),1.67,true,0,sky)
  a.ring(x(pole),.72,.18,.156,red,1,'分母为零',.036)
  for(const d of [-1,1]){
    const end=d===1?7:start
    if(end!==pole)segment(a,x(pole)+.16*d,x(end),-.08,2,green,'保留范围')
  }
  endPoint(a,x(pole),-.08,false,2,cream)
  if(k===2)endPoint(a,x(start),-.08,true,2,green)
  a.move(a.ball(x(n),1.67,.2,.119,ok?gold:red,1,'试代 '+n),1,[x(n),.72])
  a.ring(x(n),-1.06,.17,.176,ok?green:red,2,ok?'允许代入':'排除')
  result(a,['1/(x − 5)    x ≠ 5','1/√(x + 2)    x > −2','√(x + 3)/x    [−3, 0) ∪ (0, +∞)'][k])
}
export const functionWindowB:Entry[]=[
  adjust('同一坐标系里的五条曲线 · 跟踪选中的一条',['选第几条曲线',1,5,5],['辨认','跟踪','读图'],n=>{
    const selected=curves[n-1]
    return {steps:['同一坐标系上画出分式、平方根、平方、向右平移的平方和分段函数。不同颜色表示不同规则。','第'+n+'条是'+selected.name+'函数。让标记沿这条曲线移动到横坐标一。','此处的高度为'+selected.f(1)+'。不同曲线可以相交，分别判断一个函数时只看它自己的输出。'],demo:a=>{
      const g=plot(a,[-2.6,3.6,-.55,4.35])
      curves.forEach(({f,span,color,name})=>g.curve(f,span[0],span[1],0,color,name))
      g.trace(selected.f,selected.span[0],1,1,selected.color)
      for(const x of [.5,1,1.5])a.ring(g.X(x),g.Y(selected.f(x)),.23,.152,selected.color,2,selected.name+'的读数 '+roundTrig(selected.f(x)),.034)
      result(a,'y = '+selected.eq)
    }}
  }),
  adjust('分段指令 · 两个条件都提到一时走哪一段',['横坐标的四倍',-2,10,4],['第一段','第二段','范围'],n=>{
    const x=n/4,y=tent(x)
    return {steps:['第一段从零到一，两端都取，输出等于输入。','第二段只管大于一且不超过二的数，输出是二减输入。取'+x+'，'+(y===undefined?'不在这两段中。':(x<=1?'第一段':'第二段')+'给出'+y+'。'),'零和二对应零，一只归第一段，输出为一。两段合起来，定义域是零到二的闭区间，值域是零到一的闭区间。'],demo:a=>{
      const g=plot(a,[-.7,2.7,-.32,1.3])
      g.curve(t=>t,0,1,0,sky,'先判断零到一');g.mark(1,1,0,sky)
      g.curve(t=>2-t,1,2,1,green,'一之后，直到二');g.mark(2,0,1,green)
      g.trace(t=>2-t,1,2)
      a.rod(g.point(x,-.15),g.point(x,1.18),.021,y===undefined?red:cream,2,'当前输入 '+x)
      if(y!==undefined)g.mark(x,y,2,gold)
      result(a,y===undefined?'x = '+x+'    无定义':'j('+x+') = '+y)
    }}
  }),
  adjust('求倒数能覆盖所有非负输入吗',['从非负数中选一个',0,5,0],['定义域','求倒数','反例'],n=>({
    steps:['要求输入是任意非负实数。若要成为这个集合上的函数，每个输入都得有输出。','选'+n+'。'+(n?'倒数约为'+roundTrig(1/n)+'，它是正数。':'零乘任何实数都得不到一，零没有倒数。'),'只需找到零这一个缺少对应值的输入，就能否定。若把输入限制为正数，就能定义倒数函数。'],
    demo:a=>{
      const g=plot(a,[-.52,5.7,-.7,4.8])
      g.curve(t=>1/t,.22,5.5)
      if(n)g.trace(t=>1/t,.22,n)
      else a.rod(g.point(0,0),g.point(0,4.34),.041,red,1,'找不到对应点')
      a.ring(g.X(0),g.Y(0),.13,.187,red,2,'零必须剔除')
      result(a,'0 ∈ A    1/0 无意义')
    }
  })),
  adjust('四个存期构成的定义域 · 表格能不能连线',['表格列号',1,4,2],['读取','对应','值域'],n=>{
    const terms=[.5,1,2,3],rates=[1.3,1.5,2.1,2.75]
    return {steps:['仅使用教材里二零一五年的示例。这张表给出半年、一年、两年、三年四个存期。','选择'+terms[n-1]+'年，表中对应的年利率是百分之'+rates[n-1]+'。','每个存期只有一个对应值，构成函数。按百分数前的数值记，值域只有一点三、一点五、二点一和二点七五。中间不能连线。'],demo:a=>{
      const g=plot(a,[-.3,3.45,-.3,3.3])
      terms.forEach((x,i)=>{
        g.mark(x,rates[i],0,i===n-1?gold:sky)
        a.label(String(x),[g.X(x),g.Y(0)-.31],0,.32)
      })
      const t=terms[n-1],v=rates[n-1]
      a.move(a.ball(g.X(t),g.Y(0),.15,.131,gold,1,'按列查表'),1,[g.X(t),g.Y(v)])
      a.rod(g.point(t,v),g.point(0,v),.024,green,2,'投影到输出轴')
      a.label(String(v),[g.X(0)-.46,g.Y(v)],2,.32)
      result(a,'r('+t+') = '+v+'    (2015)')
    }}
  }),
  adjust('同一个数先平方再加自身 · 负数怎样代入',['选择题中第几个输入',1,3,2],['选输入','先平方','再加'],n=>{
    const x=[-1,-.5,3][n-1],f=(t:number)=>t*t+t
    return {steps:['输入为'+x+'，两处字母都要换成这个数，负数代入先带括号。','先平方得'+x*x+'，再加原数得到'+f(x)+'。','负一对应零，负二分之一对应负四分之一，三对应十二。负数平方后为正，另一个一次项仍保留负号。'],demo:a=>{
      const g=plot(a,[-2,3.5,-2,13]);g.curve(f,-2,3)
      g.trace(f,-2,x)
      for(const v of [-1,-.5,3])a.ring(g.X(v),g.Y(f(v)),.18,v===x?.181:.105,v===x?gold:green,2,'函数值 '+f(v),.029)
      result(a,'f('+x+') = '+x*x+' + ('+x+') = '+f(x))
    }}
  }),
  adjust('目标值负五和七 · 能找到输入吗',['选择低值或高值',1,2,1],['最低点','反求','取舍'],n=>{
    const y=n===1?-5:7
    return {steps:['任意实数的平方减二，最小是负二。负五和七要分别判断。','要输出'+y+'，输入平方就要等于'+(y+2)+'。',n===1?'负三不可能是实数的平方，负五不属于值域。':'正三与负三的平方都是九，所以七属于值域。'],demo:a=>{
      const g=plot(a,[-4,4,-6,10]),f=(x:number)=>x*x-2
      g.curve(f,-3.4,3.4);g.curve(()=>y,-4,4,1,green,'目标 '+y);g.trace(()=>y,-4,0)
      if(n===1)a.rod(g.point(0,y),g.point(0,-2),.056,red,2,'低于最小值')
      else for(const x of [-3,3])g.mark(x,y,2)
      result(a,'x² = '+(y+2)+'    值域 [−2, +∞)')
    }}
  }),
  adjust('只挖掉一个点 · 分母是输入减五',['试代整数',-5,7,5],['分母','禁点','合并'],n=>({
    steps:['分子一始终有意义。分母是输入减五，不能等于零。','试'+n+'，得到分母'+(n-5)+'。'+(n===5?'需要排除。':'可以代入。'),'小于五和大于五的两段都保留，五本身用空心点。'],demo:a=>restrict(a,n,0)
  })),
  adjust('根号在分母 · 能开平方却不能求倒数',['试代整数',-5,7,-2],['开方','检查零','范围'],n=>({
    steps:['输入先加二再开平方，要求输入不小于负二。','试'+n+'，被开方数是'+(n+2)+'。'+(n===-2?'能开方，但零不能作分母。':n< -2?'不能在实数内开方。':'平方根为正。'),'只取大于负二的数，等号不能留下。'],demo:a=>restrict(a,n,1)
  })),
  adjust('根号在分子 · 负三和零分别怎样处理',['试代整数',-5,7,-3],['分子','分母','端点'],n=>({
    steps:['输入加三要非负。负三处的分子是零，可以取到。','分母就是输入。试'+n+'，'+(n===0?'分母为零，必须去掉。':n< -3?'虽不为零，但分子无意义。':'两个条件都满足。'),'定义域从负三开始，包括负三，在零处断开，然后延伸到正无穷。'],demo:a=>restrict(a,n,2)
  }))
]
