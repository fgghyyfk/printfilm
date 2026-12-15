import {jump} from './borrowLab.ts'
import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {cream,gold,sky,red,green,violet,navy,wood,range,pi} from './stage.ts'
import {face} from './pepZoo.ts'
import {plate} from './planeLab.ts'

function wheel(base:number,delta:number,size:number):Entry{
  const op=delta>0?'加':'减',step=2*pi/size
  return adjust('转盘找外圈 · 里面的数'+op+Math.abs(delta),['圈内的数',base,base+size-1,base+size-2],['选数','转动','填外圈'],n=>({
    steps:['从'+base+'开始，沿顺时针方向找到'+n+'。','转动指针，指到'+n+'，看中心要'+op+Math.abs(delta)+'。',n+op+Math.abs(delta)+'等于'+(n+delta)+'，填在正对着它的外圈。'],
    demo:a=>{
      const dial=a.drum(0,.33,-.38,1.72,.27,navy,0,'中心规定每次的算法')
      dial.rotation.x=pi/2
      a.label((delta>0?'+':'−')+Math.abs(delta),[0,.33,.13],0,.57)
      for(const i of range(size)){
        const sin=Math.sin(i*step),cos=Math.cos(i*step),yes=n===base+i
        const p=a.drum(1.33*sin,.33+1.33*cos,0,.337,.15,yes?gold:sky,0,'圈内 '+(base+i))
        p.rotation.x=pi/2
        a.label(String(base+i),[1.33*sin,.33+1.33*cos,.12],0,.37,'#132d39')
        const x=2.11*sin,y=.33+2.11*cos
        a.ring(x,y,0,.344,yes?gold:cream,0,'外圈位置',.022)
        if(yes) {
          const out=a.drum(x,y,-.15,.311,.1,green,2,'外圈 '+(n+delta))
          out.rotation.x=pi/2
          a.label(String(n+delta),[x,y,.09],2,.374,'#142e3b')
        }
      }
      const arrow=a.group(0,.33,.28,1,'指向 '+n)
      arrow.add(a.drum(0,.61,0,.048,.53,red),a.solid(new a.T.ConeGeometry(.127,.243,14),red,[0,.91,0],0))
      a.animate(1,t=>arrow.rotation.z=-step*((n-base+1)*t-1))
      for(const i of range(Math.max(n,n+delta))){
        const x=2.91+i%5*.331,y=1.68-Math.floor(i/5)*.368
        const changes=i>=Math.min(n,n+delta)
        const b=a.ball(x,y,.05,.134,changes?delta>0?green:red:sky,changes&&delta>0?1:0,changes?delta>0?'添进':'移走':'原有并保留')
        if(changes){
          const j=i-Math.min(n,n+delta),u=2.91+j%5*.331,v=-.78-Math.floor(j/5)*.368
          if(delta>0)b.position.set(u,v,.05)
          a.move(b,1,delta>0?[x,y,.05]:[u,v,.05])
        }
      }
      a.label(n+(delta>0?' + ':' − ')+Math.abs(delta)+' = '+(n+delta),[3.62,-1.81,.2],2,.427)
    }
  }))
}
function slide(nums:number[],k:number):Entry{
  return adjust('移动减数 · 每格都减'+k,['停在第几格',1,10,6],['移动','拿走','数余下'],i=>{
    const n=nums[i-1]
    return {steps:['沿这排数移到第'+i+'格，读出'+n+'。','从这'+n+'颗珠子里向下拨走'+k+'颗。','还剩'+(n-k)+'颗，往回拖还可以核对原来的数。'],demo:a=>{
      for(const [j,num] of nums.entries()){
        const x=(j-4.5)*.864
        a.box(x,2,0,.832,.65,.22,navy,0,'第'+(j+1)+'格是'+num)
        a.label(String(num),[x,2,.15],0,.41)
      }
      const marker=a.ring(-3.888,2,.22,.4,gold,0,'选中的被减数',.048)
      a.animate(0,t=>marker.position.x=(-4.5+(i-1)*t)*.864)
      for(const j of range(n)){
        const x=(j%10-4.5)*.81
        const bead=a.ball(x,j<10?.94:.19,0,.254,j<k?red:sky,0,j<k?'拨走':'留下')
        if(j<k)a.move(bead,1,[x,-1.17,.2])
        else a.move(bead,2,[(j-k-(n-k-1)/2)*.777,.61,.22])
      }
      result(a,n+' − '+k+' = '+(n-k))
    }}
  })
}
function flower(a:Stage,x:number,y:number,v:number,ok:boolean){
  const bloom=a.group(x,y,0,0,(ok?'配对成功':'再算一次')+' · '+v)
  for(const i of [-1,0,1]){
    const petal=a.ball(i*.225,.072,0,.223,i?0xff939b:0xffced5)
    petal.scale.y=1.76
    petal.rotation.z=-i*.48
    bloom.add(petal)
  }
  bloom.add(a.ball(0,-.17,.107,.243,gold))
  a.label(String(v),[x,y,.33],0,.42,'#192e43')
}
function lotus(pairs:number[][],choices:number[],title:string):Entry{
  return adjust('荷花连线 · '+title,['第几道',1,pairs.length,3],['选算式','配对','检验'],n=>{
    const [u,v]=pairs[n-1],ans=u-v
    return {steps:['第'+n+'道是'+u+'减'+v+'，先点一朵花试试。','十减'+v+'得'+(10-v)+'，再加'+(u-10)+'得'+ans+'。',v+'加'+ans+'等于'+u+'，连到写着'+ans+'的花。'],demo:a=>{
      const dx=7.65/(choices.length-1)
      choices.forEach((value,i)=>flower(a,-3.825+i*dx,-.94,value,value===ans))
      a.label(u+' − '+v,[0,2.22,0],0,.55)
      for(const i of range(u)){
        const x=(i%10-4.5)*.74
        const seed=a.ball(x,i<10?1.56:.97,0,.213,i<v?sky:gold,0,i<v?'减去':'余下')
        a.move(seed,1,i<v?[-3.4+i*.36,1.17,.27]:[.47+(i-v)*.416,1.17,.27])
      }
      const x=-3.825+choices.indexOf(ans)*dx
      const thread=a.rod([1.52,.88,0],[x,-.53,0],.036,green,2,'得数 '+ans)
      a.animate(2,t=>{thread.scale.y=t;thread.position.set(1.52+(x-1.52)*t/2,.88-1.41*t/2,0)})
      result(a,v+' + '+ans+' = '+u)
    }}
  })
}
function same(a:Stage,n:number){
  const pairs=[[14,8],[15,8],[17,9],[13,6],[12,6],[15,7],[14,7],[13,8],[11,6],[16,9],[14,6],[13,7]]
  const count=pairs.filter(([u,v])=>u-v===n).length
  let j=0
  pairs.forEach(([u,v],i)=>{
    const ok=u-v===n,x=(i%4-1.5)*2.21,y=2.13-Math.floor(i/4)*.92
    const key=a.group(x,y,0,0,(ok?'同一个差':'差不同')+' · '+(u-v))
    for(const b of range(u)){
      const ball=a.ball((b%9-4)*.21,b<9?.137:-.144,0,.093,b<v?red:gold)
      key.add(ball)
      if(b<v)a.animate(1,t=>ball.scale.setScalar(1-.92*t))
    }
    a.label(u+'−'+v,[x,y-.391,.15],0,.291)
    if(ok)a.move(key,2,[(j++-(count-1)/2)*2.14,-1.13,.17],.16)
  })
  result(a,'差是 '+n+' 的共有 '+j+' 道')
}
function decrease(n:number,start=n<13?9:8):Entry{
  const k=n-start
  return [n+'连续减三个相邻的数 · '+(start===9&&n===13?'从减四开始':'看差怎样变'),'先对齐 每行都有'+n+'颗珠子，第一行要拿走'+k+'颗。','逐行多拿一颗 第二行拿走'+(k+1)+'颗，第三行拿走'+(k+2)+'颗。','比余下 从上往下，分别剩'+(start===9?'九颗、八颗、七颗':'八颗、七颗、六颗')+'，每多减一，差就少一。',a=>{
    for(const j of range(3)){
      const y=1.61-j*1.24
      for(const i of range(n)){
        const x=(i-(n-1)/2)*.44,keep=i<start-j
        const b=a.ball(x,y,0,.191,keep?gold:sky,0,keep?'余下':'拿走')
        if(!keep)a.move(b,1,[x+.29,y-.53,.23])
      }
      a.ring(((start-j-1)-(n-1)/2)*.44,y,.126,.246,green,2,'最后一颗',.037)
      a.label(String(start-j),[3.92,y],2,.48)
    }
    result(a,'每多减 1，差就少 1')
  }]
}
export const borrowPictures:Entry[]=[
  wheel(2,9,8),wheel(11,-9,8),wheel(10,-8,8),wheel(11,-7,6),wheel(11,-6,5),
  slide([10,14,13,17,19,12,15,18,16,11],9),slide([10,13,16,9,11,17,12,14,18,15],7),
  lotus([[13,9],[15,9],[16,9],[11,9],[18,9],[12,9]],[3,4,6,2,9,7],'都是减九'),
  lotus([[13,7],[17,8],[12,8],[11,6],[14,7]],[4,6,9,5,7],'看清不同的减数'),
  adjust('给相同的差排队 · 有几种写法',['要找的差',5,8,7],['找目标','遮减数','排队'],n=>({
    steps:['在十二组珠子里找差是'+n+'的算式，红珠表示要拿走的数。','把红珠缩小，只比较每组里留下的金珠。','差是'+n+'的有'+[2,3,4,3][n-5]+'道，不要漏掉减数不同的算式。'],demo:a=>same(a,n)
  })),
  decrease(11),decrease(12),decrease(13),decrease(14),decrease(15),
]

