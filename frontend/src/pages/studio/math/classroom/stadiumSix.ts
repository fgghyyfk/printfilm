import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,cream,red,blue,wood,range,pi } from './stage.ts'
import { adjust,result,segment,type Stage } from './mathLab.ts'

// 按中心线计算的教学模型，题设尺寸不作竞赛场地标准。
function loop(a:Stage,r:number,s:number,color:number){
  for(const d of [-1,1]){
    a.rod([-2,.28+d*r,0],[2,.28+d*r,0],.051,color,s,'直道')
    const bend=a.solid(new a.T.TorusGeometry(r,.054,10,48,pi),color,[2*d,.28,0],s,'弯道')
    bend.rotation.z=-pi/2*d
  }
}
function path(r:number,u:number){
  const arc=pi*r
  const d=u*(8+2*arc)
  if(d<4)return [-2+d,.28+r,.16]
  if(d<4+arc)return [2+r*Math.sin((d-4)/r),.28+r*Math.cos((d-4)/r),.16]
  if(d<8+arc)return [2-(d-4-arc),.28-r,.16]
  const theta=(d-8-arc)/r
  return [-2-r*Math.sin(theta),.28-r*Math.cos(theta),.16]
}
function track(a:Stage){
  for(const d of [-1,1]){
    segment(a,-2,2,.28+d*1.51,0,green,'直道')
    const turn=a.solid(new a.T.TorusGeometry(1.51,.073,10,52,pi),gold,[2*d,.28,0],1,'半圆')
    turn.rotation.z=-d*pi/2
    a.move(turn,2,[0,.28])
  }
  result(a,'一圈长 = 2L + 2πr')
}
function radius(a:Stage,n:number){
  loop(a,1.11,0,sky)
  const r=1.11+n*.24
  loop(a,r,1,gold)
  for(const i of [0,1]){
    const v=i?r:1.11
    const dot=a.ball(-2,.28+v,.16,.138,i?gold:sky,2,'半径 '+(i?'r+'+n:'r'))
    a.animate(2,t=>dot.position.fromArray(path(v,t)))
  }
  result(a,'弯道差 = 2π × '+n+' ≈ '+(2*3.14*n).toFixed(2)+' m')
}
function stagger(half:boolean):LessonScene{
  return a=>{
    const base=1.12
    for(const i of range(3)){
      const r=base+i*.39
      loop(a,r,0,[green,sky,gold][i])
      const shift=(half?1:2)*pi*(r-base)
      const marker=a.ball(-2,.28+r,.14,.139,cream,0,'第'+(i+1)+'道起点')
      a.animate(1,t=>marker.position.fromArray(path(r,t*shift/(8+2*pi*r))))
      const p=path(r,half?.5:1)
      a.box(p[0],p[1],.21,.093,.37,.08,red,2,'终点线')
    }
    result(a,half?'半圈前移 π × 半径差':'一圈前移 2π × 半径差')
  }
}
function relay(a:Stage){
  const r=1.51
  loop(a,r,0,blue)
  const baton=a.box(-2,.28+r,.21,.19,.59,.21,gold,1,'接力棒')
  a.animate(1,t=>baton.position.fromArray(path(r,t)))
  for(const i of range(4)){
    const p=path(r,i/4)
    const post=a.drum(p[0],p[1],.18,.196,.11,[green,red,sky,cream][i],2,'第'+(i+1)+'棒')
    post.rotation.x=pi/2
    a.label(String(i+1),[p[0],p[1],.41],2,.32,'#11293f')
  }
  result(a,'4 × 100 m = 400 m')
}
function distance(a:Stage){
  loop(a,1.42,0,sky)
  a.box(-2,1.7,.1,.11,.55,.08,cream,0,'终点线')
  const runner=a.ball(-2,1.7,.16,.18,gold,1,'两百米起点')
  a.animate(1,t=>runner.position.fromArray(path(1.42,t/3)))
  const moving=a.ball(0,0,.16,.129,red,2,'余下的三分之二圈')
  a.animate(2,t=>moving.position.fromArray(path(1.42,1/3+2*t/3)))
  result(a,'300 − 200 = 100 m')
}
function scale(a:Stage){
  a.box(0,.27,0,7.6,3.8,.14,green,0,'长方形操场')
  segment(a,-3.8,3.8,2.35,1,gold,'图长十二厘米')
  a.rod([4.05,-1.63,0],[4.05,2.17,0],.059,gold,1,'图宽六厘米')
  for(const i of range(7))a.box(-2.85+i*.95,.27,.19,.048,3.8,.09,cream,2,'间隔十五米')
  result(a,'1 : 1000    12 cm × 6 cm')
}
function pit(a:Stage,n:number){
  const l=n*.44
  a.box(-1.89,.28,0,4.39,.71,.09,red,0,'示意助跑区')
  a.box(.19,.28,.06,.12,.74,.07,cream,0,'起跳线')
  const sand=a.box(.49,.28,.11,l,1.32,.15,wood,1,'沙坑')
  a.animate(1,t=>{sand.scale.x=t;sand.position.x=.49+l*t/2})
  for(const i of range(n))a.rod([.49+i*.44,-.39,.25],[.49+i*.44,.95,.25],.017,gold,2,'一米宽的小条')
  result(a,'S = '+n+' × 3 = '+n*3+' m²')
}
function high(a:Stage){
  const pad=a.box(1.49,-.56,0,3.63,.64,1.21,sky,0,'垫子')
  pad.rotation.x=.29
  for(const d of [-1,1])a.drum(1.49+d*1.94,.57,0,.081,3.31,cream,1,'立柱')
  const bar=a.rod([-.53,.07,0],[3.52,.07,0],.051,red,2,'横杆')
  a.move(bar,2,[1.49,1.56])
  a.move(a.size(a.actor(-3.29,-.23,green,0,'参照人物'),.91),1,[-2.09,-.23])
  result(a,'俯视看占地    正视看高度')
}
function sector(a:Stage,n:number){
  const angle=n*pi/180
  a.ring(-2.84,.39,.21,.56,cream,0,'圆形区域')
  for(const d of [-1,1])a.rod([-2.84,.39,0],[-2.84+6*Math.cos(angle/2),.39+d*6*Math.sin(angle/2),0],.042,sky,1,'扇形半径')
  a.solid(new a.T.RingGeometry(.57,6,64,1,-angle/2,angle),green,[-2.84,.39,-.18],2,'圆环扇形')
  result(a,'面积 = '+n+'° / 360° × π(R² − r²)')
}
function plan(a:Stage){
  loop(a,1.74,0,cream)
  const g=a.group(0,.29,0,0,'活动区域一')
  g.add(a.box(0,0,0,3.12,1.09,.24,blue))
  const h=a.group(.27,.58,.16,1,'活动区域二')
  h.add(a.box(0,0,0,1.68,1.88,.26,gold))
  const mark=a.ring(.21,.41,.41,.76,red,1,'发生重叠')
  a.actions.push(s=>mark.visible=s===1)
  a.move(g,2,[-1.42,.28]);a.move(h,2,[1.76,.28])
  result(a,'比较平面位置与活动时段')
}
export const stadiumSix:[string,Entry[]][]=[
  ['综合与实践',[
    ['设计跑道 · 两个半圆拼成整圆','直道 先画两段同样长的平行直道。','弯道 两端各接一个半圆，半径相等。','拼合 两个半圆平移到一起，正好拼成一个圆。用两倍直道长加圆周长求一圈的长度。',track],
    adjust('里外两道一圈的长度差',['半径相差（米）',1,3,1],['内圈','外圈','相减'],n=>({
      steps:['按两条直道等长、弯道为半圆的模型计算。','外侧弯道的半径多'+n+'米，直道长度保持不变。','两圈长度相差两倍圆周率乘半径差。圆周率取三点一四，相差约'+(6.28*n).toFixed(2)+'米。'],
      demo:a=>radius(a,n)
    })),
    ['同一终点 · 一圈起跑线为什么错开','对齐 模型中先让三条跑道的起点对齐。','补偿 外圈要多跑两个半圆的长度差，因此沿跑道向前移动起点。','比较 终点相同，每道起点前移的长度等于一整圈弯道的长度差。',stagger(false)],
    ['同一终点 · 只经过一个弯道','半圈 这次只跑一段直道和一段半圆弯道。','错开 外道只多出一个半圆的长度差。','对比 与跑一整圈相比，需要的前移量也减半。',stagger(true)],
    ['接力赛 · 沿跑道量四段','一圈 把四百米看成完整的一圈。','沿线测量 接力棒沿弯道和直道前进，量的是沿跑道走过的距离。','等分 示意图中每经过一百米做一个标记，四段合计四百米。',relay],
    ['三百米跑道怎样量出两百米','终点 一圈三百米，先选定终点。','起点 从终点沿跑步方向走一百米，放下起点标记。','检验 再向前到达终点，剩余的长度正好是两百米。',distance],
    ['按比例画操场的平面图','实地 假设长方形场地长一百二十米，宽六十米。','换算 比例尺一比一千，图上一厘米表示实地十米。','作图 在纸上画长十二厘米、宽六厘米的长方形，检查长宽比。',scale],
    adjust('跳远沙坑的长方形模型',['假设长度（米）',6,9,8],['形状','尺寸','面积'],n=>({
      steps:['在俯视图里区分助跑区与沙坑。这里只用假设尺寸做数学练习。','把沙坑看作长方形，假设长'+n+'米，宽三米。','每米长的一条面积为三平方米，整块面积为'+n*3+'平方米。'],
      demo:a=>pit(a,n)
    })),
    ['跳高区示意图要从哪面看','垫子 先看垫子的长和宽，俯视适合比较占地范围。','立柱 正视时能看清两根立柱的高度。','横杆 看横杆向上移动，正面观察能看到高度改变。拖动空白处再从上方看。',high],
    adjust('圆与扇形的面积怎样分开算',['示意圆心角',20,40,30],['圆形','扇形','扣除重叠'],n=>({
      steps:['先画一个小圆，作为内边界。这里使用假设角度，不作比赛规格。','沿两条射线画一个'+n+'度的扇形。','绿色区域等于大扇形减去小扇形。两个扇形的圆心角相同。'],
      demo:a=>sector(a,n)
    })),
    ['活动区域会不会重叠','第一块 在平面图上画出第一块活动范围。','第二块 再叠上另一块范围，找出交叠的部分。','调整 试着移动两个区域。图形分开只是第一步，还要考虑时段、路线，交给体育老师核验。',plan],
  ]],
]
