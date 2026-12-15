import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'

function blocks(a:Stage,d:number,cut:boolean){
  const length=cut?8:4+d,k=.336
  const parts=cut?[8-d,d]:[4,d]
  const frame=a.group(-.3,.22,0,0,'三条方向都分成两段')
  frame.rotation.set(.35,-.47,0)
  for(const i of range(8)){
    const bits=[i&1,(i>>1)&1,(i>>2)&1]
    const count=bits.reduce((s,v)=>s+v,0),dims=bits.map(j=>k*parts[j])
    const p=bits.map((j,t)=>k*(j*parts[0]-length/2)+dims[t]/2)
    const cube=a.box(p[0],p[1],p[2],dims[0]-.024,dims[1]-.024,dims[2]-.024,[sky,green,gold,red][count],0,'体积 '+bits.reduce((v,j)=>v*parts[j],1))
    frame.add(cube)
    a.animate(1,u=>cube.position.fromArray(p.map((v,j)=>v+.4*(bits[j]-.5)*u)))
    a.animate(2,u=>{
      if(cut&&count)cube.scale.setScalar(1-.97*u)
      else cube.scale.setScalar(1)
      if(!cut)cube.rotation.y=.22*u*count
    })
  }
  a.animate(2,u=>frame.rotation.y=-.47+.62*u)
}
function profit(a:Stage,n:number){
  const g=plot(a,[0,1500,0,2150])
  const sale=(x:number)=>(15000-10*x)/8,regular=(x:number)=>(20000-15*x)/10
  g.curve(sale,0,1500,0,sky,'节日期间的进价组合')
  g.curve(regular,0,4000/3,1,green,'节日以后的进价组合')
  g.trace(sale,0,n)
  g.mark(n,regular(n),2,green)
  g.mark(500,1250,2,gold)
  result(a,'甲 '+n+' 元    乙 '+sale(n)+' 元')
}
export const factorBlocksB:Entry[]=[
  adjust('把方程的根送进集合 · 还能剩下谁',['检查的整数',1,5,3],['拆因式','配对','关系'],n=>({
    steps:['平方减三倍横坐标加二，分解为横坐标减一与横坐标减二的乘积。','试'+n+'，乘积是'+(n-1)*(n-2)+'。'+(n<=2?'它是方程的根。':'它只在第二个集合里。'),'根集为一和二，两个数都在一到五的集合里。后者还有三、四、五，所以前者是后者的真子集。'],
    demo:a=>{
      for(const i of range(5)){
        const x=(i-2)*1.4
        a.ball(x,1.3,0,.24,sky,0,'数 '+(i+1))
        a.label(String(i+1),[x,.78],0,.35)
        if(i<2)a.move(a.ball(x,1.3,.21,.21,green,1,'方程的根'),1,[x,-.81])
      }
      a.ring((n-3)*1.4,1.3,0,.37,gold,1,'当前检验')
      segment(a,-3.23,-.95,-1.33,2,green,'根集')
      segment(a,-.39,3.22,-1.33,2,gold,'只在第二个集合')
      result(a,'{1, 2} ⊊ {1, 2, 3, 4, 5}')
    }
  })),
  adjust('先把第一式翻倍 · 消去横坐标',['第一式的倍数',1,4,2],['观察','相减','回代'],n=>({
    steps:['第一式是横坐标加两倍纵坐标等于四。第二式是两倍横坐标减三倍纵坐标等于五。','第一式乘'+n+'后减去第二式，横坐标的系数为'+(n-2)+'。'+(n===2?'正好消去。':'应改用两倍。'),'取两倍时七倍纵坐标等于三，纵坐标为七分之三。代回，横坐标为七分之二十二。'],
    demo:a=>{
      for(const [j,v] of [1,2,4].entries()){
        const x=-2.6+j*2.6,b=[2,-3,5][j]
        for(const i of range(n))a.box(x+.32*(i-(n-1)/2),.45+.18*v,0,.24,.36*v,.27,sky,0,'第一式 '+v)
        a.box(x,-.62-.142*b,0,.45,.284*Math.abs(b),.24,b>0?green:red,0,'第二式 '+b)
        a.move(a.ball(x,-.62,.2,.12,gold,1,'相减所得 '+(n*v-b)),1,[x,.25])
        if(n*v!==b)segment(a,x-.72,x-.72+.12*(n*v-b),.11,2,gold,'差 '+(n*v-b))
        else a.ring(x,.15,.15,.17,cream,2,'同系数抵消')
      }
      result(a,'('+n+' − 2)x + '+(2*n+3)+'y = '+(4*n-5))
    }
  })),
  adjust('消去纵坐标 · 为什么要两边分别乘三和二',['第一式的倍数',1,5,3],['对齐','相加','还原'],n=>({
    steps:['纵坐标的两个系数是二和负三。第二式乘二后，纵坐标的系数是负六。','第一式乘'+n+'，两式相加，纵坐标的系数为'+(2*n-6)+'。'+(n===3?'两排刚好抵消。':'还要把第一式调到三倍。'),'第一式乘三再加第二式的两倍，十七倍横坐标等于十八。回代得纵坐标为十七分之七。'],
    demo:a=>{
      for(const i of range(n*2)){
        const x=-3+i*.64
        a.ball(x,1.38,0,.215,sky,0,'正的一份')
        a.move(a.ball(x,1.38,.23,.16,sky,1,'移下来配对'),1,[x,.35])
      }
      for(const i of range(6)){
        const x=-3+i*.64
        a.box(x,-.36,0,.39,.39,.34,red,0,'负的一份')
        if(i<2*n)a.rod([x,.35,0],[x,-.36,0],.04,green,2,'一正一负抵消')
      }
      result(a,'('+3*n+' + 8)x + ('+(2*n-6)+')y = '+(4*n+6))
    }
  })),
  adjust('同一批商品 · 一个时段的利润够用吗',['甲的进价（百元）',1,12,5],['假设','检验','交点'],n=>{
    const x=100*n,y=1875-125*n
    return {steps:['设甲进价为'+x+'元。节日里甲赚进价的一成，乙赚百分之八，两件共赚一百五十元，反推乙进价为'+y+'元。','节后两种利润率变为百分之十五和百分之十。用同一组进价，利润合计'+(.15*x+.1*y)+'元。',n===5?'两条线在这里相交，进价分别是500元与1250元。':'这组进价不同时满足两个时期。沿蓝线寻找它和绿线的交点。'],demo:a=>profit(a,x)}
  }),
  adjust('利润方程去百分号 · 把乙的系数凑成相同',['节后方程倍数',1,3,2],['简化','对齐','求价'],n=>({
    steps:['两式同乘一百再约简。节日里五倍甲加四倍乙等于七千五百。节后三倍甲加两倍乙等于四千。','节后式乘'+n+'再减节日式，乙的系数是'+(2*n-4)+'。要让它为零，倍数应为二。','相减只剩甲，等于八千减七千五百，即五百元。代回得到乙的进价一千二百五十元。'],
    demo:a=>{
      for(const [j,v] of [5,4].entries()){
        const y=1.38-1.63*j,w=(3-j)*n
        segment(a,-3.3,-3.3+.71*v,y,0,sky,'节日式系数 '+v)
        segment(a,-3.3,-3.3+.71*w,y-.47,1,gold,'节后式系数 '+w)
        const x=-3.3+.71*v
        if(v===w)a.ring(x,y-.23,.18,.29,green,2,'系数相等')
        else segment(a,x,-3.3+.71*w,y-.87,2,green,'系数差 '+(w-v))
      }
      result(a,(3*n-5)+'x + ('+(2*n-4)+')y = '+(4000*n-7500))
    }
  })),
  adjust('三个因式 · 二次因式有实零点吗',['检验横坐标',-3,4,1],['因式','配方','合并'],n=>({
    steps:['前两个因式是横坐标加二、横坐标减三。试'+n+'，这两个因式的乘积为'+(n+2)*(n-3)+'。','第三个因式是平方减横坐标加二。配方后是横坐标减一半的平方加四分之七，始终为正。','所以实根只有两个，负二和三。最低点仍在横轴上方的因式没有贡献新根。'],
    demo:a=>{
      const g=plot(a,[-4,5,-8,16]),f=(x:number)=>x*x-x+2
      g.curve(x=>(x+2)*(x-3),-3,4)
      g.curve(f,-3,4,1,green,'正的二次因式');g.trace(f,-3.25,n)
      g.mark(.5,1.75,2,green)
      for(const x of [-2,3])g.mark(x,0,2)
      result(a,'x² − x + 2 ≥ 7/4    S = {−2, 3}')
    }
  })),
  adjust('和的立方 · 一块、三块、三块、一块',['第二个变量',1,3,1],['边长','分块','合计'],n=>({
    steps:['第一段边长为四，第二段是'+n+'的两倍。三个方向都在分界处切开。','八块中，两端各有一个立方体。恰有一个方向用第二段的有三块，恰有两个方向用第二段的也有三块。','所以展开式的系数依次为一、六、十二、八。本次体积为'+(4+2*n)**3+'。点选小块可以核对体积。'],
    demo:a=>{blocks(a,2*n,false);result(a,'(a + 2b)³ = a³ + 6a²b + 12ab² + 8b³')}
  })),
  adjust('差的立方 · 切去三片时哪里重复了',['第二个变量',1,3,2],['切片','交叠','还原'],n=>({
    steps:['从棱长八的立方体沿三个方向各去掉厚度为'+2*n+'的一片。','直接减去三片会多减两两相交的部分，要把它们加回来。红色角块在三片里都出现，最后还要减一次。','余下蓝色立方体的体积为'+(8-2*n)**3+'。展开式的四项从正开始，正负交替。'],
    demo:a=>{blocks(a,2*n,true);result(a,'(a − 2b)³ = a³ − 6a²b + 12ab² − 8b³')}
  }))
]
