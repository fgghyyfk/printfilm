import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'

const cost=(x:number)=>27000+1140*(x+200/x)
const round=(x:number)=>Number(x.toFixed(2))
export const reservoirA:Entry[]=[
  adjust('速率平方模型 · 比值为什么要平方',['给定距离（米）',5,80,50],['标定','反算','核查'],d=>{
    const v=Math.sqrt(180*d)
    return {steps:['按练习给出的理想模型，速度六十对应距离二十。距离除以速度平方，比例系数是一百八十分之一。','将距离换成'+d+'米，平方关系给出的非负根约为'+round(v)+'。','在这条曲线上，速度一百对应距离约五十五点五六米。模型估算不能单独判定真实车速。'],demo:a=>{
      const g=plot(a,[0,125,0,90]),f=(x:number)=>x*x/180
      g.curve(f,0,125);g.mark(60,20,0)
      g.project(v,d,1);g.mark(v,d,1)
      g.mark(100,f(100),2,red)
      a.rod(g.point(0,f(100)),g.point(100,f(100)),.032,red,2,'模型参照线')
      result(a,'d = v²/180    v ≈ '+round(v))
    }}
  }),
  adjust('广告牌的边框 · 周长给定怎样决定长宽',['一边占周长的百分数',5,45,20],['分配','拼形','最优'],n=>{
    const u=n/100,w=7.5*u,h=7.5*(.5-u)
    return {steps:['取周长为一个单位。一边占百分之'+n+'，与它相邻的边就占百分之'+(50-n)+'。','对边等长，四条边合起来恰好用完整个周长。面积等于两个邻边的乘积。','两边和固定，差的平方最小时面积最大。两边都占周长四分之一时，面积等于周长平方的十六分之一。'],demo:a=>{
      segment(a,-3.75,-3.75+w,1.72,0,sky,'选定的边')
      segment(a,-3.75+w,0,1.72,0,gold,'相邻的边')
      for(const d of [-1,1]){
        a.box(-1.9,.02+d*h/2,0,w,.073,.16,sky,1,'边长占比 '+n+'%')
        a.box(-1.9+d*w/2,.02,0,.073,h,.16,gold,1,'另一边 '+(50-n)+'%')
      }
      a.box(-1.9,.02,-.1,w,h,.12,green,1,'当前面积')
      a.box(2,.02,0,1.875,1.875,.16,cream,2,'等周长正方形')
      result(a,'S / L² = '+n*(50-n)+'/10000 ≤ 1/16')
    }}
  }),
  adjust('平均成本与总成本 · 每件都分摊多少固定投入',['产量（百件）',1,30,15],['拆开','分摊','下界'],n=>{
    const fixed=15000/n
    return {steps:['生产'+n*100+'件。按题意，总成本含固定的一百五十万元，以及每件两千五百元的可变成本。','固定成本平摊到每件约为'+round(fixed)+'元，加上可变成本，单位成本约为'+round(2500+fixed)+'元。','产量越高，每件分摊越少。只要产量有限且为正，平均成本仍高于两千五百元。'],demo:a=>{
      const g=plot(a,[0,30,0,18000]),f=(x:number)=>15000/x+2500
      g.curve(f,1,30);g.mark(n,f(n),0)
      a.rod(g.point(n,2500),g.point(n,f(n)),.075,gold,1,'每件分摊 '+round(fixed)+' 元')
      a.rod(g.point(0,2500),g.point(30,2500),.044,green,2,'每件可变成本')
      result(a,'单位成本 = 2500 + 1500000/件数')
    }}
  }),
  ['返程的速度图 · 斜着的距离图怎样变成平台','去程 去程一百五十千米，每小时六十千米，用时两个半小时。平均速率图是第一段平台。','停留 在终点停一小时，时间前进而距离不变。这一段速率为零。','回程 返回用三小时，速率是每小时五十千米。这里画的是速率，即使返回，速率也不取负值。',a=>{
    const g=plot(a,[0,6.5,0,70])
    for(const [s,[l,r,h]] of [[0,2.5,60],[2.5,3.5,0],[3.5,6.5,50]].entries()){
      g.curve(()=>h,l,r,s,[sky,red,green][s],h+' 千米每小时')
      g.mark(l,h,s);g.mark(r,h,s,gold,s!==2)
    }
    result(a,'2.5 h × 60 = 3 h × 50')
  }],
  adjust('蓄水池预算 · 无盖水池到底算几个面',['底面一边（米）',5,40,10],['池底','立壁','造价'],x=>{
    const y=200/x,k=3.77/Math.max(x,y),w=x*k,d=y*k,h=6*k,total=cost(x)
    return {steps:['容积一千二百立方米，深六米。池底面积二百平方米，单价一百三十五元。一边长'+x+'米，另一边约'+round(y)+'米。','两对池壁分别立起。总面积是两条邻边之和乘十二，池壁每平方米九十五元。上方无盖。','池底两万七千元，加上池壁约'+round(total-27000)+'元，合计约'+round(total)+'元，'+(total<=70000?'在预算内。':'超过七万元。')],demo:a=>{
      const pool=a.group(-1.47,-.29,0,0,'无盖水池')
      pool.rotation.set(.67,-.46,0)
      pool.add(a.box(0,0,0,w,.069,d,sky,0,'池底 27000 元'))
      for(const sign of [-1,1]){
        const front=a.group(0,0,sign*d/2,0,'前后池壁')
        const side=a.group(sign*w/2,0,0,0,'左右池壁')
        front.add(a.box(0,h/2,0,w,h,.048,green))
        side.add(a.box(0,h/2,0,.048,h,d,gold))
        pool.add(front,side)
        a.animate(1,t=>{
          front.rotation.x=sign*(1-t)*pi/2;side.rotation.z=-sign*(1-t)*pi/2
          front.scale.y=side.scale.y=t
        })
      }
      const y0=-1.53
      for(const [i,v] of [70000,total].entries()){
        const height=v/24500
        a.box(2.27+i*.91,y0+height/2,0,.62,height,.52,i?(total<=70000?green:red):cream,2,i?'合计约 '+round(total)+' 元':'预算上限')
      }
      result(a,'27000 + 1140(x + 200/x) ≈ '+round(total))
    }}
  }),
  adjust('预算区间 · 为什么两端都要回代',['底边（分米）',60,320,313],['化简','求根','取整'],n=>{
    const x=n/10,y=cost(x)
    return {steps:['底边为正，可把不等式两边乘底边。得到五十七倍平方减两千一百五十倍一次项再加一万一千四百，不大于零。','方程的两个根约为六点三八二和三十一点三三七。精确到一分米选择底边，可取六点四到三十一点三米。','试'+x+'米，另一边按二百除以它计算，不提前取整。造价约'+round(y)+'元，'+(y<=70000?'符合预算。':'超出预算。')],demo:a=>{
      const g=plot(a,[0,36,0,90000])
      g.curve(cost,4,36,0,sky,'按实际尺寸计价')
      const k=43000/1140,u=Math.sqrt(k*k-800)
      a.rod(g.point(0,70000),g.point(36,70000),.04,gold,1,'预算')
      for(const d of [-1,1])g.mark((k+d*u)/2,70000,1)
      g.mark(x,y,2,y<=70000?green:red);g.project(x,y,2)
      result(a,'x = '+x+' m   ·   '+round(y)+' 元')
    }}
  }),
  adjust('阶梯水费曲线 · 用量跨档时费用会跳变吗',['月用量（立方米）',0,24,19],['分段','连接','判别'],n=>{
    const f=(x:number)=>3*x+3*Math.max(0,x-12)+3*Math.max(0,x-18)
    return {steps:['题中第一段每立方米三元，到十二立方米时合计三十六元。第二段每多一立方米再加六元。','到十八立方米，账单为七十二元。超过十八立方米的部分，每立方米再加九元。折线在两处都连续。','本次用水'+n+'立方米，合计'+f(n)+'元。改变的是新增一立方米的价格，前面各档的费用不重算。'],demo:a=>{
      const g=plot(a,[0,24,0,130])
      g.curve(f,0,12,0,sky)
      g.curve(f,12,18,1,gold);g.curve(f,18,24,1,red)
      g.mark(12,36,1);g.mark(18,72,1)
      g.trace(f,0,n,2,green);g.mark(n,f(n),2,green)
      result(a,n+' 立方米 → '+f(n)+' 元')
    }}
  }),
]

