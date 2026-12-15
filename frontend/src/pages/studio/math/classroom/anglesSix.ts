import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,cream,red,blue,wood,range,pi } from './stage.ts'
import { adjust,result,type Stage } from './mathLab.ts'

const rad=pi/180
const pt=(x:number,y:number,r:number,d:number)=>[x+r*Math.cos(d*rad),y+r*Math.sin(d*rad),0]
function ray(a:Stage,x:number,y:number,r:number,d:number,s:number,c=sky,note='角的边'){
  const g=a.group(x,y,.11,s,note)
  g.add(a.rod([0,0,0],[r,0,0],.049,c))
  const tip=a.solid(new a.T.ConeGeometry(.108,.28,10),c,[r,0,0],0)
  tip.rotation.z=-pi/2;g.add(tip)
  g.rotation.z=d*rad
  return g
}
function arc(a:Stage,x:number,y:number,r:number,from:number,to:number,s:number,c=gold){
  const tube=a.solid(new a.T.TorusGeometry(r,.047,8,72,rad*(to-from)),c,[x,y,.18],s,(to-from)+'°')
  a.animate(s,t=>tube.rotation.z=from*rad+(1-t)*(to-from)*rad*.19)
  return tube
}
function nameAngle(a:Stage){
  a.ball(-1.63,-.86,.09,.161,gold,0,'公共端点')
  a.label('O',[-1.97,-1.19],0,.53)
  ray(a,-1.63,-.86,4.84,0,0)
  a.label('A',[2.61,-1.26],0,.47)
  const edge=ray(a,-1.63,-.86,3.43,62,1,green)
  a.animate(1,t=>edge.rotation.z=t*62*rad)
  a.label('B',[.43,2.18],1,.49)
  arc(a,-1.63,-.86,1.47,0,62,2)
  result(a,'∠AOB = ∠BOA')
}
function rotate(degrees:number):LessonScene{
  return a=>{
    const y=degrees===360?.39:-.61,r=degrees===360?1.79:2.76
    ray(a,0,y,r,0,0,sky,'始边')
    const arm=ray(a,0,y,r,0,1,red,'终边')
    a.animate(1,t=>arm.rotation.z=degrees*rad*t)
    arc(a,0,y,r*.77,0,degrees,1)
    a.ball(0,y,.22,.159,cream,2,'顶点')
    a.ring(0,y,.12,.31,sky,2,'旋转中心')
    result(a,degrees===360?'周角 = 360°':degrees===180?'平角 = 180°':'直角 = 90°')
  }
}
function scale(a:Stage,n:number){
  const y=-1.12
  ray(a,0,y,3.68,0,0)
  arc(a,0,y,3.17,0,180,0,sky)
  for(const i of range(37)){
    a.rod(pt(0,y,i%2?2.98:2.86,i*5),pt(0,y,3.18,i*5),.019,cream,0,i*5+'°')
    if(i%6===0)a.label(String(i*5),pt(0,y,2.53,i*5),0,.32)
  }
  const arm=ray(a,0,y,3.56,n,1,gold)
  a.animate(1,t=>arm.rotation.z=t*n*rad)
  arc(a,0,y,1.52,0,n,2,green)
  result(a,'∠AOB = '+n+'°')
}
function sixty(second:boolean):LessonScene{
  return a=>{
    const x=-2.79,y=-1.19
    ray(a,x,y,5.71,0,0,sky)
    ray(a,x,y,4.99,41,0,sky)
    for(const i of range(61)){
      a.rod(pt(x,y,i%10?3.76:3.47,i*41/60),pt(x,y,4.18,i*41/60),.012,cream,1,'第 '+i+' 格')
    }
    arc(a,x,y,3.23,0,41,1)
    const span=second?45:30
    arc(a,x,y,2.81,0,41*span/60,2,red)
    a.label('放大示意',[2.46,1.81],0,.46)
    result(a,second?'1′ = 60″    0.75′ = 45″':'1° = 60′    0.5° = 30′')
  }
}
function carry(a:Stage,borrow:boolean){
  const n=borrow?20:40,m=borrow?35:30
  const dial=a.ring(-1.69,.43,.04,1.66,sky,0,'六十分为一度')
  dial.rotation.z=.31
  for(const i of range(12))a.rod(pt(-1.69,.43,1.48,30*i),pt(-1.69,.43,1.64,30*i),.026,cream,0,'五分')
  const pointer=ray(a,-1.69,.43,1.33,90-n*6,0,gold,'分')
  a.animate(1,t=>pointer.rotation.z=(90-(n+(borrow?-m:m)*t)*6)*rad)
  for(const i of range(borrow?2:3)){
    const coin=a.drum(1.09+.98*i,.51,.09,.41,.21,i===2?green:blue,i===2?2:0,'一度')
    coin.rotation.x=pi/2
    if(borrow&&i===1)a.animate(2,t=>coin.scale.setScalar(1-t))
  }
  a.label(borrow?'2°20′ − 35′':'2°40′ + 30′',[2.14,1.86],0,.51)
  result(a,borrow?'1°80′ − 35′ = 1°45′':'2°70′ = 3°10′')
}
function bearing(south:boolean):LessonScene{
  return a=>{
    for(const [i,d] of [0,90,180,270].entries()){
      const length=i%2?1.91:3.18
      a.rod([0,.31,0],pt(0,.31,length,d),.024,sky,0,'方位线')
      a.label('东北西南'[i],pt(0,.31,length+.34,d),0,.37)
    }
    const from=south?270:90,delta=south?-50:-35
    const ship=ray(a,0,.31,2.29,from,1,gold,'航向')
    a.animate(1,t=>ship.rotation.z=(from+delta*t)*rad)
    arc(a,0,.31,1.19,from+delta,from,1)
    const p=pt(0,.31,2.61,from+delta)
    const mark=a.group(p[0],p[1],0,2,'灯塔')
    mark.add(a.solid(new a.T.CylinderGeometry(.14,.27,.59,16),cream,[0,0,0],0),a.ball(0,.37,0,.156,red))
    result(a,south?'南偏西 50°':'北偏东 35°')
  }
}
function compare(a:Stage){
  for(const i of [0,1]){
    const x=i?1.34:-3.12
    const group=a.group(x,-.81,.11*i,0,'平移到同一顶点')
    group.add(ray(a,0,0,i?2.34:3.49,0,0,i?green:sky),ray(a,0,0,i?2.34:3.49,i?71:37,0,i?green:sky))
    a.move(group,1,[-1.32,-.81])
  }
  arc(a,-1.32,-.81,1.11,0,37,2,sky)
  arc(a,-1.32,-.81,1.76,0,71,2,green)
  result(a,'37° < 71°')
}
function split(a:Stage,subtract:boolean){
  const y=-1.12
  ray(a,0,y,3.36,0,0)
  ray(a,0,y,3.36,subtract?118:47,0)
  ray(a,0,y,3.36,subtract?47:118,1,green)
  arc(a,0,y,1.23,0,47,1,green)
  arc(a,0,y,1.73,47,118,subtract?2:1,gold)
  if(!subtract)arc(a,0,y,2.62,0,118,2,red)
  else arc(a,0,y,2.62,0,118,0,red)
  result(a,subtract?'118° − 47° = 71°':'47° + 71° = 118°')
}
function half(a:Stage,n:number){
  const y=-1.11
  ray(a,0,y,3.34,0,0);ray(a,0,y,3.34,n,0)
  const edge=ray(a,0,y,3.12,0,1,red,'角平分线')
  a.animate(1,t=>edge.rotation.z=t*n*rad/2)
  arc(a,0,y,1.76,0,n/2,2)
  arc(a,0,y,1.76,n/2,n,2,green)
  result(a,n+'° ÷ 2 = '+n/2+'°')
}
function seventh(a:Stage){
  a.ring(0,.36,0,1.91,sky,0,'周角')
  for(const i of range(7))ray(a,0,.36,1.87,i*360/7,1,green)
  arc(a,0,.36,1.16,0,360/7,2)
  result(a,'360° ÷ 7 ≈ 51°26′')
}
function partner(a:Stage,n:number,total:number){
  const x=total===90?-1.48:0,y=-1.09
  ray(a,x,y,3.31,0,0);ray(a,x,y,3.31,total,0)
  ray(a,x,y,3.23,n,1,green)
  arc(a,x,y,1.84,0,n,1,gold)
  arc(a,x,y,2.18,n,total,2,red)
  result(a,n+'° + '+(total-n)+'° = '+total+'°')
}
function equal(total:number):LessonScene{
  return a=>{
    for(const [i,x] of [-2.27,2.27].entries()){
      ray(a,x,-.67,1.89,0,i)
      ray(a,x,-.67,1.89,total,i)
      ray(a,x,-.67,2.01,36,i,gold)
      arc(a,x,-.67,1.26,0,36,i)
      arc(a,x,-.67,1.53,36,total,2,green)
      a.label('36°',[x+1.31,-1.27],i,.42)
    }
    result(a,total+'° − 36° = '+(total-36)+'°')
  }
}
function mirror(a:Stage,n:number){
  const y=-1.13
  a.box(0,y,0,7.92,.16,.84,cream,0,'镜面')
  a.rod([0,y,0],[0,2.59,0],.038,sky,0,'法线')
  for(const d of [-1,1]){
    const p=pt(0,y,3.54,90-d*n)
    a.rod([0,y,.09],p,.048,gold,d<0?1:2,d<0?'入射光':'反射光')
    const ball=a.ball(0,y,.21,.151,red,d<0?1:2,'光点')
    a.animate(d<0?1:2,t=>ball.position.fromArray(pt(0,y,3.54*(d<0?1-t:t),90-d*n)))
    arc(a,0,y,1.37,d<0?90:90-n,d<0?90+n:90,d<0?1:2,green)
  }
  result(a,'入射角 = 反射角 = '+n+'°')
}
function square(a:Stage){
  const g=a.group(-2.13,-1.04,0,0,'曲尺')
  g.add(a.box(.21,1.61,.11,.43,3.23,.21,wood),a.box(2.61,.21,.11,4.79,.43,.21,wood))
  for(const i of range(20))g.add(a.box(.61+i*.22,.34,.23,.026,i%5?.12:.24,.06,cream))
  a.move(g,1,[-1.64,-.82])
  a.path([[-.62,-.39],[-.62,.21],[-1.21,.21]],green,2,.051,'直角标记')
  result(a,'相邻两边成 90°')
}
function star(n:number):LessonScene{
  return a=>{
    const p=(i:number)=>pt(0,.27,2.16,90+i*360/n)
    a.ring(0,.27,0,2.16,sky,0,'圆')
    for(const i of range(n)){
      const v=p(i)
      a.rod([0,.27,0],v,.021,cream,1,'半径')
      a.ball(v[0],v[1],0,.097,gold,1,'等分点')
      const edge=a.rod(v,p(i+2),.056,i%2&&n===6?green:gold,2,'隔一点连线')
      a.animate(2,t=>{
        const u=Math.min(1,Math.max(0,t*n-i))
        edge.scale.y=u
        edge.position.fromArray(v).lerp(new a.T.Vector3().fromArray(p(i+2)),u/2)
      })
    }
    result(a,'360° ÷ '+n+' = '+360/n+'°')
  }
}
function link(a:Stage){
  const g=a.group(-1.72,.36,0,0,'转动的纸盒')
  g.rotation.set(.41,-.36,0)
  g.add(a.box(0,0,0,1.61,1.61,1.61,blue))
  const hinge=a.group(.81,.81,0)
  const second=a.box(.81,-.81,0,1.61,1.61,1.61,gold)
  hinge.add(second)
  g.add(hinge,a.rod([.81,.81,-.91],[.81,.81,.91],.061,red))
  a.animate(1,t=>hinge.rotation.z=t*pi/2)
  a.animate(2,t=>hinge.rotation.z+=t*pi/2)
  result(a,'沿公共棱转动 180°')
}

