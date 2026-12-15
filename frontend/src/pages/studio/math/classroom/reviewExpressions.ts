import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment,axis } from './mathLab.ts'
import { range,red,sky,gold,green,cream,wood,blue,pi } from './stage.ts'

function sumSquare(a:Stage){
  const lengths=[2,1.34]
  for(const [i,w] of lengths.entries()){
    const x=i?1:-.67
    segment(a,x-w/2,x+w/2,2.12,i,i?gold:sky,i?'另一个加数':'第一段的一半')
    a.label(i?'b':'a/2',[x,2.54],i,.41)
    if(!i){
      const other=a.box(1.33,2.12,0,2,.17,.22,sky,0,'另一半')
      a.animate(1,t=>other.scale.setScalar(1-t))
    }
    for(const [j,h] of lengths.entries()){
      const tile=a.box(x,j?-.95:.72,0,w-.025,h-.025,.33,[[blue,green],[green,gold]][i][j],2,'正方形的一部分')
      a.animate(2,t=>{tile.scale.y=t;tile.position.y=1.72-t*(j?2.67:1)})
    }
  }
  result(a,'S = (a/2 + b)²')
}
function change(a:Stage,n:number){
  for(const i of range(10)){
    const x=(i%5-2)*1.18,y=i<5?1.06:-.48
    const coin=a.drum(x,y,0,.43,.13,gold,0,'一元')
    coin.rotation.x=pi/2
    if(i<2*n){
      a.move(coin,1,[-3.47+Math.floor(i/2)*.91,1.17-i%2*.91],.71)
      a.animate(1,t=>coin.scale.setScalar(1-.29*t))
    }
    else {
      const u=1.16+(i-2*n)%3*1.08,v=1.57-Math.floor((i-2*n)/3)*1.16
      a.move(coin,1,[u,v])
      a.ring(u,v,.26,.48,sky,2,'找回的一元')
    }
  }
  for(const i of range(n))a.size(a.book(-3.47+i*.91,1.97,0,green,1,'单价两元'),.31)
  result(a,'10 − 2 × '+n+' = '+(10-2*n)+' 元')
}
function thermometer(a:Stage,n:number){
  const x=axis(a,-8,8,-.59,2)
  const tube=a.drum(0,.68,0,.16,7.6,cream,0,'刻度管')
  tube.rotation.z=pi/2
  a.ball(x(n),.68,.19,.25,sky,0,'最低气温')
  segment(a,x(n),x(n+9),.68,1,red,'温差九度').position.z=.31
  a.ball(x(n+9),.68,.26,.25,gold,2,'最高气温')
  a.label(n+'℃',[x(n),1.36],0,.48);a.label((n+9)+'℃',[x(n+9),1.36],2,.48)
  result(a,'最高气温 = t + 9 = '+(n+9)+' ℃')
}
function discount(a:Stage,n:number){
  for(const i of range(3)){
    const y=1.58-i*1.31,price=[n*10,n*8,n*8-10][i]
    segment(a,-3.91,-3.91+price*.064,y,i,[sky,green,gold][i],'价格 '+price+' 元')
    for(const j of range(i===0?10:8)){
      const x=-3.91+(j+1)*n*.064
      if(x< -3.91+price*.064+.01)a.box(x,y,.13,.027,.39,.09,cream,i,'原价的一成')
    }
    a.label(price+'元',[3.53,y],i,.44)
    if(i===2)segment(a,-3.91+price*.064,-3.91+8*n*.064,y-.34,2,red,'再减十元')
  }
  result(a,'0.8 × '+n*10+' − 10 = '+(n*8-10))
}
function running(a:Stage){
  for(const [i,total] of [12,16].entries()){
    const y=i?-.91:1.13
    a.size(a.actor(-3.65,y,i?sky:green,0,'同学'+(i+1)),.61)
    for(const j of range(total)){
      const bead=a.ball(-2.63+j*.38,y,0,.151,i?sky:green,0,'一千米')
      a.move(bead,1,[(j%4-1.5)*1.54,y+Math.floor(j/4)*.35-.46])
    }
    a.label(total+' km',[3.92,y],0,.47)
  }
  for(const i of range(4))a.ring((i-1.5)*1.54,-.32,.17,.22,gold,2,'每天多一千米')
  result(a,'(16 − 12) ÷ 4 = 1 km')
}
function boundary(a:Stage){
  for(const d of [-1,1]){
    const m=a.rod([-2.62,1.27*d,0],[2.62,1.27*d,0],.091,sky,0,'长')
    const h=a.rod([2.62*d,-1.27,0],[2.62*d,1.27,0],.091,gold,1,'宽')
    a.move(m,2,[-1.27,.56*d]);a.move(h,2,[2.62,.56*d])
    a.animate(2,t=>h.rotation.z=pi/2*t)
  }
  a.label('p',[-1.27,1.83],0,.56);a.label('q',[3.24,0],1,.56)
  result(a,'p + q + p + q = 2(p + q)')
}
function sides(a:Stage,x:number,fixedArea:boolean){
  const y=fixedArea?12/x:7-x,k=.65
  for(const d of [-1,1]){
    const u=d*x*k/2,v=d*y*k/2
    segment(a,-x*k/2,x*k/2,v,0,sky,'长为 '+x)
    a.rod([u,-y*k/2,0],[u,y*k/2,0],.087,gold,1,'宽为 '+y)
  }
  a.label('x = '+x,[0,y*k/2+.44],0,.46)
  a.label('y = '+y,[x*k/2+.93,0],1,.46)
  if(fixedArea){
    for(const i of range(x))for(const j of range(Math.ceil(y))){
      const h=Math.min(1,y-j)
      const tile=a.box((i+.5-x/2)*k,(j+h/2-y/2)*k,-.21,k-.02,k*h-.02,.11,green,2,'面积单位')
      a.animate(2,t=>tile.scale.setScalar(t))
    }
  }else for(const d of [-1,1])a.ball(x*k/2*d,y*k/2*d,.24,.17,green,2,'把周长分成两段相等的长加宽')
  result(a,fixedArea?'xy = 12    y = 12/x = '+y:'2(x+y) = 14    y = 7 − x = '+y)
}
function compare(a:Stage){
  for(const [i,n] of [1,3].entries()){
    for(const j of range(n*n)){
      const x=(i?1.87:-2.33)+(j%n-(n-1)/2)*.89
      const y=1.11+(.5*(n-1)-Math.floor(j/n))*.89
      const tile=a.box(x,y,0,.82,.82,.27,i?red:sky,0,'平方单位')
      if(j===0)a.move(tile,1,[0,1.11])
      if(j===0)a.animate(1,t=>tile.scale.setScalar(1-t))
    }
  }
  for(const i of range(4))a.move(a.box(-2.33,-.66,0,.68,.68,.19,green,2,'差的平方'),2,[-2.67+i%2*.71,-.39-.71*Math.floor(i/2)])
  a.label('−8',[1.87,-.74],1,.53)
  a.label('4',[-1.47,-.81],2,.53)
  result(a,'(−1)² − (−3)² ≠ [−1 − (−3)]²')
}
function seats(a:Stage,n:number){
  for(let i=0;i<n;i++){
    const y=1.98-i*.58
    const row=i===0?0:i===n-1?2:1
    for(const j of range(i+4)){
      const g=a.group((j-(i+3)/2)*.64,y,i*.05,row,'第'+(i+1)+'排，第'+(j+1)+'座')
      const c=j<4?blue:gold
      g.add(a.box(0,0,0,.51,.33,.12,c),a.box(0,-.18,.19,.51,.09,.41,c))
      a.animate(row,t=>g.rotation.x=t*.44)
    }
    a.label(''+(4+i),[3.91,y],row,.42)
  }
  result(a,'4 + ('+n+' − 1) = '+(n+3)+' 个座位')
}
function cut(a:Stage,n:number){
  const w=.57
  for(const i of range(6))for(const j of range(6)){
    const hole=i>=2&&i<4&&j<n
    const x=(i-2.5)*w-.76,y=1.71-j*w
    const part=a.box(x,y,0,w-.018,w-.018,.37,hole?gold:blue,0,'一平方厘米')
    if(hole)a.move(part,1,[x+3.79,y],.42)
  }
  a.rod([2.45,2.21,0],[3.61,2.21,0],.045,gold,1,'宽二厘米')
  a.label('2',[3.03,2.53],1,.42)
  a.rod([3.88,1.99,0],[3.88,1.99-n*w,0],.045,green,2,'长 '+n+' 厘米')
  result(a,'6² − 2 × '+n+' = '+(36-2*n)+' cm²')
}
function stones(a:Stage,n:number){
  const k=3.74/(n-1)
  for(const i of range(n))for(const j of range(n)){
    if(i*j!==0 && i!==n-1 && j!==n-1)continue
    const corner=i%(n-1)===0&&j%(n-1)===0
    const s=corner?2:j===0||j===n-1?0:1
    const x=(i-(n-1)/2)*k,y=(j-(n-1)/2)*k+.39
    const t=a.drum(x,y,0,.32*k,.18,[cream,sky,gold][s],s,corner?'角只计一次':'边上的棋子')
    a.animate(s,u=>t.rotation.x=u*pi/2)
  }
  result(a,'4 × ('+n+' − 2) + 4 = '+(4*n-4))
}
function fruit(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,.29,s,'山楂')
  g.add(a.ball(0,0,0,.287,red),a.ball(-.1,.1,.23,.054,cream),a.drum(.11,.19,0,.05,.21,wood))
  return g
}
function sticks(a:Stage,n:number,left:number){
  const count=left?4:5
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.12-(left?.62:0)
    a.drum(x,.24,0,.038,3.93,wood,0,'第'+(i+1)+'串')
    for(const j of range(count)){
      const f=fruit(a,x,(count-1-j)*.63-1.19,1)
      a.move(f,1,[x,1.84-j*.62])
      if(i===n-1)a.ring(x,1.84-j*.62,.41,.33,gold,2,'每串的个数',.027)
    }
  }
  for(const i of range(left))fruit(a,3.61,.49-i*.71,0)
  result(a,left?'('+ (n*count+left)+' − '+left+') ÷ '+n+' = '+count:'5 × '+n+' = '+5*n)
}
function split(a:Stage,n:number){
  const m=12/n
  for(const i of range(12)){
    const x=(i%6-2.5)*.76
    const f=fruit(a,x,1.03-.78*Math.floor(i/6),0)
    const u=(i%n-(n-1)/2)*1.51
    a.move(f,1,[u,1.89-Math.floor(i/n)*.57])
  }
  for(const i of range(n))a.drum((i-(n-1)/2)*1.51,.16,0,.04,4.19,wood,2,'平均分成'+n+'串')
  result(a,'12 ÷ '+n+' = '+m+'    每串 '+m+' 个')
}
export const reviewExpressions:[string,Entry[]][]=[
  ['第八章',[
    ['一半与另一个数的和怎样平方','一半 把长为甲的线段均分，留下其中一半。','求和 接上长为乙的一段。现在整条边长等于甲的一半加乙。','平方 用整段作正方形的边，面积表示这个和的平方。要给和加括号。',sumSquare],
    adjust('买书找零 · 总额减去总价',['本数',1,4,3],['付款','买书','找零'],n=>({
      steps:['拿十枚一元硬币去买书。','每本两元，买'+n+'本，花去'+2*n+'元。','从十元里减去总价，应找回'+(10-2*n)+'元。'],
      demo:a=>change(a,n)
    })),
    adjust('从最低气温和温差反推最高气温',['最低气温',-8,-1,-4],['最低','温差','最高'],n=>({
      steps:['当天最低气温为零下'+(-n)+'摄氏度。','全天温差九摄氏度，从最低点往右移九格。','最低气温加温差，得到最高气温'+(n+9)+'摄氏度。'],
      demo:a=>thermometer(a,n)
    })),
    adjust('先打八折再减十元',['原价（十元）',4,10,8],['原价','打折','再减'],n=>({
      steps:['把原价'+10*n+'元平均分成十份。','打八折取其中的八份，是'+8*n+'元。','再减十元，最后付'+(8*n-10)+'元。试试先减十元再打折是否一样。'],
      demo:a=>discount(a,n)
    })),
    ['两人每天平均跑步路程相差多少','累计 四天里，两名同学分别跑了十二和十六千米。','平均 每个人都把里程平分到四天，平均每天分别是三和四千米。','相差 也可以把总里程的差除以天数，平均每天相差一千米。',running],
    ['从长方形的周长读懂两倍的和','对边 先找两条相等的长。','补边 再补两条相等的宽。','分组 把四条边重新摆成两排，每排一长一宽，周长就是长与宽的和的两倍。',boundary],
    adjust('绳长不变 · 宽怎样随长变化',['横边（米）',2,6,4],['两条横边','两条竖边','关系'],n=>({
      steps:['用十四米长的绳子围长方形，横边长'+n+'米。','两条竖边平分余下的绳子。','横边与竖边合起来是七米，所以竖边长'+(7-n)+'米。两边长度都必须大于零。'],
      demo:a=>sides(a,n,false)
    })),
    adjust('面积不变 · 用除法表示另一边',['横边（米）',2,6,3],['横边','另一边','检验'],n=>({
      steps:['长方形面积始终是十二平方米，横边长'+n+'米。','用十二除以横边长，算得另一边长'+12/n+'米。','检查两边的乘积始终是十二。横边越长，另一边就越短。'],
      demo:a=>sides(a,n,true)
    })),
    ['代入负数比较平方差与差的平方','平方 取负一和负三，平方后分别是一和九。','相减 一减九，消去一对后剩八个红格，结果是负八。','先求差 负一减负三得二，二的平方为四。运算顺序改变，结果也变了。',compare],
    adjust('礼堂每排多一座 · 第几排增加几次',['排数',3,7,6],['第一排','逐排增加','第几排'],n=>({
      steps:['第一排有四个蓝色座位。','每往后一排就多一个黄色座位。','到第'+n+'排只增加了'+(n-1)+'次，这一排有'+(n+3)+'个座位。'],
      demo:a=>seats(a,n)
    })),
    adjust('自编图形 · 从正方形取走长方形',['取走的长度',1,5,3],['原图','移出','剩余'],n=>({
      steps:['边长六厘米的正方形面积是三十六平方厘米。','移走宽二厘米、长'+n+'厘米的矩形。','剩余部分面积是三十六减去二乘'+n+'，等于'+(36-2*n)+'平方厘米。'],
      demo:a=>cut(a,n)
    })),
    adjust('棋子摆方框 · 怎样避免重复数四角',['每边棋子数',4,9,6],['上下','左右','四角'],n=>({
      steps:['先摆上边和下边，暂时空出每边的两个角。','左右两边也先不摆角，每边中间都是'+(n-2)+'枚。','最后补上四个角，总共需要'+(4*n-4)+'枚棋子。'],
      demo:a=>stones(a,n)
    })),
    adjust('穿山楂 · 总数与串数成正比例',['串数',1,6,4],['竹签','每串','比值'],n=>({
      steps:['准备'+n+'根签子。','每串穿五个山楂，一共穿了'+5*n+'个。','改变串数，总数与串数的比值总是五，两个量成正比例。'],
      demo:a=>sticks(a,n,0)
    })),
    adjust('平均穿串 · 总数固定时每串有几个',['串数',2,4,3],['总数','分组','检验'],n=>({
      steps:['一共十二个山楂，要全部穿完。','平均分成'+n+'串。','每串'+12/n+'个。每串个数乘串数，应当还原为十二。'],
      demo:a=>split(a,n)
    })),
    adjust('穿山楂有剩余 · 先扣掉哪一部分',['串数',3,6,5],['剩余','已用','平均'],n=>({
      steps:['一共有'+(4*n+2)+'个山楂，右边两个没有穿。','先减掉剩下的两个，穿上去的有'+4*n+'个。','再除以'+n+'串，每串正好四个。做除法前要给差加括号。'],
      demo:a=>sticks(a,n,2)
    })),
  ]],
]
