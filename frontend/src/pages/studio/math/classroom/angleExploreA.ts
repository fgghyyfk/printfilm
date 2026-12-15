import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'
import { roundTrig,pair } from './unitPointA.ts'

import { phaseWave } from './sectorAreaA.ts'
const {cos,sin,atan,sqrt}=Math
function chord(a:Stage,n:number,y:boolean){
  const t=rad(15+n)/2,d=rad(n-15)/2
  const p=point(pi/12),q=point(rad(n)),m=point(t,r*cos(d))
  circle(a);arm(a,0,pi/12,0,sky);arm(a,0,rad(n),0,sky)
  a.rod(p,q,.043,gold,0,'弦')
  a.rod([cx,cy,.14],point(t),.032,cream,1,'中垂线')
  a.move(a.ball(q[0],q[1],.21,.13,green,1,'中点'),1,m)
  a.rod(m,y?[cx,m[1],.16]:[m[0],cy,.16],.031,green,2,'向坐标轴投影')
  const mid=y?m[1]:m[0]
  a.rod([cx,cy,.17],y?[cx,mid,.17]:[mid,cy,.17],.049,red,2,'半和')
  result(a,y?'(sin α + sin β)/2 = sin m cos d':'(cos α + cos β)/2 = cos m cos d')
}
export const angleExploreA:Entry[]=[
  adjust('根与内角 · 韦达关系排除零参数',['参数的百分数',-99,-83,-90],['两根','求和','第三角'],n=>{
    const p=n/100,D=sqrt(p*p-4*p-4),u=atan((-p+D)/2),v=atan((-p-D)/2)
    return {steps:['二次方程的两个实根分别是前两个内角的正切。参数为零会得到平方加一为零，没有实根。','参数取'+p+'。正切之和为'+(-p)+'，一减乘积也等于参数的相反数。相除恒得一。','两个内角之和在零与半周之间，因此只能是四十五度。第三角是135度。'],demo:a=>{
      circle(a);arm(a,0,u,0,sky);arm(a,u,u+v,1,gold)
      arc(a,u+v,pi,r,2,green)
      a.rod(point(u+v),point(u+v+pi),.027,gold,2,'斜率一')
      result(a,'tan(A + B) = −p / (−p) = 1')
    }}
  }),
  adjust('沿高拆成两个直角三角形 · 第一个角的余弦',['底边与高之比',2,5,3],['坐标','内积','归一'],n=>{
    const c=(2-n)/sqrt(2*(1+(n-1)**2))
    return {steps:['把高设为一，底边取'+n+'。左底角为四十五度，高的垂足距左端一。','顶点指向两端的向量分别是负一、负一，与'+(n-1)+'、负一。对应坐标乘积相加得到'+(2-n)+'。','再除以两向量长度的乘积，顶角余弦约为'+roundTrig(c)+'。'],demo:a=>{
      const x=-.74*n,y=-.49,p=[x,y,0],q=[-x,y,0],t=[x+1.48,y+1.48,0]
      a.path([p,t,q,p],sky,0,.036,'三角形')
      a.rod(t,[t[0],y,0],.035,cream,0,'单位高')
      for(const j of [p,q])a.move(a.ball(t[0],t[1],.16,.112,gold,1,'从顶点出发'),1,j)
      a.path(range(51).map(i=>{const u=5*pi/4+i*(3*pi/4-atan(1/(n-1)))/50;return [t[0]+.58*cos(u),t[1]+.58*sin(u),.2]}),green,2,.047,'顶角')
      result(a,'cos A ≈ '+roundTrig(c))
    }}
  }),
  adjust('把四倍角逐层降回原角 · 配成完全平方',['原角度数',0,90,30],['降倍','配方','四次'],n=>{
    const v=cos(rad(2*n)),s=sin(rad(n))
    return {steps:['原角取'+n+'度。把四倍角余弦换成二倍角余弦平方的两倍减一。','加三再减四倍二倍角余弦，整理为一减二倍角余弦的差的平方，再乘二。','括号等于两倍原角正弦平方，最终是八倍正弦四次方，约为'+roundTrig(8*s**4)+'。'],demo:a=>{
      circle(a);arm(a,0,rad(n*2),0,sky)
      const x=cx+r*v
      a.ball(x,cy,.16,.105,gold,0,'二倍角余弦')
      if(n)segment(a,x,cx+r,-1.4,1,green,'一减二倍角余弦')
      for(const j of [0,1]){
        const d=1.18*(1-v)
        a.box(2.32+.36*j,.6-.36*j,.17*j,d,d,.15,j?gold:green,j+1,'一份平方')
      }
      a.ring(2.53,.47,.19,.118,gold,2,'两份平方')
      result(a,'2(1 − cos 2α)² = 8 sin⁴α')
    }}
  }),
  adjust('正切乘积除以差 · 化简到二倍角',['原角度数',0,90,30],['通分','合成','限制'],n=>({
    steps:['原角为'+n+'度。在有意义时，正切差通分后的分子是原角的正弦。','乘积除以差，约去原角正弦后只剩二倍角正弦。再减根号三倍二倍角余弦。',n%45===0?'原分式无定义。化简前要检查正切及其差。':'合成二倍角减六十度的正弦，再乘二，约为'+roundTrig(2*sin(rad(2*n-60)))+'。'],
    demo:a=>{
      circle(a);arm(a,0,rad(n),0,sky);arm(a,rad(n),rad(2*n),1,gold)
      if(n%45===0){
        const p=point(rad(n))
        a.ring(p[0],p[1],.23,.22,red,2,'排除');result(a,'原式无定义')
      }else{
        arm(a,rad(n*2),rad(2*n-60),2,green);pair(a,rad(2*n-60))
        result(a,'2 sin(2α − π/3)')
      }
    }
  })),
  adjust('锐角的筛选 · 两个根能随便交换吗',['候选排列',1,2,2],['和角','两根','取舍'],n=>{
    const u=n===1?45:15,v=60-u
    return {steps:['第一角的一半加第二角等于六十度。两个正切的乘积为二减根号三，用正切和角公式求出和为三减根号三。','以两个正切为根，因式分解得一和二减根号三。对应四十五度与十五度。','若第一角的一半取'+u+'度，第一角为'+u*2+'度。'+(n===1?'不再是锐角，必须排除。':'第二角为四十五度，都符合要求。')],demo:a=>{
      circle(a);arm(a,0,rad(u),0,sky)
      arc(a,rad(u),pi/3,.7,1,gold)
      arm(a,rad(u),rad(u*2),2,n===1?red:green)
      result(a,'α = '+2*u+'°    β = '+v+'°')
    }}
  }),
  adjust('频率是四 · 两个正弦叠加后的递增区间',['周期编号',-1,1,0],['半和','周期','区间'],k=>({
    steps:['两个内角的半和是四倍自变量加十五度，半差为四十五度。合成振幅是根号二。','周期是二分之一倍圆周率。取第'+k+'个周期对应的上升段。','令内角介于负九十度到九十度再加整周，得到两端为'+(-7+24*k)+'和'+(5+24*k)+'，分别乘四十八分之一倍圆周率。'],
    demo:a=>{
      const g=plot(a,[-pi,pi,-2,2]),f=(x:number)=>sqrt(2)*sin(4*x+pi/12)
      g.curve(f,-pi,pi)
      const t=(-7+24*k)*pi/48
      g.trace(f,t,t+pi/4);g.mark(t,-sqrt(2),2);g.mark(t+pi/4,sqrt(2),2)
      result(a,'T = π/2    [−7π/48, 5π/48] + kπ/2')
    }
  })),
  adjust('任意非零系数组合 · 辅助角在哪个象限',['正弦系数',-5,5,-2],['长度','定象限','极值'],n=>({
    steps:['举例取正弦系数'+n+'，余弦系数负二。只要两者不同时为零，平方和的平方根就为正。','用两个系数分别除以这个长度，得到辅助角的余弦和正弦。','峰值约为'+roundTrig(sqrt(n*n+4))+'，谷值为它的相反数。'],
    demo:a=>phaseWave(a,n,-2)
  })),
  adjust('三项为什么恒为四分之三 · 两角和为六十度',['第一个角度数',0,60,20],['规律','展开','消项'],n=>{
    const x=sin(rad(n)),y=sin(rad(60-n))
    return {steps:['第一角取'+n+'度，另一个角的余弦可改写为六十度减第一角的正弦。','把后一个正弦展开，等于二分之根号三倍余弦减二分之一倍正弦。','两平方加乘积，交叉项消掉，剩下四分之三倍的正弦平方与余弦平方和，恒等于四分之三。'],demo:a=>{
      const d=[x*x,y*y,x*y]
      let u=-3.4
      for(const [i,v] of d.entries()){
        if(v>1e-8)segment(a,u,u+8*v,1.12,i,[sky,green,gold][i],['第一项平方','第二项平方','两项乘积'][i])
        a.ball(u,.65-i*.21,.1,.091,[sky,green,gold][i],i,'分段起点')
        u+=8*v
      }
      segment(a,-3.4,2.6,-.53,2,cream,'四分之三')
      result(a,'x² + y² + xy = 3/4')
    }}
  }),
  adjust('弦中点的高度 · 两个正弦的平均',['第二个角的度数',25,135,80],['中点','距离','纵坐标'],n=>({
    steps:['第一条半径在十五度，第二条在'+n+'度。圆心与弦中点相连，平分圆心角。','连线方向是两角平均值，长度是两角半差的余弦。','中点的纵坐标既是两高度的平均，也是这段长度乘平均角的正弦。'],
    demo:a=>chord(a,n,true)
  })),
  adjust('弦中点的横距 · 两个余弦的平均',['第二个角的度数',25,135,65],['弦长','投影','横坐标'],n=>({
    steps:['弦的两端分别在十五度和'+n+'度，弦中点的横坐标等于两余弦的平均。','记平均角为'+(n+15)/2+'度，半差为'+(n-15)/2+'度。','圆心到中点的距离乘平均角的余弦，也等于这个横坐标。'],
    demo:a=>chord(a,n,false)
  })),
  adjust('偶次幂之和 · 从二次到任意正偶数',['指数的一半',1,10,3],['换元','对称','范围'],n=>{
    const m=2**(1-n)
    return {steps:['指数取'+2*n+'。把正弦平方记为一个零到一之间的数，余弦平方就是一减这个数。','两项分别取'+n+'次幂再相加。左右对称，正整数次幂在这个区间是凸函数，中点给出最小值，端点给出最大值。',n===1?'指数为二时，和恒为一。':'最大值是一，最小值是二的一减指数一半次方，约为'+roundTrig(m,6)+'。'],demo:a=>{
      const g=plot(a,[0,1,0,1.18]),f=(x:number)=>x**n+(1-x)**n
      g.curve(x=>x**n,0,1);g.curve(x=>(1-x)**n,0,1,0,cream)
      g.curve(f,0,1,1,green);g.trace(f,0,.5)
      for(const x of [0,.5,1])g.mark(x,f(x),2)
      result(a,'2^(1 − '+n+') ≤ sin^'+2*n+'α + cos^'+2*n+'α ≤ 1')
    }}
  })
]
