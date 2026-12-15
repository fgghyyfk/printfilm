import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

export const readingFunctionA:Entry[]=[
  adjust('函数的形成 · 先固定圆柱的哪一个量',['圆柱半径',1,5,3],['选题','对照','限定'],n=>({
    steps:['把研究题目缩小到一个问题。半径能唯一决定圆柱的体积吗？两个圆柱半径同为'+n+'。','把右边圆柱的高度从三加到六。底面积没有变，体积从'+3*n*n+'倍圆周率变成'+6*n*n+'倍圆周率。','若要只把半径当输入，需要约定高度。研究报告要说明固定了什么，什么量随之改变。'],
    demo:a=>{
      for(const d of [-1,1]){
        const g=a.group(d*1.99,-1.34,0,0,d<0?'固定高度三':'改变高度')
        g.rotation.x=.33
        const body=a.drum(0,.79,0,n*.31,1.58,d<0?sky:green)
        const line=a.rod([0,1.62,0],[n*.31,1.62,0],.048,gold)
        g.add(body,line)
        if(d===1)a.animate(1,t=>{
          body.scale.y=1+t;body.position.y=.79*(1+t);line.position.y=1.62+1.58*t
        })
      }
      segment(a,-3.13,-.82,-1.72,2,gold,'高度必须先约定')
      result(a,'V = πr²h    ·    h 固定')
    }
  })),
  ['函数史的证据 · 怎样比较表达式和对应关系','资料 先读第七十五页，分清用式子表示变量与给每个输入指定唯一输出这两种说法。点书本看材料出处。','整理 自编一个没有给解析式的分组表。把三支不同颜色的笔分到两个笔筒，每支笔只进一个筒。','论证 分类也可以建立唯一对应。写作时要区分教材中的历史叙述和自己设计的例子，不能把例子写成史实。',a=>{
    const b=a.book(-2.87,.41,0,sky,0,'教材第 75 页 · 函数概念的发展历程')
    a.animate(0,t=>{b.rotation.set(.48+t*.3,.11,-.24)})
    for(const j of [0,1]){
      a.drum(.31+j*2.36,-.68,0,.647,1.32,j?green:sky,0,j?'乙筒':'甲筒')
      a.ring(.31+j*2.36,-.05,0,.638,cream,0,'筒口').rotation.x=pi/2
    }
    for(const [i,c] of [gold,red,cream].entries()){
      const x=(i===2?2.67:.31)+(i===0?-.18:.18)
      a.move(a.drum(.13+1.4*i,1.74,0,.106,1.27,c,1,'一支笔只放进一个筒'),1,[x,.51])
    }
    for(const j of [0,1])a.ring(.31+j*2.36,-.68,.68,.296,gold,2,j?'一支笔':'两支笔')
    result(a,'材料出处与自编例子分开标明')
  }],
  ['整理文献 · 结论怎样回到原来的页码','选材 以函数概念的演变为题，取第七十五页的历史材料和第六十二页的现代定义。点击书本核对来源。','分组 按论点整理摘记，标出资料来源和页码。不要把相同资料的重复转述当成两份独立证据。','成文 先写题名和摘要，交代查阅范围。正文对照不同定义的特点，最后列全作者、书名、页码、出版信息，再与同学互查。',a=>{
    for(const [j,p] of [75,62].entries()){
      const y=1.29-j*2.18,c=j?green:sky
      const b=a.book(-2.89,y,0,c,0,'必修第一册第 '+p+' 页')
      b.rotation.x=.56
      const note=bead(a,-2.89,y+.14,String(p),1,c,'原页 '+p)
      a.move(note,1,[.02,y],.36)
      a.rod([-1.82,y,0],[-.39,y,0],.039,c,1,'出处')
      a.rod([.42,y,0],[2.19,.2,0],.037,c,2,'可回查的引用')
    }
    a.book(2.94,.19,0,gold,2,'读书报告与参考文献').rotation.set(.63,.21,.1)
    result(a,'原页 → 摘记 → 报告')
  }],
  adjust('从数到函数 · 整数取样怎样得到数列',['第几项',1,6,4],['连续','取样','联系'],n=>({
    steps:['以平方为例，定义域先取非负实数的一段。曲线上既有整数输入，也有小数输入。','只留下从一到六的正整数，按顺序读出高度，第'+n+'项是'+n*n+'。','按次序取样得到有限数列。同一幅图上，横线与曲线相交的位置还可以用方程来求。'],
    demo:a=>{
      const g=plot(a,[0,6,0,36])
      g.curve(x=>x*x,0,6)
      for(const i of range(6))g.mark(i+1,(i+1)**2,1)
      a.rod(g.point(0,n*n),g.point(6,n*n),.037,cream,2,'方程的右侧')
      g.mark(n,n*n,2,red);g.project(n,n*n,2)
      result(a,'aₙ = n²    a'+n+' = '+n*n)
    }
  })),
  ['从函数到映射 · 输入一定得是数吗','对象 取三个形状，分别是球、圆柱和立方体。要给它们各指定一种颜色。','对应 球和立方体选蓝色，圆柱选黄色。两个形状允许指向同一种颜色。','推广 每个对象都有唯一去向，这是一种映射。当输入输出都取数时，就回到本章讨论的数集之间的函数。',a=>{
    a.ball(-2.53,1.52,.1,.424,sky,0,'球')
    a.drum(0,1.52,0,.382,.8,gold,0,'圆柱').rotation.x=.35
    a.box(2.53,1.52,0,.66,.66,.66,sky,0,'立方体').rotation.set(.43,.58,0)
    for(const x of [-2.53,0,2.53]){
      const u=x?-1.31:1.31
      a.rod([x,.91,0],[u,-.86,0],.042,x?sky:gold,1,'一个形状一种颜色')
      a.move(a.ball(x,.91,.17,.146,x?sky:gold,1,'对应色'),1,[u,-.86])
    }
    for(const d of [-1,1])a.ring(d*1.31,-1.17,.16,.38,d<0?sky:gold,2,d<0?'蓝色':'黄色')
    result(a,'形状 → 颜色')
  }],
  ['多种表示如何互验 · 数据点、曲线和方程','取样 从正方形面积表选三个输入，一、二、三。相应面积为一、四、九。','补图 若已知面积是边长的平方，就能画出中间的曲线。没有这个条件，三个样本无法唯一确定曲线。','逆查 已知面积为六，画水平线反查横坐标。边长是正数，约为二点四五。',a=>{
    const g=plot(a,[0,3,0,9])
    for(const x of [1,2,3])g.mark(x,x*x,0)
    g.curve(x=>x*x,0,3,1)
    a.rod(g.point(0,6),g.point(3,6),.035,green,2,'面积六')
    g.mark(Math.sqrt(6),6,2,red);g.project(Math.sqrt(6),6,2)
    result(a,'x² = 6    x = √6')
  }],
]

