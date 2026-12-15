import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { endPoint } from './setLabB.ts'

export const splitLine=(x:number)=>x<=-1||x>2?undefined:x<0?-x:x<1?2*x:x
function drawPieces(a:Stage){
  const g=plot(a,[-1.35,2.35,-.39,2.63])
  g.curve(x=>-x,-1,0,0,sky,'第一段不含两端')
  g.mark(-1,1,0,sky,true)
  g.curve(x=>2*x,0,1,1,green,'第二段含零不含一')
  g.mark(0,0,1,green);g.mark(1,2,1,green,true)
  g.curve(x=>x,1,2,2,gold,'第三段含一和二')
  g.mark(1,1,2,gold);g.mark(2,2,2,gold)
  return g
}
export const compareInputsB:Entry[]=[
  adjust('约分后是同一条直线 · 原点该不该补上',['试代整数',-4,4,0],['化简','缺口','定义域'],n=>({
    steps:['输入的平方除以输入，约分的前提是输入不为零。','对照直接输出原数的函数。输入'+n+'时，'+(n?'两个式子的结果都是'+n+'。':'前者的图象缺少原点，后者却有零这个值。'),'哪怕只差一个输入，定义域就不同，因此它们不是同一函数。'],
    demo:a=>{
      const g=plot(a,[-5,5,-5,5])
      g.curve(x=>x,-5,-.16);g.curve(x=>x,.16,5);g.mark(0,0,0,red,true)
      g.trace(x=>x,-4,n,1,green)
      a.ring(g.X(n),g.Y(n),.21,.21,gold,2,'直线上的点')
      a.ball(g.X(0),g.Y(0),.23,.078,green,2,'只有原数函数包含原点')
      result(a,'x² / x = x    (x ≠ 0)')
    }
  })),
  adjust('同样约分 · 为什么平方加一不会挖掉点',['试代整数',-3,3,2],['因式','非零','相同'],n=>({
    steps:['四次方减一可以分解成平方加一乘平方减一。','输入'+n+'，分母是'+(n*n+1)+'。即使输入为零，分母也等于一，始终为正。','可以对所有实数约分，得到平方减一。两个函数的定义域和对应规则完全相同。'],
    demo:a=>{
      const g=plot(a,[-3.4,3.4,-2,11]),f=(x:number)=>x*x-1
      g.curve(f,-3,3);g.curve(x=>x*x+1,-3,3,1,green,'分母始终正')
      g.trace(x=>x*x+1,-3,n)
      a.move(a.ball(g.X(n),g.Y(n*n+1),.17,.139,gold,2,'约分后的值 '+f(n)),2,g.point(n,f(n)))
      result(a,'(x⁴ − 1)/(x² + 1) = x² − 1    x ∈ ℝ')
    }
  })),
  adjust('定义域相同就够了吗 · 负输入能看出差别',['输入值',-4,4,-2],['比较','折起','判定'],n=>({
    steps:['第一条规则先平方再开方，等于绝对值。第二条规则直接取原数，都允许实数输入。','输入'+n+'，得到'+Math.abs(n)+'与'+n+'。'+(n<0?'它们互为相反数。':'这次相等，还要检验负数。'),'负数部分的图象不同。要判定同一函数，输入集合相同后还要逐个输入的结果都相等。'],
    demo:a=>{
      const g=plot(a,[-5,5,-5,5])
      g.curve(x=>x,-5,5)
      const pts=range(18).map(j=>g.point(-j/4,-j/4))
      for(const [i,[x,y]] of pts.entries()){
        const b=a.ball(x,y,.1,.058,green,1,'负数部分绕横轴翻转')
        a.animate(1,t=>{b.position.y=g.Y(0)+(y-g.Y(0))*Math.cos(t*Math.PI);b.position.z=.1+i*.068*Math.sin(t*Math.PI)})
      }
      g.mark(n,n,2,gold);a.ring(g.X(n),g.Y(Math.abs(n)),.24,.194,green,2,'绝对值')
      result(a,'√(x²) = |x|    x < 0 时 |x| ≠ x')
    }
  })),
  adjust('八除以平方 · 两个闭端点怎样换位置',['输入的十倍',10,20,15],['范围','倒数','值域'],n=>{
    const x=n/10,y=8/(x*x)
    return {steps:['输入在一到二的闭区间上，平方在一到四之间，始终为正。','同一个正分子除以越来越大的正分母，商逐渐减小。当前输入'+x+'，商约为'+roundTrig(y)+'。','输入一得到八，输入二得到二。反过来，取二到八之间任意值，用八除以它再开平方，都能找回允许的输入。'],demo:a=>{
      const g=plot(a,[-.25,2.4,-1,9])
      g.curve(t=>8/t**2,1,2);g.trace(t=>8/t**2,1,x)
      for(const u of [1,2])g.mark(u,8/u**2,1,green)
      a.rod(g.point(0,2),g.point(0,8),.053,green,2,'闭区间二到八')
      a.move(a.ball(g.X(x),g.Y(y),.16,.145,gold,2,'投到纵轴'),2,g.point(0,y))
      result(a,'x ∈ [1, 2]    8/x² ∈ [2, 8]')
    }}
  }),
  adjust('负号写在根号外 · 零能不能取到',['非负输入',0,9,4],['开方','取反','反求'],n=>{
    const r=Math.sqrt(n)
    return {steps:['算术平方根非负，取输入'+n+'，开平方约为'+roundTrig(r)+'。','根号外再取相反数，输出约为'+roundTrig(-r)+'。输入为零时，输出恰好为零。','任意非正数先平方，再代入这条规则，都能回到原数，所以值域是所有非正实数。'],demo:a=>{
      const g=plot(a,[-1,10,-3.5,3.5])
      for(const d of [1,-1])a.path(range(73).map(j=>g.point((j/24)**2,d*j/24)),d>0?sky:green,d>0?0:1,.033,d>0?'非负平方根':'取相反数')
      a.move(a.ball(g.X(n),g.Y(r),.13,.152,gold,1,'关于横轴对称'),1,g.point(n,-r))
      a.rod(g.point(0,0),g.point(0,-3.5),.039,green,2,'纵轴负半轴含零')
      a.ring(g.X(n),g.Y(-r),.21,.213,cream,2,'函数值')
      result(a,'y = −√x    y ≤ 0')
    }}
  }),
  ...[true,false].map((negative):Entry=>adjust(negative?'负数减去向下取整 · 为何不是零点三':'正小数与根号三 · 剩余部分如何定位',negative?['选第几个负数',1,2,1]:['选第三项或第四项',3,4,4],['定位','左端','余量'],n=>{
    const x=[-5.3,-2.3,2.1,Math.sqrt(3)][n-1],m=Math.floor(x)
    return {steps:['题中第'+n+'个输入是'+(n===4?'根号三，大约一点七三二':x)+'。找不超过它的最大整数。','落在'+m+'和'+(m+1)+'之间，所以取左端的'+m+'。','从原数减去左端整数，得到'+(n===4?'根号三减一，约为':'')+roundTrig(x-m,5)+'。余量总在零到一之间，取零不取一。'],demo:a=>{
      const pos=axis(a,negative?-6:0,negative?0:4,-.84)
      a.ball(pos(x),1.52,.12,.136,gold,0,'原数 '+roundTrig(x))
      a.rod([pos(m),1.52,0],[pos(m),-.84,0],.023,green,1,'向下取整 '+m)
      segment(a,pos(m),pos(x),.67,1,green,'余量 '+roundTrig(x-m))
      a.move(a.ball(pos(x),.67,.17,.104,gold,2,'放大为单位区间内的长度'),2,[-3+6*(x-m),-.11])
      segment(a,-3,3,-.11,2,cream,'一个单位的放大尺')
      endPoint(a,3,-.11,false,2,cream)
      result(a,n===4?'√3 − 1 ≈ 0.73205':x+' − ('+m+') = '+roundTrig(x-m))
    }}
  })),
  ...[true,false].map((flip):Entry=>adjust(flip?'把整段输入换成相反数 · 哪一项变号':'横坐标加一再代入 · 不能只给一次项加一',['输入的两倍',-4,2,1],['代入','展开','位置'],n=>{
    const x=n/2,f=(t:number)=>-2*t*t+t,h=(t:number)=>f(flip?-t:t+1)
    return {steps:[flip?'原式是负二倍平方加输入。每处输入都换为相反数，二次项不变，一次项变号。':'负二要乘整个括号的平方，展开时交叉项是负四倍输入。再加输入和一。','代入'+x+'，原函数值为'+f(x)+'，变换后的值为'+h(x)+'。',flip?'变换后是负二倍平方减输入，两图关于纵轴对称。':'结果是负二倍平方减三倍输入再减一，整条曲线向左平移一个单位。'],demo:a=>{
      const g=plot(a,[-2.5,2.5,-11,2])
      g.curve(f,-2,2);g.curve(h,-2,flip?2:1,1,green,'换入新表达式')
      g.trace(h,-2,x)
      a.move(a.ball(g.X(flip?-x:x+1),g.Y(h(x)),.21,.128,gold,2,'同一高度'),2,g.point(x,h(x)))
      result(a,flip?'f(−x) = −2x² − x':'f(x + 1) = −2x² − 3x − 1')
    }}
  })),
  adjust('已知输入加一后的结果 · 求四处的值',['想查询的输入',0,6,4],['对齐','倒推','求值'],n=>({
    steps:['已知输入位置写的是一个数加一，输出为这个数的两倍减三。想查询的是'+n+'。','把括号整体设成'+n+'，原来的数等于'+(n-1)+'。','算得函数值为'+(2*n-5)+'。特别地，求四处的值先要代三，结果也是三。'],
    demo:a=>{
      const x=axis(a,-1,6,-.85)
      a.ball(x(n),1.58,.18,.146,gold,0,'目标输入')
      a.move(a.ball(x(n),1.58,.16,.138,sky,1,'向左一格'),1,[x(n-1),.58])
      a.rod([x(n-1),.58,0],[x(n-1),-.85,0],.036,green,2,'代入右侧表达式')
      result(a,'f('+n+') = 2 × ('+(n-1)+') − 3 = '+(2*n-5))
    }
  })),
  adjust('反求一般式 · 一次函数的截距变成多少',['输入',-2,5,0],['换元','整理','回查'],n=>({
    steps:['用新变量表示旧变量加一，旧变量就等于新变量减一。','右式换成两倍新变量减五。新输入为'+n+'时，结果是'+(2*n-5)+'。','再把新输入写成旧数加一，就得到两倍旧数减三，正好回到题设。'],
    demo:a=>{
      const g=plot(a,[-3.3,5.5,-10,8])
      g.curve(x=>2*x-3,-3,4,0,sky,'题给关系')
      g.curve(x=>2*x-5,-2,5,1,green,'反求后的函数')
      g.trace(x=>2*x-5,-2,n)
      a.rod(g.point(n-1,2*n-5),g.point(n,2*n-5),.053,gold,2,'向右一格')
      result(a,'f(x + 1) = 2x − 3    ⇒    f(x) = 2x − 5')
    }
  })),
  adjust('三段直线怎样拼 · 输入一落在哪一段',['输入的四倍',-4,8,4],['左段','中段','右段'],n=>{
    const x=n/4,v=splitLine(x)
    return {steps:['负一与零之间取输入的相反数。负一不在定义域内，零另有归属。','从零开始到一之前取两倍输入。在横坐标一处，第二段的高度二要画空心圈。','第三段从一到二，都取输入本身。本次输入'+x+(v===undefined?'，没有定义。':'，得到'+v+'。')],demo:a=>{
      const g=drawPieces(a)
      a.rod(g.point(x,-.23),g.point(x,2.17),.023,cream,1,'当前横坐标')
      a.ring(g.X(x),g.Y(v??1),.23,.205,v===undefined?red:gold,2,v===undefined?'未取到':'读数 '+v)
      result(a,'D = (−1, 2]    '+(v===undefined?'无定义':'f('+x+') = '+v))
    }}
  }),
  adjust('空心点的高度 · 能否在别处取到',['目标高度的两倍',0,5,4],['左段','中段','并集'],n=>{
    const v=n/2,xs=[...(v>0&&v<1?[-v]:[]),...(v<2?[v/2]:[]),...(v>=1&&v<=2?[v]:[])]
    return {steps:['先看高度是否落在第一段的零与一之间，两个端点都不在第一段。','第二段覆盖从零开始、不含二的高度。第三段把一到二全部补入。','选高度'+v+'，'+(xs.length?'能取到，输入可为'+xs.join('或')+'。':'取不到。')+'虽然一处的高度二落空，在二处却能取到，所以值域是零到二的闭区间。'],demo:a=>{
      const g=drawPieces(a)
      a.rod(g.point(-1.23,v),g.point(2.23,v),.027,cream,2,'水平检查')
      for(const x of xs)a.ring(g.X(x),g.Y(v),.23,.188,gold,2,'输入 '+x)
      result(a,'S = [0, 2]    y = '+v+'    '+xs.length+' 个原像')
    }}
  })
]
