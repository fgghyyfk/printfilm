import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

const superscript=['⁰','¹','²','³','⁴','⁵','⁶']
export const rootPowerA:Entry[]=[
  adjust('四次方根的个数 · 水平线能有几个交点',['被开方数',-4,16,16],['画图','取高','交点'],n=>{
    const x=Math.abs(n)**.25
    return {steps:['要求一个数的四次方等于'+n+'。先画四次函数，最低点在原点，左右对称。','画高度为'+n+'的水平线。与曲线相交处的横坐标就是所求的根。',n<0?'水平线低于整条曲线，没有实数根。':n===0?'只在原点接触，恰好一个实数根零。':'有两个互为相反数的实数根，绝对值约为'+Number(x.toFixed(3))+'。根号本身只表示非负的那个。'],demo:a=>{
      const g=plot(a,[-2.1,2.1,-4,20])
      g.curve(v=>v**4,-2.1,2.1)
      a.rod(g.point(-2.1,n),g.point(2.1,n),.038,gold,1,'高度 '+n)
      if(n>0)for(const d of [-1,1])g.mark(x*d,n,2,d<0?red:green)
      else if(n===0)g.mark(0,0,2,green)
      else a.rod(g.point(0,n),g.point(0,0),.074,red,2,'到最低点还有距离')
      result(a,'x⁴ = '+n+'   ·   '+(n>0?2:n===0?1:0)+' 个实数根')
    }}
  }),
  adjust('五次方根 · 负号怎样穿过根号',['原数',-2,2,-2],['相乘','查找','唯一'],n=>({
    steps:['把'+n+'连乘五次，积是'+n**5+'。奇数个负因子相乘仍然是负数。','找五次方等于'+n**5+'的数。沿水平线找到交点，向下或向上投到横轴。','五次函数在实数上严格递增，只有一个根，正好是'+n+'。'],
    demo:a=>{
      const g=plot(a,[-2,2,-32,32])
      g.curve(x=>x**5,-2,2)
      for(const i of range(5))bead(a,(i-2)*.87,-1.55,String(n),0,n<0?red:gold)
      a.rod(g.point(-2,n**5),g.point(2,n**5),.042,gold,1,'五次方')
      g.mark(n,n**5,2,green);g.project(n,n**5,2,green)
      result(a,'x⁵ = '+n**5+'    x = '+n)
    }
  })),
  adjust('开方与乘方的顺序 · 什么时候必须加绝对值',['根指数',2,6,4],['乘方','开方','还原'],n=>{
    const k=(-2)**n
    return {steps:['底数固定为负二，先取'+n+'次方，得到'+k+'。','再开'+n+'次方。'+(n%2?'奇次方根保留原来的负号，得到负二。':'偶次根号表示非负值，得到正二。'),'先乘方再开方，奇次回到原数，偶次得到原数的绝对值。反向操作要先保证根式有意义。'],demo:a=>{
      const x=axis(a,-3,3,-.98)
      bead(a,x(-2),-.32,'−2',0,sky)
      for(const j of range(n))bead(a,(j-(n-1)/2)*.95,1.74,'−2',0,red)
      a.move(bead(a,0,1.74,String(k),1,gold),1,[0,.54])
      a.move(bead(a,0,.54,n%2?'−2':'2',2,green),2,[x(n%2?-2:2),.46],.44)
      result(a,'(−2)'+superscript[n]+' = '+k+'    →    '+(n%2?'−2':'2'))
    }}
  }),
  ['三减圆周率的四次方 · 开四次方后为何换序','判号 圆周率大于三，所以三减圆周率在原点左侧。数轴局部放大。','乘方 四次方会消去负号，开四次方后得到三减圆周率的绝对值。','回到数轴 负数的绝对值是它的相反数。把点关于原点翻转，得到圆周率减三。',a=>{
    const x=(n:number)=>20*n
    a.rod([-3.84,-.5,0],[3.84,-.5,0],.042,cream,0,'局部数轴')
    a.rod([0,-.73,0],[0,-.17,0],.049,cream,0,'零')
    a.ball(x(3-pi),-.5,.1,.148,red,0,'三减圆周率')
    segment(a,x(3-pi),0,.42,1,gold,'距零的长度')
    const p=a.ball(x(3-pi),-.5,.16,.157,green,2,'圆周率减三')
    a.animate(2,t=>p.position.set(x(3-pi)*Math.cos(pi*t),-.5+2.21*Math.sin(pi*t),.16))
    result(a,'⁴√((3−π)⁴) = |3−π| = π−3')
  }],
  adjust('两个数之差再平方开方 · 怎样去掉绝对值',['第一个数',-2,6,1],['位置','距离','分类'],n=>({
    steps:['第二个数固定为二。第一个数取'+n+'，差为'+(n-2)+'。','把差平方再开平方，得到两点间距离'+Math.abs(n-2)+'。','第一个数不小于第二个时保持顺序，否则倒过来相减。相等时结果是零。'],
    demo:a=>{
      const x=axis(a,-3,7,-.72)
      bead(a,x(n),1.77,String(n),0,sky,'第一个数')
      bead(a,x(2),.79,'2',0,green,'第二个数')
      a.rod([x(n),1.41,0],[x(n),-.53,0],.032,sky,1,'第一个数的位置')
      a.rod([x(2),.48,.06],[x(2),-.53,.06],.032,green,1,'第二个数的位置')
      if(n===2)a.ring(x(2),-.72,.2,.168,gold,2,'距离为零')
      else segment(a,x(n),x(2),-.43,2,gold,'距离 '+Math.abs(n-2))
      result(a,'√((a−b)²) = |a−b| = '+Math.abs(n-2))
    }
  })),
  ['根指数整除幂指数 · 十个因子怎样分成五组','计数 正数的十次方，是十个相同的因子相乘。','分组 两个一组得到五组，每组都是原数的平方。因此整体是平方的五次方。','开方 取五次方根就回到其中一组。指数十除以五，剩下二。',a=>{
    for(const j of range(10)){
      const x=(j-4.5)*.78,u=(Math.floor(j/2)-2)*1.61
      a.move(bead(a,x,1.67,'a',0,sky),1,[u+(j%2-.5)*.637,.32])
      if(j%2===0)a.ring(u,.32,0,.697,cream,1,'平方因子')
    }
    a.move(bead(a,0,.32,'a²',2,gold),2,[0,-1.29])
    result(a,'⁵√(a¹⁰) = a²    a > 0')
  }],
  adjust('根式换成幂 · 分子与分母谁负责开方',['幂指数',1,5,2],['正底数','开方','验算'],n=>{
    const v=2**n
    return {steps:['把八的'+n+'次方放入三次根号。分数指数的分子记录乘方次数，分母记录开方次数。','八等于二的三次方。开立方后得到二的'+n+'次方，也就是'+v+'。','把'+v+'立方，结果为'+v**3+'，与原来的被开方数相等。'],demo:a=>{
      const g=a.group(-2.77,.19,0,0,'八个单位方块')
      for(const i of range(8))g.add(a.box((i%2-.5)*.81,(Math.floor(i/2)%2-.5)*.81,(Math.floor(i/4)-.5)*.81,.766,.766,.766,sky))
      a.animate(0,t=>g.rotation.set(.43*t,.58*t,0))
      for(const i of range(n))bead(a,-.73+.94*i,1.38,'2',1,green,'开立方后的一份')
      const edge=.62+.22*n
      const r=a.box(1.23,-.51,0,edge,edge,edge,gold,2,'棱长示意 '+v+'，体积 '+v**3)
      a.animate(2,t=>r.rotation.set(.32*t,.58*t,0))
      result(a,'8^('+n+'/3) = '+v)
    }}
  }),
  ['负分数指数 · 十六除以八十一的负四分之三次幂','取倒数 负指数先把底数取倒数。分子从十六换成八十一，分母从八十一换成十六。','开四次方 八十一和十六分别是三和二的四次方，所以开四次方得到二分之三。','立方 分子分母分别立方，三层三乘三共二十七块，两层二乘二共八块。结果为八分之二十七。',a=>{
    for(const [j,v] of [2,3].entries()){
      const y=j?-.92:1.17
      a.move(bead(a,-3.41,y,String(v**4),0,sky),0,[-3.41,-y],j?.31:-.31)
      bead(a,-1.68,-y,String(v),1,green)
      const g=a.group(.33+2.33*j,.13,0,2,v**3+' 个单位立方体')
      for(const k of range(v**3))g.add(a.box((k%v-(v-1)/2)*.49,(Math.floor(k/v)%v-(v-1)/2)*.49,(Math.floor(k/v/v)-(v-1)/2)*.49,.462,.462,.462,j?gold:sky))
      a.animate(2,t=>g.rotation.set(.39*t,.64*t,0))
    }
    for(const x of [-3.41,-1.68])segment(a,x-.56,x+.56,0,x<-2?0:1,cream,'分数线')
    result(a,'(16/81)^(−3/4) = (3/2)³ = 27/8')
  }],
  ['底数是零 · 哪一种分数指数会要求除以零','正次幂 零的正分数次幂先取正整数次幂，再开方，结果仍是零。','负次幂 改成负分数次幂需要再取倒数，分母就变成零。','矛盾 想找一个实数与零相乘得到一，图上所有乘积却都在横轴，永远到不了一。',a=>{
    const g=plot(a,[-3,3,-1,2])
    g.mark(0,0,0)
    for(const x of [-3,-2,-1,1,2,3])g.mark(x,0,1,sky)
    a.rod(g.point(-3,1),g.point(3,1),.051,red,2,'没有数乘零能到这里')
    result(a,'0^r = 0    (r > 0)    0^(−r) 无定义')
  }],
]

