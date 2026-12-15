import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { plot } from './functions.ts'
import { roundTrig } from './unitPointA.ts'

export const profit=(q:number)=>-20*q*q+2500*q-4000
export const marginal=(q:number)=>q>=1&&q<100&&Number.isInteger(q)?profit(q+1)-profit(q):undefined
const sales=(x:number)=>68*Math.sqrt(x)+100.6
export const campaign=(x:number)=>2*sales(x)-10*x

export const marginalB:Entry[]=[
  adjust('每月生产多少 · 从收入里扣除两项成本',['月产量',1,100,62],['收入','成本','利润'],n=>{
    const income=3000*n-20*n*n,cost=500*n+4000
    return {steps:['教材示例中，每月产量为一到一百之间的正整数。取'+n+'件，收入为'+income+'元。','成本是每件五百元，另加固定的四千元，共'+cost+'元。','收入减去成本，利润为'+profit(n)+'元。合并同类项得到负二十倍产量平方，加两千五百倍产量，再减四千。'],demo:a=>{
      const x=(v:number)=>-3.4+v*.00006
      for(const [i,v] of [income,cost,profit(n)].entries()){
        const y=1.55-1.21*i
        segment(a,x(0),x(v),y,i,[sky,red,green][i],'金额 '+v)
        a.label(v+' 元',[(x(0)+x(v))/2,y+.39],i,.38)
      }
      a.move(a.ball(x(income),1.55,.2,.106,gold,2,'扣除成本'),2,[x(profit(n)),-.87,.2])
      result(a,income+' − '+cost+' = '+profit(n))
    }}
  }),
  adjust('再生产一件 · 边际利润就是哪一段',['原产量',1,99,62],['相邻产量','作差','化简'],n=>({
    steps:['题中边际利润指产量增加一件后总利润的改变量。原来生产'+n+'件。','后一项'+profit(n+1)+'减前一项'+profit(n)+'，差为'+marginal(n)+'元。','固定成本抵消，平方差是两倍原产量加一。化简得到两千四百八十减四十倍原产量。'],
    demo:a=>{
      const g=plot(a,[-5,105,-5000,80000]);g.curve(profit,1,100)
      g.trace(profit,1,n)
      g.mark(n+1,profit(n+1),2,green)
      const delta=marginal(n)!
      if(delta)segment(a,0,delta/720,-1.45,2,delta>0?green:red,'增量标尺')
      a.ball(delta/720,-1.45,.16,.113,gold,2,'边际利润')
      result(a,'P('+(n+1)+') − P('+n+') = '+signed(delta))
    }
  })),
  adjust('产量上限一百 · 还能再多生产一件吗',['当前件数',96,100,100],['容量','下一件','定义域'],n=>({
    steps:['只看最后五个生产位置，左边已经有九十五件。当前总共'+n+'件。','下一件会达到'+(n+1)+'件，'+(n===100?'超过一百件的上限。':'仍在允许范围。'),'边际量需要相邻两次利润都有定义。原产量从一到九十九，不能把一百也放进来。'],
    demo:a=>{
      for(const i of range(5)){
        const x=-3.45+i*1.33
        a.box(x,-.7,0,1.21,.12,1.03,cream,0,'位置 '+(96+i))
        if(96+i<=n)a.box(x,-.2,0,1.04,.88,.86,sky,0,'已有产品')
        a.label(String(96+i),[x,-1.16],0,.38)
      }
      a.move(a.box(0,1.63,0,1.04,.88,.86,n===100?red:green,1,'新增一件'),1,[-3.45+(n-95)*1.33,-.2,0],.31)
      a.box(2.53,.16,0,.059,2.74,1,gold,2,'容量边界')
      result(a,n===100?'101 > 100    超出定义域':'第 '+(n+1)+' 件    可以计算')
    }
  })),
  adjust('连续顶点在六十二点五 · 只能取整数怎么办',['检查产量',58,67,63],['顶点','相邻整数','并列'],n=>({
    steps:['把利润式配方，得到七万四千一百二十五减二十倍产量与六十二点五之差的平方。','第'+n+'件对应的总利润为'+profit(n)+'元。半件不在允许的产量中。','六十二和六十三到对称轴距离相同，都是最优产量，总利润同为七万四千一百二十元。'],
    demo:a=>{
      const X=(q:number)=>(q-62.5)*.78,Y=(q:number)=>-1.07+(profit(q)-73700)/153
      a.path(range(91).map(i=>[X(58+i/10),Y(58+i/10),0]),sky,0,.027,'连续模型')
      a.rod([0,-1.45,0],[0,1.97,0],.025,cream,0,'对称轴')
      for(const i of range(10))a.ball(X(58+i),Y(58+i),.15,.099,58+i===n?gold:green,1,'整数产量 '+(58+i))
      for(const j of [62,63])a.move(a.ring(0,Y(62.5),.21,.164,gold,2,'并列最大值'),2,[X(j),Y(j),.21],.26)
      a.label(String(n),[X(n),-1.53],2,.4)
      result(a,'P(62) = P(63) = 74120')
    }
  })),
  adjust('利润最大时 · 边际利润也最大吗',['产量',1,99,62],['一次式','递减','比较'],n=>({
    steps:['题设边际利润等于两千四百八十减四十倍产量。每多生产一件，它就少四十元。','在产量'+n+'时，边际利润为'+marginal(n)+'元。产量为六十二时它恰好为零。','边际利润的最大值在产量一处，为2440元。总利润最大值却为七万四千一百二十元，含义不同。'],
    demo:a=>{
      const g=plot(a,[-5,105,-1800,2700])
      for(const j of range(99))a.ball(g.X(j+1),g.Y(marginal(j+1)!),0,.036,sky,0,'边际量 '+marginal(j+1))
      g.trace(x=>2480-40*x,1,n)
      g.mark(1,2440,2,gold);g.mark(62,0,2,green)
      result(a,'MP('+n+') = '+signed(marginal(n)!)+' 元')
    }
  })),
  adjust('四次投入 · 销量等差就能用直线吗',['记录序号',1,4,3],['横向间隔','纵向差','判断'],n=>({
    steps:['教材四年的宣传费依次为一、四、九、十六万元，间隔为三、五、七，不相等。','第'+n+'次销量为'+roundTrig(sales(n*n),1)+'。每次销量都增加68，但每万元对应的增量并不固定。','因此用投入本身作横坐标，四点不在一条直线上。可以尝试对投入开平方。'],
    demo:a=>{
      const g=plot(a,[-1,17,-30,410])
      for(const i of [1,2,3,4]){
        g.mark(i*i,sales(i*i),0,i===n?gold:sky)
        if(i>1)a.path([g.point((i-1)**2,sales((i-1)**2)),g.point(i*i,sales((i-1)**2)),g.point(i*i,sales(i*i))],cream,1,.029,'等高不等宽')
      }
      g.curve(sales,1,16,2,green)
      g.project(n*n,sales(n*n),2,gold)
      result(a,'Δx = 3, 5, 7    Δy = 68')
    }
  })),
  adjust('把横坐标开平方 · 四个点怎样排成直线',['记录序号',1,4,3],['变换','斜率','截距'],n=>({
    steps:['第'+n+'条记录的宣传费为'+n*n+'万元，开平方以后横坐标为'+n+'。','新横坐标从一到四，每次加一，销量每次加六十八。用第一条记录的销量减六十八，得截距100.6。','因此按这四条记录，选择六十八乘投入的平方根再加一百点六的模型。'],
    demo:a=>{
      const g=plot(a,[-1,17,-30,410])
      for(const j of [1,2,3,4]){
        const y=sales(j*j)
        a.move(a.ball(g.X(j*j),g.Y(y),.16,.119,j===n?gold:sky,0,'重新定位横坐标'),1,g.point(j,y))
      }
      g.curve(x=>68*x+100.6,0,4,2,green);g.mark(0,100.6,2,gold)
      result(a,'u = √x     y = 68u + 100.6')
    }
  })),
  adjust('把销量带进利润式 · 用平方根作变量',['平方根的十倍',10,90,68],['代入','换元','配方'],n=>{
    const u=n/10
    return {steps:['年利润等于两倍销量减十倍宣传费。设投入的平方根为新变量，它不能小于零。','换元得到负十倍新变量平方加一百三十六倍新变量，再加二百零一点二。取'+u+'，年利润约为'+roundTrig(campaign(u*u),2)+'万元。','配方后是663.6减十倍新变量与六点八之差的平方。'],demo:a=>{
      const g=plot(a,[-.4,10,-30,720]),f=(x:number)=>campaign(x*x)
      g.curve(f,0,9);g.trace(f,0,u)
      g.mark(6.8,663.6,2,gold);g.project(u,f(u),2,green)
      result(a,'z = 663.6 − 10(u − 6.8)²')
    }}
  }),
  adjust('从六点八回到投入金额 · 平方还原',['平方根的十倍',30,80,68],['读顶点','平方','还原'],n=>{
    const u=n/10,x=roundTrig(u*u,2)
    return {steps:['利润曲线在平方根变量等于六点八时达到顶点。','选择'+u+'，实际投入要平方，得到'+x+'万元。','模型最优投入为46.24万元，预测年利润六百六十三点六万元。这个投入已经超过原表的范围。'],demo:a=>{
      const side=u*.43
      for(const d of [-1,1]){
        a.rod([-side/2,1.86-side/2+d*side/2,0],[side/2,1.86-side/2+d*side/2,0],.035,sky,0,'边长 '+u)
      }
      const tile=a.box(0,1.86,0,side,side,.27,green,1,'还原后的投入 '+x)
      a.animate(1,t=>{tile.scale.y=t;tile.position.y=1.86-side*t/2})
      a.ring(0,1.86-side/2,.19,.49,gold,2,'面积 '+x)
      a.label(String(x),[0,1.86-side/2,.26],2,.38)
      result(a,'x = '+u+'² = '+x+' 万元')
    }}
  }),
  adjust('模型最优点超过原表 · 如果只看样本范围',['允许的最高投入（万元）',1,50,16],['原表','限制','外推'],n=>{
    const best=Math.min(n,46.24)
    return {steps:['四条记录中最小投入是一万元，最大为16万元。连续模型的峰值在四十六点二四万元。','做一个对照，另设可选投入从一万元到'+n+'万元。这个范围内，模型取'+best+'万元时年利润最高。','在原表之外延伸公式，需要新的数据验证。这里的限制是自设变式。'],demo:a=>{
      const g=plot(a,[-2,55,-35,720])
      g.curve(campaign,1,16)
      for(const x of [1,4,9,16])g.mark(x,campaign(x),0,sky)
      g.curve(campaign,16,53,1,red,'外推')
      segment(a,g.X(1),g.X(n),-1.36,1,cream,'变式上限')
      g.trace(campaign,1,best,2,green)
      a.ring(g.X(best),g.Y(campaign(best)),.2,.176,gold,2,'约束下的峰值')
      result(a,'x = '+best+'    z ≈ '+roundTrig(campaign(best),2))
    }}
  })
]
