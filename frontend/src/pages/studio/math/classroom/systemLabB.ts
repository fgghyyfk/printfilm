import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { sky,green,gold,red,cream,wood,range,pi } from './stage.ts'

const grain=[[3,2,1],[2,3,1],[1,2,3]],weights=[9.25,4.25,2.75]
function harvest(a:Stage,k:number,verify:boolean){
  const row=grain[k]
  let pos=0,total=0
  for(const [i,count] of row.entries())for(const j of range(count)){
    const x=-3.216+1.282*pos++
    const v=weights[i],color=[gold,green,sky][i]
    const bundle=a.group(x,.681,.12,verify?0:i,'上中下'[i]+'禾第'+(j+1)+'束')
    for(const d of [-1,0,1]){
      bundle.add(a.rod([d*.087,-.688,0],[d*.204,.652,0],.046,wood),a.ball(d*.204,.732,0,.128,color))
    }
    bundle.add(a.drum(0,0,0,.238,.164,color))
    if(verify){
      segment(a,-3.59+total*.184,-3.59+(total+v)*.184,-1.317,1,color,'本束产量')
      a.label(String(v),[x,-.488],1,.317)
    }else a.move(bundle,i,[x,.528],.466)
    total+=v
  }
  if(verify){
    a.move(a.ball(-3.59,-1.31,.224,.151,cream,2,'累计产量'),2,[-3.59+.184*total,-1.31])
    result(a,'合计 '+total+' 斗')
  }else result(a,row[0]+'x + '+row[1]+'y + '+row[2]+'z = '+total)
}
function eliminate(a:Stage,second:boolean){
  const rows=second?[[0,5,1,24],[0,4,8,39],[0,0,4,11]]:[[3,2,1,39],[6,9,3,102],[0,5,1,24]]
  for(const [s,row] of rows.entries()){
    for(const [j,v] of row.entries()){
      const x=(j-1.5)*1.746,y=1.337-s*1.302
      const token=bead(a,x,y,String(v),s,v===0?red:[gold,green,sky,cream][j],['上禾系数','中禾系数','下禾系数','斗数'][j])
      a.size(token,1.203)
      a.move(token,s,[x,y],.478)
      if(!s)a.label(['x','y','z','合计'][j],[x,2.046],0,.303)
    }
  }
  result(a,second?'4z = 11，z = 2.75':'3 × 第二行 − 2 × 第一行')
}
function free(a:Stage,n:number){
  const p=(t:number)=>[t*.914,.297+t*.469,.337*t]
  const first=a.box(0,.297,0,6.91,2.361,.05,0x387ba1,0,'第一张平面示意')
  const second=a.box(0,.297,0,6.91,2.386,.059,0x356858,1,'第二张平面示意')
  const dir=new a.T.Vector3(.914,.469,.337).normalize()
  for(const [i,plane] of [first,second].entries()){
    if(plane instanceof a.T.Mesh){
      plane.material.transparent=true
      plane.material.opacity=.48
      plane.material.depthWrite=false
    }
    plane.quaternion.setFromUnitVectors(new a.T.Vector3(1,0,0),dir)
    plane.rotateX(i?1.157:-.584)
  }
  a.rod(p(-3.11),p(3.11),.082,gold,1,'公共解所在直线')
  const [x,y,z]=p(-3)
  a.move(a.ball(x,y,z,.204,cream,2,'取参数'+n),2,p(n))
  result(a,'(x, y, z) = ('+(n+3)+', '+(n*2+2)+', '+n+')')
}
function circleLine(a:Stage,n:number){
  const k=.532,r=Math.sqrt(5)
  a.ring(0,.216,0,k*r,sky,0,'半径为根号五的圆')
  const p=(x:number)=>[x*k,.216+(x+n)*k,.061]
  a.rod(p(Math.max(-7,-3.54-n)),p(Math.min(7,3.541-n)),.046,green,1,'斜率为一的直线')
  const delta=10-n*n
  if(delta>=0){
    for(const d of [-1,1]){
      const x=(-n+d*Math.sqrt(delta))/2
      a.move(a.ball(0,.216,.24,.128,gold,2,'一组实数解'),2,p(x))
    }
  }else a.rod([0,.216,.167],p(-n/2),.044,red,2,'圆心到直线的距离大于半径')
  result(a,n===1?'解集 {(1,2), (−2,−1)}':delta>0?'Δ > 0 · 两个交点':'Δ < 0 · 无公共点')
}
function twoCircles(a:Stage){
  const p=(x:number,y:number)=>[(x-.5)*0.973,(y-.75)*0.973+.183,.142]
  for(const [i,[x,y,r]] of [[0,0,Math.sqrt(2)],[1,2,1]].entries()){
    const [u,v]=p(x,y)
    a.ring(u,v,0,r*0.973,i?gold:sky,0,'圆心位于'+x+'，'+y)
    a.ball(u,v,.12,.079,cream,0,'圆心')
  }
  a.rod(p(-2,2.5),p(2.935,.0325),.039,green,1,'相减得直线')
  for(const [x,y] of [[1,1],[.2,1.4]])a.move(a.ball(0,.23,.31,.123,red,2,'代回两式的公共点'),2,p(x,y))
  result(a,'x + 2y = 3 · (1,1) 或 (0.2,1.4)')
}
function wireFrame(a:Stage){
  const g=a.group(0,.198,.14,0,'长方体的十二条棱')
  g.rotation.x=.436
  a.animate(2,t=>{g.rotation.y=.287+pi*t*.729})
  const dims=[1.704,1.136,1.3632]
  for(const i of range(3))for(const d of [-1,1])for(const e of [-1,1]){
    const p=(k:number)=>dims.map((v,j)=>v*(j===i?k:j===(i+1)%3?d:e))
    const bar=a.rod(p(-1),p(1),.057,[sky,gold,green][i],0,'长高宽'[i]+'方向四条棱')
    g.add(bar)
    a.animate(i,t=>{bar.scale.y=t})
  }
  result(a,'4 × (27 + 10) = 148 cm')
}
export const systemLabB:Entry[]=[
  adjust('三种禾束怎样列成三元方程组',['第几组记录',1,3,1],['上禾','中禾','下禾'],n=>{
    const [u,v,w]=grain[n-1]
    return {steps:['第'+n+'组有上禾'+u+'束，用第一个未知数表示上禾每束的产量。','加入中禾'+v+'束，添上第二项。','最后还有下禾'+w+'束，三种合计'+[39,34,26][n-1]+'斗。'],demo:a=>harvest(a,n-1,false)}
  }),
  ['方程术 · 让第一列变成零','首行 第一行三个系数是三、二、一，总量三十九。','倍乘 第二行先乘三，得到六、九、三和一百零二。','消元 减两倍第一行，消去上禾，剩五份中禾加一份下禾等于二十四。',a=>eliminate(a,false)],
  ['再消中禾 · 为什么要整行运算','第一条 五份中禾加一份下禾是二十四斗。','第二条 用第三组的三倍减第一组，得到四份中禾加八份下禾是三十九斗。','消元 第二条乘五减第一条乘四，再同除以九，得到四份下禾十一斗。',a=>eliminate(a,true)],
  adjust('回代 · 每束产量要满足全部三式',['检验第几组',1,3,3],['已解','回代','检查'],n=>({steps:['按顺序回代，得到每束上禾九点二五斗，中禾四点二五斗，下禾二点七五斗。','用第'+n+'组束数乘每束产量，再相加。','总量是'+[39,34,26][n-1]+'斗，和记录相同。三个方程都要检验。'],demo:a=>harvest(a,n-1,true)})),
  adjust('两个方程三个未知数 · 用参数沿交线取解',['第三个未知数',-3,3,1],['平面','交线','取值'],n=>({steps:['第一个方程要求第一个数减第二个数加第三个数等于一。','再要求前两数之和减第三个数的三倍等于五，两平面相交。','令第三个数为'+n+'，其余两数依次为'+(n+3)+'和'+(2*n+2)+'。参数可取任意实数，所以有无限多组解。'],demo:a=>free(a,n)})),
  adjust('直线与圆组成方程组 · 平移后有几组解',['直线纵截距',-4,4,1],['圆','直线','代入'],n=>({steps:['圆心在原点，半径是根号五。','直线的纵坐标等于横坐标加上'+n+'。',n===1?'代入后解得横坐标一或负二，对应纵坐标二或负一。':Math.abs(n)>3?'代入后二次方程判别式为负，没有实数解。':'代入后判别式为正，得到两对坐标。'],demo:a=>circleLine(a,n)})),
  ['两个二次方程相减 · 公共点在哪条直线上','观察 两个圆的方程中，横坐标平方和纵坐标平方的系数各自相同。','相减 展开再相减，得到横坐标加纵坐标的两倍等于三。','代回 把直线方程和第一个圆联立，得到两个交点，还要核对第二个圆。',twoCircles],
  ['合伙买羊 · 两次还差的钱如何抵消','记录 每人出五钱还差四十五钱，改为每人出七钱只差三钱。','求人数 两次总出资相差四十二钱，每人多出两钱，说明有二十一人。','回代 二十一人各出五钱再加上四十五钱，羊价是一百五十钱。',a=>{
    for(const i of range(2)){
      const p=-3.594+(i?147:105)*.048
      segment(a,-3.594,p,1.507-i*1.377,0,sky,'已出资')
      segment(a,p,3.606,1.507-i*1.377,0,gold,'所欠差额')
    }
    for(const j of range(21))a.move(a.ball(1.449+j*.096,.829,.14,.114,green,1,'每人多出两钱'),1,[(j-10)*.342,-.848])
    segment(a,-3.594,3.606,-1.566,2,cream,'羊价')
    result(a,'(45 − 3) ÷ (7 − 5) = 21 人')
  }],
  ['不必求出每个单价 · 整体消元求价差','配平 甲清单乘三，乙清单乘五，两边练习本都变成十五个。','相减 乙减甲，多出十四个夹子，少十四支笔，费用多八十四元。','整体 十四倍的单价差是八十四元，所以每个夹子比每支笔贵六元。',a=>{
    for(const i of range(2))for(const j of range(15)){
      const b=a.book((j-7)*.472,1.538-i*1.064,0,sky,0,'一本练习本')
      a.size(b,.281)
      a.animate(1,t=>{b.position.y=1.538-i*1.064+(i?.532:-.532)*t;b.scale.setScalar(.281-.245*t)})
    }
    for(const j of range(14)){
      const x=(j-6.5)*.491
      a.box(x,.319,0,.407,.611,.183,gold,1,'夹子')
      a.move(a.drum(x,-1.373,0,.079,.731,green,1,'签字笔'),2,[x,-.528,.267])
    }
    result(a,'(5 × 48 − 3 × 52) ÷ 14 = 6 元')
  }],
  ['长方体框架 · 不求长和宽也能算铁丝','底面 体积一千八百立方厘米，高十厘米，底面积是一百八十平方厘米。','侧面 总表面积九百平方厘米，扣掉两个底面，侧面积除以高得到底面周长五十四厘米。','十二棱 长与宽的和是二十七厘米，长宽高的和乘四，铁丝长一百四十八厘米。',wireFrame],
  ['从原子个数守恒确定最简整数比','观察 左边一对氧原子，右边每一组只有一个氧原子。','配对 右边要有两组，每组还需一个镁原子。','核对 左右两种小球各自数目相同，系数约成最简整数比二比一比二。',a=>{
    for(const d of [-1,1]){
      const oxygen=a.ball(-1.541,.284+d*.368,0,.367,sky,0,'氧原子')
      a.move(a.ball(-3.214,.284+d*.746,0,.397,cream,1,'镁原子'),2,[1.571,.284+d*.814])
      a.move(oxygen,1,[2.33,.284+d*.814,.128])
      a.rod([1.571,.284+d*.814,0],[2.33,.284+d*.814,0],.112,gold,2,'计数配对')
    }
    result(a,'2 Mg + O₂ → 2 MgO')
  }],
]
