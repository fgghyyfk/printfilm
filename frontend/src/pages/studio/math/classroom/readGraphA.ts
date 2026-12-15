import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

// 空气质量图按纸页曲线估读，折线仅作取点示范。
const air=[38,38,42,25,25,39,38,46,54,92,127,96,83,95,54,34,33,26,13,12,15,23,26,32,60]
const ratios=[36.69,36.81,38.17,35.69,35.15,33.53,33.87,29.89,29.35,28.57]
const temp=[3,8,12,9,7,4,3,2,3]

export const readGraphA:Entry[]=[
  adjust('空气质量曲线 · 怎样估读一个时刻的指数',['时刻（小时）',0,24,12],['辨轴','竖查','横读'],n=>({
    steps:['横轴是当天时刻，纵轴是空气质量指数。按教材曲线取近似点，滑到'+n+'时。','先沿竖线找到曲线上的交点。每个时刻只有一个高度，符合函数的定义。','转向纵轴，读到约'+air[n]+'。这是从图上估读的近似值，不能替代监测记录。'],
    demo:a=>{
      const g=plot(a,[0,24,0,150])
      air.forEach((v,i)=>{
        if(i)a.rod(g.point(i-1,air[i-1]),g.point(i,v),.043,v>100?red:sky,0,'约 '+v)
        if(i&&i%4===0)a.label(String(i),[g.X(i),-1.36],0,.32)
      })
      const x=g.X(n),y=g.Y(air[n])
      a.move(a.ball(x,-1,.14,.15,gold,1,'读图时刻'),1,[x,y])
      a.rod(g.point(n,0),g.point(n,air[n]),.029,gold,1,'时间对应的高度')
      a.move(a.ring(x,y,.2,.176,green,2,'约 '+air[n]),2,[g.X(0),y])
      if(n)segment(a,g.X(0),x,y,2,green,'向纵轴读数')
      result(a,n+' 时   AQI ≈ '+air[n])
    }
  })),
  adjust('恩格尔系数查表 · 年份怎样对应一个百分数',['查表年份',2006,2015,2012],['年份','对应','值域'],n=>{
    const i=n-2006,v=ratios[i]
    return {steps:['从二〇〇六年到二〇一五年，每根柱子代表一年。找到'+n+'年。','点柱顶，食品支出占总支出的百分比是百分之'+v+'。','柱顶只对应十个表中出现的数。两年之间不能擅自补点，值域也不包含所有百分数。'],demo:a=>{
      for(const [k,r] of ratios.entries()){
        const x=(k-4.5)*.79,h=.081*r
        a.box(x,-1.22+h/2,0,.61,h,.52,k===i?gold:sky,0,(2006+k)+' 年 · '+r+'%')
        a.label(String(2006+k).slice(2),[x,-1.58],0,.33)
        a.ball(x,h-1.22,0,.11,cream,1,'百分之 '+r)
      }
      a.ring((i-4.5)*.79,v*.081-1.22,.23,.22,green,2,'选中年份')
      result(a,n+' → '+v+'%')
    }}
  }),
  adjust('食品支出占比 · 总额变化会改变系数吗',['总支出（百元）',5,15,10],['基准','比值','比较'],n=>{
    const ratio=Number((300/n).toFixed(2))
    return {steps:['用自编账本试一试，食品支出固定三百元，总支出为'+n*100+'元。','用食品支出除以全部支出，换算为百分数约为百分之'+ratio+'。','固定分子，扩大分母，占比就会下降。仅凭占比下降不能断定食品支出变少。'],demo:a=>{
      for(const i of range(n)){
        const x=-3.61+i*.521
        a.box(x,1.41,0,.46,.57,.34,i<3?gold:sky,0,i<3?'食品一百元':'其他一百元')
        a.move(a.box(x,1.41,.27,7.2/n-.033,.38,.19,i<3?gold:sky,1,'按总额等分'),1,[-3.6+(i+.5)*7.2/n,.13])
      }
      segment(a,-3.6,-3.6+21.6/n,-.7,2,gold,'食品占比')
      result(a,'300 ÷ '+n*100+' ≈ '+ratio+'%')
    }}
  }),
  ['反比例的值域 · 哪条水平线永远碰不到曲线','分支 取乘积为六。横坐标为零时，没有任何数与它相乘得到六。','反求 给定非零的纵坐标，就能用六除以它找到横坐标。点亮正三和负三对应的两个位置。','排除 纵坐标零也不可能出现，所以定义域和值域都恰好是所有非零实数。',a=>{
    const g=plot(a,[-6,6,-6,6])
    for(const d of [-1,1]){
      g.curve(x=>6/x,d,d*6,0,sky,'两坐标乘积为六')
      g.project(2*d,3*d,1);g.mark(2*d,3*d,1)
    }
    a.rod(g.point(-6,0),g.point(6,0),.039,red,2,'没有交点')
    result(a,'xy = 6   ·   x ≠ 0，y ≠ 0')
  }],
  adjust('同式不同范围 · 二十米绳能围出多大面积',['指定边长（米）',-1,11,7],['配方','限制','取值'],n=>{
    const area=n*(10-n),ok=n>0&&n<10
    return {steps:['自变量乘以十减自变量，配方后是二十五减它与五的差的平方。代入'+n+'得到'+area+'。','如果改作长方形围绳，两条邻边之和为十。每条边必须严格大于零。', (ok?'能围出'+area+'平方米。':'这组边长无法围成长方形。')+'面积能达到二十五，却不能取到零。'],demo:a=>{
      const g=plot(a,[-1,11,-12,27]),f=(x:number)=>x*(10-x)
      g.curve(f,-1,11,0,cream);g.mark(n,area,0,ok?gold:red)
      g.trace(f,0,10,1)
      for(const x of [0,10])g.mark(x,0,1,red,true)
      g.mark(5,25,2,green);g.project(5,25,2)
      result(a,'0 < x < 10    0 < S ≤ 25')
    }}
  }),
  adjust('跨日气温 · 两个八点怎样区分',['距首日八点的小时数',0,24,4],['计时','插值','范围'],n=>{
    const i=Math.min(7,Math.floor(n/3)),v=temp[i]+(temp[i+1]-temp[i])*(n-3*i)/3
    return {steps:['把首日八点当作起点，经过'+n+'小时，来到'+(n<16?'当天':'次日')+((8+n)%24)+'时。','每隔三小时有一次记录。按相邻两点的线段估读，此时约'+Number(v.toFixed(2))+'摄氏度。','最高十二度，最低二度。折线经过中间每个高度，值域是二到十二的闭区间。'],demo:a=>{
      const g=plot(a,[0,24,0,13])
      temp.forEach((t,j)=>{
        if(j)a.rod(g.point(3*j-3,temp[j-1]),g.point(3*j,t),.048,sky,0,'相邻记录之间的连线')
        g.mark(j*3,t,0,cream)
      })
      g.mark(n,v,1);g.project(n,v,1)
      a.rod(g.point(0,2),g.point(0,12),.064,green,2,'从最低温到最高温')
      result(a,'第 '+n+' 小时 · 约 '+Number(v.toFixed(2))+' ℃')
    }}
  }),
  ['对应图的空位 · 右边每个数都要用到吗','输入 上面五个球是输入，下面五个球是允许的输出。由一和二出发的线都指向二。','连线 三对应三，四和五交换位置。上面每个球都恰好有一条线出发。','空位 点下排没有连线的球。输出一从未出现，实际值域只有二、三、四、五。',a=>{
    for(const [j,k] of [1,1,2,4,3].entries()){
      const x=(j-2)*1.42
      bead(a,x,1.59,String(j+1),0,sky,'输入 '+(j+1))
      bead(a,x,-1.2,String(j+1),0,gold,j?'输出 '+(j+1):'答对了 · 一没有原像')
      a.rod([x,1.27,0],[(k-2)*1.42,-.87,0],.042,j<2?green:cream,j<2?0:1,(j+1)+' 对应 '+(k+1))
    }
    a.ring(-2.84,-1.2,.35,.44,red,2,'一不在值域里')
    result(a,'值域 = {2, 3, 4, 5}')
  }],
  adjust('由面积还原边长 · 平方根的情境',['正方形面积',1,16,9],['平铺','开方','核验'],n=>{
    const side=Math.sqrt(n)
    return {steps:['左侧每块小砖面积是一，共有'+n+'块。保持总面积，重新拼成正方形，必要时可以裁切。','边长取面积的算术平方根，约为'+Number(side.toFixed(3))+'。','点金色边。边长乘自己得到原来的面积，负的解不能作为长度。'],demo:a=>{
      for(const j of range(n))a.box(-3.75+j%4*.72,-1.03+Math.floor(j/4)*.72,0,.7,.7,.28,sky,0,'一平方单位')
      const l=.55,r=l+side*.72,b=-1.33
      a.box((l+r)/2,b+(r-l)/2,0,r-l,r-l,.34,green,1,'等面积的正方形')
      segment(a,l,r,b,2,gold,'边长 √'+n)
      result(a,'√'+n+' × √'+n+' = '+n)
    }}
  }),
  ['无穷区间 · 右边没有最后一个数','起点 表示大于等于负一的所有实数，先找到可取的左端点负一。','延展 任取一处停下，都还能再向右添加一个更大的数。','记号 所以右侧用箭头，无穷端永远配圆括号。',a=>{
    const X=axis(a,-4,4,-.64)
    a.ball(X(-1),.52,0,.16,gold,0,'包括负一')
    segment(a,X(-1),X(4),.52,1,green,'向右无限延伸')
    for(const d of [-1,1])a.rod([X(4)-.23,.52+d*.24,0],[X(4)+.1,.52,0],.052,green,2,'没有最后一个数')
    result(a,'[−1, +∞)')
  }],
  adjust('根式与分式代换 · 整体代入前一个数',['正整数参数',1,6,3],['起点','平移','计算'],n=>({
    steps:['输入'+n+'时，根号下加三，分母加二。现在想求前一个整数对应的函数值。','把整个输入换成'+(n-1)+'。根号下成为'+(n+2)+'，分母成为'+(n+1)+'。','两部分相加，结果约为'+Number((Math.sqrt(n+2)+1/(n+1)).toFixed(3))+'。参数为正，换完仍在定义域内。'],
    demo:a=>{
      const x=axis(a,0,9,-1)
      for(const [j,k] of [3,2].entries()){
        const y=1.72-j*1.25
        segment(a,x(n),x(n+k),y,0,j?sky:green,j?'分母加二':'根号内加三')
        a.move(bead(a,x(n+k),y,String(n+k-1),1,gold,'整体左移一格'),1,[x(n+k-1),y])
        a.rod([x(n+k-1),y,0],[x(n+k-1),-.83,0],.028,cream,2,'代入结果')
      }
      result(a,'f('+(n-1)+') = √'+(n+2)+' + 1/'+(n+1))
    }
  })),
]

