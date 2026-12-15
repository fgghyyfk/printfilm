import { type Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { combine } from './chordProofA.ts'

const {tan,cos,sin,atan2}=Math
export function slope(a:Stage,t:number,b:number,label:string){
  circle(a);arm(a,0,t,0,sky)
  arm(a,t,t+b,1,gold)
  if(b)arc(a,t,t+b,.64,1,green)
  const c=cos(t+b),s=sin(t+b),p=point(t+b)
  if(Math.abs(c)>.0001)a.rod([cx,cy,.23],[p[0],cy,.23],.055,green,2,'分母 '+roundTrig(c))
  if(Math.abs(s)>.0001)a.rod([p[0],cy,.23],p,.055,red,2,'分子 '+roundTrig(s))
  for(const [j,k] of [t,b,t+b].entries()){
    const y=1.58-1.2*j
    a.rod([1.3,y,0],[4.16,y,0],.02,cream,j,'横坐标为零时斜率不存在')
    const x=cos(k)
    a.move(a.ball(2.73,y,.15,.14,Math.abs(x)<.0001?red:[sky,green,gold][j],j,'余弦 '+roundTrig(x)),j,[2.73+1.38*x,y])
    a.label(['cos α','cos β','cos 终角'][j],[2.68,y-.39],j,.36)
  }
  result(a,label)
}
function tangent(sign:number):Entry{
  const sum=sign>0
  return adjust(sum?'正切的和角 · 哪一步不能除':'正切的差角 · 先看三个横坐标',['第二个角的度数',-90,90,sum?45:-30],['检查','相除','条件'],n=>{
    const d=45+sign*n,missing=Math.abs(n)===90,zero=d===90
    const v=roundTrig(tan(rad(d)))
    return {steps:['第一个角是四十五度。第二个角是'+n+'度。先看这两个角的余弦。',missing?'第二个角的正切没有定义，不能同除以两余弦的积。':'把正弦与余弦的展开式相除，再同除以两余弦的积。分母是'+(sum?'一减':'一加')+'两个正切的乘积。',zero?'最后分母为零，九十度的正切没有定义。':(missing?'可直接在圆上读数。':'三个余弦都非零。')+d+'度的正切约为'+v+'。'],
    demo:a=>{
      const b=rad(n),x=cx+r*cos(b),y=r*sin(b)
      slope(a,pi/4,sign*b,zero?'cos 90° = 0':'tan '+d+'° ≈ '+v)
      a.rod([cx,cy,.08],[x,cy+y,.08],.032,green,0,'第二个角的终边')
      if(sum)a.ring(x,cy+y,.25,.111,green,0,'按原方向相加')
      else{
        const dot=a.ball(x,cy+y,.25,.126,green,1,'折到负角的位置')
        a.animate(1,u=>dot.position.set(x,cy+y*cos(pi*u),.25+Math.abs(y)*sin(pi*u)))
      }
    }}
  })
}
const q=atan2(-3,4)
export const sumAngleA:Entry[]=[
  adjust('加角改为减负角 · 两个乘积的符号',['第二个角的度数',-60,60,30],['逆向','奇偶','相减'],n=>({
    steps:['六十度加'+n+'度，等于六十度减去'+(-n)+'度。','负角余弦保持不变，正弦变号。差角公式中的第二个乘积因此变号。','余弦乘积减去正弦乘积，得到'+(60+n)+'度的余弦，约为'+roundTrig(cos(rad(60+n)))+'。'],
    demo:a=>{
      combine(a,pi/3,rad(n),'cos(α + β) = cos α cos β − sin α sin β')
      const u=point(-rad(n))
      a.ring(u[0],u[1],.23,.161,red,0,'减去的相反角')
      if(n)a.rod(u,point(rad(n)),.03,green,1,'纵坐标互为相反数')
    }
  })),
  adjust('余角互换 · 用差角余弦推和角正弦',['第二个角的度数',-50,75,15],['余角','代换','还原'],n=>({
    steps:['先算四十五度加'+n+'度，再用九十度减这个和，得到'+(45-n)+'度。','求刚才这个差角的余弦。把第一个角的余角还原，余弦和正弦互换。','两个交叉乘积相加，就是和角正弦，约为'+roundTrig(sin(rad(45+n)))+'。'],
    demo:a=>combine(a,pi/4,-rad(n),'sin(α + β) = sin α cos β + cos α sin β')
  })),
  adjust('正弦差中的减号 · 换掉第二个角',['减去的角度',-80,90,50],['改写','变号','合并'],d=>({
    steps:['三十度减'+d+'度，改写成加上相反角。','第一项里第二个角取余弦，数值不变。第二项取正弦，符号翻转。','第一项减第二项，纵坐标约为'+roundTrig(sin(rad(30-d)))+'。'],
    demo:a=>combine(a,pi/6,-rad(d),'sin(α − β) = sin α cos β − cos α sin β',true)
  })),
  tangent(1),tangent(-1),
  adjust('和角公式退回诱导公式 · 整个直角在前',['直角数',1,4,2],['选角','置零','读取'],n=>({
    steps:['把'+90*n+'度与二十五度相加。','把第一个角的正弦和余弦分别代入。'+(n%2?'只保留第二个角的余弦项。':'只保留第二个角的正弦项。'),'结果是二十五度的'+['余弦','负正弦','负余弦','正弦'][n-1]+'。'],
    demo:a=>combine(a,n*pi/2,rad(25),'sin('+90*n+'° + α) = '+['cos α','−sin α','−cos α','sin α'][n-1],true)
  })),
  ['第四象限的差角高度 · 两项同向','定号 原角正弦为负五分之三，余弦为正五分之四。','相减 四十五度减原角的正弦，第一项是四倍根号二除以十，减去负三倍根号二除以十。','相加 两段都向上，合计十分之七倍根号二。',a=>combine(a,pi/4,-q,'sin(π/4 − α) = 7√2 / 10',true)],
  ['第四象限的和角横距 · 为何与差角高度相同','转动 从四十五度出发加上原角，沿顺时针转动。','分解 第一段是五分之四乘四十五度的余弦，第二段是五分之三乘四十五度的正弦。','相等 两段同时向右，相加仍得十分之七倍根号二。',a=>combine(a,pi/4,q,'cos(π/4 + α) = 7√2 / 10')],
  adjust('斜率为负四分之三 · 再顺转四十五度',['顺转角度',0,60,45],['原斜率','比值','结果'],n=>{
    const v=roundTrig(tan(q-rad(n)))
    return {steps:['原角在第四象限，纵坐标除以横坐标，得负四分之三。','按正切差角公式，分母是一加两正切的积，约为'+roundTrig(1-.75*tan(rad(n)))+'。',n===45?'负四分之七除以四分之一，斜率为-7。':'旋转后斜率约为'+v+'。'],demo:a=>slope(a,q,-rad(n),'tan(α − '+n+'°) ≈ '+v)}
  }),
  adjust('四十五度一加一减 · 互余关系是否依赖象限',['原角度数',-90,180,65],['互余','对称','展开'],n=>({
    steps:['四十五度减原角得到'+(45-n)+'度，四十五度加原角得到'+(45+n)+'度。两者和为九十度。','关于直线纵坐标等于横坐标翻折，第一点的纵坐标正是第二点的横坐标。','也可以分别展开，两式都是原角余弦减正弦，再乘二分之根号二。对任意实数角成立。'],
    demo:a=>{
      const t=rad(45-n),b=rad(45+n),p=point(t)
      circle(a);arm(a,0,t,0,sky)
      a.rod(point(pi/4),point(5*pi/4),.026,cream,0,'对称轴')
      const ball=a.ball(p[0],p[1],.18,.13,gold,1,'互余点')
      a.animate(1,u=>ball.position.set(cx+r*(cos(t)+sin(t)+(cos(t)-sin(t))*cos(pi*u))/2,cy+r*(cos(t)+sin(t)-(cos(t)-sin(t))*cos(pi*u))/2,.18+r*sin(rad(n))*sin(pi*u)))
      projections(a,b,2);pair(a,t,2)
      result(a,'sin(π/4 − α) = cos(π/4 + α)')
    }
  })),
  ['逆认正弦差 · 七十二度与四十二度','辨认 第一项正弦在前，第二项余弦在前，两个乘积相减。','合角 七十二度减四十二度等于三十度。','读数 差角的正弦是二分之一。',a=>combine(a,rad(72),-rad(42),'sin(72° − 42°) = 1/2',true)],
  ['同名相乘再相减 · 和角落在纵轴','辨认 二十度和七十度的余弦相乘，减去正弦的乘积。','合角 这两角相加是九十度。','读数 和角的横坐标是零，两个乘积正好相等。',a=>combine(a,rad(20),rad(70),'cos(20° + 70°) = 0')],
  ['给常数一找个角 · 还原正切和','识别 把分子中的一看作四十五度的正切。','分母 一减十五度的正切，也可看作一减两个正切的乘积，结果非零。','还原 整个分式是六十度的正切，等于根号三。',a=>slope(a,pi/4,pi/12,'tan(45° + 15°) = √3')]
]
