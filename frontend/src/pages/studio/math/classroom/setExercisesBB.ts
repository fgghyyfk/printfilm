import type { Entry } from './books.ts'
import { adjust,axis,result,signed } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { sky,gold,green,red,cream,range,blue } from './stage.ts'

function three(k:number):Entry{
  const U=range(9),A=[0,2,4,6,8],B=[0,1,2,3,4,5],C=[4,5,6]
  const first=k%2===1,second=k===1||k===2
  const temp=U.filter(v=>first?A.includes(v)||B.includes(v):A.includes(v)&&B.includes(v))
  const out=U.filter(v=>second?temp.includes(v)||C.includes(v):temp.includes(v)&&C.includes(v))
  return adjust(['三组都要有的数','三组选一组就够的数','先找共同项再加入第三组','先收集前两组再用第三组筛选'][k],['跟踪的数',0,8,4],['先处理甲乙','加入丙','得到结果'],n=>({
    steps:['甲是零到八的偶数，乙从零到五。先求'+(first?'并':'交')+'，得到'+temp.join('、')+'。','丙含四、五、六。现在检查'+n+'，它'+(C.includes(n)?'在':'不在')+'丙中。',
      (second?'再合并后得到':'再取交集后剩下')+out.join('、')+'。'+n+(out.includes(n)?'入选。':'不入选。')],
    demo:a=>{
      for(const v of U){
        const x=(v-4)*.938
        if(A.includes(v))a.ball(x-.14,2.01,0,.115,sky,0,'甲含 '+v)
        if(B.includes(v))a.ball(x+.14,2.01,0,.115,cream,0,'乙含 '+v)
        if(temp.includes(v))bead(a,x,1.38,String(v),0,sky)
        if(C.includes(v))bead(a,x,.17,String(v),1,gold)
        if(n===v)a.move(a.ring(x,1.38,.1,.413,cream,1,'检查 '+n),1,[x,.17,.1])
        if(out.includes(v))a.move(bead(a,x,temp.includes(v)?1.38:.17,String(v),2,green),2,[x,-1.09,.17])
      }
      result(a,['A ∩ B ∩ C','A ∪ B ∪ C','(A ∩ B) ∪ C','(A ∪ B) ∩ C'][k]+' = {'+out.join(', ')+'}')
    }
  }))
}
function alphabet(union:boolean):Entry{
  return adjust(union?'五个字母中哪些可以并入甲':'五个字母中哪些和甲相交后原样留下',['候选子集编号',1,8,6],['给定全集','排除后两项','枚举'],n=>{
    const v=range(3).filter(i=>((n-1)>>i)&1)
    return {steps:['全集是前五个字母，甲只取前三个。','如果乙含第四或第五个字母，'+(union?'并集就会比甲大。':'交集就会比乙少。'),'前三个可以自由选，共八种。第'+n+'组'+(v.length?'选第'+v.map(i=>i+1).join('、')+'个。':'是空集。')],
      demo:a=>{
        for(const i of range(5)){
          const x=(i-2)*1.65
          bead(a,x,1.58,'abcde'[i],0,i<3?sky:gold)
          if(i>2)a.rod([x-.35,1.19,.46],[x+.35,1.97,.46],.048,red,1,'不能选')
          if(v.includes(i))a.move(bead(a,x,1.58,'abc'[i],1,gold),1,[x,.18,.17])
          if(i<3&&(union||v.includes(i)))a.move(bead(a,x,union?1.58:.18,'abc'[i],2,green),2,[x,-1.14,.17])
        }
        if(!v.length&&!union)a.ring(0,-1.14,.1,.45,green,2,'交集为空')
        result(a,'B = '+(v.length?'{'+v.map(i=>'abc'[i]).join(', ')+'}':'∅')+(union?'    A ∪ B = A':'    A ∩ B = B'))
      }}
  })
}
const U=range(8).map(i=>i+1),A=[3,4,5],B=[4,7,8]
const comp=(l:number[])=>U.filter(i=>!l.includes(i))
const AC=comp(A),BC=comp(B)
function complements(k:number):Entry{
  const rows=[[U,A,AC],[U,B,BC],[AC,BC,AC.filter(i=>BC.includes(i))],[AC,BC,U.filter(i=>AC.includes(i)||BC.includes(i))]][k]
  return adjust(['一到八去掉中间三个数','一到八去掉四七八','两个补集里都有哪些数','两个补集至少出现一次的数'][k],['对照整数',1,8,4],['取第一排','看第二排','读第三排'],n=>({
    steps:[k<2?'全集是从一到八的整数。':'甲的补集是'+AC.join('、')+'。','第二排是'+rows[1].join('、')+'，'+n+(rows[1].includes(n)?'在':'不在')+'这一排。',(k<2?'去掉第二排后留下':k===2?'两排都有的是':'两排合起来是')+rows[2].join('、')+'。'],
    demo:a=>{
      rows.forEach((row,s)=>{
        const y=1.64-1.39*s
        for(const v of U){
          const x=(v-4.5)*1.02
          if(row.includes(v))a.move(bead(a,x,y+.36,String(v),s,[sky,gold,green][s]),s,[x,y,.19])
          else a.ring(x,y,.1,.24,blue,s,'缺少 '+v,.024)
        }
      })
      a.move(a.ring((n-4.5)*1.02,.25,.1,.453,cream,1,'跟踪候选'),2,[(n-4.5)*1.02,-1.14,.1])
      result(a,['Aᶜ','Bᶜ','Aᶜ ∩ Bᶜ','Aᶜ ∪ Bᶜ'][k]+' = {'+rows[2].join(', ')+'}')
    }
  }))
}
function deMorgan(union:boolean):Entry{
  return adjust(union?'并集取补能否改成两个补集取交':'交集取补能否改成两个补集取并',['检查的整数',1,8,union?6:4],['原式','分别取反','对齐验算'],n=>{
    const left=comp(U.filter(v=>union?A.includes(v)||B.includes(v):A.includes(v)&&B.includes(v)))
    const right=U.filter(v=>union?AC.includes(v)&&BC.includes(v):AC.includes(v)||BC.includes(v))
    return {steps:['先求'+(union?'并':'交')+'，再从一到八中取补，得到'+left.join('、')+'。',union?'一个数不在并集，就必须两组都不在。':'一个数不在交集，就至少有一组不在。','另一种算法得到'+right.join('、')+'。两行都'+(left.includes(n)?'保留':'排除')+n+'。'],
      demo:a=>{
        for(const v of U){
          const x=(v-4.5)*1.03
          if(left.includes(v))bead(a,x,1.52,String(v),0)
          else a.ring(x,1.52,0,.266,red,0,'原式排除')
          for(const d of [-1,1])a.ball(x+.16*d,.22,0,.131,(d<0?AC:BC).includes(v)?green:red,1,d<0?'甲的补集':'乙的补集')
          if(right.includes(v))a.move(bead(a,x,.22,String(v),2,green),2,[x,-1.13,.16])
          else a.ring(x,-1.13,0,.266,red,2,'变形后排除')
          if(v===n)a.rod([x,1.13,0],[x,-.73,0],.026,gold,2,'对照同一列')
        }
        result(a,union?'(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ':'(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ')
      }}
  })
}
export const setExercisesBB:Entry[]=[
  three(0),three(1),three(2),three(3),alphabet(true),alphabet(false),
  adjust('补集恰是前三个字母时原集有几种',['检查第几个字母',1,5,5],['查全集','划去补集','核实唯一性'],n=>({
    steps:['全集里五个字母按顺序排列。','已知补集为前三个，取第'+n+'个看，'+(n<=3?'它在补集中，原集不能取。':'补集没有它，原集必须取。'),'第四和第五个必须全取，只有这一种选择。'],
    demo:a=>{
      for(const i of range(5)){
        const x=(i-2)*1.64
        a.move(bead(a,x,1.44,'abcde'[i],0,i<3?sky:green),i<3?1:2,[x,i<3?.21:-1.22,.14])
        if(n===i+1)a.ring(x,i<3?.21:-1.22,0,.441,gold,2,'检查第'+n+'个')
      }
      result(a,'Bᶜ = {a, b, c}    B = {d, e}')
    }
  })),
  complements(0),complements(1),complements(2),complements(3),deMorgan(false),deMorgan(true),
  adjust('同时是两个集合的子集有哪些选择',['候选编号',1,4,4],['先交','自由选','检查四种'],n=>{
    const v=[0,2].filter((_,i)=>((n-1)>>i)&1)
    return {steps:['甲有零一二三，乙有零二四五。要同时包含于两组，只能从零和二里选。','零和二各有两种选择，一共有四种。','第'+n+'种'+['都不选，是空集。','只选零。','只选二。','同时选零和二。'][n-1]],
      demo:a=>{
        for(const i of range(6)){
          const x=(i-2.5)*1.31
          if(i<4)bead(a,x,1.69,String(i))
          if(i%2===0||i===5)bead(a,x,.52,String(i),0,gold)
          if(i===0||i===2){
            a.rod([x,.9,0],[x,1.32,0],.057,green,1,'公共项')
            if(v.includes(i))a.move(bead(a,x,.52,String(i),2,green),2,[x,-1.07,.19])
          }
        }
        if(!v.length)a.ring(0,-1.07,0,.52,green,2,'空集')
        result(a,'C = '+(v.length?'{'+v.join(', ')+'}':'∅'))
      }}
  }),
  adjust('绝对值范围里筛出平方小于十一的自然数',['绝对值严格上限',1,4,3],['开区间','离散点','筛选'],n=>({
    steps:['绝对值小于'+n+'，两侧界点都不能取。','平方小于十一的自然数是零、一、二、三。四的平方已经达到十六。','留下'+range(n).join('、')+'。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.07)
      interval(a,X(-n),X(n),.34,false,false,0,sky)
      for(const v of range(4)){
        const b=bead(a,X(v),1.68,String(v),1,gold)
        if(v<n)a.move(b,2,[X(v),.34,.15])
        else a.ring(X(v),1.68,0,.42,red,2,'不在区间内')
      }
      result(a,'A ∩ B = {'+range(n).join(', ')+'}')
    }
  })),
  adjust('开射线落在闭区间的补集内时参数取何值',['参数',-4,12,4],['分两段取补','检查右端','负数乘法反向'],p=>({
    steps:['从实数中去掉负一到二的闭区间，剩下两段开射线。','待检验的左射线右端是参数的负四分之一，当前'+(p===4?'等于负一，端点不取。':p>4?'小于负一。':'超过负一，含有禁取的负一。'),'右端不能超过负一。乘以负四，不等号反向，参数至少为四。右侧还有一整段，所以是真包含。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.23)
      half(a,X(-1),1.66,-1,false,0,sky)
      half(a,X(2),1.66,1,false,0,sky)
      half(a,X(-p/4),.41,-1,false,1,gold)
      a.label(signed(-p/4),[X(-p/4),-.17],1,.36)
      a.move(a.ring(X(-p/4),.41,.18,.23,p>=4?green:red,2,'对比负一'),2,[X(-p/4),1.66,.18])
      result(a,'−p/4 ≤ −1   ⇔   p ≥ 4')
    }
  }))
]
