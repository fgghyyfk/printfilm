import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const logRulesA:Entry[]=[
  adjust('常用对数遇到根号 · 一百的五次根',['根指数',2,9,5],['还原','等分','读数'],n=>({
    steps:['把一百还原成十的平方，对应指数轴上的两个单位。','开'+n+'次方就是把指数二分成'+n+'份，取其中一份。','再取常用对数，就得到这一份的长度，等于'+n+'分之二。'],
    demo:a=>{
      const X=axis(a,0,2,-1,.5)
      segment(a,X(0),X(2),1.53,0,sky,'lg 100')
      for(const i of range(n))a.box(X((i+.5)*2/n),.66,0,7.6/n-.06,.53,.4,i?cream:gold,1,'指数 2/'+n)
      segment(a,X(0),X(2/n),-.37,2,gold,'一份')
      result(a,'lg(100^(1/'+n+')) = 2/'+n)
    }
  })),
  ['积的对数 · 四的七次方乘二的五次方','分解 以二为底，把四的七次方画成七对二，先数出十四个因子。','补齐 再把二的五次方展开，补五个二。相乘时两个指数相加。','读取 十九个二相乘。对这个积取以二为底的对数就得到十九。',a=>{
    for(const i of range(19)){
      const x=i<14?-3.6+Math.floor(i/2)*1.16:-2.3+(i-14)*1.16
      a.move(a.ball(x,i<14?1.96-i%2*.69:.18,.08,.26,i<14?sky:gold,i<14?0:1,'因子二'),2,[(i%10-4.5)*.82,.73-Math.floor(i/10)*1.37],.35)
      if(i%2===0&&i<14)a.ring(x,1.61,0,.61,cream,0,'两颗一组表示四',.028)
    }
    result(a,'log₂(4⁷ × 2⁵) = 14 + 5 = 19')
  }],
  ['对数展开时分母的符号 · 平方、平方根和立方根','前提 三个变量都为正。分子是第一个数的平方乘第二个数的平方根，取自然对数后把乘法改成加法。','减法 分母是第三个数的立方根。对整个商取对数，要减去分母的对数。','系数 将各指数提到对数前，得到二、二分之一和负三分之一，特别注意最后的负号。',a=>{
    for(const [i,n] of [12,3,-2].entries()){
      const x=-2.86+i*2.86
      a.label(['ln(x²)','ln(√y)','ln(∛z)'][i],[x,2],i===2?1:0,.43)
      for(const j of range(Math.abs(n)))a.move(a.box(x+(j%3-1)*.45,1.38-.46*Math.floor(j/3),0,.39,.13,.42,[sky,gold,red][i],i===2?1:0,'一个六分之一'),2,[x,Math.sign(n)*(.13+.137*j)-.47])
      segment(a,x-1.1,x+1.1,-.47,2,cream,'系数的零点')
    }
    result(a,'2 ln x + ½ ln y − ⅓ ln z')
  }],
  ['用自然对数换底 · 为什么除以底数的对数','目标 以二为底，求三的对数。设二的某次幂等于三，两边同时取自然对数。','量尺 未知指数乘二的自然对数等于三的自然对数。蓝尺长约零点六九三，金尺长约一点零九九。','相除 用金尺长除以蓝尺长，得到约一点五八五。底数不能等于一，保证分母不为零。',a=>{
    const X=(x:number)=>-3.6+6.2*x
    segment(a,X(0),X(Math.log(3)),1.48,0,gold,'ln 3')
    segment(a,X(0),X(Math.LN2),.45,1,sky,'ln 2')
    a.label('ln 3',[0,1.96],0,.41);a.label('ln 2',[-1.4,.93],1,.41)
    for(const i of range(2))segment(a,X(i*Math.LN2),X(i?Math.log(3):Math.LN2),-.9,2,i?green:sky,i?'约 0.585 份':'一整份')
    a.ring(X(Math.LN2),-.9,.14,.18,cream,2,'一份的末端')
    result(a,'log₂ 3 = ln 3 / ln 2 ≈ 1.585')
  }],
  adjust('游客量达到几倍 · 连续时间与整年怎样区分',['目标倍数',2,5,2],['目标','换底','整年'],n=>{
    const f=(t:number)=>1.11**t,t=Math.log(n)/Math.log(1.11),k=Math.ceil(t)
    return {steps:['假设年增长率保持百分之十一。横轴是年数，纵轴是相对初始量的倍数，目标取'+n+'倍。','对等式两边取常用对数，用目标的常用对数除以一点一一的常用对数，得到约'+t.toFixed(2)+'年。','若只在每年末统计，前一年还没达到，首次达到或超过目标要等到第'+k+'年末。'],demo:a=>{
      const g=plot(a,[0,17,0,6])
      g.curve(f,0,17,0,sky,'年倍率 1.11');g.curve(()=>n,0,17,0,cream,'目标')
      g.trace(f,0,t);g.mark(t,n,1)
      for(const i of [k-1,k])g.mark(i,f(i),2,i<k?red:green)
      g.project(k,f(k),2,green)
      result(a,'lg '+n+' / lg 1.11 ≈ '+t.toFixed(2)+'  →  第 '+k+' 年')
    }}
  }),
  adjust('震级差与能量比 · 相差一级是多少倍',['震级差的十分数',1,20,10],['对数','作差','还原'],n=>{
    const d=n/10,r=10**(.15*n)
    return {steps:['按教材的近似模型，能量的常用对数等于四点八加一点五倍的震级。两次震级差取'+d+'。','两个对数相减，常数四点八抵消。能量比的常用对数是'+(1.5*d).toFixed(2)+'。','用十作底还原，能量约相差'+r.toFixed(2)+'倍。这里比较的是模型中的能量，不能用它直接判断破坏程度。'],demo:a=>{
      const X=axis(a,0,3,-1,.5)
      for(const i of [0,1]){
        const y=1.84-i*.72
        segment(a,-3.8,-2.28,y,0,cream,'共同常数')
        segment(a,-2.28,1.42+i*d,y,0,sky,'震级项')
      }
      segment(a,X(0),X(.15*n),-.34,1,gold,'对数差')
      a.ring(X(.15*n),-.36,.23,.22,green,2,'倍率 '+r.toFixed(2))
      result(a,'10^'+(.15*n).toFixed(2)+' ≈ '+r.toFixed(2)+' 倍')
    }}
  }),
  ['两个对数相加 · 五和二怎样凑成一','拼积 五和二分别取常用对数，先把同底的两个对数相加。','合并 和等于乘积的对数。把两排各五个单位拼出十。','回看 十的常用对数是一。两个对数相加，对应的真数要相乘。',a=>{
    for(const i of range(10))a.move(a.ball(i%5*1.14-2.28,1.76-Math.floor(i/5)*.96,0,.31,i<5?sky:green,0,'两排各五颗'),1,[(i-4.5)*.76,.8])
    segment(a,-3.8,-3.8+7.6*Math.log10(5),-.67,2,sky,'lg 5')
    segment(a,-3.8+7.6*Math.log10(5),3.8,-.67,2,green,'lg 2')
    result(a,'lg 5 + lg 2 = lg 10 = 1')
  }],
  ['真数互为倒数 · 自然对数为何相加为零','正向 沿刻度向右走三的自然对数那么长，约一点零九九。','逆向 三分之一的自然对数正好与它相反，回到了起点。','检验 合并后是真数一的自然对数，值等于零。',a=>{
    const X=axis(a,-2,2,-.78),u=X(Math.log(3))
    segment(a,0,u,1.38,0,sky,'ln 3')
    segment(a,u,0,.57,1,gold,'ln(1/3)')
    a.move(a.ball(u,.57,.23,.2,gold,1,'回到零'),1,[0,.57])
    a.rod([0,.5,0],[0,-.78,0],.037,green,2,'和为零')
    a.ring(0,-.78,.21,.24,green,2,'ln 1')
    result(a,'ln 3 + ln(⅓) = 0')
  }],
  ['五与十五的对数相减 · 商小于一','数量 画出五颗蓝球和十五颗金球，底数都取三。','取商 分母每五颗分成一组，一共有三组。分子只占其中一组。','求值 五除以十五等于三分之一，三的负一次幂恰好等于它，所以差为负一。',a=>{
    for(const i of range(15)){
      const x=i%5*.72-1.44,y=.52-.81*Math.floor(i/5)
      a.ball(x,y,0,.25,gold,0,'分母')
      if(i<5)a.move(a.ball(x,1.79,0,.25,sky,0,'分子'),1,[x,.52,.44])
    }
    for(const j of range(3))bead(a,2.68,.52-.81*j,String(j+1),1,cream,'第几组')
    a.move(bead(a,-3.17,.52,'−1',2,green),2,[-3.17,-1.1])
    result(a,'log₃ 5 − log₃ 15 = log₃(⅓) = −1')
  }],
  ['换底连乘 · 四个对数怎样首尾相接','连接 依次从二换到三、从三换到四、从四换到五，最后从五回到二。','换底 都换成自然对数。每个真数的自然对数恰好是下一个分母，最后一个与第一个也能约去。','闭合 四组分子分母全部约掉，乘积为一。所有参与的底数都大于零且不等于一。',a=>{
    for(const i of range(4)){
      const x=i*2.12-3.18,v=(i+1)%4
      a.label('ln '+(i+2),[x,-.75],0,.44)
      a.label('ln '+(v+2),[x,1.25],0,.44)
      a.rod([x-.78,.24,0],[x+.78,.24,0],.035,cream,0,'换底')
      a.move(a.ball(x,.86,.09,.2,[sky,gold,green,red][v],1,'相同对数'),1,[v*2.12-3.18,-.31],i===3?1.45:.28)
      a.ring(x,-.73,.16,.59,[sky,gold,green,red][i],2,'相同因子约去')
    }
    result(a,'log₂ 3 · log₃ 4 · log₄ 5 · log₅ 2 = 1')
  }],
]
