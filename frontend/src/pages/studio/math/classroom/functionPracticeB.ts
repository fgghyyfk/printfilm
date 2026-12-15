import type { Entry } from './books.ts'
import { adjust,result,axis,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { reflect } from './reflectRuleB.ts'

export const functionPracticeB:Entry[]=[
  adjust('立方加二倍输入 · 负三与零',['输入',-3,3,-3],['立方','再加','结果'],n=>({
    steps:['把'+n+'连乘三次，得到'+n**3+'。','再加上输入的两倍，也就是'+2*n+'，合起来是'+(n**3+2*n)+'。','零代入得到零。负三代入时，负二十七再加负六，得到-33。'],
    demo:a=>{
      const g=plot(a,[-4,4,-36,36])
      g.curve(x=>x**3,-3,3);g.mark(n,n**3,0,sky)
      a.move(a.ball(g.X(n),g.Y(n**3),.17,.13,gold,1,'加上两倍输入'),1,g.point(n,n**3+2*n),.21)
      g.curve(x=>x**3+2*x,-3,3,2,green)
      for(const x of [-3,0])g.mark(x,x**3+2*x,2,green)
      result(a,'f('+signed(n)+') = '+signed(n**3+2*n))
    }
  })),
  adjust('分母避开一 · 根号允许负一',['试代的整数',-3,4,1],['分母','根式','交集'],n=>({
    steps:['一除以一减输入，分母不能为零，必须排除一。','再加上输入加一的平方根，要求输入不小于负一。','代入'+n+'，'+(n< -1?'根号内为负。':n===1?'分母为零。':'两个条件都满足。')+'负一保留，一要挖掉。'],
    demo:a=>{
      const X=axis(a,-3,4,-1.3)
      for(const x of [-3,4])segment(a,X(x),X(1),1.66,0,sky,'不等于一')
      a.ring(X(1),1.66,.14,.13,red,0,'排除一')
      segment(a,X(-1),X(4),.66,1,green,'不小于负一')
      for(const x of [-1,4])segment(a,X(x),X(1),-.32,2,gold,'交集')
      a.ring(X(1),-.32,.16,.147,red,2,'挖去一点')
      a.move(a.ball(X(n),1.92,.22,.122,cream,2,'检查 '+n),2,[X(n),-.74,.22])
      result(a,'[−1, 1) ∪ (1, +∞)')
    }
  })),
  adjust('一减平方 · 三个输入相隔很远',['输入整数',-2,15,15],['平方','相减','核对'],n=>({
    steps:['先把输入'+n+'平方，得到'+n*n+'。','用一减去这个结果，得到'+(1-n*n)+'。','代入负二、零、十五，依次得到负三、一和-224。横向相同的一格，纵向变化不一定相同。'],
    demo:a=>{
      const g=plot(a,[-4,16,-240,24]),f=(x:number)=>1-x*x
      g.curve(f,-3,15)
      g.trace(f,0,n)
      for(const x of [-2,0,15])g.mark(x,f(x),2,green)
      a.ring(g.X(n),g.Y(f(n)),.14,.18,gold,2,'所选输出')
      result(a,'1 − '+n*n+' = '+signed(f(n)))
    }
  })),
  adjust('一减平方 · 上界以下会漏值吗',['目标输出',-8,2,-3],['上界','解平方','值域'],y=>({
    steps:['实数的平方不小于零，所以一减平方的上界是一，在输入零时达到。','要得到'+y+'，就要让平方等于'+(1-y)+'。'+(y>1?'没有实数解。':y===1?'唯一解是零。':'两个解互为相反数。'),'任取不大于一的目标，都能把一减目标的结果开方，找回合法输入。值域没有下界。'],
    demo:a=>{
      const g=plot(a,[-4,4,-9,3])
      g.curve(x=>1-x*x,-3,3);g.mark(0,1,0,sky)
      a.move(a.box(0,g.Y(2.5),.06,7.3,.053,.18,gold,1,'目标高度'),1,[0,g.Y(y),.06])
      if(y<=1)for(const x of new Set([-Math.sqrt(1-y),Math.sqrt(1-y)]))g.mark(x,y,2,green)
      else a.ring(0,g.Y(y),.17,.16,red,2,'超过上界')
      result(a,'y ∈ (−∞, 1]')
    }
  })),
  adjust('纵轴和函数图象 · 一个交点还是零个',['排除的输入',-2,2,0],['横坐标零','挖点','判断'],n=>({
    steps:['纵轴上的点横坐标只能为零。拿输入加一的直线举例。','现在排除输入'+n+'，'+(n?'零仍有定义，交点高度为一。':'零没有定义，图象与纵轴不相交。'),'如果零不在定义域，就没有交点。否则恰有一个，因为同一输入只对应一个输出。'],
    demo:a=>{
      const g=plot(a,[-4,4,-3,5])
      g.curve(x=>x+1,-4,n-.12);g.curve(x=>x+1,n+.12,4)
      g.mark(n,n+1,1,red,true)
      a.move(a.box(0,0,.04,.066,3,.1,green,2,'纵轴'),2,[0,g.Y(1),.04])
      a.ring(0,g.Y(1),.16,.23,gold,2,'看零是否允许')
      if(n)g.mark(0,1,2,green)
      result(a,n?'0 ∈ D    1 个交点':'0 ∉ D    0 个交点')
    }
  })),
  adjust('两条递增曲线相加 · 增量如何合并',['第二个输入',1,3,2],['同一对输入','两段增量','相加'],n=>({
    steps:['两个函数都在实数上递增。示例取输入和输入的立方，从零走到'+n+'。','两项分别增加'+n+'和'+n**3+'，合计增加'+(n+n**3)+'。','对任意一对从小到大的输入，两个正增量相加仍为正，因此和函数也严格递增。'],
    demo:a=>{
      const g=plot(a,[-3.5,3.5,-32,32])
      g.curve(x=>x,-3,3);g.curve(x=>x**3,-3,3,0,green,'立方')
      a.rod(g.point(n,0),g.point(n,n),.062,sky,1,'一次项增量')
      a.rod(g.point(n,n),g.point(n,n+n**3),.062,green,1,'立方项增量')
      g.curve(x=>x+x**3,-3,3,2,gold,'两项之和')
      g.mark(n,n+n**3,2,gold)
      result(a,'Δ(f + g) = Δf + Δg > 0')
    }
  })),
  adjust('奇函数在一到六递增 · 负侧能确定哪些值',['正侧横坐标',1,6,4],['端值','对应','结论'],n=>({
    steps:['正侧递增，端点一和六的输出分别为四和十。图中的连线只作示意。','取'+n+'，相反输入是'+(-n)+'。若选的是内部点，单凭端点不能算出确切函数值。','负侧也递增，负六处最小为-10，负一处最大为负四。'],
    demo:a=>{
      const g=plot(a,[-7,7,-11,11]),f=(x:number)=>Math.sign(x)*(4+(Math.abs(x)-1)*1.2)
      g.curve(f,1,6);g.mark(n,f(n),0,sky)
      a.move(a.ball(g.X(n),g.Y(f(n)),.14,.111,gold,1,'镜像示意'),1,g.point(-n,f(-n)))
      g.curve(f,-6,-1,2,green)
      for(const x of [-6,-1])g.mark(x,f(x),2,gold)
      result(a,'f(−6) = −10     f(−1) = −4')
    }
  })),
  ...[[-6,7],[1,3],[-6,-4]].map(([l,r],i)=>adjust('平方加六倍输入 · '+['跨过负三','全在轴右侧','全在轴左侧'][i],['区间内输入',l,r,l],['定位','比较','最值'],n=>{
    const f=(x:number)=>x*x+6*x,v=Math.min(r,Math.max(l,-3)),max=Math.max(f(l),f(r))
    return {steps:['对称轴在负三。区间从'+l+'到'+r+'，'+['先减后增。','一直递增。','一直递减。'][i],'输入'+n+'得到'+f(n)+'。离对称轴最近的输入为'+v+'。','最小值为'+f(v)+'。两个端点中离轴更远的一端给出最大值'+max+'。'],demo:a=>{
      const g=plot(a,[-7,Math.max(r,0)+1,-12,Math.max(5,max+5)])
      g.curve(f,l,r);a.rod(g.point(-3,-11),g.point(-3,Math.max(4,max)),.028,cream,0,'对称轴')
      g.trace(f,l,n)
      for(const x of new Set([l,r,v]))g.mark(x,f(x),2,gold)
      result(a,'min f = '+signed(f(v))+'    max f = '+max)
    }}
  })),
  adjust('一加一减相乘 · 换号后两个负号抵消',['正输入',1,4,2],['展开','比较','结论'],n=>({
    steps:['输入加一与输入减一相乘，得到平方减一。','输入正负'+n+'时，两边都为'+(n*n-1)+'。','任意相反输入产生相等的输出，定义域为实数集，所以是偶函数。'],
    demo:a=>reflect(a,x=>x*x-1,n,false,4,17)
  })),
  adjust('输入乘输入加一 · 输出关系能否固定',['正输入',1,3,2],['展开','取相反数','判断'],n=>({
    steps:['展开乘积得到平方加一次项。换号后平方不变，一次项变号。','正负'+n+'对应'+(n*n+n)+'和'+(n*n-n)+'，不相等。','两者之和为两倍平方，也不为零。因此这个函数既不奇也不偶。'],
    demo:a=>{
      const g=plot(a,[-4,4,-2,13]),f=(x:number)=>x*(x+1)
      g.curve(f,-3,3);g.trace(f,-n,n)
      for(const x of [n,-n])g.project(x,f(x),2,green)
      g.mark(-n,f(-n),2,red)
      result(a,'f(x) + f(−x) = 2x²')
    }
  })),
  adjust('输入加立方根 · 负数也能开立方',['正输入',1,4,2],['实数','换号','结论'],n=>({
    steps:['实数都有唯一的实立方根。输入'+n+'时，原数加立方根约为'+roundTrig(n+Math.cbrt(n))+'。','输入取相反数，立方根也变成相反数。','两项同步变号，和函数的定义域为全体实数，因此是奇函数。'],
    demo:a=>reflect(a,x=>x+Math.cbrt(x),n,true,4,6)
  })),
  adjust('平方减一的倒数 · 缺两点也能是偶函数',['正输入的两倍',1,6,2],['排除','成对','结论'],n=>({
    steps:['平方减一在正负一时为零，两个输入都必须排除。','检查正负'+n/2+'，'+(n===2?'都不能输入。':'两个值都约为'+roundTrig(1/((n/2)**2-1))+'。'),'排除两个相反数后定义域仍然对称，其余成对输入的平方相等，所以是偶函数。'],
    demo:a=>{
      const g=plot(a,[-3.5,3.5,-6,6]),f=(x:number)=>1/(x*x-1)
      g.curve(f,-.91,.91)
      for(const d of [-1,1]){
        g.curve(f,1.09*d,3.3*d,1,green)
        g.mark(d,0,1,red,true)
        if(n!==2)g.mark(d*n/2,f(d*n/2),2,gold)
        else a.rod(g.point(d,-5),g.point(d,5),.026,red,2,'无定义')
      }
      result(a,'f(−x) = f(x)    x ≠ ±1')
    }
  }))
]
