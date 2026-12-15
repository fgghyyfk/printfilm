import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, range } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
function point(a:Stage,x:number,y:number,value:string,s:number,c=blue){
  const o=a.group(x,y,0,s,'元素 '+value)
  o.add(a.ball(0,0,0,.36,c),a.label(value,[0,0,.41],0,.5))
  return o
}
const interval=(union:boolean):LessonScene=>a=>{
  a.path([[-4.32,-1.34],[4.29,-1.34]],cream)
  for(const i of range(7)){
    const x=(i-3)*1.26
    a.path([[x,-1.34],[x,-1.19]],cream)
    a.label(String(i-2),[x,-1.71],0,.43)
  }
  for(const [s,start,end,closedLeft,closedRight] of [[0,-2.52,1.26,1,0],[1,0,3.78,0,1],union?[2,-2.52,3.78,1,1]:[2,0,1.26,0,0]]){
    const y=1.69-s*1.22,c=[sky,gold,green][s]
    a.path([[start+.11,y],[end-.11,y]],c,s,.07,'区间')
    for(const [x,closed] of [[start,closedLeft],[end,closedRight]]){
      if(closed)a.ball(x,y,0,.15,c,s,'包含端点')
      else a.ring(x,y,0,.13,c,s,'不包含端点',.03)
    }
    a.label(['A','B',union?'A∪B':'A∩B'][s],[-3.64,y],s,.5)
  }
  a.captions()
}
const complement=(n:number,k:number):LessonScene=>a=>{
  a.path([[-4.26,1.81],[4.26,1.81],[4.26,-1.79],[-4.26,-1.79],[-4.26,1.81]],cream,0,.04,'全集')
  const selected=range(n).map(i=>i+1).filter(i=>i%k===0)
  let count=0
  for(const i of range(n)){
    const x=(i-(n-1)/2)*.84
    const j=selected.indexOf(i+1)
    const obj=point(a,x,0,String(i+1),0,j<0?blue:red)
    if(j>=0)a.move(obj,1,[(j-(selected.length-1)/2)*1.03,.84])
    else a.move(obj,2,[(count++-(n-selected.length-1)/2)*1.14,-.89])
  }
  for(const s of [1,2]){
    const ring=a.ring(0,s===1?.84:-.89,0,.63,s===1?gold:green,s,s===1?'所取子集':'补集')
    ring.userData.scale.x=s===1?selected.length:.99*(n-selected.length)
  }
  a.captions()
}
const equal=(reverse:boolean):LessonScene=>a=>{
  for(const d of [-1,1]){
    a.ring(d*2.16,0,0,1.68,d<0?sky:gold,0,d<0?'集合甲':'集合乙')
    for(const i of range(3)){
      const v=(d<0?i:2-i)+1
      const x=d*2.16+(i-1)*.97
      const item=point(a,x,0,String(reverse?v*2:v),0)
      if(d>0)a.move(item,1,[2.16+(v-2)*.97,0],(v-2)*.97)
    }
  }
  a.label('=',[0,0],2,.82)
  a.captions()
}
const same=(kind:'square'|'absolute'):LessonScene=>a=>{
  const square=kind==='square',nums=square?[-2,2]:[-3,3]
  a.path([[-4.21,0],[4.21,0]],cream)
  for(const i of range(9)){
    a.path([[i-4,0],[i-4,.23]],cream)
    a.label(String(i-4),[i-4,-.41],0,.44)
  }
  for(const n of nums){
    a.move(a.ball(0,.44,0,.22,gold,0,'解 '+n),0,[n,.44],.63)
    a.ring(n,.44,.12,.36,green,1,'两种说法得到同一个解')
  }
  a.label(square?'x² = 4':'|x| = 3',[0,1.86],0,.64)
  a.label(square?'x = −2 或 x = 2':'x² = 9',[0,-1.27],1,.64)
  a.path([[-3.02,-1.66],[3.02,-1.66]],green,2,.032,'两个条件相互推出')
  a.captions()
}
const subsets:LessonScene=a=>{
  for(const i of range(4)){
    const x=(i-1.5)*2.25,s=i===0?0:i===3?2:1
    a.ring(x,.16,.01,.99,sky,s,'子集')
    if(i%2)a.move(point(a,x,1.67,'1',s),s,[x-(i===3?.41:0),.16])
    if(i>=2)a.move(point(a,x,1.67,'2',s,red),s,[x+(i===3?.41:0),.16])
    a.label(['∅','{1}','{2}','{1,2}'][i],[x,-1.33],s)
  }
  a.captions()
}
const witness=(every:boolean):LessonScene=>a=>{
  for(const i of range(7)){
    const n=i-3,x=n*1.21,h=n*n*.23
    point(a,x,-1.27,String(n),0)
    const stick=a.box(x,-.61,0,.56,Math.max(h,.044),.56,blue,1,'平方值 '+n*n)
    a.animate(1,t=>{stick.scale.y=t;stick.position.y=-.62+h*t/2})
    a.label(String(n*n),[x,-.25+h],1,.52)
    if(every?n===0:n*n===4)a.ring(x,-.26+h,.36,.44,red,2,every?'零是反例':'满足条件的值')
  }
  a.captions()
}
const classify:LessonScene=a=>{
  const labels=['−2','0','1/2','√2','π']
  const ground=[-2,0,.5,Math.SQRT2,Math.PI]
  a.path([[-4,-.53],[4,-.53]],cream)
  for(const i of range(7)){
    const x=(i-3)*1.17
    a.path([[x,-.53],[x,-.29]],cream)
    a.label(String(i-3),[x,-.92],0,.43)
  }
  labels.forEach((v,i)=>{
    const x=ground[i]*1.17,s=i<2?0:i===2?1:2
    a.move(point(a,(i-2)*1.73,1.82,v,s,[blue,red,green][s]),s,[x,i===2?.97:.24])
    a.path([[x,-.51],[x,i===2?.64:0]],gold,s,.022)
  })
  a.captions()
}
export const logicA:Entry[]=[
  ['数集和数轴上的点','整数 标出负二和零，它们都是整数。','有理数 二分之一可以写成整数的比，是有理数，却不是整数。','实数 根号二与圆周率是无理数，它们和有理数一起组成实数集。',classify],
  ['列举时的无序性','列举 左边从一写到三，右边倒过来写。','对应 把两组按大小重新排列，元素逐个对应。','结论 两个集合相等，列举的顺序不影响集合。',equal(false)],
  ['列出二元集合的所有子集','零个元素 空集是一个子集。','一个元素 只选一，或者只选二，得到两个子集。','两个元素 最后加上原集合，一共有四个子集。',subsets],
  ['区间的并集和端点','第一个区间 从负一到二，包括负一，不包括二。','第二个区间 大于一且不超过四，中间和第一个区间重叠。','并集 属于任意一个就保留，结果从负一到四，两端都取。',interval(true)],
  ['全集内的补集','全集 全集是一到八这八个正整数。','子集 把偶数移入上面的圈。','补集 全集里没有被选中的元素是一、三、五、七，它们组成补集。',complement(8,2)],
  ['充要条件的双向验证','条件 实数的平方等于四，解出负二和二。','反推 把负二和二分别代入，平方都等于四。','等价 两个条件能互相推出，所以互为充要条件。',same('square')],
  ['存在量词命题的见证','范围 考察负三到三之间的整数，包含两端。','命题 是否存在一个数，它的平方是四？','见证 二和负二都符合，只要找到一个，就能证明存在。',witness(false)],
]
export const logicB:Entry[]=[
  ['集合相等与双向包含','观察 左边列出二、四、六，右边列出六、四、二。','互为子集 左边每个元素都在右边，右边每个元素也都在左边。','相等 双向包含说明这两个集合相等。',equal(true)],
  ['在数轴上求交集','条件甲 取大于等于负一且小于二的实数。','条件乙 取大于一且不超过四的实数。','同时满足 公共的部分大于一且小于二，两个端点都不取。',interval(false)],
  ['取补集时先限定范围','限定 只讨论一到九的整数。','筛选 上面圈出三的倍数，三、六、九。','取补 剩下六个数构成补集，十不在全集内，也不在补集内。',complement(9,3)],
  ['全称量词的否定','命题 对负三到三的每个整数，它的平方都大于零吗？','否定 只要存在一个整数，它的平方小于或等于零，原命题就不成立。','验证 零的平方等于零，因此原命题为假。',witness(true)],
  ['用解集相同判断充要条件','条件甲 实数的绝对值等于三，解是负三和三。','条件乙 实数的平方等于九，得到同一组解。','推断 在实数范围内，两条件对应的解集相同，互为充要条件。',same('absolute')],
]