function baskets(a:Stage,n:number){
  for(const i of range(14)){
    const x=(i%7-3)*1.14,y=i<7?1.33:-.64
    const g=a.group(x,y,0,0,i<n?'编好了':'还要编')
    g.add(a.drum(0,-.32,0,.321,.073,wood))
    for(const j of range(9))g.add(a.drum(.298*Math.cos(j*2*pi/9),0,.298*Math.sin(j*2*pi/9),.026,.65,cream))
    for(const j of range(6)){
      const strip=a.ring(0,j*.093-.245,0,.31,j%2?wood:gold,0,'竹条',.046)
      strip.rotation.x=pi/2
      g.add(strip)
      if(i>=n)a.animate(2,t=>strip.scale.setScalar(Math.min(1,Math.max(0,t*6-j))))
    }
    g.rotation.x=.44
    if(i>=n)a.ring(x,y,.64,.541,green,1,'待完成')
  }
  result(a,'14 − '+n+' = '+(14-n)+' 个')
}
function hidden(a:Stage,kind:string,total:number,out:number){
  const cylinder=kind==='羽毛球',basket=kind==='菠萝'
  const x=kind==='小鹿'?-2.37:2.37
  const bin=a.group(x,.37,.35,0,cylinder?'球筒':basket?'果篮':'包装盒')
  if(cylinder){
    bin.add(a.drum(0,0,0,.86,2.64,gold))
    for(const d of [-1,1])bin.add(a.drum(0,d*1.31,0,.91,.14,cream))
    bin.rotation.z=-.53
  }else if(basket){
    for(const j of range(8)){
      const r=a.ring(0,-.86+j*.192,0,1.29+j*.043,j%2?gold:wood,0,'藤条',.105)
      r.rotation.x=pi/2
      bin.add(r)
    }
    bin.rotation.x=.31
  }else{
    bin.add(a.box(0,0,0,2.78,1.94,1.16,kind==='小鹿'?wood:sky),a.box(0,.96,0,2.93,.186,1.27,cream))
    bin.rotation.set(.21,-.28,0)
  }
  a.animate(2,t=>{bin.scale.setScalar(1-.67*t);bin.position.y=.37+1.7*t})
  for(const i of range(total)){
    const inside=i>=out,j=inside?i-out:i,cols=inside?3:2
    const u=(inside?x:-x)+(j%cols-(cols-1)*.5)*1.04,v=1.33-Math.floor(j/cols)*1.13
    const obj=a.group(inside?x:u,inside?.37:v,0,inside?2:0,(inside?'里面':'外面')+'的'+kind)
    if(cylinder){
      obj.add(a.ball(0,-.25,0,.145,cream),a.drum(0,-.143,0,.15,.092,red))
      for(const d of [-1,0,1])obj.add(a.rod([d*.09,-.11,0],[d*.293,.37,0],.069,cream))
      obj.rotation.z=.56
    }else if(basket){
      const body=a.ball(0,-.083,0,.343,gold)
      body.scale.y=1.18
      obj.add(body)
      for(const d of [-1,0,1])obj.add(a.rod([0,.21,0],[d*.21,.489,0],.057,green))
      for(const d of [-1,1])obj.add(a.rod([-.23,d*.137-.071,.26],[.23,d*.137+.016,.26],.02,wood))
    }else if(kind==='小鹿'){
      obj.add(a.ball(0,.063,0,.247,wood),a.ball(0,-.19,0,.213,wood),a.ball(0,.02,.24,.085,cream))
      for(const d of [-1,1]){
        obj.add(a.rod([d*.094,.241,0],[d*.177,.447,0],.037,gold),a.ball(d*.219,.18,0,.093,wood),a.ball(d*.107,.126,.221,.035,navy))
        obj.add(a.drum(.13*d,-.371,0,.054,.165,wood))
      }
    }else obj.add(a.rod([-.14,-.36,0],[.14,.36,0],.105,[sky,green,red,gold][i%4]))
    if(inside)a.move(obj,2,[u,v,.41],.22)
    else a.ring(u,v,.51,.534,gold,1,'已知的一部分',.022)
  }
  a.label('共 '+total,[0,2.16],0,.53)
  result(a,total+' − '+out+' = '+(total-out))
}
function dolphins(a:Stage,n:number){
  a.box(0,-.937,-.86,8.63,1.67,.26,0x24648d,0,'水下')
  for(const i of range(12)){
    const leaps=i<n,j=leaps?i:i-n
    const x=(j-((leaps?n:12-n)-1)*.5)*1.17
    const g=a.group(x,-.84,leaps?.68:0,0,leaps?'跃起的海豚':'水下的海豚')
    const body=a.ball(0,0,0,.226,sky)
    body.scale.x=1.83
    g.add(body,a.ball(.37,-.04,0,.111,sky),a.ball(.207,.054,.161,.048,navy))
    g.add(a.solid(new a.T.ConeGeometry(.103,.287,4),sky,[-.083,.248,0],0))
    for(const d of [-1,1])g.add(a.rod([-.32,0,0],[-.54,d*.156,0],.063,sky))
    if(leaps){
      a.animate(0,t=>{g.position.y=-.84+t*(1.79+.44*(j%2))+.67*Math.sin(pi*t);g.rotation.z=.81-1.09*t})
      a.ring(x,.95+.44*(j%2),.93,.544,gold,1,'计入跃起数量',.028)
    }else a.move(g,2,[x,-.42,.47])
  }
  result(a,'12 − '+n+' = '+(12-n)+' 只')
}
function cube(a:Stage){
  const cage=a.group(-2.42,.56,0,0,'正方体有六个面')
  for(const i of range(15)){
    const x=(i%5-2)*.958+1.94,y=1.73-Math.floor(i/5)*1.04
    const g=a.group(x,y,0,0,i<6?'用掉的正方形':'余下的正方形')
    for(const d of [-1,1])g.add(a.box(d*.37,0,0,.093,.83,.09,sky),a.box(0,d*.37,0,.72,.093,.09,sky))
    if(i<6){
      cage.add(g)
      const target=new a.T.Vector3().setComponent(i%3,i<3?.37:-.37)
      a.animate(1,t=>{
        g.position.set(x+2.42,y-.56,0).lerp(target,t)
        g.rotation.set(i%3===1?pi/2*t:0,i%3===0?pi/2*t:0,0)
      })
    }else a.box(x,y,-.16,.68,.68,.08,green,2,'没有用到')
  }
  a.animate(1,t=>{cage.rotation.set(.51*t,.71*t,0);cage.scale.setScalar(1+t*1.36)})
  for(const i of range(5)){
    const tri=plate(a,[[-.34,-.28],[.34,-.28],[0,.32]],gold,'三角形不参加计算')
    tri.position.set(-3.93+.77*i,-1.38,0)
  }
  result(a,'15 − 6 = 9 个正方形')
}
const dishes=['萝卜','骨头','竹笋','桃子','青菜','竹子','香蕉']
function meal(a:Stage,i:number,s:number){
  const g=a.group(0,0,0,s,dishes[i])
  if(i===0||i===2){
    const cone=a.solid(new a.T.ConeGeometry(.263,.86,16),i?green:0xff9555,[0,0,0],0)
    cone.rotation.z=i?-.16:pi
    g.add(cone)
    if(!i)g.add(a.ball(0,.496,0,.136,green))
    else for(const j of [0,1])g.add(a.drum(0,-.233+j*.211,0,.221-j*.061,.053,gold))
  }else if(i===1){
    g.add(a.rod([-.33,-.22,0],[.33,.22,0],.082,cream))
    for(const d of [-1,1])for(const j of [-1,1])g.add(a.ball(.33*d,.22*d+j*.094,0,.115,cream))
  }else if(i===3){
    for(const d of [-1,1])g.add(a.ball(.105*d,0,0,.268,0xff9993))
    g.add(a.ball(0,.284,0,.134,green))
  }else if(i===4){
    for(const d of [-1,0,1]){
      const leaf=a.ball(.161*d,0,0,.195,d?green:cream)
      leaf.scale.y=1.96
      leaf.rotation.z=-d*.33
      g.add(leaf)
    }
  }else if(i===5){
    for(const j of [-1,0,1])g.add(a.drum(0,.32*j,0,.077,.303,green),a.rod([0,.32*j,0],[.233,.32*j+.14,0],.044,green))
  }else{
    const arc=a.solid(new a.T.TorusGeometry(.428,.13,10,30,2.471),gold,[0,.164,0],0)
    arc.rotation.z=3.48
    g.add(arc)
  }
  return g
}
function pickMeal(kind:string,animal:string,answer:number,why:string):Entry{
  const pairs=[[13,9],[12,6],[11,3],[17,8],[11,7],[17,9],[13,4]]
  const selected=pairs.flatMap(([u,v],i)=>u-v===answer?[i]:[])
  return ['差是'+answer+' · 帮'+animal+'选餐','找编号 '+animal+'的号码是'+answer+'，点选差等于这个数的食物。','算一算 '+why,'送到面前 '+selected.map(i=>dishes[i]).join('和')+'符合要求，按算式选，别凭印象猜。',a=>{
    const guest=a.size(face(a,kind,-3.28,-.71,0),.681)
    guest.userData.note=animal+' · '+answer
    a.label(String(answer),[-2.21,-.73],0,.67)
    pairs.forEach(([u,v],i)=>{
      const x=(i-3)*1.259,j=selected.indexOf(i)
      const food=meal(a,i,0)
      food.position.set(x,1.96,0)
      food.userData.note=(j<0?'再算算':'选对了')+' · '+dishes[i]+' · '+(u-v)
      a.label(u+'−'+v,[x,1.09,.11],0,.337)
      if(j>=0){
        a.ring(x,1.96,.17,.562,gold,1,'差是'+answer,.029)
        a.move(food,2,[-.84+1.42*j,-.66,.16])
      }
    })
    result(a,'差是 '+answer+'，选 '+selected.length+' 样')
  }]
}
export const storySums:Entry[]=[
  adjust('竹篮编到哪了 · 计划和进度',['已经编好',5,9,9],['计划','看进度','补齐'],n=>({
    steps:['十四只篮子都立好了架子。','已编好'+n+'只，点一下空架子，数数还有几只。','再编'+(14-n)+'只就能完成计划，两个数加起来正好十四。'],demo:a=>baskets(a,n)
  })),
  ['看图填问号 · 球筒里还有几个','看整体 筒里筒外一共有十一个羽毛球。','数外面 外面有四个，这四个已经算进总数了。','打开看 十一减四是七，筒里还有七个。',a=>hidden(a,'羽毛球',11,4)],
  ['看图填问号 · 篮里装了几个菠萝','合起来 篮里和篮外有十三个菠萝。','数篮外 外面有四个，求的是没看见的那一部分。','倒出来 十三减四得九，篮里有九个。',a=>hidden(a,'菠萝',13,4)],
  adjust('跃出水面的海豚 · 按位置补条件',['跃起只数',5,7,5],['看全群','数水面上','看水下'],n=>({
    steps:['这群海豚共十二只，留意哪些跃出了水面。','跃起'+n+'只，就从总数里减去'+n+'。','水下有'+(12-n)+'只，再和跃起的合起来核对。'],demo:a=>dolphins(a,n)
  })),
  ['看图填问号 · 玩具盒里的小鹿','读总数 一共有十二只玩具小鹿。','看已知 盒外的五只也在总数里。','求另一部分 盒里有七只，七加五正好是十二。',a=>hidden(a,'小鹿',12,5)],
  ['看图填问号 · 彩色粉笔装盒','看两处 粉笔共十三支，先看盒子外面。','看单位 数出四支，要从总数里减四，不用减盒子数。','核查 剩下九支在盒子里，四加九是十三。',a=>hidden(a,'粉笔',13,4)],
  ['拼框架 · 搭一个正方体用掉什么','辨形 十五个正方形框旁边还有五个三角形，要求剩下几个正方形框。','合拢 用六个正方形框拼正方体，三角形没用上。','只数方框 十五减六得九，还剩九个正方形框。',cube],
  pickMeal('monkey','小猴',9,'十七减八与十三减四的差相同。'),
  pickMeal('dog','小狗',6,'十二里面拿走六，还剩六。'),
  pickMeal('rabbit','小兔',4,'十三减九是四，十一减七也是四。'),
  pickMeal('panda','大熊猫',8,'十一减三是八，十七减九也是八。'),
]

