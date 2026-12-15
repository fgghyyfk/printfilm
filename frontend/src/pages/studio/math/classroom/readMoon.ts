import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { boat } from './recognitionAutumn.ts'

type Stage=Parameters<LessonScene>[0]

export const readMoon:[string,Entry[]][]=[
  ['第7单元',[
    ['船和小小的船读起来有什么不同','看船 水上有一条船，先用一个字说出它是什么。','比一比 又来了一条船。和旁边的船一比，这条船真小。','再读 加上小小的，读小小的船。把小字说两遍，让人感觉它又小又可爱。',littleBoat],
    ['弯弯的月儿和弯弯的小河','抬头 月儿的两头翘起来。用弯弯的形容它的样子。','低头 再看小河，河道转来转去，也可以用弯弯的。','仿说 一个在天上，一个在地上，形状却有相似的地方。你还能说弯弯的什么？',curves],
    ['闪闪的星星和蓝蓝的天','看星 星星一亮一暗，读闪闪的星星。闪闪写出了亮光的变化。','看天 夜空一片深蓝。蓝蓝写的是颜色。','搭配 闪闪的可以接灯光，蓝蓝的可以接大海。选一个词，说说你见过的景物。',nightSky],
    ['把月亮想象成一条船','相像 一弯月亮两头尖，像条小船。','想象 假如小朋友能坐进这条船，就能在星星中间穿行。','辨别 月亮像小船，是因为它们形状相似。坐在月亮上看星星，是诗里的想象。',moonRide],
    ['按看到的顺序背小小的船','远看 抬头看月亮，先想它像什么，哪两处是尖尖的。','换位置 再想象自己坐进船里。现在是从哪里往外看呢？','接着背 眼前有星星和天空。先说月和船，再说人和看到的景物，试着背出整首儿歌。',recallMoon],
    ['怎样判断影子在前还是在后','以我为准 小朋友背朝我们，脚尖和箭头指向前方。','光从身后 照过来的光被身体挡住，影子落在前面。','光从前面 太阳转到前面，影子转到后面。要先看清小朋友面朝哪儿。',shade(false)],
    ['影子怎样从左边跑到右边','找左右 小朋友和我们朝向相同，先伸出左手，再伸出右手。','看左边 太阳在右边，影子落到身体左边。','看右边 太阳换到左边，影子也换到了右边。试着把太阳和影子的位置一起说出来。',shade(true)],
    ['为什么说影子像小黑狗','看颜色 地上有一块暗暗的影子，和旁边的小黑狗颜色相近。','看动作 小朋友走，影子也跟着移动。小黑狗也跟在后面跑。','说相同 颜色相近，又都跟着人走，所以诗里把影子比作小黑狗。你还想到什么？',following],
    ['常常跟着和常常陪着','跟着 走到有阳光的地方，影子和脚连在一起，人走它也走。','陪着 小朋友停下来，影子也安静地停在旁边，就像有朋友在陪伴。','体会 常常表示很多时候。走进光线很暗的地方，还能像刚才那样看清影子吗？',companion],
    ['座位前后左右是谁','参照 中间穿黄衣的是我，朝着黑板坐。先从我的座位向前看。','前后 前面是小雨，后面是小山。','左右 左边是小禾，右边是小文。换个朝向，再说说同学的位置。',seats(0).demo,{control:['转身次数',0,3,0],calculate:seats}],
    ['双手会做工是什么意思','观察 桌上有两摞积木，中间缺一块横板。','试一试 两只手把横板拿起来，对齐两边再放下。','说动作 拿、对齐、放下，都是双手做的事。说说你用自己的手还会做什么。',building(0)],
    ['动手之前为什么要想','遇到问题 桥墩离得很远，手边有两块长短不同的木板。','比较 把短木板往中间放，看看两头能不能同时搭在桥墩上。','思考 先想清要跨多宽，选一块更长的木板。只顾动手不想办法，可能会遇到什么困难？',building(1)],
    ['只想不做能搭好桥吗','计划 两个桥墩已经摆好。先想象木板该放在哪里。','对照 虚线画出了计划，木板还在旁边。玩具小车可以开过去了吗？','实践 真正把木板放上去，桥才接通。说说为什么有了想法还要动手。',building(2)],
    ['又动手又动脑才能做好','思考 怎样让小车过河？先选一块能跨过河面的木板。','动手 再把木板架稳，推着小车过桥。','表达 试着用又和又，说说搭桥用到了哪两件宝。再用才能说清这样做的结果。',building(3)],
    ['从两件宝的分工背到合作','两件宝 先伸出两只手，再想想是谁在出主意。按双手、大脑的顺序回忆。','两种情况 先说只动手不思考会怎样，再说只想不动手会怎样。两个句子的顺序正好换了过来。','合起来 最后把想法变成做法。试着按两件宝、两种情况、一起用的顺序背诵。',building(4)],
  ]],
]

