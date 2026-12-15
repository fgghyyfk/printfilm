import type { Entry } from './books.ts'
import { adjust,axis,signed,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,gold,cream,green,red,pi,range } from './stage.ts'

const say=(n:number)=>String(n).replace('-','负')
function fractions(k:number):Entry{
  return adjust(['分子加上分母后比值还相等吗','分子减去分母后两比值如何变化','分母改成分母减分子为什么要排除一'][k],['第一组分子',1,6,3],['两组等值分数','同步改变','比较结果'],n=>{
    const u=n/4,bad=k===2&&n===4
    return {steps:['先取四分之'+n+'和八分之'+2*n+'，比值都是'+u+'。',
      ['分子各加上自己的分母，相当于原来两个比值都加一。','分子各减去自己的分母，相当于比值都减一。','分子不变，分母减去分子。新分母是'+say(4-n)+'和'+say(8-2*n)+'。'][k],
      k===2?(bad?'原比值等于一，新分母都为零，不能做除法。':'新分数等于原比值除以一减原比值。只要原比值不为一，两边仍然相等。'):'运算后两边都等于'+say(u+(k?-1:1))+'。原分母不为零，等式始终成立。'],
      demo:a=>{
        for(const j of [0,1]){
          const y=1.62-1.81*j,den=4*(j+1),num=n*(j+1),step=2.43/den
          for(const i of range(den))a.box(-1.14+(i+.5)*step,y,0,step-.022,.29,.27,cream,0,'原分母')
          for(const i of range(num))a.box(-1.14+(i+.5)*step,y-.43,0,step-.022,.3,.28,j?gold:sky,0,'原分子')
          const v=k===2?den-num:k?num-den:num+den
          if(v)segment(a,-1.14,-1.14+v*step,y-.94,1,v<0?red:green,'变化后的'+(k===2?'分母':'分子'))
          else a.move(a.ring(-1.14+den*step,y-.94,.13,.126,red,1,'差为零'),1,[-1.14,y-.94,.13])
          a.move(a.ball(-1.14,y-.94,.16,.119,bad?red:gold,2,'两排终点对齐'),2,[-1.14+v*step,y-.94,.16])
        }
        result(a,bad?'分母为零，排除':k===2?'r / (1 − r)   r ≠ 1':k?'a/b − 1 = c/d − 1':'a/b + 1 = c/d + 1')
      }}
  })
}
function absolute(negative:boolean):Entry{
  return adjust(negative?'平方开根等于相反数能推出原数为零吗':'平方开根等于自身是否必须严格为正',['代入整数',-3,3,negative?-2:0],['先求绝对值','比较解集','核对方向'],n=>({
    steps:['代入'+say(n)+'，先平方再开方，得到'+Math.abs(n)+'。',negative?'等于相反数要求原数非正。零当然满足，所有负数也满足。':'等于自身要求原数非负。每个正数都满足，但零也满足。',
      negative?'所以等于相反数是原数为零的必要不充分条件。':'严格为正是平方开根等于原数的充分不必要条件。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.11)
      a.move(bead(a,X(n),1.75,signed(n)),1,[X(Math.abs(n)),1.75,.16],.25)
      half(a,0,.54,negative?-1:1,true,1,gold)
      if(negative)a.ball(0,-.36,.13,.153,green,2,'只取零')
      else half(a,0,-.36,1,false,2,green)
      a.ring(X(negative?-1:0),.54,.13,.239,red,2,'差异点')
      result(a,negative?'√(x²) = −x  ⇔  x ≤ 0':'√(x²) = x  ⇔  x ≥ 0')
    }
  }))
}
export const logicExercisesBB:Entry[]=[
  adjust('斜率变了为何所有直线仍经过同一点',['非零斜率的绝对值',1,5,2],['整理含参项','固定横坐标','检查纵坐标'],n=>({
    steps:['把所有带斜率的项合起来，写成斜率乘以横坐标加一的和，再加一。','取横坐标负一，括号里变成零。试斜率正'+n+'和负'+n+'。','无论非零斜率取什么值，纵坐标都是一，因此这些直线经过同一个点。'],
    demo:a=>{
      const p=plot(a,[-3,1,-10,12])
      for(const d of [-1,1]){
        const f=(x:number)=>d*n*(x+1)+1,s=d<0?0:1
        p.curve(f,-3,1,s,s?gold:sky)
        p.trace(f,-3,-1,s)
      }
      a.ring(p.X(-1),p.Y(1),.18,.214,green,2,'定点')
      result(a,'y = k(x + 1) + 1    (−1, 1)')
    }
  })),
  adjust('直角三角形的外心一定在斜边上吗',['所取圆周角位置',20,75,35],['画出直径','移动第三点','比较半径'],n=>({
    steps:['以斜边为直径作圆，找出斜边中点。','把第三点移到圆上，圆心角位置是'+2*n+'度。直径所对的圆周角始终是直角。','反过来，直角三角形斜边上的中线等于斜边的一半。中点到三个顶点等距，就是外心。'],
    demo:a=>{
      const r=1.86,y=.22,t=n*pi/90,p=[r*Math.cos(t),y+r*Math.sin(t),.11]
      a.ring(0,y,0,r,sky,0,'外接圆')
      a.rod([-r,y,0],[r,y,0],.047,cream,0,'斜边')
      const pt=a.ball(r,y,.11,.123,gold,1,'直角顶点')
      a.animate(1,u=>{pt.position.set(r*Math.cos(t*u),y+r*Math.sin(t*u),.11)})
      for(const d of [-1,1])a.rod([d*r,y,0],p,.046,gold,1,'直角边')
      a.rod([0,y,.11],p,.049,green,2,'中线也是半径')
      a.ball(0,y,.19,.147,green,2,'外心')
      result(a,'OA = OB = OC')
    }
  })),
  adjust('积为零与平方和为零是充要条件吗',['第一个数',-3,3,1],['固定第二个数为零','比较两式','检查反例'],n=>({
    steps:['取'+say(n)+'和零，乘积一定为零。','平方和是'+n*n+'，必须两个数都为零才会消失。','取一和零，乘积为零而平方和不为零。所以乘积为零必要但不充分。'],
    demo:a=>{
      const p=plot(a,[-4,4,-4,4])
      p.curve(()=>0,-4,4)
      a.rod(p.point(0,-4),p.point(0,4),.041,sky,0,'积为零的另一条轴')
      p.mark(n,0,0)
      a.move(a.ring(p.X(0),p.Y(3),.18,.213,green,1,'平方和为零'),1,[p.X(0),p.Y(0),.18])
      a.move(a.ring(p.X(n),p.Y(0),.18,.265,red,2,'反例'),2,[p.X(1),p.Y(0),.18])
      result(a,'x² + y² = 0  ⇒  xy = 0')
    }
  })),
  adjust('两个五的倍数相加还会整除吗',['第一组有几排',1,5,3],['每排五个','合并','提取公因数'],n=>({
    steps:['第一组有'+n+'排，每排五个。第二组有两排。','合起来共'+(n+2)+'排，得到'+(n+2)*5+'个，仍能按五个一组分完。','一般地，把两个整数各写成五乘一个整数，和就等于五乘这两个整数的和。'],
    demo:a=>{
      for(const i of range(n+2))for(const j of range(5)){
        const x=(j-2)*.598,y=1.76-i*.514
        a.move(a.ball(x+(i<n?-1.81:1.81),y,.12,.199,i<n?sky:gold,0,'五的倍数'),1,[x,y,.12])
      }
      for(const i of range(n+2))a.box(1.94,1.76-i*.514,0,.47,.298,.22,green,2,'完整一排')
      result(a,'5m + 5n = 5(m + n)')
    }
  })),
  fractions(0),fractions(1),fractions(2),
  absolute(false),absolute(true),
  adjust('举反例推翻所有实数的绝对值都为正',['试代数',-3,3,0],['看距离','找最小处','检验严格正'],n=>({
    steps:['取'+say(n)+'，它到零的距离是'+Math.abs(n)+'。','距离最小可以为零，就在原点。','零也是实数，绝对值等于零，所以所有实数绝对值都大于零是错的。'],
    demo:a=>{
      const p=plot(a,[-4,4,-1,4])
      p.curve(Math.abs,-4,4)
      p.mark(n,Math.abs(n),0,cream)
      p.trace(Math.abs,n||-3,0,1)
      a.ring(p.X(0),p.Y(0),.17,.232,red,2,'反例')
      result(a,'|0| = 0')
    }
  })),
  adjust('三次方程一定有三个不同实根吗',['三重根的位置',-2,2,0],['构造三次式','数交点','检查重复'],n=>({
    steps:['把未知数减去'+say(n)+'，再将整个差立方。','图象穿过横轴的位置只有'+say(n)+'。','立方等于零只能是底数等于零。这个根重复三次，却只有一个不同的实根，足以作反例。'],
    demo:a=>{
      const p=plot(a,[-4,4,-8,8]),f=(x:number)=>(x-n)**3
      p.curve(f,n-2,n+2)
      p.trace(f,n-2,n,1)
      for(const j of range(3))a.move(a.ring(p.X(n)+.61*(j-1),p.Y(0)+1,.16,.191,green,2,'同一个根'),2,[p.X(n),p.Y(0),.16])
      result(a,'(x − ('+signed(n)+'))³ = 0   ⇔   x = '+signed(n))
    }
  })),
  adjust('闭射线什么时候严格包含于小于三的范围',['闭端点',0,5,3],['一闭一开','先检查充分','再查必要'],n=>({
    steps:['甲收下右端点'+n+'，乙恰好不收三。',n<3?'甲全部在乙里，但在两个端点之间还能找到只属于乙的数。':'甲已经包含三，不能推出属于乙。','要充分而不必要，闭端点必须小于三，不能取三。'],
    demo:a=>{
      const X=axis(a,-1,6,-1.07)
      half(a,X(n),1.55,-1,true,0,sky)
      half(a,X(3),.37,-1,false,1,gold)
      const x=X(n<3?(n+3)/2:3)
      a.move(a.ring(x,.37,.16,.238,n<3?green:red,2,'区分两条射线'),2,[x,1.55,.16])
      result(a,'(−∞, a] ⊊ (−∞, 3)   ⇔   a < 3')
    }
  })),
  adjust('和的平方有时能等于平方和吗',['第二个数',0,4,0],['固定第一数为三','检查两块混合项','找见证'],n=>({
    steps:['边长三和'+n+'拼起来，整块面积为'+(3+n)**2+'。','两个正方形的面积和是'+(9+n*n)+'，另外两块合计'+6*n+'。','第二个数为零时混合项消失，等式成立。因此存在这样的实数对。'],
    demo:a=>{
      const u=.511,x=-(n+3)*u/2,y=.15+x
      a.box(x+1.5*u,y+1.5*u,0,3*u,3*u,.29,sky,0,'第一个平方')
      if(n){
        a.box(x+(3+n/2)*u,y+(3+n/2)*u,0,n*u,n*u,.29,green,0,'第二个平方')
        for(const d of [false,true])a.move(a.box(x+(d?1.5:3+n/2)*u,y+(d?3+n/2:1.5)*u,0,(d?3:n)*u,(d?n:3)*u,.29,gold,1,'混合项'),2,[d?-2.92:2.92,.15,.13])
      }else{
        a.move(a.ring(1.62,.15,.14,.352,green,1,'混合项为零'),1,[0,.15,.14])
        a.box(0,-.93,0,1.57,.14,.29,gold,2,'只剩原面积')
      }
      result(a,'(3 + '+n+')² − (9 + '+n+'²) = '+6*n)
    }
  })),
  adjust('差的平方公式对负整数也成立吗',['第二个整数',-3,4,-2],['计算差','展开两项','逐项相加'],n=>({
    steps:['四减去'+say(n)+'得到'+(4-n)+'，差的平方是'+(4-n)**2+'。','分配相乘，四的平方是十六，两个交叉项合计'+say(-8*n)+'，末项是'+n*n+'。','相加同样为'+(4-n)**2+'。乘法分配律不限制正负，对任意两个整数都成立。'],
    demo:a=>{
      const X=axis(a,-20,50,-1.34,10)
      const values=[16,16-8*n,(4-n)**2]
      values.forEach((v,i)=>{
        const start=i?values[i-1]:0,y=1.71-i*.998
        if(start!==v)segment(a,X(start),X(v),y,i,[sky,gold,green][i],'第'+(i+1)+'步')
        a.move(a.ball(X(start),y,.18,.148,cream,i,'当前合计 '+v),i,[X(v),y,.18],.16)
      })
      result(a,'(x − y)² = x² − 2xy + y²')
    }
  })),
  adjust('平方加一的倒数始终小于一吗',['代入数',-3,3,0],['找最小分母','得到最大倒数','检查严格号'],n=>({
    steps:['取'+say(n)+'，分母等于'+(1+n*n)+'。','分母最小为一，对应的倒数最大也等于一。','代入零就达到等号，所以全称命题中的严格小于不成立。'],
    demo:a=>{
      const p=plot(a,[-4,4,-.2,1.3]),f=(x:number)=>1/(1+x*x)
      p.curve(f,-4,4)
      p.trace(f,-4,n,1)
      p.curve(()=>1,-4,4,2,gold)
      a.ring(p.X(0),p.Y(1),.19,.186,red,2,'达到等号')
      result(a,'1 / (0² + 1) = 1')
    }
  })),
  adjust('找一个倒数小于自身加一的实数',['试代整数',-3,3,1],['先排除零','再比较','给出见证'],n=>({
    steps:['倒数要求原数不为零。当前取'+say(n)+'。',n?'一除以这个数'+(1/n<n+1?'小于':'不小于')+'这个数加一。':'零没有倒数，必须换一个数。','用一作见证，左边是一，右边是二，存在命题成立。'],
    demo:a=>{
      const p=plot(a,[-3,3,-3,4])
      p.curve(x=>1/x,-3,-1/3)
      p.curve(x=>1/x,.25,3)
      p.curve(x=>x+1,-3,3,1,gold)
      if(n)p.mark(n,1/n,1,cream)
      else a.ring(p.X(0),p.Y(0),.13,.169,red,1,'无倒数')
      a.move(a.ball(p.X(1),p.Y(1),.15,.132,green,2,'比较同一横坐标'),2,[p.X(1),p.Y(2),.15])
      result(a,'1/1 < 1 + 1')
    }
  })),
  adjust('和的立方中两种混合项各有几块',['第一段长度',1,4,1],['切大立方体','拉开八块','比较系数'],n=>({
    steps:['棱长由'+n+'和一组成，大立方体的体积是'+(n+1)**3+'。','沿三个方向各切一刀，分成八块。两种混合项各有三块。','两段都取一时，实际体积是八，每种混合项只算一次却得到四，原等式为假。'],
    demo:a=>{
      const g=a.group(0,.16,0,0,'立方展开')
      g.rotation.set(.34,-.48,0)
      const u=2.11/(n+1)
      for(const i of range(8)){
        const bits=[i&1,(i>>1)&1,(i>>2)&1],v=bits.reduce((s,j)=>s+j,0),p=bits.map(j=>u*(j?n:-1)/2)
        const b=a.box(p[0],p[1],p[2],bits[0]?u:n*u,bits[1]?u:n*u,bits[2]?u:n*u,[sky,gold,green,red][v],0,'混合项含 '+v+' 个第二因子')
        g.add(b)
        a.move(b,1,p.map((x,j)=>x+(bits[j]?1:-1)*.288))
      }
      for(const d of [-1,1])for(const i of range(3))a.ball(d*3.24,.97-i*.83,.18,.246,d<0?gold:green,2,'相同混合项')
      result(a,'a³ + 3a²b + 3ab² + b³')
    }
  })),
  adjust('立方和展开后为什么没有混合项',['第一个整数',1,4,2],['固定第二个数为一','配对相消','合并立方'],n=>({
    steps:['取'+n+'和一，两数的立方和是'+(n**3+1)+'。','分配相乘后，正负'+n*n+'各出现一次，正负'+n+'也各一次。','一般展开时，两种混合项都成对相消，只剩两个立方，所以对全体实数成立。'],
    demo:a=>{
      for(const [i,v] of [n*n,n].entries()){
        const x=(i-.5)*3.69
        for(const d of [-1,1])for(const j of range(v)){
          const b=a.box(x+(j%4-1.5)*.41,d*(.52+Math.floor(j/4)*.372)+.17,.08,.36,.32,.31,d<0?red:green,0,'相反项')
          a.move(b,1,[x+(j%4-1.5)*.41,.17,.08])
          a.animate(2,t=>{b.scale.setScalar(1-t)})
        }
      }
      for(const d of [-1,1]){
        const u=d<0?n*.696:.696
        a.box(d*1.77,.19,0,u,u,u,d<0?sky:gold,2,'保留的立方').rotation.set(.31,.42,0)
      }
      result(a,'(a + b)(a² − ab + b²) = a³ + b³')
    }
  }))
]
