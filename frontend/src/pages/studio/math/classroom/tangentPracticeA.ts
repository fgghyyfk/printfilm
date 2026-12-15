import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { gold,green,red,cream,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'
import { multiple } from './radianScaleA.ts'

import { tangentBoard } from './tangentLabA.ts'
const {tan,atan}=Math
export function compareTan(a:Stage,x:number,y:number){
  const {g,branch}=tangentBoard(a,0,6)
  branch(0,0)
  g.mark(x,tan(x),0)
  g.trace(tan,x,y,1)
  g.mark(y,tan(y),1,green)
  for(const t of [x,y]){
    a.rod(g.point(t,tan(t)),g.point(0,tan(t)),.029,cream,2,'同一分支上的函数值')
    a.ball(g.X(0),g.Y(tan(t)),.13,.1,t===x?gold:green,2,'比较高度')
  }
}
export const tangentPracticeA:Entry[]=[
  adjust('水平线切两支 · 正切不小于负一',['水平线高度',-3,0,-1],['分支','截取','端点'],n=>{
    const u=pi+atan(n)
    return {steps:['输入在零到半周之间，包含零，不含半周，也排除直角。水平线高度取'+n+'。','第一支全部满足。'+(n?'第二支在约'+roundTrig(u*180/pi)+'度处达到门槛，再向右一直满足。':'第二支始终是负数，没有解。'),n===-1?'第二段从一百三十五度开始，包含这个交点，半周端点仍然排除。':'看绿色线段。实心点取到，空心点排除。'],demo:a=>{
      const g=plot(a,[0,pi,-4.6,4.6])
      g.curve(tan,0,atan(4));g.curve(tan,pi-atan(4),pi)
      a.rod(g.point(pi/2,-4.6),g.point(pi/2,4.6),.02,red,0,'竖直渐近线')
      a.rod(g.point(0,n),g.point(pi,n),.035,gold,1,'门槛')
      g.mark(pi,0,0,red,true);g.mark(0,0,0,green)
      segment(a,g.X(0),g.X(pi/2),-1.44,2,green,'第一段')
      a.ball(g.X(0),-1.44,.19,.092,green,2,'零可以取到');a.ring(g.X(pi/2),-1.44,.19,.12,red,2,'正切无定义')
      if(n){
        g.mark(u,n,1,gold);segment(a,g.X(u),g.X(pi),-1.44,2,green,'第二段')
        a.ball(g.X(u),-1.44,.19,.096,green,2,'等号可取');a.ring(g.X(pi),-1.44,.19,.12,red,2,'半周排除')
      }
      result(a,n===-1?'[0, π/2) ∪ [3π/4, π)':'tan x ≥ '+n)
    }}
  }),
  adjust('正切的正负和零 · 分支中的左右两半',['符号条件',1,3,1],['分段','筛选','平移'],n=>({
    steps:['观察正切的第一个完整分支，先找与横轴的交点。',['正值在每支的右半边，不包括零点。','等于零的只有各分支与横轴的交点。','负值在每支的左半边，不包括零点。'][n-1],'所有分支以圆周率为间隔重复，竖直渐近线的位置始终不取。'],
    demo:a=>{
      const {g,branch,edge}=tangentBoard(a)
      for(const j of [-1,0,1]){
        const t=j*pi,s=j?2:1
        branch(j,0)
        g.mark(t,0,s,gold,n!==2)
        if(n!==2)g.trace(tan,t+(n===1?.06:-edge),t+(n===1?edge:-.06),s,green)
      }
      result(a,['(kπ, kπ + π/2)','x = kπ','(kπ − π/2, kπ)'][n-1])
    }
  })),
  adjust('三倍角的禁点 · 自变量为什么每三分之一圆周率断开',['整数编号',-2,2,0],['禁角','除三','去点'],k=>({
    steps:['三倍自变量不能等于半个圆周率加整数倍圆周率。选择整数'+k+'。','等式两边同时除以三，这个禁点是'+multiple(2*k+1,6)+'。','去掉全部这样的输入，余下就是定义域。相邻红线相隔三分之一倍圆周率。'],
    demo:a=>{
      const {g,branch}=tangentBoard(a,2,4,3)
      for(const j of [-2,-1,0,1,2])branch(j,0)
      const x=(2*k+1)*pi/6
      a.move(a.ball(g.X(0),-1.44,.2,.131,gold,1,'当前断点'),1,[g.X(x),-1.44],.33)
      a.ring(g.X(x),g.Y(0),.19,.21,red,2,'不可取')
      result(a,'x ≠ π/6 + kπ/3')
    }
  })),
  adjust('二倍和半角的正切 · 外面乘五会改变周期吗',['函数编号',1,2,2],['内层','求间隔','验证'],n=>{
    const w=n===1?2:.5,A=n===1?1:5
    return {steps:[n===1?'输入先乘二。正切每隔半圈重复。':'输入先除以二，正切值再乘五。','内层增加圆周率，原来的输入要增加'+(n===1?'π/2':'2π')+'。','外面非零倍数改变高度，零点位置不变。相邻零点间隔就是这里的最小正周期。'],demo:a=>{
      const {g,branch,span}=tangentBoard(a,1,8,w,0,A)
      branch(0,0);branch(1,1,gold);branch(-1,1,gold)
      segment(a,g.X(0),g.X(span),-1.41,2,green,'相邻零点间隔')
      for(const j of [0,1])g.mark(j*span,0,2)
      result(a,n===1?'tan 2x    T = π/2':'5tan(x/2)    T = 2π')
    }}
  }),
  adjust('负五十二度的正切 · 同一分支可按角排序',['比较角度',-70,-30,-47],['定位','移动','比较'],d=>({
    steps:['固定负五十二度，再取'+d+'度，两个角都在负九十度与零之间。','该分支递增，顺着曲线找到第二点。','第二个正切值'+(d===-52?'与第一个相同':d>-52?'比第一个大':'比第一个小')+'。'],
    demo:a=>{compareTan(a,rad(-52),rad(d));result(a,'tan('+d+'°) '+(d===-52?'=':d>-52?'>':'<')+' tan(−52°)')}
  })),
  ['十三个四分之一圆周率与十七个五分之一圆周率','减周期 两个角都减去三倍圆周率，正切值分别不变。','定位 剩四分之一倍圆周率和五分之二倍圆周率，后者更大。','比较 两角都在零和直角之间，第二个正切值更大。',a=>{
    compareTan(a,pi/4,2*pi/5);result(a,'tan(13π/4) < tan(17π/5)')
  }],
  ['正切向左移再翻转上移 · 哪些点仍然不能取','相位 内角加六分之一倍圆周率，图象左移相同距离。','排除 直角对应的第一条正渐近线移到三分之一倍圆周率处，之后每隔半圈重复。','外层 乘负一再加二只改变高度，不改变这些禁点。',a=>{
    const {g,branch}=tangentBoard(a,1,4,1,pi/6,-1,2)
    branch(0,0);branch(1,1,green);branch(-1,1,green)
    for(const k of [-1,0,1])g.mark(k*pi+pi/3,0,2,red,true)
    result(a,'x ≠ π/3 + kπ')
  }],
  ['相位平移后数周期 · 二倍输入减六十度','中心 从六分之一倍圆周率处出发，内层为零。','增加 自变量增加半个圆周率，内层恰好增加一个圆周率。','检验 相邻零点和相邻断点都相隔半个圆周率，最小正周期就是这个距离。',a=>{
    const {g,branch,span}=tangentBoard(a,1,4,2,-pi/6)
    branch(0,0);g.mark(pi/6,0,0)
    branch(1,1,green);branch(-1,1,green);g.mark(pi/6+span,0,1)
    segment(a,g.X(pi/6),g.X(pi/6+span),-1.48,2,gold,'最小正周期')
    result(a,'T = π/2    x ≠ 5π/12 + kπ/2')
  }],
  adjust('移到同一条正切分支 · 有时两角要减不同的周期',['比较组号',1,4,3],['去周期','排序','结论'],n=>{
    const [x,y]=[[-pi/5,-3*pi/7],[rad(79),rad(53)],[-2*pi/11,-3*pi/11],[-pi/8,pi/6]][n-1]
    return {steps:[['两个负角已经在同一分支。','两个度数分别减八个半周，得到七十九度和五十三度。','第一角减七个半周，第二角加五个半周，得到负十一分之二与负十一分之三倍圆周率。','八分之七倍圆周率减去半周，得到负八分之一倍圆周率。'][n-1],'第'+n+'组化简后，第一个角'+(x>y?'较大':'较小')+'，两个都在负直角与正直角之间。','同一支严格递增，所以第一个正切值'+(x>y?'更大':'更小')+'。'],demo:a=>{
      compareTan(a,x,y)
      result(a,['tan(−π/5) > tan(−3π/7)','tan 79° > tan 53°','tan(−2π/11) > tan(−3π/11)','tan(−π/8) < tan(π/6)'][n-1])
    }}
  })
]
