import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { bead,endPoint } from './setLabB.ts'
import { sky,green,gold,cream,red,range } from './stage.ts'

function rootInput(a:Stage,n:number,denominator:boolean){
  const g=plot(a,[-3,5,-1,4])
  const f=(x:number)=>denominator?1/Math.sqrt(x+1):Math.sqrt(x+1)
  g.curve(f,denominator?-.936:-1,5)
  endPoint(a,g.X(-1),-1.447,!denominator,1,gold)
  segment(a,g.X(-1)+(denominator?.133:0),3.852,-1.447,1,sky,'可用输入')
  const valid=denominator?n>-1:n>=-1
  a.move(a.ball(g.X(n),-1.446,.224,.159,valid?green:red,2,'检查输入'),2,[g.X(n),valid?g.Y(f(n)):g.Y(0),.223])
  result(a,'x = '+n+(valid?' 可用':' 不可用')+'     '+(denominator?'(−1, +∞)':'[−1, +∞)'))
}
function output(a:Stage,n:number,root:boolean){
  const g=plot(a,root?[-2,9,-2,4]:[-4,4,-.5,1.5])
  const f=(x:number)=>root?Math.sqrt(x+1):1/(1+x*x)
  const target=root?n:n/4
  const l=root?-1:-4,r=root?9:4
  g.curve(f,l,r)
  g.curve(()=>target,l,r,1,gold,'目标函数值')
  if(root&&n>=0){
    const x=n*n-1
    g.mark(x,n,2,green)
    a.move(a.ball(g.X(l),g.Y(n),.241,.131,green,2,'原像'),2,[g.X(x),g.Y(n),.25])
  }else if(!root&&n>0&&n<=4){
    const x=Math.sqrt(1/target-1)
    for(const u of x?[x,-x]:[0])a.ring(g.X(u),g.Y(target),.34,.187,green,2,'达到此值')
  }else{
    for(const d of [-1,1])a.rod([1.034,g.Y(target)+d*.191,.26],[1.423,g.Y(target)-d*.191,.26],.041,red,2,'不在值域')
  }
  result(a,root?(n<0?'负数不在值域中':'x = '+(n*n-1)+' 时 y = '+n):'值域 (0, 1]   目标 '+target)
}
function fees(a:Stage,n:number,graph:boolean){
  const v=10*n,fee=5*Math.min(v,180)+7*Math.max(v-180,0)
  if(graph){
    const g=plot(a,[-10,260,-100,1600])
    g.curve(x=>5*x,0,180,0,sky,'每单位五元')
    g.curve(x=>7*x-360,180,260,1,gold,'超出部分每单位七元')
    g.mark(180,900,1,cream)
    g.project(v,fee,2)
    g.trace(x=>x<=180?5*x:7*x-360,0,v,2,green)
  }else{
    for(const j of range(26)){
      const x=-3.799+j*.304
      a.box(x,-1.165,0,.276,.153,.328,j<18?sky:gold,0,'十立方米一格')
      if(j<n){
        const h=j<18?1.947:2.726
        const bar=a.box(x,-1.024,0,.272,h,.334,j<18?sky:gold,1,j<18?'五十元':'七十元')
        a.animate(1,t=>{bar.scale.y=t;bar.position.y=-1.024+h*t/2})
      }
    }
    segment(a,-3.945,-3.945+n*.304,-1.631,2,green,'本次用量')
    a.box(1.522,.286,.17,.048,3.51,.16,red,0,'一百八十立方米')
  }
  result(a,v+' m³ → '+fee+' 元')
}
function floorPlot(a:Stage,n:number,decimal:boolean){
  const g=plot(a,[-3.2,3.2,-3.3,3.3])
  for(let j=-3;j<3;j++){
    const f=(x:number)=>decimal?x-j:j
    g.curve(f,j,j+1,j<0?0:1,j<0?sky:green,'区间左闭右开')
    g.mark(j,f(j),j<0?0:1,cream)
    g.mark(j+1,f(j+1),j<0?0:1,gold,true)
  }
  const x=n/4,v=decimal?x-Math.floor(x):Math.floor(x)
  a.move(a.ball(g.X(x),g.Y(0),.221,.162,red,2,'取值'),2,[g.X(x),g.Y(v),.221],.468)
  result(a,decimal?x+' − ('+Math.floor(x)+') = '+v:'⌊'+x+'⌋ = '+v)
}
function mismatch(a:Stage,n:number){
  const g=plot(a,[-4,4,-4,4])
  g.curve(x=>x,-4,4,0,sky,'直线')
  g.curve(x=>Math.abs(x),-4,4,1,green,'平方后再开方')
  g.mark(n,Math.abs(n),2,gold)
  if(n<0){
    g.mark(n,n,2,red)
    a.rod(g.point(n,n),g.point(n,-n),.04,gold,2,'两个输出不同')
  }else a.ring(g.X(n),g.Y(n),.251,.293,gold,2,'在这个点相等')
  result(a,'√(x²) = |x|    x = '+n)
}
export const mappingLabB:Entry[]=[
  ['等速注水 · 宽瓶身与窄瓶颈','变量 单位时间流入的水量相同，记录时间和液面高度。','瓶身 下面一段横截面大，相同时间内液面上升较慢。','瓶颈 上面一段横截面小，同样多的水让液面升得更快。',a=>{
    for(const d of [-1,1])a.path([[-2.097+d*1.161,-1.531],[-2.097+d*1.161,.221],[-2.097+d*.58,.221],[-2.097+d*.58,2.032]],cream,0,.038,'容器轮廓')
    a.box(-2.097,-1.534,0,2.343,.065,.332,cream,0,'容器底')
    for(const j of range(2)){
      const column=a.drum(-2.097,0,0,j?.537:1.104,1.702,sky,j+1,'水柱')
      a.animate(j+1,t=>{column.scale.y=t;column.position.y=(j?.244:-1.486)+.851*t})
      a.rod(j?[2.909,.223,0]:[.051,-1.492,0],j?[3.624,1.938,0]:[2.909,.223,0],.048,j?gold:green,j+1,'时间与高度')
    }
    result(a,'半径减半，横截面积变为 1/4，斜率变为 4 倍')
  }],
  ['竖线检验 · 一次输入有两个输出','画图 给出一个圆，试着把纵坐标看成横坐标的函数。','扫描 一条竖线穿过圆的内部，交出上下两个点。','判断 一个输入对应两个不同输出，整个圆不能作为这样的函数图象。',a=>{
    a.ring(0,.224,0,1.774,sky,0,'圆周')
    const cut=a.box(-2.68,.224,0,.048,4.023,.127,cream,1,'竖线')
    a.move(cut,1,[.864,.224])
    for(const d of [-1,1])a.ball(.864,.224+d*Math.sqrt(1.774**2-.864**2),.189,.148,gold,2,'同一横坐标')
    result(a,'一个 x 对应两个 y')
  }],
  ['目标集合中的元素都能取到吗','输入 横向排列负二到二这五个整数。','平方 把每个数连到自己的平方。','值域 虽然候选输出还有二和三，它们没被取到。值域只有零、一和四。',a=>{
    for(let j=-2;j<=2;j++){
      const x=j*1.355
      bead(a,x,1.594,String(j),0,sky)
      bead(a,x,-.979,String(j+2),0,cream)
      a.rod([x,1.212,0],[(j*j-2)*1.355,-.574,0],.044,sky,1,'平方关系')
      if([0,1,4].includes(j+2))a.ring(x,-.979,.391,.452,gold,2,'有原像')
    }
    result(a,'值域 {0, 1, 4}')
  }],
  ['同一函数 · 换字母会换图象吗','第一种 横坐标的两倍加一，画出一条直线。','第二种 输入变量换个字母，计算规则和输入范围都不变。','比较 每一个输入的输出都一样，两个式子表示同一个函数。',a=>{
    const g=plot(a,[-2,2,-4,5])
    const f=(x:number)=>2*x+1
    g.curve(f,-2,2);g.trace(f,2,-2)
    for(const x of [-1,0,1])g.mark(x,f(x),2,green)
    result(a,'f(x) = 2x + 1，g(t) = 2t + 1')
  }],
  ['约分后看定义域 · 少一个点还是同一函数吗','原式 未知数平方减一除以未知数减一，要求未知数不能是一。','化简 约分后等于未知数加一，但原来排除的一仍不能代入。','比较 与整条直线相比少了一个点，两者定义域不同。',a=>{
    const g=plot(a,[-3,4,-2,5])
    g.curve(x=>x+1,-3,.871)
    g.curve(x=>x+1,1.129,4,0)
    g.mark(1,2,1,red,true)
    g.project(1,2,2)
    a.move(a.ring(g.X(1),g.Y(2),.21,.257,gold,2,'缺失的点'),2,[g.X(1),g.Y(2),.21],.43)
    result(a,'(x² − 1)/(x − 1) = x + 1，x ≠ 1')
  }],
  adjust('平方再开方与原数 · 为什么要写绝对值',['代入实数',-3,3,-2],['直线','折线','比较'],n=>({steps:['先画输出等于输入的直线。','先平方再开平方，输出必须非负。','代入'+n+'得到'+Math.abs(n)+'，'+(n<0?'和原数不同。':'这次相同，但负数会给出反例。')],demo:a=>mismatch(a,n)})),
  adjust('根式在分子 · 允许根号里面等于零吗',['试代整数',-3,5,-1],['条件','区间','代入'],n=>({steps:['根号里面是未知数加一，要求它不小于零。','定义域从负一开始，包含负一。','取'+n+'时根号里面是'+(n+1)+'，'+(n>=-1?'可以开平方。':'不是非负数。')],demo:a=>rootInput(a,n,false)})),
  adjust('根式在分母 · 两条限制如何合并',['试代整数',-3,5,1],['根式','分母','检查'],n=>({steps:['分母是未知数加一的平方根。','根号里面要非负，分母还不能为零，合起来要严格大于零。','代入'+n+'，'+(n===-1?'分母为零，无意义。':n<-1?'根号里为负，无实数值。':'两项要求都满足。')],demo:a=>rootInput(a,n,true)})),
  ['分母有两个零点 · 定义域分成几段','分解 分母是未知数平方加两倍未知数，提取公因式。','排除 一个因式在零处为零，另一个在负二处为零。','并集 排除两点以后，剩下三个开区间。',a=>{
    const x=axis(a,-4,4,-.774)
    for(const [j,k] of [0,-2].entries())endPoint(a,x(k),.556,false,j,red)
    for(const [u,v] of [[-4,-2],[-2,0],[0,4]])segment(a,x(u)+.137,x(v)-.137,.556,2,sky,'可取的实数')
    result(a,'x(x + 2) ≠ 0    x ≠ 0 且 x ≠ −2')
  }],
  adjust('用方程判断根式的输出能否取到',['候选输出',-2,3,3],['输入','水平线','判定'],n=>({steps:['根号下是未知数加一，输入不小于负一。','画纵坐标等于'+n+'的水平线。',n<0?'算术平方根不能为负，所以没有对应输入。':'可以取到，输入为'+(n*n-1)+'。'],demo:a=>output(a,n,true)})),
  adjust('无限接近零和取到零 · 分式函数的值域',['输出的四倍',0,5,0],['上界','检查','下界'],n=>({steps:['一除以未知数平方加一，最大值是一。','检查候选输出'+n/4+'，'+(n>0&&n<=4?'有对应的实数输入。':'没有实数输入能达到。'),'分母总为正，函数值可以任意接近零，但不能等于零。'],demo:a=>output(a,n,false)})),
  adjust('分段水费 · 第二档只算超过的部分',['用量（十立方米）',1,26,20],['分界','累计','结算'],n=>({steps:['用教材中的分段示例，前一百八十立方米每立方米五元。','本次用量'+n*10+'立方米，其中'+Math.max(n-18,0)*10+'立方米按七元计。','两部分相加，共'+(50*Math.min(18,n)+70*Math.max(0,n-18))+'元。'],demo:a=>fees(a,n,false)})),
  adjust('分段图象的折点 · 为什么接在九百元处',['用量（十立方米）',1,26,18],['前段','后段','读图'],n=>({steps:['按题设，第一段到一百八十立方米时费用九百元。','后面每增加一立方米多付七元，斜率变大，起点仍接在九百元。','横坐标取'+n*10+'，纵坐标是'+(50*Math.min(18,n)+70*Math.max(0,n-18))+'。'],demo:a=>fees(a,n,true)})),
  ['按有理数和无理数分段 · 能用折线连接吗','分类 输入为有理数时记一，为无理数时记零。','描点 在两条不同高度的水平线上分别标几个代表点。','限制 任意非空开区间内两类数都有，有限次描点不能画全图，也不能用线段连接。',a=>{
    const x=axis(a,-3,3,-1.317)
    for(const v of [-2,-1.5,-1,0,.5,1,2])a.move(a.ball(x(v),-1.127,.13,.124,sky,0,'有理数'),0,[x(v),1.607])
    for(const v of [-Math.sqrt(5),-Math.SQRT2,Math.SQRT2,Math.sqrt(3)])a.move(a.ball(x(v),-1.128,.18,.129,gold,1,'无理数'),1,[x(v),.037])
    for(const v of [1.39,1.83])a.rod([x(v),-.362,0],[x(v),1.944,0],.023,green,2,'观察任意小区间')
    result(a,'狄利克雷函数 · 值域 {0, 1}')
  }],
  adjust('取整函数 · 负数也向下找',['输入的四倍',-12,11,-5],['定义','区间','取值'],n=>({steps:['找不超过输入的最大整数。','每一阶包含左端点，不包含右端点。','输入'+n/4+'时得到'+Math.floor(n/4)+'，负数也要向下取整。'],demo:a=>floorPlot(a,n,false)})),
  adjust('原数减去向下取整 · 为什么结果总小于一',['输入的四倍',-12,11,-3],['规则','重置','计算'],n=>({steps:['在每个整数处从零重新开始。','两个相邻整数之间输出逐渐上升，始终达不到一。','用'+n/4+'减去'+Math.floor(n/4)+'，得到'+(n/4-Math.floor(n/4))+'。'],demo:a=>floorPlot(a,n,true)})),
  ['用三个点确定二次函数 · 待定系数法','常数项 图象经过零、一这个点，所以常数项为一。','再代入 横坐标负一和一对应的函数值是四和二，代入得到两个方程。','相加减 解得二次项系数二，一次项系数负一，代回三个点都符合。',a=>{
    const g=plot(a,[-2,2,-1,6]),f=(x:number)=>2*x*x-x+1
    g.mark(0,1,0,green)
    for(const x of [-1,1]){g.mark(x,f(x),1);g.project(x,f(x),1)}
    g.curve(f,-1.331,1.841,2)
    g.trace(f,-1,1,2)
    result(a,'y = 2x² − x + 1')
  }],
  ['常数函数 · 一整条线为什么只有一个输出','输入 定义域为全体实数，不同的输入都可以选。','输出 无论取哪个数，函数值总是负一。','值域 图象是一条水平直线，值域却是只含负一的集合。',a=>{
    const g=plot(a,[-4,4,-2,2])
    for(const x of [-3,-1,1,3])g.mark(x,0,0,cream)
    g.curve(()=>-1,-4,4,1,sky)
    g.trace(()=>-1,-4,4)
    for(const x of [-3,-1,1,3])a.move(a.ball(g.X(x),g.Y(-1),.234,.127,gold,2,'同一高度'),2,[g.X(0),g.Y(-1),.247])
    result(a,'f(x) = −1   值域 {−1}')
  }],
]
