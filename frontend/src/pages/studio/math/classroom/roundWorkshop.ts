import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,red,green,cream,navy,wood,blue,range,pi } from './stage.ts'

export const round2=(x:number)=>Number(x.toFixed(2))
export function disc(a:Stage,x:number,y:number,r:number,s:number,c:number,note:string,start=0,angle=2*pi,inner=0){
  const face=new a.T.Shape()
  face.absarc(0,0,r,start,start+angle,false)
  if(inner)face.absarc(0,0,inner,start+angle,start,true)
  else if(angle<2*pi)face.lineTo(0,0)
  face.closePath()
  return a.solid(new a.T.ExtrudeGeometry(face,{depth:.122,bevelEnabled:false,curveSegments:48}),c,[x,y,0],s,note)
}
function arc(a:Stage,x:number,y:number,r:number,start:number,span:number,s:number,c:number,note:string){
  const point=(t:number)=>[x+r*Math.cos(start+span*t),y+r*Math.sin(start+span*t),.229]
  a.path(range(65).map(j=>point(j/64)),c,s,.049,note)
  const tip=a.ball(x,y,.229,.107,c,s,note)
  a.animate(s,t=>tip.position.fromArray(point(t)))
}
function draw(a:Stage,d:number,mode:number){
  const r=.256*d
  const x=mode===2?1.631:0,y=.294
  a.ball(x,y,.271,.104,red,0,'固定点')
  if(!mode)segment(a,x-r,x+r,y,0,cream,'题目给的是直径')
  if(mode===2)a.ring(-1.631,y,0,r,blue,0,'原来的圆')
  const bar=a.rod([x,y,.264],[x+r,y,.264],.043,gold,1,mode?'绳长不变':'取直径的一半')
  const pencil=a.drum(x+r,y,.438,.097,.921,wood,1,'笔尖')
  pencil.rotation.x=pi/2
  a.animate(2,t=>{
    const q=t*2*pi
    bar.position.set(x+.5*r*Math.cos(q),y+.5*r*Math.sin(q),.264)
    bar.rotation.set(0,0,q-pi/2)
    pencil.position.set(x+r*Math.cos(q),y+r*Math.sin(q),.438)
  })
  arc(a,x,y,r,0,2*pi,2,green,'定长绕一周')
  result(a,mode===2?'圆心移动，半径不变':'直径 '+d+' 厘米，半径 '+d/2+' 厘米')
}
function recognize(a:Stage,type:number){
  for(const i of range(3)){
    const x=(i-1)*2.78,y=.491,r=1.17
    a.ring(x,y,.038,r,sky,0,'圆周')
    a.ball(x,y,.207,.09,cream,0,'圆心')
    if(type===0){
      const ends=[[-.711,.711],[-r,r],[-r,.574]][i]
      a.rod([x+ends[0],y,.195],[x+ends[1],y,.195],.049,gold,1,i===1?'答对了 · 过圆心且两端都在圆上':i?'有一端在圆里面':'两端都在圆内')
      for(const u of ends)a.ball(x+u,y,.197,.079,i===1?green:red,2,'查端点')
    }else if(type===1){
      const v=[y+.471,y-r,y][i]
      for(const d of [-1,1])a.rod([x,v,.221],[x+d*.866*r,y+r*.5,.221],.048,gold,1,i===2?'答对了 · 顶点就在圆心':'再找找顶点')
      a.ring(x,v,.242,.177,i===2?green:red,2,'角的顶点')
    }else{
      const b=disc(a,x,y,r,1,gold,i===0?'答对了 · 两条半径围出的部分':'还要检查直边',0,pi*.66,i===1?.51:0)
      if(i===2)b.position.x+=.426
      a.ring(x,y,.254,.173,i===0?green:red,2,'两条直边要在圆心相接')
    }
  }
  result(a,['直径必须过圆心，两端在圆上','角的顶点必须和圆心重合','两条半径和它们所对的弧'][type])
}
function chord(a:Stage,n:number){
  const angle=n*pi/180,r=1.768,y=.36
  a.ring(0,y,0,r,sky,0,'同一圆')
  const p=[r,y,.16],q=[r*Math.cos(angle),y+r*Math.sin(angle),.16]
  a.rod(p,q,.047,cream,0,'连接两点的直线段')
  arc(a,0,y,r,0,angle,1,gold,'一条弧')
  arc(a,0,y,r,angle,2*pi-angle,2,green,'另一条弧')
  result(a,n===180?'直径分出两条等长的半圆弧':'相同的端点，两条不同的弧')
}
function sectorFold(a:Stage,n:number){
  const angle=n*pi/360
  const left=disc(a,0,-.591,2.513,0,sky,'左半边',pi/2,angle)
  const right=disc(a,0,-.591,2.513,0,gold,'右半边',pi/2-angle,angle)
  a.rod([0,-.971,.17],[0,2.137,.17],.034,cream,1,'角平分线所在的直线')
  a.animate(2,t=>{right.rotation.y=-pi*t;right.position.z=.334*t})
  left.position.z=-.036
  result(a,n+'° ÷ 2 = '+n/2+'°')
}
function protractor(a:Stage,n:number){
  a.ring(0,.29,0,1.806,sky,0,'量角器中心对准圆心')
  a.ball(0,.29,.211,.086,cream,0,'圆心')
  segment(a,0,1.806,.29,0,cream,'起始半径')
  for(let i=0;i<=180;i+=10){
    const q=i*pi/180,x=Math.cos(q),y=Math.sin(q)
    a.rod([1.686*x,.29+1.686*y,.233],[1.808*x,.29+1.808*y,.233],.022,cream,1,i+'度')
    if(!(i%30))a.label(i+'°',[2.16*x,.29+2.16*y],1,.243)
  }
  const q=n*pi/180
  const ray=a.rod([0,.29,.258],[1.804,.29,.258],.044,gold,1,'量出第二条半径')
  a.animate(1,t=>{
    ray.rotation.set(0,0,t*q-pi/2)
    ray.position.set(.902*Math.cos(t*q),.29+.902*Math.sin(t*q),.258)
  })
  disc(a,0,.29,1.764,2,green,'两条半径之间',0,q)
  result(a,'圆心角 '+n+'°，占全圆 '+n+'/360')
}
function clock(a:Stage,n:number){
  const r=1.846,angle=2*pi*n/60
  a.ring(0,.292,0,r,cream,0,'钟面')
  for(const j of range(12)){
    const x=Math.sin(pi*j/6),y=Math.cos(pi*j/6)
    a.ball(1.663*x,.292+1.663*y,0,.064,gold,0,'每格五分钟')
    if(!(j%3))a.label(String(j||12),[1.368*x,.292+1.368*y],0,.284)
  }
  const hand=a.rod([0,.292,.348],[0,2.138,.348],.052,red,1,'分针')
  a.animate(1,t=>{hand.rotation.z=-angle*t;hand.position.set(.923*Math.sin(t*angle),.292+.923*Math.cos(t*angle),.348)})
  arc(a,0,.292,r,pi/2,-angle,2,gold,'针尖的路径')
  result(a,n+' 分钟，约 '+round2(2*3.14*10*n/60)+' 厘米')
}
function wheel(a:Stage,n:number,mode:number){
  const r=.924,y=.394
  const g=a.group(-2.914,y,0,0,'车轮')
  g.add(a.ring(0,0,0,r,cream,0,'外缘',.117),a.ball(0,0,0,.192,red),a.ball(0,-r,.212,.162,gold))
  for(const i of range(8))g.add(a.rod([0,0,.016],[r*Math.cos(pi*i/4),r*Math.sin(pi*i/4),.016],.036,sky))
  const d=2*pi*r
  segment(a,-3.983,3.989,-.738,0,wood,'路面')
  a.animate(1,t=>{g.rotation.z=-d*t/r;g.position.x=-2.914+d*t})
  segment(a,-2.914,-2.914+d,-1.122,2,gold,'一圈的距离')
  if(mode===2)a.ring(2.88,-.524,.261,.261,green,2,'反查起点与终点')
  if(mode===1)for(let i=0;i<3;i++)a.box(-2.914+(2*i+1)*r,-1.505,0,2*r-.049,.192,.204,green,2,'一条直径')
  else for(const j of range(n))a.ball(-2.914+j*.572,-1.537,0,.124,green,2,'一圈')
  result(a,mode===1?'圆周长比三条直径还长':mode===2?'18.84 ÷ 1.884 = 10 圈':'1.884 × '+n+' = '+round2(1.884*n)+' 米')
}
function wire(a:Stage,n:number){
  const r=.64+.047*n
  a.ring(0,.52,0,r,sky,0,'罐口')
  const sample=(f:number)=>[r*Math.sin(2*pi*f),.52-r*Math.cos(2*pi*f),.2]
  for(let i=0;i<64;i++){
    const s=i/64,e=(i+1)/64
    const link=a.rod(sample(s),sample(e),.042,gold,1,'围一圈的绳子')
    a.animate(2,t=>{
      const sweep=2*pi*(1-t)
      const angle=sweep*((s+e)/2-.5)
      const x=(sweep<.00001?2*pi*r*((s+e)/2-.5):2*pi*r*Math.sin(angle)/sweep)
      const y=.52+r*(1-t)-(sweep<.00001?0:2*pi*r*(1-Math.cos(angle))/sweep)
      link.rotation.set(0,0,-angle-pi/2)
      link.position.set(x,y,.2)
    })
  }
  for(const d of [-1,1])a.ball(d*pi*r,.52,.256,.127,red,2,'绳端')
  a.label('直径 '+n+' 厘米',[0,-1.166],0,.387)
  result(a,'绳长约 '+round2(n*3.14)+' 厘米')
}
function half(a:Stage,n:number,outline:boolean){
  const r=.359*n
  disc(a,0,-.665,r,0,blue,'半圆',0,pi)
  arc(a,0,-.665,r,0,pi,1,gold,'圆周长的一半')
  if(outline)segment(a,-r,r,-.665,2,green,'还要加直径').position.z=.28
  else for(const d of [-1,1])a.ring(d*r,-.665,.285,.154,red,2,'弧的端点')
  result(a,outline?'半圆周长 ≈ '+round2(5.14*n)+' 厘米':'半圆弧长 ≈ '+round2(3.14*n)+' 厘米')
}
function gridEstimate(a:Stage,n:number){
  const k=1.844/n
  let full=0,possible=0
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    const x=i+.5,y=j+.5
    const inner=Math.hypot(Math.abs(x)+.5,Math.abs(y)+.5)<=n
    const outer=Math.hypot(Math.abs(x)-.5,Math.abs(y)-.5)<n
    if(inner)full++
    if(outer)possible++
    a.box(x*k,y*k+.29,-.18,.93*k,.93*k,.139,navy,0,'一平方厘米')
    if(outer)a.box(x*k,y*k+.29,.033,.906*k,.906*k,.132,inner?green:gold,inner?1:2,inner?'整格':'边界格')
  }
  a.ring(0,.29,.269,n*k,cream,0,'圆的边界',.028)
  result(a,full+' < 圆面积 < '+possible+' 平方厘米')
}
function turbine(a:Stage,n:number){
  const r=n*.01158
  a.box(0,-1.774,0,5.932,.182,.734,blue,0,'海面')
  a.drum(0,-.659,0,.081,2.2,cream,0,'塔架')
  const g=a.group(0,.426,.325,0,'三片叶片共用一个轮毂')
  for(const j of range(3)){
    const q=j*2*pi/3
    g.add(a.rod([0,0,0],[r*Math.cos(q),r*Math.sin(q),0],.074,cream))
  }
  g.add(a.ball(0,0,.08,.172,red))
  a.animate(1,t=>{g.rotation.z=2*pi*t})
  arc(a,0,.426,r,0,2*pi,1,gold,'叶尖扫过的边界')
  disc(a,0,.426,r,2,green,'扫风面积')
  result(a,'3.14 × '+n+'² = '+round2(3.14*n*n)+' 平方米')
}
// 先以百分之一平方厘米为单位计算，避免 8.635 的二进制误差导致舍入到 8.63。
const ringArea=(n:number,quarter:boolean)=>Math.round(314*(36-n*n)/(quarter?4:1))/100
function annulus(a:Stage,n:number,part:boolean){
  const radius=1.874,r=n*radius/6,turn=part?pi/2:2*pi
  disc(a,0,.29,radius,0,green,'保留的部分',0,turn,r)
  const hole=disc(a,0,.29,r,0,sky,'挖去的部分',0,turn)
  a.move(hole,1,[-2.829,.389,.22],.783)
  arc(a,0,.29,r,0,turn,2,gold,'内边界')
  arc(a,0,.29,radius,0,turn,2,cream,'外边界')
  result(a,'3.14 × (36 − '+n*n+')'+(part?' ÷ 4':'')+' ≈ '+ringArea(n,part)+' 平方厘米')
}
function inset(a:Stage,n:number,inside:boolean){
  const r=n*.386
  a.box(0,.23,inside?-.254:.267,inside?2*r:r*Math.SQRT2,inside?2*r:r*Math.SQRT2,.189,sky,inside?0:1,'正方形').rotation.z=inside?0:pi/4
  disc(a,0,.23,r,inside?1:0,green,'圆')
  for(const q of [0,pi/2]){
    const bar=a.box(0,.23,.491,r*2,.041,.061,gold,2,inside?'直径等于边长':'对角线等于直径')
    bar.rotation.z=q
  }
  result(a,inside?'圆面积是外方的 π/4':'内方面积是圆的 2/π')
}
function recombine(a:Stage,move:boolean){
  const base=disc(a,-1.673,.39,1.484,0,green,'下半圆',pi,pi)
  const other=disc(a,move?1.68:-1.673,.39,.742*2,0,gold,'另一个半圆',move?0:pi,pi)
  if(move)a.move(other,1,[-1.673,.39,.124],.64)
  else{
    base.position.z=-.19
    other.position.y=.91
    a.move(other,1,[-1.673,.39,.145])
    a.animate(1,t=>{other.rotation.z=pi*t})
  }
  a.ring(-1.673,.39,.32,1.484,cream,2,'完整的圆')
  result(a,move?'平移前后总面积相等':'围绕直径中点转半圈')
}
function flower(a:Stage,n:number,wind:boolean){
  const r=1.847
  a.ring(0,.281,0,r,sky,0,'外接圆')
  for(const j of range(n)){
    const q=j*2*pi/n,x=.5*r*Math.cos(q),y=.281+.5*r*Math.sin(q)
    const s=j===0?1:2
    if(wind)arc(a,x,y,r/2,q,pi,s,j%2?green:gold,'以半径为直径')
    else{
      const o=a.ring(x,y,.166,r/2,j%2?green:gold,s,'圆心在半径中点')
      a.animate(s,t=>{o.scale.setScalar(t)})
    }
  }
  result(a,wind?n+' 条半圆弧':'相邻圆心方向相差 '+round2(360/n)+'°')
}
export const roundWorkshop:Entry[]=[
  adjust('已知直径 · 圆规两脚应张开多少',['直径厘米数',3,8,6],['找中点','调开口','作图'],n=>({
    steps:['已知直径'+n+'厘米，中点就是圆心。','圆规开口应为半径，也就是'+n/2+'厘米。','针脚不动，笔尖旋转一周。'],demo:a=>draw(a,n,0)
  })),
  ['用一根绳子画圆 · 什么要保持不变','固定 红点是固定的一端。','拉直 绳子保持三点五厘米长。','绕行 笔尖始终离固定点一样远，轨迹是圆。',a=>draw(a,7,1)],
  adjust('两个等圆 · 只移动圆心',['直径厘米数',3,6,4],['看旧圆','保持开口','换中心'],n=>({
    steps:['左边的圆半径'+n/2+'厘米。','圆规开口不变，移到右边的红点。','再画一周，圆心不同，大小相同。'],demo:a=>draw(a,n,2)
  })),
  ['点选直径 · 过圆心还不够','看圆心 三个白点都是圆心。','请点选 选出一条直径。','查端点 中间一条过圆心，两端都在圆上。',a=>recognize(a,0)],
  adjust('弧和弦 · 两点间有几条弧',['较小圆心角',30,180,120],['弦','第一条弧','另一条弧'],n=>({
    steps:['两点之间的直线段叫弦。','顺着圆周走一边，对应圆心角为'+n+'度。','从另一边走，对应'+(360-n)+'度。'+(n===180?'两条都是半圆弧。':'两条弧长不同。')],demo:a=>chord(a,n)
  })),
  ['点选圆心角 · 看顶点在哪里','看圆心 先找白色圆心。','点选 哪个角的顶点在圆心？','检验 右图的顶点与圆心重合，才是圆心角。',a=>recognize(a,1)],
  ['点选扇形 · 弯边加直边就够吗','定圆心 比较三个圆心和黄色区域的关系。','判断 哪一块由同一圆的两条半径和一段弧围成？','验证 左边符合，中间挖掉了圆心，右边的顶点偏了。',a=>recognize(a,2)],
  adjust('用量角器画扇形 · 从零刻度开始',['角度',15,180,90],['对准','转动','描弧'],n=>({
    steps:['中心对准圆心，零刻度线沿第一条半径。','逆时针量到'+n+'度，画第二条半径。','两条半径和它们所对的弧围出扇形。'],demo:a=>protractor(a,n)
  })),
  adjust('扇形对折 · 怎样找对称轴',['圆心角度数',40,180,120],['分两边','找折线','对折验证'],n=>({
    steps:['圆心角为'+n+'度。','从圆心出发，把角分成两个'+n/2+'度的角。','沿白线对折，两半重合，这条直线就是对称轴。'],demo:a=>sectorFold(a,n)
  })),
  adjust('绕绳测周长 · 拉直后读数',['罐口直径',4,10,8],['看边缘','贴着绕一圈','展开'],n=>({
    steps:['圆形罐口的直径是'+n+'厘米。','用没有伸缩的细绳沿边绕满一周，不留缝也不重叠。','拉直后两端相距约'+round2(n*3.14)+'厘米。'],demo:a=>wire(a,n)
  })),
  ['滚过一圈 · 比三条直径多多少','标记 金点从贴地的位置出发。','滚动 让轮子沿直线滚一圈，金点再次碰地。','并排比较 三条直径还短一点，余下约为直径的零点一四倍。',a=>wheel(a,1,1)],
  adjust('轮子转几圈 · 从圈数求路程',['圈数',1,10,4],['单位','每一圈','总路程'],n=>({
    steps:['轮子直径六十厘米，也就是零点六米。','圆周率取三点一四，一周走一点八八四米。','滚'+n+'圈，路程约'+round2(1.884*n)+'米。'],demo:a=>wheel(a,n,0)
  })),
  ['从里程倒推车轮转数','统一单位 车轮直径零点六米，行驶十八点八四米。','每圈路程 用三点一四乘零点六，一圈一点八八四米。','求圈数 总路程除以每圈路程，得到十圈。',a=>wheel(a,10,2)],
  adjust('半圆的弧长 · 只量弯的一边',['半径厘米数',3,7,6],['看半圆','走弧','停在端点'],n=>({
    steps:['半径是'+n+'厘米。','半圆弧是整个圆周长的一半。','弧长约'+round2(3.14*n)+'厘米，这里不用加直径。'],demo:a=>half(a,n,false)
  })),
  adjust('半圆的周长 · 直边不能漏掉',['半径厘米数',3,7,6],['看边界','量弧','加直径'],n=>({
    steps:['半径'+n+'厘米，求封闭图形的周长。','弯边约'+round2(n*3.14)+'厘米。','还要加直径'+2*n+'厘米，周长约'+round2(n*5.14)+'厘米。'],demo:a=>half(a,n,true)
  })),
  adjust('分针尖端经过的路程',['经过分钟数',5,60,15],['读钟面','看转角','求弧长'],n=>({
    steps:['分针长十厘米，一小时转一圈。','经过'+n+'分钟，分针转过'+6*n+'度。','走过圆周的六十分之'+n+'，路程约'+round2(62.8*n/60)+'厘米。'],demo:a=>clock(a,n)
  })),
  adjust('方格估圆面积 · 怎样夹住真实值',['半径厘米数',2,7,4],['铺网格','数整格','再数边界'],n=>({
    steps:['每格一平方厘米，半径占'+n+'格。','只数完整落在圆内的绿色格，会偏小。','再把圆周切到的黄色格也按整格数，就会偏大，真实面积在两者之间。'],demo:a=>gridEstimate(a,n)
  })),
  adjust('风机叶轮 · 扫风面积按什么算',['叶轮半径',60,150,150],['看半径','转一周','看扫过的面'],n=>({
    steps:['从轮毂中心到叶尖有'+n+'米。','叶尖经过的路径是圆周，叶片扫过整个圆面。','用三点一四乘半径的平方，扫风面积约'+round2(3.14*n*n)+'平方米。'],demo:a=>turbine(a,n)
  })),
  adjust('玉璧上的孔 · 圆环面积怎么变',['孔半径厘米数',1,5,2],['外圆','去孔','作差'],n=>({
    steps:['整块圆片半径六厘米。','从中心去掉半径'+n+'厘米的小圆。','先算半径平方的差，再乘三点一四，约'+ringArea(n,false)+'平方厘米。'],demo:a=>annulus(a,n,false)
  })),
  ['半圆重组 · 用旋转补出整圆','观察 两个相同的半圆上下叠放。','旋转 让上层绕直径中点转半圈。','拼合 两条直径重合，得到完整圆面，面积相加。',a=>recombine(a,false)],
  ['半圆重组 · 用平移消去空隙','找形状 两个半圆大小相同，弯边分别朝上和朝下。','平移 让右边的半圆向左移，直到两条直径重合。','检查 拼成整圆，没有重叠，也没有空隙。',a=>recombine(a,true)],
  adjust('外方内圆 · 正方形的边与半径',['半径厘米数',2,5,4],['外方','放入圆','比较'],n=>({
    steps:['正方形边长'+2*n+'厘米。','圆与四边相切，半径就是'+n+'厘米。','正方形面积是半径平方的四倍，圆面积是半径平方的圆周率倍。'],demo:a=>inset(a,n,true)
  })),
  adjust('外圆内方 · 把两条直径当对角线',['半径厘米数',2,5,4],['圆','内接正方形','拆四块'],n=>({
    steps:['画半径'+n+'厘米的圆。','把两条互相垂直的直径的端点依次连起来。','四个直角三角形的直角边都是半径，正方形面积是'+2*n*n+'平方厘米。'],demo:a=>inset(a,n,false)
  })),
  adjust('扇环 · 两个同角度扇形相减',['内半径厘米数',1,5,3],['外扇形','去内扇形','取四分之一'],n=>({
    steps:['外半径六厘米，圆心角九十度。','挖去同角度、半径'+n+'厘米的扇形。','剩下的面积是对应圆环的四分之一，约'+ringArea(n,true)+'平方厘米。'],demo:a=>annulus(a,n,true)
  })),
  ['选学设计 · 四瓣花的四个小圆','大圆 先固定外圆。','一个小圆 把一条半径作为直径，圆心在它的中点。','补齐 四个方向各画一圆，重叠处出现四片花瓣。',a=>flower(a,4,false)],
  adjust('选学设计 · 半圆弧风车',['弧线条数',3,8,4],['等分方向','第一片','旋转复制'],n=>({
    steps:['从圆心引出'+n+'个均匀分布的方向。','用一条半径作直径，画一条半圆弧。','绕圆心依次转动，共画'+n+'条，组成风车。'],demo:a=>flower(a,n,true)
  })),
  adjust('选学设计 · 圆心等距排成花环',['小圆个数',5,12,8],['外圈','选小圆','按角排列'],n=>({
    steps:['计划用'+n+'个同样大的小圆。','小圆半径取大圆的一半。','相邻方向转过的角度约为'+round2(360/n)+'度，依次画完一圈。'],demo:a=>flower(a,n,false)
  })),
]
