import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const xs=[.5,1,2,4,6,8,12,16]
export const logGraphA:Entry[]=[
  adjust('二为底的对数表 · 翻倍后纵坐标变多少',['数据序号',1,8,7],['填表','选点','对照'],n=>{
    const x=xs[n-1],v=Math.log2(x)
    return {steps:['横坐标依次取表中的八个正数。点击蓝点，可以读取它对应的对数近似值。','当前真数是'+x+'，以二为底的对数约为'+Number(v.toFixed(4))+'。','把这个真数减半再代入，纵坐标就减少一。用两点的高度差检查表格。'],demo:a=>{
      const g=plot(a,[0,16,-2,4.5])
      for(const u of xs)g.mark(u,Math.log2(u),0,sky)
      g.curve(Math.log2,.25,16,1,cream,'对数曲线')
      g.trace(Math.log2,.5,x)
      g.mark(x/2,v-1,2,green)
      a.rod(g.point(x,v-1),g.point(x,v),.041,gold,2,'差为一')
      a.rod(g.point(x/2,v-1),g.point(x,v-1),.03,green,2,'一半真数')
      result(a,'log₂ '+x+' − log₂ '+x/2+' = 1')
    }}
  }),
  adjust('对数底数互为倒数 · 绕哪条轴翻转',['原底数',2,5,2],['原点对','翻折','换底'],b=>{
    const f=(x:number)=>Math.log(x)/Math.log(b)
    return {steps:['以'+b+'为底，取真数等于底数，纵坐标为一。','金球绕横轴转半圈，横坐标保持不变，纵坐标变成负一。','底数换成倒数，换底公式的分母变号。整条曲线关于横轴翻折，与指数函数的纵轴对称不同。'],demo:a=>{
      const g=plot(a,[0,6,-3,3])
      g.curve(f,b**(-3),6,0,sky,'原底数')
      g.mark(b,1,0)
      const y=g.Y(0),d=g.Y(1)-y,p=a.ball(g.X(b),y+d,.18,.144,gold,1,'绕横轴转半圈')
      a.animate(1,t=>p.position.set(g.X(b),y+d*Math.cos(t*Math.PI),.18+d*Math.sin(t*Math.PI)))
      g.curve(x=>-f(x),b**(-3),6,2,green,'倒数底数')
      g.mark(b,-1,2);g.mark(1,0,2,cream)
      result(a,'log_(1/'+b+') x = −log_'+b+' x')
    }}
  }),
  ['六条对数曲线 · 为什么都穿过同一个点','第一组 以二、三、四为底，画出三条上升曲线。','第二组 以它们的倒数为底，三条图象变为下降曲线。观察它们在横轴上的交点。','公共点 任意合法底数的零次幂都等于一，因此所有对数函数在真数为一时都取零。',a=>{
    const g=plot(a,[0,5,-3,3])
    for(const b of [2,3,4])for(const d of [-1,1])g.curve(x=>d*Math.log(x)/Math.log(b),b**(-3),5,d<0?1:0,d<0?red:sky,'底数 '+(d<0?'1/':'')+b)
    a.rod(g.point(1,-3),g.point(1,3),.026,cream,2,'x = 1')
    a.move(a.ring(g.X(1),g.Y(3),.23,.23,gold,2,'公共点'),2,[g.X(1),g.Y(0)])
    result(a,'log_a 1 = 0     (1, 0)')
  }],
  ['真数三点四和八点五 · 大底数下比较','定位 底数是二，把三点四和八点五放在横轴上。','移动 沿曲线从前一个点移到后一个点，纵坐标从约一点七七升到三点零九。','判断 因为底数大于一，所以真数较大的点对应的对数也较大。',a=>{
    const g=plot(a,[0,9,-1,3.4])
    for(const x of [3.4,8.5])g.mark(x,0,0)
    g.curve(Math.log2,.5,9,1,sky,'底数二');g.trace(Math.log2,3.4,8.5)
    for(const x of [3.4,8.5])g.project(x,Math.log2(x),2,x===3.4?green:gold)
    result(a,'log₂ 3.4 < log₂ 8.5')
  }],
  ['零点三为底 · 两个负的对数谁更大','判号 真数一点八和二点七都大于一。底数零点三小于一，两点都在横轴下方。','顺序 曲线递减，向右从一点八走到二点七，位置继续下降。','比较 第一个点离横轴较近，它的纵坐标反而更大。',a=>{
    const g=plot(a,[0,3,-1,1]),f=(x:number)=>Math.log(x)/Math.log(.3)
    g.curve(f,.3,3,0,sky,'底数 0.3');g.mark(1,0,0)
    g.trace(f,1.8,2.7);g.mark(1.8,f(1.8),1,green)
    for(const x of [1.8,2.7])g.project(x,f(x),2,x===1.8?green:gold)
    result(a,'log₀.₃ 1.8 > log₀.₃ 2.7')
  }],
  adjust('底数未定的对数比较 · 五点一与五点九',['底数乘十',2,26,8],['底数','作图','分类'],n=>{
    const b=n/10,f=(x:number)=>Math.log(x)/Math.log(b),M=b===1?1:Math.max(2.6,Math.ceil(Math.abs(f(6))))
    return {steps:['两点真数从五点一增加到五点九。当前底数是'+b+'。',b===1?'一的所有实数次幂都等于一，不可能还原这两个真数。':'按当前底数作图，从第一个点滑到第二个点，观察竖向变化。',b===1?'这个底数不合法，不能比较。':b>1?'曲线上升，所以前一个对数小于后一个。':'曲线下降，所以前一个对数大于后一个。'],demo:a=>{
      const g=plot(a,[0,6.2,b<1?-M:-.18*M,b<1?1.05:M])
      for(const x of [5.1,5.9])g.mark(x,0,0,cream)
      if(b===1){
        g.curve(()=>1,0,6.2,1,red,'恒等于一')
        for(const x of [5.1,5.9])a.ring(g.X(x),g.Y(0),.16,.22,red,2,'不合法')
      }else{
        g.curve(f,Math.min(1,b),6,1,sky,'底数 '+b)
        g.trace(f,5.1,5.9)
        g.mark(5.1,f(5.1),2,green);g.mark(b,1,2,cream)
        a.rod(g.point(5.9,f(5.1)),g.point(5.9,f(5.9)),.046,gold,2,'高度变化')
      }
      result(a,b===1?'a ≠ 1':'log_a 5.1 '+(b<1?'>':'<')+' log_a 5.9    a = '+b)
    }}
  }),
  adjust('负的常用对数 · 氢离子浓度扩大十倍时',['浓度中十的负指数绝对值',1,12,7],['输入','取负','变化'],n=>({
    steps:['按教材的简化公式，氢离子浓度的数值取十的负'+n+'次幂，单位是摩尔每升。','取常用对数得到负'+n+'，再取相反数，酸碱度数值是'+n+'。','若浓度变成原来的十倍，对数就增加一，取负以后读数降到'+(n-1)+'。'],
    demo:a=>{
      const g=plot(a,[-12,0,0,12])
      g.mark(-n,0,0,sky)
      g.curve(x=>-x,-12,0,1,green,'横轴是浓度的常用对数')
      g.project(-n,n,1)
      g.trace(x=>-x,-n,1-n,2,red);g.mark(1-n,n-1,2,red)
      result(a,'pH = −lg[H⁺]    '+n+' → '+(n-1))
    }
  })),
  ['系数二点五乘十的负二次幂 · 负号管到哪里','拆开 浓度数值给定为二点五乘十的负二次幂。先把乘积的常用对数写成和。','相加 二点五的常用对数约为零点三九八，再加上负二，得到约负一点六零二。','取负 对整个和取相反数，教材模型给出的酸碱度数值约为一点六零。',a=>{
    const X=(x:number)=>x*1.8,v=Math.log10(.025)
    a.rod([-4,-.17,0],[4,-.17,0],.03,cream,0,'对数刻度')
    for(let j=-2;j<=2;j++)a.label(String(j),[X(j),-.6],0,.4)
    segment(a,0,-3.6,1.3,0,sky,'负二')
    segment(a,-3.6,X(v),.67,1,gold,'lg 2.5')
    a.move(a.ball(X(v),0,.2,.19,green,2,'整体取相反数'),2,[X(-v),0],1.56)
    result(a,'−(lg 2.5 − 2) ≈ 1.60')
  }],
  adjust('交换横纵坐标 · 沿直线对折验证反函数',['原横坐标',-2,2,1],['指数点','转动','落点'],n=>{
    const m=2**n
    return {steps:['两条轴用同样的单位长度。指数曲线上取横坐标'+n+'，纵坐标为'+m+'。','沿横纵坐标相等的斜线旋转半周，原来的纵坐标变为横坐标。','新点坐标为'+m+'和'+n+'，恰好落在对数曲线上。两条曲线的定义域和值域互相交换。'],demo:a=>{
      const P=(x:number,y:number)=>[(x-1)*.626,(y-1)*.626+.26,0]
      a.rod(P(-2.4,0),P(4.53,0),.027,cream,0,'横轴');a.rod(P(0,-2.4),P(0,4.53),.027,cream,0,'纵轴')
      a.rod(P(-2.3,-2.3),P(4.4,4.4),.026,gold,0,'y = x')
      const samples=range(82).map(i=>i/20-2.05)
      a.path(samples.map(x=>P(x,2**x)),sky,0,.045,'指数曲线')
      const p=a.ball(0,0,0,.14,gold,1,'交换前后到对称轴距离相同')
      const mid=(n+m)/2,h=(n-m)/2
      a.animate(1,t=>{
        const q=h*Math.cos(t*Math.PI),[x,y]=P(mid+q,mid-q)
        p.position.set(x,y,.11+Math.SQRT2*.626*Math.abs(h)*Math.sin(t*Math.PI))
      })
      a.path(samples.map(x=>P(2**x,x)),green,2,.045,'对数曲线')
      for(const [x,y] of [[n,m],[m,n]])a.ring(P(x,y)[0],P(x,y)[1],.11,.18,cream,2,'('+x+', '+y+')')
      result(a,'('+n+', '+m+')  ↔  ('+m+', '+n+')')
    }}
  }),
  adjust('五年增长预测 · 三千到三千九百',['预测年序',0,5,4],['假设','计算','比较'],n=>{
    const f=(x:number)=>3000*1.068**x
    return {steps:['沿用习题中的假设，初始值三千亿元，未来五年每年增长百分之六点八。','第'+n+'年对应的模型值约为'+f(n).toFixed(2)+'亿元。蓝柱显示当年的总量。','目标是三千九百亿元。解方程得约三点九九年，按整年算第四年首次达到。当前'+(n<4?'还没有达到。':'已达到。')],demo:a=>{
      for(const k of range(6)){
        const h=f(k)*.00083
        a.box(k*1.35-3.38,-1.38+h/2,0,.93,h,.64,k===n?sky:cream,k===n?1:0,'第 '+k+' 年约 '+f(k).toFixed(2))
        a.label(String(k),[k*1.35-3.38,-1.65],0,.35)
      }
      segment(a,-4,4,1.857,2,red,'3900 亿元')
      a.ring(2.02,1.857,.39,.26,gold,2,'首次达到')
      result(a,'3000 × 1.068^'+n+' ≈ '+f(n).toFixed(2)+' 亿元')
    }}
  }),
]
