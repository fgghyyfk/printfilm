import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

// 先固定左右两列的乘积，改变因子搭配，交叉的两项决定中间系数。
function pairing(a:Stage,b:number,c:number,d:number,target:number){
  const u=b*c,sum=d+u
  for(const [i,v] of ['x',String(b),c===1?'x':c+'x',String(d)].entries()){
    a.size(bead(a,i%2?1.83:-1.83,i<2?1.74:-.53,v,0,i%2?gold:sky),1.26)
  }
  for(const [i,v] of [d,u].entries()){
    const from=i?-.53:1.74,to=i?1.74:-.53,color=i?green:cream
    a.rod([-1.48,from,0],[1.48,to,0],.038,color,1,'交叉项 '+v+'x')
    a.move(a.ball(-1.48,from,.18,.127,color,1,'乘积系数 '+v),1,[1.48,to])
    a.label(v+'x',[2.99,to],1,.39)
  }
  const scale=3.44/Math.max(Math.abs(d),Math.abs(sum),Math.abs(target),1)
  segment(a,0,scale*d,-1.14,2,cream,'第一项 '+d)
  segment(a,scale*d,scale*sum,-1.52,2,green,'再加 '+u)
  a.rod([target*scale,-1.73,.19],[target*scale,-.91,.19],.032,gold,2,'目标系数 '+target)
  a.ring(sum*scale,-1.52,.14,.138,sum===target?green:red,2,'实际系数 '+sum,.032)
  result(a,d+' + ('+u+') = '+sum+(sum===target?'   = 目标':'   ≠ '+target))
}
function match(title:string,expr:string,pairs:number[][],c:number,target:number,k:number,answer:string):Entry{
  return adjust(title,['因数搭配序号',1,pairs.length,k],['列乘积','交叉','验算'],n=>{
    const [b,d]=pairs[n-1],u=b*c
    return {steps:['把'+expr+'的首项系数拆成一和'+c+'。第'+n+'组常数取'+b+'和'+d+'，积为'+b*d+'。','沿斜线相乘，两个一次项系数是'+d+'和'+u+'，相加得到'+(d+u)+'。','与目标'+target+(d+u===target?'相符。':'不符，换组再试。')+answer],demo:a=>pairing(a,b,c,d,target)}
  })
}