function leaves(a:Stage,kind:number){
  const target=[13,9,8][kind]
  const known=[9,7,4][kind]
  const total=[13,14,12][kind]
  const cut=[6,5,8][kind]
  const rows=[['5 + 8','4 + 9','6 + 7'],['11 − 2','7 + 2','14 − 5'],['15 − 7','4 + 4','12 − 4']][kind]
  for(const j of range(3)){
    const y=1.89-j*1.36
    const hidden=j===1?(kind===1?2:0):(kind===1?0:2)
    rows[j].split(' ').forEach((part,i)=>a.label(part,[-3.04+(i-1)*.63,y,0],i===hidden?j:0,.49))
    for(const i of range(j===2?total:target)){
      const x=-1.49+i*.407
      const extra=j===2&&i>=target
      const split=j===0?[5,9,8][kind]:j===1?target-known:cut
      const bead=a.ball(x,y,0,.177,extra?red:i<split?sky:gold,j,'第'+(i+1)+'颗')
      if(extra)a.move(bead,2,[x,y-.54,0])
    }
    if(j){
      const x=-3.04+(hidden-1)*.63
      const leaf=a.group(x,y,.28,0,'遮住的数是'+(j===1?target-known:kind===1?total:kind===2?total-target:target-cut))
      const blade=a.ball(0,0,0,.38,green)
      blade.scale.set(kind===1&&j===2?1.49:1,.97,.31)
      leaf.add(blade,a.rod([-.33,-.31,.06],[.19,.21,.14],.031,cream))
      a.animate(j,t=>{leaf.position.set(x-1.36*t,y+.34*t,.28);leaf.rotation.z=-t;leaf.scale.setScalar(1-.81*t)})
    }
  }
  result(a,'每道得数都是 '+target)
}
function cabbage(a:Stage,n:number){
  const above=[12,13,14,15,16],below=[3,4,7,8,9]
  const pairs:number[][]=[]
  for(const [i,u] of above.entries())for(const [j,v] of below.entries())if(u-v===n)pairs.push([i,j])
  for(const [row,values] of [above,below].entries())for(const [i,num] of values.entries()){
    const x=(i-2)*1.87,y=row?-1:1.54
    const matches=pairs.filter(pair=>pair[row]===i)
    const veg=meal(a,4,0)
    veg.position.set(x,y,0)
    veg.userData.note=matches.length?'能配对 · '+num:'这次没有搭档 · '+num
    a.size(veg,1.37)
    a.label(String(num),[x,y,.38],0,.453,'#0f3746')
    if(matches.length)a.ring(x,y,.13,.639,gold,1,'可以选',.027)
  }
  pairs.forEach(([i,j])=>{
    const line=a.rod([(i-2)*1.87,.87,0],[(j-2)*1.87,-.33,0],.048,violet,2,above[i]+' 减 '+below[j]+' 等于 '+n)
    a.animate(2,t=>line.scale.y=t)
  })
  result(a,'差是 '+n+'，共有 '+pairs.length+' 对')
}
export const coveredSums:Entry[]=[
  ['移开树叶 · 得数等于五加八','先确定 五加八得十三，这一组三道都要得十三。','缺左边 几加九得十三，十三减九得四。','缺右边 六加几得十三，十三减六得七。',a=>leaves(a,0)],
  ['移开树叶 · 减法里少了开头的数','先确定 十一减二得九，另外两道也要得九。','看加法 七加二得九，第一片叶子下是二。','看减法 拿走五还剩九，原有十四，算九加五就知道。',a=>leaves(a,1)],
  ['移开树叶 · 减法里少了拿走的数','先确定 十五减七得八，三道得数相同。','看加法 四加四得八。','看减法 十二减几得八，十二里拿走四就剩八。',a=>leaves(a,2)],
  adjust('小兔挑白菜 · 找出所有可选的两棵',['两个数的差',4,8,5],['看两排','找搭档','逐对查'],n=>{
    const pairs=[12,13,14,15,16].filter(u=>[3,4,7,8,9].includes(u-n))
    return {steps:['点两棵白菜，要求上排的数减下排的数等于'+n+'。','从上排左边开始逐个减去'+n+'，看看下排有没有对应的数。',pairs.map(u=>u+'减'+(u-n)).join('，')+'，一共能连'+pairs.length+'对。'],demo:a=>cabbage(a,n)}
  }),
]

