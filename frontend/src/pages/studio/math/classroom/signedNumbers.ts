import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,cream,red,blue,green,navy,range,pi } from './stage.ts'
import { adjust,axis,chip,result,segment,signed } from './mathLab.ts'

type Stage=Parameters<LessonScene>[0]
function thermometer(a:Stage){
  a.ball(-1.64,-1.21,0,.33,red,0,'玻璃泡')
  a.drum(-1.64,.66,-.19,.18,3.74,cream,0,'温度计')
  const column=a.drum(-1.64,-1.28,.06,.131,1,red,0,'液柱')
  for(const i of range(9)){
    const y=.59+.41*(i-4)
    a.rod([-1.43,y,0],[-1.07,y,0],.033,i===4?gold:sky)
    if(i%2===0)a.label(signed(i-4)+'°C',[-.39,y],0,.42)
  }
  const heights=[0,3,0,-2]
  a.actions.push((s,t)=>{
    const h=1.87+.41*(heights[s]+(heights[s+1]-heights[s])*t)
    column.scale.y=h;column.position.y=-1.28+h/2
  })
  a.ball(1.9,1.81,0,.317,gold,0,'白天')
  a.move(a.ball(2.68,1.82,0,.32,cream,2,'夜晚'),2,[2.68,-.41])
  result(a,'+3°C  →  0°C  →  −2°C')
}
function lift(a:Stage){
  a.box(-.43,.31,-.49,3.11,3.94,.54,navy,0,'楼房')
  for(const i of range(5)){
    const y=.34+(i-2)*.77
    a.box(-.43,y-.38,0,3.12,.056,.47,cream,0,'楼板')
    a.label(signed(i-2)+' m',[1.87,y],0,.44)
  }
  a.box(-.41,.34,.27,5.91,.069,.16,green,0,'地面基准')
  const cab=a.box(-.43,.34,.42,1.18,.62,.71,gold,0,'升降台')
  a.move(cab,1,[-.43,1.88])
  a.animate(2,t=>cab.position.y-=2.31*t)
  result(a,'0 m  →  +2 m  →  −1 m')
}
function deviation(delta:number):LessonScene{
  return a=>{
    const x=axis(a,-4,4,-.48)
    segment(a,x(-2),x(2),.21,1,green,'合格区间')
    for(const side of [-2,2])a.ball(x(side),.21,0,.112,green,1,'允许取到端点')
    a.move(a.ball(0,1.74,0,.24,gold,2,'测量值'),2,[x(delta),.59],.39)
    a.label((100+delta)+' mm',[x(delta),1.35],2,.46)
    a.label('100 ± 2 mm',[0,2.34],0,.59)
    result(a,'98 ≤ L ≤ 102   '+(Math.abs(delta)<=2?'✓':'✗'))
  }
}
function growth(a:Stage){
  for(const [i,h] of [2.1,2.73,1.68].entries()){
    const x=(i-1)*2.61
    a.box(x,-.96,.17,1.94,.12,.74,cream,0,'从零开始')
    const v=a.box(x,-.89,0,1.12,h,.67,[sky,green,red][i],i,['上月','甲店','乙店'][i])
    a.animate(i,t=>{v.scale.y=t;v.position.y=-.89+t*h/2})
    a.label(['100','130','80'][i],[x,h-.45],i,.51)
  }
  result(a,'+30%           −20%')
}
function record(a:Stage){
  const x=axis(a,-3,3,-.58)
  for(const [i,n] of [-2,0,3].entries()){
    const marker=a.box(0,1.21,.11,.8,.71,.67,[sky,gold,red][i],i,'第'+(i+1)+'箱')
    a.move(marker,i,[x(n),.06],.28)
    a.label(20+n+' kg',[x(n),1.18],i,.51)
  }
  result(a,'实际质量 − 20 kg = 偏差')
}
function grouped(a:Stage,integer:boolean){
  const groups=integer?['−4','0','+2']:['−1/2','0.75','−1.2']
  for(const [i,num] of groups.entries()){
    const x=(i-1)*2.77
    if(integer){
      a.ring(x,.28,0,1.16,cream,i,'整数')
      for(const j of range([4,0,2][i]))a.move(chip(a,x,2.02,i-1,i),i,[x+(j%2-.5)*.71,.61-.71*Math.floor(j/2)])
    }else{
      const n=[2,4,5][i],m=[1,3,6][i]
      for(const k of range(i===2?2:1)){
        const y=i===2?.87-1.14*k:.24
        for(const j of range(n)){
          const tile=a.box(x+(j-(n-1)/2)*2.27/n,y,.11,2.27/n-.044,.84,.49,k*n+j<m?(i===1?sky:red):navy,i,num)
          a.animate(i,t=>tile.rotation.x=(1-t)*pi/2)
        }
      }
    }
    a.label(num,[x,2.07],i,.57)
  }
  result(a,integer?'负整数        零        正整数':'−1/2        3/4        −6/5')
}
function venn(a:Stage){
  for(const [i,d] of [-1,1].entries()){
    const ring=a.ring(d*2.03,.34,0,1.69,i?green:sky,0,i?'分数':'整数')
    ring.userData.scale.x=1.14
    a.label(i?'分数':'整数',[d*2.03,1.45],0,.42)
    for(const j of range(2)){
      const v=[['−2','0'],['−1/4','0.6']][i][j],y=.47-j*.82
      const token=chip(a,0,-1.39,j?1:-1,i+1)
      if(!i&&j)token.remove(...token.children.slice(1))
      a.move(token,i+1,[d*2.03-.57,y])
      a.label(v,[d*2.03+.38,y],i+1,.53)
    }
  }
  result(a,'有理数 = 整数与分数的全体')
}
function axisParts(a:Stage){
  a.rod([-4,0,0],[4,0,0],.042,cream,0,'直线')
  a.ball(0,0,0,.16,gold,0,'原点')
  a.label('0',[0,-.55],0)
  for(const d of [-1,1])a.rod([3.67,d*.23,0],[4,0,0],.046,gold,1,'向右为正')
  a.move(a.ball(0,.56,0,.13,red,1,'正方向'),1,[3.54,.56])
  for(const i of [-3,-2,-1,1,2,3]){
    a.rod([1.1*i,0,0],[1.1*i,.25,0],.031,sky,2,'等距刻度')
    a.label(signed(i),[1.1*i,-.55],2,.43)
  }
  result(a,'原点     正方向     单位长度')
}
function stations(a:Stage){
  const x=axis(a,-3,3,-.52)
  a.box(0,1.44,0,1.17,.69,.23,green,0,'车站')
  a.drum(0,.48,0,.054,1.49,cream,0,'站牌')
  a.label('站',[0,1.44,.21],0,.55)
  a.move(a.size(a.cart(0,.34,blue,1,'西边的车'),.83),1,[x(-2),.34])
  a.move(a.size(a.tree(.21,-.51,2),.81),2,[x(3),-.51])
  result(a,'−200 m        0        +300 m')
}
function fold(a:Stage,n:number){
  const x=axis(a,-5,5,-.26)
  const marker=a.ball(x(n),-.26,0,.196,gold,0,'原数')
  const arm=a.rod([0,-.26,0],[x(n),-.26,0],.049,sky,1,'旋转半径')
  a.animate(1,t=>{
    const r=pi*t,x1=x(n)*Math.cos(r),z=x(n)*Math.sin(r)
    marker.position.set(x1,-.26,z);arm.position.set(x1/2,-.26,z/2)
    arm.rotation.set(0,-r,-pi/2,'YXZ')
  })
  a.ball(x(n),-.26,0,.145,red,2,'两次取反')
  segment(a,0,x(n),.83,2,red,'回到原数')
  result(a,'−(−'+n+') = '+n)
}
function distance(a:Stage,n:number){
  const x=axis(a,-5,5,-.52)
  a.ball(x(n),-.51,0,.173,gold,0,'对应点')
  if(n)segment(a,0,x(n),.11,1,green,'到原点的距离')
  else a.ring(0,-.52,0,.37,green,1,'距离为零')
  for(const i of range(Math.abs(n)))a.move(a.box(x(Math.sign(n)*(i+.5)),.11,.12,.69,.31,.33,sky,2,'一个单位'),2,[x(i+.5),1.41],.26)
  if(n===0)a.ball(0,1.41,0,.22,sky,2,'零')
  result(a,'|'+signed(n)+'| = '+Math.abs(n))
}
function twins(a:Stage){
  const x=axis(a,-4,4)
  const dot=a.ball(0,0,0,.176,gold,0,'原点')
  a.move(dot,1,[x(-3),0],.62)
  a.move(a.ball(0,0,0,.176,sky,2,'另一个解'),2,[x(3),0],.62)
  for(const d of [-1,1])segment(a,0,x(3*d),.71,d===1?2:1,d===1?sky:gold,'距离等于三')
  result(a,'|x| = 3    ⇒    x = 3 或 −3')
}
function none(a:Stage){
  const values=[-3,2,0]
  for(const [i,n] of values.entries()){
    const x=(i-1)*2.59
    a.label(signed(n),[x,-1.21],0,.62)
    a.drum(x,-.66,0,.76,.11,cream,0,'零高度')
    if(n){
      const h=Math.abs(n)*.83
      const col=a.drum(x,-.61,0,.47,h,i?green:sky,i,'绝对值')
      a.animate(i,t=>{col.position.y=-.61+h*t/2;col.scale.y=t})
    }else a.ring(x,-.62,0,.58,gold,2,'最小值').rotation.x=1.29
    a.label(String(Math.abs(n)),[x,Math.abs(n)*.83-.24],i,.51)
  }
  result(a,'|a| ≥ 0')
}
function order(a:Stage){
  const x=axis(a,-3,3,-.57)
  for(const [i,n] of [1.5,-2.5,0].entries()){
    a.move(a.ball(0,1.94,.19,.24,[sky,red,gold][i],i,signed(n)),i,[x(n),-.53],.16)
    a.label(signed(n),[x(n),.64],i,.53)
  }
  result(a,'−2.5 < 0 < 1.5')
}
function fractions(a:Stage){
  const x=axis(a,-1,0,-.71)
  for(const j of range(13))a.rod([x(-j/12),-.71,0],[x(-j/12),-.58,0],.023,cream,0,'十二等份')
  for(const [i,m] of [8,9].entries()){
    for(const j of range(m))a.move(a.box(3.79,.2+i,0,.56,.49,.34,i?red:sky,i,'十二分之一'),i,[x(-(j+.5)/12),.2+i])
    a.label(i?'−3/4':'−2/3',[x(-m/12)-.71,.2+i],i,.48)
  }
  a.ball(x(-.75),-.71,0,.163,red,2,'更靠左')
  result(a,'−9/12 < −8/12')
}
function rods(a:Stage){
  for(const [i,d] of [1,-1].entries()){
    const x=-2.16*d
    for(const j of range(i?2:3))a.move(a.drum(x,1.14,.21,.088,1.36,i?navy:red,i,i?'负筹':'正筹'),i,[x+(j-1)*.37,.46])
    a.box(x,.42,-.09,2.48,2.47,.14,cream,i,'筹盘')
    a.label(i?'−2':'+3',[x,-1.23],i,.53)
  }
  a.move(chip(a,0,1.82,1,2),2,[0,.41])
  result(a,'收入 3     支出 2     结余 1')
}
function nearest(a:Stage){
  for(const [i,n] of [-3,1,2,-4].entries()){
    const x=(i-1.5)*1.89,delta=n*.34
    a.box(x,.17,0,1.32,.074,.59,cream,0,'目标值')
    a.move(a.ball(x,.17,.26,.151,n<0?red:sky,0,'偏差 '+signed(n)),0,[x,.17+delta])
    a.label((n>0?'+':'')+signed(n),[x,.61+delta],0,.41)
    const v=a.box(x,.17,.08,.34,Math.abs(delta),.16,gold,1,'偏差的绝对值')
    a.animate(1,t=>{v.scale.y=t;v.position.y=.17+delta*t/2})
    if(i===1)a.ring(x,.47,.57,.76,green,2,'最接近')
  }
  result(a,'1 < 2 < 3 < 4')
}
function guess(a:Stage){
  const x=axis(a,-4,4,-.61)
  segment(a,x(-4),x(4),1.64,0,blue,'全部整数')
  segment(a,x(-4),x(-1),.91,1,sky,'小于零')
  segment(a,x(-2),x(-1),.28,2,gold,'大于负三')
  for(const n of [-2,-1])a.ball(x(n),-.61,0,.17,gold,2,'候选数')
  result(a,'−3 < n < 0    ⇒    −2 或 −1')
}

