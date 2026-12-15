import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {frame} from './hundredLab.ts'
import {green,sky,gold,red,wood,cream,navy,blue,violet,range,pi} from './stage.ts'

function trace(a:Stage,points:number[][],stops:number[],note:(i:number)=>string){
  const pen=a.ball(points[0][0],points[0][1],.48,.122,gold,0,'当前位置')
  for(const [i,p] of points.entries()){
    const [x,y]=p
    a.ball(x,y,.04,.039,cream,0,note(i))
    if(i===0)continue
    const [u,v]=points[i-1]
    const step=stops.findIndex(end=>end>=i)
    const edge=a.rod([u,v,.11],[x,y,.11],.033,[sky,gold,green][step],step,note(i))
    a.animate(step,t=>{
      const start=stops[step-1]??0
      const h=Math.max(0,Math.min(1,start+(stops[step]-start)*t-i+1))
      edge.scale.y=h
      edge.position.set(u+(x-u)*h/2,v+(y-v)*h/2,.11)
    })
  }
  a.actions.push((s,t)=>{
    const start=stops[s-1]??0
    const n=start+(stops[s]-start)*t,j=Math.min(points.length-2,Math.floor(n))
    const [x,y]=points[j],[u,v]=points[j+1]
    pen.position.set(x+(u-x)*(n-j),y+(v-y)*(n-j),.48)
  })
}
function duck(a:Stage){
  // 21 到 81 一共 61 个点。按轮廓分段，保留每一段跨过整十的位置。
  const outline=[
    [21,.74,.49],[24,2.13,1.51],[27,2.43,1],[30,2.18,.48],[32,2.09,-.12],
    [34,2.37,-.53],[36,1.37,-.98],[39,1.66,-1.29],[40,1.7,-1.65],
    [42,.67,-1.81],[45,.97,-1.06],[47,-.23,-.71],[49,-.41,-1.16],
    [51,-1.57,-1.55],[53,-2.88,-.88],[55,-2.11,-.76],[57,-2.31,-.39],
    [59,-1.97,.29],[61,-1.03,.56],[63,-.37,1.04],[65,-.96,1.36],
    [68,-2.53,1.39],[69,-2.46,1.76],[71,-1,1.83],[72,-.77,2.22],[74,.27,2.67],
    [76,1.12,2.23],[78,1.12,1.61],[79,.65,1.21],[81,.11,.77],
  ]
  const pts:number[][]=[]
  for(let i=1;i<outline.length;i++){
    const [n,x,y]=outline[i-1],[end,u,v]=outline[i]
    for(let j=n;j<end;j++)pts.push([x+(u-x)*(j-n)/(end-n),y+(v-y)*(j-n)/(end-n)])
  }
  pts.push(outline.at(-1)!.slice(1))
  trace(a,pts,[19,39,60],i=>'第'+(21+i)+'号点')
  for(const n of [21,30,40,50,60,70,80,81]){
    const [x,y]=pts[n-21]
    a.label(String(n),[x+(n===81?-.27:x>0?.26:-.26),y+(n===80?.095:-.106),.23],0,.246)
  }
  a.ball(-.26,1.965,.06,.13,navy,2,'眼睛')
  a.ball(-.224,2.01,.179,.045,cream,2,'眼睛里的亮点')
  a.rod([...pts[60],.12],[...pts[0],.12],.031,red,2,'起点和终点之间的一笔')
  result(a,'21 到 81，经过 61 个点')
}
const route=[[0,0]]
for(const d of 'DDDRDDLDRDRDLDRRRRRULLLUURULLUURULURRURRRDDLULDLDDRDRDLDRRURUURUURDDDDDLLDLDRRRRRURD'){
  const [x,y]=route.at(-1)!
  route.push([x+Number(d==='R')-Number(d==='L'),y+Number(d==='D')-Number(d==='U')])
}
const fruits=[
  [[0,1],[4,0],[5,1],[10,1],[9,2],[6,4],[13,4],[2,5],[5,6],[10,7],[13,7],[3,8],[7,9]],
  [[8,0],[13,0],[2,1],[6,1],[3,2],[8,4],[11,5],[0,6],[3,6],[12,6],[8,7]],
  [[1,0],[7,0],[9,1],[12,2],[4,2],[8,3],[1,3],[5,4],[10,4],[7,6],[11,7],[1,8],[6,8],[12,9]],
]
const position=([x,y]:number[])=>[(x-6.5)*.592,2.491-y*.451]
function collect(a:Stage){
  const ends=[27,56,84]
  const coords=route.map(position)
  trace(a,coords,ends,i=>i===0?'入口':i===84?'出口':'走了'+i+'格')
  const counts=[0,0,0]
  for(const [k,list] of fruits.entries())for(const point of list){
    const [x,y]=position(point)
    const index=route.findIndex(([u,v])=>u===point[0]&&v===point[1])
    const name=['桃','苹果','梨'][k]
    const g=a.group(x,y,.205,0,(index<0?'旁边的':'经过的')+name)
    const color=[0xff9db2,red,gold][k]
    if(k===2)g.add(a.ball(0,.044,0,.096,color),a.ball(0,-.047,0,.133,color))
    else for(const d of [-1,1])g.add(a.ball(d*.054,0,0,.12,color))
    g.add(a.rod([0,.09,0],[.036,.179,0],.019,wood),a.ball(-.052,.133,0,.044,green))
    if(index<0)continue
    const phase=ends.findIndex(end=>end>=index)
    const start=ends[phase-1]??0
    const ring=a.ring(x,y,.319,.204,cream,phase,'计入'+name,.019)
    a.animate(phase,t=>ring.scale.setScalar(Number(start+t*(ends[phase]-start)>=index)))
    counts[k]++
  }
  a.label('入口',[-4.47,2.49],0,.343)
  a.label('出口',[4.47,-1.61],0,.343)
  result(a,'桃 '+counts[0]+'，苹果 '+counts[1]+'，梨 '+counts[2]+'，共 '+counts.reduce((a,b)=>a+b)+' 个')
}
function targets(a:Stage,left:boolean){
  const inner=left?5:4
  for(const [i,r] of [1.92,1.089].entries()){
    const disk=a.drum(0,.397,i*.123,r,.137,i?0xff9669:blue,0,i?'每个十分':'每个一分')
    disk.rotation.x=pi/2
  }
  for(const i of range(7)){
    const ten=i<inner,k=ten?i:i-inner
    const angle=2*pi*k/(ten?inner:7-inner)+(left?.21:1.31)
    const x=(ten?.661:1.531)*Math.cos(angle),y=.397+(ten?.661:1.531)*Math.sin(angle)
    const bag=a.group(left?-3.62:3.62,1.73-i*.46,.29,0,ten?'得十分':'得一分')
    const pillow=a.ball(0,0,0,.239,ten?gold:sky)
    pillow.scale.z=.71
    bag.add(pillow,a.rod([-.183,-.139,.12],[.183,.139,.12],.031,navy))
    a.move(bag,ten?1:2,[x,y,.37],.87)
    a.animate(ten?1:2,t=>bag.rotation.z=t*(pi+i*.52))
  }
  a.label(String(10*inner),[-3.01,.37],1,.646)
  a.label('+'+(7-inner),[3.01,.37],2,.637)
  result(a,inner+' 个十和 '+(7-inner)+' 个一，共 '+(inner*9+7)+' 分')
}
function mail(a:Stage){
  const nums=[5,28,40,8,52],sent=nums.map(()=>0)
  for(const [i,n] of nums.entries()){
    const x=(i-2)*1.7
    a.box(x,-.941,0,1.53,.61,.75,wood,0,'得数为'+n+'的信箱')
    a.label(String(n),[x,-.94,.43],0,.391)
  }
  for(const [i,[x,y]] of [[85,-80],[13,-8],[50,2],[49,-9],[8,20],[35,-30],[2,50]].entries()){
    const j=nums.indexOf(x+y),u=(i-3)*1.268
    const card=a.box(u,1.938,0,1.19,.511,.079,i%2?green:gold,0,'应投到'+(x+y)+'号信箱')
    const label=a.label(x+(y<0?'−':'+')+Math.abs(y),[u,1.938,.094],0,.313,'#143438')
    const dest=(j-2)*1.7,h=-.341+sent[j]++*.562
    a.move(card,1,[dest,h,0])
    a.move(label,1,[dest,h,.094])
  }
  a.ring(1.7,-.921,.472,.491,red,2,'漏掉了八号')
  result(a,'8 号还空着，试试 16 − 8')
}
export function fragment(num:number,layout:number,zero=false):Entry{
  const phase=(dx:number,dy:number)=>layout===3?dx?2:dy?1:0:dy?2:dx?1:0
  const sets=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,-1],[0,1],[-1,0],[1,0]],[[0,0],[-1,0],[-2,0],[-1,1],[-2,1],[-2,2]],[[0,0],[0,1],[-1,1],[0,2],[-1,2],[-2,2]]]
  return ['百数表残格 · 从'+num+'出发','定位 已经写好的数是'+num+'，先看它在这块图形的哪里。',(layout===3?'看竖列 ':'看横行 ')+['右边填'+(num+1)+'。','左边少一，右边多一。','向左退两格，分别是'+(num-1)+'和'+(num-2)+'。','从右上角向下走，先填'+(num+10)+'和'+(num+20)+'。'][layout],(layout===3?'看横行 ':'看竖列 ')+['正下方比上面多十，右下角是'+(num+11)+'。','上方是'+(num-10)+'，下方是'+(num+10)+'。','沿最左列走两格，依次填'+(num+8)+'和'+(num+18)+'。','中间向左填'+(num+9)+'，底行向左依次是'+(num+19)+'和'+(num+18)+'。'][layout],a=>{
    for(const i of range(100)){
      const x=-3.29+(i%10-4.5)*.261,y=1.574-Math.floor(i/10)*.263
      const diff=sets[layout].find(([dx,dy])=>num+dx+10*dy===i+(zero?0:1))
      a.box(x,y,-.21,.235,.235,.132,navy,0,'百数表第'+(i+1)+'格')
      if(diff){
        const s=phase(diff[0],diff[1])
        a.box(x,y,.01,.233,.233,.19,[gold,sky,green][s],s,'第'+(i+1)+'格')
      }
    }
    sets[layout].forEach(([dx,dy],i)=>{
      const value=num+dx+10*dy
      const x=1.22+(dx+[-.5,0,1,1][layout])*1.361,y=[1.09,.447,1.735,1.735][layout]-dy*1.258
      const step=phase(dx,dy)
      a.box(x,y,-.217,1.341,1.229,.19,navy,0,i?'待填位置':'已知数')
      const slab=a.box(x,y,0,1.291,1.181,.19,[gold,sky,green][step],step,'这里填'+value)
      a.animate(step,t=>slab.rotation.y=(1-t)*pi/2)
      a.label(String(value),[x,y,.192],step,.545,'#163340')
    })
    result(a,'横向差一，竖向差十')
  }]
}
function life(a:Stage,n:number){
  const x=-2.09
  if(n===86){
    for(const d of [-1,1])a.drum(x+1.167*d,0,-.1,.064,3.21,cream,0,'门牌支柱')
    a.box(x,.727,0,3.42,1.36,.17,blue,0,'门牌')
    a.label('幸福路 86 号',[x,.724,.15],0,.463)
  }else if(n===31){
    a.box(x,.597,0,2.87,2.56,.27,cream,0,'日历')
    a.box(x,1.64,.18,2.87,.53,.16,red,0,'月份')
    for(const d of [-1,1])a.ring(x+d*.861,1.944,.31,.172,sky,0,'挂环')
    a.label('三月',[x,1.62,.31],0,.361)
    a.label('31',[x,.384,.22],0,.91,'#193c49')
  }else{
    a.drum(x,.456,0,1.09,2.38,cream,0,'包装瓶')
    a.drum(x,1.822,0,.912,.381,sky,0,'瓶盖')
    a.label('60 片',[x,.45,1.162],0,.51,'#17324a')
  }
  frame(a,2.053,.644,n,1,2)
  for(const d of [0,1])a.ring(1.528+d*1.05,-1.053,.11,.37,d?sky:gold,2,d?'个位':'十位',.047)
  result(a,n+' = '+(n-n%10)+' + '+n%10)
}
export const numberRoutes:Entry[]=[
  ['连点数序 · 二十一到八十一','起点 从二十一开始，一个一个往后数，二十九后接三十，继续连到四十。','接着连 从四十一连到六十，注意别跳过五十，看看脚和尾巴在哪里。','看轮廓 从六十一接到八十一，出现了一只小鸭，起点和终点都算，共六十一个点。',duck],
  ['水果迷宫 · 经过的才计数','跟蓝线 从左上角出发，沿这条示范路线走，经过的水果用白圈标记。','跟黄线 转弯时只数白圈里的，旁边没经过的不要算。','看绿线 走到右下角，桃子九个、苹果七个、梨九个，这条路线共经过二十五个水果。',collect],
  ['生活中的数 · 门牌上的八十六','找数字 路牌上写着八十六号，这是用来标记地址的号码。','拨珠 十位拨八颗，个位拨六颗。','读一读 八十六号表示门牌编号，不能由此判断一共有多少户。',a=>life(a,86)],
  ['生活中的数 · 三月三十一日','读日历 三月是月份，三十一表示这个月的第三十一天。','拨一拨 三个十加一个一，注意十位和个位的位置。','说含义 三十一是日期，不能把三月的三也算进去。',a=>life(a,31)],
  ['生活中的数 · 瓶上的六十片','看单位 标签上的六十片说明一瓶装的数量。','计数器 十位有六颗，个位一颗也没有。','写出来 个位写零，六十片和六片相差很大。',a=>life(a,60)],
  ['沙包计分 · 五个在内圈','看规则 七个沙包，每个落在内圈得十分，外圈得一分。','内圈 先数内圈五个，五个十分是五十分。','外圈 两个在外圈，再加两分，合计五十二分。',a=>targets(a,true)],
  ['沙包计分 · 四个在内圈','查数量 同样七个沙包，这次换了落点。','十分区 四个沙包在里面，得到四十分。','一分区 三个沙包在外面，共四十三分，一只从内圈移到外圈就少九分。',a=>targets(a,false)],
  ['送算式 · 哪个信箱没有信','先算 先算七道题，按得数给下方五个信箱送信。','一一投递 十三减八、八十五减八十、三十五减三十这三封都投到五号。','检查 八号空着，自己再编一道得数是八的算式。',mail],
  fragment(28,0),fragment(45,1),fragment(69,2),fragment(81,0),fragment(55,1),fragment(10,2),
]

