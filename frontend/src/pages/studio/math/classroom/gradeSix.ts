import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, navy, wood, range, pi } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
type Unit=[string,Entry[]]
const clamp=(t:number)=>Math.min(1,Math.max(0,t))
const grid=(i:number,n:number,span:number)=>(i-(n-1)/2)*span

function map(a:Stage){
  for(const i of range(7)){
    const x=i*1.02-3.06
    a.path([[x,-1.31],[x,1.83]],blue,0,.016,'列')
    a.label(String(i),[x,-1.65],0,.4)
  }
  for(const i of range(4)){
    const y=i*1.02-1.27
    a.path([[-3.06,y],[3.06,y]],blue,0,.016,'行')
    a.label(String(i),[-3.49,y],0,.4)
  }
}
const route=(reverse:boolean):LessonScene=>a=>{
  map(a)
  const points=[[-2.04,-.25],[2.04,-.25],[2.04,1.79]]
  if(reverse)points.reverse()
  const p=a.ball(points[0][0],points[0][1],.21,.19,red,0,'行进位置')
  for(const [i,[x,y]] of points.entries()){
    a.ring(x,y,.09,.27,i===0?sky:gold,i,'第 '+(i+1)+' 站')
    if(i)a.path([points[i-1],[x,y]],gold,i,.046)
  }
  a.actions.push((s,t)=>{
    const [x,y]=points[Math.max(s-1,0)]
    p.position.set(x+(points[s][0]-x)*t,y+(points[s][1]-y)*t,.21)
  })
  a.label('北',[3.86,1.86],0)
  a.path([[3.86,-.16],[3.86,1.44]],cream)
  a.path([[3.67,1.14],[3.86,1.44],[4.05,1.14]],cream)
  a.captions()
}
const positions:Entry[]=[
  ['交换数对中的两个数','定位 第二列第三行，用数对二、三表示。','交换 把两个数调换，移到第三列第二行。','对照 对角线两边出现两个位置，列数和行数不能随意交换。',a=>{
    map(a)
    const x=-1.02,y=1.79
    a.ball(x,y,.12,.18,gold,0,'(2,3)')
    a.move(a.ball(x,y,.26,.18,sky,1,'(3,2)'),1,[0,.77],.41)
    a.path([[-3.06,-1.27],[0,1.79]],green,2,.056,'行列相同的位置')
    a.label('(2, 3)',[-2.18,1.92],0)
    a.label('(3, 2)',[1.04,.83],1)
    a.captions()
  }],
  ['数对里固定一项','起点 从数对一、一表示的位置出发。','同一行 沿水平方向移到第五列，第二个数始终是一。','同一列 再向上移两格，第一个数始终是五，现在在第五列第三行。',route(false)],
  ['从目的地描述返回路线','出发 从第五列第三行出发，图上方是北。','第一段 向南走两格，到第五列第一行。','第二段 转向西走四格，回到第一列第一行。',route(true)],
  ['互相观察时的相反方向','方向 从甲朝北看，向东偏三十度，走四百米到乙。','交换 现在站在乙处，先找正南方向。','返回 朝南偏西三十度走四百米，就能回到甲，距离相同，方向相反。',a=>{
    const x=1,y=Math.sqrt(3)
    for(const d of [-1,1]){
      const s=d===1?1:0
      a.ball(d*x,d*y,.04,.19,d===1?red:sky,s,d===1?'乙':'甲')
      a.label(d===1?'乙':'甲',[d*1.63,d*y],s)
      a.path([[d*x,d*y],[d*x,d*(y-2.76)]],cream,s,.028)
      a.path(range(17).map(i=>[d*(x-Math.sin(i*pi/96)),d*(y-Math.cos(i*pi/96))]),gold,s,.066)
      a.label('30°',[d*.55,d*.41],s,.47)
    }
    a.path([[-x,-y],[x,y]],green,0)
    a.move(a.ball(x,y,.29,.16,gold,2,'返回'),2,[-x,-y])
    a.label('400 m',[2.01,0],2)
    a.captions()
  }],
]
function pieces(a:Stage,count:number,y:number,s:number,active:number,color=sky){
  const w=7.14/count
  return range(count).map(i=>a.box(grid(i,count,w),y,0,w-.036,.66,.41,i<active?color:navy,s,'第 '+(i+1)+' 份'))
}
function formula(a:Stage,text:string){
  a.label(text,[0,-1.77],2,.61)
  a.captions()
}
// 在同一块矩形上先按列、再按行取分数，只有两次都选到的小格升起。
const product=(p:number,q:number,r:number,s:number,result:string):LessonScene=>a=>{
  const w=5.46/q,h=2.86/s
  for(const i of range(q*s)){
    const col=i%q,row=Math.floor(i/q)
    const x=grid(col,q,w),y=-grid(row,s,h)+.25
    a.box(x,y,-.21,w-.039,h-.039,.24,col<p?sky:navy,0,col<p?'第一次选取':'其余部分')
    if(row<r){
      const piece=a.box(x,y,.06,w-.052,h-.052,.16,col<p?gold:blue,1,col<p?'两次选取的公共部分':'没有同时选中')
      if(col<p)a.animate(2,t=>piece.position.z=.06+t*.94)
    }
  }
  a.path([[-2.73,1.87],[-2.73+w*p,1.87]],sky,0,.052)
  a.path([[-2.94,1.68],[-2.94,1.68-r*h]],gold,1,.052)
  a.label(p+'/'+q,[0,2.19],0,.43)
  a.label(r+'/'+s,[-3.64,.49],1,.54)
  formula(a,result)
}
const copies=(n:number,d:number,k:number,result:string):LessonScene=>a=>{
  const w=7.53/k
  for(const i of range(k)){
    for(const j of range(d)){
      const pos=grid(i,k,w)+grid(j,d,(w-.25)/d)
      const piece=a.box(pos,.89,0,(w-.25)/d-.03,.81,.4,j<n?sky:navy,0,'一份的 '+1+'/'+d)
      if(j<n){
        a.move(piece,1,[grid(i*n+j,d,6.93/d),-.52],.36)
        const scale=(6.93/d-.04)/((w-.25)/d-.03)
        a.animate(1,t=>piece.scale.x=1+(scale-1)*t)
      }
    }
  }
  for(const j of range(d))a.path([[grid(j,d,6.93/d)-3.36/d,-1.06],[grid(j,d,6.93/d)+3.36/d,-1.06]],gold,2)
  formula(a,result)
}
const amount=(n:number,q:number,p:number,back:boolean,result:string):LessonScene=>a=>{
  const size=n/q,spacing=Math.min(.68,7.62/n)
  for(const i of range(n)){
    const j=Math.floor(i/size),x=grid(i,n,spacing)
    const chosen=j<p
    const b=a.ball(x,.83,0,spacing*.42,chosen?gold:sky,back&&!chosen?2:0,'第 '+(j+1)+' 组')
    a.animate(1,t=>b.position.x=x+grid(j,q,.31)*t)
    if(chosen)a.animate(2,t=>b.position.y=.83-(back?0:1.42*t))
  }
  for(const j of range(q)){
    const x=grid(j,q,size*spacing+.31),w=size*spacing/2
    a.path([[x-w,.36],[x-w,.16],[x+w,.16],[x+w,.36]],cream,1,.034,'同样多的一份')
    a.label(String(size),[x,-1.09],back&&j>=p?2:1,.44)
  }
  a.label(back?'?':String(n),[0,1.7],0,.64)
  formula(a,result)
}
const multiplication:Entry[]=[
  ['分数乘整数表示相同分数连加','每份 每根蓝条表示五分之一米。','合并 把三根蓝条接起来，有三个五分之一米。','结果 五分之一乘三等于五分之三，分母表示平均分成的份数，没有改变。',copies(1,5,3,'1/5 × 3 = 3/5')],
  ['分数乘整数先约分','每份 每段彩纸长六分之二米。','合并 三段一共是六个六分之一米，正好一米。','简算 可以先把三和六约分成一和二，再算二除以二，结果是一。',copies(2,6,3,'2/6 × 3 = 1')],
  ['求一个整数的几分之几','整体 桌上有十二颗珠子，求它的四分之三。','均分 平均分成四组，每组有三颗。','选取 选出三组，三乘三等于九，十二的四分之三就是九。',amount(12,4,3,false,'12 × 3/4 = 9')],
  ['一个分数的几分之几','先取 一张纸平均分成三列，先取其中两列。','再取 再取这两列的一半，黄色部分就是两次选中的地方。','计算 六小格里取了两格，所以三分之二乘二分之一等于三分之一。',product(2,3,1,2,'2/3 × 1/2 = 2/6 = 1/3')],
  ['分数乘分数的计算法则','第一层 把整块地分成五列，取三列。','第二层 横向再分四行，取前两行，交叠部分有六格。','归纳 总格数是分母的积，交叠格数是分子的积，二十分之六化简为十分之三。',product(3,5,2,4,'3/5 × 2/4 = 6/20 = 3/10')],
  ['正数乘真分数会怎样','原量 取五个等份中的四份。','缩放 只保留这个数的三分之二，观察黄色面积。','比较 黄色部分比原来小，正数乘大于零且小于一的数，积比原数小。',product(4,5,2,3,'4/5 × 2/3 = 8/15 < 4/5')],
  ['小数和分数相乘','换写 零点八等于十分之八，先选出十列中的八列。','相乘 求零点八的一半，再选两行里的一行。','还原 全部二十格选中八格，等于五分之二，也就是零点四。',product(8,10,1,2,'0.8 × 1/2 = 8/20 = 0.4')],
  ['乘法分配律的拼合','分开 蓝色占五分之二，黄色占五分之三。','分别取 每种颜色都取一半，再合起来。','比较 也可以先合成一个整体再取一半，两种算法的结果相同。',a=>{
    for(const i of range(10)){
      const x=grid(i%5,5,1.25),y=i<5?1.11:-.42
      const tile=a.box(x,y,0,1.18,1.24,.35,i%5<2?sky:gold,0,'十分之一')
      if(i>=5)a.animate(1,t=>tile.scale.setScalar(1-t))
      else a.move(tile,2,[x,.42])
    }
    formula(a,'(2/5 + 3/5) × 1/2 = 1/2')
  }],
  ['连续求几分之几时单位一会变','开始 十二颗珠子作为第一个整体。','第一次 取十二的三分之二，得到八颗。','第二次 现在把八颗当成新的整体，取它的四分之三，得到六颗。',a=>{
    for(const i of range(12)){
      const x=grid(i,12,.65)
      const p=a.ball(x,1.34,0,.28,i<6?gold:i<8?green:sky,0,'一颗')
      a.actions.push((s,t)=>{
        const first=i<8?(s===1?t:s>1?1:0):0,second=s===2&&i<6?t:0
        p.position.set(x+1.3*first+.65*second,1.34-1.05*first-1.05*second,0)
      })
    }
    formula(a,'12 × 2/3 × 3/4 = 6')
  }],
  ['比原数多几分之几','原数 原来八个球，增加的数量是原来的四分之一。','增加 把八平均分成四份，一份两个，再添两个。','现在 原来的八个也要保留，八加二是十。',a=>{
    for(const i of range(10)){
      const x=grid(i,10,.79)
      const p=a.ball(x,.26,0,.34,i<8?sky:gold,i<8?0:1,'一个球')
      if(i>=8)a.animate(1,t=>p.position.y=1.51-t*1.25)
    }
    for(const i of range(4))a.path([[-3.89+i*1.58,-.32],[-2.51+i*1.58,-.32]],cream,1,.043)
    formula(a,'8 × (1 + 1/4) = 10')
  }],
]
const reciprocal=(m:number,n:number):LessonScene=>a=>{
  const ratio=(x:number,p:number,q:number,s:number)=>{
    for(const i of range(q)){
      const h=2.58/q
      a.box(x,grid(i,q,h),0,1.33,h-.037,.42,i<p?sky:navy,s,'一份')
    }
    for(const i of range(p-q>0?p-q:0)){
      const h=2.58/q
      a.box(x+1.51,-1.29+h*(i+.5),0,1.33,h-.037,.42,gold,s,'超出一个整体的部分')
    }
  }
  ratio(-2.63,m,n,0)
  ratio(.86,n,m,1)
  a.label(m+'/'+n,[-2.63,1.84],0)
  a.label(n+'/'+m,[1.51,1.84],1)
  a.move(a.ball(-1,0,0,.17,gold,1,'互换分子与分母'),1,[-.06,0],.53)
  formula(a,m+'/'+n+' × '+n+'/'+m+' = 1')
}
const groupsOf=(d:number,n:number,k:number,result:string):LessonScene=>a=>{
  const bars=pieces(a,d,.87,0,n)
  for(const i of range(n)){
    const j=Math.floor(i/k)
    a.move(bars[i],1,[grid(i,d,7.14/d)+grid(j,n/k,.32),-.48])
  }
  for(const j of range(n/k)){
    const center=grid((j+.5)*k-.5,d,7.14/d)+grid(j,n/k,.32)
    a.label('第 '+(j+1)+' 组',[center,-1.09],2,.41)
  }
  formula(a,result)
}
const division:Entry[]=[
  ['乘积为一的两个数互为倒数','分数 看蓝条，三等份取两份，就是三分之二。','交换 把分子分母交换，得到二分之三，超过一个整体。','验证 两数相乘等于一，这两个数互为倒数。',reciprocal(2,3)],
  ['把小数化成分数求倒数','化简 零点七五化成最简分数是四分之三。','互换 交换分子和分母，得到三分之四。','检查 四分之三乘三分之四等于一。',reciprocal(3,4)],
  ['一的倒数与零的例外','一 用一排一列的方格表示一乘一，积是一。','零 把另一块矩形的宽缩到零，无论长度是多少，面积都是零。','结论 一的倒数是一，零乘任何数都得不到一，所以零没有倒数。',a=>{
    a.box(-2.18,0,0,1.63,1.63,.29,sky,0,'面积一')
    const tile=a.box(1.82,0,0,3.32,1.63,.28,gold,1,'宽变成零')
    a.animate(1,t=>{tile.position.y=-.815*t;tile.scale.y=1-t})
    a.path([[.16,-.82],[3.48,-.82]],cream,1)
    a.label('1 × 1 = 1',[-2.18,1.6],0)
    a.label('0 × a = 0',[1.82,1.6],2)
    a.captions()
  }],
  ['分数除以整数的平均分','总量 一段彩带长五分之四米。','分开 把四个五分之一平均分给两个人，每人得到两份。','结果 每人有五分之二米，也就是原来长度的二分之一。',groupsOf(5,4,2,'4/5 ÷ 2 = 4/5 × 1/2 = 2/5')],
  ['分子不够整除时再细分','原长 把五分之三米的绳子平均分成两段。','细分 把每个五分之一再平分成两份，一共得到六个十分之一米。','结果 每段分到三个十分之一米，长十分之三米。',a=>{
    pieces(a,5,1.19,0,3)
    const small=pieces(a,10,.29,1,6,gold)
    for(const i of range(6))a.move(small[i],2,[grid(i,10,.714)+(i<3?0:.53),-.78])
    formula(a,'3/5 ÷ 2 = 3/10')
  }],
  ['除以分数就是求能分几组','总量 一条一米长的带子平均分成八份，取其中六份。','分组 每两份是四分之一米，看看能截几段。','结果 一共三组，四分之三里面有三个四分之一。',groupsOf(8,6,2,'3/4 ÷ 1/4 = 3')],
  ['分数除法转为乘倒数','先求一份 已经知道一段路的三分之二长四百米。','再求整体 两份四百米，所以一份二百米，三份就是六百米。','归纳 先除以二再乘三，等于乘二分之三。除以非零数，可以乘它的倒数。',a=>{
    for(const i of range(3)){
      const x=grid(i,3,2.31)
      const b=a.box(x,.27,0,2.29,.71,.44,i<2?sky:gold,i<2?0:1,'三分之一')
      a.move(b,1,[x+i*.06,.27])
      a.label('200',[x,-.58],1,.57)
    }
    a.path([[-3.44,.86],[-3.44,1.21],[1.14,1.21],[1.14,.86]],cream)
    a.label('400 m',[-1.13,1.64],0)
    formula(a,'400 ÷ 2/3 = 400 × 3/2 = 600')
  }],
  ['已知几分之几反求整体','已知 一盒珠子的五分之三有九颗。','单位份 九颗分成三份，每份三颗。','还原 补上两份，五份一共有十五颗。',amount(15,5,3,true,'9 ÷ 3/5 = 15')],
  ['混合运算中先算括号','问题 八分之五减去八分之一，剩下的每四分之一分一组。','括号 先拿掉一格，剩下四个八分之一。','分组 两格一组，刚好分成两组。',a=>{
    const o=pieces(a,8,.87,0,5)
    a.animate(1,t=>{o[4].position.y=.87+t;o[4].scale.setScalar(1-t)})
    for(const i of range(4))a.move(o[i],2,[grid(i,8,.8925)+(i<2?0:.61),-.62])
    formula(a,'(5/8 − 1/8) ÷ 1/4 = 2')
  }],
]

