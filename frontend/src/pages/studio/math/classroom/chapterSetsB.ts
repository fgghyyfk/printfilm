import type { Entry } from './books.ts'
import { adjust,result,signed } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

const letters=['a','b','c','d','e']
const choose=(scheme:number,i:number)=>Boolean((scheme-1)&(1<<i))
const selection=['都不选','只选前一个','只选后一个','都选']
export const chapterSetsB:Entry[]=[
  adjust('夹在两个集合之间怎样列全四个候选',['聚焦第几行',1,4,2],['固定一和二','三和四独立选择','检查上下界'],n=>({
    steps:['一和二是下界中已有的元素，四行都要保留。','三和四有两次独立的选择。第'+n+'行'+selection[n-1]+'。','第一行等于下界，末行等于上界。两个包含符号都允许相等，所以四行都算。'],
    demo:a=>{
      for(const i of range(4)){
        const y=1.77-i*1.04
        for(const j of range(4)){
          const x=(j-1.5)*1.42
          if(j<2)bead(a,x,y,String(j+1))
          else if(choose(i+1,j-2))a.move(bead(a,3.41,y,String(j+1),1,gold),1,[x,y,.21])
          else a.ring(x,y,0,.247,cream,1,'不选',.022)
        }
        if(i===n-1)a.box(0,y,-.3,5.8,.838,.1,green,2,'第'+n+'行')
      }
      result(a,'{1,2} ⊆ A ⊆ {1,2,3,4}')
    }
  })),
  adjust('共同访问一座城市后谁还能去另一座',['检查第几座城',1,3,2],['排除两处','找共同去处','比较访问数量'],n=>({
    steps:['看第'+n+'座城。'+['两人都有可能去。','甲没有去。','乙没有去。'][n-1],'三人有共同访问的城市，只有第一座可以。甲乙都去过第一座。','甲最多去两座，还比乙多。乙只能去第一座，甲还去了第三座。丙有没有去过别处无法确定。'],
    demo:a=>{
      for(const i of range(3)){
        const x=(i-1)*2.45
        a.box(x,1.41,0,1.06,.86,.67,i===n-1?gold:sky,0,'城市 '+(i+1))
        a.label('ABC'[i],[x,1.41,.47],0,.43,'#172e30')
        for(const j of range(2)){
          const y=.19-1.3*j
          if(i===j+1)for(const d of [-1,1])a.rod([x-.27,y+d*.27,0],[x+.27,y-d*.27,0],.055,red,0,'已知没有去')
          else if(!i||!j)a.move(a.ball(x,1.41,.55,.245,green,i?2:1,'确定去过'),i?2:1,[x,y,.2])
          else a.ring(x,y,.24,.28,red,2,'若去过就不比甲少')
        }
      }
      for(const j of range(2))a.label(j?'乙':'甲',[-3.63,.19-1.3*j],0,.43)
      result(a,'甲 {A, C}    乙 {A}')
    }
  })),
  adjust('一个字母用属于符号怎样判断',['检验第几个字母',1,5,1],['给定四个成员','寻找同名元素','判断属于'],n=>({
    steps:['集合里的四个字母各占一个位置。','检验第'+n+'个字母，沿这一列看集合里有没有它。',n<=4?'能找到它，所以这个字母属于该集合。':'集合中没有第五个字母，因此不属于这个集合。'],
    demo:a=>{
      for(const i of range(4))bead(a,(i-2)*1.51,1.25,letters[i])
      const x=(n-3)*1.51
      a.move(bead(a,0,-1.29,letters[n-1],1,gold),1,[x,-.57,.24])
      a.ring(x,1.25,.31,.413,n<5?green:red,2,n<5?'成员':'没有匹配')
      result(a,letters[n-1]+(n<5?' ∈ ':' ∉ ')+'{a,b,c,d}')
    }
  })),
  adjust('两个字母组成的小集合怎样检查包含',['相邻两字母的起始序号',1,4,1],['圈成集合','逐个检查','缺一不可'],n=>({
    steps:['选第'+n+'个字母和它后面的一个字母，用一对花括号把它们放进同一集合。','要判断子集，需要两颗球都能在上排配对。',n===4?'缺少第五个字母，哪怕只差一个也不能包含。':'两个字母都能找到，上排还多两个。小集合是大集合的真子集。'],
    demo:a=>{
      for(const i of range(4))bead(a,(i-2)*1.41,1.51,letters[i],0,cream)
      for(const i of [n-1,n]){
        const x=(i-2)*1.41
        bead(a,x,-.88,letters[i],0,gold)
        a.rod([x,-.49,0],[x,1.07,0],.05,i===4?red:green,1,'检查字母 '+letters[i])
        a.move(a.ring(x,-.88,.12,.419,i===4?red:sky,2,i===4?'缺少这个成员':'匹配成功'),2,[x,1.51,.12])
      }
      const rim=a.ring((n-2.5)*1.41,-.88,.15,.679,gold,0,'两元素集合')
      rim.userData.scale.x=2
      result(a,'{'+letters.slice(n-1,n+1).join(',')+'} '+(n<4?'⊆':'⊈')+' {a,b,c,d}')
    }
  })),
  adjust('四个不同的集合为何并出同一组号码',['跟踪第几个方案',1,4,1],['只固定三','列举可选项','与一和二求并'],n=>({
    steps:['第一组有一和二，要并成一二三，第二组就必须有三。','看第'+n+'列。一和二'+selection[n-1]+'。四列列全了所有方案。','把第一组并进各列，缺什么补什么。每一列都得到一、二、三，没有超出目标。'],
    demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*1.89
        bead(a,x,-1.18,'3',0,sky)
        for(const j of range(2)){
          const y=1.55-1.36*j
          if(choose(i+1,j))bead(a,x,y,String(j+1),1,gold)
          else a.move(bead(a,x+.64,y,String(j+1),2,green),2,[x,y,.24])
        }
        a.ring(x,-1.18,.15,.43,n===i+1?gold:cream,0,'必选三',n===i+1?.07:.018)
      }
      result(a,'A ∪ B = {1,2,3}')
    }
  })),
  adjust('二是方程的根还是加倍后的像',['在全集里检验',1,5,2],['找出两个根','把每个根加倍','逐号检查补集'],n=>({
    steps:['把平方减三倍再加二分解，两个根是一和二。现在追踪'+n+'号。','两个根分别加倍，得到二和四。'+['一只在根集。','二在两组中都出现。','三在两组中都没有。','四只在加倍后的集合。','五在两组中都没有。'][n-1],'取并集时二只算一次。全集里没有被覆盖的是三和五，补集有两个元素。'],
    demo:a=>{
      for(const i of range(5)){
        const x=(i-2)*1.52
        bead(a,x,1.62,String(i+1),0,i<2?sky:cream)
        if(i<2)a.move(bead(a,x,.74,String(2*i+2),1,gold),1,[(2*i-1)*1.52,.05,.16])
        if(i===2||i===4)bead(a,x,-1.37,String(i+1),2,green)
      }
      a.box((n-3)*1.52,.12,-.45,.81,3.99,.15,red,0,'追踪 '+n+' 号')
      result(a,'∁(A ∪ B) = {3, 5}')
    }
  })),
  adjust('平方根等于平方会漏掉哪个边界值',['非负参数的十分位计数',0,14,0],['限制定义域','比较两条曲线','拆出零解'],n=>{
    const u=n/10
    return {steps:['取非负参数'+u+'。蓝线表示平方根，黄线表示平方。','两边都非负，可以平方。移到一边，得到参数乘以参数立方减一，等于零。','直接除以参数会漏掉零。另一支是立方等于一，所以交点横坐标是零和一。'],
      demo:a=>{
        const g=plot(a,[-.22,1.6,-.17,2.34])
        g.curve(Math.sqrt,0,1.51,0,sky)
        g.curve(v=>v*v,0,1.51,1,gold)
        g.mark(u,Math.sqrt(u),0,cream,false)
        g.trace(v=>v*v,u?0:1.5,u,1,red)
        for(const v of [0,1])a.ring(g.X(v),g.Y(v),.18,.203,green,2,'交点')
        result(a,'a( a³ − 1 ) = 0')
      }}
  }),
  adjust('允许重复列写时怎样判断一这个候选',['试代参数零或一',0,1,1],['先看约定','重复项合并','再查包含'],n=>({
    steps:['这次专门讨论允许重复列写的情形。令参数为'+n+'。',n?'左边两个一合成一个一，右边的一也只算一次。':'零的平方根和平方都是零，两边各自的成员都没有重复。',n?'单元素集确实是右边的子集。只有额外要求所列各项互异，才会排除一。':'零在两种约定下都可以保留。'],
    demo:a=>{
      for(const [i,v] of [1,2,4,n].entries()){
        const x=(i-1.5)*1.87
        const b=bead(a,x,1.38,String(v),0,sky)
        if(n&&i===3){
          a.move(b,1,[-2.805,1.38,.22],.49)
          a.animate(1,t=>{b.visible=t<1})
        }
        if(i===0||i===3){
          const u=bead(a,x,-.94,String(v),0,gold)
          if(n&&i===3){
            a.move(u,1,[-2.805,-.94,.22],.5)
            a.animate(1,t=>{u.visible=t<1})
          }
          else a.rod([x,-.5,0],[x,.94,0],.067,green,2,'在上排找到成员')
        }
      }
      if(!n)a.move(a.ring(2.805,-.94,.3,.409,gold,1,'无重复'),1,[2.805,1.38,.3])
      result(a,n?'{1} ⊆ {1, 2, 4}':'{1, 0} ⊆ {1, 2, 4, 0}')
    }
  })),
  adjust('两边都有零为什么还要查一这个元素',['代入候选参数',-1,1,0],['逐项代回','合并重项','比较差异'],n=>{
    const A=[0,-1,2*n],B=[n-1,-Math.abs(n),n+1]
    return {steps:['代入'+String(n).replace('-','负')+'，左边列出零、负一和参数的两倍。','右边依次计算参数减一、绝对值的相反数、参数加一。把相同的数对齐。',n?'两行成员相同，两组都没有重复。':'零在左边只算一次。右边还多一个一，所以即使不要求列出的数互异，两组也不相等。'],
      demo:a=>{
        for(const [row,nums] of [A,B].entries()){
          const y=1.2-row*2.14
          nums.forEach((v,i)=>{
            const o=bead(a,(i-1)*2,y,signed(v),0,row?gold:sky)
            a.move(o,1,[v*1.75,y,.22],.41)
            if(nums.indexOf(v)!==i)a.animate(1,t=>{o.visible=t<1})
          })
        }
        for(const v of B)a.ring(v*1.75,-.94,.22,.428,A.includes(v)?green:red,2,A.includes(v)?'两行都有':'左边缺少一')
        result(a,n?'两组相等':'{−1,0} ≠ {−1,0,1}')
      }}
  }),
  adjust('分开两个不相交的集合有几种办法',['自由元素选择方案',1,4,3],['固定两端','放置自由元素','回查补集'],n=>({
    steps:['全集是一到六。第一组是一和二，第二组是五和六，分隔集合要收下一和二，排除五和六。','三和四可以自由选择。第'+n+'种方案'+selection[n-1]+'。','分隔集合包含第一组，它的补集包含第二组。两次独立选择，一共有四种方案。'],
    demo:a=>{
      for(const d of [-1,1])a.ring(2.2*d,.1,0,1.84,d<0?sky:gold,0,d<0?'分隔集合':'它的补集')
      for(const i of range(6)){
        const free=i===2||i===3,d=i<2||free&&choose(n,i-2)?-1:1
        const b=bead(a,free?0:2.64*d,.79-(i%2)*1.33,String(i+1),0,free?cream:d<0?sky:gold)
        if(free)a.move(b,1,[1.54*d,.79-(i%2)*1.33,.24])
        else a.ring(2.64*d,.79-(i%2)*1.33,.26,.396,green,2,'固定成员')
      }
      result(a,'A ⊆ C    B ⊆ ∁C')
    }
  }))
]
