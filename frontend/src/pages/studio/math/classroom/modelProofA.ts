import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const perKm=(x:number)=>.125+(x-80)**2/38400
const hourly=(x:number)=>x*perKm(x)

export const modelProofA:Entry[]=[
  ['端点乘积小于零 · 漏掉了什么情况','换元 把二十四倍参数记为新的系数。二次式在负一与一处的值分别是系数减五、系数加三。','判号 两端异号只能给出系数大于负三且小于五。把两个端点处为零的情形也画出来。','反例 系数为负三时，一个根是一，另一个是三分之一。开区间中仍有且只有一个根，所以原来的判断漏解。',a=>{
    const g=plot(a,[-1,1,-8,1])
    g.curve(x=>4*x-1,-1,1,0,sky,'系数取零')
    g.mark(-1,-5,0);g.mark(1,3,0)
    g.curve(x=>-3*x*x+4*x-1,-1,1,1,gold,'系数取负三')
    g.mark(1,0,1,red,true)
    g.mark(1/3,0,2,green);g.project(1/3,0,2,green)
    result(a,'(1−x)(3x−1) = 0    只保留 x = ⅓')
  }],
  adjust('参数变化时开区间有几个根 · 检查两个边界',['二十四倍参数',-6,8,-4],['作图','筛根','分类'],k=>{
    const f=(x:number)=>k*x*x+4*x-1
    const roots=k< -4?[]:k===0?[.25]:k===-4?[.5]:[1/(2+Math.sqrt(4+k)),(-2-Math.sqrt(4+k))/k]
    return {steps:['横坐标限制在负一和一之间，两个端点都不算。当前二次项系数为'+k+'。','方程'+(k===0?'退化为一次方程。':'的判别式为'+(16+4*k)+'。')+'两端函数值分别为'+(k-5)+'和'+(k+3)+'。',k< -4?'没有实根，整条曲线都在横轴下。':k===-4?'出现重根二分之一，恰好一个零点，但两端同号。':k<=5?'开区间里恰好一个根。端点上的根不能算进去。':'开区间里有两个不同的根，分别在零的左右。'],demo:a=>{
      const g=plot(a,[-1.1,1.1,-11,11])
      g.curve(f,-1,1,0,sky,'系数 '+k)
      for(const x of [-1,1])g.mark(x,f(x),1,red,true)
      g.trace(f,-1,1,1)
      for(const v of roots)if(Math.abs(v)<1)g.mark(v,0,2,green)
      a.ring(g.X(0),g.Y(-1),.17,.18,cream,2,'恒过 (0, −1)')
      result(a,'24a = '+k+'    内部零点 '+roots.filter(v=>Math.abs(v)<1).length+' 个')
    }}
  }),
  ['两端同号也能有重根 · 怎样补齐参数集合','负系数 记二次项系数为二十四倍参数。小于负四时判别式为负。等于负四时曲线在二分之一处相切。','遗漏区间 系数在负四与负三之间时，零和一处函数值为负，二分之一处为正，内部反而有两个根。超过五时，两个端点为正，中点为负，也有两个根。','合并 系数从负三到五含两端都只有一个内部根，另加孤立值负四。除以二十四，参数取负六分之一，或从负八分之一到二十四分之五的闭区间。',a=>{
    const X=axis(a,-5,6,-.96)
    a.ball(X(-4),1.33,0,.18,green,0,'重根')
    interval(a,X(-4),X(-3),.57,false,false,1,red)
    interval(a,X(5),X(6),.57,false,true,1,red)
    interval(a,X(-3),X(5),-.18,true,true,2,green)
    a.move(a.ball(X(-4),1.33,.13,.17,green,2,'孤立值 −4'),2,[X(-4),-.18])
    a.label('24a',[3.38,1.56],0,.47)
    result(a,'a ∈ {−1/6} ∪ [−1/8, 5/24]')
  }],
  ['油耗表如何选模型 · 先看静止这一行','原点 题表中速度为零时每小时耗油为零。对数模型在这里没有定义，可以排除。','趋势 以二分之一为底的指数函数加常数始终递减，表中的耗油量却不断上升。','候选 题给的三次多项式没有常数项，可以通过原点，还要用其他四个观测值确定并检查系数。',a=>{
    const g=plot(a,[0,120,0,20])
    for(const [x,y] of [[0,0],[40,6.667],[60,8.125],[80,10],[120,20]])g.mark(x,y,0,sky)
    g.mark(0,0,0,red,true)
    g.curve(x=>.5**x+5,0,120,1,red,'示意加常数五，方向仍下降')
    g.curve(hourly,0,120,2,green,'三次拟合');g.trace(hourly,0,120,2)
    result(a,'Q(0) = 0    试 Q = av³ + bv² + cv')
  }],
  ['把每小时油耗除以速度 · 三次式怎样降一阶','量纲 车辆在行驶时，升每小时除以千米每小时，得到每千米耗油量。零速度那一行不能参与除法。','对称 用四十与一百二十处的数据算出每千米都约六分之一升，中间八十处是八分之一。二次模型的对称轴近似在八十。','确定系数 用六十、八十、一百二十的精确表值解系数，配方后得八分之一加速度与八十之差的平方除以三万八千四百。四十处也符合保留三位小数的记录。',a=>{
    const g=plot(a,[0,120,0,.31])
    for(const x of [40,60,80,120])g.mark(x,perKm(x),0,sky)
    a.rod(g.point(40,1/6),g.point(120,1/6),.033,gold,1,'等高')
    a.rod(g.point(80,0),g.point(80,.31),.025,cream,1,'对称轴')
    g.curve(perKm,.1,120,2,green,'每千米耗油量');g.trace(perKm,40,80,2)
    result(a,'Q/v = 1/8 + (v−80)² / 38400')
  }],
  adjust('每小时和全程 · 同样走二百四十千米',['模型速度',20,120,80],['时间','乘积','最小值'],v=>{
    const t=240/v,q=hourly(v),total=240*perKm(v)
    return {steps:['用题设模型作数学比较。速度取每小时'+v+'千米，走完二百四十千米需要'+Number(t.toFixed(3))+'小时。','每小时耗油约'+q.toFixed(3)+'升，未舍入的耗油率与时间相乘，全程约'+total.toFixed(2)+'升。','全程耗油量为三十加速度与八十之差的平方除以一百六十。平方项取零时模型最小值为三十升。'],demo:a=>{
      const g=plot(a,[0,120,0,75]),f=(x:number)=>240*perKm(x)
      g.curve(f,1,120,0,sky,'全程耗油量')
      g.trace(f,20,v);g.project(v,total,1)
      g.curve(()=>30,0,120,2,cream,'下界三十')
      a.ring(g.X(80),g.Y(30),.2,.21,green,2,'模型最低点')
      result(a,'240 Q/v = 30 + (v−80)² / 160')
    }}
  }),
  ['写一篇对数小论文 · 怎么把主张变成可复算的证据','问题 把对数史缩小成一个问题。为什么过去能用尺上的长度相加来完成乘法？先记录参考资料的作者、页码和年代。','演示 取二和四作例子。用同一把常用对数尺量两段长度并首尾相接，对应刻度八。','复核 让同伴换一对数重做，核对反查误差。正文分清历史材料、现代解释和自己的检验，标出刻度精度的限制。',a=>{
    const X=(x:number)=>7.6*Math.log10(x)-3.8
    for(let i=1;i<=10;i++){
      a.rod([X(i),-.94,0],[X(i),-.38,0],.025,cream,0,'lg '+i+' ≈ '+Math.log10(i).toFixed(4))
      a.label(String(i),[X(i),-1.31],0,.33)
    }
    segment(a,X(1),X(2),.28,1,sky,'第一段 lg 2')
    const block=a.box((X(1)+X(4))/2,1.65,0,X(4)-X(1),.24,.35,gold,1,'第二段 lg 4')
    a.move(block,1,[(X(2)+X(8))/2,.28])
    a.rod([X(8),.5,0],[X(8),-1,0],.044,green,2,'落在八')
    result(a,'lg 2 + lg 4 ≈ 0.9031    对应 8')
  }],
  adjust('复习指数的扩充 · 二分、四分到连续曲线',['每单位等分数',1,8,4],['整点','插入','延伸'],n=>({
    steps:['先标出二的整数次幂。走一步乘二，反向走一步除以二。','每个单位分为'+n+'份，每小步的倍率约为'+(2**(1/n)).toFixed(4)+'，走满一个单位仍翻倍。','用更细的有理数网格逼近根号二，得到二的根号二次幂约二点六六五。指数从整数扩展到实数。'],
    demo:a=>{
      const g=plot(a,[-1,2,0,4])
      for(const k of [-1,0,1,2])g.mark(k,2**k,0,sky)
      for(const j of range(3*n+1)){
        const x=j/n-1
        a.ball(g.X(x),g.Y(2**x),.24,.061,gold,1,'指数 '+x.toFixed(3))
      }
      g.curve(x=>2**x,-1,2,2,green,'实数指数')
      g.trace(x=>2**x,Math.floor(n*Math.SQRT2)/n,Math.SQRT2,2)
      result(a,'2^√2 ≈ '+(2**Math.SQRT2).toFixed(4))
    }
  })),
]
