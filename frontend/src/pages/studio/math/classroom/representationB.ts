import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { sky,gold,green,cream,range } from './stage.ts'
import { plot } from './functions.ts'
import { innovationIndex } from './frustumFunctionB.ts'
import { endPoint } from './setLabB.ts'

export const representationB:Entry[]=[
  adjust('把表格变成点集 · 值域里包括中间的小数吗',['表中年份',2008,2015,2013],['输入集合','查表','投影'],n=>({
    steps:['定义域只取表中从二零零八到二零一五的八个年份。每个年份对应一个点。','按教材的历史数据，'+n+'年对应'+innovationIndex[n-2008]+'。','把所有点向纵轴投影，得到八个指数值。两点之间的小数不一定被取到，值域不是连续区间。'],
    demo:a=>{
      for(const [j,v] of innovationIndex.entries()){
        const x=-2.77+j*.93,y=-1.23+(v-116)*.054
        a.ball(x,y,.03,.101,sky,0,(j+2008)+' 年 '+v)
        a.label(String(j+2008),[x,-1.66],0,.235)
        if(j===n-2008)a.ring(x,y,.12,.216,gold,1,'选中的记录')
        a.move(a.ball(x,y,.19,.08,green,2,'值域元素 '+v),2,[-3.55,y])
      }
      a.rod([-3.55,-1.53,0],[-3.55,2,0],.022,cream,0,'指数')
      result(a,'f('+n+') = '+innovationIndex[n-2008])
    }
  })),
  adjust('两个截距 · 为什么足够确定这条图线',['输入',-2,3,1],['纵轴','横轴','直线'],n=>({
    steps:['输出等于一减输入。输入零，输出一，在纵轴上标点。','令输出为零，得到输入一，在横轴上标点。','已知是一次函数，两点能够确定直线。试输入'+n+'，输出为'+(1-n)+'。'],
    demo:a=>{
      const g=plot(a,[-3,4,-3,4])
      g.mark(0,1,0);g.mark(1,0,1,green)
      g.curve(x=>1-x,-3,4,2);g.trace(x=>1-x,0,n,2)
      result(a,'y = −x + 1    ('+n+', '+(1-n)+')')
    }
  })),
  adjust('解析式、表格和图象 · 它们说的是同一个对应吗',['列举的正输入上限',1,4,3],['规则','列表','描点'],n=>({
    steps:['把输入限制为从一到'+n+'的整数。输出是输入的两倍加一。','对每个输入算一次，最后一列为'+n+'与'+(2*n+1)+'。','把每一列的两个数分别当作横纵坐标。图上只有'+n+'个点，不能因为解析式是一次式就把点连起来。'],
    demo:a=>{
      const g=plot(a,[-2,5,-1,11])
      for(const i of range(n)){
        const y=2*i+3,x=i+1
        a.ball(g.X(x),g.Y(0),.12,.095,gold,0,'输入 '+x)
        a.label(String(x),[g.X(x),g.Y(0)-.28],0,.31)
        a.label(String(y),[g.X(0)-.42,g.Y(y)],1,.33)
        a.move(a.ball(g.X(0),g.Y(y),.17,.116,green,1,'输出 '+y),2,g.point(x,y))
      }
      result(a,'f(x) = 2x + 1    x ∈ {'+range(n).map(i=>i+1).join(', ')+'}')
    }
  })),
  adjust('阶梯水费反推用量 · 哪一段能用七元单价',['年用量（立方米）',150,260,260],['水量','分段','反推'],n=>{
    const fee=n<=180?5*n:900+7*(n-180)
    return {steps:['只按教材历史示例，范围限定零到二百六十立方米。第一百八十立方米用完，累计九百元。','用量'+n+'立方米，费用为'+fee+'元。'+(n<=180?'全部按每立方米五元计算。':'仅超出的'+(n-180)+'立方米按每立方米七元计算。'),'反求时，九百元以内除以五。再往上先扣九百，余数除七，再加一百八十。题中上限是1460元。'],demo:a=>{
      const g=plot(a,[-10,280,-100,1600])
      g.curve(x=>5*x,0,180);g.curve(x=>7*x-360,180,260,1,green,'超过一百八十的部分')
      g.mark(180,900,1);g.mark(260,1460,1)
      a.move(a.ball(g.X(0),g.Y(fee),.19,.123,gold,1,'费用 '+fee),1,g.point(n,fee))
      a.rod(g.point(n,fee),g.point(n,0),.031,gold,2,'用量 '+n)
      result(a,'f('+n+') = '+fee+' 元')
    }}
  }),
  adjust('取整表 · 负一点五到底落在哪一级',['表中第几项',1,5,4],['选数','左闭右开','取整'],n=>{
    const x=[6.89,5,Math.PI,-1.5,-2][n-1],v=Math.floor(x),s=n===3?'圆周率':String(x)
    return {steps:['输入选'+s+'，要找不超过它的最大整数。','它落在从'+v+'到'+(v+1)+'的区间，左端点能取，右端点不能取。','因此向下取整得'+v+'。五项依次为六、五、三、负二、负二。定义域是实数集，值域是整数集。'],demo:a=>{
      const h=axis(a,-3,8,-1.14)
      for(const i of range(11)){
        const u=i-3,y=-.54+i*.248,c=u===v?gold:sky
        segment(a,h(u)+.04,h(u+1)-.07,y,0,c,'取整值 '+u)
        endPoint(a,h(u),y,true,0,c);endPoint(a,h(u+1),y,false,0,c)
      }
      const y=-.54+(v+3)*.248
      a.move(a.ball(h(x),-1.14,.19,.119,green,1,'输入 '+s),1,[h(x),y])
      a.ring(h(v),y,.19,.199,gold,2,'向下取整 '+v)
      result(a,'['+(n===3?'π':s)+'] = '+v)
    }}
  }),
  adjust('常数七 · 无穷多输入对应几个数',['输入',-4,4,2],['输入','水平线','值域'],n=>({
    steps:['每个实数都能输入。先取'+n+'。','不管输入怎么变，输出都是七，所以图象是平行于横轴的直线。','图象上有无穷多个点，值域里只有七一个元素。'],
    demo:a=>{
      const g=plot(a,[-5,5,-1,9]);g.mark(n,0,0)
      g.curve(()=>7,-5,5,1);g.trace(()=>7,-4,n)
      a.move(a.ball(g.X(n),g.Y(7),.17,.128,green,2,'所有高度都相同'),2,g.point(0,7))
      result(a,'f(x) = 7    S = {7}')
    }
  })),
  adjust('平方根怎样描点 · 先选好算的横坐标',['希望得到的整数高度',0,4,3],['范围','平方','描点'],n=>({
    steps:['横坐标在根号下，不能为负。算术平方根也非负。','若想得到高度'+n+'，就取横坐标'+n*n+'。比如横坐标九对应高度三。','用零、一、四、九、十六做横坐标标点。曲线从原点开始，定义域和值域都是全体非负实数。'],
    demo:a=>{
      const g=plot(a,[-1,17,-.5,4.5])
      for(const j of range(5))g.mark(j*j,j,0,sky)
      a.move(a.ball(g.X(n*n),g.Y(0),.17,.133,gold,1,'纵坐标 '+n),1,g.point(n*n,n))
      a.path(range(97).map(i=>g.point((i/24)**2,i/24)),green,2,.031,'平方根曲线')
      result(a,'√'+n*n+' = '+n+'    x ≥ 0')
    }
  })),
  adjust('输入换成一整个括号 · 到底谁被平方',['原输入',-2,4,2],['原函数','换输入','比较'],n=>({
    steps:['规则是输入平方。输入'+n+'先得到'+n*n+'。','把输入改成原数减一，即'+(n-1)+'。整个括号参与平方，得到'+(n-1)**2+'。','这与先平方再减一不同。一般展开式是平方减两倍输入再加一。'],
    demo:a=>{
      const g=plot(a,[-3.3,4.5,-1,17]);g.curve(x=>x*x,-3,4)
      g.mark(n,n*n,0);g.trace(x=>x*x,n,n-1)
      a.ring(g.X(n-1),g.Y((n-1)**2),.2,.174,green,2,'使用新输入')
      result(a,'f('+n+' − 1) = '+(n-1)**2+'    f(x − 1) = x² − 2x + 1')
    }
  })),
  ...[false,true].map((reverse):Entry=>adjust(reverse?'已知平移后的式子 · 如何找回原函数':'横坐标减一 · 为什么图象向右移动',['原曲线上的横坐标',-2,2,0],['起点','代换','方向'],n=>{
    const d=reverse?-1:1
    return {steps:[reverse?'已知自变量减一作为输入时，输出等于原自变量的平方。把整个输入记作新变量。':'要让新表达式里的输入仍等于原来的数，横坐标就要先加一。','从平方曲线的点出发，横坐标'+n+'移到'+(n+d)+'，高度仍是'+n*n+'。',reverse?'新变量加一才是旧的自变量。原函数是输入加一的平方，图象从平方曲线左移一格。':'输入减一再平方，图象右移一格。定义域相同，但与原来的平方函数对应关系不同。'],demo:a=>{
      const g=plot(a,[-4,4,-1,7])
      g.curve(x=>x*x,-2.5,2.5)
      g.curve(x=>(x-d)**2,d-2.5,d+2.5,1,green,'平移以后')
      a.move(a.ball(g.X(n),g.Y(n*n),.16,.13,gold,1,'高度不变'),1,g.point(n+d,n*n))
      a.rod(g.point(n,n*n),g.point(n+d,n*n),.043,cream,2,'平移一格')
      result(a,reverse?'f(x − 1) = x²    ⇒    f(x) = (x + 1)²':'f(x) = x²    ⇒    f(x − 1) = (x − 1)²')
    }}
  }))
]
