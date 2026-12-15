import type { Entry } from './books.ts'
import { adjust,axis,result,signed } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { sky,gold,green,red,range,pi,cream } from './stage.ts'

function odd(k:number):Entry{
  return adjust(['相邻三个整数中找奇数','十五以内的正奇数从哪开始','开区间内列举奇数'][k],k===0?['连续整数的首项',3,7,4]:k===1?['正整数上界（不含）',9,15,15]:['右端（不含）',33,40,40],['限定全集','逐项检查','读结果'],n=>{
    const U=k===0?[n,n+1,n+2]:k===1?range(n-1).map(i=>i+1):range(n-26).map(i=>i+26)
    const v=U.filter(i=>i%2)
    return {steps:[k===0?'全集只有'+U.join('、')+'。':k===1?'要小于'+n+'的正整数，从一到'+(n-1)+'。':'严格大于二十五又小于'+n+'，二十五也不能选。',
      '把能被二整除的数移到下面。','上面留下'+v.join('、')+'，共'+v.length+'个奇数。'],
      demo:a=>{
        U.forEach((u,i)=>{
          const x=k===0?(u-6)*1.18:(i-(U.length-1)/2)*7.93/U.length,z=U.length>10?.81:1
          const b=a.size(bead(a,x,.94,String(u),0,u%2?sky:gold),z)
          if(!(u%2))a.move(b,1,[x,-1,.17])
          else a.ring(x,.94,.13,.35*z,green,2,'除以二余一',.027)
        })
        result(a,'{'+v.join(', ')+'}')
      }}
  })
}
function two(k:number):Entry{
  return adjust(['数能直接写成区间的真子集吗','二在不超过十的实数中吗','把二装进集合以后再比较'][k],['被检查的整数',1,11,2],['辨认对象','验证界限','选关系'],n=>({
    steps:['左边是'+(k===2?'只含'+n+'的集合。':'数'+n+'。'),'右边取不超过十的实数，'+n+(n<=10?'符合。':'超出上界。'),
      [n+'是数，不能直接用真包含符号。',n<=10?'这个数属于该区间。':'这个数不属于该区间。',n<=10?'这个单元素集合是区间的真子集，区间里还有零。':'唯一元素就在区间外面，包含失败。'][k]],
    demo:a=>{
      const X=axis(a,0,12,-.95,2)
      half(a,X(10),.08,-1,true,0,sky)
      a.move(bead(a,X(n),1.61,String(n),0,gold),1,[X(n),.08,.22])
      if(k===0){
        a.rod([X(n)-.37,.62,.21],[X(n)+.37,1.45,.21],.058,red,2,'不能写成子集')
        a.rod([X(n)+.37,.62,.21],[X(n)-.37,1.45,.21],.058,red,2,'不能写成子集')
      }else if(k===1)a.ring(X(n),.08,.12,.44,n<=10?green:red,2,'检验成员')
      else{
        a.ring(X(n),.08,.12,.48,n<=10?green:red,2,'单元素集合')
        a.ball(X(0),.08,.13,.19,green,2,'区间还包含零')
      }
      result(a,k===0?'数与区间要用 ∈ 或 ∉':(k===1?n+(n<=10?' ∈ ':' ∉ '):'{'+n+'} '+(n<=10?'⊊ ':'⊈ '))+'(−∞, 10]')
    }
  }))
}
function empty(k:number):Entry{
  return adjust(['空集是实数区间里的元素吗','空集能包含于实数区间吗','空集能严格包含于非空区间吗'][k],['区间右端',6,11,10],['看区间','检查空集','作判断'],n=>({
    steps:['右端取到'+n+'，向左延伸，里面的元素都是实数。','空集是一个集合，没有任何成员。'+(k===0?'它不是实数。':'挑不出违反包含的元素。'),
      ['所以不能写空集属于这个实数区间。','空集是它的子集，包含成立。','区间还多出右端点，空集是它的真子集。'][k]],
    demo:a=>{
      const X=axis(a,4,12,-1)
      half(a,X(n),.08,-1,true,0,sky)
      const o=a.ring(X(n),1.55,0,.51,gold,1,'空集')
      if(k===0)a.rod([X(n)-.41,1.13,.15],[X(n)+.41,1.97,.15],.056,red,2,'不是一个数')
      else if(k===1)a.move(o,2,[X(n)-.83,.08,.16])
      else a.move(bead(a,X(n),.08,String(n),2,green),2,[X(n)-1.16,1.55,.19])
      result(a,'∅ '+['∉','⊆','⊊'][k]+' (−∞, '+n+']')
    }
  }))
}
function diamonds(union:boolean):Entry{
  return adjust(union?'并入菱形会多出哪种图形':'平行四边形里挑出菱形',['倾角档位',0,4,2],['画两组对边平行的图形','标出等边的一类','按条件选择'],n=>({
    steps:['两组对边分别平行，侧边偏离竖直方向'+10*n+'度。','右边的四条边都一样长，是菱形。菱形一定属于平行四边形。',union?'把菱形并进来，没有多出新图形。并集还是平行四边形的集合。':'同时满足两个条件的就是菱形。正方形也在其中。'],
    demo:a=>{
      for(const d of [-1,1]){
        const g=a.group(2.07*d,.87,0,0,d<0?'邻边不等':'四边相等')
        const u=1.52*Math.sin(n*pi/18),v=1.52*Math.cos(n*pi/18),w=d<0?2.44:1.52
        for(const e of [-1,1]){
          g.add(a.rod([(-w+e*u)/2,e*v/2,0],[(w+e*u)/2,e*v/2,0],.053,sky))
          g.add(a.rod([(w*e-u)/2,-v/2,0],[(w*e+u)/2,v/2,0],.053,sky))
        }
        if(d>0)for(const e of [-1,1]){
          const m=a.ball(d*2.07+e*u/2,.87+e*v/2,.13,.118,gold,1,'等长标记')
          const r=a.ball(d*2.07+e*w/2,.87,.13,.118,gold,1,'等长标记')
          for(const q of [m,r])a.move(q,2,[q.position.x,q.position.y-1.62,.13])
        }
        if(union||d>0)a.move(g,2,[d*2.07,-.75,0])
      }
      result(a,union?'A ∪ B = A':'A ∩ B = B')
    }
  }))
}
function primes(union:boolean):Entry{
  return adjust(union?'小于十的素数和正奇数合并':'哪些正奇数也是素数',['严格上界',6,10,10],['分组','查找二和一','读取结果'],n=>{
    const U=range(n-1).map(i=>i+1),A=[2,3,5,7].filter(i=>i<n),B=U.filter(i=>i%2)
    const v=U.filter(i=>union?A.includes(i)||B.includes(i):A.includes(i)&&B.includes(i))
    return {steps:['只看小于'+n+'的正整数，素数有'+A.join('、')+'。','二是素数却不是奇数，一是奇数却不是素数。',(union?'至少属于一组的有':'两组都有的数是')+v.join('、')+'。'],
      demo:a=>{
        for(const i of U){
          const x=(i-n/2)*.951
          if(A.includes(i))bead(a,x,1.68,String(i))
          if(B.includes(i))bead(a,x,.43,String(i),1,gold)
          if(v.includes(i))a.move(bead(a,x,B.includes(i)?.43:1.68,String(i),2,green),2,[x,-1.08,.16])
        }
        result(a,(union?'并集':'交集')+' = {'+v.join(', ')+'}')
      }}
  })
}
function pairs(k:number,union:boolean):Entry{
  const A=[1,2,3,4],B=[3,4,5,6,7],C=[6,7,8,9]
  const [u,v]=[[A,B],[B,C],[A,C]][k]
  const title=['甲乙','乙丙','甲丙'][k],values=range(9).map(i=>i+1)
  const answer=values.filter(i=>union?u.includes(i)||v.includes(i):u.includes(i)&&v.includes(i))
  return adjust(title+'两组中'+(union?'哪些数至少出现一次':'哪些数重复出现'),['跟踪整数',1,9,[3,6,5][k]],['比较两行','检查成员','筛出结果'],n=>({
    steps:[title+'两组分别从'+u[0]+'和'+v[0]+'开始，终点是'+u.at(-1)+'和'+v.at(-1)+'。','看'+n+'，在两行中共出现'+(Number(u.includes(n))+Number(v.includes(n)))+'次。',
      answer.length?(union?'并集':'交集')+'为'+answer.join('、')+'。'+(k===2?'中间缺少五。':''):'上下两行没有共同元素，交集是空集。'],
    demo:a=>{
      const X=(i:number)=>(i-5)*.93
      for(const [j,row] of [u,v].entries()){
        for(const i of row)bead(a,X(i),1.65-j*1.13,String(i),0,j?gold:sky)
      }
      a.move(a.ring(X(n),1.65,.15,.397,cream,1,'检查 '+n),1,[X(n),.52,.15])
      for(const i of answer)a.move(bead(a,X(i),v.includes(i)?.52:1.65,String(i),2,green),2,[X(i),-1.02,.17])
      if(!answer.length)a.ring(0,-1.02,0,.51,red,2,'没有共同项')
      result(a,answer.length?'{'+answer.join(', ')+'}':'∅')
    }
  }))
}
function reverse(union:boolean):Entry{
  return adjust(union?'并集等于甲时谁包含谁':'交集等于甲时谁包含谁',['小集合的元素数',1,4,3],['看结果','逐项还原','判断包含'],n=>({
    steps:[union?'并集等于甲，加入乙没有增加新元素。':'交集等于甲，甲里的元素一个也没丢。','图中小集合有'+n+'个数，每个都能在大集合找到。',union?'乙不能带来新元素，所以乙包含于甲。':'甲的成员必须也在乙里，所以甲包含于乙。'],
    demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*1.78
        if(union||i<n)bead(a,x,1.63,String(i+1))
        if(!union||i<n)bead(a,x,.38,String(i+1),1,gold)
        if(i<n)a.rod([x,.75,0],[x,1.24,0],.033,green,1,'两组共有')
        if(union||i<n)a.move(bead(a,x,1.63,String(i+1),2,green),2,[x,-1.04,.17],union?.34:0)
      }
      result(a,union?'A ∪ B = A   ⇒   B ⊆ A':'A ∩ B = A   ⇒   A ⊆ B')
    }
  }))
}
function inside(union:boolean):Entry{
  return adjust(union?'里面开区间和外层合并':'在左闭右开区间里取交',['内层右端',-3,3,1],['内层','外层','比较范围'],n=>({
    steps:['内层从负六到'+String(n).replace('-','负')+'，两端都不取。','外层从负七到三，左闭右开，覆盖整个内层。',union?'合在一起就是外层，负七可以取，三不能取。':'同时满足就是内层，左右两端仍都不取。'],
    demo:a=>{
      const X=axis(a,-7,3,-1.18)
      interval(a,X(-6),X(n),1.66,false,false,0,sky)
      interval(a,X(-7),X(3),.61,true,false,1,gold)
      interval(a,X(union?-7:-6),X(union?3:n),-.36,union,false,2,green)
      result(a,union?'A ∪ B = [−7, 3)':'A ∩ B = (−6, '+signed(n)+')')
    }
  }))
}
export const setExercisesAB:Entry[]=[
  odd(0),odd(1),odd(2),
  adjust('三分之二的自然数倍从哪一项开始',['自然数下标',0,5,2],['从零开始','每次走两格','找最小三项'],n=>({
    steps:['自然数从零开始，把一个单位分成三等份。','每次前进两小格。走'+n+'次，分子是'+2*n+'。','三个最小元素依次是零、三分之二和三分之四。'],
    demo:a=>{
      const X=axis(a,0,4,-.54)
      for(const i of range(13))a.rod([X(i/3),-.54,0],[X(i/3),-.22,0],.026,sky,0,'三分之一格')
      a.move(a.ball(X(0),.17,.12,.181,gold,1,'当前项'),1,[X(2*n/3),.17,.12],1.35)
      for(const i of range(3))a.ring(X(2*i/3),.17,0,.257,green,2,'第'+(i+1)+'小')
      result(a,'0，2/3，4/3，…')
    }
  })),
  two(0),two(1),two(2),empty(0),empty(1),empty(2),
  adjust('二是素数集合的成员吗',['检查的正整数',1,9,2],['试整除','数因数','判定'],n=>{
    const v=range(n).map(i=>i+1).filter(i=>n%i===0)
    return {steps:['依次用一到'+n+'的正整数试除。','能整除它的正因数共有'+v.length+'个。',v.length===2?'恰有两个正因数，所以是素数。':'正因数个数不等于二，不是素数。'],
      demo:a=>{
        for(const i of range(n)){
          const x=(i-(n-1)/2)*.91
          bead(a,x,1.41,String(i+1))
          a.box(x,.43,0,.55,.15,.37,v.includes(i+1)?green:red,1,'余数 '+n%(i+1))
          if(v.includes(i+1))a.move(bead(a,x,1.41,String(i+1),2,gold),2,[x,-.97,.17])
        }
        result(a,n+(v.length===2?' ∈ ':' ∉ ')+'素数集')
      }}
  }),
  adjust('单元素集能真包含空集吗',['圈中整数',0,4,0],['先摆空集','再看左边','给出差异'],n=>({
    steps:['右边是空集，没有任何元素。','左边只有一个数'+n+'，即便取零也有一个元素。','空集包含于左边，左边还多一个元素，左边真包含右边。'],
    demo:a=>{
      a.ring(1.83,.14,0,1.57,gold,0,'空集')
      a.ring(-1.83,.14,0,1.57,sky,1,'单元素集合')
      a.move(bead(a,(n-2)*1.48,1.83,String(n),1,sky),2,[-1.83,.14,.21],.26)
      result(a,'{'+n+'} ⊋ ∅')
    }
  })),
  adjust('圆周率与它的小数近似值属于同一数集吗',['保留小数位',1,5,2],['取一段圆周','读取近似','判断有理性'],n=>({
    steps:['直径为一的圆，周长恰好是圆周率。','把圆周率保留'+n+'位小数，得到'+pi.toFixed(n)+'，这个有限小数是有理数。','圆周率本身已被证明是无理数。有限近似不能替代准确值判断归属。'],
    demo:a=>{
      a.ring(-2.22,.28,0,1.32,sky,0,'圆周')
      a.rod([-3.54,.28,0],[-.9,.28,0],.048,gold,0,'一个直径')
      for(const i of range(n)){
        const x=.22+i*.86
        const h=Number(pi.toFixed(n)[i+2])*.22
        a.box(x,-.79+h/2,0,.6,h+.04,.35,sky,1,'小数第'+(i+1)+'位')
        a.label(pi.toFixed(n)[i+2],[x,-1.19],1,.36)
      }
      a.move(a.ball(-2.22,1.6,.14,.143,gold,2,'近似值'),2,[1.95,1.58,.14],.45)
      result(a,pi.toFixed(n)+' ∈ Q     π ∉ Q')
    }
  })),
  adjust('只含二的集合能放进零到三之间吗',['右侧开端点',1,5,3],['开区间','只取二','再找一个数'],n=>({
    steps:['从零到'+n+'，两端都不包含。','检查二，'+(n>2?'在内部。':'不在区间里。'),n>2?'还有一也在区间内，单元素集是真子集。':'二不属于区间，包含不成立。'],
    demo:a=>{
      const X=axis(a,0,6,-.71)
      interval(a,X(0),X(n),.36,false,false,0,sky)
      a.move(bead(a,X(2),1.72,'2',1,gold),1,[X(2),.36,.18])
      if(n>2)a.ball(X(1),.36,.19,.17,green,2,'另一个数')
      else a.ring(X(2),.36,0,.43,red,2,'不在区间内')
      result(a,'{2} '+(n>2?'⊊':'⊈')+' (0, '+n+')')
    }
  })),
  diamonds(false),diamonds(true),primes(false),primes(true),
  pairs(0,false),pairs(1,false),pairs(2,false),pairs(0,true),pairs(1,true),pairs(2,true),
  reverse(false),reverse(true),inside(false),inside(true),
  adjust('左开右闭区间取补时哪端要保留',['原区间右端',0,3,2],['看中间一段','左侧补齐','右侧接上'],n=>({
    steps:['原区间大于负三，并且不超过'+n+'。','负三没有被取到，左边补到负三为止，包含负三。','右端点已经被取到，右边只补严格大于'+n+'的数。'],
    demo:a=>{
      const X=axis(a,-5,5,-.97)
      interval(a,X(-3),X(n),1.52,false,true,0,sky)
      half(a,X(-3),.33,-1,true,1,gold)
      half(a,X(n),.33,1,false,2,green)
      result(a,'(−∞, −3] ∪ ('+n+', +∞)')
    }
  }))
]