const temperature:LessonScene=a=>{
  a.box(-1.82,.19,0,.47,3.82,.23,cream,0,'温度计')
  const liquid=a.box(-1.82,-1.56,.19,.19,1,.16,red,0,'温度液柱')
  a.ball(-1.82,-1.63,.18,.3,red,0,'液泡')
  for(const i of range(11)){
    const y=(i-5)*.34+.19
    a.path([[-1.56,y],[-1.25,y]],cream,0,.025)
    a.label(String(i-5),[-.88,y],0,.36)
  }
  const values=[0,4,-3]
  a.actions.push((s,t)=>{
    const v=values[Math.max(0,s-1)]*(1-t)+values[s]*t
    const h=1.82+v*.34
    liquid.scale.y=h;liquid.position.y=-1.63+h/2
  })
  values.forEach((v,i)=>a.label((v>0?'+':'')+v+' ℃',[1.32,1.44-i*1.23],i,.71))
  a.captions()
}
const negatives:Entry[]=[
  ['温度计上的正数和负数','零度 先找到零摄氏度这条刻度。','上升 液柱升到零上四摄氏度，可以记作正四摄氏度。','下降 现在降到零下三摄氏度，写成负三摄氏度，读数时要把负字读出来。',temperature],
  ['正负号表示相反的方向','约定 把广场当作起点，向东为正，每格一百米。','向东 黄车向东走三格，位置记作正三百米。','向西 蓝车向西走两格，位置记作负二百米，负号表示方向。',a=>{
    a.box(0,-.77,0,8.55,.16,1.52,wood,0,'路面')
    for(const i of range(9))a.box(i-4,-.61,.48,.064,.16,.29,cream,0,'百米标志')
    a.label('0',[0,-1.21],0)
    for(const [i,n] of [3,-2].entries()){
      const car=a.cart(0,-.16,i?sky:gold,i+1,'行驶方向')
      if(i)car.rotation.y=pi
      a.move(car,i+1,[n,-.16])
      a.label(i?'−200 m':'+300 m',[n,1.21],i+1)
    }
    a.captions()
  }],
  ['零的分界作用','基准 以海平面为零米。','上方 海平面以上的高度用正数表示，标出正四十米。','下方 海平面以下的位置用负数表示，标出负二十米，零既不是正数也不是负数。',a=>{
    a.box(0,-.89,-.38,8.31,1.78,.62,blue,0,'海面以下')
    a.path([[-4.2,0],[4.2,0]],cream,0,.053,'零米')
    a.label('0 m',[-3.53,.38],0)
    a.solid(new a.T.ConeGeometry(1.58,1.68,8),green,[-1.53,.84,.02],1,'高处')
    for(const [i,v] of [40,-20].entries()){
      const x=i?1.48:-1.53
      a.move(a.ball(x,0,.24,.135,gold,i+1,'参照点'),i+1,[x,v*.042])
      a.label((i?'−20':'+40')+' m',[x+1.25,v*.042,.46],i+1,.57)
    }
    a.captions()
  }],
  ['数轴上比较负数','零点 先选零点，向右为正，每一格表示一。','定位 从零向左走四格到负四，再看负一的位置。','大小 负四在负一的左边，所以负四比负一小。',a=>{
    a.path([[-4.31,0],[4.31,0]],cream)
    for(const i of range(9)){
      a.box(i-4,.12,0,.05,.24,.07,cream,0,'刻度')
      a.label(String(i-4),[i-4,-.43],0,.48)
    }
    for(const x of [-4,-1])a.move(a.ball(0,.49,0,.19,x===-1?gold:sky,1,'负数 '+x),1,[x,.49],.62)
    formula(a,'−4 < −1')
  }],
]

