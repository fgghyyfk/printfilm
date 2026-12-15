import type { Entry } from './books.ts'
import { adjust,axis,signed,result,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,green,gold,cream,red,range,pi } from './stage.ts'

const say=(v:number)=>String(v).replace('-','负')
function sets(union:boolean):Entry{
  return adjust(union?'并集恰为乙能否反推甲包含于乙':'交集恰为甲是不是包含的充要条件',['甲从一取到几',1,5,union?4:2],['比较甲乙','检验等式','反推'],n=>({
    steps:['甲从一取到'+n+'，乙从一取到四。甲'+(n>4?'没有':'完全')+'包含于乙。',union?'若甲都在乙里，加进去不会使乙变大。':'若甲都在乙里，求交时甲的数不会丢失。',
      (union?'反过来，若合并后乙没变，甲就不含乙以外的元素。':'反过来，交集是甲，说明甲的元素都在乙里。')+'两者等价，是充要条件。'],
    demo:a=>{
      for(const i of range(5)){
        const x=(i-2)*1.59
        if(i<n)bead(a,x,1.61,String(i+1))
        if(i<4)bead(a,x,.33,String(i+1),1,gold)
        if((union||i<n)&&(i<4||union&&i<n))a.move(bead(a,x,union&&i<4?.33:1.61,String(i+1),2,green),2,[x,-1.08,.17])
      }
      if(n===5)a.ring(3.18,union?-1.08:1.61,.17,.428,red,2,'五不在乙中')
      result(a,union?'A ⊆ B  ⇔  A ∪ B = B':'A ⊆ B  ⇔  A ∩ B = A')
    }
  }))
}
function compare(strict:boolean):Entry{
  return adjust(strict?'怎样给大于找一个更强的条件':'怎样给大于找一个较弱的必要条件',['两数之差的两倍',-1,5,strict?1:0],['平移到零','比较两个范围','排除反向'],n=>({
    steps:['第一数比第二数的差是'+say(n/2)+'。要使第一数更大，差要大于零。',
      strict?'要求差大于一，就一定大于零。':'只要差大于零，它就一定大于或等于零。',
      strict?'差等于一时原要求成立，更强的要求却不成立。差大于一充分但不必要。':'差等于零时两数相等，较弱条件成立却不能推出严格大于。所以非负必要但不充分。'],
    demo:a=>{
      const X=axis(a,-1,3,-1.07)
      half(a,X(0),1.6,1,false,0,sky)
      half(a,X(strict?1:0),.39,1,!strict,1,gold)
      a.move(a.ball(X(n/2),1.6,.18,.134,cream,0,'两数的差'),1,[X(n/2),.39,.18])
      if(strict)interval(a,X(0),X(1),-.41,false,true,2,red)
      else a.ring(X(0),.39,.19,.217,red,2,'相等的情况')
      result(a,strict?'a − b > 1  ⇒  a > b':'a > b  ⇒  a ≥ b')
    }
  }))
}
function predicate(left:boolean):Entry{
  return adjust(left?'把负一代入两倍大于平方':'把五代入两倍大于平方',left?['负整数',-4,-1,-1]:['正整数',1,5,5],['求两倍','算平方','看真假'],n=>({
    steps:['取'+say(n)+'，两倍是'+say(2*n)+'。','平方是'+n*n+'。',n===1?'二确实大于一，命题为真。':'两倍没有严格超过平方，命题为假。'],
    demo:a=>{
      const X=axis(a,left?-10:0,left?20:25,-1.18,5)
      for(const [j,v] of [2*n,n*n].entries()){
        const y=1.51-j*1.13
        segment(a,X(0),X(v),y,j,j?gold:sky,j?'平方':'两倍')
        a.label(signed(v),[X(v),y+.39],j,.411)
      }
      a.move(a.ring(X(2*n),1.51,.12,.256,n===1?green:red,2,'比较大小'),2,[X(2*n),.38,.12])
      result(a,signed(2*n)+(n===1?' > ':n===2?' = ':' < ')+n*n)
    }
  }))
}
function primeList(all:boolean):Entry{
  const primes=[2,3,5,7,11,13]
  return adjust(all?'否定集合中存在非素数':'否定集合内每个元素都大于一',['选取第几个元素',1,6,all?6:1],['限定六个数','改变量词','逐项验证'],n=>({
    steps:['第'+n+'个数是'+primes[n-1]+'。范围只有这六个数。',all?'把存在非素数改成所有成员都是素数。':'把每个都大于一改为存在一个小于或等于一。',
      all?'六个数的正因数都只有一和自身，否定命题为真。':'最小的数已经是二，没有一个不超过一。否定命题为假。'],
    demo:a=>{
      for(const [i,v] of primes.entries()){
        const x=(i-2.5)*1.31
        bead(a,x,1.42,String(v),0,n===i+1?gold:sky)
        if(all){
          for(const d of [-1,1])a.move(bead(a,x,1.42,d<0?'1':String(v),1,green),1,[x,.16+d*.51,.17])
          a.box(x,-1.08,0,.84,.154,.32,green,2,'两个正因数')
        }else{
          const h=v*.15
          a.box(x,-1.31+h/2,0,.61,h,.39,sky,1,'大小 '+v)
          if(!i)a.ring(x,-1.01,.14,.411,gold,2,'最小值二')
        }
      }
      if(!all)segment(a,-3.99,3.99,-1.16,2,red,'上界一')
      result(a,all?'∀ x ∈ M，x 是素数    真':'∃ x ∈ M，x ≤ 1    假')
    }
  }))
}
export const logicExercisesAB:Entry[]=[
  adjust('并入甲后乙没变就能断言甲为空吗',['从乙选入甲的个数',0,4,1],['给定乙','加入甲','检验必要性'],n=>({
    steps:['乙有四个不同的数。甲从中选了'+n+'个。','甲为空时合并当然不变。即使选了乙里现成的数，也没有增加新元素。','所以甲为空是充分条件，但不是必要条件。'],
    demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*1.75
        bead(a,x,-.86,String(i+1))
        if(i<n)a.move(bead(a,x,1.49,String(i+1),1,gold),2,[x,-.86,-.58])
        a.move(a.ring(x,1.49,.14,.44,green,2,'并集成员'),2,[x,-.86,.14])
      }
      a.path([[-3.57,.73],[-3.57,2],[3.57,2],[3.57,.73],[-3.57,.73]],cream,1,.032,'甲')
      result(a,'A = ∅  ⇒  A ∪ B = B')
    }
  })),
  sets(false),
  adjust('属于甲就一定属于两组的交集吗',['选取编号',1,5,2],['先查甲','再查乙','反推'],n=>({
    steps:['甲中有一、二、三。现在取'+n+'。','乙中有三、四、五。只有三同时属于两组。','属于交集就一定属于甲，但一属于甲却不属于交集。所以属于甲是必要不充分条件。'],
    demo:a=>{
      for(const d of [-1,1])a.ring(1.21*d,.32,0,1.72,d<0?sky:gold,d<0?0:1,d<0?'甲':'乙')
      for(const i of range(5)){
        const x=(i-2)*1.19
        bead(a,x,.32,String(i+1),i<=2?0:1,i===2?green:cream)
      }
      a.move(a.ring((n-3)*1.19,1.57,.14,.389,n===3?green:red,2,'试取编号'),2,[(n-3)*1.19,.32,.14])
      result(a,'x ∈ A ∩ B  ⇒  x ∈ A')
    }
  })),
  adjust('平方等于四能推出恰好是二吗',['试代整数',-3,3,-2],['正向试代','解平方方程','看多出的根'],n=>({
    steps:['试取'+say(n)+'，平方是'+n*n+'。','等于二就必有平方为四，但平方为四可能取正二，也可能取负二。','负二就是反例，所以平方为四是等于二的必要不充分条件。'],
    demo:a=>{
      const X=axis(a,-3,3,-.93)
      bead(a,X(n),1.63,signed(n))
      for(const d of [-1,1])a.move(bead(a,0,.28,signed(2*d),1,gold),1,[X(d*2),.28,.17])
      a.ring(X(-2),.28,.17,.43,red,2,'额外的根')
      result(a,'{2} ⊊ {−2, 2}')
    }
  })),
  sets(true),
  adjust('同面积的两个三角形一定全等吗',['第二个顶点横移',0,3,2],['固定底','平移顶点','检查边长'],n=>({
    steps:['两个三角形的底都是四，高都是三。','将右图顶点平移'+n+'个单位，底和高不变，面积仍为六。','全等一定同面积。但把等腰三角形的顶点横移两个单位就得到直角三角形，面积不变，形状不同。'],
    demo:a=>{
      for(const d of [-1,1]){
        const x=d*2.04,y=-.98,u=d>0?n*.663:0
        a.rod([x-1.326,y,0],[x+1.326,y,0],.064,sky,0,'底为四')
        a.rod([x-1.42,y+1.989,0],[x+2.1,y+1.989,0],.027,cream,0,'等高线')
        const tip=a.ball(x,y,.12,.117,gold,1,'顶点')
        a.move(tip,1,[x+u,y+1.989,.12])
        for(const e of [-1,1])a.rod([x+e*1.326,y,0],[x+u,y+1.989,0],.052,gold,2,'三角形的边')
      }
      result(a,'S₁ = S₂ = 4 × 3 ÷ 2 = 6')
    }
  })),
  compare(true),compare(false),predicate(false),predicate(true),
  adjust('怎样用量词表达有一个多边形内角和为一周',['边数',3,8,4],['选多边形','从一顶点分割','找见证'],n=>({
    steps:['选一个凸'+n+'边形。','由一个顶点作对角线，得到'+(n-2)+'个三角形，内角和为'+(n-2)*180+'度。','取四边形就得到三百六十度，所以存在命题为真。'],
    demo:a=>{
      const points=range(n).map(i=>[1.77*Math.sin(2*pi*i/n),.17+1.77*Math.cos(2*pi*i/n),0])
      a.path([...points,points[0]],sky,0,.055,'多边形')
      for(const i of range(n-3))a.rod(points[0],points[i+2],.036,gold,1,'对角线')
      a.ball(points[0][0],points[0][1],.13,.138,gold,1,'公共顶点')
      for(const i of range(n-2)){
        const x=(points[0][0]+points[i+1][0]+points[i+2][0])/3,y=(points[0][1]+points[i+1][1]+points[i+2][1])/3
        a.move(a.ball(0,.16,.14,.109,green,2,'一个三角形'),2,[x,y,.14])
      }
      result(a,'n = 4 时，(n − 2) × 180° = 360°')
    }
  })),
  adjust('乘负一与相反数对所有实数都一样吗',['实数样本',-4,4,2],['取数','数轴反射','推广'],n=>({
    steps:['先取'+say(n)+'。','乘负一后得到'+say(-n)+'。两数的和是零。','每个实数和它乘负一的积相加，提取公因数就得到零，因此该积必为原数的相反数。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.13)
      bead(a,X(n),.41,signed(n))
      a.move(bead(a,X(n),.41,signed(-n),1,gold),1,[X(-n),.41,.16],1.37)
      a.rod([0,-1.13,0],[0,1.82,0],.038,green,2,'对称轴')
      result(a,'∀ x ∈ R，(−1)x = −x')
    }
  })),
  adjust('立方至少等于平方的实数存在吗',['试代整数',-2,2,1],['画两条曲线','比较高度','选一个数'],n=>({
    steps:['蓝色是平方，金色是立方。','取'+say(n)+'，立方为'+say(n**3)+'，平方为'+n*n+'。','取一时等号成立，已经能证明存在。零也可以。'],
    demo:a=>{
      const p=plot(a,[-2,2,-8,8])
      p.curve(x=>x*x,-2,2)
      p.curve(x=>x**3,-2,2,1,gold)
      p.trace(x=>x**3,n===-2?2:-2,n,1,green)
      for(const v of [0,1])a.ring(p.X(v),p.Y(v),.18,.181,green,2,'达到等号')
      result(a,'∃ x ∈ R，x³ ≥ x²')
    }
  })),
  adjust('存在整数减一为正的否定',['选取整数',-2,4,2],['保留整数集','取反','检验二'],n=>({
    steps:['原式在整数中寻找减一后为正的数。','否定要求每个整数减一都不大于零。代入'+say(n)+'得到'+say(n-1)+'。','二减一为一，推翻了否定命题。'],
    demo:a=>{
      const X=axis(a,-3,4,-1.08)
      for(const i of range(8))a.ball(X(i-3),.43,.12,.127,i<=4?sky:gold,0,'整数')
      a.move(bead(a,X(n),1.69,signed(n),1),1,[X(n-1),.43,.17])
      a.ring(X(2),.43,.14,.329,red,2,'原式的一个解')
      result(a,'∀ x ∈ Z，x − 1 ≤ 0    假')
    }
  })),
  adjust('所有有理数减二非负的否定',['以二为分母的分子',0,6,3],['有理数范围','确定严格方向','举例'],n=>({
    steps:['取有理数'+n/2+'。','把全称改为存在，把不小于零改成小于零。当前差是'+say(n/2-2)+'。','取一便能让差为负一，得到的存在命题为真。'],
    demo:a=>{
      const X=axis(a,-2,4,-.97)
      for(const i of range(7))a.ball(X(i/2),1.4,.14,.143,sky,0,'有理数样本')
      a.move(bead(a,X(n/2),1.4,String(n/2),1,gold),1,[X(n/2-2),.21,.13])
      a.ring(X(-1),.21,.14,.397,green,2,'一减二的结果')
      result(a,'∃ x ∈ Q，x − 2 < 0    真')
    }
  })),
  adjust('恒正的平方加一怎样写出否定',['样本',-2,2,0],['看大于号','补等号','找最小值'],n=>({
    steps:['原命题对每一个实数都要求平方加一大于零。','否定要求存在一个实数使它小于或等于零。取'+say(n)+'得到'+(n*n+1)+'。','最小值为一，不可能小于或等于零。否定为假。'],
    demo:a=>{
      const p=plot(a,[-2,2,-2,6])
      p.curve(x=>x*x+1,-2,2)
      p.trace(x=>x*x+1,-2,n,0)
      p.curve(()=>0,-2,2,1,red)
      a.move(a.ring(p.X(n),p.Y(n*n+1),.18,.217,green,2,'最小值'),2,[p.X(0),p.Y(1),.18])
      result(a,'∃ x ∈ R，x² + 1 ≤ 0    假')
    }
  })),
  adjust('存在实数平方小于一怎样取反',['代入数的两倍',-4,4,0],['确定范围','取补集','核对全称'],n=>({
    steps:['平方小于一的实数在负一和一之间。','取反后要求所有实数的平方都不小于一。取'+say(n/2)+'，平方为'+(n*n/4)+'。','零就是反例，否定为假。'],
    demo:a=>{
      const X=axis(a,-2,2,-1.11)
      interval(a,X(-1),X(1),1.63,false,false,0,sky)
      for(const d of [-1,1])half(a,X(d),.29,d,true,1,gold)
      a.move(a.ball(X(n/2),1.63,.14,.154,cream,0,'待测值'),1,[X(n/2),.29,.14])
      a.ring(0,.29,.15,.321,red,2,'零不满足否定式')
      result(a,'∀ x ∈ R，x² − 1 ≥ 0    假')
    }
  })),
  adjust('两个数相等是平方相等的必要条件吗',['第一个数',-3,3,2],['验证充分','检查反向','反例'],n=>({
    steps:['两个数同取'+say(n)+'，平方都是'+n*n+'。','平方相等还可以是两个数互为相反数。','取二和负二，平方都为四，原数却不等。因此相等是充分不必要条件。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.13)
      for(const j of [0,1])a.move(bead(a,X(n),1.63-j*1.19,signed(n),0,j?gold:sky),1,[X(j?-n:n),1.63-j*1.19,.19],.19)
      a.rod([0,-.69,0],[0,1.94,0],.026,cream,1,'关于零对称')
      for(const d of [-1,1])a.ring(X(2*d),-.48,.14,.189,red,2,'平方为四')
      result(a,'x = y  ⇒  x² = y²')
    }
  })),
  adjust('三角形内大边与大角怎么互相判断',['顶点水平位置',-2,2,1],['对边定位','比较长短','判断充要'],n=>({
    steps:['把顶点移到横坐标'+say(n)+'。左右底角各面对另一侧的腰。','现在左腰'+(n>0?'较长，右底角较大。':n<0?'较短，右底角较小。':'与右腰相等，两底角相等。'),'同一三角形里，大边对大角，大角也对大边。因此左腰更长与右底角更大互为充要条件。'],
    demo:a=>{
      a.path([[-2.73,-1.12],[n,1.64],[2.73,-1.12],[-2.73,-1.12]],sky,0,.061,'一个三角形')
      for(const d of [-1,1]){
        const x=d*2.73,c=n*d<0?gold:green
        a.rod([n,1.64,.11],[x,-1.12,.11],.068,c,1,'腰')
        a.move(a.ring((n+x)/2,.26,.18,.235,c,2,'去往对角'),2,[-x,-1.12,.18])
      }
      result(a,'AB > AC   ⇔   ∠C > ∠B')
    }
  })),
  primeList(false),primeList(true)
]
