import type { Entry } from './books.ts'
import { adjust,result,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,pi,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { reflect } from './reflectRuleB.ts'

export const nineSum=(x:number)=>x+9/x
export const nineRoots=(y:number)=>{
  const delta=y*y-36
  if(delta<0)return []
  if(delta===0)return [y/2]
  return [(y-Math.sqrt(delta))/2,(y+Math.sqrt(delta))/2]
}
export const parityProofB:Entry[]=[
  adjust('平方减六倍输入 · 关于直线三对称',['水平距离',1,4,2],['配方','代入','验证'],h=>({
    steps:['配方后得到输入减三的平方再减九。','在三的左边和右边各取距离'+h+'，两个函数值都为'+(h*h-9)+'。','任意距离代入后都只留下距离的平方减九。成对的函数值相等，直线横坐标等于三就是对称轴。'],
    demo:a=>{
      const g=plot(a,[-2,8,-11,9]),f=(x:number)=>x*x-6*x
      g.curve(f,-1,7)
      for(const d of [-1,1])g.trace(f,3,3+d*h)
      a.rod(g.point(3-h,f(3-h)),g.point(3+h,f(3+h)),.042,gold,2,'水平弦')
      a.rod(g.point(3,-11),g.point(3,9),.03,green,2,'中垂线')
      result(a,'f(3 ± '+h+') = '+signed(h*h-9))
    }
  })),
  adjust('含参数的五次式 · 哪些项能够抵消',['三次项系数',-3,3,1],['拆分','相加','求值'],n=>{
    const b=-25-4*n,f=(x:number)=>x**5+n*x**3+b*x-8
    return {steps:['五次项系数为一，常数为负八。已知负二处输出十。示例取三次项系数'+n+'，一次项系数相应为'+b+'。','把正二和负二处的函数值相加，所有奇次项抵消，只留下两个负八，和为负十六。','从负十六减去十，得到正二处的值为-26。只要满足条件，这个结果就与两个系数无关。'],demo:a=>{
      const g=plot(a,[-2.6,2.6,-60,44])
      g.curve(f,-2,2);g.mark(-2,10,0,sky)
      g.trace(f,-2,2)
      a.rod(g.point(-2,10),g.point(2,-26),.036,cream,2,'中点高度负八')
      g.mark(0,-8,2,red);g.mark(2,-26,2,gold)
      result(a,'f(2) + 10 = −16    f(2) = −26')
    }}
  }),
  ...['和','差','积'].map((name,i)=>adjust('对称定义域缺零 · 原函数与镜像的'+name,['正输入',1,4,2],['配对','交换','判别'],n=>{
    const f=(x:number)=>x+2/x+1
    const h=(x:number)=>[f(x)+f(-x),f(x)-f(-x),f(x)*f(-x)][i]
    return {steps:['定义域关于零对称，可以不含零。示例是输入加二倍倒数再加一。','输入为'+n+'和'+(-n)+'时，原函数值约为'+roundTrig(f(n))+'和'+roundTrig(f(-n))+'。换号使这两个值交换。',[
      '两个加数交换，和不变，所以两值之和是偶函数。',
      '减数和被减数交换，差变成相反数，所以两值之差是奇函数。',
      '两个因数交换，积不变，所以两值之积是偶函数。'
    ][i]],demo:a=>reflect(a,h,n,i===1,4.2,[3,11,24][i],.5)}
  })),
  adjust('偶乘奇 · 两个因子各自怎样变化',['正输入',1,3,2],['分解','换号','乘积'],n=>({
    steps:['选平方加一作偶函数，输入本身作奇函数。输入'+n+'，两者的乘积为'+(n*n+1)*n+'。','换成相反数，偶因子保持，奇因子变号，整个乘积也随之变号。','只要两函数定义域相同，这个论证就适用。偶函数乘奇函数得到奇函数。'],
    demo:a=>reflect(a,x=>x*(x*x+1),n,true,3.25,39)
  })),
  ...[false,true].map(varyOdd=>adjust(varyOdd?'偶加奇 · 什么时候和为偶函数':'偶加奇 · 什么时候和为奇函数',['可调项系数',-2,2,1],['两项','比较','条件'],n=>{
    const f=(x:number)=>(varyOdd?1:n)*x*x+(varyOdd?n:1)*x
    return {steps:['让平方项和一次项相加。现在'+(varyOdd?'一次':'平方')+'项系数为'+n+'，另一项系数为一。','正一与负一处的和函数值分别为'+f(1)+'和'+f(-1)+'。'+(n?'既不相等，也不互为相反数。':'其中一个函数恒为零。'),varyOdd?'和为偶函数，当且仅当奇函数那一项恒为零。因为相反输入处的两值相减，只留下奇函数的两倍。':'和为奇函数，当且仅当偶函数那一项恒为零。因为相反输入处的两值相加，只留下偶函数的两倍。'],demo:a=>{
      const g=plot(a,[-3,3,-11,11])
      g.curve(x=>(varyOdd?1:n)*x*x,-2,2)
      g.curve(x=>(varyOdd?n:1)*x,-2,2,0,red,'奇函数项')
      g.curve(f,-2,2,1,green,'和函数');g.trace(f,-1,1)
      for(const j of [-1,1])g.mark(j,f(j),2,gold)
      g.project(varyOdd?1:-1,f(varyOdd?1:-1),2,cream)
      result(a,'h(1) = '+signed(f(1))+'    h(−1) = '+signed(f(-1)))
    }}
  })),
  adjust('把左坡翻到右侧 · 对称轴在三',['到对称轴的距离',1,4,3],['已知','对折','结论'],n=>({
    steps:['函数在三及其左侧递增，图象关于横坐标三对称。','取右侧的'+(3+n)+'，对应左侧的'+(3-n)+'。右边越向右，左边的对应点就越向左。','左边向左走高度下降，镜像点同高，因此函数在三及其右侧递减。'],
    demo:a=>{
      const g=plot(a,[-2,8,-3,16]),f=(x:number)=>14-(x-3)**2
      g.curve(f,-1,3);g.mark(3-n,f(3-n),0,gold)
      const copy=a.group(g.X(3),g.Y(0),.14,1,'绕轴对折')
      for(const j of range(33))copy.add(a.ball(g.X(3-j/8)-g.X(3),g.Y(f(3-j/8))-g.Y(0),0,.048,green))
      a.animate(1,t=>{copy.rotation.y=pi*t})
      g.trace(f,3,3+n,2);g.curve(f,3,7,2,green)
      result(a,'f(3+'+n+') = f(3−'+n+')')
    }
  })),
  adjust('既奇又偶 · 除了零函数还有别的取值吗',['假定某点的高度',-3,3,2],['偶性','奇性','重合'],n=>({
    steps:['取一对相反输入。假设右边高度为'+n+'，偶性要求左边高度相同。','奇性要求左边高度为'+(-n)+'。'+(n?'两个要求不相容。':'两个要求刚好一致。'),'任一点都只能输出零。反过来，在任意关于原点对称的定义域上，恒为零就同时满足奇性和偶性。'],
    demo:a=>{
      const g=plot(a,[-3,3,-4,4])
      g.mark(2,n,0,sky);g.mark(-2,n,0,green)
      a.move(a.ring(g.X(2),g.Y(n),.21,.148,gold,1,'奇性要求'),1,[g.X(-2),g.Y(-n),.21],.52)
      g.curve(()=>0,-3,3,2,green,'只能为零')
      result(a,'y = −y    ⇒    y = 0')
    }
  })),
  adjust('输入加九倍倒数 · 先画哪一侧',['正输入',1,7,3],['定义域','换号','镜像'],n=>({
    steps:['分母不能为零，所有非零实数都能输入。正数和它的九倍倒数都为正。','输入'+n+'，和约为'+roundTrig(nineSum(n))+'。换成负数后两项都变号。','函数为奇函数。右支在第一象限，绕原点转半周得到第三象限的左支。'],
    demo:a=>reflect(a,nineSum,n,true,8,14,.7)
  })),
  ...[1,-1].map(d=>adjust(d>0?'正侧转折在三 · 看两输入的乘积':'负侧转折在负三 · 两段怎样排',['内侧点距零的两倍',1,5,3],['作商','分段','极值'],n=>{
    const x=d*n/2
    return {steps:['任取同侧不同的两个数。原数加九倍倒数的变化率，化简为一减去九除以这两个数的积。','取'+x+'和'+3*d+'，乘积为'+1.5*n+'，小于九，变化率为负。',d>0?'从零右侧到三递减，三以后乘积大于九，函数递增。正侧最小值为六。':'从负无穷到负三递增，从负三到零左侧递减。负侧最大值为负六。'],demo:a=>{
      const g=plot(a,d>0?[-1,9,-2,20]:[-9,1,-20,2])
      g.curve(nineSum,d*.5,3*d);g.curve(nineSum,3*d,8*d,0,green,'外段')
      g.trace(nineSum,x,3*d)
      a.rod(g.point(x,nineSum(x)),g.point(3*d,6*d),.046,gold,2,'斜率为负')
      g.mark(3*d,6*d,2,red)
      result(a,'k = 1 − 9/(x₁x₂)    y('+signed(3*d)+') = '+signed(6*d))
    }}
  })),
  adjust('两支之间的空白 · 横线能截出几个点',['目标高度',-10,10,6],['设输出','判别式','值域'],n=>{
    const roots=nineRoots(n)
    return {steps:['令输入加九倍倒数等于'+n+'，乘以非零输入后，得到常数项为九的二次方程，零不会是根。','判别式为输出平方减三十六，现在是'+(n*n-36)+'，'+['没有实根。','有一个二重实根。','有两个不同的实根。'][roots.length],'所以所有不大于负六或不小于六的数都能取到。两个边界也包含在值域里。'],demo:a=>{
      const g=plot(a,[-10,10,-13,13])
      for(const d of [-1,1])g.curve(nineSum,.75*d,10*d)
      a.move(a.box(0,g.Y(-12),.08,7.33,.055,.23,gold,1,'目标高度'),1,[0,g.Y(n),.08])
      for(const x of roots)g.mark(x,n,2,green)
      for(const d of [-1,1])g.mark(3*d,6*d,2,cream)
      result(a,'Δ = '+signed(n*n-36)+'    '+roots.length+' 个交点')
    }}
  })
]
