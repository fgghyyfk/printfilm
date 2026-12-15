import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { slope } from './sumAngleA.ts'
import { combine } from './chordProofA.ts'

const {atan,atan2,cos,sin,sqrt}=Math
function doubleArc(a:Stage,t:number,label:string){
  circle(a);arm(a,0,t,0,sky)
  arc(a,0,t,.56,0,sky);arc(a,t,2*t,.89,1,gold)
  arm(a,t,2*t,1,gold)
  pair(a,2*t);result(a,label)
}
export function minuteTable(n:number,s=sin(pi/10800),digits?:number){
  const c=sqrt(1-s*s)
  let y=0,x=1
  for(let i=0;i<n;i++){
    y=y*c+x*s
    if(digits&&i>0)y=roundTrig(y,digits)
    x=sqrt(Math.max(0,1-y*y))
  }
  return {x,y}
}
export const doubleAngleA:Entry[]=[
  adjust('两个角重合 · 和角公式变成哪三式',['原角度数',15,80,45],['相等','平方差','商'],n=>({
    steps:['让两个角都是'+n+'度。和角正弦的两项一样大，得到二倍正弦乘余弦。','和角余弦等于余弦平方减正弦平方，约为'+roundTrig(cos(rad(2*n)))+'。',n===45?'余弦为零，不能再作商。':'两项相除再同除以原角余弦平方，得到二倍正切除以一减正切平方。'],
    demo:a=>doubleArc(a,rad(n),n===45?'tan 90° 无定义':'tan '+2*n+'° ≈ '+roundTrig(Math.tan(rad(2*n))))
  })),
  adjust('余弦平方差 · 先消哪个平方',['原角度数',5,85,30],['两项','补一','等值'],n=>{
    const x=cos(rad(n))**2,y=1-x
    return {steps:['两条长度分别代表余弦平方和正弦平方，约为'+roundTrig(x)+'与'+roundTrig(y)+'。','两者相加是一。消掉正弦平方，得二倍余弦平方减一。消掉余弦平方，得一减二倍正弦平方。','两种写法都等于'+2*n+'度的余弦，约为'+roundTrig(x-y)+'。'],demo:a=>{
      segment(a,-3.4,-3.4+6.8*x,1.6,0,green,'余弦平方');segment(a,-3.4+6.8*x,3.4,1.6,0,red,'正弦平方')
      for(const [j,p] of [-1,1].entries()){
        const h=.5-1.1*j
        segment(a,0,p*3.4,h,1,cream,'正负一')
        segment(a,p*3.4,(x-y)*3.4,h+.21,1,j?red:green,'沿相反方向返回')
        a.ball((x-y)*3.4,h,.2,.14,gold,2,'同一结果')
      }
      a.rod([(x-y)*3.4,-.8,0],[(x-y)*3.4,.92,0],.031,gold,2,'对齐')
      result(a,'2 cos²α − 1 = 1 − 2 sin²α')
    }}
  }),
  adjust('两步求四倍角 · 二倍角在哪个象限',['二倍角的象限',1,2,2],['范围','取根','再倍'],k=>{
    const x=k===2?-12:12,t=atan2(5,x)
    return {steps:['原角在四十五度到九十度之间时，二倍角就在第二象限。切换象限可以对比符号。','二倍角的正弦是十三分之五。按第'+k+'象限，余弦为'+(x<0?'负':'')+'十三分之十二。','二倍角再加倍，正弦为两坐标乘积的两倍，约为'+roundTrig(10*x/169)+'。余弦为一百六十九分之一百一十九。'],demo:a=>doubleArc(a,t,'sin 4α = '+10*x+' / 169')}
  }),
  ['四倍角的正切 · 用哪两个数相除','坐标 二倍角在第二象限，横坐标负十三分之十二，纵坐标十三分之五。','再转 四倍角的正弦为负一百六十九分之一百二十，余弦为一百六十九分之一百一十九。','约分 纵坐标除以横坐标，得负一百一十九分之一百二十。',a=>slope(a,atan2(5,-12),atan2(5,-12),'tan 4α = −120 / 119')],
  adjust('两种顺序 · 三角形的两个内角先加还是先倍',['解法编号',1,2,1],['内角','组合','斜率'],n=>{
    const t=atan(.75),b=atan(2),u=n===1?2*t:t+b,v=2*(t+b)
    return {steps:['三角形第一个内角余弦为五分之四，得到正切四分之三。第二个角正切为二。',n===1?'各自加倍，两个正切分别为七分之二十四和负三分之四，再用和角公式。':'先求和角正切，得到负二分之十一，再用倍角公式。','最后都得到分母117，分子四十四。两条路的末点重合。'],demo:a=>{
      slope(a,u,v-u,'tan(2A + 2B) = 44 / 117')
      arc(a,0,t,.44,0,green);arc(a,t,u,.8,1,sky)
      a.ring(point(v)[0],point(v)[1],.23,.19,gold,2,'两条路线同一点')
    }}
  }),
  ['八分之一角到四分之一角 · 先缩小区间','范围 原角介于八倍和十二倍圆周率之间。八分之一角位于第三象限。','定号 八分之一角的余弦是负五分之四，正弦是负五分之三。','倍角 四分之一角正弦为二十五分之二十四，余弦为二十五分之七，正切是七分之二十四。',a=>doubleArc(a,pi+atan(.75),'sin = 24/25   cos = 7/25   tan = 24/7')],
  ['先减半周再平方 · 哪一步符号消失','还原 减去半周后正弦是五分之三，原角正弦是负五分之三。','选择 只知道正弦，用一减二倍正弦平方，避开余弦的符号。','结果 二倍角的余弦为二十五分之七。另一种横坐标也给出相同结果。',a=>{
    const t=atan(.75)
    circle(a)
    for(const b of [-t,pi+t]){
      arm(a,0,b,0,sky);arm(a,b,b*2,1,gold)
      a.rod(point(b*2),[cx+r*cos(b*2),cy,.08],.033,green,2,'相同的横坐标')
    }
    result(a,'cos 2α = 1 − 2(3/5)² = 7/25')
  }],
  ['正弦加倍后反号 · 先检查能否约去','分解 二倍角正弦等于原角正弦的相反数。移项后提取原角正弦。','范围 原角严格在第二象限，正弦不为零，所以二倍余弦加一为零。','确定 余弦为负二分之一，原角是一百二十度，正切为负根号三。',a=>{
    circle(a);arm(a,0,2*pi/3,0,sky)
    a.rod(point(2*pi/3),point(4*pi/3),.031,green,1,'高度互为相反数')
    arm(a,2*pi/3,4*pi/3,1,green);projections(a,2*pi/3,2)
    result(a,'cos α = −1/2    tan α = −√3')
  }],
  adjust('求原斜率 · 倍角的正切是三分之一',['根的编号',1,2,2],['设元','解根','验证'],n=>{
    const v=-3+(n===1?-1:1)*sqrt(10),t=atan(v)
    return {steps:['若原角余弦为零，加倍后正切为零，与条件矛盾。可设原角正切为未知数。','交叉相乘，得到未知数平方加六倍未知数加一为零。配方得到负三加减根号十。','选中根约为'+roundTrig(v)+'。两个根都不等于正负一，代回均成立。'],demo:a=>{
      doubleArc(a,t,'tan α = −3 '+(n===1?'−':'+')+' √10')
      arm(a,0,atan(-6-v),0,cream)
      a.rod(point(2*t),point(2*t+pi),.029,green,2,'两个倍角有相同的斜率')
    }}
  }),
  ['十五度的正弦乘余弦 · 补二再减半','观察 因子同角，一个是正弦，一个是余弦。','加倍 两倍乘积对应三十度的正弦，是二分之一。','归还 原积只占它的一半，得四分之一。',a=>combine(a,pi/12,pi/12,'sin 15° cos 15° = sin 30° / 2 = 1/4',true)],
  ['八分之一圆周率的平方差 · 角度加倍','识别 同一角的余弦平方减正弦平方。','倍角 直接变成四分之一圆周率的余弦。','横距 横坐标为二分之根号二。',a=>combine(a,pi/8,pi/8,'cos²(π/8) − sin²(π/8) = √2 / 2')],
  ['二十二点五度的正切 · 分子还少一个二','检查 分母是一减正切平方，分子只有一个正切。','对齐 把分子乘二，变成四十五度的正切，等于一。','恢复 原分式的值是二分之一。',a=>slope(a,pi/8,pi/8,'tan 45° / 2 = 1/2')],
  ['二倍余弦平方减一 · 和平方差如何互换','拆一 把一写成二十二点五度的余弦平方加正弦平方。','整理 剩下余弦平方减正弦平方，角度加倍。','读数 四十五度余弦为二分之根号二。',a=>doubleArc(a,pi/8,'2 cos²22.5° − 1 = √2 / 2')],
  adjust('每次多走一角分 · 递推一张正弦表',['制表到多少度',1,90,30],['初始化','递推','查表'],n=>{
    const {y}=minuteTable(n*60)
    return {steps:['一度有六十角分。用一角分的正弦作初值，由平方关系求正的余弦。','每次用旧正弦乘步长余弦，再加旧余弦乘步长正弦。更新后用非负平方根恢复余弦。','走到'+n+'度共'+n*60+'步，正弦约为'+roundTrig(y,6)+'。程序内部保留更多位，到输出时才舍入。'],demo:a=>{
      const g=plot(a,[0,90,0,1.08])
      for(const k of range(10))g.mark(k*10,sin(rad(k*10)),0,sky,true)
      const f=(x:number)=>minuteTable(Math.round(x*60)).y
      g.curve(f,0,n,1,gold,'按角分递推取样')
      g.trace(f,0,n,1,green);g.mark(n,y,2,green)
      result(a,n*60+'′    sin ≈ '+roundTrig(y,8))
    }}
  }),
  adjust('递推表的边界 · 九十度以后还能一直取正根吗',['终止角度',80,110,95],['正根','越界','比较'],n=>{
    const t=rad(n)
    return {steps:['从零到九十度，余弦非负。','观察'+n+'度的横坐标。由正弦平方只能恢复横坐标的绝对值。',n>90?'这里余弦已经为负，若继续取正根，点会被折回右侧。':'这里余弦仍非负，可以取非负平方根。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold);projections(a,t,1)
      const p=point(t)
      a.move(a.ball(p[0],p[1],.21,.11,green,1,'直接取非负根'),1,[cx+r*Math.abs(cos(t)),p[1]],.19)
      pair(a,t);result(a,'√(1 − sin²θ) = |cos θ|')
    }}
  })
]
