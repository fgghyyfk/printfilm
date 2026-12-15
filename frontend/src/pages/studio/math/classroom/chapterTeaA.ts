import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const observations=[85,79.19,74.75,71.19,68.19,65.10]
const excess=observations.map(v=>v-25)
export const ratios=excess.slice(1).map((v,i)=>v/excess[i])
const prediction=(t:number)=>25+60*.9227**t

function cup(a:Stage,x:number,temp:number,s:number){
  const g=a.group(x,-.32,0,s,'温度 '+temp.toFixed(2)+' ℃')
  g.add(a.drum(0,-.64,0,.99,.14,cream),a.drum(0,0,0,.89,1.34,sky),
    a.drum(0,.69,0,.84,.065,0xad652f),a.ring(.89,.07,0,.42,sky,0,'杯柄',.11))
  const lip=a.ring(0,.71,0,.867,cream,0,'杯口',.05)
  lip.rotation.x=Math.PI/2
  g.add(lip);g.rotation.x=.31
  for(const d of [-1,0,1]){
    const vapor=a.ball(x+.37*d,.74,0,.088,cream,s,'温差 '+(temp-25).toFixed(2)+' ℃')
    a.animate(s,t=>vapor.position.set(x+.37*d+.11*Math.sin(5*t+d),.67+(temp-25)/40*t*(d===0?1:.67),.13))
  }
}