const rooms=(left:number[],right:number[],op:'union'|'meet'|'count'|'disjoint'):LessonScene=>a=>{
  const common=left.filter(x=>right.includes(x))
  const offset=op==='disjoint'?2.08:1.09
  for(const [i,x] of [-offset,offset].entries()){
    a.ring(x,.37,0,1.67,i?green:sky,i,i?'集合乙':'集合甲')
    a.label(i?'B':'A',[x*1.34,1.62],i,.46)
  }
  const list=[left.filter(x=>!common.includes(x)),common,right.filter(x=>!common.includes(x))]
  for(const [j,group] of list.entries()){
    for(const [i,value] of group.entries()){
      const x=(j-1)*1.94,y=.31+(i-(group.length-1)/2)*.84
      const ball=point(a,x,y,String(value),j===2?1:0,j===1?red:blue)
      if(op==='meet'&&j!==1)a.animate(2,t=>ball.scale.setScalar(1-.74*t))
      if(op==='union'||j===1)a.ring(x,y,.25,.415,gold,2,'计入结果',.024)
    }
  }
  const total=left.length+right.length-common.length
  a.label(op==='count'?left.length+' + '+right.length+' − '+common.length+' = '+total:
    op==='union'?'|A ∪ B| = '+total:common.length?'A ∩ B = {'+common.join(',')+'}':'A ∩ B = ∅',[0,-1.78],2,.53)
  a.captions()
}
const multiples=(m:number,n:number,negate:boolean):LessonScene=>a=>{
  const nums=range(8).map(i=>i+1)
  const test=(v:number)=>v%m===0
  for(const v of nums){
    const x=(v-4.5)*1.05
    const obj=point(a,x,0,String(v),0,test(v)?green:blue)
    a.move(obj,1,[x,test(v)?1.1:-.68])
    if(v%n===0)a.ring(x,test(v)?1.1:-.68,.22,.42,gold,2,'满足第二条件',.032)
  }
  a.label(m+' 的倍数',[0,1.88],1,.49)
  a.label((negate?'反向检验 ':'金圈 ')+n+' 的倍数',[0,-1.57],2,.49)
  a.captions()
}

