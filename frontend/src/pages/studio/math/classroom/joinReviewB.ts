import type { Entry } from './books.ts'
import { type Stage,adjust,result,signed,axis,segment } from './mathLab.ts'
import { bead,interval,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,green,red,gold,range,cream } from './stage.ts'

function score(either:boolean):Entry{
  return adjust(either?'哪位同学要参加座谈':'兴趣小组的两条分数线',['第二科分数',65,75,either?69:70],['第一科','第二科','是否入选'],m=>{
    const first=either?70:80,ok=either?m<70:m>=70
    return {steps:[either?'语文考了七十，没低于七十。还得看英语。':'物理考了八十，正好达到八十的下限。',(either?'英语':'数学')+'考了'+m+'，'+(m<70?'低于':'不低于')+'七十。',
      either?(ok?'至少一科低于七十，需要参加。两科都低于也只算一次。':'两科都不低于七十，不用参加。'):(ok?'两项都达标，可以入组。':'只达到物理要求，不能入组。')],
      demo:a=>{
        for(const [i,v] of [first,m].entries()){
          const x=-3+i*2.41,h=(v-60)*.145
          const y=-1.53+((i?70:first)-60)*.145
          const b=a.box(x,-1.53,0,1.12,h,.69,i?gold:sky,i,'成绩 '+v)
          a.animate(i,t=>{b.position.y=-1.53+t*h/2;b.scale.y=t})
          a.rod([x-.98,y,.48],[x+.98,y,.48],.045,cream,i,'门槛')
          a.label(String(v),[x,h-1.13],i,.44)
        }
        a.move(a.actor(1.43,.35,ok?green:red,2,'判断结果',.83),2,[ok?3.24:1.43,.35,0],.41)
        a.box(3.24,-.66,0,1.53,.14,1,green,2,'入选')
        result(a,either?'语文 < 70  或  英语 < 70':'物理 ≥ 80  且  数学 ≥ 70')
      }}
  })
}
function combine(a:Stage,A:number[],B:number[],union:boolean){
  const values=[...new Set([...A,...B])].sort((l,r)=>l-r)
  const kept=values.filter(v=>union||A.includes(v)&&B.includes(v))
  const x=(i:number)=>(i-(values.length-1)/2)*Math.min(1.61,7.35/values.length)
  for(const [i,v] of values.entries()){
    for(const [s,list] of [A,B].entries()){
      const y=1.72-s*1.17
      if(list.includes(v))bead(a,x(i),y,signed(v),s,s?gold:sky)
      else a.ring(x(i),y,.08,.285,cream,s,'这一行没有 '+v,.025)
    }
    if(!union&&kept.includes(v))a.rod([x(i),.9,.02],[x(i),1.36,.02],.052,green,2,'同时出现')
    if(kept.includes(v))a.move(bead(a,x(i),A.includes(v)?1.72:.55,signed(v),2,green),2,[x(i),-1.09,.17],.22)
    else a.ring(x(i),-1.09,.1,.26,red,2,'没有同时出现')
  }
  result(a,(union?'A ∪ B = ':'A ∩ B = ')+(kept.length?'{'+kept.map(signed).join(', ')+'}':'∅'))
}
function properties(union:boolean):Entry[]{
  const op=union?'并':'交',word=union?'至少出现一次':'在两行都出现'
  return [
    adjust(op+'集换顺序会改变结果吗',['第二组的起点',1,4,2],['排列','换位','对照'],n=>{
      const A=[1,2,3],B=[n,n+1,n+2]
      const vals=union?range(n+2).map(i=>i+1):A.filter(i=>i>=n)
      return {steps:['一二三放上排，从'+n+'开始的三个连续整数放下排。','交换两排，逐列检查哪些数'+word+'。','结果'+(vals.length?'是'+vals.join('、'):'为空集')+'，顺序变了，结果不变。'],
        demo:a=>{
          for(const [j,list] of [A,B].entries())for(const v of list){
            const x=(v-3.5)*1.37,y=j?.24:1.66
            a.move(bead(a,x,y,String(v),0,j?gold:sky),1,[x,1.9-y,.15],j?.3:-.3)
          }
          if(!vals.length)a.ring(0,-1.08,0,.55,red,2,'空集')
          for(const v of vals){
            const x=(v-3.5)*1.37
            bead(a,x,-1.08,String(v),2,green)
            if(!union)a.rod([x,.61,0],[x,1.3,0],.051,green,2,'上下都出现')
          }
          result(a,union?'A ∪ B = B ∪ A':'A ∩ B = B ∩ A')
        }}
    }),
    adjust('集合与自身求'+op,['元素个数',1,5,3],['同一个集合','逐个配对','恢复原集'],n=>({
      steps:['取前'+'零一二三四五'[n]+'个正整数。','把每个元素和自身配对。每对'+(union?'合并后只算一次。':'都满足两边同时出现。'),'一个也没有丢掉，也没多出新数，结果就是原集合。'],
      demo:a=>{
        for(const i of range(n)){
          const x=(i-(n-1)/2)*1.52
          bead(a,x,1.43,String(i+1))
          const b=bead(a,x,-1.1,String(i+1),1,gold)
          if(union)a.move(b,2,[x,1.43,.18])
          else a.move(bead(a,x,1.43,String(i+1),2,green),2,[x,.17,.17])
          a.ring(x,union?1.43:.17,.13,.441,green,2,'原来的元素')
        }
        result(a,union?'A ∪ A = A':'A ∩ A = A')
      }
    })),
    adjust('和空集求'+op+'会剩下什么',['原集合的元素数',1,5,4],['左圈有数','右圈为空','检查结果'],n=>({
      steps:['左圈里有'+n+'个数。','右圈是空集，里面什么也没有。',union?'没有新增的数，原集合不变。换顺序也一样。':'找不到两边都有的数，交集是空集。换顺序也一样。'],
      demo:a=>{
        for(const d of [-1,1])a.ring(d*2,.77,0,1.31,d<0?sky:gold,d<0?0:1,'集合')
        for(const i of range(n)){
          const t=2*i*Math.PI/n,x=-2+.79*Math.cos(t),y=.77+.79*Math.sin(t)
          a.ball(x,y,.16,.23,sky,0,'原集合成员')
          if(union)a.move(a.ball(x,y,.16,.24,green,2,'保留'),2,[(i-(n-1)/2)*1.06,-1.25,.18])
        }
        if(!union)a.ring(0,-1.11,.08,.56,red,2,'没有公共元素')
        result(a,union?'A ∪ ∅ = A':'A ∩ ∅ = ∅')
      }
    })),
    adjust('从'+op+'集结果反推包含',['甲选到几',1,5,3],['列出甲乙','比较结果','反过来想'],n=>({
      steps:['甲取从一到'+n+'的正整数，乙从一取到四。',n>4?(union?'合并使乙增加了五。':'求交时甲会丢掉五。'):(union?'甲都在乙中，合并仍是乙。':'甲都在乙中，交集就是甲。'),
        union?'如果并集等于乙，甲不能增加新元素，所以甲包含于乙。':'如果交集等于甲，甲不能丢掉任何元素，所以甲包含于乙。'],
      demo:a=>combine(a,range(n).map(i=>i+1),[1,2,3,4],union)
    }))
  ]
}
function overlap(union:boolean):Entry{
  return adjust(union?'两区间合并后哪边取端点':'两区间重叠时谁规定左端',['第二段左端',-2,0,-2],['第一段','第二段','叠在一起'],n=>({
    steps:['第一段从负三到一，两个端点都不取。','第二段从'+String(n).replace('-','负')+'到三，两个端点都取。',union?'两段有重合，连成一段。从负三之后开始，一直取到三。':'公共部分左端取到'+String(n).replace('-','负')+'，右端的一不在第一段里。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.25)
      interval(a,X(-3),X(1),1.78,false,false,0,sky)
      interval(a,X(n),X(3),.72,true,true,1,gold)
      interval(a,X(union?-3:n),X(union?3:1),-.35,!union,union,2,green)
      result(a,union?'A ∪ B = (−3, 3]':'A ∩ B = ['+signed(n)+', 1)')
    }
  }))
}
export const joinReviewB:Entry[]=[
  score(false),
  adjust('两个列表里哪些数出现两遍',['第一行取到',2,6,5],['第一行','对齐第二行','取共同项'],n=>{
    const B=[3,4,5,6,8],C=B.filter(v=>v<=n)
    return {steps:['第一行列出从一到'+n+'的整数。','第二行列出三、四、五、六、八。相同的数排在同一列。',C.length?'两行都有的数为'+C.join('、')+'。':'每列都缺一颗，交集是空集。'],
      demo:a=>combine(a,range(n).map(i=>i+1),B,false)}
  }),
  adjust('两坐标轴的交集是什么',['横轴上点的横坐标',-3,3,0],['纵坐标为零','横坐标为零','找公共点'],n=>({
    steps:['横轴上的点纵坐标都是零。现在横坐标是'+String(n).replace('-','负')+'。','纵轴上的点横坐标都是零。','两个条件一起满足的只有原点。交集是只含原点的集合，元素是一个有序对。'],
    demo:a=>{
      const p=plot(a,[-4,4,-2,2])
      p.curve(()=>0,-4,4)
      p.mark(n,0,0,cream)
      a.rod(p.point(0,-2),p.point(0,2),.055,gold,1,'纵轴')
      a.move(a.ring(p.X(n),p.Y(0),.18,.21,green,2,'唯一公共点'),2,[p.X(0),p.Y(0),.18])
      result(a,'{(x,y) | y = 0} ∩ {(x,y) | x = 0} = {(0,0)}')
    }
  })),
  ...properties(false),
  adjust('符号相反的一和共同的负数',['第二组另一个数',-4,-2,-3],['对齐正负一','核查负数','列出交集'],n=>({
    steps:['一和负一大小不同，不能配成一对。','上排还有负三，下排另一个数为负'+(-n)+'。',n===-3?'只保留共同的负三，写集合时加上花括号。':'没有相同的数，交集是空集。'],
    demo:a=>combine(a,[1,-3],[-1,n],false)
  })),
  adjust('正奇数和正偶数可能相交吗',['每组取前几项',2,4,4],['奇数','偶数','看余数'],n=>({
    steps:['上排前'+n+'个正奇数，除以二都余一。','下排正偶数除以二都余零。','同一个整数除以二不能有两个不同的余数，所以交集是空集。'],
    demo:a=>{
      for(const i of range(n*2)){
        const x=(i-(n-.5))*1.01,y=i%2?.1:1.57
        bead(a,x,y,String(i+1),i%2,i%2?gold:sky)
        a.move(a.ball(x,y,.22,.16,i%2?gold:sky,2,'余数 '+((i+1)%2)),2,[x,i%2?-1.41:-.82,.19])
      }
      a.label('1',[-4.14,-.82],2,.39)
      a.label('0',[-4.14,-1.41],2,.39)
      result(a,'C ∩ D = ∅')
    }
  })),
  adjust('交集的左右端点分别由谁排除',['第二段右端',1,4,2],['左端约束','右端约束','共同部分'],n=>({
    steps:['第一段大于一且不超过三，所以一不能取。','第二段从负二开始，严格小于'+n+'。',n===1?'没有重叠。':n<=3?'重叠部分从一到'+n+'，两头都不取。':'第二段覆盖整个第一段，三可以取。'],
    demo:a=>{
      const X=axis(a,-3,5,-1.18)
      interval(a,X(1),X(3),1.71,false,true,0,sky)
      interval(a,X(-2),X(n),.66,true,false,1,gold)
      if(n===1)a.ring(X(1),-.38,.18,.35,red,2,'没有共同点')
      else interval(a,X(1),X(Math.min(n,3)),-.38,false,n>3,2,green)
      result(a,n===1?'∅':n===4?'(1, 3]':'(1, '+n+')')
    }
  })),
  adjust('给菱形再加上矩形条件',['菱形的倾斜档位',0,4,3],['等边','调成直角','核验交集'],n=>({
    steps:['四根等长的杆围成菱形，现在偏离竖直方向'+n*12+'度。','保持杆长，令侧边与底边垂直。此时四个角都是直角。','现在既是菱形又是矩形。反过来，每个正方形都满足这两个条件。'],
    demo:a=>{
      const b=2.54,x=-1.69,y=-1.25
      a.rod([x,y,0],[x+b,y,0],.07,sky,0,'固定边')
      for(const dx of [0,b]){
        const arm=a.group(x+dx,y,0,0,'侧边')
        arm.add(a.rod([0,0,0],[0,b,0],.066,sky))
        a.animate(1,t=>{arm.rotation.z=-(1-t)*n*Math.PI/15})
      }
      const top=a.rod([x,y+b,0],[x+b,y+b,0],.07,sky,0,'平移边')
      a.animate(1,t=>{
        const u=(1-t)*n*Math.PI/15
        top.position.set(x+b/2+b*Math.sin(u),y+b*Math.cos(u),0)
      })
      a.path([[x,y+.42],[x+.42,y+.42],[x+.42,y]],gold,1,.039,'直角')
      for(const d of [0,b])a.rod([x+d,y,0],[x+b-d,y+b,0],.033,green,2,'等长对角线')
      result(a,'菱形 ∩ 矩形 = 正方形集合')
    }
  })),
  adjust('在横轴上算第一象限吗',['点的纵坐标',-2,3,0],['横坐标为正','纵坐标为正','同时验证'],n=>({
    steps:['点的横坐标是二，位于纵轴右侧。','纵坐标是'+String(n).replace('-','负')+'。'+(n>0?'在横轴上方。':n?'在横轴下方。':'恰好在横轴上。'),n>0?'两个坐标都大于零，点在第一象限。':'纵坐标没有大于零，点不在第一象限。'],
    demo:a=>{
      const p=plot(a,[-4,4,-3,4])
      p.mark(2,n,0,gold)
      p.project(2,n,0)
      for(const x of [1,2,3])for(const y of [1,2,3])a.ball(p.X(x),p.Y(y),0,.072,sky,1,'两个坐标都为正')
      a.move(a.ring(p.X(2),p.Y(3),.2,.18,n>0?green:red,2,'检查纵坐标'),2,[p.X(2),p.Y(n),.2])
      result(a,'(2, '+signed(n)+')  '+(n>0?'∈':'∉')+'  {(x,y) | x > 0 且 y > 0}')
    }
  })),
  score(true),
  adjust('并集中三为什么只写一遍',['第二行的可变数',1,5,3],['读第一行','读第二行','去重'],n=>{
    const B=[2,4,6,n],A=[1,3,5]
    return {steps:['上排是一、三、五。','下排先放二、四、六，再放'+n+'。','相同的数只算一次。合并后得到从一到六的六个数。'],
      demo:a=>{
        combine(a,A,B,true)
        a.ring((n-3.5)*1.225,.55,.14,.416,gold,1,'本次加入的数')
      }}
  }),
  ...properties(true),
  overlap(false),overlap(true),
  adjust('大于或等于零拆成哪两部分',['待测整数',-3,3,0],['严格大于','补上零','判断或'],n=>({
    steps:['先标出正实数，它们不包括零。','再把只含零的集合并进来。','取'+String(n).replace('-','负')+'，'+(n===0?'它等于零，满足第二项。':n>0?'它大于零，满足第一项。':'两项都不满足。')+'有一项成立就能入选。'],
    demo:a=>{
      const X=axis(a,-4,4,-.9)
      segment(a,.13,4.03,1.42,0,sky,'正实数')
      a.path([[3.8,1.63],[4.12,1.42],[3.8,1.21]],sky,0)
      endPoint(a,0,1.42,false,0,sky)
      a.move(a.ball(0,.21,.2,.12,gold,1,'补零'),1,[0,1.42,.2])
      a.move(a.ring(X(n),-.64,.23,.24,n>=0?green:red,2,'判断非负'),2,[X(n),1.42,.23])
      result(a,'(0, +∞) ∪ {0} = [0, +∞)')
    }
  }))
]
