import type { Entry } from './books.ts'
import { type Stage,adjust,chip,segment,result,signed } from './mathLab.ts'
import { cream,red,sky,green,blue,gold,range,pi } from './stage.ts'

function layer(a:Stage,n:number){
  for(const i of range(3)){
    const z=1.43-i*1.1
    const g=a.group(0,z,0,i,i?'一层正方形':'方形底座')
    g.rotation.set(.39,-.57,0)
    for(const j of range(n*n))g.add(a.box((j%n-(n-1)/2)*.57,0,(Math.floor(j/n)-(n-1)/2)*.57,.54,.37,.54,[sky,green,gold][i]))
    a.move(g,2,[0,(1-i)*.41+.23])
    a.label('x²',[-3.12,z],i,.47)
  }
  result(a,'x² + x² + x² = 3x² = '+3*n*n)
}
function powers(a:Stage){
  for(const [i,count] of [3,2,0].entries()){
    const x=(i-1)*2.57
    a.label(['−2ab²','+9a²','−4'][i],[x,-1.33],0,.54)
    a.drum(x,-.83,0,.72,.18,cream,0,'单独的一项')
    for(const j of range(count)){
      const m=a.drum(x,1.97,0,.51,.51,i===0&&j>0?green:sky,1,i===0&&j>0?'因数 b':'因数 a')
      a.move(m,1,[x,-.4+j*.58])
    }
    a.label(''+count,[x,1.79],1,.48)
  }
  a.ring(-2.57,.21,.64,1.05,gold,2,'最高次项').userData.scale.y=1.24
  result(a,'次数 3    最高次项系数 −2')
}
function remove(a:Stage,n:number){
  a.box(-2.71,.59,0,.42,1.98,.45,sky,0,'一次项 x')
  a.label('x',[-2.71,-.97],0,.58)
  for(const i of range(n)){
    const x=1.15+(i-(n-1)/2)*1.08
    const positive=a.box(x,.57,0,.97,.97,.24,green,0,'正平方项')
    const b=a.box(x,1.93,.25,.97,.97,.24,red,1,'负平方项')
    a.move(b,1,[x,.57])
    a.animate(2,t=>{b.scale.setScalar(1-t);positive.scale.setScalar(1-t)})
  }
  a.label(n+'y²',[1.15,-.97],0,.55)
  a.ring(-2.71,.59,.27,1.22,gold,2,'保留一项')
  result(a,'x + '+n+'y² + (−'+n+'y²) = x')
}
function fractions(a:Stage){
  for(const i of range(6)){
    const x=(i-2.5)*1.18
    a.box(x,.4,-.22,1.15,2.93,.31,blue,0,'一整份的六分之一')
    if(i<3)a.move(a.box(x,1.32,.08,1.07,.74,.19,sky,0,'正六分之一'),1,[x,.36])
    if(i<2)a.move(a.box(x,-.57,.31,1.07,.74,.21,red,1,'负六分之一'),1,[x,.36])
  }
  a.label('xy',[0,2.21],0,.58)
  for(const x of [-2.95,-1.77])for(const d of [-1,1])a.rod([x-.41,.34-d*.49,.52],[x+.41,.34+d*.49,.52],.049,cream,2,'相消')
  a.ring(-.59,.36,.49,.68,gold,2,'保留一份')
  result(a,'(1/2)xy − (1/3)xy = (1/6)xy')
}
function nest(a:Stage){
  for(const [i,x] of [-2.53,0,2.53].entries()){
    const c=[sky,gold,red][i]
    for(const j of range([5,3,1][i])){
      const m=a.box(x+(j-([2,1,0][i]))*.41,.41,0,.34,1.95,.36,c,0,'一份 x')
      if(i===2)a.move(m,1,[.41,.41,.46],.62)
      if(i===2 || (i===1&&j===2))a.animate(1,t=>m.scale.setScalar(1-t*t))
      if(i<2&&j<2)a.animate(2,t=>m.scale.setScalar(1-t*t))
      if(i===1&&j<2)a.move(m,2,[-3.35+j*.41,.41,.46],.61)
    }
    a.label(['5x','3x','x'][i],[x,1.92],0,.54)
  }
  const bracket=a.ring(1.27,.41,-.28,1.33,cream,0,'先算里面的括号')
  bracket.userData.scale.x=1.61
  a.actions.push(s=>bracket.visible=s<2)
  for(const i of range(3))a.box(-2.53+i*.41,-1.02,0,.33,.11,.31,green,2,'剩下三份')
  result(a,'5x − (3x − x) = 5x − 2x = 3x')
}
function substitute(a:Stage,n:number){
  for(const [i,d] of [-1,1].entries()){
    for(const j of range(2)){
      const square=a.box(2.43*d,.99-j*1.49,.14,1.31,1.31,.34,i?sky:red,0,'一份平方项')
      a.move(square,1,[0,.99-j*1.49],.57)
      a.animate(1,t=>square.scale.setScalar(1-t*t))
    }
    a.label(i?'2x²':'−2x²',[2.43*d,2.12],0,.5)
  }
  a.box(0,.38,0,.58,2.38,.38,green,0,'保留 x')
  for(const d of [-1,1])chip(a,1.43+.36*d,.38,1,0)
  for(const i of range(-n))chip(a,-2.25+(i%3)*.64,.74-.65*Math.floor(i/3),-1,2)
  result(a,'2x² + x + 2 − 2x² = '+signed(n)+' + 2 = '+signed(n+2))
}
function verbal(a:Stage,subtract:boolean){
  for(const i of range(2)){
    const count=i?2:3
    for(const j of range(count)){
      const x=(j-1)*1.45-1.13
      const b=a.box(x,1.43-i*1.58,0,1.36,.44,.45,i?green:sky,i,'一份字母')
      if(i)a.move(b,2,subtract?[x,1.43,.52]:[x,-.81])
      if(subtract&&j<2)a.animate(2,t=>b.scale.setScalar(1-t*t))
    }
    for(const j of range(i?1:2)){
      const g=chip(a,2.14+j*.65,1.43-i*1.58,i?-1:1,i)
      if((subtract&&i)||(!subtract&&j===0))a.animate(2,t=>g.scale.setScalar(1-t*t))
    }
  }
  if(subtract){
    a.ring(.32,1.43,.21,.73,gold,2,'剩一份')
    chip(a,3.44,1.43,1,2)
  }else a.box(-1.13,-1.29,0,4.37,.11,.31,gold,2,'五份字母')
  result(a,subtract?'(3a + 2) − (2a − 1) = a + 3':'(3a + 2) + (2a − 1) = 5a + 1')
}
function sailing(a:Stage,n:number){
  for(const i of range(5)){
    const y=1.97-i*.74
    const water=a.rod([-3.84,y,-.38],[3.84,y,-.38],.055,blue,0,'水流方向向右')
    a.animate(0,t=>water.position.x=t*.33)
    const tip=a.solid(new a.T.ConeGeometry(.14,.37,12),blue,[4.19,y,-.38],0,'水流')
    tip.rotation.z=-pi/2
  }
  const boat=a.group(-3.57,1.12,0,0,'小船')
  boat.add(a.box(0,0,0,1.23,.31,.55,sky),a.box(0,.33,0,.57,.38,.42,cream))
  const end=-3.57+.28*2*(10+n)
  a.actions.push((s,t)=>{
    boat.position.set(s===0?-3.57:s===1?-3.57+.56*t*(10+n):end-.28*t*(10-n),s===2?-.46:1.12,0)
  })
  segment(a,-3.57,end,.68,1,gold,'顺水两小时')
  segment(a,end,end-.28*(10-n),-.96,2,green,'逆水一小时')
  result(a,'2(10 + '+n+') + (10 − '+n+') = '+(30+n)+' km')
}
function cross(a:Stage,n:number){
  const r=2*n-1,k=3.93/r
  for(const i of range(r))for(const j of range(r)){
    const x=(i+1-n)*k,y=(j+1-n)*k+.37
    const row=j===n-1,col=i===n-1
    const s=row?0:col?1:0
    const tile=a.box(x,y,0,k*.94,k*.94,.19,row?sky:col?green:blue,s,'行 '+(j+1)+' 列 '+(i+1))
    if(col)a.animate(1,t=>tile.position.z=t*.21)
  }
  a.ring(0,.37,.47,k*.58,gold,2,'中心只计一次')
  result(a,'2 × (2 × '+n+' − 1) − 1 = '+(4*n-3))
}
function reverse(a:Stage,n:number){
  for(const [i,v] of [10*n+2,20+n].entries()){
    const x=i?1.47:-2.57
    for(const j of range(Math.floor(v/10)))for(const k of range(10)){
      const dot=a.ball(x+j*.34,1.91-k*.28,.11,.125,i?green:sky,i,'十位中的一')
      a.move(dot,2,[x+j*.34,1.84-k*.28])
    }
    for(const j of range(v%10)){
      const dot=a.ball(x+j*.34,-1.27,.1,.125,i?sky:green,i,'个位中的一')
      a.move(dot,2,[-x-1.1+j*.34,-.96],.39)
    }
    a.label(String(v),[x-.61,.54],i,.41)
  }
  result(a,(10*n+2)+' + '+(20+n)+' = 11 × ('+n+' + 2) = '+11*(n+2))
}
function whole(a:Stage,square:boolean){
  for(const i of range(square?3:5)){
    const x=(i-(square?1:2))*1.57
    const s=i<2?0:1
    const g=a.group(x,1.19,0,s,square?'和的平方':'两段组成一个整体')
    if(square){
      for(const d of [-1,1])for(const e of [-1,1])g.add(a.box(.31*d,.31*e,0,.59,.59,.31,d===e?(d<0?sky:gold):green))
    }else g.add(a.box(-.26,0,0,.79,.44,.36,sky),a.box(.41,0,0,.5,.44,.36,gold))
    a.move(g,1,[x,.32])
    a.label(square?'(x+y)²':'a+b',[x,-.71],1,.39)
    if(i===(square?2:4)){
      a.ring(x,.32,.4,.85,red,2,'减去一个整体')
      a.rod([x-.58,-.27,.51],[x+.58,.91,.51],.062,red,2,'划去')
    }
  }
  result(a,square?'2(x+y)² + (x+y)² − (x+y)² = 2(x+y)²':'2(a+b) + 3(a+b) − (a+b) = 4(a+b)')
}
export const reviewTerms:[string,Entry[]][]=[
  ['第九章',[
    adjust('三层方阵 · 用分配律合并平方项',['每边方块数',2,5,3],['一层','再添一层','合并'],n=>({
      steps:['方阵每边有'+n+'块，一层有'+n*n+'块。','第二层和第一层的排法完全一样。','第三层叠上去，按分配律提取相同的平方项。三层共有'+3*n*n+'块。'],
      demo:a=>layer(a,n)
    })),
    ['最高次项的系数为什么可能是负数','分项 按每一项前的符号拆开多项式。','指数 每层代表一个字母因数，三个底座依次叠三层、两层、零层。','比较 最高的是第一项，次数为三，它的系数是负二。数值较大的系数九不决定次数。',powers],
    adjust('添一个单项式让多项式只剩一项',['平方项系数',1,5,3],['两项','相反项','保留'],n=>({
      steps:['一根蓝棒表示一次项，另有'+n+'块正平方项。','添上'+n+'块负平方项，每块都与一块正平方项相消。','只剩蓝棒表示的单项式。换一种做法，能不能只留下平方项？'],
      demo:a=>remove(a,n)
    })),
    ['分数系数合并 · 字母部分不变','整份 把字母乘积看作一个整体，取其中的一半。','通分 减去它的三分之一，就是从六份中的三份里减掉两份。','合并 还剩六分之一份。只合并系数，字母部分照写。',fractions],
    ['嵌套括号 · 从里面一层开始','分组 五根蓝棒中，要去掉括号里表示的数量。','内层 三根黄棒减去一根，内层还剩两根。','外层 五根再去掉两根，还剩三根。整个括号都要减去。',nest],
    adjust('先消去二次项再代入负数',['代入的整数',-6,-1,-4],['观察','消项','求值'],n=>({
      steps:['正负两组平方项的个数相同。','先消去平方项，只剩一个一次项和常数二。','代入负'+(-n)+'再加二，结果是'+(n+2<0?'负'+(-n-2):n+2)+'。'],
      demo:a=>substitute(a,n)
    })),
    ['两个数量的和 · 先分别列式','甲数 甲比一个数的三倍多二。','乙数 乙比同一个数的两倍少一。','相加 三份与两份合成五份，常数二与负一合成一。',a=>verbal(a,false)],
    ['两个数量的差 · 整个减数加括号','被减数 甲等于一个数的三倍加二。','减数 乙等于这个数的两倍减一。','相减 甲减乙要减去两份，还要减去负一，结果是原数加三。',a=>verbal(a,true)],
    adjust('顺逆水时间不同 · 求航程之和',['水速（千米每小时）',1,4,2],['水流','顺水','逆水'],n=>({
      steps:['静水船速每小时十千米，水速每小时'+n+'千米。','顺水两小时，行驶'+2*(10+n)+'千米。','逆水一小时，行驶'+(10-n)+'千米。把两段路程相加，合计'+(30+n)+'千米。'],
      demo:a=>sailing(a,n)
    })),
    adjust('自编图案 · 两条色带相交要减几格',['中心到边缘含中心格数',2,6,4],['横行','竖列','重叠'],n=>({
      steps:['横行以中心格为准，左右各有'+(n-1)+'格。','竖列也是'+(2*n-1)+'格。','相加后多算了一次中心格。减去一，共'+(4*n-3)+'格。'],
      demo:a=>cross(a,n)
    })),
    adjust('交换十位与个位 · 和为什么能被十一整除',['原数十位数字',3,7,4],['原数','交换','重组'],n=>({
      steps:['原数是'+(10*n+2)+'，竖列表示十，单颗表示一。','交换十位与个位，得到'+(20+n)+'。','把同色的珠子放在一起，每列十颗再添一颗。总和等于十一乘两个数字的和。'],
      demo:a=>reverse(a,n)
    })),
    ['把括号中的和看成一份','一份 蓝段和黄段接起来表示一份，先有两份。','同类 再加三份，括号里的和完全相同。','合并 划掉一份后还剩四份，不必先展开括号。',a=>whole(a,false)],
    ['把和的平方看作一个整体','平方 每个大正方形都以两个数的和为边长，先摆两个。','添一份 再添一个同样的正方形，现在有三份和的平方。','去一份 去掉一个正方形，还剩两份和的平方。平方符号要保留。',a=>whole(a,true)],
  ]],
]
