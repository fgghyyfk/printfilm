import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,atan2}=Math

// 先把转过第二个角的半径分解到第一条半径及其垂线上，再拼接两个有向投影。
export function components(a:Stage,t:number,b:number,vertical=false){
  circle(a);arm(a,0,t,0,sky)
  const p=point(t,r*cos(b)),q=point(t+b)
  if(Math.abs(cos(b))>.0001)a.rod([cx,cy,.14],p,.057,green,1,'沿原方向的分量')
  if(Math.abs(sin(b))>.0001)a.rod(p,q,.057,gold,1,'垂直分量')
  arm(a,t,t+b,1,cream)
  if(b)arc(a,t,t+b,.54,1,gold)
  const u=vertical?sin(t)*cos(b):cos(t)*cos(b),v=vertical?sin(t+b):cos(t+b)
  const at=(x:number)=>vertical?[2.34,cy+r*x,.16]:[2.58+r*x,cy,.16]
  const o=at(0),m=at(u),n=at(v)
  a.rod(at(-1.09),at(1.09),.021,cream,0,'有向投影的刻度')
  a.move(a.ball(p[0],p[1],.23,.1,green,1,'第一项 '+roundTrig(u)),1,m,.3)
  a.move(a.ball(q[0],q[1],.26,.107,gold,2,'合计 '+roundTrig(v)),2,n,.24)
  if(Math.abs(u)>.0001)a.rod(o,m,.047,green,1,'第一项')
  const shift=(s:number[])=>[s[0]+(vertical?.18:0),s[1]+(vertical?0:.18),.2]
  if(Math.abs(v-u)>.0001)a.rod(shift(m),shift(n),.045,gold,2,'第二项 '+roundTrig(v-u))
  a.ring(o[0],o[1],.18,.09,cream,0,'零')
  if(!vertical)a.label('cos ≈ '+roundTrig(v),[2.55,-.37],2,.44)
}
export function combine(a:Stage,t:number,b:number,label:string,vertical=false){
  components(a,t,b,vertical)
  result(a,label)
}
export const chordProofA:Entry[]=[
  adjust('同转一条弦 · 旋转为什么保长',['同转角度',-90,120,40],['差角','旋转','对齐'],n=>({
    steps:['从零度和六十度两个方向各取单位圆上的一点，连接成弦。','把两条半径和弦一起转过'+n+'度，两个端点变成'+n+'度和'+(n+60)+'度。','圆心角仍是60度。刚体旋转保持长度，所以新旧两条弦等长。'],
    demo:a=>{
      const d=pi/3,b=rad(n)
      circle(a);a.rod(point(0),point(d),.041,sky,0,'原弦')
      const g=a.group(cx,cy,.22,1,'刚体旋转')
      const u=[r,0,0],v=[r*cos(d),r*sin(d),0]
      g.add(a.rod(u,v,.05,gold),a.rod([0,0,0],u,.03,cream),a.rod([0,0,0],v,.03,cream))
      a.animate(1,t=>g.rotation.z=b*t)
      for(const k of [b,b+d])a.ball(point(k)[0],point(k)[1],.19,.111,green,2,'新端点')
      arc(a,b,b+d,.74,2,green)
      result(a,'|AP| = |A₁P₁|')
    }
  })),
  adjust('两点的距离 · 弦长平方展开后剩什么',['两角之差',15,170,90],['直角边','平方和','消项'],n=>{
    const b=pi/6,t=b+rad(n),x=cos(t)-cos(b),y=sin(t)-sin(b)
    return {steps:['两条半径分别指向三十度和'+(n+30)+'度。弦的水平差约为'+roundTrig(x)+'，竖直差约为'+roundTrig(y)+'。','两差各自平方再相加，得到弦长平方约为'+roundTrig(x*x+y*y)+'。两组平方和化为二，另有负二倍的同名坐标乘积之和。','另一条等长弦的平方等于二减二倍差角余弦。消掉相同项，差角余弦就是同名坐标乘积之和，'+(n===90?'等于0':'约为'+roundTrig(cos(t-b)))+'。'],demo:a=>{
      circle(a);const p=point(t),q=point(b),m=[p[0],q[1],.12]
      a.rod(p,q,.051,gold,0,'连接两点');a.rod(q,m,.05,green,1,'横坐标差')
      if(Math.abs(y)>.001)a.rod(m,p,.05,red,1,'纵坐标差')
      const X=1.2
      segment(a,X,X+.67*x*x,1.15,1,green,'水平差平方')
      if(Math.abs(y)>.001)segment(a,X+.67*x*x,X+.67*(x*x+y*y),1.15,1,red,'竖直差平方')
      a.rod(point(0),point(t-b),.033,cream,2,'同长的弦')
      segment(a,X,X+1.34*(1-cos(t-b)),.42,2,gold,'二减二倍差角余弦')
      result(a,'cos(α − β) = cos α cos β + sin α sin β')
    }}
  }),
  adjust('零弦 · 同终边时公式仍成立吗',['相差整圈数',-3,3,1],['同向','距离','验证'],k=>({
    steps:['从四十五度出发，两角相差'+k*360+'度。','两点重合，距离为零，不需要画退化三角形。','左边是整周角的余弦，右边是同一个角的余弦平方加正弦平方。两边都等于一。'],
    demo:a=>{
      circle(a);arm(a,0,pi/4,0,gold)
      arm(a,pi/4,pi/4+2*k*pi,1,green)
      for(const i of range(Math.abs(k)))a.ring(cx,cy,.04,.5+i*.26,k<0?red:sky,1,'完整一圈',.023)
      const p=point(pi/4)
      a.ring(p[0],p[1],.26,.185,green,1,'重合点')
      projections(a,pi/4,2);result(a,'cos(2kπ) = cos²β + sin²β = 1')
    }
  })),
  adjust('四个直角的倍数 · 余弦展开只留一项',['直角个数',0,3,1],['代入','置零','保留'],n=>({
    steps:['把第一个角取为'+90*n+'度，第二个角为三十五度。',n%2?'第一个角的余弦为零，只留下正弦乘积。':'第一个角的正弦为零，只留下余弦乘积。','结果是第二个角的'+['余弦','正弦','负余弦','负正弦'][n]+'。'],
    demo:a=>combine(a,n*pi/2,rad(-35),'cos('+90*n+'° − α) = '+['cos α','sin α','−cos α','−sin α'][n])
  })),
  adjust('已知纵坐标与横坐标 · 第三象限的根号取哪边',['第二个角的象限（二或三）',2,3,3],['第一点','第二点','相加'],n=>{
    const y=n===3?-12:12,t=atan2(4,-3),b=atan2(y,-5)
    return {steps:['第一点在第二象限，纵坐标五分之四，横坐标取负五分之三。','第二点横坐标是负十三分之五。按第'+n+'象限，纵坐标为'+(y<0?'负':'')+'十三分之十二。','横坐标乘积是六十五分之十五，再加纵坐标乘积，得到'+(y<0?'负六十五分之三十三':'六十五分之六十三')+'，约为'+roundTrig((15+4*y)/65)+'。'],
    demo:a=>combine(a,t,-b,'cos(α − β) = (15 '+(y<0?'−':'＋')+' 48) / 65')}
  }),
  ['十五度余弦 · 六十度减四十五度','拆分 两个特殊角相差十五度。','展开 余弦乘积是四分之根号二，正弦乘积是四分之根号六。','相加 差角的余弦要做加法，得到根号六与根号二的和除以四。',a=>combine(a,pi/3,-pi/4,'cos 15° = (√6 + √2) / 4')],
  ['负五分之三 · 第二象限向四十五度投影','定号 横坐标为负，纵坐标应为正五分之四。','配对 四十五度的两个坐标都等于二分之根号二。','抵消 将负三和正四相加，差角余弦是十分之根号二。',a=>combine(a,pi/4,-atan2(4,-3),'cos(π/4 − α) = √2 / 10')],
  ['十五与十七 · 第二象限和六十度相差多少','补边 已知正弦为十七分之十五，余弦为负十七分之八。','投影 和六十度作差，第一项是负十七分之四。','合并 第二项是三十四分之十五倍根号三。通分后加上第一项。',a=>combine(a,atan2(15,-8),-pi/3,'cos(θ − π/3) = (15√3 − 8) / 34')],
  ['第三与第四象限 · 两个负高度相乘','坐标 第一角正弦为负三分之二，余弦为负三分之根号五。','交换 第二角余弦为四分之三，正弦为负四分之根号七。交换两角次序，差角余弦不变。','符号 横坐标乘积为负，纵坐标乘积为正。相加得到二倍根号七减三倍根号五，再除以十二。',a=>combine(a,atan2(-Math.sqrt(7),3),-atan2(-2,-Math.sqrt(5)),'cos(β − α) = (2√7 − 3√5) / 12')]
]
