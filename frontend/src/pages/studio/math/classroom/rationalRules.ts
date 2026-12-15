import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,cream,green,blue,navy,wood,range,pi } from './stage.ts'
import { adjust,axis,chip,result,segment,signed,type Stage } from './mathLab.ts'

function cancel(n:number):LessonScene{
  return a=>{
    const m=4
    for(const [row,count] of [m,n].entries()){
      for(const j of range(count)){
        const x=(j-2.5)*1.04
        const g=chip(a,x,row?-.54:1.49,row?-1:1,row)
        if(j<Math.min(m,n))a.animate(2,t=>{
          g.position.y=(row?-.54:1.49)+(row?1:-1)*t*1.015
          g.scale.setScalar(1-t)
        })
      }
    }
    a.label('+'+m,[-3.74,1.49],0,.52)
    a.label('−'+n,[-3.74,-.54],1,.52)
    result(a,'4 + (−'+n+') = '+signed(m-n))
  }
}
function walk(steps:number[],text:string):LessonScene{
  return a=>{
    const locations=[0]
    for(const n of steps)locations.push(locations.at(-1)!+n)
    const min=Math.min(-1,...locations),max=Math.max(1,...locations)
    const x=axis(a,min,max,-.76)
    const g=a.size(a.cart(x(0),-.31,sky,0,'所在位置'),.64)
    for(const [i,n] of steps.entries()){
      const left=x(locations[i]),right=x(locations[i+1]),y=.51+i*.88
      if(n){
        segment(a,left,right,y,i,[green,gold,red][i],'位移 '+signed(n))
        const head=a.solid(new a.T.ConeGeometry(.159,.33,8),cream,[left,y,0],i,'方向')
        head.rotation.z=-Math.sign(n)*pi/2
        a.move(head,i,[right,y])
      }else a.ring(left,y,0,.164,gold,i,'原地不动')
      a.label((n>0?'+':'')+signed(n),[(left+right)/2,y+.34],i,.39)
    }
    a.actions.push((s,t)=>g.position.x=x(locations[s]+t*steps[s]))
    result(a,text)
  }
}
function swap(a:Stage){
  for(const [row,pair] of [[-2,5],[5,-2]].entries()){
    const y=1.54-row*1.64
    a.rod([-3.69,y,0],[3.69,y,0],.033,cream,0,'轨道')
    const dot=a.ball(-1.5,y,0,.21,row?gold:sky,0,'终点')
    const m=.81*pair[0],n=.81*pair[1]
    a.move(dot,0,[-1.5+m,y],.36)
    a.animate(1,t=>{dot.position.x+=n*t;dot.position.y+=1.16*t*(1-t)})
    a.label(pair.map(signed).join(' , '),[-2.93,y-.58],0,.45)
  }
  a.rod([.93,-.54,0],[.93,2.03,0],.044,green,2,'和相同')
  result(a,'−2 + 5 = 5 + (−2) = 3')
}
function associate(a:Stage){
  for(const [i,n] of [5,-3,-5].entries()){
    for(const j of range(Math.abs(n))){
      const g=chip(a,(i-1)*2.68,1.86-.71*j,n,0)
      if(i!==1){
        a.move(g,1,[(i-1)*.41,1.86-.71*j])
        a.animate(2,t=>g.scale.setScalar(1-t))
      }else a.move(g,1,[-3.13,1.38-.71*j],.42)
    }
    a.label(signed(n),[(i-1)*2.68,2.46],0,.48)
  }
  result(a,'5 − 3 − 5 = (5 − 5) − 3 = −3')
}
function bags(a:Stage){
  for(const [i,n] of [1,-2,3,-1].entries()){
    const x=(i-1.5)*2.06
    const sack=a.group(x,-.18,0,0,'粮袋')
    sack.add(a.drum(0,0,0,.65,1.41,wood),a.ball(0,.54,0,.65,wood),a.drum(0,1.12,0,.24,.34,gold))
    a.label(String(10+n),[x,0,.82],0,.61)
    const v=a.box(x,1.41,0,.37,.23*Math.abs(n),.39,n<0?red:sky,1,'与十千克的差')
    a.animate(1,t=>{v.scale.y=t;v.position.y=1.41+n*.115*t})
    a.label((n>0?'+':'')+signed(n),[x,-1.38],1,.54)
  }
  segment(a,-3.81,3.81,-1.75,2,green,'共多一千克')
  result(a,'4 × 10 + (1 − 2 + 3 − 1) = 41 kg')
}
function removeNegative(a:Stage){
  for(const i of range(2))chip(a,-2+i*.87,.45,1,0)
  for(const i of range(3)){
    const x=.04+i*.92
    chip(a,x,.45,1,1)
    const debt=chip(a,x,-.41,-1,1)
    a.move(debt,2,[3.49,1.74-i*.78],.73)
  }
  a.box(0,-1.14,-.42,5.35,.12,1.21,wood,0,'操作盘')
  result(a,'2 − (−3) = 2 + 3 = 5')
}
function difference(a:Stage){
  const x=axis(a,-5,4,-.48)
  a.ball(x(-4),-.48,0,.21,sky,0,'最低温')
  a.move(a.ball(x(-4),-.48,0,.21,red,1,'最高温'),1,[x(3),-.48],1.57)
  segment(a,x(-4),x(3),.79,2,gold,'温差')
  result(a,'3 − (−4) = 7°C')
}
function ancient(a:Stage){
  const board=a.box(0,.23,-.26,7,3.02,.14,cream,0,'算筹盘')
  board.rotation.z=.012
  for(const [i,n] of [4,3].entries())for(const j of range(n)){
    const x=(i?1:-1)*2.06+(j-1.5)*.38
    const rod=a.drum(x,.29,.12,.071,1.31,i?navy:red,i,i?'负筹':'正筹')
    if(j<3){
      a.move(rod,2,[j*.71-1.06+i*.19,.29])
      a.animate(2,t=>rod.scale.setScalar(1-t*t))
    }
  }
  result(a,'4 + (−3) = 1')
}
function groups(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.65
    for(const j of range(2))a.move(chip(a,x,1.88,-1,i),i,[x+(j-.5)*.75,.39])
    a.ring(x,.39,.01,1.04,sky,i,'一组负二')
  }
  result(a,'3 × (−2) = −6')
}
function parity(n:number):LessonScene{
  return a=>{
    a.rod([-3.73,.24,0],[3.78,.24,0],.044,cream)
    const arrow=a.group(0,.24,.18,0,'乘积的方向')
    arrow.add(a.rod([0,0,0],[2.68,0,0],.121,sky))
    const head=a.solid(new a.T.ConeGeometry(.32,.61,12),gold,[2.91,0,0],0)
    head.rotation.z=-pi/2;arrow.add(head)
    a.label('−',[-4.09,.24],0,.62)
    a.label('+',[4.09,.24],0,.62)
    for(const i of range(n))chip(a,(i-(n-1)/2)*.83,2.06,-1,1)
    a.animate(1,t=>arrow.rotation.y=pi*n*t)
    a.ball(n%2?-3.29:3.29,.24,0,.22,n%2?red:green,2,'最终符号')
    result(a,range(n).map(()=>'(-1)').join(' × ')+' = '+(n%2?'−1':'1'))
  }
}
function zero(a:Stage){
  const x=axis(a,-4,4,-.28)
  for(const n of [-3,2,4]){
    a.move(a.ball(x(n),-.28,.14,.17,n<0?red:sky,0,'因数 '+signed(n)),1,[0,-.28],.62)
  }
  a.ring(0,-.28,.11,.47,gold,2,'乘积为零')
  result(a,'(−3) × 2 × 0 × 4 = 0')
}
function inverse(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.11
    a.box(x,.51,-.21,1.03,.71,.24,navy,0,'六分之一')
    if(i<3)a.box(x,.51,.11,1.03,.71,.29,red,0,'负的二分之一')
    else a.move(a.box(x,1.81,.11,1.03,.71,.29,red,1,'两份'),1,[x,.51])
  }
  a.move(a.ring(-2,.49,.47,1.11,gold,2,'变为正一'),2,[0,.49]).userData.scale.x=3.24
  result(a,'(−1/2) × (−2) = 1')
}
function turnArray(a:Stage){
  const g=a.group(0,.41,0,0,'负筹长方阵')
  for(const i of range(6))g.add(chip(a,.81*(i%3-1),.81*(Math.floor(i/3)-.5),-1,0))
  a.animate(1,t=>g.rotation.z=pi*t/2)
  for(const j of [-1,0,1])a.box(0,.41+j*.81,-.31,1.76,.73,.19,blue,2,'每排两个')
  result(a,'2 × (−3) = 3 × (−2) = −6')
}
function distribute(a:Stage){
  for(const [i,n] of [3,-2].entries()){
    for(const j of range(2)){
      for(const k of range(Math.abs(n))){
        const x=-1.84+(i*3+k)*.92,y=1.13-j*.89
        const g=chip(a,x,y,n,j)
        a.move(g,2,[x+(i?1.02:-1.02),y])
      }
    }
  }
  result(a,'2 × (3 − 2) = 6 − 4 = 2')
}
function pairs(a:Stage){
  for(const [i,n] of [-4,3,-.25].entries()){
    const d=chip(a,2.73*(i-1),.39,n,0)
    const label=a.label(signed(n),[d.position.x,1.38],0,.57)
    const x=i===1?2.39:i===0?-2.21:-.67
    a.move(d,1,[x,.39],i===2?-.96:.33)
    a.move(label,1,[x,1.38])
  }
  a.ring(-1.44,.39,0,1.26,gold,2,'乘积等于一')
  result(a,'(−4) × (−0.25) × 3 = 3')
}
function divide(a:Stage){
  for(const j of range(8)){
    const x=(j-3.5)*.83
    const coin=chip(a,x,1.66,-1,0)
    a.move(coin,1,[(j%4-1.5)*1.91,.34-.73*Math.floor(j/4)])
  }
  for(const i of range(4))a.ring((i-1.5)*1.91,-.02,0,.79,sky,2,'每组负二')
  result(a,'(−8) ÷ 4 = −2')
}
function denominator(a:Stage){
  const x=axis(a,-1,1,-.22,.5)
  segment(a,0,x(.5),.71,0,sky,'一半')
  a.move(a.ball(x(.5),-.22,0,.21,gold,0,'分母变号'),1,[x(-.5),-.22],1.37)
  segment(a,0,x(-.5),.71,2,red,'负二分之一')
  result(a,'2 / (−4) = −2 / 4 = −1/2')
}
function chain(a:Stage){
  for(const i of range(6)){
    const g=chip(a,(i-2.5)*.91,1.76,1,0)
    if(i<2)a.move(g,1,[-.81+i*1.62,.48])
    else a.animate(1,t=>g.scale.setScalar(1-t))
    if(i<2){
      for(const j of range(2))a.move(chip(a,-.81+i*1.62,.48,-1,2),2,[-.81+i*1.62,-.62-j*.71])
    }
  }
  result(a,'6 ÷ 3 × (−2) = 2 × (−2) = −4')
}
function history(a:Stage){
  for(const [i,h] of [2,1,0,-1,-2].entries()){
    const x=1.83*(i-2),s=i>3?2:i===3?1:0
    a.label(signed(h),[x,2.09],s,.47)
    a.box(x,.22,0,1.33,.071,.51,cream,s,'零线')
    for(const j of range(Math.abs(2*h)))a.move(chip(a,x,.22,-h,s),s,[x+(j%2-.5)*.61,.22-Math.sign(h)*(.51+Math.floor(j/2)*.71)])
  }
  result(a,'(−2) × (−2) = 4')
}

