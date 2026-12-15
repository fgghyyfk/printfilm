import { type Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

import { foldMeasure } from './foldA.ts'
import { tile } from './boundPracticeB.ts'
import { polygon } from './relationA.ts'

const {sqrt,hypot,cos,sin}=Math
export const paperBoundB:Entry[]=[
  adjust('三个根式相加 · 每个数出现了几次',['第三个正数',1,7,5],['配对','求和','同时取等'],n=>{
    const values=[2,2,n],sum=2+2*sqrt(2*n)
    return {steps:['取二、二和'+n+'，把三个数两两配对，分别比较算术平均与几何平均。','三个算术平均加起来，每个数都贡献两个一半，合计'+(n+4)+'。三个几何平均相加约为'+roundTrig(sum,4)+'。','每组算术平均都不小于几何平均。要让两边的总和相等，三个数必须全部相等。'],demo:a=>{
      values.forEach((x,i)=>{
        const y=values[(i+1)%3],h=1.76-i*.93
        segment(a,-3.63,-3.63+.84*(x+y)/2,h,0,sky,'算术平均')
        segment(a,-3.63,-3.63+.84*sqrt(x*y),h-.34,1,green,'几何平均')
        a.move(a.ball(-3.63,h-.34,.2,.097,gold,1,'两数乘积的平方根'),1,[-3.63+.84*sqrt(x*y),h-.34])
      })
      segment(a,-3.63,-3.63+.63*(n+4),-1.08,2,sky,'算术平均之和')
      segment(a,-3.63,-3.63+.63*sum,-1.56,2,green,'几何平均之和')
      result(a,'a + b + c ≥ √(ab) + √(bc) + √(ca)')
    }}
  }),
  adjust('每个解都要落在开射线里 · 临界值能取吗',['参数的三倍',-6,6,1],['两根','约束','包含'],n=>{
    const v=-n/3,l=Math.min(1,v),h=Math.max(1,v)
    return {steps:['把二次式分成横坐标减一与横坐标加参数的乘积。两根是负的参数和一。参数为三分之'+n+'。'+(n===-3?'两根重合，解集只含一。':'取两根之间的闭区间。'),'要求每个解都大于负三分之一。固定的根一符合，另一个根必须严格大于负三分之一。',n>=1?'当前不符合。参数必须小于三分之一，临界值会让闭端点碰到禁点。':'当前符合。所有小于三分之一的参数都可以，根的先后次序不影响判断。'],demo:a=>{
      const x=axis(a,-3,3,-1.11)
      if(l<h)segment(a,x(l),x(h),1.53,0,sky,'二次不等式的解集')
      for(const u of new Set([l,h]))a.ball(x(u),1.53,.12,.126,sky,0,'包含端点 '+roundTrig(u))
      segment(a,x(-1/3),x(3),.45,1,green,'向右延伸')
      a.ring(x(-1/3),.45,.16,.154,cream,1,'不含负三分之一',.034)
      a.move(a.ball(x(v),1.53,.22,.115,gold,2,'随参数移动的根'),2,[x(v),.45])
      a.rod([x(-1/3),-1.08,.08],[x(-1/3),1.91,.08],.026,red,2,'严格界线')
      result(a,'−a > −1/3    a < 1/3')
    }}
  }),
  adjust('分母里多一个减一 · 还原时不要漏掉常数',['原输入',2,8,3],['拆项','换元','还原'],n=>{
    const f=(x:number)=>x+4/(x-1)
    return {steps:['分子是平方减一次项再加四，除以输入减一后，得到输入加四除以输入减一的差。','输入取'+n+'，用正数'+(n-1)+'替换输入减一。新式为新数加四除以新数，再加一，结果约为'+roundTrig(f(n))+'。','前两项的积为四，最小和为四。加回一，最小值是五。此时新数为二，原输入为三。'],demo:a=>{
      const g=plot(a,[0,9,0,12])
      g.curve(f,1.39,8.7)
      g.trace(f,1.4,n)
      a.rod(g.point(1,0),g.point(1,11),.024,red,0,'定义域的左界')
      g.mark(3,5,2,green)
      g.curve(()=>5,1,8.7,2,green,'水平下界')
      result(a,'x = '+n+'    y ≈ '+roundTrig(f(n)))
    }}
  }),
  adjust('折过去的长边与上边相交 · 哪两段等长',['长边',7,11,8],['纸片','翻折','等距'],n=>{
    const {h,dp}=foldMeasure(n),k=.47,w=n*k,v=h*k,x=-w/2,y=-1.42
    return {steps:['矩形周长二十四，长边'+n+'，短边'+h+'。沿左下到右上的对角线，翻起右下角。','折叠保角，上下两边平行。交点到对角线两端的距离相等。设上边左段为未知量，则它的平方加短边平方，等于上边右段的平方。','展开消去两个平方项，左段长为十二减七十二除以长边，约为'+roundTrig(dp,4)+'。绿色三角形的底和高都已知。'],demo:a=>{
      const A=[x,y],D=[x,y+v],C=[x+w,y+v],P=[x+k*dp,y+v]
      tile(a,[A,D,C],sky,0,'固定的半张纸')
      const sheet=a.group(x,y,.11,0,'绕对角线旋转')
      const side=tile(a,[[0,0],[w,0],[w,v]],gold,0,'折起的半张纸')
      sheet.add(side,a.rod([0,0,0],[w,0,0],.043,cream),a.ball(w,0,0,.106,red))
      const hinge=new a.T.Vector3(w,v,0).normalize()
      a.animate(1,t=>sheet.quaternion.setFromAxisAngle(hinge,-pi*t))
      a.rod([...A,.21],[...C,.21],.03,cream,0,'折痕')
      const face=tile(a,[A,D,P],green,2,'直角三角形面积 '+roundTrig(dp*h/2))
      face.position.z=.235
      for(const q of [A,C]){
        a.rod([...P,.36],[...q,.36],.036,cream,2,'等长 '+roundTrig(n-dp,4))
        a.ball((P[0]+q[0])/2,(P[1]+q[1])/2,.36,.078,red,2,'等长标记')
      }
      a.label('P',[P[0],P[1]+.28,.4],2,.39)
      result(a,'DP = 12 − 72 / '+n+' ≈ '+roundTrig(dp,4))
    }}
  }),
  adjust('最大面积出现在哪一折 · 精确点和整数点',['长边选项，末档为最优点',7,12,9],['面积式','乘积固定','检验'],n=>{
    const x=n===12?sqrt(72):n,{S}=foldMeasure(x),max=108-72*sqrt(2)
    return {steps:['长边严格在六和十二之间。'+(n===12?'现在标出精确的最优点。':'选取长边'+n+'。')+'用短边乘上边左段再除以二，面积是'+roundTrig(S,5)+'左右。','展开得一百零八减六倍长边，再减四百三十二除以长边。减去的两项乘积固定，所以和最小时，面积最大。','两项相等得到长边为六倍根号二，最大面积为一百零八减七十二倍根号二，约'+roundTrig(max,5)+'。'],demo:a=>{
      const g=plot(a,[0,12.3,0,7]),f=(u:number)=>foldMeasure(u).S
      g.curve(f,6,12);g.trace(f,6.01,x)
      for(const t of [6,12])g.mark(t,0,0,cream,true)
      for(const [i,d] of [6*x,432/x].entries())segment(a,-3.28,-3.28+.045*d,1.38-i*.69,1,i?gold:sky,'减去 '+roundTrig(d))
      a.ring(g.X(sqrt(72)),g.Y(max),.21,.156,green,2,'曲线最高点',.036)
      result(a,'x ≈ '+roundTrig(x,4)+'    S ≈ '+roundTrig(S,5))
    }}
  }),
  adjust('和固定为一 · 倒数和如何变成乘积问题',['第一项的十分数',1,9,5],['通分','积的界','倒数'],n=>{
    const x=n/10,p=x*(1-x)
    return {steps:['两个正数之和为一。第一个取'+x+'，第二个是'+roundTrig(1-x)+'。倒数相加，通分后分子是一。','分母是两数的积，当前为'+roundTrig(p)+'，至多是四分之一。','正数取倒数，大小次序颠倒。倒数和至少为四，两个数都为一半时取到。'],demo:a=>{
      const g=plot(a,[-.1,1.1,0,12]),f=(t:number)=>1/(t*(1-t))
      g.curve(f,.093,.907)
      g.trace(f,.094,x)
      segment(a,-3.27,-3.27+6.54*x,-1.57,1,sky,'第一项')
      segment(a,-3.27+6.54*x,3.27,-1.57,1,gold,'第二项')
      g.mark(.5,4,2,green)
      result(a,'1/a + 1/b ≈ '+roundTrig(1/p,4))
    }}
  }),
  adjust('直径等于半周长的纸片 · 能盖住平行四边形吗',['相邻两边的夹角',15,165,50],['中心','两条对角线','覆盖'],n=>{
    const t=n*pi/180,u=2*cos(t),v=2*sin(t)
    return {steps:['画相邻边长三和二、夹角'+n+'度的平行四边形。两条对角线互相平分，交点作为圆心。','任意一条对角线都短于相邻两边之和五。较长一条约为'+roundTrig(hypot(3+Math.abs(u),v))+'，仍小于五。','圆形纸片直径五，四个顶点到中心的距离都小于半径。圆盘包含任意两点间的线段，所以能盖住整个图形。'],demo:a=>{
      const p=(i:number,j:number)=>[.365*(3*i+u*j),.21+.365*v*j,.19]
      const pts=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]
      polygon(a,pts,0,sky,'平行四边形')
      for(const i of [0,1])a.rod(pts[i],pts[i+2],.032,gold,1,'对角线')
      a.ball(0,.21,.19,.106,cream,1,'公共中点')
      const disc=a.drum(0,.21,-.09,1.825,.087,green,2,'直径等于半周长')
      disc.rotation.x=pi/2
      a.animate(2,t=>disc.scale.set(t,1,t))
      result(a,'d₁ < 5，d₂ < 5    r = 2.5')
    }}
  }),
  adjust('任意四边形的面积 · 沿两条对角线各切一次',['上顶点横向偏移的十分数',-7,7,5],['第一刀','第二刀','相加'],n=>{
    const pts=[[-2.17,-1.23],[2.12,-1.23],[1.42+n/10,1.56],[-1.67,1.56]]
    return {steps:['本次上顶点横向偏移'+n/10+'。按顺序把四边记为甲、乙、丙、丁。第一刀切成两块，面积和不超过甲乘乙加丙乘丁的一半。','沿另一条对角线分割，又不超过乙乘丙加丁乘甲的一半。因为三角形的高不超过对应的斜边长度。','两条估计相加整理，四倍面积不超过两组对边和的乘积。两次分割都要取等，四个角必须都是直角。'],demo:a=>{
      const p=pts.map(v=>[...v,.28])
      polygon(a,p,0,cream,'四边形')
      for(const [i,c] of [[1,sky],[3,green]])tile(a,[pts[0],pts[i],pts[2]],c,0,'第一种分割')
      a.rod(p[0],p[2],.039,gold,0,'第一条对角线')
      for(const [i,c] of [[0,green],[2,sky]]){
        const b=tile(a,[pts[1],pts[i],pts[3]],c,1,'第二种分割')
        a.animate(1,t=>b.position.z=.12+(1-t)*1.2)
      }
      a.rod(p[1],p[3],.043,red,1,'第二条对角线')
      for(const i of range(4))a.ring(p[i][0],p[i][1],.36,.161,gold,2,'取等需要直角',.036)
      result(a,'4S ≤ (a + c)(b + d)')
    }}
  }),
  adjust('等周四边形 · 两道上界怎样同时达到',['矩形的一条边',1,7,4],['直角','定和','同取等'],n=>({
    steps:['周长十六。先让四个角是直角，得到矩形。两条邻边选'+n+'和'+(8-n)+'，面积为'+n*(8-n)+'。','四倍面积不超过两组对边和的积。两组和加起来是十六，乘积至多六十四，故面积不超过十六。','既要四个角全为直角，又要两组对边和相等。只有正方形同时满足，这里边长四。'],
    demo:a=>{
      const b=a.box(-1.84,.23,0,n*.48,(8-n)*.48,.23,sky,0,'矩形面积 '+n*(8-n))
      a.animate(1,t=>b.rotation.y=.37*Math.sin(pi*t))
      for(const [j,d] of [n,8-n].entries())segment(a,.42,.42+.46*d,1.43-j*.59,1,j?sky:gold,'对边和 '+d*2)
      a.box(1.98,-.52,.14,1.92,1.92,.22,green,2,'正方形面积十六')
      result(a,'S ≤ L²/4 = 16')
    }
  }))
]
