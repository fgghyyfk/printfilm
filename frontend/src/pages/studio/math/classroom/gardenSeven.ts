import type { Entry } from './books.ts'
import { type LessonScene, sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { pair } from './gardenSix.ts'

type Stage=Parameters<LessonScene>[0]

export const gardenSeven:[string,Entry[]][]=[
  ['第7单元',[
    ['爸爸的爸爸妈妈怎么称呼','出发 站在我的位置，沿着线找到爸爸。','向上 从爸爸向上一层，爸爸的爸爸是我的爷爷。','说一说 爸爸的妈妈是我的奶奶。指着图，介绍爷爷和奶奶。',family(0)],
    ['妈妈的爸爸妈妈怎么称呼','出发 先找我的妈妈。这次要从妈妈这一边往上找。','向上 妈妈的爸爸是姥爷，有的地方也叫外公。','说一说 妈妈的妈妈是姥姥，也叫外婆。你平时怎样称呼他们？',family(1)],
    ['叔叔和姑姑是谁','找爸爸 找到爸爸所在的这一排。和他一辈的家人还有谁？','找弟弟 爸爸的弟弟，我叫叔叔。爸爸的哥哥，我叫伯伯。','找姐妹 爸爸的姐姐或者妹妹，我叫姑姑。看看两条横线连着谁。',family(2)],
    ['舅舅和姨妈是谁','找妈妈 从我出发，沿着线先找到妈妈。','找兄弟 妈妈的哥哥或者弟弟，都是我的舅舅。','找姐妹 妈妈的姐姐或者妹妹，我可以叫姨妈。试着介绍一位家人。',family(3)],
    ['按年龄分哥哥弟弟和姐姐妹妹','自己 同一排是兄弟姐妹。中间是我，左边比我大，右边比我小。','年长 比我大的男孩是哥哥，比我大的女孩是姐姐。','年幼 比我小的男孩是弟弟，比我小的女孩是妹妹。换到弟弟的位置，他会怎样叫姐姐？',ages],
    ['辨字 · 了和才的钩','弯钩 读好了的了。第二笔一开始就带点弯，向下再出钩。','竖钩 才的第二笔先直直地往下写，收笔时再出钩。','比较 一弯一直。用手在空中写一遍，注意起笔后怎么走。',pair('了',[2],'才',[2],'弯钩','竖钩')],
    ['辨字 · 云和山的折','撇折 云的第三笔，先向左下撇，再折向右。','竖折 山的第二笔，先向下写竖，再折向右。','比较 两笔都有折。看清转折以前，一笔是斜的，一笔是竖的。',pair('云',[3],'山',[2],'撇折','竖折')],
    ['辨字 · 儿和四的弯','有钩 儿的第二笔先写竖，往右转弯，最后向上出钩。','无钩 四的第四笔藏在框里，转弯后就停笔，不用出钩。','比较 伸出手指，分别写竖弯钩和竖弯，留意最后一下。',pair('儿',[2],'四',[4],'竖弯钩','竖弯')],
    ['辨字 · 我和心的钩','斜钩 我的第五笔从高处往右下走，稍稍弯一点，再向上出钩。','卧钩 心的第二笔向右写，开头低，形状扁，收尾向左上方出钩。','比较 一个斜着立，一个横着卧。试着指出哪个字里有卧钩。',pair('我',[5],'心',[2],'斜钩','卧钩')],
    ['辨字 · 明和晚里的日','明 想到明天，先看明字左边的日。','晚 读晚上，晚的左边也有一个日。','发现 明天和晚上都表示时间。想一想，还有什么带日的字也能表示时间？',pair('明',4,'晚',4,'明天','晚上')],
    ['辨字 · 昨和春里的日','昨天 昨天是今天的前一天。昨字的日写在左边。','春天 春天是一年中的一个季节。春字的日藏在哪里？','发现 日跑到春的下面了。位置变了，还是能帮我们想到时间。',pair('昨',4,'春',-4,'昨天','春天')],
    ['辨字 · 妈和奶的左边','妈妈 妈字左边的女字旁，最后一横改成提。','奶奶 奶字左边也有女字旁。注意两个字的右边不同。','归类 妈妈、奶奶都是对女性家人的称呼，读一读，第二个字轻一些。',pair('妈',3,'奶',3,'妈妈','奶奶')],
    ['辨字 · 姐和妹的左边','姐姐 姐姐比我大。姐字左边是女字旁。','妹妹 妹妹比我小。妹字左边也是女字旁。','归类 姐姐、妹妹也是女性家人。看看右边，怎样区分这两个字？',pair('姐',3,'妹',3,'姐姐','妹妹')],
    ['面向东方辨前后左右','朝向 看俯视图，早晨太阳从东方附近升起。现在让箭头指向正东。','前后 面向东，前面是东，后面是西。','左右 左面是北，右面是南。转个方向，再说一遍。',directions(1).demo,{control:['朝向（北东南西）',0,3,1],calculate:directions}],
    ['种瓜得瓜和种豆得豆','下种 左边种瓜，右边种豆。猜一猜，各自会长出什么来？','结果 左边藤上长瓜，右边枝头结豆荚。','应用 种什么，往往就收获什么。每天认真练字，过一阵会有什么收获？',seeds],
    ['前人栽树后人乘凉','过去 有人种下一棵小树。树还小，遮不了多少阳光。','后来 许多年过去了，小树长高，枝叶撑开了一大片阴凉。','体会 后来的人能在这里乘凉。想一想，我们可以为以后的人做点什么？',shade],
    ['千里之行从脚下开始','远方 远处有座山，路好长。想走到山脚，要从哪里开始？','起步 先迈出第一步，再一步一步往前走。','应用 千里之行，始于足下。想读完一本厚书，今天先翻开第一页。',journey],
    ['百尺竿头还可以进步','看高度 看刻度，金色的小旗已经升到了很高的地方。','再向上 还有上升的空间。再往上升一格，就比刚才更高。','体会 百尺竿头，更进一步。已经读得很流利了，还可以练习读出感情。',progress],
    ['在图书馆轻声询问','观察 旁边有人在读书。先看看要问的人离你有多远。','问话 走到近处，轻声问，请问这个座位有人吗？','判断 让身边的人能听清，也让远处的读者安静看书。',volume(0)],
    ['向老师说明捡到的物品','找人 我捡到一块橡皮，想交给老师。','说明 走到老师面前，用平常的声音说清楚在哪里捡到了什么。','判断 老师听清楚了，接过橡皮。想想为什么不用隔着教室喊。',volume(1)],
    ['给全班讲故事用多大声音','看听众 前排和后排都有同学，最后一排离你最远。','试一试 声音太小，后排听不清。面向大家，声音响亮些。','调整 看看后排的同学能不能听清。说话清楚，音量合适就好。',volume(2)],
    ['从井口往下看见了什么','低头 小猴子从井口往下看，水面上有一个圆圆的月亮。','猜想 它以为月亮掉进井里了。再想想，这个想法有证据吗？','抬头 抬头一看，天上的月亮还在。说一说，看到的和猜到的有什么不同？',well(false)],
    ['井水为什么捞不起月亮','水静 水面平静时，能看到月亮的倒影。','水动 手刚碰到水，水面起了波纹，圆圆的倒影散开了。','验证 再抬头看看，天上的月亮还在。水里的只是影子，当然捞不起来。',well(true)],
  ]],
]

function family(n:number):LessonScene{
  return a=>{
    const side=n%2,peers=n>1
    const kin=[['爷爷','奶奶'],['姥爷','姥姥'],['叔叔','姑姑'],['舅舅','姨妈']][n]
    const y=peers?1.03:.16
    const parent=side?'妈妈':'爸爸'
    a.actor(0,-1.22,gold,0,'我',.5)
    a.label('我',[.79,-1.25],0,.4)
    a.actor(0,y,sky,0,parent,.56)
    a.label(parent,[.96,y],0,.41)
    a.rod([0,-1.23,-.24],[0,y,-.24],.04,cream,0,'我的'+parent)
    for(const i of [0,1]){
      const x=i?2.74:-2.74
      const person=a.actor(0,y,side?red:green,i+1,kin[i],.66)
      a.move(person,i+1,[x,1.03],.35)
      a.label(kin[i],[x,2.09],i+1,.5)
      a.path([[0,y,-.39],[x,1.03,-.39]],cream,i+1,.041,parent+'的'+(peers?(i?'姐妹':side?'兄弟':'弟弟'):i?'妈妈':'爸爸'))
    }
    a.captions()
  }
}
function ages(a:Stage){
  for(const [i,word] of ['哥哥','姐姐','我','弟弟','妹妹'].entries()){
    const step=i<2?1:i===2?0:2,x=1.73*(i-2)
    a.move(a.actor(0,-.14,i===2?gold:i<2?blue:green,step,word,.94),step,[x,-.14],.27)
    a.label(word,[x,1.56],step,.52)
  }
  a.captions(['看中间','左边年长','右边年幼'])
}
function directions(n:number):{steps:[string,string,string],demo:LessonScene}{
  const compass='北东南西',front=compass[n],back=compass[(n+2)%4],left=compass[(n+3)%4],right=compass[(n+1)%4]
  return {steps:[
    n===1?'看俯视图，早晨太阳从东方附近升起。现在让箭头指向正东。':'看俯视图，图的上方是北。现在让箭头指向正'+front+'。',
    '面向'+front+'，前面是'+front+'，后面是'+back+'。',
    '左面是'+left+'，右面是'+right+'。转个方向，再说一遍。',
  ],demo:a=>{
    a.ring(0,.25,0,1.55,cream,0,'上北下南，左西右东')
    if(n===1)a.move(a.ball(3.68,-.28,0,.51,gold,0,'朝阳'),0,[3.68,.93])
    const arrow=a.group(0,.25,.25,0,'箭头朝前')
    arrow.add(a.drum(0,.47,0,.11,1.16,sky),a.solid(new a.T.ConeGeometry(.32,.63,8),sky,[0,1.07,0],0))
    a.animate(0,t=>arrow.rotation.z=-pi/2*(n+t-1))
    for(const i of range(4)){
      const angle=i*pi/2,relative=(i-n+4)%4,s=relative%2?2:1
      const x=Math.sin(angle),y=Math.cos(angle)
      a.label(compass[i],[2.33*x,.25+1.94*y],0,.51)
      const tag=a.label('前右后左'[relative],[0,.25,.46],s,.45,'#ffda70')
      a.move(tag,s,[.99*x+.29*y,.25+.99*y-.29*x,.46])
      if(relative!==0)a.rod([0,.25,.12],[x*.78,.25+y*.78,.12],.044,relative===2?blue:gold,s,'前右后左'[relative]+'方')
    }
    a.captions()
  }}
}
function seeds(a:Stage){
  for(const i of [0,1]){
    const x=i?2.11:-2.11
    a.box(x,-1.24,0,3.65,.45,1.36,wood,0,'土地')
    a.move(a.ball(x,.35,.27,.13,i?red:cream,0,i?'豆种':'瓜子'),0,[x,-1.03,.27])
    const vine=a.group(x,-1.01,0,1,'枝叶')
    vine.add(a.drum(0,1.11,0,.084,2.24,green))
    for(const d of [-1,1]){
      const leaf=a.ball(d*.44,2.13,0,.3,green)
      leaf.scale.x=1.83
      leaf.rotation.z=d*.52
      vine.add(leaf)
    }
    a.animate(1,t=>vine.scale.setScalar(t))
    if(!i){
      const melon=a.ball(x,-.19,.51,.73,0x47ae78,1,'瓜')
      for(const j of [-1,0,1]){
        const line=a.ring(0,0,0,.73,0x225e4a,0,'',.031)
        line.rotation.y=pi/2+j*.54
        melon.add(line)
      }
      a.animate(1,t=>melon.scale.setScalar(t))
    }else for(const d of [-1,1]){
      const pod=a.group(x+.52*d,.46,.41,1,'豆荚')
      for(const j of range(4))pod.add(a.ball(0,-.27*j,0,.21,0x8dd341))
      a.animate(1,t=>{pod.rotation.z=d*.26;pod.scale.setScalar(t)})
    }
    a.label(i?'种豆得豆':'种瓜得瓜',[x,2.02],2,.53)
  }
  a.captions()
}
function shade(a:Stage){
  a.move(a.ball(3.26,1.76,0,.53,gold,0,'阳光'),0,[2.77,1.76])
  const tree=a.tree(0,-1.61)
  a.animate(1,t=>tree.scale.setScalar(.42+1.11*t))
  const shadow=a.drum(-1.13,-1.62,0,1.18,.1,navy,1,'树荫')
  a.animate(1,t=>shadow.scale.set(1.75*t,1,t))
  a.move(a.actor(-3.51,-.58,sky,2,'乘凉的人',.84),2,[-1.14,-.58],.17)
  a.captions()
}
function journey(a:Stage){
  a.solid(new a.T.ConeGeometry(1.64,2.91,6),green,[2.78,.74,-.4],0,'山')
  a.path([[-3.71,-1.22,0],[1.11,-1.22,0],[2.78,-.73,0]],wood,0,.11,'路')
  const p=a.actor(-3.47,-.31,sky,0,'出发',.79)
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1+t*6
    p.position.set(-3.47+.79*u,-.31+.17*Math.abs(Math.sin(pi*u))+.22*Math.max(0,u-6),.31)
  })
  for(const i of range(7))a.ball(-3.47+.79*i,-1.14,.15,.12,gold,i?2:1,'脚印')
  a.move(a.book(-2.35,.71,0,red,2,'读第一页'),2,[-2.35,1.14])
  a.captions()
}
function progress(a:Stage){
  a.drum(-1.71,.33,0,.09,4.19,wood,0,'竿')
  for(const i of range(9))a.box(-1.92,-1.51+i*.47,0,.37,.053,.08,i===8?gold:cream,0,'刻度')
  const flag=a.box(-.81,-1.35,0,1.72,.74,.12,gold,0,'小旗')
  a.actions.push((s,t)=>flag.position.y=s===0?-1.5+3.29*t:1.79+.47*(s===1?t:1))
  a.move(a.book(2.23,-.58,0,blue,2,'练习朗读'),2,[2.23,.18])
  for(const j of range(4))a.box(1.52+.43*j,.97,0,.18,.25+j*.27,.24,sky,2,'声音的变化')
  a.captions()
}
function volume(n:number):LessonScene{
  return a=>{
    const speaker=a.actor(-3.54,.06,sky,0,'说话人',.89)
    const reach=[1.63,2.66,6.9][n]
    if(n<2)a.move(speaker,0,[-1.31,.06])
    const hearer=n===2?3.49:reach-1.31
    for(const i of range(n===2?4:2)){
      const x=i===0?hearer:n===2?3.49-1.42*i:3.36
      const y=i===0?.13:-.46
      const listener=a.actor(x,y,i?green:gold,0,i===0?'听话人':n===2?'同学':'旁人',n===1&&!i?1:.72)
      a.animate(2,t=>listener.rotation.y=n===2||i===0?-1.26*t:0)
      if(n===0&&i)a.book(x,-.71,.64,red,0,'安静阅读')
    }
    for(const j of range(4)){
      const wave=a.solid(new a.T.TorusGeometry(.91,.039,8,32,1.15),sky,[0,.67,.77],1,'声音传播的范围')
      wave.rotation.z=-.575
      a.animate(1,t=>wave.position.x=(n===2?-3.54:-1.31)-.42+(reach-.75)*((j*.21+t)%1))
    }
    if(n===1)a.move(a.box(-1.03,-.18,.42,.46,.25,.32,red,1,'橡皮'),2,[1.02,-.18,.42],.26)
    a.label(['轻声问','平常音量','清楚响亮'][n],[0,1.91],2)
    a.captions()
  }
}
function well(ripple:boolean):LessonScene{
  return a=>{
    for(const x of [-1.67,1.67])a.box(x,-.88,0,.39,1.99,1.51,wood,0,'井壁')
    const lip=a.ring(0,-.03,0,1.68,wood,0,'井口',.13)
    lip.rotation.x=1.27
    const water=a.drum(0,-1.12,0,1.55,.35,blue,0,'水面')
    water.rotation.x=.46
    const reflected=a.drum(0,-.87,.32,.56,.06,cream,0,'月亮的倒影')
    reflected.rotation.x=.54
    const moon=a.ball(2.99,1.46,-.24,.66,cream,2,'天上的月亮')
    a.move(moon,2,[2.26,1.63])
    if(ripple){
      const hand=a.group(-1.69,1.48,.32,1,'碰到水')
      hand.add(a.rod([0,0,0],[-1.11,1.53,0],.15,wood),a.ball(0,0,0,.23,cream))
      a.animate(1,t=>{hand.position.set(-1.69+1.34*t,1.48-2.21*t,.32);reflected.scale.setScalar(Math.min(1,(1-t)*4))})
      for(const j of range(3)){
        const wave=a.ring(0,-.92,.24,1,sky,1,'水纹',.044)
        wave.rotation.x=1
        a.animate(1,t=>wave.scale.setScalar(Math.max(0,4*t-3)*(.42+j*.49)))
      }
    }else{
      const sight=a.ball(-3.13,1.69,0,.19,gold,0,'视线')
      a.move(sight,0,[-.14,-.78,.42])
      a.label('？',[-2.79,.86],1,1.21)
      a.path([[-3.13,1.69,0],[-.14,-.78,.42]],gold,1,.03,'往下看')
      a.path([[-3.13,1.69,0],[1.68,1.65,0]],sky,2,.03,'往上看')
    }
    a.captions()
  }
}
