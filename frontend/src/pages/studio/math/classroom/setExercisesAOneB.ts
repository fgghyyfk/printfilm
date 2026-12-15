import type { Entry } from './books.ts'
import { adjust,result,axis,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,cream,red,range,wood } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { interval } from './setLabB.ts'

function member(title:string,control:[string,number,number,number],name:string,calc:(n:number)=>[number,boolean,string],scale:number):Entry{
  return adjust(title,control,['化简','定位','归属'],n=>{
    const [v,yes,why]=calc(n)
    return {steps:[why,'把当前数标在数轴上，位置约为'+roundTrig(v,4)+'。','它'+(yes?'属于':'不属于')+name+'。要按精确的数判断，画图只是辅助。'],demo:a=>{
      const X=axis(a,-scale,scale,-.96)
      if(name==='自然数集'||name==='整数集'){
        for(let i=name==='自然数集'?0:-scale;i<=scale;i++)a.ball(X(i),-.96,.12,.079,green,0,'可选整数 '+i)
      }else if(name==='实数集'){
        segment(a,X(3),X(4),-.96,0,green,'三与四之间的所有实数')
      }else if(scale===3){
        const side=.39*v
        for(const i of range(n)){
          const w=Math.ceil(v)
          a.box(-3.56+(i%w)*.39,1.54-.39*Math.floor(i/w),0,.37,.37,.12,sky,0,'单位方格')
        }
        segment(a,-3.75,-3.75+side,.4,1,gold,'面积为 '+n+' 的正方形边长')
      }else{
        for(const i of range(n))segment(a,X(i*Math.sqrt(3)/n),X((i+1)*Math.sqrt(3)/n)-.04,-.96,0,i?sky:gold,'根号三的等分')
      }
      const ring=a.ring(0,.98,0,1.05,green,0,name)
      ring.rotation.x=.27
      a.move(a.ball(0,1.04,.25,.144,gold,1,'定位'),1,[X(v),-.59,.25])
      a.move(a.ball(X(v),-.59,.34,.126,yes?green:red,2,'判定结果'),2,[yes?v*.59/scale:2.43,.99,.34],.3)
      a.label(name,[-2.31,1.08],0,.34)
      const exact=name==='有理数集'?(scale===3?'√'+n:'√3/'+n):name==='整数集'?'1/'+n:String(v)
      result(a,exact+(yes?' 属于':' 不属于')+name)
    }}
  })
}
export const primesBelow=(b:number)=>range(b).filter(x=>x>2&&range(Math.floor(Math.sqrt(x))-1).every(i=>x%(i+2)!==0))
export const setExercisesAOneB:Entry[]=[
  member('二属于哪类数 · 从零往右数',['自然数样本',0,4,2],'自然数集',n=>[n,true,'这里的自然数从零开始。'+n+'是非负整数。'],4),
  member('根号三除以三 · 分母能把无理数变成有理数吗',['正整数分母',1,6,3],'有理数集',n=>[Math.sqrt(3)/n,false,'根号三是无理数。若除以'+n+'后为有理数，再乘回来，根号三也会是有理数，矛盾。'],2),
  member('三分之一落在两个整数之间',['单位分数的分母',1,7,3],'整数集',n=>[1/n,n===1,n===1?'一除以一恰好为一。':'一除以'+n+'严格在零和一之间，不是整数。'],1),
  member('有限小数是不是实数',['百分位上的数字',0,9,4],'实数集',n=>[(310+n)/100,true,'把'+(310+n)/100+'写成一百分之'+(310+n)+'。有限小数是有理数，有理数都是实数。'],5),
  member('负三能写进自然数集吗',['整数候选',-5,0,-3],'自然数集',n=>[n,n===0,n<0?n+'是负数，处于零的左边。':'零是最小的自然数。'],6),
  member('根号九先化简 · 看见根号就一定无理吗',['被开方整数',1,9,9],'有理数集',n=>[Math.sqrt(n),Number.isInteger(Math.sqrt(n)),Number.isInteger(Math.sqrt(n))?n+'是完全平方数，算术平方根为'+Math.sqrt(n)+'，是有理数。':n+'不是完全平方数，整数开平方得到的这个数是无理数。'],3),
  adjust('根号下是输入减二 · 实数解集能数完吗',['测试实数的整数样本',0,6,2],['要求','边界','个数'],n=>({
    steps:['实数范围开平方，被开方数不能小于零。','输入取'+n+'，减二得到'+(n-2)+'，'+(n>=2?'可以开方。':'不符合要求。'),'二本身可以取到，大于二的所有实数也都可以取，这是无限集。'],
    demo:a=>{
      const g=plot(a,[-.5,7,-3,6])
      g.curve(x=>x-2,0,7)
      g.trace(x=>x-2,0,n,1)
      g.curve(x=>Math.sqrt(x-2),2,7,2,green,'算术平方根')
      g.mark(2,0,2,gold)
      result(a,'x − 2 ≥ 0    x ∈ [2, +∞)')
    }
  })),
  adjust('根号下是三减输入 · 改成自然数后还剩几个',['被减数',1,6,3],['条件','取整','个数'],n=>({
    steps:['要在实数范围开方，输入不能超过'+n+'。','题目只要自然数，负数和非整数都不考虑。从零开始取到'+n+'。','含零在内共有'+(n+1)+'个，是有限集。'],
    demo:a=>{
      const X=axis(a,-2,7,-.76)
      a.path([[X(n),1.61],[X(-2),1.61],[X(-2)+.2,1.79]],sky,0,.04,'向左延伸')
      for(const i of range(n+1))a.move(a.ball(X(i),1.61,.18,.149,gold,1,'自然数 '+i),1,[X(i),.44,.18])
      a.ring(X(0),.44,.31,.235,green,2,'别漏零')
      result(a,'{'+range(n+1).join(', ')+'}')
    }
  })),
  adjust('平方能等于负一吗 · 没有解也算有限吗',['右边常数',-3,3,-1],['非负','交点','分类'],n=>({
    steps:['平方曲线从不低于横轴。','用高度'+n+'的水平线寻找所有实数解。',n<0?'没有交点，解集是空集。元素个数是零，仍属于有限集。':n===0?'只有零一个解，也是有限集。':'一正一负两个解，仍然有限。'],
    demo:a=>{
      const g=plot(a,[-2.5,2.5,-3.5,5])
      g.curve(x=>x*x,-2,2)
      g.curve(()=>n,-2,2,1,gold)
      if(n>0)for(const d of [-1,1])g.mark(d*Math.sqrt(n),n,2)
      else a.ring(g.X(0),g.Y(0),.26,.217,n?red:green,2,'最低值')
      result(a,'x² = '+n+'    解的个数 '+(n<0?0:n?2:1))
    }
  })),
  adjust('列举四大发明 · 名称与代表物分开计数',['选第几项',1,4,2],['类别','归并','列举'],n=>{
    const names=['造纸术','印刷术','指南针','火药']
    return {steps:['这里按发明的名称列举，四个展台各代表一类。','选中的是'+names[n-1]+'。即使同类有多个记录，集合中这个名称也只列一次。','这四种名称依次是造纸术、印刷术、指南针、火药，先后顺序可以改变。'],demo:a=>{
      for(const [i,name] of names.entries()){
        const x=(i-1.5)*2
        a.drum(x,-.58,0,.74,.21,wood,0,'第'+(i+1)+'类')
        a.label(name,[x,-1.28],0,.333)
        for(const k of range(i===n-1?3:1))a.move(a.ball(x,1.47-k*.52,.12,.22,[sky,gold,green,red][i],0,'分类标记'),1,[x,-.18,.12])
        a.ring(x,-.18,.31,i===n-1?.45:.32,cream,2,'一类一个元素')
      }
      result(a,'不同名称共 4 个')
    }}
  }),
  adjust('筛素数 · 大于二为什么没有二',['开区间上界',6,15,15],['端点','筛选','列举'],n=>{
    const primes=primesBelow(n)
    return {steps:['只查大于二且小于'+n+'的整数，两端都不列入。','在这些候选里，除一和自身外还有正因数的要去掉。','剩下的素数是'+primes.join('、')+'。二虽然是素数，也要先服从范围限制。'],demo:a=>{
      const X=axis(a,2,15,-.81)
      interval(a,X(2),X(n),1.56,false,false,0,cream)
      for(let i=3;i<n;i++){
        const yes=primes.includes(i)
        a.move(a.ball(X(i),.91,.14,.134,yes?green:red,1,'候选 '+i),2,[X(i),yes?.32:-1.67,.14])
      }
      result(a,'{'+primes.join(', ')+'}')
    }}
  }),
  adjust('平方等于二 · 只写算术平方根够吗',['正数目标',1,5,2],['右根','左根','合并'],n=>({
    steps:['从零向右找到平方为'+n+'的正数，约为'+roundTrig(Math.sqrt(n))+'。','把它翻到纵轴另一边，平方仍然相同。','一正一负两个数都列入解集，不能只写正的算术平方根。'],
    demo:a=>{
      const g=plot(a,[-2.6,2.6,-1,6.3]),r=Math.sqrt(n)
      g.curve(x=>x*x,-2.4,2.4)
      g.mark(r,n,0)
      a.move(a.ball(g.X(r),g.Y(n),.15,.126,green,1,'相反数'),1,[g.X(-r),g.Y(n),.15])
      for(const d of [-1,1])a.rod(g.point(d*r,0),g.point(d*r,n),.033,gold,2,'投到数轴')
      result(a,'{−√'+n+', √'+n+'}')
    }
  })),
  adjust('小于一千五百的正偶数 · 参数从几开始',['两倍关系中的整数',747,751,749],['正数','上限','回代'],n=>({
    steps:['把正偶数写成正整数的两倍，参数从一开始。','两倍参数严格小于一千五百，参数就小于七百五十，最大是七百四十九。','取'+n+'得到'+2*n+'，'+(n<750?'在集合里。':'不在集合里。')+'总共有七百四十九个。'],
    demo:a=>{
      const X=axis(a,747,751,-.89)
      for(const i of range(5)){
        const v=747+i
        a.ball(X(v),.25,0,.154,v<750?green:red,0,'参数 '+v)
        a.label(String(2*v),[X(v),1.72],1,.33)
        a.move(a.ball(X(v),.25,.16,.13,sky,1,'乘二'),1,[X(v),1.14,.16])
      }
      a.ring(X(n),1.14,.24,.219,n<750?gold:red,2,'检查上界')
      result(a,'{2k | k ∈ ℤ, 1 ≤ k ≤ 749}')
    }
  })),
  adjust('用特征性质描述矩形 · 平行还缺什么',['上边水平错开几格',-2,2,0],['对边','直角','描述'],n=>({
    steps:['两组对边分别平行，得到平行四边形。','把上边水平移动'+n+'格。'+(n?'此时角不再是直角。':'现在有一个直角。'),'所有矩形可以描述成有一个直角的平行四边形，正方形也满足。'],
    demo:a=>{
      for(const d of [-1,1]){
        a.rod([-1.8,d*1.14,0],[1.8,d*1.14,0],.024,cream,0,'未错开的位置')
        a.rod([1.8*d,-1.14,0],[1.8*d+n,1.14,0],.055,sky,1,'平行的两侧')
      }
      segment(a,-1.8+n,1.8+n,1.14,1,sky,'移动上边')
      a.path([[-1.8,-.74],[-1.4,-.74],[-1.4,-1.14]],n?red:green,2,.038,'直角标志作对照')
      result(a,n?'不满足直角条件':'矩形 · 一个角是直角')
    }
  })),
]