function littleBoat(a:Stage){
  a.box(0,-1.21,-.24,8.49,.18,2.31,blue,0,'水面')
  const large=a.size(boat(a,-2.91,-.42),1.4)
  a.move(large,0,[-1.82,-.42])
  const small=a.size(boat(a,3.62,-.83),.63)
  small.userData.phase=1
  a.move(small,1,[1.99,-.83])
  a.label('小小的船',[2.06,.86],2)
  a.captions()
}
export function crescent(a:Stage,s:number){
  const shape=new a.T.Shape()
  shape.moveTo(-1.91,.41).quadraticCurveTo(0,-2.54,1.91,.41).quadraticCurveTo(0,-.92,-1.91,.41)
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.34,bevelEnabled:false}),gold,[0,.38,0],s,'弯弯的月儿')
}
function curves(a:Stage){
  const moon=crescent(a,0)
  a.move(moon,0,[-1.99,1.59])
  for(const d of range(6)){
    a.path(range(35).map(i=>[.86+.22*d+1.16*Math.sin(i*.22),1.97-i*.097,.047*d]),d%2?blue:sky,1,.138,'弯弯的小河')
  }
  a.label('弯弯的月儿',[-2.07,-.94],2)
  a.label('弯弯的小河',[2.08,-1.74],2)
  a.captions()
}
function stars(a:Stage,s:number){
  for(const i of range(19)){
    const x=-3.81+(i*2.94)%7.71,y=2-(i*.87)%3.5
    const star=a.group(x,y,-.67,s,'星星')
    star.add(a.ball(0,0,0,.081,cream),a.drum(0,0,0,.018,.51,cream),a.box(0,0,0,.36,.029,.021,cream))
    a.animate(s,t=>star.scale.setScalar(.63+.37*Math.cos(6*pi*t+i)))
  }
}
function nightSky(a:Stage){
  stars(a,0)
  a.box(0,.27,-1,8.49,4.17,.12,blue,1,'蓝蓝的天')
  for(const i of range(3))a.path(range(51).map(j=>[-4.19+.166*j,-.79-i*.44+.17*Math.sin(j*.61),.13]),sky,2,.067,'蓝蓝的大海')
  a.captions()
}
function moonRide(a:Stage){
  stars(a,0)
  a.box(0,.31,-1.46,8.42,4.23,.14,navy,0,'星空')
  const moon=crescent(a,0)
  const passenger=a.actor(-2.16,.86,red,1,'想象坐进月亮',.58)
  a.actions.push((s,t)=>{
    const x=s===0?-2.16:-2.16+4.16*(s===1?t:1)
    const y=.43+.34*Math.sin(1.31*x)
    moon.position.set(x,y,.23)
    passenger.position.set(x,y+.21,0)
    passenger.rotation.y=1.28
    moon.rotation.z=s===0?.31*(1-t):.12*Math.sin(3*pi*t)
  })
  const ship=a.size(boat(a,-3.18,-.85),.86)
  ship.userData.phase=2
  a.move(ship,2,[-1.95,-.85])
  a.captions()
}
function recallMoon(a:Stage){
  const moon=crescent(a,0)
  a.animate(0,t=>moon.rotation.z=.58*(1-t))
  for(const d of [-1,1])a.ring(1.89*d,.79,.23,.21,sky,0,'尖尖的两头')
  const p=a.actor(0,1.41,green,1,'坐在船里',.56)
  a.move(p,1,[0,.43,-.24])
  p.rotation.y=pi
  stars(a,2)
  a.box(0,.23,-1.02,8.39,4.16,.12,blue,2,'蓝天')
  a.captions()
}
// 在倾斜的地面上观察影子，局部负 Z 轴指向人物正前方。
function silhouette(a:Stage,s:number){
  const g=a.group(0,.09,0,s,'地上的影子')
  g.add(a.drum(0,0,-1.86,.35,.021,navy),a.box(0,0,-1.2,.61,.02,.84,navy))
  for(const d of [-1,1])g.add(a.box(.18*d,0,-.42,.19,.021,.91,navy),a.rod([.24*d,0,-1.48],[d*.48,0,-.98],.089,navy))
  return g
}
function shade(horizontal:boolean):LessonScene{
  return a=>{
    const stage=a.group(0,-.19,0,0,'地面')
    stage.rotation.x=.72
    const child=a.actor(0,.74,gold,0,'背对我们')
    child.scale.setScalar(.6)
    child.rotation.y=pi
    stage.add(a.box(0,0,0,7.71,.1,5.27,0x42ad87),child)
    const shadow=silhouette(a,0)
    const sun=a.ball(0,1.27,0,.33,gold,0,'太阳')
    stage.add(shadow,sun)
    a.actions.push((s,t)=>{
      const angle=(horizontal?pi/2:0)+(s===2?pi*t:0)
      const x=Math.sin(angle),z=-Math.cos(angle)
      const k=s===0?0:s===1?t:1
      sun.position.set(x*2.81,1.27,-z*1.93)
      sun.visible=s>0
      shadow.rotation.y=angle
      shadow.scale.setScalar(k)
    })
    a.path([[-.36,1.22],[0,1.71],[.36,1.22]],cream,0,.069,'面朝前方')
    for(const d of [-1,1])a.label(horizontal?d<0?'左':'右':d<0?'后':'前',horizontal?[3.93*d,-.8]:[-1.14,1.51*d],0,.53)
    a.captions()
  }
}
function walking(a:Stage){
  const stage=a.group(-1.56,-.67,0,0,'脚和影子连在一起')
  const child=a.actor(0,.74,red)
  child.scale.setScalar(.64)
  child.rotation.y=1.19
  const shadow=silhouette(a,0)
  shadow.rotation.y=pi*.66
  stage.add(shadow,child)
  stage.rotation.x=.41
  a.move(stage,1,[2.87,-.67])
  return shadow
}
function following(a:Stage){
  walking(a)
  const dog=a.group(-3.74,.22,0,0,'跟着小朋友的小黑狗')
  dog.add(a.ball(0,0,0,.46,navy),a.ball(.46,.32,0,.39,navy),a.ball(.72,.39,.24,.062,cream),a.ball(.41,.54,.28,.18,navy))
  for(const d of [-1,1])dog.add(a.drum(d*.26,-.48,0,.094,.62,navy))
  const tail=a.rod([-.39,0,0],[-.85,.61,0],.109,navy)
  dog.add(tail)
  a.animate(1,t=>{dog.position.x=-3.69+3.66*t;dog.position.y=.22+.21*Math.sin(t*6*pi)**2;tail.rotation.z=.66+.54*Math.sin(t*6*pi)})
  a.label('跟着我',[1.24,1.67],2)
  a.captions()
}
function companion(a:Stage){
  const shadow=walking(a)
  const sun=a.ball(3.21,1.36,-.73,.64,gold,0,'阳光')
  const cover=a.group(1.83,1.91,0,2,'遮住阳光的云')
  for(const j of [-1,0,1])cover.add(a.ball(j*.69,0,0,j?.59:.84,cream))
  a.animate(2,t=>{
    cover.position.set(1.56+t*1.6,1.91-.55*t,0)
    sun.scale.setScalar(1-t)
    shadow.scale.setScalar(1-.97*t)
  })
  a.captions()
}
function seats(n:number):{steps:[string,string,string],demo:LessonScene}{
  const names=['小雨','小文','小山','小禾']
  const place=['黑板','右手边的窗户','后墙','左手边的书架']
  return {steps:[
    n===0?'中间穿黄衣的是我，朝着黑板坐。先从我的座位向前看。':'从面向黑板开始，向右转'+n+'次，每次转四分之一圈。现在我朝着'+place[n]+'。',
    '前面是'+names[n]+'，后面是'+names[(n+2)%4]+'。',
    '左边是'+names[(n+3)%4]+'，右边是'+names[(n+1)%4]+'。换个朝向，再说说同学的位置。',
  ],demo:a=>{
    a.box(0,2.09,0,4,.52,.19,0x237059,0,'黑板')
    a.label('黑板',[0,2.09,.19],0,.36)
    a.box(4.01,.28,0,.69,1.88,.11,sky,0,'窗户')
    for(const j of range(3))a.box(-3.98,.86-.66*j,0,.72,.09,.32,wood,0,'书架')
    const pupil=a.actor(0,.16,gold,0,'我',.53)
    const arrow=a.group(0,.17,.43,0,'我的正前方')
    arrow.add(a.solid(new a.T.ConeGeometry(.21,.38,4),gold,[0,.84,0],0))
    a.animate(0,t=>{arrow.rotation.z=-t*n*pi/2;pupil.rotation.y=pi-t*n*pi/2})
    for(const i of range(4)){
      const x=Math.sin(i*pi/2)*2.66,y=.16+1.42*Math.cos(i*pi/2),s=(n+i)%2===0?1:2
      a.actor(x,y,sky,s,names[i],.44).rotation.y=pi
      a.label(names[i],[x+.79,y],s,.42)
      a.label('前右后左'[(i+4-n)%4],[x-.69,y],s,.4,'#ffd372')
    }
    a.captions()
  }}
}
function building(n:number):LessonScene{
  return a=>{
    for(const d of [-1,1])a.box(1.76*d,-1.12,0,.83,1.36,1.37,wood,0,'桥墩')
    a.box(0,-1.77,0,7.99,.11,1.91,blue,0,'河水')
    if(n===0){
      const slab=a.box(0,1.53,0,4.49,.27,1.37,gold,0,'横板')
      a.move(slab,1,[0,-.29])
      for(const d of [-1,1]){
        const hand=a.group(d*2.04,1.67,.64,1,'手指握住木板')
        hand.add(a.ball(0,0,0,.26,cream))
        for(const j of range(4))hand.add(a.drum(j*.109-.16,-.21,.17,.057,.44,cream))
        a.move(hand,1,[d*2.04,-.16])
      }
      a.path([[-2.22,-.47,.87],[2.22,-.47,.87]],green,2,.04,'对齐')
    }else if(n===4){
      const plan=a.box(-1.71,1.47,0,3.12,.21,1.24,red,0,'只动手，板太短')
      a.animate(1,t=>{plan.position.y=1.47-t*2.42;plan.position.x=-1.71+t*1.71;plan.rotation.z=-.93*t})
      const deck=a.box(2.08,1.36,.82,4.38,.26,1.38,gold,1,'有了想法还要行动')
      a.move(deck,2,[0,-.29,.82])
      a.animate(2,t=>plan.scale.setScalar(1-t))
      a.label('一起用',[0,1.51],2)
    }else{
      const compare=n===1
      if(compare){
        const short=a.box(-2.81,1.34,0,2.02,.28,1.23,red,0,'太短')
        a.move(short,1,[0,-.29])
        a.animate(2,t=>{short.rotation.z=-1.19*t;short.position.y-=t*1.22})
      }else for(const i of range(8))a.box(-1.96+i*.56,-.29,.76,.36,.05,.051,cream,0,'计划的位置')
      const deck=a.box(1.52,1.37,0,4.48,.28,1.48,gold,0,'木板')
      a.animate(n===3?1:2,t=>{
        const u=Math.min(1,t*1.96)
        deck.position.set(1.52*(1-u),1.37-1.66*u,0)
      })
      if(!compare){
        const car=a.size(a.cart(-2.94,.27,red,0,'小车'),.56)
        for(const d of [-1,1])a.box(d*3.16,-.99,0,1.93,1.68,1.24,wood,0,'河岸')
        a.animate(n===3?1:2,t=>car.position.set(-2.94+(n===3?5.62:1.17)*Math.max(0,t*2-1),.17,.34))
        if(n===3)a.label('又动手　又动脑',[0,1.61],2)
      }
    }
    a.captions()
  }
}
