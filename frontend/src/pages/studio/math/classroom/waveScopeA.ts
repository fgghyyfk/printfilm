import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { multiple } from './radianScaleA.ts'

import { tangentBoard } from './tangentLabA.ts'
const {sin,cos,tan}=Math
export const waveScopeA:Entry[]=[
  adjust('限域值域 · 端点是否足够',['指定区间',1,2,1],['取段','极值','范围'],n=>{
    const f=n===1?sin:(x:number)=>cos(x+pi/3)
    const l=n===1?pi/4:0,h=n===1?5*pi/4:pi/2,m=n===1?pi/2:0
    return {steps:[n===1?'取正弦从四分之一倍圆周率到四分之五倍圆周率这一段。':'取余弦的输入加六十度，内角从六十度走到一百五十度。',n===1?'波峰在区间内部，最高为一。最低点在右端。':'余弦在整个内角范围递减，所以最高在左端，最低在右端。','最低约为'+roundTrig(f(h))+'，最高为'+roundTrig(f(m))+'。区间闭合，两个值都能取到。'],demo:a=>{
      const g=plot(a,[0,1.5*pi,-1.32,1.4])
      g.curve(f,l,h);g.mark(l,f(l),0);g.trace(f,l,h,1);g.mark(m,f(m),1,gold)
      g.mark(h,f(h),2,green)
      a.rod(g.point(1.44*pi,f(m)),g.point(1.44*pi,f(h)),.064,green,2,'纵坐标的连续范围')
      result(a,n===1?'[−√2/2, 1]':'[−√3/2, 1/2]')
    }}
  }),
  ['正弦不低于二分之根号三 · 交点之间取闭区间','画线 在正弦曲线上标出二分之根号三的高度。','找点 在第一周，两个交点分别对应六十度与一百二十度。','推广 取两点之间含端点的一段。再将两端同时加任意整数倍的二倍圆周率。',a=>{
    const g=plot(a,[-pi,3*pi,-1.28,1.39]),h=Math.sqrt(3)/2
    g.curve(sin,-pi,3*pi);a.rod(g.point(-pi,h),g.point(3*pi,h),.023,cream,0,'条件线')
    for(const k of [0,1]){
      const x=pi/3+2*pi*k
      g.mark(x,h,k+1);g.mark(x+pi/3,h,k+1)
      segment(a,g.X(x),g.X(x+pi/3),-1.4,2,green,'含两端')
    }
    result(a,'[π/3, 2π/3] + 2kπ')
  }],
  ['余弦下界为负二分之根号二 · 围绕波峰选段','移项 根号二加两倍余弦不小于零。移项并除以正二，余弦至少为负二分之根号二。','交点 取负圆周率到正圆周率这一段，两侧交点对应正负一百三十五度。','取段 保留靠近波峰的闭区间，再平移整数个周期。',a=>{
    const g=plot(a,[-pi,pi,-1.36,1.34]),v=-Math.sqrt(2)/2,x=.75*pi
    g.curve(cos,-pi,pi);a.rod(g.point(-pi,v),g.point(pi,v),.027,gold,0,'下界')
    for(const k of [-1,1])g.mark(k*x,v,1)
    g.trace(cos,-x,x,2,green);segment(a,g.X(-x),g.X(x),-1.39,2,green,'所求闭区间')
    result(a,'[−3π/4, 3π/4] + 2kπ')
  }],
  adjust('同时满足周期与下降 · 四个候选函数',['候选编号',1,4,1],['周期','增减','筛选'],n=>{
    const f=[(x:number)=>Math.abs(sin(x)),cos,tan,(x:number)=>cos(x/2)][n-1]
    return {steps:[['正弦绝对值相邻两个零点相隔半圈，最小正周期是圆周率。','余弦的最小正周期为二倍圆周率。','正切的最小正周期是圆周率。','半角余弦的最小正周期为四倍圆周率。'][n-1],'再看从直角到平角之间，函数'+(n===3?'上升':'下降')+'。',n===1?'两个条件都满足，选正弦的绝对值。':n===3?'周期符合，下降条件不符合。':'虽然下降，但最小正周期不符合。'],demo:a=>{
      const g=plot(a,[0,2*pi,-3.5,3.5])
      if(n===3)for(const [x,y] of [[0,1.27],[pi-1.27,pi+1.27],[2*pi-1.27,2*pi]])g.curve(f,x,y)
      else g.curve(f,0,2*pi)
      g.trace(f,n===3?pi-1.27:pi/2,pi,1)
      segment(a,g.X(pi/2),g.X(pi),-1.42,2,n===1?green:red,'检验区间')
      result(a,['|sin x|  符合','cos x  周期不符','tan x  递增','cos(x/2)  周期不符'][n-1])
    }}
  }),
  adjust('斜三角形内角 · 正切不等式的两段范围',['不等式编号',1,2,1],['范围','交点','端点'],n=>{
    const v=n===1?-1:Math.sqrt(3),x=n===1?.75*pi:pi/3
    return {steps:['内角严格在零度和一百八十度之间。斜三角形还排除九十度。',n===1?'正切不大于负一，只能看钝角那支。等号在一百三十五度处。':'正切不小于根号三，只能看锐角那支。等号在六十度处。',n===1?'取大于九十度，且不超过一百三十五度的部分。':'取不小于六十度，且小于九十度的部分。'],demo:a=>{
      const g=plot(a,[0,pi,-4.5,4.5])
      g.curve(tan,0,Math.atan(4));g.curve(tan,pi-Math.atan(4),pi)
      a.rod(g.point(pi/2,-4.3),g.point(pi/2,4.3),.023,red,0,'不取直角')
      a.rod(g.point(0,v),g.point(pi,v),.023,gold,1,'等号');g.mark(x,v,1)
      segment(a,g.X(x),g.X(pi/2),-1.41,2,green,'满足条件')
      a.ball(g.X(x),-1.41,.2,.123,green,2,'取到')
      a.ring(g.X(pi/2),-1.41,.2,.14,red,2,'排除直角')
      result(a,n===1?'(π/2, 3π/4]':'[π/3, π/2)')
    }}
  }),
  adjust('负正切二倍角 · 开区间怎样右移',['分支编号',-1,1,0],['内层','还原','反转'],k=>({
    steps:['令二倍输入减四分之三倍圆周率落在第'+k+'个正切分支。','两边加四分之三倍圆周率再除以二，左端是八分之'+(1+4*k)+'倍圆周率，右端是八分之'+(5+4*k)+'倍圆周率。','内角随输入增加，正切也增加，再乘负一便严格递减。两端都是断点。'],
    demo:a=>{
      const {g,branch,span,edge,f}=tangentBoard(a,1,4,2,-3*pi/8,-1)
      for(const j of [-1,0,1])branch(j,0)
      const t=k*span+3*pi/8
      segment(a,g.X(t-span/2),g.X(t+span/2),-1.4,1,gold,'当前区间')
      g.trace(f,t-edge,t+edge,2,green)
      result(a,'递减 ('+multiple(1+4*k,8)+', '+multiple(5+4*k,8)+')')
    }
  })),
  adjust('周期与奇性一起用 · 半整数处的值',['输入的两倍',-8,8,7],['周期','反号','结论'],n=>{
    const x=n/2,k=((n%4)+4)%4,v=[0,1,0,-1][k]
    return {steps:['函数是奇函数，周期为二，且二分之一处的值为一。要求输入为'+x+'时的值。','负一与一相隔一个周期，函数值相等，又互为相反数，所以都为零。负二分之一处的值为负一。',v?'平移整数个周期，得到函数值为'+v+'。':'奇函数在原点为零，再结合周期，所有整数处函数值都为零。'],demo:a=>{
      const g=plot(a,[-4,4,-1.4,1.4])
      for(const i of range(17)){
        const u=(i-8)/2
        g.mark(u,roundTrig(sin(pi*u)),Math.abs(u)===.5?0:1,Math.abs(u)===.5?gold:sky)
      }
      a.ring(g.X(x),g.Y(v),.2,.217,green,2,'只确定这些离散点')
      result(a,'f('+x+') = '+v)
    }}
  }),
  adjust('半幅正弦在短区间 · 峰值能取到吗',['全周期或给定区间',1,2,2],['周期','内角','最值'],n=>{
    const f=(x:number)=>sin(2*x-pi/3)/2
    return {steps:['二倍角输入让最小正周期等于圆周率。外面的一半只缩小纵坐标。',n===1?'完整周期包含波峰和波谷。':'输入从负四分之一倍圆周率到正四分之一倍圆周率，内角只从负一百五十度走到三十度。',n===1?'最大值零点五，最小值负零点五。':'最低处在内角负九十度，高度负零点五。最高处是右端点，高度0.25。'],demo:a=>{
      const g=plot(a,[-pi/4,3*pi/4,-.66,.66]),h=n===1?3*pi/4:pi/4
      g.curve(f,-pi/4,3*pi/4)
      segment(a,g.X(-pi/4),g.X(h),-1.42,1,gold,'当前区间')
      g.trace(f,-pi/4,h,1,green)
      const m=n===1?5*pi/12:h
      g.mark(m,f(m),2);g.mark(-pi/12,-.5,2,red)
      result(a,n===1?'[−1/2, 1/2]':'[−1/2, 1/4]')
    }}
  })
]
