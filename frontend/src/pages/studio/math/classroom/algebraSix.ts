import type { Entry } from './books.ts'
import { sky,gold,green,cream,red,blue,wood,navy,range,pi } from './stage.ts'
import { adjust,axis,chip,result,segment,signed,type Stage } from './mathLab.ts'

function orchard(a:Stage,n:number){
  const base=a.group(-3.61,-.36,0,0,'采摘机')
  base.add(a.box(0,0,0,1.31,.83,.85,blue),a.drum(0,.76,0,.096,1.43,cream),a.box(0,1.59,0,.81,.42,.47,sky))
  for(const d of [-1,1])base.add(a.ball(.47*d,-.51,.21,.22,navy))
  const x=(j:number)=>-2.12+j*1.09
  for(const i of range(n)){
    for(const j of [0,1]){
      const apple=a.size(a.fruit(x(i),j*1.16+.71,0),.86)
      const when=(i*2+j)/(n*2)
      a.animate(1,t=>{
        const u=Math.max(0,Math.min(1,(t-when)*n*2))
        apple.position.y=j*1.16+.71-u*1.54
        apple.rotation.z=pi*2*u
      })
    }
    a.box(x(i),-1.28,.33,1.02,.19,.91,wood,1,'每分钟两只')
  }
  a.path([[x(0)-.51,-1.39],[x(0)-.51,-1.67],[x(n-1)+.51,-1.67],[x(n-1)+.51,-1.39]],gold,2,.033,'总数')
  result(a,'2t = 2 × '+n+' = '+n*2)
}
function rate(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.39
    const pipe=a.drum(x,1.32,0,.32,2.34,sky,0,'管段')
    pipe.rotation.z=pi/2
    a.move(pipe,1,[x,-.32])
    a.label('L/3',[x,-1.11],2,.53)
    for(const d of [-1,1]){
      const end=a.drum(x+d*1.12,1.32,0,.41,.11,blue,0,'接口')
      end.rotation.z=pi/2
      a.move(end,1,[end.position.x,-.32])
    }
  }
  a.label('L',[0,2.22],0,.68)
  result(a,'长度 ÷ 天数 = L / 3')
}
function duration(a:Stage){
  for(const [i,v] of [0,1,2,3].entries()){
    const x=(i-1.5)*1.97
    a.box(x,.47,-.12,1.93,2.31,.14,green,0,'一片果园')
    for(const j of [0,1,2,3])a.size(a.tree(x-.43+.81*(j%2),-.43+Math.floor(j/2),0),.314).position.z=.09
    const light=a.box(x,.47,.09,1.88,2.28,.14,sky,1,'已扫描')
    a.animate(1,t=>light.scale.y=Math.min(1,Math.max(0,t*4-v)))
    a.label('r',[x,.47,.39],2,.59)
  }
  result(a,'t = S / r     (r > 0)')
}
function notation(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.61
    const bag=a.group(x,.36,0,i,'每袋 x 颗')
    bag.add(a.drum(0,0,0,.79,1.46,blue),a.drum(0,.74,0,.83,.12,cream))
    for(const j of [-1,0,1])bag.add(a.ball(.4*j,.89,0,.24,gold))
    a.label('x',[x,.29,.87],i,.76)
    a.animate(i,t=>bag.rotation.y=(1-t)*pi)
  }
  result(a,'x + x + x = 3 × x = 3x')
}
function discount(a:Stage){
  a.size(a.fruit(-3.24,.39,0),1.94)
  for(const i of range(10)){
    const token=a.drum(-1.47+1.26*(i%5),1.31-1.31*Math.floor(i/5),0,.47,.18,gold,0,'原价的十分之一')
    token.rotation.x=pi/2
    if(i===9){
      a.move(token,1,[3.57,-1.09])
      a.animate(2,t=>token.scale.setScalar(1-t))
    }
  }
  result(a,'p × 90% = 0.9p')
}
function area(a:Stage){
  a.box(0,.53,-.34,5.61,2.67,.31,navy,0,'完整长方形')
  for(const i of range(9))a.move(a.box(-2.52+i*.56,2.36,0,.53,2.64,.27,green,1,'十分之一'),1,[-2.52+i*.56,.53])
  segment(a,-2.8,2.24,-1.23,2,gold,'宽为零点九')
  a.label('p',[3.34,.49],0,.62)
  result(a,'S = 0.9p')
}
function pool(a:Stage){
  const g=a.group(0,.47,0,0,'正方形底的水池')
  g.rotation.set(.29,-.45,0)
  g.add(a.box(0,-1.46,0,4.02,.12,4.02,sky))
  for(const i of [-1,1])for(const j of [-1,1]){
    const side=a.drum(i*1.95,0,j*1.95,.041,2.92,cream)
    g.add(side)
    a.animate(1,t=>{side.scale.y=t;side.position.y=-1.46+1.46*t})
  }
  const water=a.box(0,-1.46,0,3.83,.95,3.83,blue)
  g.add(water)
  a.animate(2,t=>{water.scale.y=t;water.position.y=-1.4+.475*t})
  a.label('a',[.67,-1.81,.33],0,.55)
  a.label('h',[3.16,.28,.33],1,.53)
  result(a,'V = a²h / 3')
}
function production(a:Stage){
  for(const i of range(2))for(const j of range(7)){
    const box=a.box((j-3)*.99,1.41-1.14*i,0,.84,.81,.94,i?sky:green,i,'每排 n 件')
    if(i===1&&j>=4)a.move(box,2,[box.position.x,-1.18],.13)
  }
  segment(a,-3.41,3.41,2.16,0,cream,'一排')
  result(a,'2n − 3')
}
function quotient(a:Stage){
  for(const i of range(8)){
    const fruit=a.fruit((i-3.5)*.97,1.64,i<5?0:1,i<5?green:red)
    a.move(a.size(fruit,.79),2,[(Math.floor(i/2)-1.5)*1.91+(i%2-.5)*.72,-.42],.19)
  }
  for(const j of range(4))a.drum((j-1.5)*1.91,-.91,0,.82,.19,cream,2,'每盘')
  result(a,'(x + 3) / 4')
}
function squares(a:Stage,differenceFirst:boolean){
  for(const i of range(25)){
    const x=i%5,y=Math.floor(i/5)
    const keep=differenceFirst?x<3&&y<3:x<3||y<3
    const tile=a.box((x-2)*.81,1.87-y*.81,0,.78,.78,.42,keep?green:gold,0,keep?'留下':'移开')
    if(!keep){
      a.animate(1,t=>tile.position.z=t*1.61)
      a.animate(2,t=>tile.scale.setScalar(1-t))
    }
  }
  a.label('a',[-2.59,.23],0,.59)
  a.label('b',[2.51,-.94],1,.59)
  result(a,differenceFirst?'(a − b)² = (5 − 2)² = 9':'a² − b² = 25 − 4 = 21')
}
function cube(a:Stage){
  const g=a.group(0,.31,0,0,'边长 m')
  g.rotation.set(.41,-.63,0)
  for(const i of range(27)){
    const x=i%3-1,y=Math.floor(i/3)%3-1,z=Math.floor(i/9)-1
    const block=a.box(x*.94,y*.94,z*.94,.89,.89,.89,i>=25?gold:sky)
    g.add(block)
    if(i>=25)a.move(block,2,[x*1.26+3.47,1.09,0],.57)
    a.animate(1,t=>block.scale.setScalar(y===-1?1:t))
  }
  result(a,'m³ − 2 = 27 − 2 = 25')
}
function shopping(a:Stage){
  for(const i of range(2)){
    const g=a.book(-3.34+i*1.61,.21,0,blue,0,'每本 a 元')
    g.rotation.x=.49
    a.label('a',[g.position.x,1.31],0,.51)
    a.move(g,0,[g.position.x,-.21])
  }
  for(const j of range(3)){
    const x=.39+1.37*j
    a.move(a.fruit(x,1.91,1),1,[x,-.24],.14)
    a.label('b',[x,1.31],1,.51)
  }
  a.path([[-4.06,-.96],[-4.06,-1.39],[4.06,-1.39],[4.06,-.96]],gold,2,.061,'合计')
  result(a,'2a + 3b')
}
function savings(a:Stage){
  for(const i of range(3)){
    const x=(i-1)*2.43
    for(const j of range(6))a.drum(x,-.93+j*.29,0,.83,.24,sky,i,'本金 a')
    const coin=a.drum(x,1.98,0,.83,.21,gold,i,'每年单利 ar')
    a.move(coin,i,[x,.81])
    a.label('ar',[x,1.59],i,.46)
  }
  result(a,'3 × ar = 3ar')
}
function race(a:Stage,n:number){
  for(const [i,v] of [n,n+10].entries()){
    const y=1.34-i*1.62
    a.rod([-3.94,y-.51,0],[3.94,y-.51,0],.057,cream,i,'同一段路')
    const car=a.size(a.cart(-3.32,y,i?gold:blue,i,'每小时 '+v+' 千米'),.67)
    a.animate(i,t=>car.position.x=-3.32+6.64*t)
    a.label('120 / '+v+' h',[0,y+.34],i,.43)
  }
  segment(a,-3.41,-3.41+6.82*10/(n+10),-1.38,2,green,'节省的时间占原时长的比例')
  result(a,'120/v − 120/(v+10) ≈ '+Number((120/n-120/(n+10)).toFixed(2))+' h')
}
function digit(a:Stage){
  for(const [i,n] of [2,4].entries()){
    for(const j of range(n)){
      const x=i?1.47+j*.57:-2.94+j*.92
      for(const h of range(i?1:10))a.move(a.box(x,1.98,0,.46,.21,.41,i?gold:sky,i,i?'一个一':'一列十个一'),i,[x,-.67+h*.29])
    }
    a.label(i?'b = 4':'a = 2',[i?2.32:-2.48,-1.43],i,.51)
  }
  a.path([[-1.29,1.24],[-1.29,.11],[.92,.11],[.92,1.24]],green,2,.067,'十位和个位')
  result(a,'10a + b = 24')
}
function symbol(a:Stage){
  const x=axis(a,0,6,-.17)
  const bead=a.ball(x(1),-.17,.11,.24,gold,0,'字母 x 的值')
  a.label('1',[x(1),.69],0,.56)
  a.move(bead,1,[x(4),-.17],1.29)
  a.label('x',[x(4),.69],1,.56)
  segment(a,x(4),x(6),1.22,2,sky,'加二')
  result(a,'x = 4    ⇒    x + 2 = 6')
}
const first:Entry[]=[
  adjust('采摘机的工作量与工作时间',['工作分钟数',1,6,4],['效率','时间','工作量'],n=>({
    steps:['采摘机每分钟摘两个苹果。','连续工作'+n+'分钟，每分钟的数量相同。','用字母表示时间，工作量等于效率乘时间。这里共摘了'+n*2+'个苹果。'],
    demo:a=>orchard(a,n)
  })),
  ['把平均速度写成分式','总长 三天铺设的管道总长用字母表示。','均分 把总长平均分成三段。','日均 每段是总长的三分之一。代数式中的除法常写成分数形式。',rate],
  ['总量除以效率求时间','面积 把要扫描的果园面积看成总量。','分区 每分钟扫描面积相同，依次扫过四个区域。','时间 总面积除以每分钟扫描的面积就是时间，效率必须大于零。',duration],
  ['数字和字母相乘的简写','一袋 每袋装同样多的球，用一个字母表示球数。','两袋 相同的字母表示相同的数量。','三袋 数字写在字母前，省略乘号。三个相同的加数就写成三倍。',notation],
  ['九折商品怎样列代数式','原价 把苹果的原价平均分成十份。','省下 九折表示节省其中一份。','售价 付九份，售价是原价乘零点九。',discount],
  ['同一个代数式可以表示不同的量','高度 这里字母表示长方形的高，整幅图宽一个单位。','宽度 取其中九列，宽是零点九。','面积 宽乘高得到面积。同一个式子也能表示九折售价，单位由情境决定。',area],
  ['正方形底水池中的水量','底面 底面是正方形，面积是边长的平方。','容积 底面积乘高得到整个水池的容积。','水量 水深是池高的三分之一，水的体积也是容积的三分之一。',pool],
  ['比一个数的两倍少三','一倍 第一排有若干件产品，用字母表示件数。','两倍 再排一行同样多的产品。','少三 把第二排末尾三件往下移，留下的是原来一排数量的两倍减三。',production],
  ['和除以四与加上四分之一','起初 绿色苹果的个数用一个字母表示。','增加 又拿来三个红苹果。','平分 全部苹果平分到四个盘子。要先求和，分数线应盖住整个和。',quotient],
  ['两个数的平方差','大正方形 边长五的正方形有二十五格。','小正方形 右下角边长二的部分有四格。','作差 两个数分别平方再相减，剩二十一格。',a=>squares(a,false)],
  ['两个数的差的平方','原边长 大正方形边长是五。','先相减 把横向和纵向的边长都减少二。','再平方 剩下边长三的小正方形，面积是九。注意这与平方差不同。',a=>squares(a,true)],
  ['一个数的立方与二的差','底层 每边三个小方块，一层有九个。','立方 三层叠起来共二十七个。','减二 先算立方再拿走两个，余二十五个。',cube],
  ['两种商品的总价','书 两本同价的书，总价是单价的两倍。','苹果 三个同价的苹果，用另一个字母表示单价。','合计 两个小计相加，单价可能不同，要分别保留两个字母。',shopping],
  ['按单利计算三年的利息','第一年 假设本金不变，利息按本金乘年利率计算。','第二年 蓝色本金不变，第二年获得的金色利息和第一年一样多。','第三年 三年的单利合计是每年利息的三倍。利息和本金要分开。',savings],
  adjust('固定路程提速后节省的时间',['原速度（千米每时）',30,70,40],['原计划','提速','时间差'],n=>({
    steps:['全程一百二十千米，原速度为每小时'+n+'千米，时间用路程除以速度。','提速后为每小时'+(n+10)+'千米。新的速度整体作分母。','原来用时减去现在用时，节省约'+Number((120/n-120/(n+10)).toFixed(2))+'小时。'],
    demo:a=>race(a,n)
  })),
  ['怎样表示一个两位数','十位 左边每列有十个一，两列表示二十。','个位 右边四个单独的方块表示四个一。','组成 十位数字乘十，再加个位数字。两个字母并排写表示相乘，不能表示拼成的两位数。',digit],
  ['阅读 · 字母和具体数字的区别','常数 数字一在数轴上对应固定的点。','变量 字母可以取不同的数，这次取四。','代入 在字母上加二，现在的值是六。换一个数，式子仍然适用。',symbol],
]

