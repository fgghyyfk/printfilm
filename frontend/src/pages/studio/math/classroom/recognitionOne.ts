import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { revealCharacter } from './writingOne.ts'

export function read(c:Parameters<typeof revealCharacter>[1],sound:string,word:string,look:string,feature:string,say:string,build:LessonScene,focus=0):Entry {
  const extra=['地de','着zháo','数shǔ','长zhǎng'].includes(c+sound)?'（'+sound+'）':''
  return ['认读 · '+c+extra,'看图 '+look,'认字 '+word+'。'+feature,'开口说 '+say,a=>{
    build(a)
    revealCharacter(a,c,focus)
    a.label(sound,[-2.3,2.32],1,.62,'#91ebd2')
    a.label(word,[-2.3,-1.74],2,.64,'#ffdf8e')
    a.captions()
  }]
}

export const readingOne:Entry[]=[
  read('天','tiān','天空','抬头看，白云飘在高处。','大字上面多了一横。','白云在天上飘。你还在天上见过什么？',skyScene),
  read('地','dì','大地','低头看，小树的根扎在哪里？','左边有提土旁，右边是也。','小树长在地上。试着用地面说句话。',earthScene),
  read('人','rén','人们','看一个小朋友向前走来。','一撇一捺，像两条分开的腿。','一个人走来了，又来了两个人，现在有几个人？',people),
  read('你','nǐ','你好','穿红衣的同学正在和对面的同学说话。','左边是单人旁，右边是尔。','面对同桌，和对方说，你好。你指的是听话的人。',pronoun(1)),
  read('我','wǒ','我们','穿红衣的同学指向自己。','左边有竖钩，右边有斜钩。','介绍自己时可以说，我是一年级学生。',pronoun(0)),
  read('他','tā','他人','红衣同学和蓝衣同学说起旁边的男孩。','单人旁加一个也，别和大地的地混淆。','他穿着黄色的衣服。谁是他们谈到的人？',pronoun(2)),
  read('一','yī','第一','眼前有几个苹果？','只有一横，和一个苹果配对。','我拿了一个苹果。还能找出哪些单个的东西？',apples(1)),
  read('二','èr','二月','两个苹果挨在一起。','两横，上面短，下面长。','一和一合起来是二。你能伸出两根手指吗？',apples(2)),
  read('三','sān','三个','把三个苹果数一遍。','三条横，中间一横最短。','三个苹果分给三个人，每人一个。',apples(3)),
  read('四','sì','四个','从左到右数，第三个后面还有一个。','四周有个框，里面是撇和竖弯。','桌上有四个苹果。找一找教室的四个角。',apples(4)),
  read('五','wǔ','五个','这排苹果正好和一只手的手指数相同。','上下两横之间有竖和横折。','我有五个苹果，和五根手指一一对应。',apples(5)),
  read('上','shàng','上面','看苹果往桌面升。','短横在长横上方。','苹果放在桌子上。换一本书，你会怎么说？',desk(true)),
  read('下','xià','下面','看苹果落到桌面以下。','长横在上方，竖和点都在下面。','苹果在桌子下。找一找椅子下面有什么。',desk(false)),
  read('口','kǒu','开口','看嘴唇张开又合上。','外形像张开的嘴，里面是空的。','开口说话，闭口不说。你能用口组个词吗？',face('口')),
  read('耳','ěr','耳朵','声音从旁边传来，什么部位能听到？','两根竖，一短一长，右边的竖伸出底部。','用耳朵听鸟叫。摸摸自己的两只耳朵。',face('耳')),
  read('目','mù','目光','一双眼睛左右看，小球往哪里走？','竖长的框里有两条横，和日字比一比。','目指眼睛。看书时，目光落在书页上。',face('目')),
  read('手','shǒu','手掌','数一数手掌上伸出了几根手指。','上面是撇，中间两横，竖钩贯穿下来。','我用手写字。再说一种能用手做的事。',hand),
  read('足','zú','足球','看鞋子碰到球，球往前滚。','上面是口，下面像一条伸开的腿。','足就是脚。踢足球要用脚。',foot),
  read('站','zhàn','站立','看小朋友从凳子上起身。','左边是立，右边是占。','站起来，双脚踩稳。说一说，谁站在你旁边？',posture(true)),
  read('坐','zuò','坐下','小朋友弯曲双腿，身体慢慢落到凳子上。','两个人字分在中竖两边，下面有土。','坐在凳子上，双脚落地。说说你坐在哪里。',posture(false)),
  read('日','rì','日出','一个金色的圆球从山后升起。','长方框中间只有一横。','日可以指太阳。早晨，我和家人一起看日出。',sunrise),
  read('月','yuè','月亮','夜空里挂着一弯月亮。','左边是撇，里面有两条短横。','月亮像小船。你还见过什么形状的月亮？',moon),
  read('山','shān','高山','看三座高低不同的山峰。','中间高，两边低，底下连在一起。','一座山，两座山，最高的山峰在中间。',mountains),
  read('川','chuān','山川','水流沿着三条长长的河道向前。','一撇两竖，像并排流淌的水。','川可以指河流。高山和河流合起来叫山川。',river),
  read('水','shuǐ','水滴','一颗水滴落下，水面荡开圆圈。','中间一笔竖钩，左右的笔画像分开的水流。','小水滴落进水里。说一说哪里能看到水。',water),
  read('火','huǒ','火苗','一簇火苗向上跳动。','左右两笔短，中间一撇一捺伸展开。','蜡烛上有小火苗。看见火苗，要和它保持距离。',flame),
  read('田','tián','田地','从上往下看，田埂把地分成几块？','大框里有一个十，正好隔出四格。','稻田里种水稻。试着说说你见过的田地。',field),
  read('禾','hé','禾苗','看绿色的秆上长出金色的谷穗。','木字顶上一撇，像垂下来的谷穗。','禾苗长高了。分清禾苗的禾与木头的木。',grain),
  read('六','liù','六个','上排五个，下排一个，合在一起数。','点和横在上面，撇和点在下面。','五个再添一个，一共有六个苹果。',apples(6)),
  read('七','qī','七天','数完五个，再接着数两个。','一横和竖弯钩相交，右下角有个弯。','一周有七天，每天吃一个苹果，刚好吃完。',apples(7)),
  read('八','bā','八个','第一排五个，第二排三个。','撇和捺在上方分开，别看成人字。','把这八个苹果平分给两人，每人四个。',apples(8)),
  read('九','jiǔ','九个','第二排比第一排少一个。','一撇加横折弯钩，右边能看到向上的钩。','再放一个就满十个，现在有九个苹果。',apples(9)),
  read('十','shí','十个','两排都是五个。','横竖相交，像两条路交叉。','五和五合起来就是十。数数两只手一共有几根手指。',apples(10)),
]

