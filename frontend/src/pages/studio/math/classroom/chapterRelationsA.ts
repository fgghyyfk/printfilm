import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const difference=(x:number)=>(Math.exp(x)-Math.exp(-x))/2
const mean=(x:number)=>(Math.exp(x)+Math.exp(-x))/2
const cooling=Math.log(47/37)
export const chapterRelationsA:Entry[]=[
  ['两个值域求交 · 输入相同范围就能取到相同端点吗','对数 输入大于一，取以二为底的对数，输出取遍正数。','指数 二分之一作底，输入大于一，函数值在零与二分之一之间，两端都不取。','交集 第二个值域整个包含在第一个里面，交集就是零到二分之一的开区间。',a=>{
    const X=axis(a,-.25,1.25,-1.31,.25)
    interval(a,X(0),X(1.25),1.55,false,true,0,sky)
    a.rod([X(1.25),1.55,0],[4.22,1.55,0],.066,sky,0,'向右无限延伸')
    interval(a,X(0),X(.5),.68,false,false,1,gold)
    interval(a,X(0),X(.5),-.14,false,false,2,green)
    result(a,'A ∩ B = (0, ½)')
  }],
  ['常用对数外加绝对值 · 分数先取倒数','变换 四分之一和三分之一的常用对数都为负，取绝对值等于改求四和三的常用对数。','比较 二的常用对数已经是正数，不需要换。把二、三、四从左向右摆开。','结论 常用对数递增，第三个值最小，第二个居中，第一个最大。',a=>{
    const g=plot(a,[0,4,-.7,.7])
    g.curve(Math.log10,.2,4,0,sky,'常用对数')
    for(const x of [4,3])a.move(a.ball(g.X(1/x),g.Y(-Math.log10(x)),.14,.14,gold,0,'把分数换为倒数'),1,[g.X(x),g.Y(Math.log10(x))],.26)
    g.mark(2,Math.log10(2),1,green)
    for(const x of [2,3,4])a.rod(g.point(x,0),g.point(x,Math.log10(x)),.052,green,2,'lg '+x)
    result(a,'lg 2 < |lg(⅓)| < |lg(¼)|')
  }],
  ['三个零点排序 · 怎样用原点分开','定位 二的指数幂加自变量，在负一处为负，零处为正，零点在负一与零之间。','中间 三次方加自变量在原点取零。以二为底的对数加自变量在二分之一处为负，一处为正。','排序 三个函数各自在定义域上递增，零点都唯一。从左至右依次是指数和、三次式、对数和的零点。',a=>{
    const g=plot(a,[-1,1,-2,3])
    g.curve(x=>2**x+x,-1,1,0,sky,'指数和')
    g.curve(x=>x**3+x,-1,1,1,green,'三次式')
    g.curve(x=>Math.log2(x)+x,.25,1,1,gold,'对数和')
    for(const x of [-.641186,0,.641186])g.mark(x,0,2,x===0?green:x>0?gold:sky)
    result(a,'a < c = 0 < b')
  }],
  adjust('半和与半差的平方差 · 为什么始终是一',['输入乘十',-10,10,6],['配对','因式','乘积'],n=>{
    const x=n/10,u=Math.exp(x),v=1/u
    return {steps:['令两个数是自然常数的互为相反数的指数幂。输入为'+x+'时，两数约为'+u.toFixed(3)+'和'+v.toFixed(3)+'。','半和加半差还原第一个数，半和减半差还原第二个数。用平方差公式把两项相乘。','矩形两边互为倒数，面积恒为一。所以半和的平方减去半差的平方等于一。'],demo:a=>{
      segment(a,-3.94,-3.94+1.78*u,1.87,0,sky,'半和加半差')
      segment(a,-3.94,-3.94+1.78*v,1.35,0,gold,'半和减半差')
      const w=u*1.05,h=v*1.05
      a.rod([-1.51,-1.57,0],[-1.51+w,-1.57,0],.059,sky,1,'e^x')
      a.rod([-1.51,-1.57,0],[-1.51,-1.57+h,0],.059,gold,1,'e^(−x)')
      a.box(-1.51+w/2,-1.57+h/2,-.17,w,h,.27,green,2,'面积一')
      result(a,'(g + f)(g − f) = e^x · e^(−x) = 1')
    }}
  }),
  adjust('半差的二倍输入 · 两个函数怎样相乘',['输入乘十',-9,9,5],['相乘','合并','验算'],n=>{
    const x=n/10,f=(t:number)=>difference(2*t)
    return {steps:['先把半和与半差相乘。括号内用平方差展开，自然常数的指数就分别变成原来的两倍和负两倍。','两个二分之一给出四分之一，外面再乘二，得到二倍输入的半差。','取输入'+x+'，两个式子同为约'+f(x).toFixed(4)+'。图中两次描点落在一起。'],demo:a=>{
      const g=plot(a,[-1,1,-4,4])
      g.curve(f,-1,1,0,sky,'左端')
      g.trace(t=>2*difference(t)*mean(t),-1,x,1,gold)
      g.project(x,f(x),2,green)
      a.ring(g.X(x),g.Y(f(x)),.26,.23,green,2,'右端复算')
      result(a,'f(2x) = 2 f(x) g(x)')
    }}
  }),
  adjust('半和的二倍输入 · 平方相加时哪些项消失',['输入乘十',-10,10,7],['展开','抵消','结果'],n=>{
    const x=n/10,u=mean(x)**2,v=difference(x)**2
    return {steps:['半和与半差各自平方。两个展开式的交叉项分别为正二分之一和负二分之一。','交叉项相消，留下两个相反指数幂的平方和的一半。','取输入'+x+'，两项平方约为'+u.toFixed(4)+'与'+v.toFixed(4)+'，相加约为'+mean(2*x).toFixed(4)+'，与二倍输入的半和一致。'],demo:a=>{
      for(const d of [-1,1]){
        const v=a.box(d*2.6,1.53,0,1,.51,.43,d>0?green:red,0,d>0?'加二分之一':'减二分之一')
        a.move(v,1,[d*.51,1.53])
      }
      a.ring(0,1.53,.21,.37,cream,1,'正负抵消')
      segment(a,-3.47,-3.47+1.77*u,.27,2,sky,'半和的平方')
      if(v)segment(a,-3.47+1.77*u,-3.47+1.77*(u+v),.27,2,gold,'半差的平方')
      segment(a,-3.47,-3.47+1.77*mean(2*x),-.74,2,cream,'二倍输入的半和')
      a.ball(3.06,x*.69-1,.2,.18,gold,2,'输入 '+x)
      result(a,'g(2x) = g²(x) + f²(x)')
    }}
  }),
  adjust('从递减指数图反推抛物线顶点 · 只靠系数比',['系数比乘十',1,9,4],['底数','顶点','范围'],n=>{
    const b=n/10
    return {steps:['指数图从左向右下降，所以一次项系数除以二次项系数在零和一之间。取这个比为'+b+'。','顶点横坐标是这个比的负二分之一，当前为'+(-b/2)+'。画出同时把两个系数反号的另一条抛物线。','开口改变，顶点横坐标不变。乘负数时次序翻转，横坐标严格大于负二分之一，小于零。'],demo:a=>{
      const g=plot(a,[-1,1,-2,2])
      for(const d of [1,-1]){
        const f=(x:number)=>d*(x*x+b*x)
        g.curve(f,-1,1,d>0?0:1,d>0?sky:gold,'系数比 '+b)
        g.mark(-b/2,f(-b/2),1)
      }
      a.rod(g.point(-b/2,-2),g.point(-b/2,2),.037,green,2,'共同对称轴')
      result(a,'−½ < −b/(2a) < 0')
    }}
  }),
  adjust('连续八百次按比例减少 · 很小和零怎样区分',['世纪数',1,8,8],['倍率','压缩','表示'],n=>{
    const v=.9753**(100*n)*100,k=Math.floor(Math.log10(v))
    return {steps:['按题设一年减少百分之二点四七，一年后的比例是原来的零点九七五三。','经过'+n*100+'年，先取幂再换成百分数。图中每根柱按剩余百分数的常用对数绘制。','约为百分之'+(v/10**k).toFixed(4)+'乘十的'+k+'次幂。负的对数表示很小的正数，不能当成零。'],demo:a=>{
      const g=plot(a,[0,8,-7,2]),f=(x:number)=>2+100*x*Math.log10(.9753)
      g.mark(0,2,0)
      for(const i of range(n))a.rod(g.point(i+1,0),g.point(i+1,f(i+1)),.097,sky,1,'百分数的常用对数 '+f(i+1).toFixed(3))
      g.trace(f,0,n,2);g.mark(n,f(n),2)
      result(a,'约 '+(v/10**k).toFixed(4)+' × 10^('+k+') %')
    }}
  }),
  adjust('五小时减少一成 · 十小时后剩多少',['经过小时',1,45,10],['定参','保留','形状'],n=>{
    const f=(t:number)=>.9**(t/5)
    return {steps:['取起始量为一。每五小时保留九成，所以连续衰减系数等于负的零点九的自然对数除以五。','经过'+n+'小时，指数是'+n/5+'个五小时，约剩百分之'+(f(n)*100).toFixed(2)+'。','每段时间减少的比例相同，绝对减少量却越来越小。十小时后剩百分之八十一。'],demo:a=>{
      const g=plot(a,[0,45,0,1])
      g.mark(0,1,0);g.mark(5,.9,0)
      g.trace(f,0,n);g.project(n,f(n),1)
      g.curve(f,0,45,2,sky,'按剩余量衰减')
      for(const j of range(9))g.mark((j+1)*5,.9**(j+1),2,green)
      result(a,'0.9^('+n+'/5) ≈ '+f(n).toFixed(4))
    }}
  }),
  ['剩一半要等几小时 · 从曲线反向读时间','目标 设每五小时保留九成，把剩余量降到一半。先在高度二分之一处作水平线。','解式 时间等于五乘二分之一的自然对数，再除以零点九的自然对数。','核对 结果约三十二点八九小时，按题意精确到一小时为三十三小时。',a=>{
    const g=plot(a,[0,40,0,1]),f=(x:number)=>.9**(x/5),t=5*Math.log(.5)/Math.log(.9)
    g.curve(f,0,40,0,sky,'剩余比例');g.curve(()=>.5,0,40,0,cream,'目标')
    a.move(a.ball(g.X(0),g.Y(.5),.19,.18,gold,1,'目标交点'),1,[g.X(t),g.Y(.5)])
    g.project(t,.5,2);a.ring(g.X(33),g.Y(f(33)),.23,.19,green,2,'三十三小时')
    result(a,'t = 5 ln(½) / ln(0.9) ≈ 32.89 h')
  }],
  ['冷却常数怎么定 · 先扣掉环境温度','基准 物体从六十二度降到五十二度，室温十五度。初始温差四十七度，一分钟后温差三十七度。','倍率 每分钟保留三十七除以四十七的温差。若用物体温度直接相除，长期就会错把零度当成环境温度。','求解 衰减常数是四十七除以三十七所得比值的自然对数，约零点二四。',a=>{
    for(const [j,t] of [62,52].entries()){
      const x=j*3.72-1.86,h=(t-15)*.056
      a.box(x,-1.09,0,1.41,.84,.61,cream,0,'室温十五')
      const b=a.box(x,-.67+h/2,0,1.41,h,.61,j?gold:sky,0,'温差 '+(t-15))
      a.move(b,1,[x,-1.47+h/2,.72])
      a.label(String(t-15),[x,h-1.08,.83],1,.48)
    }
    segment(a,-1.86,1.86,1.93,2,green,'温差倍率 37/47')
    result(a,'k = ln(47/37) ≈ 0.24')
  }],
  adjust('冷却到指定温度 · 第二段十度用时相同吗',['目标摄氏度',20,60,32],['温差','求时','检验'],n=>{
    const f=(x:number)=>15+47*Math.exp(-cooling*x),t=Math.log(47/(n-15))/cooling
    return {steps:['室温为十五度，目标'+n+'度对应温差'+(n-15)+'度。','用未舍入的冷却系数反解，约需'+t.toFixed(1)+'分钟。','降到四十二度约用二点三分钟，降到三十二度累计约四点三分钟。越接近室温，每降十度花的时间越长。'],demo:a=>{
      const g=plot(a,[0,10,0,67])
      g.curve(f,0,10,0,sky,'冷却模型');g.curve(()=>15,0,10,0,cream,'室温')
      g.curve(()=>n,0,10,1,gold,'目标温度')
      g.trace(f,0,t);g.project(t,n,2,green)
      result(a,n+' °C    '+t.toFixed(1)+' min')
    }}
  }),
]
