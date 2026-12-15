import type { Entry } from './books.ts'
import { adjust,result,signed,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { interval,endPoint } from './setLabB.ts'
import { region } from './zeroProfileB.ts'
import { gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const two=(x:number)=>x*x-x-6
const none=(x:number)=>-x*x-2*x-3
const double=(x:number)=>(x-2)**2
export const triple=(x:number)=>(x+2)*(x+1)*(x-1)
const sign=(n:number)=>n===0?'零':n>0?'正':'负'
export const rootCasesB:Entry[]=[
  ...[false,true].map(out=>adjust(out?'两根以外 · 哪些边界能取到':'两根之间 · 严格为负要去掉端点',['输入整数',-3,4,1],['分解','取样','投影'],n=>({
    steps:['平方减输入再减六，分解为输入加二乘输入减三。两个零点为负二和三。','代入'+n+'，两个因式为'+(n+2)+'和'+(n-3)+'，乘积是'+two(n)+'。',out?'两根外侧同号，乘积为正。非负还包含两个零点，所以取不大于负二或不小于三的数。':'两根之间异号，乘积为负。严格小于零不含两个零点，取负二到三的开区间。'],
    demo:a=>{
      const g=plot(a,[-4,5,-8,12])
      g.curve(two,-4,5)
      for(const x of [-2,3])g.mark(x,0,0,gold)
      g.trace(two,-3,n)
      for(const [l,r] of out?[[-4,-2],[3,5]]:[[-2,3]]){
        region(a,g,two,l,r,2,out?green:red,'满足条件的曲线')
        if(out)segment(a,g.X(l),g.X(r),-1.35,2,green,'外侧')
        else interval(a,g.X(l),g.X(r),-1.35,false,false,2,red)
      }
      if(out)for(const x of [-2,3])endPoint(a,g.X(x),-1.35,true,2)
      result(a,out?'x ≤ −2   或   x ≥ 3':'−2 < x < 3')
    }
  }))),
  adjust('开口向下还不够 · 顶点高度决定有没有根',['横坐标',-4,2,-1],['配方','最高点','零点'],n=>({
    steps:['负的平方减两倍输入再减三，配成输入加一的平方先取相反数，再减二。','取'+n+'得到'+none(n)+'。输入负一时最高，最高也只有负二。','整条曲线在横轴下方。若要等于零，就要平方等于负二，所以没有实根。'],
    demo:a=>{
      const g=plot(a,[-5,3,-12,2])
      g.curve(none,-4,2)
      g.trace(none,n,-1)
      a.move(a.box(g.X(-1),g.Y(1),.07,6.5,.06,.27,gold,2,'上界'),2,g.point(-1,-2))
      g.mark(-1,-2,2,green)
      result(a,'−(x + 1)² − 2 ≤ −2')
    }
  })),
  adjust('整条曲线都在下方 · 空集与全体实数',['检验输入',-4,2,1],['上方','下方','解集'],n=>({
    steps:['考察负的平方减两倍输入再减三。它没有零点，最高点也在横轴下方。','输入'+n+'得到'+none(n)+'。对任意输入都严格小于零。','因此要求非负得到空集，要求严格小于零得到全体实数。'],
    demo:a=>{
      const g=plot(a,[-5,3,-12,2]);g.curve(none,-4,2)
      region(a,g,none,-4,2,1,red,'全部在下方')
      g.mark(n,none(n),1,gold)
      segment(a,-3.9,3.9,-1.38,2,green,'所有实数')
      a.move(a.ball(g.X(n),g.Y(none(n)),.18,.093,gold,2,'任意输入'),2,[g.X(n),-1.38,.18])
      result(a,'f ≥ 0   ∅       f < 0   ℝ')
    }
  })),
  ...[false,true].map(single=>adjust(single?'相切处的非正值 · 为什么只剩一个数':'平方严格为正 · 从数轴挖掉二',['试代整数',-1,5,2],['平方','切点','集合'],n=>({
    steps:['平方减四倍输入加四，正好是输入减二的平方。','取'+n+'，函数值为'+double(n)+'。曲线在二处接触横轴，两侧都在上方。',single?'平方不可能为负，非正只可能是零。因此只有二满足条件。':'严格为正时要排除二。左右两个开区间一起构成解集。'],
    demo:a=>{
      const g=plot(a,[-2,6,-2,11]);g.curve(double,-1,5)
      g.trace(double,n,2);g.mark(2,0,1,gold)
      if(single)a.move(a.ball(g.X(2),g.Y(0),.17,.128,gold,2,'唯一的解'),2,[g.X(2),-1.39,.17])
      else{
        for(const side of [-1,1])segment(a,g.X(2)+.15*side,g.X(2+4*side),-1.39,2,green,'严格正')
        endPoint(a,g.X(2),-1.39,false,2,red)
      }
      result(a,single?'(x − 2)² ≤ 0    x ∈ {2}':'(x − 2)² > 0    x ≠ 2')
    }
  }))),
  adjust('升降抛物线 · 判别式与交点个数',['常数项',-3,3,-2],['判别式','升降','交点'],n=>({
    steps:['在平方函数上加常数'+n+'，一次项为零，判别式是常数项的负四倍，等于'+(-4*n)+'。','顶点高度就是常数项。顶点移到横轴'+(n>0?'上方。':n<0?'下方。':'上。'),'判别式为'+sign(-n)+'，'+(n>0?'没有实根。':n<0?'有两个不同实根。':'有一个二重根，图象和横轴相切。')],
    demo:a=>{
      const g=plot(a,[-3,3,-4,8]);g.curve(x=>x*x,-2,2)
      const arc=a.group(0,0,.1,1,'整体移动')
      for(const i of range(49)){const x=i/12-2;arc.add(a.ball(g.X(x),g.Y(x*x),0,.056,green))}
      a.animate(1,t=>{arc.position.y=t*(g.Y(n)-g.Y(0))})
      if(n<=0)for(const x of new Set([Math.sqrt(-n),-Math.sqrt(-n)]))g.mark(x,0,2,gold)
      else a.rod(g.point(0,0),g.point(0,n),.063,red,2,'最小值大于零')
      result(a,'Δ = '+signed(-4*n)+'    '+(n>0?0:n<0?2:1)+' 个交点')
    }
  })),
  adjust('整体乘负一 · 判别式相同能确定符号吗',['常数项',-3,3,2],['原式','翻转','符号'],n=>({
    steps:['取平方加'+n+'，再把整个式子乘负一。','二次项和常数项同时变号，判别式仍为'+(-4*n)+'。两个图象的零点位置相同。','所有非零值的正负互换。因此只知道根的个数还不够，要同时看开口方向。'],
    demo:a=>{
      const g=plot(a,[-3,3,-8,8]);g.curve(x=>x*x+n,-2,2)
      const arc=a.group(0,g.Y(0),.12,1,'绕横轴翻面')
      for(const i of range(41)){const x=i/10-2;arc.add(a.ball(g.X(x),g.Y(x*x+n)-g.Y(0),0,.06,red))}
      a.animate(1,t=>{arc.rotation.x=Math.PI*t})
      g.curve(x=>-x*x-n,-2,2,2,red);g.mark(2,-4-n,2,gold)
      result(a,'f(x) > 0    ⇔    −f(x) < 0')
    }
  })),
  adjust('三个一次因式 · 逐段看负号的个数',['从左起第几段',1,4,2],['分界','试值','乘积'],n=>{
    const x=[-2.5,-1.5,0,1.5][n-1],terms=[x+2,x+1,x-1]
    return {steps:['三个因式分别是输入加二、加一、减一。负二、负一、一把实数轴分成四段。','在第'+n+'段选'+x+'，三个因式依次为'+terms.map(sign).join('、')+'，乘积为'+sign(triple(x))+'。','每越过一个单根，恰有一个因式变号。四段乘积从左到右依次为负、正、负、正。'],demo:a=>{
      const X=(v:number)=>1.32*v+.67
      for(const [i,u] of [-2,-1,1].entries()){
        const y=1.76-i*.77
        segment(a,X(-3),X(u),y,0,red,'因式为负')
        segment(a,X(u),X(2),y,0,green,'因式为正')
        a.ball(X(u),y,.18,.094,cream,0,'该因式的零点')
        a.move(a.ball(X(-3),y,.23,.142,gold,1,'因式值 '+terms[i]),1,[X(x),y,.23])
      }
      for(const [i,l] of [-3,-2,-1,1].entries())segment(a,X(l),X([-2,-1,1,2][i]),-.99,2,i%2?green:red,'乘积')
      a.rod([X(x),1.96,.17],[X(x),-1.24,.17],.031,gold,2,'同一输入')
      result(a,terms.map(t=>t<0?'(−)':'(+)').join(' × ')+'   →   '+signed(triple(x)))
    }}
  }),
  ...[false,true].map(nonpos=>adjust(nonpos?'三次式非正 · 一次补回三个根':'三次式为正 · 选出两段上方曲线',['横坐标的两倍',-5,4,0],['标根','分区','投影'],n=>{
    const x=n/2,y=triple(x)
    return {steps:['输入加二、加一、减一，三个结果相乘。三个零点依次为负二、负一、一。','取'+x+'，乘积为'+roundTrig(y)+'，'+((nonpos?y<=0:y>0)?'满足条件。':'不满足条件。'),nonpos?'保留负值和零。输入不大于负二，或者在负一到一的闭区间。':'只要正值，三个根都不取。负二与负一之间，以及大于一的部分符合。'],demo:a=>{
      const g=plot(a,[-3,2.5,-4,13])
      g.curve(triple,-2.5,2)
      for(const u of [-2,-1,1])g.mark(u,0,0,gold)
      g.trace(triple,-2.5,x)
      for(const [l,r] of nonpos?[[-2.5,-2],[-1,1]]:[[-2,-1],[1,2]]){
        const c=nonpos?red:green
        region(a,g,triple,l,r,2,c,'按符号取区间')
        segment(a,g.X(l),g.X(r),-1.39,2,c,'解集投影')
      }
      for(const u of [-2,-1,1])endPoint(a,g.X(u),-1.39,nonpos,2,gold)
      result(a,nonpos?'(−∞, −2] ∪ [−1, 1]':'(−2, −1) ∪ (1, +∞)')
    }}
  }))
]
