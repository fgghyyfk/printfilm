import type { Entry } from './books.ts'
import { adjust,result,segment,signed } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval,endPoint } from './setLabB.ts'
import { region } from './zeroProfileB.ts'
import { sky,gold,green,red,cream,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const roots=[-4,-2,1,3,4]
// 只按题图的端点、触点与交叉点插值，不推断纵轴刻度。
export function practiceProfile(x:number){
  if(x< -6||x>6)return undefined
  if(roots.includes(x))return 0
  if(x< -4)return -(Math.sin((x+4)*pi/4)**2)
  if(x< -2)return -Math.sin((x+4)*pi/2)*(x+4)
  if(x<1)return Math.sin((x+2)*pi/3)*(1-x)
  if(x<3)return Math.sin((x-1)*pi/2)*(x-1)*1.3
  if(x<4)return -1.65*Math.sin((x-3)*pi)
  return 2.35*Math.sin((x-4)*pi/2.3)
}
export const readSignsB:Entry[]=[
  adjust('负三倍加二 · 从截距走到零点',['横坐标的三倍',-3,6,2],['截距','移动','解根'],n=>({
    steps:['输入为零时，输出为二。向右移动三分之一，高度就下降一。','向右的位移是'+n+'个三分之一，高度变成'+(2-n)+'。','下降二需要右移三分之二。令负三倍输入加二等于零，也得到同一个解。'],
    demo:a=>{
      const g=plot(a,[-1.4,2.4,-5,6]),f=(x:number)=>2-3*x
      g.curve(f,-1,2);g.mark(0,2,0,sky)
      g.trace(f,0,n/3)
      a.path([g.point(0,2),g.point(2/3,2),g.point(2/3,0)],cream,2,.035,'横向三分之二，下降二')
      g.mark(2/3,0,2,green)
      result(a,'−3x + 2 = 0    x = 2/3')
    }
  })),
  adjust('四次式有几个不同零点 · 别重复数一',['选第几个不同零点',1,3,2],['拆因子','看重数','去重'],n=>{
    const x=[-Math.SQRT2,1,Math.SQRT2][n-1],f=(u:number)=>(u-1)**2*(u*u-2)
    return {steps:['输入减一的平方，乘以输入平方减二。乘积为零，至少一个因式为零。','平方因子给出重根一。另一个因式给出正负根号二。','不同零点只有三个，第'+n+'个约为'+roundTrig(x)+'。在一处，图象接触横轴后折回。'],demo:a=>{
      const g=plot(a,[-1.9,2.1,-4,4])
      g.curve(f,-1.59,2)
      g.trace(f,-Math.SQRT2,x)
      for(const v of [-Math.SQRT2,1,Math.SQRT2])g.mark(v,0,2,green)
      a.ring(g.X(x),g.Y(0),.18,.158,gold,2,'当前零点')
      result(a,'−√2    1    √2')
    }}
  }),
  ...['五个零点','严格正值','非正集合'].map((name,i)=>adjust('波形读图 · '+name,i===0?['从左数第几个零点',1,5,3]:['试代整数',-6,6,1],['辨认','沿线','归并'],n=>{
    const x=i?n:roots[n-1],v=practiceProfile(x)!
    return {steps:['定义域为负六到六的闭区间。负四和一处接触横轴，负二、三、四处穿过横轴。','看横坐标'+x+'，函数值'+(v===0?'等于零。':v>0?'大于零。':'小于零。'),[
      '从左往右得到负四、负二、一、三、四共五个不同零点。两端的虚线只标示边界。',
      '从负二到三的开区间要挖去一，再并上大于四且不超过六的部分。六处为正，右端能取。',
      '从负六到负二全部保留，另加孤立点一以及三到四的闭区间。'
    ][i]],demo:a=>{
      const g=plot(a,[-6.5,6.5,-2.2,2.6]),f=(u:number)=>practiceProfile(u)!
      const div=[-6,...roots,6]
      for(const [j,l] of div.entries()){
        a.label(signed(l),[g.X(l),-1.4],0,.34)
        if(l===6)continue
        const r=div[j+1]
        g.curve(f,l,r,0,sky)
        if(i&&((i===1)===(f((l+r)/2)>0)))region(a,g,f,l,r,1,i===1?green:red,'所选范围')
      }
      g.trace(f,-6,x,1,gold)
      a.ring(g.X(x),g.Y(v),.21,.16,gold,1,'检查横坐标 '+x)
      if(i===0)for(const u of roots)g.mark(u,0,2,green)
      if(i===1){
        for(const [l,r] of [[-2,1],[1,3],[4,6]])interval(a,g.X(l),g.X(r),-.99,false,r===6,2,green)
      }
      if(i===2){
        for(const [l,r] of [[-6,-2],[3,4]])interval(a,g.X(l),g.X(r),-.99,true,true,2,red)
        endPoint(a,g.X(1),-.99,true,2,gold)
      }
      result(a,['{−4, −2, 1, 3, 4}','(−2, 1) ∪ (1, 3) ∪ (4, 6]','[−6, −2] ∪ {1} ∪ [3, 4]'][i])
    }}
  })),
  adjust('平方减两倍输入再减三 · 哪两段高于横轴',['试代整数',-2,4,0],['零点','方向','边界'],n=>({
    steps:['分解为输入加一乘输入减三，零点是负一和三。','开口向上，两根外侧为正。代入'+n+'得到'+(n*n-2*n-3)+'。','严格大于零不取两个根。输入小于负一，或者大于三。'],
    demo:a=>{
      const g=plot(a,[-3,5,-6,13]),f=(x:number)=>x*x-2*x-3
      g.curve(f,-3,5);g.trace(f,0,n)
      for(const [l,r] of [[-3,-1],[3,5]])region(a,g,f,l,r,2,green,'高于横轴')
      for(const x of [-1,3])g.mark(x,0,2,gold,true)
      result(a,'x < −1   或   x > 3')
    }
  })),
  adjust('平方减八倍输入加十六 · 贴住零也合格',['输入整数',0,8,4],['完全平方','切点','全域'],n=>({
    steps:['这是输入减四的平方，横坐标四处的高度为零。','输入'+n+'，平方为'+(n-4)**2+'。除了四，其他位置都高于横轴。','题目要求大于或等于零，四也符合。解集是全体实数。'],
    demo:a=>{
      const g=plot(a,[-1,9,-3,18]),f=(x:number)=>(x-4)**2
      g.curve(f,0,8);g.trace(f,n,4)
      g.mark(4,0,2,gold)
      segment(a,-3.9,3.9,-1.36,2,green,'全体实数')
      a.ball(g.X(n),-1.36,.15,.129,gold,2,'取到')
      result(a,'(x − 4)² ≥ 0    x ∈ ℝ')
    }
  })),
  adjust('平方加四倍输入再加五 · 严格正的余量',['输入整数',-5,1,-2],['配方','下界','全域'],n=>({
    steps:['配成输入加二的平方再加一。顶点在负二处。','最小值为一，代入'+n+'得到'+((n+2)**2+1)+'，不可能小于一。','整条图象都在横轴上方，严格大于零的解集是全体实数。'],
    demo:a=>{
      const g=plot(a,[-6,2,-2,11]),f=(x:number)=>(x+2)**2+1
      g.curve(f,-5,1)
      g.trace(f,-2,n)
      a.box(g.X(-2),g.Y(1),.04,6.3,.064,.26,green,2,'最低高度')
      a.rod(g.point(-2,0),g.point(-2,1),.068,gold,2,'离横轴一单位')
      result(a,'(x + 2)² + 1 ≥ 1 > 0')
    }
  })),
  adjust('一到四两端异号 · 零点可能不止一个',['示范根的个数',1,3,3],['连续','异号','判断'],n=>{
    const f=(x:number)=>n===1?x-2:n===2?(x-2)**2*(x-3):(x-2)*(x-2.5)*(x-3)
    return {steps:['看一个多项式，它在一到四上连续。左端输出'+f(1)+'，右端输出'+f(4)+'。','两端异号，所以开区间内至少有一个零点。','当前曲线有'+n+'个不同零点。相切的零点也计入，至少一个并不限制总个数。'],demo:a=>{
      const g=plot(a,[-.2,4.5,-4,5]);g.curve(f,1,4)
      g.mark(1,f(1),0,red);g.mark(4,f(4),0,green);g.trace(f,1,4)
      for(const x of [2,3,2.5].slice(0,n))g.mark(x,0,2,gold)
      result(a,'f(1) f(4) = '+signed(f(1)*f(4))+' < 0')
    }}
  }),
  adjust('两端乘积为正 · 能断言没有零点吗',['根的间距',0,2,1],['构造','端值','反例'],n=>{
    const f=(x:number)=>(x-2.5)**2-(n/2)**2
    return {steps:['用一条开口向上的抛物线，轴在二点五处。','两端的函数值都为'+f(1)+'，乘积严格为正。',n?'两个零点相距'+n+'，都在一到四之间，所以断言不成立。':'曲线在二点五处恰好接触横轴，即使两端同号，内部也能有一个零点。'],demo:a=>{
      const g=plot(a,[0,5,-1.5,3]);g.curve(f,1,4)
      g.trace(f,1,4)
      for(const d of [-1,1]){g.mark(2.5+1.5*d,f(1),1,green);g.mark(2.5+n*d/2,0,2,gold)}
      result(a,'f(1) f(4) > 0    '+(n?2:1)+' 个零点')
    }}
  })
]
