import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { multiple } from './radianScaleA.ts'

const {sin,cos}=Math,tau=2*pi

function repeat(a:Stage,f:(x:number)=>number,start:number,T:number,height:number){
  const g=plot(a,[Math.min(0,start-T*.24),start+T*2.18,-height,height])
  g.curve(f,start,start+T,0,sky)
  for(const i of range(49)){
    const x=start+T*i/48
    a.move(a.ball(g.X(x),g.Y(f(x)),.13,i%12?.052:.122,gold,1,'相邻周期的同高点'),1,[g.X(x+T),g.Y(f(x))])
  }
  g.curve(f,start+T,start+2*T,2,green)
  segment(a,g.X(start),g.X(start+T),-1.44,2,gold,'横向相差 '+roundTrig(T))
}
export const periodLabA:Entry[]=[
  adjust('非零平移 · 周期也可以为负',['整周数',-3,3,-1],['原值','平移','判定'],n=>({
    steps:['从六分之一倍圆周率处出发，正弦值是二分之一。','把输入增加'+n+'个整周，终点高度仍为二分之一。',n===0?'零不能作为周期。定义要求这个位移是非零常数。':'对任何输入，增加相同整圈数，正弦都保持原值。这个位移是'+(n<0?'负周期':'正周期')+'。'],
    demo:a=>{
      const g=plot(a,[-3*tau,3.25*tau,-1.25,1.25]),x=pi/6
      g.curve(sin,-3*tau,3.25*tau);g.mark(x,.5,0)
      a.move(a.ball(g.X(x),g.Y(.5),.26,.126,red,1,'保持高度'),1,[g.X(x+n*tau),g.Y(.5)])
      a.ring(g.X(x+n*tau),g.Y(.5),.22,.176,n?green:red,2,'检查位移是否为零')
      result(a,n?'T = '+multiple(2*n,1):'T ≠ 0')
    }
  })),
  ['周期也要检查定义域 · 截取一周的反例','截取 只保留零到二倍圆周率之间的闭区间。两个端点的正弦值都是零。','试移 给中间的圆周率加上二倍圆周率，得到三倍圆周率。它已经在定义域外。','结论 两端等高不够。有限闭区间内的函数，向右或向左平移一个非零量，至少有一个端点会越界。',a=>{
    const g=plot(a,[0,3.5*pi,-1.28,1.28])
    g.curve(sin,0,tau);g.mark(0,0,0);g.mark(tau,0,0)
    a.move(a.ball(g.X(pi),g.Y(0),.24,.137,gold,1,'平移输入'),1,[g.X(3*pi),g.Y(0)],.7)
    a.ring(g.X(3*pi),g.Y(0),.33,.23,red,2,'定义域外')
    segment(a,g.X(0),g.X(tau),-1.39,2,green,'有效范围')
    result(a,'π + 2π ∉ [0, 2π]')
  }],
  adjust('最小正周期 · 用相邻波峰排除更小的位移',['相隔峰数',1,4,2],['找峰','计距','最小'],n=>({
    steps:['正弦第一次在正半轴达到一，是在半个圆周率处。','向右找第'+n+'个后续波峰，峰间距离为'+2*n+'倍圆周率。','周期平移必须把波峰移到波峰。最近的两个波峰相隔二倍圆周率，它又确实是周期，所以是最小正周期。'],
    demo:a=>{
      const g=plot(a,[0,4.5*tau,-1.29,1.34])
      g.curve(sin,0,4.5*tau);g.mark(pi/2,1,0)
      for(const j of range(n))g.mark(pi/2+(j+1)*tau,1,1,gold)
      segment(a,g.X(pi/2),g.X(pi/2+n*tau),2,1,green,'峰间距离')
      segment(a,g.X(pi/2),g.X(pi/2+tau),-1.39,2,gold,'最小正周期')
      result(a,'T = '+multiple(n*2,1)+'   最小正周期 2π')
    }
  })),
  adjust('放大三倍会不会延长一周 · 纵向系数',['振幅',1,5,3],['基准','放大','比较'],n=>({
    steps:['先看正弦从一个向上的零点到下一个向上的零点。','把所有纵坐标乘'+n+'，波峰高度为'+n+'，零点位置不变。','非零倍数可以约掉，原有周期和放大后的周期完全一致。最小正周期为二倍圆周率。'],
    demo:a=>{
      const g=plot(a,[0,tau,-5.4,5.4])
      g.curve(sin,0,tau)
      for(const i of range(49)){
        const x=tau*i/48
        a.move(a.ball(g.X(x),g.Y(sin(x)),.14,.069,gold,1,'只改变高度'),1,[g.X(x),g.Y(n*sin(x))])
      }
      g.curve(x=>n*sin(x),0,tau,2,green);segment(a,g.X(0),g.X(tau),-1.42,2,sky,'原来的横向宽度')
      result(a,'y = '+n+' sin x，T = 2π')
    }
  })),
  ['余弦二倍角 · 内层走一周需要多远','代换 把二倍自变量看作一个新角。从零出发，余弦从最高点开始。','增量 自变量增加一个圆周率，角度增加二倍圆周率。右侧重复同一波形。','最小 更小的正位移不足以让内层走完一周，所以最小正周期是圆周率。',a=>{
    repeat(a,x=>cos(2*x),0,pi,1.34);result(a,'cos 2x    T = π')
  }],
  ['半速正弦与起始角 · 常数项会抵消','起点 正弦里面是二分之一倍自变量减六分之一倍圆周率，外面乘二。从三分之一倍圆周率起画。','平移 横向增加四倍圆周率，里面恰好多出二倍圆周率。常数项相减消去。','结论 幅度控制高度，起始角改变位置。最小正周期为四倍圆周率。',a=>{
    repeat(a,x=>2*sin(x/2-pi/6),pi/3,4*pi,2.4);result(a,'2sin(x/2 − π/6)    T = 4π')
  }],
  adjust('同角取反在图上怎样变 · 奇偶性的几何含义',['观察正弦或余弦',1,2,1],['半边','对称','验证'],n=>{
    const f=n===1?sin:cos
    return {steps:['先画出'+(n===1?'正弦':'余弦')+'在零到圆周率上的图象。',n===1?'把右边的点绕原点旋转半圈，两个坐标同时变号。':'把右边的点绕纵轴翻转半圈，纵坐标不变。',n===1?'对应负输入得到相反数，正弦为奇函数。':'相反的输入得到相同输出，余弦为偶函数。'],demo:a=>{
      const g=plot(a,[-pi,pi,-1.36,1.36])
      g.curve(f,0,pi)
      for(const j of range(37)){
        const x=pi*j/36,u=g.X(x),v=g.Y(f(x))-g.Y(0)
        const b=a.ball(u,g.Y(f(x)),.13,.063,gold,1,'对称点')
        a.animate(1,p=>{
          const c=cos(pi*p),s=sin(pi*p)
          b.position.set(c*u-(n===1?s*v:0),g.Y(0)+(n===1?s*u+c*v:v),.13+(n===2?s*u:0))
        })
      }
      g.curve(f,-pi,0,2,green);result(a,n===1?'sin(−x) = −sin x':'cos(−x) = cos x')
    }}
  }),
  adjust('同高不足以说明周期 · 选一个反例',['起始三十度的倍数',0,6,1],['观察','试移','反例'],k=>{
    const x=k*pi/6,h=2*pi/3
    return {steps:['取'+30*k+'度，正弦约为'+roundTrig(sin(x))+'。','增加一百二十度，正弦约为'+roundTrig(sin(x+h))+'。两处高度'+(k===1?'相等':'不相等')+'。','检验零这个输入，平移前为零，平移后为二分之根号三。因此三分之二倍圆周率不能作周期。'],demo:a=>{
      const g=plot(a,[0,tau,-1.35,1.37])
      g.curve(sin,0,tau);g.mark(x,sin(x),0)
      g.trace(sin,x,x+h,1);g.mark(x+h,sin(x+h),1,green)
      g.mark(0,0,2,red);g.mark(h,sin(h),2,red);g.project(h,sin(h),2,red)
      result(a,'sin 0 ≠ sin(2π/3)')
    }}
  }),
  adjust('内层系数的倒数 · 四组曲线比周期',['算例',1,4,1],['内层','周期','检验'],n=>{
    const w=[.75,4,2,1/3][n-1],v=[0,0,-pi/3,pi/4][n-1],f=(x:number)=>(n===3?.5:1)*(n===1||n===4?sin:cos)(w*x+v),T=tau/w
    return {steps:['第'+n+'式的自变量系数是'+['四分之三','四','二','三分之一'][n-1]+'。','把二倍圆周率除以这个系数，周期约为'+roundTrig(T)+'。','横向移动一个周期，内层角恰好增加一周。两段形状相同，起点在周期之间一一对应。'],demo:a=>{
      repeat(a,f,0,T,1.37)
      for(const j of range(n))a.ball(-3.2+j*.39,1.99,0,.093,cream,2,'第 '+n+' 式')
      result(a,['sin(3x/4)    T = 8π/3','cos 4x    T = π/2','½cos(2x − π/3)    T = π','sin(x/3 + π/4)    T = 6π'][n-1])
    }}
  }),
  adjust('和与积的奇偶性 · 试着把输入取反',['判断编号',1,4,4],['函数','对称点','判断'],n=>{
    const f=[(x:number)=>2*sin(x),(x:number)=>1-cos(x),(x:number)=>x+sin(x),(x:number)=>-sin(x)*cos(x)][n-1]
    const h=[2.4,2.4,4,.72][n-1],u=pi/3
    return {steps:[['两倍正弦，常数倍保留奇性。','一减余弦，常数和余弦都是偶函数。','自变量本身与正弦都是奇函数。','负正弦乘余弦，前者是奇函数，后者是偶函数。'][n-1],'输入三分之一倍圆周率，输出约为'+roundTrig(f(u))+'。输入取反，输出约为'+roundTrig(f(-u))+'。',n===2?'对任意输入，取反以后输出不变，图象关于纵轴对称。':'对任意输入，取反以后输出反号，图象关于原点对称。'],demo:a=>{
      const g=plot(a,[-pi,pi,-h,h])
      g.curve(f,0,pi);g.mark(u,f(u),0);g.mark(-u,f(-u),1,red)
      a.rod(g.point(u,f(u)),g.point(-u,f(-u)),.032,cream,1,'两点的连线')
      g.curve(f,-pi,0,2,green);result(a,n===2?'f(−x) = f(x)':'f(−x) = −f(x)')
    }}
  }),
  adjust('周期延拓 · 抛物线为什么每两格重来',['输入的两倍',0,12,7],['基本段','折回','读取'],n=>{
    const x=n/2,u=x%2,f=(t:number)=>(t%2-1)**2
    return {steps:['零到二之间，函数值是输入减一后的平方。已知最小正周期为二。','输入'+x+'，减掉'+Math.floor(x/2)+'个周期，得到'+u+'。','代入基本段，函数值为'+f(x)+'。在接缝处，零与二算出的值都是一。'],demo:a=>{
      const g=plot(a,[0,6,-.3,1.37])
      g.curve(f,0,2)
      for(const i of [2,4])g.curve(f,i,i+2,1,green)
      a.move(a.ball(g.X(x),g.Y(f(x)),.2,.142,gold,1,'相差整数个周期'),1,[g.X(u),g.Y(f(x))],.44)
      g.mark(x,f(x),2,red);a.ring(g.X(u),g.Y(f(x)),.26,.17,gold,2,'基本段取值')
      result(a,'f('+x+') = f('+u+') = '+f(x))
    }}
  }),
  adjust('周期公式的前提 · 振幅变成零会怎样',['振幅',0,4,0],['波形','试移','最小性'],n=>({
    steps:['考察振幅为'+n+'的正弦函数，内层角为三倍自变量加零点五。','横向平移三分之二倍圆周率，内层增加一周。'+(n?'若位移更小，波峰不会与下一个波峰重合。':'现在任意更小的位移也能重合。'),n?'振幅非零，最小正周期为三分之二倍圆周率。':'恒为零时，任意正数都是周期，找不到最小正周期。'],
    demo:a=>{
      const f=(x:number)=>n*sin(3*x+.5),g=plot(a,[0,tau,-4.65,4.65]),x=(pi/2-.5)/3
      g.curve(f,0,tau);g.mark(x,f(x),0)
      for(const j of [1,2])a.move(a.ball(g.X(x),g.Y(f(x)),.14,.126,j===1?green:red,j,'平移后高度'),j,[g.X(x+tau/(3*j)),g.Y(f(x+tau/(3*j)))],.31)
      result(a,n?'T = 2π/3':'任意 T > 0 均可')
    }
  })),
  adjust('一般周期函数横向压缩 · 必须是正弦吗',['输入放大倍数',1,4,2],['原周期','压缩','代入'],n=>{
    const f=(x:number)=>Math.abs(x%2-1)
    return {steps:['用周期为二的三角波试验。假定原函数所有输入增加一个周期后函数值不变。','现在输入先乘'+n+'，外面的横向间距就要除以'+n+'。','新周期是'+roundTrig(2/n)+'左右。一般地，输入放大为原来的正倍数，周期除以同一倍数。'],demo:a=>{
      const g=plot(a,[0,4,-.35,1.35])
      g.curve(f,0,4)
      for(const i of range(33)){const x=i/8;a.move(a.ball(g.X(x),g.Y(f(x)),.15,.068,gold,1,'横坐标缩小'),1,[g.X(x/n),g.Y(f(x))])}
      g.curve(x=>f(n*x),0,4,2,green)
      segment(a,g.X(0),g.X(2/n),-1.43,2,gold,'新周期')
      result(a,'g(x) = f('+n+'x)    T = 2/'+n)
    }}
  })
]
