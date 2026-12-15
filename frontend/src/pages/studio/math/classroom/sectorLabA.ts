import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,cream,range,pi } from './stage.ts'

import { circle,arm,arc,cx,cy,r,rad } from './trigonometry.ts'
import { turns,end,region } from './directedA.ts'
import { layArc } from './radianScaleA.ts'

function disk(a:Stage,t:number){
  circle(a)
  const cut=new a.T.Shape()
  cut.moveTo(0,0);cut.lineTo(r,0);cut.absarc(0,0,r,0,t,false);cut.closePath()
  const fan=a.solid(new a.T.ExtrudeGeometry(cut,{depth:.125,bevelEnabled:false}),gold,[cx,cy,-.15],1,'展开的扇面')
  a.move(fan,1,[cx+.26*Math.cos(t/2),cy+.26*Math.sin(t/2),.22])
  arc(a,0,t,r,1,gold)
  arm(a,0,t,1,cream)
}
function marks(a:Stage,t:number){
  const m=Math.round(t*10800/pi),d=Math.floor(m/60),u=m%60
  a.label((t*180/pi).toFixed(5)+'°',[2.4,1.26],1,.45)
  segment(a,1.16,3.9,.02,1,cream,'一度等于六十分')
  for(const i of range(7))a.box(1.16+2.74*i/6,.02,.09,.04,.34,.06,sky,1,i*10+' 分')
  a.move(a.ball(1.16,.02,.31,.16,green,2,u+' 分'),2,[1.16+2.74*u/60,.02],.22)
  result(a,'θ ≈ '+d+'°'+String(u).padStart(2,'0')+'′')
}

export const sectorLabA:Entry[]=[
  adjust('锐角加倍 · 九十度会出现吗',['锐角度数',1,89,45],['开区间','加倍','界线'],d=>({
    steps:['原角是'+d+'度，严格位于零与九十度之间。','加倍后得到'+2*d+'度，终边在'+region(2*d)+'。','结果始终是小于一百八十度的正角。四十五度加倍时恰好落在轴上，不能遗漏。'],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);arc(a,0,rad(d),.7,0,sky)
      arm(a,rad(d),rad(2*d),1,gold);arc(a,rad(d),rad(2*d),.7,1,gold)
      end(a,2*d);a.label(2*d+'°',[2.4,1],1,.54)
      result(a,'0° < 2α < 180°')
    }
  })),
  adjust('第一象限角折半 · 为什么还有第三象限',['原角所加整圈',-3,4,1],['原角','折半','奇偶'],n=>{
    const d=60+n*360
    return {steps:['给六十度加上'+n+'个整圈，得到'+d+'度，仍指向第一象限。','折半得到'+d/2+'度，每个整圈也变成半圈。','这次整圈数为'+(n%2?'奇数':'偶数')+'，所以在'+region(d/2)+'。任意第一象限角折半都只能在第一或第三象限。'],demo:a=>{
      circle(a);turns(a,d,0,sky);turns(a,d/2);end(a,d/2)
      for(const i of [0,pi])arc(a,i,i+pi/4,r,2,green)
      result(a,'α / 2 = 30° + ('+n+') × 180°')
    }}
  }),
  adjust('圆片裁扇形 · 弧长换成度分',['弧长（厘米）',85,160,112],['测量','弧度','取整'],n=>{
    const t=n/100,m=Math.round(t*10800/pi)
    return {steps:['半径一百厘米，沿圆边量出'+n+'厘米。','弧长除以半径得到'+t+'弧度。把它乘一百八十再除以圆周率。','换成总角分，四舍五入后再拆为'+Math.floor(m/60)+'度'+m%60+'分。'],demo:a=>{
      disk(a,t);marks(a,t)
    }}
  }),
  adjust('优弧反求半径 · 二百度对应的弧长',['弧长（厘米）',40,65,50],['角度','展开','反算'],n=>{
    const t=rad(200),v=n/t
    return {steps:['二百度超过半圈，对应优弧。圆心角是九分之十倍圆周率弧度。','展开后的弧长是'+n+'厘米，等于半径乘这个弧度数。','反过来用弧长除以弧度数，半径约'+v.toFixed(3)+'厘米，精确到一厘米是'+Math.round(v)+'厘米。'],demo:a=>{
      circle(a);arc(a,0,t,r,0,sky);arm(a,0,t,1,gold)
      layArc(a,t,.044*n,1,.88);segment(a,1.12,1.12+.044*v,-.28,2,gold,'对应半径')
      a.label(n+' cm',[2.5,1.48],1,.43)
      result(a,'r = '+n+' ÷ (10π/9) ≈ '+Math.round(v)+' cm')
    }}
  }),
  adjust('折扇的面积 · 用半径和圆心角估计',['张角（度）',30,180,120],['量扇骨','张扇','估计'],d=>({
    steps:['用完整的扇形近似扇面。示范扇骨从轴心到外沿长二十四厘米。','张开到'+d+'度，扫过的面积占圆的比例为'+d+'除以三百六十。','将这个比例乘整圆面积，得到约'+(576*rad(d)/2).toFixed(2)+'平方厘米。如果扇纸不覆盖轴心，实际纸面还要扣除内圈。'],
    demo:a=>{
      a.ball(0,-1.34,.27,.15,gold,0,'扇轴')
      for(const j of range(19)){
        const h=a.group(0,-1.34,0,0,'扇骨 '+(j+1))
        h.add(a.rod([0,0,0],[0,3.18,0],.043,cream))
        a.animate(1,u=>h.rotation.z=rad(d)*(j/18-.5)*u)
      }
      const sh=new a.T.Shape()
      sh.moveTo(0,0);sh.absarc(0,0,3.18,pi/2-rad(d)/2,pi/2+rad(d)/2,false);sh.closePath()
      const face=a.solid(new a.T.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false}),sky,[0,-1.34,-.15],2,'理想扇面')
      a.animate(2,u=>face.scale.set(u,u,1))
      result(a,'S ≈ '+(288*rad(d)).toFixed(2)+' cm²')
    }
  })),
  adjust('扇形与剩余面积 · 删去公共半径',['扇形角度',15,300,135],['分割','比例','约去'],d=>({
    steps:['从整圆取走'+d+'度，剩余部分对应'+(360-d)+'度。','两块面积都等于圆面积乘各自的角度占比。','把相同的因子约去，取出部分除以剩余部分约为'+(d/(360-d)).toFixed(4)+'。分母应该用剩余角。'],
    demo:a=>{
      disk(a,rad(d));arc(a,rad(d),2*pi,r,1,sky)
      segment(a,1.14,1.14+2.88*d/360,.86,2,gold,'取出部分')
      segment(a,1.14,1.14+2.88*(360-d)/360,-.26,2,sky,'余下部分')
      result(a,'S₁ / S₂ = '+d+' / '+(360-d))
    }
  })),
  adjust('已知两块面积比 · 从零点六一八反求角',['面积比的千分数',590,650,618],['份数','还原','换算'],n=>{
    const t=2*pi*n/(1000+n),m=Math.round(t*10800/pi)
    return {steps:['把剩余面积记为一千份，取出的扇形占'+n+'份。','总共'+(1000+n)+'份，取出面积所占比例要用'+n+'除以'+(1000+n)+'。','乘三百六十度，再将角分取整，得到'+Math.floor(m/60)+'度'+m%60+'分。'],demo:a=>{
      disk(a,t);marks(a,t)
      a.label(n+' / '+(n+1000),[2.48,-.85],2,.41)
    }}
  })
]
