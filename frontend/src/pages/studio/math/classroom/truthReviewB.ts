import type { Entry } from './books.ts'
import { adjust,result,axis,signed,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,red,green,cream,pi,range } from './stage.ts'

export const truthReviewB:Entry[]=[
  adjust('疑问句怎样改为可判断的命题',['篮里苹果个数',1,5,3],['提问','给出断言','判真假'],n=>({
    steps:['篮里有几个苹果？这是一句提问，本身没有真假。','现在改成陈述，篮里有三个苹果。这句话可以判断真假。','实际有'+n+'个，'+(n===3?'断言为真。':'断言为假。假命题也是命题。')],
    demo:a=>{
      a.box(0,-.49,0,7.34,.21,1.2,0xb77446,0,'篮底')
      for(const i of range(n))a.move(a.fruit((i-1)*1.36,.05,0,red),1,[(i-1)*1.36,.05,.26],.35)
      for(const i of range(3))a.ring((i-1)*1.36,.08,.11,.59,gold,1,'需要三个')
      for(const i of range(Math.max(3,n)))a.ball((i-1)*1.36,-1.18,.15,.17,i<Math.min(n,3)?green:red,2,'一一检验')
      result(a,'有三个苹果   '+(n===3?'真':'假'))
    }
  })),
  adjust('对顶角相等为什么是真命题',['一个角的度数',25,75,50],['两线相交','同一邻角','等量相减'],n=>({
    steps:['两条直线相交，选中一个'+n+'度的角。','旁边的角是它的补角，大小为'+(180-n)+'度。','对面的角也和这个邻角互补。都用一百八十度减同一个角，对顶角相等。'],
    demo:a=>{
      const t=n*pi/180
      for(const v of [0,t]){
        const x=2.02*Math.cos(v),y=2.02*Math.sin(v)
        a.rod([-x,.15-y,0],[x,.15+y,0],.047,cream,0,'直线')
      }
      for(const [i,[l,r]] of [[0,t],[t,pi],[pi,pi+t]].entries()){
        const arc=a.solid(new a.T.TorusGeometry(1.24,.077,10,48,r-l),i===1?gold:sky,[0,.15,.11],i,'角度 '+(i===1?180-n:n))
        arc.rotation.z=l
        a.move(a.ball(0,.15,.15,.116,i===1?gold:sky,i,'角平分方向'),i,[.85*Math.cos((l+r)/2),.15+.85*Math.sin((l+r)/2),.15])
      }
      result(a,'180° − '+(180-n)+'° = '+n+'°')
    }
  })),
  adjust('九的算术平方根为什么只有一个',['正方形边长',1,5,3],['看面积','找两个根','取非负值'],n=>({
    steps:['正方形边长'+n+'，面积'+n*n+'。','平方等于这个面积的数有正负两个。','算术平方根要求非负，所以取正'+'零一二三四五'[n]+'。'],
    demo:a=>{
      const X=axis(a,-5,5,-1.08)
      for(const i of range(n))for(const j of range(n))a.box((i-(n-1)/2)*.374,1.91-j*.374,0,.344,.344,.21,sky,0,'单位面积')
      for(const d of [-1,1])a.move(a.ball(0,.88,.29,.171,gold,1,'平方根'),1,[X(d*n),-.61,.25])
      a.ring(X(n),-.61,.1,.281,green,2,'取正根')
      result(a,'√'+n*n+' = '+n)
    }
  })),
  adjust('怎样判断十的平方等于一百',['每排方块数',6,10,10],['方阵','凑满一百','判断'],n=>({
    steps:['每排放'+n+'块，一共放'+n+'排。','与十行十列的方阵相比，还差'+(100-n*n)+'块。',n+'的平方是'+n*n+'。'+(n===10?'一百块正好排满，命题为真。':'小于一百。')],
    demo:a=>{
      for(const i of range(10))for(const j of range(10)){
        const x=(i-4.5)*.375,y=1.87-j*.375
        if(i<n&&j<n)a.box(x,y,0,.344,.344,.34,sky,0,'已放入')
        else a.box(x,y,0,.344,.344,.11,gold,1,'待补')
      }
      segment(a,-1.87,1.87,2.19,1,gold,'十列')
      a.move(a.ball(-1.86,-1.82,.17,.113,green,2,'当前宽度'),2,[-1.86+n*.374,-1.82,.17])
      result(a,n+'² = '+n*n)
    }
  })),
  adjust('所有无理数都大于零吗',['根号内的数',2,3,2],['正无理数','关于零对称','找反例'],n=>({
    steps:['根号'+n+'是正的无理数。','关于零取对称点，得到负根号'+n+'。如果它有理，乘负一后也应有理，产生矛盾。','这个无理数小于零，一个反例就能推翻原命题。'],
    demo:a=>{
      const X=axis(a,-2,2,-.42),x=X(Math.sqrt(n))
      a.ball(x,.03,.18,.189,sky,0,'正无理数')
      a.move(a.ball(x,.03,.18,.19,gold,1,'相反数'),1,[-x,.03,.18],1.75)
      a.ring(-x,.03,0,.342,red,2,'反例')
      result(a,'−√'+n+' < 0')
    }
  })),
  adjust('同一平面内两条直线都垂直于第三条',['两垂足的距离',1,6,4],['定一条直线','作两垂线','用同位角判定'],n=>({
    steps:['在一条水平直线上取相距'+n+'个单位的两点。','在这个平面内分别作垂线。','两条垂线与水平线所成的同位角都是九十度，所以它们平行。'],
    demo:a=>{
      a.rod([-4,0,0],[4,0,0],.05,cream,0,'同一条直线')
      for(const d of [-1,1]){
        const x=d*n/2
        a.ball(x,0,.09,.115,gold,0,'垂足')
        a.move(a.rod([x,-1.6,0],[x,2,0],.049,sky,1,'垂线'),1,[x,.2,0],.23)
        a.path([[x,.42],[x+.42,.42],[x+.42,0]],green,2,.046,'同位角')
      }
      result(a,'90° = 90°    两直线平行')
    }
  })),
  adjust('直线是否经过纵轴上的指定点',['待测点横坐标',-2,2,0],['保留纵坐标一','计算函数值','比较'],n=>({
    steps:['待测点的横坐标是'+String(n).replace('-','负')+'，纵坐标是一。','横坐标乘二再加一，得到'+String(n*2+1).replace('-','负')+'。',n?'和一不同，点在直线外。':'相等，直线经过零和一组成的点。'],
    demo:a=>{
      const p=plot(a,[-3,3,-5,7])
      p.mark(n,1,0)
      p.curve(t=>2*t+1,-3,3,1)
      p.trace(t=>2*t+1,-3,n,1)
      a.move(a.ring(p.X(n),p.Y(1),.16,.21,n?red:green,2,'核对函数值'),2,[p.X(n),p.Y(2*n+1),.16])
      result(a,'2 × ('+signed(n)+') + 1 = '+signed(2*n+1))
    }
  })),
  adjust('不等式能同乘任意实数并保持方向吗',['乘数',-3,3,-1],['取二大于一','同乘','验证结论'],n=>({
    steps:['取二和一，二大于一。','两边都乘'+String(n).replace('-','负')+'。',n>0?'正乘数保持方向，但试一次不能说明对所有实数都成立。':n?'乘负数后方向反转，所以原命题是假命题。':'同乘零后两边相等。严格大于不成立。'],
    demo:a=>{
      const X=axis(a,-6,6,-1.12,2)
      for(const i of [1,2]){
        const y=i*1.18-.73
        a.ring(X(i*n),y,.1,.287,i===1?gold:sky,1,'乘积 '+i*n)
        a.move(a.ball(X(i),y,.16,.188,i===1?gold:sky,0,'原数 '+i),1,[X(i*n),y,.16])
        a.rod([X(i*n),-.85,0],[X(i*n),y,0],.029,cream,2,'乘积位置')
      }
      result(a,signed(2*n)+(n>0?' > ':n?' < ':' = ')+signed(n))
    }
  })),
  adjust('整数真包含于有理数怎样判真',['分母',2,6,2],['写成分数','找到额外元素','证明严格性'],n=>({
    steps:['整数可以写成自身除以一，所以每个整数都是有理数。','取分子为一、分母为'+n+'的分数。它在零和一之间。','它不是整数。因此整数集是有理数集的真子集，这是真命题。'],
    demo:a=>{
      const X=axis(a,-1,2,-.71)
      for(const v of [-1,0,1,2])bead(a,X(v),1.67,signed(v)+'/1')
      for(const i of range(n))a.box(X((i+.5)/n),.36,0,2.53/n-.033,.43,.31,i?sky:gold,1,'等分一段')
      a.move(a.ball(X(0),-.25,.19,.157,green,2,'非整数'),2,[X(1/n),-.25,.19])
      result(a,'1/'+n+' ∈ Q    1/'+n+' ∉ Z')
    }
  })),
  adjust('用一个字母记住集合包含命题',['甲中元素数',1,4,2],['读命题','任取甲中元素','证明'],n=>({
    steps:['用小写字母代表一句话，甲包含于甲和乙的并集。','甲有'+n+'个元素。任取一个，它本来就属于甲。','只要属于甲就属于并集，无论乙怎样选。甲为空时也成立。'],
    demo:a=>{
      for(const i of range(n)){
        const x=-3.31+i*1.04
        a.move(bead(a,x,1.53,String(i+1)),1,[x,-.53,.18])
      }
      for(const i of [5,6])bead(a,i-3.15,-.53,String(i),1,gold)
      a.path([[-3.95,-1.28],[-3.95,.19],[3.59,.19],[3.59,-1.28],[-3.95,-1.28]],green,2,.047,'并集')
      result(a,'p    A ⊆ A ∪ B')
    }
  })),
  adjust('大整数是否为六的倍数能判断吗',['最后一位数字',0,9,7],['看末位','检查数位和','判断'],n=>{
    const digits=[...'36789532601321',String(n)].map(Number),sum=digits.reduce((s,v)=>s+v,0),yes=n%2===0&&sum%3===0
    return {steps:['把大数的末位改成'+n+'，它是'+(n%2?'奇数，已经不能被六整除。':'偶数，还要看能否被三整除。'),'各位相加得到'+sum+'，除以三余'+sum%3+'。','能同时被二和三整除才是六的倍数。这次命题为'+(yes?'真。':'假。')+'难以一眼看出也不影响它有确定真值。'],
      demo:a=>{
        digits.forEach((v,i)=>{
          const x=(i-7)*.551
          a.size(bead(a,x,1.7,String(v),0,i===14?gold:sky),.79)
          const h=v*.234+.041
          const b=a.box(x,-1.21+h/2,0,.417,h,.43,i===14?gold:sky,1,'数位 '+v)
          a.animate(1,t=>{b.scale.y=t;b.position.y=-1.21+h*t/2})
        })
        for(const i of [2,3])a.ball((i-2.5)*2,-1.59,.12,.183,(i===2?n:sum)%i?red:green,2,'被 '+i+' 整除的检验')
        result(a,digits.join('')+(yes?' 是':' 不是')+' 6 的倍数')
      }}
  })
]
