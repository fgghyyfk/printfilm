import { type Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { turns,region,normal } from './directedA.ts'

export const ratioReviewA:Entry[]=[
  adjust('余弦乘正切 · 约去横坐标之前',['角度',15,165,60],['横坐标','斜率','乘回'],d=>{
    const t=rad(d),v=roundTrig(Math.sin(t))
    return {steps:['取'+d+'度，横坐标约为'+roundTrig(Math.cos(t))+'，纵坐标约为'+v+'。',d===90?'横坐标为零，正切没有定义。':'正切就是纵坐标除以横坐标。沿终边所在直线走过这一段水平位移。',d===90?'不能把原式填成正弦值。化简要保留原来的取值限制。':'水平位移乘斜率，得到纵向位移，约为'+v+'，等于原角的正弦。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky)
      const [x,y]=point(t)
      a.rod(point(t+pi),point(t),.029,gold,1,'终边所在直线')
      if(d!==90)a.rod([cx,cy,.11],[x,cy,.11],.057,green,1,'有向横坐标')
      a.ring(x,cy,.22,.14,d===90?red:green,1,'检查分母')
      if(d===90)a.ring(cx,y,.22,.23,red,2,'原式无定义')
      else a.move(a.ball(x,cy,.23,.13,red,2,'沿纵向移动'),2,[x,y])
      a.label('cos θ ≈ '+roundTrig(Math.cos(t)),[2.54,1],0,.4)
      result(a,d===90?'cos θ = 0，原式无定义':'cos θ · tan θ = sin θ ≈ '+v)
    }}
  }),
  adjust('正切平方加一 · 为什么还要看余弦',['角度',0,180,30],['分配','转化','边界'],d=>{
    const t=rad(d),c=Math.cos(t)**2
    return {steps:['把一加正切平方乘余弦平方，角取'+d+'度，先检查正切。',d===90?'余弦为零，正切没有定义，乘法也无法进行。':'展开得到余弦平方加正切平方乘余弦平方。后一个乘积就是正弦平方。',d===90?'此处不能用化简后的常数补上空缺。':'两部分约为'+roundTrig(c)+'和'+roundTrig(1-c)+'，合在一起正好是一。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      a.rod([1.2,.2,0],[3.95,.2,0],.03,cream,0,'单位长度')
      const [x,y]=point(t)
      a.ring(x,y,.26,.2,d===90?red:green,1,'检查余弦')
      if(d===90)a.ring(2.58,.22,.15,.23,red,2,'不可取')
      else{
        segment(a,1.2,1.2+2.75*c,.44,1,green,'余弦平方')
        if(c<1)segment(a,1.2+2.75*c,3.95,.44,2,red,'正弦平方')
        a.ball(3.95,.43,.24,.13,gold,2,'总长为一')
      }
      result(a,d===90?'tan 90° 无定义':'(1 + tan² α) cos² α = 1')
    }}
  }),
  adjust('四次式降成平方和 · 从面积里提出公因子',['角度',5,85,40],['分割','拼合','归一'],d=>{
    const u=Math.sin(rad(d))**2,v=1-u
    return {steps:['角取'+d+'度，正弦平方约为'+roundTrig(u)+'。用这个长度切分单位正方形的边。','红色小正方形表示正弦四次方。加上金色长方形，公因子是正弦平方，另一因子为一。','余下绿色区域面积为余弦平方。三块刚好拼成单位正方形，所以原式恒为一。'],demo:a=>{
      const b=3.17,x=-2.6,y=-1.39
      a.path([[x,y,0],[x+b,y,0],[x+b,y+b,0],[x,y+b,0],[x,y,0]],cream,0,.028,'单位正方形')
      a.box(x+b*u/2,y+b*u/2,.15,b*u,b*u,.24,red,0,'正弦四次方')
      a.move(a.box(2.52,.97,.2,b*v,b*u,.24,gold,1,'正弦平方乘余弦平方'),1,[x+b*(1+u)/2,y+b*u/2,.15])
      a.move(a.box(2.52,.24,.21,b,b*v,.24,green,2,'余弦平方'),2,[x+b/2,y+b*(1+u)/2,.15])
      a.label('sin² α ≈ '+roundTrig(u),[2.41,1],1,.4)
      a.label('cos² α ≈ '+roundTrig(v),[2.41,-.28],2,.4)
      result(a,'sin⁴ α + sin² α cos² α + cos² α = 1')
    }}
  }),
  adjust('大角的三个函数值 · 看见整圈和剩下的角',['原角编号',1,4,1],['换算','归位','求商'],n=>{
    const d=[-1020,945,-690,1500][n-1],v=normal(d),t=rad(v)
    return {steps:['第'+n+'个角换成角度是'+d+'度。','减去'+(d-v)/360+'个整周后是'+v+'度，终边在'+region(v)+'。','正弦约为'+roundTrig(Math.sin(t))+'，余弦约为'+roundTrig(Math.cos(t))+'，正切约为'+roundTrig(Math.tan(t))+'。'],demo:a=>{
      circle(a);turns(a,d);arc(a,0,t,r,1,green);pair(a,t)
      result(a,d+'° → '+v+'°    tan ≈ '+roundTrig(Math.tan(t)))
    }}
  }),
  adjust('终边过三倍和四倍参数 · 距离总是非负的',['参数',-4,4,-2],['取点','算距离','辨方向'],n=>{
    const k=Math.sign(n)
    return {steps:['参数为'+n+'，点的横坐标为'+3*n+'，纵坐标为'+4*n+'。','两坐标平方相加再开方，距离是参数绝对值的五倍，这里等于'+5*Math.abs(n)+'。',n?'正弦为'+.8*k+'，余弦为'+.6*k+'。两者同时变号时，正切仍是三分之四。':'此时点就是原点，不能确定终边，题设要求参数非零。'],demo:a=>{
      const x=cx+.288*n,y=cy+.384*n
      circle(a);a.ball(x,y,.26,.14,cream,0,'坐标由参数决定')
      if(n){
        a.rod([cx,cy,.05],[x,y,.05],.051,sky,1,'距离 '+5*Math.abs(n))
        a.move(a.ball(x,y,.27,.13,gold,2,'除以正距离'),2,[cx+.6*k*r,cy+.8*k*r])
        projections(a,Math.atan2(4*n,3*n),2)
      }else{
        a.ring(cx,cy,.24,.2,red,1,'原点')
        a.rod(point(Math.atan2(4,3)),point(Math.atan2(-4,-3)),.035,red,2,'无法区分方向')
      }
      a.label('('+3*n+', '+4*n+')',[2.37,1.35],0,.48)
      a.label('r = '+5*Math.abs(n),[2.37,.28],1,.47)
      result(a,n?'(cos, sin) = ('+.6*k+', '+.8*k+')':'r = 0，不能确定方向')
    }}
  }),
  adjust('有向加法 · 特殊角代入后的每一项',['算式编号',1,4,3],['代入','累加','总和'],n=>{
    const terms=[[-6,0,8,-12],[0,0,0,15],[0,-1,.25,-.5,.75,-1],[.75,0,-3]][n-1]
    const sum=terms.reduce((x,y)=>x+y,0)
    return {steps:[['负九十度和二百七十度的正弦都是负一，零度正弦是零，一百八十度余弦是负一。','前三个函数值为零，三百六十度余弦为一，最后一项贡献十五。','三十度的正切平方是三分之一，乘四分之三得到四分之一。三十度的余弦平方是四分之三。','六十度正弦平方为四分之三，二百七十度余弦四次方为零，六十度正切平方为三。'][n-1],'从零出发，顺次加上'+terms.join('，')+'。正数向右，负数向左，零留在原地。','最后落在'+sum+'。拖动题号，比较先平方再乘系数的结果。'],demo:a=>{
      const m=Math.max(1,Math.abs(sum),...terms.map(Math.abs)),X=(v:number)=>3.25*v/m
      a.rod([0,-1.7,0],[0,2,0],.035,cream,0,'零点')
      let total=0
      terms.forEach((v,j)=>{
        const y=1.8-j*.56,s=j===0?0:1
        if(v)segment(a,X(total),X(total+v),y,s,v<0?red:green,'第 '+(j+1)+' 项 '+v)
        a.ball(X(total+v),y,.2,.102,gold,s,'部分和 '+(total+v))
        total+=v
      })
      segment(a,0,X(sum),-1.62,2,sky,'总和')
      result(a,'合计 '+sum)
    }}
  }),
  ['轴上代数式 · 系数再大也消失','投影 看零度正弦与九十度余弦，两个投影都为零。','正切 一百八十度有非零的横坐标，正切为零。这三项乘任意实数仍为零。','推广 整周的正切、半周和整周的正弦、奇数个直角的余弦都为零。五项叠加也只落在原点。',a=>{
    circle(a)
    for(const [i,d] of [0,90,180,270,360].entries()){
      const [x,y]=point(rad(d))
      const s=i<2?0:i===2?1:2
      a.ring(x,y,.12,.14+i*.026,i<2?green:i===2?gold:sky,s,'角度 '+d)
      a.move(a.ball(x,y,.16,.113,cream,s,'零值投影'),s,[cx,cy,.15+i*.1],.28)
    }
    result(a,'a sin 0° + b cos 90° + c tan 180° = 0')
  }],
  adjust('轴端点留下的完全平方 · 两个交叉项怎样合并',['第一条边长度',1,8,5],['取值','扣去','余块'],n=>{
    const w=Math.max(n,3)*.43,h=Math.min(n,3)*.43
    return {steps:['第一条边取'+n+'，另一条边为三。半周余弦是负一，直角正弦和整周余弦都是一。','两道算式都得到两个平方之和减两倍乘积。大正方形先减去两条矩形，再补回重复扣掉的小正方形。','最后面积为'+(n-3)**2+'，等于两条边之差的平方。'],demo:a=>{
      const x=-1.9,y=-1.38
      a.box(x+w/2,y+w/2,0,w,w,.18,green,0,'较大边的平方')
      a.box(x+h/2,y+w/2,.18,h,w,.1,red,1,'竖条')
      a.box(x+w/2,y+h/2,.32,w,h,.1,red,1,'横条')
      a.move(a.box(2.77,.58,.47,h,h,.12,gold,2,'补回重叠部分'),2,[x+h/2,y+h/2,.47])
      a.label('差 '+Math.abs(n-3),[2.84,-.61],2,.43)
      result(a,n+'² + 3² − 2 × '+n+' × 3 = '+(n-3)**2)
    }}
  })
]
