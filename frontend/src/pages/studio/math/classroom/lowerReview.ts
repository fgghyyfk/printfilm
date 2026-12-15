import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,red,green,navy,wood,cream,range,pi } from './stage.ts'
import { frame } from './hundredLab.ts'

function hundred(a:Stage){
  for(const j of range(10)){
    const g=a.group(-3.85+j*.41,.48,0,0,'十个一')
    for(const i of range(10))g.add(a.box(0,(i-4.5)*.339,0,.36,.309,.294,j%2?green:sky))
    a.move(g,1,[-3.3+j*.36,.48,.13],.46)
  }
  frame(a,2.12,.29,100,2)
  result(a,'10 个十 = 1 个百')
}
function compute(a:Stage,subtract:boolean){
  const x=subtract?34:46,y=subtract?-18:35
  for(const [i,m] of [x,x+y%10,x+y].entries()){
    const u=(i-1)*2.91
    for(const j of range(m)){
      const tile=a.box(u+(j%10-4.5)*.243,1.91-.384*Math.floor(j/10),0,.218,.351,.211,j<x?sky:j<x+y%10?gold:green,i,'当前是'+m)
      a.animate(i,t=>{tile.scale.setScalar(Math.min(1,Math.max(0,t*m-j)))})
    }
    a.label(String(m),[u,-1.598],i,.413)
  }
  result(a,subtract?'34 − 8 − 10 = 16':'46 + 5 + 30 = 81')
}
function startZero(a:Stage,mode:number,n:number){
  for(const i of range(100)){
    const x=(i%10-4.5)*.545,y=2.21-Math.floor(i/10)*.402
    const row=Math.floor(i/10),col=i%10
    const first=[col===0,row===6,i===n,row===2,col===0][mode]
    const second=[col===9,i===70-n,[1,10].includes(Math.abs(i-n)),row===4,row===8][mode]
    const k=second?2:first?1:0
    a.box(x,y,-.25,.513,.372,.14,0x276a6d,0,'第'+(row+1)+'行，第'+(col+1)+'列')
    if(k){
      const highlight=a.box(x,y,0,.52,.37,.15,k===2?gold:green,k,String(i))
      a.animate(k,t=>{highlight.scale.x=t})
    }
    if(mode===2?(i===n||second):true)a.label(String(i),[x,y,.155],mode===2?k:0,.236)
  }
  if(mode===3||mode===4){
    for(const v of mode===3?[20+n,47]:[n*10,86])a.ring((v%10-4.5)*.545,2.21-Math.floor(v/10)*.402,.22,.231,red,2,'选中 '+v,.026)
  }
  result(a,['第一列个位是 0，最后一列个位是 9','第 7 行右数第 '+n+' 个是 '+(70-n),'中心 '+n+'，横差 1，竖差 10','和是 '+(67+n)+'，差是 '+(27-n),'86 − '+n*10+' = '+(86-n*10)][mode])
}
function zoo(a:Stage,n:number,mode:number){
  for(const row of [0,1]){
    const qty=row?n:38,y=row?-.694:1.23
    for(const i of range(qty)){
      const px=(i-18.5)*.206,s=mode===1&&!row?i>=n?2:1:mode===2&&row?2:0
      const block=a.box(px,y,0,.182,.694,.21,row?gold:i<n?sky:red,s,row?'一只老虎':'一只猴子')
      a.animate(s,t=>{block.scale.y=t})
    }
    a.label(row?'老虎':'猴子',[-3.37,y+.64],row&&mode===2?2:0,.377)
  }
  for(const i of range(n))a.rod([(i-18.5)*.206,-.249,0],[(i-18.5)*.206,.807,0],.026,cream,1,'一样多的部分')
  segment(a,(n-19)*.206,3.91,.64,mode===2?1:2,green,'相差'+(38-n)+'只')
  result(a,['38 − '+n+' = '+(38-n),n+' + '+(38-n)+' = 38','38 − '+(38-n)+' = '+n][mode])
}
function puzzle(a:Stage,wide:boolean){
  for(const i of range(4)){
    const obj=a.box((i-1.5)*1.97,.49,0,1.41,1.41,.187,[gold,green,sky,red][i],0,'同样大的正方形')
    obj.rotation.z=i*.5
    a.animate(1,t=>{obj.rotation.z=.5*i*(1-t)})
    a.move(obj,2,wide?[(i-1.5)*1.41,.49]:[(i%2-.5)*1.41,1.14-Math.floor(i/2)*1.41],.36)
  }
  result(a,wide?'一排四块，长方形':'两排各两块，正方形')
}
function sequence(a:Stage,start:number,step:number,n:number){
  for(const j of range(6)){
    const x=(j-2.5)*1.348,value=start+step*j
    const s=j<2?0:j<5?1:2
    const h=value/Math.max(start,start+5*step)*2.56
    const rod=a.drum(x,-1.33+h/2,0,.39,h,[sky,green,gold][s],s,String(value))
    a.animate(s,t=>{rod.position.y=-1.33+h*t/2;rod.scale.y=t})
    a.label(String(value),[x,-.97+h],s,.452)
    if(j===n)a.ring(x,-.97+h,.33,.43,red,2,'这里要填的数')
  }
  result(a,'每次'+(step>0?'增加':'减少')+Math.abs(step)+'，红圈里是 '+(start+n*step))
}
function sort(a:Stage){
  const initial=[5,57,15,75,50]
  const sorted=[...initial].sort((u,v)=>u-v)
  for(const [i,n] of initial.entries()){
    const x=(i-2)*1.52,h=.042*n
    const p=a.box(x,-1.58+h/2,0,.943,h,.54,[gold,red,green,sky,wood][i],0,'数值为'+n)
    const label=a.label(String(n),[x,-1.17+h],0,.46)
    const tx=(sorted.indexOf(n)-2)*1.52
    for(const obj of [p,label])a.move(obj,1,[tx,obj.position.y],i*.18)
  }
  for(const i of range(4)){
    const x=(i-1.5)*1.52
    a.path([[x+.127,-.76,0],[x-.166,-.91,0],[x+.127,-1.06,0]],cream,2,.041,'左边更小')
  }
  result(a,sorted.join(' < '))
}
function boats(a:Stage,n:number){
  for(const i of range(30)){
    const x=(i%10-4.5)*.779,y=1.68-Math.floor(i/10)*1.22
    const g=a.group(x,y,0,0,i>=n?'开走的船':'留下的船')
    g.add(a.box(0,0,0,.664,.158,.316,wood),a.drum(0,.285,0,.022,.528,cream),a.box(.113,.41,0,.23,.213,.057,i>=n?gold:sky))
    if(i>=n)a.animate(1,t=>{g.position.x=x+2*t;g.scale.setScalar(1-t)})
  }
  for(const i of range(30-n))a.ball((i-(29-n)/2)*.41,-1.474,0,.131,gold,2,'每颗记一只离开的船')
  result(a,'30 − '+n+' = '+(30-n)+' 只')
}
function sale(a:Stage,n:number){
  const total=28+n,discount=total>=50
  a.cart(-2.45,1.52,red,0,'标价二十八元')
  const book=a.book(2.41,1.55,0,sky,0,'标价'+n+'元')
  book.rotation.x=.92
  a.label('28 元',[-2.45,.514],0,.4)
  a.label(n+' 元',[2.41,.514],0,.4)
  for(const i of range(total)){
    const x=(i-29.5)*.132
    const cell=a.box(x,-.53,0,.119,.64,.21,i<28?sky:gold,1,'一元')
    if(discount&&i>=total-10)a.animate(2,t=>{cell.position.y=-.53-.79*t})
  }
  a.box(2.64,-.53,0,.059,1.39,.23,red,1,'满五十元')
  a.label('50',[2.64,.166],1,.33)
  segment(a,-3.96,-3.96+.132*(total-(discount?10:0)),-.994,2,green,'实际支付')
  result(a,discount?total+' − 10 = '+(total-10)+' 元':'未满 50，实付 '+total+' 元')
}
function eggs(a:Stage,n:number){
  const k=[6,8,10,12][n-1],count=Math.floor(30/k)
  for(const i of range(30)){
    const obj=a.ball((i%10-4.5)*.67,1.6-Math.floor(i/10)*.93,0,.245,cream,0,'鸡蛋')
    a.animate(0,t=>{obj.scale.y=t*1.19})
    const p=Math.floor(i/k),x=(p-(Math.ceil(30/k)-1)/2)*1.57
    a.move(obj,1,[x+(i%2-.5)*.551,1.888-Math.floor(i%k/2)*.661,.21],.353)
    if(i%k===0&&p<count)a.box(x,1.888-(k/2-1)*.3305,-.19,1.33,k*.333,.196,wood,2,'装满一盒')
  }
  result(a,count+' 盒装满，剩 '+30%k+' 个')
}
function train(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*2.06
    a.box(x,.36,0,1.8,.94,.51,sky,0,'长方形车身')
    const shape=new a.T.Shape([[-.7,0],[.46,0],[.73,.57],[-.43,.57]].map(([u,v])=>new a.T.Vector2(u,v)))
    a.solid(new a.T.ExtrudeGeometry(shape,{depth:.132,bevelEnabled:false}),gold,[x,.84,0],2,'平行四边形车顶')
    for(const d of [-1,1]){
      const wheel=a.drum(x+d*.52,-.339,.25,.306,.277,navy,1,'圆形车轮')
      wheel.rotation.x=pi/2
      a.move(wheel,1,[x+d*.52,-.339,.25],-.42)
    }
  }
  result(a,n+' 个长方形，'+n*2+' 个圆，'+n+' 个平行四边形')
}
function sheep(a:Stage,n:number){
  for(const row of [0,1]){
    for(const i of range(row?28+n:28)){
      const x=(i%16-7.5)*.496,y=(row?.24:1.94)-Math.floor(i/16)*.77
      const g=a.group(x,y,0,row,row?'白羊':'黑羊')
      g.add(a.ball(0,0,0,.216,row?cream:navy),a.ball(.062,-.051,.177,.114,wood))
      for(const d of [-1,1])g.add(a.drum(d*.099,-.21,0,.025,.19,wood))
      const rank=i+28*row
      a.move(g,2,[(rank%16-7.5)*.496,1.94-Math.floor(rank/16)*.773])
    }
  }
  segment(a,-3.98,3.98,-1.646,2,gold,'两群合在一起')
  result(a,'28 + '+(28+n)+' = '+(56+n)+' 只')
}
function toss(a:Stage,n:number){
  const scores=[25,24,26,15,33,18,14]
  const choices=scores.flatMap((v,i)=>scores.flatMap((w,j)=>j>i&&w+v===n?[[i,j]]:[]))
  for(const [i,v] of scores.entries()){
    const x=(i-3)*1.201
    const p=a.group(x,.324,0,0,'得分 '+v)
    p.add(a.ball(0,0,0,.402,i%2?sky:green),a.ball(0,.494,0,.299,cream))
    for(const d of [-1,1])p.add(a.ball(.219*d,.719,0,.124,cream),a.ball(.096*d,.493,.288,.04,navy))
    a.label(String(v),[x,-.602],0,.423)
    for(const [s,pair] of choices.entries()){
      if(!pair.includes(i))continue
      const ring=a.ring(x,2,.36,.538,s?red:gold,s+1,'这一对得分正好是'+n)
      a.move(ring,s+1,[x,.492,.36])
    }
  }
  result(a,choices.map(([i,j])=>scores[i]+' + '+scores[j]).join(' 和 ')+' 都是 '+n+' 分')
}
export const lowerReview:Entry[]=[
  ['知识图 · 十个十和计数器上的一百','看十列 每列十格，一共有十列。','合起来 一百个小格拼在一起。','拨一拨 只要在百位放一颗珠，十位和个位都留空。',hundred],
  ['把进位加法拆成两步 · 先加几个一','读式 四十六加三十五。','先加五 得到五十一，刚好多出了一个十。','再加三十 五十一加三十等于八十一。',a=>compute(a,false)],
  ['把退位减法拆成两步 · 先减几个一','读式 三十四减十八。','先减八 四个一不够，从一个十里接着拿，剩二十六。','再减十 二十六减十得十六。',a=>compute(a,true)],
  ['换一种百数表 · 从零开始填','第一格 从零开始，每行十个数。','第一列 这一列的个位都是零。','最后一列 每一行的最后一个数，个位都是九，最后一格是九十九。',a=>startZero(a,0,0)],
  adjust('百数表定位 · 第七行从右向左数',['右起第几格',1,10,5],['看开头','找行','从右数'],n=>({
    steps:['第一行从零开始。','第七行从六十开始，最右是六十九。','右起第'+n+'个是'+(70-n)+'，表示六个十和'+(70-n)%10+'个一。'],demo:a=>startZero(a,1,n)
  })),
  adjust('从零开始的百数表 · 四周的空格',['中心数个位',1,8,6],['看表','中心','四周'],n=>({
    steps:['同一行从左往右每次加一。','中心数是'+(70+n)+'。','左右分别是'+(69+n)+'和'+(71+n)+'，上面是'+(60+n)+'，下面是'+(80+n)+'。'],demo:a=>startZero(a,2,70+n)
  })),
  adjust('第三行与第五行 · 求两个数的和与差',['第三行选第几列',1,10,4],['看行','选数','算一算'],n=>({
    steps:['第三行是二十到二十九。','从中选'+(19+n)+'，在第五行选四十七。','两个数相加是'+(66+n)+'，用大的减小的得到'+(28-n)+'。'],demo:a=>startZero(a,3,n-1)
  })),
  adjust('第一列与第九行 · 先选数再相减',['从第一列选几个十',1,8,4],['看第一列','看第九行','作差'],n=>({
    steps:['第一列选择'+10*n+'。','第九行从八十开始，选择八十六。','八十六减'+10*n+'得'+(86-10*n)+'。'],demo:a=>startZero(a,4,n)
  })),
  adjust('动物园三问 · 已知两种数量求差',['老虎只数',3,9,5],['两行','对齐','数差'],n=>({
    steps:['猴子三十八只，老虎'+n+'只。','让猴子和老虎一一对应。','猴子多'+(38-n)+'只。'],demo:a=>zoo(a,n,0)
  })),
  adjust('动物园三问 · 已知差求猴子',['老虎只数',3,9,5],['已知','摆相同部分','添差额'],n=>({
    steps:['老虎有'+n+'只，猴子多'+(38-n)+'只。','先摆和老虎一样多的猴子。','再添'+(38-n)+'只，猴子有三十八只。'],demo:a=>zoo(a,n,1)
  })),
  adjust('动物园三问 · 已知差求老虎',['少几只',29,35,33],['已知','分出差','看对应'],n=>({
    steps:['猴子三十八只，老虎少'+n+'只。','把多出来的'+n+'只标出来。','余下的和老虎同样多，所以老虎有'+(38-n)+'只。'],demo:a=>zoo(a,38-n,2)
  })),
  ['四块小正方形 · 先转正再拼一排','选形状 四块小正方形一样大。','转方向 先让每块的边对齐。','一字排开 拼成一行后，外轮廓是长方形。',a=>puzzle(a,true)],
  ['四块小正方形 · 两排怎样摆','准备 还是四块一样大的正方形。','转方向 把边转到水平和竖直。','上下各两块 四条外边一样长，拼成大正方形。',a=>puzzle(a,false)],
  ['按顺序填数 · 每次多二','找起点 从二十六到二十八，增加二。','接着排 三十、三十二、三十四。','下一格 三十四再加二，填三十六。',a=>sequence(a,26,2,5)],
  ['按顺序倒数 · 每次少二','找起点 五十一后面是四十九。','往后推 每次少二，依次是四十七、四十五、四十三。','核对 再减二就是四十一。',a=>sequence(a,51,-2,5)],
  ['写数排序 · 五在个位还是十位','读数 注意十五、五十、五十七、七十五里的五在什么位置。','从小到大 用高度表示大小，把最矮的五放最左边。','核对 从五开始，依次是十五、五十、五十七、七十五。',sort],
  adjust('湖边小船 · 已知剩下的求划走的',['还剩几只',12,24,19],['原来','剩下','划走'],n=>({
    steps:['湖边原有三十只小船。','现在只能数到'+n+'只。','用原有数减去剩余数，划走了'+(30-n)+'只。'],demo:a=>boats(a,n)
  })),
  adjust('商店满减 · 刚好五十元也能减吗',['图书价格',15,30,22],['看价格','先算原价','再看条件'],n=>({
    steps:['车二十八元，书'+n+'元，满五十可减十。','两件标价总和是'+(28+n)+'元。',n>=22?'达到五十元，实付'+(18+n)+'元。':'还差'+(22-n)+'元才满五十，不能减。'],demo:a=>sale(a,n)
  })),
  adjust('三十个鸡蛋 · 每盒格数改变后',['盒型序号',1,4,1],['看容量','装入','结果'],n=>{
    const k=[6,8,10,12][n-1]
    return {steps:['选择每盒能装'+k+'个的盒子。','把三十个鸡蛋按每组'+k+'个排好。','能装满'+Math.floor(30/k)+'盒，剩'+30%k+'个。'],demo:a=>eggs(a,n)}
  }),
  ['从七十往后填 · 每次减少五','看前两项 七十减五是六十五。','继续 六十、五十五、五十。','推断 再少五就是四十五。',a=>sequence(a,70,-5,5)],
  adjust('拼小火车 · 按形状分类计数',['车厢数量',1,4,3],['看车身','装车轮','加车顶'],n=>({
    steps:['每节车厢用一个长方形，共'+n+'个。','每节两个圆轮子，合起来'+2*n+'个。','车顶用'+n+'个平行四边形，一共用'+4*n+'个图形。'],demo:a=>train(a,n)
  })),
  adjust('黑羊比白羊少 · 先求白羊再求总数',['少几只',8,20,17],['看黑羊','求白羊','算总量'],n=>({
    steps:['黑羊有二十八只，比白羊少'+n+'只。','白羊更多，要用加法，白羊有'+(28+n)+'只。','黑羊白羊合起来是'+(56+n)+'只。'],demo:a=>sheep(a,n)
  })),
  ['套圈得五十一分 · 不漏掉第二对','看分数 每次套中两个不同的玩具。','先试 二十五分和二十六分加起来是五十一分。','继续找 三十三分和十八分也是五十一分。',a=>toss(a,51)],
  ['套圈得四十分 · 换一种配法','目标 哪两个玩具合起来能得四十分？','一组 二十五加十五等于四十。','另一组 二十六加十四也等于四十。',a=>toss(a,40)],
]
