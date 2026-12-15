import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,projections,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { normal } from './directedA.ts'

import { fold,sharp } from './mirrorAnglesA.ts'

function quarterSteps(a:Stage,k:number,t:number){
  circle(a);arm(a,0,t,0,sky)
  arm(a,t,t+k*pi/2,1,gold)
  for(const i of range(Math.abs(k))){
    const u=t+Math.sign(k)*i*pi/2
    arc(a,u,u+Math.sign(k)*pi/2,.57+Math.floor(i/4)*.34,1,[sky,green,red,gold][i%4])
  }
  pair(a,t+k*pi/2)
}
export const angleCycleA:Entry[]=[
  adjust('跨六圈的角分 · 注意负号的范围',['换算题号',1,6,3],['度分','归位','核算'],n=>{
    const d=[-765,-1574,-2160-52/60,-1751.6,1615+8/60,-1560][n-1],i=[1,0,0,1,1,0][n-1],v=[Math.sin,Math.cos][i](rad(d))
    return {steps:['第'+n+'个角换算后约为'+roundTrig(d,6)+'度。负号同时作用在度和分上。','扣掉整周，终边约在'+roundTrig(normal(d),6)+'度。读出'+(i?'横':'纵')+'坐标。',n===1?'负四十五度与它同终边，余弦是二分之根号二。':n===6?'代表角为二百四十度，正弦是负的二分之根号三。':'保留四位小数为'+v.toFixed(4)+'，中途不先舍入。'],demo:a=>{
      sharp(a,d,i)
      const k=Math.abs(Math.round((d-normal(d))/360))
      for(const j of range(k))a.ring(1.25+j*.4,-1.52,0,.122,sky,2,'消去一周',.024)
      result(a,n===1?'√2/2':n===6?'−√3/2':'≈ '+v.toFixed(4))
    }}
  }),
  adjust('整周减原角 · 从负角推回三个等式',['原角度数',10,170,65],['反射','补周','投影'],d=>({
    steps:['原角为'+d+'度，作关于横轴对称的负角。','从负角再加三百六十度，得到'+(360-d)+'度，终边不动。','横坐标不变，纵坐标变号。'+(d===90?'正切无定义。':'正切也变号。')],
    demo:a=>{
      const t=rad(d)
      circle(a);arm(a,0,t,0,sky);fold(a,d,0,0);arm(a,-t,2*pi-t,1,gold);arc(a,-t,2*pi-t,.91,1,gold)
      pair(a,-t);result(a,d===90?'cos 270° = 0':'tan(360° − α) = −tan α')
    }
  })),
  adjust('一个平方剩负号 · 化简常数与乘积',['参数角度',0,180,30],['正弦乘积','余弦平方','合并'],d=>{
    const t=rad(d),u=Math.sin(t)**2
    return {steps:['原角为'+d+'度，减整周的正弦不变，加半周的正弦变号。两项乘积约为'+roundTrig(-u)+'。','一减正弦平方剩下余弦平方，还要减去两倍余弦平方。','所以结果是负的余弦平方，约为'+roundTrig(u-1)+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);arm(a,t,t+pi,0,gold);projections(a,t,0)
      segment(a,1.18,3.99,1.47,0,cream,'一')
      segment(a,1.18,1.18+2.81*u,1.47,1,red,'扣去正弦平方')
      segment(a,1.18+2.81*u,3.99,.52,1,green,'剩下余弦平方')
      a.move(a.ball(3.99,.52,.2,.13,gold,2,'负余弦平方'),2,[3.99-2.81*(1-u),-.73])
      result(a,'−cos² α ≈ '+roundTrig(u-1))
    }}
  }),
  ['一对乘积抵消 · 两条共同高度','化简 负一千零七十一度加三圈，得到九度。负二百六十一度加一圈，得到九十九度。','相对 九度和负一百七十一度相差半圈，两个正弦互为相反数。','提取 两组乘积都有九十九度的正弦，提取以后，剩下两项相加为零。',a=>{
    const t=pi/20
    circle(a);arm(a,0,t,0,sky);arm(a,0,t+pi/2,0,green);arm(a,t,t-pi,1,gold)
    projections(a,t,1);projections(a,t-pi,1)
    for(const k of [-1,1])a.move(a.ball(2.44,.25+k*1.25,0,.16,k<0?red:green,1,'互为相反数'),2,[2.44,.25],k*.06)
    result(a,'(sin 9° + sin(−171°)) sin 99° = 0')
  }],
  adjust('已知圆上一点 · 不求角度就能读出函数值',['变换编号',1,3,3],['初值','变换','新点'],n=>{
    const t=Math.atan2(4,-3),u=[t+pi,-t,t+pi/2][n-1]
    return {steps:['单位圆上一点的横坐标为负零点六，纵坐标为零点八。',['转半周，两个坐标都变号。','取相反角，只有纵坐标变号。','加直角，把坐标交换，再给新的横坐标变号。'][n-1],'所以正弦是'+roundTrig(Math.sin(u))+'，余弦是'+roundTrig(Math.cos(u))+'。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      if(n===2)fold(a,t*180/pi,0)
      else arm(a,t,u,1,gold)
      pair(a,u);result(a,'P′ = ('+roundTrig(Math.cos(u))+', '+roundTrig(Math.sin(u))+')')
    }}
  }),
  adjust('七个直角加原角 · 由新纵坐标找原横坐标',['新正弦的五分之几',-5,5,3],['化角','换坐标','反推'],n=>{
    const t=Math.acos(-n/5)
    return {steps:['已知七个直角加原角的正弦是'+n/5+'。减掉两周，相当于原角顺时针转九十度。','顺时针转过直角，新纵坐标等于原横坐标的相反数。','于是原角的余弦是'+(-n/5)+'。即使原角不唯一，这个横坐标也确定。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);arm(a,t,t-pi/2,1,gold);projections(a,t-pi/2,1)
      const [x,y]=point(t)
      a.move(a.ball(point(t-pi/2)[0],point(t-pi/2)[1],.27,.14,green,2,'恢复原来的方向'),2,[x,y],.47)
      projections(a,t,2);result(a,'cos α = '+(-n/5))
    }}
  }),
  adjust('已知正弦一半 · 哪两个答案还受象限影响',['选择候选方向',1,2,1],['还原','定值','分支'],n=>{
    const t=n===1?pi/6:5*pi/6
    return {steps:['加半圈后的正弦为负二分之一，所以原正弦为二分之一。取第'+n+'象限的方向。','五倍圆周率减原角的正弦为二分之一。原角减三个直角的余弦为负二分之一。','加直角的正弦为'+(n===1?'正':'负')+'的二分之根号三。余角的正切为'+(n===1?'根号三':'负根号三')+'，两个符号要配对。'],demo:a=>{
      circle(a);a.rod(point(pi/6),point(5*pi/6),.035,cream,0,'两解等高')
      arm(a,0,t,0,sky);arm(a,t,t+pi/2,1,gold);projections(a,t+pi/2,1)
      arm(a,0,pi/2-t,2,green);pair(a,t)
      result(a,n===1?'√3/2，√3':'−√3/2，−√3')
    }}
  }),
  adjust('内角和减去第三角 · 正弦相等时余弦也相等吗',['第三角度数',10,170,70],['构造','补角','比较'],d=>({
    steps:['三角形第三角为'+d+'度，另外两个内角的和为'+(180-d)+'度。','这两个方向关于纵轴对称，纵坐标相同，正弦必然相等。',d===90?'现在两个余弦都为零。这是余弦也相等的特例。':'两个余弦互为相反数且不相等。'],
    demo:a=>{
      const t=rad(d)
      circle(a);arm(a,0,t,0,sky);fold(a,d,90);projections(a,t,2);projections(a,pi-t,2)
      const h=1.48*Math.tan((pi-t)/2),b=1.75/Math.max(1,h)
      a.path([[2.55-b*.74,-.77,0],[2.55,-.77+b*h/2,0],[2.55+b*.74,-.77,0],[2.55-b*.74,-.77,0]],gold,0,.036,'以顶角表示第三角')
      a.ring(point(t)[0],point(t)[1],.24,.175,green,2,'相同高度')
      result(a,'sin(A+B) = sin C    cos(A+B) = −cos C')
    }
  })),
  adjust('内角的半角关系 · 两个半角应当换名吗',['第三角度数',10,170,90],['平分','互余','相等条件'],d=>({
    steps:['第三角取'+d+'度。另两个角的和除以二得到'+(90-d/2)+'度。','它和第三角的一半互余。一个的正弦等于另一个的余弦。',d===90?'两个半角都是四十五度，同名的正弦或余弦也相等。':'两个锐角不同，同名的正弦不相等，同名的余弦也不相等。'],
    demo:a=>{
      circle(a);const t=rad(d/2)
      arm(a,0,t,0,sky);arc(a,0,t,.64,0,sky);fold(a,d/2,45)
      arc(a,t,pi/2,.88,1,gold);pair(a,pi/2-t)
      result(a,'sin((A+B)/2) = cos(C/2)')
    }
  })),
  ['六十度减去锐角 · 同一个余弦解决两问','区间 六十度减去一个锐角，结果在负三十度到六十度之间。已知正弦为三分之一，所以只能取第一象限的交点。','互余 三十度加这个锐角是原角的余角，正弦等于正的三分之二倍根号二。','互补 一百二十度加这个锐角是原角的补角，余弦等于负的三分之二倍根号二。',a=>{
    const t=Math.asin(1/3)
    circle(a);arc(a,-pi/6,pi/3,r,0,sky);arm(a,0,t,0,cream)
    fold(a,t*180/pi,45);projections(a,pi/2-t,1)
    arm(a,t,pi-t,2,green);projections(a,pi-t,2)
    result(a,'sin(π/6 + x) = −cos(2π/3 + x) = 2√2/3')
  }],
  adjust('任意整数的直角 · 从原角出发求正弦',['直角个数',-10,10,-1],['分组','旋转','取纵坐标'],k=>{
    const u=(k%4+4)%4
    return {steps:['原角取二十度，附加'+k+'个直角。四个直角是一圈。','把个数写成四乘'+Math.floor(k/4)+'再加'+u+'，余数确定最后方向。','观察纵坐标，结果为原角的'+['正弦','余弦','负正弦','负余弦'][u]+'。这个轮换规律适用于任意原角。'],demo:a=>{
      quarterSteps(a,k,pi/9);result(a,'sin(nπ/2 + α) = '+['sin','cos','−sin','−cos'][u]+' α')
    }}
  }),
  adjust('任意整数减角式 · 从负角出发求余弦',['直角个数',-10,10,5],['起点','余数','横坐标'],k=>{
    const u=(k%4+4)%4
    return {steps:['先将四十度取相反数，再转'+k+'个直角。','除以四的非负余数为'+u+'。从负角出发，每次转直角，新的横坐标是上一次纵坐标的相反数。','结果为原角的'+['余弦','正弦','负余弦','负正弦'][u]+'。'],demo:a=>{
      quarterSteps(a,k,-rad(40));result(a,'cos(nπ/2 − α) = '+['cos','sin','−cos','−sin'][u]+' α')
    }}
  }),
  adjust('另一条对角线 · 交换之后同时变号',['原角度数',5,85,30],['对称轴','反射','读点'],d=>({
    steps:['过原点画斜率为负一的直线。原角取'+d+'度。','绕这条直线翻折，得到负九十度减原角，即'+(-90-d)+'度的方向。','两个坐标交换后同时变号。新正弦为负余弦，新余弦为负正弦。'],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);fold(a,d,-45)
      pair(a,rad(-90-d));result(a,'(x, y) → (−y, −x)')
    }
  }))
]
