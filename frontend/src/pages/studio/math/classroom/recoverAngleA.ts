import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'
import { slope } from './sumAngleA.ts'
import { combine } from './chordProofA.ts'

const {sin,cos,atan,atan2,sqrt}=Math
function addition(a:Stage,t:number,b:number,f:string,vertical=true){
  combine(a,t,b,f,vertical)
  const d=point(b)
  a.ring(d[0],d[1],.23,.16,cream,0,'第二个角的位置')
}
function amplitude(a:Stage,t:number,phase:number,R:number,vertical:boolean,label:string){
  const f=vertical?sin:cos
  const g=plot(a,[-pi,pi,-3.15,3.15])
  g.curve(f,-pi,pi)
  g.curve(x=>f(x+phase),-pi,pi,1,gold,'只平移')
  g.trace(x=>f(x+phase),0,t,1,cream)
  const h=f(t+phase)
  g.curve(x=>R*f(x+phase),-pi,pi,2,green,'再按振幅伸缩')
  a.move(a.ball(g.X(t),g.Y(h),.22,.14,green,2,'实际函数值 '+roundTrig(h*R)),2,[g.X(t),g.Y(h*R)])
  result(a,label)
}
export const recoverAngleA:Entry[]=[
  ['十五度正弦 · 四十五度减三十度','拆角 两个角的正弦与余弦都已知。','乘积 第一项是四分之根号六，第二项是四分之根号二。','取差 净高度为两根式之差除以四。',a=>combine(a,pi/4,-pi/6,'sin 15° = (√6 − √2) / 4',true)],
  ['七十五度余弦 · 两个正角的横向抵消','拆角 把七十五度拆成三十度加四十五度。','投影 两段横向长度分别为四分之根号六和四分之根号二，方向相反。','核对 净横距等于十五度的正弦，因为两角互余。',a=>combine(a,pi/6,pi/4,'cos 75° = (√6 − √2) / 4')],
  ['七十五度正弦 · 两个分量同向','转角 从四十五度出发加三十度。','高度 沿原方向的高度是四分之根号六，垂直方向的高度是四分之根号二。','核对 结果等于十五度的余弦，接近一。',a=>combine(a,pi/4,pi/6,'sin 75° = (√6 + √2) / 4',true)],
  ['十五度正切 · 清掉根号分母','斜率 用四十五度的正切一和三十度的正切三分之根号三。','比值 差角公式整理为根号三减一除以根号三加一。','有理化 分子分母同乘根号三减一，得到二减根号三。',a=>slope(a,pi/4,-pi/6,'tan 15° = 2 − √3')],
  ['负五分之三再转六十度 · 正弦会变负吗','补齐 第二象限余弦是负五分之三，正弦是五分之四。','相加 和角正弦等于五分之二减十分之三倍根号三。','判断 三倍根号三大于四，末点在横轴下方。',a=>addition(a,atan2(4,-3),pi/3,'sin(θ + π/3) = (4 − 3√3) / 10')],
  ['负十三分之十二 · 三十度后的余弦','定号 第三象限正弦为负十三分之十二，余弦为负十三分之五。','展开 三十度与它的余弦乘积为负二十六分之五倍根号三。','相减 再减去负十三分之六，得到正的横坐标。',a=>addition(a,pi/6,atan2(-12,-5),'cos(π/6 + θ) = (12 − 5√3) / 26',false)],
  adjust('还原四十五度的斜率 · 从正值转到负值',['原角正切',1,6,3],['原值','分母','结果'],n=>({
    steps:['原角正切为'+n+'。相差半周的方向也有这个斜率。','再加四十五度，分子是'+(n+1)+'，分母是一减原正切，得'+(1-n)+'。',n===1?'分母为零，终边竖直，正切没有定义。':'结果约为'+roundTrig((n+1)/(1-n))+'。原值为三时正好是-2。'],
    demo:a=>slope(a,atan(n),pi/4,n===1?'cos 90° = 0':'tan(α + π/4) = '+(n+1)+' / ('+(1-n)+')')
  })),
  adjust('两积相加 · 七十二度与十八度的和',['较小角的度数',1,45,18],['配对','合角','高度'],n=>({
    steps:['第一个角取'+4*n+'度，另一个角取'+n+'度，观察正弦与余弦交叉相乘的两项。','相加就是'+5*n+'度的正弦。','高度约为'+roundTrig(sin(rad(5*n)))+'。较小角为十八度时达到一。'],
    demo:a=>addition(a,rad(4*n),rad(n),'sin '+5*n+'° ≈ '+roundTrig(sin(rad(5*n))))
  })),
  ['七十二度和十二度 · 同名乘积相加','识别 两个余弦相乘，再加上两个正弦的积。','回转 差角是六十度。','截距 读出横坐标二分之一。',a=>addition(a,rad(72),-rad(12),'cos(72° − 12°) = 1/2',false)],
  ['十二度和三十三度 · 分母中的乘积','判型 分子为正切的和，分母为一减正切的积。','核对 两角与和角都在第一象限，三个余弦都不为零。','合角 四十五度的斜率是一。',a=>slope(a,rad(12),rad(33),'tan(12° + 33°) = 1')],
  ['十四度减七十四度 · 次序藏在乘积里','重排 第一项把十四度的正弦放在前面。','识别 两个交叉乘积相减，得到十四度减七十四度的正弦。','取负 负六十度在横轴下，结果为负二分之根号三。',a=>addition(a,rad(14),-rad(74),'sin(14° − 74°) = −√3 / 2')],
  ['三十四度与二十六度 · 先提负号','顺序 用正弦乘积减余弦乘积，恰好与余弦和角公式相反。','合角 三十四度加二十六度是六十度。','反向 六十度余弦取负，得到负二分之一。',a=>{
    combine(a,rad(34),rad(26),'−cos(34° + 26°) = −1/2')
    a.move(a.ball(cx+r/2,cy,.29,.117,red,2,'相反数'),2,[cx-r/2,cy],.34)
  }],
  ['四个不同的角 · 先配成两个平方','归一 一百一十度的余弦是二十度正弦的相反数。','互余 一百六十度的余弦是二十度余弦的相反数，七十度的正弦是二十度的余弦。','相加 两项分别是负的正弦平方与负的余弦平方，合计负一。',a=>{
    circle(a)
    for(const [i,d] of [20,110,160,70].entries())arm(a,0,rad(d),i<2?0:1,i<2?sky:green)
    const u=2.07*sin(rad(20))**2
    segment(a,3.64,3.64-u,.81,1,sky,'负正弦平方')
    segment(a,3.64-u,1.57,.81,2,green,'负余弦平方')
    result(a,'−sin²20° − cos²20° = −1')
  }],
  adjust('系数归一 · 余弦前二分之一与正弦前负二分之根号三',['自变量度数',-90,90,30],['系数','平移','代值'],n=>({
    steps:['把二分之一和二分之根号三配成六十度的余弦和正弦。','原式可合成自变量加六十度的余弦，图象向左平移。','代入'+n+'度，结果'+(n===30?'等于0':'约为'+roundTrig(cos(rad(n+60))))+'。'],
    demo:a=>addition(a,rad(n),pi/3,'cos(x + π/3)',false)
  })),
  ['根号三与一 · 提出振幅二','归一 两个系数平方和是四，提出二。','相移 剩下二分之根号三乘正弦加二分之一乘余弦，得到三十度的相移。','伸缩 原函数的最高值是二。',a=>amplitude(a,pi/3,pi/6,2,true,'√3 sin x + cos x = 2 sin(x + π/6)')],
  ['正弦减余弦 · 相位往右移','分配 把根号二乘入括号，两个系数绝对值相等。','定角 提出二，得到四十五度的正弦差公式。','检查 四十五度处两项相消，九十度时取根号二。',a=>amplitude(a,pi/2,-pi/4,2,true,'√2(sin x − cos x) = 2 sin(x − π/4)')],
  ['根号二与负根号六 · 余弦的振幅','模长 系数平方和为八，提出二倍根号二。','合成 剩下的式子恰是自变量加六十度的余弦。','峰值 自变量为负六十度时，取到二倍根号二。',a=>amplitude(a,-pi/3,pi/3,2*sqrt(2),false,'√2 cos x − √6 sin x = 2√2 cos(x + π/3)')],
  adjust('互换两角 · 先由差角求出第二个角的正弦',['第二个角的象限',3,4,3],['消去','定号','再转'],k=>{
    const t=atan2(-3,k===3?-4:4),v=roundTrig(sin(t+5*pi/4))
    return {steps:['交换差角次序不会改变余弦。把第一角减第二角看作整体，再减第一角，原式是第二角正弦的相反数。','原式等于五分之三，所以第二角正弦为负五分之三。第'+k+'象限的余弦为'+(k===3?'负':'')+'五分之四。','再转二百二十五度，新的正弦约为'+v+'。'],demo:a=>combine(a,t,5*pi/4,'sin(β + 5π/4) = '+(k===3?'7√2':'−√2')+' / 10',true)}
  })
]
