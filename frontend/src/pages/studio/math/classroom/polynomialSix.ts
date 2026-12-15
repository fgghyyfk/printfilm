import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,green,cream,red,blue,navy,range,pi,wood } from './stage.ts'
import { adjust,result,segment,chip,signed,type Stage } from './mathLab.ts'

function volume(a:Stage){
  const g=a.group(0,.36,0,0,'长方体')
  g.rotation.set(.37,-.49,0)
  for(const i of range(3)){
    const layer=a.box(0,i-1,0,4.21,.97,2.32,i===0?sky:i===1?blue:green)
    g.add(layer)
    a.animate(i,t=>{layer.position.y=i-1+(1-t)*1.1;layer.scale.y=t})
  }
  a.label('a',[-1.41,-1.58,.13],0,.46)
  a.label('b',[2.21,-1.21,.13],0,.46)
  a.label('3',[-2.96,.47],2,.54)
  result(a,'a × b × 3 = 3ab')
}
function coefficient(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.77
    for(const j of range(i===2?3:1)){
      const bar=a.box(x+(j-1)*(i===2?.61:0),.29,.09,.47,2.17,.37,i?red:sky,i,'一份 x')
      a.animate(i,t=>bar.rotation.z=(1-t)*pi/2)
    }
    a.label(['x','−x','−3x'][i],[x,2.03],i,.58)
    a.label(['+1','−1','−3'][i],[x,-1.32],i,.53)
  }
  result(a,'系数包含前面的符号')
}
function piTerm(a:Stage){
  for(const i of range(2)){
    const circle=a.drum(i?1.71:-1.71,.46,0,1.41,.34,i?green:sky,i,'半径相同的圆')
    circle.rotation.x=pi/2
    a.rod([circle.position.x,.46,.21],[circle.position.x+1.41,.46,.21],.042,cream,i,'半径 r')
    a.label('r',[circle.position.x+.71,.78,.26],i,.43)
  }
  segment(a,-3.18,3.18,-1.39,2,gold,'总面积')
  result(a,'2πr²     系数 2π     次数 2')
}
function degree(a:Stage,n:number){
  a.size(chip(a,-3.43,.43,-1,0),1.79)
  a.label('−5',[-3.43,1.54],0,.54)
  for(const [i,m] of [n,2].entries()){
    const x=i?2.42:-.73
    a.rod([x,-1.19,0],[x,1.37,0],.046,cream,1,'字母因数')
    for(const j of range(m)){
      const z=a.drum(x,1.43,0,.67,.41,i?green:sky,1,i?'y':'x')
      a.move(z,1,[x,-.92+.53*j])
    }
    a.label(i?'y²':'x^'+n,[x,2.01],1,.56)
  }
  segment(a,-1.64,3.32,-1.54,2,gold,'所有字母的指数和')
  result(a,'−5x^'+n+'y²     '+n+' + 2 = '+(n+2))
}
function constant(a:Stage){
  for(const i of range(6)){
    const x=-3.08+i*1.21
    a.move(a.ball(x,1.71,.09,.36,gold,0,'单位一'),1,[x,.24])
  }
  a.label('6',[0,1.68],1,.71)
  a.ring(0,.24,.28,.94,green,2,'没有字母因数').userData.scale.x=3.91
  result(a,'非零常数 6 的次数是 0')
}
function terms(a:Stage){
  for(const [i,name] of ['2x²','−3x','+1'].entries()){
    const x=(i-1)*2.84
    if(i===0)for(const d of [-1,1])a.box(x+.52*d,.51,0,.97,.97,.33,sky,i,'二次项')
    if(i===1)for(const d of [-1,0,1])a.box(x+d*.46,.51,0,.39,1.62,.33,red,i,'一次项')
    if(i===2)chip(a,x,.51,1,i)
    a.label(name,[x,1.95],i,.54)
    a.label(['二次项','一次项','常数项'][i],[x,-.94],i,.43)
  }
  result(a,'2x² − 3x + 1')
}
function highest(a:Stage){
  for(const [i,n] of [2,3,1,0].entries()){
    const x=(i-1.5)*1.96
    a.label(['6x²','xy²','−9y','+7'][i],[x,-1.39],0,.46)
    a.drum(x,-.81,0,.61,.14,cream,0,'底座')
    for(const j of range(n)){
      const bead=a.drum(x,1.88,0,.48,.63,i===2||i===1&&j>0?green:sky,1,'一次')
      a.move(bead,1,[x,-.39+j*.68])
    }
  }
  a.ring(-.98,.34,.81,1.14,gold,2,'三次项').userData.scale.y=1.29
  result(a,'最高次数 3      四项')
}
function integral(a:Stage){
  for(const [i,d] of [-1,1].entries()){
    const x=d*2.26
    a.box(x,.61,0,1.49,1.49,.38,green,i,'面积 x²')
    if(i)a.box(x+1.11,.61,0,.57,1.49,.38,sky,1,'面积 x')
    a.label(i?'x² + x':'x²',[x,-.79],i,.53)
  }
  a.path([[-3.62,-.87],[-3.62,-1.43],[3.76,-1.43],[3.76,-.87]],gold,2,.061,'整式')
  result(a,'单项式和多项式统称整式')
}
function like(a:Stage){
  for(const [i,name] of ['x²y','yx²','xy²'].entries()){
    const x=(i-1)*2.77
    a.label(name,[x,-1.23],i,.57)
    for(const [j,c] of [...['xxy','yxx','xyy'][i]].entries()){
      const b=a.ball(x+(j-1)*.71,.64,.04,.33,c==='x'?sky:gold,i,c)
      if(i===1)a.move(b,1,[x+([2,0,1][j]-1)*.71,.64],j===0?.91:-.39)
    }
    a.label(i===2?'x×1  y×2':'x×2  y×1',[x,1.73],i,.39)
  }
  segment(a,-3.91,1.11,-.31,2,green,'同类项')
  result(a,'同类项    x²y 与 yx²')
}
function combine(a:Stage,n:number){
  for(const i of range(3+n)){
    const first=i<3
    const obj=a.box(first?-3.43+i*.76:1.13+(i-3)*.76,.31,0,.61,2.17,.71,first?sky:green,first?0:1,'一份 x')
    a.move(obj,2,[(i-(n+2)/2)*.76,.31],first?.49:-.51)
  }
  a.label('3x',[-2.68,2.11],0,.57)
  a.label(n+'x',[2.32,2.11],1,.57)
  result(a,'3x + '+n+'x = '+(3+n)+'x')
}
function erase(a:Stage){
  for(const i of range(5)){
    const b=a.box((i-2)*1.13,.04,0,.93,.93,.36,sky,0,'正的平方项')
    if(i<3){
      const r=a.box((i-2)*1.13,1.57,0,.93,.93,.36,red,1,'负的平方项')
      a.move(r,2,[b.position.x,.04,.34])
      a.animate(2,t=>{const scale=1-t**4;b.scale.setScalar(scale);r.scale.setScalar(scale)})
    }
  }
  result(a,'5x² − 3x² = 2x²')
}
function zero(a:Stage){
  for(const i of range(4)){
    const obj=a.box((i-1.5)*.91,.89,0,.66,2.11,.73,i<2?sky:red,i<2?0:1,'相反项')
    a.move(obj,2,[(i%2-.5)*.91,.89])
    a.animate(2,t=>obj.scale.setScalar(1-t**3))
  }
  for(const d of [-1,1])chip(a,d*.36,-.93,1,1)
  result(a,'2a − 2a + 2 = 2')
}
function simplify(a:Stage){
  for(const i of range(6)){
    const isSquare=i===0||i===3,isOne=i===4
    const x=(i-2.5)*1.28
    const g=a.box(x,.64,0,isSquare?1.09:.46,isOne?.46:1.12,.28,i===3?red:isSquare?sky:isOne?gold:green,0,isSquare?'平方项':isOne?'常数项':'一次项')
    a.move(g,1,[[-2.91,.04,.73,-1.59,2.66,1.42][i],.64],i===3?-.89:.74)
    if(isSquare)a.animate(2,t=>g.scale.setScalar(1-t))
  }
  a.label('x² + x + x − x² + 1 + x',[0,-.92],0,.52)
  result(a,'3x + 1    x = 2    ⇒    7')
}
function water(a:Stage){
  for(const [i,h] of [2.21,.89,1.55].entries()){
    const x=(i-1)*2.69
    a.path([[x-1,2.11],[x-1,-1.26],[x+1,-1.26],[x+1,2.11]],cream,i,.041,'容器')
    const layer=a.box(x,-1.25,0,1.87,h,1.09,blue,i,'水位')
    const start=[0,2.21,.89][i]
    a.animate(i,t=>{
      const v=start+(h-start)*t
      layer.scale.y=v/h;layer.position.y=-1.25+v/2
    })
    a.label(['基准','−2a','+a'][i],[x,2.31],i,.41)
  }
  result(a,'−2a + a = −a')
}
function expand(factor:number):LessonScene{
  return a=>{
    for(const i of range(Math.abs(factor))){
      const y=1.52-i*1.29
      const ring=a.ring(0,y,0,.62,cream,0,'一组')
      ring.userData.scale.x=3.49
      a.animate(1,t=>ring.scale.set(3.49*(1-t),1-t,1-t))
      for(const j of range(3)){
        const x=(j-1)*1.23
        const term=j===2?chip(a,x,y,-1,0):a.box(x,y,.09,.92,.62,.46,sky,0,'x')
        if(factor<0){
          const flipped=j===2?chip(a,x,y,1,1):a.box(x,y,.09,.92,.62,.46,red,1,'−x')
          a.animate(1,t=>{term.scale.setScalar(1-t);flipped.scale.setScalar(t)})
          a.move(flipped,2,[(j===2?2.71:x-1.06),y])
        }else a.move(term,2,[j===2?2.71:x-1.06,y])
      }
    }
    result(a,(factor===1?'+':factor===-1?'−':signed(factor))+'(2x − 1) = '+signed(2*factor)+'x '+(factor>0?'− ':'+ ')+Math.abs(factor))
  }
}
function ships(a:Stage){
  a.box(0,-.74,-.31,8.52,.57,2.31,blue,0,'河流')
  for(const d of [-1,1]){
    const boat=a.group(d*.91,-.14,0,0,d<0?'逆水':'顺水')
    boat.add(a.box(0,0,0,1.38,.46,.67,wood),a.drum(0,.81,0,.051,1.47,cream),a.box(d*.27,1.16,0,.61,.46,.16,d<0?sky:gold))
    a.move(boat,1,[d<0?-2.21:3.47,-.14])
    a.label(d<0?'v − u':'v + u',[d*2.62,1.98],1,.53)
  }
  segment(a,-2.21,3.47,-1.36,2,green,'速度和')
  result(a,'(v + u) + (v − u) = 2v')
}
function sumPolys(a:Stage,subtract:boolean){
  for(const [i,n] of [1,1,0,1,0,0].entries()){
    const x=i%3*1.11-1.11,y=i<3?1.41:-.34
    const item=n?a.box(x,y,0,.49,1.37,.49,sky,i<3?0:1,'x'):a.ball(x,y,0,.27,gold,i<3?0:1,'1')
    if(i<3){
      if(subtract&&i!==0)a.animate(2,t=>item.scale.setScalar(1-t*t))
      else a.move(item,2,[subtract?-1.44:[-2.61,-1.59,.45][i],.41])
    }else if(subtract){
      const flip=n?a.box(x,y,.11,.49,1.37,.49,red,2,'−x'):a.ball(x,y,.11,.27,red,2,'−1')
      a.animate(2,t=>{
        item.scale.setScalar(1-Math.min(1,t*3))
        flip.scale.setScalar(Math.min(1,t*3)*(i===5?1:1-t**4))
      })
      a.move(flip,2,[i===5?1.36:i===3?0:1.11,i===5?.41:1.41])
    }else a.move(item,2,[[-.57,1.47,2.49][i-3],.41])
  }
  result(a,subtract?'(2x + 1) − (x + 2) = x − 1':'(2x + 1) + (x + 2) = 3x + 3')
}
const definitions:Entry[]=[
  ['用乘积表示单项式','底层 长和宽分别用两个字母表示，底面积是它们的积。','加层 每一层都一样厚，厚度是一个单位。','三层 三层的总体积是三乘两个字母的积。这是一个单项式。',volume],
  ['系数里的正负号和省略的一','正一 一个字母单独出现时，系数一通常省略。','负一 字母前只有负号时，系数是负一。','负三 三个相同的负项放在一起，系数就是负三。',coefficient],
  ['圆周率在单项式里算什么','一个圆 用圆周率乘半径的平方表示圆面积。','两个圆 两个同样的圆，面积相加要乘二。','辨认 圆周率是一个常数。系数是二倍圆周率，只有半径这个字母的指数计入次数。',piTerm],
  adjust('把字母指数相加求单项式次数',['第一个字母的指数',1,5,3],['系数','指数','次数'],n=>({
    steps:['负五是数字因数，不计入次数。','蓝色有'+n+'层，绿色有两层，每层代表一个字母因数。','指数相加，所以单项式的次数是'+(n+2)+'。'],
    demo:a=>degree(a,n)
  })),
  ['非零常数是几次单项式','单独的数 看六颗球。它们的个数可以直接用六表示。','没有字母 六本身就是单项式，没有字母因数。','约定 非零常数的次数规定为零，不能直接用这条规则判断零的次数。',constant],
  ['把多项式拆成带符号的项','二次项 两个蓝色正方形表示二倍的平方项。','一次项 三根红条表示负三倍的一次项，拆项时保留负号。','常数项 最后是一枚正筹。整个式子包含三项，常数项是一。',terms],
  ['多项式的次数看哪一项','先拆项 各项的系数大小并不决定次数。','比较 四项的次数依次为二、三、一、零。','取最大 第二项的次数最高，这是三次四项式。',highest],
  ['整式包括哪些式子','单项式 左边正方形的面积是边长的平方。','多项式 右边再添一条宽为一的长方形，面积是两项的和。','归类 这两个式子都属于整式。字母出现在分母中的式子要另作判断。',integral],
]
const rules:Entry[]=[
  ['判断同类项要看字母和指数','字母 蓝球代表第一个字母，黄球代表第二个。','换序 中间一组重新排列，字母与各自的指数都和左边相同。','比较 右边两个字母的指数交换了，不能与前两项合并。',like],
  adjust('合并同类项时系数相加',['第二组条数',2,4,2],['第一组','第二组','合并'],n=>({
    steps:['每条代表相同的字母，第一组有三条。','第二组有'+n+'条，颜色不同，代表的字母和次数相同。','合成'+(n+3)+'条，合并系数，字母和指数不变。'],
    demo:a=>combine(a,n)
  })),
  ['同类平方项相减不改变次数','正项 五块蓝板代表五个平方项。','负项 三块红板代表负的平方项。','相消 抵消后还剩两块。系数变为二，次数仍然是二。',erase],
  ['合并后系数为零怎么办','正项 两根蓝条表示两份正项。','相反项 再放两根红条和两枚常数筹。','系数为零 同类项系数相加得零，这一组消失，只留下常数二。',zero],
  ['先合并再求值','辨认 先看哪些项是平方项，哪些是一次项。','分组 把同类的移到一起，符号和项一起移动。','求值 平方项抵消，剩三倍的一次项加一。代入二得到七。',simplify],
  ['用同类项表示水位的净变化','基准 观察水位，不用知道起点的具体高度。','下降 以升高为正，每小时下降两厘米，持续若干小时。','回升 同样长的时间内每小时升一厘米。合并两段变化，总体仍然下降。',water],
  ['括号前是加号','一组 圈内有两个正的字母项和一枚负筹。','去括号 括号前是加号，去掉括号时，各项符号保持不变。','分组 两份字母项和负一都保留原有的符号。',expand(1)],
  ['括号前是减号','整体 减去整个括号相当于加上它的相反数。','变号 两个正的字母项变为负，原来的负一变为正一。','核查 每项都要变号，不能只改变第一项。',expand(-1)],
  ['去括号时负系数要乘每一项','两组 括号外是负二，先看两份相同的内容。','分配 给两组中的每一项都取相反数。','合并 一共四个负的字母项和两枚正筹。',expand(-2)],
  ['顺水速度与逆水速度相加','约定 两船的静水速度相同，且大于水流速度。','分开 顺水时加上水速，逆水时减去水速。','合并 速度相加时，两项水速抵消，只剩两倍的静水速度。',ships],
  ['两个多项式相加','第一个 两根长条和一个球，表示两倍的字母加一。','第二个 一根长条和两个球，表示字母加二。','相加 两部分直接合并，三根长条和三个球分别对应两类同类项。',a=>sumPolys(a,false)],
  ['两个多项式相减','被减式 先看两根长条和一个球。','减式 要减去下面的一根长条和两个球。','取反再合并 下面的三件都变成相反项，再配对抵消，剩下一份字母减一。',a=>sumPolys(a,true)],
]
function boxes(a:Stage){
  for(const [i,w] of [2.12,1.42].entries()){
    const x=(i?1:-1)*2.06
    const g=a.group(x,.56,0,i,i?'小纸盒':'大纸盒')
    g.rotation.set(.42,-.52,0)
    for(const d of [-1,1]){
      const top=a.box(0,d*.74,0,w,.047,w,sky)
      const side=a.box(d*w/2,0,0,.047,1.49,w,green)
      const front=a.box(0,0,d*w/2,w,1.49,.047,gold)
      g.add(top,side,front)
      a.animate(2,t=>{top.position.y=d*(.74+.28*t);side.position.x=d*(w/2+.21*t);front.position.z=d*(w/2+.21*t)})
    }
    a.label(i?'b':'a',[x,-1.59],i,.51)
  }
  result(a,'2a² + 2b² + 4ah + 4bh')
}
function train(a:Stage){
  for(const [i,count] of [3,2].entries()){
    for(const j of range(count)){
      const x=(j-(count-1)/2)*2.14,y=i?-.67:1.21
      const carriage=a.group(-3.94,y,0,i,i?'第二段':'第一段')
      carriage.add(a.box(0,0,0,2.08,.94,.76,i?green:sky))
      for(const d of [-1,1])carriage.add(a.ball(.66*d,-.53,.26,.18,navy),a.box(.46*d,.11,.42,.69,.43,.08,cream))
      a.move(carriage,i,[x,y])
    }
  }
  segment(a,-3.26,3.26,-1.56,2,gold,'两段路程之和')
  result(a,'3v + 2(v − 10) = 5v − 20')
}
function table(a:Stage,n:number){
  for(const [i,k] of [n,3,2*n+3].entries()){
    const x=(i-1)*2.6
    a.label('ABC'[i]+'1',[x,2.21],i,.51)
    const h=k*.22
    const column=a.box(x,-1.28,0,1.23,h,.81,[sky,green,gold][i],i,'数值 '+k)
    a.animate(i,t=>{column.position.y=-1.28+h*t/2;column.scale.y=t})
    a.label(String(k),[x,-.89+h],i,.51)
  }
  result(a,'C1 = 2*A1+B1 = '+(2*n+3))
}
function calendar(shape:string,n:number):LessonScene{
  return a=>{
    const cells=shape==='方框'?9:shape==='十字'?5:7
    for(const j of [-1,0,1])for(const i of [-1,0,1]){
      const middle=i===0&&j===0
      const active=shape==='方框'||(shape==='十字'?i*j===0:i!==0||middle)
      const x=i*1.54,y=.36-j*1.33,v=n+i+7*j
      const tile=a.box(x,y,0,1.43,1.21,.29,middle?gold:active?blue:navy,0,'日期 '+v)
      const number=a.label(String(v),[x,y,.21],0,.52,middle?'#143444':'#fff4d4')
      if(active&&!middle){
        a.animate(1,t=>{tile.position.z=.4*t;number.position.z=.21+.4*t})
        if(v<n)a.rod([x*.74,.36+(y-.36)*.74,.38],[-x*.74,.36-(y-.36)*.74,.38],.038,green,2,'和为 '+2*n)
      }
    }
    const frame=a.ring(0,.36,.61,.59,red,2,'中心日期')
    frame.userData.scale.x=1.21
    result(a,cells+' × '+n+' = '+cells*n)
  }
}
function three(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.33
    for(const j of range(10)){
      const g=a.ball(x,-1.19+.369*j,0,.142,sky,0,'十位')
      if(j<9)a.move(g,1,[x+(j%3-1)*.39,-.39+.44*Math.floor(j/3)])
      else a.move(g,2,[x,1.35])
    }
  }
  for(const d of [-1,1])a.ball(d*.46,-1.23,0,.16,gold,0,'个位')
  a.label('9 × '+n,[3.74,.07],1,.41)
  result(a,(10*n+2)+' = 9 × '+n+' + ('+n+' + 2)')
}
export const polynomialSix:[string,Entry[]][]=[
  ['第九章',[...definitions,...rules,
    ['同高方底纸盒需要多少纸','大纸盒 每个纸盒有两个正方形底面和四个长方形侧面。','小纸盒 两盒高度相同，底边长不同。分别列出六个面的面积和。','汇总 把两盒的表面积相加，不计算接缝。含不同底边字母的项不能合并。',boxes],
    ['把分段路程写成整式再化简','前段 列车按原速度行驶三小时，路程是速度的三倍。','后段 每小时减速十千米后又行驶两小时，用二乘整个速度差。','汇总 把两段路程相加，去括号后合并同类项。',train],
    adjust('信息技术 · 单元格引用和自动重算',['首格数值',1,5,4],['输入','引用','重算'],n=>({
      steps:['第一格输入'+n+'。','第二格固定为三。在第三格输入公式，引用前两格。','第一格乘二再加第二格得到'+(2*n+3)+'。改变第一格，第三格的柱高也改变。'],
      demo:a=>table(a,n)
    })),
    adjust('活动 · 月历方框的九数和',['中心日期',11,13,12],['定位','配对','求和'],n=>({
      steps:['假设月初第一天排在最左边一列，框住中心为'+n+'的九个日期。','左右相差一天，上下相差七天。关于中心对称的两个数之和是'+(n*2)+'。','四对再加中心，和等于中心数的九倍，也就是'+9*n+'。'],
      demo:calendar('方框',n)
    })),
    ['活动 · 月历中的十字','中心 取十七号以及上、下、左、右四格。','配对 十六和十八配成一对，十和二十四配成另一对。','总和 每对之和都是三十四，再加中心，五个数的和是八十五。',calendar('十字',17)],
    ['活动 · 月历中的工字形旋转九十度','形状 左右各一列，中间一格相连，组成七个格。','对称 沿着中心找出三对日期，每对的和是三十六。','七倍 加上中心的十八，和为一百二十六。',calendar('双列',18)],
    adjust('活动 · 数字和为什么能判断三的倍数',['十位数字',1,5,4],['分位','拆十','看余数'],n=>({
      steps:['十位上有'+n+'个十，个位上有两个一。','把每个十拆成九和一。每组九都恰好可以分成三份。','只用看剩余的数字和'+(n+2)+'。所以这个两位数'+((n+2)%3?'不是':'是')+'三的倍数。'],
      demo:a=>three(a,n)
    })),
  ]],
]
