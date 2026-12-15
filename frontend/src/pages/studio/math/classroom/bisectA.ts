import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


type Rule=(x:number)=>number
const logarithmic:Rule=x=>Math.log(x)+2*x-6
const exponential:Rule=x=>2**x+3*x-7
const cubic:Rule=x=>x**3+1.1*x*x+.9*x-1.4
const decimal:Rule=x=>x+Math.log10(x)-3

// 选取连续、初始端点异号且中点不恰好为根的题目。按原值判号，显示时才舍入。
export function bisect(title:string,formula:string,description:string,f:Rule,left:number,count:number,accuracy:number):Entry{
  return adjust(title,['二分次数',1,count,count],['本轮区间','试中点','保留一半'],n=>{
    let l=left,r=left+1
    for(let i=1;i<n;i++){
      const mid=(l+r)/2
      if(f(l)*f(mid)<0)r=mid
      else l=mid
    }
    const m=(l+r)/2,p=f(m),keepLeft=f(l)*p<0,u=keepLeft?l:m,v=keepLeft?m:r
    const top=Math.max(Math.abs(f(l)),Math.abs(f(r)))
    return {steps:[description+'第'+n+'轮，用放大图观察从'+l+'到'+r+'的区间，两端函数值异号。','本轮中点是'+m+'，代入得约'+p.toFixed(6)+'，与'+(keepLeft?'左':'右')+'端异号。','留下'+u+'到'+v+'，宽度为'+(v-u)+'。'+(v-u<accuracy?'已经小于'+accuracy+'，可用左端点作近似解。':'还没有小于'+accuracy+'，继续二分。')],demo:a=>{
      const X=(x:number)=>-3.62+7.24*(x-l)/(r-l),Y=(x:number)=>.83+f(x)/top*1.18
      a.rod([-3.95,.83,0],[3.95,.83,0],.025,cream,0,'横轴')
      a.path(range(85).map(i=>{const x=l+(r-l)*i/84;return [X(x),Y(x),0]}),sky,0,.043,formula)
      for(const x of [l,r,m]){
        const s=x===m?1:0,c=f(x)<0?red:green
        a.ball(X(x),Y(x),.1,.14,c,s,'函数值 '+f(x).toFixed(6))
        a.label(String(x),[X(x),-.85],s,.35)
      }
      a.move(a.ring(0,2.04,.2,.21,gold,1,'中点 '+m),1,[0,Y(m)])
      segment(a,X(u),X(v),-1.41,2,green,'两端异号')
      a.ring(X(keepLeft?r:l),-.85,.14,.29,red,2,'替换同号端点')
      result(a,formula+'    Δx = '+(v-u))
    }}
  })
}
export const bisectA:Entry[]=[
  bisect('对数加直线逐次二分 · 七轮后能否停下','ln x + 2x − 6','自然对数加两倍自变量减六，初始区间从二到三。',logarithmic,2,7,.01),
  ['二点五之后往哪走 · 中点和哪一端同号','试值 自然对数加两倍自变量减六，在二点五处约为负零点零八四，在三处为正。','再试 取新中点二点七五，结果约为正零点五一二，与三处同号。','替换 把右端点从三换成二点七五。保留区域两端仍然异号，区间长度变为四分之一。',a=>{
    const X=axis(a,2,3,-1.22,.25)
    segment(a,X(2.5),X(3),1.19,0,sky,'第一次保留')
    for(const x of [2.5,3,2.75]){
      a.ball(X(x),1.19,.23,.2,x===2.5?red:green,x===2.75?1:0,'函数值 '+logarithmic(x).toFixed(4))
      a.label(logarithmic(x).toFixed(3),[X(x),1.76],x===2.75?1:0,.42)
    }
    a.move(a.ball(X(3),.14,.21,.19,green,2,'替换右端'),2,[X(2.75),.14])
    segment(a,X(2.5),X(2.75),.14,2,gold,'新区间')
    result(a,'2.5 < x₀ < 2.75')
  }],
  adjust('区间长度保证误差 · 为什么端点也能选',['误差上限的千分数',1,20,10],['原长','减半','停止'],n=>{
    const e=n/1000,k=Math.floor(Math.log2(1/e))+1,d=2**(-k)
    const length=(v:number)=>v<1/128?1/v+'分之一':String(v)
    return {steps:['初始区间长度为一。要求绝对误差严格小于'+e+'。','第'+(k-1)+'轮后区间还有'+length(2*d)+'长，继续减半后只剩'+length(d)+'。','第'+k+'轮第一次满足长度条件。根和所选点都在该区间内，距离最多等于区间长度，所以端点也能用。'],demo:a=>{
      for(const j of range(k+1)){
        const y=2.06-j*.34
        segment(a,-3.7,-3.7+7.4/2**j,y,j?1:0,sky,'第 '+j+' 轮')
      }
      segment(a,.33,.33+3.36*d/e,-.2,2,green,'末轮长度局部放大')
      a.rod([3.69,-.68,0],[3.69,.61,0],.051,red,2,'要求小于 '+e)
      a.label('放大对照',[2,.96],2,.42)
      result(a,'1 / 2^'+k+' = '+d+' < '+e)
    }}
  }),
  ['中点正好是根 · 还需要再分吗','检查 取平方减四，在区间一到三上连续。左端值为负三，右端值为五。','中点 横坐标二正好位于区间中间，代入后得到零。','退出 此时已找到精确根，立即结束。无需再比较符号，也无需等待区间足够短。',a=>{
    const g=plot(a,[0,3,-4,5]),f=(x:number)=>x*x-4
    g.curve(f,1,3,0,sky,'平方减四');g.mark(1,-3,0,red);g.mark(3,5,0,green)
    g.trace(f,1,2)
    a.ring(g.X(2),g.Y(0),.22,.29,green,2,'中点恰好命中')
    g.project(2,0,2)
    result(a,'f(2) = 0    x₀ = 2')
  }],
  ['精度条件的等号 · 长度等于要求时怎么办','设定 从零到一开始，要求区间宽度严格小于四分之一。用二倍平方减一作示范。','第二轮 一半处为负，四分之三处为正。此时宽度刚好是四分之一，还没有严格小于。','再分 八分之五处为负，留下八分之五到四分之三，宽度变成八分之一，达到停止条件。',a=>{
    const X=axis(a,0,1,-1.32,.125)
    segment(a,X(0),X(1),1.75,0,sky,'起始')
    segment(a,X(.5),X(.75),.79,1,red,'宽度等于上限')
    segment(a,X(.625),X(.75),-.18,2,green,'宽度严格小于上限')
    a.move(a.ball(X(.5),.79,.22,.16,gold,2,'更新左端点'),2,[X(.625),-.18])
    result(a,'1/8 < 1/4    第 3 轮停止')
  }],
  adjust('指数方程先列值表 · 从哪两个数开始二分',['左端整数',0,7,1],['移项','列表','选择'],n=>{
    const u=exponential(n),v=exponential(n+1)
    return {steps:['把二的指数幂加三倍自变量等于七，改成左边再减七等于零。','在'+n+'和'+(n+1)+'两处，函数值为'+u+'和'+v+'。各柱按绝对值开平方压缩显示，符号保留。',u*v<0?'这对端点异号，可从一到二开始二分。':'这对端点同号，换到一和二再试。'],demo:a=>{
      a.rod([-4.2,0,0],[4.2,0,0],.03,cream,0,'零线')
      for(const i of range(9)){
        const x=(i-4)*.92,h=Math.sign(exponential(i))*Math.sqrt(Math.abs(exponential(i)))*.121
        a.box(x,h/2,0,.58,Math.abs(h),.48,h<0?red:sky,0,String(exponential(i)))
        a.label(String(i),[x,-.83],0,.4)
        if(i===n||i===n+1)a.ring(x,h,.23,.23,gold,1,'函数值 '+exponential(i))
      }
      segment(a,(n-4)*.92,(n-3)*.92,-1.38,2,u*v<0?green:red,'检验符号')
      result(a,'f('+n+') = '+u+'    f('+(n+1)+') = '+v)
    }}
  }),
  bisect('指数加三倍自变量 · 四轮二分留下哪段','2^x + 3x − 7','二的指数幂加三倍自变量减七，初始端点为一和二。',exponential,1,4,.1),
  bisect('三次方程数值解 · 一位小数系数怎样代入','x³ + 1.1x² + 0.9x − 1.4','立方、平方、一次项和常数的系数依次是一、一点一、零点九、负一点四。',cubic,0,4,.1),
  bisect('常用对数方程 · 把三减对数移到左侧','x + lg x − 3','把自变量等于三减常用对数改成自变量加常用对数减三等于零。',decimal,2,4,.1),
  ['二分程序里的分支 · 为什么要先判断等于零','建模 取自变量的立方减八，在零到三之间查根。先确认两端值异号。','更新 第一轮中点一点五代入为负，用它替换左端。第二轮中点二点二五代入为正，用它替换右端。','例外 另取一到三为初始区间，中点恰好为二，直接得到零。若只检查正负，可能漏掉这个出口。',a=>{
    const X=axis(a,0,3,-1.35,.5)
    segment(a,X(0),X(3),1.79,0,sky,'初始区间')
    segment(a,X(1.5),X(3),1.09,1,green,'换左端')
    segment(a,X(1.5),X(2.25),.51,1,gold,'换右端')
    segment(a,X(1),X(3),-.46,2,cream,'新算例')
    a.ring(X(2),-.46,.14,.21,green,2,'等于零时停止')
    result(a,'2³ − 8 = 0')
  }],
]
