import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { circle,arm,arc,projections,point,cx,cy,r,rad } from './trigonometry.ts'
import { turns,normal,region } from './directedA.ts'
import { pair,roundTrig } from './unitPointA.ts'

const sign=(v:number)=>v===0?'等于零':v<0?'为负数':'为正数'
const value=(name:string,d:number)=>roundTrig((name==='正弦'?Math.sin:name==='余弦'?Math.cos:Math.tan)(rad(d)),5)
function read(a:Stage,d:number,name:string,v:number){
  circle(a);turns(a,d)
  const [x,y]=point(rad(d))
  projections(a,rad(d),2)
  a.ring(x,y,.26,.19,v===0?cream:v>0?green:red,2,'函数值'+sign(v))
  a.label(name,[2.42,1.44],0,.52)
  a.rod([1.13,.23,0],[3.91,.23,0],.024,cream,1,'中间为零，右正左负')
  a.box(2.52,.23,0,.044,.42,.1,cream,1,'零')
  a.move(a.ball(2.52,.23,.22,.135,v<0?red:green,2,name+sign(v)),2,[2.52+1.42*Math.tanh(v),.23],.29)
  a.label(region(d),[2.52,-.85],1,.42)
  result(a,name+' ≈ '+v)
}

export const trigSignsA:Entry[]=[
  adjust('四象限的符号 · 分别检查横纵坐标',['目标象限',1,4,2],['纵坐标','横坐标','商'],n=>{
    const t=(n-.5)*pi/2
    return {steps:['第'+n+'象限在横轴'+(n<=2?'上':'下')+'方，正弦'+sign(Math.sin(t))+'。','横坐标'+sign(Math.cos(t))+'，所以余弦'+sign(Math.cos(t))+'。','两坐标相除，正切'+sign(Math.tan(t))+'。坐标轴上的点要单独判断。'],demo:a=>{
      circle(a);arm(a,0,t,0,gold)
      const [x,y]=point(t)
      a.rod([x,cy,.17],[x,y,.17],.058,red,0,'纵坐标');a.rod([cx,cy,.17],[x,cy,.17],.058,green,1,'横坐标')
      arc(a,t-pi/4+.04,t+pi/4-.04,r,2,green)
      for(const [i,f] of [Math.sin,Math.cos,Math.tan].entries()){
        const v=f(t)
        segment(a,2.5,2.5+Math.sign(v)*1.28,1.77-1.08*i,i,v>0?green:red,'符号')
        a.label(['sin','cos','tan'][i]+(v>0?' > 0':' < 0'),[2.5,1.38-1.08*i],i,.39)
      }
      result(a,'第 '+n+' 象限')
    }}
  }),
  ['正弦负而正切正 · 从交集到充要条件','条件一 正弦为负，保留下半圆，包括纵轴负半轴的端点。','条件二 正切为正要求两个坐标同号，只取第一、第三象限，不含轴端点。','双向 两个条件同时成立只剩第三象限。反过来，第三象限两坐标都负，正弦负而正切正。',a=>{
    circle(a);arc(a,pi+.03,2*pi-.03,r,0,sky)
    for(const t of [0,pi])arc(a,t+.05,t+pi/2-.05,1.17,1,gold)
    arm(a,pi,pi*1.25,2,green);arc(a,pi+.04,1.5*pi-.04,.78,2,green)
    a.label('sin < 0',[2.5,1.4],0,.45);a.label('tan > 0',[2.5,.31],1,.45)
    result(a,'交集为第三象限')
  }],
  adjust('整周平移不改函数值 · 正切要检查分母',['增加整圈',-3,3,-2],['起点','绕行','比较'],n=>({
    steps:['从四十五度起步，单位圆上横纵坐标相等且都为正。','多转'+n+'个整圈后是'+(45+n*360)+'度，终边仍经过同一个点。','正弦和余弦保持不变。横坐标不为零，所以这里正切也保持为一。'],
    demo:a=>{
      circle(a);arm(a,pi/4,pi/4,0,sky)
      arm(a,pi/4,pi/4+n*2*pi,1,gold)
      for(const j of range(Math.abs(n)))a.ring(cx,cy,.11,.54+j*.28,n<0?red:green,1,'一整周',.026)
      a.ball(point(pi/4)[0],point(pi/4)[1],.4,.121,gold,1,'同一个交点')
      pair(a,pi/4)
      result(a,'tan('+ (45+n*360)+'°) = 1')
    }
  })),
  adjust('判定符号 · 大角负角和轴上角',['例题编号',1,4,3],['输入','归位','符号'],n=>{
    const d=[250,-45,-672,540][n-1],name=['余弦','正弦','正切','正切'][n-1],v=value(name,d)
    return {steps:['判断'+d+'度的'+name+'符号。','去掉整周后得到'+normal(d)+'度，终边在'+region(d)+'。',name+sign(v)+'。算得近似值为'+v+'。'],demo:a=>read(a,d,name,v)}
  }),
  adjust('跨圈精确值 · 度分与圆周率倍数',['化简编号',1,3,1],['原式','去圈','求值'],n=>{
    const d=[1480+1/6,405,-330][n-1],name=['正弦','余弦','正切'][n-1]
    const v=value(name,d)
    return {steps:['求'+['一千四百八十度十分','四分之九倍圆周率','负六分之十一倍圆周率'][n-1]+'的'+name+'。','化到一圈内，得到'+['四十度十分','四十五度','三十度'][n-1]+'。',name+['保留三位小数约为零点六四五','等于二分之根号二','等于三分之根号三'][n-1]+'。'],demo:a=>{
      read(a,d,name,v)
      arc(a,0,rad(normal(d)),r,2,gold)
    }}
  }),
  adjust('填表先看终边 · 同时核对三个函数值',['表中列号',1,5,5],['去整周','坐标','相除'],n=>{
    const d=[360,390,-180,-240,675][n-1],t=rad(d)
    return {steps:['把第'+n+'列的角换成'+d+'度，去掉整周后是'+normal(d)+'度。','正弦约为'+roundTrig(Math.sin(t))+'，余弦约为'+roundTrig(Math.cos(t))+'。','用未舍入的纵坐标除以横坐标，正切约为'+roundTrig(Math.tan(t))+'。'],demo:a=>{
      circle(a);turns(a,d,0,sky);pair(a,t,1)
      segment(a,2.54,2.54+.75*Math.tan(t),-1.11,2,gold,'纵横之比')
      a.ring(2.54+.75*Math.tan(t),-1.11,.15,.14,gold,2,'正切值')
      result(a,'tan '+d+'° ≈ '+roundTrig(Math.tan(t)))
    }}
  }),
  adjust('内角和半角 · 哪些函数可以为负数',['三角形内角（度）',1,179,120],['内角','半角','分类'],d=>({
    steps:['三角形内角取'+d+'度，终边在上半圆，正弦为正。','折半得到'+d/2+'度，一定在第一象限，半角的正切为正。',d===90?'原角的余弦为零，正切没有定义。':d>90?'原角为钝角，余弦与正切都是负数。':'原角为锐角，余弦与正切都是正数。'],
    demo:a=>{
      circle(a);arc(a,0,pi,r,0,sky);arm(a,0,rad(d),0,sky)
      arm(a,rad(d),rad(d/2),1,gold);arc(a,0,rad(d/2),.63,1,gold)
      pair(a,rad(d))
      result(a,'0° < '+d/2+'° < 90°')
    }
  })),
  adjust('正负与零的练习 · 先化成小角再检验',['符号题号',1,6,3],['角度','终边','判断'],n=>{
    const d=[156,576,-450,-382.5,-240,556][n-1],name=['正弦','余弦','余弦','正切','正弦','正切'][n-1],v=value(name,d)
    return {steps:['第'+n+'题换成角度制，判断'+d+'度的'+name+'。','代表角是'+normal(d)+'度，指向'+region(d)+'。',name+sign(v)+'，取值约为'+v+'。'],demo:a=>{
      read(a,d,name,v)
      a.ring(cx,cy,.14,.24,cream,1,'以原点为中心去整圈')
    }}
  }),
  adjust('两个符号确定象限 · 横纵半平面的交集',['所求象限',1,4,4],['正弦','余弦','合取'],n=>{
    const up=n<=2,right=n===1||n===4,t=(n-1)*pi/2
    return {steps:['要唯一确定第'+n+'象限，先要求正弦'+(up?'大':'小')+'于零。','再要求余弦'+(right?'大':'小')+'于零。看两条弧共同覆盖的方向。','两者同时满足恰好是目标象限中的方向。这两个严格不等式都排除了相应坐标轴。'],demo:a=>{
      circle(a);arc(a,up?0:pi,up?pi:2*pi,r,0,sky);arc(a,right?-pi/2:pi/2,right?pi/2:1.5*pi,1.16,1,gold)
      arc(a,t+.026,t+pi/2-.026,.81,2,green);arm(a,t,t+pi/4,2,green)
      a.label('sin '+(up?'>':'<')+' 0',[2.4,1.2],0,.45)
      a.label('cos '+(right?'>':'<')+' 0',[2.4,.22],1,.45)
      result(a,'第 '+n+' 象限')
    }}
  }),
  adjust('化简以后再计算 · 精度和特殊值',['计算题号',1,4,1],['输入','约化','核算'],n=>{
    const d=[1109,1140,-1050,-1395][n-1],name=['余弦','正切','正弦','正切'][n-1],v=value(name,d)
    return {steps:['先求'+d+'度的'+name+'，用整周保持函数值不变。','只需计算'+normal(d)+'度的'+name+'。',['四舍五入到万分位，得到零点六五六一。','六十度的正切为根号三。','三十度的正弦为二分之一。','四十五度的正切为一。'][n-1]],demo:a=>{
      read(a,d,name,v)
      for(const i of range(Math.abs((d-normal(d))/360)))a.ball(1.59+.47*i,-1.46,0,.12,sky,2,'已消去的整周')
    }}
  })
]