export const anglesSix:[string,Entry[]][]=[
  ['第十章',[
    ['角的顶点、两边与记法','公共端点 找一条射线的端点。','另一条边 从同一点引出另一条射线。两条射线组成角。','记法 用三个大写字母记角，顶点字母写在中间。',nameAngle],
    ['旋转四分之一周形成直角','起始 先保持蓝色射线不动。','转动 另一条射线绕端点转四分之一周。','结果 两边形成九十度的直角。',rotate(90)],
    ['旋转半周形成平角','起始 记住原来射线所指的方向。','半周 将射线转过一百八十度。','终边 两边互为相反射线，得到一个平角。',rotate(180)],
    ['旋转一整周形成周角','始边 让两边从重合的位置出发。','旋转 红色射线绕端点旋转整整一周。','周角 终边和始边再次重合，转过的角度是三百六十度。',rotate(360)],
    adjust('量角器从哪边的零开始读',['开口角度',10,170,65],['对准','找边','读数'],n=>({
      steps:['中心对准顶点，右边的射线对齐零度。','沿着从右向左递增的一圈刻度找到另一条边。','这里的夹角是'+n+'度。换一个角度再试。'],
      demo:a=>scale(a,n)
    })),
    ['度和分 · 半度有多少分','单位 把一度角放大示意。','等分 平均分成六十份，每份是一分。','换算 一半就是三十份，所以零点五度等于三十分。',sixty(false)],
    ['分和秒 · 四分之三分怎样表示','单位 这里把一分的角放大。','等分 把一分平均分成六十份，一份叫作一秒。','换算 取其中四十五格，零点七五分等于四十五秒。',sixty(true)],
    ['方向角 · 北偏东','基准 正北方向向上，正东方向向右。','偏转 从正北朝东转三十五度。','定位 灯塔在北偏东三十五度方向。只给方向还不能确定距离。',bearing(false)],
    ['方向角 · 南偏西','基准 先找到向下的正南方向。','偏转 从正南向西转五十度，指针移到左下方。','描述 灯塔在南偏西五十度方向。先说起始方向，再说偏向哪边。',bearing(true)],
    ['重叠法比较角的大小','两个角 看两个角的开口，不看画出的边有多长。','对齐 使顶点重合，一条边重合，另两条边在公共边同侧。','比较 绿色角包含蓝色角，所以绿色角更大。',compare],
    ['把相邻的两个角相加','公共边 两个角有公共顶点和一条公共边。','分角 两个角内部没有重叠，分别为四十七度和七十一度。','合角 最外面两边间的角等于两部分之和，即一百一十八度。',a=>split(a,false)],
    ['从大角中减去已知角','整体 红弧表示一百一十八度。','已知 内部射线把其中四十七度分出来。','剩余 从整体减去已知部分，另一部分是七十一度。',a=>split(a,true)],
    ['角度加法 · 满六十进一','起点 两度四十分，右边每个圆片表示一度。','增加 又增加三十分，合起来七十分。','进位 六十分换成一度，余十分，合计三度十分。',a=>carry(a,false)],
    ['角度减法 · 借一度化六十分','原角 两度二十分，要减去三十五分。','退位 二十分不够减，借一度化成六十分，共八十分。','相减 八十分减去三十五分得四十五分，加上剩下的一度，结果是一度四十五分。',a=>carry(a,true)],
    adjust('从顶点引出角平分线',['原角度数',30,160,86],['已知角','对半分','核验'],n=>({
      steps:['原角为'+n+'度。','从顶点作一条射线，让两边的开口一样大。','得到的两个角都等于'+n/2+'度，和仍是原角。'],
      demo:a=>half(a,n)
    })),
    ['把周角七等分并精确到分','周角 一整圈是三百六十度。','均分 除以七得五十一度，余三度。','换算 余下三度化成一百八十分再除以七，四舍五入到分约为二十六分。每份约五十一度二十六分。',seventh],
    adjust('互为余角的两个角',['已知锐角',1,89,34],['直角','已知角','余角'],n=>({
      steps:['两个角的和是九十度时，它们互为余角。','已知一个角是'+n+'度。','从九十度减去已知角，另一个角是'+(90-n)+'度。'],
      demo:a=>partner(a,n,90)
    })),
    adjust('互为补角的两个角',['已知角',1,179,112],['平角','已知角','补角'],n=>({
      steps:['两个角的和是一百八十度时，它们互为补角。','已知一个角是'+n+'度。','从一百八十度中减去它，补角就是'+(180-n)+'度。'],
      demo:a=>partner(a,n,180)
    })),
    ['等角的余角相等','左图 第一个直角中有一个三十六度角。','右图 第二个直角中也有三十六度角。','相等 两边都从九十度减去三十六度，所以两个余角都是五十四度。',equal(90)],
    ['等角的补角相等','左图 先在一个平角中标出三十六度。','右图 另一个平角也分出同样大的角。','相等 两个平角减去相等的角，得到的两个补角都是一百四十四度。',equal(180)],
    adjust('光路图中的角从哪条线量',['入射角',10,75,40],['法线','入射','反射'],n=>({
      steps:['画出与镜面垂直的法线。','入射光和法线的夹角为'+n+'度。','反射角也为'+n+'度。反射光与镜面的夹角是'+(90-n)+'度。'],
      demo:a=>mirror(a,n)
    })),
    ['阅读 · 用曲尺认识直角','曲尺 两条尺边连接成直角。','定位 沿两条内边找到它们的交点。','标记 直角可以用小方角标出，尺边长度不同不会改变角的大小。',square],
    ['活动 · 绕公共棱翻转纸盒','连接 两个纸盒沿红色公共棱连接。','翻转 让黄色盒子绕公共棱转过直角。','再转 再转九十度后两盒上下叠放，拖动回看形状变化。',link],
    ['活动 · 在圆中画五角星','圆周 先画一个圆并找圆心。','等分 把周角五等分，每一份七十二度。','连线 在圆上隔一个点连一次，五次回到起点。',star(5)],
    ['活动 · 六等分与六角星','起点 仍然从同一个圆出发。','等分 周角六等分，每一份六十度。','连线 隔点连接，得到两个交错的等边三角形。',star(6)],
  ]],
]
