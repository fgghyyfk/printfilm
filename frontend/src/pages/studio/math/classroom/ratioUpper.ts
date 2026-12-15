import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,red,blue,cream,pi } from './stage.ts'

function speed(a:Stage,n:number){
  const car=a.size(a.cart(-3.42,.53,sky,0,'小车'),.73)
  a.move(car,1,[3.42,.53])
  for(const i of range(n))segment(a,-3.42+i*6.84/n,-3.42+(i+1)*6.84/n,-.59,2,i%2?gold:green,'一小时的路程')
  result(a,24*n+' km ÷ '+n+' h = 24 km/h')
}
function simplify(a:Stage,decimal:boolean){
  const counts=decimal?[3,5]:[3,4]
  for(const [i,n] of counts.entries()){
    const y=1.18-i*1.69
    for(const j of range(n)){
      const item=a.box(-3.53+j*.78,y,0,.74,.72,.42,i?sky:green,0,'相同单位')
      a.move(item,1,[-2.21+j*1.13,y])
      a.ball(-2.21+j*1.13,y,.37,.128,gold,2,'一份')
    }
  }
  result(a,decimal?'0.3 : 0.5 = 3 : 5':'1/2 : 2/3 = 3/6 : 4/6 = 3 : 4')
}
function flags(a:Stage,n:number){
  for(const [i,k] of [1,n].entries()){
    const x=i?1.96:-2.62
    const width=k*.93
    const left=x-width/2
    a.rod([left,-1.37,0],[left,2,0],.051,cream,i,'旗杆')
    a.box(x,1.81-width/3,0,width,width*2/3,.09,i?sky:green,i,'长宽之比三比二')
    for(const j of [1,2])a.rod([left+j*width/3,1.81,.14],[left+j*width/3,1.81-width*2/3,.14],.024,gold,2,'三等分')
    a.rod([left,1.81-width/3,.11],[left+width,1.81-width/3,.11],.022,cream,2,'二等分')
  }
  result(a,'3 : 2 = '+3*n+' : '+2*n)
}
function solve(a:Stage,n:number,inside:boolean){
  a.box(-1.52,.5,0,4.48,2.52,.35,blue,0,'宽屏')
  for(const i of range(16))a.box(-3.62+i*.28,-1.07,0,.25,.22,.19,sky,1,'长的一份')
  for(const i of range(9))a.box(1.09,-.62+i*.28,0,.22,.25,.21,gold,1,'宽的一份')
  if(inside)segment(a,-3.76,.72,2.08,0,cream,'已知长')
  else a.rod([.93,-.76,0],[.93,1.76,0],.052,cream,0,'已知宽')
  a.label(inside?16*n+' cm':'?',[ -1.52,.56,.32],0,.49)
  if(inside)segment(a,-3.76,.72,2.08,0,cream,'已知长')
  else a.rod([.93,-.76,0],[.93,1.76,0],.052,cream,0,'已知宽')
  a.label(inside?'?':9*n+' cm',[2.56,.49],0,.48)
  for(const i of range(n))a.ball(1.84+(i%4)*.59,-1.32+Math.floor(i/4)*.6,0,.19,green,2,'每份一厘米')
  result(a,inside?16*n+' : x = 16 : 9    x = '+9*n:'x : '+9*n+' = 16 : 9    x = '+16*n)
}
function golden(a:Stage){
  const f=(Math.sqrt(5)-1)/2
  segment(a,-3.91,3.91,1.61,0,sky,'全长')
  segment(a,-3.91,-3.91+7.82*f,.36,1,green,'较长段')
  segment(a,-3.91+7.82*f,3.91,.36,1,gold,'较短段')
  segment(a,-3.91,-3.91+7.82*(1-f),-.81,2,gold,'短段与长段之比')
  result(a,'短 : 长 = 长 : 全长 ≈ 0.618 : 1')
}
function graph(a:Stage,n:number,inverse:boolean){
  const xy=(v:number)=>[-3.32+v*.83,-1.36+(inverse?3.44/v:v*.43),.17]
  a.path([[-3.32,2.39],[-3.32,-1.36],[3.83,-1.36]],cream,0)
  for(let i=1;i<=8;i++){
    const p=xy(i)
    a.ball(p[0],p[1],.15,.093,sky,0,'横坐标 '+i)
    a.label(String(i),[p[0],-1.69],0,.33)
  }
  if(inverse)a.path(range(85).map(j=>xy(1+j/12)),green,1,.047,'反比例曲线')
  else a.rod(xy(0),xy(8),.046,gold,1,'过原点的直线的一部分')
  const p=xy(n)
  a.ring(p[0],p[1],.24,.21,gold,2,'当前点')
  a.rod([p[0],-1.36,0],p,.031,sky,2,'读数')
  result(a,inverse?'xy = 24   x = '+n+'   y = 24/'+n:'y = 3x    x = '+n+'    y = '+3*n)
}
function water(a:Stage,n:number){
  for(const [i,base] of [2,n].entries()){
    const x=i?2.16:-2.16,r=.47*Math.sqrt(base),h=6/base
    const m=a.drum(x,-1.41,0,r,h,i?green:sky,i,'固定体积')
    a.animate(i,t=>{m.scale.y=t;m.position.y=-1.41+t*h/2})
    const rim=a.ring(x,-1.41+h,0,r,gold,2,'底面积 '+base)
    rim.rotation.x=pi/2+.24
    m.rotation.x=.24
  }
  result(a,'底面积 × 水深 = 12    水深 = 12/'+n)
}
function map(a:Stage,n:number,reverse:boolean){
  const x=-3.28+n*.76
  a.box(0,.34,-.24,7.92,3.47,.14,blue,0,'地图')
  for(const p of [-3.28,x])a.ball(p,.64,.13,.18,gold,0,'地点')
  segment(a,-3.28,x,.64,1,cream,'图上距离')
  for(const i of range(n))a.box(-2.9+i*.76,-.72,0,.76,.28,.18,i%2?green:gold,2,'一厘米代表两千米')
  if(reverse)a.rod([-3.28,1.05,0],[x,1.05,0],.034,gold,1,'统一单位比较两段长度')
  else a.move(a.size(a.cart(-3.28,.98,red,1,'实地路线'),.27),2,[x,.98])
  a.label(n+' cm',[(x-3.28)/2,1.31],1,.45)
  result(a,reverse?n+' : '+n*200000+' = 1 : 200000':n+' × 200000 cm = '+2*n+' km')
}
function detail(a:Stage){
  for(const [i,k] of [1,4].entries()){
    const c=a.drum(i?1.71:-2.41,.32,0,k*.43,.31,i?green:sky,i,'零件端面')
    c.rotation.x=pi/2
    a.ring(i?1.71:-2.41,.32,.23,k*.17,gold,2,'圆孔')
  }
  result(a,'图上 8 cm : 实际 2 cm = 4 : 1')
}
function enlarge(a:Stage,n:number){
  const pts=[[-3.82,-1.16,0],[-2.89,-1.16,0],[-3.82,-.44,0]]
  for(const i of range(3))a.rod(pts[i],pts[(i+1)%3],.048,sky,0,'原图')
  const g=a.group(-.36,-1.16,0,1,'放大后')
  for(const [i,v] of pts.entries()){
    const next=pts[(i+1)%3]
    g.add(a.rod([v[0]+3.82,v[1]+1.16,0],[next[0]+3.82,next[1]+1.16,0],.027,gold))
  }
  a.animate(1,t=>g.scale.setScalar(1+(n-1)*t))
  for(let i=1;i<n;i++)a.rod([-.36+i*.93,-1.16,0],[-.36+i*.93,-1.16+(n-i)*.72,0],.027,green,2,'相同长度')
  result(a,'边长比 '+n+' : 1    面积比 '+n*n+' : 1')
}
function shadow(a:Stage,n:number){
  for(const [i,k] of [1,n].entries()){
    const x=i?-1.32:-3.98
    const top=-1.27+.73*k,end=x+.98*k
    a.rod([x,-1.27,0],[x,top,0],.092,sky,i,'直杆')
    segment(a,x,end,-1.27,i,gold,'影长')
    a.rod([x,top,0],[end,-1.27,0],.043,cream,2,'平行光线')
  }
  result(a,'3 : 4 = '+3*n+' : '+4*n)
}
function split(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.49
    for(const j of range(n)){
      const b=a.ball(x,1.98-j*.56,0,.25,i<2?sky:green,0,'一个单位')
      a.move(b,1,[x+(i<2?-.48:.48),1.74-j*.56])
    }
  }
  segment(a,-4.04,-1.39,-1.38,2,sky,'两份')
  segment(a,-.08,4.06,-1.38,2,green,'三份')
  result(a,n*5+' ÷ 5 = '+n+'    分得 '+2*n+' 和 '+3*n)
}
function lunch(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.44
    const g=a.group(x,.34,0,0,'一份样本')
    g.add(a.drum(0,0,0,.66,.16,cream))
    for(const j of range(3))g.add(a.ball(-.36+j*.36,.24,0,.17,green))
    a.animate(1,t=>g.rotation.x=t*.92)
    a.label('100 g',[x,-.91],1,.39)
  }
  segment(a,-.72*n,.72*n,-1.47,2,gold,'合计')
  result(a,'假设每 100 g 含 3 g    共 '+3*n+' g')
}
function menu(a:Stage){
  for(const i of range(5)){
    const x=(i-2)*1.73
    a.box(x,.38,-.17,1.54,2.69,.22,blue,0,'第'+(i+1)+'天')
    a.label('周'+'一二三四五'[i],[x,2.13],0,.41)
    for(const j of range(3))a.drum(x,1.22-.84*j,.1,.32,.18,[sky,green,gold][(i+j)%3],1,'候选菜品 '+((i+j)%3+1)).rotation.x=pi/2
  }
  a.ring(0,.37,.26,.39,red,2,'示例待复查项')
  result(a,'按天记录    对照资料    复查并调整')
}
export const ratioUpper:[string,Entry[]][]=[
  ['第五章',[
    adjust('不同单位的量作比 · 从路程到速度',['行驶小时数',1,6,3],['路程','时间','比值'],n=>({
      steps:['小车匀速行驶'+24*n+'千米。','用时'+n+'小时。','路程除以时间得到速度，每小时二十四千米。比值带有新的单位。'],demo:a=>speed(a,n)
    })),
    ['把两个小数的比化成最简整数比','比较 两条带子分别长零点三米和零点五米。','扩大 同时换算成分米，相当于两个数都乘十。','化简 现在是三比五，比值不变。',a=>simplify(a,true)],
    ['化简分数比 · 为什么先通分','原比 比较二分之一和三分之二。','通分 分别改写成六分之三和六分之四。','约去单位 每个小块都是六分之一，最简整数比是三比四。',a=>simplify(a,false)],
    adjust('比较两面旗帜的长宽比',['放大倍数',2,4,3],['原图','同步放大','网格'],n=>({
      steps:['第一面旗帜长三格，宽两格。','第二面旗帜的两条边同时放大到原来的'+n+'倍。','两面旗帜仍能划成三列两行相同形状的格子，长宽比相同。'],demo:a=>flags(a,n)
    })),
    ...[true,false].map(inside=>adjust(inside?'解比例 · 已知屏幕长求宽':'解比例 · 已知屏幕宽求长',['每份厘米数',2,8,5],['屏幕','内外项','解出'],n=>({
      steps:[inside?'长为'+16*n+'厘米，宽未知。':'宽为'+9*n+'厘米，长未知。','长宽比为十六比九。根据比例的基本性质，两个外项的积等于两个内项的积。',inside?'已知长乘九再除以十六，宽为'+9*n+'厘米。':'已知宽乘十六再除以九，长为'+16*n+'厘米。'],demo:a=>solve(a,n,inside)
    }))),
    ['阅读 · 黄金比的两组线段','整段 取一条线段，用一个点把它分成长短两段。','第一次比 用较长一段除以全长。','第二次比 用较短一段除以较长一段。两个比值相等时，比值约是零点六一八。',golden],
    adjust('相同水量 · 底面积和水深成反比例',['右边底面积',2,9,5],['体积','换容器','乘积'],n=>({
      steps:['左边圆柱容器的底面积为二，水深为六，水的体积为十二。','把同样多的水放进底面积为'+n+'的圆柱容器。','水深是十二除以'+n+'。底面积与水深的乘积保持不变。'],demo:a=>water(a,n)
    })),
    ...[false,true].map(inv=>adjust(inv?'反比例图象 · 积相同的点':'正比例图象 · 过原点的直线',['横坐标',1,8,4],['描点','连线','读图'],n=>({
      steps:[inv?'横纵坐标的乘积都等于二十四。':'纵坐标始终等于横坐标的三倍。',inv?'在横坐标为正的范围内，图象是一条逐渐下降的曲线。':'图上这些点都落在经过原点的一条直线上。',inv?'横坐标为'+n+'时，纵坐标等于二十四除以'+n+'。':'横坐标为'+n+'时，纵坐标是'+3*n+'。'],demo:a=>graph(a,n,inv)
    }))),
    ...[true,false].map(rev=>adjust(rev?'求数值比例尺 · 先统一单位':'量地图求实地距离',['图上距离（厘米）',2,8,5],['地图','距离','换算'],n=>({
      steps:[rev?'两地实际相距'+2*n+'千米。':'比例尺是一比二十万。','图上量得'+n+'厘米。',rev?'实际距离化成'+n*200000+'厘米，图上距离与实际距离化简为一比二十万。':'每厘米代表实际两千米，两地相距'+2*n+'千米。'],demo:a=>map(a,n,rev)
    }))),
    ['放大比例尺 · 图纸比实物大','实物 小零件外径二厘米。','放大 在图纸上画成八厘米。','顺序 图上距离比实际距离是四比一，里面的小圆孔也按相同比例放大。',detail],
    adjust('等比放大 · 面积也只变这么多吗',['边长倍率',2,4,3],['原图','放大','比较'],n=>({
      steps:['记住直角三角形的两条直角边。','两条边都变成原来的'+n+'倍，形状保持不变。','底和高同时变大，所以面积变为原来的'+n*n+'倍。反向比较就是缩小。'],demo:a=>enlarge(a,n)
    })),
    adjust('用影长和正比例关系测高',['影长倍率',2,5,4],['参照物','目标','同一时刻'],n=>({
      steps:['在水平地面上，三米直杆的影长四米。','同一地点同时测得另一根直杆影长'+4*n+'米。','光线平行时，高与影长成正比例，所以另一根杆高'+3*n+'米。'],demo:a=>shadow(a,n)
    })),
    adjust('按二比三分配 · 先求每一份',['每份数量',2,6,4],['总数','份数','分配'],n=>({
      steps:['要把'+5*n+'颗珠子按二比三分配。','共有五份，平均每份'+n+'颗。','两份有'+2*n+'颗，三份有'+3*n+'颗。两组相加应等于原来的总数。'],demo:a=>split(a,n)
    })),
  ]],
  ['综合与实践',[
    adjust('午餐调查 · 每百克的数据怎样换算',['样本份数',1,5,3],['样本','单位','换算'],n=>({
      steps:['假设每百克样本含某种成分三克。','现在有'+n+'份，每份一百克。','总共含'+3*n+'克。实际调查要按食物标签和称量结果换算。'],demo:a=>lunch(a,n)
    })),
    ['小组实践 · 整理一周午餐记录','记录 每列代表一天。先记录食物名称和实际份量。','归类 同色圆片表示同类候选菜品。逐日核对数据来源和统计单位。','复查 对照学校提供的标准检查，标出待复查项目。调整后再计算，请老师和营养师核验。',menu],
  ]],
]
