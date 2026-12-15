import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'

import { minuteTable } from './doubleAngleA.ts'

const {sin,cos,sqrt}=Math
const seed=.000290888
function errorTrack(a:Stage,n:number,digits?:number){
  const error=(d:number)=>(minuteTable(d*60,seed,digits).y-sin(rad(d)))*1e6
  const pts=range(n+1).map(error)
  const span=Math.max(.4,...pts.map(Math.abs))
  const X=(i:number)=>-3.72+7.44*i/90,Y=(v:number)=>.19+1.49*v/span
  a.rod([X(0),Y(0),0],[X(90),Y(0),0],.022,cream,0,'与直接计算相同')
  for(const i of range(7))a.box(X(i*15),Y(0),0,.047,.17,.1,cream,0,i*15+' 度')
  a.label('偏差 × 10⁶',[0,2.04],0,.38)
  a.path(pts.map((v,i)=>[X(i),Y(v)]),sky,1,.031,'每度取样一次，纵轴自动缩放')
  const b=a.ball(X(0),Y(0),.15,.11,gold,1,'逐行追踪')
  a.animate(1,t=>{
    const j=Math.floor(n*t),k=Math.min(j+1,n)
    b.position.set(X(n*t),Y(pts[j]+(pts[k]-pts[j])*(n*t-j)),.15)
  })
  a.ring(X(n),Y(pts[n]),.17,.19,green,2,'末次偏差',.035)
  result(a,n+'°    Δ × 10⁶ ≈ '+roundTrig(pts[n],4))
}
export const minuteLabA:Entry[]=[
  adjust('平面测量 · 同一条高怎样联系两条斜边',['左底角度数',25,65,40],['斜边','垂足','比例'],n=>{
    const h=6*sin(rad(n)),b=h/sin(rad(60))
    return {steps:['雷吉奥蒙塔努斯的前两卷讨论平面三角。试画一块三角形场地，左边长六米，左右底角依次为'+n+'度和六十度。','从顶点向底边作垂线。左边长乘左底角的正弦，得到高约为'+roundTrig(h)+'米。','右边长乘六十度的正弦也等于这条高。右边长约为'+roundTrig(b)+'米。整理就得到两边分别除以对角正弦，比值相等。'],demo:a=>{
      const x=-2.55+3.48*cos(rad(n)),y=-1.27+.58*h
      const L=[-2.55,-1.27,0],R=[x+.29*b,-1.27,0],P=[x,y,0]
      a.rod(L,R,.052,cream,0,'场地底边')
      a.rod(L,P,.067,sky,0,'左斜边六米')
      a.label(n+'°',[-2.31,-1.68],0,.39)
      a.label('60°',[R[0],-1.68],0,.39)
      a.rod(P,[x,-1.27,0],.045,gold,1,'共用的高')
      a.move(a.ball(x,y,.1,.104,gold,1,'垂足'),1,[x,-1.27])
      a.rod(R,P,.066,green,2,'右斜边约 '+roundTrig(b)+' 米')
      result(a,'6 sin '+n+'° ≈ '+roundTrig(b,3)+' × sin 60° ≈ '+roundTrig(h))
    }}
  }),
  adjust('韦达整理的和差化积 · 两个纵坐标的平均',['偏离六十度的度数',5,29,15],['等距','弦中点','投影'],n=>{
    const t=rad(60),u=rad(n),v=sin(t)*cos(u)
    return {steps:['在单位圆上取六十度两侧各偏离'+n+'度的点。较大的角是'+(60+n)+'度。','把端点相连，弦中点在六十度的射线上。到圆心的距离等于'+n+'度的余弦。','中点高度是六十度的正弦乘这个距离，又是两端高度的平均。所以两角正弦之和约为'+roundTrig(2*v,4)+'。'],demo:a=>{
      circle(a)
      const A=point(t-u),B=point(t+u),M=point(t,r*cos(u))
      for(const p of [A,B])a.rod([cx,cy,0],p,.041,sky,0,'单位半径')
      a.rod(A,B,.046,green,1,'两端点之间的弦')
      a.move(a.ball(A[0],A[1],.22,.092,gold,1,'弦中点'),1,M)
      a.rod([cx,cy,.14],M,.043,gold,1,'弦心距')
      for(const [i,p] of [A,M,B].entries()){
        const x=1.53+i*.84
        a.rod([x,cy,0],[x,p[1],0],.073,i===1?gold:sky,2,'高度 '+roundTrig((p[1]-cy)/r))
      }
      a.rod([M[0],M[1],.13],[3.57,M[1],.13],.022,gold,2,'平均高度')
      result(a,'sin '+(60-n)+'° + sin '+(60+n)+'° = 2 sin 60° cos '+n+'°')
    }}
  }),
  adjust('积化和差 · 旋转一对方向相反的角',['正弦角度数',35,85,55],['两次旋转','相消','平均'],n=>{
    const t=rad(n),u=rad(30),v=sin(t)*cos(u)
    return {steps:['把'+n+'度的正弦乘三十度的余弦换成两个正弦的和。先把终边顺逆各转三十度。','展开和角与差角正弦，其中余弦乘正弦的两项一正一负，正好相消。','剩下两份原积。把两个纵坐标之和取一半，原积约为'+roundTrig(v,4)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,cream)
      for(const d of [-1,1]){
        const y=sin(t+d*u)
        arm(a,t,t+d*u,1,d===1?green:sky)
        segment(a,1.05,1.05+2.85*y,.53+d*.61,1,d===1?green:sky,'旋转后的正弦')
      }
      segment(a,1.05,1.05+2.85*v,.53,2,gold,'两个正弦的平均')
      result(a,'sin '+n+'° cos 30° = (sin '+(n+30)+'° + sin '+(n-30)+'°) / 2')
    }}
  }),
  adjust('循环从二开始 · 表头零度是否已经输出',['制表的终点度数',1,90,90],['初值','循环','补零'],n=>({
    steps:['从一角分开始，初值已经输出一行。到'+n+'度，对应第'+60*n+'角分。','第二行开始每次加一角分。含末项，循环执行'+(60*n-1)+'次。输出后计数加一，再判断是否超出。','加上初值正好有'+60*n+'行。如果要求包括零度，还要单列正弦为零的一行，共'+(60*n+1)+'行。'],
    demo:a=>{
      const x=(i:number)=>-3.48+i*.079
      a.ball(x(0),.48,.13,.122,sky,0,'第一角分另行初始化')
      a.label('1′',[x(0),1.04],0,.4)
      for(const i of range(90))a.box(x(i+1),.48,0,.055,i%10===9?.99:.63,.28,i<n?gold:cream,1,'第'+(i+1)+'组，每组六十行')
      a.move(a.ball(x(0),-.35,.14,.11,gold,1,'到达最后一组'),1,[x(n),-.35])
      a.ball(-3.93,.48,.15,.115,green,2,'额外补入零度')
      a.label('0°',[-3.93,-.12],2,.37)
      result(a,'0′ … '+60*n+'′    '+(60*n+1)+' 行')
    }
  })),
  adjust('初始化 · 正弦给定后怎样确定余弦',['第一象限内的整度数',1,89,30],['已知量','两点','符号'],n=>{
    const t=rad(n)
    return {steps:['用较大的角看清初始化。已知'+n+'度的正弦约为'+roundTrig(sin(t),6)+'，先确定水平线。','圆上两个交点的横坐标互为相反数。只知道正弦值，不能确定余弦符号。','制表起点一角分和这个角都在第一象限，取正根。当前余弦约为'+roundTrig(cos(t),6)+'。'],demo:a=>{
      circle(a)
      const P=point(t),Q=point(pi-t)
      a.rod([cx-r,P[1],0],[cx+r,P[1],0],.026,cream,0,'正弦给出的高度')
      for(const p of [P,Q])a.ball(p[0],p[1],.18,.1,p===P?gold:red,1,p===P?'正根':'负根')
      arm(a,pi-t,t,2,gold);pair(a,t)
      result(a,'cos '+n+'° = √(1 − sin² '+n+'°)')
    }}
  }),
  adjust('新旧两行 · 哪个余弦要留到最后',['已制表的整度数',5,85,45],['保留','合并','更新'],n=>{
    const t=rad(n),u=rad(1/60),p=sin(t)*cos(u),q=cos(t)*sin(u)
    return {steps:['保留'+n+'度这行的正弦和余弦，步长一角分。旧正弦乘步长余弦，得到第一项。','旧余弦乘步长正弦，第二项约为'+roundTrig(q,6)+'。两项相加才是新正弦。金色线段把第二项放大三千倍。','这时才用新正弦更新余弦。新正弦约为'+roundTrig(p+q,6)+'，作为下一轮的旧值。'],demo:a=>{
      const L=-3.45
      segment(a,L,L+6.8*p,1.41,0,sky,'第一项 '+p.toFixed(9))
      segment(a,L,L+6.8*q*3000,.23,1,gold,'第二项放大三千倍')
      a.label('× 3000',[3.25,.24],1,.37)
      const b=a.ball(L+6.8*q*3000,.23,.15,.11,gold,2,'还原比例后相加')
      a.move(b,2,[L+6.8*(p+q),1.41])
      segment(a,L,L+6.8*sqrt(1-(p+q)**2),-.97,2,green,'新余弦')
      result(a,'sin('+n+'°1′) ≈ '+(p+q).toFixed(9))
    }}
  }),
  adjust('初值的末位 · 正弦表为何出现微小偏差',['比较到多少度',1,89,45],['近似','对照','偏差'],n=>{
    const v=minuteTable(n*60,seed).y
    return {steps:['用教材给出的一角分正弦近似值，从它递推到'+n+'度，中途保留计算精度。','把每个整度的结果减去直接计算值，再放大一百万倍。看曲线在零线的哪一侧。','末点放大后的差约为'+roundTrig((v-sin(rad(n)))*1e6)+'。初值的微小差异经过多次运算，会影响最后几位。'],demo:a=>{
      errorTrack(a,n)
      a.label('初值 0.000290888',[0,.93],0,.36)
    }}
  }),
  adjust('输出几位就存几位吗 · 每一步都舍入的后果',['第二行起正弦保留的小数位数',5,9,6],['固定初值','逐步取舍','比较'],digits=>{
    const err=(minuteTable(1800,seed,digits).y-.5)*1e6
    return {steps:['一角分初值不变，从第二行起，每次先把新正弦舍入到小数点后'+digits+'位，再据此求余弦。','递推到三十度，准确值是二分之一。计算值与它相差约'+roundTrig(Math.abs(err),4)+'个百万分之一。','只在最后输出时舍入，可以避免每一步重复引入舍入误差。不同步里偏差方向可能不同。'],demo:a=>errorTrack(a,30,digits)}
  })
]
