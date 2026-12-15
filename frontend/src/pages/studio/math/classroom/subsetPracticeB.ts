import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,signed,segment } from './mathLab.ts'
import { bead,interval,endPoint } from './setLabB.ts'
import { sky,green,red,gold,range,cream,pi } from './stage.ts'

function ray(a:Stage,x:number,y:number,s:number,c:number,left=false){
  const d=left?-1:1
  segment(a,x+d*(left?.125:0),d*4.04,y,s,c,'射线')
  endPoint(a,x,y,!left,s,c)
  a.path([[3.86*d,y+.16],[4.15*d,y],[3.86*d,y-.16]],c,s)
}
function alignRays(a:Stage,n:number){
  const X=axis(a,-3,5,-1.12)
  ray(a,X(-1),1.59,0,sky)
  ray(a,X(n),.46,1,gold)
  a.move(a.ring(X(n),.46,.18,.24,n>=-1?green:red,2,'下排起点'),2,[X(n),1.59,.18])
  result(a,'[−1, +∞) '+(n===-1?'=':n>-1?'⊋':'⊊')+' ['+signed(n)+', +∞)')
}
function subsets(a:Stage,n:number,forced:boolean){
  const count=forced?8:16
  for(const i of range(count)){
    const x=(i%4-1.5)*2.13,y=(forced?1.11:1.82)-Math.floor(i/4)*(forced?1.77:1.02)
    const vals=range(4).filter(j=>((forced?2*i+1:i)>>j)&1)
    a.box(x,y-.29,0,1.91,.095,.47,forced&&i===7?red:sky,0,'第'+(i+1)+'种')
    if(vals.length===0)a.label('∅',[x,y+.04],0,.42)
    vals.forEach((j,k)=>{
      const b=bead(a,x+(k-(vals.length-1)/2)*.46,y+.32,String(j+(forced?1:0)),i===n-1?1:0,forced&&!j?gold:cream)
      a.size(b,.68)
      a.move(b,1,[b.position.x,y+.03,.17])
    })
    if(i===n-1)a.ring(x,y-.28,.17,.137,gold,1,'当前选择')
    if(forced&&i===7)a.rod([x-.87,y-.22,.54],[x+.87,y+.36,.54],.061,red,2,'不能等于全集')
    if(n===i+1)a.box(x,y-.39,0,1.93,.1,.45,forced&&i===7?red:green,2,'选中这一组')
  }
}
function choices(n:number,start=0){
  return range(4).filter(i=>((n-1)>>i)&1).map(i=>i+start)
}

