import type { Entry } from './books.ts'
import { adjust,result,segment,signed,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { bisectB } from './halveB.ts'
import { cubicB } from './continuousPathB.ts'
import { sky,green,gold,cream,red,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const values=[2,5,8,11,12,16,23,27,29,35,51,53,69,75,77]
export function orderedSteps(target:number){
  let l=0,r=values.length-1
  const checks=[]
  while(l<=r){
    const i=Math.floor((l+r)/2),v=values[i]
    checks.push({l,r,i,v})
    if(target===v)break
    if(target<v)r=i-1
    else l=i+1
  }
  return checks
}
function rack(a:Stage,indices:number[],target:number){
  const X=(i:number)=>(i-7)*.515
  a.box(0,-.89,0,8.28,.18,1,0x285066,0,'升序排列')
  for(const [i,v] of values.entries()){
    const h=.37+v/41,j=indices.indexOf(i)
    const bar=a.group(X(i),-.79,.05,0,'数值 '+v)
    bar.add(a.box(0,h/2,0,.408,h,.53,j<0?sky:v===target?green:gold),a.label(String(v),[0,h+.22,.23],0,.301))
    a.animate(1,t=>{bar.position.y=-.79+(j>=0?.34*Math.max(0,Math.min(1,t*indices.length-j)):0)})
  }
  const finger=a.group(0,2.05,.21,1,'当前比较对象')
  const cone=a.solid(new a.T.ConeGeometry(.142,.31,18),cream,[0,0,0],0)
  cone.rotation.z=pi
  finger.add(cone)
  a.animate(1,t=>{finger.position.x=X(indices[Math.min(indices.length-1,Math.floor(t*indices.length))])})
  const x=target*.075-3.75
  a.rod([-3.75,-1.35,0],[3.75,-1.35,0],.024,cream,2,'目标刻度从零到一百')
  a.move(a.ball(-3.75,-1.35,.14,.115,values.includes(target)?green:red,2,'查找 '+target),2,[x,-1.35,.14])
}
export const orderedSearchB:Entry[]=[
  adjust('从头找数 · 为什么一次和十五次都可能',['目标数',0,100,80],['排序','逐个比较','停止'],n=>{
    const found=values.findIndex(v=>v>=n),count=found<0?values.length:found+1
    return {steps:['十五个数已从小到大排好，从最小的二逐个向后查。','目标是'+n+'，遇到相等或超过它的数就停，否则走到队尾。共比较'+count+'次。','目标为一时，第一项就超过它。目标为八十时，十五项都要检查完才能排除。'],demo:a=>{
      rack(a,range(count),n)
      result(a,'目标 '+n+'    比较 '+count+' 次    '+(values.includes(n)?'找到':'未找到'))
    }}
  }),
  adjust('折半找十三 · 夹在两个数之间怎么办',['目标数',0,100,13],['中间项','缩小','返回'],n=>{
    const steps=orderedSteps(n),ok=steps.at(-1)!.v===n
    return {steps:['从十五项的正中间二十七开始。目标小就查左边，大就查右边，相等直接结束。','查找'+n+'，依次和'+steps.map(s=>s.v).join('、')+'比较。',ok?'最后一次恰好相等，查找成功。':'剩余候选已经为空，目标不在表中。比如十三落在十二和十六之间。'],demo:a=>{
      rack(a,steps.map(s=>s.i),n)
      const {l,r}=steps.at(-1)!
      segment(a,(l-7)*.515-.22,(r-7)*.515+.22,-1.06,2,green,'最后一次检查的范围')
      result(a,steps.map(s=>s.v).join(' → ')+'    '+(ok?'命中':'未命中'))
    }}
  }),
  adjust('每次至少去掉一半 · 四轮够不够',['观察第几轮',1,4,4],['候选','逐层减半','上界'],n=>({
    steps:['十五个数先看中间一项。就算没有命中，也能去掉中间项以及另一边的七个数。','第'+n+'轮开始时，至多还剩'+(2**(5-n)-1)+'项。','最多经过四次比较，候选依次从十五降为七、三、一、零，命中则可以提前结束。'],
    demo:a=>{
      for(let j=0;j<n;j++){
        const len=2**(4-j)-1,y=1.71-.93*j
        for(const i of range(len)){
          const mid=i===(len-1)/2
          const obj=a.drum((i-(len-1)/2)*.495,y,0,.153,.26,mid?gold:sky,j?1:0,mid?'中间项':'候选')
          obj.rotation.x=pi/2
        }
        if(j>0)a.rod([0,y+.74,0],[0,y+.2,0],.021,cream,1,'下一轮')
      }
      if(n===1)a.ring(0,1.71,.21,.23,gold,1,'第一次比较')
      a.move(a.ring(0,1.71,.24,.261,green,2,'当前轮'),2,[0,1.71-.93*(n-1),.24],.28)
      result(a,'15 → 7 → 3 → 1 → 0')
    }
  })),
  adjust('软件报出两个点 · 方程的根该抄哪一项',['试代横坐标',-3,4,-2],['交点','试代','根'],n=>({
    steps:['平方减输入再减六的图象与横轴交于负二、零和三、零这两个点。','读横坐标并代回。选'+n+'，结果为'+(n*n-n-6)+'。','交点要写一对坐标，函数的零点只写横坐标负二和三。'],
    demo:a=>{
      const g=plot(a,[-4,5,-8,12]),f=(x:number)=>x*x-x-6
      g.curve(f,-4,5);g.trace(f,0,n)
      for(const x of [-2,3]){
        g.mark(x,0,2,gold)
        a.move(a.ball(g.X(x),g.Y(0),.14,.12,green,2,'零点 '+x),2,[g.X(x),-1.42,.14])
        a.label(signed(x),[g.X(x),-1.78],2,.37)
      }
      result(a,'A(−2, 0)    B(3, 0)')
    }
  })),
  adjust('三次根显示为小数 · 等号还是约等号',['保留小数位数',1,5,2],['定位','舍入','复核'],n=>{
    const root=bisectB(cubicB,-2,0,1e-10).m,x=roundTrig(root,n)
    return {steps:['立方减两倍输入加二在负二到负一之间有根。用折半法进一步逼近。','保留'+n+'位小数得到'+x+'，代回原式约为'+roundTrig(cubicB(x),7)+'。','显示的小数是近似值。把位数调到两位，能读到负一点七七，不能当作精确等式。'],demo:a=>{
      const g=plot(a,[-2.4,.2,-3,4]);g.curve(cubicB,-2,0);g.mark(root,0,0,gold)
      g.trace(cubicB,-2,x)
      const error=Math.abs(root-x)
      segment(a,-3.42,-3.42+6.8*error*10**n,-1.35,2,red,'误差放大十的 '+n+' 次倍')
      result(a,'x ≈ '+signed(x)+'    f(x) ≈ '+signed(roundTrig(cubicB(x),7)))
    }}
  }),
  adjust('限定一到二搜根 · 未定义说的是谁',['试代输入的十倍',10,20,15],['范围','正值','解释'],n=>{
    const x=n/10
    return {steps:['在一到二之间查找立方减两倍输入加二的零点。输入'+x+'，函数值为'+roundTrig(cubicB(x))+'。','改写为输入乘平方减一的差，再加二减输入。两项均非负，并且不同时为零。','所以这一区间没有交点。这里显示未定义指找不到这样的交点，函数本身仍有定义。'],demo:a=>{
      const g=plot(a,[-2.3,2.4,-3,7]);g.curve(cubicB,-2,2)
      g.trace(cubicB,1,x);g.mark(x,cubicB(x),1,gold)
      segment(a,g.X(1),g.X(2),g.Y(0),2,green,'指定区间')
      for(const t of [1,2])a.rod(g.point(t,0),g.point(t,cubicB(t)),.025,green,2,'区间边界')
      result(a,'x(x² − 1) + (2 − x) > 0')
    }}
  })
]