function arc(a:Stage,r:number,angle:number,x:number,y:number,s:number,c:number,note:string){
  const pts=range(73).map(i=>[x+r*Math.cos(i*angle/72),y+r*Math.sin(i*angle/72),.19])
  a.path(pts,c,s,.056,note)
}
function sector(a:Stage,x:number,y:number,r:number,angle:number,c:number,s:number){
  const shape=new a.T.Shape()
  shape.moveTo(0,0)
  shape.lineTo(r,0)
  shape.absarc(0,0,r,0,angle,false)
  shape.closePath()
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false,curveSegments:15}),c,[x,y,0],s,'扇形')
}
const compass:LessonScene=a=>{
  const r=1.67
  a.ball(0,0,.12,.117,cream,0,'圆心')
  const hinge=a.group(0,0,.27,0,'圆规')
  const color=gold
  hinge.add(a.rod([0,0,0],[r/2,0,1.37],.056,cream),a.rod([r,0,0],[r/2,0,1.37],.056,color))
  hinge.add(a.ball(r/2,0,1.37,.14,red),a.ball(r,0,0,.123,gold))
  a.path([[0,0,.16],[r,0,.16]],sky,1,.048,'半径')
  const dots=range(120).map(i=>{
    const u=i*pi/60
    return a.ball(r*Math.cos(u),r*Math.sin(u),.05,.057,sky,2,'到圆心的距离相等')
  })
  a.animate(2,t=>{
    hinge.rotation.z=2*pi*t
    dots.forEach((o,i)=>o.visible=i<dots.length*t)
  })
  a.captions()
}
const disk:LessonScene=a=>{
  a.ball(0,0,0,.13,cream,0,'圆心')
  a.ring(0,0,0,1.73,sky,0,'圆周')
  const edge=a.group(0,0,.06,1,'直径')
  for(const d of [-1,1]){
    const r=a.rod([0,0,0],[d*1.73,0,0],.051,d<0?gold:green)
    const p=a.ball(d*1.73,0,0,.13,d<0?gold:green)
    edge.add(r,p)
    if(d<0)a.animate(2,t=>{r.scale.y=t;p.scale.setScalar(t)})
  }
  a.animate(1,t=>edge.rotation.z=.52*t)
  a.label('d = 2r',[3.19,.41],2,.63)
  a.captions()
}
const unfold:LessonScene=a=>{
  // 滚动无滑动，轮上标记正好转一周，地面轨迹与轮心位移相同。
  const r=1.06,y=-.13
  a.box(0,y-r-.12,0,8.67,.17,1.38,wood,0,'路面')
  const wheel=a.group(-pi*r,y,0,0,'车轮')
  wheel.add(a.ring(0,0,0,r,sky,0,'',.087),a.ball(0,0,0,.117,cream))
  for(const i of range(8))wheel.add(a.rod([0,0,0],[r*Math.cos(i*pi/4),r*Math.sin(i*pi/4),0],.025,cream))
  wheel.add(a.ball(0,-r,.14,.122,gold))
  const strip=a.box(0,y-r,.21,2*pi*r,.086,.17,gold,1,'滚过的距离')
  a.animate(1,t=>{
    wheel.rotation.z=-2*pi*t
    wheel.position.x=pi*r*(2*t-1)
    strip.scale.x=t
    strip.position.x=pi*r*(t-1)
  })
  a.label('C = πd = 2πr',[0,1.53],2,.65)
  a.captions()
}
const rearrange=(n:number):LessonScene=>a=>{
  const angle=pi/n,r=1.54,half=r*Math.sin(angle/2)
  for(const i of range(2*n)){
    const inverted=i>=n,j=i%n
    const tile=sector(a,0,.22,r,angle,inverted?gold:sky,0)
    const end=(inverted?-pi/2:pi/2)-angle/2
    const x=(2*j-n+1+(inverted?.5:-.5))*half
    a.actions.push((s,t)=>{
      const u=s===0?0:s===1?t:1
      tile.rotation.z=i*angle+(end-i*angle)*u
      tile.position.set(x*u,.22+(inverted?1:-1)*r*Math.cos(angle/2)*u/2,Math.sin(pi*u)*(inverted?.61:-.61))
    })
  }
  const w=n*half
  a.path([[-w,1.29],[w,1.29]],cream,2,.033,'接近圆周长的一半')
  a.label('πr',[0,1.73],2)
  a.path([[w+.25,-.55],[w+.25,.99]],cream,2,.033,'接近半径')
  a.label('r',[w+.62,.22],2)
  formula(a,'S = πr × r = πr²')
}
const circles:Entry[]=[
  ['用圆规画圆','定点 把针尖固定在圆心，作图过程中不能移动。','定长 调好两脚的距离，这段长度就是半径。','旋转 保持开口大小不变，笔尖绕圆心转一周，留下的轨迹就是圆。',compass],
  ['圆心决定位置，半径决定大小','定位 先画一个圆，标出它的圆心。','平移 圆心向右移动，半径不变，圆的大小不变。','放大 固定右边圆心，增大半径，就会画出更大的圆。',a=>{
    a.ring(-2.27,0,0,1.04,cream,0,'原来的圆')
    const g=a.group(-2.27,0,0,0,'移动圆心')
    g.add(a.ball(0,0,0,.116,gold),a.ring(0,0,0,1.04,sky),a.rod([0,0,0],[1.04,0,0],.057,gold))
    a.move(g,1,[2.03,0])
    a.animate(2,t=>g.scale.setScalar(1+.64*t))
    a.captions()
  }],
  ['直径和半径的关系','圆心 先找到圆心和圆周。','半径 从圆心连到圆上任意一点，这条线段是半径。','直径 沿直线穿过圆心，在圆周另一侧找到端点，同一个圆的直径是半径的两倍。',disk],
  ['一条弦一定是直径吗','弦 两个端点都在圆上的线段叫作弦。','移动 移动两端，让线段逐渐靠近圆心。','判断 只有经过圆心的弦才是直径，这时线段也最长。',a=>{
    const r=1.74
    a.ring(0,0,0,r,sky,0,'圆')
    a.ball(0,0,.21,.114,gold,0,'圆心')
    const chord=a.box(0,0,0,1,.088,.18,cream,0,'弦')
    const dots=[-1,1].map(()=>a.ball(0,0,0,.123,red,0,'圆上的端点'))
    a.animate(1,t=>{
      const y=1.39*(1-t),x=Math.sqrt(r*r-y*y)
      chord.position.y=y;chord.scale.x=x*2
      dots.forEach((o,i)=>o.position.set(i?x:-x,y,0))
    })
    a.label('直径',[0,-.56],2)
    a.captions()
  }],
  ['沿直径折叠验证轴对称','分开 画一条直径，把圆分成两个半圆。','对折 沿直径翻起蓝色半圆，两半恰好重合。','推广 换一条直径也能对折，直径所在的直线都是圆的对称轴。',a=>{
    sector(a,0,0,1.61,pi,gold,0).rotation.z=pi
    const moving=sector(a,0,0,1.61,pi,sky,0)
    a.path([[-2.07,0,.19],[2.07,0,.19]],cream)
    a.actions.push((s,t)=>{moving.rotation.x=pi*(s===0?0:s===1?t:1-t);moving.position.z=.32*(s===0?0:s===1?t:1-t)})
    for(const d of [-1,1])a.path([[-1.39,-1.39*d,.28],[1.39,1.39*d,.28]],green,2)
    a.captions()
  }],
  ['扇形的两条半径和一段弧','边界 先看同一圆里的两条半径，它们相交在圆心。','弧 把两个端点之间较短的一段圆弧标出来。','区域 两条半径和这段弧围起来的部分，就是这个扇形。',a=>{
    a.ring(0,0,0,1.62,cream,0,'圆周',.023)
    for(const p of [[1.62,0,.2],[0,1.62,.2]])a.rod([0,0,.2],p,.061,sky,0,'半径')
    arc(a,1.62,pi/2,0,0,1,gold,'弧')
    sector(a,0,0,1.62,pi/2,blue,2)
    a.captions()
  }],
  ['圆心角与扇形的大小','比较 在两个同样大的圆里比较扇形。','直角 左边的圆心角是九十度，扇形占整个圆的四分之一。','平角 右边的圆心角是一百八十度，扇形占一半，面积是左边的两倍。',a=>{
    for(const [i,x] of [-2.01,2.01].entries()){
      a.ring(x,0,0,1.44,cream,0,'同样大的圆')
      sector(a,x,0,1.44,(i+1)*pi/2,i?gold:sky,i+1)
      a.label(i?'180°':'90°',[x,-.63],i+1)
    }
    a.captions()
  }],
  ['圆滚动一周与周长','标记 在车轮最下方标一个黄点，记住它和地面相接的位置。','滚动 让车轮沿直线滚动，不打滑，直到黄点再次接触地面。','周长 两个接触点相距一个周长，周长等于圆周率乘直径。',unfold],
  ['周长与直径的比值','小圆 第一个圆直径为二，周长大约是六点二八。','大圆 直径变成四，周长也变成原来的两倍，约十二点五六。','比值 周长除以直径总是同一个数，就是圆周率，三点一四是它的近似值。',a=>{
    for(const [i,x] of [-2.51,1.91].entries()){
      const r=(i+1)*.77
      a.ring(x,.27,0,r,i?gold:sky,i,'圆周')
      a.path([[x-r,.27],[x+r,.27]],cream,i,.042,'直径')
      a.label(i?'4':'2',[x,.68],i)
    }
    formula(a,'C ÷ d = π ≈ 3.14')
  }],
  ['把圆剪拼成近似长方形','分割 把圆平均分成十六个小扇形，两组各有八个。','拼合 让两组扇形交错排列，拼出的图形接近长方形。','面积 分得越细，长越接近半个周长，宽越接近半径，面积等于圆周率乘半径的平方。',rearrange(8)],
  ['加倍分割看圆面积公式','细分 这次把圆分成三十二个相等的小扇形。','对比 重新排列后，弯曲的边更接近直线，总面积不变。','推导 半个周长乘半径，就是圆周率乘半径的平方。',rearrange(16)],
  ['圆环面积用外圆减内圆','外圆 外圆半径为五，面积是二十五乘圆周率。','内圆 内圆半径为三，面积是九乘圆周率。','相减 移去内圆，剩下的圆环面积是十六乘圆周率。',a=>{
    const outline=new a.T.Shape()
    outline.absarc(0,0,1.925,0,2*pi,false)
    const hole=new a.T.Path()
    hole.absarc(0,0,1.155,0,2*pi,true)
    outline.holes.push(hole)
    a.solid(new a.T.ExtrudeGeometry(outline,{depth:.24,bevelEnabled:false,curveSegments:48}),sky,[-1.58,.21,-.12],0,'外圆环')
    const disc=a.drum(-1.58,.21,0,1.155,.26,sky,0,'内圆')
    disc.rotation.x=pi/2
    a.ring(-1.58,.21,.19,1.155,gold,1,'内圆边界',.04)
    a.animate(2,t=>{disc.position.set(-1.58+3.94*clamp((t-.25)*1.5),.21,1.15*clamp(4*t))})
    formula(a,'π × (5² − 3²) = 16π')
  }],
  ['用等半径圆设计图案','中心 先画中心圆，保持圆规的开口不动。','第一个圆 选圆周上一点为新圆心，画同样大小的圆。','重复 依次把交点作为新圆心，绕一周重复，得到六瓣图案。',a=>{
    const r=.92
    a.ring(0,0,0,r,cream,0,'中心圆')
    for(const i of range(6)){
      const x=r*Math.cos(i*pi/3),y=r*Math.sin(i*pi/3),s=i?2:1
      a.ball(x,y,0,.068,gold,s,'圆心')
      const circle=a.ring(x,y,0,r,i%2?green:sky,s,'同半径圆',.037)
      a.animate(s,t=>circle.scale.setScalar(i?clamp(t*5-i+1):t))
    }
    a.captions()
  }],
]

