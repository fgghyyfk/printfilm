import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

const scores=[[98,87,91,92,88,95],[90,76,88,75,86,80],[68,65,73,72,75,82]]
const averages=[88.2,78.3,85.4,80.3,75.7,82.6]
// 本课只重现书中例 8 的数学假设，金额按元计算。
export const caps=[36000,144000,300000,420000,660000,960000,Infinity]
export const rates=[3,10,20,25,30,35,45]
export const offsets=[0,2520,16920,31920,52920,85920,181920]
const band=(x:number)=>caps.findIndex(limit=>x<=limit)
export const due=(x:number)=>x*rates[band(x)]/100-offsets[band(x)]
const base=(n:number)=>Math.max(0,n*80-70160)

export const stepModelA:Entry[]=[
  ...scores.map((data,i)=>adjust(['成绩对照 · 六次都在平均线上方吗','分数波动 · 六次考试中跨过均线几次','趋势与位置 · 低于均分也能进步吗'][i],['考试序号',1,6,6],['数据','对照','趋势'],n=>{
    const v=data[n-1],avg=averages[n-1],diff=Number(Math.abs(v-avg).toFixed(1))
    return {steps:['横向按测试先后排列六个点。第'+n+'次得分'+v+'分。连线只帮助观察走向。','同一次的班级均分是'+avg+'分，本次'+(v>avg?'高':'低')+diff+'分。点两条折线对照。',[
      '六个点都在对应的班级平均点上方，但并非每次都比上次得分高。',
      '相邻两次的相对位置都发生反转，五次跨过均线。只看最后一次会漏掉这种波动。',
      '六次均未高于班级均分，但首尾相差十四分，总体上升，中间也有回落。'
    ][i]],demo:a=>{
      const X=(j:number)=>(j-2.5)*1.37,Y=(s:number)=>-1.37+(s-60)*.084
      for(const [s,row] of [data,averages].entries())row.forEach((v,j)=>{
        const c=s?cream:[green,sky,gold][i]
        a.ball(X(j),Y(v),s*.08,.097,c,s,(s?'均分 ':'得分 ')+v)
        if(j)a.rod([X(j-1),Y(row[j-1]),0],[X(j),Y(v),0],.033,c,s,s?'班级平均':'个人分数')
        if(!s)a.label(String(j+1),[X(j),-1.59],0,.35)
      })
      a.rod([X(n-1),Y(avg),.17],[X(n-1),Y(v),.17],.055,red,2,'差距 '+diff+' 分')
      a.ring(X(n-1),Y(v),.2,.175,red,2,'第 '+n+' 次')
      result(a,v+' − '+avg+' = '+Number((v-avg).toFixed(1)))
    }}
  })),
  adjust('教材扣除模型 · 起点为什么是八万七千七百',['例题收入（百元）',870,1540,1176],['总额','扣除','下限'],n=>{
    const t=base(n),x=-3.73,w=7.46*n/1540
    return {steps:['按教材例题的假设，年收入为'+100*n+'元。四个按比例扣除的项目合计占百分之二十。','剩下'+80*n+'元，再扣去六万、九千六百和五百六十，共七万零一百六十元。','差为负就按零计。收入超过八万七千七百元才有正余额，本例应纳税所得额是'+t+'元。'],demo:a=>{
      segment(a,x,x+w,1.81,0,cream,'总收入 '+100*n)
      segment(a,x,x+.8*w,.95,1,sky,'剩余八成')
      segment(a,x+.8*w,x+w,.95,1,red,'比例扣除')
      const edge=x+7.46*70160/154000
      segment(a,x,edge,.09,1,gold,'定额扣除合计')
      a.rod([edge,-1.29,.1],[edge,1.27,.1],.039,cream,2,'零余额分界')
      if(t)segment(a,edge,x+.8*w,-.83,2,green,'正余额')
      else a.ring(x+.8*w,-.83,0,.2,red,2,'没有正余额')
      result(a,'t = max {0, 0.8x − 70160} = '+t)
    }}
  }),
  adjust('七段折线 · 税率改变时图象为什么不断开',['选择分界点',1,6,1],['分段','左右','比较'],n=>{
    const j=n-1,t=caps[j],v=due(t)
    return {steps:['按教材分段式，选择应纳税所得额'+t+'元处的分界点，左段斜率为百分之'+rates[j]+'。','按左侧表达式算得'+v+'元。把分界数代入右侧延长线，用百分之'+rates[n]+'乘它，再减'+offsets[n]+'。','右式计算结果也是'+v+'元。速算扣除数使两段在这里相接，改变的是斜率。'],demo:a=>{
      const g=plot(a,[0,1100000,0,320000])
      rates.forEach((r,i)=>{
        const l=i?caps[i-1]:0,h=Math.min(caps[i],1100000)
        g.curve(x=>x*r/100-offsets[i],l,h,0,i%2?sky:cream,'斜率 '+r+'%')
      })
      g.trace(due,j?caps[j-1]:0,t,1)
      g.trace(due,Math.min(caps[n],1100000),t,2,green)
      a.ring(g.X(t),g.Y(v),.22,.18,red,2,'交接处 '+v)
      result(a,t+' → '+v+' 元')
    }}
  }),
  adjust('分段合成 · 先扣除再选段',['例题收入（百元）',870,1600,1536],['换元','选段','回代'],n=>{
    const x=n*100,t=base(n),j=band(t),v=due(t)
    return {steps:['只沿用课本中的扣除条件。将收入'+x+'元乘以零点八，减去七万零一百六十，负数按零，得到'+t+'元。',t?'这个余额落入第'+(j+1)+'档，对应百分之'+rates[j]+'，再减速算扣除数'+offsets[j]+'。':'余额是零，直接取零。','代回得到'+v+'元。图上以收入为横轴，十三万二千七百元对应三万六千元的分界。'],demo:a=>{
      const g=plot(a,[0,160000,0,3400]),f=(x:number)=>due(base(x/100))
      g.curve(()=>0,0,87700,0,cream,'余额为零')
      g.curve(x=>(.8*x-70160)*.03,87700,132700,0,sky,'第一段')
      g.curve(x=>.08*x-9536,132700,160000,0,green,'第二段')
      g.mark(132700,1080,1);g.project(132700,1080,1)
      g.mark(x,v,2,red)
      g.trace(f,87700,x,2,red)
      result(a,x+' → '+t+' → '+v+' 元')
    }}
  }),
  adjust('公交阶梯票价 · 五公里整归哪一档',['行程（千米）',1,20,5],['起步','加档','结算'],n=>{
    const fee=1+Math.ceil(n/5)
    return {steps:['按题设，正行程不超过五千米收两元。现在乘车'+n+'千米。','超过起步里程后，每多五千米加一元，不足一段也算一段。每级左端空心，右端实心。','本次应支付'+fee+'元。整五的倍数落在这一档的末端，再往右才会跳到下一档。'],demo:a=>{
      const g=plot(a,[0,20,0,6])
      for(const i of range(4)){
        const s=i?1:0
        g.curve(()=>i+2,i*5,i*5+5,s,sky,(i+2)+' 元')
        g.mark(5*i,i+2,s,red,true);g.mark(5*i+5,i+2,s,green)
      }
      g.project(n,fee,2);a.ring(g.X(n),g.Y(fee),.23,.185,gold,2,'本次 '+fee+' 元')
      result(a,n+' km → '+fee+' 元')
    }}
  }),
  ...([
    ['路程图的水平段 · 堵车时钟还走吗','从家出发，先匀速前进。','中途堵车，时间增加，离家距离保持不变。','道路恢复通畅又开始前进。水平段的长度表示等候时间。',[0,1,2,2,2,3,4]],
    ['折返取物 · 哪一段真的回到了家','离开家，走了一段后停下来检查书包。','折线下降到零，表示折回家中。停留时离家距离仍为零。','再次出门，线段更陡，表示走得比第一次快。',[0,1,1,0,0,2,4]],
    ['步伐加快 · 每段时间多走了多远','按相同时间间隔观察一个从家出发的人。','每次增加的距离比前一次大，连线越来越陡。','这条上弯曲线可以描述不断加快的步伐。',[0,.11,.44,1,1.78,2.78,4]],
    ['逐渐放慢 · 曲线变平就是往回走吗','自编例子中，骑车人从家出发，接近目的地时逐渐放慢。','每段时间增加的距离越来越少，但仍然为正。','线一直上升，表示还在远离家。只有下降才表示往回走。',[0,1.22,2.22,3,3.56,3.89,4]]
  ] as [string,string,string,string,number[]][]).map(([title,start,middle,end,y]):Entry=>{
    return [title,'出发 '+start,'途中 '+middle,'辨图 '+end,a=>{
      const g=plot(a,[0,6,0,5])
      for(const i of range(6)){
        const s=Math.floor(i/2),dy=y[i+1]-y[i]
        a.rod(g.point(i,y[i]),g.point(i+1,y[i+1]),.048,dy===0?gold:dy<0?red:sky,s,dy===0?'停留':dy<0?'靠近家':'远离家')
      }
      const p=a.ball(g.X(0),g.Y(0),.16,.138,green,0,'当前时刻与离家距离')
      for(const s of range(3))a.animate(s,t=>{
        if(s&&t===0)return
        const u=s*2+t*2,i=Math.min(5,Math.floor(u))
        p.position.set(g.X(u),g.Y(y[i]+(u-i)*(y[i+1]-y[i])),.16)
      })
      result(a,'横轴 · 时间    纵轴 · 离家距离')
    }]
  })
]

