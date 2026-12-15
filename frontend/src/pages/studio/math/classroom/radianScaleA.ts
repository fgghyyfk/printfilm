import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'
import { turns,end } from './directedA.ts'

export function layArc(a:Stage,t:number,length:number,s=2,y=-.64){
  for(const j of range(37)){
    const [x,h]=point(t*j/36)
    a.move(a.ball(x,h,.21,.05,green,s,'将弧等长展开'),s,[1.12+length*j/36,y,.18],.38)
  }
}
function gcd(a:number,b:number):number{return b?gcd(b,a%b):Math.abs(a)}
export function multiple(p:number,q:number){
  const k=gcd(p,q),n=p/k,d=q/k
  return !n?'0':(n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(d===1?'':'/'+d)
}

export const radianScaleA:Entry[]=[
  adjust('同角两条弧 · 半径变了比值怎样',['外圆半径',3,6,4],['内弧','外弧','比较'],n=>({
    steps:['把两根射线的夹角固定在六十度。内圆半径为二，弧长是三分之二倍圆周率。','外圆半径改为'+n+'，外弧长约为'+(pi*n/3).toFixed(3)+'。两条弧的长度之比是'+n+'比二。','弧长各除以自己的半径，都得到三分之一倍圆周率。这个比值只和角有关。'],
    demo:a=>{
      for(const t of [0,pi/3])a.rod([cx,cy,0],point(t,1.94),.038,cream,0,'固定的边')
      for(const [d,s,c] of [[2,0,sky],[n,1,gold]]){
        const h=d*.311
        a.ring(cx,cy,0,h,c,s,'半径为 '+d,.023);arc(a,0,pi/3,h,s,c)
        segment(a,1,1+d*pi/9,1.6-1.2*s,s,c,'展开的弧')
        segment(a,1,1+d/3,1.23-1.2*s,s,cream,'对应半径')
        a.move(a.ball(1,.0-.73,.17,.11,c,2,'比值相同'),2,[1+pi/3,-.73,.17*s],.24+s*.35)
      }
      result(a,'l₁ / r₁ = l₂ / r₂ = π/3')
    }
  })),
  adjust('一弧度的构造 · 将半径贴到圆周',['半径的份数',1,6,1],['取尺','绕圆','读数'],n=>({
    steps:['把一根和半径等长的软尺作为一个单位。','从最右边开始，逆时针沿圆周量出'+n+'个单位，每个单位的两头都用球标出。','圆心角是'+n+'弧度，约等于'+(n*180/pi).toFixed(2)+'度。一个单位所对的角就是一弧度。'],
    demo:a=>{
      circle(a);segment(a,cx,cx+r,cy,0,cream,'一条半径');arm(a,0,n,1,gold)
      for(const i of range(n)){
        const [x,y]=point(i+1)
        arc(a,i,i+1,r,1,i%2?gold:green)
        a.ball(x,y,.23,.1,cream,1,'累计 '+(i+1)+' 弧度')
        segment(a,1.35,1.35+r,1.78-.58*i,2,i%2?gold:green,'一段半径')
      }
      result(a,'l = '+n+'r     θ = '+n+' rad')
    }
  })),
  adjust('实数与转角 · 方向和弧长分开记',['有向弧度',-8,8,-2],['实数','转角','弧长'],n=>({
    steps:['取实数轴上的'+n+'，把它作为角的弧度数。',n===0?'零对应零角，留在起点。':(n<0?'顺':'逆')+'时针走过'+Math.abs(n)+'弧度。记录整圈，才能从转角找回实数。','半径取一，走过的总路程是'+Math.abs(n)+'。弧长不能为负，符号记录的是旋转方向。'],
    demo:a=>{
      circle(a)
      a.rod([2.4,-1.44,0],[2.4,2.04,0],.03,cream,0,'向上为正')
      for(const k of range(17))a.ball(2.4,.3+.21*(k-8),0,.059,k===8?gold:sky,0,String(k-8))
      const y=.3+.21*n
      a.ball(2.4,y,.2,.15,gold,0,n+' rad');a.label(String(n),[3.06,y],0,.43)
      turns(a,n*180/pi);a.ring(point(n)[0],point(n)[1],.29,.19,green,2,'路程的终点')
      segment(a,1.65,1.65+Math.abs(n)*.23,-1.69,2,green,'总弧长')
      result(a,'θ = '+n+'    l = |θ| = '+Math.abs(n))
    }
  })),
  adjust('周角作为换算尺 · 度与弧度',['等分为几份',2,12,6],['一周','等分','换算'],n=>({
    steps:['一周是三百六十度。在单位圆上，周长为二倍圆周率，周角的弧度数也是二倍圆周率。','将圆周分成'+n+'份，每份约'+(360/n).toFixed(3)+'度。','同一个角约为'+(2*pi/n).toFixed(4)+'弧度。任意度数乘圆周率再除以一百八十，就能换成弧度。'],
    demo:a=>{
      circle(a);arm(a,0,2*pi,0,sky)
      for(const j of range(n))a.rod([cx,cy,.08],point(2*pi*j/n),.025,cream,1,'分界半径')
      arc(a,0,2*pi/n,r,2,gold);arm(a,0,2*pi/n,2,green)
      a.label('360° ÷ '+n,[2.45,1],1,.48);a.label('2π ÷ '+n,[2.45,-.35],2,.48)
      result(a,'360° / '+n+' = '+multiple(2,n)+' rad')
    }
  })),
  adjust('度分转弧度 · 保留精确值再取近似',['六十七度后的分数',0,59,30],['度分','约分','近似'],n=>{
    const m=67*60+n,t=rad(m/60),g=gcd(m,10800)
    return {steps:['六十七度'+n+'分等于'+m+'角分。半圈是一万零八百角分。','两数相除再乘圆周率，约分后是'+10800/g+'分之'+m/g+'倍圆周率弧度。','把精确值保留到小数点后三位，约为'+t.toFixed(3)+'弧度。右侧将一度放大，显示角分刻度。'],demo:a=>{
      circle(a);arm(a,0,t,1,gold);arc(a,0,t,r,1,gold)
      a.rod([1,1,0],[4,1,0],.035,cream,0,'六十小格为一度')
      for(const i of range(61))a.box(1+i*.05,1,0,.014,i%10?.14:.39,.07,sky,0,i+' 角分')
      a.move(a.ball(1,1,.22,.15,green,1,n+' 分'),1,[1+n*.05,1],.44)
      layArc(a,t,r*t);a.label(m+'′',[2.4,.28],1,.46)
      result(a,multiple(m,10800)+' ≈ '+t.toFixed(3))
    }}
  }),
  adjust('三点一四与圆周率 · 换回角度',['弧度的百分位整数',310,318,314],['输入','换算','辨差'],n=>{
    const t=n/100,v=t*180/pi
    return {steps:['输入'+t+'弧度。半圈的准确弧度数是圆周率。','将弧度数乘一百八十再除以圆周率，得到约'+v.toFixed(3)+'度。','右边放大半圈附近的一小段。终边'+(v<180?'还差':'超过')+Math.abs(v-180).toFixed(3)+'度。'],demo:a=>{
      circle(a);arm(a,pi,pi,0,cream);arm(a,0,t,1,gold);arc(a,0,t,r,1,gold)
      a.rod([2.3,-1.32,0],[2.3,1.92,0],.03,sky,1,'放大读数，向下增加')
      a.rod([1.8,.3,0],[2.8,.3,0],.04,cream,1,'一百八十度')
      a.move(a.ball(2.3,.3,.2,.14,red,2,v.toFixed(3)+'°'),2,[2.3,.3-(v-180)*.62])
      result(a,t+' rad ≈ '+v.toFixed(3)+'°')
    }}
  }),
  adjust('特殊角对照 · 隐去弧度单位怎么读',['常用角序号',1,11,4],['原角','分数','写法'],n=>{
    const d=[0,30,45,60,90,120,135,150,180,270,360][n-1],g=gcd(d,180)
    return {steps:['先在圆盘上找到'+d+'度的转动位置。','用半周作单位，得到'+180/g+'分之'+d/g+'个半周。','弧度数约为'+rad(d).toFixed(3)+'。三角函数的自变量没有度数符号时，通常按弧度理解。'],demo:a=>{
      circle(a)
      for(const j of range(24)){const [x,y]=point(pi*j/12);a.ball(x,y,0,.056,cream,0,j*15+' 度')}
      turns(a,d);end(a,d)
      a.label(d+'°',[2.3,1.36],0,.56);a.label(multiple(d,180),[2.3,.34],1,.54)
      result(a,'sin '+d+'° = sin('+multiple(d,180)+')')
    }}
  }),
  adjust('扇形公式从何而来 · 圆面积按弧长分配',['占整圆的十二分之几',1,11,5],['整圆','占比','消元'],n=>{
    const t=n*pi/6
    return {steps:['圆的半径为三，圆面积为九倍圆周率。把它分成十二个小扇形。','取其中'+n+'份。圆心角约'+t.toFixed(3)+'弧度，弧长约为'+(3*t).toFixed(3)+'。','扇形占整圆的比例等于弧长占周长的比例。消去圆周率，面积就是弧长乘半径的一半，约为'+(4.5*t).toFixed(3)+'。'],demo:a=>{
      circle(a)
      for(const j of range(12)){
        const sh=new a.T.Shape(),u=j*pi/6
        sh.moveTo(0,0);sh.lineTo(r*Math.cos(u),r*Math.sin(u));sh.absarc(0,0,r,u,u+pi/6,false);sh.closePath()
        const panel=a.solid(new a.T.ExtrudeGeometry(sh,{depth:.11,bevelEnabled:false}),j<n?gold:sky,[cx,cy,-.21],0,'第 '+(j+1)+' 块')
        a.rod([cx,cy,.02],point(u),.018,cream,0,'等分线')
        if(j<n)a.move(panel,1,[cx+.22*Math.cos(t/2),cy+.22*Math.sin(t/2),.34])
      }
      arc(a,0,t,r,1,green);segment(a,1.24,1.24+2.66*n/12,.59,2,green,'弧长占比')
      a.label(n+' / 12',[2.48,-.12],2,.48)
      result(a,'S = θr²/2 = lr/2 ≈ '+(4.5*t).toFixed(3))
    }}
  })
]