const track:LessonScene=a=>{
  const r=.84
  for(const i of range(2)){
    const radius=r+i*.47,color=i?gold:sky
    const runner=a.ball(0,radius,.18,.133,color,i,i?'外圈位置':'里圈位置')
    a.animate(i,t=>{
      const straight=4.7,curve=pi*radius,half=straight+curve
      const distance=t*2*half, d=distance<half?1:-1, u=distance%half
      const angle=(u-straight)/radius
      runner.position.set(d*(u<straight?u-2.35:2.35+radius*Math.sin(angle)),d*radius*(u<straight?1:Math.cos(angle)),.18)
    })
    for(const d of [-1,1]){
      a.path([[-2.35,d*radius],[2.35,d*radius]],color,i,.065,'相同长度的直道')
      const coords=range(41).map(k=>{
        const angle=pi*(k/40-.5)
        return [d*2.35+d*radius*Math.cos(angle),radius*Math.sin(angle),0]
      })
      a.path(coords,color,i,.065,'半圆形弯道')
    }
  }
  a.path([[2.35,.84,.13],[2.35,1.31,.13]],red,2,.061,'相邻跑道半径差')
  formula(a,'ΔC = 2π × 1 ≈ 6.28 m')
}
const sports:Entry[]=[
  ['为什么外圈跑道更长','里圈 一圈包括两段直道和两个半圆，两个半圆合起来就是一个圆。','外圈 两条跑道的直道一样长，外圈弯道的半径更大。','相差 假设两条测量线的半径相差一米，跑一圈外圈多跑约六点二八米。',track],
  ['投篮总次数不同时怎样比较','记录 甲投五次中四次，乙投十次中七次。','统一标准 把甲的记录换算到十次，相当于十次中八次。','判断 按投中的次数所占比例比较，甲的八成高于乙的七成。',a=>{
    for(const i of range(10)){
      const x=grid(i,10,.76)
      a.ball(x,-.41,0,.28,i<7?gold:navy,0,'乙')
      const b=a.ball(x,1.02,0,.28,i%5<4?sky:navy,i>=5?1:0,'甲')
      if(i>=5)a.animate(1,t=>b.position.x=x-3.8*(1-t))
    }
    formula(a,'4/5 = 8/10 > 7/10')
  }],
]
const hundred=(p:number,equation:string):LessonScene=>a=>{
  for(const i of range(100)){
    const x=grid(i%10,10,.34)-1.67,y=-grid(Math.floor(i/10),10,.34)+.19
    a.box(x,y,0,.311,.311,.14,navy,0,'百分之一')
    if(i<p){
      const selected=a.box(x,y,.13,.31,.31,.11,sky,1,'涂色的百分之一')
      a.animate(1,t=>selected.scale.setScalar(clamp(t*p-i)))
    }
  }
  a.label(p+'/100',[2.12,.91],1,.66)
  a.label(p+'%',[2.12,-.09],2,.81)
  a.label(equation,[2.12,-1.08],2,.57)
  a.captions()
}
const percentage=(n:number,p:number,answer:string,reverse=false):LessonScene=>a=>{
  const k=n*p/100
  for(const i of range(n)){
    const x=grid(i%10,10,.73),y=1.21-.93*Math.floor(i/10),selected=i<k
    const ball=a.ball(x,y,0,.289,selected?gold:blue,reverse&&!selected?2:0,selected?'所求部分':'其余部分')
    if(selected)a.animate(1,t=>ball.position.y=y+.33*t)
  }
  a.label(reverse?'总数 ?':'总数 '+n,[0,2.04],0,.48)
  a.label(p+'%',[0,-.64],1,.56)
  formula(a,answer)
}
const growth=(before:number,after:number,result:string):LessonScene=>a=>{
  const width=7.25/Math.max(before,after)
  for(const [i,n] of [before,after].entries()){
    const y=i?-.58:.81
    const b=a.box(-3.68,y,0,n*width,.48,.39,i?gold:sky,i,'数量 '+n)
    a.animate(i,t=>{b.scale.x=t;b.position.x=-3.68+t*n*width/2})
    a.label(String(n),[-3.68+n*width/2,y,.36],i,.52,'#112f3e')
  }
  const x=-3.68+Math.min(before,after)*width
  a.path([[x,.07],[3.57,.07]],green,2,.052,'变化量')
  a.path([[x,-.89],[x,1.14]],cream,2,.019)
  formula(a,result)
}
const percent:Entry[]=[
  ['百分数表示两个量的关系','整体 把整块图平均分成一百份。','部分 其中有六十五份涂上蓝色。','读写 涂色部分占整体的百分之六十五，在六十五后面写百分号。',hundred(65,'百分之六十五')],
  ['百分数与具体数量的区别','起点 把一张纸看成一百小格，每格代表全长的百分之一。','选取 取出四分之一，就占了二十五格。','单位 百分之二十五说的是所占比例，纸张涂色的实际面积还要看原来有多大。',hundred(25,'占全长的 1/4')],
  ['小数化成百分数','分母 整张图是一个单位，平均分成一百份。','小数 涂三十七格，小数写成零点三七。','改写 百分号表示分母是一百，零点三七就写成百分之三十七。',hundred(37,'= 0.37')],
  ['百分数化成最简分数','分格 把一个整体平均分成一百格。','涂色 百分之七十五就是其中的七十五格。','约分 七十五和一百同时除以二十五，得到四分之三。',hundred(75,'= 3/4')],
  ['求一个数的百分之几','单位一 把二十颗珠子看作整体。','取部分 其中百分之四十是黄色的，百分之四十就是五分之二。','计算 二十乘百分之四十得八，所以有八颗黄珠。',percentage(20,40,'20 × 40% = 8')],
  ['知道百分率和部分求总数','已知 黄珠有六颗。','占比 六颗占总数的百分之三十，要求的是珠子的总数。','计算 用六除以百分之三十，得到二十颗，再乘回去检查。',percentage(20,30,'6 ÷ 30% = 20',true)],
  ['出勤率的分母选谁','应到 一共有二十人应到。','实到 今天实际到了十八人，缺席两人。','出勤率 实到人数除以应到人数，十八除以二十就是百分之九十。',percentage(20,90,'18 ÷ 20 = 90%')],
  ['比原来增加百分之几','原来 上周读了二十页。','现在 这周读了二十五页，增加五页。','比较 增加的五页除以上周的二十页，比上周增加百分之二十五。',growth(20,25,'(25 − 20) ÷ 20 = 25%')],
  ['比原来减少百分之几','原量 原计划用纸二十五张。','现量 实际用了二十张，少用了五张。','基准 少用的五张要除以原计划的二十五张，节省百分之二十。',growth(25,20,'(25 − 20) ÷ 25 = 20%')],
  ['超过百分之百怎样理解','基准 第一天跑了四圈。','对比 第二天跑了六圈，是第一天的一点五倍。','百分数 第二天是第一天的百分之一百五十，比第一天多百分之五十。',growth(4,6,'6 ÷ 4 = 150%')],
  ['确定达标线并统计达标率','标准 十名同学参加挑战，跳绳至少八十次算达标。','判断 达到八十次也算，把过线或刚好到线的找出来。','统计 有七人达标，七除以十，达标率是百分之七十。',a=>{
    const data=[72,81,84,69,80,88,82,76,91,85]
    for(const [i,n] of data.entries()){
      const x=grid(i,10,.79),h=(n-60)*.085
      a.box(x,h/2-1.13,0,.58,h,.38,blue,0,'跳绳 '+n+' 次')
      a.label(String(n),[x,h-.89],0,.4)
      if(n>=80)a.ball(x,-1.38,.07,.107,gold,1,'达标')
    }
    a.path([[-4.22,.57,.28],[4.22,.57,.28]],red,1,.036,'八十次')
    a.label('60',[4.23,-1.12],0,.36)
    formula(a,'7 ÷ 10 = 70%')
  }],
]
const water:Entry[]=[
  ['从用水记录算节水率','记录 这是一组练习数据，原来一天用水一百升。','改进 改进后一天用水八十升，节省二十升。','评估 节省的二十升占原用量的百分之二十。',growth(100,80,'20 ÷ 100 = 20%')],
  ['用量杯估算漏水量','测量 假设一分钟收集到五十毫升水。','推算 十分钟有十个五十毫升，合起来五百毫升。','换算 如果滴水速度不变，一小时相当于六个十分钟，共三升。',a=>{
    for(const i of range(6)){
      const x=grid(i,6,1.28),s=i===0?0:2
      a.path([[x-.5,1.26],[x-.5,-1.12],[x+.5,-1.12],[x+.5,1.26]],cream,s,.041,'五百毫升量杯')
      const water=a.drum(x,0,0,.46,2.14,sky,s,'水量')
      a.animate(i?2:1,t=>{
        const f=i?clamp(5*t-i+1):.1+.9*t
        water.scale.y=f
        water.position.y=-1.06+1.07*f
      })
    }
    a.label('500 mL',[-3.18,1.71],1,.49)
    formula(a,'6 × 500 mL = 3 L')
  }],
]
const review:Entry[]=[
  ['一种位置的两种描述','数对 从原点出发，终点在第三列第三行。','方向 经过终点的射线指向北偏东四十五度。','距离 光有角度只能画出一条射线，还要给定距离，才能在射线上找到终点。',a=>{
    map(a)
    a.ball(0,1.79,0,.19,red,0,'(3,3)')
    a.path([[-3.06,-1.27],[.34,2.13]],sky,1)
    a.label('45°',[-2.49,.34],1)
    a.move(a.ball(-3.06,-1.27,.27,.13,gold,2,'行进到指定距离'),2,[0,1.79])
    a.captions()
  }],
  ['分数小数百分数的联系','整体 一个整体平均分成一百份。','分数 十行中取六行，表示十分之六，约分得到五分之三。','互化 五分之三等于零点六，也等于百分之六十。',hundred(60,'= 0.6 = 3/5')],
  ['长度与面积的单位','边长 一块正方形砖边长一米。','周长 沿四条边走一圈，长四米。','面积 拼成两行两列，共四块，覆盖面积为四平方米。',a=>{
    for(const i of range(4)){
      const x=i%2*1.47-.73,y=1.03-Math.floor(i/2)*1.47
      a.box(x,y,0,1.44,1.44,.23,i?gold:blue,i?2:0,'一平方米')
    }
    a.path([[-1.46,.3,.2],[-1.46,1.76,.2],[0,1.76,.2],[0,.3,.2],[-1.46,.3,.2]],cream,1,.061,'一块砖的周长')
    a.label('4 m',[-2.61,.98],1)
    a.label('4 m²',[2.65,.22],2)
    a.captions()
  }],
  ['从分类记录得到条形图','分类 调查大家喜欢的球类，每人只选一项。','整理 把同类记录放在同一列，每颗球表示一人。','读图 最高的一列有五个人，另外两列分别有三人和四人，共十二人。',a=>{
    let index=0
    for(const [j,n] of [3,5,4].entries()){
      for(const i of range(n)){
        const k=index++
        const b=a.ball(grid(k%6,6,1.08),.41-.91*Math.floor(k/6),0,.28,[gold,sky,green][j],0,'一次选择')
        a.move(b,1,[(j-1)*2.57,i*.61-1.06],.39)
      }
      a.label(['足球','篮球','排球'][j],[(j-1)*2.57,-1.68],1)
      a.label(String(n),[(j-1)*2.57,n*.61-1],2,.61)
    }
    a.captions()
  }],
  ['选学活动中一定有一盒放了两个吗','问题 四颗球放进三个盒子里，怎样放才能尽量分散？','尝试 先给每个盒子一颗，三个盒子都有球了。','推断 还剩一颗，无论放进哪个盒子，至少有一盒里有两颗或更多。',a=>{
    for(const i of range(3)){
      const x=grid(i,3,2.62)
      a.box(x,-.43,-.53,2.05,1.41,.13,wood,0,'盒子背面')
      a.box(x,-1.17,0,2.05,.18,1.36,wood,0,'盒底')
      for(const d of [-1,1])a.box(x+d*.96,-.41,0,.133,1.47,1.34,wood,0,'盒侧')
    }
    for(const i of range(4)){
      const ball=a.ball(grid(i,4,1.32),1.39,0,.37,i===3?gold:sky,0,'第 '+(i+1)+' 颗')
      a.move(ball,i<3?1:2,[i<3?grid(i,3,2.62):0,i<3?-.71:.03],.31)
    }
    formula(a,'4 = 3 × 1 + 1')
  }],
]