type Stage=Parameters<LessonScene>[0]
export function skyScene(a:Stage){
  a.ball(3,1.34,0,.69,gold,0,'太阳')
  const cloud=a.group(1,.65,.75,0,'白云')
  cloud.add(a.ball(0,.26,0,.61,cream),a.ball(-.58,0,0,.47,cream),a.ball(.58,0,0,.42,cream))
  a.move(cloud,0,[3,.75,.75],.35)
  a.tree(.68,-1.43,0,.67)
}
function earthScene(a:Stage){
  a.box(2,-1.16,0,3.72,.89,1.3,wood,0,'泥土')
  a.box(2,-.68,0,3.72,.1,1.3,green,0,'地面')
  a.tree(2,-.66,0,1.22)
  for(const i of [-1,0,1])a.rod([2,-.68,.74],[2+i*.47,-1.32,.74],.055,cream,2,'树根')
}
function people(a:Stage){
  a.move(a.actor(1,.61,red,0,'一个人'),0,[2,.25,.6],.26)
  for(const d of [-1,1])a.move(a.actor(2+d*1.7,.47,blue,2,'同伴',.78),2,[2+d*1.08,.15,.06],.3)
}
export function pronoun(target:number):LessonScene{
  return a=>{
    for(const [i,color] of [red,sky,gold].entries()){
      const x=.73+i*1.36
      if(i!==0)a.actor(x,0,color,0,i===1?'听话人':'谈到的人',.82)
      else {
        const speaker=a.size(a.person(x,0,0,red,0,'说话人'),.82)
        const arm=a.group(.26,.12,.2,0)
        arm.add(a.drum(0,-.25,0,.09,.5,red),a.ball(0,-.51,0,.12,cream))
        speaker.add(arm,a.rod([-.26,.12,0],[-.49,-.33,.16],.096,red),a.ball(-.49,-.33,.16,.115,cream))
        a.animate(0,u=>{
          arm.rotation.x=-u*.54
          arm.rotation.z=(target===0?-2.23:1.64)*u
        })
      }
    }
    const mark=a.ring(.73,.54,.65,.47,gold,0,'指的是谁')
    a.move(mark,0,[.73+target*1.36,.54,.65],.58)
    a.label(['我','你','他'][target],[.73+target*1.36,1.65],2)
  }
}
export function apples(n:number):LessonScene{
  return a=>{
    for(const i of range(n)){
      const x=2.18+(i%5-(Math.min(n,5)-1)/2)*.83,y=n>5?(i<5?1.23:-.41):.57
      const fruit=a.size(a.fruit(x,y),.78)
      a.animate(0,t=>{
        const u=Math.min(1,Math.max(0,n*t-i))
        fruit.visible=u>0
        fruit.position.y=y+(1-u)*.87
      })
      a.label(String(i+1),[x,y-.63],2,.37)
    }
  }
}
function desk(up:boolean):LessonScene{
  return a=>{
    a.box(2.23,.08,0,3.01,.23,1.56,wood,0,'桌面')
    for(const d of [-1,1])for(const k of [-1,1])a.drum(2.23+1.27*d,-.71,.57*k,.09,1.58,wood,0,'桌腿')
    a.move(a.fruit(.17,up?-.55:.91),0,[2.24,up?.5:-1.16,.42],up?1:-.6)
    a.label(up?'上':'下',[2.2,up?1.58:-.48],2)
  }
}
export function face(target:string):LessonScene{
  return a=>{
    const skin=0xffba83
    a.ball(2.1,.21,0,1.32,skin,0,'脸')
    a.ball(2.1,.63,-.14,1.26,navy,0,'头发')
    for(const d of [-1,1]){
      a.ball(2.1+d*1.31,.22,.13,.29,skin,0,'耳朵')
      a.ball(2.1+d*.46,.47,1.19,.23,cream,0,'眼白')
      const pupil=a.ball(2.1+d*.46,.47,1.36,.124,navy,0,'眼睛')
      if(target==='目')a.animate(0,t=>pupil.position.x=2.1+d*.46+.1*(2*t-1))
    }
    const mouth=a.ball(2.1,-.32,1.18,.31,0x872f33,0,'嘴')
    a.animate(0,t=>mouth.scale.set(1,target==='口' ? .22+.76*Math.sin(pi*t):.24,.42))
    if(target==='耳'){
      for(const i of range(3))a.ring(3.42,.22,.62,.39+i*.21,gold,0,'声波')
    }else if(target==='目')a.move(a.ball(.57,1.94,.33,.22,gold,0,'小球'),0,[3.64,1.94,.33])
    else if(target==='口')a.ring(2.1,-.32,1.51,.51,gold,2,'口')
  }
}
export function hand(a:Stage){
  const palm=a.group(2.23,-.26,0,0,'手掌')
  const skin=0xffbd80
  const base=a.ball(0,0,0,.89,skin)
  base.scale.set(1,1,.44)
  palm.add(base)
  for(const i of range(4)){
    const h=[.88,1.12,1,.69][i],x=(i-1.5)*.43
    palm.add(a.drum(x,.52+h/2,0,.186,h,skin),a.ball(x,.52+h,0,.186,skin))
  }
  palm.add(a.rod([-.53,-.28,0],[-1.25,.38,.24],.234,skin),a.ball(-1.25,.38,.24,.234,skin))
  a.animate(0,t=>palm.rotation.z=.35*Math.sin(t*4*pi))
  return palm
}
function foot(a:Stage){
  const boot=a.group(.99,.43,0,0,'脚')
  boot.add(a.drum(0,0,0,.24,1.43,blue),a.box(.2,-.8,0,.96,.38,.6,cream))
  a.animate(0,t=>boot.rotation.z=-.51+.91*Math.min(1,t*2))
  const ball=a.group(2.18,-.49,0,0,'足球')
  ball.add(a.ball(0,0,0,.49,cream))
  for(const i of range(5))ball.add(a.ball(.36*Math.cos(i*2*pi/5),.36*Math.sin(i*2*pi/5),.26,.126,navy))
  ball.add(a.ball(0,0,.43,.15,navy))
  a.animate(0,t=>{
    const u=Math.max(0,2*t-1)
    ball.position.x=2.18+1.56*u
    ball.rotation.z=-u*pi
  })
}
export function posture(stand:boolean):LessonScene{
  return a=>{
    a.box(1.68,-.43,0,1.16,.16,.86,wood,0,'凳子')
    for(const x of [1.25,2.11])a.box(x,-.94,0,.16,1,.64,wood)
    const torso=a.group(0,0,0,0,'身体')
    torso.add(a.drum(0,.51,0,.34,.94,red),a.ball(0,1.36,0,.4,0xffbe90),a.ball(.34,1.41,.13,.046,navy))
    const foot=2.67,knee=-.61
    a.box(foot+.13,-1.34,0,.56,.2,.47,cream,0,'双脚落地')
    a.drum(foot,-.96,0,.144,.75,blue,0,'小腿')
    const thigh=a.group(foot,knee,0,0,'大腿')
    thigh.add(a.drum(0,.42,0,.154,.84,blue))
    a.animate(0,t=>{
      const turn=(stand?1-t:t)*1.26
      thigh.rotation.z=turn
      torso.position.set(foot-.84*Math.sin(turn),knee+.84*Math.cos(turn),0)
      torso.rotation.z=-.22*Math.sin(t*pi)
    })
  }
}
export function mountains(a:Stage){
  for(const i of range(3)){
    const h=[1.67,3.05,2.09][i]
    const peak=a.solid(new a.T.ConeGeometry(1.07,h,6),[green,sky,0x448c70][i],[.94+1.24*i,-1.14+h/2,i===1?-.69:0],0,'山峰')
    a.animate(0,t=>{peak.scale.y=t;peak.position.y=-1.14+h*t/2})
  }
}
export function sunrise(a:Stage){
  a.move(a.ball(2.05,-.35,-1.61,.77,gold,0,'太阳'),0,[2.05,1.51,-1.61])
  for(const x of [1,2.54,3.58])a.solid(new a.T.ConeGeometry(1.1,1.87,7),green,[x,-.43,0],0,'远山')
}
export function moon(a:Stage){
  const shape=new a.T.Shape()
  shape.moveTo(0,1.45).bezierCurveTo(-1.96,1,-1.96,-1,0,-1.45).bezierCurveTo(-.79,-.73,-.79,.73,0,1.45)
  const arc=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.37,bevelEnabled:false}),gold,[2.53,.34,0],0,'弯月')
  a.animate(0,t=>arc.rotation.z=.68*t)
  for(const [x,y] of [[.6,1.68],[3.6,1.55],[3.28,-.51],[.63,-.23]])a.ball(x,y,0,.1,cream,0,'星星')
}
export function river(a:Stage){
  for(const i of range(3)){
    const point=(t:number)=>[.9+i*1.21+.26*Math.sin(5*t),1.93-3.45*t,0]
    a.path(range(40).map(k=>point(k/39)),sky,0,.18,'河道')
    const flow=a.ball(0,0,0,.128,cream,0,'水流')
    a.animate(0,t=>flow.position.fromArray(point(t)).setZ(.18))
  }
}
export function water(a:Stage){
  a.drum(2.17,-.91,0,1.97,.22,blue,0,'水面')
  const drop=a.ball(2.17,1.85,0,.24,sky,0,'水滴')
  const wave=a.ring(2.17,-.75,0,1,sky,0,'涟漪')
  wave.rotation.x=pi/2
  a.animate(0,t=>{
    drop.position.y=1.85-2.59*(t/.57)**2
    drop.visible=t<.57
    wave.visible=t>.57
    wave.scale.setScalar((t-.57)*4)
  })
}
export function flame(a:Stage){
  a.drum(2.2,-.69,0,.54,1.46,cream,0,'蜡烛')
  a.drum(2.2,.19,0,.042,.3,navy,0,'烛芯')
  for(const i of [0,1]){
    const fire=a.solid(new a.T.ConeGeometry(.49-.2*i,1.43-.6*i,18),i?gold:red,[2.2,1-.22*i,.4*i],0,'火苗')
    a.animate(0,t=>{fire.rotation.z=.21*Math.sin(5*pi*t);fire.scale.y=.96+.14*Math.cos(8*pi*t)})
  }
}
export function field(a:Stage){
  const land=a.group(2.1,.34,0,0,'田埂和农田')
  land.add(a.box(0,0,0,3.13,.26,3.13,wood))
  for(const d of [-1,1])for(const e of [-1,1])land.add(a.box(d*.73,.18,e*.73,1.34,.18,1.34,green))
  a.animate(0,t=>land.rotation.x=.43+1.05*t)
}
export function grain(a:Stage){
  const plant=a.group(2.12,-1.4,0,0,'禾苗')
  plant.add(a.drum(0,1.29,0,.051,2.58,green))
  for(const d of [-1,1])plant.add(a.rod([0,.86,0],[d*.88,1.68,0],.105,green))
  for(const i of range(9)){
    const t=i/8
    plant.add(a.ball(-1.1*t,2.61+.34*Math.sin(pi*t)-.36*t,.11*(i%2),.16,gold))
  }
  a.animate(0,t=>plant.scale.setScalar(.22+.78*t))
}
