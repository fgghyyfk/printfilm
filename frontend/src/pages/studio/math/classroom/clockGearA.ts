import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { rad } from './trigonometry.ts'

function clock(a:Stage,minutes:number){
  a.ring(-1.42,.28,0,1.78,sky,0,'指针从零时开始')
  for(const i of range(60)){
    const t=pi*i/30,major=i%5===0
    a.rod([-1.42+1.75*Math.sin(t),.28+1.75*Math.cos(t),0],[-1.42+(major?1.5:1.65)*Math.sin(t),.28+(major?1.5:1.65)*Math.cos(t),0],major?.035:.018,cream,0,i+' 分钟')
  }
  for(const [l,c,v] of [[1,sky,.5],[1.47,gold,6]]){
    const hand=a.group(-1.42,.28,c===sky?.1:.24,0,c===sky?'时针每分钟半度':'分针每分钟六度')
    hand.add(a.rod([0,0,0],[0,l,0],l===1?.074:.047,c),a.ball(0,l,0,.107,c))
    a.animate(1,u=>hand.rotation.z=-rad(minutes*v)*u)
  }
  a.ball(-1.42,.28,.38,.125,green,0,'转轴')
}
function gears(a:Stage,revolutions:number){
  // 节圆相切。两轮在接触处错开半个齿距，转向相反。
  for(const [size,teeth,x,c] of [[1.56,48,-1.14,sky],[.65,20,1.07,gold]]){
    const wheel=a.group(x,.32,0,0,teeth+' 齿')
    wheel.add(a.ring(0,0,0,size-.1,c,0,'轮缘',.089),a.ring(0,0,0,.2,c,0,'轮毂',.08))
    for(const j of range(teeth)){
      const t=(j+(teeth===20?.5:0))*2*pi/teeth
      const tooth=a.box(size*Math.cos(t),size*Math.sin(t),0,.18,.086,.23,c,0,'轮齿')
      tooth.rotation.z=t;wheel.add(tooth)
      if(j%4===0)wheel.add(a.rod([.2*Math.cos(t),.2*Math.sin(t),0],[(size-.12)*Math.cos(t),(size-.12)*Math.sin(t),0],.042,c))
    }
    wheel.add(a.ball(size-.12,0,.22,.108,red,0,'红色起始记号'))
    a.animate(1,u=>wheel.rotation.z=2*pi*revolutions*u*(teeth===20?-2.4:1))
    a.label(teeth+' 齿',[x,teeth===20?-.74:-1.62],0,.35)
  }
  a.ring(.42,.32,.26,.235,green,1,'相同时间通过的齿数相等',.033)
}
export const clockGearA:Entry[]=[
  adjust('两针转角 · 顺时针的弧度数',['从零时开始经过的小时',1,12,4],['基准','转动','比较'],n=>({
    steps:['看零时出发的时针和分针。分针一小时走一周，时针十二小时走一周。','经过'+n+'小时，时针转负'+30*n+'度，分针转负'+360*n+'度。','用一周等于二倍圆周率弧度来换算。分针转角是时针转角的十二倍，方向都为负。'],
    demo:a=>{
      clock(a,n*60)
      a.label('−'+30*n+'°',[2.28,1.48],1,.4)
      a.label('−'+360*n+'°',[2.28,-.05],1,.4)
      segment(a,.93,.93+2.93/12,.93,2,sky,'时针转角大小')
      segment(a,.93,3.86,-.61,2,gold,'分针转角大小')
      result(a,'−'+n+'π/6 rad    −'+n*2+'π rad')
    }
  })),
  adjust('时针分针追及 · 每多走一圈就相遇',['零时之后第几次相遇',1,22,11],['速度差','用时','重合'],n=>{
    const t=n*720/11
    return {steps:['分针每分钟走六度，时针每分钟走半度，分针每分钟多走五点五度。','第'+n+'次追上时，分针多走了'+360*n+'度。用这个差除以五点五。','距离零时约'+Number(t.toFixed(3))+'分钟。看重合的指针，分针恰好多转了'+n+'圈。'],demo:a=>{
      clock(a,t)
      for(const j of range(n))a.ring(1+j%6*.55,1.5-.61*Math.floor(j/6),0,.181,j<11?sky:gold,1,'第 '+(j+1)+' 次追及',.032)
      a.ring(-1.42+Math.sin(rad(.5*t)),.28+Math.cos(rad(.5*t)),.37,.22,green,2,'同一方向')
      result(a,'t = 720 × '+n+' / 11 ≈ '+Number(t.toFixed(3))+' min')
    }}
  }),
  ['一天相遇几次 · 零时与次日零时','端点 取今天零时到次日零时之前，左端点计入，右端点排除。','整圈 分针转二十四圈，时针转两圈，相对运动转二十二圈。','计数 零时先算一次，再算白天的二十一次，合计二十二次。最右侧空圈已属于第二天。',a=>{
    clock(a,1440)
    for(const i of range(23)){
      const x=1+i%6*.54,y=1.5-.61*Math.floor(i/6)
      if(i===22)a.ring(x,y,0,.147,red,2,'次日零时',.03)
      else a.ball(x,y,0,.153,i?green:gold,i?2:0,i?'第 '+(i+1)+' 次重合':'今天零时')
    }
    segment(a,.85,3.9,-1.09,1,gold,'分针二十四周')
    segment(a,.85,.85+3.05/12,-1.5,1,sky,'时针两周')
    result(a,'[0, 1440)    24 − 2 = 22')
  }],
  adjust('齿轮转数 · 啮合处数过多少齿',['大轮转数',1,5,1],['齿数','联动','换角'],n=>({
    steps:['大轮有四十八齿，小轮有二十齿。标记两轮同一时刻的起始位置。','大轮逆时针转'+n+'圈，接触点通过'+48*n+'个齿，小轮顺时针转'+48*n/20+'圈。','乘三百六十，小轮转过的角度大小为'+864*n+'度。若规定逆时针为正，小轮的转角取负。'],
    demo:a=>{
      gears(a,n)
      for(const j of range(Math.ceil(2.4*n)))a.box(2.26+j%4*.49,1.17-.71*Math.floor(j/4),0,.32,.48*Math.min(1,2.4*n-j),.18,gold,2,'小轮圈数，末格可不足一圈')
      result(a,48*n+' ÷ 20 × 360° = '+864*n+'°')
    }
  })),
  adjust('齿轮转速 · 每分钟换成每秒',['大轮转速（转每分）',120,200,180],['每分','反比','每秒'],n=>({
    steps:['大轮每分钟转'+n+'转，每分钟通过接触位置的齿数为'+48*n+'。','小轮每二十齿转一圈，每分钟转'+48*n/20+'转。动画演示一秒的运动。','再除以六十，一秒转'+n/25+'圈。两只轮子的转速大小和齿数成反比。'],
    demo:a=>{
      gears(a,n/60)
      for(const i of range(Math.ceil(n/25)))a.ring(2.48+i%3*.55,1.06-.61*Math.floor(i/3),0,.18,i+1<=n/25?green:red,2,i+1<=n/25?'一整圈':'最后不足一圈',.041)
      result(a,48*n/20+' ÷ 60 = '+n/25+' r/s')
    }
  })),
  adjust('轮缘点的行程 · 重复经过的弧也要累计',['小轮半径（毫米）',90,120,105],['半径','圈数','路程'],n=>({
    steps:['小轮半径'+n+'毫米，转一圈走过的长度约为'+(2*pi*n).toFixed(2)+'毫米。','每秒转七点二圈。尽管轮缘点回到过起点，路程仍要全部计入。','用周长乘七点二，换成厘米约为'+(1.44*pi*n).toFixed(2)+'厘米。绿色是整圈，金色是余下的五分之一圈。'],
    demo:a=>{
      const d=n/79
      a.ring(-1.42,.31,0,d,sky,0,'小轮边缘')
      const p=a.group(-1.42,.31,.16,0,'轮缘点')
      p.add(a.rod([0,0,0],[d,0,0],.052,cream),a.ball(d,0,0,.164,gold))
      a.animate(1,u=>p.rotation.z=-2*pi*7.2*u)
      for(const j of range(8))segment(a,.53,.53+n*.029*(j===7?.2:1),1.86-.443*j,2,j===7?gold:green,'第 '+(j+1)+' 圈的行程')
      result(a,'7.2 × '+n/5+'π ≈ '+(1.44*pi*n).toFixed(2)+' cm')
    }
  }))
]
