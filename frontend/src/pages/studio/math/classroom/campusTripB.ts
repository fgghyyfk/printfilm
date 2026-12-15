import type { Entry } from './books.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'
import { sky,gold,red,cream,navy,green,pi,range } from './stage.ts'
import { plot } from './functions.ts'

// 折点速率取后一段，终点表示已经停下。距离单位米，时间单位分钟。
export function trip(t:number,d:number){
  const back=d*Math.max(0,t-5)/10,out=d*Math.min(t,3)/3
  return {speed:t<3?d/3:t<5||t===15?0:d/10,position:out-back,total:out+back}
}
function student(a:Stage,t:number){
  const runner=a.group(-3,-.61,.55,0,'送材料的同学')
  runner.add(a.drum(0,0,0,.18,.39,gold),a.ball(0,.36,0,.214,0xffbf87),a.ball(0,.456,-.042,.181,navy),a.box(0,.02,-.21,.29,.37,.18,red))
  const legs=[-1,1].map(d=>{
    const hip=a.group(d*.099,-.18,0),arm=a.group(d*.206,.158,0)
    hip.add(a.drum(0,-.18,0,.075,.36,navy),a.box(0,-.363,.047,.14,.099,.244,cream))
    arm.add(a.drum(0,-.132,0,.054,.27,gold),a.ball(0,-.29,0,.062,0xffbf87))
    runner.add(hip,arm,a.ball(d*.079,.36,.19,.021,navy))
    return {d,hip,arm}
  })
  a.actions.push((s,u)=>{
    const m=s===0?3*u:s===1?3+2*u:5+(t-5)*u
    const walk=m<3||m>5&&m<15,angle=walk?Math.sin(m*4*pi)*(m<3?.84:.44):0
    runner.position.set(-3+trip(m,300).position/50,-.61+.09*Math.abs(angle),.55)
    runner.rotation.y=m<3?1.2:m<5?1.2*(4-m):-1.2
    for(const {d,hip,arm} of legs){hip.rotation.x=d*angle;arm.rotation.x=-d*angle}
  })
}
export const campusTripB:Entry[]=[
  adjust('送完材料往回走 · 离宿舍还有多远',['第几分钟',5,15,9],['出发','停留','返回'],t=>{
    const {position,total}=trip(t,300)
    return {steps:['设宿舍到办公室三百米。同学匀速跑了三分钟，每分钟一百米。','到办公室后停留两分钟。时钟在走，离宿舍的距离一直是三百米。','回程每分钟走三十米。第'+t+'分钟，'+(position?'离宿舍还有'+position+'米':'回到宿舍')+'，累计走过'+total+'米。'],demo:a=>{
      a.box(0,-1.34,0,8.38,.22,2.15,navy,0,'校园小路')
      for(const d of [-1,1]){
        a.size(a.building(d*3,-.96,d<0?sky:red,0,d<0?'宿舍':'办公室'),.81)
        a.tree(d*1.42,-.68,0,.51)
      }
      for(const j of range(11))a.box(-3+.6*j,-1.19,.82,.034,.06,.41,cream,0,j*30+' 米')
      student(a,t)
      a.ring(0,1.24,0,.58,gold,1,'停留两分钟')
      const hand=a.group(0,1.24,0,1,'每分钟转半圈')
      hand.add(a.rod([0,0,.04],[0,.46,.04],.04,cream))
      a.animate(1,u=>{hand.rotation.z=-2*pi*u})
      segment(a,-3,-3+position/50,-1.58,2,green,'还要走的距离')
      a.ball(-3+position/50,-1.58,0,.114,green,2,'当前位置')
      result(a,'第 '+t+' 分钟    距宿舍 '+position+' m    已行 '+total+' m')
    }}
  }),
  adjust('速率阶梯 · 什么时候用空心点',['第几分钟',0,15,4],['跑步','停住','步行'],t=>{
    const v=trip(t,300).speed
    return {steps:['三百米除以三分钟，出发后速率为每分钟一百米。换段时刻约定取下一段的速率。','第三分钟起停留，速率为零。第五分钟开始往回走，不能在跳变处画竖直连线。','走完同样的路用了十分钟，回程速率是每分钟三十米。十五分钟时停下。第'+t+'分钟的速率为每分钟'+v+'米。'],demo:a=>{
      const g=plot(a,[-1,16,-12,115])
      for(const [s,[l,r,v,c]] of [[0,3,100,sky],[3,5,0,red],[5,15,30,green]].entries()){
        g.curve(()=>v,l,r,s,c,'速率 '+v)
        g.mark(l,v,s,c);g.mark(r,v,s,c,true)
        a.label(String(v),[g.X((l+r)/2),g.Y(v)+.28],s,.38)
        a.label(String(r),[g.X(r),g.Y(0)-.29],s,.36)
      }
      g.mark(15,0,2,green)
      const marker=a.ring(g.X(0),g.Y(100),.24,.192,gold,2,'读当前速率')
      a.animate(2,u=>{marker.position.set(g.X(u*t),g.Y(trip(u*t,300).speed),.24)})
      result(a,'t = '+t+' min     v = '+v+' m/min')
    }}
  }),
  adjust('路程折线 · 返程也要往上画',['第几分钟',0,15,12],['斜率','平台','继续累加'],t=>{
    const {total,position}=trip(t,300)
    return {steps:['路程从零开始，前三分钟每分钟增加一百米，折线先陡直上升。','停留时不增加路程。第三分钟到第五分钟，路程保持在300米。','回程每分钟增加三十米，走完全程累计六百米。第'+t+'分钟，累计'+total+'米，离宿舍'+position+'米。'],demo:a=>{
      const g=plot(a,[-1,16,-60,650]),f=(m:number)=>trip(m,300).total
      for(const [s,[l,r,c]] of [[0,3,sky],[3,5,red],[5,15,green]].entries()){
        g.curve(f,l,r,s,c,'累计路程');g.mark(r,f(r),s,c)
        a.label(String(r),[g.X(r),g.Y(0)-.28],s,.4)
      }
      g.curve(m=>trip(m,300).position,5,15,2,cream,'离宿舍的距离')
      g.trace(f,0,t,2);g.mark(t,position,2,cream)
      result(a,'累计 '+total+' m    离宿舍 '+position+' m')
    }}
  }),
  adjust('把速率图剪成两块 · 面积为什么相等',['单程距离（百米）',1,8,3],['跑步面积','停留空白','步行面积'],n=>{
    const d=n*100
    return {steps:['单程'+d+'米。跑步速率等于单程距离除以三。乘回三分钟，蓝色面积就是单程距离。','第五分钟前停留了两分钟，速率为零，在图中留下一段空白。','步行矩形更宽、更矮，宽十分钟，高每分钟'+d/10+'米，面积正好也等于单程距离。全程'+2*d+'米。'],demo:a=>{
      const g=plot(a,[-1,16,-25,290])
      for(const [l,r,s,c] of [[0,3,0,sky],[5,15,2,green]]){
        const v=trip(l,d).speed,h=g.Y(v)-g.Y(0),w=g.X(r)-g.X(l)
        const slab=a.box(g.X(l),g.Y(0)+h/2,0,w,h,.35,c,s,'面积 '+d+' 米')
        a.animate(s,u=>{slab.position.x=g.X(l)+w*u/2;slab.scale.x=u})
        a.label(String(r-l)+' min',[g.X((l+r)/2),-1.24],s,.39)
      }
      segment(a,g.X(3),g.X(5),g.Y(0),1,red,'停留两分钟')
      result(a,'3 × (a/3) + 10 × (a/10) = '+2*d+' m')
    }}
  })
]
