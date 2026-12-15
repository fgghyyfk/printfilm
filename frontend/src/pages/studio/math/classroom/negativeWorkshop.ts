import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment,signed } from './mathLab.ts'
import { range,sky,gold,green,red,cream,wood,navy,blue,pi } from './stage.ts'

const read=(n:number)=>n<0?'负'+(-n):n===0?'零':'正'+n
const sign=(n:number)=>n>0?'+'+n:signed(n)
function height(a:Stage,n:number){
  a.box(0,.281,-.151,7.61,.072,1.239,sky,0,'海平面为零')
  a.box(0,-.695,-.37,7.61,1.914,.534,blue,0,'低于海平面')
  const peak=a.solid(new a.T.ConeGeometry(1.77,1.9,7),wood,[-1.717,1.211,.131],0,'高于海平面')
  peak.rotation.y=.26
  const f=a.group(1.623,-.723,.21,0,'水中的鱼')
  f.add(a.ball(0,0,0,.29,gold),a.ball(-.14,.105,.211,.058,navy))
  for(const d of [-1,1])f.add(a.ball(.263,d*.094,0,.143,gold))
  for(let j=-4;j<=4;j++)a.box(0,.28+.439*j,.54,.225,.034,.133,cream,1,'海拔'+sign(10*j)+'米')
  const dot=a.ball(0,.281,.733,.145,red,1,'观测点')
  a.move(dot,1,[0,.281+n*.439])
  segment(a,-1.063,1.063,.281+n*.439,2,gold,'读海拔').position.z=.614
  result(a,'海拔 '+sign(10*n)+' 米')
}
function rotate(a:Stage,n:number){
  const scale=a.group(0,.367,0,0,'零刻度是分界')
  scale.add(a.box(0,0,0,.068,3.968,.138,cream))
  for(let j=-4;j<=4;j++){
    scale.add(a.box(.118,.441*j,0,.274,.032,.123,j===0?gold:j<0?sky:red))
    a.label(signed(j),[j*.441,-.22],1,.25)
  }
  a.animate(1,t=>{scale.rotation.z=-t*pi/2})
  a.ring(0,.367,.11,.174,gold,0,'零不属于正数也不属于负数')
  const m=a.ball(0,.367,.22,.149,sky,2,'温度计转平后的位置')
  a.move(m,2,[n*.441,.367,.22],.272)
  result(a,sign(n)+(n<0?' 在零左边':n===0?' 是分界点':' 在零右边'))
}
function balance(a:Stage,n:number,mode:number){
  const g=a.group(0,.286,0,0,'自己的账本')
  g.add(a.box(0,-.228,0,2.616,1.362,.418,wood),a.box(.722,-.286,.263,1.084,.629,.27,navy),a.ball(.501,-.286,.433,.129,gold))
  const m=Math.abs(n)
  for(const j of range(m)){
    const x=(j-(m-1)/2)*.764
    const disk=a.drum(n<0?0:x,n<0?.283:1.829,.621,.315,.137,gold,1,'一枚代表十元')
    disk.rotation.x=pi/2
    a.move(disk,1,n<0?[x,1.829,.621]:[x*.418,.337,.621],.421)
  }
  const c=n<0?red:green
  a.box(-.343,-1.362,0,.529,.091,.16,c,2,'金额变化的符号')
  if(n>0)a.box(-.343,-1.362,0,.091,.529,.17,c,2,'收入')
  if(mode)a.actor(-3.168,.311,sky,0,'付款人',.741)
  result(a,mode?'同一笔钱，商家记 '+sign(n*10)+' 元':'账本记录 '+sign(n*10)+' 元')
}
function reach(a:Stage,n:number){
  a.box(0,.293,0,7.263,.386,.854,wood,0,'带刻度的测量尺')
  a.box(0,-.513,0,.172,1.534,.847,green,0,'脚蹬板对准零点')
  for(let j=-6;j<=6;j++){
    a.box(j*.513,.493,.491,.024,j%2?.183:.291,.13,cream,0,'离零点'+Math.abs(j)+'厘米')
    if(j%2===0)a.label(sign(j),[j*.513,.913],0,.318)
  }
  const gate=a.group(0,.768,.36,1,'挡板的位置')
  gate.add(a.box(0,.122,.127,.22,1.027,.9,gold),a.ball(0,.691,.142,.21,red))
  a.move(gate,1,[n*.513,.768,.36])
  if(n)segment(a,0,n*.513,-.587,2,n>0?gold:sky,'相对零点的距离').position.z=.498
  else a.ring(0,.291,.654,.33,red,2,'对齐')
  result(a,'记录为 '+sign(n)+' 厘米')
}
function rods(a:Stage,n:number){
  for(const d of [-1,1])for(const i of range(n)){
    const x=d*(.775+i*.46)
    const b=a.drum(x,1.136,0,.107,1.556,d>0?red:0x12202b,d>0?0:1,d>0?'正筹':'负筹')
    a.move(b,d>0?0:1,[x,.743,0])
    a.ring(x,-.666,0,.177,d>0?red:sky,2,'不同颜色表示不同意义',.027)
  }
  result(a,'负 '+n+' 和正 '+n+'，方向相反')
}
function difference(a:Stage,n:number){
  for(const i of range(10)){
    const x=(i-4.5)*.716
    if(i<n)a.box(x,1.31,0,.627,.78,.31,sky,0,'手里有的')
    a.box(x,.082,0,.625,.759,.32,wood,1,'需要交出的')
    if(i>=n)a.ring(x,.101,.32,.351,red,2,'还差一个')
    else a.box(x,.706,0,.066,.611,.163,cream,2,'配成一对')
  }
  result(a,n+' − 10 = '+signed(n-10))
}
function lift(a:Stage,n:number){
  a.box(-1.832,.343,-.287,2.013,4.08,.714,wood,0,'升降平台')
  for(let i=-3;i<=3;i++){
    a.box(-1.837,.34+i*.569,.186,1.832,.072,.311,i===0?gold:cream,0,'平台高度')
    a.label(sign(i*2),[-.364,.34+i*.569],0,.318)
  }
  const cabin=a.box(-1.832,.34,.481,1.222,.481,.284,sky,1,'相对地面的位置')
  a.move(cabin,1,[-1.832,.34+n*.569,.481])
  a.move(a.ring(-.364,.34,.318,.323,green,2,'记录高度'),2,[-.364,.34+n*.569,.318])
  result(a,'与地面'+(n===0?'同高':n<0?'相比低 '+(-2*n)+' 米':'相比高 '+(2*n)+' 米'))
}
export const negativeWorkshop:Entry[]=[
  adjust('海平面为零 · 高度和深度',['离海平面几个十米',-4,4,-2],['基准','移动观测点','记录'],n=>({
    steps:['蓝色水面表示海拔零米。','每格十米，观测点'+(n===0?'就在水面。':n<0?'在水下'+(-10*n)+'米。':'在水面上方'+10*n+'米。'),'海拔记作'+read(n*10)+'米。'],demo:a=>height(a,n)
  })),
  adjust('把温度计放平 · 零下跑到哪一侧',['读数',-4,4,-3],['找零点','转动','读数'],n=>({
    steps:['竖着看，零上在上，零下在下。','顺时针转九十度，低温的一头转到左边。',read(n)+'对应的位置'+(n===0?'就是零点。':n<0?'在零的左边。':'在零的右边。')],demo:a=>rotate(a,n)
  })),
  ['零点两侧 · 正号可以省略吗','看刻度 观察零点左右距离相同的两个刻度。','正数 正三可以写作三。','负数 负三的负号不能省，去掉它就变成了正三。',a=>{
    for(let i=-4;i<=4;i++)a.box(i*.844,.36,0,.078,.439,.16,i?cream:gold,0,'刻度'+i)
    segment(a,-3.88,3.88,.36,0,green,'零点两侧')
    for(const d of [-1,1]){
      const s=d<0?2:1
      a.ring(d*2.532,.36,.25,.36,d<0?sky:red,s,d<0?'负三':'正三')
      a.label(d>0?'+3 = 3':'−3',[d*2.532,1.28],s,.541)
    }
    result(a,'0 既不是正数，也不是负数')
  }],
  adjust('升降平台 · 用正负数标高度',['相对地面的格数',-3,3,2],['基准面','移动平台','写数'],n=>({
    steps:['地面记作零，每隔两米标一次。','平台'+(n? (n>0?'升高':'降低')+Math.abs(n)+'格。':'停在地面。'),'相对地面的高度是'+read(2*n)+'米。'],demo:a=>lift(a,n)
  })),
  adjust('电子账单 · 顾客付款记什么号',['付出几个十元',1,6,4],['角度','付钱','记账'],n=>({
    steps:['从顾客角度看，支出用负数。','钱包转出了'+n*10+'元。','顾客的支出记作负'+n*10+'元。'],demo:a=>balance(a,-n,0)
  })),
  adjust('电子账单 · 换成商家再看一遍',['到账几个十元',1,6,4],['换角度','收入','核对'],n=>({
    steps:['同一笔交易换成商家来记录。','收到'+10*n+'元。','金额大小相同，方向相反，商家记正'+10*n+'元。'],demo:a=>balance(a,n,1)
  })),
  ['家庭收支 · 两笔刚好抵消','收入 收入三十元，用三枚金色筹码表示。','支出 同一天又花三十元。','结果 每一对抵消，当天这两笔带来的净变化是零，不能据此说家里没有钱。',a=>{
    for(const i of range(3)){
      const x=(i-1)*1.468
      for(const d of [-1,1]){
        const o=a.drum(x,.314+d*.911,0,.424,.166,d>0?gold:red,d>0?0:1,d>0?'收入十元':'支出十元')
        o.rotation.x=pi/2
        a.animate(2,t=>{o.scale.setScalar(1-t);o.position.y=.314+d*.911*(1-t)})
      }
    }
    a.ring(0,.314,0,.564,green,2,'净变化为零')
    result(a,'+30 和 −30 抵消')
  }],
  adjust('坐位体前屈记录 · 脚蹬板是零点',['相对脚蹬板的厘米数',-6,6,-2],['读规则','看挡板','记成绩'],n=>({
    steps:['脚蹬板的位置为零，右边是超过的位置。',n===0?'挡板恰好对齐。':n<0?'离零点还差'+(-n)+'厘米。':'超过零点'+n+'厘米。','记录为'+read(n)+'厘米。'],demo:a=>reach(a,n)
  })),
  adjust('数学小讲堂 · 用不同颜色的算筹区分正负',['每边的根数',2,7,4],['红筹','黑筹','比较'],n=>({
    steps:['用'+n+'根红色算筹表示正'+n+'。','同样多的黑色算筹表示负'+n+'。','根数相同，颜色用来区分相反的意义。'],demo:a=>rods(a,n)
  })),
  adjust('不够十个 · 怎样用负数表示缺口',['已有几个',4,9,8],['手里有','需要','差多少'],n=>({
    steps:['已有'+n+'个筹码。','要交出十个，先一一配对。','还有'+(10-n)+'个位置空着，'+n+'减十可以用负'+(10-n)+'表示。'],demo:a=>difference(a,n)
  })),
]
