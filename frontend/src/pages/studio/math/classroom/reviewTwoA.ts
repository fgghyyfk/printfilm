import type { Entry } from './books.ts'
import { type Stage,adjust,axis,segment,result } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,cream,green,red,range,pi } from './stage.ts'

const round=(n:number)=>Math.round(n*100)/100
function court(a:Stage,area:number,mode:'plan'|'grass'|'cost'){
  const x=Math.sqrt(area),arm=(200-area)/(4*x),k=3.773/(x+2*arm)
  const r=k*x/2,l=k*arm
  const center=a.group(mode==='cost'?-1.944:0,.172,0,0,'花坛与四臂')
  const pad=a.box(0,0,.07,2*r,2*r,.179,red,0,'花坛 '+area+' 平方米')
  center.add(pad)
  for(const i of range(4)){
    const group=a.group(0,0,0,0,'一组铺地和草坪')
    center.add(group)
    group.rotation.z=i*pi/2
    const path=a.box(0,r+l/2,0,2*r,l,.123,gold,0,'地砖 '+(200-area)/4+' 平方米')
    group.add(path)
    const shape=new a.T.Shape()
    shape.moveTo(0,0);shape.lineTo(l,0);shape.lineTo(0,l);shape.closePath()
    const grass=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.089,bevelEnabled:false}),green,[r,r,0],0,'草坪 '+round(arm*arm/2)+' 平方米')
    group.add(grass)
    a.animate(mode==='cost'?0:1,t=>{path.scale.y=t;path.position.y=r+l*t/2})
    a.animate(mode==='plan'?2:1,t=>{grass.scale.x=t;grass.scale.y=t})
    if(mode==='grass')a.move(grass,2,[r+.298,r+.298],.102)
  }
  a.animate(0,t=>{center.rotation.x=.483*(1-t);center.rotation.z=pi*(1-t)/4})
  if(mode==='cost'){
    const parts=[4200*area,210*(200-area),160*arm*arm]
    let x=.397
    for(const [i,v] of parts.entries()){
      const w=v/47500
      segment(a,x,x+w,1.468,1,[red,gold,green][i],'费用 '+round(v))
      x+=w
    }
    segment(a,.397,.397+118000/47500,.422,2,cream,'最低总价')
    a.ring(x,1.468,.121,.174,cream,2,'合计')
  }
}
export const reviewTwoA:Entry[]=[
  adjust('等量平移的代数证明 · 作差后加数去哪了',['两边同加',-2,3,2],['同加','消项','差不变'],n=>({steps:[
    '原来五大于二。两边同加'+n+'后，变为'+(5+n)+'和'+(2+n)+'。',
    '新差展开时，加上的数出现一次正项和一次负项，刚好抵消。',
    '原差与新差都为三。一般地差不变，符号当然也不变。'
  ],demo:a=>{
    const X=axis(a,0,8,-.912)
    for(const [j,k] of [5,2].entries()){
      const y=1.738-j*.962
      segment(a,X(0),X(k),y,0,sky,'原数')
      a.move(a.ball(X(k),y,.131,.172,gold,0,'移动后的数'),0,[X(k+n),y])
      a.move(a.ring(X(k+n),y,.112,.275,green,1,'消除同加的部分'),1,[X(k),y],.212)
    }
    segment(a,X(2),X(5),-.172,2,green,'差')
    result(a,'(a+c) − (b+c) = a−b')
  }})),
  adjust('同乘改变方向的证明 · 提取公共因数',['共同因数',-3,3,-1],['原差','提出','符号'],n=>({steps:[
    '较大数减较小数的差为正，图中取差为二。两边同时乘'+n+'。',
    '新差提取相同的因数，就等于原差乘这个因数，结果是'+2*n+'。',
    n===0?'新差为零，原来的严格大小关系消失。':n>0?'正差乘正数仍为正，所以不等号同向。':'正差乘负数变成负数，所以不等号反向。'
  ],demo:a=>{
    const X=axis(a,-6,6,-.975)
    segment(a,0,X(2),1.691,0,cream,'原差')
    for(const j of range(Math.abs(n))){
      const x=X(2*Math.sign(n)*j)
      segment(a,x,X(2*Math.sign(n)*(j+1)),.711,1,n<0?red:green,'一个有向差')
    }
    a.move(a.ball(X(2),1.691,.139,.155,gold,0,'结果'),1,[X(n*2),.711],.221)
    a.rod([X(2*n),.711,0],[X(2*n),-.975,0],.038,cream,2,'新差的符号')
    result(a,'ac − bc = (a−b)c = '+2*n)
  }})),
  adjust('代换得到新不等式 · 两个平方之和与和的平方',['第二个数',-3,5,1],['换元','展开','取等'],n=>({steps:[
    '第一项取三，第二项取'+n+'。将两数之和平方展开，交叉项是两数乘积的两倍。',
    '用两个平方的和替代交叉项，只会使结果增大或不变。于是和的平方不超过平方和的两倍。',
    '两边的差恰好是两数之差的平方，本次为'+(3-n)**2+'。两数相等时取等。'
  ],demo:a=>{
    const w=.097
    segment(a,-3.541,-3.541+w*2*(9+n*n),1.531,0,sky,'平方和的两倍')
    if(n!==-3)segment(a,-3.541,-3.541+w*(3+n)**2,.592,1,gold,'和的平方')
    else a.ring(-3.541,.592,.095,.144,gold,1,'和为零')
    if(n!==3)segment(a,-3.541+w*(3+n)**2,-3.541+w*2*(9+n*n),.592,2,green,'差额')
    a.ring(-3.541+w*2*(9+n*n),.592,.101,.171,cream,2,'上界')
    result(a,'(a+b)² ≤ 2(a²+b²)')
  }})),
  adjust('恒负条件 · 参数为零必须单独讨论',['参数',-5,2,-2],['退化','判别式','范围'],n=>{
    const D=n*(n+3),f=(x:number)=>2*n*x*x+n*x-.375
    return {steps:[
      '看二倍参数乘平方，加参数乘原数，再减八分之三。参数为'+n+'。'+(n?'希望所有值严格为负，抛物线必须开口向下。':'此时退化成负常数，符合要求。'),
      n?'判别式为参数乘以参数加三，得到'+D+'。'+(n===-3?'有一个重根，最大值等于零，不能保留。':n<0&&D<0?'开口向下且没有实根，所以严格为负。':'不能保证所有值都为负。'):'常数没有抛物线的开口，不能套用二次方程的判别式。',
      '二次情形要求参数大于负三且小于零。并入零这个常数情形，最终左开右闭。'
    ],demo:a=>{
      const g=plot(a,[-1.1,.61,-2.667,.741])
      g.curve(f,-.757,.256)
      g.trace(f,-.74,-.25)
      if(n&&D>=0)for(const d of new Set([Math.sqrt(D),-Math.sqrt(D)]))g.mark((-n+d)/(4*n),0,1,red)
      a.ring(g.X(-.25),g.Y(f(-.25)),.104,.195,n<=0&&n>-3?green:red,2,'检查纵坐标')
      interval(a,-2.679,1.921,-1.599,false,true,2,green)
      result(a,'−3 < k ≤ 0')
    }}
  }),
  adjust('窗和地板面积增加相同数量 · 比值朝哪边变',['新增面积',1,10,5],['原比例','同加','比较'],n=>({steps:[
    '按题目给出的模型，窗面积二十，地板面积二百。比值为十分之一。',
    '两项同时加'+n+'，变为'+(20+n)+'除以'+(200+n)+'。分子小于分母，原先的差没有改变。',
    '交叉相乘作差，多出新增量乘原来的面积差，结果为正。新比值更大，按题设采光改善。'
  ],demo:a=>{
    for(const j of range(2)){
      const x=(j-.5)*4.131,w=3.503*(20+n*j)/(200+n*j)
      a.box(x,.154,0,3.503,2.817,.154,cream,j,'地板面积')
      a.box(x-1.751+w/2,.154,.139,w,2.817,.161,sky,j,'窗与地板的面积比')
      a.rod([x-1.401,-1.419,.233],[x-1.401,1.801,.233],.028,red,2,'十分之一')
    }
    result(a,(20+n)+'/'+(200+n)+' > 20/200')
  }})),
  adjust('把等号换成大于号 · 立方和平方一样吗',['较大整数',-2,3,-1],['原顺序','立方','反例'],n=>({steps:[
    '取'+n+'大于负三。相等的数平方或立方都相等，严格不等还能照搬吗？',
    '立方之差能分解成两数的差乘一个正因子。图中立方分别为'+n**3+'和负二十七，仍然同序。',
    '平方却不一定。负一大于负三，但一小于九。把等式结论推广到不等式时必须重查条件。'
  ],demo:a=>{
    const g=plot(a,[-3.3,3.3,-30,30])
    g.curve(x=>x,-3,3,0,cream)
    g.curve(x=>x**3,-3,3,1,green)
    for(const x of [-3,n])g.mark(x,x**3,1,gold)
    g.curve(x=>x*x,-3,3,2,sky)
    for(const x of [-3,-1])g.mark(x,x*x,2,red)
    result(a,'a³−b³ = (a−b)(a²+ab+b²)')
  }})),
  adjust('八边形平面图 · 十字形不能重复计算中心',['中心面积',5,20,10],['中心','四臂','外围'],n=>({steps:[
    '十字形的面积为二百平方米。中心正方形面积取'+n+'平方米。如果按两个矩形相加，中心就会被计算两次。',
    '也可以单独取出中心。剩下四块相同的长方形，每块面积为'+(200-n)/4+'平方米。用它除以中心边长，得到伸出的长度。',
    '四个角的草坪不在这二百平方米内。它们各是一个等腰直角三角形。'
  ],demo:a=>{
    court(a,n,'plan')
    result(a,'x² + 4xy = 200   y = (200−x²)/(4x)')
  }})),
  adjust('四个草坪角 · 等腰直角三角形怎样计价',['花坛的面积',6,20,10],['直角边','合计','分项'],n=>({steps:[
    '中心花坛面积为'+n+'平方米。十字形每个伸出部分的长度，是二百减花坛面积，再除以四倍的花坛边长。',
    '相邻两臂伸出的长度相同，正好是角上三角形的两条直角边。四块三角形共占约'+round((200-n)**2/(8*n))+'平方米。',
    '草坪每平方米八十元，四块合计约'+round(10*(200-n)**2/n)+'元。'
  ],demo:a=>{
    court(a,n,'grass')
    result(a,'4 × ½y² × 80 = 160y²')
  }})),
  adjust('八边形总造价 · 让两项可变费用相等',['花坛的面积',5,20,10],['分区','化简','最低价'],n=>({steps:[
    '设中心花坛面积为'+n+'平方米。每平方米花坛四千二百元，地砖二百一十元，草坪八十元。',
    '三项相加并展开。固定部分三万八千元，另外是四千乘花坛面积，加四十万除以花坛面积。当前约为'+round(38000+4000*n+400000/n)+'元。',
    '后两项的积固定。两项相等时花坛面积为十，边长是根号十米。最少花费118000元。'
  ],demo:a=>{
    court(a,n,'cost')
    result(a,'S = 38000 + 4000t + 400000/t ≥ 118000')
  }})),
  adjust('等量购买 · 平均单价为什么是算术平均数',['第二次单价',2,8,6],['固定数量','总支出','平均'],n=>({steps:[
    '第一次单价四元，第二次单价'+n+'元。两次都买三件。',
    '两次支出分别是十二元和'+3*n+'元，总共拿到六件。',
    '总支出除以六，平均每件'+(4+n)/2+'元。每次买同样数量，单价的权重相同。'
  ],demo:a=>{
    for(const [j,p] of [4,n].entries()){
      const x=(j-.5)*4.251
      for(const i of range(3)){
        a.box(x+(i-1)*.858,1.41,0,.638,.599,.432,sky,0,'一件')
        for(const k of range(p))a.ball(x+(i-1)*.858,.807-k*.234,.066,.1,gold,1,'一元')
      }
      segment(a,x-1.519,x-1.519+(4+n)*.247,-1.49,2,green,'相同平均价')
    }
    result(a,'(3 × 4 + 3 × '+n+') ÷ 6 = '+(4+n)/2)
  }})),
  adjust('同额购买 · 两种方式的平均单价谁低',['第二次单价',2,8,8],['固定金额','单价','比较'],n=>{
    const m=8*n/(4+n)
    return {steps:[
      '同一种可分割的商品，单价先是四元，再是'+n+'元。每次花二十四元，第一次买六个单位，第二次买二十四除以'+n+'个单位。',
      '总支出四十八元，除以两次数量的和，平均单价约为'+round(m)+'元。这是两个价格的调和平均数。',
      '等量买入的平均单价为'+(4+n)/2+'元。'+(n===4?'两次价格相同，结果相同。':'两次价格不同，同额购买的平均单价更低。')+'这里比较的是平均单价。'
    ],demo:a=>{
      for(const [j,p] of [4,n].entries()){
        const y=1.822-j*1.075
        for(const k of range(24))a.move(a.box(-3.531+k*.293,y,0,.25,.232,.269,gold,0,'一元'),1,[-3.531+k*.293*2/p,y-.397])
      }
      segment(a,-3.546,-3.546+m*1.139,-.579,2,green,'同额平均单价')
      segment(a,-3.546,-3.546+(4+n)*.5695,-1.336,2,sky,'等量平均单价')
      result(a,'2ab/(a+b) '+(n===4?'=':'<')+' (a+b)/2')
    }}
  }),
  adjust('多次购买的推广 · 配对证明两种平均数的关系',['第三次单价',2,7,5],['三次','成对','推广'],n=>({steps:[
    '三次价格是三、三、'+n+'。等量购买的平均单价是价格和除以三，同额购买则用三除以倒数和。',
    '比较两者，等价于判断价格和乘倒数和是否至少为九。九项里对角线三项都是一，其他每对互为倒数，和至少是二。',
    '换成任意多次，仍能把非对角项两两配成倒数。等量购买的平均单价不低于同额购买，只有各次价格相等时取等。'
  ],demo:a=>{
    const prices=[3,3,n]
    for(const [i,p] of prices.entries())for(const [j,q] of prices.entries()){
      const x=(j-1)*1.449,y=1.711-1.206*i,h=.456*p/q
      a.box(x,y-.474+h/2,0,.578,h,.351,i===j?green:i>j?sky:gold,0,'比值 '+p+'/'+q)
      if(i<j)a.rod([x,y,.08],[(i-1)*1.449,1.711-1.206*j,.08],.019,cream,1,'互为倒数')
      if(i===j)a.ring(x,y-.233,.19,.452,green,2,'商为一')
    }
    result(a,'(a+b+c)(1/a+1/b+1/c) ≥ 9')
  }})),
]
