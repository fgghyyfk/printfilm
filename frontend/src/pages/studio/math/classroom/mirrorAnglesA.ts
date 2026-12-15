import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { turns,region,normal } from './directedA.ts'

const tangent=(d:number)=>normal(d)%180===90?'正切没有定义。':'正切约为'+roundTrig(Math.tan(rad(d)))+'。'
export function fold(a:Stage,d:number,axisAngle:number,s=1){
  const t=rad(d),v=rad(axisAngle)
  const g=a.group(cx,cy,.18,s,'翻折半径')
  const x=r*Math.cos(t),y=r*Math.sin(t)
  g.add(a.rod([0,0,0],[x,y,0],.045,gold),a.ball(x,y,0,.12,gold))
  const pole=new a.T.Vector3(Math.cos(v),Math.sin(v),0)
  a.rod(point(v,1.84),point(v+pi,1.84),.034,green,0,'对称轴')
  a.animate(s,u=>g.quaternion.setFromAxisAngle(pole,pi*u*(Math.sin(t-v)<0?-1:1)))
}
const fns=[Math.sin,Math.cos,Math.tan]
const names=['正弦','余弦','正切']
export function sharp(a:Stage,d:number,index:number){
  const v=normal(d),p=v%180,t=rad(Math.min(p,180-p)),w=fns[index](rad(d))
  circle(a);turns(a,d);arc(a,0,t,r,2,green)
  arm(a,rad(v),t,2,green)
  const [x,y]=point(rad(d))
  a.ring(x,y,.24,.18,w<0?red:green,1,'原方向决定符号')
  a.label(names[index],[2.49,1.4],0,.46)
  a.label(region(d),[2.49,.36],1,.42)
  a.label(roundTrig(t*180/pi,4)+'°',[2.49,-.68],2,.46)
}

