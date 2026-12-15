import type { Entry } from './books.ts'
import { adjust,axis,result,segment,signed } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,range,cream } from './stage.ts'

const say=(v:number)=>String(v).replace('-','负')
function positive(k:number):Entry{
  const c=k===0?2:1,b=k===1?0:1
  return adjust(['两倍平方加一能等于零吗','所有实数的平方都是正数吗','存在实数使平方加一为零吗'][k],['试代整数',-2,2,0],['代入','找最低点','判真值'],n=>{
    const f=(x:number)=>c*x*x+b
    return {steps:['代入'+say(n)+'，算得'+f(n)+'。','平方非负，所以图中最低点的高度是'+b+'，就在横坐标为零处。',
      ['左边至少是一，方程没有实根，声称有实根是错的。','零的平方不大于零，这一个反例说明全称命题为假。','若等于零就要求平方等于负一，在实数中无解，存在命题为假。'][k]],
      demo:a=>{
        const p=plot(a,[-2,2,-2,10])
        p.curve(f,-2,2)
        p.trace(f,-2,n,0)
        p.curve(()=>b,-2,2,1,gold)
        a.ring(p.X(0),p.Y(b),.15,.22,red,2,'最低点')
        if(k===2)p.curve(()=>-1,-2,2,2,cream,'平方不可能取到负一')
        result(a,['2x² + 1 ≥ 1','∀ x ∈ R，x² > 0   假','∃ x ∈ R，x² + 1 = 0   假'][k])
      }}
  })
}
export const truthPracticeB:Entry[]=[
  adjust('二加两倍根号二能是有理数吗',['根号二的倍数',1,3,2],['先乘','再加','反推'],n=>({
    steps:['在数轴上连续量出'+n+'段根号二。','再向右走二个单位。','如果结果有理，减二再除以'+n+'仍有理，就会得到根号二有理的矛盾。结果是无理数。'],
    demo:a=>{
      const X=axis(a,0,7,-.92),v=n*Math.sqrt(2)
      for(const i of range(n))segment(a,X(i*Math.sqrt(2)),X((i+1)*Math.sqrt(2)),.64,0,i===1?gold:sky,'根号二')
      segment(a,X(v),X(v+2),.64,1,green,'加二')
      a.move(a.ball(X(v+2),.64,.22,.15,red,2,'逆向还原'),2,[X(Math.sqrt(2)),.64,.21],1.13)
      result(a,'2 + '+n+'√2 ∉ Q')
    }
  })),
  adjust('一加一能写成严格大于二吗',['第二个加数',0,3,1],['放一个','再添加','严格比较'],n=>({
    steps:['第一组只有一个苹果。','再放'+n+'个，共有'+(n+1)+'个。',n===1?'与两个相等，不能说严格大于二。':n?'现在大于二。':'现在小于二。'],
    demo:a=>{
      a.fruit(-1.86,1.25,0,sky)
      for(const i of range(n))a.move(a.fruit(3-i*.86,1.25,1,gold),1,[-.62+i*1.24,1.25,.32],.31)
      a.box(0,.52,0,5.26,.12,.55,cream,1,'上排')
      for(const x of [-1.86,-.62])a.fruit(x,-.74,2,green)
      result(a,'1 + '+n+(n===1?' = ':n?' > ':' < ')+'2')
    }
  })),
  adjust('奇数的平方一定还是奇数吗',['取第几个正奇数',1,4,2],['摆方阵','两两配对','说明一般情况'],n=>{
    const m=2*n-1
    return {steps:['第'+n+'个正奇数是'+m+'，平方是'+m*m+'。','把小球两两配成一组，最后总有一个落单。','任意奇数写成两倍整数加一，平方展开后是偶数加一。对负奇数也成立。'],
      demo:a=>{
        for(const i of range(m*m)){
          const b=a.ball((i%m-n+1)*.54,1.75-Math.floor(i/m)*.51,.17,.197,sky,0,'单位格')
          a.move(b,1,[(i%8-3.5)*.82,1.71-Math.floor(i/8)*.5,.15])
          if(i===m*m-1)a.ring((i%8-3.5)*.82,1.71-Math.floor(i/8)*.5,.09,.273,gold,2,'多出的一颗')
          else if(i%2===0)a.rod([(i%8-3.5)*.82,1.71-Math.floor(i/8)*.5,0],[(i%8-2.5)*.82,1.71-Math.floor(i/8)*.5,0],.056,green,1,'成对')
        }
        result(a,'(2k + 1)² = 2(2k² + 2k) + 1')
      }}
  }),
  adjust('两个集合求交以后还是集合吗',['公共元素数',0,3,2],['给两组','按条件收集','检查空的情况'],n=>({
    steps:['给两组不同颜色的珠子。','只收集对应数字两边都有的珠子，这里有'+n+'个。','公共元素的确定条件定义了一个集合。没有公共元素时也一样，结果是空集。'],
    demo:a=>{
      for(const i of range(3)){
        const x=(i-2)*1.27
        bead(a,x,1.61,String(i+1))
        bead(a,x+(3-n)*1.27,.48,String(i+4-n),1,gold)
        if(i>=3-n)a.move(bead(a,x,.48,String(i+1),2,green),2,[x,-.98,.17])
      }
      if(!n)a.ring(0,-.98,0,.63,green,2,'空集')
      result(a,'A ∩ B = '+(n?'{'+range(n).map(i=>i+4-n).join(', ')+'}':'∅'))
    }
  })),
  adjust('哪个素数能推翻素数都是奇数',['检查前几个素数',1,5,3],['先列举','查看奇偶','抓住反例'],n=>({
    steps:['列出最小的'+n+'个素数。','二的正因数只有一和二，所以二是素数。','二能被二整除，它是偶数。这个反例足以否定原命题。'],
    demo:a=>{
      for(const [i,v] of [2,3,5,7,11].slice(0,n).entries()){
        const x=(i-2)*1.64
        bead(a,x,1.56,String(v))
        a.move(bead(a,x,1.56,String(v%2),1,v%2?gold:red,'除以二的余数'),1,[x,-.78,.14])
      }
      a.ring(-3.28,-.78,0,.48,red,2,'余数是零')
      result(a,'2 是偶素数')
    }
  })),
  positive(0),
  adjust('四十五度角的正弦为何是根号二的一半',['直角边长度',1,4,2],['等腰直角三角形','求斜边','用边长比'],n=>({
    steps:['画两条长都是'+n+'的直角边，两个锐角相等，各为四十五度。','勾股定理给出斜边长为'+n+'倍根号二。','对边除以斜边，约去相同倍数，得到根号二的一半。'],
    demo:a=>{
      const d=.83*n,x=-d/2,y=.18-d/2
      a.path([[x,y],[x+d,y],[x+d,y+d]],sky,0,.062,'等长直角边')
      a.rod([x,y,0],[x+d,y+d,0],.057,gold,1,'斜边')
      a.move(a.ball(x,y,.12,.117,green,2,'对边高度'),2,[x+d,y+d,.12])
      a.rod([x+d,y,0],[x+d,y+d,0],.078,green,2,'对边')
      result(a,'sin 45° = '+n+'/('+n+'√2) = √2/2')
    }
  })),
  adjust('大于二就一定大于三吗',['试取的数乘二',4,8,5],['看前提','比结论','找反例范围'],n=>({
    steps:['取'+n/2+'，'+(n>4?'大于二。':'等于二，前提不成立。'),'它'+(n>6?'大于三。':'不大于三。'),'大于二又不超过三的数都是反例，三本身也算。'],
    demo:a=>{
      const X=axis(a,1,5,-1.27)
      half(a,X(2),1.7,1,false,0,sky)
      half(a,X(3),.72,1,false,1,gold)
      a.move(a.ball(X(n/2),1.7,.21,.157,cream,0,'样本'),1,[X(n/2),.72,.21])
      interval(a,X(2),X(3),-.33,false,true,2,red)
      result(a,'反例   2 < x ≤ 3')
    }
  })),
  positive(1),
  adjust('每个实数除以一都不变吗',['代入整数',-3,3,-2],['任取实数','只分一份','写全称式'],n=>({
    steps:['先取'+say(n)+'。','除以一就是平均分成一份，原数保持不变。','除以一等于乘一，对所有实数都成立。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.11)
      bead(a,X(n),1.6,signed(n))
      a.move(bead(a,X(n),1.6,signed(n),1,gold),1,[X(n),.11,.19])
      a.rod([X(n),.51,0],[X(n),1.23,0],.042,green,2,'位置相同')
      result(a,'∀ x ∈ R，x ÷ 1 = x')
    }
  })),
  adjust('二次方程能对每个实数都成立吗',['试代整数',-1,4,0],['检查全称式','计算左边','看零点'],n=>({
    steps:['要使所有实数都解这个方程，左边必须恒等于零。','取'+say(n)+'，平方减三倍再减二，得到'+say(n*n-3*n-2)+'。','取零就得到负二，已经足以推翻全称命题。'],
    demo:a=>{
      const p=plot(a,[-2,5,-5,9]),f=(x:number)=>x*x-3*x-2
      p.curve(f,-2,5)
      p.trace(f,-2,n,1)
      a.ring(p.X(0),p.Y(-2),.14,.22,red,2,'零不是方程的解')
      result(a,'0² − 3 × 0 − 2 = −2')
    }
  })),
  positive(2),
  adjust('有理数中能使绝对值加自身非负吗',['有理数样本',-3,3,-2],['给定样本','取绝对值','相加'],n=>({
    steps:['选整数'+say(n)+'，它也是有理数。','绝对值是'+Math.abs(n)+'。','和是'+(n+Math.abs(n))+'。取零也能使和为零，存在命题成立。'],
    demo:a=>{
      const X=axis(a,-4,6,-1.02)
      bead(a,X(n),1.66,signed(n))
      a.move(bead(a,X(n),1.66,String(Math.abs(n)),1,gold),1,[X(Math.abs(n)),.47,.17])
      a.move(a.ball(X(n),-.35,.16,.165,green,2,'相加'),2,[X(n+Math.abs(n)),-.35,.16],.36)
      result(a,'|'+signed(n)+'| + ('+signed(n)+') = '+(n+Math.abs(n)))
    }
  })),
  adjust('两边作差后能把非负换成严格正吗',['检查的实数样本',-1,3,1],['作差','配方','检查等号'],n=>({
    steps:['四倍平方减去右边的三倍平方、两倍未知数再加一。','恰好是未知数减一的平方。取'+say(n)+'时，差为'+(n-1)**2+'。','取一时两边相等，不能严格大于，所以全称命题为假。'],
    demo:a=>{
      const p=plot(a,[-1,3,-1,5]),f=(x:number)=>(x-1)**2
      p.curve(f,-1,3)
      p.trace(f,-1,n,1)
      a.ring(p.X(1),p.Y(0),.14,.217,red,2,'差为零')
      result(a,'(x − 1)² ≥ 0')
    }
  })),
  adjust('把左开端点补上会丢失原来的数吗',['检查整数',-7,3,-7],['内层不含端点','补上左端','看包含'],n=>({
    steps:['内层从负七到三，两个端点都排除。','外层只多出左端负七，'+say(n)+(n===3?'仍不在外层。':'在外层。'),'原来的点没有丢失，内层任意实数都在外层。命题为真。'],
    demo:a=>{
      const X=axis(a,-7,3,-1.24)
      interval(a,X(-7),X(3),1.56,false,false,0,sky)
      interval(a,X(-7),X(3),.28,true,false,1,gold)
      a.move(a.ring(X(n),1.56,.14,.26,n===3?red:green,2,'试取整数'),2,[X(n),.28,.14])
      result(a,'(−7, 3) ⊆ [−7, 3)')
    }
  })),
  adjust('不超过二的实数中能找到平方为一的吗',['试代整数',-3,2,-1],['限定区间','求根','筛根'],n=>({
    steps:['只允许不超过二的实数，试取'+say(n)+'。','它的平方是'+n*n+'。平方等于一的解有负一和一。','这两个数都在区间内，任取一个就能说明存在命题为真。'],
    demo:a=>{
      const X=axis(a,-4,3,-.98)
      half(a,X(2),.32,-1,true,0,sky)
      a.move(bead(a,X(n),1.62,signed(n),1,gold),1,[X(n),.32,.18])
      for(const d of [-1,1])a.ring(X(d),.32,.13,.396,green,2,'可选根')
      result(a,'{−1, 1} ⊆ (−∞, 2]')
    }
  }))
]
