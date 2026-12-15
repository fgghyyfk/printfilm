import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,pi,navy,green,cream,sky,gold,red,wood,blue } from './stage.ts'

function seating(a:Stage,n:number,mode:number){
  const r=mode===0?3:n,col=mode===0?n:2
  for(const j of range(5))for(const i of range(6)){
    const x=(i-2.5)*1.053,y=1.96-j*.78,hit=col===i+1&&r===5-j
    const g=a.group(x,y,0,0,hit?'答对了 · 第'+col+'列第'+r+'行':'第'+(i+1)+'列第'+(5-j)+'行')
    g.add(a.box(0,0,0,.79,.35,.429,wood),a.box(0,.205,0,.91,.091,.54,cream))
    for(const d of [-1,1])g.add(a.box(d*.32,-.191,0,.084,.324,.257,wood))
    if(hit)a.move(a.ring(x,y,.41,.456,gold,2,'列与行交会的位置'),2,[x,y,.41],.551)
    if(!i)a.label(String(5-j),[-3.49,y],0,.324)
    if(j===4)a.label(String(i+1),[x,-1.743],0,.33)
  }
  a.box((col-3.5)*1.053,.417,-.38,1.011,3.924,.087,green,1,'先找列')
  if(mode!==1)a.box(0,(r-3)*.78+.4,-.3,6.324,.733,.073,blue,2,'再找行')
  result(a,'（'+col+'，'+r+'）')
}
function net(a:Stage){
  const xy=(x:number,y:number)=>[(x-5)*.443,(y-4)*.443,.075]
  for(const i of range(11)){
    a.rod(xy(i,0),xy(i,9),.013,0x307e86,0,'第'+i+'条竖线')
    a.label(String(i),[xy(i,0)[0],-2.002],0,.209)
    if(i<=9){
      a.rod(xy(0,i),xy(10,i),.013,0x307e86,0,'第'+i+'条横线')
      if(i)a.label(String(i),[-2.508,xy(0,i)[1]],0,.227)
    }
  }
  return xy
}
function polygon(a:Stage,n:number,mode:number){
  const xy=net(a),points=mode===0?[[5,9],[1,5],[3,1],[7,1],[9,5]]:mode===3?[[1,2],[5,2],[5,6],[1,6]]:[[1,1],[4,1],[1,4]]
  const shift=(x:number,y:number)=>mode===1?xy(x+n,y):mode===2?xy(x,y+n):mode===3?xy(10-x,y):xy(x,y)
  for(const [i,[x,y]] of points.entries()){
    const next=points[(i+1)%points.length]
    const p=xy(x,y),q=xy(next[0],next[1])
    a.ball(p[0],p[1],.183,.091,sky,0,'（'+x+'，'+y+'）')
    if(mode===0){
      const s=i===4?2:1
      const edge=a.rod(p,q,.042,s===1?gold:green,s,'连接第'+(i+1)+'条边')
      a.animate(s,t=>{
        const u=Math.max(0,Math.min(1,s===1?4*t-i:t))
        edge.scale.y=u
        edge.position.set(p[0]+u*(q[0]-p[0])/2,p[1]+u*(q[1]-p[1])/2,.167)
      })
    }else{
      a.rod(p,q,.032,sky,0,'原图')
      const u=shift(x,y),v=shift(next[0],next[1])
      a.move(a.ball(p[0],p[1],.238,.083,gold,1,'对应点'),1,[u[0],u[1],.238],.148)
      a.rod(u,v,.044,green,2,'新图形')
    }
  }
  if(mode===3)a.rod(xy(5,0),xy(5,9),.032,red,0,'对称轴')
  result(a,['最后要回到起点','第一个数加 '+n,'第二个数加 '+n,'对应点到中线的距离一样'][mode])
}
function robots(a:Stage,n:number,detour:boolean){
  const xy=net(a)
  const steps=detour?[[2,0],[2,n],[8,n],[8,8]]:[[n,0],[n,3],[7,3],[7,8],[9,8]]
  const p=xy(steps[0][0],0)
  const g=a.group(p[0],p[1],.318,0,'分拣机器人')
  g.add(a.box(0,0,0,.364,.302,.36,sky),a.box(0,.158,0,.247,.158,.21,wood))
  for(const d of [-1,1])g.add(a.ball(.134*d,-.113,.171,.072,navy))
  for(const [i,[x,y]] of steps.entries()){
    const q=xy(x,y)
    a.ring(q[0],q[1],.17,.135,i?green:gold,i===0?0:i===1?1:2,'（'+x+'，'+y+'）',.026)
    if(i)a.rod(xy(steps[i-1][0],steps[i-1][1]),q,.035,cream,i===1?1:2,'只沿网格走')
  }
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1+(steps.length-2)*t,j=Math.min(steps.length-2,Math.floor(u))
    const r=xy(steps[j][0],steps[j][1]),v=xy(steps[j+1][0],steps[j+1][1])
    g.position.set(r[0]+(u-j)*(v[0]-r[0]),r[1]+(u-j)*(v[1]-r[1]),.318)
  })
  if(detour)a.box(xy(5,2)[0],xy(5,2)[1],.24,.419,.417,.39,red,0,'障碍，不能穿过')
  result(a,detour?'横走 6 格，竖走 8 格':'共走 '+(17-n)+' 格')
}
function globe(a:Stage,n:number){
  a.ball(0,.32,0,1.75,blue,0,'地球模型')
  const rad=n*pi/180
  for(let k=-3;k<=3;k++){
    const l=k*pi/8
    a.ring(0,.32+1.761*Math.sin(l),0,1.761*Math.cos(l),k?sky:cream,0,'纬线',.012).rotation.x=pi/2
    a.ring(0,.32,0,1.765,sky,0,'经线',.012).rotation.y=pi/2+l
  }
  a.ring(0,.32,0,1.78,gold,1,'东经三十度所在的经线圈',.028).rotation.y=-pi/3
  a.ring(0,.32+1.786*Math.sin(rad),0,1.786*Math.cos(rad),green,2,'北纬'+n+'度',.035).rotation.x=pi/2
  a.ball(.906*Math.cos(rad),.32+1.812*Math.sin(rad),1.812*Math.cos(rad)*Math.cos(pi/6),.134,red,2,'两个条件的交点')
  result(a,'东经 30°，北纬 '+n+'°')
}
function compass(a:Stage,x:number,y:number){
  for(const [i,label] of ['东','北','西','南'].entries()){
    const q=i*pi/2,c=Math.cos(q),d=Math.sin(q)
    a.rod([x,y,0],[x+c*1.32,y+d*1.32,0],.025,cream,0,label)
    a.label(label,[x+c*1.58,y+d*1.58],0,.29)
  }
  a.ball(x,y,.103,.113,red,0,'观测点')
}
function bearing(a:Stage,n:number,mode:number){
  const base=[0,90,90,180,0,180,0][mode]
  const turn=[-1,-1,1,1,1,-1,-1][mode]
  const angle=mode===4?30:mode===5?35:n
  const length=mode===4?n*.55:2.268
  const start=base*pi/180,delta=angle*turn*pi/180
  const x=Math.cos(start+delta)*length,y=.264+Math.sin(start+delta)*length
  compass(a,0,.264)
  const arc=range(25).map(i=>[Math.cos(start+delta*i/24)*.736,.264+Math.sin(start+delta*i/24)*.736,.106])
  a.path(arc,gold,1,.045,'从指定方向转过'+angle+'度')
  const ray=a.rod([0,.264,.053],[length,.264,.053],.035,gold,1,'方向线')
  a.animate(1,t=>{
    const q=start+delta*t
    ray.rotation.set(0,0,q-pi/2)
    ray.position.set(length/2*Math.cos(q),.264+length/2*Math.sin(q),.053)
  })
  const p=a.ball(0,.264,.147,.159,green,2,'目的地')
  a.move(p,2,[x,y,.147])
  if(mode===4)for(let i=1;i<=n;i++)a.ring(x*i/n,.264+(y-.264)*i/n,.129,.096,cream,2,'每段五十米',.024)
  if(mode===6)a.path(range(25).map(i=>[Math.cos(-pi/2+(pi/2+delta)*i/24)*1.03,.264+Math.sin(-pi/2+(pi/2+delta)*i/24)*1.03,.107]),green,2,.037,'另一个角')
  const name=['东偏南','北偏东','北偏西','西偏南','东偏北','西偏北','东偏南'][mode]
  result(a,name+angle+'°'+(mode===4?'，'+50*n+' 米':mode===6?' = 南偏东'+(90-n)+'°':''))
}
function search(a:Stage,n:number,dist:boolean){
  const x=-1.52,y=-.194,r=1.714
  const boat=a.group(x,y,0,0,'观测船')
  boat.add(a.box(0,0,0,.771,.224,.434,wood),a.box(0,.228,0,.365,.305,.318,sky))
  if(dist)a.ring(x,y,0,r,sky,1,'距离相同的所有点')
  else a.rod([x,y,0],[x+4.3,y+2.15,0],.043,sky,1,'只有方向')
  for(const i of range(4)){
    const q=i*pi/2+pi/4,w=dist?r:.976*(i+1)
    const px=x+(dist?Math.cos(q):1)*w,py=y+(dist?Math.sin(q):.5)*w
    a.ball(px,py,.221,.139,gold,1,n===i+1?'答对了 · 方向和距离都满足':'还缺一个条件')
    if(n===i+1){
      a.ring(px,py,.274,.348,green,2,'两个条件确定一点')
      a.rod([x,y,.265],[px,py,.265],.028,green,2,'定位')
    }
  }
  result(a,dist?['东北','西北','西南','东南'][n-1]+'方向的点':'从近到远第 '+n+' 个点')
}
function scaleMap(a:Stage,n:number,inverse:boolean){
  for(const i of range(6)){
    const x=(i-2.5)*1.182
    a.box(x,-.278,0,.049,.46,.141,cream,0,'刻度')
    a.label(String(i),[x,-.837],0,.35)
    if(i<n)segment(a,x,x+1.16,.322,1,i%2?gold:sky,'图上一厘米')
  }
  a.tree(-2.955,.521,0,.54)
  if(inverse)a.ring((n-2.5)*1.182,.267,.14,.256,gold,1,'反推图距')
  a.move(a.size(a.actor(-2.955,.911,green,2,'到达终点'),.439),2,[(n-2.5)*1.182,.911])
  result(a,inverse?n*500+' ÷ 500 = '+n+' 厘米':n+' × 500 = '+n*500+' 米')
}
function hike(a:Stage,back:boolean){
  const pts=[[-3.1,-1.16,.15],[-.85,1.09,.15],[2.43,1.09,.15]]
  if(back)pts.reverse()
  a.tree(-3.1,-1.16,0,.618)
  a.box(2.43,1.32,0,.62,.66,.386,red,0,'小屋')
  a.ring(-.85,1.09,.138,.192,gold,0,'拐点')
  const obj=a.ball(pts[0][0],pts[0][1],.38,.172,sky,0,'当前位置')
  for(const i of [1,2])a.rod(pts[i-1],pts[i],.046,i===1?gold:green,i,'第'+i+'段')
  a.actions.push((s,t)=>{
    const [x,y]=pts[Math.max(0,s-1)]
    obj.position.set(x+(pts[s][0]-x)*t,y+(pts[s][1]-y)*t,.38)
  })
  a.label('北',[-.85,2.18],1,.344)
  a.rod([-.85,1.09,.07],[-.85,1.879,.07],.033,cream,1,'在转弯处重新看方向')
  result(a,back?'向西，再向西南':'向东北，再向东')
}
export const positionWorkshop:Entry[]=[
  adjust('数对选座 · 从讲台看第几列',['列号',1,6,4],['点选','定位列','找行'],n=>({
    steps:['从讲台朝座位看，点选数对'+n+'、三的位置。','先从左向右找到第'+n+'列。','从下向上数到第三行，列与行交会处就是座位。'],demo:a=>seating(a,n,0)
  })),
  adjust('数对中的字母 · 第二列的所有可能',['行号',1,5,2],['看范围','固定左数','改变右数'],n=>({
    steps:['数对二、某个数表示哪些座位？','第一个数不变，五个可能的座位都在第二列。','第二个数取'+n+'，就在第'+n+'行。'],demo:a=>seating(a,n,1)
  })),
  ['按数对连成封闭图形','描点 把五个顶点标在方格纸上。','连接 从上方的点出发，按顺序连四段。','封口 最后把第五个点连回起点，得到五边形。',a=>polygon(a,0,0)],
  adjust('三角形向右平移 · 数对怎样变',['右移格数',1,6,5],['看原点','逐点移动','核对'],n=>({
    steps:['观察左下角的顶点，数对是一、一。','每个顶点向右平移'+n+'格。','第一个数都加'+n+'，左下角变成'+(1+n)+'、一，形状大小没变。'],demo:a=>polygon(a,n,1)
  })),
  adjust('三角形向上平移 · 哪个数不变',['上移格数',1,5,4],['读数对','看对应点','连新图'],n=>({
    steps:['最上面的点在第一列第四行。','整个图形上移'+n+'格。','列号没变，最上面的点在第'+(4+n)+'行。'],demo:a=>polygon(a,n,2)
  })),
  ['方格纸传图 · 以第五列为轴补另一半','确定中线 红线通过横坐标是五的点。','找对应点 左边离中线四格，右边也要离四格。','连线 第一列对应第九列，行号相同。',a=>polygon(a,0,3)],
  adjust('分拣机器人 · 读拐点的数对',['出发列',1,6,3],['取件','先上行','走到出口'],n=>({
    steps:['从第'+n+'列、零行出发，机器人只能横走或竖走。','先到第三行，横坐标不变。','再到第七列，往上走五格，最后右移两格，一共走'+(17-n)+'格。'],demo:a=>robots(a,n,false)
  })),
  adjust('避开障碍 · 不同路线会一样长吗',['横穿行号',3,7,4],['读图','选择','比较'],n=>({
    steps:['红色方块在第五列第二行，不能穿过。','从第二列向上走到第'+n+'行，再横穿六格。','最后向上走'+(8-n)+'格，竖直总共走八格，全程十四格。'],demo:a=>robots(a,n,true)
  })),
  adjust('地球上的定位 · 经线与纬线相交',['北纬度数',10,65,35],['转动地球','找经线','定纬度'],n=>({
    steps:['拖动背景转动地球，观察经线连接两极，纬线环绕地球。','先找东经三十度这条经线。','再沿北纬'+n+'度的纬线寻找交点，红点就是位置。'],demo:a=>globe(a,n)
  })),
  adjust('只知道距离 · 怎样缩小搜索范围',['象限序号',1,4,2],['设参照','可能位置','补方向'],n=>({
    steps:['把观测船当作圆心，假设目标与它的距离已经确定。','圆上的点都符合距离要求，仍然有许多选择。','再说明目标位于'+['东北','西北','西南','东南'][n-1]+'方向，就能确定唯一的位置。'],demo:a=>search(a,n,true)
  })),
  adjust('只知道方向 · 同一条射线上有几个点',['第几段',1,4,3],['观测点','射线','补距离'],n=>({
    steps:['方向从观测船出发。','沿这条射线标四个等间隔的点，方向都一样。','若每段二百米，距离'+n*200+'米处就是第'+n+'个点。'],demo:a=>search(a,n,false)
  })),
  adjust('方向角 · 从东往南量',['偏转度数',10,75,30],['基准','转向','读角'],n=>({
    steps:['上北下南，正东在右边。','从正东向南转'+n+'度。','读作东偏南'+n+'度，不能把起始方向读反。'],demo:a=>bearing(a,n,0)
  })),
  adjust('给同一条方向线换个说法',['东偏南角度',10,80,35],['选起点','量金色角','求另一个角'],n=>({
    steps:['以正东为起始方向。','向南偏了'+n+'度。','东和南之间是直角，换成从南向东量，就是南偏东'+(90-n)+'度。'],demo:a=>bearing(a,n,6)
  })),
  adjust('按图例算实地距离',['图上厘米数',1,5,3],['读图例','数格','换算'],n=>({
    steps:['这张图上一厘米表示实际五百米。','从树到目的地有'+n+'厘米。','实际距离是'+n*500+'米。'],demo:a=>scaleMap(a,n,false)
  })),
  adjust('知道实际距离 · 地图上要画几厘米',['五百米的段数',1,5,4],['条件','换算','落点'],n=>({
    steps:['实际距离是'+n*500+'米。','每五百米用一厘米表示，用除法得到'+n+'厘米。','从起点量出'+n+'厘米，在末端标出位置。'],demo:a=>scaleMap(a,n,true)
  })),
  adjust('标出目标 · 北偏西从哪边量',['偏西度数',15,70,40],['找基准','向西转','落点'],n=>({
    steps:['从观测点画正北方向线。','向左偏'+n+'度，画出北偏西的射线。','按给定距离在射线上标出目标点。'],demo:a=>bearing(a,n,2)
  })),
  adjust('校园平面图 · 在东偏北方向量距离',['距离段数',2,5,3],['找校门','定方向','按比例标记'],n=>({
    steps:['以红色校门为观测点。','从东向北量三十度。','每段代表五十米，在'+n+'段末端标出离校门'+n*50+'米的图书角。'],demo:a=>bearing(a,n,4)
  })),
  ['反向定位 · 已知塔在场馆的哪一侧','读题 塔在场馆的东偏南三十五度方向。','换观测点 以塔为中心，东换西，南换北，角度不变。','定位 场馆就在塔的西偏北三十五度方向，距离不变。',a=>bearing(a,35,5)],
  ['走到路口再换参照点','起点 从树旁出发，图上方是北。','第一段 沿东北方向走到金圈路口。','第二段 在路口重新辨认方向，沿正东走到小屋。',a=>hike(a,false)],
  ['原路返回 · 分段顺序也要倒转','起点 从小屋出发。','先走来时的末段 把东换成西，走到路口。','再走来时的首段 把东北换成西南，回到树旁。',a=>hike(a,true)],
]
