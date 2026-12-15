import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { bead } from './setLabB.ts'

function compare(a:Stage,n:number,union:boolean){
  const A=[1,2,3],B=[1,2,n===1?4:3]
  if(n===3)B.push(4)
  const merged=union?[...new Set([...A,...B])]:A.filter(x=>B.includes(x))
  const X=(v:number)=>1.22*v-3.04
  for(const [j,set] of [A,B].entries()){
    const y=1.8-j*1.1
    a.label(j?'B':'A',[-3.52,y],0,.43)
    for(const v of set)bead(a,X(v),y,String(v),0,j?gold:sky)
  }
  a.label(union?'A ∪ B':'A ∩ B',[-3.54,-.86],1,.35)
  for(const v of merged)a.move(bead(a,X(v),A.includes(v)?1.8:.7,String(v),1,green),1,[X(v),-.86])
  if(!union)for(const v of merged)a.move(a.ball(X(v),.7,.52,.109,gold,1,'乙也含有 '+v),1,[X(v),-.86,.48],.12)
  for(const v of new Set([...A,...merged])){
    const match=A.includes(v)===merged.includes(v)
    a.rod([X(v)-.42,1.81,0],[X(v)-.42,-.86,0],.029,match?green:red,2,match?'两行都有':'只在一行出现')
    if(!match)a.ring(X(v),A.includes(v)?1.8:-.86,.31,.401,red,2,'反例')
  }
  result(a,union?(n===2?'A = A ∪ B':'A ⊊ A ∪ B'):(n===1?'A ∩ B ⊊ A':'A ∩ B = A'))
}
function candidates(a:Stage,n:number,dedup:boolean){
  const x=(v:number)=>1.34*v-3.35
  const A=[1,3,n*n],B=[1,n+2]
  for(const [i,s] of [A,B].entries()){
    const y=1.35-i*2.25
    a.label(i?'B':'A',[-3.69,y],0,.47)
    for(const [j,v] of s.entries()){
      const repeat=s.indexOf(v)<j,c=repeat?red:i?gold:sky
      a.move(bead(a,-1.5+1.53*j,y,String(v),0,c),1,[x(v),y+(repeat&&!dedup?(i?.77:-.77):0)],.25)
    }
  }
  for(const v of new Set(B)){
    if(A.includes(v))a.rod([x(v),-.46,0],[x(v),.92,0],.05,green,2,'集合甲包含 '+v)
    else a.ring(x(v),-.9,.35,.45,red,2,'集合甲缺少 '+v)
  }
  if(dedup)for(const [j,v] of [...new Set(A)].entries())a.box(2.87+j*.35,-.48,.1,.26,.3*v,.25,green,2,'并集成员 '+v)
  result(a,dedup?'A ∪ B = A':'a = '+n+'    '+(n===2?'每组内互异':'组内有重复'))
}
export const closingSetsA:Entry[]=[
  adjust('平方方程写成集合 · 负根能漏掉吗',['目标数的算术平方根',0,4,3],['条件','交点','列举'],n=>({
    steps:['平方等于'+n*n+'，把它看作抛物线与水平线的交点问题。','水平线在高度'+n*n+'。'+(n?'两个交点关于纵轴对称。':'两个位置在原点重合。'),n?'横坐标为'+(-n)+'和'+n+'，列举时两个元素都要写。':'根集里只有零，重根只写一次。'],
    demo:a=>{
      const g=plot(a,[-4.5,4.5,-1,19])
      g.curve(x=>x*x,-4.3,4.3);g.curve(()=>n*n,-4.5,4.5,1,gold)
      for(const x of new Set([-n,n])){
        a.move(a.ball(g.X(x),g.Y(n*n),.16,.135,green,1,'解'),1,[g.X(x),g.Y(0)],.33)
        a.ring(g.X(x),g.Y(0),.18,.185,cream,2,'横坐标 '+x)
      }
      result(a,n?'{−'+n+', '+n+'}':'{0}')
    }
  })),
  adjust('两个端点都有等号 · 自然数逐个列出',['右端点',1,5,2],['范围','筛选','列举'],n=>({
    steps:['在自然数中找不小于一又不超过'+n+'的数。','两端都能取，零被下界排除。线段里的非整数也要去掉。','保留'+range(n).map(i=>i+1).join('、')+'，一共'+n+'个元素。'],
    demo:a=>{
      const X=axis(a,0,6,-.54)
      segment(a,X(1),X(n),.21,1,sky,'闭区间')
      for(const j of [1,n])a.ball(X(j),.21,.15,.113,gold,1,'包含端点')
      for(let j=1;j<=n;j++)a.move(bead(a,X(j),.21,String(j),2,green),2,[X(j),1.35])
      result(a,'B = {'+range(n).map(i=>i+1).join(', ')+'}')
    }
  })),
  adjust('零因子与根集 · 两个因子会给同一个数吗',['第二个根',-2,3,2],['分解','取零','合并'],n=>({
    steps:['把二次式分成两个一次因子的积。第一个因子在一处为零，第二个在'+n+'处为零。','积为零等价于至少有一个因子为零，所以根集是两个单元素集合的并。',n===1?'两个集合相同，并集只有一个元素一。':'两个根不同，把一与'+n+'各写一次。'],
    demo:a=>{
      const g=plot(a,[-3,4,-7,9])
      g.curve(x=>x-1,-3,4,0,sky);g.curve(x=>x-n,-3,4,0,gold)
      const f=(x:number)=>(x-1)*(x-n),d=Math.sqrt(8+(1-n)**2/4)
      g.curve(f,Math.max(-3,(1+n)/2-d),Math.min(4,(1+n)/2+d),1,green)
      for(const [i,v] of [1,n].entries()){
        a.move(a.ball(g.X(v),g.Y(0),.12,.108,cream,1,'根 '+v),1,[g.X(v),g.Y(0)],.43)
        a.ring(g.X(v),g.Y(0),.17,.15+i*.071,i?gold:sky,2,'因子为零')
      }
      result(a,n===1?'C = {1}':'C = {1, '+n+'}')
    }
  })),
  adjust('垂直平分线的逆命题 · 到两点等距的所有点',['横坐标',-3,3,0],['移动','平方差','轨迹'],n=>({
    steps:['两定点在横轴的负三和三。让动点的横坐标取'+n+'，高度可任意改变。','到左端和右端的距离平方相减，纵坐标项抵消，结果是十二倍横坐标，即'+12*n+'。'+(n<0?'左端更近。':n?'右端更近。':'两端等距。'),'当且仅当横坐标为零时两距离相等。点集是整条垂直平分线。'],
    demo:a=>{
      const v=.88*n,P=[v,1.46,0]
      a.rod([-2.64,-.96,0],[2.64,-.96,0],.044,cream,0,'线段')
      a.move(a.ball(v,-1.54,.14,.112,gold,0,'动点'),0,P)
      for(const k of [-1,1])a.rod([2.64*k,-.96,0],P,.05,k<0?sky:green,1,'距离')
      a.rod([0,-1.64,.1],[0,2.07,.1],.046,gold,2,'垂直平分线')
      result(a,'PA² − PB² = 12x = '+12*n)
    }
  })),
  adjust('到定点距离固定 · 圆内的点也在集合里吗',['距离，厘米',1,4,3],['半径','旋转','边界'],n=>({
    steps:['固定中心，取长度为'+n+'厘米的线段。','绕中心转动一周，另一端到中心的距离始终不变。','要求距离恰好等于'+n+'厘米，集合只包含圆周上的点。圆内点距离更小。'],
    demo:a=>{
      const len=.45*n
      const g=a.group(0,.13,.08,0,'半径')
      g.add(a.rod([0,0,0],[len,0,0],.041,sky),a.ball(len,0,0,.107,gold))
      a.animate(1,t=>g.rotation.z=2*pi*t)
      a.ring(0,.13,0,len,green,1,'距离恒定')
      a.ball(-len*.4,.13,.1,.08,red,2,'内部不满足等号')
      result(a,'PO = '+n+' cm')
    }
  })),
  adjust('并集条件何时也必要 · 检查乙是否带来新成员',['乙集合编号',1,3,1],['并集','新成员','条件'],n=>({
    steps:['甲含一、二、三。并入第'+n+'组，甲的成员没有减少。','只要属于甲就属于并集。'+(n===2?'乙没有带来新成员。':'四在并集里，却不在甲中。'),n===2?'并集等于甲，这时属于甲是属于并集的充要条件。':'属于甲是属于并集的充分不必要条件。'],
    demo:a=>compare(a,n,true)
  })),
  adjust('交集条件何时也充分 · 查找被筛走的成员',['乙集合编号',1,3,2],['交集','缺项','判断'],n=>({
    steps:['甲含一、二、三。取第'+n+'组作乙，共同的成员一定在甲中。',n===1?'三在甲中却被交集筛掉了。':'甲的每个成员都在乙中，因此交集仍为甲。',n===1?'属于甲是属于交集的必要不充分条件。':'此时属于甲也是充分条件，不能说它是必要不充分条件。'],
    demo:a=>compare(a,n,false)
  })),
  adjust('严格大于同乘平方 · 找到充分性失败的那一点',['参与平方的数',-3,3,0],['原数','同乘','结论'],n=>({
    steps:['三严格大于二。两边都乘'+n+'的平方。','两个乘积为'+3*n*n+'和'+2*n*n+'。'+(n?'顺序保持。':'同时变成零，严格不等式失效。'),'没有排除零，原数较大就不足以保证同乘平方后仍严格较大。'],
    demo:a=>{
      for(const [j,k] of [3,2].entries()){
        const y=1.35-j*1.53,c=j?sky:gold
        a.box(-3.46,y,0,.3*k,.38,.25,c,0,'原数 '+k)
        const bar=a.box(-2.42,y,.02,.23*k,.39,.24,c,1,'积 '+k*n*n)
        a.animate(1,t=>{const v=1+t*(n*n-1);bar.scale.x=v;bar.position.x=-2.42+.115*k*v})
        a.move(a.ball(-3.46,y,.19,.108,c,1,'缩放后的位置'),1,[-2.42+.23*k*n*n,y,.19],.22)
        a.ring(-2.42+.23*k*n*n,y,.23,.153,n?green:red,2,'终点')
      }
      const X=axis(a,-3,3,-1.02)
      a.ball(X(n),-1.02,.18,.122,gold,0,'公共因数 '+n)
      result(a,'3c² = '+3*n*n+'    2c² = '+2*n*n)
    }
  })),
  adjust('并集不变的参数 · 先约定每组元素互异',['候选编号',1,3,3],['包含','候选','筛选'],k=>{
    const n=[-1,1,2][k-1]
    return {steps:['要求甲的三个列项互异，乙的两个列项互异。要使并集不变，参数加二应当等于一、三或参数平方。','解这三种情况得到负一、一、二。代入'+n+'，平方为'+n*n+'，加二为'+(n+2)+'。',n===2?'甲含一、三、四，乙含一和四，满足要求。':'甲中一重复，违反三个列项互异的要求。'],demo:a=>candidates(a,n,false)}
  }),
  adjust('改变列写约定 · 重复列出同一元素会怎样',['候选编号',1,3,1],['改变约定','去重','比较'],k=>{
    const n=[-1,1,2][k-1]
    return {steps:['另作探究。若允许集合式重复列出同一元素，集合只保留每个不同的值一次。','取参数'+n+'，甲列出一、三、'+n*n+'，去重后有'+(n===2?3:2)+'个不同元素。','按这个约定，负一、一和二都满足包含关系。与要求三项互异时的结论要分开。'],demo:a=>candidates(a,n,true)}
  })
]
