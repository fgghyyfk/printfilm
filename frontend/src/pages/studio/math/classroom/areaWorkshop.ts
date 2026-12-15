import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,blue,cream,red,wood,pi } from './stage.ts'

function disk(a:Stage,x:number,y:number,r:number,c:number,s:number,name:string,start=0,angle=2*pi){
  const shape=new a.T.Shape()
  if(angle<2*pi){
    shape.moveTo(0,0)
    shape.lineTo(r*Math.cos(start),r*Math.sin(start))
  }
  shape.absarc(0,0,r,start,start+angle,false)
  shape.closePath()
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false,curveSegments:40}),c,[x,y,0],s,name)
}
function sprinkler(a:Stage,n:number){
  const radius=.245*n
  const arm=a.group(0,.39,.32,0,'喷头')
  arm.add(a.drum(0,0,0,.158,.36,gold),a.rod([0,0,0],[.43,0,.06],.064,cream))
  for(const i of range(12)){
    const drop=a.ball(0,0,0,.062,sky)
    arm.add(drop)
    a.animate(1,t=>{
      const u=(i/12+t*3)%1
      drop.position.set(radius*u,0,2.39*u*(1-u))
    })
  }
  a.animate(1,t=>arm.rotation.z=2*pi*t)
  a.ring(0,.39,0,radius,sky,1,'最远落点')
  disk(a,0,.39,radius,green,2,'喷灌范围')
  result(a,'S = π × '+n+'² = '+n*n+'π m²')
}
function garden(a:Stage){
  const r=1.94
  a.ring(0,.39,0,r,cream,0,'直径八米')
  segment(a,-r,r,.39,0,gold,'直径')
  for(const i of range(4)){
    const piece=disk(a,0,.39,r,i?green:gold,1,'四分之一圆',i*pi/2,pi/2)
    if(i===0)a.move(piece,2,[.37,.73,.11])
  }
  for(const i of range(4))a.size(a.fruit(.89+(i%2)*.53,1.19+.58*Math.floor(i/2),2),.53)
  result(a,'π × (8 ÷ 2)² ÷ 4 = 4π m²')
}
function double(a:Stage){
  disk(a,-1.92,.34,2.01,blue,0,'大圆')
  for(const d of [-1,1]){
    const small=disk(a,2.09,.34+1.05*d,1.005,gold,1,'小圆')
    a.move(small,2,[-1.92+d*1.005,.34,.19])
  }
  a.ring(-1.92,.34,.31,2.01,cream,2,'大圆面积是小圆的四倍')
  a.label('1/4 + 1/4',[2.04,.94],2,.62)
  a.label('= 1/2',[2.04,-.29],2,.62)
  result(a,'大圆减两个小圆还剩一半')
}
function washer(a:Stage,n:number){
  const outer=2,inner=n/5
  const metal=a.solid(new a.T.RingGeometry(inner,outer,72),sky,[0,.37,0],0,'垫圈')
  a.animate(0,t=>metal.rotation.x=(1-t)*pi/2)
  segment(a,-2,2,.37,1,cream,'外直径二十毫米').position.z=.16
  segment(a,-inner,inner,.37,2,red,'内直径').position.z=.32
  a.label(2*n+' mm',[0,1.02],2,.43)
  result(a,'π(10² − '+n+'²) = '+(100-n*n)+'π mm²')
}
function arena(a:Stage,n:number,area:boolean){
  const h=n*.41,r=1.23
  const strip=a.box(0,.31,0,h,2*r,.14,green,0,'中间的长方形')
  if(area)a.move(strip,2,[-1.56,.31,0])
  for(const d of [-1,1]){
    const angle=-d*pi/2
    const part=disk(a,d*h/2,.31,r,sky,1,'半圆',angle,pi)
    if(area)a.move(part,2,[2.51,.31,.21],.41)
    else {
      const arc=a.solid(new a.T.TorusGeometry(r,.069,8,50,pi),gold,[d*h/2,.31,.19],2,'端部弧线')
      arc.rotation.z=angle
      segment(a,-h/2,h/2,.31+d*r,2,gold,'直段').position.z=.19
    }
  }
  if(area)a.ring(2.51,.31,.48,r,cream,2,'两个半圆合成的整圆')
  result(a,area?'S = '+6*n+' + 9π m²':'C = '+2*n+' + 6π m')
}
function petals(a:Stage,area:boolean){
  const r=1.02
  a.box(0,.37,0,2*r,2*r,.18,green,0,'中央正方形')
  for(const i of range(4)){
    const d=i*pi/2,x=r*Math.cos(d),y=.37+r*Math.sin(d)
    const part=disk(a,x,y,r,i%2?sky:blue,1,'半圆形花瓣',d-pi/2,pi)
    if(area){
      const u=i%2===0?-2.81:2.81
      a.move(part,2,[u,.37,.18],.34)
    }else{
      const edge=a.solid(new a.T.TorusGeometry(r,.058,8,48,pi),gold,[x,y,.21],2,'只计弧线')
      edge.rotation.z=d-pi/2
    }
  }
  result(a,area?'S = 2² + 2π × 1² = 4 + 2π':'C = 4 × π × 1 = 4π')
}
function tower(a:Stage){
  for(const i of range(2)){
    const x=i?2.14:-2.14,r=i?1.38:1.84
    const g=a.group(x,.33,0,0,'环形楼')
    g.rotation.x=.79
    g.add(a.solid(new a.T.CylinderGeometry(r,r,1.41,48,1,true),wood,[0,0,0],0),
      a.solid(new a.T.CylinderGeometry(.69,.69,1.41,48,1,true),cream,[0,0,0],0))
    const roof=a.solid(new a.T.RingGeometry(.69,r,48),gold,[0,.71,0],0)
    roof.rotation.x=-pi/2;g.add(roof)
    for(const j of range(16)){
      const theta=pi*j/8
      const window=a.box(r*Math.sin(theta),0,r*Math.cos(theta),.23,.41,.06,blue)
      window.rotation.y=theta;g.add(window)
    }
    a.animate(1,t=>g.rotation.x=.79+t*(pi/2-.79))
    a.ring(x,.33,.84,.69,green,2,'相等的内院')
    if(!i)a.ring(x,.33,.84,1.38,cream,2,'小楼的外圆')
  }
  result(a,'π(8² − 3²) − π(6² − 3²) = 28π m²')
}
function fan(a:Stage,n:number){
  const d=pi*n/180
  const x=0,y=-1.15
  a.ball(x,y,.19,.16,gold,0,'扇轴')
  for(const i of range(25)){
    const g=a.group(x,y,.12,0,'竹条')
    g.add(a.rod([0,0,0],[0,3.34,0],.025,wood))
    a.animate(1,t=>g.rotation.z=d*t*(i/24-.5))
    if(i===24)continue
    const fold=a.solid(new a.T.RingGeometry(1.11,3.34,4,1,pi/2,d/24),i%2?green:sky,[x,y,.21],1,'扇面')
    a.animate(1,t=>fold.rotation.z=d*t*(i/24-.5))
  }
  const inner=a.solid(new a.T.TorusGeometry(1.11,.061,10,48,d),gold,[x,y,.31],2,'扣掉的小扇形')
  inner.rotation.z=pi/2-d/2
  result(a,'S = '+n+'/360 × π(15² − 5²)')
}
function lawns(a:Stage){
  for(const d of [-1,1]){
    const x=d*2.11
    const m=disk(a,x,.24,1.77,green,0,'半圆草坪',0,pi)
    segment(a,x-1.77,x+1.77,.24,1,gold,'直径')
    a.animate(2,t=>{m.position.set(x*(1-t),.24,.15);m.rotation.z=d===-1?0:t*pi})
  }
  a.ring(0,.24,.37,1.77,cream,2,'半径十米')
  result(a,'51.4 ÷ (3.14 + 2) = 10    S ≈ 314 m²')
}
function reshape(a:Stage,n:number){
  const r=.96+.087*n
  const center=[-2.31,-.49,0]
  for(const i of range(4)){
    const x=center[0]+(i%2)*r,y=center[1]+Math.floor(i/2)*r
    if(i%2===0)a.rod([x,y,0],[x+r,y,0],.056,i===0?sky:gold,0,'一条边')
    if(i<2)a.rod([x,y,0],[x,y+r,0],.056,i===0?sky:gold,0,'一条边')
  }
  const g=a.group(1.73,-.41,0,1,'两条边变为弧')
  g.add(a.rod([0,0,0],[r,0,0],.056,sky),a.rod([0,0,0],[r*Math.cos(2),r*Math.sin(2),0],.056,sky))
  g.add(a.solid(new a.T.TorusGeometry(r,.063,10,56,2),gold,[0,0,0],0))
  disk(a,1.73,-.41,r,green,2,'围成的扇形',0,2)
  a.label(n+' cm',[-1.45,-.94],0,.43)
  result(a,'S = '+2*n+' × '+n+' ÷ 2 = '+n*n+' cm²')
}
function compass(a:Stage,n:number){
  const r=1.04
  a.ring(0,.27,0,r,cream,0,'定位圆')
  for(const i of range(n)){
    const d=i*2*pi/n,x=r*Math.cos(d),y=.27+r*Math.sin(d)
    a.ball(x,y,.14,.094,gold,1,'新圆心')
    const c=a.ring(x,y,0,r,i%2?sky:green,2,'同半径的圆',.036)
    a.animate(2,t=>c.scale.setScalar(Math.min(1,Math.max(0,t*n-i))))
  }
  result(a,'保持半径    更换 '+n+' 个圆心')
}
function art(a:Stage){
  for(const j of range(3)){
    const x=2.91*(j-1)
    a.ball(x,.34,.1,.119,gold,0,'固定圆心')
    for(const k of range(j+1)){
      const m=a.ring(x,.34,0,.43*(k+1),[sky,green,red][k],k,'圆规半径增加一格')
      a.animate(k,t=>m.scale.setScalar(t))
    }
  }
  result(a,'圆心固定    改变张口得到同心圆')
}
function metal(a:Stage,n:number){
  const count=Math.floor(n/1.57)
  segment(a,-3.81,3.81,1.92,0,cream,'原料')
  for(const i of range(count)){
    const x=-3.81+7.62*1.57*i/n
    segment(a,x,x+7.62*1.57/n,1.49,1,i%2?green:gold,'一个圆周长')
    a.move(a.ring(x,1.26,0,.61,sky,2,'完整的环'),2,[(i%5-2)*1.52,.51-Math.floor(i/5)*1.43])
  }
  result(a,n+' ÷ 1.57 ≈ '+(n/1.57).toFixed(2)+'    最多 '+count+' 个')
}
function path(a:Stage,n:number){
  disk(a,0,.36,1.13,green,0,'原来的场地')
  const r=1.13*(4+n)/4
  a.solid(new a.T.RingGeometry(1.13,r,64),gold,[0,.36,0],1,'环形小路')
  a.ring(0,.36,.15,r,cream,2,'栏杆')
  a.rod([0,.36,.2],[r,.36,.2],.042,red,2,'加上一次路宽')
  result(a,'S = π(4 + '+n+')² = '+(4+n)**2+'π m²')
}
function corner(a:Stage,n:number){
  const w=1.82+.21*n,x=-w/2,y=.34-w/2
  a.box(0,.34,-.21,w,w,.23,blue,0,'正方形')
  a.ball(x,y,.24,.136,gold,0,'圆心')
  for(const d of [0,pi/2])a.rod([x,y,.14],[x+w*Math.cos(d),y+w*Math.sin(d),.14],.056,cream,1,'半径等于边长')
  const piece=disk(a,x,y,w,green,2,'最大四分之一圆',0,pi/2)
  a.animate(2,t=>piece.scale.setScalar(t))
  result(a,'S = π × '+n+'² ÷ 4 = '+n*n/4+'π')
}
function growth(a:Stage,n:number){
  const r=1.97/n
  disk(a,-2.48,.32,r,sky,0,'原圆')
  a.ring(1.71,.32,0,1.97,green,1,'新圆')
  for(const i of range(n))segment(a,1.71+i*r,1.71+(i+1)*r,.32,1,i%2?green:gold,'原半径')
  for(const i of range(n))for(const j of range(n)){
    const size=1.34*r
    a.box(1.71+(i-(n-1)/2)*size,.32+(j-(n-1)/2)*size,-.11,size-.035,size-.035,.12,blue,2,'半径平方比例示意')
  }
  result(a,'直径与周长 × '+n+'    面积 × '+n*n)
}
function fence(a:Stage,n:number,expand:boolean){
  const radius=expand?1.91:1.25+.18*n
  a.box(0,-.74,0,8.33,.31,.53,wood,0,'墙面')
  disk(a,0,-.57,radius,green,0,'靠墙半圆',0,pi)
  const r=expand?radius*(5+n/2)/5:radius
  const arc=a.solid(new a.T.TorusGeometry(r,.069,10,64,pi),gold,[0,-.57,.13],1,'栅栏')
  a.animate(1,t=>arc.rotation.x=(1-t)*pi/2)
  if(expand)a.solid(new a.T.RingGeometry(radius,r,64,1,0,pi),sky,[0,-.57,.14],2,'新增部分')
  else for(const i of range(15))a.ball(r*Math.cos(i*pi/14),-.57+r*Math.sin(i*pi/14),.23,.104,cream,2,'弧形栏杆')
  result(a,expand?'ΔS = π × ('+(5+n/2)+'² − 5²) ÷ 2':'L = π × '+n+' = '+n+'π m')
}
function roller(a:Stage,n:number){
  const g=a.group(-2.91,.01,0,0,'压路机')
  g.add(a.box(-.46,.46,0,1.11,.83,.86,gold),a.box(-.62,1.23,0,.81,.94,.74,sky))
  const wheel=a.group(.79,0,0)
  const tire=a.drum(0,0,0,.78,1.42,blue)
  tire.rotation.x=pi/2
  wheel.add(tire,a.rod([0,0,.75],[0,.72,.75],.048,cream));g.add(wheel)
  a.rod([-4.14,-.82,0],[4.14,-.82,0],.044,cream,0,'路面')
  // 随车平移视野，让轮底与路标的相对位移等于弧长。
  const length=.78*2*pi*n,travel=Math.min(5.46,length)
  for(const i of range(15)){
    const paint=a.box(0,-.96,0,.28,.08,.15,sky,0,'路面刻痕')
    a.animate(1,t=>paint.position.x=(((i*.56-(length-travel)*t)%8.4)+8.4)%8.4-4.2)
  }
  a.animate(1,t=>{g.position.x=-2.91+travel*t;wheel.rotation.z=-n*t*2*pi})
  for(const i of range(n))segment(a,-3.19+i*6.39/n,-3.19+(i+1)*6.39/n,-1.44,2,i%2?sky:gold,'一圈示意')
  result(a,'L = 1.2π × '+n+' ≈ '+ +(1.2*3.14*n).toFixed(3)+' m')
}
function triangles(a:Stage){
  const k=2.27
  const pts=[[0,k],[-k*.866,-k*.5],[k*.866,-k*.5]]
  const mids=pts.map(([x,y],i)=>[(x+pts[(i+1)%3][0])/2,(y+pts[(i+1)%3][1])/2])
  for(const i of range(3)){
    const p=pts[i],m=mids[i]
    a.rod([...p,0],[...pts[(i+1)%3],0],.063,sky,0,'等边三角形')
    a.ball(m[0],m[1],.12,.116,gold,1,'中点')
    a.rod([...m,0],[...mids[(i+1)%3],0],.06,green,1,'中点连线')
    a.label('1',[p[0]*.61,p[1]*.61],2,.44)
  }
  a.ring(0,0,-.13,k/2,cream,2,'与三条边接触的圆')
  a.label('1',[0,0],2,.44)
  result(a,'S大 = 4 × S小')
}
function squares(a:Stage,inner:boolean){
  const r=1.94
  disk(a,0,.36,r,sky,inner?0:1,'半径为 r 的圆')
  const box=a.box(0,.36,inner?.21:-.19,r*(inner?Math.SQRT2:2),r*(inner?Math.SQRT2:2),.11,green,inner?1:0,'正方形')
  box.rotation.z=inner?pi/4:0
  if(inner)a.rod([0,.36-r,.32],[0,.36+r,.32],.039,cream,2,'另一条对角线')
  segment(a,-r,r,.36,2,gold,inner?'对角线':'直径与边长相等').position.z=.39
  result(a,inner?'S小方 = 2r²    S圆 = πr²':'S大方 = 4r²    S圆 = πr²')
}
function perimeter(a:Stage,n:number){
  const w=.39*n,h=.39*(10-n),r=3.9/pi
  const g=a.group(-2.19,.36,0,0,'周长二十米')
  for(const d of [-1,1]){
    g.add(a.rod([-w/2,h*d/2,0],[w/2,h*d/2,0],.059,sky),a.rod([w*d/2,-h/2,0],[w*d/2,h/2,0],.059,sky))
  }
  g.add(a.box(0,0,-.17,w,h,.14,blue))
  a.ring(2.17,.36,0,r,gold,1,'周长也是二十米')
  disk(a,2.17,.36,r,green,2,'约三十一点八三平方米')
  result(a,'长方形 '+n*(10-n)+' m²    圆约 31.83 m²')
}
export const areaWorkshop:[string,Entry[]][]=[
  ['第二章',[
    adjust('旋转喷头 · 射程就是半径',['射程（米）',3,8,6],['喷头','转一圈','覆盖'],n=>({
      steps:['喷头固定在草地中央，假设四周没有遮挡。','每个方向都能喷到'+n+'米远。','覆盖圆面的面积是'+n*n+'乘圆周率平方米。'],demo:a=>sprinkler(a,n)
    })),
    ['把圆形花坛分成四份','直径 花坛直径八米，所以半径是四米。','等分 两条互相垂直的直径把圆分成四个面积相等的扇形。','取一份 黄色花圃占四分之一，面积是四乘圆周率平方米。',garden],
    ['大圆的半径等于小圆直径 · 剩余面积','大圆 大圆的半径是小圆半径的两倍。','小圆 面积与半径的平方成正比，每个小圆占大圆面积的四分之一。','去掉两个 把两个小圆并排放进大圆，蓝色部分恰占一半。',double],
    adjust('从内外直径计算垫圈面积',['内孔半径（毫米）',2,8,5],['俯视','外直径','内直径'],n=>({
      steps:['垫圈的一个平面是圆环。','外直径二十毫米，外半径十毫米。','内直径'+2*n+'毫米，半径是'+n+'毫米。两圆面积相减得到'+(100-n*n)+'乘圆周率平方毫米。'],demo:a=>washer(a,n)
    })),
    ...[false,true].map(area=>adjust(area?'运动场面积 · 平移两端半圆':'运动场外沿 · 哪两条边不算',['直道长度（米）',7,14,10],['长方形','两端','合并'],n=>({
      steps:['长方形长'+n+'米，宽六米。','两端各接一个半径三米的半圆。',area?'两半合成一个整圆，再加上中间的'+6*n+'平方米。':'相接的直径在内部，不计入周长。两段直道共'+2*n+'米，再加一个圆周长。'],demo:a=>arena(a,n,area)
    }))),
    ['自编花瓣图 · 四个半圆的外边界','正方形 边长是二。','花瓣 每条边都向外添上一个半径为一的半圆。','周长 正方形四条边都在图形里面，只算四段半圆弧，合计四倍圆周率。',a=>petals(a,false)],
    ['自编花瓣图 · 拆开求总面积','中心 中央正方形的面积是四。','四周 四个半圆之间没有重叠。','拼合 每两个半圆拼一个圆，面积是正方形面积加两个圆的面积。',a=>petals(a,true)],
    ['两座圆形土楼 · 内院相同怎样简算','俯视准备 两座楼的外半径分别为八米和六米，内院半径都是三米。','俯视 每座楼的占地面积按一个圆环计算。','抵消 两个内院面积相同，求差时可以抵消。只算两个外圆的面积差，得到二十八乘圆周率平方米。',tower],
    adjust('折扇打开 · 只有外圈是扇面',['张开角度',50,160,120],['扇轴','打开','扣除'],n=>({
      steps:['从扇轴量到外沿十五厘米，到纸面内沿五厘米。','打开到'+n+'度。','纸面是圆环的一部分，要把大扇形面积减去相同圆心角的小扇形面积。'],demo:a=>fan(a,n)
    })),
    ['两块半圆草坪 · 从周长还原半径','已知 每块半圆草地的周长都是五十一点四米。','别漏直径 周长等于圆周率乘半径，再加两倍半径。圆周率取三点一四，可以求出半径约十米。','合并 两块半圆拼成一整圆，总面积约三百一十四平方米。',lawns],
    adjust('正方形框变成扇形 · 怎样求弧长',['正方形边长（厘米）',3,12,8],['边框','变形','面积'],n=>({
      steps:['边长'+n+'厘米的正方形框，保留两条边作半径。','材料总长不变，另外两条边变成一段长'+2*n+'厘米的弧。','扇形面积等于弧长乘半径除以二，结果是'+n*n+'平方厘米。'],demo:a=>reshape(a,n)
    })),
    adjust('活动 · 圆规不改张口能画出什么图案',['圆心数',3,9,6],['定位','换圆心','作图'],n=>({
      steps:['先用圆规画一个定位圆。','在圆周上选'+n+'个均匀分布的点。','把针尖依次移到各点，保持张口不变，画出一圈半径相等的圆。'],demo:a=>compass(a,n)
    })),
    ['活动 · 圆心固定时改变圆规张口','起点 三个固定点分别作为各组圆的圆心。','加一圈 第二、第三组张大圆规，画出第二圈。','继续 第三组再张大一格，所有圆心重合的圆都是同心圆。',art],
    adjust('用定长材料做圆环 · 最多能做几个',['材料总长（米）',4,14,10],['总长','分段','完整圆环'],n=>({
      steps:['材料长'+n+'米，每个圆环的直径是半米。','圆周率取三点一四，每环需要一点五七米，忽略接头损耗。','只能计完整的圆环，最多做'+Math.floor(n/1.57)+'个。余下的不够做一整个。'],demo:a=>metal(a,n)
    })),
    adjust('圆形场地外留小路 · 半径加几次路宽',['路宽（米）',1,3,2],['内圆','加宽','外圆'],n=>({
      steps:['场地原来的半径是四米。','沿边缘向外留出'+n+'米宽的小路，半径只加一次路宽。','栏杆内半径是'+(4+n)+'米，面积是'+(4+n)**2+'乘圆周率平方米。'],demo:a=>path(a,n)
    })),
    adjust('以正方形顶点为圆心作最大扇形',['正方形边长',3,10,6],['顶点','半径','最大面积'],n=>({
      steps:['圆心在正方形的一个顶点，夹角是九十度。','在正方形内，半径最长可以取边长'+n+'。','最大扇形是四分之一圆，面积是'+n*n/4+'乘圆周率。'],demo:a=>corner(a,n)
    })),
    adjust('半径成倍变化 · 周长与面积各变几倍',['半径倍数',2,5,3],['原圆','半径','平方'],n=>({
      steps:['左边是原圆。','新圆半径变为原来的'+n+'倍，直径与周长也都变为'+n+'倍。','用格子表示平方的倍数。面积变为'+n*n+'倍。'],demo:a=>growth(a,n)
    })),
    adjust('靠墙的半圆形围栏 · 哪部分不用围',['半径（米）',2,9,5],['墙','弧线','用料'],n=>({
      steps:['直径这条边正好贴着已有的墙。','要围的部分只有半圆弧，半径'+n+'米。','半圆弧长是整圆周长的一半，需要'+n+'乘圆周率米的围栏。'],demo:a=>fence(a,n,false)
    })),
    adjust('半圆向外扩建 · 直径多两米半径多几米',['直径增加量（米）',1,5,2],['原来','扩大','增加面积'],n=>({
      steps:['原来半径五米，直径十米。','直径增加'+n+'米，半径增加'+n/2+'米。','蓝色部分等于两个半圆面积之差，先算新旧半径的平方再相减。'],demo:a=>fence(a,n,true)
    })),
    adjust('压路机前轮 · 圈数怎样换成距离',['前轮圈数',1,8,5],['直径','滚动','里程'],n=>({
      steps:['前轮直径一点二米，每转一周前进一个周长。','前轮转了'+n+'周。下方每一段示意一个周长。','圆周率取三点一四，前进了约'+ +(1.2*n*3.14).toFixed(3)+'米。'],demo:a=>roller(a,n)
    })),
    ['等边三角形连接三边中点 · 面积怎样分','外形 三条边等长，三个角也相等。','连接 连接三边中点，得到四个边长都是原来一半的等边三角形。','比较 四个小三角形面积都相同，所以大三角形的面积是中间小三角形的四倍。',triangles],
    ['外方内圆 · 边长是半径的几倍','正方形 看正方形的两条对边。','放圆 能放进的最大圆恰好接触四条边。','关系 直径等于边长，正方形面积是半径平方的四倍。',a=>squares(a,false)],
    ['外圆内方 · 正方形的对角线有多长','圆面 先确定圆心与半径。','连点 连接两条垂直直径的四个端点，得到正方形。','分割 两条对角线都是直径，分出的四个直角三角形各占半径平方的一半。小正方形面积是半径平方的两倍。',a=>squares(a,true)],
    adjust('等周长探究 · 长方形和圆谁围得更大',['长方形一条边（米）',2,8,6],['围长方形','围圆','比较'],n=>({
      steps:['绳长二十米，一边长'+n+'米，邻边就长'+(10-n)+'米。','用等长绳子围成圆，半径等于十除以圆周率。','长方形面积'+n*(10-n)+'平方米，圆面积约三十一点八三平方米。拖动边长，观察正方形时的结果。'],demo:a=>perimeter(a,n)
    })),
  ]],
]