export const rationalRules:[string,Entry[]][]=[
  ['第七章',[
    adjust('异号相加时谁决定符号',['负筹数',1,6,5],['正筹','放负筹','相抵'],n=>({
      steps:['摆出四枚蓝筹，一枚表示正一。','放入'+n+'枚红筹，每枚表示负一。',n===4?'正负恰好全部抵消，和是零。':'每对抵消后余下'+Math.abs(4-n)+'枚'+(n>4?'红筹，所以和是负数。':'蓝筹，所以和是正数。')],
      demo:cancel(n)
    })),
    ['加零不改变原数','左移 从零向左走两格，落在负二。','加零 位移为零，小车留在原地。','核对 再向右走两格，回到零。',walk([-2,0,2],'−2 + 0 + 2 = 0')],
    ['有理数加法的交换律','交换 两条轨道分别先走负二和正五。','补齐 再各走另一个加数表示的距离。','对齐 两个终点重合，加数交换位置，和不变。',swap],
    ['结合律让相反数先相加','读数 三列依次表示正五、负三和负五。','重排 交换加数的位置，先把五和负五配成对。','相消 五对抵消后只剩负三，改变分组时符号跟着数走。',associate],
    ['用基准量简算四袋粮食的总质量','估算 每袋先按十千克算，一共四十千克。','记差 实际质量和十千克相比，分别多一、少二、多三、少一。','调整 合计多一千克，所以实际是四十一千克。',bags],
    ['减负数时为什么可以补零','开始 盘里只有正二，要减去负三。','补零 添入三对正负筹，每对的和是零，总值不变。','取走 移走三枚负筹，盘里还剩五枚正筹。',removeNegative],
    ['最高温和最低温相差多少','低温 清晨最低气温是零下四度。','高温 午后最高气温升到三度。','温差 最高温减去最低温，中间相隔七摄氏度。',difference],
    ['加减混合写成代数和','第一笔 余额三元，先在数轴上向右走三格。','支出 花去五元，减去五写成加负五。','退回 退回一元，三个带符号的数相加得负一。',walk([3,-5,1],'3 − 5 + 1 = 3 + (−5) + 1 = −1')],
    ['正负术中的异名相除','正筹 先放四根红筹代表正四。','负筹 再放三根深色筹代表负三。','相消 古代这里的除表示去掉。两色一对一相消，最后余正一。',ancient],
    ['正数乘负数的符号','一组 一组有两枚负筹，和为负二。','两组 两组共负四。','三组 三组共负六，正数乘负数得到负数。',groups],
    adjust('多个非零因数相乘看负号个数',['负因数个数',1,7,3],['出发','翻转','定符号'],n=>({
      steps:['从正一出发，箭头向右。','乘以负一就翻转一次，这里一共翻转'+n+'次。',n%2?'负因数是奇数个，积为负。':'负因数是偶数个，积为正。'],
      demo:parity(n)
    })),
    ['有零因数时先看零','各数 先在数轴上找到三个非零因数。','乘零 乘以零相当于把到原点的距离缩成零。','判断 只要连乘中有一个因数是零，乘积就是零。',zero],
    ['负分数也有倒数','一半 三个红格代表负二分之一。','两份 两份负二分之一合成负一。','再取反 乘负二还要改变符号，乘积为一，所以这两个数互为倒数。零没有倒数。',inverse],
    ['乘法交换律与负筹阵列','行 两排各有三个负筹。','旋转 把整个阵列转过直角。','列 现在有三排，每排两个负筹。总数和符号都没有改变。',turnArray],
    ['乘法结合律与倒数配对','因数 先看三个数，哪两个数互为倒数？','重排 把负四和负零点二五移到一起。','结合 交换后先乘这两个数，乘积为一，最后得到三。',pairs],
    ['把分配律画成两排正负筹','一排 三枚正筹和两枚负筹合起来是正一。','两排 两排表示二乘括号里的差。','拆开 分别数正筹和负筹，六减四等于二，括号里每一项都要乘二。',distribute],
    ['负数除以正数的平均分','总量 八枚红筹表示负八。','分配 平均分到四个位置。','每份 每组两枚红筹，商为负二。',divide],
    ['负号在分母时怎样化简','大小 先看二除以四，商的绝对值是二分之一。','符号 分母换成负四，商移到原点另一侧。','化简 分母的负号可以移到分子或分数线前，结果为负二分之一。',denominator],
    ['同级乘除从左到右','起点 从六开始，先找最左边的运算。','先除 六除以三得二。','再乘 二乘负二得负四，不能先把右边两个数相乘。',chain],
    ['探究 · 用规律解释负负得正','列表 固定第一个因数负二，第二个因数从二减到零，乘积每次增加二。','继续 第二个因数变成负一，依照分配律，乘积还要增加二。','验证 再把第二个因数减一，乘积为正四。',history],
  ]],
]
