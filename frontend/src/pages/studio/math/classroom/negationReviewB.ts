import type { Entry } from './books.ts'
import { adjust,axis,result,signed,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red,range,pi } from './stage.ts'

const say=(v:number)=>String(v).replace('-','负')
export const negationReviewB:Entry[]=[
  adjust('三的相反数与原命题的否定',['给出的数',-4,4,3],['画出原数','关于零对称','判断否定'],n=>({
    steps:['先在数轴上标出'+say(n)+'。','关于零对称的点表示'+say(-n)+'，两数的和是零。','说它的相反数是'+say(-n)+'，这是真命题。否定这句话要说不等于'+say(-n)+'，所得命题为假。'],
    demo:a=>{
      const X=axis(a,-4,4,-.5)
      bead(a,X(n),.11,signed(n))
      a.move(bead(a,X(n),.11,signed(-n),1,gold),1,[X(-n),.11,.17],1.36)
      a.ring(X(-n),.11,.12,.459,green,2,'相反数的位置')
      a.rod([0,-.5,0],[0,1.85,0],.031,cream,1,'对称轴')
      result(a,'−('+signed(n)+') = '+signed(-n)+'   真')
    }
  })),
  adjust('怎样否定根号九等于三',['等号右边的数',1,5,3],['找边长','比较','否定等号'],n=>({
    steps:['面积为九的正方形边长是三，算术平方根取非负值。','把三跟'+n+'比较，原等式为'+(n===3?'真。':'假。'),'否定时把等于改成不等于。所得命题为'+(n===3?'假。':'真。')],
    demo:a=>{
      for(const i of range(9))a.box(-3.25+(i%3)*.91,-.87+Math.floor(i/3)*.91,0,.88,.88,.31,sky,0,'单位正方形')
      for(const i of range(n))a.move(a.box(1.85,-1.23,.11,.89,.53,.36,gold,1,'一个单位'),1,[1.85,-1.05+i*.607,.11])
      segment(a,-3.69,-.96,1.82,2,green,'边长三')
      result(a,'√9 ≠ '+n+'    '+(n===3?'假':'真'))
    }
  })),
  adjust('存在整数是自然数的否定是什么',['选一个整数',-3,4,0],['限定整数','找见证','换成每个'],n=>({
    steps:['在整数中试取'+say(n)+'。它'+(n<0?'不属于':'属于')+'自然数集。','零既是整数又是自然数，所以原来的存在命题为真。','否定要说每个整数都不是自然数。零直接推翻了这句话。'],
    demo:a=>{
      const X=axis(a,-3,4,-.93)
      for(const i of range(8))bead(a,X(i-3),1.56,signed(i-3),0,i-3===n?gold:sky)
      for(const i of range(5))a.move(bead(a,X(i),1.56,String(i),1,green),1,[X(i),-.17,.21])
      a.ring(X(0),-.17,.12,.421,gold,2,'反例零')
      result(a,'∀ x ∈ Z，x ∉ N    假')
    }
  })),
  adjust('不存在负的实数平方该怎样写',['实数样本',-3,3,-1],['尝试寻找','看边界','否定存在'],n=>({
    steps:['要找一个实数使平方小于零。取'+say(n)+'，得到'+n*n+'。','平方图象的最低点在零，负值区域没有图象。','否定后是每个实数的平方都非负。零的平方为零，所以不能漏掉等号。'],
    demo:a=>{
      const p=plot(a,[-3,3,-3,10])
      p.curve(x=>x*x,-3,3)
      p.trace(x=>x*x,-3,n,0)
      a.box(0,(p.Y(-3)+p.Y(0))/2,-.08,7.31,p.Y(0)-p.Y(-3),.09,red,1,'严格小于零')
      a.move(a.ring(p.X(n),p.Y(n*n),.16,.203,green,2,'最小值'),2,[p.X(0),p.Y(0),.16])
      result(a,'∀ x ∈ R，x² ≥ 0    真')
    }
  })),
  adjust('否定每个有理数都是实数',['分子，分母为三',-5,5,2],['写分数','在实轴定位','寻找例外'],n=>({
    steps:['取分子'+say(n)+'、分母三，得到一个有理数。','在实数轴上每个单位分成三份，就能标出这个数。','原命题说所有有理数都在实数集里。否定只需声称存在一个例外。这样的有理数不存在，所以否定为假。'],
    demo:a=>{
      const X=axis(a,-2,2,-1)
      for(const i of range(13))a.rod([X(i/3-2),-1,0],[X(i/3-2),-.71,0],.024,sky,0,'三等分')
      a.move(bead(a,0,1.68,signed(n)+'/3',0,gold),1,[X(n/3),-.19,.18])
      a.ring(X(n/3),-.19,.13,.44,green,2,'仍在实数轴上')
      result(a,'∃ x ∈ Q，x ∉ R    假')
    }
  })),
  adjust('每个素数都是奇数的否定要找几个数',['检查第几个素数',1,6,1],['读全称','改成存在','检查二'],n=>{
    const primes=[2,3,5,7,11,13],v=primes[n-1]
    return {steps:['第'+n+'个素数是'+v+'，它是'+(v%2?'奇数。':'偶数。'),'否定只要求存在一个素数不是奇数，无须所有素数都为偶数。','二正好只有一和二两个正因数，并且是偶数。否定命题为真。'],
      demo:a=>{
        for(const [i,x] of primes.entries()){
          const u=(i-2.5)*1.29
          bead(a,u,1.59,String(x),0,x===v?gold:sky)
          for(const j of range(x))a.move(a.ball(u,1.59,0,.136,green,1,'按两个配对'),1,[u+(j%2-.5)*.316,.84-.315*Math.floor(j/2),0])
        }
        a.move(a.ring((n-3.5)*1.29,1.59,.18,.455,gold,2,'停在偶素数'),2,[-3.225,1.59,.18])
        result(a,'∃ p ∈ 素数集，p 不是奇数')
      }}
  }),
  adjust('平方至少为负一的否定能成立吗',['试代实数',-2,2,0],['保留实数范围','改变不等号','看下界'],n=>({
    steps:['原命题讨论每一个实数。','改为存在实数，平方小于负一。取'+say(n)+'，平方是'+n*n+'。','实数的平方至少为零，整条曲线都高于负一。否定为假。'],
    demo:a=>{
      const p=plot(a,[-2,2,-2,5])
      p.curve(x=>x*x,-2,2)
      p.curve(()=>-1,-2,2,1,gold)
      p.trace(x=>x*x,n===-2?2:-2,n,1)
      a.rod(p.point(0,-1),p.point(0,0),.063,green,2,'最低处还高一个单位')
      result(a,'∃ x ∈ R，x² < −1    假')
    }
  })),
  adjust('五个数的倒数都比自身小吗',['选中整数',1,5,1],['看原数','并排比较','找等号'],n=>({
    steps:['范围限定为一到五。现在看'+n+'和它的倒数。','要否定全部严格小于，需要找到一个倒数大于或等于自身的数。','取一时倒数也是一，等号成立，所以否定命题为真。'],
    demo:a=>{
      for(const i of range(5)){
        const x=(i-2)*1.61
        for(const j of [0,1]){
          const h=.605*(j?1/(i+1):i+1)
          const b=a.box(x+(j-.5)*.51,-1.18,0,.44,h,.42,j?gold:sky,j,j?'倒数':'原数')
          a.animate(j,t=>{b.scale.y=t;b.position.y=-1.18+h*t/2})
        }
        a.label(String(i+1),[x,-1.56],0,.387)
      }
      a.move(a.ring((n-3)*1.61,-.843,.09,.605,green,2,'两柱等高'),2,[-3.22,-.843,.09])
      result(a,'1/1 ≥ 1   否定为真')
    }
  })),
  adjust('否定至少有一个直角三角形不是等腰的',['一个锐角度数',25,65,30],['改变量词','比较两角','判断真假'],n=>({
    steps:['否定时要说所有直角三角形都是等腰三角形。','当前一个锐角为'+n+'度，另一个为'+(90-n)+'度。'+(n===45?'这一个等腰。':'两角不等。'),'取三十度和六十度，所对的两条直角边不等，足以推翻否定命题。'],
    demo:a=>{
      const x=-1.68,y=-1.31,b=3.47*Math.cos(n*pi/180),h=3.47*Math.sin(n*pi/180)
      a.path([[x,y],[x+b,y],[x+b,y+h],[x,y]],sky,0,.056,'直角三角形')
      a.path([[x+b-.29,y],[x+b-.29,y+.29],[x+b,y+.29]],cream,0)
      a.label(n+'°',[x-.52,y+.14],1,.42)
      a.label(90-n+'°',[x+b+.55,y+h],1,.42)
      for(const [i,u] of [b,h].entries()){
        const bar=a.box(3.05+i*.51,-1.41,0,.41,u,.41,i?gold:sky,1,'直角边长度')
        a.animate(1,t=>{bar.position.y=-1.41+u*t/2;bar.scale.y=t})
      }
      a.move(a.ring(3.05,y+b,.15,.174,n===45?green:red,2,'比较两端'),2,[3.56,-1.41+h,.15])
      result(a,'30° ≠ 60°    并非全都等腰')
    }
  })),
  adjust('是否每条平移直线都避开原点',['纵截距',-3,3,1],['固定斜率','改变截距','寻找穿过原点的一条'],n=>({
    steps:['直线的斜率是一，截距可以是任意实数。','取截距'+say(n)+'，令横坐标为零，纵坐标就是'+say(n)+'。','截距取零时经过原点，所以所有直线都不经过原点的说法为假。'],
    demo:a=>{
      const p=plot(a,[-3,3,-6,6])
      p.curve(x=>x+n,-3,3)
      p.mark(0,n,0)
      const line=a.rod(p.point(-3,n-3),p.point(3,n+3),.043,gold,1,'移到截距为零')
      a.move(line,1,p.point(0,0))
      a.move(a.ring(p.X(-2),p.Y(-2),.14,.247,green,2,'原点'),2,[p.X(0),p.Y(0),.14])
      result(a,'a = 0    y = x')
    }
  })),
  adjust('否定大于负三的数平方都超过九',['试取大于负三的数',-2,5,0],['保留原范围','取反','验证例子'],n=>({
    steps:['仍然只讨论大于负三的实数。','否定后寻找平方不超过九的数。取'+say(n)+'，平方是'+n*n+'。','从负三之后到三为止都满足。三能取，负三不在原范围。否定为真。'],
    demo:a=>{
      const X=axis(a,-4,6,-1.23)
      half(a,X(-3),1.68,1,false,0,sky)
      interval(a,X(-3),X(3),.67,true,true,1,gold)
      a.move(a.ball(X(n),1.68,.19,.134,cream,0,'试代的数'),1,[X(n),.67,.19])
      interval(a,X(-3),X(3),-.31,false,true,2,green)
      result(a,'∃ x ∈ (−3, +∞)，x² ≤ 9')
    }
  }))
]