export const gradeSix:Unit[]=[
  ['确定位置',positions],['分数乘法',multiplication],['分数除法',division],
  ['生活中的负数',negatives],['圆',circles],['体育中的数学',sports],
  ['百分数',percent],['水是生命之源',water],['复习与关联',review],
]

// 五四制六上将分数乘法、除法及两者的应用放在同一章。
const rationalParts:Entry[]=[
  ['等长彩带接起来','一段 每段彩带长七分之二米。','拼接 把三段彩带中的七分之一米依次接起来。','总长 一共六个七分之一米，离一米还差七分之一米。',copies(2,7,3,'2/7 × 3 = 6/7')],
  ['用分组求一个数的几分之几','全班 十五人排成一行，准备选四组代表。','分组 平均分成五组，每组三人。','选取 十五人的五分之四是十二人。',amount(15,5,4,false,'15 × 4/5 = 12')],
  ['在长方形中连续取两次','竖分 先取一块地的五分之二。','横分 在选出的地里拿出四分之三种花。','面积 二十小格中有六格种花，占整块地的十分之三。',product(2,5,3,4,'2/5 × 3/4 = 6/20 = 3/10')],
  ['从乘积一找倒数','原数 四份中先取三份，表示四分之三。','倒置 交换分子和分母，得到三分之四。','验算 两数相乘等于一，因此互为倒数。',reciprocal(3,4)],
  ['把八分之六米平分给三人','全长 把一米分成八份，标出其中的六份。','平分 三人平均分，每人拿走两份。','每人 八分之二米约分后是四分之一米。',groupsOf(8,6,2,'6/8 ÷ 3 = 2/8 = 1/4')],
  ['按每瓶十分之三升来分装','存量 把一升平均分成十份，已有九份果汁。','装瓶 每瓶装十分之三升，把亮起的小格三个一组。','瓶数 九个十分之一可以装满三瓶。',groupsOf(10,9,3,'9/10 ÷ 3/10 = 3')],
  ['已知参赛人数反推总人数','已知 参加跑步的九个人占全队的四分之三。','一份 九个人分成三组，每组三人。','还原 全队有四组，所以原来有十二人。',amount(12,4,3,true,'9 ÷ 3/4 = 12')],
  ['用乘法求剩余的部分','库存 一排有十八颗珠子，已领走三分之一。','剩余 全部分成三组，其中两组还在。','计算 十八乘三分之二，剩下十二颗。',amount(18,3,2,false,'18 × (1 − 1/3) = 12')],
]

