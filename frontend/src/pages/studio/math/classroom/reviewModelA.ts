import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { polygon } from './relationA.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

const round=(n:number)=>Number(n.toFixed(3))
const section=(t:number)=>Math.sqrt(3)*(t<=1?t*t/2:t<2?1-(2-t)**2/2:1)
const demand=(p:number)=>150-3*p
const revenue=(p:number)=>demand(p)*(p-30)
export const reviewModelA:Entry[]=[
  adjust('分段自变量加一 · 在哪一个参数处换公式',['参数',-5,3,-4],['代入','分界','计算'],n=>{
    const x=n+1,f=(x:number)=>x*(x>=0?x+4:x-4)
    return {steps:['参数是'+n+'，真正的输入要再加一，等于'+x+'。','当参数不小于负一，输入非负，乘以输入加四。否则用输入乘以输入减四。','这次选'+(x>=0?'非负':'负')+'分支，算得'+f(x)+'。分界点对应输入零，应归到非负分支。'],demo:a=>{
      const g=plot(a,[-4,4,0,32])
      g.curve(f,-4,0,0,sky,'负分支')
      g.curve(f,0,4,0,green,'非负分支')
      g.mark(0,0,1);g.trace(f,0,x,1)
      g.mark(x,f(x),2,red);g.project(x,f(x),2)
      result(a,'f('+n+' + 1) = '+f(x))
    }}
  }),
  adjust('直线中点 · 横坐标平均与纵坐标平均',['直线斜率',-3,3,2],['两点','折半','恒等'],k=>{
    const f=(x:number)=>k*x+1
    return {steps:['取斜率'+k+'、截距一的直线，选横坐标负二与四。','横坐标平均为一，两个纵坐标平均为'+f(1)+'，恰好等于输入一的函数值。','一般地，两式相加再除以二，斜率乘的是两个输入的平均数，截距只剩一份。'],demo:a=>{
      const g=plot(a,[-3,4,-12,14])
      g.curve(f,-3,4);g.mark(-2,f(-2),0);g.mark(4,f(4),0)
      for(const v of [-2,4])a.move(a.ball(g.X(v),g.Y(f(v)),.17,.138,green,1,'各走一半'),1,g.point(1,f(1)))
      g.project(1,f(1),2,red);g.mark(1,f(1),2,red)
      result(a,'f((a+b)/2) = (f(a)+f(b))/2')
    }}
  }),
  adjust('抛物线与弦中点 · 竖直差距为什么非负',['两端各离中心',0,4,3],['作弦','比较','平方差'],n=>{
    const f=(x:number)=>x*x-2*x+2
    return {steps:['在首项系数为一的二次函数上，取横坐标与一相距'+n+'的两点。','弦中点的高度是两个函数值的平均数，比曲线上同一横坐标的点高'+n*n+'。','一般地，作差后一次项和常数项抵消，只剩两输入之差的平方除以四。两输入相等时，差为零。'],demo:a=>{
      const g=plot(a,[-3,5,0,18])
      g.curve(f,-3,5)
      for(const d of [-1,1])g.mark(1+d*n,1+n*n,0)
      if(n)a.rod(g.point(1-n,1+n*n),g.point(1+n,1+n*n),.04,cream,1,'弦')
      g.mark(1,1+n*n,1,green)
      a.move(a.ball(g.X(1),g.Y(1+n*n),.16,.127,red,2,'函数值'),2,g.point(1,1))
      result(a,'平均值 − 中点函数值 = (a−b)²/4')
    }}
  }),
  ['奇函数在镜像区间上 · 两次颠倒保留方向','原段 取一段递减图象。看左侧对称区间上任意两个从小到大的输入。','反向 把输入取相反数，先后顺序颠倒。原段递减，所以这两个相反数对应的函数值从小到大。','再变号 奇函数还要让输出变号，再颠倒一次。左边的函数值依然从大到小，保持递减。',a=>{
    const g=plot(a,[-4,4,-4,4]),h=(x:number)=>4/x
    g.curve(h,1,4);g.mark(1,4,0);g.mark(4,1,0)
    for(const x of [1,4]){
      const p=a.ball(g.X(x),g.Y(h(x)),.12,.147,gold,1,'取相反数')
      a.animate(1,t=>p.position.x=g.X(x*(1-2*t)))
      a.animate(2,t=>p.position.y=g.Y(h(x)*(1-2*t)))
    }
    g.curve(h,-4,-1,2,green)
    result(a,'[a,b] ↘    [−b,−a] ↘')
  }],
  ['偶函数在镜像区间上 · 为什么方向相反','原段 已知右边一段递减，把它关于纵轴反射。','配对 左边先小后大的输入取相反数后，顺序变成先大后小。对应的函数值从小到大。','结论 偶函数不改变输出的符号，左边保持从低到高，所以左侧区间递增。',a=>{
    const g=plot(a,[-4,4,0,5]),h=(x:number)=>4/Math.abs(x)
    g.curve(h,1,4)
    for(const x of [1,2,3,4])a.move(a.ball(g.X(x),g.Y(h(x)),.16,.103,gold,1,'横坐标取反'),1,g.point(-x,h(x)))
    g.curve(h,-4,-1,2,green);g.trace(h,-4,-1,2,red)
    result(a,'[a,b] ↘    [−b,−a] ↗')
  }],
  adjust('电价与新增用量 · 反比关系里的分母是什么',['电价（分）',55,75,60],['差额','新增','收益'],n=>{
    const q=20/(n-40),s=(1+q)*(n-30)/100
    return {steps:['按教材假设，每度电价'+n+'分，减去预期四十分，差额'+(n-40)+'分。','比例系数按元计，取上年用量的零点二倍。新增用量约为上年用量的'+round(q)+'倍，加上原用量才是今年总量。','每度电收益为'+(n-30)+'分。把上年用量记作一个单位，今年收益约为'+round(s)+'元。'],demo:a=>{
      const w=2.87
      segment(a,-3.55,-3.55+w,1.69,0,sky,'原用量')
      segment(a,-3.55+w,-3.55+w*(1+q),1.69,1,gold,'新增用量')
      const h=(n-30)*.052
      a.box(-3.55+w*(1+q)/2,-1.29+h/2,0,w*(1+q),h,.4,green,2,'用量乘单位收益')
      result(a,'y/a = (1 + 0.2/(x−0.4))(x−0.3)')
    }}
  }),
  adjust('收益增长两成 · 解出的两段价格都可行吗',['拟定电价（分）',55,75,59],['目标','化简','取交'],n=>{
    const f=(x:number)=>(x-30)*(1+20/(x-40))
    return {steps:['上年每度收益五十分。以原用量为一个单位，今年的目标至少是六十分。','把新电价与四十分的差记为正数。去分母后，差减十与差减二十的乘积非负。','差只能在十五到三十五分内，所以至少二十分。价格要在六十到七十五分。试'+n+'分，'+(n>=60?'达标。':'未达标。')],demo:a=>{
      const g=plot(a,[0,80,0,80])
      g.curve(f,45,75)
      a.rod(g.point(0,60),g.point(75,60),.033,gold,1,'增长两成的门槛')
      for(const x of [50,60])g.mark(x,60,1)
      g.trace(f,60,75,2,green);g.mark(n,f(n),2,red)
      result(a,'60 ≤ 电价 ≤ 75 分    ·    '+round(f(n))+' 分')
    }}
  }),
  adjust('供给与需求 · 价格在纵轴时怎样读图',['示意价格',2,8,5],['定价','供给','需求'],n=>({
    steps:['按题图把价格放在纵轴，数量放在横轴。使用示意曲线，从价格'+n+'处水平查找。','价格上升时，供货方愿意提供的数量增加，所以向右上方的曲线表示供给。','在其他条件不变时，价格越高，顾客想买的数量通常越少。向右下方的曲线表示需求。'],
    demo:a=>{
      const g=plot(a,[0,10,0,10])
      a.rod(g.point(0,n),g.point(10,n),.032,gold,0,'指定价格')
      g.curve(x=>1+x*x/12,0,10,1,sky,'供给示意');g.mark(Math.sqrt(12*(n-1)),n,1,sky)
      g.curve(x=>9-.8*x,0,10,2,green,'需求示意');g.mark((9-n)/.8,n,2,green)
      result(a,'横轴 · 数量   纵轴 · 单价')
    }
  })),
  ['自变量减倒数 · 哪两个输入让输出为零','定义域 原数减它的倒数，输入不能为零。相反输入给出相反输出，图象关于原点对称。','交点 令差为零，乘以非零输入，得到平方等于一。有正一、负一两个零点。','值域 给任意高度，移项得到一元二次方程。判别式是高度的平方加四，根的乘积为负一，所以正负两侧各有一个解。',a=>{
    const g=plot(a,[-4,4,-5,5]),h=(x:number)=>x-1/x
    for(const d of [-1,1]){
      g.curve(h,d*.2,d*4)
      g.mark(d,0,1)
      g.mark(1+d*Math.SQRT2,2,2,green)
    }
    a.rod(g.point(-4,2),g.point(4,2),.032,green,2,'高度为二')
    result(a,'x²−yx−1 = 0    Δ = y²+4 > 0')
  }],
  ['差函数的单调区间 · 两个递增区间不能拼在一起','同侧 在正半轴或负半轴上，后值减前值等于输入增量乘以一加两输入乘积的倒数。','符号 同侧乘积为正，所以两支各自严格递增。','跨零 负一和一的输出都等于零，不满足严格递增。分开写出两个单调区间。',a=>{
    const g=plot(a,[-3,3,-4,4]),h=(x:number)=>x-1/x
    for(const [l,r] of [[-3,-.25],[.25,3]]){
      g.curve(h,l,r)
      g.trace(h,l,r,1)
    }
    g.mark(-1,0,2,red);g.mark(1,0,2,red)
    result(a,'(−∞,0) ↗    (0,+∞) ↗')
  }],
  adjust('三角形截面 · 竖线扫过顶点后如何算面积',['扫过距离（十分之一）',0,24,10],['先加','再减','分段'],n=>{
    const t=n/10,h=Math.sqrt(3)
    return {steps:['等边三角形的边长为二，高为根号三。竖线距左端'+t+'。未过顶点时，左侧小三角形的面积等于距离平方乘二分之根号三。','过顶点后，用总面积减去右侧小三角形的面积。它的底边是二减去扫过距离，直到整块扫完。',(n>=20?'已覆盖全部。':n===10?'正好覆盖一半。':'左侧面积约为'+round(section(t))+'。')+'图象先加快上升，再减慢，超过二后保持水平。'],demo:a=>{
      const X=(x:number)=>-3.95+1.67*x,b=-1.22,u=X(1),v=b+1.67*h
      polygon(a,[[X(0),b,0],[X(2),b,0],[u,v,0]],0,cream,'等边三角形')
      a.rod([X(t),b-.19,.25],[X(t),v+.26,.25],.037,red,0,'分界线')
      a.ring(X(Math.min(t,2)),b,.27,.136,gold,1,'左侧区域终点')
      for(const j of range(60)){
        const x=(j+.5)/30,y=1.67*h*Math.min(x,2-x)
        const bar=a.box(X(x),b+y/2,0,.057,y,.13,x<=1?sky:green,1,'计入左侧面积')
        a.animate(1,s=>{bar.visible=x<=s*t})
      }
      const p=(x:number)=>[.48+1.45*x,b+1.67*section(x),0]
      a.path([[.48,1.98],[.48,b],[4.11,b]],cream,2,.033,'横轴为距离')
      a.path(range(73).map(i=>p(i/30)),sky,2,.046,'扫过面积')
      const [x,y]=p(t)
      a.ball(x,y,.12,.127,gold,2,'面积约 '+round(section(t)))
      result(a,'t = '+t+'    S ≈ '+round(section(t)))
    }}
  }),
  adjust('销售数据描点 · 四个样本可以确定哪种趋势',['单价（元）',30,50,45],['样本','拟合','预测'],n=>({
    steps:['点出四组单价和销量。每涨五元，按表中趋势，销量减少十五件。','假设这种线性关系在三十到五十元之间成立，单价每增加一元，销量减少三件。','直线模型在单价'+n+'元时预计卖出'+demand(n)+'件。有限样本并不能证明市场总按这条直线变化。'],
    demo:a=>{
      const g=plot(a,[0,52,0,70])
      for(const x of [30,40,45,50])g.mark(x,demand(x),0)
      g.curve(demand,30,50,1)
      g.mark(n,demand(n),2,red);g.project(n,demand(n),2)
      result(a,'y = 150 − 3x')
    }
  })),
  adjust('商场日利润 · 多赚一元却少卖三件',['销售单价（元）',30,50,40],['毛利','销量','最优'],n=>({
    steps:['每件进价三十元。现在售价'+n+'元，单件赚'+(n-30)+'元。','按线性模型卖出'+demand(n)+'件，所以当天利润为'+revenue(n)+'元。','利润配方得到三百减去三倍售价与四十之差的平方。四十元就在考察范围内，此时利润最大。'],
    demo:a=>{
      const g=plot(a,[0,50,0,315])
      g.curve(revenue,30,50)
      g.trace(revenue,30,n,1);g.mark(n,revenue(n),1)
      g.project(40,300,2,green);g.mark(40,300,2,green)
      result(a,'P = 300 − 3(x−40)² = '+revenue(n))
    }
  })),
]

