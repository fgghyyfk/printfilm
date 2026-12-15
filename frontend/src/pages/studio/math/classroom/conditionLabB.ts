import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { bead,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,green,gold,cream,red,navy,range } from './stage.ts'

function quantifier(a:Stage,n:number,every:boolean){
  const values=every?[1,2,3,4,5,6]:[0,1,4,9,16]
  const ok=(v:number)=>every?v>=n:v===n
  const w=every?1.21:1.46
  for(const [j,v] of values.entries()){
    const x=(j-(values.length-1)/2)*w
    a.box(x,.365,-.244,.887,.186,.512,cream,0,'候选位置')
    const p=bead(a,x,1.473,String(v),0,ok(v)?green:sky)
    a.move(p,1,[x,ok(v)?.836:-.454,.196])
    if(ok(v)!==every)a.ring(x,every?-.454:.836,.427,.455,every?red:gold,2,every?'反例':'见证')
  }
  const count=values.filter(ok).length
  if(!every){
    a.box(0,2.031,0,7.2,.045,.06,navy,0,'从零到十六')
    a.move(a.ball(-3.6,2.031,.24,.109,red,1,'目标值'+n),1,[-3.6+n*.45,2.031])
  }
  if(every?count<6:count>0)segment(a,-3.44,-3.44+6.88*(every?1-count/6:count/5),-1.473,2,gold,'关键元素所占的份额')
  a.move(a.ball(-3.44,-1.473,.23,.116,gold,2,'计数'),2,[-3.44+6.88*(every?1-count/6:count/5),-1.473])
  result(a,every?'反例 '+(6-count)+' 个 · 全称命题为'+(count===6?'真':'假'):'平方值中'+(count?'有':'没有')+' '+n)
}
function implication(a:Stage,n:number,reverse:boolean){
  const x=axis(a,-4,5,-1.448)
  const l=reverse?0:n,r=reverse?n:0
  for(const [j,v] of [l,r].entries()){
    const y=1.724-1.196*j,c=(j===Number(reverse))?sky:green
    endPoint(a,x(v),y,false,j,c)
    segment(a,x(v)+.133,4.126,y,j,c,'严格大于'+v)
    a.label((j?'q':'p')+'：x > '+v,[-3.278,y],j,.318)
  }
  const b=a.ball(x(n/2),1.724,.18,.172,gold,2,'位于两界之间的数')
  a.move(b,2,[x(n/2),-.682,.18])
  result(a,n===0?'p ⇔ q':reverse?'q ⇒ p，p 是 q 的必要条件':'p ⇒ q，p 是 q 的充分条件')
}
function diagonal(a:Stage,n:number){
  const top=n*.445
  const vertices=[[-2.461,-1.063,0],[2.461,-1.063,0],[top,1.515,0],[-top,1.515,0]]
  a.path([...vertices,vertices[0]],sky,0,.071,'等腰梯形')
  for(const i of range(2)){
    a.rod(vertices[i],vertices[i+2],.046,i?gold:green,1,'等长的对角线')
    a.move(a.ball(vertices[i][0],-1.063,.152,.135,cream,1,'同时到达'),1,vertices[i+2])
  }
  a.path([[-2.461,-.518],[-1.916,-.518],[-1.916,-1.063]],red,2,.048,'直角参照')
  result(a,'对角线相等 ⇏ 矩形')
}
function conjugates(a:Stage,n:number,same:boolean){
  const x=axis(a,-5,5,-1.349)
  for(const [j,v] of [n,same?n:-n].entries()){
    const y=1.79-1.065*j
    a.move(bead(a,x(0),y,String(v),j,j?green:sky),j,[x(v),y])
    segment(a,x(0),x(v),y,j,j?green:sky,'离开零点')
    const end=-3.472+.267*n*n
    segment(a,-3.472,end,-.222-j*.433,2,j?green:sky,'平方值')
  }
  result(a,same?'x² = y² 不能只推出 x = −y':'x = −y ⇒ x² = y²')
}
export const conditionLabB:Entry[]=[
  adjust('含变量的句子怎样变成命题',['代入的整数',-3,5,3],['开句','代入','真假'],n=>({steps:['只说某数大于二，没有指明这个数，无法判断真假。','把这个数指定为'+n+'。',n>2?'落在二的右侧，得到真命题。':'没有落在二的右侧，得到假命题。'],demo:a=>{
    const x=axis(a,-4,5,-.683)
    endPoint(a,x(2),.499,false,0,sky)
    segment(a,x(2)+.124,4.095,.499,0,sky,'大于二的范围')
    a.move(bead(a,-2.13,1.76,String(n),1,gold),1,[x(n),.509])
    a.ring(x(n),.509,.413,.457,n>2?green:red,2,'命题的真假')
    result(a,n+' > 2   '+(n>2?'真':'假'))
  }})),
  adjust('验证几个偶数能证明猜想吗',['试验的偶数的一半',2,10,8],['候选','拆分','范围'],n=>{
    const p=[2,3,5,7,11,13,17,19].find(k=>[2,3,5,7,11,13,17,19].includes(2*n-k))!
    return {steps:['用'+n*2+'做一次试验。','可以把它写成质数'+p+'和质数'+(2*n-p)+'的和。','只检验了一个偶数，不能用这一次试验推出所有大于二的偶数都成立。'],demo:a=>{
      for(const j of range(2*n)){
        const x=(j-(2*n-1)/2)*.352
        a.move(a.ball(x,1.019,0,.157,j<p?green:gold,0,'一个单位'),1,[x+(j<p?-.421:.421),-.294])
      }
      segment(a,-n*.352,n*.352,-1.235,2,cream,'合计')
      result(a,p+' + '+(2*n-p)+' = '+2*n)
    }}
  }),
  adjust('全称命题的反例数 · 全部达到下限吗',['下限',1,7,4],['范围','筛选','反例'],n=>({steps:['范围是一到六的所有整数。','分别检验它们是否都不小于'+n+'。','一共有'+(n-1)+'个反例，'+(n===1?'这个全称命题为真。':'有一个反例就足以否定。')],demo:a=>quantifier(a,n,true)})),
  adjust('存在量词 · 范围内能否找到给定平方',['目标值',0,16,8],['范围','比对','结论'],n=>({steps:['只在零到四的整数中找。','把五个平方值分别与'+n+'比较。',Number.isInteger(Math.sqrt(n))?'找到了，取'+Math.sqrt(n)+'就足够。':'全部试完都没有，这个范围内不存在这样的整数。'],demo:a=>quantifier(a,n,false)})),
  ['论域改变 · 三倍等于二有解吗','整数 先沿整数刻度找，零和一都不能使三倍等于二。','有理数 把零到一这段三等分，选第二个分点。','验证 把这一段连续摆三次，恰好覆盖两个单位。',a=>{
    const x=axis(a,-1,3,-.789)
    for(const j of range(4))a.ball(x(j/3),.49,.11,.103,gold,1,'三等分点')
    for(const j of range(3))segment(a,x(j*2/3),x((j+1)*2/3),1.559,2,j%2?sky:green,'三分之二')
    result(a,'3x = 2   在 Z 中无解，在 Q 中有解')
  }],
  ['否定全称命题 · 保留原来的范围','原话 对所有实数，平方都大于零。','寻找 抛物线最低点落在原点，零满足平方不大于零。','否定 正确的否定是存在一个实数，平方小于等于零。',a=>{
    const g=plot(a,[-2,2,-1,4])
    g.curve(x=>x*x,-2,2)
    g.trace(x=>x*x,-1.93,0)
    a.ring(g.X(0),g.Y(0),.34,.313,red,2,'反例是零')
    result(a,'∃ x ∈ R，x² ≤ 0')
  }],
  ['否定存在命题 · 要检查所有输入','原话 存在一个实数，平方加一等于零。','下界 任何实数平方都不小于零，图象整体再向上移一格。','否定 因此对所有实数，平方加一都不等于零。',a=>{
    const g=plot(a,[-2,2,-1,5])
    g.curve(x=>x*x,-2,2,0,navy)
    g.curve(x=>x*x+1,-2,2,1,green)
    g.trace(x=>x*x+1,-2,2,1)
    a.rod(g.point(0,0),g.point(0,1),.078,gold,2,'最小间距一')
    g.mark(0,1,2)
    result(a,'∀ x ∈ R，x² + 1 ≠ 0')
  }],
  ['多变量全称命题 · 有一个直角三角形就够吗','原话 所有直角三角形两条直角边都相等。','构造 先摆一个等腰直角三角形，再拉长其中一条直角边。','反例 直角没有消失，边长已经不等，所以只要存在这样一例就能否定。',a=>{
    a.rod([-2.411,-1.291,0],[-2.411,1.789,0],.071,sky,0,'固定边')
    a.path([[-2.411,-.943],[-2.063,-.943],[-2.063,-1.291]],cream,0,.043,'直角')
    for(const j of range(2)){
      const x=.669+j*2.012
      a.path([[-2.411,1.789],[x,-1.291],[-2.411,-1.291]],j?gold:sky,j,.047,'两条边')
    }
    a.move(a.ball(.669,-1.291,.14,.147,red,1,'移到另一个顶点'),1,[2.681,-1.291,.14])
    segment(a,.669,2.681,-1.746,2,red,'长出来的部分')
    result(a,'直角三角形不一定等腰')
  }],
  adjust('充分条件 · 从较窄的范围能推出什么',['第一个下界',0,4,3],['前件','后件','推出'],n=>({steps:['前件要求未知数大于'+n+'。','后件只要求大于零。',n?'前件范围更窄，前件充分但不必要。':'范围完全一样，前件充分且必要。'],demo:a=>implication(a,n,false)})),
  adjust('必要条件 · 交换前后再检验',['第二个下界',0,4,2],['前件','后件','反向'],n=>({steps:['第一个条件是大于零。','第二个条件是大于'+n+'。',n?'满足第二个就一定满足第一个，第一个必要但不充分。':'要检查两个方向，这里都成立，所以是充要条件。'],demo:a=>implication(a,n,true)})),
  adjust('取相反数能保证平方相等吗',['正数的值',1,5,3],['原数','相反数','平方'],n=>({steps:['取正数'+n+'。','再取它的相反数负'+n+'，两点到原点的距离相同。','平方后两者都是'+n*n+'，互为相反数是平方相等的充分条件。'],demo:a=>conjugates(a,n,false)})),
  adjust('平方相等能否推出互为相反数',['共同取值',1,5,2],['构造','同号','反例'],n=>({steps:['令两个数都等于'+n+'。','它们的平方同为'+n*n+'。','两个数相同且非零，并不互为相反数，反向推理不成立。'],demo:a=>conjugates(a,n,true)})),
  adjust('矩形的必要条件 · 等长的对角线够吗',['上底长度档位',1,5,3],['作图','比较','反例'],n=>({steps:['把等腰梯形的上底调到第'+n+'档，始终比下底短。','两条对角线左右对称，长度相等。','底角不是直角，所以对角线相等是矩形的必要条件，却不能单独判定矩形。'],demo:a=>diagonal(a,n)})),
  ['充要条件要走两趟 · 距离和绝对值','正向 到原点的距离是三，点只能在负三或三。','反向 分别从两个位置走回原点，路程都等于三。','合并 两边都能推出，绝对值等于三与取这两个数之一互为充要条件。',a=>{
    const x=axis(a,-4,4,-.981)
    for(const d of [-1,1]){
      a.ball(x(3*d),.784,0,.152,sky,0,'离原点三格')
      a.move(a.ball(x(3*d),.784,.27,.149,gold,1,'回到原点'),1,[x(0),.784,.27],.353)
      segment(a,x(0),x(3*d),-.091,2,d<0?green:sky,'三格')
    }
    result(a,'|x| = 3 ⇔ x ∈ {−3,3}')
  }],
]