const roundFigures:Entry[]=[
  ['用旋转的半径确定圆周','定点 固定一根长度两厘米的线，标出中心。','旋转 另一端围绕中心转一整圈，形成圆。','直径 两条反向的半径合成直径，长四厘米。',a=>{
    a.ball(0,.23,0,.106,cream,0,'圆心')
    const arm=a.group(0,.23,.16,0,'半径两厘米')
    arm.add(a.box(.77,0,0,1.54,.065,.06,gold),a.ball(1.54,0,0,.105,gold))
    arc(a,1.54,pi*2,0,.23,1,sky,'圆周')
    a.animate(1,t=>arm.rotation.z=pi*2*t)
    a.rod([-1.54,.23,.16],[0,.23,.16],.039,red,2,'另一条半径')
    formula(a,'d = 2r = 4 cm')
  }],
  ['扇形的两条半径和弧','整圆 先看圆心和圆周。','两边 从圆心出发画两条互相垂直的半径。','弧线 两条半径和这段短弧围成四分之一圆。',a=>{
    a.ring(0,.22,0,1.58,sky,0,'圆周')
    a.ball(0,.22,.2,.099,cream)
    for(const end of [[1.58,.22,.19],[0,1.8,.19]])a.rod([0,.22,.19],end,.05,gold,1,'半径')
    const part=sector(a,0,.22,1.58,pi/2,green,2)
    a.animate(2,t=>part.position.z=t*.47)
    arc(a,1.58,pi/2,0,.22,2,red,'四分之一圆周')
    formula(a,'90° ÷ 360° = 1/4')
  }],
  ['直径翻倍时的周长','小轮 小轮直径一米，标出它的一周。','大轮 大轮直径两米，比较两条直径。','比较 周长等于圆周率乘直径，大轮的周长也是小轮的两倍。',a=>{
    for(const i of [0,1]){
      const x=i?1.61:-2.32,r=.78*(1+i)
      a.ring(x,.2,0,r,sky,i,'轮圈')
      a.rod([x-r,.2,0],[x+r,.2,0],.043,gold,i,'直径')
      a.label(i?'2 m':'1 m',[x,.56],i,.41)
      const dot=a.ball(x+r,.2,.14,.095,red,2,'沿轮圈走一周')
      a.animate(2,t=>dot.position.set(x+r*Math.cos(2*pi*t),.2+r*Math.sin(2*pi*t),.14))
    }
    formula(a,'C₁ = π m     C₂ = 2π m')
  }],
  ['圆面积和半径的平方','小圆 小圆的半径是一厘米，面积是圆周率平方厘米。','放大 半径变成两厘米，观察四块相同的扇形。','平方 半径扩大到两倍，面积扩大到四倍。',a=>{
    sector(a,-2.19,.19,.76,pi*2,sky,0)
    a.rod([-2.19,.19,.23],[-1.43,.19,.23],.04,gold,0,'半径一')
    for(const i of range(4)){
      const wedge=sector(a,1.54,.19,1.52,pi/2,i%2?blue:green,1)
      wedge.rotation.z=i*pi/2
      a.animate(2,t=>{wedge.position.x=1.54+(i===0||i===3?1:-1)*t*.079;wedge.position.y=.19+(i<2?1:-1)*t*.079})
    }
    a.rod([1.54,.19,.23],[3.06,.19,.23],.04,gold,1,'半径二')
    formula(a,'π × 2² = 4π')
  }],
  ['半圆边线要补上直径','整圆 先找到直径六厘米的圆。','对折 圆周的一半长三倍圆周率厘米。','封口 算半圆的周长还要加上六厘米的直径。',a=>{
    const half=sector(a,0,.13,1.68,pi,sky,0)
    const bottom=sector(a,0,.13,1.68,pi,blue,0)
    bottom.rotation.z=pi
    a.animate(1,t=>{bottom.scale.setScalar(1-t);half.position.y=.13-t*.83})
    arc(a,1.68,pi,0,-.7,1,gold,'半圆弧')
    a.rod([-1.68,-.7,.19],[1.68,-.7,.19],.048,red,2,'直径也是边线')
    formula(a,'C = 3π + 6 (cm)')
  }],
]

// 侧面用等宽窄条逼近。半径随展开角减小而增大，展开前后弧长不变。
const cylinderNet:LessonScene=a=>{
  const r=.98,n=48,w=2*pi*r/n
  for(const i of range(n)){
    const side=a.box(0,0,0,w+.003,1.66,.038,i%2?sky:blue,0,'侧面的一小条')
    const angle=(i+.5-n/2)*2*pi/n
    a.animate(1,t=>{
      const k=1-t
      side.position.set(k>0?r*Math.sin(angle*k)/k:r*angle,0,k>0?r*(Math.cos(angle*k)-1)/k+r*k:0)
      side.rotation.y=angle*k
    })
  }
  for(const d of [-1,1]){
    // 底面绕侧面长边的中点翻开，在展开图中与长边相切。
    const base=a.drum(0,d*(.83+r),0,r,.055,gold,0,'底面')
    base.rotation.x=d*pi/2
    a.animate(1,t=>{
      const angle=t*pi/2
      base.rotation.x=d*angle
      base.position.set(0,d*(.83+r*Math.sin(angle)),r*(1-t-Math.cos(angle)))
    })
  }
  a.path([[-pi*r,-.83,.06],[pi*r,-.83,.06]],cream,2,.03,'底面周长')
  a.path([[-3.21,.83],[-3.21,-.83]],cream,2,.03,'高')
  a.label('S侧 = 2πr × h',[2.73,1.76],2,.49)
  a.captions(a.labels,-3.47)
}
const volumeLayers=(cone:boolean):LessonScene=>a=>{
  const r=1.13,h=2.7
  const body=a.group(0,.13,0,0,'底面半径为二')
  body.rotation.x=.24
  body.add(a.drum(0,-h/2,0,r,.065,sky,0,'底面'))
  for(const i of range(12)){
    const layer=a.solid(new a.T.CylinderGeometry(cone?r*(11-i)/12:r,cone?r*(12-i)/12:r,h/12-.009,48),
      i%2?gold:green,[0,-h/2+h*(i+.5)/12,0],1,'按高度切出的一层')
    layer.rotation.x=.24
    const y=layer.position.y
    a.animate(1,t=>{
      const f=clamp(t*12-i)
      layer.scale.y=f
      const pos=y-h/24*(1-f)
      layer.position.set(0,.13+pos*Math.cos(.24),pos*Math.sin(.24))
    })
  }
  a.path([[1.34,1.45],[1.61,1.45],[1.61,-1.18],[1.34,-1.18]],cream,1,.036,'高')
  a.label('3',[2,.12],1,.58)
  formula(a,cone?'V = 4π × 3 ÷ 3 = 4π':'V = 4π × 3 = 12π')
}
const solids:Entry[]=[
  ['从两个底面找圆柱的高','底面 上下两个圆形底面大小相同，互相平行。','平移 让下底面的圆心垂直向上移动。','高度 两个底面之间的垂直距离就是高，沿边上量也一样。',a=>{
    for(const d of [-1,1]){
      a.drum(0,.13+d*1.23,0,1.34,.09,sky,0,'圆形底面')
    }
    a.move(a.ball(0,-1.1,0,.12,gold,1,'沿高移动'),1,[0,1.36,0])
    for(const x of [-1.34,0,1.34])a.rod([x,-1.1,0],[x,1.36,0],.04,x?green:gold,x?2:1,'高')
    a.captions()
  }],
  ['沿高剪开圆柱侧面','观察 先转动圆柱，认清两个圆形底面。','展开 沿一条高剪开侧面，展开得到长方形。','侧面积 长等于底面周长，宽等于高，把它们相乘。',cylinderNet],
  ['区分带盖和无盖的圆筒','侧面 先算圆筒侧面的面积。','无盖 加一个底面，就得到无盖圆筒需要的面积。','带盖 盖上圆盖，再加一个底面，才是完整表面积。',a=>{
    const shell=a.solid(new a.T.CylinderGeometry(1,1,2.02,48,1,true),blue,[0,0,0],0,'侧面')
    shell.rotation.x=.38
    for(const d of [-1,1]){
      const s=d<0?1:2
      const b=a.drum(d*2.8,.93*d,-.38*d,1,.07,d<0?sky:gold,s,d<0?'底':'盖')
      b.rotation.x=.38
      a.move(b,s,[0,.93*d,.38*d])
    }
    formula(a,'S表 = 2πrh + 2πr²')
  }],
  ['圆柱的体积等于底面积乘高','底面 半径是二，底面积是四倍圆周率。','堆叠 每一层一样粗，一直叠到高为三。','求积 底面积乘高，体积是十二倍圆周率。',volumeLayers(false)],
  ['圆锥的高和斜边','顶点 找出圆锥的顶点和圆形底面。','垂直 从顶点向底面圆心连线，这一段是高。','斜线 连向底面圆周的线比高长，不能拿它当高。',a=>{
    const shape=a.solid(new a.T.ConeGeometry(1.57,2.78,48,1,true,pi/2,pi),blue,[0,.18,0],0,'圆锥后半面')
    shape.rotation.x=.2
    const top=[0,1.54,.276],foot=[0,-1.18,-.276]
    a.ball(0,1.54,.276,.1,gold,0,'顶点')
    a.ring(0,-1.18,-.276,1.57,sky,0,'底面圆周').rotation.x=pi/2+.2
    a.rod(top,foot,.046,gold,1,'高')
    a.rod(foot,[1.57,-1.18,-.276],.034,cream,1,'底面半径')
    a.rod(top,[1.57,-1.18,-.276],.046,red,2,'母线')
    a.captions()
  }],
  ['等底等高的圆锥与圆柱比体积','条件 圆锥和圆柱的底面相同，高也相等。','装入 每次倒入一满锥的水，圆柱内水面就升高三分之一。','比较 三次刚好装满，圆锥体积是圆柱体积的三分之一。',a=>{
    const cone=a.solid(new a.T.ConeGeometry(1,2.7,48),gold,[-2,.14,0],0,'圆锥')
    for(const d of [-1,1]){
      a.ring(1.86,.14+1.35*d,0,1,cream,0,'圆柱底面').rotation.x=pi/2
      a.rod([1.86+d,-1.21,0],[1.86+d,1.49,0],.031,cream)
    }
    for(const i of range(3)){
      const water=a.drum(1.86,-.76+.9*i,0,1,.885,i%2?blue:sky,1,'第 '+(i+1)+' 次')
      a.animate(1,t=>{
        const f=clamp(3*t-i)
        water.scale.y=f
        water.position.y=-1.21+.9*i+.45*f
      })
    }
    a.animate(1,t=>cone.rotation.z=-.59*Math.abs(Math.sin(t*3*pi)))
    formula(a,'V锥 = V柱 ÷ 3')
  }],
  ['由底面半径和高算圆锥体积','求底 半径是二，底面积是四倍圆周率。','乘高 高为三，等底等高的圆柱体积是十二倍圆周率。','除三 圆锥的体积还要除以三，得到四倍圆周率。',volumeLayers(true)],
]

