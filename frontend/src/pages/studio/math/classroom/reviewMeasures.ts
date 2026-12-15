import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,red,sky,gold,green,cream,blue,pi } from './stage.ts'

const rad=pi/180
function spoke(a:Stage,x:number,y:number,r:number,d:number,s:number,color:number,note:string){
  const m=a.group(x,y,.14,s,note)
  m.add(a.rod([0,0,0],[r,0,0],.053,color))
  m.rotation.z=d*rad
  return m
}
function mark(a:Stage,x:number,y:number,r:number,from:number,to:number,s:number,c=gold){
  const arc=a.solid(new a.T.TorusGeometry(r,.053,10,64,(to-from)*rad),c,[x,y,.22],s,+(to-from).toFixed(3)+'度')
  arc.rotation.z=from*rad
}
function bisect(a:Stage,n:number){
  segment(a,-4.17,-.44,.27,0,sky,'线段')
  for(const x of [-4.17,-.44])a.ball(x,.27,.11,.12,cream,0,'端点')
  a.move(a.ball(-4.17,.27,.19,.19,gold,1,'中点'),1,[-2.305,.27])
  a.label('一半 | 一半',[-2.305,-.37],1,.46)
  for(const d of [0,n])spoke(a,1.14,-.88,2.94,d,0,sky,'角的边')
  const m=spoke(a,1.14,-.88,2.76,0,2,gold,'角平分线')
  a.animate(2,t=>m.rotation.z=t*n*rad/2)
  mark(a,1.14,-.88,1.64,0,n/2,2,green)
  mark(a,1.14,-.88,1.39,n/2,n,2,green)
  result(a,'长度 ÷ 2     '+n+'° ÷ 2 = '+n/2+'°')
}
function overhead(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.86
    const geo=[new a.T.CylinderGeometry(1,1,1.93,48),new a.T.BoxGeometry(1.66,1.93,1.66),new a.T.CylinderGeometry(1.14,1.14,1.93,3)][i]
    const g=a.solid(geo,[sky,gold,green][i],[x,.47,0],0,['圆柱','正方形底棱柱','三棱柱'][i])
    a.animate(1,t=>g.rotation.x=.36+t*(pi/2-.36))
    a.animate(2,t=>g.scale.y=1-.98*t)
    const k=[64,4,3][i]
    const outline=(j:number)=>{
      const angle=j*2*pi/k+(i===1?pi/4:-pi/2)
      const r=[1,Math.sqrt(2)*.83,1.14][i]
      return [x+r*Math.cos(angle),.47+r*Math.sin(angle),.045]
    }
    if(!i)a.ring(x,.47,.045,1,cream,2,'圆')
    else for(const j of range(k))a.rod(outline(j),outline(j+1),.048,cream,2,i===1?'正方形':'三角形')
  }
  result(a,'圆              正方形            三角形')
}
function dimensions(a:Stage,n:number){
  const w=n*.44,h=1.81,d=1.15
  const box=a.box(-2.37,.29,0,w,h,d,sky,0,'长方体')
  a.animate(0,t=>box.rotation.set(.36,-.39*t,0))
  for(const [i,[x,y,width,height]] of [[1.08,1.23,w,h],[3.57,1.23,d,h],[1.08,-1.04,w,d]].entries()){
    const view=a.box(x,y,0,width,height,.061,[sky,green,gold][i],i===2?2:1,['正面','左面','上面'][i])
    a.animate(i===2?2:1,t=>view.scale.x=t)
    a.label(['正','左','上'][i],[x,y,.13],i===2?2:1,.47,'#16334f')
  }
  result(a,'正面看长高    左面看宽高    上面看长宽')
}
function construct(a:Stage){
  const pts=[[-2.62,1.51,0],[1.43,1.51,0],[2.87,-.67,0],[-1.39,-1.12,0]]
  for(const [i,p] of pts.entries()){
    a.ball(p[0],p[1],.14,.13,cream,0,'ABCD'[i])
    a.label('ABCD'[i],[p[0]-.19,p[1]+.42],0,.38)
  }
  segment(a,-4.19,4.19,1.51,0,sky,'直线 AB')
  const end=[3.52,-1.654,0]
  a.rod(pts[1],end,.068,gold,1,'射线 BC')
  const tip=a.solid(new a.T.ConeGeometry(.143,.37,10),gold,end,1,'沿这个方向继续')
  tip.rotation.z=-pi+Math.atan2(1.44,2.18)
  a.rod(pts[2],pts[3],.069,green,2,'线段 CD')
  result(a,'直线 AB    射线 BC    线段 CD')
}
function extend(a:Stage){
  const pt=(n:number)=>[-3.34+2.21*n,1.52-.76*n,0]
  for(const [i,name] of ['A','D','E'].entries()){
    const [x,y]=pt([0,1,3][i])
    a.ball(x,y,.11,.156,cream,i===2?2:0,name)
    a.label(name,[x,y+.44],i===2?2:0,.43)
  }
  a.rod(pt(0),pt(1),.074,sky,0,'从 D 到 A')
  for(const i of [1,2]){
    const g=a.group(pt(i)[0],pt(i)[1],0,i,'复制一份 AD')
    g.add(a.rod([0,0,0],[2.21,-.76,0],.081,i===1?green:gold))
    a.animate(i,t=>g.scale.setScalar(t))
  }
  result(a,'D 在 A 和 E 之间    DE = 2AD')
}
function parts(a:Stage,n:number){
  const x=(v:number)=>.09*v-3.6
  a.box(0,.43,-.27,7.2,.84,.53,blue,0,'零件')
  for(const [i,v] of [0,10,80-n,80].entries()){
    a.drum(x(v),.43,.12,.15,.11,cream,0,'ABCD'[i]).rotation.x=pi/2
    a.label('ABCD'[i],[x(v),1.37],0,.43)
  }
  segment(a,x(0),x(80),1.94,0,cream,'总长八十')
  segment(a,x(0),x(10),-.52,1,gold,'八十减七十')
  segment(a,x(80-n),x(80),-.52,1,gold,'右段')
  segment(a,x(10),x(80-n),-1.19,2,green,'中段')
  result(a,'AB = 10     BC = 70 − '+n+' = '+(70-n)+' mm')
}
function clock(a:Stage,n:number){
  const y=.35
  a.ring(0,y,0,2.17,cream,0,'钟面')
  for(const i of range(60)){
    const d=(90-i*6)*rad
    const len=i%5?2.03:1.89
    a.rod([len*Math.cos(d),y+len*Math.sin(d),0],[2.14*Math.cos(d),y+2.14*Math.sin(d),0],.027,i%5?cream:gold,0,'刻度')
    if(i%15===0)a.label(String(i/5||12),[1.66*Math.cos(d),y+1.66*Math.sin(d)],0,.39)
  }
  const h=spoke(a,0,y,1.28,-90,0,gold,'时针每分钟半度')
  const m=spoke(a,0,y,1.89,90,0,sky,'分针每分钟六度')
  a.animate(1,t=>{h.rotation.z=(-90-.5*n*t)*rad;m.rotation.z=(90-6*n*t)*rad})
  a.ball(0,y,.25,.114,red,0,'转轴')
  mark(a,0,y,.88,-90-.5*n,90-6*n,2,green)
  result(a,'6 : '+String(n).padStart(2,'0')+'      180° − 5.5° × '+n+' = '+(180-5.5*n)+'°')
}
function times(a:Stage,n:number){
  const start=17.5
  for(const i of range(n)){
    const s=i?1:0
    const fan=a.solid(new a.T.CircleGeometry(3.31,28,0,start*rad),i%2?sky:green,[-1.13,-1.46,0],s,'十七度三十分')
    a.animate(s,t=>fan.rotation.z=i*start*rad*t)
  }
  mark(a,-1.13,-1.46,3.49,0,n*start,2,gold)
  result(a,'17°30′ × '+n+' = '+Math.floor(n*start)+'°'+(n%2?'30′':''))
}
function divide(a:Stage){
  for(const i of range(3)){
    const fan=a.solid(new a.T.CircleGeometry(3.47,40,0,40*rad),i%2?sky:green,[0,-1.51,0],0,'四十度')
    fan.rotation.z=(30+i*40)*rad
    const strip=a.solid(new a.T.CircleGeometry(3.47,8,0,rad/3),gold,[0,-1.51,.12],2,'二十分')
    a.animate(2,t=>strip.rotation.z=(150+i/3-(2-i)*40*t)*rad)
    a.animate(2,t=>fan.rotation.z=(30+i*40+i*t/3)*rad)
  }
  mark(a,0,-1.51,3.68,150,151,1,red)
  a.label('1° = 60′',[0,2.65],1,.39)
  result(a,'121° ÷ 3 = 40°20′')
}
function complement(a:Stage,n:number,total:number){
  const d=42+n/60
  const y=-1.18
  spoke(a,0,y,3.28,0,0,sky,'起始边')
  spoke(a,0,y,3.28,total,0,sky,total===90?'直角':'平角')
  spoke(a,0,y,3.27,d,1,gold,'已知角')
  mark(a,0,y,1.62,0,d,1,gold)
  mark(a,0,y,2.32,d,total,2,green)
  result(a,total+'° − 42°'+n+'′ = '+(total-43)+'°'+(60-n)+'′')
}
function halfDegree(a:Stage,n:number){
  for(const i of range(61)){
    const x=(i-30)*.12
    const h=i%10?.21:.62
    a.box(x,.24,0,.027,h,.13,i%10?sky:cream,0,'一小格是一分')
    if(i%10===0)a.label(i+'′',[x,-.39],0,.41)
  }
  a.move(a.ball(-3.6,1.23,.11,.18,green,1,'半度'),1,[0,1.23])
  a.label('0.5°',[0,1.82],1,.49)
  a.move(a.ball(-3.6,.68,.11,.17,gold,2,n+'分'),2,[(n-30)*.12,.68])
  result(a,'37°'+n+'′ '+(n===30?'=':n<30?'<':'>')+' 37.5°')
}
function judge(a:Stage,n:number,linked:boolean){
  const w=linked?180-n:113
  const x=linked?0:-1.64,y=linked?-.94:-.85
  for(const [i,v] of [n,w].entries()){
    const start=i&&linked?n:0
    const px=x+(linked?0:i*3.72)
    const g=a.solid(new a.T.CircleGeometry(linked?3.34:2.16,56,start*rad,v*rad),i?green:sky,[px,y,0],i,'角度 '+v)
    a.animate(i,t=>g.scale.setScalar(t))
    a.label(v+'°',[px+(i&&linked?-1.29:1.13),y-.52],i,.45)
  }
  if(linked)a.rod([-3.71,y,.21],[3.71,y,.21],.051,cream,2,'平角')
  else mark(a,2.08,y,2.34,0,w,2,gold)
  result(a,linked?n+'° '+(n===90?'=':n<90?'<':'>')+' '+w+'°':n+'° + 113° = '+(n+w)+'°')
}
export const reviewMeasures:[string,Entry[]][]=[
  ['第十章',[
    adjust('从中点类比到角平分线',['角度',35,125,80],['对象','中点','平分线'],n=>({
      steps:['左边的线段可以量长度，右边的角可以量度数。','中点把一条线段分成两条长度相等的线段。','角平分线从顶点出发，把'+n+'度角分成两个'+n/2+'度角。'],
      demo:a=>bisect(a,n)
    })),
    ['从上面看不同底面的柱体','辨认 圆柱、底面为正方形的直棱柱、直三棱柱并排放好。','俯视 改从正上方看，侧面逐渐看不见了。','配对 依次得到圆、正方形、三角形。点一点击中轮廓的边。',overhead],
    adjust('长方体三个视图怎样对应',['长边单位数',4,6,5],['立体','正面和左面','上面'],n=>({
      steps:['横向长边有'+n+'个单位。试着改变长边，保持宽和高不变。','正面与左面看到的高度相同。左面的横向尺度取决于宽。','上面与正面共享长度。改变长边，正面和上面的图会一起变。'],
      demo:a=>dimensions(a,n)
    })),
    ['四个点作图 · 哪些方向需要延长','直线 通过前两个点画直线，向两端延伸。','射线 以第二个点为端点，经过第三个点向前延伸。','线段 连接第三个点和第四个点，这一段到端点就停。',construct],
    ['反向延长线段并截取两倍长度','定向 从字母 D 指向字母 A，先看清原来的方向。','反向 回到 D 点，沿相反方向截取一份原长。','两倍 再截取一份得到新端点，原来的起点在两个端点之间。',extend],
    adjust('零件图 · 用同一端量出的长度相减',['最右段毫米数',12,36,20],['总长','两端','中段'],n=>({
      steps:['四个孔的中心从左到右排成直线，首尾相距八十毫米。','第二个孔到最右端还有七十毫米，第一小段就是十毫米。','从七十毫米里再减去右段的'+n+'毫米，中间一段长'+(70-n)+'毫米。'],
      demo:a=>parts(a,n)
    })),
    adjust('六点过几分 · 时针也在移动',['六点后的分钟数',1,30,20],['整点','转动','夹角'],n=>({
      steps:['六点整，两针指向相反方向，夹角是一百八十度。','过去'+n+'分钟，分针转过'+6*n+'度，时针也转过了'+n/2+'度。','两针每分钟靠近五点五度，此时较小的夹角为'+(180-5.5*n)+'度。'],
      demo:a=>clock(a,n)
    })),
    adjust('度分乘整数 · 分满六十要进位',['相同角的个数',2,7,5],['单个角','拼角','进位'],n=>({
      steps:['每个角是十七度三十分。','拼接'+n+'个角，度数部分共'+17*n+'度，分的部分共'+30*n+'分。','每六十分换成一度，合起来是'+Math.floor(n*17.5)+'度'+(n%2?'三十分':'')+'。'],
      demo:a=>times(a,n)
    })),
    ['度数除不尽 · 余下一度怎样分','先除 一百二十一度分成三份，先取出三个四十度。','换算 还剩一度，等于六十分。','再分 六十分平均分成三份，每份二十分。每个角就是四十度二十分。',divide],
    ...[90,180].map(total=>adjust(total===90?'求余角 · 借一度减分':'求补角 · 借一度减分',['已知角的分数值',1,59,17],['总角','借位','相减'],n=>({
      steps:['这里两角之和是'+total+'度。','已知角是四十二度'+n+'分。从总角中借一度，换成六十分。','先减分再减度，另一个角是'+(total-43)+'度'+(60-n)+'分。'],
      demo:a=>complement(a,n,total)
    }))),
    adjust('比较度分与小数度',['角分',15,45,28],['刻度','换算','比较'],n=>({
      steps:['两个角的整度数都是三十七。只需比较不足一度的部分。','零点五度等于三十分。','已知的'+n+'分'+(n===30?'等于':n<30?'小于':'大于')+'三十分，所以第一个角'+(n===30?'与第二个角相等':n<30?'更小':'更大')+'。'],
      demo:a=>halfDegree(a,n)
    })),
    adjust('补角一定更大吗',['原角度数',50,130,112],['原角','补角','判断'],n=>({
      steps:['原角是'+n+'度。','把它补成平角，得到的补角为'+(180-n)+'度。','当原角大于九十度时，它的补角反而更小。拖动角度，试试等于九十度时怎样。'],
      demo:a=>judge(a,n,true)
    })),
    adjust('一个锐角和一个钝角一定互补吗',['锐角度数',40,85,59],['锐角','钝角','核对'],n=>({
      steps:['先选一个'+n+'度的锐角。','另一个角固定在一百一十三度，是钝角。','两角之和是'+(113+n)+'度，'+(n===67?'恰好互补':'这两个角不互补')+'。判断时要看和是否为一百八十度。'],
      demo:a=>judge(a,n,false)
    })),
  ]],
]