export const chapterTeaA:Entry[]=[
  ['两项对数相加 · 真数乘积为正就够了吗','分别检查 第一项的真数是自变量加一，必须大于零。第二项的真数是一减自变量，也要大于零。','取交集 两个不等式同时成立，得到负一与一之间的开区间。','合并 在这个区间内，可以合并成一减自变量平方的对数。一般要先分别验证两个真数都为正。',a=>{
    const X=axis(a,-2,2,-1.12)
    interval(a,X(-1),X(2),1.84,false,true,0,sky)
    interval(a,X(-2),X(1),1.14,true,false,0,gold)
    interval(a,X(-1),X(1),.32,false,false,1,green)
    for(const j of [-1,1])a.move(a.ring(X(j),.31,.28,.24,red,2,'端点排除'),2,[X(j),-.55])
    result(a,'1+x > 0 且 1−x > 0    ⇒   −1 < x < 1')
  }],
  adjust('把两个真数交换 · 对数和的奇偶性',['横坐标乘十',1,9,6],['交换','相加','图象'],n=>{
    const u=n/10,f=(x:number)=>Math.log2(1-x*x)
    return {steps:['取横坐标'+u+'。把输入换成相反数，一加输入和一减输入会互换。','同底的两个对数相加不受次序影响。以二为底，两处的和都约为'+f(u).toFixed(3)+'。','定义域关于零对称，曲线上两点的高度相同，所以和函数为偶函数。'],demo:a=>{
      const g=plot(a,[-1,1,-3,.4])
      for(const d of [-1,1]){
        g.mark(d*u,0,0)
        g.trace(f,0,d*u,1,d<0?green:gold)
      }
      g.curve(f,-.93,.93,2,sky,'以二为底的和函数')
      a.rod(g.point(-u,f(u)),g.point(u,f(u)),.042,cream,2,'同高')
      result(a,'log₂(1−x²) = log₂[1−(−x)²]')
    }}
  }),
  adjust('常数减去递减分式 · 平移会改变单调性吗',['常数',-2,3,1],['分母','倒数','相减'],b=>{
    const f=(x:number)=>2/(2**x+1)
    return {steps:['自变量增大时，二的指数幂加一严格递增，始终大于零。','用二除以这个正数，得到右边越来越低的分式曲线。','常数取'+b+'，减去刚才的分式，图象从左到右上升。换常数只会使它上下平移。'],demo:a=>{
      const g=plot(a,[-3,3,-4,4])
      g.curve(x=>2**x+1,-3,1.5,0,cream,'分母')
      g.curve(f,-3,3,1,sky,'正分式');g.trace(f,-3,3)
      g.curve(x=>b-f(x),-3,3,2,green,'相减后');g.trace(x=>b-f(x),-3,3,2,green)
      result(a,'f(x) = '+b+' − 2/(2^x+1)    递增')
    }}
  }),
  adjust('奇函数参数 · 只验原点够不够',['平移常数',-1,3,1],['必要性','求和','验证'],n=>{
    const f=(x:number)=>n-2/(2**x+1)
    return {steps:['定义域是全体实数。常数取'+n+'，原点处函数值为'+(n-1)+'。奇函数必须在这里取零，所以候选只有一。','把正反两个输入的函数值相加，两个分式通分后相加为二，函数值之和恒为'+(2*n-2)+'。',n===1?'此时任意相反输入的函数值之和都是零，充分性也得到验证。':'和不为零，图象的对称中心偏离原点，当前函数不是奇函数。'],demo:a=>{
      const g=plot(a,[-3,3,-3,3])
      g.curve(f,-3,3,0,sky,'原函数');g.mark(0,f(0),0)
      for(const d of [-1,1])g.trace(f,0,d*2,1,d<0?gold:green)
      a.rod(g.point(-2,f(-2)),g.point(2,f(2)),.026,cream,2,'两点的中点')
      a.ring(g.X(0),g.Y(f(0)),.16,.23,n===1?green:red,2,'对称中心')
      result(a,'f(x) + f(−x) = '+(2*n-2))
    }}
  }),
  adjust('过三个点的分段图 · 一种可能的表达式',['横坐标乘十',0,50,20],['曲线','直线','衔接'],n=>{
    const u=n/10,f=(x:number)=>x<=2?.75*x*x:5-x
    return {steps:['左支从原点到二和三组成的点。假设左支是平方的常数倍，代入端点得到系数四分之三。这一支并不唯一。','右支是直线，横向走三，高度下降三，所以斜率为负一，解析式为五减自变量。','在二处两支都给出三。当前横坐标'+u+'，函数值为'+Number(f(u).toFixed(4))+'。'],demo:a=>{
      const g=plot(a,[0,5,0,3.3])
      g.curve(f,0,2,0,sky,'一种可能的曲线');g.mark(2,3,0)
      g.curve(f,2,5,1,green,'一次函数');g.mark(5,0,1)
      g.trace(f,0,u,2);g.project(u,f(u),2)
      a.ring(g.X(u),g.Y(f(u)),.25,.2,gold,2,'当前取值')
      result(a,'f('+u+') = '+Number(f(u).toFixed(4)))
    }}
  }),
  adjust('给分段图设计情境 · 水量先加速增加再匀速减少',['经过分钟数',0,5,3],['加入','放出','存量'],t=>{
    const v=t<=2?.75*t*t:5-t
    return {steps:['自拟情境。空容器前两分钟的水量按时间平方的四分之三增长，两分钟末达到三升。','之后停止进水，每分钟放出一升。水量按直线下降，到第五分钟正好放空。','第'+t+'分钟末有'+v+'升。横轴只取零到五分钟，不能把后段延伸成负水量。'],demo:a=>{
      for(const d of [-1,1])a.box(2.1*d,0,0,.13,3.32,.83,cream,0,'容器')
      a.box(0,-1.65,0,4.35,.12,.83,cream,0,'底板')
      const water=a.box(0,0,0,4,1,.68,sky,0,'储水量')
      function set(h:number){water.scale.y=h;water.position.y=-1.58+h/2}
      a.animate(0,u=>set(3*u*u))
      a.animate(1,u=>{if(u>0)set(3*(1-u))})
      a.animate(2,u=>{if(u>0)set(v*u)})
      for(const k of [0,1,2,3])a.label(k+' L',[2.73,k-1.58],0,.37)
      a.rod([1.74,-1.58+v,.61],[2.3,-1.58+v,.61],.055,gold,2,'当前水位')
      a.ball(-3.36,-1.62+t*.68,.17,.23,green,2,'第 '+t+' 分钟')
      result(a,t+' min    '+v+' L')
    }}
  }),
  adjust('茶水逐分钟读数 · 六次记录和五段间隔',['记录分钟',0,5,1],['取样','测温','记录'],k=>({
    steps:['室温二十五摄氏度，计时开始时水温八十五度。记录从零分开始，每分钟一次。','第'+k+'分钟温度为'+observations[k]+'度，温差是'+excess[k].toFixed(2)+'度。','六次读数只隔了五分钟。后面要用相邻的温差算比，所以只有五个比值。'],
    demo:a=>{
      cup(a,-2.37,observations[k],0)
      a.drum(.14,.32,0,.1,3.24,cream,0,'温度计')
      const h=excess[k]/20
      a.drum(.14,-1.27+h/2,.11,.073,h,red,1,'比室温高 '+excess[k].toFixed(2))
      a.ball(.14,-1.27,.13,.21,red,1,'参考温度 25 ℃')
      observations.forEach((v,i)=>a.ball(1.14+i*.51,-1.28+(v-60)*.12,0,.14,i===k?gold:sky,2,'第 '+i+' 分钟 '+v+' ℃'))
      result(a,'t = '+k+' min    T = '+observations[k]+' ℃')
    }
  })),
  ['冷却曲线的下界 · 直接按温度乘固定比例会怎样','起点 同样从八十五度开始，先让温度本身每分钟乘零点九二二七。','延长 继续这样算，曲线会降到二十五度以下，最终接近零，和恒定室温的假设冲突。','修正 改成只有高于室温的六十度温差按比例衰减。曲线从上方靠近二十五度。',a=>{
    const g=plot(a,[0,35,0,88])
    g.curve(t=>85*.9227**t,0,35,0,red,'直接缩放水温')
    g.curve(()=>25,0,35,1,cream,'室温')
    g.trace(t=>85*.9227**t,0,35,1,red)
    g.curve(prediction,0,35,2,green,'缩放温差');g.trace(prediction,0,35,2,green)
    result(a,'T(t) = 25 + 60 × 0.9227^t')
  }],
  adjust('逐段温差比 · 用哪两个读数相除',['间隔序号',1,5,1],['扣室温','相除','平均'],k=>({
    steps:['先从两次水温中都减去二十五。第'+k+'段的起止温差分别是'+excess[k-1].toFixed(2)+'与'+excess[k].toFixed(2)+'度。','后一次温差除以前一次，得到约'+ratios[k-1].toFixed(4)+'。','按教材表格先将每段比值保留四位小数，再求平均并保留四位小数，得到零点九二二七。这个倍率是近似值，不能保证每个读数都与曲线重合。'],
    demo:a=>{
      for(const j of [0,1]){
        const h=excess[k-1+j]/20,x=-3.28+j*1.44
        a.box(x,-1.26+h/2,0,.85,h,.5,j?gold:sky,0,'温差 '+(h*20).toFixed(2))
      }
      ratios.forEach((v,i)=>{
        const h=42*(v-.89)
        a.box(.13+i*.85,-1.26+h/2,0,.43,h,.41,i===k-1?gold:cream,1,'比值 '+v.toFixed(4))
      })
      a.label('比值从 0.89 起算',[1.88,1.72],1,.36)
      segment(a,-.15,3.93,-1.26+42*.0327,2,green,'平均约 0.9227')
      result(a,excess[k].toFixed(2)+' / '+excess[k-1].toFixed(2)+' ≈ '+ratios[k-1].toFixed(4))
    }
  })),
  adjust('从起点单独估计倍率 · 要不要开方',['经过分钟数',1,5,5],['起点','还原','比较'],k=>{
    const b=(excess[k]/60)**(1/k)
    return {steps:['将第'+k+'分钟温差除以起始温差六十，得到全段保留比例约'+(excess[k]/60).toFixed(5)+'。','若每一分钟保留同样的比例，就要取'+k+'次方的逆运算，单分钟倍率约为'+b.toFixed(5)+'。','各时刻都从起点估算再平均，与逐段相除再平均使用的数据权重不同，结果可能不一样。'],demo:a=>{
      for(const i of range(k+1)){
        const x=i*1.4-3.47,h=3*b**i
        a.box(x,-1.41+h/2,0,.66,h,.56,i===k?gold:sky,i===0||i===k?0:1,'等比温差 '+(h*20).toFixed(3))
        a.ball(x,-1.41+excess[i]/20,.39,.13,green,2,'记录温差 '+excess[i].toFixed(2))
      }
      segment(a,-3.47,-3.47+k*1.4,-1.74,1,cream,'间隔数 '+k)
      result(a,'a^'+k+' = '+excess[k].toFixed(2)+' / 60')
    }}
  }),
  adjust('拟合后还要看残差 · 哪一分钟偏得最多',['核对分钟',1,5,2],['预测','残差','复查'],k=>{
    const err=observations.map((v,j)=>prediction(j)-v)
    return {steps:['用教材的近似模型估算。第'+k+'分钟温度约'+prediction(k).toFixed(3)+'度，记录是'+observations[k]+'度。','用模型减记录，得到约'+err[k].toFixed(3)+'度。画出各时刻误差，用同一把尺比较。','这五个时刻里，第二分钟的绝对误差最大，约一点三三度。若精度不够可以重选模型，再用独立记录检验。'],demo:a=>{
      observations.forEach((v,i)=>{
        const x=i*1.4-3.48
        a.ball(x,(v-65)*.068+.65,0,.134,sky,0,'记录 '+v)
        a.move(a.ball(x,(v-65)*.068+.65,.16,.102,gold,1,'误差 '+err[i].toFixed(4)),1,[x,-1.41+err[i]])
        if(i)a.box(x,-1.41+err[i]/2,0,.32,err[i],.26,i===k?gold:green,1,'模型减实测')
      })
      a.ring(-.68,-1.41+err[2],.34,.21,red,2,'误差最大')
      result(a,'第 '+k+' 分钟    差 '+err[k].toFixed(3)+' ℃')
    }}
  }),
  adjust('茶水降温反查 · 指定温度需要多少分钟',['目标温度',40,84,60],['目标','换底','解释'],n=>{
    const t=Math.log((n-25)/60)/Math.log(.9227)
    return {steps:['用教材示例的室温和拟合倍率。目标温度为'+n+'度，要让初始温差保留'+((n-25)/60*100).toFixed(2)+'%。','取对数反求时间，模型给出约'+t.toFixed(2)+'分钟。','若按整分钟观察，首次不高于目标的时刻是第'+Math.ceil(t)+'分钟。这是特定环境的估计，换杯子或室温要重新测量。'],demo:a=>{
      const g=plot(a,[0,18,0,90])
      g.curve(prediction,0,18,0,sky,'拟合曲线')
      g.curve(()=>n,0,18,0,cream,'目标 '+n+' ℃')
      g.trace(prediction,0,t)
      g.mark(Math.ceil(t),prediction(Math.ceil(t)),2,green)
      g.project(t,n,2,gold)
      result(a,n+' ℃    t ≈ '+t.toFixed(2)+' min')
    }}
  }),
]
