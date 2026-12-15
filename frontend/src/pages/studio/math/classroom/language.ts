import { type LessonScene, sky, green, gold, red, cream, navy, blue, wood, violet, colors, pi, range } from './stage.ts'

const bird=(a:Parameters<LessonScene>[0],x:number,y:number,s:number)=>{
  const g=a.group(x,y,.5,s,'飞鸟')
  g.add(a.ball(0,0,0,.29,navy),a.ball(.25,.1,0,.18,cream),a.ball(.39,.1,0,.09,gold))
  for(const d of [-1,1]){
    const wing=a.box(-.18,.12,d*.35,.32,.09,.95,navy)
    g.add(wing)
    a.animate(s,t=>wing.rotation.x=d*Math.cos(8*pi*t)*.63)
  }
  return g
}
const library=(late:boolean):LessonScene=>a=>{
  a.book(-3.1,0,0,gold,0,'阅读区').rotation.x=.65
  for(const i of range(6)){
    const x=i%3*1.62-.6,y=i<3?.8:-1.05
    a.box(x,y-.29,0,1.22,.14,.6,wood,0,'座位')
    if(late||i<4)a.move(a.actor(x,y+1,sky,1,'读者',.55),1,[x,y+.36])
    if(i>=4)a.move(a.actor(x+1,-1.3,red,2,late?'晚间需求待核实':'等座',.52),2,[x,late?y+.4:y+.25,1])
  }
  if(late)a.label('延时后还有人吗？',[0,2.13],2)
  a.captions()
}
const pursuit=(english:boolean):LessonScene=>a=>{
  for(const i of range(2)){
    const y=i?-.98:.98
    a.path([[-4,y-.75],[4,y-.75]],cream)
    const p=a.actor(-3.5,y,i?red:sky,i,i?'奔跑':'走路',.64)
    a.animate(i,t=>{p.position.x=-3.5+t*(i?7:3);p.position.y=y+.14*Math.abs(Math.sin(t*6*pi));p.rotation.z=i?-.32:-.08})
  }
  a.label(english?'the boy who runs':'走 → 奔跑',[1.8,.97],2)
  a.captions()
}
const choices=(english:boolean):LessonScene=>a=>{
  a.path([[-4,0],[-1,0],[2,1.5],[4,1.5]],sky)
  a.path([[-1,0],[2,-1.3],[4,-1.3]],gold,1)
  const p=a.actor(-4,.63,red,0,'选择路径',.55)
  a.animate(0,t=>p.position.x=-4+3*t)
  a.animate(1,t=>{p.position.x+=3*t;p.position.y=.63-1.3*t})
  a.path([[1.8,1.1],[2.45,1.9]],red,2,.09)
  a.path([[1.8,1.9],[2.45,1.1]],red,2,.09)
  a.label(english?'however':'例外',[.2,.03],1)
  a.captions()
}
export const language:Record<string,LessonScene>={
  从动作看心情(a){
    const p=a.actor(0,.15,blue,0,'观察手和头',1.65)
    a.animate(0,t=>{for(const i of [10,12]){p.children[i].position.x=(i===10?-1:1)*(.49-.36*t);p.children[i].position.z=.16+.22*t}})
    a.animate(1,t=>p.rotation.x=.55*t)
    for(const i of range(3))a.move(a.ball(1.11+i*.3,1.4,.5,.105,sky,2,'汗珠'),2,[1.2+i*.3,.8-i*.35])
    a.captions()
  },
  把样子写具体(a){
    a.tree(-3.2,-1.76,0,1.27)
    for(const i of range(5)){
      const g=a.group(-3+i*.48,1.48,.4,0,'柳条')
      for(const j of range(8))g.add(a.ball(.13*Math.sin(j),-j*.36,0,.14,green))
      a.animate(0,t=>g.rotation.z=.26*Math.sin(t*6+i*.33))
    }
    a.label('像',[.36,0],1,.83)
    for(const i of range(3))a.path(range(26).map(j=>[1.7+i*.74+.21*Math.cos(j*.29),1.7-j*.14,.22*Math.sin(j*.29)]),green,2,.12,'绿丝带')
    a.captions()
  },
  边读边提问(a){
    a.tree(2,-1.51,0,1.44)
    for(const i of range(8)){
      const o=a.ball(-3.8+i*.73,-1.28+i%2*.35,.3,.19,wood,i<4?0:1,'湿脚印')
      o.userData.scale.set(1.49,.61,1)
      a.animate(i<4?0:1,t=>o.visible=t>i%4/5)
    }
    a.label('？',[2.6,-.6],1,.86)
    a.ring(1.42,-1.02,.56,.61,gold,2,'脚印在这里消失')
    a.captions()
  },
  概括事情经过(a){
    a.actor(-3,-.36,blue,0,'小林')
    for(const x of [1,2,3]){
      a.drum(x,-.92,-.3,.06,1.64,green)
      for(const j of range(6))a.ball(x+.28*Math.cos(j*pi/3),-.05+.28*Math.sin(j*pi/3),-.3,.2,red)
      a.ball(x,-.05,0,.21,gold)
    }
    const p=a.ball(-2,-1.33,.48,.43,sky,0,'皮球')
    const pole=a.rod([-2.57,-.58,.34],[2.35,-1.46,.47],.08,wood,1,'长杆')
    a.animate(0,t=>p.position.x=-2+3.88*t)
    a.animate(1,t=>pole.position.y=-.24-.78*t)
    a.animate(2,t=>{p.position.x-=3.6*t;pole.position.x=-t*.68})
    a.captions()
  },
  缩写故事(a){
    a.path([[-4,-1],[4,-1]],cream)
    for(const i of range(7)){
      const b=a.book(i*1.16-3.48,-.58,0,i===3?red:sky,i===3?1:0,i===3?'转折':'情节')
      b.rotation.x=.63
      if(i%3)a.animate(2,t=>{b.position.y=-.58+t*2;b.scale.setScalar(.68-.52*t)})
    }
    a.captions()
  },
  景物的动静(a){
    a.box(0,-.74,0,8.8,.13,3.8,blue,0,'湖面')
    a.move(bird(a,-3.9,.4,1),1,[3.8,.65],-1)
    for(const i of range(4)){
      const o=a.ring(0,-.6,0,1,sky,1,'水纹',.035)
      o.rotation.x=pi/2
      a.animate(1,t=>o.scale.setScalar(.1+(i+1)*.38*t))
      a.animate(2,t=>o.scale.multiplyScalar(1-.8*t))
    }
    a.captions()
  },
  点面结合(a){
    for(const i of range(14)){
      const x=i%7*1.13-3.39,y=i<7?.94:-.92
      a.move(a.actor(x,y-.32,colors[i%5],0,'看台观众',.65),0,[x,y,i<7?-.9:.2])
    }
    a.move(a.drum(0,-.24,.8,.46,.26,red,1,'红帽子'),1,[.65,1.66],.83)
    a.ring(0,-.88,.9,1,gold,2,'第一排')
    a.captions()
  },
  文言词义推断:pursuit(false),
  比喻与拟人(a){
    const moon=a.ball(-2.48,0,0,1.03,cream,0,'月亮')
    a.move(moon,0,[-1.2,.6])
    for(const i of range(4))a.ball(-3.57+i*.53,-.42+Math.sin(i)*.22,.91,.62,sky)
    const plate=a.drum(2.28,.55,0,1.07,.2,cream,1,'银盘')
    a.animate(1,t=>plate.rotation.x=1.28*t)
    for(const d of [-1,1])a.move(a.ball(-1.18+.37*d,.68,1,.115,navy,2,'张望'),2,[-.89+.37*d,.68])
    a.captions()
  },
  叙述视角(a){
    a.actor(-3,-.3,sky,0,'我')
    a.actor(3,-.3,red,1,'他')
    for(const d of [-1,1])a.path([[-2.7,.35,.2],[2.8,1.29*d,.2]],gold,0)
    a.move(a.box(0,2,0,.43,3,1.9,wood,2,'遮挡视线'),2,[0,0])
    a.captions()
  },
  说明方法(a){
    a.box(0,.23,0,8,.24,1.3,cream,0,'桥面')
    for(const x of [-4,4])a.box(x,-.45,0,.38,1.57,1.35,wood)
    a.path(range(33).map(i=>[i/4-4,.4+1.46*Math.sin(i*pi/32)]),gold,0,.1)
    a.label('100 m',[0,.9,.6],1)
    for(const x of [-2,2]){
      a.move(a.box(x*1.4,-1.3,0,3.94,.78,1,blue,2,'游泳池'),2,[x,-1.25])
      a.label('50 m',[x,-1.25,.61],2)
    }
    a.captions()
  },
  游记的线索(a){
    for(const i of range(9))a.box(i*.7-3.4,-1.85+i*.31,0,.7,.35,1.6,wood)
    a.size(a.building(3,0,red,1,'山亭'),.72).position.y=1
    a.move(a.actor(-3.55,-1,sky,0,'游人',.55),0,[2.28,1.42])
    a.ball(-2,1.47,0,.6,gold,2,'登高望远')
    a.captions()
  },
  议论文的骨架:library(false),
  小说里的伏笔(a){
    a.ring(-2,.48,0,1.51,cream,0,'旧钟')
    for(const i of range(12))a.ball(-2+1.27*Math.sin(i*pi/6),.48+1.27*Math.cos(i*pi/6),0,.06,cream)
    a.rod([-2,.48,0],[-2.58,1.48,0],.065,gold)
    a.rod([-2,.48,0],[-2.77,.48,0],.085,sky)
    a.move(a.cart(0,-1.2,red,1,'末班车'),1,[3.5,-1.2])
    a.path([[-2,.48],[-2,1.63]],red,2)
    a.label('慢了 5 分钟',[1.48,.94],2)
    a.captions()
  },
  诗歌的意象(a){
    a.ball(2.5,1,-.8,.94,red,0,'落日')
    a.box(0,-1.45,0,8.9,.24,3,blue,0,'江水')
    a.box(-3,-.94,0,2.65,.62,1.2,wood,0,'渡口')
    a.actor(-2.4,.14,cream,1,'送行人',.65)
    const boat=a.group(-.68,-1,0,0,'孤舟')
    boat.add(a.box(0,0,0,1.69,.37,.82,wood),a.drum(0,.86,0,.046,1.66,cream),a.box(.37,.9,0,.7,.86,.07,gold))
    a.move(boat,2,[3.32,-.86],.15)
    a.captions()
  },
  戏剧冲突(a){
    a.building(0,-.65,gold,0,'排练室')
    for(const d of [-1,1])a.move(a.actor(d*3.7,-.5,d>0?red:blue,0,'演员'),1,[d*1.24,-.45,.74])
    a.path([[-.71,1.23],[.23,.61],[-.21,.32],[.67,-.3]],red,2,.1)
    a.captions()
  },
  论证的前提:library(true),
  文言倒装(a){
    for(const [i,v] of ['何','以','知','之'].entries()){
      const x=i*1.9-2.85
      a.ring(x,0,0,.77,colors[i],0,v)
      const o=a.label(v,[x,0,.55],0,1)
      if(i<2)a.move(o,1,[-3.8-x,0],i?1.31:-1.31)
    }
    a.label('凭什么知道这件事？',[0,-2],2)
  },
  '复习 · 多文本阅读'(a){
    a.graph([4,6,9],-3.7,-1.49,2.7,0)
    a.graph([3,7,6],1,-1.49,2.7,1,gold)
    a.path([[-3.72,1.97],[3.72,1.97]],red,2)
    a.captions()
  },
  '复习 · 材料作文':choices(false),
  自我介绍(a){
    const p=a.actor(-2,0,red,0,'Mia',1.48)
    a.move(p,0,[0,0])
    a.animate(1,t=>p.rotation.y=.6*Math.sin(2*pi*t))
    a.label('I am Mia!',[1.7,1.95],2,.74)
    a.captions()
  },
  表达喜好(a){
    a.actor(-2.6,-.1,sky,0,'I',1.4)
    a.path(range(49).map(i=>{
      const t=i*pi/24
      return [.48+1.54*Math.sin(t)**3,.4+1.25*Math.cos(t)-.54*Math.cos(2*t)-.19*Math.cos(3*t)]
    }),red,1,.1,'like')
    for(const i of range(3))a.move(a.fruit(3,i-.9,2),2,[i*.75-.22,.3,.67],.7)
    a.captions()
  },
  描述人物(a){
    a.actor(-1.5,0,violet,0,'She',1.32)
    a.actor(1.5,-.28,green,1,'同学')
    a.move(a.book(-1,.3,.6,red,2,'借书给同学'),2,[1.15,-.46,.73],.44)
    a.captions()
  },
  现在进行时(a){
    for(const d of [-1,1]){
      a.actor(d*1.6,0,d>0?red:green,0,'They',1.3)
      a.move(a.book(d*1.6,-1.34,.86,blue,1,'reading'),1,[d*1.6,-.33,.86]).rotation.x=.65
      const page=a.box(d*1.6,-.17,1,.73,.04,1,cream,2,'翻页')
      a.animate(2,t=>{page.rotation.z=t*pi;page.position.x=d*1.6+.36*Math.cos(t*pi);page.position.y=-.17+.36*Math.sin(t*pi)})
    }
    a.captions()
  },
  一般将来时(a){
    for(const d of [-1,1])a.actor(-3+d*.54,0,sky,0,'We',.84)
    a.building(3,0,green,1,'tomorrow')
    a.move(a.cart(-2.96,-1.16,gold,2,'travel'),2,[2.52,-1.16])
    a.captions()
  },
  一般过去时(a){
    a.actor(-3,0,sky,0,'I')
    a.ring(-1.9,.5,0,.49,gold,1,'球拍')
    a.rod([-2.62,-.31,0],[-2.2,.18,0],.08,cream,1)
    a.box(.62,-.6,0,.1,1.7,2,cream,1,'球网')
    a.move(a.ball(-1.79,.46,.22,.22,green,2,'tennis'),2,[3.7,-1.5],1.66)
    a.captions()
  },
  第三人称单数(a){
    a.actor(-2.5,0,sky,0,'He',1.5)
    for(const i of range(3)){
      const x=.2+i*1.2
      a.move(a.ball(x,-1,0,.31,gold,1,'music'),1,[x,i*.32-.55]).userData.tone=2*i
      a.drum(x+.26,i*.32+.16,0,.055,1.49,gold,1)
    }
    a.path([[-.4,-1.36],[3.4,1.56]],red,2,.095,'doesn’t like')
    a.captions()
  },
  频率副词(a){
    for(const [i,n] of [7,5,0].entries()){
      a.label(a.labels[i],[-3.29,1.47-i*1.47],i)
      for(const j of range(7)){
        const x=j*.92-1.82,y=1.47-i*1.47
        a.ring(x,y,0,.37,cream,i,'一天')
        if(j<n)a.move(a.ball(x,y+1,.06,.24,gold,i,'发生一次'),i,[x,y])
      }
    }
  },
  现在完成时(a){
    a.building(3,0,red,0,'Xi’an')
    a.actor(-3,.3,green,0,'I')
    for(const i of range(2)){
      a.move(a.cart(-3,-.56-i,colors[i],1+i,'访问西安'),1+i,[2+i,-.56-i],.15)
      a.label(String(i+1),[0,.81-i],1+i)
    }
    a.captions()
  },
  被动语态(a){
    a.box(-3,0,0,1.93,2.67,.13,cream,0,'Paper')
    a.tree(3,-1.55,1,1.12)
    for(const i of range(4))a.move(a.drum(3,-.81,0,.13,1.35,wood,2,'wood'),2,[-1.34,.92-i*.58]).rotation.z=pi/2
    a.captions()
  },
  定语从句:pursuit(true),
  句子主干(a){
    a.tree(2.72,-1.88,0,1.29)
    a.move(bird(a,-3,1.26,0),1,[1.36,.88])
    for(const i of range(6)){
      const twig=a.rod([-.95,0,.64],[.95,0,.64],.068,wood,1,'树枝')
      a.move(twig,1,[1.65,.33-.1*i],.76)
      twig.rotation.y=i*.66
    }
    for(const x of [1.33,1.75])a.ball(x,.47,.75,.2,cream,2,'鸟蛋')
    a.captions()
  },
  非谓语表目的(a){
    for(const i of range(5))a.book(2,i*.34-.89,0,colors[i],0,'每天阅读')
    a.actor(-1.65,0,red,1,'I',1.36)
    a.move(a.book(2,1,0,gold,2,'read'),2,[-1.65,-.4,.95],.51).rotation.x=.6
    a.captions()
  },
  条件状语从句(a){
    a.building(2,0,red,0,'home')
    for(const i of range(18))a.move(a.ball(-4+i%6*.75,1.86-i%3*.35,0,.09,sky,1,'rain'),1,[-4+i%6*.75,-1.39+Math.floor(i/6)*.85])
    a.move(a.actor(-3,-.31,gold,0,'stay home',.78),2,[2,-.31,1.35])
    a.captions()
  },
  名词性从句(a){
    a.actor(-3,0,violet,0,'she',1.3)
    for(const i of range(11))a.move(a.box(-2,.65,0,.17,.31+1.37*Math.abs(Math.sin(i)),.26,sky,1,'她的话'),1,[i*.36-1,.46])
    a.ring(.82,.46,.3,1.98,gold,2,'主语从句').userData.scale.set(1.23,.71,1)
    a.captions()
  },
  '复习 · 阅读转折':choices(true),
  '复习 · 读后续写'(a){
    a.tree(2.65,-1.61,0,1.3)
    a.actor(-2.6,-.47,red,0,'取回风筝')
    const kite=a.box(2.4,1.65,.46,.92,.92,.12,gold,0,'kite')
    kite.rotation.z=pi/4
    a.rod([-2.25,-.73,.48],[2.44,1.65,.48],.06,wood,1,'长杆')
    a.move(kite,2,[-1.72,.28,.54],.66)
    a.captions()
  },
}
