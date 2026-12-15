import { type Entry } from './books.ts'
import { adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { slope } from './sumAngleA.ts'
import { combine } from './chordProofA.ts'

const {sin,cos,asin,acos,atan,tan,sqrt}=Math
export const angleReviewA:Entry[]=[
  ['跨越负半轴 · 两个未知坐标各取什么号','定号 第二象限正弦为三分之二，余弦为负三分之根号五。','补齐 第三象限余弦为负四分之三，正弦为负四分之根号七。','相加 差角余弦为四分之根号五减六分之根号七。',a=>combine(a,pi-asin(2/3),acos(.75)-pi,'cos(α − β) = √5/4 − √7/6')],
  adjust('还原两个锐角 · 已知和角的负余弦',['第一角余弦的分子，分母七',1,4,1],['和角','作差','检验'],n=>{
    const t=acos(-11/14),b=acos(n/7),v=cos(t-b)
    return {steps:['两个锐角之和小于一百八十度。已知和角余弦为负十四分之十一，因此正弦取正。','用和角减去第一个角，第一个角的余弦为七分之'+n+'。','差角余弦约为'+roundTrig(v)+'。'+(v>0?'结果是锐角，符合要求。':'差角超过九十度，不能同时满足两个锐角的条件。')],demo:a=>combine(a,t,-b,'cos β = cos[(α+β) − α] ≈ '+roundTrig(v))}
  }),
  adjust('三十度加锐钝角 · 用范围保留一个候选',['试验角度',60,150,113],['开区间','交点','退回'],n=>{
    const u=pi-asin(.6),t=rad(n+30)
    return {steps:['原角严格介于六十度和一百五十度之间。试取'+n+'度，'+(n===150||n===60?'不在开区间内。':'加三十度后的正弦约为'+roundTrig(sin(t))+'。'),'加三十度后在第二象限。正弦为五分之三，余弦只可能是负五分之四。','再减三十度，原角余弦为十分之三减五分之二倍根号三。'],demo:a=>{
      circle(a);arc(a,pi/2,pi,r,0,gold)
      arm(a,0,t,0,cream)
      a.rod([cx-r,cy+.6*r,.1],[cx,cy+.6*r,.1],.029,green,1,'正弦为五分之三')
      arm(a,u,u-pi/6,2,green)
      result(a,'cos α = (3 − 4√3) / 10')
    }}
  }),
  ['三角形的第三角 · 先排除钝角支','排除 第一角正弦为十三分之五，第二角余弦为五分之三。若第一角为钝角，补角的正弦比第二角正弦小，两角之和会超过半周。','合角 所以第一角余弦为十三分之十二。前两角的和角余弦是六十五分之十六。','补角 第三角与它互补，余弦为负六十五分之十六。',a=>{
    const t=asin(5/13),b=acos(.6)
    combine(a,t,b,'cos C = −cos(A + B) = −16/65')
    arc(a,pi-t,pi-t+b,.86,0,red);arm(a,t+b,pi-t-b,2,green)
  }],
  adjust('和角差角的正切 · 一加一减得两个倍角',['差角的正切',1,8,5],['合成','倍角一','倍角二'],n=>({
    steps:['和角正切为三，差角正切为'+n+'。把两角相加得到第一个角的两倍，相减得到第二个角的两倍。','第一个倍角正切是两正切之和除以一减乘积，约为'+roundTrig((3+n)/(1-3*n))+'。','第二个倍角正切是两正切之差除以一加乘积，约为'+roundTrig((3-n)/(1+3*n))+'。'],
    demo:a=>{
      const t=atan(3),b=atan(n)
      circle(a);arm(a,0,t,0,sky)
      for(const j of [1,-1]){
        const d=t+j*b,k=j===1?1:2
        arm(a,t,d,k,j===1?gold:green)
        a.rod(point(d),point(d+pi),.026,j===1?gold:green,k,'斜率 '+roundTrig(tan(d)))
      }
      result(a,'tan 2α ≈ '+roundTrig(tan(t+b))+'    tan 2β ≈ '+roundTrig(tan(t-b)))
    }
  })),
  ['三百四十七度的负号 · 配成差角余弦','换角 三百四十七度的正弦是负的十三度正弦，一百四十八度余弦是负的五十八度正弦。','配角 七十七度正弦等于十三度余弦，于是两项变成同名乘积相加。','结果 五十八度与十三度相差四十五度，余弦为二分之根号二。',a=>combine(a,rad(58),rad(-13),'cos(58° − 13°) = √2 / 2')],
  ['四个正弦积 · 先认十六度和四十四度','前项 一百六十四度与二百二十四度的正弦相乘，变成负的十六度正弦乘四十四度正弦。','后项 二百五十四度与三百一十四度正弦都为负，乘积为两个锐角的余弦之积。','合并 变成六十度的余弦，等于二分之一。',a=>combine(a,rad(16),rad(44),'cos(16° + 44°) = 1/2')],
  adjust('公共角消去 · 两个复合角再作差',['中间角度数',-60,90,20],['换序','相减','固定'],n=>({
    steps:['首角为三十五度，末角为四十度，中间角为'+n+'度。交换余弦中差角的次序不影响值。','用首角加中间角，减去中间角减末角，得到七十五度。','中间角改变时两次转动都在变，最终高度始终是七十五度的正弦。'],
    demo:a=>{
      combine(a,rad(35+n),rad(40-n),'sin[(α+β) − (β−γ)] = sin(α+γ)',true)
      arm(a,0,rad(35),0,cream)
      if(n)arc(a,rad(35),rad(35+n),.94,0,red)
      a.ring(point(rad(75))[0],point(rad(75))[1],.25,.148,green,2,'与中间角无关的端点')
    }
  })),
  adjust('两个差角相加 · 负的余弦从何而来',['中间角度数',-45,100,55],['同向','提负','抵消'],n=>({
    steps:['首角为八十度，末角为三十度，中间角取'+n+'度。把第二个余弦中的差角换序。','正弦乘积减余弦乘积，等于两差角之和的余弦再取负。','两个差角相加得到五十度。原式约为负零点六四三。'],
    demo:a=>{
      combine(a,rad(80-n),rad(n-30),'−cos[(α−β) + (β−γ)] = −cos 50°')
      a.move(a.ball(cx+r*cos(rad(50)),cy,.23,.123,red,2,'取相反数'),2,[cx-r*cos(rad(50)),cy])
    }
  })),
  ['五倍四分之一圆周率 · 从分式还原和角','核对 两角分别是二百二十五度、七十五度，正切都存在。','相加 还原正切和角公式，得到三百度。','归位 终边在第四象限，斜率是负根号三。',a=>slope(a,5*pi/4,5*pi/12,'tan 300° = −√3')],
  adjust('正切分式的反号 · 化简后仍有禁点',['两角相差的度数',-90,90,30],['展开','分母','相除'],n=>({
    steps:['选两角相差'+n+'度。和角正弦减两倍第一角正弦乘第二角余弦，化成差角正弦的相反数。','两倍正弦乘积加和角余弦，恰好化成差角余弦。',Math.abs(n)===90?'分母为零，原式没有意义。':'商为差角正切的相反数，约为'+roundTrig(-tan(rad(n)))+'。'],
    demo:a=>{
      slope(a,rad(20+n),rad(-20),Math.abs(n)===90?'cos(α−β) = 0':'−tan(α−β) ≈ '+roundTrig(-tan(rad(n))))
      arm(a,rad(n),rad(-n),2,green)
    }
  })),
  adjust('按百分位报告倍角 · 何时开始舍入',['正弦的百分数',1,99,80],['补齐','加倍','舍入'],n=>{
    const y=n/100,x=sqrt(1-y*y),t=asin(y)
    return {steps:['锐角正弦为'+y+'。余弦取非负平方根，保留内部精度。','正弦用两倍乘积，余弦用一减二倍正弦平方。','最后保留两位小数，倍角正弦约为'+(2*x*y).toFixed(2)+'，余弦约为'+(1-2*y*y).toFixed(2)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      arm(a,t,2*t,1,gold);pair(a,2*t)
      result(a,'sin 2α ≈ '+(2*x*y).toFixed(2)+'    cos 2α ≈ '+(1-2*y*y).toFixed(2))
    }}
  })
]