const portions:Entry[]=[
  ['用百分数比较四分之一','总体 把一个正方形等分成一百格。','涂色 涂出二十五格，刚好占全部的四分之一。','读法 百分之二十五表示涂色部分和整体之间的关系。',hundred(25,'25% = 1/4')],
  ['用百分率计算命中数','总数 一共投了二十次球。','比例 命中率是百分之六十五，看看亮起的球。','结果 二十乘百分之六十五，命中十三次。',percentage(20,65,'20 × 65% = 13')],
  ['从合格数反求抽检总数','合格 十八件产品通过了检验。','比率 已知合格率是百分之九十。','总数 用合格数除以合格率，共抽检了二十件。',percentage(20,90,'18 ÷ 90% = 20',true)],
  ['折扣和节约的百分比','原价 原来标价八十元。','现价 现在花六十元就能买到，只付原价的百分之七十五。','节省 比原来少花二十元，节省百分之二十五。',growth(80,60,'(80 − 60) ÷ 80 = 25%')],
  ['扇形统计图中的圆心角','总体 圆表示全部三十六位同学。','占比 喜欢游泳的有十二位，占全班三分之一。','角度 三百六十度乘三分之一，得到一百二十度。',a=>{
    sector(a,0,.18,1.52,2*pi,blue,0)
    const part=sector(a,0,.18,1.52,pi*2/3,gold,1)
    a.animate(1,t=>part.position.z=.21+t*.4)
    arc(a,.51,2*pi/3,0,.18,2,red,'圆心角')
    a.label('120°',[1.92,1.06],2,.49)
    formula(a,'360° × 12/36 = 120°')
  }],
]

const beads=(m:number,n:number,k:number,eq:string,expand=false):LessonScene=>a=>{
  const pitch=Math.min(.76,7.6/(Math.max(m,n)*k))
  for(const [row,count] of [m,n].entries()){
    const y=row?-.59:.88
    for(const i of range(k*count)){
      const j=Math.floor(i/count),x=grid(i,k*count,pitch)
      const b=a.ball(x,y,0,pitch*.4,row?gold:sky,expand&&j?1:0,row?'后项':'前项')
      a.animate(1,t=>b.position.x=x+grid(j,k,.32)*t)
    }
    a.label(String(k*count),[4.39,y],1,.52)
  }
  formula(a,eq)
}
const variablePairs=(inverse:boolean):LessonScene=>a=>{
  const values=inverse?[1,2,3,4,6,12]:[1,2,3,4,5,6]
  const pts=values.map(x=>[-3.12+(inverse?.51:1.02)*x,-1.25+(inverse?12/x:2*x)*.254,.13])
  a.path([[-3.12,2.04],[-3.12,-1.25],[3.55,-1.25]],cream)
  for(const [i,p] of pts.entries()){
    const s=i===0?0:1
    const b=a.ball(p[0],-1.25,.14,.108,gold,s,'对应数量')
    a.move(b,s,p)
    a.label(String(values[i]),[p[0],-1.56],s,.34)
    a.label(String(inverse?12/values[i]:2*values[i]),[p[0],p[1]+.3],s,.35)
  }
  const path=inverse?range(100).map(i=>{const x=1+i/9;return [-3.12+.51*x,-1.25+3.048/x,.1]}):[[-3.12,-1.25,.1],pts[5]]
  a.path(path,green,2,.036,inverse?'乘积不变':'过原点的直线')
  a.label(inverse?'xy = 12':'y ÷ x = 2',[1.03,inverse?1.29:1.88],2,.49)
  a.captions()
}
const ratios:Entry[]=[
  ['按顺序读出两个数的比','看颜色 蓝珠两颗，黄珠三颗。','定顺序 蓝珠数在前，黄珠数在后。','读比 蓝珠数与黄珠数的比是二比三，交换顺序就是三比二。',beads(2,3,1,'蓝 : 黄 = 2 : 3')],
  ['从比的前项和后项求比值','数量 数一数，有六颗蓝珠和四颗黄珠。','除法 前项除以后项，后项不能是零。','比值 六除以四等于一点五，蓝珠数是黄珠数的一点五倍。',beads(3,2,2,'6 : 4 = 6 ÷ 4 = 1.5')],
  ['前后项同除一个数来化简比','原比 六颗蓝珠和九颗黄珠的数量比是六比九。','分组 两种珠子分别平均分成三组。','化简 只比较各自的一组，得到最简单的整数比二比三。',beads(2,3,3,'6 : 9 = 2 : 3')],
  ['用相等的比值判断比例','一组 蓝珠与黄珠的数量比为三比四。','两组 两种珠子都扩大到两倍，得到六比八。','比例 两个比的比值相等，所以可以组成比例。',beads(3,4,2,'3 : 4 = 6 : 8',true)],
  ['用面积看内项积等于外项积','外项 在二比三等于四比六中，外项二和六相乘得到十二。','内项 把同样的小格排成三行四列，内项积也是十二。','结论 两个长方形的格数一样多，内项积等于外项积。',a=>{
    for(const i of range(12)){
      const cell=a.box(grid(i%6,6,.76),grid(Math.floor(i/6),2,.76),0,.71,.71,.25,i<6?sky:gold,0,'单位面积')
      a.move(cell,1,[grid(i%4,4,.76),grid(Math.floor(i/4),3,.76),0],.47)
    }
    a.label('2 : 3 = 4 : 6',[0,1.84],0,.54)
    formula(a,'2 × 6 = 3 × 4')
  }],
  ['单价一定时的正比例','一件 一支笔两元，用横坐标表示数量，纵坐标表示总价。','多个 数量翻倍，总价也翻倍，总价除以数量始终是二。','图像 各点都落在过原点的同一条直线上。',variablePairs(false)],
  ['固定面积时的反比例','定积 一个长方形面积是十二，横坐标表示长，纵坐标表示宽。','变化 长变为两倍，宽就减为原来的一半。','图像 每一对长和宽的乘积都等于十二，这些点落在同一条曲线上。',variablePairs(true)],
  ['把图上距离换算成实地距离','图距 测得图上两地相距四厘米。','比例尺 比例尺是一比五千，每一厘米代表实际五千厘米。','换算 实地距离是两万厘米，也就是二百米。',a=>{
    for(const i of range(5)){
      const x=(i-2)*.93
      a.rod([x,.62,0],[x,.99,0],.027,cream)
      a.label(String(i),[x,1.23],0,.39)
      if(i<4){
        a.box(x+.465,.57,0,.92,.19,.19,i%2?sky:gold,0,'图上一厘米')
        const road=a.box(x+.465,.57,0,.92,.31,.25,i%2?sky:gold,1,'实际五十米')
        a.move(road,1,[grid(i,4,1.85),-.57,0])
        a.animate(1,t=>road.scale.x=1+t)
      }
    }
    a.tree(-4,-.65,1,.47);a.tree(4,-.65,1,.47)
    a.label('1 : 5000',[0,1.91],1,.46)
    formula(a,'4 × 5000 cm = 200 m')
  }],
  ['放大长方形时保持边长比','原图 原图长三格，宽两格。','放大 每条边都扩大到两倍，得到六格乘四格的长方形。','比较 长和宽的比不变，面积变成四倍。',a=>{
    const rect=a.box(-2.59,.11,0,1.86,1.24,.19,sky,0,'原图')
    const big=a.box(-2.59,.11,0,1.86,1.24,.19,blue,1,'放大图')
    a.move(big,1,[1.64,.11,0])
    a.animate(1,t=>{big.scale.x=big.scale.y=1+t})
    for(const d of [-1,1])for(const e of [-1,1]){
      const quarter=rect.clone()
      a.add(quarter,[1.64+.94*d,.11+.63*e,.22],2,'与原图全等')
    }
    formula(a,'3 : 2 = 6 : 4')
  }],
  ['按二比三分配十五颗珠子','总量 一共十五颗珠子，要按二比三分给两人。','一份 总份数是五，一份有三颗。','分配 第一人拿两份共六颗，第二人拿三份共九颗。',amount(15,5,2,false,'15 ÷ (2 + 3) = 3     6 : 9')],
]

