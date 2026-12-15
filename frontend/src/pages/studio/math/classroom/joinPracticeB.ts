import type { Entry } from './books.ts'
import { adjust,axis,result,signed,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { sky,gold,green,red,range,cream,wood } from './stage.ts'

function letters(union:boolean):Entry{
  return adjust(union?'字母并集怎样避免重写':'两组中都出现的字母',['检查第几个字母',1,6,2],['读上排','对齐下排','取结果'],n=>{
    const k='abcdef'[n-1]
    return {steps:['第一组是前四个英文字母。','第二组取第二、四、五、六个字母。第'+n+'个字母'+(n===2||n===4?'两组都有。':'只出现一次。'),union?'合在一起共有六种，重复的只写一次。':'只取两组共有的，得到第二和第四这两种字母。'],
      demo:a=>{
        for(const [i,v] of Array.from('abcdef').entries()){
          const x=1.39*(i-2.5),b='bdef'.includes(v),yes=union||i<4&&b
          if(i<4)bead(a,x,1.61,v,0)
          if(b)bead(a,x,.38,v,1,gold)
          if(v===k)a.ring(x,i<4?1.61:.38,.1,.47,cream,1,'对照该列')
          if(yes)a.move(bead(a,x,b?.38:1.61,v,2,green),2,[x,-1.09,.17])
        }
        result(a,union?'A ∪ B = {a,b,c,d,e,f}':'A ∩ B = {b,d}')
      }}
  })
}
function positive(union:boolean):Entry{
  return adjust(union?'正数和更大的数合并':'两个严格下限同时成立',['第二条下限',1,4,2],['正数','抬高下限','比较'],n=>({
    steps:['第一组包含所有正数，不含零。','第二组要求严格大于'+n+'，它包含于第一组。',union?'合并取范围大的，仍是所有大于零的实数。':'同时满足就取范围小的，结果仍要求严格大于'+n+'。'],
    demo:a=>{
      const X=axis(a,-1,6,-1.19)
      half(a,X(0),1.77,1,false,0,sky)
      half(a,X(n),.76,1,false,1,gold)
      half(a,X(union?0:n),-.29,1,false,2,green)
      result(a,(union?'A ∪ B = (0':'A ∩ B = ('+n)+', +∞)')
    }
  }))
}
function electives(union:boolean):Entry{
  return adjust(union?'选了至少一项球类课的学生':'两门球类课都选了的学生',['同时选两门的人数',0,3,2],['羽毛球','乒乓球','数人数'],n=>({
    steps:['有三人选了羽毛球。','另有一人只选乒乓球，原来三人中还有'+n+'人也选了乒乓球。',union?'两张名单合并，选过至少一门的共有4人，同时选的只算一次。':'只有两门都选的才在交集里，一共'+n+'人。'],
    demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*2.06
        const p=a.actor(x,.67,i<3?sky:gold,i<3?0:1,'学生'+(i+1),.54)
        if(i<3){
          a.ring(x-.36,1.85,0,.223,sky,0,'羽毛球拍')
          a.rod([x-.36,1.62,0],[x-.36,1.34,0],.036,wood,0)
        }
        if(i<n||i===3){
          a.ball(x+.32,1.85,0,.186,gold,1,'乒乓球')
          a.rod([x+.32,1.61,0],[x+.32,1.35,0],.036,wood,1)
        }
        if(i<n||union)a.move(p,2,[x,-.73,.12],.17)
      }
      a.box(0,-1.46,0,7.93,.13,.74,green,2,'结果队列')
      result(a,union?'A ∪ B   4 人':'A ∩ B   '+n+' 人')
    }
  }))
}
function small(second:boolean):Entry{
  return adjust(second?'去掉三到六后还剩什么':'小于九的自然数去掉一二三',['严格上界',7,10,9],['从零排','圈出原集','读补集'],n=>{
    const U=range(n),set=second?[3,4,5,6]:[1,2,3],rest=U.filter(i=>!set.includes(i))
    return {steps:['自然数从零开始，小于'+n+'，最大是'+(n-1)+'。','去掉'+set.join('、')+'。','补集是'+rest.join('、')+'，不要漏掉零。'],
      demo:a=>{
        for(const i of U){
          const x=(i-(n-1)/2)*.87,b=bead(a,x,1.25,String(i))
          if(set.includes(i))a.ring(x,1.25,0,.391,gold,1,'从全集中去掉')
          else a.move(b,2,[x,-.89,.16],.34)
        }
        result(a,(second?'Bᶜ':'Aᶜ')+' = {'+rest.join(', ')+'}')
      }}
  })
}
function seven(k:number):Entry{
  return adjust(['七及以上的补集','取补之后再与全集相交','分界点两侧能覆盖全部实数吗'][k],['含端点的下界',5,9,7],['实数范围','取反','核验'],n=>({
    steps:['原集合从'+n+'开始，包含这个端点。','补集在左边，不含'+n+'。',['所以补集是所有严格小于'+n+'的实数。','补集本来就包含于全集，再交一次全集，结果不变。','每个实数要么在左边，要么在右边，分界点由右边收下。并集是全体实数。'][k]],
    demo:a=>{
      const X=axis(a,3,11,-1.18)
      half(a,X(n),1.73,1,true,0,sky)
      half(a,X(n),.68,-1,false,1,gold)
      if(!k)a.move(a.ring(X(n),1.73,.18,.232,red,2,'补集不取端点'),2,[X(n),.68,.18])
      else{
        half(a,X(n),-.32,-1,false,2,green)
        if(k===2)half(a,X(n),-.32,1,true,2,green)
      }
      result(a,k===2?'A ∪ Aᶜ = R':(k?'Aᶜ ∩ U':'Aᶜ')+' = (−∞, '+n+')')
    }
  }))
}
function subsets(union:boolean):Entry{
  return adjust(union?'并入后原集合不变的八个候选':'与三元集合相交后保留自身',['候选编号',1,8,4],['三个元素','选或不选','反向排除'],n=>{
    const list=range(3).filter(i=>((n-1)>>i)&1)
    return {steps:['给定前三个英文字母组成的集合。',list.length?'第'+n+'组取第'+list.map(i=>i+1).join('、')+'号字母。':'第一组是空集。',
      (union?'要让并集不增加元素':'要让相交后一个元素都不丢')+'，只能选这三个字母的子集。一共八组。'],
      demo:a=>{
        for(const i of range(3)){
          const x=(i-1)*2.22,v='abc'[i]
          bead(a,x,1.62,v)
          if(list.includes(i))a.move(bead(a,x,1.62,v,1,gold),1,[x,.19,.17])
          else a.ring(x,.19,0,.31,cream,1,'未选')
          if(union||list.includes(i))a.move(bead(a,x,union?1.62:.19,v,2,green),2,[x,-1.13,.17])
          if(union&&list.includes(i))a.rod([x,.58,0],[x,1.23,0],.041,gold,2,'合并重复')
        }
        if(!union&&!list.length)a.ring(0,-1.13,0,.45,green,2,'空集')
        result(a,(union?'A ∪ B = A    B = ':'A ∩ C = C    C = ')+(list.length?'{'+list.map(i=>'abc'[i]).join(', ')+'}':'∅'))
      }}
  })
}
function parity(even:boolean):Entry{
  return adjust(even?'偶数在整数集内取补':'奇数在整数集内取补',['检查的整数',-4,4,-3],['限定整数','剔除一类','检查另一类'],n=>{
    const inSet=(n%2===0)===even
    return {steps:['全集是整数，包括负整数和零。图上截取负四到四。','去掉所有'+(even?'偶数，零也一起去掉。':'奇数，零仍要保留。'),
      '补集是全体'+(even?'奇数。':'偶数。')+String(n).replace('-','负')+(inSet?'被去掉。':'在补集内。')],
      demo:a=>{
        for(const j of range(9)){
          const v=j-4,x=v*.94,drop=(v%2===0)===even
          const b=bead(a,x,1.45,signed(v),0,drop?gold:sky)
          if(!drop)a.move(b,1,[x,-.83,.14])
          if(v===n)a.ring(x,drop?1.45:-.83,.11,.43,drop?red:green,2,'检查 '+v)
        }
        result(a,even?'Aᶜ = {2k + 1 | k ∈ Z}':'Bᶜ = {2k | k ∈ Z}')
      }}
  })
}
function determine(union:boolean):Entry{
  return adjust(union?'并成二到五时能不能只在四处相接':'交集是三到四时如何倒推起点',['第二段左端',1,4,union?4:3],['固定一段','移动另一段','检查要求'],n=>({
    steps:['第一段严格在二和四之间。','第二段从'+n+'之后一直到五之前。'+(n===4?'两段都不取四。':'两段有重叠。'),
      union?(n===4?'缺少四。':n<2?'向左超出了二。':'并集正好是二到五的开区间。')+'所以左端至少是二，又必须小于四。':(n===3?'左端恰好是三。':'这时交集不符合要求。')+'要让公共部分从三之后开始，第二段左端只能是三。'],
    demo:a=>{
      const X=axis(a,0,6,-1.23)
      interval(a,X(2),X(4),1.73,false,false,0,sky)
      interval(a,X(n),X(5),.69,false,false,1,gold)
      if(n===4){
        if(union){
          interval(a,X(2),X(4),-.31,false,false,2,green)
          interval(a,X(4),X(5),-.31,false,false,2,green)
        }
        a.ring(X(4),-.31,.2,.25,red,2,'四缺失')
      }else interval(a,X(union?Math.min(2,n):Math.max(2,n)),X(union?5:4),-.31,false,false,2,green)
      result(a,union?'A ∪ B = (2, 5)  ⇔  2 ≤ a < 4':'A ∩ B = (3, 4)  ⇔  a = 3')
    }
  }))
}
export const joinPracticeB:Entry[]=[
  letters(false),letters(true),positive(false),positive(true),electives(false),electives(true),
  small(false),small(true),seven(0),seven(1),seven(2),
  adjust('交集一定包含于并集吗',['共同元素个数',0,3,1],['取一个公共点','至少满足一个','没有公共点呢'],n=>({
    steps:['两组各有三个元素，共有'+n+'个相同的。','只要一个点同时在两组里，就一定至少在其中一组里。','即使没有共同点，空集也包含于并集。因此这个包含关系总成立。'],
    demo:a=>{
      for(const d of [-1,1]){
        a.ring(d*1.25,.64,0,1.61,d<0?sky:gold,0,'集合')
        for(const i of range(3-n))a.ball(2*d,1.48-i*.84,.09,.22,d<0?sky:gold,0,'独有元素')
      }
      for(const i of range(n))a.ball(0,.64+.54*(i-(n-1)/2),.14,.186,green,0,'公共元素')
      a.ring(0,.64,.25,.82,green,1,'检查交集')
      segment(a,-2.87,2.87,-1.39,2,gold,'并集覆盖所有点')
      result(a,'A ∩ B ⊆ A ∪ B')
    }
  })),
  subsets(true),subsets(false),parity(true),parity(false),
  adjust('补集只剩一时怎样确定参数',['代入参数',-2,2,-1],['查全集','排除正根','代回'],n=>({
    steps:['全集列了二、四和参数的平方。补集含一，所以参数的平方只能是一。','取正一时，加三又得到四，集合漏掉了二，补集就不止一个数。','负一加三等于二，验算补集正好只有一。'+(n===-1?'当前代入正确。':'当前代入不满足。')],
    demo:a=>{
      const X=axis(a,0,5,-1.11)
      for(const v of new Set([2,4,n*n]))bead(a,X(v),1.61,String(v))
      for(const v of new Set([4,n+3]))a.move(bead(a,X(v),1.61,String(v),1,gold),1,[X(v),.42,.17])
      for(const v of new Set([2,4,n*n]))if(v!==4&&v!==n+3)a.ring(X(v),1.61,0,.434,n===-1?green:red,2,'剩余的数')
      a.ring(X(1),-.58,.13,.24,n===-1?green:red,2,'要求只剩一')
      result(a,'a = '+signed(n)+'    a² = '+n*n+'    a + 3 = '+(n+3))
    }
  })),
  determine(false),determine(true)
]
