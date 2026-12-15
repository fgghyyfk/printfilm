import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

const speeds=[50,80,90,75,65]
const meter=[2004,2054,2134,2224,2299,2364]
export const mileageA:Entry[]=[
  adjust('时速阶梯 · 每一块面积表示什么',['行驶小时数',1,5,5],['速率','面积','路程'],n=>({
    steps:['观察前'+n+'小时。每个区间宽一小时，高表示这一小时的平均速率。','把每段的平均速率乘以一小时，得到对应的路程。点柱体查看每一段。','把前'+n+'块面积加起来，共行驶'+(meter[n]-2004)+'千米。'],
    demo:a=>{
      for(const [i,v] of speeds.entries()){
        const x=(i-2)*1.37,y=v*.033
        a.rod([x-.68,y-1.43,0],[x+.68,y-1.43,0],.045,cream,0,'每小时 '+v+' 千米')
        a.label(String(v),[x,y-1.06],0,.34)
        if(i<n)a.box(x,y/2-1.43,-.21,1.32,y,.33,sky,1,v+' 千米')
      }
      segment(a,-3.42,-3.42+1.37*n,-1.61,2,gold,'已计入的时段')
      result(a,speeds.slice(0,n).join(' + ')+' = '+(meter[n]-2004)+' km')
    }
  })),
  adjust('里程表分段累加 · 换速时能从零算吗',['第几个小时的中点',1,5,3],['起点','累加','半程'],n=>{
    const i=n-1,v=meter[i]+speeds[i]/2
    return {steps:['出发时里程表就有两千零四千米。折线图纵轴表示比起点多出的路程。','到第'+n+'小时开始时，读数已经是'+meter[i]+'千米。每一段从上一段的终点接起。','按这一小时匀速估计，再过半小时增加'+speeds[i]/2+'千米，读数达到'+v+'千米。'],demo:a=>{
      const g=plot(a,[0,5,0,360])
      for(const [j,s] of speeds.entries())g.curve(t=>meter[j]-2004+(t-j)*s,j,j+1,0,sky,'这一小时增加 '+s+' 千米')
      g.mark(i,meter[i]-2004,1)
      g.trace(t=>meter[i]-2004+(t-i)*speeds[i],i,i+.5,2,green)
      result(a,meter[i]+' + '+speeds[i]+'/2 = '+v+' km')
    }}
  }),
  adjust('往返途中 · 离起点的距离和总路程',['经过的半小时数',1,13,9],['去程','停留','返程'],n=>{
    const t=n/2,x=Math.min(60*t,150,50*(6.5-t))
    return {steps:['两地相距一百五十千米。每小时六十千米，去程需要两点五小时。','停留一小时，折线水平。随后每小时五十千米，三小时返回。','经过'+t+'小时，离起点'+x+'千米。累计路程为'+(t<=3.5?x:300-x)+'千米，回程不会把路程减掉。'],demo:a=>{
      const g=plot(a,[0,6.5,0,160])
      g.curve(v=>60*v,0,2.5)
      g.curve(()=>150,2.5,3.5,1,gold,'停留一小时')
      g.curve(v=>50*(6.5-v),3.5,6.5,2,green,'返回出发地')
      g.mark(t,x,2,red);g.project(t,x,2,red)
      result(a,t+' h · 距起点 '+x+' km')
    }}
  }),
  adjust('产品盈亏 · 售出多少件抵消固定成本',['销量（百件）',10,20,15],['成本','收入','相交'],n=>{
    const q=100*n,c=150+25*n,r=35*n
    return {steps:['固定成本一百五十万元，每件另需两千五百元。生产'+q+'件的总成本为'+c+'万元。','全部按每件三千五百元售出，收入'+r+'万元。','两条线在一千五百件处相交。本次'+(r===c?'刚好收支平衡。':(r>c?'盈利':'亏损')+Math.abs(r-c)+'万元。')],demo:a=>{
      const g=plot(a,[0,2000,0,700])
      g.curve(x=>150+.25*x,0,2000)
      g.mark(q,c,0)
      g.curve(x=>.35*x,0,2000,1,green,'销售收入')
      g.mark(q,r,1,green)
      g.project(1500,525,2)
      result(a,'利润 = '+(r-c)+' 万元')
    }}
  }),
  adjust('阶梯水费 · 四十八元能反求用水量吗',['用水量（立方米）',8,24,14],['首档','超额','反求'],n=>{
    const p=Math.min(n,12)*3,q=Math.min(6,Math.max(0,n-12))*6,r=9*Math.max(0,n-18)
    return {steps:['前十二立方米每立方米三元。用了'+n+'立方米，第一档收'+p+'元。','十二到十八立方米之间的部分每立方米六元，超过十八立方米的部分每立方米九元。合计'+(p+q+r)+'元。','倒过来，四十八元扣掉首档三十六元，还剩十二元。按第二档可用两立方米，总计十四立方米。'],demo:a=>{
      for(const i of range(n)){
        const h=i<12?.89:i<18?1.78:2.67
        a.box(-3.69+.321*i,-.98+h/2,0,.267,h,.44,i<12?sky:i<18?green:gold,i<12?0:1,'第 '+(i+1)+' 立方米 · '+(i<12?3:i<18?6:9)+' 元')
      }
      a.rod([-3.9,-1.1,0],[3.95,-1.1,0],.039,cream,1,'每根柱代表一立方米')
      segment(a,-3.85,.64,-1.53,2,gold,'四十八元对应十四立方米')
      result(a,p+' + '+q+' + '+r+' = '+(p+q+r)+' 元')
    }}
  }),
  adjust('公交收支 · 下移成本和提高每客收入',['假设客流（十人）',1,8,5],['原线','降本','调价'],n=>({
    steps:['以每人两元、固定成本八十元为例。客流'+10*n+'人时，收支差为'+(20*n-80)+'元。横轴交点表示保本人数。','固定成本少二十元，直线整体上移，保本人数降到三十人。','若只将每客收入提高到四元，纵截距不变，直线更陡，二十人即可保本。'],
    demo:a=>{
      const g=plot(a,[0,80,-80,240])
      g.curve(x=>2*x-80,0,80);g.mark(n*10,20*n-80,0);g.mark(40,0,0,sky)
      g.curve(x=>2*x-60,0,80,1,green,'成本减少');g.mark(30,0,1,green)
      g.curve(x=>4*x-80,0,80,2,gold,'每客收入增加');g.mark(20,0,2)
      result(a,'保本人数 40 → 30 或 20')
    }
  })),
  adjust('弹簧数据拟合 · 直线需要穿过每个点吗',['拉力（牛）',1,5,3],['数据','估计','残差'],n=>{
    const data=[14.2,28.8,41.3,57.5,70.2],v=data[n-1]
    return {steps:['逐次施加一到五牛的力，图上标出五次伸长量。这次选'+n+'牛，实测'+v+'厘米。','每增加一牛大约多伸长十四厘米，用过原点的直线描述趋势。','估计值为'+14*n+'厘米，实测与估计相差'+Number(Math.abs(v-14*n).toFixed(1))+'厘米。近似模型允许有偏差。'],demo:a=>{
      const g=plot(a,[0,7,0,75])
      data.forEach((h,j)=>g.mark(j+1,h,0))
      g.curve(x=>14*x,0,5.25,1,green,'估计伸长量')
      a.path(range(113).map(i=>[3+Math.sin(pi*i/7)*.22,2-i*v*.04/112,Math.cos(pi*i/7)*.22]),cream,2,.034,'实测伸长示意')
      a.box(3,1.8-.04*v,0,.58,.4,.42,red,2,n+' 牛')
      g.mark(n,v,2,red,true)
      result(a,'x ≈ 14F   ·   '+v+' − '+14*n+' = '+Number((v-14*n).toFixed(1)))
    }}
  }),
]

