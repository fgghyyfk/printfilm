import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'
import { slope } from './sumAngleA.ts'
import { combine } from './chordProofA.ts'

const {sin,cos,tan,asin,acos,atan,sqrt}=Math
export const finalSumsA:Entry[]=[
  adjust('已知两锐角之和 · 减去第一角',['第一角正弦的分子，分母五',1,4,4],['定号','作差','读值'],n=>{
    const u=acos(5/13),v=asin(n/5)
    return {steps:['两角都是锐角，且和角余弦为十三分之五，和角正弦取正十三分之十二。','第一角正弦为五分之'+n+'。先由平方和恢复正的余弦，再将第一角从和角中减去。','第二角正弦约为'+roundTrig(sin(u-v))+'。'+(n===4?'精确值为六十五分之十六。':'')],demo:a=>combine(a,u,-v,'sin β = sin[(α + β) − α] ≈ '+roundTrig(sin(u-v)),true)}
  }),
  adjust('偏移角怎样抵消 · 合起来相差半周',['第一个余弦的分子，分母五',1,4,3],['取角','合并','变号'],n=>{
    const u=acos(n/5),v=pi+asin(12/13),s=-sin(u+v)
    return {steps:['把四十五度减第一角改成第一角减四十五度，余弦不变。新角为锐角，余弦为五分之'+n+'。','二百二十五度加第二角在第三象限，正弦为负十三分之十二，余弦取负十三分之五。','两个新角相加比原角和多半周。正弦要反号，得到约'+roundTrig(s)+'。'],demo:a=>{
      combine(a,u,v,'sin(α + β) = −sin(u + v) ≈ '+roundTrig(s),true)
      arm(a,u+v,u+v-pi,2,red)
    }}
  }),
  adjust('两倍第二角再相加 · 正切相乘是否为一',['第一角正切的分母',2,10,7],['锐角','加倍','合成'],n=>{
    const t=atan(1/n),b=atan(1/3)
    return {steps:['第一角正切为'+n+'分之一。第二角正弦为十分之根号十，第二角为锐角，正切为三分之一。','先把第二角加倍，正切是四分之三。与第一角正切的积小于一，和角分母非零。','和角正切约为'+roundTrig(tan(t+2*b))+'。'+(n===7?'分子分母同为二十八分之二十五，所以恰好是一。':'')],demo:a=>{
      slope(a,t,2*b,'tan(α + 2β) ≈ '+roundTrig(tan(t+2*b)))
      arc(a,t,t+b,1.07,1,green);arc(a,t+b,t+2*b,1.33,2,green)
    }}
  }),
  adjust('等式两边的三个正切 · 乘回分母有前提',['第二角度数',10,75,60],['定义','相乘','展开'],n=>({
    steps:['第一角三十度，第二角'+n+'度。先看两个原角以及和角的余弦。','和角正切公式在双方有意义时，分母是一减两个原角正切的积。',n===60?'和角正切无定义，不能把零乘无定义看作零。':'把分母乘回去，原来两个正切的和，等于和角正切减去三个正切的积。'],
    demo:a=>slope(a,pi/6,rad(n),n===60?'cos(α + β) = 0':'tan α + tan β = (1 − tan α tan β) tan(α + β)')
  })),
  adjust('凑出六十度 · 正切和加根号三倍的积',['较小角度数',1,29,20],['定和','代入','消去'],n=>({
    steps:['一角取'+n+'度，另一角取'+(60-n)+'度。两角和为六十度。','两正切之和等于根号三乘一减两正切的积。','再加根号三倍乘积，结果恒为根号三，约1.732。'],
    demo:a=>{
      const t=rad(n),v=sqrt(3)*tan(t)*tan(pi/3-t)
      circle(a);arm(a,0,t,0,sky);arm(a,t,pi/3,1,gold)
      segment(a,1.24,1.24+1.54*(sqrt(3)-v),1.3,1,sky,'两正切之和')
      segment(a,1.24+1.54*(sqrt(3)-v),1.24+1.54*sqrt(3),1.3,2,gold,'根号三倍乘积')
      result(a,'tan α + tan β + √3 tan α tan β = √3')
    }
  })),
  adjust('和角是一百三十五度 · 两个差的积',['第一角度数',30,105,65],['和角','分配','例外'],n=>({
    steps:['一角为'+n+'度，另一角为'+(135-n)+'度，和角正切是负一。','两个一减正切相乘，展开得一减两正切的和，再加两正切的积。',n===45||n===90?'原角中有九十度，必须排除。':'两正切之和为负一加它们的积，代回结果为2。'],
    demo:a=>{
      slope(a,rad(n),rad(135-n),n===45||n===90?'原式无定义':'(1 − tan α)(1 − tan β) = 2')
      arm(a,0,rad(135-n),1,green)
    }
  })),
  adjust('一百二十度的正切 · 相消后还要检查除数',['第一角度数',0,60,20],['拆项','合并','相除'],n=>({
    steps:['前两个角分别是'+n+'度和'+(60-n)+'度。最后一项是一百二十度的正切，等于负根号三。','前两项相加后减根号三，恰好只剩负根号三倍的两正切乘积。',n===0||n===60?'乘积为零，原分式无定义。':'除以非零乘积，得到负根号三，约为-1.732。'],
    demo:a=>{
      circle(a);arm(a,0,rad(n),0,sky);arm(a,0,rad(60-n),0,green)
      arm(a,pi/3,2*pi/3,1,gold);projections(a,2*pi/3,2)
      a.ring(point(rad(n))[0],point(rad(n))[1],.18,.15,n===0||n===60?red:green,2,'检查除数')
      result(a,n===0||n===60?'分母为零':'商 = −√3')
    }
  })),
  adjust('正弦与余弦的倒数差 · 六十度加原角',['原角度数',5,25,10],['通分','合角','比较'],n=>{
    const t=rad(n),v=4*cos(pi/3+t)/sin(2*t)
    return {steps:['角取'+n+'度。正弦的倒数减根号三除以余弦，两项通分。','分子是余弦减根号三倍正弦，合成二倍的六十度加原角的余弦。分母是二倍角正弦的一半。','结果约为'+roundTrig(v)+'。'+(n===10?'七十度余弦等于二十度正弦，两者可以约去。':'')],demo:a=>combine(a,pi/3,t,'4 cos(60° + x) / sin 2x ≈ '+roundTrig(v))}
  }),
  adjust('四十度正弦乘正切差 · 两个余角相遇',['正切角度数',1,35,10],['通分','作差','约去'],n=>{
    const t=rad(n),v=sin(rad(40))*(tan(t)-sqrt(3))
    return {steps:['把'+n+'度的正切减根号三通分，分母是该角的余弦。','分子是二倍的原角减六十度的正弦。还要乘四十度的正弦。','结果约为'+roundTrig(v)+'。'+(n===10?'二倍四十度正弦乘五十度正弦等于十度余弦，注意负号。':'')],demo:a=>combine(a,t,-pi/3,'2 sin 40° sin(x − 60°) / cos x ≈ '+roundTrig(v),true)}
  }),
  adjust('七十度正切变余切 · 利用互余消分母',['与第一角互余的度数',10,40,20],['换角','整理','化简'],n=>{
    const t=rad(n),v=cos(pi/18)*(sqrt(3)*sin(t)-cos(t))/sin(t)
    return {steps:['第一个正切的角是'+(90-n)+'度，等于用'+n+'度的余弦除以正弦。','乘根号三倍正切减一，分子可合成负二倍的六十度加原角的余弦。','再乘十度余弦，得到约'+roundTrig(v)+'。'+(n===20?'八十度余弦等于十度正弦，再用倍角关系。':'')],demo:a=>{
      combine(a,t,pi/3,'−2 cos 10° cos(60° + x) / sin x ≈ '+roundTrig(v))
      arm(a,0,pi/2-t,0,green)
    }}
  }),
  adjust('五十度正弦乘一加根号三倍正切',['正切角度数',1,30,10],['展开','合角','倍角'],n=>{
    const t=rad(n),v=sin(rad(50))*(1+sqrt(3)*tan(t))
    return {steps:['把括号通分，分子是'+n+'度的余弦加根号三倍正弦。','分子等于二倍的六十度减原角的余弦。','乘五十度正弦再除以原角余弦，约为'+roundTrig(v)+'。'+(n===10?'分子变成一百度正弦，等于分母十度余弦。':'')],demo:a=>{
      combine(a,pi/3,-t,'2 sin 50° cos(60° − x) / cos x ≈ '+roundTrig(v))
      arm(a,0,rad(50),0,cream)
    }}
  })
]
