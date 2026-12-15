import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,signed,segment } from './mathLab.ts'
import { bead,endPoint } from './setLabB.ts'
import { sky,gold,green,range,cream,red,blue } from './stage.ts'

export function half(a:Stage,x:number,y:number,d:number,closed:boolean,s:number,c:number){
  segment(a,x+d*(closed?0:.13),d*4.04,y,s,c,d>0?'向右无限延伸':'向左无限延伸')
  endPoint(a,x,y,closed,s,c)
  a.path([[d*3.82,y-.14],[d*4.14,y],[d*3.82,y+.14]],c,s)
}
function flip(kind:number):Entry{
  const ops=['并起来','取公共部分','再取一次补集']
  return adjust('从集合和它的补集出发 · '+ops[kind],['第一组选到几',1,5,3],['给定全集','划分','检查'],n=>({
    steps:['把一到六作为全集，取前'+n+'个数为第一组。','剩下的'+(6-n)+'个数就是补集。每个数都恰好属于一组。',
      ['合在一起，六个数都在，所以并集等于全集。','没有哪个数既在第一组又在它的补集中，交集是空集。','在全集里去掉第二组，只剩原来的第一组。'][kind]],
    demo:a=>{
      for(const i of range(6)){
        const x=(i-2.5)*1.33,first=i<n,y=first?1.56:.23
        const b=bead(a,x,1.56,String(i+1),0,first?sky:gold)
        a.move(b,1,[x,y,.17])
        if(kind===1)a.ring(x,first?.23:1.56,.07,.32,red,2,'另一组没有这个数')
        else if(!kind||first)a.move(bead(a,x,y,String(i+1),2,green),2,[x,-1.18,.18])
      }
      a.rod([-3.92,.89,0],[3.92,.89,0],.032,cream,1,'分成两组')
      result(a,['A ∪ Aᶜ = U','A ∩ Aᶜ = ∅','(Aᶜ)ᶜ = A'][kind])
    }
  }))
}
function natural(kind:number):Entry{
  return adjust(['平方不超过上界的自然数取补','两倍为正又不超上界时取补','两个补集合并怎样去重','两个条件先同时满足再取补'][kind],['自然数全集上界',4,8,7],['限定全集','核对条件','取结果'],n=>{
    const U=range(n+1),A=U.filter(v=>v*v<=n),B=U.filter(v=>v>0&&v*2<=n)
    const I=A.filter(v=>B.includes(v)),C=U.filter(v=>!A.includes(v)),D=U.filter(v=>!B.includes(v))
    const rows=[[U,A,C],[U,B,D],[C,D,U.filter(v=>C.includes(v)||D.includes(v))],[U,I,U.filter(v=>!I.includes(v))]][kind]
    const names=[['U','A','Aᶜ'],['U','B','Bᶜ'],['Aᶜ','Bᶜ','并集'],['U','交集','交的补']][kind]
    return {steps:['全集是从零到'+n+'的所有自然数。'+(kind===2?'先取第一组的补集，得到'+C.join('、')+'。':''),
      ['平方不超过'+n+'的有'+A.join('、')+'。','两倍大于零且不超过'+n+'的有'+B.join('、')+'。注意零不满足。','第二组的补集是'+D.join('、')+'。','平方不超过上界，同时两倍为正且不超过上界，留下'+I.join('、')+'。'][kind],
      (kind===2?'合起来，重复的只取一次，得到':'在全集里去掉第二行，得到')+rows[2].join('、')+'。'],
      demo:a=>{
        rows.forEach((row,s)=>{
          const y=1.58-1.27*s
          a.label(names[s],[-3.94,y],s,.34)
          for(const v of U){
            const x=.4+(v-n/2)*.84
            if(kind===3&&s===1){
              if(A.includes(v))a.ball(x-.12,.9,0,.078,sky,1,'满足平方条件')
              if(B.includes(v))a.ball(x+.12,.9,0,.078,gold,1,'满足两倍条件')
            }
            if(row.includes(v)){
              const b=bead(a,x,y+.42,String(v),s,[sky,gold,green][s])
              a.move(b,s,[x,y,.18],.13)
            }else a.ring(x,y,.1,.274,blue,s,'这一行排除 '+v,.031)
          }
        })
        result(a,['Aᶜ','Bᶜ','Aᶜ ∪ Bᶜ','(A ∩ B)ᶜ'][kind]+' = {'+rows[2].join(', ')+'}')
      }}
  })
}
function distribute(outerUnion:boolean):Entry{
  return adjust(outerUnion?'交集再并第三组能拆开吗':'并集再交第三组能拆开吗',['所在区域编号',0,7,outerUnion?5:6],['定位','先算左边','再算右边'],n=>{
    const A=!!(n&1),B=!!(n&2),C=!!(n&4)
    const lhs=outerUnion?(A&&B)||C:(A||B)&&C
    const r1=outerUnion?A||C:A&&C,r2=outerUnion?B||C:B&&C
    const verdict=(v:boolean)=>v?'入选':'不入选'
    return {steps:['选中点'+(A?'在':'不在')+'甲中，'+(B?'在':'不在')+'乙中，'+(C?'在':'不在')+'丙中。',
      (outerUnion?'先看甲乙是否同时满足，再看丙能否单独满足。':'甲乙至少满足一个，还必须满足丙。')+'左边'+verdict(lhs)+'。',
      (outerUnion?'分别与丙求并，再取两组共有的。':'分别与丙求交，再合并。')+'右边'+verdict(outerUnion?r1&&r2:r1||r2)+'。换遍八种归属，两边都一致。'],
      demo:a=>{
        const points=[[-2.34,-1.3],[-1.84,1.19],[1.84,1.19],[0,1.37],[0,-1.33],[-1,-.28],[1,-.28],[0,.37]]
        for(const [i,[x,y]] of [[-.97,.89],[.97,.89],[0,-.54]].entries()){
          a.ring(x,y,0,1.36,[sky,gold,green][i],0,['甲','乙','丙'][i],.037)
        }
        for(const [i,[x,y]] of points.entries())a.ball(x,y,.15,i===n?.19:.083,i===n?cream:blue,0,'区域 '+i)
        const [x,y]=points[n]
        for(const [i,[u,v]] of points.entries()){
          const inPair=outerUnion?(i&3)===3:(i&3)!==0
          if(inPair)a.ring(u,v,.16,.237,cream,1,'左式括号内的区域',.024)
        }
        a.move(a.ball(x,y,.22,.18,lhs?green:red,1,'左式'),1,[-3.38,.43,.22],.61)
        for(const d of [-1,1])a.ball(3.44,1.34+.33*d,.2,.17,(d<0?r1:r2)?green:red,2,'右侧分组')
        a.move(a.ball(x,y,.22,.18,(outerUnion?r1&&r2:r1||r2)?green:red,2,'右式'),2,[3.44,.43,.22],.26)
        a.label('左式',[-3.38,-.16],1,.4)
        a.label('右式',[3.44,-.16],2,.4)
        result(a,outerUnion?'(A ∩ B) ∪ C = (A ∪ C) ∩ (B ∪ C)':'(A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C)')
      }}
  })
}
export const complementReviewB:Entry[]=[
  adjust('二十名外语组和八名数学组如何去重',['两组都参加的人数',0,8,4],['数两组','对齐同名','减去重计'],n=>({
    steps:['外语组二十人，数学组八人。先按两张名单摆出二十八颗珠子。','其中有'+n+'人两组都参加。这些人各被算了两次。','每对重名只扣一次，实际共有'+(28-n)+'人。'],
    demo:a=>{
      for(const i of range(20))a.ball((i%10-4.5)*.8,1.71-.79*Math.floor(i/10),.13,.23,i<n?green:sky,0,'外语组')
      for(const i of range(8)){
        const x=(i-4.5)*.8,b=a.ball(x,-1.16,.21,.234,gold,0,'数学组')
        if(i<n){
          a.move(b,1,[x,1.71,.38],.28)
          a.animate(2,t=>{b.scale.setScalar(1-t)})
        }
      }
      a.rod([-3.93,-.11,0],[3.92,-.11,0],.037,cream,1,'两张名单')
      segment(a,-3.9,-3.9+7.8*(28-n)/28,-1.69,2,green,'去重后的人数')
      result(a,'20 + 8 − '+n+' = '+(28-n))
    }
  })),
  adjust('有限集合并集的元素个数公式',['两个集合的公共元素数',0,5,2],['拆成三份','看加法','减回一次'],n=>({
    steps:['甲有七项，乙有五项。'+(n?'中间的'+n+'项属于两边。':'两组不重叠。'),'直接相加，独有的各算一次，公共部分算两次。','减去一次公共部分，并集有'+(12-n)+'项。换成任意两个有限集合，道理相同。'],
    demo:a=>{
      for(const i of range(7)){
        const x=-3.63+i*.635
        a.box(x,1.59,0,.576,.51,.45,i>=7-n?green:sky,0,'甲')
        a.move(a.box(x,1.59,.16,.576,.51,.45,i>=7-n?green:sky,2,'甲中保留'),2,[x,-1.17,.19])
      }
      for(const i of range(5)){
        const x=-3.63+(7-n+i)*.635
        a.box(x,.47,0,.576,.51,.45,i<n?green:gold,1,'乙')
        if(i>=n)a.move(a.box(x,.47,.16,.576,.51,.45,gold,2,'乙独有'),2,[x,-1.17,.19])
      }
      result(a,'|A ∪ B| = |A| + |B| − |A ∩ B| = '+(12-n))
    }
  })),
  adjust('不在男生集合中就一定是本校女生吗',['校内男生人数',1,4,3],['划定范围','校内剔除','看校外'],n=>({
    steps:['按题中的两组划分，全校五人，男生有'+n+'人。框外还有一位校外同学。','只在框里去掉男生，剩下'+(5-n)+'人是女生。','校外的人即使不在本校男生名单里，也不属于这个补集。先限定全集很重要。'],
    demo:a=>{
      a.path([[-4,-1.44],[-4,2],[2.39,2],[2.39,-1.44],[-4,-1.44]],cream,0,.037,'校内')
      for(const i of range(5)){
        const x=-3.27+i*1.24
        a.move(a.actor(x,1.05,i<n?sky:gold,0,i<n?'男生':'女生',.49),1,[x,i<n?1.05:-.58,0],.24)
      }
      a.actor(3.41,.2,red,0,'校外同学',.65)
      a.ring(3.41,.2,.19,.78,red,2,'不在全集内')
      result(a,'校内女生 = '+(5-n)+' 人')
    }
  })),
  adjust('奇数在有限全集中的补集',['全集最大正整数',3,8,6],['摆出全集','挑出奇数','读剩余'],n=>({
    steps:['只看一到'+n+'的正整数。','把其中的奇数挑出去。','剩下'+range(Math.floor(n/2)).map(i=>i*2+2).join('、')+'。不在全集内的偶数也不能补进来。'],
    demo:a=>{
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.02
        const b=bead(a,x,.47,String(i+1),0,i%2?green:sky)
        a.move(b,i%2?2:1,[x,i%2?-1.08:1.62,.18])
      }
      result(a,'U 内去掉所有奇数')
    }
  })),
  flip(0),flip(1),flip(2),
  natural(0),natural(1),natural(2),natural(3),
  adjust('向右开射线的补集含不含分界点',['开端点',-3,2,-1],['严格大于','取另一侧','补上端点'],n=>({
    steps:['原集合只取比'+String(n).replace('-','负')+'大的实数。','小于分界点的数都不在原集合里。','补集还包括'+String(n).replace('-','负')+'，因此右端要用闭括号。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.07)
      half(a,X(n),1.46,1,false,0,sky)
      half(a,X(n),.16,-1,false,1,gold)
      a.move(a.ball(X(n),1.46,.17,.129,green,2,'收入端点'),2,[X(n),.16,.17])
      result(a,'(−∞, '+signed(n)+']')
    }
  })),
  adjust('向左闭射线取补为什么换成圆括号',['闭端点',-2,3,2],['不大于','选右侧','去端点'],n=>({
    steps:['原集合是不大于'+String(n).replace('-','负')+'的实数。','补集只在分界点的右侧。','原集合已经收下这个端点，补集不包括它。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.07)
      half(a,X(n),1.45,-1,true,0,sky)
      half(a,X(n),.14,1,false,1,gold)
      a.move(a.ring(X(n),1.45,.18,.241,red,2,'端点排除'),2,[X(n),.14,.18])
      result(a,'('+signed(n)+', +∞)')
    }
  })),
  distribute(false),distribute(true)
]
