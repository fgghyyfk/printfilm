import type { Entry } from './books.ts'
import { adjust,result,axis,segment } from './mathLab.ts'
import { interval,endPoint } from './setLabB.ts'
import { cream,sky,gold,green,red } from './stage.ts'

function bounded(title:string,l:number,r:number,left:boolean,right:boolean):Entry{
  const notation=(left?'[':'(')+l+', '+r+(right?']':')')
  return adjust(title,['测试数的两倍',2*l-2,2*r+2,2*r],['左端','右端','联合'],n=>{
    const x=n/2,ok=(x>l||left&&x===l)&&(x<r||right&&x===r)
    return {steps:['左端是'+l+'，'+(left?'包含等号，画实心点。':'不含等号，画空心圈。'),'右端是'+r+'，'+(right?'可以取到，用右方括号。':'不能取到，用右圆括号。'),'测试'+x+'，它'+(ok?'属于':'不属于')+'这个区间。两端相距'+(r-l)+'，开闭不影响长度。'],demo:a=>{
      const X=axis(a,l-1,r+1,-.93)
      endPoint(a,X(l),1.4,left,0)
      endPoint(a,X(r),1.4,right,1)
      segment(a,X(l)+.14,X(r)-.14,1.4,1,sky,'两端之间')
      interval(a,X(l),X(r),.22,left,right,2,green)
      a.move(a.ball(X(x),-.55,.21,.109,ok?cream:red,2,'试验 '+x),2,[X(x),.22,.21])
      result(a,'x ∈ '+notation+'   '+l+(left?' ≤ x':' < x')+(right?' ≤ ':' < ')+r)
    }}
  })
}
function ray(title:string,b:number,d:number,closed:boolean):Entry{
  const op=d>0?(closed?'≥':'>'):(closed?'≤':'<')
  const notation=d>0?(closed?'[':'(')+b+', +∞)':'(−∞, '+b+(closed?']':')')
  return adjust(title,['候选数的两倍',2*b-6,2*b+6,2*b],['边界','方向','归属'],n=>{
    const x=n/2,ok=(x-b)*d>0||closed&&x===b
    return {steps:['实数端点为'+b+'，'+(closed?'取等号，保留实心点。':'不取等号，标为空心圈。'),'从端点向'+(d>0?'右':'左')+'延伸。无穷符号只表示方向，这一侧始终用圆括号。','测试'+x+'，它'+(ok?'属于':'不属于')+'该集合。'],demo:a=>{
      const X=axis(a,b-3,b+3,-.8)
      endPoint(a,0,1.38,closed,0)
      segment(a,d*.14,d*3.82,1.38,1,sky,'无界部分')
      a.path([[d*3.57,1.19],[d*3.91,1.38],[d*3.57,1.57]],cream,1,.039,'继续延伸')
      a.move(a.ball(X(x),-.37,.16,.146,gold,1,'测试点'),2,[X(x),.69,.15])
      a.ring(X(x),.69,.24,.225,ok?green:red,2,'归属')
      result(a,'x '+op+' '+b+'    '+notation)
    }}
  })
}
export const intervalEntryB:Entry[]=[
  bounded('从负二到一 · 图上的两个端点怎样读',-2,1,true,false),
  ray('从七开始的射线 · 哪边有最小值',7,1,true),
  ray('左侧无限 · 右端取等时怎样写',2,-1,true),
  adjust('两倍输入减二分之一 · 不等式怎样变成射线',['测试数的两倍',-3,6,1],['比较','同减','范围'],n=>{
    const x=n/2
    return {steps:['左边是两倍输入减二分之一，右边是原输入。代入'+x+'，左边为'+(n-.5)+'。','两边同减一个输入，方向不变。再加二分之一，得到输入严格大于二分之一。','边界不取。当前'+(n>1?'满足':'不满足')+'不等式，解集向右无限延伸。'],demo:a=>{
      const X=axis(a,-4,6,-.93)
      for(const [i,v] of [n-.5,x].entries()){
        const y=1.61-i*.79
        a.move(a.ball(X(v),y,.15,.141,i?gold:sky,0,'原始数值 '+v),1,[X(v-x),y,.15])
        a.rod([X(v),y-.21,0],[X(v),y+.21,0],.02,cream,0,'原位置')
      }
      a.ring(X(0),.82,.26,.221,cream,1,'右边归零')
      endPoint(a,X(.5),-.09,false,2)
      a.path([[X(.5)+.13,-.09],[X(6),-.09],[X(6)-.21,.1]],green,2,.041,'解集')
      result(a,'2x − 1/2 > x    x ∈ (1/2, +∞)')
    }}
  }),
  bounded('负一到三 · 两边都有等号',-1,3,true,true),
  bounded('零到一 · 只有右端能取到',0,1,false,true),
  bounded('二到五 · 只有左端能取到',2,5,true,false),
  bounded('零到二 · 两边都不包含',0,2,false,false),
  ray('严格小于三 · 无穷符号写在哪一边',3,-1,false),
  ray('不小于二 · 向右延长还要保留谁',2,1,true),
]
