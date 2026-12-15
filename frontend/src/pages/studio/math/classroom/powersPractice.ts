import type { Entry } from './books.ts'
import { sky,gold,green,cream,red,blue,navy,range,pi } from './stage.ts'
import { adjust,result,segment,chip,axis,signed,type Stage } from './mathLab.ts'

function double(a:Stage,n:number){
  const step=7.4/(2**n)
  for(const j of range(2**n)){
    const child=a.ball(0,1.88,.12,Math.min(.25,step*.41),j%2?green:sky,0,'第'+(j+1)+'个')
    a.actions.push((s,t)=>{
      const level=(s+t)*n/3
      const at=(k:number)=>(Math.floor(j/2**(n-k))+.5)*step*2**(n-k)-3.7
      const k=Math.floor(level)
      child.position.set(at(k)+(at(k+1)-at(k))*(level-k),1.88-level*3/n,.12)
    })
  }
  for(const i of range(n))a.label('×2',[(i-(n-1)/2)*2.11,2.39],Math.floor(i*3/n),.51)
  result(a,range(n).map(()=>'2').join(' × ')+' = 2^'+n+' = '+2**n)
}
function brackets(a:Stage){
  for(const [i,d] of [-1,1].entries()){
    const x=d*2.22
    a.label(i?'−2²':'(−2)²',[x,2.11],i,.67)
    const formula=i?'−(2 × 2)':'(−2) × (−2)'
    a.label(formula,[x,1.26],i,.47)
    for(const j of range(4))a.move(chip(a,x,1,-d,i),i,[x+(j%2-.5)*.74,.36-.73*Math.floor(j/2)])
  }
  a.rod([0,-1.44,0],[0,2.38,0],.033,gold,2,'负号是否在平方内')
  result(a,'4                 −4')
}
function powerFraction(a:Stage){
  for(const i of range(3)){
    for(const j of range(3)){
      const x=(j-1)*1.08,y=(1-i)*1.08+.33
      const block=a.box(x,y,0,1.01,1.01,.43,navy,0,'九分之一')
      if(j<2)a.move(a.box(x,2.47,.21,.97,.97,.12,sky,1,'取两列'),1,[x,y])
      if(i>0&&j<2)a.move(a.box(-3.57,y,.33,.91,.91,.16,gold,2,'两列中的两行'),2,[x,y])
      block.rotation.x=.06
    }
  }
  result(a,'(−2/3)² = 4/9')
}
function sequence(a:Stage){
  for(const [i,n] of [-1,2,-4,8,-16].entries()){
    const x=(i-2)*1.69,y=n*.119
    a.box(x,.58,0,1.34,.061,.39,cream,0,'零')
    const s=i<2?0:i<4?1:2
    const col=a.box(x,.58,0,.78,Math.abs(y),.51,n>0?sky:red,s,signed(n))
    a.animate(s,t=>{col.scale.y=t;col.position.y=.58+t*y*.5})
    a.label(signed(n),[x,.58+y+.34*Math.sign(n)],s,.47)
  }
  result(a,'后一项 = 前一项 × (−2)')
}
function calculate(a:Stage){
  const device=a.group(0,.33,0,0,'计算器')
  device.add(a.box(0,0,0,4.44,4.16,.41,navy),a.box(0,1.29,.26,3.89,.89,.21,green))
  for(const [i,key] of ['3','±','^','2','4','='].entries()){
    const x=(i%3-1)*1.31,y=.39-Math.floor(i/3)*1.31
    const k=a.box(x,y,.34,1.11,.91,.31,i===5?red:blue,0,key)
    a.label(key,[x,y,.54],0,.54)
    const s=[0,0,1,-1,1,2][i]
    if(s>=0)a.animate(s,t=>k.position.z=.34-.14*Math.sin(pi*t))
  }
  const screen=['−3','(−3)⁴','81'].map((v,i)=>a.label(v,[0,1.62,.47],i,.63,'#14344a'))
  a.actions.push(s=>screen.forEach((o,j)=>o.visible=s===j))
  result(a,'(−3)⁴ = 81')
}
function priority(a:Stage,inside:boolean){
  const lines=inside?['3 × (2 − 5)²','3 × (−3)²','3 × 9 = 27']:['3 × 2² − 5','3 × 4 − 5','12 − 5 = 7']
  for(const [i,n] of (inside?[-3,9,27]:[4,12,7]).entries()){
    const y=1.76-i*1.36
    a.label(lines[i],[-2.17,y],i,.5)
    for(const j of range(Math.abs(n))){
      const r=.38,dx=(j%9)*r+.33
      a.move(a.box(.27,2.4,.16,.332,.33,.34,n<0?red:[sky,gold,green][i],i,'中间结果 '+signed(n)),i,[dx,y-.37*Math.floor(j/9)],.21)
    }
  }
  result(a,inside?'括号 → 乘方 → 乘法':'乘方 → 乘法 → 减法')
}
function decimal(a:Stage,n:number,reverse=false){
  const digits='32'+'0'.repeat(n-1),start=reverse?1:n+1,end=reverse?n+1:1
  const pos=(j:number)=>(j-digits.length/2)*1.24
  for(const [i,value] of [...digits].entries()){
    const x=pos(i+.5)
    const wheel=a.drum(x,.53,-.13,.54,.261,blue,0,'数位 '+value)
    wheel.rotation.x=pi/2
    a.label(value,[x,.53,.22],0,.76)
  }
  a.move(a.ball(pos(start),.14,.19,.127,gold,0,'小数点'),1,[pos(end),.14],-.51)
  for(const i of range(n))a.ball(pos(i+1.5),1.57,.14,.116,green,2,'移一位')
  const base=String(32*10**(n-1)),sci='3.2 × 10^'+n
  result(a,reverse?sci+' = '+base:base+' = '+sci)
}
function digits(a:Stage){
  for(const [i,n] of [7,70,700].entries()){
    const x=2.76*(i-1)
    for(const j of range(7)){
      const p=a.group(x-.91+(j%4)*.61,1.03-Math.floor(j/4)*1.19,0,i,'每组 '+10**i)
      const count=i===0?1:10
      for(const k of range(count)){
        p.add(a.box(0,.068*k,0,.47,.052,i===2?1.32:.21,[sky,gold,green][i]))
      }
      p.rotation.x=.32
    }
    a.label(String(n),[x,-1.01],i,.51)
  }
  result(a,'700 = 7 × 10²')
}
function normalize(a:Stage){
  for(const [i,v] of [32,3.2,.32].entries()){
    const y=1.84-i*1.28
    a.label(v+' × 10^'+(i+2),[-2.54,y],i,.52)
    const x=(n:number)=>-.48+Math.log10(n)*2.49
    a.rod([x(.2),y,0],[x(40),y,0],.026,cream,i,'按十倍等距排布')
    segment(a,x(1),x(10),y,i,green,'一到十，左闭右开')
    a.move(a.ball(x(1),y,.21,.22,i===1?gold:red,i,'系数 '+v),i,[x(v),y,.21],.31)
  }
  result(a,'1 ≤ a < 10    ⇒    3.2 × 10³')
}
function estimate(a:Stage){
  for(const i of range(23)){
    const x=(i%8-3.5)*.96,y=1.47-Math.floor(i/8)*1.09
    a.size(a.actor(x,y,i<20?sky:gold,i<20?0:1,'一人'),.41)
  }
  segment(a,-3.84,3.84,-1.43,2,gold,'四舍五入到十位')
  result(a,'23 ≈ 20')
}
function round(a:Stage,n:number){
  const x=axis(a,30,40,-.27)
  const point=30+n
  a.ball(x(point),-.27,0,.174,sky,0,'原数')
  a.rod([0,.16,0],[0,1.61,0],.037,red,1,'五入的分界')
  a.label('35',[0,2.06],1,.48)
  a.move(a.ball(x(point),.31,.22,.174,gold,2,'近似数'),2,[x(n<5?30:40),.31],.63)
  result(a,point+' ≈ '+(n<5?30:40))
}
function precision(a:Stage){
  for(const [i,m] of [1,.1].entries()){
    const y=1.39-i*1.61
    a.label(i?'2.0':'2',[-3.34,y],i,.51)
    a.rod([-2.36,y,0],[3.64,y,0],.033,cream,i,'相同刻度')
    segment(a,.64-2.91*m,.64+2.91*m,y,i,i?red:sky,'取值范围')
    for(const d of [-1,1])a.label(String(2+d*.5*m),[.64+d*(i?.82:2.91),y-.52],i,.39)
  }
  a.rod([.64,-.63,0],[.64,2.14,0],.032,gold,2,'二')
  result(a,'个位     与     十分位')
}
function ledger(a:Stage){
  for(const [i,n] of [50,-20,-15].entries()){
    const x=(i-1)*2.67
    for(const j of range(Math.abs(n)/5))a.move(a.drum(x,2,.13,.61,.18,n>0?gold:red,i,'五元'),i,[x,-.81+.24*j])
    a.label((n>0?'+':'')+signed(n),[x,-1.44],i,.46)
  }
  result(a,'50 − 20 − 15 = 15')
}
function square(a:Stage){
  const values=[4,9,2,3,5,7,8,1,6]
  for(const [i,n] of values.entries()){
    const x=i%3*1.29-1.29,y=1.69-Math.floor(i/3)*1.29
    const tile=a.box(x,y,0,1.17,1.17,.29,i===4?blue:navy,0,'原数 '+n)
    const before=a.label(String(n),[x,y,.29],0,.56)
    a.actions.push((s,t)=>before.visible=s===0||(s===1&&t<.5))
    const after=a.label(signed(n-5),[x,y,.29],1,.56)
    a.actions.push((s,t)=>after.visible=s===2||(s===1&&t>=.5))
    a.animate(1,t=>tile.rotation.x=pi*t)
  }
  for(const d of [-1,1])a.rod([-1.81,.4+d*1.81,.19],[1.81,.4-d*1.81,.19],.044,gold,2,'对角线')
  result(a,'15 − 3 × 5 = 0')
}
export const powersPractice:[string,Entry[]][]=[
  ['第七章',[
    adjust('底数与指数 · 连续翻倍',['翻倍次数',2,4,3],['相同因数','指数','幂'],n=>({
      steps:['从一个球出发，每次把数量变成原来的两倍。','底数是二，指数是'+n+'，表示一共乘了'+n+'个二。','最后得到'+2**n+'个球，乘方的结果叫作幂。'],
      demo:a=>double(a,n)
    })),
    ['负号在乘方括号内外的区别','有括号 左边把负二作为底数，两个负二相乘得四。','无括号 右边先算二的平方，前面的负号保留，得负四。','比较 先找清底数，才能判断负号是否也参与乘方。',brackets],
    ['负分数的乘方','整体 把一个正方形平均分成九格。','绝对值 先沿横向取三分之二，再沿纵向取三分之二。','符号 两个负号抵消，重合的四格占整体的九分之四。',powerFraction],
    ['用计算器输入负数的幂','输入底数 输入三，再用变号键得到负三。','选指数 在这台计算器上选择乘方，输入四。','检验 按等号得到八十一。先估符号，四个负因数相乘应为正。',calculate],
    ['有乘方的混合运算','先平方 二的平方是四，保留前面的三和后面的减五。','再乘 三乘四得十二。','最后减 十二减五得七，数一数最后一排。',a=>priority(a,false)],
    ['括号改变了哪一步','最内层 括号里二减五得负三。','再平方 把负三整体平方，得到九。','乘法 三乘九得到二十七，看看三排方块。',a=>priority(a,true)],
    ['数列中交替出现的正负号','开头 从负一到正二，后一个数是前一个乘负二。','规律 继续得到负四和正八，符号交替，绝对值翻倍。','预测 再下一项是负十六，柱子指向零线下方。',sequence],
    ['十的幂表示多少个十','个位 最左边是七个一。','十位 中间七组，每组十个一，总数七十。','百位 每组再扩大十倍就是七百。三位正整数用科学记数法表示时，指数是二。',digits],
    adjust('科学记数法 · 大数化成标准形式',['小数点左移位数',2,6,4],['原数','移动','补倍数'],n=>({
      steps:['先看这个'+(n+1)+'位整数。','把小数点向左移'+n+'位，使前面的数成为三点二。','再乘十的'+n+'次方，才能保持原来的大小。'],
      demo:a=>decimal(a,n)
    })),
    ['科学记数法 · 写回普通数字','看指数 三点二乘十的五次方，指数是五。','向右移 小数点向右移五位，数位不够补零。','检查 得到三十二万，结果是六位数。',a=>decimal(a,5,true)],
    ['科学记数法中系数的范围','太大 三十二乘十的二次方数值正确，系数却太大。','合适 把系数除以十，同时指数加一，系数三点二落在绿段上。','太小 零点三二比一小。表示同一个正数时，只有中间符合要求。',normalize],
    ['准确数和近似数','先点数 蓝衣同学有二十人。','准确数 再来三人，逐一点数得到二十三人。','近似数 把二十三四舍五入到十位，得到约二十人。说约时保留了哪些信息？',estimate],
    adjust('四舍五入到十位',['个位数字',1,9,5],['原数','判断','取近似数'],n=>({
      steps:['在三十和四十之间找出'+(30+n)+'。','看个位，五是向上进一的分界。',n<5?'个位小于五，保留到十位得到三十。':'个位大于等于五，向十位进一，得到四十。'],
      demo:a=>round(a,n)
    })),
    ['近似数末尾的零能去掉吗','个位 四舍五入到个位得二，原数至少一点五且小于二点五。','十分位 四舍五入到十分位得二点零，原数至少一点九五且小于二点零五。','精确度 两段的中心相同，范围不同。近似数末尾的零说明精确到哪一位。',precision],
    ['活动 · 用正负数记录收支','收入 金色硬币每枚表示五元，十枚表示收入五十元。','第一笔支出 红色表示支出，先花二十元。','结余 又花十五元，两笔合计支出三十五元，结余十五元。',ledger],
    ['活动 · 把三阶幻方的和改成零','验证 九格中每行、每列、每条对角线的和都是十五。','平移 每格都减去五，中间一格变成零。','解释 每条线上恰好三个数，和就减少十五。任选一条对角线验算。',square],
  ]],
]
