import type { Entry } from './books.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range,pi,navy } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const popped=(t:number)=>.8125-.2*(t-3.75)**2
const perHead=(t:number)=>(4320+160*t)/(2000+20*t)
function corn(a:Stage,n:number){
  const count=[7,8,5][n-3]
  const tray=a.group(0,.11,0,0,'每十粒作一组示意')
  tray.rotation.x=.48
  tray.add(a.box(0,-.56,0,7.59,.17,3.65,navy))
  for(const d of [-1,1]){
    tray.add(a.box(0,-.41,1.82*d,7.68,.29,.14,wood))
    tray.add(a.box(3.79*d,-.41,0,.14,.29,3.65,wood))
  }
  for(const i of range(10)){
    const x=(i%5-2)*1.45,z=i<5?-.79:.79
    const kernel=a.group(x,-.25,z,0,i<count?'计入比例':'不计入比例')
    tray.add(kernel)
    const seed=a.ball(0,0,0,.191,gold)
    kernel.add(seed)
    if(i<count){
      const puff=a.group(0,0,0,0,'爆开且没有焦糊')
      for(const j of range(5)){
        const t=j*2*pi/5
        puff.add(a.ball(.245*Math.cos(t),.08+.09*(j%2),.232*Math.sin(t),.237,j%2?cream:0xffdea2))
      }
      puff.add(a.ball(0,.29,0,.302,cream))
      kernel.add(puff)
      a.animate(1,t=>{
        const u=Math.max(0,Math.min(1,t*2-i*.115))
        seed.visible=u<.42;puff.visible=u>0;puff.scale.setScalar(u)
        kernel.position.y=-.25+2.9*u*(1-u)
        kernel.rotation.y=pi*u
      })
    }
    const ring=a.ring(x,-.44,z,.57,i<count?green:red,2,i<count?'计入分子':'未计入',.031)
    ring.rotation.x=pi/2
    a.animate(2,t=>{ring.position.z=z*t})
    tray.add(ring)
  }
}
export const sampleRatesB:Entry[]=[
  adjust('涨跌都是百分之二 · 为什么价格回不到原处',['原价（元）',50,150,100],['上调','下调','差额'],n=>{
    const up=n*1.02,final=n*.9996
    return {steps:['原价'+n+'元，上涨百分之二后为'+roundTrig(up,2)+'元。','降价时以刚涨过的价格为基数，减少'+roundTrig(up*.02,4)+'元，按题设暂不取整。','两个系数相乘得到零点九九九六，最终价格为'+roundTrig(final,4)+'元。比原价低万分之四。'],demo:a=>{
      for(const [i,v] of [n,up,final].entries()){
        const y=1.65-i*1.01
        a.box(-3.51,y,0,.36,.52,.27,wood,i,'价格起点')
        segment(a,-3.35,-3.35+v*.04,y,i,[sky,gold,green][i],'金额 '+roundTrig(v,4))
      }
      segment(a,-3.35,-3.35+(n-final)*100,-1.34,2,red,'差额按同一比例放大二千五百倍')
      result(a,'差额放大 2500 倍    原价 − 现价 = '+roundTrig(n-final,4))
    }}
  }),
  adjust('人均产值 · 变化的分母不能省略',['距二〇〇六年的年数',0,20,5],['总量','人数','相除'],n=>({
    steps:['题设以二零零六年为起点，经过'+n+'年，总产值为四千三百二十加一百六十乘年数，得到'+(4320+160*n)+'万元。','同时人口每年增加二十人，变成'+(2000+20*n)+'人。年数只取非负整数。','同年总产值除以同年人口，每人约'+roundTrig(perHead(n),4)+'万元。分子分母同除以二十，就得到二百一十六加八倍年数，再除以一百加年数。'],
    demo:a=>{
      const h=(4320+160*n)/3000
      a.box(-2.81,-1.14+h/2,0,1.49,h,.91,sky,0,'总产值')
      for(const i of range(10))a.size(a.actor(-1.14+i*.48,-.92,cream,1,'二百人'),.36)
      for(const i of range(n))a.size(a.actor(-1.14+i%10*.48,.28+Math.floor(i/10)*.71,gold,1,'新增二十人'),.23)
      a.move(a.ball(-2.81,-1.14+h,.25,.12,green,2,'同年相除'),2,[1.11,1.63,.2],.57)
      result(a,(4320+160*n)+' / '+(2000+20*n)+' ≈ '+roundTrig(perHead(n),4)+' 万元/人')
    }
  })),
  adjust('年年加同样的量 · 人均增量也相同吗',['从第几年比较',0,30,10],['改写','相邻年','限制'],n=>({
    steps:['把人均产值改写为八减去五百八十四除以一百加年数。','第'+n+'年到下一年增加约'+roundTrig(perHead(n+1)-perHead(n),5)+'万元。分母不断增加，每年的增量会变小。','按这个假设，人均产值始终低于八万元。这是模型结论，不能代替实际统计。'],
    demo:a=>{
      const g=plot(a,[-2,32,-.3,5])
      for(const i of range(32))a.ball(g.X(i),g.Y(perHead(i)),0,.052,sky,0,'第 '+i+' 年')
      for(const j of [n,n+1])g.mark(j,perHead(j),1,gold)
      segment(a,-3.4,-3.4+(perHead(n+1)-perHead(n))*105,-1.39,2,green,'放大观察年增量')
      result(a,'y = 8 − 584/(100 + x)')
    }
  })),
  adjust('三次爆米花记录 · 哪些颗粒计入分子',['题设记录的分钟数',3,5,4],['总数','分类','比例'],n=>{
    const k=[7,8,5][n-3]
    return {steps:['用十粒玉米表示一组比例，实际试验的总粒数没有给出。','只把爆开且没有糊的颗粒算进分子。题设第'+n+'分钟这组，用'+k+'粒表示符合条件的部分。','示意比例为百分之'+10*k+'。三次记录分别是百分之七十、八十和五十。'],demo:a=>{
      corn(a,n)
      result(a,n+' min    '+k+' / 10 = '+k*10+'%')
    }}
  }),
  adjust('三个等距时刻 · 二次项从哪来',['选中记录的分钟数',3,5,4],['取点','一阶差','二阶差'],n=>({
    steps:['题设第'+n+'分钟记录的比例是'+roundTrig(popped(n))+'。三个记录时刻相差一分钟。','从三到四分钟增加零点一，再到五分钟减少零点三。两次变化量相减得负零点四。','把相邻的二次式相减两次，一次项和常数都会消失，剩两倍二次项系数。因此系数是负零点二。'],
    demo:a=>{
      const g=plot(a,[-.3,6,-.12,1])
      for(const x of [3,4,5])g.mark(x,popped(x),0,x===n?gold:sky)
      for(const x of [3,4])a.path([g.point(x,popped(x)),g.point(x+1,popped(x)),g.point(x+1,popped(x+1))],x===3?green:red,1,.04,'相邻记录差')
      g.curve(popped,3,5,2,cream)
      g.trace(popped,3,n,2)
      result(a,'2a = −0.3 − 0.1 = −0.4')
    }
  })),
  adjust('减掉平方项 · 剩下的三个点排成直线',['检查时刻',3,5,4],['扣除','斜率','截距'],n=>({
    steps:['已知平方项是负零点二倍时间平方。从每条记录中扣除这一项。','第'+n+'分钟调整后得到'+roundTrig(popped(n)+.2*n*n)+'。三条记录变成二点五、四和五点五，每次增加一点五。','因此一次项系数为一点五。把直线推回时间零，截距为负二。这里的截距只用于解系数。'],
    demo:a=>{
      const g=plot(a,[-.2,6,-2.5,6])
      for(const x of [3,4,5]){
        g.mark(x,popped(x),0,sky)
        a.move(a.ball(g.X(x),g.Y(popped(x)),.17,.105,x===n?gold:green,1,'移除二次项'),1,g.point(x,1.5*x-2))
      }
      g.curve(x=>1.5*x-2,0,5,2,green)
      g.mark(0,-2,2,gold)
      result(a,'p(t) = −0.2t² + 1.5t − 2')
    }
  })),
  adjust('四分钟那次记录最高 · 顶点一定在四吗',['四个候选序号',1,4,2],['试验点','配方','比较'],n=>{
    const t=3.25+n/4
    return {steps:['在三到五分钟的教材示例里，三次记录中四分钟的比例最高。','配方得到零点八一二五减去零点二乘时间与三点七五之差的平方。候选'+t+'分钟对应百分之'+roundTrig(popped(t)*100,3)+'。','题设模型的最大值是百分之81.25，对应三点七五分钟，选第二项。这是依据三次数据拟合的结果。'],demo:a=>{
      const X=(v:number)=>-3.55+(v-3)*3.55,Y=(p:number)=>-1.14+(p-.45)*8.5
      a.path([[X(3),1.99],[X(3),Y(.45)],[X(5),Y(.45)]],cream,0,.021,'局部放大，纵轴从百分之四十五起')
      for(const v of [3,4,5])a.ball(X(v),Y(popped(v)),.14,.099,sky,0,'题设记录')
      a.path(range(81).map(i=>[X(3+i/40),Y(popped(3+i/40)),0]),green,1,.037,'二次模型')
      const dot=a.ball(X(3),Y(.7),.2,.115,gold,1,'当前候选')
      a.animate(1,u=>{const v=3+u*(t-3);dot.position.set(X(v),Y(popped(v)),.2)})
      a.rod([X(3.75),Y(.45),0],[X(3.75),Y(.8125),0],.024,gold,2,'对称轴')
      a.ring(X(3.75),Y(.8125),.21,.173,gold,2,'模型最高点')
      result(a,'t = 3.75 min    p = 81.25%')
    }}
  })
]