export const fiveFour:Unit[]=[
  ['第一章',rationalParts],['第二章',roundFigures],['第三章',solids],
  ['第四章',portions],['第五章',ratios],
]

const signedWalk=(start:number,step:number,repeats:number,text:string):LessonScene=>a=>{
  const end=start+step*repeats
  const span=Math.max(4,Math.abs(start),Math.abs(end))
  const scale=4.09/span
  a.path([[-4.46,0],[4.46,0],[4.15,.21]],cream)
  for(const i of range(2*span+1)){
    const x=(i-span)*scale
    a.rod([x,0,0],[x,.14,0],.021,cream)
    a.label(String(i-span),[x,-.43],0,.39)
  }
  const token=a.ball(start*scale,.32,.09,.16,sky,0,'起点 '+start)
  a.animate(1,t=>token.position.set((start+step*repeats*t)*scale,.32+Math.abs(Math.sin(repeats*pi*t))*.9,.09))
  for(const i of range(repeats)){
    const x=(start+i*step)*scale
    a.path(range(25).map(j=>[x+j/24*step*scale,.32+.9*Math.sin(pi*j/24),0]),gold,1,.026,'移动 '+step)
  }
  a.ring(end*scale,-.43,0,.36,green,2,'终点')
  formula(a,text)
}
const opposite=(start:number,factor:number,result:string):LessonScene=>a=>{
  const expanded=start*Math.abs(factor)
  const r=3.46/Math.max(Math.abs(start),Math.abs(expanded))
  a.path([[-4,0],[4,0],[3.74,.19]],cream)
  a.label('0',[0,-.51],0)
  const dot=a.ball(start*r,0,.15,.2,sky,0,'原数')
  a.label(String(start),[start*r,-.51],0,.46)
  a.animate(1,t=>dot.position.x=r*(start+(expanded-start)*t))
  if(factor!==-1)a.label(String(expanded),[expanded*r,-.51],1,.46)
  const other=a.ball(expanded*r,0,.14,.2,gold,1,'绕零点旋转半圈')
  a.animate(2,t=>other.position.set(expanded*r*Math.cos(pi*t),Math.sin(pi*t)*1.53,.14))
  a.label(String(-expanded),[-expanded*r,-.51],2,.46)
  formula(a,result)
}
const powers=(times:number):LessonScene=>a=>{
  for(const i of range(times)){
    const x=grid(i,times,2.88),negative=i%2===0
    const group=a.group(x,0,0,Math.min(i,1),'第 '+(i+1)+' 次乘负二')
    for(const j of range(2**(i+1)))group.add(a.ball(grid(j%2,2,.43),grid(Math.floor(j/2),2**i,.43),0,.19,negative?red:sky))
    a.animate(Math.min(i,1),t=>group.rotation.y=t*pi*2)
    a.label(String((-2)**(i+1)),[x,1.41],i===0?0:1,.57)
  }
  formula(a,times===2?'(−2)² = (−2) × (−2) = 4':'(−2)³ = 4 × (−2) = −8')
}
export const fiveFourLower:Unit[]=[
  ['第六章',[
    ['以海平面为零点','基准 把海平面的高度记作零米。','上方 海鸟在海面上方三米，高度记作正三米。','下方 潜水员在海面下方两米，高度记作负二米，零既非正数也非负数。',a=>{
      a.box(0,0,0,7,.064,1.5,blue,0,'海平面')
      a.label('0 m',[3.98,0],0,.42)
      const bird=a.group(-1.82,0,0,1,'海鸟')
      bird.add(a.ball(0,0,0,.19,cream))
      for(const d of [-1,1])bird.add(a.rod([0,0,0],[d*.58,.26,0],.061,cream))
      a.move(bird,1,[-1.82,1.65])
      a.label('+3 m',[-.71,1.62],1,.46)
      const diver=a.actor(1.42,0,gold,2,'潜水员',.72)
      diver.rotation.z=pi*.46
      a.move(diver,2,[1.42,-1.1])
      a.label('−2 m',[.06,-1.1],2,.46)
      for(const i of [-2,-1,0,1,2,3])a.rod([0,i*.55,-.56],[.18,i*.55,-.56],.024,cream)
      a.captions()
    }],
    ['在数轴上标出负分数','单位 从负一到零的长度是一个单位。','等分 把这一段分为四等份，从零向左走三小格。','定位 到达负四分之三，它比负一大，比零小。',a=>{
      a.path([[-3.78,0],[3.78,0],[3.47,.22]],cream)
      for(const i of range(9)){
        const x=(i-4)*.79
        a.rod([x,0,0],[x,i%4?.17:.33,0],.031,sky,i%4?1:0,'刻度')
        if(i%4===0)a.label(String(i/4-1),[x,-.52],0)
      }
      a.move(a.ball(0,.34,0,.16,gold,0,'从零出发'),1,[-2.37,.34],.64)
      a.label('−3/4',[-2.37,1.05],2,.52)
      formula(a,'−1 < −3/4 < 0')
    }],
    ['相反数关于原点对称','原数 标出正三。','距离 它到原点的距离是三。','相反数 转过半圈后得到负三，距离相等而方向相反。',opposite(3,-1,'−(+3) = −3')],
    ['负数的绝对值越大数越小','两点 数轴上标出负二和负五。','距离 它们到零的距离分别是二和五。','比较 负五离零更远，也更靠左，所以负五更小。',a=>{
      a.path([[-4.11,0],[4.11,0]],cream)
      for(const i of range(7))a.label(String(i-5),[grid(i,7,1.24),-.51],0,.48)
      for(const [i,n] of [2,5].entries()){
        const x=2.48-1.24*n,y=.57+i*.77
        a.ball(x,0,0,.14,i?gold:sky,0,'负'+n)
        const stick=a.box(2.48,y,0,n*1.24,.16,.16,i?gold:sky,1,'距离 '+n)
        a.animate(1,t=>{stick.position.x=2.48-t*n*.62;stick.scale.x=t})
      }
      formula(a,'|−5| > |−2|    −5 < −2')
    }],
  ]],
  ['第七章',[
    ['两个负数相加','起点 从负二出发。','方向 加上负三，沿数轴向左走三个单位。','和 数值的绝对值相加，结果仍然是负数。',signedWalk(-2,-3,1,'(−2) + (−3) = −5')],
    ['互为相反数的和','起点 标出正四。','移动 再加负四，回走四格。','抵消 正四和负四互为相反数，相加得到零。',signedWalk(4,-4,1,'4 + (−4) = 0')],
    ['减去负数等于加相反数','起点 先站在负二处。','转化 减去负五，就是加上正五，向右走五格。','终点 穿过原点，到达正三。',signedWalk(-2,5,1,'−2 − (−5) = −2 + 5 = 3')],
    ['从正数减去更大的正数','开始 晨间气温三摄氏度。','降温 降低七摄氏度，在数轴上向左走七格。','结果 现在是零下四摄氏度。',signedWalk(3,-7,1,'3 − 7 = −4')],
    ['负数乘正整数是重复相加','变化 每分钟水位变化负二厘米。','累计 三分钟内连续变化三次，每次向左两格。','乘积 用负二乘三表示，水位共下降六厘米。',signedWalk(0,-2,3,'(−2) × 3 = −6')],
    ['负数乘负数的符号','起点 从负二开始。','大小 先乘三得到负六。','方向 乘负三所得的数与乘三所得的数互为相反数，结果为正六。',opposite(-2,-3,'(−2) × (−3) = 6')],
    ['有理数除法转成乘倒数','被除数 观察负六所在的位置。','倒数 除以负三等于乘负三分之一，先把距离缩为三分之一。','符号 再取相反数，得到正二。',opposite(-6,-1/3,'(−6) ÷ (−3) = 2')],
    ['负数的平方','底数 底数是负二，括号把负号也括起来。','相乘 两个负二相乘，负号相消。','结果 负二的平方等于正四。',powers(2)],
    ['负数的三次方','底数 底数是负二，指数是三。','连乘 前两个负二相乘得四，再乘一个负二。','结果 三个负因数相乘，结果是负八。',powers(3)],
  ]],
]
