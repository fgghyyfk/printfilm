import type { Entry } from './books.ts'
import { type Stage,result,segment,adjust } from './mathLab.ts'
import { sky,green,gold,blue,cream,red,wood,range,pi } from './stage.ts'

function paper(a:Stage,n:number){
  for(const i of range(4*n)){
    const x=(i%6-2.5)*1.06,y=1.97-Math.floor(i/6)*.96
    const g=a.group(x,y,0,0,i<n?'甲组纸花':'乙组纸花')
    for(let j=0;j<5;j++)g.add(a.ball(.21*Math.sin(j*2*pi/5),.21*Math.cos(j*2*pi/5),0,.156,i<n?gold:sky))
    g.add(a.ball(0,0,.14,.115,cream))
    const u=(Math.floor(i/4)-(n-1)/2)*1.56
    a.move(g,1,[u+(i%2-.5)*.74,.39+(i%4<2?.42:-.42)])
    if(i%4===0)a.box(u,.39,-.29,1.49,1.77,.08,blue,2,'一张纸')
  }
  result(a,'('+n+' + '+3*n+') × 1/4 = '+n+' 张')
}
function solar(a:Stage){
  for(const i of range(24)){
    const x=(i%6-2.5)*1.08,y=1.74-Math.floor(i/6)*.88
    const panel=a.box(x,y,0,1.01,.79,.17,blue,0,'一天发电量的二十四分之一')
    panel.rotation.x=.31
    const j=i<8?0:i<17?1:i<21?2:3
    const b=a.ball(x,y,.24,.215,[gold,green,sky,cream][j],1,['居民','工业','农业','其他'][j])
    const u=[8,9,4,3][j],k=i-[0,8,17,21][j]
    a.move(b,2,[(k-(u-1)/2)*.75,1.74-j*.88,.35])
    a.animate(2,t=>panel.scale.setScalar(1-.93*t))
  }
  result(a,'1/3 + 3/8 + 1/6 = 21/24 = 7/8')
}
function desk(a:Stage,n:number){
  const w=.372*n
  a.box(0,.36,0,3.72,3.72,.21,blue,0,'一平方米')
  const top=a.box((w-3.72)/2,.36+(w-3.72)/2,.22,w,w,.21,green,1,'正方形桌面')
  a.animate(1,t=>top.scale.setScalar(t))
  for(const d of range(11)){
    const x=-1.86+d*.372
    a.rod([x,-1.5,.39],[x,2.22,.39],.01,cream,2,'每小格零点零一平方米')
    a.rod([-1.86,x+.36,.39],[1.86,x+.36,.39],.01,cream,2,'每小格零点零一平方米')
  }
  result(a,'1 − '+n/10+'² = '+(100-n*n)/100+' m²')
}
function bound(a:Stage,n:number){
  a.rod([-3.76,-.82,0],[3.76,-.82,0],.04,cream,0,'共十个单位')
  for(const i of range(11))a.box(-3.75+i*.75,-.7,0,.043,.26,.16,cream,0,'刻度 '+i)
  for(const i of range(n))segment(a,-3.75+1.5*i,-2.25+1.5*i,.36,1,i%2?sky:green,'二个单位')
  a.rod([2.25,-1.25,.12],[2.25,1.55,.12],.058,red,0,'严格小于八')
  a.label('8',[2.25,1.96],0,.47)
  a.ring(-3.75+1.5*n,.36,.21,.24,n<4?gold:red,2,'结果 '+2*n)
  result(a,n+' × 2/5 '+(n<4?'<':n===4?'=':'>')+' 8/5')
}
function transfer(a:Stage,n:number){
  for(const i of range(12)){
    const left=i<6+n
    const j=left?i:i-6-n
    const g=a.size(a.fruit((left?-2.17:2.17)+(j%3-1)*.93,1.73-Math.floor(j/3)*1.02,0,i>=6&&left?gold:red),1.05)
    if(i>=6&&left){
      const k=i-n
      a.move(g,1,[2.17+(k%3-1)*.93,1.73-Math.floor(k/3)*1.02],.61)
    }
  }
  for(const d of [-1,1])segment(a,d*2.17-1.57,d*2.17+1.57,-.22,2,green,'六个')
  result(a,'('+ (6+n)+' − '+n+') × 2 = 12')
}
function inverse(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.13
    a.box(x,1.5,0,1.05,.69,.34,i<4?sky:blue,0,'全长六米')
    if(i<4)a.move(a.box(x,1.5,.33,1.06,.65,.25,gold,1,'已取一米'),1,[x,.12])
  }
  segment(a,-3.39,1.13,-.81,2,gold,'四米')
  segment(a,1.13,3.39,-.81,2,sky,'剩余两米')
  result(a,'4 ÷ 6 = 2/3     4 ÷ 2/3 = 6')
}
function reels(a:Stage,n:number){
  for(const d of [-1,1]){
    const g=a.group(2.54*d,1.29,0,0,'胶卷盘')
    g.add(a.ring(0,0,0,.91,cream),a.drum(0,0,0,.19,.21,sky))
    for(const k of range(6))g.add(a.rod([0,0,0],[.89*Math.cos(k*pi/3),.89*Math.sin(k*pi/3),0],.039,cream))
    a.animate(1,t=>g.rotation.z=-n*pi*t)
  }
  a.box(0,-.53,-.26,8.13,1.08,.14,blue,0,'胶片')
  for(const i of range(24)){
    const x=(i-11.5)*.33
    const tile=a.box(x,-.53,0,.29,.71,.17,i<6*n?gold:sky,1,'第'+(i+1)+'帧')
    a.animate(1,t=>tile.scale.y=Math.min(1,Math.max(0,t*24-i)))
  }
  segment(a,-3.96,-3.96+1.98*n,-1.43,2,gold,'播放的画面')
  result(a,n+'/4 ÷ (1/24) = '+6*n+' 帧')
}
function compare(a:Stage,product:boolean){
  const v=product?[4,6,3]:[3,6,4]
  for(const [i,k] of v.entries()){
    const y=1.64-i*1.34
    segment(a,-3.8,-3.8+k,y,0,[sky,gold,green][i],'原数 '+k)
    const edge=a.ball(-3.8+k,y,.24,.142,cream,0,'起点')
    a.move(edge,1,[.2,y])
    a.label((product?['× 1','× 2/3','× 4/3']:['÷ 3/4','÷ 3/2','÷ 1'])[i],[3.44,y],1,.42)
    a.label(String(k),[-4.2,y],2,.43)
  }
  a.rod([.2,-1.51,0],[.2,2.14,0],.049,red,2,'结果都等于四')
  result(a,product?'3 × 4/3 = 4 × 1 = 6 × 2/3':'3 ÷ (3/4) = 4 ÷ 1 = 6 ÷ (3/2)')
}
function meeting(a:Stage,whole:boolean){
  const cars=[a.cart(-3.74,1.11,sky,0,'甲车'),a.cart(3.74,1.11,gold,0,'乙车')]
  a.rod([-4.49,.53,0],[4.49,.53,0],.061,cream,0,'两地之间')
  for(const [i,car] of cars.entries()){
    a.size(car,.72)
    a.move(car,1,[.748+(i?.69:-.69),1.11])
    segment(a,i?3.74:-3.74,.748,-.4,2,i?gold:sky,i?'乙走的部分':'甲走的部分')
  }
  if(whole)for(const i of range(6))a.rod([-3.74+1.496*i,-.9,0],[-3.74+1.496*i,-.16,0],.032,cream,2,'五等份')
  result(a,whole?'1 ÷ (1/2 + 1/3) = 6/5 h':'(60 + 40) × 3/4 = 75 km')
}
function type(a:Stage,n:number){
  a.box(0,.34,0,6.89,4.02,.29,cream,0,'整篇文章')
  for(const i of range(12)){
    const y=2.01-i*.31
    const k=i<3?0:i<n?1:2
    segment(a,-2.86,2.86,y,k,[blue,green,red][k],i<n?'已完成':'剩余').position.z=.29
  }
  result(a,n+' × 1/12 = '+n+'/12    剩 '+(12-n)+'/12')
}
function bounce(a:Stage,n:number){
  const y=-1.34
  segment(a,-4.17,4.17,y-.22,0,cream,'地面')
  const ball=a.ball(-3.74,y+3.54,.25,.19,gold,0,'反弹高度每次减半')
  const times=[1,...range(n).map(i=>2*Math.sqrt(.5**(i+1)))]
  const elapsed=(i:number)=>times.slice(0,i).reduce((sum,t)=>sum+t,0)
  const duration=elapsed(times.length)
  function point(i:number,u:number){
    const h=3.54*.5**i
    return [-3.74+7.48*(elapsed(i)+u*times[i])/duration,y+h*(i===0?1-u*u:4*u*(1-u)),.25]
  }
  for(const i of range(n+1)){
    a.path(range(25).map(k=>point(i,k/24)),i?sky:cream,1,.026,'第'+i+'段轨迹')
    const p=point(i,i?.5:0)
    a.rod([p[0],y,0],p,.024,green,2,'高度 '+16*.5**i)
    a.label(String(16*.5**i),[p[0],p[1]+.34],2,.43)
  }
  a.animate(1,t=>{
    const u=t*duration
    const i=times.findIndex((_,j)=>u<=elapsed(j+1))
    ball.position.fromArray(point(i,(u-elapsed(i))/times[i]))
  })
  result(a,'16 × (1/2)^'+n+' = '+16*.5**n+' m')
}
function fleet(a:Stage,n:number){
  for(const i of range(10)){
    const x=(i%5-2)*1.63,y=i<5?1.39:-.46
    const g=a.size(a.cart(x,y,i<n?green:blue,i<n?0:1,'总量的十分之一'),.61)
    a.animate(i<n?0:1,t=>g.position.x=x-1.07*(1-t))
    if(i>=n)a.ball(x,y+.64,.14,.129,gold,2,'还需一辆')
  }
  result(a,'(1 − '+n+'/10) ÷ 1/10 = '+(10-n)+' 辆')
}
function over(a:Stage,n:number){
  for(const i of range(12)){
    const x=(i-5.5)*.66
    if(i<10)a.box(x,1.4,0,.61,.65,.36,blue,0,'计划的一成')
    if(i<10)a.box(x,1.4,.22,.61,.65,.11,sky,0,'原计划')
    if(i<5+n)a.move(a.box(x,1.4,.49,.61,.62,.21,i<5?green:gold,1,'实际完成'),1,[x,-.17])
    if(i>=10&&i<5+n)a.ring(x,-.17,.34,.44,red,2,'超产部分')
  }
  segment(a,-3.96,2.64,-1.24,2,sky,'计划十份')
  result(a,'1/2 + '+n+'/10 − 1 = '+(n-5)+'/10')
}
function unit(a:Stage){
  for(const i of range(5))for(const j of range(3)){
    const x=(i-2)*1.51,y=1.67-j*1.28
    a.box(x,y,0,1.4,1.16,.49,i?blue:j?sky:gold,i?2:j?1:0,'每班三十人')
    if(!i&&!j)a.label('30',[x,y,.36],0,.45,'#133248')
    else a.ball(x,y,.36,.146,cream,i?2:1,'一个班')
  }
  result(a,'30 ÷ 1/3 ÷ 1/5 = 450 人')
}
function weight(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.57
    const box=a.group(x,.24,-.4,0,'每箱四袋')
    box.rotation.x=.23
    box.add(a.box(0,-.87,0,1.42,.21,1.24,wood),a.box(0,0,-.61,1.42,1.7,.11,wood))
    for(const d of [-1,1])box.add(a.box(d*.68,0,0,.09,1.8,1.28,wood))
    for(const j of range(4)){
      const bag=a.box(x+.32*(j%2?1:-1),1.78,0,.55,.64,.81,i%2?sky:green,1,'每袋四分之三千克')
      a.move(bag,1,[bag.position.x,-.26+.76*Math.floor(j/2)])
    }
    a.label('3 kg',[x,-1.24],2,.42)
    a.box(x,-1.64,0,1.38,.08,.14,gold,2,'每箱三千克')
  }
  result(a,'3/4 × 4 × '+n+' = '+3*n+' kg')
}
function ice(a:Stage,n:number){
  a.box(-2.27,.38,0,2.16,2.16,2.16,sky,0,'原来的体积').rotation.set(.32,.48,0)
  for(const i of range(10)){
    const p=a.box(1.79,1.93-i*.36,0,2.22,.34,1.09,i?blue:cream,i?1:2,i?'水的体积':'减少的一份')
    a.move(p,i?1:2,[1.79,1.93-i*.36,.16],.3)
  }
  a.label(9*n+' L',[3.81,-.13],1,.41)
  result(a,9*n+' ÷ 9/10 = '+10*n+' L')
}
function market(a:Stage,mode:number){
  const c=[red,red,red,sky,green,green]
  for(const i of range(6)){
    const x=(i-2.5)*1.21
    const coin=a.drum(x,.61,0,.53,.17,c[i],0,['进货','进货','进货','租金','利润','利润'][i])
    coin.rotation.x=pi/2
    a.move(coin,1,[x,i<3?1.42:i===3?.49:-.62])
    if(mode===0?i<4:mode===1?i===1||i===2:i>=4)a.ring(x,coin.position.y+(i<3?.81:i===3?-.12:-1.23),.25,.61,gold,2,'计入本次计算')
    a.label('20',[x,i<3?1.42:i===3?.49:-.62,.19],1,.39,'#17314a')
  }
  if(mode===2)for(const i of range(5))a.box(-3.24+i*.74,-.81,0,.67,.73,.31,green,2,'一天利润')
  result(a,['120 × (1/2 + 1/6) = 80 元','120 × (1/2 − 1/6) = 40 元','120 × (1 − 1/2 − 1/6) × 5 = 200 元'][mode])
}
function field(a:Stage,area:boolean){
  for(const i of range(6))for(const j of range(4)){
    const x=(i-2.5)*.98,y=1.86-j*.98
    a.box(x,y,0,.92,.92,.25,area?green:i<3?sky:blue,0,'一平方米')
    if(!area&&i<3&&j<3)a.move(a.ball(x,y+.4,.24,.31,gold,1,'一格菜地'),1,[x,y,.24])
    if(area&&j===0)a.rod([x-.47,2.42,0],[x+.47,2.42,0],.033,cream,1,'长六米')
  }
  if(area)a.rod([3.32,-1.59,0],[3.32,2.35,0],.062,gold,2,'宽四米')
  else segment(a,-2.94,0,-1.82,2,gold,'半块地')
  result(a,area?'6 × (6 × 2/3) = 24 m²':'1/2 × 3/4 = 9/24 = 3/8')
}
export const fractionWorkshop:[string,Entry[]][]=[
  ['第一章',[
    adjust('剪纸花 · 两组一共用几张纸',['甲组朵数',2,6,4],['纸花','拼组','用量'],n=>({
      steps:['两组分别剪了'+n+'朵和'+3*n+'朵纸花，每朵用四分之一张纸。','每四朵凑成一张纸的用量。','先把朵数相加再乘四分之一，一共用'+n+'张纸。'],demo:a=>paper(a,n)
    })),
    ['三类用电占同一个总量的几分之几','整体 假设发电总量分成二十四份。','分配 居民用三分之一，工业用八分之三，农业用六分之一。白色表示其余用电。','合计 前三种占八份、九份和四份，合起来占二十四分之二十一，约成八分之七。',solar],
    adjust('边长缩短后桌面少了多少平方米',['边长（分米）',3,9,8],['基准','重叠','面积差'],n=>({
      steps:['蓝色正方形是一个平方米。','小正方形边长'+n+'分米，面积是'+n*n+'平方分米。','还露出'+(100-n*n)+'格，合计'+(100-n*n)/100+'平方米。'],demo:a=>desk(a,n)
    })),
    adjust('满足乘积限制的最大整数',['试填整数',1,5,3],['限制','试填','判断'],n=>({
      steps:['五分之二乘一个正整数，积要小于五分之八。','试填'+n+'，得到五分之'+2*n+'。','这个数'+(n<4?'符合':'不符合')+'条件。四恰好到达红线，不能取，最大只能填三。'],demo:a=>bound(a,n)
    })),
    adjust('移走几个苹果后两筐相等',['移走个数',1,3,2],['第一筐','移入','两筐合计'],n=>({
      steps:['第一筐有'+(6+n)+'个苹果。','从第一筐拿出'+n+'个，放到第二筐，两筐刚好相等。','每筐现在都是六个，合计十二个。移入和移出不改变总数。'],demo:a=>transfer(a,n)
    })),
    ['从一个分数乘法写出两个除法','乘积 六米彩带的三分之二是四米。','求分率 已知四米和六米，用四除以六得到三分之二。','求整体 已知四米对应三分之二，用四除以三分之二还原为六米。',inverse],
    adjust('一段胶片有多少帧',['时长（四分之一秒）',1,4,2],['每帧','放映','计数'],n=>({
      steps:['假设影片每秒二十四帧，每帧用时二十四分之一秒。','播放'+n/4+'秒。','总时长除以一帧用时，得到'+6*n+'帧。'],demo:a=>reels(a,n)
    })),
    ['商相等时怎样比较三个被除数','原数 蓝条三，黄条六，绿条四。','除数 分别除以四分之三、二分之三和一，商都等于四。','比较 商是相同的正数，被除数等于商乘除数，所以除数越大，被除数就越大。',a=>compare(a,false)],
    ['相向而行 · 用速度和求总路程','起点 两车同时相向出发，每小时分别走六十千米和四十千米。','相遇 两车都走了四分之三小时。','总路程 把两个速度相加，再乘相遇时间，两地相距七十五千米。',a=>meeting(a,false)],
    adjust('录入文章 · 已用时间与剩余分率',['已经录入的小时数',4,11,8],['已知','进度','剩余'],n=>({
      steps:['三小时完成四分之一，按相同速度每小时完成十二分之一。','录入'+n+'小时，就完成了十二分之'+n+'。','剩余部分占十二分之'+(12-n)+'。'],demo:a=>type(a,n)
    })),
    ['相向而行 · 不知道路程时怎样求时间','单位一 两车各走完全程分别要两小时和三小时。','相遇 一小时分别走全程的二分之一和三分之一。','计算 合起来每小时走全程的六分之五，相遇要五分之六小时。',a=>meeting(a,true)],
    adjust('反弹高度 · 每一次都以哪次高度为准',['反弹次数',1,4,3],['释放','反弹','高度'],n=>({
      steps:['假设球从十六米高处水平抛出，忽略空气阻力。','每次反弹到前一次高度的一半，水平速度不变。','第'+n+'次反弹到'+16*.5**n+'米，每次都要重新确定作为整体的高度。'],demo:a=>bounce(a,n)
    })),
    adjust('货车运送 · 已知部分车次求剩余车次',['已运车次',2,8,4],['已运','每次','剩余'],n=>({
      steps:['每次满载量相同，'+n+'次运了总量的十分之'+n+'。','用已运的分率除以次数，每次运十分之一。','剩下的分率再除以十分之一，还要'+(10-n)+'次。'],demo:a=>fleet(a,n)
    })),
    adjust('两期产量合起来超出计划多少',['下半年完成的十分之几',6,7,6],['计划','实际','超出'],n=>({
      steps:['全年计划分十份，上半年完成一半。','下半年又完成全年计划的十分之'+n+'。','把两期相加再减去一个全年计划，超出的部分占计划的十分之'+(n-5)+'。'],demo:a=>over(a,n)
    })),
    ['从一个班连续两次反推全校人数','一个班 三十人是一个年级的三分之一。','一个年级 年级有九十人，占全校的五分之一。','全校 九十除以五分之一，全校共有四百五十人。',unit],
    adjust('糖果装箱 · 每袋质量乘袋数再乘箱数',['箱数',2,5,3],['箱子','装袋','总重'],n=>({
      steps:['摆出'+n+'个纸箱，每箱四袋糖。','每袋四分之三千克，四袋共三千克。','每箱三千克，全部糖果共'+3*n+'千克。'],demo:a=>weight(a,n)
    })),
    adjust('融化后体积变小 · 反推原来冰的体积',['每一份升数',1,6,3],['原体积','融化','反推'],n=>({
      steps:['假设冰融化后的体积约为原来的十分之九。','水有'+9*n+'升，对应九份。','一份是'+n+'升，原来十份约为'+10*n+'升。'],demo:a=>ice(a,n)
    })),
    ['集市账本 · 两项成本合计','收入 一天收入一百二十元，平均分成六份。','分类 进货用一半，租金用六分之一。','成本 红色三份加蓝色一份，合计八十元。',a=>market(a,0)],
    ['集市账本 · 两项费用相差多少','基准 进货占总收入的一半，租金占六分之一。','比较 进货三份比租金一份多两份。','差额 收入一百二十元，每份二十元，两项费用相差四十元。',a=>market(a,1)],
    ['集市账本 · 每天结余相同怎样累计','每天 假设一天收入一百二十元。','扣除 进货用掉一半，租金用掉六分之一。绿色的两份合计四十元。','累计 如果接连五天的结余都一样，一共可以存下二百元。',a=>market(a,2)],
    ['菜园套种 · 分清两次取份的基准','全园 二十四格菜地，左半块有十二格。','左半块 用左边的四分之三种南瓜，选中九格。','占比 九格占整块菜地的八分之三。要把两个分率相乘。',a=>field(a,false)],
    ['已知长和宽的分率求菜园面积','地块 每个小格是一平方米。','长边 长六米，宽是长的三分之二。','面积 宽为四米，长乘宽求出面积是二十四平方米。',a=>field(a,true)],
    ['相等的积 · 为什么因数越大另一个越小','试算 三个正数分别是四、六和三。','乘积 它们分别乘一、三分之二和三分之四，结果都为四。','比较 积固定为正数，两个因数也都是正数时，一个越大，另一个就越小。',a=>compare(a,true)],
  ]],
]
