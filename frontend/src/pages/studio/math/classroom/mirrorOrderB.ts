import type { Entry } from './books.ts'
import { adjust,result,signed,axis,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,red,cream,gold,pi,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { reflect } from './reflectRuleB.ts'

const invSq=(x:number)=>1/x**2
export function compareOpposites(odd:boolean,reverse:boolean):Entry{
  const l=reverse?-3:5,r=reverse?-1:3,k=odd?-1:1
  return adjust((reverse?'从负三和负一推回正侧':'从五和三推到负侧')+(odd?' · 奇函数':' · 偶函数'),['已知两值差的绝对值',1,4,2],['条件','镜像','传递'],n=>{
    const u=reverse?n:-n,v=0
    const relation=(p:number,q:number)=>p<q?'小于':'大于'
    return {steps:['已知输入'+l+'时的值'+relation(u,v)+'输入'+r+'时的值。为便于观察，两点高度差设为'+n+'。',odd?'奇函数换成相反输入时，两个函数值同时取相反数，不等号反向。':'偶函数在相反输入处的值不变，不等号方向保持。','因此输入'+(-l)+'时的值'+relation(k*u,k*v)+'输入'+(-r)+'时的值。这里只用奇偶性，无须假设单调性。'],demo:a=>{
      const g=plot(a,[-6,6,-5,5])
      for(const [x,y,c] of [[l,u,sky],[r,v,gold]]){
        g.mark(x,y,0,c);g.project(x,y,0,c)
        const dot=a.ball(g.X(x),g.Y(y),.13,.124,c,1,'对应高度')
        a.animate(1,t=>{
          const dx=g.X(x)-g.X(0),dy=g.Y(y)-g.Y(0),cos=Math.cos(pi*t),sin=Math.sin(pi*t)
          dot.position.set(g.X(0)+dx*cos-(odd?dy*sin:0),g.Y(0)+(odd?dx*sin+dy*cos:dy),.13+(odd?0:Math.abs(dx)*sin))
        })
        g.mark(-x,y*k,2,c)
      }
      a.rod(g.point(-l,k*u),g.point(-r,k*v),.033,green,2,'比较两个像点')
      result(a,'f('+signed(-l)+') '+(k*u<k*v?'<':'>')+' f('+signed(-r)+')')
    }}
  })
}
export const mirrorOrderB:Entry[]=[
  ...[false,true].map(odd=>adjust(odd?'已知五处的值 · 奇函数怎样反推':'已知五处的值 · 偶函数怎样反推',['给定负值的绝对值',1,4,3],['已知','映射','读值'],n=>({
    steps:['已知五处的函数值是'+(-n)+'。只用这一个点和'+(odd?'奇性。':'偶性。'),odd?'关于原点转半圈，两个坐标都变成相反数。':'关于纵轴翻面，纵坐标保持原值。','所以输入负五，函数值就是'+(odd?n:-n)+'。不必知道函数的具体表达式。'],
    demo:a=>{
      const g=plot(a,[-6,6,-5,5]),y=odd?n:-n
      g.mark(5,-n,0,sky);g.project(5,-n,0,sky)
      const arm=a.group(0,g.Y(0),.18,1,odd?'原点对称':'纵轴对称')
      arm.add(a.ball(g.X(5),g.Y(-n)-g.Y(0),0,.121,gold))
      a.animate(1,t=>{if(odd)arm.rotation.z=pi*t;else arm.rotation.y=-pi*t})
      g.project(-5,y,2,gold)
      a.rod(g.point(5,-n),g.point(-5,y),.029,cream,2,'对应点连线')
      result(a,'f(5) = −'+n+'    f(−5) = '+signed(y))
    }
  }))),
  compareOpposites(false,false),compareOpposites(true,false),
  adjust('补出左半幅 · 偶函数的两侧为何反向',['正半轴上的点',1,4,3],['右侧','对折','方向'],n=>({
    steps:['用平方加一示意，右侧递增，在'+n+'处高度为'+(n*n+1)+'。','折向左边，高度保持不变，左右次序却交换了。','所以左边从左到右递减。偶函数在相互对称的单调区间上增减方向相反。'],
    demo:a=>{
      reflect(a,x=>x*x+1,n,false,4,18)
      const dot=a.ball(0,0,.28,.096,red,2,'向右下方')
      a.animate(2,t=>{const x=-4+4*t;dot.position.set(7.28*x/9.36,.46+(x*x+1)*2.92/36,.28)})
    }
  })),
  adjust('补出右半幅 · 奇函数为何同向变化',['负输入的绝对值',1,4,2],['左边','旋转','方向'],n=>({
    steps:['用负的输入乘输入的绝对值作例子。在左半轴从左到右递减，负'+n+'处的高度为'+n*n+'。','绕原点转半圈，左右次序反转，高低关系也反转。','两次反向后右边仍递减。奇函数在对称的两个单调区间上方向相同。'],
    demo:a=>{
      const g=plot(a,[-5,5,-17,17]),f=(x:number)=>-x*Math.abs(x)
      g.curve(f,-4,0);g.mark(-n,n*n,0,gold)
      const group=a.group(0,g.Y(0),.12,1,'转动左半图')
      for(const i of range(33))group.add(a.ball(g.X(-i/8),g.Y((i/8)**2)-g.Y(0),0,.057,green))
      a.animate(1,t=>{group.rotation.z=pi*t})
      g.trace(f,0,n,2,gold);g.curve(f,0,4,2,green)
      result(a,'f(−'+n+') = '+n*n+'    f('+n+') = −'+n*n)
    }
  })),
  adjust('平方倒数 · 正半轴如何证明递减',['第二个正数',2,5,3],['取点','割线','符号'],n=>({
    steps:['取一和'+n+'，两个不同的正数。两点之间的变化率约为'+roundTrig((invSq(n)-1)/(n-1))+'。','一般情形通分，用平方差分解，消去非零的横坐标差。','得到两输入之和的相反数除以两数平方的乘积。分母为正，分子为负，所以函数严格递减。'],
    demo:a=>{
      const g=plot(a,[-1,6,-.3,1.7])
      g.curve(invSq,.78,5.6);g.mark(1,1,0,green)
      g.trace(invSq,1,n)
      a.rod(g.point(1,1),g.point(n,invSq(n)),.051,gold,2,'负斜率')
      result(a,'k = −(x₁ + x₂)/(x₁² x₂²) < 0')
    }
  })),
  adjust('平方倒数 · 描出四个点再补另一支',['第几组点',1,4,1],['列表','描点','镜像'],n=>{
    const xs=[.5,1,2,3],x=xs[n-1]
    return {steps:['正侧选二分之一、一、二和三。先平方再取倒数。','第'+n+'组输入为'+x+'，对应高度约为'+roundTrig(invSq(x))+'。','平方使符号消失。把四个点镜像到负侧，沿曲线补全两支，不经过纵轴。'],demo:a=>{
      const g=plot(a,[-4,4,-.5,5]);g.curve(invSq,.46,4)
      for(const v of xs){
        g.mark(v,invSq(v),0,sky)
        a.move(a.ball(g.X(v),g.Y(invSq(v)),.13,.08,green,1,'负侧对应点'),1,g.point(-v,invSq(v)),.26)
      }
      g.curve(invSq,-4,-.46,2,green)
      for(const d of [-1,1])a.ring(g.X(d*x),g.Y(invSq(x)),.21,.162,gold,2,'选中的一对')
      result(a,'x = ±'+x+'     y ≈ '+roundTrig(invSq(x)))
    }}
  }),
  adjust('平方倒数 · 每个正数都能成为输出吗',['想要的正输出',1,6,4],['正性','反求','值域'],n=>{
    const x=1/Math.sqrt(n)
    return {steps:['非零输入的平方是正数，取倒数后仍是正数。','指定输出为'+n+'。先取倒数再开平方，得到约'+roundTrig(x)+'，它的相反数也满足要求。','任意正数都能这样找到输入，而零取不到。值域是正半轴。'],demo:a=>{
      const g=plot(a,[-3,3,-1,7])
      for(const j of [-1,1])g.curve(invSq,.38*j,3*j)
      a.move(a.box(0,g.Y(0),.04,7.2,.061,.25,gold,1,'选取正值'),1,[0,g.Y(n),.04])
      for(const j of [-1,1])g.mark(j*x,n,2,green)
      result(a,'y > 0   ⇒   x = ±1/√y')
    }}
  }),
  adjust('对称轴在负二 · 数轴上找另一点',['距负二的格数',1,4,2],['定位','等距','等高'],n=>({
    steps:['把负二当作中心。向右走'+n+'格，到达'+(n-2)+'。','向左走同样距离，到达'+(-2-n)+'。两个横坐标的平均数恰好是负二。','平方加四倍输入加六，配成输入加二的平方再加二。代入两点都得到'+(n*n+2)+'，任意等距点同样成立。'],
    demo:a=>{
      const X=axis(a,-6,2,-1.23)
      a.rod([X(-2),-1.35,0],[X(-2),2.11,0],.031,cream,0,'对称轴')
      segment(a,X(-2),X(n-2),-.55,0,sky,'右移')
      segment(a,X(-2),X(-2-n),-.55,1,green,'左移')
      for(const x of [n-2,-2-n])a.rod([X(x),-.55,0],[X(x),-.55+(n*n+2)/7,0],.076,gold,2,'相同高度')
      result(a,'f(−2 ± '+n+') = '+(n*n+2))
    }
  })),
  adjust('奇函数的值域 · 找到相反数的来源',['选取正输入',1,4,3],['任取输出','构造','值域'],n=>({
    steps:['从奇函数的值域任取一个数，就有一个输入对应它。这里用三倍函数，输入'+n+'得到'+3*n+'。','相反的输入也在定义域，输出恰好变为'+(-3*n)+'。','所以值域中每个数的相反数仍在值域里。零如果出现，就和自己配对。'],
    demo:a=>{
      const g=plot(a,[-5,5,-14,14])
      g.curve(x=>3*x,-4,4);g.mark(n,3*n,0,sky)
      g.trace(x=>3*x,n,-n)
      for(const d of [-1,1]){g.project(d*n,d*3*n,2,green);g.mark(0,d*3*n,2,gold)}
      result(a,'y ∈ f(D)    ⇒    −y ∈ f(D)')
    }
  })),
  ...[false,true].map(general=>adjust(general?'一般对称中心 · 用中点检验':'中心在三和零 · 横坐标如何配对',general?['中心纵坐标',-3,3,2]:['左右距离',1,3,2],['配对','中点','判据'],n=>{
    const b=general?n:0,h=general?2:n,f=(x:number)=>(x-3)**3+b
    return {steps:['以三为中心，横坐标取'+(3-h)+'和'+(3+h)+'。对称性首先要求这两个输入都在定义域。','取输入减三的立方再加'+b+'，两侧的立方项相消，高度和为'+2*b+'。',general?'一般地，对中心横坐标左右等距的任意一对输入，输出和是中心纵坐标的两倍，连线中点就固定在该中心。':'若所有配对的高度和都为零，连线的中点就是三、零，图象关于这个点对称。'],demo:a=>{
      const g=plot(a,[-1,7,-32,32]);g.curve(f,0,6)
      const pivot=a.group(g.X(3),g.Y(b),.12,1,'关于中心旋转')
      pivot.add(a.ball(g.X(3+h)-g.X(3),g.Y(f(3+h))-g.Y(b),0,.117,gold))
      a.animate(1,t=>{pivot.rotation.z=pi*t})
      a.rod(g.point(3-h,f(3-h)),g.point(3+h,f(3+h)),.042,green,2,'中点固定')
      g.mark(3,b,2,red)
      if(general)a.ring(g.X(3),g.Y(b),.25,.195,cream,2,'对称中心')
      else g.project(3,0,2,green)
      result(a,'f(3+h) + f(3−h) = '+signed(2*b))
    }}
  }))
]
