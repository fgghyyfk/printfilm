import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,red,green,cream,blue,range,pi } from './stage.ts'

function cancel(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.26
    for(const j of range(9)){
      const m=a.box(x,1.91-.39*j,0,.88,.35,.23,j<2?gold:blue,0,'九分之一')
      if(j<2)a.move(m,1,[-2.62+1.74*Math.floor(i/3),1.41-((i%3)*2+j)*.51],.41)
      else a.animate(1,t=>m.scale.setScalar(1-t))
    }
  }
  for(const i of range(4))a.box(1.14+i*.81,.14,0,.74,2.58,.37,green,2,'三分之一')
  result(a,'2/9 × 6 = 2/3 × 2 = 4/3')
}
function scaling(a:Stage,n:number){
  segment(a,-3.92,.08,1.64,0,sky,'原长')
  for(const i of range(n))segment(a,-3.92+i*.8,-3.12+i*.8,.44,1,gold,'五分之一')
  a.rod([.08,2,0],[.08,-1.24,0],.034,cream,1,'原长终点')
  a.move(a.ball(-3.92,-.66,0,.19,green,2,'积的位置'),2,[-3.92+n*.8,-.66])
  result(a,'1 × '+n+'/5 '+(n<5?'<':n===5?'=':'>')+' 1')
}
function decimal(a:Stage,n:number){
  const k=n*.29
  for(const i of range(4)){
    const x=(i-1.5)*k
    a.box(x,1.28,0,k-.031,.69,.55,blue,0,'四等份之一')
    if(i<3)a.move(a.box(x,1.28,.43,k-.031,.69,.32,green,1,'取一份'),1,[x,0])
  }
  segment(a,-2*k,k,-1.04,2,gold,'三份合起来')
  result(a,4*n/10+' × 3/4 = '+n/10+' × 3 = '+3*n/10)
}
function money(a:Stage){
  for(const i of range(15)){
    const x=(i%5-2)*1.14,y=1.47-Math.floor(i/5)*1.14
    const coin=a.drum(x,y,0,.44,.21,gold,0,'一角钱')
    coin.rotation.x=pi/2
    a.move(coin,1,[x+(i%5<2?-.34:.34),y])
    if(i%5<2)a.ring(x-.34,y,.28,.51,green,2,'两列共六角')
  }
  result(a,'1.5 × 2/5 = 15/10 × 2/5 = 0.6')
}
function priority(a:Stage,bracket:boolean){
  for(const i of range(8)){
    const x=(i-3.5)*.91
    const strip=a.box(x,1.03,0,.86,.83,.47,i<2?sky:i<6?gold:blue,0,'八分之一')
    const keep=bracket?i<3:i<4
    if(i<6&&(bracket||i>=2))a.move(strip,1,[x,0])
    if(keep)a.move(a.ball(x,.36,.31,.22,green,2,'留下的份数'),2,[x,-1.12])
    else a.animate(2,t=>strip.scale.setScalar(1-t*.83))
  }
  result(a,bracket?'(1/4 + 1/2) × 1/2 = 3/8':'1/4 + 1/2 × 1/2 = 1/2')
}
function turn(a:Stage){
  const g=a.group(0,.32,0,0,'共十二格')
  for(const i of range(4))for(const j of range(3))g.add(a.box((i-1.5)*1.12,(j-1)*1.12,0,1.06,1.06,.36,i<3&&j<2?green:blue))
  a.animate(1,t=>g.rotation.z=pi*t/2)
  a.ring(.56,-.56,.29,1.29,gold,2,'六格重叠部分').userData.scale.y=1.49
  result(a,'3/4 × 2/3 = 2/3 × 3/4')
}
function group(a:Stage){
  for(const i of range(15)){
    const x=(i%5-2)*1.26,y=1.49-Math.floor(i/5)*1.15
    const ball=a.ball(x,y,0,.31,i%5<2?sky:blue,0,'每排五个')
    if(i%5>=2)a.animate(1,t=>ball.scale.setScalar(1-t))
    else a.move(ball,2,[(Math.floor(i/5)-1)*1.71,.89-i%5*1.09])
  }
  for(const i of range(3))a.ring((i-1)*1.71,.35,.21,.68,gold,2,'两颗一组').userData.scale.y=1.41
  result(a,'3 × (5 × 2/5) = (3 × 5) × 2/5')
}
function distribute(a:Stage){
  for(const i of range(12)){
    const x=(i%4-1.5)*1.39,y=1.64-Math.floor(i/4)*1.1
    const ball=a.ball(x,y,0,.41,i<3?sky:i<7?green:blue,0,'一颗')
    const u=i<3?i-3.48:i<7?i-2.49:x
    a.move(ball,1,[u,i<7?.93:y])
    if(i<7)a.move(a.ball(u,.93,.27,.23,gold,2,'相加'),2,[(i-3)*.84,-1.47])
  }
  result(a,'12 × (1/4 + 1/3) = 3 + 4 = 7')
}
function oneZero(a:Stage){
  a.drum(-2.08,.28,0,1.29,.24,green,0,'一个整体').rotation.x=pi/2
  a.ring(-2.08,.28,.23,1.29,gold,1,'一乘一等于一')
  a.ring(2.08,.28,.13,1.29,sky,1,'零份')
  for(const d of [-1,1])a.rod([1.28,.28+d*.81,.26],[2.88,.28-d*.81,.26],.07,red,2,'乘零得不到一')
  result(a,'1 × 1 = 1      0 没有倒数')
}
function integer(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.03
    const disk=a.drum(x,1.51,0,.45,.31,sky,0,'一个单位')
    disk.rotation.x=pi/2
    const wedge=a.solid(new a.T.CircleGeometry(1.16,32,2*pi*i/n,2*pi/n),i%2?green:gold,[x,-.56,0],1,'单位圆的一份')
    a.animate(1,t=>wedge.scale.setScalar(.33*t))
    a.animate(2,t=>wedge.scale.setScalar(.33+.67*t))
    a.move(wedge,2,[0,-.56])
  }
  result(a,n+' × 1/'+n+' = 1')
}
function split(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.14
    for(const d of [-1,1]){
      const m=a.box(x,.74*d+.39,0,1.08,1.35,.34,i<5?d>0?sky:green:blue,0,'十二分之一')
      if(i<5)a.move(m,1,[x,.98*d+.39])
      if(d===1&&i<5)a.box(x,2.31,0,.95,.08,.11,gold,2,'每人所得')
    }
  }
  result(a,'5/6 ÷ 2 = 5/6 × 1/2 = 5/12')
}
function reciprocal(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.37
    a.box(x,.51,0,2.26,1.36,.33,i<2?sky:blue,0,'一份的三分之一')
    const piece=a.ball(x,1.79,.24,.31,gold,i===2?2:1,'三升')
    a.move(piece,i===2?2:1,[x,.51,.58])
    a.label('3 L',[x,-.72],i===2?2:1,.47)
  }
  result(a,'6 ÷ 2/3 = 6 ÷ 2 × 3 = 9')
}
function divisor(a:Stage,n:number){
  for(const i of range(12)){
    const x=(i-5.5)*.64
    const cube=a.box(x,1.51,0,.58,.59,.59,sky,0,'四分之一')
    a.move(cube,1,[(Math.floor(i/n)-(12/n-1)/2)*1.28,1.33-i%n*.76])
    if(!(i%n))a.drum((i/n-(12/n-1)/2)*1.28,-1.36,0,.54,.17,gold,2,'一组')
  }
  result(a,'3 ÷ '+n+'/4 = '+12/n)
}
function chain(a:Stage,reverse:boolean){
  for(const i of range(12)){
    const x=(i-5.5)*.63
    const dot=a.ball(x,1.33,0,.257,sky,0,'一个单位')
    const keep=reverse?8:6
    if(i<keep)a.move(dot,1,[(i-(keep-1)/2)*.72,.18])
    else a.animate(1,t=>dot.scale.setScalar(1-t))
    if(i<(reverse?4:9))a.move(a.ball(x,0,-.19,.22,gold,2,'最终数量'),2,[(i-(reverse?1.5:4))*.79,-1.13])
  }
  result(a,reverse?'12 × 2/3 ÷ 2 = 4':'12 ÷ 2 × 3/2 = 9')
}
function nested(a:Stage){
  for(const i of range(4))for(const j of range(5)){
    const x=(j-2)*1.11,y=1.77-i*.94
    a.tree(x,y-.38,0,.29)
    if(j<4)a.ring(x,y,-.39,.44,sky,1,'前四列')
    if(j<4&&i<3)a.ball(x+.31,y+.28,.21,.13,gold,2,'第二次选中')
  }
  result(a,'20 × 4/5 × 3/4 = 12 棵')
}
function increase(a:Stage,n:number){
  for(const i of range(7)){
    const x=(i-3)*1.06
    const z=a.book(x,1.46,0,i<5?sky:gold,i<5?0:1,'每份 '+n+' 本')
    a.size(z,.61);a.move(z,2,[x,.18])
    a.label(String(n),[x,-.63],2,.41)
  }
  result(a,5*n+' × (1 + 2/5) = '+7*n)
}
function crew(a:Stage,n:number){
  for(const i of range(12)){
    const x=(i-5.5)*.64
    a.box(x,.41,-.23,.62,1.28,.21,blue,0,'全长的一段')
    const left=i<8
    const part=a.box(x,.41,.12,.59,1.25,.29,left?sky:gold,1,'已完成')
    a.animate(1,t=>part.scale.y=Math.min(1,Math.max(0,t*n-Math.floor(left?i/2:11-i))))
    if(i<2*n||i>=12-n)a.ball(x,-.69,.14,.13,green,2,'已修')
  }
  result(a,'(1/6 + 1/12) × '+n+' = '+3*n+'/12')
}
function ancient(a:Stage){
  for(const i of range(8)){
    const c=a.drum((i-3.5)*.81,1.26,0,.36,.16,gold,0,'一个四分之一')
    c.rotation.x=pi/2
    a.move(c,1,[((i%2)-.5)*.81+(Math.floor(i/2)-1.5)*1.98,.13])
    if(!(i%2))a.ring((i/2-1.5)*1.98,.13,.21,.86,sky,2,'每两份一组')
  }
  result(a,'2 ÷ 1/2 = 8/4 ÷ 2/4 = 8 ÷ 2')
}
function cycle(a:Stage,n:number){
  for(const [i,m] of [n,1.5*n,2*n,n].entries()){
    const y=1.89-i*.98
    segment(a,-3.31,-3.31+m*.61,y,Math.min(i,2),[sky,green,gold,sky][i],'长度 '+m)
    a.label(['起点','÷ 2/3','÷ 3/4','× 1/2'][i],[3.77,y],Math.min(i,2),.4)
  }
  result(a,'3/2 × 4/3 × 1/2 = 1')
}
function shares(a:Stage){
  for(const [i,n] of [2,3,12].entries()){
    for(const j of range(n)){
      const m=a.box(-3.63+j*.66,1.54-i*1.25,0,.61,.53,.41,i===2?blue:j===2?gold:sky,i,'全班的十二分之一')
      if(i===1&&j===2)a.ring(m.position.x,.29,.23,.45,gold,2,'相差的一份')
    }
    a.label(['1/6','1/4','全部'][i],[4.26,1.54-i*1.25],i,.41)
  }
  result(a,'4 ÷ (1/4 − 1/6) = 48 人')
}
function day(a:Stage){
  const x=-1.42
  for(const i of range(8)){
    const s=i<5?0:1
    const wedge=a.solid(new a.T.CircleGeometry(1.82,22,0,pi/4),s?blue:gold,[x,.35,0],s,'三小时')
    a.animate(s,t=>wedge.rotation.z=i*pi/4*t)
    a.rod([x,.35,.11],[x+1.82*Math.cos(i*pi/4),.35+1.82*Math.sin(i*pi/4),.11],.018,cream,s,'分界')
  }
  for(const i of [0,1])a.label(i?'夜 9 h':'昼 15 h',[2.21,1.24-i*1.32],2,.5)
  a.ring(x,.35,.14,1.82,green,2,'一天二十四小时')
  result(a,'24 ÷ (5 + 3) = 3 h')
}
function rice(a:Stage){
  for(const i of range(4)){
    const x=i<3?-1.71:1.71
    const y=i<3?-1.12+i*1.32:-1.12
    const bag=a.box(x,y,0,2.18,1.21,1.37,i===3?gold:sky,0,'一份米')
    if(i===2)a.move(bag,1,[1.71,.2],.59)
  }
  a.label('8 kg',[1.71,-1.12,.76],0,.47,'#123349')
  segment(a,-3.32,3.32,.93,2,green,'转移后两边同样重')
  result(a,'8 ÷ (2/3 − 1/3) = 24 kg')
}
export const fractionUpper:[string,Entry[]][]=[
  ['第一章',[
    ['分数与整数相乘 · 先约分','分割 每列九格，取其中两格，共六列。','重组 把六列分成两组，每组三列，六个九分之一就是三分之二。','约分 九和六先同除以三，最后得到三分之四。',cancel],
    adjust('积与原数的大小取决于哪个因数',['分子',1,9,7],['原长','乘数','比较'],n=>({
      steps:['用一个单位长的蓝条表示正的被乘数。','把单位长分成五份，取这样的'+n+'份。','乘数'+(n<5?'小于':n===5?'等于':'大于')+'一，所以积'+(n<5?'小于':n===5?'等于':'大于')+'原数。'],
      demo:a=>scaling(a,n)
    })),
    adjust('小数乘分数 · 先把小数等分',['每小段分米数的十分位',2,7,6],['总长','三份','合计'],n=>({
      steps:['把'+4*n/10+'分米的纸条平均分成四段。','每段'+n/10+'分米，求四分之三就取三段。','合起来长'+3*n/10+'分米。先除以四再乘三也能求出结果。'],
      demo:a=>decimal(a,n)
    })),
    ['把小数转成分数再相乘','换单位 一元五角就是十五个十分之一元。','分组 要求它的五分之二，先把十五角平均分成五列。','取两列 两列共六角，换回元是零点六元。',money],
    ['分数混合运算 · 先乘后加','两部分 蓝色占四分之一，黄色占二分之一。','先乘 只取黄色部分的一半，蓝色不动。','再加 两个蓝格加两个黄格，占整体的二分之一。',a=>priority(a,false)],
    ['分数混合运算 · 括号里的和先算','同一整体 蓝色占四分之一，黄色占二分之一。','先加 括号表示把两部分先合成八格中的六格。','再乘 从这六格里取一半，占整体的八分之三。',a=>priority(a,true)],
    ['转动方格验证分数乘法交换律','选取 四列取三列，三行取两行。','转动 转九十度，先后看行和列的顺序交换。','不变 重叠的绿色方格仍是十二格中的六格。',turn],
    ['五个一组 · 分数乘法结合律','分排 有三排，每排五颗。','先选 每排取五分之二，也就是每排两颗。','比较 三排共六颗。也可以先算总数十五，再取它的五分之二。',group],
    ['分数乘法分配律 · 两部分合计','全部 十二个球中，蓝球占四分之一，绿球占三分之一。','分开 蓝球有三个，绿球有四个。','合计 分开求再相加，和先把两个分率相加再乘十二，结果都是七个。',distribute],
    ['一的倒数和零的特殊性','单位 从一个完整的圆开始。','检验 一乘一还是一，所以一的倒数是它本身。','对比 零乘任何数都只能是零，得不到一，所以零没有倒数。',oneZero],
    adjust('正整数的倒数怎样写',['正整数',2,7,4],['整数','等分','拼圆'],n=>({
      steps:['上排有'+n+'个圆。','把一个单位圆平均切成'+n+'份。','取'+n+'个这样的分数单位，正好拼成一。所以倒数是'+n+'分之一。'],
      demo:a=>integer(a,n)
    })),
    ['分子不能整除时怎样平均分','已知 取一张纸的六分之五。','再分 平均分给两人，每一份再切成两半，整张纸有十二小格。','结果 每人拿到五小格，占整张纸的十二分之五。',split],
    ['除以三分之二为何乘二分之三','已知 容器装到三分之二时有六升。','一份 两份是六升，一份是三升。','三份 三份有九升。先除以二再乘三，等于乘二分之三。',reciprocal],
    adjust('除数小于一时商会变小吗',['每组四分之一的个数',2,4,3],['单位','分组','商'],n=>({
      steps:['三米分成十二个四分之一米。','每'+n+'小段合成一组。','一共得到'+12/n+'组，商'+(n===4?'等于':'大于')+'原来的三。'],
      demo:a=>divisor(a,n)
    })),
    ['分数连乘除 · 先除再乘','起点 从十二个单位开始。','先除 十二除以二，留下六个。','再乘 六乘二分之三，结果是九。乘除同级，从左到右计算。',a=>chain(a,false)],
    ['分数连乘除 · 先乘再除','起点 先摆十二个球。','先乘 取十二的三分之二，剩下八个球。','再除 八个球分成两份，每份四个。',a=>chain(a,true)],
    ['连续求部分 · 第二个分率的整体变了','全园 二十棵树排成五列。','第一次 前四列占五分之四，有十六棵。','第二次 在选中的十六棵里再取四分之三，有十二棵。',nested],
    adjust('比原来多五分之二 · 总数怎么算',['每份本数',2,9,4],['基准','增加','合计'],n=>({
      steps:['原来有'+5*n+'本书，平均分成五份。','增加原来的五分之二，就是多'+2*n+'本。','现在共有七份，也就是'+7*n+'本。'],
      demo:a=>increase(a,n)
    })),
    adjust('合作修路 · 把整条路看成一',['工作天数',1,4,3],['全长','同时开工','检验'],n=>({
      steps:['全长看成一，平均分成十二段。','甲每天修六分之一，乙每天修十二分之一。两队每天共修三段。',n+'天修好'+n*3+'段。把天数调到四天，看看两队是否会合。'],
      demo:a=>crew(a,n)
    })),
    ['阅读 · 经分术中的通分思路','被除数 两个单位换成八个四分之一。','除数 每半个单位分成一组，也就是每组两个四分之一。','相除 两个数都用相同单位计数，八除以二正好是四组。',ancient],
    adjust('活动 · 三步运算为什么回到起点',['起始值',1,5,3],['起点','连续相除','再乘'],n=>({
      steps:['起始值取'+n+'。','依次除以三分之二和四分之三，相当于扩大到两倍。','再乘二分之一又回到'+n+'。三个倍率相乘等于一。'],
      demo:a=>cycle(a,n)
    })),
    ['已知两部分的差反求班级人数','第一组 第一组占全班六分之一，也就是十二份中的两份。','第二组 第二组占四分之一，比第一组多一份。','还原 一份正好是相差的四人，十二份共四十八人。',shares],
    ['一天二十四小时 · 已知昼夜关系求时长','白昼 假设黑夜是白昼的五分之三，先把白昼分成五份。','黑夜 黑夜是同样的三份，一天合计八份。','分配 每份三小时，白昼十五小时，黑夜九小时。',day],
    ['转移后相等 · 两袋米原来各有多少','初始 左袋分成三份，右袋原有八千克。','转移 左袋移一份给右袋，两袋同样重，都是原左袋的两份。','倒推 右袋原有的八千克正好是一份，所以原左袋有二十四千克。',rice],
  ]],
]