export const mirrorAnglesA:Entry[]=[
  adjust('对径点的三个比值 · 先半周再整周',['附加整圈数',-2,3,1],['点对','转动','比值'],k=>({
    steps:['三十五度对应的点和它的对径点连成一条直径。','加半圈再加'+k+'个整圈，得到'+(215+360*k)+'度。横纵坐标同时变号。','所以正弦和余弦都变号。正切的分子分母同时变号，这里仍为正。'],
    demo:a=>{
      const t=rad(35)
      circle(a);a.rod(point(t),point(t+pi),.041,cream,0,'一条直径')
      projections(a,t,0);arm(a,t,t+pi+2*k*pi,1,gold);pair(a,t+pi)
      result(a,'tan('+ (215+360*k)+'°) = tan 35°')
    }
  })),
  adjust('绕横轴翻折 · 负角的正切',['原角度数',5,175,40],['原角','翻折','作商'],d=>({
    steps:['取'+d+'度，记录终点的横纵坐标。','绕横轴翻转半圈，点落到负'+d+'度的方向。横坐标不变，纵坐标取相反数。',tangent(-d)+(d===90?'这时不能写两个正切相等或相反。':'对比原角，正切也取相反数。')],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);fold(a,d,0);pair(a,-rad(d))
      result(a,'cos(−α) = cos α    sin(−α) = −sin α')
    }
  })),
  adjust('绕纵轴翻折 · 保持高度不变',['原角度数',-90,180,30],['起点','翻折','比较'],d=>({
    steps:['在圆上标出'+d+'度对应的点。','绕纵轴翻折，目标方向是一百八十度减原角，也就是'+(180-d)+'度。','新点与原来的点高度相同，横坐标互为相反数。'+tangent(180-d)],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);fold(a,d,90)
      pair(a,rad(180-d));result(a,'sin(π − α) = sin α')
    }
  })),
  adjust('先反射再中心对称 · 用已有公式推出补角公式',['起始角度',10,80,35],['起点','负角','加半周'],d=>({
    steps:['从'+d+'度出发，想得到'+(180-d)+'度的方向。','先关于横轴对称，变为负'+d+'度。只有正弦变号。','再加半圈，两个坐标都变号。两次变号抵消，所以正弦恢复原值，余弦取相反数。'],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);fold(a,d,0)
      arm(a,-rad(d),pi-rad(d),2,green);arc(a,-rad(d),pi-rad(d),.79,2,green)
      projections(a,rad(d),0);projections(a,pi-rad(d),2)
      result(a,'π + (−α) = π − α')
    }
  })),
  adjust('换成锐角 · 化简时符号由谁决定',['例题编号',1,4,4],['整周','参考角','符号'],n=>{
    const d=[225,480,-960,-2040][n-1],i=[1,0,0,2][n-1],v=normal(d)
    return {steps:['求'+d+'度的'+names[i]+'，去掉整周后是'+v+'度。','终边在'+region(d)+'，与最近的横轴方向夹'+(n===1?45:60)+'度。','原角的'+names[i]+'约为'+roundTrig(fns[i](rad(d)))+'。'+['是负的二分之根号二。','与六十度正弦相等。','两次负号相抵，为二分之根号三。','等于负根号三。'][n-1]],demo:a=>{
      sharp(a,d,i);result(a,['−√2/2','√3/2','√3/2','−√3'][n-1])
    }}
  }),
  ['负角化简的两条路线 · 负九百六十度','直接归位 直接加三周，负九百六十度落在一百二十度方向，正弦为正。','先变号 也可以先把角变成正九百六十度，正弦前加负号。新角落在二百四十度方向。','相互检查 两点关于横轴对称，纵坐标相反。别漏掉外面的负号，两条路线都得到二分之根号三。',a=>{
    circle(a);turns(a,-960,0,sky);turns(a,960,1,gold)
    a.rod(point(2*pi/3),point(4*pi/3),.038,cream,1,'同一横坐标')
    fold(a,240,0,2);projections(a,2*pi/3,2)
    result(a,'sin(−960°) = −sin 240° = √3/2')
  }],
  adjust('半周与整周混合商 · 分母有哪两处限制',['参数角度',0,180,60],['分子','分母','约分'],d=>{
    const t=rad(d)
    return {steps:['取'+d+'度。加半周的余弦变号，加整周的正弦不变，分子就是负余弦乘正弦。','负角再减半周的正切是负正切，减半周的余弦是负余弦。只有原角余弦非零时，它们的乘积才化成正弦。',d===90?'正切不存在，原式没有定义。':d%180===0?'分母为零，不能约去正弦。':'正弦非零，可以约去，结果是负余弦，约为'+roundTrig(-Math.cos(t))+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);arm(a,t,t+pi,0,green);arm(a,0,-t-pi,1,gold);projections(a,t,1)
      for(const v of range(4)){
        const [x,y]=point(v*pi/2)
        a.ring(x,y,.26,.15,red,2,v%2?'正切不存在':'分母为零')
      }
      result(a,d%90?'−cos α ≈ '+roundTrig(-Math.cos(t)):'原式无定义')
    }}
  }),
  adjust('保留参考角 · 弧度和角分一起算',['练习编号',1,6,6],['单位','参考角','记号'],n=>{
    const d=[260,180+180/pi,-36,-70.1,1080/7,1000.35][n-1],i=[1,0,0,2,1,2][n-1]
    const acute=['九分之四倍圆周率','一弧度','五分之一倍圆周率','七十度六分','七分之一倍圆周率','七十九度三十九分'][n-1]
    return {steps:['第'+n+'题，求原角的'+names[i]+'。化到一周以内约为'+roundTrig(normal(d),4)+'度。','参考角为'+acute+'。','原式为这个锐角的'+names[i]+'的相反数。保留锐角本身就可以写出精确表达式。'],demo:a=>{
      sharp(a,d,i)
      result(a,['−cos(4π/9)','−sin 1','−sin(π/5)','−tan 70°6′','−cos(π/7)','−tan 79°39′'][n-1])
    }}
  }),
  adjust('特殊值的符号检验 · 先看投影再代入',['求值编号',1,6,3],['整周','象限','验证'],n=>{
    const d=[-420,-210,-1140,-2310,315,-495][n-1],i=[1,0,2,1,2,0][n-1],t=rad(d)
    return {steps:['第'+n+'题的原角等于'+d+'度，求'+names[i]+'。','化到一周内是'+normal(d)+'度，从'+region(d)+'读出投影的符号。','结果为'+['二分之一','二分之一','负根号三','负的二分之根号三','负一','负的二分之根号二'][n-1]+'，约为'+roundTrig(fns[i](t))+'。'],demo:a=>{
      sharp(a,d,i);projections(a,t,2)
      result(a,['1/2','1/2','−√3','−√3/2','−1','−√2/2'][n-1])
    }}
  }),
  adjust('诱导后合并因子 · 乘方怎样影响负号',['乘积编号',1,2,2],['符号','代换','约去'],n=>({
    steps:[n===1?'第一式中，负角再减半周的正弦两次变号，和原角的正弦相等。':'第二式中，负角余弦不变，加整周的正弦不变。负角再减半周的正切取相反数。',n===1?'负角余弦等于原角余弦，补角正弦又等于原角正弦。':'正切平方后负号消失。再用正弦平方除以余弦平方替换。',n===1?'结果是正弦平方乘余弦。':'原角余弦必须非零，约去两个余弦因子，剩下余弦乘正弦的三次方。'],
    demo:a=>{
      const t=pi/6
      circle(a);arm(a,0,t,0,sky);arm(a,0,-t-pi,0,gold)
      arm(a,t,n===1?pi-t:2*pi+t,1,cream);projections(a,t,1)
      for(const j of range(n+2))segment(a,1.3,1.3+2.8*(j===0?Math.cos(t):Math.sin(t)),1.39-j*.69,2,j?red:green,j?'正弦因子':'余弦因子')
      result(a,n===1?'sin² α cos α':'cos α sin³ α    (cos α ≠ 0)')
    }
  })),
  adjust('负角三值表 · 分清六列的投影',['表格列号',1,6,5],['弧度','归位','比值'],n=>{
    const d=[-240,-225,-300,-315,-480,-495][n-1],t=rad(d)
    return {steps:['第'+n+'列对应'+d+'度。','去掉带方向的整周，得到'+normal(d)+'度。余弦约为'+roundTrig(Math.cos(t))+'，正弦约为'+roundTrig(Math.sin(t))+'。',tangent(d)+'正切要用舍入之前的纵坐标除以横坐标。'],demo:a=>{
      circle(a);turns(a,d,0,sky);pair(a,t,1)
      a.rod(point(t),point(t+pi),.028,cream,2,'斜率不变')
      arc(a,0,rad(normal(d)),r,2,gold)
      result(a,'tan('+d+'°) ≈ '+roundTrig(Math.tan(t)))
    }}
  })
]
