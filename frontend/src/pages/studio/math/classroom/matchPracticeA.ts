import type { Entry } from './books.ts'
import { adjust,result } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'

export const matchPracticeA:Entry[]=[
  ['阶跃图的原点 · 哪一个圆要涂实','左侧 给非正数分配零，画出横轴左半边。','右侧 正数的值是一。将右边抬高一格，零的上方要留空心圈。','边界 因为零属于第一段，函数在零处的值是零。两条射线之间不要补竖线。',a=>{
    const g=plot(a,[-3,3,-.5,1.5])
    g.curve(()=>0,-3,0,0,sky,'包含零')
    g.curve(()=>1,.11,3,1,green,'只取正数');g.mark(0,1,1,red,true)
    g.mark(0,0,2);a.ring(g.X(0),g.Y(0),.16,.24,gold,2,'实心点在原点')
    result(a,'x ≤ 0 → 0     x > 0 → 1')
  }],
  ['三个孤立点 · 一次式未必画成直线','输入 只允许一、二、三这三个整数。先在横轴上找到它们。','运算 把每个输入乘三再加一，三个输出为四、七、十。','检验 变化规律虽然是一次式，但一点五不允许输入，连接这些点会多出错误的点。',a=>{
    const g=plot(a,[0,4,0,11])
    for(const n of [1,2,3])a.move(a.ball(g.X(n),g.Y(0),.14,.134,sky,0,'序号 '+n),1,[g.X(n),g.Y(3*n+1)])
    a.ring(g.X(1.5),g.Y(5.5),.19,.17,red,2,'不包含这一点')
    result(a,'(1,4)    (2,7)    (3,10)')
  }],
  adjust('面积固定的矩形 · 对角线和周长能由一条边决定吗',['一边长度',1,10,5],['定宽','连线','周长'],n=>{
    const y=10/n,w=n*.333,h=y*.333,k=Number(Math.hypot(n,y).toFixed(3))
    return {steps:['面积为十。一条边长'+n+'，用十除以它，另一条边长约为'+Number(y.toFixed(3))+'。','连接相对顶点。两边平方相加再开平方，得到对角线长约'+k+'。','周长等于两条邻边之和的两倍，约为'+Number((2*n+2*y).toFixed(3))+'。对于任意正的边长，这些量都唯一确定。'],demo:a=>{
      a.box(0,.08,0,w,h,.23,sky,0,'面积是十')
      a.rod([-w/2,.08-h/2,.18],[w/2,.08+h/2,.18],.047,gold,1,'对角线 '+k)
      a.path([[-w/2,.08-h/2,.22],[w/2,.08-h/2,.22],[w/2,.08+h/2,.22],[-w/2,.08+h/2,.22],[-w/2,.08-h/2,.22]],green,2,.052,'周长')
      result(a,'y = 10/x    d = √(x²+y²)    l = 2(x+y)')
    }}
  }),
  adjust('圆柱匀速注水 · 什么时候应停止延长直线',['注水秒数',1,15,8],['底面','升高','装满'],n=>{
    const t=Math.min(n,12)
    return {steps:['取直径四厘米、高十二厘米的空圆柱。底面积是四倍圆周率平方厘米。','每秒注入四倍圆周率立方厘米，液面每秒上升一厘米。计时到'+n+'秒。',n<=12?'液面高'+n+'厘米。恰好装满前，液面高度与注水时间成正比。':'十二秒时已满。本题的注水模型只算到装满，不能把直线延长到容器外。'],demo:a=>{
      const g=a.group(-2.65,.15,0,0,'圆柱高十二厘米')
      g.rotation.x=.28
      for(const y of [-1.7,1.7]){
        const r=a.ring(0,y,0,.567,cream,0,'底面半径二厘米')
        r.rotation.x=pi/2;g.add(r)
      }
      for(const d of [-1,1])g.add(a.rod([d*.567,-1.7,0],[d*.567,1.7,0],.023,cream))
      const water=a.drum(0,-1.7,0,.555,1,sky,0,'注入的水')
      g.add(water)
      a.animate(1,u=>{water.scale.y=u*t*3.4/12;water.position.y=-1.7+water.scale.y/2})
      a.path([[-.95,2.04],[-.95,-1.44],[3.85,-1.44]],cream,0,.028,'时间和水深')
      a.rod([-.95,-1.44,0],[2.65,1.68,0],.052,sky,1,'只到十二秒')
      a.ball(-.95+.3*t,-1.44+.26*t,.14,.145,gold,2,t+' 厘米')
      a.ring(-.95+.3*n,-1.44,.12,.121,n>12?red:green,2,'第 '+n+' 秒')
      result(a,'h = 4vt/(πd²)   ·   0 ≤ t ≤ 12')
    }}
  }),
  adjust('按座号查分 · 反过来查人还是函数吗',['座号',1,6,3],['查分','反查','判断'],n=>{
    const data=[5,3,4,2,4,5],v=data[n-1],count=data.filter(x=>x===v).length
    return {steps:['按座号查分，第'+n+'位同学得了'+v+'分。每个座号对应唯一一个成绩。','反查同一个分数，这次有'+count+'人。','五分对应一号和六号，四分也有两人。因此用得分反查座号，不能唯一确定一名同学。'],demo:a=>{
      data.forEach((k,i)=>{
        const x=(i-2.5)*1.28
        bead(a,x,1.78,String(i+1),0,i+1===n?green:cream,'座号 '+(i+1))
        bead(a,x,.58,String(k),1,k===v?gold:sky,'得分 '+k)
        a.rod([x,1.45,0],[x,.91,0],.032,cream,1,'每人一个成绩')
        a.move(a.ball(x,.15,0,.127,k===v?gold:sky,2,'第 '+(i+1)+' 位'),2,[(k-3.5)*1.55,-.73-(i>3?.36:0)])
      })
      result(a,'值域 = {2, 3, 4, 5}')
    }}
  }),
  adjust('两支曲线反查 · 什么高度只有一个交点',['水平线高度',0,7,3],['范围','扫线','计数'],n=>{
    const two=n>=2&&n<=5
    return {steps:['按题图重画趋势。左支从负五到零，高度从二到五。右支从二出发，靠近六但不取六，高度从零不断上升。','在高度'+n+'处作水平线。右支一定给出一个交点。', (two?'左支也有一个交点，一共两个。':'左支没有交点，本次只有一个。')+'从零到二但不含二，或严格大于五，才有唯一原像。'],demo:a=>{
      const g=plot(a,[-5,7,0,8])
      g.curve(x=>2+3*(1-Math.cos((x+5)*pi/5))/2,-5,0)
      g.curve(x=>4*(x-2)/(6-x),2,14/3,0,green,'右支示意')
      for(let j=0;j<8;j++)a.rod(g.point(6,j),g.point(6,j+.57),.025,cream,0,'不能取六')
      a.rod(g.point(-5,n),g.point(7,n),.035,gold,1,'水平线')
      g.mark((6*n+8)/(n+4),n,2,red)
      if(two)g.mark(5*Math.acos(1-2*(n-2)/3)/pi-5,n,2,red)
      result(a,'唯一原像  ·  [0, 2) ∪ (5, +∞)')
    }}
  }),
  ['按两个缺口造函数 · 横坐标不能是五，纵坐标不能是零','左段 从负三到五之前，将横坐标减五再除以八，输出从负一开始，向零靠拢。','右段 五之后到八，先减五，再乘三分之二。输出大于零且不超过二。','查漏 两段都不能取到五，输出也避开了零。每个可取的横坐标只有一个高度。',a=>{
    const g=plot(a,[-3,8,-1,2])
    g.curve(x=>(x-5)/8,-3,4.87);g.mark(-3,-1,0)
    g.curve(x=>(x-5)*2/3,5.12,8,1,green);g.mark(8,2,1)
    g.mark(5,0,2,red,true)
    a.rod(g.point(5,-1),g.point(5,2),.02,red,2,'排除整条竖线')
    result(a,'x ≠ 5    y ≠ 0')
  }],
  adjust('匀加速的面积模型 · 二分之一从哪里来',['经过秒数',1,8,5],['速度','三角形','累积'],n=>({
    steps:['自编情境，从静止开始，速度每秒增加两米每秒。经过'+n+'秒，速度达到每秒'+n*2+'米。','速度随时间均匀增加，图下方是三角形。底为时间，高为末速度。','三角形面积为底乘高的一半，本次走过'+n*n+'米。一般地，位移等于加速度乘时间平方的一半。'],
    demo:a=>{
      const g=plot(a,[0,8,0,16])
      g.curve(x=>2*x,0,8)
      const tri=new a.T.Shape()
      tri.moveTo(g.X(0),g.Y(0));tri.lineTo(g.X(n),g.Y(0));tri.lineTo(g.X(n),g.Y(2*n))
      a.solid(new a.T.ExtrudeGeometry(tri,{depth:.12,bevelEnabled:false}),green,[0,0,-.18],1,'累计位移')
      g.mark(n,n*2,2);g.project(n,n*2,2)
      result(a,'s = at²/2 = '+n*n+' m')
    }
  })),
  ['相同定义域和值域 · 输出能不能互换','同域 输入固定为负一和一。先把每个数对应到自身。','重排 交换两根线的终点，改为对应到相反数。','结论 两种对应的定义域和值域完全一样，但每个输入的去向都不同，仍然是两个函数。',a=>{
    for(const d of [-1,1]){
      for(const y of [-1.16,1.56])bead(a,d*1.74,y,String(d),0,y>0?sky:gold)
      const bar=a.rod([d*1.74,1.21,0],[d*1.74,-.84,0],.048,green,0,'原来的对应')
      a.animate(1,t=>{
        bar.position.x=d*1.74*(1-t)
        bar.rotation.z=-Math.atan(d*3.48*t/2.05)
        bar.scale.y=Math.hypot(2.05,3.48*t)/2.05
      })
      a.move(a.ball(d*1.74,1.21,.19,.138,red,2,'新去向'),2,[-d*1.74,-.84])
    }
    result(a,'f(x) = x    g(x) = −x')
  }],
  ['同样的平方规则 · 少一个输入还能取遍原来的值吗','原域 输入负一、零和一，分别得到一、零和一。','缩小 拿掉负一，原来的输出一还可以由正一得到。','核对 两个函数的值域都是零和一，但定义域不同，不能说是同一函数。',a=>{
    for(const x of [-1,0,1]){
      const p=bead(a,x*2,1.64,String(x),0,sky)
      const line=a.rod([x*2,1.32,0],[x?1:-1,-.73,0],.039,x<0?red:cream,0,'平方')
      if(x<0)a.animate(1,t=>{p.scale.setScalar(1-t);line.scale.y=1-t})
    }
    for(const x of [0,1]){
      bead(a,2*x-1,-1.05,String(x),0,gold)
      a.ring(2*x-1,-1.05,.24,.437,green,2,'仍有输入对应')
    }
    result(a,'{−1, 0, 1} → {0, 1}')
  }],
  adjust('圆周率的数字 · 位置能确定数码吗',['小数点后第几位',1,10,4],['定位','对应','推广'],n=>{
    const digits='1415926535'
    return {steps:['先从小数点后第一个数字数起。取第'+n+'位。','这一位是'+digits[n-1]+'。同一个数码可以反复出现，仍然不影响位置确定数码。','如果只考察小数点后前两百位，输入就是一到两百的整数。画面只演示前十位。'],demo:a=>{
      for(const [j,d] of [...digits].entries()){
        const x=(j-4.5)*.798
        a.label(String(j+1),[x,1.69],0,.34)
        a.box(x,1.12,0,.66,.12,.21,j+1===n?gold:cream,0,'第 '+(j+1)+' 位')
        bead(a,x,.16,d,1,d===digits[n-1]?gold:sky,'数码 '+d)
      }
      a.ring((n-5.5)*.798,.16,.44,.389,green,2,'位置唯一')
      result(a,'π = 3.1415926535…')
    }}
  }),
]

