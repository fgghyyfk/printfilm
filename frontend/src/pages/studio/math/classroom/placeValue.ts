import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,green,cream,red,blue,wood,navy,range,pi } from './stage.ts'
import { adjust,result,type Stage } from './mathLab.ts'

function carry(base:number):LessonScene{
  return a=>{
    for(const d of [-1,1]){
      a.drum(d*1.94,.39,0,.069,3.69,cream,0,'档')
      a.box(d*1.94,-1.46,0,2.63,.19,.91,wood,0,'底座')
      a.label(d<0?'×'+base:'×1',[d*1.94,2.56],0,.45)
    }
    for(const i of range(base)){
      const ball=a.drum(1.94,i===base-1?2.09:-1.19+.29*i,.07,.66,.23,i===base-1?red:sky,i===base-1?1:0,'一颗单位珠')
      const y=-1.19+.29*i
      a.actions.push((s,t)=>{
        const u=s===2?t:0
        const h=i===base-1&&s===1?2.09+(y-2.09)*t:y
        ball.position.set(1.94-3.88*u,h*(1-u)-1.19*u+3.96*u*(1-u),.07)
      })
      a.animate(2,t=>ball.scale.setScalar(1-t))
    }
    const next=a.drum(-1.94,-1.19,0,.77,.31,gold,2,'高一位的一颗珠')
    a.animate(2,t=>next.scale.setScalar(t**4))
    result(a,(base-1)+' + 1 = 10  （'+base+' 进制）')
  }
}
function lamps(a:Stage){
  for(const [i,bit] of [1,0,1].entries()){
    const x=(i-1)*2.68
    const base=a.group(x,.11,0,0,'开关 '+(i+1))
    base.add(a.drum(0,.34,0,.36,.41,wood),a.ball(0,1.14,0,.62,navy),a.box(0,-.56,0,1.68,.69,.61,blue))
    const key=a.box(x,-.56,.48,1.06,.49,.24,cream,0,bit?'合上':'断开')
    a.animate(1,t=>key.rotation.x=-.51+bit*1.02*t)
    if(bit)a.ball(x,1.25,.04,.64,gold,1,'亮')
    a.label(String(bit),[x,-1.38],2,.51)
  }
  result(a,'101₂ = 4 + 1 = 5')
}
function convert(a:Stage,n:number,base:number,reverse:boolean){
  const digits=n.toString(base),span=Math.min(1.76,7.63/digits.length)
  for(const [i,c] of [...digits].entries()){
    const x=(i-(digits.length-1)/2)*span,place=base**(digits.length-1-i)
    const count=Number(c)
    const s=reverse?1:0
    a.drum(x,.33,0,.046,2.61,cream,0,'位权 '+place)
    a.box(x,-.97,0,span*.87,.12,.57,wood,0,'计数架')
    a.label(String(place),[x,-1.44],0,.47)
    a.label(c,[x,2.16],s,.61,'#ffda72')
    for(const j of range(count)){
      const bead=a.drum(x,1.38,.06,span*.35,base===2?.53:.26,base===2?green:gold,s,'一组 '+place)
      a.move(bead,s,[x,-.71+j*.32])
    }
    if(base===2&&count){
      for(const j of range(place)){
        const b=a.box(x+(j%4-1.5)*.21,.06+Math.floor(j/4)*.21,.19,.181,.181,.31,sky,reverse?2:1,'一个单位')
        a.animate(reverse?2:1,t=>b.rotation.y=(1-t)*pi)
      }
    }
  }
  const suffix=base===2?'₂':'₈'
  const expanded=[...digits].map((c,i)=>Number(c)*base**(digits.length-1-i)).filter(Boolean).join(' + ')
  result(a,reverse?n+' = '+digits+suffix:digits+suffix+' = '+expanded+' = '+n)
}
function binarySum(a:Stage){
  for(const [j,n] of [5,3].entries())for(const i of [0,1,2]){
    if(!(n>>i&1))continue
    const x=2.93-i*1.91
    const g=a.ball(x,1.71-j*.79,.06,.28,j?green:sky,j,'位值 '+2**i)
    a.animate(2,t=>{
      const u=Math.min(1,Math.max(0,t*3-i))
      g.position.set(x-1.91*u,(1.71-j*.79)*(1-u)-.42*u,.06)
      g.scale.setScalar(1-u)
    })
  }
  for(const i of range(4)){
    const x=2.93-i*1.91
    a.label(String(2**i),[x,-1.39],0,.51)
    a.rod([x-1,-.82,0],[x+.91,-.82,0],.027,cream,0,'数位')
    if(i>0){
      const carry=a.ball(x,-.42,.09,.32,gold,2,'进一')
      a.animate(2,t=>{
        const u=Math.min(1,Math.max(0,t*3-i+1))
        carry.scale.setScalar(i===3?u:Math.sin(pi*u))
      })
    }
  }
  result(a,'101₂ + 11₂ = 1000₂')
}
function storage(a:Stage){
  for(const i of range(8)){
    const x=(i-3.5)*.91
    const g=a.group(x,.51,.23,i?1:0,'第'+(i+1)+'位')
    g.add(a.box(0,0,0,.76,1.46,.44,navy),a.ball(0,i%3?.32:-.32,.31,.23,i%3?green:red))
    a.label(i%3?'1':'0',[x,1.76],i?1:0,.54)
    a.animate(i?1:0,t=>g.rotation.x=pi*2*(1-t))
  }
  a.path([[-3.66,-.56],[-3.66,-1.09],[3.66,-1.09],[3.66,-.56]],gold,2,.054,'一字节')
  result(a,'8 bit = 1 byte')
}
function clock(a:Stage){
  a.ring(0,.36,0,1.88,sky,0,'钟面')
  for(const i of range(12)){
    const dx=Math.sin(i*pi/6),dy=Math.cos(i*pi/6)
    a.rod([1.61*dx,.36+1.61*dy,.01],[1.79*dx,.36+1.79*dy,.01],.039,cream,0,'五分钟')
  }
  const hands=[1.51,1.04].map((r,i)=>{
    const g=a.group(0,.36,.08*i,0,i?'时针':'分针')
    g.add(a.rod([0,0,0],[0,r,0],i?.081:.052,i?gold:red))
    return g
  })
  a.actions.push((s,t)=>{
    const minutes=110+(s===0?0:s===1?10*t:10+5*t)
    hands[0].rotation.z=-pi*minutes/30
    hands[1].rotation.z=-pi*minutes/360
  })
  result(a,'1 时 50 分 + 15 分 = 2 时 05 分')
}
function pack(a:Stage){
  for(const [i,bit] of [1,1,0,1,0,1].entries()){
    const x=(i-2.5)*1.28
    a.label(String(bit),[x,1.91],0,.51)
    for(const d of [-1,1])a.move(a.box(x+d*(bit?.21:.31),1.39,0,bit?.43:.34,.23,.31,bit?gold:sky,0,bit?'整线':'断线'),1,[x+d*(bit?.21:.31),.69])
    if(i%3===1){
      a.ring(x,.73,0,1.76,i<3?green:gold,1,'三位一组').userData.scale.y=.41
      a.label(i<3?'6':'5',[x,-.61],2,.71)
    }
  }
  result(a,'110 101₂ = 65₈ = 53')
}
export const placeValue:[string,Entry[]][]=[
  ['综合与实践',[
    ['十进制 · 为什么个位不能写十','数珠 个位已经排了九颗珠。','添一 再加一颗，个位凑满十。','进位 把十个一换成一个十，个位写零，十位写一。',carry(10)],
    ['二进制 · 一加一写作多少','数码 二进制每一位只用零和一。','相加 个位已有一颗，再放一颗就满二。','换位 向左进一，个位清零，读作二进制的一零。',carry(2)],
    ['八进制 · 七后面怎样数','可用数字 八进制一位只用零到七。','再加一 右边七颗珠再添一颗。','逢八进一 八颗换成左边一颗，八进制的一零表示十进制的八。',carry(8)],
    ['用两种开关状态记数','开关 三个开关各有两种状态。','编码 约定亮灯记一，灭灯记零。','读码 从左到右是一个一、一个零、一个一，合起来表示十进制的五。',lamps],
    adjust('按位权把二进制读成十进制',['十进制数',8,15,11],['数字','位权','相加'],n=>({
      steps:['从右往左看四个数位。','各位的权从右起是一、二、四、八。只有数字为一的位才贡献相应的量。','把选中的位权相加得到'+n+'。'],
      demo:a=>convert(a,n,2,false)
    })),
    adjust('把十进制拆成二的幂',['待转换的数',9,31,19],['准备','选位','填数'],n=>({
      steps:['从不超过'+n+'的最大二的幂开始考虑。','每次拿走能取出的最大一组，取过的位置记一，跳过的记零。','从高位读到个位，二进制数码依次是'+n.toString(2).split('').map(c=>c==='1'?'一':'零').join('，')+'。'],
      demo:a=>convert(a,n,2,true)
    })),
    ['十进制怎样换成八进制','列数位 从右到左依次是一、八、六十四。','分组 八十九可以分成一个六十四、三个八和一个一。','核对 在对应数位填一、三、一，再按位权相加验算。',a=>convert(a,89,8,true)],
    ['二进制加法中的连续进位','第一行 蓝珠分别在四和一上，表示五。','第二行 绿珠在二和一上，表示三。','相加 从个位开始，每遇两颗就向左进一。连续进三次，和等于八。',binarySum],
    ['从一位到一个字节','位 一个二进制位只能保存零或一。','组合 现在有八个位置，每个位置都可以独立选择。','字节 把八个二进制位编为一组，得到一个字节。',storage],
    ['六十进制 · 时间相加','开始 时钟显示一点五十分。','进位 再走十分钟，六十分钟换成一小时，分针指向正上方。','剩余 还有五分钟，最后是两点零五分。',clock],
    ['每三个二进制位换一个八进制位','编码 用整线表示一，断线表示零。','分组 从右向左每三位一组，各组按四、二、一求和。','转换 左组是六，右组是五。八进制的六五等于十进制的五十三。',pack],
  ]],
]