export const signedNumbers:[string,Entry[]][]=[
  ['第六章',[
    ['正温、零度与负温','零上 液柱升到零上三度，可以写成正三摄氏度。','零度 降到零摄氏度，零是这里的分界点。','零下 继续降到零下两度，用负二表示，负号读负。',thermometer],
    ['升降台的高度与变化量','定基准 把地面高度记为零米。','上升 上升两米，现在的位置是正二米。','再下降 从正二米下降三米，位置为负一米，变化量却是负三米。',lift],
    ['从装箱偏差还原实际质量','偏轻 以二十千克为准，偏差负二，实际重十八千克。','恰好 偏差零表示正好达标，箱子里仍有二十千克。','偏重 多三千克记正三，实际重二十三千克。',record],
    ['销售额的正增长和负增长','基数 两家店上月销售额都是一百元。','增长 甲店增加三十元，增长率是正百分之三十。','下降 乙店本月八十元。减少二十元，增长率是负百分之二十，销售额仍是正数。',growth],
    adjust('允许偏差与合格范围',['偏差（毫米）',-4,4,-2],['标称长度','上下限','检测'],n=>({
      steps:['标称长度一百毫米，允许上下各偏差两毫米。','九十八到一百零二毫米都合格，两个端点也算。','实测长度是'+(100+n)+'毫米，'+(Math.abs(n)<=2?'在允许范围内。':'超出了允许范围。')],
      demo:deviation(n)
    })),
    ['整数的三种情况','负整数 四枚红筹记作负四，是负整数。','零 空圈表示没有筹码，零也是整数。','正整数 两枚蓝筹表示正二。整数包括正整数、零和负整数。',a=>grouped(a,true)],
    ['把有限小数化成分数','负分数 一整条分两格，红色表示负，取其中一格就是负二分之一。','正分数 零点七五是百分之七十五，约分得到四分之三。','超过一 负一点二是负十分之十二，也就是负五分之六。',a=>grouped(a,false)],
    ['有理数的分类不能漏掉零','分类 按整数和分数分成两圈，能写成整数比的数都是有理数，分母不能为零。','整数 负二和零都放进整数圈。','分数 负四分之一和零点六放进分数圈。也可以按正、零、负重新分类。',venn],
    ['数轴为什么需要三个要素','原点 先在线上指定零点。','正方向 箭头向右，越向右表示的数越大。','单位长度 取同样长的一段反复量，刻度之间的距离要相等。',axisParts],
    ['把站牌两边的位置画在数轴上','约定 车站为原点，向东为正，一个单位表示一百米。','车 汽车在车站西边二百米，对应负二。','树 树在车站东边三百米，对应正三。两处相隔五百米。',stations],
    adjust('相反数的相反数',['起始整数',1,5,4],['起点','取反','再取反'],n=>({
      steps:['从正'+n+'出发，观察它和原点的距离。','绕原点转半圈得到负'+n+'，方向改变，距离不变。','再取一次相反数，回到正'+n+'。'],
      demo:a=>fold(a,n)
    })),
    adjust('绝对值与原点的距离',['数轴上的数',-5,5,-4],['定位','量距离','取绝对值'],n=>({
      steps:[n===0?'对应点就在原点。':'对应点在原点'+(n<0?'左':'右')+'侧。','数一数和原点之间隔着几个单位。','距离为'+Math.abs(n)+'，所以绝对值为'+Math.abs(n)+'。'],
      demo:a=>distance(a,n)
    })),
    ['已知绝对值反找原数','条件 绝对值等于三，点到原点的距离必须是三个单位。','左侧 左边的负三符合条件。','右侧 右边还有正三。给定一个正的绝对值，会有两个解。',twins],
    ['绝对值的非负性','负数 负三的绝对值是三，用柱子的高度表示。','正数 正二的绝对值是二，高度也在零以上。','零 只有零到原点的距离为零。绝对值不会小于零。',none],
    ['用零分开正数与负数','正数 把一点五放在一和二的中间。','负数 负二点五在负三和负二的中间。','排序 从左向右读，负数小于零，零又小于正数。',order],
    ['两个负分数通分后比较','第一条 负三分之二等于负十二分之八。','第二条 负四分之三等于负十二分之九。','比较 九格向左伸得更远，所以负四分之三更小。',fractions],
    ['用两色算筹记录收入和支出','正筹 用三根红筹代表收入三份。','负筹 用两根深色筹代表支出两份。','结余 正负各一份可以抵消，最后还多一份收入。',rods],
    ['活动 · 哪组测量最接近目标','方向 横线表示目标值，点在横线上下表示偏高或偏低。','偏差大小 竖条的长度表示偏差的绝对值。','判断 正一对应的竖条最短，第二组最接近目标。',nearest],
    ['活动 · 猜数时缩小范围','候选 想一个负四到正四之间的整数，包括两端。','第一问 它比零小，只留下四个负整数。','第二问 它还比负三大，剩下负二和负一。再问什么就能确定？',guess],
  ]],
]
