import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red,navy,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

function rail(a:Stage,y:number,duration:number,s:number,c:number){
  for(const j of range(27))a.box(-3.77+j*.29,y-.18,-.13,.08,.11,.61,navy,s,'枕木')
  for(const z of [-.22,.22])a.box(0,y-.1,z,7.82,.045,.07,cream,s,'全程一百二十千米')
  const car=a.group(-3.32,y+.12,0,s,'用时 '+duration+' 分钟')
  car.add(a.box(-.28,.1,0,1.1,.32,.4,c),a.ball(.23,.07,0,.19,c))
  for(const j of range(4))car.add(a.box(-.7+j*.21,.13,.21,.14,.11,.04,navy))
  for(const x of [-.65,.05])car.add(a.ball(x,-.09,.02,.104,navy))
  a.animate(s,t=>{car.position.x=-3.32+6.64*Math.min(1,t*30/duration)})
  a.label(duration+' min',[0,y+.85],s,.37)
}

export const identityRouteB:Entry[]=[
  adjust('京津城际 · 分钟怎样变成千米每小时',['课本情境用时（分）',20,45,30],['距离','换算','平均速度'],n=>({
    steps:['按教材二零一八年的例子，把全程看成一百二十千米，行程用时'+n+'分钟。','一小时有六十分钟。把用时除以六十，得到约'+roundTrig(n/60,4)+'小时。小车演示前半小时，抵达就停。','路程除以用时，平均速度约为每小时'+roundTrig(7200/n,2)+'千米。半小时走完全程，相当于一小时走两倍路程。'],
    demo:a=>{
      rail(a,.95,n,0,sky)
      const x=axis(a,0,60,-.59,10)
      segment(a,x(0),x(n),-.26,1,gold,'占一小时的 '+n+'/60')
      a.ring(x(n),-.26,.12,.16,green,2,'用时 '+n+' 分钟')
      result(a,'120 ÷ ('+n+' / 60) ≈ '+roundTrig(7200/n,2)+' km/h')
    }
  })),
  adjust('两车同程 · 半小时后谁还在路上',['第二列车用时（分）',25,45,37],['同程','同一时刻','比较'],n=>{
    const v=7200/n
    return {steps:['蓝车三十分钟走完一百二十千米。假设两车都按各自平均速度匀速行驶。','绿车全程用时'+n+'分钟。出发半小时后还差约'+roundTrig(Math.max(0,120-v/2),2)+'千米到终点。','在路程不变时，时间越长，平均速度越小。绿车平均速度'+(n>30?'低于':n<30?'高于':'等于')+'每小时二百四十千米。'],demo:a=>{
      rail(a,.98,30,0,sky);rail(a,-.65,n,1,green)
      a.rod([3.74,-1.1,.14],[3.74,1.71,.14],.035,gold,2,'终点')
      a.ring(-3.32+6.64*Math.min(1,30/n),-.42,.32,.49,gold,2,'半小时后的位置')
      result(a,'7200 / '+n+' '+(n>30?'<':n<30?'>':'=')+' 240')
    }}
  }),
  adjust('两边同加一个实数 · 相等的点怎样平移',['加数',-5,5,-3],['起点','平移','重合'],n=>({
    steps:['两个式子虽然写法不同，值都为二。上下两排用同一条数轴。','同加'+n+'，两点'+(n<0?'一起向左':n>0?'一起向右':'都不动')+'。减去一个数也可以理解成加上它的相反数。','两点的横坐标仍然相同，都是'+(2+n)+'。加数可以是任意实数，反向平移就能还原。'],
    demo:a=>{
      const x=axis(a,-4,8,-.94)
      for(const [j,c] of [sky,gold].entries()){
        const y=1.51-j*1.04
        a.move(a.ball(x(2),y,0,.18,c,0,j?'五减三':'一加一'),1,[x(2+n),y])
        a.ring(x(2),y,0,.23,c,1,'原位置',.024)
        if(n)segment(a,x(2),x(n+2),y,1,c,'有向位移 '+n)
      }
      a.rod([x(n+2),1.5,-.08],[x(n+2),-.94,-.08],.027,green,2,'对应同一个数')
      result(a,'1 + 1 + ('+n+') = 5 − 3 + ('+n+') = '+(n+2))
    }
  })),
  adjust('有向伸缩 · 乘零以后还能倒推吗',['两边的乘数',-3,3,-2],['起点','同乘','逆运算'],n=>({
    steps:['先把左右两个相等的量都画成从零到二的有向线段。','同乘'+n+'，两端都移到'+2*n+'。'+(n<0?'负号使方向翻转。':n?'方向保持向右。':'两条线段都缩成点。'),'同乘零也保持相等，但无法从零还原。'+(n?'这次能乘以原乘数的倒数，回到二。':'例如三乘零和二乘零也相等，三却不等于二。')],
    demo:a=>{
      const x=axis(a,-6,6,-.96)
      for(const [j,c] of [green,sky].entries()){
        const y=1.59-j*.92
        const b=a.box(0,y,0,1,.16,.16,c,0,'乘积 '+2*n)
        const tip=a.ball(x(2),y,.16,.16,c,0,'端点')
        a.ring(x(2),y,0,.32,cream,1,'原长度二',.022)
        a.animate(1,t=>{const q=x(2+2*(n-1)*t);b.position.x=q/2;b.scale.x=Math.abs(q);tip.position.x=q})
        a.move(a.ring(x(2*n),y,.16,.229,n?gold:red,2,n?'还原':'零有多个原像'),2,[x(n?2:2+j),y])
      }
      result(a,n?'2 × ('+n+') = '+2*n+'    ÷ ('+n+') → 2':'2 × 0 = 3 × 0    2 ≠ 3')
    }
  })),
  adjust('一块底板切成两块 · 乘法分配律',['公共高度',1,5,3],['整块','分割','合计'],n=>({
    steps:['长七，高'+n+'，底板的面积是'+7*n+'。','沿着底边的第三个单位切开，共同的高没有变化。两块面积是'+3*n+'与'+4*n+'。','两块合起来仍是'+7*n+'。一般实数也满足乘法分配律，括号外的因数要乘到每一项。'],
    demo:a=>{
      for(const [j,w] of [3,4].entries()){
        const b=a.box(j?1.05:-1.4,.2,0,w*.7,n*.7,.32,j?sky:green,0,'底 '+w)
        a.move(b,1,[b.position.x+(j?.45:-.45),.2],j?.38:0)
        a.label(w+' × '+n,[j?1.5:-1.85,.2,.23],1,.43)
        segment(a,j?.08:-.08-3*n*.167,j?.08+4*n*.167:-.08,-1.79,2,j?sky:green,'面积 '+w*n)
      }
      result(a,'(a + b)c = ac + bc')
    }
  })),
  adjust('只在一点成立 · 三倍的数减六等于零',['检验数',0,4,2],['左边','代入','量词'],n=>({
    steps:['左边画成斜线，右边恒为零，正好是横轴。','取'+n+'时，三倍的输入减六得到'+(3*n-6)+'。'+(n===2?'点落在横轴上。':'点不在横轴上。'),'斜线与横轴唯一的交点在二。等式有解，但并非对所有实数都成立。'],
    demo:a=>{
      const f=(x:number)=>3*x-6,g=plot(a,[-1,5,-9,9])
      g.curve(f,-1,5);g.trace(f,-1,n)
      a.ring(g.X(2),g.Y(0),.13,.216,green,2,'只有二是解')
      result(a,'3x − 6 = 0   ⇔   x = 2')
    }
  })),
  adjust('只在两点成立 · 一个数乘它的前一个数',['代入的整数',-2,3,1],['乘积','检测','分类'],n=>({
    steps:['两个因式分别是输入的数，和它减一的差。','试'+n+'，乘积是'+n*(n-1)+'。两个因式里只要有一个为零，乘积就是零。','只有零和一两个解。六个等式里第三、第五个只在特定值成立，其他四个是恒等式。'],
    demo:a=>{
      const f=(x:number)=>x*(x-1),g=plot(a,[-2.5,3.5,-2,7])
      g.curve(f,-2,3);g.trace(f,-2,n)
      for(const v of [0,1])a.ring(g.X(v),g.Y(0),.16,.18,green,2,'根 '+v)
      result(a,'m(m − 1) = 0   ⇔   m ∈ {0, 1}')
    }
  })),
  adjust('立方和恒等式 · 中间两列怎样抵消',['代入值',-3,3,3],['展开','抵消','合并'],n=>({
    steps:['把一个数加一，乘以它的平方减它再加一。先用这个数去乘，得到三次项、负的平方项和一次项。','再用一去乘，得到正的平方项、负的一次项和常数一。两对相反的项分别抵消。','剩下立方加一。代入'+n+'，两边都是'+(n**3+1)+'。这个展开对所有实数都成立。'],
    demo:a=>{
      for(const [i,v] of [n**3,n*n,n,1].entries()){
        const x=-3+i*2
        a.label(['t³','t²','t','1'][i],[x,1.93],0,.39)
        for(const j of [0,1]){
          if(i===3&&!j||i===0&&j)continue
          const y=.91-j*1.25,k=j?(i===2?-1:1):(i===1?-1:1)
          const tile=a.drum(x,y,0,.29+Math.abs(v)*.008,.15,k>0?sky:red,j,'这一项的值 '+k*v)
          tile.rotation.x=Math.PI/2
          const tag=a.label(k>0?'+':'−',[x,y,.14],j,.36)
          for(const obj of [tile,tag])a.animate(2,t=>{obj.position.y=y+(.285-y)*t;obj.scale.setScalar(i===1||i===2?1-t:1)})
        }
        if(i===0||i===3){
          a.label(String(v),[x,-.81],2,.45)
          a.ring(x,.285,.18,.47,v<0?red:v>0?green:cream,2,'代入后这一项为 '+v,.032)
        }
      }
      result(a,'(t + 1)(t² − t + 1) = t³ + 1 = '+(n**3+1))
    }
  })),
  adjust('把加数换成相反数 · 平方的交叉项变号',['减去的长度',1,5,3],['代换','扣除','重叠'],n=>({
    steps:['和的平方中，第二项换成负数。一次相乘带负号，负数的平方仍然为正。','用边长六的正方形，分别减去宽'+n+'的横条和竖条。两条都包含右上角。','角上的正方形被减了两次，要补回面积'+n*n+'。剩余面积是'+(6-n)**2+'。'],
    demo:a=>{
      const k=.54,p=(6-n)*k,q=n*k
      a.box(-q/2,.18-q/2,0,p,p,.17,green,0,'剩下的面积')
      for(const j of [0,1]){
        const b=a.box(j?p/2:-q/2,.18+(j?-q/2:p/2),0,j?q:p,j?p:q,.17,sky,0,'只减一次')
        a.move(b,1,j?[3.06,.18-q/2]:[-3.06,.18+p/2])
      }
      const corner=a.box(p/2,.18+p/2,0,q,q,.17,gold,0,'重合区域')
      a.animate(1,t=>{corner.position.z=.52*t})
      a.ring(p/2,.18+p/2,.65,q*.386,red,2,'两次扣除后补回一份')
      result(a,'(6 − '+n+')² = 36 − '+12*n+' + '+n*n+' = '+(6-n)**2)
    }
  })),
  adjust('平方相减 · 拆掉第二个括号前的负号',['代入的数',1,4,2],['两式','相减','合并'],n=>{
    const p=2*n+1,q=n-1
    return {steps:['先分别展开。第一式是四倍平方加四倍一次项再加一。第二式是平方减两倍一次项再加一。','减去第二式，里面三项都要变号。常数抵消，两个一次项相加得到六倍。','合并为三倍平方加六倍一次项。代入'+n+'，两块正方形的面积差是'+(p*p-q*q)+'，与整体换元相同。'],demo:a=>{
      a.box(-1.68,.22,0,.39*p,.39*p,.2,sky,0,'第一个平方 '+p*p)
      const cut=q?a.box(1.49,.21,.21,.39*q,.39*q,.19,red,1,'扣掉 '+q*q):a.ring(1.49,.21,.21,.12,red,1,'第二个平方为零')
      a.move(cut,1,[-1.68+.195*(p-q),.22+.195*(p-q)])
      for(const [j,v] of [3*n*n,6*n].entries())segment(a,.47,.47+v*.065,.72-j*.94,2,j?gold:green,'合并后 '+v)
      result(a,'(2x + 1)² − (x − 1)² = 3x² + 6x = '+(p*p-q*q))
    }}
  })
]