function park(a:Stage,n:number,truck:boolean){
  const count=truck?12:18
  for(const i of range(count)){
    const x=(i%6-2.5)*1.41
    const car=a.cart(x,2.03-Math.floor(i/6)*.831,i<n?gold:sky,0,i<n?'出租':'留下')
    if(truck){
      car.children[1].position.x=-.55
      car.children[1].scale.x=.52
      car.add(a.box(.41,.69,0,1.01,.86,.79,wood))
    }
    a.size(car,.594)
    if(i<n){
      a.move(car,1,[(i-(n-1)/2)*.956,-1.16,.24],-.22)
      a.animate(1,t=>car.scale.setScalar(.594-.146*t))
    }else a.move(car,2,[((i-n)%6-2.5)*1.41,1.34-Math.floor((i-n)/6)*.986,0])
  }
  result(a,count+' − '+n+' = '+(count-n)+' 辆')
}
function missing(a:Stage,n:number){
  let index=0
  for(const j of range(9))for(const i of range(9-j)){
    const u=10+j,v=9-i,hole=j>=2&&i>=2
    const x=(i-4)*.932,y=2.35-.476*j
    const fill=hole&&index++===n-1
    a.box(x,y,0,.895,.452,.13,hole?navy:sky,0,hole?'空格':'已有的算式')
    if(!hole)a.label(u+'−'+v,[x,y,.14],0,.265,'#14363b')
    if(fill){
      const h=a.box(-3.73,y,.18,.88,.39,.12,gold,1,'这一列减 '+v)
      const w=a.box(x,2.35,.22,.88,.39,.12,green,1,'这一行从 '+u+' 开始')
      a.move(h,1,[x,y,.19])
      a.move(w,1,[x,y,.24])
      a.label(u+'−'+v,[x,y,.34],2,.277,'#182536')
      for(const b of range(u-v))a.ball(1.29+.59*(b%5),-.83+.61*Math.floor(b/5),0,.203,gold,2,'差中的一个一')
      result(a,u+' − '+v+' = '+(u-v))
    }
  }
}
function twoWays(a:Stage,tri:boolean){
  const count=tri?15:14
  for(const i of range(count)){
    const x=(i%4-1.5)*.828+(i<8?-2.12:2.12),y=1.42-(Math.floor(i/4)%2)*1.04
    const obj=tri?plate(a,[[-.335,-.316],[.335,-.316],[0,.352]],i<8?gold:green,i<8?'左边八个':'右边七个'):a.drum(0,0,0,.309,.15,i<8?sky:violet,0,i<8?'左边八个':'右边六个')
    if(!tri)obj.rotation.x=pi/2
    obj.position.set(x,y,0)
    a.actions.push((s,t)=>{
      const down=i<8?s===1?t:s===2?1-t:0:s===2?t:0
      obj.position.y=y-down*1.76
    })
  }
  a.rod([0,-1.54,0],[0,2.13,0],.035,cream,0,'两部分的分界')
  a.label(count+' − 8 = '+(count-8),[-2.08,-2.19],1,.472)
  a.label(count+' − '+(count-8)+' = 8',[2.08,-2.19],2,.472)
}
function walk(start:number,first:number,last:number):Entry{
  const name=(d:number)=>(d<0?'减':'加')+Math.abs(d)
  const mid=start+first,end=mid+last
  return ['沿数线两步走 · '+start+name(first)+name(last),'定位 把球放在'+start+'，先算左边的一步。','第一跳 '+name(first)+'就向'+(first>0?'右':'左')+'走'+Math.abs(first)+'格，落在'+mid+'。','第二跳 从'+mid+'接着'+name(last)+'，最后到'+end+'。',a=>jump(a,start,-first,last)]
}
export const remainingSums:Entry[]=[
  decrease(13,9),
  adjust('看租车表 · 只看卡车这一行',['租出的卡车',5,9,7],['读行','出车','数余下'],n=>({
    steps:['卡车一共十二辆，注意别读到大巴车那一行。','其中'+n+'辆卡车开出停车场。','还剩'+(12-n)+'辆，和租出的合起来正好十二辆。'],demo:a=>park(a,n,true)
  })),
  adjust('看租车表 · 核对轿车的总数',['租出的轿车',6,9,9],['看车型','看出租','验算'],n=>({
    steps:['轿车共十八辆，出租和剩下的两部分合起来才是十八。','出租了'+n+'辆，原来的车位空出来了。','十八减'+n+'得'+(18-n)+'，留下的加上开走的等于十八。'],demo:a=>park(a,n,false)
  })),
  adjust('减法表补空 · 找横竖相交的一格',['空格序号',1,15,7],['逐行数','找行列','相减'],n=>{
    const [u,v]=[12,13,14,15,16].flatMap(row=>range(17-row).map(i=>[row,7-i]))[n-1]
    return {steps:['空格从上到下逐行数，每行从左往右，找第'+n+'格。','同一行开头都是'+u+'，同一列都要减'+v+'。','填入'+u+'减'+v+'，差是'+(u-v)+'。'],demo:a=>missing(a,n)}
  }),
  ['一图列两道减法 · 十四个圆片','分边 十四个圆片分列两边，左边有八个。','移左边 十四减八等于六，右边有六个。','移右边 还原再移走六个，十四减六等于八。',a=>twoWays(a,false)],
  ['一图列两道减法 · 十五个三角形','找总数 左边八个，右边七个，合起来十五个。','看右边 十五减八等于七。','看左边 换一边，十五减七等于八，两道算式说的是同一次分组。',a=>twoWays(a,true)],
  walk(6,4,-9),walk(7,8,-9),walk(18,-5,-9),walk(12,-9,-3),walk(19,-9,-6),
  walk(14,-7,5),walk(12,-6,8),walk(9,5,4),walk(11,4,-8),walk(17,-8,-7),walk(13,-9,9),
  walk(11,-6,5),walk(9,4,-6),walk(8,7,-9),walk(17,-8,-3),walk(5,9,-8),walk(5,4,7),
]
