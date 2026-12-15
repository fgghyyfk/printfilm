import { type Entry } from './books.ts'
import { adjust,result } from './mathLab.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { circle,arm,arc,point,projections,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'
import { turns,normal } from './directedA.ts'

import { fold,sharp } from './mirrorAnglesA.ts'

export const quarterA:Entry[]=[
  adjust('对角线翻折 · 交换横纵坐标',['原角度数',-90,180,30],['原点位置','转轴','互余'],d=>({
    steps:['标出'+d+'度在单位圆上的点。绿色轴经过原点，横纵坐标相等。','让整条半径绕绿轴翻转半圈，新的角是九十度减原角，也就是'+(90-d)+'度。','原来的横坐标变成纵坐标，原来的纵坐标变成横坐标。新角的正弦等于原角的余弦。'],
    demo:a=>{
      circle(a);arm(a,0,rad(d),0,sky);fold(a,d,45)
      pair(a,rad(90-d));result(a,'(x, y) → (y, x)')
    }
  })),
  adjust('对角线为什么平分弦 · 验证中点与垂直',['原角度数',0,90,15],['两点','中点','垂直'],d=>{
    const t=rad(d),[x,y]=point(t),[u,v]=point(pi/2-t)
    return {steps:['一个点对应'+d+'度，另一个把两坐标互换。',d===45?'两点重合，恰好在对称轴上。':'中点的两个坐标都是原来横纵坐标的平均值，中点一定在对角线上。',d===45?'这个点翻折后保持原位。':'两点间的横向变化和纵向变化互为相反数，连线斜率为负一。所以对角线是垂直平分线。'],demo:a=>{
      circle(a);a.rod(point(pi/4),point(-3*pi/4),.032,green,0,'横纵坐标相等')
      a.ball(x,y,.18,.111,sky,0,'原来坐标');a.ball(u,v,.18,.111,gold,0,'交换坐标')
      if(d!==45)a.rod([x,y,.16],[u,v,.16],.033,cream,1,'斜率负一')
      const m=(x+u)/2,n=(v+y)/2
      a.move(a.ball(x,y,.3,.131,red,1,'中点'),1,[m,n])
      a.ring(m,n,.31,.198,green,2,'对称轴经过中点')
      result(a,d===45?'x = y':'M = ((x+y)/2, (x+y)/2)')
    }}
  }),
  adjust('连续翻两次 · 为什么横坐标多一个负号',['起始角度',5,85,25],['对角线','纵轴','读数'],d=>({
    steps:['先把'+d+'度对应的半径绕对角线翻折，两坐标交换。','再绕纵轴翻一次，原来的纵坐标来到横轴上，符号反转。目标角是'+(90+d)+'度。','新纵坐标是原横坐标，正弦变成余弦。新横坐标为原纵坐标的相反数。'],
    demo:a=>{
      circle(a);const t=rad(d)
      arm(a,0,t,0,sky);fold(a,d,45,0);fold(a,90-d,90)
      pair(a,pi/2+t);result(a,'(x, y) → (y, x) → (−y, x)')
    }
  })),
  adjust('三个直角减原角 · 先取余角再转半圈',['原角度数',0,180,55],['拆角','对径','纵坐标'],d=>({
    steps:['二百七十度减去'+d+'度，可以先算九十度减原角，得到'+(90-d)+'度。','再转半周，落在'+(270-d)+'度。两点关于圆心对称，纵坐标反号。','余角的正弦是原角的余弦，所以最后的正弦是负余弦，约为'+roundTrig(-Math.cos(rad(d)))+'。'],
    demo:a=>{
      const t=rad(90-d)
      circle(a);arm(a,0,t,0,sky);projections(a,t,0)
      arm(a,t,t+pi,1,gold);arc(a,t,t+pi,.86,1,gold);pair(a,t+pi)
      result(a,'sin(3π/2 − α) = −cos α')
    }
  })),
  adjust('三个直角加原角 · 横坐标的两次反号',['原角度数',0,180,40],['先转','再转','恢复'],d=>({
    steps:['给'+d+'度先加直角，得到'+(90+d)+'度。横坐标变成原来纵坐标的相反数。','再加半周，目标角为'+(270+d)+'度，横坐标又变一次符号。','结果是原来的正弦，约为'+roundTrig(Math.sin(rad(d)))+'。'],
    demo:a=>{
      const t=rad(d)
      circle(a);arm(a,t,t+pi/2,0,sky);projections(a,t+pi/2,0)
      arm(a,t+pi/2,t+3*pi/2,1,gold);arc(a,t+pi/2,t+3*pi/2,1.16,1,green)
      pair(a,t+3*pi/2);result(a,'cos(3π/2 + α) = sin α')
    }
  })),
  adjust('八个因子里的符号 · 上下两行分别归并',['参数角度',0,180,45],['分子','分母','结果'],d=>{
    const t=rad(d),s=Math.sin(t),c=Math.cos(t)
    return {steps:['取'+d+'度。分子四项依次化为负正弦、负余弦、负正弦、负正弦。四个负号抵消。','分母四项依次是负余弦、正弦、正弦、余弦，合起来是负的正弦平方乘余弦平方。',d%90?'约去公因子，结果为负正切，约为'+roundTrig(-Math.tan(t))+'。':'分母为零，不能约分，原式没有定义。'],demo:a=>{
      for(const [j,values] of [[-s,-c,-s,-s],[-c,s,s,c]].entries()){
        const y=1.34-j*1.94
        values.forEach((v,i)=>{
          const x=-3+i*2
          a.rod([x-.71,y,0],[x+.71,y,0],.024,cream,j,'零基线')
          a.box(x,y+.42*v,.04,.48,Math.max(.028,.84*Math.abs(v)),.22,v<0?red:green,j,'因子 '+roundTrig(v))
          a.label([['−sin','−cos','−sin','−sin'],['−cos','sin','sin','cos']][j][i],[x,y-.94],j,.34)
          if(j===1&&Math.abs(v)<1e-8)a.ring(x,y,.28,.27,red,2,'零因子')
        })
      }
      a.rod([-3.9,.23,0],[3.9,.23,0],.035,gold,1,'分数线')
      if(d%90)for(const j of [0,1])for(const i of [0,1,2])a.rod([-3.33+i*2,.94-1.94*j,.3],[-2.67+i*2,1.68-1.94*j,.3],.03,sky,2,'消去同类因子')
      result(a,d%90?'−tan α ≈ '+roundTrig(-Math.tan(t)):'分母为 0')
    }}
  }),
  adjust('两角凑九十度 · 已知正弦还要筛选象限',['已知正弦的五分之几',1,3,1],['范围','筛选','互余'],n=>{
    const t=pi-Math.asin(n/5),u=pi/2-t
    return {steps:['五十三度减参数角，与三十七度加参数角，和为九十度。已知前一个角的正弦是'+n/5+'。','前一个角在一百四十三度和三百二十三度之间。只有第二象限部分可能有正的纵坐标，交点约在'+roundTrig(t*180/pi)+'度。','后一个角的正弦是前一个角的余弦。横坐标为负，结果约为'+roundTrig(Math.sin(u))+'。'],demo:a=>{
      circle(a);arc(a,rad(143),rad(323),r,0,sky)
      a.rod(point(t),point(pi-t),.038,cream,0,'给定正弦')
      arm(a,0,t,1,gold);fold(a,t*180/pi,45,2);projections(a,u,2)
      result(a,'sin(37° + α) = −√'+(25-n*n)+'/5')
    }}
  }),
  adjust('角分与特殊角 · 用参考角核对计算器',['角度编号',1,6,3],['还原','参考角','保留'],n=>{
    const d=[1950,-1395,-1182-13/60,670.65,-1560,580.35][n-1],i=[1,0,1,0,2,2][n-1],v=[Math.sin,Math.cos,Math.tan][i](rad(d))
    return {steps:['第'+n+'个角对应'+['六十五个三十度','负三十一个四十五度','负一千一百八十二度十三分','六百七十度三十九分','负二十六个六十度','五百八十度二十一分'][n-1]+'。','去掉整周，约为'+roundTrig(normal(d),5)+'度。原方向决定符号，绿弧给出参考角。','函数值约为'+v.toFixed(4)+'。'+(['负的二分之根号三。','二分之根号二。','','','正的根号三。',''][n-1])],demo:a=>{
      sharp(a,d,i);result(a,'≈ '+v.toFixed(4))
    }}
  }),
  adjust('奇数个直角的余弦 · 五个和七个直角',['证明编号',1,2,2],['整周','余弦','换名'],n=>{
    const t=rad(35),d=n===1?450-35:630+35
    return {steps:[n===1?'五个直角减原角，减去一周只剩九十度减原角。':'七个直角加原角，减去两周变成原角减九十度。',n===1?'余角的横坐标等于原来的纵坐标。':'余弦是偶函数。把角取相反数，就得到九十度减原角。','两种形式都等于原角的正弦。图上取三十五度，可以拖动编号比较两条路径。'],demo:a=>{
      circle(a);arm(a,0,t,0,sky);turns(a,d);fold(a,35,45,2)
      projections(a,rad(d),2);result(a,n===1?'cos(5π/2 − α) = sin α':'cos(7π/2 + α) = sin α')
    }}
  }),
  adjust('奇数个直角的正弦 · 九个和十一个直角',['证明编号',1,2,1],['去圈','对称','判号'],n=>({
    steps:[n===1?'九个直角减原角，去掉两周还剩九十度减原角。':'十一个直角减原角，去掉两周还剩二百七十度减原角。','先在对角线上翻折，得到余角。'+(n===1?'这时已经到达目标方向。':'还需要加半圈，两个坐标一起取相反数。'),n===1?'所以新正弦等于原来的余弦。':'所以新正弦等于原来余弦的相反数。'],
    demo:a=>{
      circle(a);turns(a,n===1?785:965,0,sky);fold(a,25,45)
      if(n===2)arm(a,rad(65),rad(245),2,gold)
      pair(a,rad(n===1?65:245));result(a,n===1?'sin(9π/2 − α) = cos α':'sin(11π/2 − α) = −cos α')
    }
  })),
  adjust('四因子约余弦 · 化简到正弦平方',['原角度数',0,180,35],['换名','约去','检查'],d=>({
    steps:['取'+d+'度。减直角的余弦等于正弦。分母里的五个直角加原角的正弦等于余弦。','后两个因子分别化为正弦和余弦。检查分母里的余弦。',d===90?'余弦是零，不允许消去分母。':'约去余弦，留下正弦平方，约为'+roundTrig(Math.sin(rad(d))**2)+'。'],
    demo:a=>{
      const t=rad(d)
      circle(a);arm(a,0,t,0,cream);arm(a,t,t-pi/2,1,sky);projections(a,t-pi/2,1)
      if(d===90)a.ring(cx,cy+r,.22,.25,red,2,'分母为零')
      else{
        const w=Math.max(.02,2.1*Math.sin(t))
        a.box(2.56,.34,0,w,w,.22,green,2,'正弦平方')
      }
      result(a,d===90?'分母为 0':'sin² α ≈ '+roundTrig(Math.sin(t)**2))
    }
  })),
  adjust('平方和减商 · 负号如何变成加号',['原角度数',0,120,60],['偶性','负号','限制'],d=>{
    const t=rad(d),v=Math.cos(t)
    return {steps:['原角'+d+'度。负角的余弦平方与原角的余弦平方相等。','后一个商的分子是正切，分母是负正弦。原式有意义时，减掉这个商就等于加上余弦的倒数。',d%90?'结果约为'+roundTrig(v*v+1/v)+'。':'正弦或余弦为零，原式没有定义。'],demo:a=>{
      circle(a);arm(a,0,-t,0,sky);arm(a,t,t+pi/2,1,gold)
      projections(a,t+pi/2,1)
      a.ring(point(t)[0],point(t)[1],.14,.17,d%90?green:red,2,'检查两个坐标')
      result(a,d%90?'cos² α + 1/cos α ≈ '+roundTrig(v*v+1/v):'原式无定义')
    }}
  }),
  adjust('三倍半周与三个直角 · 两个负号相抵',['原角度数',5,175,45],['分子','分母','相除'],d=>({
    steps:['原角为'+d+'度。减去三个半周的余弦为负余弦，二百七十度减原角的余弦为负正弦。','分母的正弦平方变成余弦平方。',d===90?'分母为零，原式无意义。':'分子里的两个负号抵消，约去余弦得到正切，约为'+roundTrig(Math.tan(rad(d)))+'。'],
    demo:a=>{
      const t=rad(d)
      circle(a);arm(a,0,t-3*pi,0,sky);arm(a,0,1.5*pi-t,0,gold)
      arm(a,0,t-pi/2,1,green);projections(a,t-pi/2,1)
      a.rod(point(t),point(t+pi),.048,d===90?red:cream,2,'终边所在直线')
      result(a,d===90?'分母为 0':'tan α ≈ '+roundTrig(Math.tan(t)))
    }
  }))
]
