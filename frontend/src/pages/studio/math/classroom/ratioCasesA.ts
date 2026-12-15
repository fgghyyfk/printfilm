import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { turns,region,normal } from './directedA.ts'

function twins(a:Stage,t:number,other:number){
  circle(a)
  for(const v of [t,other]){
    const [x,y]=point(v)
    a.rod([cx,cy,.05],[x,y,.05],.034,sky,0,'候选方向')
    a.ring(x,y,.2,.16,cream,0,'与单位圆的交点')
  }
  arm(a,other,t,1,gold);pair(a,t)
}

export const ratioCasesA:Entry[]=[
  adjust('先归一周再判符号 · 角度制与弧度制混合',['题目编号',1,6,6],['读数','换算','判断'],n=>{
    const d=[186,505,7.6*180,-23*45,940,-59*180/17][n-1],k=[0,2,0,2,1,1][n-1]
    const name=['正弦','余弦','正切'][k],v=[Math.sin,Math.cos,Math.tan][k](rad(d))
    return {steps:['第'+n+'个角换成度数约为'+roundTrig(d)+'度。','将整圈去掉，约为'+roundTrig(normal(d))+'度，终边在'+region(d)+'。','这里'+name+'为'+(v>0?'正':'负')+'数，数值约为'+roundTrig(v)+'。'],demo:a=>{
      circle(a);turns(a,d);projections(a,rad(d),2)
      const [x,y]=point(rad(d))
      if(k!==1)a.ring(x,(y+cy)/2,.21,.13,red,2,'纵向分量')
      if(k!==0)a.ring((x+cx)/2,cy,.21,.13,green,2,'横向分量')
      a.label(name,[2.41,1.21],0,.54);a.label(region(d),[2.4,.05],1,.42)
      result(a,'≈ '+roundTrig(v,5))
    }}
  }),
  ['正弦为负的特殊角 · 第四象限只留右交点','条件 正弦为负的二分之根号三，沿水平线可以找到两个候选点。','选点 题目限定在第四象限，取横坐标为正的右交点，余弦是二分之一。','作商 正弦除以余弦，得到负根号三。注意不能漏掉负号。',a=>{
    twins(a,-pi/3,-2*pi/3)
    a.rod(point(-pi/3),point(-2*pi/3),.044,red,0,'纵坐标相同')
    result(a,'cos α = 1/2    tan α = −√3')
  }],
  ['五、十二、十三的直角三角形 · 终边放在左上方','横坐标 余弦为负十三分之五，把半径放大到十三来想，横坐标是负五。','纵坐标 半径平方减去横坐标平方等于一百四十四。第二象限取正根十二。','比值 回到单位圆，正弦为十三分之十二，正切为负五分之十二。',a=>{
    const t=Math.atan2(12,-5)
    twins(a,t,-t)
    a.rod(point(t),point(-t),.037,green,0,'固定横坐标')
    result(a,'sin α = 12/13    tan α = −12/5')
  }],
  adjust('正切斜率为负四分之三 · 只能取哪两个方向',['象限编号',2,4,2],['直线','筛选','组合'],n=>{
    const k=n===2?-1:1,t=Math.atan2(-3*k,4*k)
    return {steps:['把正切看成斜率。过原点的这条直线只穿过第二和第四象限。','查看第'+n+'象限。'+(n===3?'两坐标都是负数，不符合斜率为负的条件。':'半径取五，横坐标为'+4*k+'，纵坐标为'+(-3*k)+'。'),n===3?'这里没有解。两个有效方向正好相反。':'余弦为'+.8*k+'，正弦为'+(-.6*k)+'，两个数相除时用正弦作分子。'],demo:a=>{
      circle(a);a.rod(point(t),point(t+pi),.048,sky,0,'斜率为负四分之三')
      arc(a,(n-1)*pi/2,n*pi/2,r,1,gold)
      if(n===3)for(const v of [t,t+pi]){const [x,y]=point(v);a.ring(x,y,.22,.18,red,2,'都不在选中象限')}
      else pair(a,t)
      result(a,n===3?'第三象限内无解':'(cos, sin) = ('+.8*k+', '+(-.6*k)+')')
    }}
  }),
  adjust('余弦给出小数 · 精确到百分位的两对值',['余弦的百分数',10,95,68],['竖线','两根','配对'],n=>{
    const c=n/100,t=Math.acos(c),s=Math.sin(t)
    return {steps:['余弦是'+c+'。在圆心右边画一条竖线。','两个交点到横轴的距离相等，正弦的绝对值约为'+s.toFixed(2)+'。','保留中间精度，用正弦除以正余弦，正切的绝对值约为'+(s/c).toFixed(2)+'。正弦和正切必须同号。'],demo:a=>{
      circle(a);a.rod(point(t),point(-t),.04,green,0,'横坐标相同')
      for(const k of [1,-1]){
        const [x,y]=point(k*t),p=k>0?1:2
        a.move(a.ball(x,cy,.17,.124,p===1?gold:sky,p,'同号的一对'),p,[x,y])
        a.label('('+ (k*s).toFixed(2)+', '+(k*s/c).toFixed(2)+')',[2.43,k*.7+.34],p,.4)
      }
      result(a,'(sin α, tan α) 同号配对')
    }}
  }),
  adjust('四项合成 · 先算角再乘系数',['代入四十五度或一百三十五度',1,2,1],['代入','投影','求和'],n=>{
    const u=n===1?45:135,angles=[u+45,u-45,2*u,u+135],v=n===1?[1,0,0,-3]:[0,2,0,0]
    return {steps:['代入'+u+'度，四个角分别化为'+angles.join('、')+'度。','前两项取正弦，后两项取余弦。依次乘一、二、负四和三，得到'+v.join('，')+'。','四项的和为'+(n===1?-2:2)+'。留意最后一项的符号。'],demo:a=>{
      angles.forEach((d,i)=>{
        const x=-3+i*2,t=rad(d),y=.82
        a.ring(x,y,0,.76,sky,0,d+' 度')
        const b=a.group(x,y,.07,0,'第 '+(i+1)+' 项')
        b.add(a.rod([0,0,0],[.76,0,0],.041,gold),a.ball(.76,0,0,.097,gold));a.animate(1,f=>b.rotation.z=t*f)
        const dx=i<2?0:.76*Math.cos(t),dy=i<2?.76*Math.sin(t):0
        a.ball(x+dx,y+dy,.25,.094,i<2?red:green,1,'投影')
        a.box(x,-.76+v[i]*.13,.08,.34,Math.max(.04,Math.abs(v[i])*.26),.18,v[i]<0?red:green,2,'加权结果')
        a.label(String(v[i]),[x,-1.82],2,.35)
      })
      result(a,'f('+u+'°) = '+(n===1?-2:2))
    }}
  }),
  adjust('乘除符号 · 数出负因子',['式子编号',1,4,3],['定位','计负','合成'],n=>{
    const factors=[[[125,'tan'],[273,'sin']],[[108,'tan'],[305,'cos']],[[225,'sin'],[144,'cos'],[330,'tan']],[[150,'cos'],[330,'tan'],[120,'sin']]][n-1] as [number,string][]
    const signs=factors.map(([d,f])=>Math.sign((f==='tan'?Math.tan:f==='sin'?Math.sin:Math.cos)(rad(d))))
    const neg=signs.filter(x=>x<0).length
    return {steps:['第'+n+'式，按顺序观察'+factors.map(([d,f])=>d+'度的'+({sin:'正弦',cos:'余弦',tan:'正切'}[f])).join('、')+'。','从左到右，符号是'+signs.map(k=>k<0?'负':'正').join('、')+'。分母非零，取倒数不改变符号。','共有'+neg+'个负因子，所以结果是'+(neg%2?'负数':'正数')+'。'],demo:a=>{
      factors.forEach(([d,f],i)=>{
        const x=(i-(factors.length-1)/2)*2.82,y=.68
        a.ring(x,y,0,.96,sky,0,f+' '+d+'°')
        for(const [u,v] of [[1,0],[0,1]])a.rod([x-u,y-v,0],[x+u,y+v,0],.017,cream,0,'坐标轴')
        const b=a.group(x,y,.05,1,'角的方向')
        b.add(a.rod([0,0,0],[.96,0,0],.045,gold));a.animate(1,t=>b.rotation.z=t*rad(d))
        a.label(f+' '+d+'°',[x,-.72],1,.37)
        a.box(x,-1.35,0,.56,.09,.1,signs[i]<0?red:green,2,'函数符号')
        if(signs[i]>0)a.box(x,-1.35,0,.09,.56,.1,green,2,'正号')
      })
      result(a,'负因子 '+neg+' 个，积或商为'+(neg%2?'负':'正'))
    }}
  }),
  adjust('角分计算器 · 输入单位与舍入位数',['计算编号',1,4,3],['输入','化简','结果'],n=>{
    const d=[-1005,-675,398+13/60,766.25][n-1],v=normal(d),t=rad(v),w=[Math.sin,Math.tan,Math.cos,Math.tan][n-1](t)
    return {steps:[['负六十七倍圆周率除以十二，求正弦。','负十五倍圆周率除以四，求正切。','三百九十八度十三分，求余弦。先把十三分除以六十。','七百六十六度十五分，求正切。十五分是四分之一度。'][n-1],'去掉整圈后，角度约为'+roundTrig(v,6)+'度。',n===2?'四十五度正切等于一，保留精确值。':'计算到最后再舍入，按四位小数得到'+w.toFixed(4)+'。'],demo:a=>{
      circle(a);turns(a,d);projections(a,t,2)
      a.label(['sin','tan','cos','tan'][n-1],[2.43,1.1],0,.52)
      for(const j of range(4))a.box(1.41+.63*j,-.28,.1,.46,.12+Number(Math.abs(w).toFixed(4).split('.')[1][j])*.145,.22,j===3?gold:green,2,'小数第 '+(j+1)+' 位')
      result(a,n===2?'tan 45° = 1':'≈ '+w.toFixed(4))
    }}
  }),
  adjust('乘积判象限 · 化简后还要排除坐标轴',['条件编号',1,4,3],['定义域','化简','反推'],n=>{
    const q=[[2,3],[3,4],[1,4],[1,3]][n-1],name=['第二、第三','第三、第四','第一、第四','第一、第三'][n-1]
    return {steps:[['正弦乘正切小于零，排除正切无定义和乘积为零的方向。','余弦乘正切小于零，原式要求余弦非零。','正弦除以正切大于零，正切必须存在且非零。','正弦乘余弦大于零，两个坐标必须都非零。'][n-1],['化为正弦平方除以余弦，余弦必须为负。','化为正弦小于零，还要排除纵轴。','化为余弦大于零，还要排除横轴。','两个坐标同号，同时为正或者同时为负。'][n-1],'所以恰好是'+name+'象限。反过来，这两个象限内的方向都满足原来的严格不等式。'],demo:a=>{
      circle(a)
      for(const i of range(4)){const [x,y]=point(i*pi/2);a.ring(x,y,.17,.134,red,0,'坐标轴方向不取')}
      q.forEach((v,i)=>{arc(a,(v-1)*pi/2+.09,v*pi/2-.09,r,i+1,i?green:gold);arm(a,(v-1)*pi/2,(v-.5)*pi/2,i+1,i?green:gold)})
      a.label(['sin·tan < 0','cos·tan < 0','sin/tan > 0','sin·cos > 0'][n-1],[2.46,.54],0,.41)
      result(a,name+'象限')
    }}
  }),
  ['负三分之一的两种解 · 不要把正负号随意配对','定位 纵坐标为负三分之一，画出下面的水平弦。','开方 横坐标平方为九分之八，绝对值是三分之二倍根号二。','配对 正切等于纵坐标除以横坐标。余弦为正时正切为负，余弦为负时正切为正，绝对值均为四分之根号二。',a=>{
    const t=Math.asin(-1/3)
    circle(a);a.rod(point(t),point(pi-t),.037,cream,0,'等高')
    for(const [i,v] of [t,pi-t].entries()){
      arm(a,0,v,i+1,i?sky:gold);projections(a,v,i+1)
      a.label(i?'cos −   tan +':'cos +   tan −',[2.44,1.15-1.65*i],i+1,.37)
    }
    result(a,'|tan x| = √2/4')
  }],
  ['第三象限求坐标差 · 正切为根号三','定向 正切为根号三，直线和横轴夹六十度。原角大于半圈小于四分之三圈。','取点 只要第三象限的交点。余弦是负二分之一，正弦是负的二分之根号三。','相减 横坐标减纵坐标，等于根号三减一再除以二，约为零点三六六。',a=>{
    circle(a);a.rod(point(pi/3),point(4*pi/3),.03,cream,0,'斜率为根号三')
    arm(a,pi,4*pi/3,1,gold);projections(a,4*pi/3,1)
    segment(a,3.6,3.6-Math.sqrt(3),.44,1,red,'纵坐标')
    segment(a,3.6-Math.sqrt(3),2.6,.44,2,green,'两坐标之差')
    result(a,'cos α − sin α = (√3 − 1)/2')
  }]
]