export const crossProductsB:Entry[]=[
  match('常数六配一次项五 · 两个因数怎么选','平方加五倍一次项加六',[[1,6],[2,3],[-2,-3],[-1,-6]],1,5,2,'所以两个括号里分别加二、加三。'),
  adjust('一般的两个一次式 · 哪两块面积要合并',['第二个未知量系数',1,4,3],['首尾','交叉','一般式'],n=>({
    steps:['用长度二代表未知数。第一条边是它的两倍再加一，另一条边是它的'+n+'倍再加三。','沿两处分界切开，蓝块来自两个未知数项，角落的常数面积为三。交叉区域的面积合计'+(6+n)*2+'。','一般地，首项系数和常数项分别同列相乘。一次项系数等于两条交叉线的乘积之和。'],
    demo:a=>{
      const w=.68,h=.3*n*2
      for(const [i,[x,y,dx,dy,c]] of [[-w*.5,.2-.45,4*w,h,sky],[w*2,.2+h/2,w,.9,cream],[-w*.5,.2+h/2,4*w,.9,gold],[w*2,.2-.45,w,h,green]].entries()){
        const s=i<2?0:1
        const b=a.box(x,y,0,dx-.025,dy-.025,.2,c,s,['首项','常数项','外侧交叉项','内侧交叉项'][i])
        a.animate(s,t=>{b.position.z=(1-t)*.75})
        if(i>=2)a.move(b,2,[x+(i===2?-1:1),y,.27])
      }
      a.label('(ax + b)(cx + d)',[0,2.27],0,.39)
      result(a,'acx² + (ad + bc)x + bd')
    }
  })),
  match('三倍平方加十一倍一次项加十 · 常数位置能否交换','这个三项式',[[5,2],[2,5],[1,10],[10,1]],3,11,2,'二和五按这个次序放，一次项系数才是十一。'),
  adjust('三倍加五得到负一 · 移项实际做了什么',['代入的整数',-4,1,-2],['原式','同减','同除'],n=>({
    steps:['输入'+n+'，左边三倍再加五得到'+(3*n+5)+'，右边是负一。','两边都减五，右边是负六，左边剩'+3*n+'。相等与否没有改变。','再同除以三，右边变成负二。只有输入负二时两边相等，这是唯一解。'],
    demo:a=>{
      const x=axis(a,-12,8,-1.09,2)
      for(const [i,c] of [sky,gold].entries()){
        const y=1.54-i*.98,p=i?-1:3*n+5
        const b=a.ball(x(p),y,.16,.153,c,0,'开始是 '+p)
        a.animate(1,t=>{b.position.x=x(p-5*t)})
        a.animate(2,t=>{if(t>0)b.position.x=x((p-5)*(1-2*t/3))})
        segment(a,x(p),x(p-5),y,1,c,'减去五')
        a.ring(x((p-5)/3),y,.17,.22,green,2,'除以三',.032)
      }
      result(a,'3x + 5 = −1    ⇒    3x = −6    ⇒    x = −2')
    }
  })),
  adjust('两个括号相乘为零 · 分数根在哪里',['试代值的四倍',-4,6,-1],['因式','乘积','并集'],n=>{
    const t=n/4,f=(x:number)=>(4*x+1)*(x-1)
    return {steps:['四倍输入加一与输入减一相乘，任意一个为零都能让积为零。','代入'+t+'，两个因式分别是'+(n+1)+'和'+(t-1)+'，乘积是'+f(t)+'。','第一个因式给出负四分之一，第二个给出一。取并集得到两个实根。'],demo:a=>{
      const g=plot(a,[-1.2,1.6,-3,7])
      g.curve(f,-1,1.5);g.trace(f,-1,t)
      for(const x of [-.25,1])g.mark(x,0,2,green)
      result(a,'(4x + 1)(x − 1) = 0     S = {−1/4, 1}')
    }}
  }),
  adjust('把负五拆成两项 · 括号里的负数怎样变成正根',['检查的整数',0,5,2],['分解','代入','根集'],n=>{
    const f=(x:number)=>(x-2)*(x-3)
    return {steps:['找两个数，使乘积为六，和为负五。选负二和负三。','得到输入减二乘以输入减三。试'+n+'，乘积是'+f(n)+'。','令各因式为零，得到二和三。写在括号里的常数要取相反数才是根。'],demo:a=>{
      const g=plot(a,[-1,6,-2,7]);g.curve(f,0,5);g.trace(f,0,n)
      for(const x of [2,3])a.ring(g.X(x),g.Y(0),.15,.146,green,2,'解 '+x,.028)
      result(a,'x² − 5x + 6 = (x − 2)(x − 3)')
    }}
  }),
  adjust('二次方程的解集一定有两个元素吗',['常数项的增量',-2,2,0],['顶点','平移','计数'],n=>{
    const f=(x:number)=>(x-2)**2+n
    return {steps:['从输入减二的平方开始，最低点在横轴上。','给平方加上'+n+'，顶点高度变为'+n+'。观察横轴与曲线相遇几次。',n>0?'整条曲线在横轴上方，解集为空。':n===0?'重根在集合中只记一次，只有一个元素。':'两个不同的交点给出两个元素。'],demo:a=>{
      const g=plot(a,[-1,5,-3,7]);g.curve(x=>(x-2)**2,-.2,4.2,0,cream)
      g.curve(f,-.2,4.2,1);g.trace(f,0,2)
      for(const x of (n<0?[2-Math.sqrt(-n),2+Math.sqrt(-n)]:[2]))a.ring(g.X(x),g.Y(Math.max(0,n)),.22,.195,n>0?red:green,2,n>0?'最低点仍然大于零':'交点',.035)
      result(a,'(x − 2)² + ('+n+') = 0    |S| = '+(1-Math.sign(n)))
    }}
  }),
  ...[false,true].map((sub):Entry=>adjust(sub?'分式前的减号 · 去分母时要保留括号':'未知数在等号两侧 · 六倍以后再相加',sub?['试代整数',-1,4,2]:['输入的五倍',0,10,6],['清分母','合并','相交'],n=>{
    const x=sub?n:n/5,f=(t:number)=>sub?4*t-2-3*(3-t):12-3*t,h=(t:number)=>sub?3:2*t+6
    return {steps:[sub?'两边乘六，左边得到四倍输入减二，再减去三倍的括号。括号里是三减输入。右边是三。':'两边乘六，左边变成十二减三倍输入，右边变成两倍输入加六。','代入'+x+'，放大后两边分别为'+roundTrig(f(x))+'和'+roundTrig(h(x))+'。'+(sub?'拆开负号后一次项要相加。':'把一次项移到一起。'),sub?'七倍输入等于十四，唯一解是二。':'五倍输入等于六，解是五分之六。'],demo:a=>{
      const g=plot(a,sub?[-1.1,4.2,-20,19]:[-.4,2.5,0,15])
      const l=sub?-1:0,r=sub?4:2.4
      g.curve(f,l,r,0,sky,'去分母后的左式');g.curve(h,l,r,0,green,'右式')
      g.trace(f,l,x);g.mark(x,h(x),1,green)
      const u=sub?2:1.2
      a.ring(g.X(u),g.Y(h(u)),.26,.186,gold,2,'相等的位置')
      result(a,sub?'2(2x − 1) − 3(3 − x) = 3    ⇒    x = 2':'12 − 3x = 2x + 6    ⇒    x = 6/5')
    }}
  })),
  adjust('相同因式出现两次 · 根集怎么写',['试代数',-5,1,-2],['配方','检验','重根'],n=>({
    steps:['平方加四倍输入再加四，正是输入加二的平方。','输入'+n+'，这个平方等于'+(n+2)**2+'。平方不会小于零。','只有负二使它为零。两个相等的实根，在集合中只写一次。'],
    demo:a=>{
      const g=plot(a,[-5.6,2,-2,11]),f=(x:number)=>(x+2)**2
      g.curve(f,-5,1);g.trace(f,-5,n)
      a.ring(g.X(-2),g.Y(0),.17,.2,green,2,'相切点')
      result(a,'(x + 2)² = 0    S = {−2}')
    }
  })),
  adjust('常数负八 · 分解以后为何有一正一负两个根',['试代数',-9,2,1],['符号','乘积','解集'],n=>({
    steps:['乘积是负八，和是七。两个常数异号，选八和负一。','检查'+n+'，加八后是'+(n+8)+'，减一后是'+(n-1)+'。两数相乘得到'+(n+8)*(n-1)+'。','令两个括号分别为零，解为负八和一。'],
    demo:a=>{
      const g=plot(a,[-10,3,-23,13]),f=(x:number)=>(x+8)*(x-1)
      g.curve(f,-9,2);g.trace(f,-9,n)
      for(const x of [-8,1])g.mark(x,0,2,green)
      result(a,'x² + 7x − 8 = (x + 8)(x − 1)')
    }
  })),
  match('积为二和为三 · 将展开逆过来','平方加三倍一次项加二',[[1,2],[-1,-2]],1,3,1,'原式分解为输入加一与输入加二的乘积。'),
  match('积为负十五 · 哪个因数带负号','平方加两倍一次项减十五',[[1,-15],[-1,15],[3,-5],[-3,5],[5,-3]],1,2,4,'应选负三和五，较大绝对值配正号。'),
  adjust('四个不同的零点 · 因式多了如何取并集',['试代整数',-2,6,3],['列因式','检查','合并'],n=>{
    const roots=[-1,1,3,5],values=roots.map(r=>n-r)
    return {steps:['四个因式依次是加一、减一、减三和减五。每个因式单独找零点。','取'+n+'，四个值按顺序是'+values.join('、')+'，积为'+values.reduce((p,v)=>p*v)+'。','只需其中一个为零，所有解为负一、一、三、五。'],demo:a=>{
      const x=axis(a,-2,6,-1.1)
      roots.forEach((r,i)=>{
        const X=x(r)
        a.label(['x + 1','x − 1','x − 3','x − 5'][i],[X,1.92],0,.35)
        const b=bead(a,X,1.18,String(values[i]),0,r===n?gold:sky)
        a.move(b,1,[X,.62])
        a.move(a.ball(X,.19,.11,.114,green,2,'根 '+r),2,[X,-1.1])
      })
      a.ring(x(n),-1.1,.17,.21,values.includes(0)?green:red,1,'代入点')
      result(a,'S = {−1, 1, 3, 5}')
    }}
  }),
  adjust('任意两个常数 · 从两次分配推出和积公式',['代入的第一个常数',1,5,4],['分配','拆项','证明'],n=>({
    steps:['先用第一个括号里的未知数去乘第二个括号，再用常数去乘。图中未知数取三，两个常数取'+n+'和二。','分成四块，含一次项的两块面积分别为六和'+3*n+'。','提取公共的未知数，系数就是两个常数的和。常数项是两数的积。分配律对任意实数都成立。'],
    demo:a=>{
      for(const i of [0,1])for(const j of [0,1]){
        const w=i?n:3,h=j?2:3,x=(i?3:-n)*.31,y=.22+(j?3:-2)*.31
        const b=a.box(x,y,0,.62*w-.02,.62*h-.02,.25,[sky,green,gold,cream][i+2*j],0,'面积 '+w*h)
        a.animate(1,t=>{b.position.x=x+(i?.25:-.25)*t})
        a.animate(2,t=>{b.position.y=y+(j?.17:-.17)*t;b.position.z=(i!==j?.6:0)*t})
        a.label(['x²','ax','bx','ab'][i+2*j],[x,y,.82],2,.42)
      }
      result(a,'(x + a)(x + b) = x² + (a + b)x + ab')
    }
  }))
]
