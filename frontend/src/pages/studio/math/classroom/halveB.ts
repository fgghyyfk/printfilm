import type { Entry } from './books.ts'
import { adjust,result,signed,segment,type Stage } from './mathLab.ts'
import { cubicB } from './continuousPathB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 输入为连续函数、异号端点。按图 3-2-7 先判长度，达到精度后不多算一次中点函数值。
export function bisectB(f:(x:number)=>number,l:number,r:number,eps:number){
  const rows=[]
  let left=f(l)
  const right=f(r)
  if(left*right>=0||!(l<r&&eps>0))throw Error('需要递增的区间、异号端点与正精度')
  while(true){
    const m=(l+r)/2
    rows.push({l,r,m})
    if(r-l<=2*eps)return {rows,exact:false,m}
    const value=f(m)
    if(value===0)return {rows,exact:true,m}
    if(left*value<0)r=m
    else {l=m;left=value}
  }
}
const steps=bisectB(cubicB,-2,0,1/128).rows
export function halveView(a:Stage,rows:{l:number,r:number,m:number}[],n:number){
  const {l,r}=rows[0],X=(x:number)=>7.3*((x-l)/(r-l)-.5)
  const gap=Math.min(.92,3.08/Math.max(1,n-1))
  for(const [i,row] of rows.slice(0,n).entries()){
    const y=1.68-i*gap,s=i===0?0:1
    segment(a,X(row.l),X(row.r),y,s,i%2?green:sky,'区间宽 '+(row.r-row.l))
    a.ball(X(row.m),y,.15,.079,gold,s,'中点 '+row.m)
    if(i)a.rod([X(rows[i-1].m),y+gap,.09],[X(row.m),y,.09],.016,cream,1,'下一轮')
  }
  const last=rows[n-1],y=1.68-(n-1)*gap
  a.move(a.ring(X(rows[0].m),1.68,.23,.157,gold,2,'当前近似值'),2,[X(last.m),y,.23],.29)
  a.label(String(last.m),[X(last.m),y-.34],2,.39)
}
export const halveB:Entry[]=[
  adjust('连续三次取中点 · 哪个端点始终保留',['第几行',1,3,3],['区间','代入','缩小'],n=>{
    const {l,r,m}=steps[n-1]
    return {steps:['研究立方减二倍输入再加二。表中第'+n+'行的端点为'+l+'与'+r+'。','取中点'+m+'，代入得到'+cubicB(m)+'，仍为正。','前三行左端的函数值都为负，保留左端负二，右端改成当前中点。'],demo:a=>{
      const g=plot(a,[-2.25,.25,-3,4])
      g.curve(cubicB,-2,0)
      g.trace(cubicB,l,m);g.mark(m,cubicB(m),1,gold)
      segment(a,g.X(l),g.X(r),-1.23,0,cream,'原区间')
      segment(a,g.X(l),g.X(m),-1.63,2,green,'留下异号部分')
      result(a,'f('+m+') = '+cubicB(m)+' > 0')
    }}
  }),
  adjust('把区间叠起来 · 每折一次误差界减半',['观察到第几行',1,4,4],['初始','折半','读误差'],n=>{
    const {l,r,m}=steps[n-1]
    return {steps:['最初区间长二。第一行的中点是负一，误差小于一。','第'+n+'行经过'+(n-1)+'次折半，区间长'+(r-l)+'。','取当前中点'+m+'，误差小于'+(r-l)/2+'。区间长度和中点误差界差两倍。'],demo:a=>{
      halveView(a,steps,n)
      a.box(0,-1.47,.02,3.4*(r-l),.13,.23,red,1,'按同一比例显示宽度')
      result(a,'|误差| < '+(r-l)/2)
    }}
  }),
  adjust('最后一格为什么留空 · 先看精度',['表中行号',1,4,4],['目标','比较','停止'],n=>{
    const {l,r,m}=steps[n-1]
    return {steps:['目标是误差小于八分之一。只要区间长度不超过四分之一就够了。','第'+n+'行长度是'+(r-l)+'，'+(n===4?'恰好达到要求。':'还要算中点函数值。'),'第四行直接返回负十五分之八。因为根在区间内部，误差严格小于八分之一，不必再代入求值。'],demo:a=>{
      const width=3.4*(r-l)
      segment(a,-3.4,-2.55,1.38,0,gold,'允许宽度')
      segment(a,-3.4,-3.4+width,.21,1,sky,'实际宽度')
      a.rod([-2.55,-.31,0],[-2.55,1.83,0],.034,cream,1,'阈值')
      a.move(a.ball(-3.4,.21,.16,.15,n===4?green:red,2,'当前中点 '+m),2,[-3.4+width/2,.21,.16],.71)
      result(a,n===4?'m = −15/8    停止':'还需计算 f('+m+')')
    }}
  }),
  adjust('长度判断在前 · 等于两倍精度也能停止',['分母为二的几次方',1,6,3],['设精度','比较长度','停止'],n=>{
    const eps=2**(-n),{rows,m}=bisectB(cubicB,-2,0,eps)
    return {steps:['把精度定为'+eps+'。两端异号，且函数在闭区间上连续。','从长度二开始折半'+n+'次，区间长度为'+2*eps+'，等于精度的两倍。','此时停止，返回中点'+m+'。区间端点都不是零点，误差严格小于目标精度。'],demo:a=>{
      halveView(a,rows,rows.length)
      result(a,'ε = '+eps+'     m = '+m)
    }}
  }),
  adjust('中点正好为根 · 提前退出循环',['平方根的正值',1,4,2],['端点','中点','命中'],n=>({
    steps:['取平方减'+n*n+'，区间从零到'+2*n+'。端点异号，区间尚长。','中点为'+n+'，代入后恰好为零。','已经求得精确根，直接返回中点，不再按乘积的正负更新端点。'],
    demo:a=>{
      const g=plot(a,[-1,9,-18,50]),f=(x:number)=>x*x-n*n
      g.curve(f,0,2*n);g.mark(0,f(0),0,red);g.mark(2*n,f(2*n),0,green)
      g.trace(f,0,n)
      a.ring(g.X(n),g.Y(0),.15,.15,gold,2,'精确命中')
      result(a,'f('+n+') = 0    x = '+n)
    }
  })),
  adjust('保留异号的一半 · 何时改左端',['第几轮',1,6,4],['中点','比较','更新'],n=>{
    const {l,r,m}=steps[n-1],keepLeft=cubicB(l)*cubicB(m)<0
    return {steps:['从'+l+'到'+r+'，中点为'+m+'。','左端函数值为负，中点函数值约为'+roundTrig(cubicB(m),5)+'。两者'+(keepLeft?'异号。':'同号。'),keepLeft?'把右端改成中点，保留左半段。':'把左端改成中点，保留右半段。'],demo:a=>{
      const X=(x:number)=>7.2*(x-l)/(r-l)-3.6
      segment(a,-3.6,3.6,1.4,0,cream,'本轮区间')
      for(const x of [l,r,m])a.ball(X(x),1.4,.14,.142,cubicB(x)>0?green:red,1,'函数值 '+roundTrig(cubicB(x),5))
      a.label(String(m),[0,.89],1,.43)
      segment(a,0,keepLeft?-3.6:3.6,-.07,2,gold,'保留异号一半')
      segment(a,-3.6,-3.6+7.2*2**(-n),-1.16,2,sky,'相对于初始区间')
      result(a,'('+steps[n].l+', '+steps[n].r+')')
    }}
  }),
  adjust('精度和次数 · 从区间长一开始',['分母为二的几次方',2,7,5],['长度','计次','核对'],n=>{
    const eps=2**(-n),{rows,m}=bisectB(x=>x*x-2,1,2,eps)
    return {steps:['平方减二在一到二之间有正根。目标精度是'+eps+'。','第'+(n-1)+'次折半之后，长度为'+2*eps+'，前一次还不够短。','共计算'+(rows.length-1)+'次中点函数值，最后一个近似值'+m+'只需取平均。端点计算另计。'],demo:a=>{
      halveView(a,rows,rows.length)
      for(let i=0;i<rows.length-1;i++)a.drum(2.1+i*.33,1.06,0,.105,.23,gold,2,'第 '+(i+1)+' 次代入')
      result(a,'n = '+(rows.length-1)+'    ε = '+eps)
    }}
  }),
  adjust('开区间上的单调性 · 对称轴能落在端点吗',['一次项系数',-5,5,2],['轴位置','区间','单调性'],n=>{
    const x=-n/2,f=(u:number)=>u*u+n*u+1
    return {steps:['平方加一次项再加一，一次项系数为'+n+'，对称轴位于'+x+'。','要在负一到一的开区间上单调，轴不能在内部，落在端点或外面都可以。',Math.abs(n)>=2?'当前系数绝对值至少为二，函数在区间上严格单调。':'当前系数绝对值小于二，曲线在区间内转弯。'],demo:a=>{
      const g=plot(a,[-3,3,-6,9])
      g.curve(f,Math.min(-1.25,x),Math.max(1.25,x))
      a.rod(g.point(x,-6),g.point(x,9),.03,green,0,'对称轴')
      g.trace(f,-1,1)
      for(const d of [-1,1])g.mark(d,f(d),2,gold,true)
      result(a,'|−a/2| ≥ 1    ⇔    |a| ≥ 2')
    }}
  }),
  adjust('已有两根 · 恰有一根落在负一与一之间',['一次项系数',-5,5,-3],['两个实根','端点符号','交集'],n=>{
    const f=(x:number)=>x*x+n*x+1,disc=n*n-4
    return {steps:['二次式的首项系数和常数都是一。要有两个不同实根，判别式必须大于零，现在为'+disc+'。','负一和一处的函数值为'+f(-1)+'和'+f(1)+'。乘积为'+(4-n*n)+'，必须严格为负。','结合单调性，参数要小于负二或大于二。等号时只有端点重根，不满足。'],demo:a=>{
      const g=plot(a,[-2,2,-6,9])
      g.curve(f,-1.25,1.25)
      for(const d of [-1,1])g.mark(d,f(d),1,f(d)<0?red:green,true)
      g.trace(f,-1,1)
      if(disc>0)g.mark((-n+Math.sign(n)*Math.sqrt(disc))/2,0,2,gold)
      else a.ring(g.X(-n/2),g.Y(f(-n/2)),.18,.166,red,2,'未满足条件')
      result(a,'(2 − a)(2 + a) = '+signed(4-n*n)+'    '+(disc>0?'满足':'不满足'))
    }}
  })
]
