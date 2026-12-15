import type { Entry } from './books.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval } from './setLabB.ts'
import { sky,green,gold,red,cream,wood,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export function garden(length:number){
  const width=20-length
  return {width,area:length*width,valid:length>0&&width>0}
}
export const unitCost=(q:number)=>.3*q+3000/q

// 俯视的栅栏模型。四角与每根横杆共用同一时刻的长和宽，移动过程周长也不变。
function fence(a:Stage,length:number){
  const field=a.group(0,.16,0,0,'四十米围墙')
  field.rotation.order='YXZ'
  field.rotation.x=.65
  field.rotation.y=-.21
  const grass=a.box(0,-.1,0,1,.18,1,0x408561,0,'围成的地面')
  field.add(grass)
  a.animate(1,t=>{
    const l=9.5+(length-9.5)*t
    grass.scale.set(.32*l,1,.32*(20-l))
  })
  for(const d of [-1,1]){
    for(const e of [-1,1]){
      const post=a.group(0,0,0,0,'角柱')
      post.add(a.box(0,.28,0,.14,.67,.14,wood),a.box(0,.63,0,.17,.07,.17,cream))
      field.add(post)
      a.animate(1,t=>{
        const l=9.5+(length-9.5)*t
        post.position.set(d*.16*l,0,e*.16*(20-l))
      })
    }
    for(const level of [.16,.44]){
      const side=a.box(0,level,0,1,.087,.078,gold,0,'长边 '+length+' 米')
      const end=a.box(0,level,0,.078,.087,1,sky,0,'宽边 '+(20-length)+' 米')
      field.add(side,end)
      a.animate(1,t=>{
        const l=9.5+(length-9.5)*t
        side.scale.x=.32*l;side.position.z=d*.16*(20-l)
        end.scale.z=.32*(20-l);end.position.x=d*.16*l
      })
    }
  }
  for(const x of [-3.42,3.42])a.tree(x,-1.31,0,.52)
  const y=-1.71,X=(v:number)=>-3.4+.34*v
  segment(a,X(0),X(length),y,2,gold,'长')
  segment(a,X(length),X(20),y,2,sky,'宽')
  a.ball(X(length),y,.15,.095,cream,2,'长宽之和二十米')
}
export const fencedGroundB:Entry[]=[
  adjust('四十米围墙 · 拖动长边看面积',['一边长度（米）',1,19,14],['固定周长','调整边长','比较面积'],n=>{
    const {width,area}=garden(n)
    return {steps:['用四十米围墙围一个矩形，四边都要用材料。长和宽相加只能是二十米。','把一边调到'+n+'米，另一边必须是'+width+'米。面积为'+area+'平方米。','当前比十米见方的地块少'+(100-area)+'平方米。两边都为十米时，面积达到100平方米。'],demo:a=>{
      fence(a,n)
      result(a,n+' m × '+width+' m = '+area+' m²')
    }}
  }),
  adjust('两条边重合时 · 为什么不能取端点',['一边的长度（米）',0,20,20],['边界','退化','定义域'],n=>{
    const {valid,width}=garden(n)
    return {steps:['长与宽都要大于零，周长四十米意味着任何一边都小于二十米。','试取'+n+'米，另一边为'+width+'米。'+(valid?'还能围成矩形。':'两条对边重合，围出的面积为零。'),'零和二十都会让矩形退化，所以用开区间表示允许的边长。'],demo:a=>{
      fence(a,n)
      for(const x of [-3.4,3.4])a.ring(x,-1.71,.18,.138,red,2,'不含端点')
      result(a,'0 < x < 20    '+(valid?'可行':'退化'))
    }}
  }),
  adjust('面积少了多少 · 从十米往两边偏',['偏离十米的距离',0,9,4],['配方','对称','损失'],n=>({
    steps:['长乘二十减长的差，配成一百减去边长与十之差的平方。','两边分别为'+(10-n)+'米和'+(10+n)+'米，面积比正方形少'+n*n+'平方米。','平方最小为零。长宽都等于总周长的四分之一时，面积最大，等于周长平方除以十六。'],
    demo:a=>{
      const g=plot(a,[-1,21,-14,115]),f=(x:number)=>garden(x).area
      g.curve(f,0,20)
      for(const x of [10-n,10+n])g.trace(f,10,x,1,sky)
      interval(a,g.X(0),g.X(20),-1.36,false,false,2,green)
      if(n)a.rod(g.point(10+n,100),g.point(10+n,f(10+n)),.062,red,2,'损失 '+n*n+' 平方米')
      g.mark(10,100,2,gold)
      result(a,'S = 100 − '+n+'² = '+(100-n*n)+' m²')
    }
  })),
  adjust('换一种周长 · 均值不等式何时取等号',['总周长（米）',20,52,40],['半周长','均值','相等'],n=>({
    steps:['总周长'+n+'米，长宽之和为'+n/2+'米，算术平均数为'+n/4+'米。','两个正数的几何平均数不超过算术平均数。两边平方，面积不超过'+(n/4)**2+'平方米。','长宽相等时能达到这个上界，正方形的每边为周长的四分之一。'],
    demo:a=>{
      const size=n/10
      const slab=a.box(0,.24,0,1,.22,1,green,0,'周长固定，面积变化')
      slab.rotation.x=.65
      a.animate(1,t=>{const u=.5*(1-t);slab.scale.set(size*(1+u),1,size*(1-u))})
      for(const d of [-1,1]){
        a.rod([-size/2,.24+d*size*.303,.18],[size/2,.24+d*size*.303,.18],.036,gold,2,'最优边长')
        a.rod([d*size/2,.24-size*.303,.18],[d*size/2,.24+size*.303,.18],.036,gold,2,'最优边长')
      }
      result(a,'S ≤ (L/4)² = '+(n/4)**2+' m²')
    }
  })),
  adjust('总成本摊到每件 · 为什么不能代入零',['产量（十件）',1,20,10],['总额','除产量','平均'],n=>{
    const q=n*10,total=.3*q*q+3000
    return {steps:['题设总成本等于三千加零点三倍产量的平方。生产'+q+'件，总成本为'+total+'。','每件分摊固定成本约'+roundTrig(3000/q,2)+'，变动成本为'+.3*q+'，平均成本约为'+roundTrig(unitCost(q),2)+'。','平均成本要除以产量，产量必须为正。没有生产时，不能计算每件的平均成本。'],demo:a=>{
      const x=(i:number)=>-3.6+.38*i
      for(const i of range(n)){
        const pack=a.group(x(i),-.94,0,1,'每摞十件')
        pack.add(a.box(0,0,0,.33,.51,.62,wood),a.box(0,0,.32,.071,.5,.04,gold))
        a.move(pack,1,[x(i),-.59,0],.24)
        const h=2/n
        a.move(a.box(0,1.87,0,.29,h,.38,sky,2,'分摊后的固定费用'),2,[x(i),-.28+h/2,0])
      }
      segment(a,-3.6,3.6,1.91,0,sky,'固定部分三千')
      result(a,total+' / '+q+' ≈ '+roundTrig(unitCost(q),2))
    }}
  }),
  adjust('两项之积固定 · 为什么接近正方形更省',['产量（十件）',5,20,12],['分摊','等积','周长'],n=>{
    const u=3*n,v=300/n
    return {steps:['每件的两项费用分别是'+u+'和约'+roundTrig(v,2)+'，用矩形两边表示。','产量约掉以后，两项之积始终为900，改变产量时矩形面积不变。','平均成本等于长宽之和。面积固定时正方形周长最短，两项都为三十，和最小为六十。'],demo:a=>{
      const plate=a.box(0,.22,0,1,1,.24,sky,0,'面积九百')
      a.animate(1,t=>{const side=22.5+(u-22.5)*t;plate.scale.set(side*.063,900/side*.063,1)})
      for(const d of [-1,1]){
        a.box(0,.22+d*.945,.16,1.89,.043,.1,gold,2,'同面积正方形')
        a.box(d*.945,.22,.16,.043,1.89,.1,gold,2,'同面积正方形')
      }
      result(a,'平均成本 ≈ '+roundTrig(u+v,2)+' ≥ 60')
    }}
  }),
  adjust('产量增加 · 平均成本是否一直下降',['年产量（十件）',2,20,5],['曲线','比较','最优'],n=>({
    steps:['平均成本等于零点三倍产量加三千除以产量，第一项递增，第二项递减。','年产量'+n*10+'件，平均成本约'+roundTrig(unitCost(n*10),2)+'。','两项的和不小于两倍的积的平方根。产量一百件时两项相等，平均成本最小为六十。'],
    demo:a=>{
      const g=plot(a,[-10,210,-10,170])
      g.curve(unitCost,20,200);g.trace(unitCost,20,n*10)
      g.mark(100,60,2,gold)
      a.box(g.X(110),g.Y(60),0,6.1,.054,.29,green,2,'最小平均成本')
      result(a,'Q = '+n*10+'    平均成本 ≈ '+roundTrig(unitCost(n*10),2))
    }
  }))
]
