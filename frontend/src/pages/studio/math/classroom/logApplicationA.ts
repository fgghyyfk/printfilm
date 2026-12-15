import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const logApplicationA:Entry[]=[
  ['立方根包住对数 · 对数值能是负数吗','内层 以二为底的对数要求输入为正。当输入在零和一之间，对数结果为负。','外层 负数也能开立方。例如二分之一的对数是负一，开立方仍为负一。','定义域 对数曲线的负值部分也保留下来，所以全部正数都能代入。',a=>{
    const g=plot(a,[0,4,-2,2]),f=(x:number)=>Math.cbrt(Math.log2(x))
    g.curve(Math.log2,.25,4,0,sky,'内层对数')
    g.mark(.5,-1,1);g.trace(f,.25,.5)
    g.curve(f,.012,1,2,green,'负值仍能开立方')
    g.curve(f,1,4,2,gold,'非负部分')
    result(a,'∛(log₂ x)     x > 0')
  }],
  ['平方根包住小底对数 · 两端为什么一开一闭','真数 四倍自变量减三必须为正，即自变量大于四分之三。','根号 对数值不能为负。底数二分之一小于一，所以正真数还要小于或等于一。','合并 自变量不超过一。左端真数为零要排除，右端对数为零可以开方。',a=>{
    const X=axis(a,0,1.5,-1.22,.25)
    interval(a,X(.75),X(1.5),1.62,false,true,0,sky)
    interval(a,X(0),X(1),.73,true,true,1,gold)
    interval(a,X(.75),X(1),-.15,false,true,2,green)
    a.move(a.ball(X(1),.73,.27,.15,green,2,'右端取到零'),2,[X(1),-.15])
    result(a,'0 < 4x − 3 ≤ 1    ⇒    ¾ < x ≤ 1')
  }],
  adjust('由两个对数的次序倒推真数 · 谁在右侧',['底数乘十',2,30,3],['条件','反查','推断'],n=>{
    const b=n/10
    return {steps:['第一个对数小于第二个。把两个对数的值分别取为零和一，底数取'+b+'。','两个真数分别由底数的零次幂和一次幂得到。',b===1?'底数为一不合法，两个幂都等于一，无法反查不同对数。':b<1?'底数在零和一之间，函数递减，较小的对数来自较大的真数。':'底数大于一，函数递增，较小的对数来自较小的真数。'],demo:a=>{
      const g=plot(a,[0,3.2,0,1.5])
      g.mark(0,0,0);g.mark(0,1,0)
      for(const [i,x] of [1,b].entries())a.move(a.ball(g.X(0),g.Y(i),.15,.15,i?gold:sky,1,'真数 '+x),1,[g.X(x),g.Y(i)])
      if(b!==1)g.curve(x=>Math.log(x)/Math.log(b),1,b**1.03,2,green,'单调曲线')
      g.project(b,1,2,b===1?red:green)
      result(a,b===1?'a ≠ 1':b<1?'log_a m < log_a n   ⇒   m > n':'log_a m < log_a n   ⇒   m < n')
    }}
  }),
  ['反求比值 · 自然对数等于六时原数有多大','化简 把练习里的量统一单位后化成纯数学问题。设一加正数比值的自然对数等于六。','还原 把自然对数改写成指数式，一加这个比值等于自然常数的六次方，约四百零三点四三。','扣除 减去一得到比值约四百零二点四三。先算出未取整的幂再做减法。',a=>{
    const g=plot(a,[0,425,0,6.5])
    g.curve(Math.log,1,425,0,sky,'自然对数');g.curve(()=>6,0,425,0,cream,'目标六')
    g.trace(Math.log,1,Math.exp(6));g.project(Math.exp(6),6,1)
    segment(a,-2.4,2.4,-1.58,2,gold,'局部放大，减一')
    a.move(a.ball(2.4,-1.58,.19,.18,green,2,'从 403.43 退一'),2,[-2.4,-1.58])
    result(a,'ln(1+r) = 6    r = e⁶ − 1 ≈ 402.43')
  }],
  adjust('三条曲线认底数 · 二、五和十谁在最上面',['真数乘十',1,60,40],['同轴','比较','换边'],n=>{
    const x=n/10
    return {steps:['蓝、金、绿三条曲线的底数分别是二、五、十，都经过横坐标为一的公共点。','取真数'+x+'。把三个对数都换成自然对数的商，它们的分子相同。',x===1?'分子为零，三点重合。':x>1?'分子为正。分母越小，商越大，底数二的蓝线在最上面。':'分子为负。分母越小，商反而越小，底数二的蓝线在最下面。'],demo:a=>{
      const g=plot(a,[0,6,-3.5,3])
      for(const [j,b] of [2,5,10].entries()){
        const c=[sky,gold,green][j],f=(u:number)=>Math.log(u)/Math.log(b)
        g.curve(f,.09,6,0,c,'底数 '+b);g.mark(x,f(x),1,c)
        g.trace(f,1,x,1,c)
      }
      a.rod(g.point(x,-3.5),g.point(x,3),.023,cream,2,'真数 '+x)
      a.ring(g.X(1),g.Y(0),.21,.17,cream,2,'定点')
      result(a,x===1?'三个值都是 0':x>1?'log₂ x > log₅ x > lg x':'log₂ x < log₅ x < lg x')
    }}
  }),
  adjust('鱼的游速与耗氧量 · 每增半个单位怎样变化',['游速的两倍',0,5,3],['输入','换算','反解'],n=>{
    const v=n/2,q=100*3**n
    return {steps:['按题设模型，每秒游'+v+'米，耗氧量与一百的比值应为三的'+n+'次方。','得到耗氧量'+q+'个单位。每秒多游半米，模型给出的耗氧量变为原来的三倍。','反过来，先用耗氧量除以一百，取以三为底的对数再除以二。静止时对应一百个单位。'],demo:a=>{
      const fish=a.group(-3.6,1.49,0,0,'模型中的鱼')
      fish.add(a.box(0,0,0,.88,.42,.4,sky),a.ball(.41,0,0,.23,sky),a.ball(.47,.07,.2,.062,cream))
      for(const d of [-1,1])fish.add(a.rod([-.42,0,0],[-.81,d*.29,0],.097,gold))
      a.move(fish,1,[v*2.65-3.6,1.49])
      for(const i of range(n+1)){
        const h=.13+1.68*3**(i-n)
        a.drum(-3.38+i*1.31,-1.27+h/2,0,.35,h,i===n?gold:sky,1,100*3**i+' 单位，柱底含底座')
      }
      a.ring(-3.38+n*1.31,-1.32,.45,.41,green,2,'游速 '+v+' 米每秒')
      result(a,'½ log₃('+q+' / 100) = '+v+' m/s')
    }}
  }),
  adjust('两小时分界的折线与衰减 · 哪条曲线符合条件',['时刻乘二',0,14,6],['上升','转折','判别'],n=>{
    const t=n/2,f=(x:number)=>x<=2?x/2:2**(2-x)
    return {steps:['把峰值记为一。前两小时匀速增加，图象是从原点到峰值的线段。','两小时后改成指数衰减。示意图选每小时减半，当前第'+t+'小时，相对量约为'+Number(f(t).toFixed(4))+'。','符合条件的图象在两小时处转折，此后始终为正且逐渐趋向零。具体倍率仅用来示意。'],demo:a=>{
      const g=plot(a,[0,7,0,1.1])
      g.curve(f,0,2,0,sky,'线性上升')
      g.curve(f,2,7,1,green,'指数衰减');g.mark(2,1,1)
      g.trace(f,0,t,2);g.project(t,f(t),2)
      result(a,t+' h    相对量 '+Number(f(t).toFixed(4)))
    }}
  }),
  ['负对数和倒数底指数 · 是否互为反函数','变底 取二作原底。把对数前的负号放进底数，等效于改成二分之一作底。','互换 横坐标四对应负二。改用二分之一作底的指数函数，输入负二返回四。','范围 前者只收正数，输出全部实数。后者接收全部实数，输出正数，恰好互换。',a=>{
    const g=plot(a,[-2.2,4.2,-2.2,4.2])
    g.curve(x=>-Math.log2(x),.06,4.2,0,sky,'负对数')
    g.mark(4,-2,0)
    a.move(a.ball(g.X(4),g.Y(-2),.12,.14,gold,1,'交换坐标'),1,[g.X(-2),g.Y(4)],.69)
    g.curve(x=>.5**x,-2,4.2,2,green,'倒数底指数')
    g.mark(-2,4,2,green);result(a,'4 → −2 → 4')
  }],
  adjust('摄氏和华氏的互换 · 输入输出怎样反过来',['摄氏度',-10,40,30],['正向','读数','逆向'],c=>{
    const f=c*1.8+32
    return {steps:['把'+c+'摄氏度乘一点八，再加三十二，得到'+f.toFixed(1)+'华氏度。','两支温度计同高表示同一个温度，刻度的零点和间距不同。','反过来，先减三十二再除以一点八，就会回到'+c+'摄氏度。逆运算的顺序正好颠倒。'],demo:a=>{
      const h=(c+15)*.058
      for(const d of [-1,1]){
        const x=d*1.82,s=d<0?0:1
        a.drum(x,.31,0,.145,3.54,cream,s,'刻度管')
        for(const i of range(6)){
          const u=i*10-10,y=(u+15)*.058-1.39
          a.rod([x,y,0],[x+d*.41,y,0],.022,cream,s,'同一高度')
          a.label(String(d<0?u:u*1.8+32),[x+d*.76,y],s,.32)
        }
        const bar=a.drum(x,-1.39,.17,.106,h,d<0?sky:gold,s,'液柱')
        a.animate(s,t=>{bar.scale.y=t;bar.position.y=-1.39+h*t/2})
        a.ball(x,-1.39,.13,.25,d<0?sky:gold,s,'玻璃泡')
      }
      segment(a,1.82,-1.82,-1.39+h,2,green,'温度相同')
      result(a,c+' °C   ↔   '+Number(f.toFixed(1))+' °F')
    }}
  }),
  adjust('每年下降百分之十五 · 第几年低于一半',['经过整年',0,9,5],['比例','逐年','跨越'],n=>({
    steps:['把初始水平记为一。每年下降百分之十五，等效于每年乘零点八五。','第'+n+'年末相对量约为'+(.85**n).toFixed(4)+'，'+(n>=5?'低于':'高于')+'初始水平的一半。','第四年末还剩约百分之五十二点二，第五年约百分之四十四点四。因此第一次低于一半在第五年末。'],
    demo:a=>{
      const g=plot(a,[0,9,0,1.1]),f=(x:number)=>.85**x
      g.curve(f,0,9,0,sky,'每年保留百分之八十五')
      g.trace(f,0,n);g.mark(n,f(n),1)
      g.curve(()=>.5,0,9,2,cream,'一半')
      g.mark(4,f(4),2,red);g.mark(5,f(5),2,green)
      result(a,'0.85^'+n+' ≈ '+(.85**n).toFixed(4))
    }
  })),
  adjust('声强级的十倍刻度 · 每放大十倍增加几分贝',['声强中十的指数',-12,0,-6],['参考','取比','换算'],n=>({
    steps:['以十的负十二次幂作为参考声强，单位是瓦每平方米。当前声强的数值是十的'+n+'次幂。','声强除以参考值，指数相减得到'+(n+12)+'。每向右一格，声强比扩大十倍。','取常用对数再乘十，声强级为'+10*(n+12)+'分贝。参考声强对应零分贝，不表示声强为零。'],
    demo:a=>{
      const X=axis(a,-12,0,-.97,2)
      for(const i of range(13))a.box(X(i-12),.67,0,.52,.63,.44,i<=n+12?sky:cream,0,'声强指数 '+(i-12))
      a.move(a.ball(X(-12),.03,.14,.19,gold,1,'声强比的常用对数'),1,[X(n),.03],.47)
      a.ring(X(n),.67,.34,.41,green,2,'声强级 '+10*(n+12))
      result(a,'10 × ('+n+' + 12) = '+10*(n+12)+' dB')
    }
  })),
]
