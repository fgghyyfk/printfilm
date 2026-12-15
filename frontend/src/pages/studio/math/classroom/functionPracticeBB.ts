import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { reflect } from './reflectRuleB.ts'

const valley=(x:number)=>x*x-2*Math.abs(x)-1
export const functionPracticeBB:Entry[]=[
  adjust('从哪里开始取倒数 · 闭射线的左端',['左端点',-2,3,1],['射线','零点','限制'],n=>({
    steps:['定义域含左端点'+n+'和比它大的所有实数。','这条射线'+(n<=0?'包含零，零没有倒数。':'完全在正侧，每个数都能取倒数。'),'只有左端点严格大于零，对应关系才能成为整条射线上的函数。'],
    demo:a=>{
      const g=plot(a,[-3,5,-4,4]);g.curve(x=>1/x,-3,-.25);g.curve(x=>1/x,.25,5)
      segment(a,g.X(n),g.X(5),-1.25,1,gold,'指定输入范围')
      g.mark(0,0,2,red,true)
      a.rod(g.point(n,-4),g.point(n,4),.032,n>0?green:red,2,'左端点')
      result(a,'[a, +∞)    要求 a > 0')
    }
  })),
  adjust('目标四分之一 · 三个候选留下谁',['候选序号',1,3,3],['分段','验根','结果'],n=>{
    const x=[-.5,.5,1/32][n-1]
    return {steps:['输入不大于一时取平方，超过一时取八倍。令输出等于四分之一。','平方段给出正负二分之一，八倍段算出三十二分之一。当前检查'+x+'，'+(n===3?'不超过一，不能套用八倍，要舍去。':'满足平方段的条件。'),'因此只有正负二分之一两个解。先解各段的方程，再核对各自的范围。'],demo:a=>{
      const g=plot(a,[-1.5,1.5,-1,10])
      g.curve(t=>t*t,-1.5,1);g.curve(t=>8*t,1,1.25,0,green);g.mark(1,8,0,green,true)
      g.curve(()=>.25,-1.5,1.5,1,gold)
      a.move(a.ring(g.X(x),g.Y(.25),.18,.153,n===3?red:gold,1,'候选'),1,[g.X(x),g.Y(x*x),.18],.62)
      for(const d of [-.5,.5])g.mark(d,.25,2,green)
      result(a,'x² = 1/4    x = ±1/2')
    }}
  }),
  adjust('二除以平方根 · 反求全部正输出',['目标输出',1,6,2],['限制','反求','范围'],y=>{
    const x=4/y**2
    return {steps:['根号内非负，分母不能为零，所以输入必须严格大于零，结果也一定为正。','想得到'+y+'，令平方根等于二除以它，再平方，输入约为'+roundTrig(x)+'。','任意正输出都能这样反求。定义域和值域都是正半轴。'],demo:a=>{
      const g=plot(a,[-.4,5,-.7,7]);g.curve(t=>2/Math.sqrt(t),.09,5)
      g.trace(t=>2/Math.sqrt(t),5,x)
      g.mark(x,y,2,green);g.project(x,y,2)
      result(a,'x = 4/y² ≈ '+roundTrig(x))
    }}
  }),
  adjust('三倍减四 · 把值域退回定义域',['指定输出',-10,5,-4],['逆运算','端点','区间'],y=>{
    const x=(y+4)/3
    return {steps:['输出为'+y+'，先加四再除以三，输入约为'+roundTrig(x)+'。','把值域两个端点负十和五分别退回，得到负二和三。','直线严格递增，每个中间值都对应唯一输入，定义域就是从负二到3的闭区间。'],demo:a=>{
      const g=plot(a,[-3,4,-11,7]);g.curve(t=>3*t-4,-2,3)
      a.move(a.ball(g.X(0),g.Y(y),.16,.123,gold,1,'反求输入'),1,g.point(x,y))
      segment(a,g.X(-2),g.X(3),g.Y(0),2,green,'定义域')
      g.mark(x,0,2,gold)
      result(a,'−10 ≤ 3x − 4 ≤ 5    ⇔    −2 ≤ x ≤ 3')
    }}
  }),
  adjust('分段直线在哪里高于横轴',['输入的两倍',-4,7,3],['零左侧','零右侧','投影'],n=>{
    const x=n/2,y=x<=0?x-1:2*x-3
    return {steps:['输入不大于零时，用原数减一，始终在横轴下方，零处是实心点。','正数用两倍输入减三。选'+x+'，按所在段得到'+y+'。','只有输入大于一点五时输出才为正。等于一点五时输出为零，必须排除。'],demo:a=>{
      const g=plot(a,[-3,4,-4,5])
      g.curve(t=>t-1,-3,0);g.mark(0,-1,0,sky)
      g.curve(t=>2*t-3,0,4,1,green);g.mark(0,-3,1,green,true)
      g.mark(x,y,1,gold)
      segment(a,g.X(1.5),g.X(4),g.Y(0),2,gold,'正值投影')
      g.mark(1.5,0,2,red,true)
      result(a,'f(x) > 0    ⇔    x > 3/2')
    }}
  }),
  adjust('先减二再取倒数 · 两侧怎样变化',['距二的格数',1,4,2],['平移','同侧','判定'],n=>({
    steps:['排除二。以二为界，把定义域分成左右两个区间。','离二左右各'+n+'格，分母分别为负'+n+'和正'+n+'，输出异号。','同侧任取两点，两分母乘积为正，变化率为这个积的负倒数。因此两个区间分别递减。'],
    demo:a=>{
      const g=plot(a,[-3,7,-4,4]),f=(x:number)=>1/(x-2)
      a.rod(g.point(2,-4),g.point(2,4),.026,cream,0,'排除二')
      g.curve(f,-3,1.74);g.curve(f,2.26,7)
      g.trace(f,2-n,1.74,1);g.trace(f,2.26,2+n,2,green)
      result(a,'(−∞, 2) ↘     (2, +∞) ↘')
    }
  })),
  adjust('开方再取倒数 · 大小顺序反转几次',['较大输入',2,9,4],['开方','倒数','递减'],n=>({
    steps:['两个不同正数从小到大排列。取一和'+n+'，开平方保持原顺序。','两个平方根都为正，取倒数后顺序反转，后一个结果约为'+roundTrig(1/Math.sqrt(n))+'。','所以平方根的倒数在正半轴上严格递减。'],
    demo:a=>{
      const g=plot(a,[-1,10,-.5,3.4])
      g.curve(Math.sqrt,0,9);g.trace(Math.sqrt,1,n)
      g.curve(x=>1/Math.sqrt(x),.1,9,2,green)
      a.move(a.ball(g.X(n),g.Y(Math.sqrt(n)),.16,.119,gold,2,'取倒数'),2,g.point(n,1/Math.sqrt(n)))
      result(a,'1/√'+n+' ≈ '+roundTrig(1/Math.sqrt(n))+' < 1')
    }
  })),
  ...[[-2,4],[-3,3]].map(([l,r],i)=>adjust(i?'负三和三 · 到轴距离相同吗':'负二与四 · 谁更靠近轴',['正系数',1,5,2],['配方','距离','比较'],k=>{
    const f=(x:number)=>k*x*x-2*k*x-3
    return {steps:['令二次项系数为正数'+k+'，一次项系数为它的负二倍，常数为负三。对称轴是横坐标一。','输入'+l+'和'+r+'，输出分别为'+f(l)+'和'+f(r)+'。',i?'负三距轴四格，三距轴两格。开口向上，所以前者大于后者。':'两点距轴都是三格。无论正系数怎样变化，两个值总相等。'],demo:a=>{
      const g=plot(a,[-4,6,-12,76])
      g.curve(f,-3,5);a.rod(g.point(1,-11),g.point(1,75),.026,cream,0,'对称轴')
      for(const x of [l,r])g.trace(f,1,x)
      for(const x of [l,r])a.rod(g.point(1,f(x)),g.point(x,f(x)),.044,x<0?gold:green,2,'距轴的距离')
      result(a,'f('+signed(l)+') '+(i?'>':'=')+' f('+r+')')
    }}
  })),
  adjust('平方展开后 · 哪个系数必须消失',['参数',-1,5,2],['展开','配对','必要充分'],n=>({
    steps:['输入减一的平方，加参数乘输入，再加二。展开后一次项系数为参数减二。','参数为'+n+'时，一次项系数为'+(n-2)+'。正负一处的函数值之差是'+2*(n-2)+'。','偶函数要求这两个值相同，参数只能为二。代回得到平方加三，确实是偶函数。'],
    demo:a=>{
      const g=plot(a,[-4,4,-3,23]),f=(x:number)=>x*x+(n-2)*x+3
      g.curve(f,-3,3);g.trace(f,-1,1)
      g.curve(x=>x*x+3,-3,3,2,green)
      for(const x of [-1,1])g.mark(x,f(x),2,gold)
      result(a,'f(1) − f(−1) = 2(a − 2)')
    }
  })),
  adjust('两段减一 · 合并成绝对值',['到零的距离',1,4,3],['右段','左段','偶性'],n=>({
    steps:['非负输入减一，零在这一段。输入'+n+'得到'+(n-1)+'。','负输入先取相反数再减一，代入'+(-n)+'也得到'+(n-1)+'。','合并后是绝对值减一。任意一对相反输入的结果相等，所以是偶函数。'],
    demo:a=>reflect(a,x=>Math.abs(x)-1,n,false,4,4)
  })),
  adjust('两谷一峰 · 绝对值二次式如何分段',['观察位置',-3,3,1],['配方','右侧','补全'],n=>({
    steps:['平方减二倍绝对值再减一，配成绝对值减一的平方再减二。','右侧从零到一递减，一以后递增。输入'+n+'时函数值为'+valley(n)+'。','偶性补出左侧，负一以前递减，负一到零递增。正负一处最小为负二，没有最大值。'],
    demo:a=>{
      const g=plot(a,[-4,4,-3,5])
      g.curve(valley,0,1);g.curve(valley,1,3.5,1,green)
      g.curve(valley,-3.5,-1,2,sky);g.curve(valley,-1,0,2,green)
      g.trace(valley,0,n,2);g.mark(n,valley(n),2,gold)
      result(a,'f(x) = (|x| − 1)² − 2 ≥ −2')
    }
  })),
  adjust('双谷曲线 · 水平线从下往上扫',['目标高度',-3,3,-1],['取值','反求','零点'],n=>{
    const xs=n< -2?[]:[...new Set([1+Math.sqrt(n+2),1-Math.sqrt(n+2)].filter(x=>x>=0).flatMap(x=>[x,-x]))]
    return {steps:['令绝对值减一的平方再减二等于'+n+'。','绝对值必须非负，反求后去重，共有'+xs.length+'个交点。最低高度负二处有两个交点。','值域从负二开始，向上无界。令输出为零，绝对值等于一加根号二，得到互为相反数的两个零点。'],demo:a=>{
      const g=plot(a,[-4,4,-4,5]);g.curve(valley,-3.5,3.5)
      a.move(a.box(0,g.Y(-4),.02,7.3,.052,.21,gold,1,'水平线'),1,[0,g.Y(n),.02])
      for(const x of xs)g.mark(x,n,2,green)
      for(const d of [-1,1])g.mark(d*(1+Math.SQRT2),0,2,red)
      result(a,'y = '+signed(n)+'   '+xs.length+' 个交点')
    }}
  })
]
