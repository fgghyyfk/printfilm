import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,cream,red,blue,wood,range,pi } from './stage.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'

function point(a:Stage,name:string,x:number,y:number,s=0){
  a.ball(x,y,.13,.131,gold,s,name)
  a.label(name,[x,y+.41,.16],s,.46)
}
function extend(a:Stage,type:number){
  const baseline=a.group(0,.13,0,0,'经过两点的线')
  baseline.add(a.rod([-1.63,0,0],[1.63,0,0],.067,cream))
  a.animate(0,t=>baseline.rotation.z=.67*(1-t))
  point(a,'A',-1.63,.13)
  point(a,'B',1.63,.13,1)
  if(type>0)segment(a,1.63,4.12,.13,1,sky,'向右延伸')
  if(type===2)segment(a,-1.63,-4.12,.13,2,green,'向左延伸')
  else if(type===1)a.move(a.ball(-1.63,.13,.26,.14,red,2,'沿射线的点'),2,[4.08,.13])
  else segment(a,-1.63,1.63,-.84,2,gold,'有限的长度')
  result(a,['线段 AB = 线段 BA','射线 AB ≠ 射线 BA','直线 AB 与直线 BA 重合'][type])
}
function unique(a:Stage){
  point(a,'A',-1.72,.19)
  for(const [i,theta] of [-.43,0,.43].entries()){
    const g=a.group(-1.72,.19,0,0,'过一点的直线')
    g.add(a.rod([-2.34,0,0],[5.57,0,0],.038,i===1?gold:sky))
    a.animate(0,t=>g.rotation.z=theta*t)
    if(i!==1)a.animate(2,t=>g.scale.setScalar(1-t))
  }
  point(a,'B',2.47,.19,1)
  result(a,'两点确定一条直线')
}
function cross(a:Stage){
  a.rod([-3.71,-1.36,0],[3.71,2.16,0],.064,sky,0,'直线 l')
  a.rod([-3.71,2.16,0],[3.71,-1.36,0],.064,green,1,'直线 m')
  point(a,'O',0,.4,2)
  a.ring(0,.4,.14,.46,gold,2,'唯一公共点')
  result(a,'直线 l 和 m 相交于点 O')
}
function incidence(a:Stage){
  a.rod([-3.84,.09,0],[3.84,.09,0],.055,sky,0,'直线 l')
  point(a,'A',-2.04,.09)
  point(a,'B',1.99,1.64,1)
  a.move(a.ring(1.99,.09,0,.37,green,2,'直线外的点'),2,[1.99,1.64])
  result(a,'A 在 l 上      B 在 l 外')
}
function opposite(a:Stage){
  point(a,'O',-.41,.29);point(a,'P',-2.55,.29,1);point(a,'Q',2.61,.29,2)
  segment(a,-.41,-4.31,.29,1,sky,'射线 OP')
  segment(a,-.41,4.31,.29,2,green,'射线 OQ')
  result(a,'同端点    共线    方向相反')
}
function compare(a:Stage,n:number){
  segment(a,-3.42,1.08,1.49,0,green,'五厘米')
  const second=a.box(3.43-.45*n,-.69,0,n*.9,.17,.22,sky,0,'比较段')
  a.move(second,1,[-3.42+.45*n,1.07])
  a.rod([-3.42,.15,0],[-3.42,1.91,0],.027,cream,1,'左端对齐')
  a.rod([1.08,.15,0],[1.08,1.91,0],.027,gold,2,'比较右端')
  result(a,'5 cm '+(n<5?'>':n>5?'<':'=')+' '+n+' cm')
}
function measure(a:Stage){
  const ruler=a.group(0,-.69,0,1,'厘米尺')
  ruler.add(a.box(0,0,0,8.29,.96,.31,wood))
  for(const i of range(41)){
    ruler.add(a.box(.19*(i-20),.33,.17,.029,i%5?.16:.36,.036,cream))
    if(i%5===0)ruler.add(a.label(String(i/5),[.19*(i-20),-.14,.24],0,.36))
  }
  segment(a,-1.9,2.85,.47,0,sky,'被测线段')
  for(const x of [-1.9,2.85])a.rod([x,.41,.18],[x,-.31,.18],.033,gold,2,'端点读数')
  result(a,'7 − 2 = 5 cm')
}
function shortest(a:Stage){
  const pts=[[-3.61,-.41,0],[-1.26,1.98,0],[1.46,1.98,0],[3.61,-.41,0]]
  point(a,'A',-3.61,-.41);point(a,'B',3.61,-.41)
  for(const i of [1,2,3])a.rod(pts[i-1],pts[i],.063,sky,0,'绕行')
  const dot=a.ball(...pts[0] as [number,number,number],.17,gold,0,'沿折线')
  a.animate(0,t=>{
    const i=Math.min(2,Math.floor(3*t))
    dot.position.fromArray(pts[i]).lerp(new a.T.Vector3().fromArray(pts[i+1]),3*t-i)
  })
  segment(a,-3.61,3.61,-.41,1,green,'线段 AB')
  a.move(a.ball(-3.61,-.41,.19,.18,red,2,'沿线段'),2,[3.61,-.41])
  result(a,'两点之间，线段最短')
}
function compass(a:Stage){
  segment(a,-3.41,-.41,1.71,0,sky,'已知长度')
  const g=a.group(-3.41,1.71,0,1,'圆规')
  for(const d of [0,3])g.add(a.rod([d,0,.24],[1.5,1.46,.19],.066,cream))
  g.add(a.ball(1.5,1.46,.19,.14,gold))
  a.move(g,1,[-1.51,-.73])
  a.rod([-2.33,-.73,0],[3.79,-.73,0],.042,cream,1,'射线')
  a.animate(2,t=>g.rotation.z=.21*Math.sin(pi*2*t))
  const sweep=a.solid(new a.T.TorusGeometry(3,.026,8,22,.42),sky,[-1.51,-.73,0],2,'以三为半径画弧')
  sweep.rotation.z=-.21
  segment(a,-1.51,1.49,-.73,2,gold,'复制长度')
  point(a,'A',-1.51,-.73,1);point(a,'B',1.49,-.73,2)
  result(a,'AB = a')
}
function add(a:Stage,diff:boolean){
  point(a,'A',-3.41,.43)
  segment(a,-3.41,.41,.43,0,sky,'a')
  point(a,'B',.41,.43,1)
  const end=diff?-1.96:2.78
  segment(a,.41,end,diff?.06:.43,1,green,'b')
  point(a,'C',end,.43,2)
  segment(a,-3.41,end,-.81,2,gold,'AC')
  result(a,diff?'AC = AB − CB = a − b':'AC = AB + BC = a + b')
}
function twice(a:Stage){
  segment(a,-3.63,-.41,1.43,0,green,'第一段 a')
  segment(a,-.41,2.81,1.43,1,sky,'第二段 a')
  segment(a,2.81,1.26,.68,2,red,'退回 b')
  segment(a,-3.63,1.26,-.47,2,gold,'剩余长度')
  for(const x of [-3.63,1.26,2.81])a.rod([x,-.69,0],[x,1.77,0],.026,cream,2,'端点对齐')
  result(a,'2a − b')
}
function half(a:Stage){
  a.box(-1.71,.34,0,3.41,1.57,.051,blue,0,'左半张')
  const right=a.group(0,.34,.09,0,'折叠右半张')
  right.add(a.box(1.71,0,0,3.41,1.57,.052,sky),a.ball(3.41,0,.17,.16,gold))
  a.rod([-3.41,.34,.13],[0,.34,.13],.046,cream)
  right.add(a.rod([0,0,.11],[3.41,0,.11],.046,cream))
  a.animate(1,t=>right.rotation.y=-pi*t)
  a.animate(2,t=>right.rotation.y+=pi*t)
  a.rod([0,-.93,.31],[0,1.79,.31],.053,gold,2,'折痕')
  point(a,'M',0,.34,2);point(a,'A',-3.41,.34)
  a.label('B',[3.41,.75,.41],2,.46)
  result(a,'AM = MB = AB / 2')
}
function divide(n:number):LessonScene{
  return a=>{
    const x=(i:number)=>-3.71+7.42*i/n
    segment(a,x(0),x(n),1.39,0,cream,'全长')
    for(const i of range(n)){
      const g=a.box((x(i)+x(i+1))/2,1.39,0,7.42/n-.06,.29,.37,i%2?sky:green,1,'一份')
      a.move(g,1,[g.position.x,-.41])
      if(i)a.ball(x(i),1.39,.14,.131,gold,2,'等分点')
    }
    result(a,n+' 等份     '+(n-1)+' 个内分点')
  }
}
function units(a:Stage){
  a.box(0,.34,0,7.52,.34,.56,sky,0,'一米')
  for(const i of range(10)){
    const x=(i-4.5)*.75
    a.move(a.box(x,.34,.11,.72,.38,.51,green,1,'一分米'),1,[x,1.38])
    for(const j of range(10))a.box(x+(j-4.5)*.0749,-.76,.07,.057,.47,.26,i%2?gold:cream,2,'一厘米')
  }
  result(a,'1 m = 10 dm = 100 cm')
}
export const segmentsSix:[string,Entry[]][]=[
  ['第十章',[
    ['线段可以用两个端点命名','确定两端 找出两个不同的端点。','命名 按两个端点的名称来读这条线段。','反过来读 交换两个端点的顺序，表示的还是同一条线段。',a=>extend(a,0)],
    ['射线的名字要先读端点','端点 从左边这一点出发。','延长 经过右边的点，沿这个方向无限延伸。','顺序 名字的第一个字母表示端点。调换字母后，端点和方向都变了。',a=>extend(a,1)],
    ['直线向两边无限延伸','选点 先在线上标出两点。','一侧 沿一个方向可以一直延长。','两侧 另一边也能无限延长。直线没有端点，图上只画出一部分。',a=>extend(a,2)],
    ['两点确定一条直线','过一点 绕一个点转动，可以画出许多不同的直线。','第二点 再指定一个不同的点，看哪些线同时通过它。','唯一 经过这两个不同的点有且只有一条直线。',unique],
    ['怎样表示点和直线的位置关系','点在线上 先找与直线重合的标记点。','点在线外 第二点不在这条直线上。','反向描述 也可以说直线经过第一点，不经过第二点。',incidence],
    ['两条直线的交点','第一条 看蓝色直线经过哪里。','第二条 绿色直线与它相交。','交点 两条直线有一个公共点，叫作这两条直线的交点。',cross],
    ['同一直线上的两条相反射线','共同端点 中间一点是共同端点。','左边 从端点经过左边的点引一条射线。','右边 再向相反方向引一条射线。两条射线合起来是一条直线。',opposite],
    adjust('重叠法比较线段长短',['第二条长度（厘米）',2,8,4],['参照','对齐','比较'],n=>({
      steps:['绿色线段长五厘米。','蓝色线段长'+n+'厘米，把两条线段的左端对齐并朝向同一侧。',n===5?'右端对齐，两条线段一样长。':n<5?'蓝色右端在金线左边，所以蓝色较短。':'蓝色右端越过金线，所以蓝色较长。'],
      demo:a=>compare(a,n)
    })),
    ['尺子的零刻度坏了怎么量','线段 先固定被测线段。','读数 把两端对准尺上的刻度，左端读二，右端读七。','求差 右端读数减去左端读数，实际长度是五厘米。',measure],
    ['两点间的距离与最短路线','绕行 黄色小球沿折线经过两个转弯。','直达 用线段连接同样的两个端点。','距离 两点之间线段最短。这条线段的长度叫作两点间的距离。',shortest],
    ['用圆规截取一条等长线段','已知 以蓝色线段的长度为准。','保持开度 让圆规两脚对准两端，不改变开度，移到射线的端点。','截取 画弧与射线相交，端点到交点的长度与原来相等。',compass],
    ['作两条线段的和','第一段 先截取蓝色长度。','顺接 从右端朝原方向接上绿色长度。','和 从起点到最后一点的长度等于两段长度之和。',a=>add(a,false)],
    ['作两条线段的差','较长线段 先截取较长的蓝色长度。','反向 从右端往回截取较短的一段。','差 起点到新端点之间的长度就是两段之差。',a=>add(a,true)],
    ['两倍线段减去另一条线段','第一步 先截取第一种长度。','第二步 同方向再截一次，得到原来的两倍。','第三步 从末端反向量回红段，金色这段就是所求的差。',twice],
    ['对折找线段中点','两端 把线段画在一张纸上。','对折 让右端和左端重合。','折痕 展开后，折痕与线段的交点把它分为相等的两段，这一点就是中点。',half],
    ['三等分点有几个','全长 把线段看成一个整体。','等分 分成三段，每段都是全长的三分之一。','计数 只看内部相邻两段的分界点，共两个。',divide(3)],
    ['四等分点与中点','目标 想把线段分为四个相等的部分。','长度 每段长是总长的四分之一。','位置 内部有三个分界点，居中的一个也是原线段的中点。',divide(4)],
    ['阅读 · 长度单位逐级换算','米 蓝条表示一米。','分米 等分成十段，每段长一分米。','厘米 再把每段均分为十份，一米里总共有一百个一厘米。',units],
  ]],
]