export const subsetPracticeB:Entry[]=[
  adjust('每增加一个元素子集数怎样变化',['元素总数',1,4,4],['旧子集','各配一份','递推'],n=>({
    steps:['先拿走最后一个元素，剩下的集合共有'+2**(n-1)+'个子集。','每个旧子集都有两种去向，保持原样，或添上新元素。两类不会重复。','得到'+2**n+'个子集。从空集的一种选择开始，每增加一个元素就乘二。'],
    demo:a=>{
      const len=2**(n-1)
      for(const i of range(len)){
        const x=(i-(len-1)/2)*1.05
        a.ring(x,1.41,0,.453,sky,0,'不选新元素')
        a.ring(x,-.85,0,.453,green,1,'选新元素',.035)
        for(const j of range(n-1))if((i>>j)&1){
          const dx=j===0?-.19:.19,dy=j===2?-.19:.19
          a.ball(x+dx,1.41+dy,.12,.127,sky,0)
          a.move(a.ball(x+dx,1.41+dy,.12,.127,sky,1),1,[x+dx,-.85+dy,.12])
        }
        a.move(a.ball(x,.22,.17,.13,gold,2,'新元素'),2,[x-.19,-1.04,.17])
      }
      result(a,'2^'+n+' = '+2**n)
    }
  })),
  adjust('五与只含五的集合填什么符号',['比较的数',3,7,5],['识别左边','打开右边','写符号'],n=>({
    steps:['左边的'+n+'是数。','右边是集合，圈里只有五。',n===5?'五在圈里，写属于。':'这个数不等于五，写不属于。'],
    demo:a=>{
      a.move(bead(a,-3.6,.4,String(n),0,gold),1,[n===5?1:-1.3,.4,.18])
      a.ring(1,.4,0,1.61,sky,1,'单元素集')
      if(n!==5)bead(a,1,.4,'5',1,sky)
      a.ring(1,.4,.17,.52,n===5?green:red,2,'唯一的位置')
      for(const i of range(n))a.ball(-2.3+.35*(i-(n-1)/2),-.88,.12,.13,n===5?green:red,2,'共 '+n+' 个单位')
      result(a,n+(n===5?' ∈ ':' ∉ ')+'{5}')
    }
  })),
  adjust('去掉一个字母后包含号朝哪边',['拿走第几个字母',1,3,2],['摆三颗珠子','拿走一个','比较大小'],n=>({
    steps:['上排三个字母各不相同。','拿走第'+n+'颗，剩下两颗组成第二个集合。','下排每颗都能在上排找到，上排还多一颗。上排真包含下排。'],
    demo:a=>{
      const letters=['a','b','c']
      for(const [i,v] of letters.entries()){
        const x=(i-1)*2
        bead(a,x,1.37,v)
        if(i+1!==n)a.move(bead(a,x,1.37,v,1,green),1,[x,-1,.18])
        else a.ring(x,1.37,.12,.53,gold,2,'只在上排')
      }
      result(a,'{a, b, c} ⊋ {'+letters.filter((_,i)=>i+1!==n).join(', ')+'}')
    }
  })),
  adjust('倒序列举会改变集合吗',['倒排前几颗',2,5,3],['保留原排','交换顺序','查每个元素'],n=>({
    steps:['第一排是从一到'+n+'的整数。','第二排把这'+n+'个数反过来写。','两排元素相同，没有增加或遗漏。集合无序，所以两集合相等。'],
    demo:a=>{
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.54
        bead(a,x,1.35,String(i+1))
        a.move(bead(a,x,1.35,String(i+1),1,gold),1,[-x,-.98,.17],.51)
        a.rod([x,1,0],[-x,-.62,0],.027,green,2,'连同一个数')
      }
      result(a,'{'+range(n).map(i=>i+1).join(',')+'} = {'+range(n).map(i=>n-i).join(',')+'}')
    }
  })),
  adjust('空集和只装零的集合谁更小',['单元素集合中的整数',-2,2,0],['没有成员','加入一个数','区分符号'],n=>({
    steps:['左边的集合有零个元素。','给右边的集合放进'+String(n).replace('-','负')+'，右边就有一个元素。','空集是它的真子集。尤其只装零时，零也算一个元素。'],
    demo:a=>{
      for(const d of [-1,1])a.ring(d*2.05,.05,0,1.36,sky,0,'集合')
      a.move(bead(a,n*1.55,1.81,signed(n),1,gold),1,[2.05,.05,.16])
      a.box(2.05,-1.57,0,1,.17,.5,green,2,'一个元素')
      result(a,'∅ ⊊ {'+signed(n)+'}')
    }
  })),
  adjust('整数集比自然数集多哪些数',['负数到原点的距离',1,4,2],['找自然数','越过零','真包含'],n=>({
    steps:['自然数从零开始，都是整数。','从零向左走'+n+'步，得到负'+n+'。','它是整数却不是自然数。整数集真包含自然数集。'],
    demo:a=>{
      const X=axis(a,-4,4,-.52)
      for(const i of range(5))a.ball(X(i),.04,.12,.154,sky,0,'自然数')
      a.move(a.ball(X(0),.04,.12,.17,gold,1,'负整数'),1,[X(-n),.04,.12],1.4)
      for(const i of range(4))a.ring(X(-i-1),.04,.1,.23,green,2,'负整数')
      result(a,'Z ⊋ N')
    }
  })),
  adjust('在零与一间找非整数的有理数',['一等分成几段',2,6,3],['化为分数','分割单位','证明真包含'],n=>({
    steps:['整数都可以写成分母是一的分数，因而属于有理数集。','把单位线段均分为'+n+'段，取第一段，长度为'+'零一二三四五六'[n]+'分之一。','它在零和一之间，是有理数却不是整数。'],
    demo:a=>{
      const X=axis(a,0,1,-.62)
      for(const i of range(n))a.box(X((i+.5)/n),.44,0,7.6/n-.04,.48,.49,i?sky:gold,1,'一份')
      a.move(a.ball(X(0),-.19,.13,.19,gold,2,'单位分数'),2,[X(1/n),-.19,.13],.33)
      result(a,'0 < 1/'+n+' < 1     Z ⊊ Q')
    }
  })),
  adjust('哪个负分数能区分有理数和自然数',['负分数的分子绝对值',1,5,1],['包含链','试负分数','排除反向'],n=>({
    steps:['自然数都是整数，每个整数又是有理数。','在零的左边标出负的二分之'+n+'，它可以写成两个整数的比。','这个数小于零，不是自然数。有理数集真包含自然数集。'],
    demo:a=>{
      const X=axis(a,-3,3,-.88)
      for(const i of range(4))bead(a,X(i),.91,String(i))
      for(const i of range(n))a.box(X(-.25-i*.5),.12,0,.58,.37,.36,gold,1,'半个单位')
      a.move(a.ball(X(0),1.55,.11,.2,red,2,'负有理数'),2,[X(-n/2),-.39,.16])
      result(a,'−'+n+'/2 ∈ Q     Q ⊋ N')
    }
  })),
  adjust('在实数中找到有理数集以外的点',['正方形边长',1,3,1],['作正方形','转动对角线','辨认无理数'],n=>({
    steps:['有理数都是实数。再作一个边长为'+n+'的正方形。','对角线长是'+n+'倍根号二。把它绕左下角转到数轴上。','根号二是无理数，乘非零整数仍是无理数。实数集真包含有理数集。'],
    demo:a=>{
      const X=axis(a,0,8,-.99),u=X(n)-X(0),x=X(0),y=-.99
      a.path([[x,y],[x,y+u],[x+u,y+u],[x+u,y],[x,y]],sky,0,.052,'正方形')
      const g=a.group(x,y,.12,1,'对角线')
      g.add(a.rod([0,0,0],[u,u,0],.053,gold))
      a.animate(1,t=>{g.rotation.z=-t*pi/4})
      a.ball(x+u*Math.SQRT2,y,.18,.125,green,2,'无理数')
      a.label(String(n)+'√2',[x+u*Math.SQRT2,y+.4],2,.4)
      result(a,'R ⊋ Q')
    }
  })),
  adjust('闭区间零到二能否放进开区间',['开区间右界',1,4,3],['摆闭区间','套开区间','试二'],n=>({
    steps:['零到二，两端都取。','另一个区间从负一到'+n+'，两端都不取。',n>2?'二落在内部，左边还多出负半个单位这个点。闭区间是真子集。':'开区间不含二，闭区间不能完全放进去。'],
    demo:a=>{
      const X=axis(a,-2,5,-.95)
      interval(a,X(0),X(2),1.58,true,true,0,sky)
      interval(a,X(-1),X(n),.4,false,false,1,gold)
      a.move(a.ring(X(2),1.58,.19,.22,n>2?green:red,2,'检查二'),2,[X(2),.4,.19])
      result(a,'[0, 2] '+(n>2?'⊊':'⊈')+' (−1, '+n+')')
    }
  })),
  adjust('半开区间的右端相碰能否包含',['内层右界',3,6,3],['外层到五','内层从二起','看闭点'],n=>({
    steps:['外层取零，不取五。','内层略过二，取到'+n+'。',n<5?'内层落在外层内，零却只在外层。外层真包含内层。':'内层含五，外层不含五，所以外层不能包含内层。'],
    demo:a=>{
      const X=axis(a,0,6,-1.08)
      interval(a,X(0),X(5),1.59,true,false,0,sky)
      interval(a,X(2),X(n),.41,false,true,1,gold)
      a.rod([X(n),.41,.17],[X(n),1.59,.17],.037,n<5?green:red,2,'闭点位置')
      result(a,'[0, 5) '+(n<5?'⊋':'⊉')+' (2, '+n+']')
    }
  })),
  adjust('向右的射线哪条范围更大',['第二段起点',-2,4,2],['固定起点','移动起点','比较覆盖'],n=>({
    steps:['第一条从负一开始，向右无限延伸。','第二条从'+String(n).replace('-','负')+'开始，也取起点。',n===-1?'两条射线相等。':n>-1?'第一条开始得早，真包含第二条。':'第二条开始得早，真包含第一条。'],
    demo:a=>alignRays(a,n)
  })),
  adjust('区间和描述法能否表示同一条射线',['公共上界',0,4,2],['区间','不等式','重合'],n=>({
    steps:['区间向左无限延伸，右边不取'+n+'。','用不等式描述，所有小于'+n+'的实数正好在这条射线上。','两行端点和方向相同，表示的集合相等。'],
    demo:a=>{
      const X=axis(a,-3,5,-1.11)
      ray(a,X(n),1.48,0,sky,true)
      ray(a,X(n),.18,1,gold,true)
      a.move(a.ring(X(n),1.48,.25,.22,green,2,'重合的开端点'),2,[X(n),.18,.25])
      result(a,'(−∞, '+n+') = {x | x < '+n+'}')
    }
  })),
  adjust('零一二三能列出哪些子集',['查看第几种',1,16,6],['四个开关','读取一组','检查遗漏'],n=>{
    const v=choices(n)
    return {steps:['从空集出发，每多考虑一个数，已有结果就翻一倍。','第'+n+'组'+(!v.length?'是空集。':v.length===4?'全部选中。':'选中'+v.join('、')+'。'),'沿四排检查，十六种选择各出现一次。零和其他数一样可以选，也可以不选。'],
      demo:a=>{subsets(a,n,false);result(a,v.length?'{'+v.join(', ')+'}':'∅')}}
  }),
  adjust('两个公差为三的数列为什么差一项',['第二排自然数下标',0,4,1],['从零列举','错一格对齐','看首项'],n=>({
    steps:['上排是自然数的三倍减一，从负一开始。下排是三倍加二，从二开始。','下排取下标'+n+'得到'+(3*n+2)+'，上排改取'+(n+1)+'就得到同一个数。','所有下排元素都能这样对齐，负一只在上排，所以下排是上排的真子集。'],
    demo:a=>{
      for(const i of range(6)){
        const x=(i-2.5)*1.42
        bead(a,x,1.36,signed(i*3-1))
        if(i>0)a.move(bead(a,x-1.42,-.76,signed(i*3-1),1,n===i-1?gold:green),1,[x,-.76,.18],.41)
      }
      a.ring(-3.55,1.36,0,.49,red,2,'负一没有对应项')
      result(a,'3n + 2 = 3(n + 1) − 1     B ⊊ A')
    }
  })),
  adjust('必选一且不能全选剩几组',['查看候选组',1,8,4],['固定一','枚举三项','排除全集'],n=>{
    const v=choices(n*2,1)
    return {steps:['每组必须有一，二、三、四各有选和不选两种可能。','第'+n+'组是'+v.join('、')+'。','八组中最后一组等于全集，不满足真包含，必须排除。剩下七组。'],
      demo:a=>{subsets(a,n,true);result(a,'{'+v.join(', ')+'}   '+(n===8?'排除':'保留'))}}
  }),
  adjust('含参闭射线的起点可以取负一吗',['待定起点',-3,3,-1],['固定外层','检查边界','求取值范围'],n=>({
    steps:['外层包括负一以及右边的所有实数。','内层从'+String(n).replace('-','负')+'开始，'+(n===-1?'此时两条射线相等。':n<-1?'起点已经落在外面。':'整条都落在外层内。'),'题目允许相等，所以起点只需大于或等于负一。'],
    demo:a=>{
      alignRays(a,n)
      a.move(a.ball(-3.8,-.69,.15,.121,gold,2,'允许从负一开始'),2,[-1.9,-.69,.15])
      a.label('a ≥ −1',[2,-.55],2,.44)
    }
  })),
  adjust('四倍自然数和两倍自然数的包含',['自然数下标',0,4,2],['从零起步','改写四倍','举反向例子'],n=>({
    steps:['两倍自然数最小三项是零、二、四。四倍自然数最小三项是零、四、八。','取'+n+'的四倍得到'+4*n+'，也就是'+2*n+'的两倍。一般地，四倍可以写成两倍的两倍。','二在第一组却不在第二组，所以四倍自然数集合是两倍自然数集合的真子集。'],
    demo:a=>{
      for(const i of range(9)){
        const x=(i-4)*.95
        bead(a,x,1.39,String(2*i))
        if(i%2===0)a.move(bead(a,x,-1.49,String(2*i),1,n===i/2?gold:green),1,[x,-.25,.17])
      }
      a.ring(-2.85,1.39,.13,.41,red,2,'反例二')
      result(a,'4n = 2 × (2n)     B ⊊ A')
    }
  }))
]
