import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const growthCompareA:Entry[]=[
  adjust('两次相交 · 二的指数幂一直高于两倍输入吗',['输入乘十',0,30,15],['画图','追踪','判断'],n=>{
    const x=n/10,f=2**x,l=2*x
    return {steps:['画出蓝色的二的指数曲线和金色的两倍直线。输入一和二时，两图象相交。','取横坐标'+x+'，指数幂约为'+f.toFixed(3)+'，直线高度为'+l+'。','当前'+(f===l?'两者相等。':f>l?'指数曲线在上。':'直线在上。')+'从零到三的窗口内，只有一和二之间直线更高。'],demo:a=>{
      const g=plot(a,[0,3,0,8])
      g.curve(u=>2**u,0,3,0,sky,'二的指数函数');g.curve(u=>2*u,0,3,0,gold,'两倍输入')
      g.trace(u=>2**u,0,x,1,sky);g.trace(u=>2*u,0,x,1,gold)
      for(const k of [1,2])a.ring(g.X(k),g.Y(2*k),.23,.16,cream,2,'交点 ('+k+', '+2*k+')')
      if(f!==l)a.rod(g.point(x,l),g.point(x,f),.043,green,2,'高度差')
      result(a,'2^'+x+' '+(f===l?'=':f>l?'>':'<')+' 2 × '+x)
    }}
  }),
  adjust('扩展横轴窗口 · 一次增长怎样被拉开',['窗口右端',3,12,10],['尺度','增量','倍率'],n=>({
    steps:['同一个窗口内画两倍直线和以二为底的指数曲线。横轴现在延伸到'+n+'。','最后一步中，直线上升二，指数幂则增加了'+2**(n-1)+'。','右端两个高度分别为'+2*n+'和'+2**n+'。直线看着变平，是纵轴量程放大了，它本身的斜率仍为二。'],
    demo:a=>{
      const g=plot(a,[0,n,0,2**n])
      g.curve(x=>2*x,0,n,0,gold,'一次增长');g.curve(x=>2**x,0,n,0,sky,'指数增长')
      g.trace(x=>2*x,n-1,n,1,gold);g.trace(x=>2**x,n-1,n,1,sky)
      for(const v of [2*n,2**n])a.ring(g.X(n),g.Y(v),.12,.18,green,2,'高度 '+v)
      result(a,'x = '+n+'    2x = '+2*n+'    2^x = '+2**n)
    }
  })),
  adjust('横坐标乘十 · 常用对数只增加多少',['十的幂次',1,4,3],['放大','对数','直线'],n=>({
    steps:['从一开始，每格把原来的输入乘十。走'+n+'格到达'+10**n+'。','上排每次只增加一，最终常用对数为'+n+'。','下排用十分之一倍的直线，输出达到'+10**(n-1)+'。两排各用自己的高度标尺，比较每步变化。'],
    demo:a=>{
      for(const k of range(n+1)){
        const x=k*1.72-3.41
        a.label(String(10**k),[x,.16],0,.41)
        if(k>0)a.box(x,.53+k*.19,0,.87,k*.38,.55,sky,1,'常用对数 '+k)
        const h=1.32*10**(k-n)
        a.box(x,-1.71+h/2,0,.87,h,.49,gold,2,'十分之一倍 '+10**(k-1))
      }
      result(a,'lg '+10**n+' = '+n+'    x/10 = '+10**(n-1))
    }
  })),
  adjust('每次再走十格 · 对数增量为什么越来越小',['起点是几个十',1,5,3],['同点','移动','比较'],n=>{
    const x=10*n
    return {steps:['常用对数和十分之一倍直线都经过十和一组成的点。取'+x+'作为这一段起点。','横坐标增加十，金色直线始终增加一，蓝色对数曲线这次增加约'+Math.log10(1+1/n).toFixed(4)+'。','向右换一段试试。对数增量由新旧输入的比决定，起点越大，这个比越接近一。'],demo:a=>{
      const g=plot(a,[0,60,0,6])
      g.curve(Math.log10,1,60,0,sky,'常用对数');g.curve(t=>t/10,0,60,0,gold,'十分之一倍')
      g.mark(10,1,0,green)
      for(const [j,f] of [Math.log10,(t:number)=>t/10].entries()){
        g.trace(f,x,x+10,1,j?gold:sky)
        a.rod(g.point(x+10,f(x)),g.point(x+10,f(x+10)),.051,green,2,'增量 '+(f(x+10)-f(x)).toFixed(4))
      }
      result(a,'Δlg x ≈ '+Math.log10(1+1/n).toFixed(4)+'    Δ(x/10) = 1')
    }}
  }),
  adjust('把常用对数放大千倍 · 谁会后来居上',['输入是几万',1,10,5],['换尺度','追踪','比较'],n=>{
    const x=n*10000,f=(t:number)=>1000*Math.log10(t)
    return {steps:['现在把常用对数的函数值放大一千倍。横坐标一万时是四千，直线只有一千。','把输入调到'+x+'，对数放大后约为'+f(x).toFixed(2)+'，直线的值为'+x/10+'。','这里'+(x/10>f(x)?'直线已超过放大的对数曲线。':'放大后的对数曲线仍在上方。')+'放大系数可以推迟超越，但不能改变长远趋势。'],demo:a=>{
      const g=plot(a,[0,100000,0,10000])
      g.curve(f,1,100000,0,sky,'常用对数放大一千倍')
      g.curve(u=>u/10,0,100000,0,gold,'直线')
      g.trace(f,10000,x,1,sky);g.trace(u=>u/10,10000,x,1,gold)
      a.rod(g.point(x,f(x)),g.point(x,x/10),.047,green,2,'高低差')
      result(a,'1000 lg x '+(x/10>f(x)?'<':'>')+' x/10   (x = '+x+')')
    }}
  }),
  adjust('三种增长同框 · 比较一步的增量',['整数起点',1,7,3],['起点','向右','增量'],n=>{
    const delta=Math.log10((n+1)/n)
    return {steps:['从'+n+'出发，比较两倍直线、二的指数幂和常用对数。','自变量增加一。直线增加二，指数增加'+2**n+'，对数只增加约'+delta.toFixed(4)+'。','拖动起点比较多次。直线每步增加量不变，指数增加量翻倍，对数增加量越来越小。'],demo:a=>{
      const g=plot(a,[0,n+1,0,2**(n+1)])
      for(const [j,f] of [Math.log10,(x:number)=>2*x,(x:number)=>2**x].entries()){
        const c=[green,gold,sky][j]
        g.curve(f,1,n+1,0,c,['对数','直线','指数'][j])
        g.trace(f,n,n+1,1,c)
        a.rod(g.point(n+1,f(n)),g.point(n+1,f(n+1)),.044,c,2,'增量 '+(f(n+1)-f(n)).toFixed(4))
        a.label(['对数','直线','指数'][j]+' +'+[delta.toFixed(3),2,2**n][j],[-2.76+j*2.71,-1.54],2,.35)
      }
      result(a,'x = '+n+' → '+(n+1))
    }}
  }),
  adjust('三行表格找指数增长 · 每隔五格看一次',['相邻两列的后列序号',2,7,4],['分行','查比','核对'],n=>{
    const k=n-1,y=5*18**k
    return {steps:['表中自变量每次增加五，比较第'+k+'列与第'+n+'列。三排各用本排最后一列作高度上限。','第二行从'+y/18+'增加到'+y+'，相邻比值是十八。移动滑块核对每一对相邻列。','第一行的差在变，比值也在变。第三行每次增加二十五。只有第二行符合固定倍率的增长。'],demo:a=>{
      for(const [j,f] of [ (i:number)=>5+125*i*i,(i:number)=>5*18**i,(i:number)=>5+25*i].entries()){
        const floor=1.05-1.38*j
        for(const i of range(7)){
          const h=f(i)/f(6)
          a.box(i*1.09-3.27,floor+h/2,0,.75,h,.37,[sky,gold,green][j],0,'第 '+(j+1)+' 行 '+f(i))
        }
        segment(a,(k-1)*1.09-3.27,k*1.09-3.27,floor,1,cream,'比较相邻列')
      }
      a.ring(k*1.09-3.27,-.32,.23,.47,gold,2,'倍率十八')
      result(a,y+' ÷ '+y/18+' = 18')
    }}
  }),
  adjust('三的指数幂与五倍直线 · 改窗口找第二个交点',['窗口档位',1,3,2],['取景','交点','判号'],n=>{
    const r=[1.5,3,6][n-1],h=[8,27,729][n-1]
    return {steps:['横轴当前显示零到'+r+'，蓝线表示三的指数幂，金线表示五倍直线。','第一个交点在零点二六和零点二七之间。'+(n===1?'当前窗口看不到第二个交点。':'第二个交点在二点一七和二点一八之间。'),'扩大窗口再结合差值验算。在非负范围内，两交点之间指数幂较小，两边较大，约以零点二七和二点一七为界。'],demo:a=>{
      const g=plot(a,[0,r,0,h]),f=(x:number)=>3**x
      g.curve(f,0,r,0,sky,'三的指数幂');g.curve(x=>5*x,0,r,0,gold,'五倍直线')
      for(const x of [.26866,2.17028])if(x<=r)a.ring(g.X(x),g.Y(5*x),.2,.19,cream,1,'交点约 '+x.toFixed(2))
      segment(a,g.X(0),g.X(.26866),-1.51,2,green,'指数较高')
      segment(a,g.X(.26866),g.X(Math.min(r,2.17028)),-1.51,2,red,'直线较高')
      if(r>2.17)segment(a,g.X(2.17028),g.X(r),-1.51,2,green,'指数较高')
      result(a,'绿段 3^x > 5x    交点取等')
    }}
  }),
  ['连接对数曲线上两点 · 怎样确定一次函数','交点 常用对数曲线经过一和零组成的点。另一个交点的横坐标为二，高度是二的常用对数。','斜率 向右走一，向上走二的常用对数，所以斜率就是二的常用对数。','延长 直线经过横坐标为一的零点，用斜率乘自变量减一的差，就得到所求函数。',a=>{
    const g=plot(a,[0,3,-.45,.68]),k=Math.log10(2)
    g.curve(Math.log10,.36,3,0,sky,'常用对数');g.mark(1,0,0);g.mark(2,k,0)
    segment(a,g.X(1),g.X(2),g.Y(0),1,green,'水平距离一')
    a.rod(g.point(2,0),g.point(2,k),.043,green,1,'竖向变化 lg 2')
    g.curve(x=>k*(x-1),0,3,2,gold,'割线')
    result(a,'f(x) = (x − 1) lg 2')
  }],
  ['看图辨认自然对数 · 过一零还要看什么','筛选 图象经过一和零组成的点，向右上升且逐渐变平。直线不符合，横坐标一处不为零的也排除。','高度 剩下的候选中，一减倒数始终低于一。题图却穿过了高度一。','确认 自然对数在自然常数处取值一，之后还能超过一，符合这些特征。',a=>{
    const g=plot(a,[0,4,-1.2,1.5])
    g.curve(x=>x-1,0,2.5,0,cream,'直线');g.curve(x=>1.5-.5**x,.02,4,0,red,'在一处不为零')
    g.curve(x=>1-1/x,.46,4,1,gold,'始终小于一');g.curve(()=>1,0,4,1,cream,'高度一')
    g.curve(Math.log,.31,4,2,green,'自然对数');g.mark(Math.E,1,2);g.mark(1,0,2)
    result(a,'ln 1 = 0    ln e = 1')
  }],
]
