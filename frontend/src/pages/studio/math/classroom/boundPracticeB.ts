import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sqrt}=Math
type Band=[string,string,(x:number,y:number)=>number,number,number,boolean,string,string]
function band([name,op,f,low,high,reverse,reason,conclusion]:Band):Entry{
  return adjust(name,['沿区间走到第几成',1,9,5],['边界','试取','范围'],n=>{
    const u=n/10,x=roundTrig(1+2*u),y=reverse?3-u:2+u
    return {steps:[reason,'选取'+x+'与'+roundTrig(y)+'，结果约为'+roundTrig(f(x,y),4)+'。两数都没有走到端点。',conclusion+'两端都不包含。'],demo:a=>{
      const X=(t:number)=>-3.72+3*t
      for(const [i,v] of [x,y].entries()){
        const h=1.58-i*1.12
        a.rod([X(0),h,0],[X(1),h,0],.035,cream,0,'输入范围')
        for(const k of [0,1]){
          a.ring(X(k),h,.12,.143,cream,0,'开端点',.036)
          a.label(String(k?3:i+1),[X(k),h+.36],0,.32)
        }
        const pos=i===0?u:y-2
        a.move(a.ball(X(i&&reverse?1:0),h,.18,.138,i?sky:gold,1,'输入 '+roundTrig(v)),1,[X(pos),h])
      }
      const Xout=(t:number)=>-3.36+6.72*t
      if(op==='×'){
        const b=a.box(1.85,.81,0,.71*x,.71*y,.32,green,1,'矩形面积 '+roundTrig(x*y))
        a.animate(1,t=>b.scale.y=t)
      }else if(op==='÷'){
        const P=[.56,-.31,.1],Q=[.56+.79*y,-.31,.1],R=[Q[0],Q[1]+.79*x,.1]
        a.rod(P,Q,.05,sky,0,'水平长度为第二项')
        a.rod(Q,R,.05,gold,1,'竖直长度为第一项')
        a.rod(P,R,.046,green,1,'斜率等于商')
        a.move(a.ball(P[0],P[1],.2,.108,green,1,'沿斜边移动'),1,R)
      }else{
        const start=op==='+'?.08:op==='−2'?2.53:1.54
        const mid=start+.61*x
        segment(a,start,mid,1.73,0,gold,'第一项')
        const q=op==='+'?y:-y
        segment(a,mid,mid+.61*q,1.11,1,sky,'加上 '+roundTrig(q))
        if(op==='−2')segment(a,mid+.61*q,mid+1.22*q,.52,1,sky,'再减一次第二项')
        segment(a,start,start+.61*f(x,y),-.09,2,green,'合并两段')
      }
      const z=(f(x,y)-low)/(high-low)
      segment(a,Xout(0),Xout(z),-.86,2,green,'从下界到当前值')
      a.ball(Xout(z),-.86,.15,.14,gold,2,'结果约 '+roundTrig(f(x,y),4))
      for(const k of [0,1]){
        a.ring(Xout(k),-.86,.12,.132,cream,2,'边界不取',.033)
        a.label(String(roundTrig(k?high:low)),[Xout(k),-1.29],2,.35)
      }
      result(a,roundTrig(f(x,y),4)+' ∈ ('+(low===1/3?'1/3':low)+', '+high+')')
    }}
  })
}
export function tile(a:Stage,vertices:number[][],c:number,s:number,note:string){
  const shape=new a.T.Shape()
  vertices.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
  shape.closePath()
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.084,bevelEnabled:false}),c,[0,0,.09*s],s,note)
}
export const boundPracticeB:Entry[]=[
  adjust('根号二减一的倒数 · 怎样消掉最后一个根号',['选择比较的阶段',1,3,2],['有理化','平方','验证'],n=>{
    const [u,v]=[[sqrt(2)+1,2*sqrt(3)-1],[sqrt(2)+2,2*sqrt(3)],[6+4*sqrt(2),12]][n-1]
    return {steps:['分母乘它的共轭式，分子也同乘。左边化成根号二加一，右边为两倍根号三减一。','两边加一，再对两个正数平方。第'+n+'阶段两边约为'+roundTrig(u,5)+'与'+roundTrig(v,5)+'。','平方后六加四倍根号二小于十二，因为根号二小于一点五。所以原来也是左边小于右边。'],demo:a=>{
      for(const [i,b] of [u,v].entries())segment(a,-3.57,-3.57+b*.576,1.39-i*.78,i,i?green:sky,'第'+n+'阶段 '+roundTrig(b,5))
      const d=(v-u)*10
      segment(a,-3.57,-3.57+d,-.76,2,gold,'差放大十倍')
      result(a,'1/(√2 − 1) < 2√3 − 1')
    }}
  }),
  adjust('从开射线反推系数 · 方向和起点缺一不可',['参数的两倍',-2,9,5],['整理','斜率','端点'],n=>{
    const m=n/2,f=(x:number)=>(m-1)*x-3
    return {steps:['把不等式的两边作差，得到参数减一乘横坐标再减三。要求它为正，解集是大于二。','参数取'+m+'。'+(m>1?'方向向右，分界约为'+roundTrig(3/(m-1))+'。':m===1?'差恒为负三，没有解。':'方向向左，不符合。'),'必须让参数减一为正，而且乘二得三，解得参数为二点五。'],demo:a=>{
      const g=plot(a,[-6.5,6.5,-27,21])
      g.curve(f,-6.5,6.5);g.trace(f,-6,2)
      segment(a,g.X(2),g.X(6.5),-1.45,2,green,'目标解集向右')
      g.mark(2,f(2),2,gold)
      result(a,'a = '+m+'    2(a − 1) − 3 = '+f(2))
    }}
  }),
  band(['两数之和 · 同向靠近两端','+',(x,y)=>x+y,3,6,false,'第一项在一和三之间，第二项在二和三之间。求和时，两项都增大，和也增大。','范围是三到六。']),
  band(['两数之差 · 减数越大结果越小','−',(x,y)=>x-y,-2,1,true,'第一项从一向三移动，第二项从三向二移动。这样差连续增大。','差从负二到一。']),
  band(['减两倍第二项 · 放大的是哪段区间','−2',(x,y)=>x-2*y,-5,-1,true,'第二项的两倍在四与六之间。先让第一项靠近一，同时让被减掉的量靠近六。','范围从负五到负一。']),
  band(['两个正区间相乘 · 面积能逼近多大','×',(x,y)=>x*y,2,9,false,'把一到三与二到三的两个正数当成边长。两边一起增大，面积就增大。','积的范围是二到九。']),
  band(['正数相除 · 分母与分子反向移动','÷',(x,y)=>x/y,1/3,1.5,true,'分子在一与三之间，分母在二与三之间。分子增大而分母减小，商连续增大。','从三分之一到二分之三。']),
  adjust('开区间包含 · 边界相同是否允许',['参数',1,11,7],['上界','包含','反推'],n=>{
    const x=(n-1)/2
    return {steps:['第一个集合取小于三的数。第二个要求两倍横坐标加一小于参数，所以上界为参数减一再除以二。','参数取'+n+'，第二个上界为'+x+'。'+(x>=3?'第一个集合满足包含关系。':'第二个集合漏掉了第一个集合里的一部分。'),'两个端点都不取，上界相等也允许。第二个上界至少是三，所以参数不小于七。'],demo:a=>{
      const u=axis(a,-2,6,-.99)
      for(const [i,r] of [3,x].entries()){
        const y=1.55-i*.98
        segment(a,u(-2),u(r),y,i,i?green:sky,'向左无限延伸')
        a.ring(u(r),y,.17,.137,cream,i,'不取 '+r,.033)
      }
      a.rod([u(3),-.99,.12],[u(3),1.88,.12],.023,gold,2,'第一段的上界')
      result(a,'(a − 1)/2 ≥ 3   ⇔   a ≥ 7')
    }}
  }),
  adjust('三倍平方为什么够用 · 先划掉相同项',['第一个数',-2,5,2],['展开','相消','剩余'],n=>({
    steps:['第二个数取二。展开右边的两倍乘积，右边为'+4*(n+2)+'，左边为'+(n*n+12)+'。','左右各减两倍第二个数的平方。比较平方和与两倍积，差是'+(n-2)**2+'。','差为完全平方。对任意实数都非负，两个数相同时取等。'],
    demo:a=>{
      for(const [i,v] of [n*n+12,4*(n+2)].entries()){
        const y=1.48-i*1.05
        if(v)segment(a,-1.94,-1.94+v*.15,y,0,i?sky:green,'原值 '+v)
        a.move(a.ball(-1.94+v*.15,y,.18,.116,gold,1,'同减八'),1,[-1.94+(v-8)*.15,y])
      }
      const h=.21*Math.abs(n-2)
      if(h)a.box(0,-.91,0,h,h,.29,gold,2,'差的平方')
      else a.ring(0,-.91,.16,.22,gold,2,'等号成立')
      result(a,'a² + 3b² − 2b(a + b) = (a − b)²')
    }
  })),
  adjust('对所有输入都非负 · 顶点能否碰到横轴',['参数的两倍',-4,6,1],['配方','最低点','参数'],n=>{
    const m=n/2,f=(x:number)=>(x-m)**2+m-m*m
    return {steps:['平方减两倍参数乘横坐标再加参数。配方后，最低点的横坐标就是参数。','参数为'+m+'时，最低点的高度是'+(m-m*m)+'。'+(m<0||m>1?'不能恒非负。':'所有输入都符合。'),'要求参数减去它的平方非负，解得零到一，两端均可取。'],demo:a=>{
      const g=plot(a,[-5,6,-7,10])
      g.curve(f,m-3,m+3);g.trace(f,m-3,m)
      for(const d of [0,1])g.mark(d,0,1)
      g.curve(t=>t-t*t,-2,3,2,green,'顶点的运动轨迹')
      g.mark(m,f(m),2,gold)
      result(a,'m − m² ≥ 0    m ∈ [0, 1]')
    }}
  }),
  adjust('由解集锁定两根 · 再把系数换进新式',['检验横坐标的两倍',0,8,5],['原根','新根','区间'],n=>{
    const x=n/2,f=(u:number)=>-(u+2)*(u-3),h=(u:number)=>(u-2)*(u-3)
    return {steps:['开口向下且非负部分是负二到三。展开负的两因式之积，得一次项系数一，常数六。','换入新式，得到平方减五倍横坐标加六，根为二和三。','要求新式为负，取二与三之间。代入'+x+'，新式值为'+h(x)+'。'],demo:a=>{
      const g=plot(a,[-3.2,4.5,-6,8])
      g.curve(f,-3,4);g.mark(-2,0,0);g.mark(3,0,0)
      g.curve(h,-.25,4.5,1,green,'新二次式');g.trace(h,-.25,x)
      segment(a,g.X(2),g.X(3),-1.36,2,gold,'开区间')
      for(const v of [2,3])a.ring(g.X(v),-1.36,.15,.112,cream,2,'不含端点',.03)
      result(a,'x² − 5x + 6 < 0    2 < x < 3')
    }}
  }),
  adjust('旋转四块直角三角形 · 中央小正方形何时消失',['短直角边',1,5,3],['分割','拼面积','空隙'],n=>{
    const m=10-n
    return {steps:['两直角边为'+n+'和'+m+'，外正方形边长十。四条斜边围出的正方形面积是两条直角边的平方和。','内侧四个直角三角形全等，总面积'+2*n*m+'。剩下的小正方形面积为'+(m-n)**2+'。','平方和至少等于两倍积。两直角边相等时，中央空隙消失。'],demo:a=>{
      const t=.344*n,d=3.44-t
      for(const i of range(4)){
        const angle=i*pi/2
        const p=(x:number,y:number)=>[(x-1.72)*Math.cos(angle)-(y-1.72)*Math.sin(angle),.22+(x-1.72)*Math.sin(angle)+(y-1.72)*Math.cos(angle)]
        tile(a,[p(0,0),p(d,0),p(0,t)],sky,0,'角上的三角形')
        const b=tile(a,[p(d,0),p(0,t),p(d,t)],i%2?green:gold,1,'内侧直角三角形')
        a.animate(1,u=>b.position.z=.13+1.13*(1-u))
        a.path([[...p(0,t),.195],[...p(d,0),.195]],cream,1,.023,'斜边')
      }
      if(d>t)a.box(0,.22,.24,d-t,d-t,.18,red,2,'剩余正方形')
      else a.ring(0,.22,.29,.141,cream,2,'空隙消失')
      result(a,'a² + b² − 2ab = '+(m-n)**2)
    }}
  }),
  adjust('两个正分数的和为一 · 原数乘积最小多少',['第一个正数的两倍',3,12,4],['替换','上界','回代'],n=>{
    const x=n/2,y=2*x/(x-1)
    return {steps:['第一项是一除以'+x+'，第二项是二除以另一个正数。它们和为一，另一个正数约为'+roundTrig(y,4)+'。','两个正分数的积至多为四分之一，等号在两项都是二分之一时取得。','分数积等于二除以两原数的积，所以原数乘积最小为八，在二和四处取到。本次积约'+roundTrig(x*y,4)+'。'],demo:a=>{
      const h=1/x
      segment(a,-3.22,-3.22+6.44*h,1.72,0,sky,'第一项')
      segment(a,-3.22+6.44*h,3.22,1.72,0,gold,'第二项')
      const b=a.box(-1.8,-.33,0,2.84*h,2.84*(1-h),.29,green,1,'定和矩形')
      a.animate(1,t=>b.rotation.y=.68*(1-t))
      a.box(1.61,-.33,0,1.42,1.42,.29,gold,2,'两分数相等')
      result(a,'ab ≈ '+roundTrig(x*y,4)+' ≥ 8')
    }}
  }),
  adjust('左闭右开的分式 · 哪个端点来自分母',['试代参数',0,6,3],['移项','配端点','核验'],n=>{
    const u=(n+2)/3
    return {steps:['两边加一后通分。分母为横坐标减二，分子为三倍横坐标减参数再减二。二是禁点。','参数取'+n+'，分子的零点约为'+roundTrig(u,4)+'。要使左端等于三分之五，必须让参数加二等于五。','所以参数为三。此时分子零点在二左边，取从三分之五到二的区间，含左端不含右端。'],demo:a=>{
      const x=axis(a,0,3,-1.22,.5)
      a.rod([x(2),-.86,.11],[x(2),1.89,.11],.041,red,0,'分母禁点')
      a.move(a.ball(x(0),1.48,.18,.141,sky,1,'分子零点'),1,[x(u),1.48])
      if(u!==2)segment(a,x(u),x(2),.81,1,sky,'候选范围')
      segment(a,x(5/3),x(2),-.29,2,green,'目标')
      a.ball(x(5/3),-.29,.15,.116,gold,2,'包含左端')
      a.ring(x(2),-.29,.17,.143,cream,2,'不含右端',.033)
      result(a,'(a + 2)/3 = 5/3    a = 3')
    }}
  }),
  adjust('减去两项正数 · 先求和的下界',['正输入的两倍',1,9,3],['拆项','求界','最大值'],n=>{
    const x=n/2,f=(t:number)=>1-2*t-4/t
    return {steps:['从一减去两倍输入，再减四除以输入。输入为'+x+'，结果约为'+roundTrig(f(x),4)+'。','减去的两项均为正，积固定为八，和至少为四倍根号二。','减得越少，剩下越多。最大值是一减四倍根号二，输入等于根号二时达到。'],demo:a=>{
      const g=plot(a,[0,5,-11,0])
      g.curve(f,.38,5);g.trace(f,.38,x)
      g.curve(()=>1-4*sqrt(2),0,5,2,green,'最大值线');g.mark(sqrt(2),f(sqrt(2)),2)
      result(a,'y ≤ 1 − 4√2')
    }}
  })
]
