import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,green,gold,red,cream,wood,blue,navy,pi } from './stage.ts'
import { fraction,field } from './productWorkshop.ts'

function reciprocal(a:Stage,n:number,d:number){
  const u=3.46/Math.max(n,d),area=n*d
  for(const j of range(d))for(const i of range(n)){
    const x=(i-(n-1)/2)*u,y=(j-(d-1)/2)*u
    const tile=a.box(x-2.097,y+.331,0,.95*u,.95*u,.24,i%2?green:sky,0,'共'+area+'个小格')
    a.move(tile,1,[2.097-y,.331+x],.24)
    a.animate(1,t=>{tile.rotation.z=t*pi/2})
    a.move(tileClone(a,x,y,u),2,[-2.097+x,y+.331],.141)
  }
  a.label(n+'/'+d,[-2.097,2.38],0,.38)
  a.label(d+'/'+n,[2.097,2.38],1,.38)
  result(a,n+'/'+d+' × '+d+'/'+n+' = '+area+'/'+area+' = 1')
}
function tileClone(a:Stage,x:number,y:number,u:number){
  return a.box(2.097-y,.331+x,.31,.95*u,.95*u,.217,gold,2,'相乘后分子分母相等')
}
function same(a:Stage,n:number){
  for(const [j,m] of [n,5,n*5].entries()){
    const x=(j-1)*2.591
    for(const i of range(m)){
      const p=a.ball(x+(i%5-2)*.442,1.88-Math.floor(i/5)*.509,0,.188,[sky,green,gold][j],j,'积里的一个单位')
      a.animate(j,t=>p.scale.setScalar(Math.max(0,Math.min(1,t*m-i))))
    }
  }
  result(a,n+' × 5 = '+n*5+'，'+n+' 和 5 不互为倒数')
}
function whole(a:Stage,n:number,unit:number){
  for(const i of range(5)){
    const x=(i-2)*1.429
    a.box(x,.01,0,1.382,.697,.29,i<4?sky:navy,0,'整体的一份')
    if(i<4)a.box(x,1.243,0,1.382,n/65,.224,cream,0,'已知的四份')
    if(!unit||i===0)a.label(n+' 克',[x,.021,.334],i?2:1,.344,'#123444')
    if(i===4)a.box(x,0,.184,1.377,.673,.23,gold,2,'补足最后一份')
  }
  segment(a,-3.539,-2.124,-.649,1,gold,'先还原一份')
  if(unit)a.label('× 5',[.63,-1.222],2,.481)
  else segment(a,-3.539,3.539,-1.131,2,green,'五份合计')
  a.label(n*4+' 克',[-.664,2.028],0,.452)
  result(a,n*4+' ÷ 4/5 = '+n*5+' 克')
}
function pieces(a:Stage,n:number,k:number){
  for(const i of range(10)){
    const x=(i-4.5)*.742
    const piece=a.box(x,1.39,0,.701,.57,.29,i<n?sky:navy,0,'一小块是十分之一')
    if(i<n){
      const row=Math.floor(i/(n/k)),j=i%(n/k)
      a.move(piece,1,[(j-(n/k-1)/2)*.742,.79-row*.814])
      if(!row)a.ring((j-(n/k-1)/2)*.742,.79,.377,.374,gold,2,'每人分得的一块',.025)
    }
  }
  result(a,n+'/10 ÷ '+k+' = '+fraction(n,k*10))
}
function measure(a:Stage,n:number){
  for(const i of range(12)){
    const x=(i-5.5)*.621
    const item=a.box(x,1.309,0,.578,.594,.318,i%2?sky:green,0,'四分之一米')
    const j=Math.floor(i/n)
    a.move(item,1,[((i%n)-(n-1)/2)*.516+(j-(12/n-1)/2)*(.516*n+.353),-.068],.357)
    if(i%n===0)segment(a,x-.28,x+.621*(n-1)+.28,-.957,2,gold,'第'+(j+1)+'组')
  }
  result(a,'3 ÷ '+n+'/4 = '+12/n+' 段')
}
function floors(a:Stage,n:number){
  for(const i of range(n)){
    const y=-1.479+i*.471
    a.box(-1.28,y,0,3.59,.078,1.483,wood,0,'第'+(i+1)+'层地面')
    if(i===n-1)continue
    for(const d of [-1,1])a.box(-1.28+d*1.469,y+.238,0,.177,.471,.693,sky,0,'墙')
    a.box(.936,y+.234,0,.273,.413,.23,i%2?green:gold,1,'一层楼高')
    a.label(String(i+1),[1.637,y+.23],1,.312)
  }
  a.move(a.actor(-1.228,-1.239,red,2,'所在楼层',.209),2,[-1.228,-1.239+.471*(n-1)],.132)
  result(a,n+' 楼地面离一楼 '+(n-1)+' 个层高')
}
function inverse(a:Stage,n:number,mode:number){
  const denom=mode?6:5,p=mode?4:3,k=2
  const time=n/denom
  for(const i of range(p+k)){
    const x=(i-(p+k-1)/2)*1.322
    const o=a.box(x,1.277,0,1.242,.631,.347,i<p?sky:green,0,i<p?'第一部分':'第二部分')
    if(mode&&i>=p)a.animate(1,t=>o.scale.setScalar(1-t))
  }
  if(mode)segment(a,-1.322*3.5,-1.322*3.5+4*1.322,.566,1,gold,'剩下四份')
  else segment(a,-3.291,3.291,.536,1,gold,'合成五份')
  for(const i of range(denom))a.box((i-(denom-1)/2)*1.218,-.59,0,1.154,.594,.256,i<p?sky:gold,2,'整体的'+denom+'分之一')
  result(a,mode?4*time+' ÷ 4/6 = '+n:3*time+' ÷ 3/5 = '+n)
}
function bridge(a:Stage,n:number,mode:number){
  const blocks=36,w=.203
  for(const d of [-1,1]){
    a.box(3.927*d,.12,0,.519,2.638,1.14,wood,0,'桥台')
    a.box(3.927*d,1.533,0,.85,.258,1.37,cream,0,'起点')
  }
  a.box(0,-1.328,-.331,8.1,.451,1.35,blue,0,'水面')
  for(const i of range(blocks)){
    const x=(i-17.5)*w
    a.box(x,.69,-.447,.189,.941,.195,navy,0,'总长的三十六分之一')
    const j=i<3*n?1:i>=36-2*n?2:0
    if(j){
      const board=a.box(x,.69,.09,.185,.946,.394,j===1?sky:gold,j,j===1?'甲从左边修':'乙从右边修')
      const rank=j===1?i:35-i
      a.animate(j,t=>{board.scale.y=Math.min(1,Math.max(0,t*(j===1?3:2)*n-rank))})
    }else if(mode){
      const last=a.box(x,.69,.134,.184,.952,.43,green,2,'剩下的一段')
      a.animate(2,t=>{last.scale.y=Math.max(0,5*t-4)})
    }
  }
  a.label('甲',[-3.862,2.091],0,.413)
  a.label('乙',[3.862,2.091],0,.413)
  result(a,mode?'7 + 1/5 = 7.2 天':n+' 天修 '+fraction(5*n,36)+'，还剩 '+fraction(36-5*n,36))
}
function tanks(a:Stage,n:number,kind:number){
  const rate=kind===1?1/6-1/12:1/6+1/12
  for(const i of [-1,1])a.box(i*2.242,.193,0,.147,3.279,.67,cream,0,'容器')
  a.box(0,-1.432,0,4.66,.164,.75,cream,0,'底部')
  for(const i of [-1,1]){
    if(kind&&i===1){
      a.box(2.782,-1.114,0,1.122,.231,.349,gold,0,'出水口')
      a.box(3.201,-1.329,0,.251,.572,.283,gold,0,'出口向下')
      a.move(a.ball(3.2,-1.486,0,.121,sky,1,'排出的水'),1,[3.2,-1.884])
      continue
    }
    a.box(i*1.37,1.963,0,1.132,.244,.391,i===-1?sky:gold,0,'注水口')
    a.box(i*1.102,1.674,0,.319,.581,.39,i===-1?sky:gold,0,'水口')
  }
  const level=a.box(0,-1.32,0,4.292,3,.624,sky,1,'当前水量')
  a.actions.push((s,t)=>{
    const h=s===0?0:s===1?rate*n*t:rate*n+(1-rate*n)*t
    level.scale.y=h;level.position.y=-1.329+1.5*h
  })
  segment(a,-2.118,2.118,-1.31+3*rate*n,1,gold,n+'小时水位').position.z=.418
  result(a,kind?'1 ÷ (1/6 − 1/12) = 12 小时':'1 ÷ (1/6 + 1/12) = 4 小时')
}
function meet(a:Stage,n:number){
  a.box(0,.123,0,7.53,.078,.196,cream,0,'全程')
  for(const side of [-1,1]){
    const start=3.617*side,end=.7234
    const p=a.actor(start,1.003,side<0?sky:gold,0,'从一端出发',.594)
    const contact=end+.18*side
    const mid=start+(contact-start)*n/6
    a.actions.push((s,t)=>{p.position.x=s===0?start:s===1?start+(mid-start)*t:mid+(contact-mid)*t})
    segment(a,start,end,-.569,2,side<0?sky:gold,'各自走的路程')
  }
  result(a,'1 ÷ (1/10 + 1/15) = 6 小时')
}
export const quotientWorkshop:Entry[]=[
  adjust('找倒数 · 交换长宽后检查乘积',['分子',1,7,3],['读分数','交换','验算'],n=>({
    steps:['第一块有'+n+'列五行，表示分子是'+n+'，分母是五。','转动后行列互换，得到'+n+'分之五。','两个分数相乘，分子和分母都是'+5*n+'，所以积为一。'],demo:a=>reciprocal(a,n,5)
  })),
  adjust('整数的倒数 · 先补分母一',['正整数',2,8,6],['补一','转过来','核验'],n=>({
    steps:['把'+n+'写成一分之'+n+'。','交换分子与分母，得到'+n+'分之一。','相乘是'+n+'分之'+n+'，正好是一。'],demo:a=>reciprocal(a,n,1)
  })),
  adjust('倒数辨错 · 两个整数交换位置就行吗',['第一个整数',2,6,4],['选数','看另一个','算乘积'],n=>({
    steps:['先选正整数'+n+'。','再选五，调换两个因数的顺序不改变积。','它们相乘得'+n*5+'，不等于一，所以不是互为倒数。'],demo:a=>same(a,n)
  })),
  ['把十分之九分给三人 · 分子能整除','分块 九块，每块是整体的十分之一。','分组 每人正好拿三块。','每份 所以十分之九除以三，得十分之三。',a=>pieces(a,9,3)],
  ['分子不能整除 · 四份分给三人','原来 每列是整体的五分之一，取四列。','等分 每一列再分成三份。','读面积 取其中一行的四格，每人得到整体的十五分之四。',a=>{
    field(a,5,3,4,1,'4/5 ÷ 3 = 4/15')
    for(const j of range(3))a.actor(-3.767,1.476-1.144*j,green,1,'第'+(j+1)+'人',.392)
  }],
  ['分数除整数 · 谁要取倒数','看原量 八分之三要平均分成两份。','分两行 每一列切成两半，相当于原来的量乘二分之一。','检验 每份十六分之三，加倍后正好还原八分之三。',a=>field(a,8,2,3,1,'3/8 × 1/2 = 3/16')],
  adjust('烘焙配料 · 已知四份先求一份',['每份克数',20,60,40],['读已知','一份','五份'],n=>({
    steps:['牛奶重'+4*n+'克，是糖的五分之四。','四份是'+4*n+'克，先除以四，得到每份'+n+'克。','糖是五份，共'+5*n+'克，乘五分之四能还原牛奶的质量。'],demo:a=>whole(a,n,0)
  })),
  ['除以五分之四 · 先除以四再乘五','找整体 一百二十克占整体的五分之四。','除以四 先把四份还原成一份，得到三十克。','乘五 再取五份，等于直接乘四分之五，结果一百五十克。',a=>whole(a,30,1)],
  ['分数反求面粉 · 两份是五分之二千克','按份看 两份鸡蛋重五分之二千克。','求一份 一份是五分之一千克。','补三份 面粉共三份，重五分之三千克。',a=>{
    for(const i of range(5)){
      const x=(i-2)*1.249
      a.box(x,.51,0,1.17,1.24,.51,i<2?sky:navy,0,'五分之一千克')
      if(i===0)a.ring(x,.51,.393,.681,gold,1,'每一份')
      if(i===2)a.box(x,.51,.318,1.17,1.24,.16,green,2,'再补一份')
    }
    segment(a,-3.091,.622,-.573,2,green,'三份')
    result(a,'2/5 ÷ 2/3 = 3/5 千克')
  }],
  adjust('一条三米丝带 · 除数小于一时商怎样变',['每段几个四分之一米',1,3,3],['总长度','等长分组','看段数'],n=>({
    steps:['三米有十二个四分之一米。','每段用'+n+'个小格，可以分成'+12/n+'组。','每段不足一米，段数'+12/n+'大于三。'],demo:a=>measure(a,n)
  })),
  ['商和被除数 · 每份恰好是一米','先切小格 总长三米，一共十二个小格。','四格一组 四个四分之一米正好是一米。','段数 三除以一还是三。',a=>measure(a,4)],
  ['商和被除数 · 除数大于一','看总长 三米有十二个四分之一米。','六格一段 每段一点五米。','结论 只能分成两段，除以大于一的数，正数的商变小。',a=>measure(a,6)],
  adjust('联系楼层 · 七楼下面是几个层高',['所在楼层',2,9,7],['看地面','数间隔','求高度'],n=>({
    steps:['把一楼地面当零点。','到'+n+'楼地面只经过'+(n-1)+'个层高。','假设每层高三米，高度就是'+(n-1)*3+'米。'],demo:a=>floors(a,n)
  })),
  adjust('一条栈道合修 · 两队进度怎样相加',['施工天数',1,7,3],['看全长','左边开工','右边开工'],n=>({
    steps:['把全长当作一，分成三十六格。','甲队每天修十二分之一，就是三格，'+n+'天修'+3*n+'格。','乙队每天修十八分之一，两队'+n+'天合修'+5*n+'格，还差'+(36-5*n)+'格。'],demo:a=>bridge(a,n,0)
  })),
  ['工程问题 · 最后一天只需修多少','效率和 两队每天合修三十六分之五。','七天 甲队修二十一格，乙队修十四格，还剩一格。','最后一段 每天合修五格，最后一格需要五分之一天，总共七点二天。',a=>bridge(a,7,1)],
  adjust('两管同时注水 · 从独用时间找效率',['观察几小时',1,3,2],['单独时间','同时工作','注满'],n=>({
    steps:['两管单独注满需要六小时和十二小时。','一起每小时注满四分之一，'+n+'小时注了四分之'+n+'。','用一除以四分之一，四小时注满。'],demo:a=>tanks(a,n,0)
  })),
  adjust('一进一出 · 该用效率和吗',['观察几小时',1,11,6],['读方向','每小时净量','算时间'],n=>({
    steps:['进水每小时六分之一池，排水每小时十二分之一池。','相减后每小时净增十二分之一池，'+n+'小时增加十二分之'+n+'池。','保持相同速度，注满需要十二小时。'],demo:a=>tanks(a,n,1)
  })),
  adjust('两地相向而行 · 全程未知也能求相遇时间',['已经走了几小时',1,5,3],['设全程','画位置','相遇'],n=>({
    steps:['甲走全程要十小时，乙要十五小时。','走'+n+'小时后，两人合走了全程的六分之'+n+'。','每小时合走六分之一，六小时相遇。'],demo:a=>meet(a,n)
  })),
  ['已知一部分求总数 · 再用正算检验','找对应 三份有三十六件，是总数的五分之三。','求一份 三十六除以三，每份十二件。','还原 五份六十件，取五分之三正好三十六件。',a=>inverse(a,60,0)],
  ['用剩下的部分求原量 · 先看剩几份','读图 原来有六份，剩下四份重二十克。','换成分率 剩下的占原来的六分之四。','反求 二十除以六分之四，原来有三十克。',a=>inverse(a,30,1)],
]
