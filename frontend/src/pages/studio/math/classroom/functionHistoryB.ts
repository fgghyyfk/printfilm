import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 历史部分区分史料与课堂自拟的数值、公式。无理数类别由构造确定，不用浮点数猜测。
export const historyPair=(n:number)=>[.5+1/(10*n),.5+Math.SQRT2/(10*n)]
export const functionHistoryB:Entry[]=[
  adjust('伽利略的同心圆 · 周长不同能逐点配对吗',['射线转过几个三十度',0,11,2],['同心','向内','反向'],n=>({
    steps:['一六三八年，伽利略讨论过两个同心圆。大圆的直径是小圆的两倍，周长也有两倍。','从圆心沿'+30*n+'度的方向作射线。把大圆上的点沿半径移到小圆，恰好落到一个点。','反过来沿同一条射线向外延伸，也恰好找到原来的点。两个圆上的点能一一对应。'],
    demo:a=>{
      const u=pi*n/6,x=Math.cos(u),y=Math.sin(u),p=(r:number)=>[r*x,.24+r*y,.12]
      a.ring(0,.24,0,1.94,sky,0,'大圆')
      a.ring(0,.24,0,.97,green,0,'小圆')
      a.ball(0,.24,0,.08,cream,0,'公共圆心')
      a.rod(p(0),p(2.17),.027,cream,0,'同一方向')
      a.move(a.ball(1.94*x,.24+1.94*y,.18,.126,gold,1,'径向对应'),1,p(.97))
      a.move(a.ring(.97*x,.24+.97*y,.24,.18,gold,2,'沿原路返回'),2,p(1.94))
      result(a,'半径比 2 ∶ 1    每条射线各交一次')
    }
  })),
  adjust('牛顿的运动视角 · 相同时间走过相同距离吗',['从第几秒开始',0,4,2],['变化量','一秒','比较'],n=>({
    steps:['牛顿研究随时间变化的量及其变化率。课堂另设一个运动，位置数值等于时间秒数的平方。','从第'+n+'秒到第'+(n+1)+'秒，位置从'+n*n+'变到'+(n+1)**2+'。','一秒内位移为'+(2*n+1)+'。把起点向后移一秒，位移就多二。这是区间上的平均变化，不是瞬时速度。'],
    demo:a=>{
      const x=(t:number)=>-3.48+.275*t*t
      a.box(0,-.04,0,7.88,.12,.7,cream,0,'位置标尺')
      for(const i of range(6))a.rod([x(i),-.25,0],[x(i),.18,0],.026,sky,0,'第'+i+'秒')
      const car=a.size(a.cart(x(n),.51,gold,0,'沿刻度运动'),.62)
      a.animate(1,t=>{car.position.x=x(n+t)})
      a.ball(x(n),-.71,.27,.109,sky,1,'出发点')
      segment(a,x(n),x(n+1),-.71,2,gold,'一秒的位移')
      a.label(n*n+' → '+(n+1)**2,[0,1.67],2,.47)
      result(a,'Δs / Δt = '+(2*n+1)+' / 1')
    }
  })),
  adjust('欧拉的函数记号 · 括号里换了谁',['输入',-3,3,2],['读记号','代入','输出'],n=>({
    steps:['欧拉使用的函数记号沿用至今。用今天的例子，规则是先平方再加一。','括号里放入'+n+'，平方得到'+n*n+'。括号表示传入的量。','再加一，输出为'+(n*n+1)+'。整个记号表示这个值，不能读成字母和输入相乘。'],
    demo:a=>{
      const g=plot(a,[-3.5,3.5,-1.25,11.5])
      g.curve(x=>x*x+1,-3,3,0,sky,'平方再加一')
      a.ball(g.X(n),g.Y(0),.16,.123,cream,0,'输入 '+n)
      a.move(a.ball(g.X(n),g.Y(0),.19,.124,gold,1,'平方'),1,[g.X(n),g.Y(n*n),.2])
      a.move(a.ball(g.X(n),g.Y(n*n),.2,.13,green,2,'加一'),2,[g.X(n),g.Y(n*n+1),.2])
      result(a,'f('+n+') = ('+n+')² + 1 = '+(n*n+1))
    }
  })),
  adjust('一七四八年的解析表达式 · 常量与变量',['正整数边长',1,4,3],['组成','铺方格','加常量'],n=>({
    steps:['欧拉在一七四八年的著作中用解析表达式讨论函数。用方格演示变量和数如何组合。','每边放'+n+'块，排成正方形共有'+n*n+'块。输入改变时这部分也变。','额外的一块不随边长改变。合起来是'+(n*n+1)+'块，这个例子用平方加一来表示。'],
    demo:a=>{
      const board=a.group(-.52,.22,0,0,'可变正方形')
      board.rotation.x=.84;board.rotation.y=-.22
      for(const i of range(n))for(const j of range(n)){
        const x=(i-(n-1)/2)*.94,z=(j-(n-1)/2)*.94
        const block=a.box(x,.12,z,.89,.26,.89,j?sky:green,j?1:0,'单位方格')
        board.add(block)
        a.animate(1,t=>{block.position.z=z+(1-t)*j*.18})
      }
      a.rod([-2.79,-1.51,.03],[1.67,-1.51,.03],.029,cream,1,'计数基线')
      const extra=a.box(2.72,1.49,.07,.89,.26,.89,gold,2,'固定的一块')
      extra.rotation.x=.84;extra.rotation.y=-.22
      a.move(extra,2,[2.72,.25,.07])
      result(a,n+'² + 1 = '+(n*n+1))
    }
  })),
  adjust('两段规则可以合成一个式子吗',['实数取样',-4,4,-2],['分段','合写','判断'],n=>({
    steps:['在零的左侧取输入的相反数，右侧连同零直接取输入，得到两条射线。','换成平方后再开算术平方根。输入取'+n+'，平方是'+n*n+'，再开方得到'+Math.abs(n)+'。','两种写法在全部实数上都给出同样的绝对值。写成几段不能决定是不是同一个函数。'],
    demo:a=>{
      const g=plot(a,[-4.5,4.5,-1,5])
      g.curve(x=>-x,-4,0,0,sky,'负半轴')
      g.curve(x=>x,0,4,0,gold,'非负半轴')
      g.trace(x=>Math.sqrt(x*x),-4,n,1,green)
      g.curve(x=>Math.sqrt(x*x),-4,4,2,green,'一个表达式')
      a.ring(g.X(n),g.Y(Math.abs(n)),.19,.21,cream,2,'两种结果重合')
      result(a,'√(x²) = |x|')
    }
  })),
  adjust('柯西的依赖关系 · 边长确定后哪些量随之确定',['矩形长边',3,8,5],['给定','联动','确定'],n=>({
    steps:['一八二一年，柯西强调量之间的依赖。举例来说，固定矩形的宽为二，允许长改变。','给定长为'+n+'，面积随之定为'+2*n+'，周长定为'+(2*n+4)+'。','同一个自变量能决定不止一种量。分别看面积和周长，各自都是长的函数。'],
    demo:a=>{
      const w=n*.82
      for(const i of range(n))for(const j of [0,1]){
        const x=(i-(n-1)/2)*.82,y=.94-j*.82
        a.move(a.box(x,y,.07,.78,.78,.26,sky,i?1:0,'单位面积'),1,[x,y,.07],i*.061)
      }
      for(const d of [-1,1]){
        a.rod([-w/2,.53+d*.82,.28],[w/2,.53+d*.82,.28],.066,gold,2,'长')
        a.rod([d*w/2,-.29,.28],[d*w/2,1.35,.28],.066,green,2,'宽')
      }
      result(a,'S = '+2*n+'   周长 = '+(2*n+4))
    }
  })),
  adjust('方程中的对应 · 圆何时给出唯一高度',['横坐标',-5,5,3],['整圆','竖线','限制'],x=>{
    const y=Math.sqrt(25-x*x)
    return {steps:['半径五的圆上，两个坐标的平方和为二十五。','取横坐标'+x+'。'+(y?'竖线与整圆交两次，高度约为正负'+roundTrig(y)+'。':'竖线在端点只接触一次，高度为零。'),'只保留非负高度，负五到五之间每个输入恰有一个输出。'],demo:a=>{
      const k=.365,u=k*x
      a.ring(0,.25,0,5*k,sky,0,'整圆')
      a.rod([u,-1.73,.12],[u,2.16,.12],.031,cream,1,'固定横坐标')
      if(y)a.ball(u,.25-k*y,.17,.118,red,1,'下方交点')
      a.ball(u,.25+k*y,.16,.122,gold,1,'非负高度')
      a.path(range(73).map(i=>[5*k*Math.cos(i*pi/72),.25+5*k*Math.sin(i*pi/72),.14]),green,2,.055,'上半圆')
      a.ring(u,.25+k*y,.3,.18,gold,2,'所取高度')
      result(a,'y = √(25 − x²)    −5 ≤ x ≤ 5')
    }}
  }),
  adjust('先给一列对应 · 必须先找到统一公式吗',['第三个位置的高度',1,6,5],['逐点','查找','定义'],n=>({
    steps:['只给出五个允许的输入，依次指定五个高度。各点之间没有数据，不连线。','取第三个输入，查到的高度是'+n+'。可以调整它而保持其余四个位置不变。','每个允许的输入都有唯一输出，就已经确定了一个函数。输出值可以重复。'],
    demo:a=>{
      const g=plot(a,[-.6,5.6,-.6,7])
      for(const [i,v] of [4,2,n,1,4].entries())g.mark(i+1,v,0,sky)
      g.project(3,n,1)
      a.move(a.ball(g.X(3),g.Y(0),.16,.13,gold,1,'第三个位置'),1,[g.X(3),g.Y(n),.16])
      for(const x of [1,5])a.ring(g.X(x),g.Y(4),.19,.174,green,2,'不同输入同值')
      result(a,'f(3) = '+n+'   f(1) = f(5) = 4')
    }
  })),
  adjust('狄利克雷的例子 · 规则不靠画一条线',['分母中的倍数',1,9,3],['分组','无理输入','输出'],n=>{
    const [x,y]=historyPair(n)
    return {steps:['用一八三七年的一个例子，在零到一之间，有理数对应零，无理数对应一。','二分之一加上'+10*n+'分之一仍是有理数。若把分子一换成根号二，和就是无理数。','两个输入约为'+roundTrig(x,4)+'和'+roundTrig(y,4)+'，高度分别为零和一。分类依据是精确表达式，不能看四舍五入的小数。'],demo:a=>{
      const g=plot(a,[0,1,-.2,1.3])
      g.mark(x,0,0,sky)
      a.move(a.ball(g.X(y),g.Y(0),.24,.126,gold,1,'无理数对应一'),1,[g.X(y),g.Y(1),.24])
      for(const i of [x,y])a.ring(g.X(i),g.Y(i===x?0:1),.23,.18,green,2,'精确分类')
      result(a,'有理 → 0    无理 → 1')
    }}
  }),
  adjust('采样的局限 · 为什么网格漏掉一整类输入',['等分数',2,12,6],['等分','补点','比较'],n=>({
    steps:['把零到一等分成'+n+'个小区间。所有分点都是整数除以整数。','按有理数取零、无理数取一的规则，只画这些点，看起来高度全是零。','每个小区间里从左端向右移区间长度的根号二分之一，就得到无理数，高度是一。有限采样不能代替定义。'],
    demo:a=>{
      const g=plot(a,[-.1,1.1,-.22,1.3])
      for(const i of range(n+1)){
        const x=i/n
        a.rod(g.point(x,0),g.point(x,-.07),.021,cream,0,'等分点')
        g.mark(x,0,1,sky)
        if(i<n){
          const u=(i+1/Math.SQRT2)/n
          a.move(a.ball(g.X(u),g.Y(0),.17,.099,gold,2,'区间内的无理数'),2,[g.X(u),g.Y(1),.17])
        }
      }
      result(a,'分点全在 0 层 · 区间内还有 1 层')
    }
  })),
]
