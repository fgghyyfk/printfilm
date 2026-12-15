import type { Entry } from './books.ts'
import { adjust,axis,result,signed,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { bead } from './setLabB.ts'
import { sky,gold,green,red,range,cream } from './stage.ts'

const say=(v:number)=>String(v).replace('-','负')
function integer(square:boolean,all:boolean):Entry{
  const f=(x:number)=>square?x*x-1:5*x-1
  return adjust((all?'每个整数都':'存在整数')+(square?'使平方减一为零吗':'使五倍减一为整数吗'),['试代整数',-3,3,all?0:1],['限制在整数','计算','看量词'],n=>({
    steps:[(all?'必须对每个整数都成立，找一个反例就能推翻。':'只需找到一个符合条件的整数。'),'代入'+say(n)+'，'+(square?'平方减一':'五倍减一')+'得到'+say(f(n))+'。',
      square?(all?'零代入后得到负一，全称命题为假。':'一或负一都能使等式成立，存在命题为真。'):(all?'整数乘五再减一仍是整数，所以对每个整数都成立。':'取零得到负1，确实是整数。存在命题为真。')],
    demo:a=>{
      for(const i of range(7)){
        const v=i-3,x=v*1.18,ok=!square||!f(v)
        bead(a,x,1.56,signed(v),0,n===v?gold:sky)
        const b=bead(a,x,1.56,signed(f(v)),1,ok?green:red)
        a.move(b,1,[x,-.61,.18])
        if(all||v===(square?1:0))a.ring(x,-.61,0,.446,ok?green:red,2,ok?'符合条件':'反例')
      }
      result(a,(all?'∀':'∃')+' x ∈ Z，'+(square?'x² − 1 = 0':'5x − 1 ∈ Z')+(all&&square?'   假':'   真'))
    }
  }))
}
export const quantifierReviewB:Entry[]=[
  adjust('每个实数的平方能落到横轴下方吗',['代入实数的整数样本',-3,3,-2],['选择样本','看平方','说明任意性'],n=>({
    steps:['先取'+say(n)+'。','平方得到'+n*n+'。曲线在零处接触横轴。','正数和负数的平方都为正，零的平方为零，所以任意实数的平方都非负。'],
    demo:a=>{
      const p=plot(a,[-3,3,-2,10])
      p.mark(n,0,0)
      p.curve(x=>x*x,-3,3,1,sky)
      p.trace(x=>x*x,-3,n,1)
      a.ring(p.X(0),p.Y(0),.14,.219,green,2,'全局最低点')
      result(a,'∀ x ∈ R，x² ≥ 0')
    }
  })),
  adjust('怎样证明有理数中存在三倍等于二的数',['三等分后取几份',1,3,2],['试一个分数','放三段','找见证'],n=>({
    steps:['把单位线段三等分，取其中'+n+'份。','三个这样的分数相加，正好得到'+n+'。','取三分之二，三倍就是二。有了一个有理数例子，存在命题就成立。'],
    demo:a=>{
      const X=axis(a,0,3,-.81)
      for(const i of range(3))segment(a,X(n*i/3),X(n*(i+1)/3),.45,i?1:0,[sky,gold,green][i],'一份')
      a.rod([X(2),-.73,0],[X(2),1.47,0],.037,cream,2,'目标二')
      a.move(a.ring(X(n),1.42,.09,.19,n===2?green:red,2,'核对总长'),2,[X(n),.45,.09])
      result(a,'∃ x ∈ Q，3x − 2 = 0')
    }
  })),
  adjust('有理数写成分数时分母能取零吗',['以三为分母的分子',-4,4,-2],['分成三份','带上符号','回到定义'],n=>({
    steps:['把每个单位三等分。','取'+Math.abs(n)+'份，'+(n<0?'向左量。':n?'向右量。':'留在原点。'),'所有有理数都能表示成两个整数的比，分母必须非零。这里分母是三。'],
    demo:a=>{
      const X=axis(a,-2,2,-.63)
      for(const i of range(13))a.rod([X(i/3-2),-.61,0],[X(i/3-2),-.34,0],.029,cream,0,'三分之一')
      a.move(a.ball(0,.42,.16,.19,gold,1,'指定分数'),1,[X(n/3),.42,.16],.92)
      a.ring(X(n/3),.42,.12,.339,green,2,'有理数')
      result(a,signed(n)+'/3 ∈ Q')
    }
  })),
  adjust('自然数的最左端能到哪里',['显示到几',0,7,5],['定位零','依次加一','看全体'],n=>({
    steps:['从零开始，零属于自然数集。','依次加一到'+n+'，每次都向右走。','再继续加一也不会走到零的左边。所有自然数都大于或等于零。'],
    demo:a=>{
      const X=axis(a,-2,7,-.59)
      a.ball(X(0),.26,.17,.19,sky,0,'零')
      for(const v of range(n))a.ball(X(v+1),.26,.17,.18,sky,1,'自然数')
      a.move(a.ring(X(0),.26,.1,.35,gold,1,'当前数'),1,[X(n),.26,.1],.71)
      a.rod([X(0),-.55,0],[X(0),1.73,0],.047,green,2,'最小自然数')
      result(a,'∀ x ∈ N，x ≥ 0')
    }
  })),
  adjust('负的平方放进根号里有没有实数例子',['试代数',-3,3,0],['先算平方','再取相反数','找可开方的值'],n=>({
    steps:['取'+say(n)+'，平方为'+n*n+'。','在平方前面添负号，得到'+say(-n*n)+'。实数开平方要求被开方数非负。','只有零合适，零的平方还是零，所以确实存在解。'],
    demo:a=>{
      const p=plot(a,[-3,3,-10,2])
      p.curve(x=>-x*x,-3,3)
      p.trace(x=>-x*x,-3,n,1,gold)
      a.ring(p.X(0),p.Y(0),.13,.209,green,2,'唯一解')
      result(a,'−x² ≥ 0   ⇔   x = 0')
    }
  })),
  adjust('平方为二的实数有几个',['右边的常数',-1,3,2],['画平方曲线','移动水平线','数交点'],n=>({
    steps:['平方值关于零左右对称。','水平线高度为'+say(n)+'。',n>0?'有两个不同实根，分别是正负根号'+n+'。':n?'平方不能为负，没有实根。':'只有零这一个实根。'],
    demo:a=>{
      const p=plot(a,[-2,2,-1.6,4])
      p.curve(x=>x*x,-2,2)
      p.curve(()=>n,-2,2,1,gold)
      if(n>=0)for(const x of new Set([-Math.sqrt(n),Math.sqrt(n)]))a.move(a.ball(p.X(0),p.Y(n),.16,.13,green,2,'实根'),2,[p.X(x),p.Y(n),.16],.48)
      else a.ring(p.X(0),p.Y(0),.14,.24,red,2,'最低点高于水平线')
      result(a,'x² = '+signed(n)+'    '+(n<0?0:n?2:1)+' 个实根')
    }
  })),
  adjust('每个直角三角形指的是哪些对象',['一条直角边长度',1,5,3],['选直角三角形','平方再相加','看量词范围'],n=>({
    steps:['两条直角边长是'+n+'和四。','两条直角边的平方和为'+(n*n+16)+'，等于斜边的平方。','勾股定理说的是每个直角三角形。这是全称命题，不能把范围扩大到任意三角形。'],
    demo:a=>{
      const x=-3.72,y=-1.32,u=n*.69,v=2.76
      a.path([[x,y],[x+u,y],[x,y+v],[x,y]],sky,0,.057,'直角三角形')
      a.path([[x,y+.29],[x+.29,y+.29],[x+.29,y]],cream,0,.033,'直角')
      for(const [i,len] of [n,4].entries())for(const j of range(len*len)){
        const b=a.box(1.04+1.96*i+(j%len)*.31,1.72-Math.floor(j/len)*.31,0,.28,.28,.23,i?gold:sky,1,'一格')
        const k=i?n*n+j:j
        a.move(b,2,[.33+(k%9)*.416,-.41-Math.floor(k/9)*.308,.11],.31)
      }
      result(a,'c² = '+n+'² + 4² = '+(n*n+16))
    }
  })),
  integer(true,true),integer(false,true),integer(true,false),integer(false,false),
  adjust('平方加一的最小值能保证恒正吗',['试代实数',-3,3,0],['从平方出发','整体上移','看下界'],n=>({
    steps:['代入'+say(n)+'，平方是'+n*n+'。','再加一得到'+(n*n+1)+'。','任意实数的平方非负，加一后至少是一，所以恒大于零。'],
    demo:a=>{
      const p=plot(a,[-3,3,-1,11])
      p.curve(x=>x*x,-3,3)
      p.curve(x=>x*x+1,-3,3,1,gold)
      a.move(a.ball(p.X(n),p.Y(n*n),.18,.117,gold,0,'函数值'),1,[p.X(n),p.Y(n*n+1),.18])
      p.curve(()=>1,-3,3,2,green)
      result(a,'x² + 1 ≥ 1 > 0')
    }
  })),
  adjust('所有自然数的算术平方根都至少是一吗',['检查自然数',0,6,0],['定范围','与一比较','反例'],n=>({
    steps:['自然数包括零。现在检查'+n+'。','它的算术平方根'+(n===0?'小于':n===1?'等于':'大于')+'一。','零的算术平方根是零，小于一。这一个反例就足以说明原命题为假。'],
    demo:a=>{
      const p=plot(a,[0,7,-.46,3])
      for(const i of range(7))p.mark(i,Math.sqrt(i),0,sky)
      p.curve(()=>1,0,7,1,gold)
      a.ring(p.X(n),p.Y(Math.sqrt(n)),.12,.17,gold,1,'选中值')
      a.move(a.ring(p.X(n),p.Y(Math.sqrt(n)),.12,.27,red,2,'反例零'),2,[p.X(0),p.Y(0),.12])
      result(a,'√0 = 0 < 1')
    }
  })),
  adjust('能找到立方小于一的整数吗',['试代整数',-2,2,-1],['试一个数','计算立方','存在性'],n=>({
    steps:['在整数中取'+say(n)+'。','它的立方是'+say(n**3)+'，'+(n<1?'小于一。':'不小于一。'),'例如取负1，立方还是负1，存在命题为真。'],
    demo:a=>{
      const p=plot(a,[-2,2,-8,8])
      p.curve(x=>x**3,-2,2)
      p.trace(x=>x**3,-2,n,1)
      p.curve(()=>1,-2,2,1,gold)
      a.ring(p.X(-1),p.Y(-1),.16,.18,green,2,'取负一')
      result(a,'(−1)³ = −1 < 1')
    }
  })),
  adjust('为什么有理数的平方不可能等于三',['检查整数除以三的余数样本',1,6,3],['看平方余数','假设存在最简分数','推出矛盾'],n=>({
    steps:['取整数'+n+'，平方除以三余'+n*n%3+'。整数除以三余零、一或二，平方依次余零、一、一。','假设最简分数的平方是三。分子的平方就是分母平方的三倍，所以分子是三的倍数。','把分子写成三的倍数代回，分母平方也是三的倍数，分母也能被三整除。与最简矛盾。'],
    demo:a=>{
      for(const i of range(3)){
        const x=(i-1)*2.76
        bead(a,x,1.75,String(i),0,n%3===i?gold:sky,'整数的余数')
        a.move(bead(a,x,1.75,String(i*i%3),0,green,'平方的余数'),0,[x,.57,.19])
      }
      for(const d of [-1,1])for(const i of range(3))a.box(1.73*d+(i-1)*.62,-.88,0,.56,.69,.41,d<0?sky:gold,d<0?1:2,'能分成三份')
      a.ring((n%3-1)*2.76,1.75,.13,.4,gold,1,'样本 '+n)
      for(const i of range(n))a.ball((i-(n-1)/2)*.54,-1.54,.12,.16,red,2,'样本的单位数')
      result(a,'p² = 3q²  ⇒  p = 3k  ⇒  q² = 3k²')
    }
  })),
  adjust('平方差公式里两个字母都能任取吗',['第一个数',-4,5,4],['固定一个样本','分别计算','展开说明'],n=>({
    steps:['先取第一个数为'+say(n)+'，第二个数为二。','平方差为'+say(n*n-4)+'。和乘差也等于'+say((n+2)*(n-2))+'。','一般地，展开乘积，中间两项互为相反数，所以任意两个实数都满足公式。'],
    demo:a=>{
      const X=axis(a,-6,24,-1.16,5)
      const v=n*n-4
      for(const i of [0,1]){
        const y=1.51-1.09*i
        if(v)segment(a,X(0),X(v),y,i,i?gold:sky,i?'和乘差':'平方差')
        a.move(a.ball(X(i?n+2:n*n),y,.12,.145,i?gold:sky,i,'计算结果'),i,[X(v),y,.12],.24)
      }
      a.rod([X(v),.42,0],[X(v),1.51,0],.033,green,2,'两值相同')
      result(a,'(a + b)(a − b) = a² − b²')
    }
  })),
  adjust('对每个横坐标都能找到对应的纵坐标吗',['横坐标',-3,3,-1],['任选横坐标','按规则加一','说明顺序'],n=>({
    steps:['先任取横坐标，例如'+say(n)+'。','给它加一得到纵坐标'+say(n+1)+'，这对数对应直线上的一个点。','每给一个实数，都能找到对应的纵坐标。纵坐标随横坐标变化，没有一个固定值通用。'],
    demo:a=>{
      const p=plot(a,[-4,4,-3,5])
      p.mark(n,0,0)
      p.curve(t=>t+1,-4,4,1)
      a.move(a.ball(p.X(n),p.Y(0),.15,.112,gold,1,'按规则加一'),1,[p.X(n),p.Y(n+1),.15])
      p.trace(t=>t+1,-4,4,2,green)
      result(a,'∀ x ∈ R，∃ y ∈ R，y = x + 1')
    }
  }))
]