function sum(a:Stage,n:number){
  for(const [i,value] of [n,2].entries())for(const j of range(i?3:2)){
    const x=(i?1.29:-3.43)+j*1.07
    for(const k of range(Math.abs(value))){
      const token=chip(a,x,-1.21+.66*k,value,i)
      if(n<0){
        const index=i?j*2+k:j*(-n)+k
        if(index<Math.min(-2*n,6)){
          a.move(token,2,[(index-2.5)*.81,.24])
          a.animate(2,t=>token.scale.setScalar(1-t))
        }
      }
    }
    if(value===0)a.ring(x,-1,0,.29,sky,0,'零')
  }
  segment(a,-3.91,3.93,2.16,2,cream,'合计')
  result(a,'2 × ('+signed(n)+') + 3 × 2 = '+signed(2*n+6))
}
function negativeSub(a:Stage){
  a.label('a = −3',[-2.76,1.91],0,.59)
  for(const j of range(3))chip(a,-3.49+.76*j,.69,-1,0)
  for(const i of range(9)){
    const tile=a.box(-2.73,.69,.41,.71,.71,.46,i<2?gold:sky,1,'平方中的一个单位')
    a.move(tile,1,[.71+i%3*.81,1.36-Math.floor(i/3)*.83])
    if(i<2)a.animate(2,t=>tile.scale.setScalar(1-t))
  }
  result(a,'a² − 2 = (−3)² − 2 = 7')
}
function fractional(a:Stage){
  for(const i of range(4)){
    const x=(i-1.5)*1.57
    a.box(x,.21,-.36,1.51,2.63,.39,navy,0,'四等份')
    if(i<3)a.move(a.box(x,1.88,.17,1.46,2.53,.31,sky,1,'取四分之三'),1,[x,.21])
    for(const j of range(2))a.ball(x,.81-j*1.21,.57,.29,i<3?gold:cream,2,'一粒')
  }
  result(a,'x = 3/4     8x = 6')
}
function limits(a:Stage){
  const x=axis(a,-2,2,-.81)
  for(const i of [0,1,2]){
    const point=[-2,2,0][i]
    if(i<2){
      a.move(a.ball(x(point),-.81,.13,.177,i?green:sky,i,'分母'),i,[x(point),1.28])
      a.label(i?'3':'−3',[x(point),1.96],i,.61)
    }else for(const d of [-1,1])a.rod([-.41,.69-.41*d,0],[.41,.69+.41*d,0],.068,red,2,'零不能作除数')
  }
  result(a,'6 / x    (x ≠ 0)')
}
function oval(a:Stage,n:number){
  const x=n/25
  for(const d of [-1,1]){
    segment(a,-x,x,.31+1.2*d,0,sky,'直道长 '+n+' 米')
    const curve=a.solid(new a.T.TorusGeometry(1.2,.086,10,48,pi),gold,[x*d,.31,0],1,'弯道直径三十米')
    curve.rotation.z=-d*pi/2
  }
  const runner=a.ball(-x,1.51,.17,.18,red,2,'沿内圈跑一周')
  a.animate(2,t=>{
    const u=(t*4)%1
    if(t<.25)runner.position.set(-x+2*x*u,1.51,.17)
    else if(t<.5)runner.position.set(x+1.2*Math.sin(pi*u),.31+1.2*Math.cos(pi*u),.17)
    else if(t<.75)runner.position.set(x-2*x*u,-.89,.17)
    else runner.position.set(-x-1.2*Math.sin(pi*u),.31-1.2*Math.cos(pi*u),.17)
    if(t===1)runner.position.set(-x,1.51,.17)
  })
  result(a,'2 × '+n+' + 30π ≈ '+(n*2+94.2)+' m')
}
function ruler(a:Stage){
  const triangle=new a.T.Shape()
  triangle.moveTo(-3,-1.35);triangle.lineTo(3,-1.35);triangle.lineTo(-3,2.65);triangle.closePath()
  const hole=new a.T.Path()
  hole.absarc(-1.71,-.18,.51,0,2*pi,true)
  triangle.holes.push(hole)
  const board=a.solid(new a.T.ExtrudeGeometry(triangle,{depth:.23,bevelEnabled:false}),gold,[0,0,0],0,'直角三角尺')
  const disk=a.drum(-1.71,-.18,.11,.507,.21,blue,0,'半径一厘米')
  disk.rotation.x=pi/2
  a.move(disk,1,[2.27,1.12],.63)
  a.label('8',[-3.42,.61],0,.51);a.label('12',[0,-1.62],0,.51)
  a.animate(2,t=>board.rotation.x=.24*Math.sin(pi*t))
  result(a,'12 × 8 ÷ 2 − 3.14 × 1² = 44.86 cm²')
}
function sticks(a:Stage,n:number){
  const w=Math.min(2.97,14.56/(n+1)),h=w*Math.sqrt(3)/2
  const point=(j:number)=>[(j-(n+1)/2)*w*.5,.31+(j%2-.5)*h,0]
  for(const i of range(n+1)){
    const s=i<2?0:i===2?1:2
    a.rod(point(i),point(i+1),.071,i===1?red:wood,s,i===1?'共用边':'斜边')
    if(i<n)a.rod(point(i),point(i+2),.071,i?gold:wood,i===0?0:i===1?1:2,'底边')
  }
  for(const i of range(n+2))a.ball(...point(i) as [number,number,number],.119,cream,i<3?0:i===3?1:2,'端点')
  result(a,'3 + 2(n − 1) = 2n + 1 = '+(2*n+1))
}
function border(a:Stage,n:number){
  const w=3.81/(n+1)
  for(const i of range(n+1))for(const j of range(n+1)){
    const x=(i-n*.5)*w,y=.34+(j-n*.5)*w
    const s=i===n?2:j===n?1:0
    a.move(a.box(x+(s===2?1.76:0),y+(s===1?.82:0),0,w*.93,w*.93,.41,[blue,gold,green][s],s,s?'新添':'原有'),s,[x,y])
  }
  result(a,'(n + 1)² − n² = 2n + 1 = '+(2*n+1))
}
function letters(a:Stage,steps:number){
  const pt=(i:number,r:number)=>[r*Math.sin(i*pi/13),.34+r*Math.cos(i*pi/13),.17]
  a.ring(0,.34,0,1.85,sky,0,'循环字母表')
  for(const i of range(26))a.label(String.fromCharCode(65+i),pt(i,2.17),0,.29)
  const marker=a.ball(...pt(24,1.84) as [number,number,number],.158,gold,0,'起点 Y')
  a.animate(1,t=>marker.position.fromArray(pt(24+steps*t,1.84)))
  const answer=String.fromCharCode(65+(24+steps)%26)
  a.label(answer,[0,.34],2,.84)
  a.rod([0,.34,0],pt(24+steps,1.61),.036,gold,2,'移动后的字母')
  result(a,'Y + '+steps+' → '+answer)
}
export const algebraSix:[string,Entry[]][]=[
  ['第八章',[...first,
    adjust('两个字母代入一次式',['第一个数',-4,4,-2],['两份','三份','合并'],n=>({
      steps:['第一个数取'+(n<0?'负'+Math.abs(n):n)+'，取两份。','第二个数是二，三份合起来是六。','合并两部分，代数式的值为'+(2*n+6<0?'负二':2*n+6)+'。'],
      demo:a=>sum(a,n)
    })),
    ['负数代入平方项为什么要加括号','给值 用负三替换字母。','平方 把负三整个放进括号再平方，得到九个单位。','减法 去掉两个黄色单位，剩下七个。',negativeSub],
    ['分数代入后先约分','给值 字母取四分之三，前面要乘八。','拆分 把八分成四份，取其中三份。','求值 每份两粒，取三份得六。也可以先把八和分母四约分。',fractional],
    ['求值前先看字母的取值限制','负值 六除以负二，得到负三。','正值 六除以二，得到正三。','限制 如果分母取零，除法没有意义。代入前要检查分母。',limits],
    adjust('两直道两弯道的跑道周长',['直道长（米）',35,65,50],['直道','弯道','求周长'],n=>({
      steps:['两条直道各长'+n+'米，先算两倍。','两个半圆合成直径三十米的整圆。','圆周率取三点一四，周长约为'+(n*2+94.2)+'米。'],
      demo:a=>oval(a,n)
    })),
    ['带圆孔的三角尺面积','外框 直角边长十二厘米和八厘米，外框面积是四十八平方厘米。','挖孔 圆孔半径一厘米，把蓝色圆片取出。','作差 圆周率取三点一四，剩下约四十四点八六平方厘米。',ruler],
    adjust('活动 · 共享一条边的三角形',['三角形个数',3,8,5],['第一块','共用边','推到一般'],n=>({
      steps:['第一块三角形用三根小棒。','第二块和前面共用一条斜边，只需增加两根。','每添一块都增加两根。'+n+'个三角形需要'+(2*n+1)+'根。'],
      demo:a=>sticks(a,n)
    })),
    adjust('活动 · 大正方形比前一个多几格',['原边长',2,7,4],['原方阵','添一行','添一列'],n=>({
      steps:['原正方形每边有'+n+'格。','先在上方添一行，共添'+n+'格。','右侧一列连同角上一格要加'+(n+1)+'格。两次总共增加'+(2*n+1)+'格。'],
      demo:a=>border(a,n)
    })),
    adjust('活动 · 用字母转盘表示循环移动',['前进格数',1,8,3],['定位','前进','回绕'],n=>({
      steps:['把二十六个英文字母排成一圈。起点是第二十五个字母。','沿顺时针走'+n+'格，遇到最后一个字母后就接回第一个。','落到第'+((24+n)%26+1)+'个字母。编号超过二十六时减去二十六。'],
      demo:a=>letters(a,n)
    })),
  ]],
]
