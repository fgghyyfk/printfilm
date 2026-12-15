import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

type Sign='<'|'≤'|'≥'|'>'
type Rule=[string,string,string,number,number,number,Sign,string,string,number]
// 系数同时用于求边界、画图和试代，实根重合时只标一次。
export function quadraticCheck([title,formula,how,p,q,r,op,answer,why,sample]:Rule):Entry{
  const h=-q/(2*p),f=(x:number)=>p*x*x+q*x+r,D=q*q-4*p*r
  const d=Math.sqrt(Math.max(0,D))/(2*Math.abs(p))
  const roots=D<0?[]:D===0?[h]:[h-d,h+d]
  const lo=Math.floor(Math.min(h-d-1,0)),hi=Math.ceil(Math.max(h+d+1,0))
  const fits=(v:number)=>op==='<'?v<0:op==='≤'?v<=0:op==='>'?v>0:v>=0
  const L=lo-.42,R=hi+.42,H=[f(h),f(L),f(R),0]
  return adjust(title,['试代的整数',lo,hi,sample],['变形','试代','范围'],n=>({
    steps:[how,'试代'+n+'，原式左边为'+roundTrig(f(n))+'，'+(fits(f(n))?'符合。':'不符合。')+'黄色点沿曲线走到试代位置。',why],
    demo:a=>{
      const g=plot(a,[L,R,Math.min(...H)-1,Math.max(...H)+1])
      g.curve(f,L,R,0,sky,formula)
      a.label(formula+' '+op+' 0',[2.59,2.12],0,.335)
      g.trace(f,L,n)
      for(const v of roots)g.mark(v,0,1,cream,op==='<'||op==='>')
      const ends=[L,...roots,R]
      const y=-1.49
      a.rod([g.X(L),y,0],[g.X(R),y,0],.019,cream,2,'解集投影到横轴')
      for(const [i,u] of ends.slice(1).entries()){
        const l=ends[i]
        if(fits(f((u+l)/2))){
          g.curve(f,l,u,2,green,'符合不等式的曲线部分，端点另判')
          segment(a,g.X(l),g.X(u),y,2,green,'符合条件')
        }
      }
      for(const v of roots){
        if(op==='<'||op==='>')a.ring(g.X(v),y,.18,.112,gold,2,'不包含 '+roundTrig(v),.031)
        else a.ball(g.X(v),y,.17,.105,gold,2,'包含 '+roundTrig(v))
      }
      if(D<=0&&!fits(f(h)))a.ring(g.X(h),g.Y(f(h)),.18,.178,red,2,'最低点仍不符合',.033)
      result(a,answer)
    }
  }))
}
function fractions(a:Stage,n:number,mode:number){
  const end=mode===0?-1:mode===1?2:3
  const x=axis(a,-3,5,-1.16)
  const f=(u:number)=>mode===0?u+1:mode===1?2-u:u*(3-u)
  const k=(u:number)=>mode===2?(u-1)**2:u-1
  for(const [i,fn] of [f,k].entries()){
    const y=1.54-i*.78
    const stops=i?[1]:mode===2?[0,3]:[end]
    const bounds=[-3,...stops,5]
    for(const [j,r] of bounds.slice(1).entries()){
      const l=bounds[j],pos=fn((l+r)/2)>0
      segment(a,x(l),x(r),y,i,pos?sky:red,(i?'分母':'分子')+(pos?'为正':'为负'))
    }
    for(const v of stops)a.ring(x(v),y,.14,.126,cream,i,'为零 '+v,.031)
  }
  a.move(a.ball(x(n),-1.16,.22,.12,gold,1,'输入 '+n),1,[x(n),1.53])
  for(const [l,r] of mode===0?[[-3,-1],[1,5]]:mode===1?[[1,2]]:[[0,1],[1,3]]){
    segment(a,x(l),x(r),-.25,2,green,'商为正的部分')
    for(const v of [l,r])if(v!==-3&&v!==5)a.ring(x(v),-.25,.16,.119,v===1?red:cream,2,v===1?'分母为零':'严格不等式',.034)
  }
  result(a,['(−∞, −1) ∪ (1, +∞)','(1, 2)','(0, 1) ∪ (1, 3)'][mode])
}
export const quadraticSignsB:Entry[]=[
  quadraticCheck(['乘积小于零 · 一个因式就是横坐标','x(x−3)','分界是零和三。两因式异号要求横坐标为正，且减三后为负。',1,-3,0,'<','0 < x < 3','只有零和三之间符合。严格小于，两个零点都不取。',1]),
  quadraticCheck(['一减平方 · 负首项让开口向下','(x+1)(1−x)','两个括号相乘得到一减平方。要它非负，平方不能超过一。',-1,0,1,'≥','−1 ≤ x ≤ 1','负一与一之间图象在横轴上方，两端也能取到。',-1]),
  quadraticCheck(['积为负七又相差八 · 一正一负的根','x²+6x−7','拆成横坐标加七和横坐标减一的乘积。根是负七和一。',1,6,-7,'≤','−7 ≤ x ≤ 1','开口向上，保留横轴下方及与横轴相交的部分，得到闭区间。',-3]),
  quadraticCheck(['触碰横轴一次 · 严格小于零还有解吗','x²−8x+16','四的两倍是八，平方是十六。原式正好是横坐标减四的平方。',1,-8,16,'<','S = ∅','最小值零也不满足严格小于零，所以解集为空集。',4]),
  quadraticCheck(['中心在负一 · 距离小于根号六','x²+2x−5','加一的平方再减六，要求平方小于六。中心是负一。',1,2,-5,'<','(−1 − √6, −1 + √6)','距离小于根号六，取中心两边各根号六所围成的开区间。',1]),
  quadraticCheck(['中心在二 · 距离至少根号六','x²−4x−2','横坐标减二的平方再减六，要大于或等于零。',1,-4,-2,'≥','x ≤ 2 − √6 或 x ≥ 2 + √6','到二的距离至少为根号六，取两侧射线，保留边界。',2]),
  quadraticCheck(['平方加一 · 允许等号就能取到吗','x²+6x+10','前两项补九配成横坐标加三的平方，还剩一。',1,6,10,'≤','S = ∅','最低点也在横轴上方，要求非正时解集为空。',-3]),
  quadraticCheck(['同一个完全平方 · 换成小于等于','x²−8x+16','横坐标减四的平方不可能为负。这次检查是否允许等于零。',1,-8,16,'≤','S = {4}','等号允许。只有平方为零时符合，因此只剩四。',4]),
  quadraticCheck(['负的二次项 · 乘负一再配方','−x²+8x−1','原式不大于零，两侧乘负一后方向反转，得到横坐标减四的平方不小于十五。',-1,8,-1,'≤','x ≤ 4 − √15 或 x ≥ 4 + √15','距离至少为根号十五。取根外的两段，包含两根。',0]),
  quadraticCheck(['提出二后还多一 · 有没有负值','2x²−4x+3','写成两倍的横坐标减一的平方，再加一。',2,-4,3,'<','S = ∅','最小值为一，没有负值，所以严格小于零的解集为空。',1]),
  adjust('分式为正 · 两个空心点的原因相同吗',['试代整数',-3,5,1],['分界','同号','去端点'],n=>({
    steps:['分子为横坐标加一，分母为横坐标减一。负一使分子为零，一使分母为零。','蓝色是正，红色是负。输入'+n+'，'+(n===1?'没有定义。':n===-1?'商为零。':n===0?'两项异号。':'两项同号，商为正。'),'负一左侧与一右侧符合。零值不符合严格条件，分母为零则根本不能计算。'],
    demo:a=>fractions(a,n,0)
  })),
  adjust('倒数严格大于一 · 移项后再判两边符号',['试代横坐标的两倍',-4,8,3],['移项','同号','排除'],n=>({
    steps:['一除以横坐标减一的差，要大于一。减一并通分，分子为二减横坐标，分母为横坐标减一。','试'+n/2+'，'+(n===2?'分母为零。':n===3?'分子和分母都为正。':n===4?'分子为零。':'分子分母异号。')+'两者不可能同时为负。','分母为正要求大于一，分子为正要求小于二。两端都不取。'],
    demo:a=>fractions(a,n/2,1)
  })),
  adjust('一个闭区间与两条射线 · 交集有几段',['试代整数',-5,3,-2],['第一组','第二组','取交'],n=>({
    steps:['四减三倍横坐标再减平方，要求非负。第一组是负四到一的闭区间。','平方加两倍横坐标要为正，第二组取负二左边和零右边。','取'+n+'，'+(n>=-4&&n<=1&&(n< -2||n>0)?'同时满足。':'没有同时满足。')+'公共部分分两段。负四和一能取，负二与零不能取。'],
    demo:a=>{
      const x=axis(a,-5,3,-1.19)
      segment(a,x(-4),x(1),1.63,0,sky,'第一组')
      a.move(a.ball(x(n),-1.19,.24,.115,gold,1,'待判断的点'),1,[x(n),1.63])
      for(const [l,r] of [[-5,-2],[0,3]]){
        segment(a,x(l),x(r),.83,1,green,'第二组')
        segment(a,x(Math.max(l,-4)),x(Math.min(r,1)),-.12,2,gold,'两组重叠')
      }
      for(const u of [-2,0])a.ring(x(u),-.12,.17,.132,cream,2,'不含 '+u,.031)
      for(const u of [-4,1])a.ball(x(u),-.12,.17,.107,green,2,'包含 '+u)
      result(a,'[−4, −2) ∪ (0, 1]')
    }
  })),
  quadraticCheck(['乘正二再分解 · 半个平方项','0.5x²−4x+6','同乘二得到平方减八倍横坐标加十二。两根是二和六。',.5,-4,6,'<','2 < x < 6','两根之间的部分为负。乘正数不会改变零点和符号。',3]),
  quadraticCheck(['一次式的平方 · 半整数处恰取零','4x²−4x+1','两倍横坐标减一的平方在二分之一处等于零，别处严格为正。',4,-4,1,'≥','S = ℝ','因为允许等号，连最低点都符合，所有实数都是解。',1]),
  adjust('构造三个真子集 · 根向外推还是向内推',['两端向外移动的格数',1,3,1],['目标','收窄','构造'],n=>{
    const l=-1-n,r=3+n
    return {steps:['目标集合在负一左侧或三右侧。要构造更小的集合，可以把两条射线的起点向外推。','各推'+n+'格，得到小于'+l+'或大于'+r+'。每个新解都属于原集合，还有一部分原解被去掉了。','以这两个新端点为根，两因式乘积大于零，就得到需要的真子集。移动一、二、三格分别给出三个例子。'],demo:a=>{
      const x=axis(a,-5,7,-1.05,2)
      for(const [p,q,k] of [[-1,l,-5],[3,r,7]]){
        segment(a,x(p),x(k),1.66,0,sky,'原来的范围')
        a.move(a.ball(x(p),1.66,.14,.122,gold,1,'端点向外推'),1,[x(q),.34])
        segment(a,x(q),x(k),.34,2,green,'收窄的外侧射线')
        a.ring(x(q),.34,.18,.168,cream,2,'新端点不取',.037)
      }
      result(a,'(x + '+(-l)+')(x − '+r+') > 0')
    }}
  }),
  adjust('平方分母总是正的吗 · 从开区间挖去一点',['试代横坐标',-2,4,1],['禁点','化简','再筛'],n=>({
    steps:['分母是横坐标减一的平方。仅当输入不是一，才能同乘这个正数。','分子横坐标加一要大于这个平方。整理成横坐标乘三减横坐标的差大于零，暂得零到三之间。','试'+n+'，'+(n===1?'碰到禁点。':n===2?'符合。':'不在开区间。')+'舍去一以后，解集分成两个开区间。'],
    demo:a=>fractions(a,n,2)
  }))
]
