import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { pour,waterLevel } from './frustumFunctionB.ts'

export const turningPointB:Entry[]=[
  ...['峰顶能和两侧比吗','跨过峰顶的两个值能定序吗','最小值一定在右端吗'].map((title,i)=>adjust('先增后减 · '+title,['右坡每格下降量的两倍',1,7,3],['构造','比较','推断'],n=>{
    const k=n/2,f=(x:number)=>x<=2?x+4:6-k*(x-2)
    const l=[0,0,-1][i],r=[3,3,5][i]
    return {steps:['在负一到二之间严格递增，再到五严格递减。用折线举例，右坡每格下降'+k+'。',[
      '输入零和三时，输出分别为四和'+f(3)+'，都低于输入二处的六。',
      '零处为四，三处为'+f(3)+'。这次左边'+(k===2?'和右边相等。':k<2?'较小。':'较大。'),
      '左端是三，右端是'+f(5)+'，这次'+(k===1?'一样低。':k>1?'右端较低。':'左端较低。')
    ][i],[
      '无论坡度如何，零处小于二处，三处也小于二处。两侧都朝二处升高，所以二处最高。',
      '调节右坡，大小和相等三种情况都能出现。只知道两侧增减方向，还不能比较跨侧两点。',
      '每侧的最低处都在外端点。最小值必然存在，比较两个端点才能确定，不能只看右端。'
    ][i]],demo:a=>{
      const g=plot(a,[-2,6,-5,7])
      g.curve(f,-1,2);g.curve(f,2,5,0,green)
      for(const x of [l,r]){g.mark(x,f(x),1,gold);g.project(x,f(x),1,gold)}
      if(i===0){g.trace(f,-1,2,2);g.trace(f,5,2,2);g.mark(2,6,2,red)}
      else{
        const y=i===1?4:Math.min(f(l),f(r))
        a.box((g.X(l)+g.X(r))/2,g.Y(y),.06,g.X(r)-g.X(l),.05,.22,cream,2,'水平参照')
        a.move(a.ring(g.X(r),g.Y(y),.17,.167,red,2,'比较右点'),2,[g.X(r),g.Y(f(r)),.17],.4)
      }
      result(a,i===0?'f(0) < f(2) > f(3)':'f('+signed(l)+') = '+signed(f(l))+'     f('+r+') = '+signed(f(r)))
    }}
  })),
  adjust('递增函数 · 输出大的一定在左边吗',['第一点输入',1,5,3],['给出输出','反向定位','判断'],n=>({
    steps:['沿严格递增的直线找两点，第一点的输出为'+2*n+'，第二点为零。','从这两个高度向横轴投影，第一点的输入为'+n+'，大于第二点的零。','若第一点输入更小或相等，它的输出就不能更大。所以原命题把方向写反了。'],
    demo:a=>{
      const g=plot(a,[-1,6,-1,11])
      g.curve(x=>2*x,0,5);g.mark(0,0,0,gold)
      a.move(a.ball(g.X(0),g.Y(2*n),.14,.12,green,1,'向右找原像'),1,g.point(n,2*n))
      g.project(n,2*n,2)
      result(a,'f(x₁) > f(x₂)    ⇒    x₁ > x₂')
    }
  })),
  adjust('严格单调 · 同一水平线能交两次吗',['目标函数值',-4,4,1],['作水平线','数交点','反证'],n=>({
    steps:['用一条严格递减的直线举例，取高度'+n+'。','水平截线在横坐标'+(-n)+'处相交一次。若另一个输入不同，两个输入总能排出大小。','无论严格递增还是严格递减，两个输出都应不同，与相等矛盾。所以同值一定来自同一输入。'],
    demo:a=>{
      const g=plot(a,[-5,5,-5,5])
      g.curve(x=>-x,-5,5)
      a.move(a.box(0,g.Y(-5),.04,7.4,.055,.23,gold,1,'水平截线'),1,[0,g.Y(n),.04])
      g.mark(-n,n,2,green);g.project(-n,n,2,green)
      result(a,'f(x₁) = f(x₂)    ⇒    x₁ = x₂')
    }
  })),
  adjust('已知输出反查输入 · 不能漏掉中间的值',['给定输出',-6,2,-2],['输出区间','反算','满覆盖'],y=>({
    steps:['把输入取相反数再减一。已知值域恰好是负六到二的闭区间。','输出'+y+'时，先加一，再取相反数，找到唯一输入'+(-1-y)+'。','值域两端反算得到五和负三。每个中间值都有且只有一个原像，定义域必须完整包含从负三到五，且不能再扩大。'],
    demo:a=>{
      const g=plot(a,[-4,6,-7,3]),x=-1-y
      a.rod(g.point(0,-6),g.point(0,2),.059,sky,0,'给定值域')
      g.curve(t=>-t-1,-3,5,1,cream)
      a.move(a.ball(g.X(0),g.Y(y),.13,.128,gold,1,'唯一原像'),1,g.point(x,y))
      segment(a,g.X(-3),g.X(5),g.Y(0),2,green,'定义域')
      g.mark(x,0,2,gold)
      result(a,'y = '+signed(y)+'    x = '+signed(x)+' ∈ [−3, 5]')
    }
  })),
  adjust('宽口圆台注水 · 逐条检验四幅图',['候选图序号',1,4,1],['计算模型','叠图','排除'],n=>({
    steps:['从空杯开始匀速注水，横轴是时间，纵轴是液面高度。水面越宽，相同时间里升得越少。',['第一图等速上升，需要横截面积不变。','第二图高度始终不变，既非从空杯起步，也没有上升。','第三图越来越陡，适合上面更窄的情形。','第四图先陡后缓，与模型结果相符。'][n-1],'因此选第四图。蓝线按上下半径比为二的一只示例杯计算，只用来核对增减趋势。'],
    demo:a=>{
      pour(a,10,true)
      const curve=[(t:number)=>t,()=>.55,(t:number)=>t*t,waterLevel][n-1]
      const pt=(t:number)=>[-.58+4.37*t,-1.18+3*curve(t),.14]
      a.path(range(81).map(i=>pt(i/80)),n===4?green:red,2,.04,'候选曲线')
      const dot=a.ball(0,0,0,.108,cream,2,'比较水高')
      a.animate(2,t=>{dot.position.fromArray(pt(t))})
      result(a,'图 '+['A','B','C','D'][n-1]+'   '+(n===4?'吻合':'不符')+'     正确选项 D')
    }
  })),
  adjust('截下抛物线 · 哪一端离对称轴更远',['区间内输入',-5,3,-2],['对称轴','分区间','端点'],n=>({
    steps:['二倍平方加六倍输入，对称轴在负一点五，落在负五到三的闭区间里。','左边递减，右边递增。输入'+n+'得到'+(2*n*n+6*n)+'。顶点最低，值为负四点五。','负五离轴三点五格，三离轴四点五格。左端高度二十，右端36，取右端作为最大值。'],
    demo:a=>{
      const g=plot(a,[-6,4,-7,40]),f=(x:number)=>2*x*x+6*x
      a.rod(g.point(-1.5,-7),g.point(-1.5,39),.03,cream,0,'对称轴')
      g.curve(f,-5,-1.5);g.curve(f,-1.5,3,1,green)
      g.trace(f,-5,n)
      for(const x of [-5,3,-1.5]){g.mark(x,f(x),2,gold);g.project(x,f(x),2,gold)}
      result(a,'min f = −4.5      max f = 36')
    }
  })),
  adjust('平方函数 · 小于二的区间能否一概而论',['对称距离的两倍',1,3,2],['限制','找两对','排除'],n=>{
    const x=n/2
    return {steps:['输入可以是任何小于二的数。选负'+x+'、零和'+x+'，都在区间内。','先从左点到零，高度从'+x*x+'降到零，排除递增。','再从零到右点，高度回升，排除递减。原区间不是平方函数的单调区间。'],demo:a=>{
      const g=plot(a,[-3,3,-.5,5]),f=(u:number)=>u*u
      g.curve(f,-2.2,2);g.mark(2,4,0,red,true)
      g.trace(f,-x,0,1,red);g.mark(-x,x*x,1,gold)
      g.trace(f,0,x,2,green);g.mark(x,x*x,2,gold)
      result(a,'f(−'+x+') > f(0) < f('+x+')')
    }}
  }),
  adjust('纵向拉伸 · 乘正数为什么仍然递增',['正倍数',1,5,3],['选定两点','同比伸缩','保序'],k=>({
    steps:['把一个严格递增函数的所有输出都乘正数'+k+'。任选两个输入，右边的原函数值较大。','两点的高度差也变成原来的'+k+'倍，乘正数不改变差的正负。','因此变换后右边仍高于左边，这对任意一对输入成立，新函数仍严格递增。'],
    demo:a=>{
      const g=plot(a,[-2,2,-6,6]),f=Math.cbrt
      g.curve(f,-1,1)
      for(const x of [-1,1])a.move(a.ball(g.X(x),g.Y(x),.17,.12,gold,1,'纵向伸缩'),1,g.point(x,k*x))
      g.curve(x=>k*f(x),-1,1,2,green,'正倍数伸缩')
      a.rod(g.point(1,-k),g.point(1,k),.046,cream,2,'新的高度差')
      result(a,'g(x₂) − g(x₁) = '+k+' [f(x₂) − f(x₁)] > 0')
    }
  })),
  adjust('常数函数 · 没有下降就一定递增吗',['常数值',-3,3,2],['水平线','比较','严格'],n=>({
    steps:['给每个实数都分配相同的输出'+n+'。','任取两个不同输入，图上的点一样高，函数值的差为零。','严格递增要求差为正，严格递减要求差为负。常数函数两种都不满足。'],
    demo:a=>{
      const g=plot(a,[-4,4,-4,4]);g.curve(()=>n,-4,4)
      g.trace(()=>n,-3,3)
      for(const x of [-3,3]){g.mark(x,n,2,green);g.project(x,n,2)}
      result(a,'f(−3) = f(3) = '+signed(n))
    }
  })),
  adjust('不恒定也不单调 · 把折点移一移',['折点横坐标',-2,2,1],['折线','两侧','全域'],n=>({
    steps:['把绝对值函数的折点放在'+n+'，定义域仍是全体实数。','折点左边，向右走输出变小。折点右边，向右走输出变大。','全域上既非递增也非递减。与常数函数不同，这个例子每一侧都是严格单调的。'],
    demo:a=>{
      const g=plot(a,[-5,5,-1,7]),f=(x:number)=>Math.abs(x-n)
      g.curve(f,-4,n);g.curve(f,n,4)
      g.trace(f,-4,n,1,red);g.trace(f,n,4,2,green)
      g.mark(n,0,2,gold)
      result(a,'y = |x − ('+signed(n)+')|')
    }
  }))
]
