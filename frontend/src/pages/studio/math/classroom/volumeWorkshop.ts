import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { range,sky,gold,green,blue,cream,red,wood,pi } from './stage.ts'

function rim(a:Stage,x:number,y:number,r:number,s:number,name:string,c=cream){
  const edge=a.ring(x,y,0,r,c,s,name)
  edge.rotation.x=pi/2
  return edge
}
function fill(a:Stage,x:number,y:number,r:number,h:number,s:number,c:number,name:string){
  const cylinder=a.drum(x,y,0,r,h,c,s,name)
  a.animate(s,t=>{cylinder.scale.y=t;cylinder.position.y=y+t*h/2})
  return cylinder
}
function pairs(a:Stage,n:number,reverse:boolean){
  for(const d of [-1,1]){
    const x=d*2,r=1.37
    rim(a,x,-1.26,r,0,'相等的底面积')
    const h=d<0?2.8:.35*n
    rim(a,x,reverse?h-1.26:1.54,r,0,reverse?'柱的高度':'花坛上沿')
    fill(a,x,-1.26,r,reverse?h:.35*n,1,d<0?green:sky,reverse?'比较体积':'填入的土')
    a.rod([x+r,-1.26,0],[x+r,reverse?h-1.26:1.54,0],.036,cream,0,'全高')
    a.label(reverse?(d<0?'8':n)+' cm':(n/10)+' m',[x,-1.48,1.54],2,.42)
  }
  result(a,reverse?'S = 80 ÷ 8    V = 10 × '+n+' = '+10*n:'2 × π × 2² × '+n/10+' = '+8*n/10+'π m³')
}
function layers(a:Stage,n:number){
  rim(a,0,-1.44,1.49,0,'底面积十六平方厘米')
  for(const i of range(n)){
    const layer=a.drum(0,2,0,1.49,.44,i%2?sky:green,1,'高一厘米')
    a.animate(1,t=>layer.position.y=2-(3.19-.45*i)*Math.max(0,Math.min(1,t*n-i)))
  }
  a.rod([1.93,-1.44,0],[1.93,-1.44+.45*n,0],.06,gold,2,'总高度')
  result(a,'h = '+n*16+' ÷ 16 = '+n+' cm')
}
function grain(a:Stage,n:number){
  rim(a,-2.19,-1.24,1.28,0,'粮囤底面')
  rim(a,-2.19,1.32,1.28,0,'高两米')
  fill(a,-2.19,-1.24,1.28,2.56,1,gold,'玉米')
  for(const i of range(6)){
    const bag=a.ball(-2,1.46,0,.51,wood,2,'质量示意')
    a.move(bag,2,[1.04+1.11*(i%3),-.71+1.09*Math.floor(i/3)],.62)
  }
  a.label(n+' kg/m³',[2.14,1.57],2)
  result(a,'6.28 × '+n+' ÷ 1000 ≈ '+ +(6.28*n/1000).toFixed(5)+' t')
}
function water(a:Stage,n:number,cone:boolean){
  const r=cone?1.32:1.45,h=cone?2.64:.29*n*1.86,drop=cone?h*n*n/75:.29*n
  for(const y of [-1.5,1.84])rim(a,-1.26,y,r,0,'容器内半径五厘米')
  for(const d of [-1,1])a.rod([-1.26+d*r,-1.5,0],[-1.26+d*r,1.84,0],.032,cream,0,'容器壁')
  const surface=rim(a,-1.26,1.34,r,0,'水面',sky)
  const piece=cone?a.solid(new a.T.ConeGeometry(n*r/5,h,48),gold,[-1.26,-.08,0],0,'完全浸没的圆锥'):a.drum(-1.26,-.08,0,r/Math.sqrt(1.86),h,wood,0,'铁块')
  a.move(piece,1,[2.37,.12],1.93)
  a.move(surface,1,[-1.26,1.34-drop])
  rim(a,-1.26,1.34,r,1,'原水位',blue)
  const missing=a.drum(-1.26,1.34-drop/2,0,r,drop,sky,2,'减少的圆柱体积')
  a.move(missing,2,[2.37,1.76],.41)
  result(a,cone?'Δh = '+n*n+'π × 10 ÷ 3 ÷ (25π) = '+(2*n*n)+'/15 cm':'V = π × 5² × '+n+' = '+25*n+'π cm³')
}
function flow(a:Stage,n:number){
  a.rod([-3.4,1.93,0],[-.04,1.93,0],.29,wood,0,'管道')
  a.drum(0,1.72,0,.31,.63,cream,0,'管口半径零点六厘米')
  const level=7.2*3.14*n/1000
  rim(a,0,-1.63,1.27,0,'壶底')
  rim(a,0,.61,1.27,0,'一升刻度')
  for(const i of range(12)){
    const b=a.ball(0,1.35,0,.109,sky,1,'流出的水')
    a.animate(1,t=>b.position.y=1.38-((i/12+t*4)%1)*(3-2.24*Math.min(1,level*t)))
  }
  fill(a,0,-1.63,1.27,2.24*Math.min(1,level),1,sky,'已装入的水')
  a.label(level>=1?'能装满':'还不够',[2.81,-.42],2)
  result(a,'V ≈ 3.14 × 0.6² × 20 × '+n+' ≈ '+Math.round(level*1000)+' mL')
}
function holes(a:Stage,n:number,many:boolean){
  const shape=new a.T.Shape(),scale=many?.4:.46,r=scale*(many?5:4),h=many?.87:2.42
  shape.absarc(0,0,r,0,2*pi,false)
  const g=a.group(0,.27,0,0,'剩余材料')
  g.rotation.x=many?1.01:.51
  for(const i of range(many?9:1)){
    const x=many?(i%3-1)*.94:0,z=many?(Math.floor(i/3)-1)*.94:0
    const hole=new a.T.Path(),radius=many?.2:n*scale
    hole.absarc(x,z,radius,0,2*pi,true)
    shape.holes.push(hole)
    const core=a.drum(x,0,-z,radius,h+.03,gold,0,'扣除的圆柱')
    g.add(core)
    a.move(core,1,[x+(many?3.15:3.03),many?.37:0,-z],.53)
  }
  const shell=a.solid(new a.T.ExtrudeGeometry(shape,{depth:h,curveSegments:42,bevelEnabled:false}),blue,[0,-h/2,0],0,'空心部分不计')
  shell.rotation.x=-pi/2
  g.add(shell)
  a.animate(2,t=>g.rotation.x=(many?1.01:.51)+(pi/2-(many?1.01:.51))*t)
  result(a,many?'V = (5² − 9 × 0.5²) × 2π ≈ 142.94':'V = (4² − '+n+'²) × 6π = '+(16-n*n)*6+'π cm³')
}
function axis(a:Stage,long:boolean){
  const r=long?1:2,h=long?2:1
  a.rod([0,-1.51,0],[0,2.34,0],.052,red,0,'旋转轴')
  const g=a.group(0,.33,0,0,'长方形')
  g.add(a.box(r/2,0,0,r,h,.05,gold))
  a.animate(1,t=>g.rotation.y=t*2*pi)
  for(const i of range(48)){
    const wall=a.solid(new a.T.CylinderGeometry(r,r,h,4,1,true,i*pi/24,pi/24),sky,[0,.33,0],1,'扫过的侧面')
    a.animate(1,t=>wall.visible=t*48>=i+1)
  }
  for(const d of [-1,1])a.drum(0,.33+d*h/2,0,r,.045,green,2,'圆形底面')
  result(a,'V = π × '+10*r+'² × '+10*h+' = '+1000*r*r*h+'π')
}
function cut(a:Stage,cross:boolean){
  const r=1.29,h=1.23
  for(const d of [-1,1]){
    const m=a.solid(new a.T.CylinderGeometry(r,r,cross?h:2*h,48,1,false,cross||d>0?0:-pi,cross?2*pi:pi),blue,[0,.33+(cross?d*h/2:0),0],0,'圆柱的一半')
    if(cross)a.move(m,1,[0,.33+d*1.09])
    else a.animate(1,t=>{m.rotation.y=d*t*pi/2;m.position.x=d*1.91*t})
    const face=cross?a.drum(0,.33+d*.47,0,r,.04,gold,2,'圆形截面'):a.box(d*1.91,.33,.03,r*2,h*2,.045,gold,2,'矩形截面')
    if(cross)a.move(face,2,[d*2.87,.36,0])
    if(cross)a.animate(2,t=>face.rotation.x=t*pi*.39)
  }
  result(a,cross?'平行底面切开 → 两个相等的圆':'沿轴切开 → 宽为直径，高不变')
}
function equality(a:Stage,n:number){
  const r=.98,h=.25*n
  fill(a,-1.94,-1.52,r,h,0,sky,'原圆柱')
  rim(a,1.74,-1.52,r,0,'同底')
  for(const i of range(3))a.rod([3.16,-1.52+i*h,0],[3.16,-1.52+(i+1)*h,0],.074,i%2?cream:green,1,'一个柱高')
  const cone=a.solid(new a.T.ConeGeometry(r,3*h,48),gold,[1.74,-1.52,0],2,'等体积圆锥')
  a.animate(2,t=>{cone.scale.y=t;cone.position.y=-1.52+1.5*h*t})
  result(a,'S × '+n+' = S × '+3*n+' ÷ 3')
}
function cover(a:Stage){
  const r=1.98
  const roof=a.solid(new a.T.ConeGeometry(r,1.86,60,1,true),wood,[0,1.18,0],0,'粮仓顶')
  a.drum(0,-.69,0,r,1.87,green,0,'仓身')
  rim(a,0,.25,r,1,'底面周长三十二米')
  a.rod([0,2.11,0],[r,.25,0],.066,cream,1,'母线七米')
  a.move(roof,2,[-2.35,1.18],.14)
  a.label('不含底面',[2.27,1.31],2,.47)
  result(a,'S = 32 × 7 ÷ 2 = 112 m²')
}
function model(a:Stage,cone:boolean){
  // 保持弧长，分条将纸模卷向接缝。锥面母线长 5，半径 3，高 4。
  const count=60,L=cone?2.31:1.98,r=cone?L*.6:L/2
  const top=cone?1.37:.36+L/2
  for(const i of range(count)){
    const part=new a.T.BufferGeometry()
    const panel=a.solid(part,i%5?sky:blue,[0,0,0],0,'侧面纸条')
    const points=new a.T.Float32BufferAttribute(new Float32Array(12),3)
    part.setAttribute('position',points)
    part.setIndex([0,2,1,2,3,1])
    panel.frustumCulled=false
    a.animate(1,t=>{
      for(const j of range(4)){
        const angle=(i+j%2-count/2)*2*pi/count
        const k=1-(1-r/L)*t,b=angle*r/(L*k)
        const w=j>=2?1:0
        const theta=angle*Math.max(.00001,t),R=r/Math.max(.00001,t)
        if(cone){
          const h=L*w*Math.sqrt(1-k*k),z=L*w*k*Math.cos(b),tilt=pi/2*(1-t)
          points.setXYZ(j,L*w*k*Math.sin(b),top-h*Math.cos(tilt)-z*Math.sin(tilt),z*Math.cos(tilt)-h*Math.sin(tilt))
        }
        else points.setXYZ(j,R*Math.sin(theta),top-w*L,R*(Math.cos(theta)-1)+r*t)
      }
      points.needsUpdate=true
      part.computeVertexNormals()
      part.computeBoundingSphere()
    })
  }
  for(const d of cone?[-1]:[-1,1]){
    const cap=a.drum(d*3,.32,0,r,.042,gold,2,'底面')
    a.move(cap,2,[0,top-(d>0?0:cone?.8*L:L),0],.41)
  }
  result(a,cone?'V = π × 3² × 4 ÷ 3 = 12π cm³':'S = 12π × 12 + 2 × 36π = 216π cm²')
}
function pool(a:Stage,sleeve:boolean){
  const r=sleeve?1.04:1.93,h=sleeve?3.12:2.57
  rim(a,0,-1.31,r,0,'下底面轮廓')
  rim(a,0,-1.31+h,r,0,'开口不计')
  const wall=a.solid(new a.T.CylinderGeometry(r,r,h,48,1,true),sleeve?green:wood,[0,-1.31+h/2,0],1,'侧面')
  a.animate(1,t=>wall.scale.set(t,1,t))
  if(sleeve){
    a.move(wall,2,[-2.22,-1.31+h/2])
    fill(a,0,-1.31,r,h,2,sky,'杯内的水')
    a.label('192π cm²',[-2.3,2.29],2,.46)
  }else a.move(a.drum(2.37,.47,0,r,.08,sky,2,'只涂下底面'),2,[0,-1.28,0])
  result(a,sleeve?'V = 384π mL ≈ 1.21 L':'S = 3π × 2 + 1.5²π = 8.25π m²')
}
function road(a:Stage,n:number){
  const sand=a.solid(new a.T.ConeGeometry(1.53,1.28,48),gold,[-2.26,.85,0],0,'圆锥形沙堆')
  a.box(0,-1,0,7.7,.16,2.36,blue,1,'十米宽的道路')
  a.animate(2,t=>sand.scale.setScalar(Math.cbrt(1-t)))
  const strip=a.box(0,-.92+.052*n,0,7.62,.104*n,2.35,gold,2,'厚度放大示意')
  a.animate(2,t=>{strip.scale.x=t;strip.position.x=-3.81*(1-t)})
  result(a,'23.55 ÷ (10 × '+n/100+') = '+ +(235.5/n).toFixed(4)+' m')
}
function timber(a:Stage,n:number){
  const r=n*.21
  for(const d of [-1,1])for(const f of [-1,1]){
    a.rod([r*d,.34-r,r*f],[r*d,.34+r,r*f],.038,wood,0,'棱长')
    a.rod([r*d,.34+r*f,-r],[r*d,.34+r*f,r],.038,wood,0,'棱长')
    a.rod([-r,.34+r*d,r*f],[r,.34+r*d,r*f],.038,wood,0,'棱长')
  }
  rim(a,0,.34+r,r,1,'内切圆',gold)
  a.rod([-r,.34+r,0],[r,.34+r,0],.034,red,1,'直径')
  fill(a,0,.34-r,r,2*r,2,green,'内接圆柱')
  result(a,'V = π × '+n/2+'² × '+n+' = '+n**3/4+'π dm³')
}
function pit(a:Stage){
  const side=a.solid(new a.T.CylinderGeometry(1.02,1.02,3.4,48,1,true),blue,[-1.9,.35,0],0,'外侧面')
  side.rotation.y=.2
  const ring=a.solid(new a.T.RingGeometry(.68,1.02,48),green,[-1.9,2.05,0],1,'顶面圆环')
  ring.rotation.x=-pi/2
  a.move(a.drum(-1.9,.35,0,.68,.04,green,1,'凹洞底面'),1,[-1.9,2.05,0])
  a.move(a.solid(new a.T.CylinderGeometry(.68,.68,1.7,48,1,true),gold,[-1.9,1.2,0],2,'洞内侧面'),2,[1.68,.52,0],.68)
  a.label('20π',[1.68,-.94],2,.47)
  result(a,'S = 60π + 9π + 20π = 89π dm²')
}
export const volumeWorkshop:[string,Entry[]][]=[
  ['第三章',[
    adjust('已知体积和底面积 · 一厘米一层',['层数',2,8,5],['底面','分层','求高'],n=>({
      steps:['每层底面积都是十六平方厘米。','厚一厘米的一层占十六立方厘米，总体积是'+16*n+'立方厘米。','体积除以底面积，得到高度'+n+'厘米。'],demo:a=>layers(a,n)
    })),
    adjust('两座花坛 · 哪个高度才是土深',['填土深度（分米）',2,8,5],['花坛','填土','合计'],n=>({
      steps:['两座圆柱花坛内直径都是四米，墙高八分米。','只填到'+n+'分米，也就是'+n/10+'米。','按实际土深乘底面积，再乘二，得到'+8*n/10+'乘圆周率立方米。'],demo:a=>pairs(a,n,false)
    })),
    adjust('粮囤的容积怎样换算成吨',['每立方米的千克数',600,800,750],['尺寸','容积','换算'],n=>({
      steps:['圆柱形粮囤内半径一米，高两米。','圆周率取三点一四，装满的体积约为六点二八立方米。','每立方米按'+n+'千克计算，乘体积再除以一千，约重'+ +(6.28*n/1000).toFixed(5)+'吨。'],demo:a=>grain(a,n)
    })),
    ['圆柱横切 · 平行底面的切口','圆柱 看两个平行的底面。','切开 沿平行于底面的方向把圆柱分开。','取出 两个新截面都是圆，半径等于原圆柱底面半径。',a=>cut(a,true)],
    ['圆柱纵切 · 经过中心轴的切口','确定轴线 上下底面的圆心连线是中心轴。','分开 沿着经过轴线的平面切开，向两边转动。','观察 新增两个长方形，边长分别为底面直径和圆柱的高。',a=>cut(a,false)],
    adjust('两个圆柱等底 · 高度改变后求体积',['第二个圆柱的高（厘米）',2,7,5],['已知','底面积','换高'],n=>({
      steps:['第一个圆柱高八厘米，体积八十立方厘米。','两个底面积相等，都是八十除以八，等于十平方厘米。','第二个高'+n+'厘米，体积就是'+10*n+'立方厘米。'],demo:a=>pairs(a,n,true)
    })),
    adjust('拿出浸没的铁块 · 测量排水体积',['水面下降（厘米）',1,5,2],['浸没','下降','体积'],n=>({
      steps:['容器内直径十厘米，铁块完全浸没。','取出铁块，忽略带走的水，水面下降'+n+'厘米。','减少的圆柱部分和铁块体积相等，是'+25*n+'乘圆周率立方厘米。'],demo:a=>water(a,n,false)
    })),
    adjust('细管接水 · 能不能装满一升',['接水秒数',25,60,50],['管口','流速','比较'],n=>({
      steps:['管口直径一点二厘米，半径零点六厘米。','每秒流出相当于二十厘米长的一段水柱。','接水'+n+'秒，按三点一四估算流出约'+Math.round(7.2*3.14*n)+'毫升，'+(7.2*3.14*n>=1000?'可以':'还不能')+'装满一升。'],demo:a=>flow(a,n)
    })),
    adjust('空心管 · 从外柱扣掉内柱',['内半径（厘米）',1,3,2],['外柱','抽芯','用料'],n=>({
      steps:['外半径四厘米，管长六厘米。','内半径是'+n+'厘米，去掉一根等高的小圆柱。','也可以先算圆环面积，再乘管长。体积是'+6*(16-n*n)+'乘圆周率立方厘米。'],demo:a=>holes(a,n,false)
    })),
    ['长方形绕长边一周 · 哪条边是高','定位 长二十宽十的长方形，以长边为轴。','扫过 宽边末端的轨迹是半径为十的圆。','体积 底面积乘高二十，得到两千乘圆周率。',a=>axis(a,true)],
    ['长方形绕短边一周 · 与绕长边比较','改轴 同一张纸改为绕长十的短边旋转。','扫过 长边二十成为半径，底面积变为原来的四倍。','比较 高度减半，体积变成原来的两倍，是四千乘圆周率。',a=>axis(a,false)],
    ['粮仓防雨 · 周长和母线求铺设面积','屋顶 只给圆锥形屋顶铺防雨材料。','测量 底面周长三十二米，母线七米。','展开思路 扇形的弧长乘半径再除以二，不算接缝，至少要一百一十二平方米。',cover],
    adjust('设计等体积圆锥 · 等底时高度的条件',['圆柱高度（厘米）',2,5,4],['等底','三倍','检验'],n=>({
      steps:['圆柱高'+n+'厘米，选用相同的底面积做圆锥。','圆锥的高需要取圆柱的三倍，也就是'+3*n+'厘米。','圆锥底面积乘高再除以三，恰好等于原圆柱体积。底面积不相等时不能直接套用三倍。'],demo:a=>equality(a,n)
    })),
    ['活动 · 卷圆柱纸模至少用纸多少','纸条 底面直径和高都是十二厘米。纸条的长是十二乘圆周率厘米。','卷合 卷起来对齐接缝，侧面积是一百四十四乘圆周率平方厘米。','加盖 两个半径六厘米的底面一起加上，不计接缝共二百一十六乘圆周率平方厘米。',a=>model(a,false)],
    ['活动 · 扇形纸模合拢后的圆锥体积','扇形 自制纸模半径五厘米，圆心角二百一十六度。','卷合 弧长六乘圆周率厘米，围成半径三厘米的圆。','测高 量得垂直高度四厘米，别用母线五厘米。体积是十二乘圆周率立方厘米。',a=>model(a,true)],
    ['圆柱形开口池 · 哪些面需要抹水泥','开口 池内直径三米，深两米，上面敞开。','侧壁 侧面积是底面周长乘深度，等于六乘圆周率平方米。','池底 加上半径一点五米的一个池底，共八点二五乘圆周率平方米。',a=>pool(a,false)],
    ['水杯的布套和容量 · 平方与立方','测量 杯子半径四厘米，高二十四厘米，忽略厚度。','布套 只包侧面，至少要一百九十二乘圆周率平方厘米。','容量 水占的是空间，用底面积乘高，约一千二百零六毫升，也就是一点二一升左右。',a=>pool(a,true)],
    ['九个通孔 · 怎样不漏减体积','整件 自拟零件外半径五厘米，厚两厘米。','孔洞 九个通孔半径都是零点五厘米，深度等于厚度。','俯视 从大圆面积减去九个小圆面积，再乘厚度，约一百四十二点九四立方厘米。',a=>holes(a,1,true)],
    adjust('沙堆铺路 · 厚度先换单位',['厚度（厘米）',1,6,2],['沙堆','路面','长度'],n=>({
      steps:['圆锥沙堆底面积二十八点二六平方米，高二点五米，体积二十三点五五立方米。','路宽十米，厚'+n+'厘米，换成'+n/100+'米。','忽略压实损耗，体积除以宽和厚的积，可以铺'+ +(235.5/n).toFixed(4)+'米。'],demo:a=>road(a,n)
    })),
    adjust('正方体内截圆柱 · 底面能有多大',['棱长（分米）',3,8,4],['木料','内切圆','最大体积'],n=>({
      steps:['正方体棱长'+n+'分米，沿棱的方向取高。','圆柱底面直径最大等于棱长，半径是'+n/2+'分米。','高也取棱长，体积为'+n**3/4+'乘圆周率立方分米。'],demo:a=>timber(a,n)
    })),
    adjust('取出圆锥后 · 水位下降多少',['圆锥底面半径（厘米）',2,4,3],['浸没','取出','求落差'],n=>({
      steps:['容器内半径五厘米，水里完全浸没一个高十厘米、底面半径'+n+'厘米的圆锥。','取出圆锥，水没有损失，水位下降。','下降的那段水柱与圆锥体积相等。圆锥体积除以容器底面积，下降十五分之'+2*n*n+'厘米。'],demo:a=>water(a,n,true)
    })),
    ['顶部有凹洞的展示柱 · 怎样算涂漆面积','外壁 展示柱底部贴地，外半径三分米，高十分米，外侧面积六十乘圆周率平方分米。','补平 顶面的圆环加上凹洞的底面，正好拼成原来的整个圆。','内壁 凹洞半径二分米，深五分米，再加内侧面积，总共八十九乘圆周率平方分米。',pit],
  ]],
]