function digit(other:number,fixed:number,tens:boolean,larger:boolean,initial:number,reverse=false):Entry{
  const condition=larger?'大于':'小于',place=tens?'十位':'个位'
  const compare=(v:string)=>reverse?v+' < '+other:other+(larger?' < ':' > ')+v
  return adjust('补'+place+' · '+compare(tens?'□'+fixed:fixed+'□'),[place+'填几',tens?1:0,9,initial],['试一试','看数位','判断'],n=>{
    const v=tens?10*n+fixed:10*fixed+n
    const ok=larger?v>other:v<other
    const sign=v===other?'等于':v>other?'大于':'小于'
    return {steps:['要让两位数'+condition+other+'，先在'+place+'填'+n+'，得到'+v+'。',Math.floor(v/10)===Math.floor(other/10)?'两边十位相同，再比较个位。':'两边十位不同，只看十位就能判断。',v+sign+other+'，'+(ok?'这个数符合要求。':v===other?'相等也不行，再换一个数。':'方向不对，换一个数试试。')],demo:a=>{
      frame(a,reverse?2.14:-2.14,.81,other,0,2)
      frame(a,reverse?-2.14:2.14,.81,v,1,2)
      for(const d of [-1,1]){
        const focus=Math.floor(v/10)===Math.floor(other/10)?.525:-.525
        a.ring(d*2.14+focus,-.87,.13,.371,ok?green:red,2,'比较这个数位',.041)
      }
      a.label(v===other?'=':(v>other)!==reverse?'<':'>',[0,.68],2,.68)
      result(a,compare(String(v))+(ok?' 成立':' 不成立'))
    }}
  })
}
function frogs(a:Stage,more:boolean){
  const v=more?80:28
  for(const d of [-1,1]){
    const n=d<0?35:v,x=d*2.06
    const frog=a.group(x,.957,.14,0,d<0?'点点':more?'豆豆':'跳跳')
    const pad=a.drum(0,-.37,0,1.041,.082,0x328356)
    pad.rotation.x=.426
    frog.add(pad,a.ball(0,0,0,.563,green))
    for(const k of [-1,1]){
      frog.add(a.ball(.289*k,.429,.19,.213,cream),a.ball(.289*k,.438,.355,.086,navy),a.ball(.586*k,-.144,.14,.246,green))
    }
    if(d===1)a.animate(1,t=>frog.position.y=.957+.886*Math.sin(t*pi))
    a.label(String(n),[x,2.101],d===1?1:0,.47)
    for(const i of range(n)){
      const b=a.ball(x+(i%10-4.5)*.282,-.116-Math.floor(i/10)*.204,0,.096,i<Math.min(v,35)?sky:gold,d<0?0:1,'一只害虫')
      if(i>=Math.min(v,35))a.animate(2,t=>b.position.x=x+(i%10-4.5)*.282+d*.34*t)
    }
  }
  result(a,more?'80 比 35 多得多':'28 比 35 少一些')
}
function hive(a:Stage){
  for(const d of [-1,1]){
    const x=d*2.16
    for(const j of range(7))a.ball(x+.494*Math.cos(2*pi*j/7),-.971+.494*Math.sin(2*pi*j/7),0,.278,d<0?violet:gold,0,d<0?'小于六十':'大于六十')
    a.ball(x,-.971,.061,.367,wood,0,'花心')
    a.label(d<0?'< 60':'> 60',[x,-.971,.481],0,.391)
  }
  const counts=[0,0]
  for(const [i,n] of [85,80,26,38,48,29,96,56,61,51,74].entries()){
    const large=n>60,s=large?2:1,d=large?1:-1,x=(i%6-2.5)*1.442,y=i<6?2.341:1.202
    const bee=a.group(x,y,0,0,n+(large?' 大于':' 小于')+'六十')
    bee.add(a.ball(0,0,0,.211,gold),a.ball(-.191,0,0,.123,navy),a.drum(.067,0,.172,.03,.324,navy))
    for(const side of [-1,1]){
      const wing=a.ball(side*.116,.16,0,.102,cream)
      wing.scale.y=1.58
      bee.add(wing)
      a.animate(s,t=>wing.rotation.z=side*(.78+.67*Math.sin(9*pi*t)))
    }
    const label=a.label(String(n),[x,y-.375,.17],0,.352)
    const j=counts[s-1]++,angle=(j+.5)*2*pi/(large?5:6)
    const u=d*2.16+1.389*Math.cos(angle),v=-.571+1.129*Math.sin(angle)
    a.move(bee,s,[u,v,.369],.48)
    a.move(label,s,[u,v-.356,.62],.48)
  }
  a.label('6 只',[0,.79],1,.38)
  a.label('5 只',[0,-.73],2,.38)
}
export const comparePictures:Entry[]=[
  digit(58,5,false,false,7),digit(32,3,true,false,2,true),digit(25,7,true,false,1),
  digit(40,4,false,true,3),digit(68,8,true,false,5),digit(29,0,true,true,3),
  ['青蛙捉虫 · 多得多是哪一个','看基准 点点吃了三十五只，豆豆比它吃得多得多。','比一比 二十八比三十五少，四十只多五只，八十多得多。','核查 看两边小点的数量，八十比三十五多四十五。',a=>frogs(a,true)],
  ['青蛙捉虫 · 少一些是哪一个','看条件 跳跳比点点吃得少一些，点点吃了三十五只。','找较小数 在八十、四十和二十八里，只有二十八比三十五小。','对齐数一数 二十八比三十五少七只。',a=>frogs(a,false)],
  ['蜜蜂找花 · 六十的两边','看花心 紫花收小于六十的数，黄花收大于六十的数。','看十位 十位小于六的先飞去紫花，一共有六只。','再查个位 六十一的十位也是六，但个位比零大，和另外四只一起飞去黄花。',hive],
]