const finiteCheck=(predicate:(v:number)=>boolean,eq:string,all=false):LessonScene=>a=>{
  for(const i of range(7)){
    const n=i-3,x=n*1.16,pass=predicate(n)
    const obj=point(a,x,.3,String(n),0,pass?green:blue)
    a.move(obj,1,[x,pass?1.1:-.72])
    if(pass!==all)a.ring(x,pass?1.1:-.72,.22,.427,gold,2,pass?'存在的例子':'不符合的例子',.028)
  }
  a.label('✓',[-4.39,1.1],1,.53)
  a.label('×',[-4.39,-.72],1,.53)
  a.label(eq,[0,-1.66],2,.52)
  a.captions()
}
const subsetTree=(n:number,proper:boolean):LessonScene=>a=>{
  for(const level of range(n+1)){
    const count=2**level,y=1.93-level*1.01
    for(const i of range(count)){
      const x=(i-(count-1)/2)*8/count
      const s=Math.min(level,2),pick=i%2===1
      if(level){
        const u=(Math.floor(i/2)-(count/2-1)/2)*16/count
        a.path([[u,y+1.01],[x,y]],pick?gold:sky,s,.025,pick?'选':'不选')
      }
      const excluded=proper&&level===n&&i===count-1
      const dot=a.ball(x,y,0,.114,excluded?red:pick?gold:sky,s,excluded?'去掉原集合':'选择路径')
      a.animate(s,t=>dot.position.y=y+(1-t)*.36)
      if(level===n)a.label(excluded?'×':i.toString(2).padStart(n,'0'),[x,y-.43],s,.34)
    }
  }
  a.captions()
}
const dedup=(values:number[]):LessonScene=>a=>{
  const unique=Array.from(new Set(values))
  for(const [i,v] of values.entries()){
    const j=unique.indexOf(v)
    const obj=point(a,(i-(values.length-1)/2)*1.24,.92,String(v),0,values.indexOf(v)===i?blue:gold)
    a.move(obj,1,[(j-(unique.length-1)/2)*1.37,-.31])
    if(values.indexOf(v)!==i)a.animate(1,t=>obj.scale.setScalar(1-t))
  }
  a.label('{ '+unique.join(', ')+' }',[0,-1.5],2,.62)
  a.captions()
}
const elementOrSubset=(n:number):LessonScene=>a=>{
  a.ring(0,.27,0,1.81,sky,0,'大集合')
  for(const v of [n-1,n,n+1])point(a,(v-n)*1.16,.27,String(v),0,v===n?red:blue)
  a.move(a.ring(-3.16,.27,.3,.46,gold,1,'单元素集合',.03),1,[0,.27,.3])
  a.label(n+' ∈ A',[-2.94,1.25],0,.54)
  a.label('{'+n+'} ⊆ A',[3.04,1.25],2,.54)
  a.captions()
}
export const detailsA:Entry[]=[
  ['元素必须有明确的判断标准','范围 观察负三到三这七个整数。','筛选 按平方小于五的条件分组，每个数是否入选都能判断。','确定性 两端的负三和三不符合，剩下五个数恰好组成一个集合。',finiteCheck(x=>x*x<5,'{x ∈ ℤ | x² < 5}')],
  ['集合中相同元素只计一次','列举 记录五个结果，二和三各出现了两次。','合并 把相同的数叠在一起，去掉重复记录。','互异性 最后集合里只有一、二、三三个不同元素。',dedup([1,2,2,3,3])],
  ['属于和包含不能混用','元素 二是大圈里的一个数，用属于表示。','加括号 只把二装进小圈，形成一个单元素集合。','子集 小圈里的所有元素都在大圈里，两个集合之间用包含关系。',elementOrSubset(2)],
  ['从选与不选计算子集个数','第一次 三个元素逐一决定去留，金线表示选，蓝线表示不选。','第二次 每条路径都分成两种选择。','第三次 三次选择后得到八条路径，分别对应八个子集，包括空集。',subsetTree(3,false)],
  ['真子集要去掉哪一个','范围 集合有三个元素，每个都可以选或不选。','计数 全部子集共八个，包含什么都不选的情况。','排除 三个全选得到原集合，去掉这一种，真子集有七个。',subsetTree(3,true)],
  ['用交叠区域求并集','集合甲 先找到一、二、三。','集合乙 三、四、五组成第二个集合，三属于两边。','并集 保留两个圈里出现的所有元素，重合的三只取一次。',rooms([1,2,3],[3,4,5],'union')],
  ['两个不相交的集合','集合甲 圈出二、四、六这三个偶数。','集合乙 另一个圈装入一、三、五。','空交集 没有一个数同时属于两边，所以交集是空集。',rooms([2,4,6],[1,3,5],'disjoint')],
  ['容斥计数为何要减去一次交集','人数 甲组有四人，用编号表示。','重合 乙组也有四人，三号和四号同时在两组中。','去重 两组人数相加再减重合的两人，实际一共六人。',rooms([1,2,3,4],[3,4,5,6],'count')],
  ['用倍数区分充分和必要','条件 在一到八中找四的倍数。','推出 四的倍数一定是二的倍数，因为四本身能被二整除。','反向 二和六是反例，所以是四的倍数，对是偶数而言充分但不必要。',multiples(4,2,false)],
  ['必要条件为什么可能不充分','目标 想让一个整数能被六整除。','条件 它一定能被三整除，所以能被三整除是必要条件。','检验 三能被三整除，却不能被六整除，这个条件不充分。',multiples(6,3,true)],
  ['否定一个全称量词命题','原句 断言这七个整数的平方都小于九。','反例 两端的平方都等于九，原句不成立。','否定 正确的否定是至少有一个整数的平方大于或等于九。',finiteCheck(x=>x*x<9,'∃ x, x² ≥ 9',true)],
  ['否定一个存在量词命题','原句 这七个整数中是否存在一个数，平方等于二。','检验 逐个计算，没有一个满足条件。','否定 这七个整数的平方都不等于二，存在改为任意，同时否定结论。',finiteCheck(x=>x*x===2,'∀ x, x² ≠ 2',true)],
]
export const detailsB:Entry[]=[
  ['列举法消除重复记录','记录 四次观察结果分别是三、一、三、五。','合并 两次出现的三代表同一元素。','写法 用大括号列举，集合只有三个元素。',dedup([3,1,3,5])],
  ['用描述法表示有限整数集','范围 观察负三到三的整数。','特征 绝对值不超过一的数移到上方。','列举 满足特征的只有负一、零和一，列举与描述表示同一个集合。',finiteCheck(x=>Math.abs(x)<=1,'{x ∈ ℤ | |x| ≤ 1} = {−1, 0, 1}')],
  ['单元素集合与它的元素','定位 四是三、四、五组成的集合中的元素。','集合 用大括号把四单独括起来，得到一个集合。','辨别 这个单元素集合是原集合的子集，四本身是其中的元素。',elementOrSubset(4)],
  ['二元集合的真子集','选择 第一个元素可以选，也可以不选。','继续 对第二个元素重复这个决定。','剔除 四种结果中去掉两个都选的原集合，剩三个真子集。',subsetTree(2,true)],
  ['从共同元素写出交集','左圈 放入二、四、六、八四个偶数。','右圈 放入四、六、九，两个圈有重合。','提取 同时属于两边的只有四和六。',rooms([2,4,6,8],[4,6,9],'meet')],
  ['用有限范围判断命题真假','范围 只讨论负三到三这七个整数。','判断 检验是否所有整数的绝对值都不大于三。','真值 七个数全部满足，这是一个真命题。',finiteCheck(x=>Math.abs(x)<=3,'∀ x, |x| ≤ 3')],
  ['确认存在量词命题只需一个例子','命题 在这些整数中能否找到一个数，加一后等于零。','寻找 试一试负一，它加一后恰好为零。','判断 找到这一个例子，就能确定存在量词命题为真。',finiteCheck(x=>x+1===0,'∃ x, x + 1 = 0')],
  ['反例与不等号的否定','断言 每个负三到三之间的整数都小于三，范围包含两端。','反例 三本身不满足严格小于。','否定 至少有一个数大于或等于三，否定时要把等号补上。',finiteCheck(x=>x<3,'∃ x, x ≥ 3',true)],
  ['互不充分的两个条件','条件甲 先取三的倍数。','条件乙 再圈出二的倍数。','反例 三能被三整除却不是偶数，二是偶数却不能被三整除，所以两个条件互相都推不出。',multiples(3,2,true)],
  ['充分条件与真子集的方向','筛选 一到八中八的倍数只有八。','包含 能被八整除一定能被四整除。','严格 四是四的倍数却不是八的倍数，所以前一条件的集合是真子集。',multiples(8,4,false)],
]
