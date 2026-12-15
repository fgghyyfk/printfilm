import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,red,cream,blue,wood,violet,navy,pi,range } from './stage.ts'
import { flower,paired,pet,toyBear } from './englishThree.ts'
import { clock,bird } from './recognitionPinyin.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { orange } from './pepGarden.ts'

type Stage=Parameters<LessonScene>[0]
function leaves(a:Stage,x:number,y:number,s:number){
  const stem=a.group(x,y,.31,s,'seedling')
  stem.add(a.drum(0,.47,0,.056,.91,green))
  for(const d of [-1,1]){
    const leaf=a.ball(.33*d,.9,.06,.21,green)
    leaf.scale.x=2.06;leaf.rotation.z=d*.48;stem.add(leaf)
  }
  a.animate(s,t=>stem.scale.setScalar(t))
}
export function bee(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,.8,s,'bee')
  const belly=a.ball(0,0,0,.39,gold)
  belly.scale.x=1.42
  g.add(belly,a.ball(-.54,.09,0,.26,navy),a.ball(-.61,.14,.25,.04,cream))
  for(const d of [-1,1]){
    const stripe=a.drum(d*.17,0,0,.394,.11,navy)
    stripe.rotation.z=pi/2;g.add(stripe)
    for(const j of [0,1]){
      const wing=a.ball(j*.56-.24,.36,.27*d,.21,cream)
      wing.scale.y=1.72;g.add(wing)
      a.animate(s,t=>wing.rotation.x=d*(.74+.63*Math.sin(12*pi*t)))
    }
    for(const j of [-1,0,1])g.add(a.rod([j*.29,-.2,.17*d],[j*.42,-.64,.44*d],.031,navy))
  }
  return g
}
function sprout(a:Stage){
  const tree=a.tree(-.46,-1.66)
  a.animate(0,t=>tree.scale.setScalar(.32+.52*t))
  for(const i of range(3))a.drum(-.46,-1.48+i*.21,-.7,.19,.19,gold,1,'wrap')
  a.animate(2,t=>tree.scale.setScalar(.84+.61*t))
  for(const d of [-1,1]){
    a.actor(3.12*d,-.59,sky,0,'family',.94)
    for(const i of range(3))a.ball(-1.86*d-i*.27,1.29+i*.42,0,.08,cream,1,'snow')
    a.move(a.fruit(-.46+d*.87,1.12,2),2,[d*2.62,-.64],.51)
  }
}
function flip(a:Stage){
  const book=a.group(0,.16,-.64,0,'book')
  for(const d of [-1,1])book.add(a.box(d*1.68,0,0,3.32,3.21,.23,cream))
  book.add(a.drum(0,0,0,.072,3.29,wood))
  const dot=a.move(a.ball(-3.91,.16,.12,.71,gold,0,'yellow'),0,[-1.68,.16])
  const duck=a.move(a.size(bird(a,3.32,.06,gold,true),.92),1,[1.57,.06])
  const leaf=a.group(0,.16,.92,2,'turn the page')
  leaf.add(a.box(1.68,0,0,3.32,3.21,.06,0xc9e7eb))
  a.animate(2,t=>leaf.rotation.y=-pi*t)
  a.move(a.fruit(3.8,.12,2),2,[1.69,.12,1.31])
  a.move(a.ball(-3.6,.16,1.23,.68,red,2,'red'),2,[-1.68,.16])
  a.animate(2,t=>{duck.visible=t<.45;dot.visible=t<.56})
}
function signal(a:Stage){
  a.box(-2.91,.35,0,1.32,4.11,.69,navy,0,'signal')
  for(const [i,c] of [0xff3527,0xffd729,0x15dd62].entries()){
    const light=a.ball(-2.91,1.57-i*1.22,.37,.51,c,i,['stop','careful','go'][i])
    a.actions.push(s=>light.visible=s===i)
  }
  a.rod([-1.72,-1.04,0],[4.09,-1.04,0],.049,cream,0,'road')
  a.move(a.cart(-.52,-.42,blue,0,'car'),2,[3.13,-.42])
}
function countdown(a:Stage){
  const kid=a.actor(0,-.51,sky,0,'jump',1.04)
  for(const i of range(5)){
    const x=(i-2)*1.41
    a.label(String(5-i),[x,2],0,.62)
    const pointer=a.ring(x,2,.4,.44,gold,0,'countdown')
    a.actions.push((s,t)=>pointer.visible=(s===0?Math.min(2,Math.floor(t*3)):s===1?t<.5?3:4:-1)===i)
  }
  a.animate(2,t=>kid.position.y=-.51+1.13*Math.sin(pi*t))
}
function pairedDots(a:Stage,n:number,x:number,s:number){
  for(const i of range(n)){
    const col=i%2,row=Math.floor(i/2)
    const ball=a.ball(x+(col?1:-1)*.44,1.66-row*.73,.26,.27,sky,s,'dot')
    a.animate(s,t=>ball.visible=t*n>=i)
    if(col)a.rod([x-.32,1.66-row*.73,0],[x+.32,1.66-row*.73,0],.06,gold,s,'pair')
  }
}
function card(a:Stage){
  const paper=a.group(-1.48,.06,0,0,'birthday card')
  paper.add(a.box(0,0,0,3.29,3.55,.16,cream))
  for(const d of [-1,1]){
    paper.add(a.ball(d*.99,.84,.19,.33,d===1?sky:red))
    paper.add(a.rod([d*.99,.51,.19],[d*.77,-.61,.19],.021,wood))
  }
  const num=a.label('7',[-1.48,.61,.2],0,1.34,'#b23b2a')
  const wishes=a.label('Happy birthday!',[-1.48,-.83,.2],1,.44,'#1b556b')
  a.actor(3.23,-.23,green,2,'friend',1.23)
  for(const obj of [paper,num,wishes])a.move(obj,2,[.94,obj.position.y],.41)
}
export const storiesB:[string,Entry[]][]=[
  ['Unit 4',[
    talk('不喜欢时怎样接话','Do you like oranges?|右边的小朋友递来橙子。听清问的是哪种水果。',"No, I don't.|左边摇头。礼貌地表示不喜欢，注意回答中的否定词。",'I like apples. And you?|红苹果换上来了。说出自己喜欢的，再反问对方。',a=>{
      const [left]=paired(a)
      const fruit=a.ball(2.13,-.29,.51,.44,orange,0,'orange')
      a.move(fruit,0,[-1.19,-.29],.57)
      a.animate(1,t=>{left.rotation.y=.72+.51*Math.sin(3*pi*t);fruit.position.x+=3.32*t})
      a.move(a.fruit(-2.14,-.42,2),2,[-.41,.19],.54)
    }),
    talk('看外形说水果','Grapes are small.|先看一串里的每一粒葡萄，注意描述大小的词。','Bananas are long.|比较弯弯的香蕉，换成表示长的形容词。','Oranges are round.|看圆圆的橙子。换一种水果，再换一个形容词。',a=>{
      for(const i of [0,1,2])for(const j of range(3-i))a.ball(-2.78+.47*(j-1+.5*i),.46-.46*i,0,.27,violet,0,'grapes')
      const banana=a.solid(new a.T.TorusGeometry(.89,.21,12,36,2.31),gold,[0,.67,0],1,'banana')
      a.animate(1,t=>banana.rotation.z=-1.31-1.41*t)
      a.move(a.ball(2.74,1.56,0,.78,orange,2,'orange'),2,[2.74,.08])
    }),
    talk('读短文 · 找代词指谁','Look at the trees.|先找出两棵树。观察树上的苹果。','We can water them.|水滴落在树根旁。这里的它们指前面的树。','They give us apples.|苹果来到人手里。注意同样是树，做动作时换了哪个词。',a=>{
      a.actor(0,-.4,blue,0,'us',1.13)
      for(const d of [-1,1]){
        a.tree(2.62*d,-1.49,0,1.26)
        for(const i of range(4))a.move(a.ball(1.64*d,.19+i*.28,.15,.088,sky,1,'water'),1,[2.62*d+i*.17,-1.44])
        a.move(a.fruit(2.22*d,.84),2,[d*.64,-.67],.21)
      }
    }),
    talk('项目 · 搭一个纸花园','Fold the paper.|先把底板展开，立起折边。想想花草种在哪里。','Here are my flowers.|把两朵花立起来。花不止一朵，读出词尾。','My trees need sun and water.|用树和太阳补全花园，再向朋友介绍树需要什么。',a=>{
      a.box(0,-1.34,0,7,.13,2.46,cream,0,'base')
      const panel=a.group(0,-1.31,-1.14,0,'fold')
      panel.add(a.box(0,1.34,0,7,2.68,.11,0x24675f))
      a.animate(0,t=>panel.rotation.x=-pi*(1-t)/2)
      for(const d of [-1,1]){
        a.move(flower(a,d*.93,-.62,1,d===1?gold:red),1,[d*.93,.51])
        a.tree(d*2.58,-1.22,2,1.06)
      }
      a.ball(0,1.95,0,.41,gold,2,'sun')
    }),
    talk('阅读 · 苹果树的自述','I am a young tree.|故事里的我是小树。看看它现在有多高。','My family keeps me warm.|天气变冷，树干裹上了保暖材料。谁在帮助谁？','Now I give them fruit.|树长大了，苹果送给了家人。换成树的口气讲一遍。',sprout),
  ]],
  ['Unit 5',[
    talk('说出喜欢的几种颜色','What colours do you like?|指着颜料提问。这里可以一次选几种颜色。','I like pink and red.|选中的两种颜色移到中间，用一个词把它们连起来。','Let us draw some flowers.|照着你选的颜色画花。再和朋友交换角色。',a=>{
      for(const [i,c] of [0xff96bf,red,blue].entries()){
        const dot=a.ball((i-1)*2.87,.94,0,.52,c,0,'paint')
        if(i!==2){
          a.move(dot,1,[(i-.5)*1.86,1.76])
          a.size(flower(a,(i-.5)*1.86,-.03,2,c),.84)
        }
      }
    }),
    talk('颜色口令 · 转身和起跳','Turn around for white.|先看白色。听口令，原地转一圈。','Jump for orange.|颜色换成了橙色。听到跳的指令就跳一下。','Jump for red too.|红色也对应跳。试着只看颜色做动作。',a=>{
      const kid=a.actor(.41,-.46,sky,0,'child',1.08)
      for(const [i,c] of [cream,orange,red].entries()){
        const dot=a.ball(-2.46,.37,0,.69,c,i,'colour')
        a.actions.push(s=>dot.visible=s===i)
      }
      a.animate(0,t=>kid.rotation.y=2*pi*t)
      a.actions.push((s,t)=>kid.position.y=-.46+(s===0?0:1.21*Math.sin(pi*t)))
    }),
    talk('读图 · 颜色传递的信息','Red means stop here.|观察示意灯。红色亮起时小车停住。','Yellow means be careful.|黄色在这个例子里提醒我们小心。','Green means go here.|绿色亮了，看看小车的变化。离开这个场景，颜色也可能有别的意思。',signal),
    talk('读图 · 蓝色和再次利用','Look at the blue sign.|看蓝色的循环图案。先猜猜它想告诉我们什么。','Here is an empty cup.|找来一个干净的空杯子。还能拿它做什么？','Use it again.|把杯子当作笔筒。这里的再次利用指给旧物找到新用途。',a=>{
      const sign=a.group(-2.12,.19,0,0,'reuse')
      for(const i of range(3)){
        const arc=a.solid(new a.T.TorusGeometry(.89,.106,10,29,1.51),sky,[0,0,0],0)
        const end=i*2*pi/3
        arc.rotation.z=end-1.51
        const tip=a.solid(new a.T.ConeGeometry(.29,.46,3),sky,[.89*Math.cos(end),.89*Math.sin(end),0],0)
        tip.rotation.z=end;sign.add(arc,tip)
      }
      a.animate(0,t=>sign.rotation.z=2*pi*t/3)
      a.drum(1.83,-.64,0,.71,1.36,blue,1,'cup')
      for(const i of range(3)){
        const pen=a.drum(1.36+.47*i,1.61,0,.11,1.89,[gold,red,green][i],2,'pencil')
        pen.rotation.z=(1-i)*.19;a.move(pen,2,[pen.position.x,.36])
      }
    }),
    talk('项目 · 翻页找相同的颜色','My first colour is yellow.|左页放上喜欢的黄色，右页空着。','A duck can be yellow.|放入一只黄鸭，读颜色和物品的搭配。','Red is for this apple.|再翻一页。看着苹果和红色圆点，换你来介绍。',flip),
    talk('阅读 · 花开时谁来访','I am a green plant.|先找绿色的茎和叶。听故事时，我指这棵植物。','My flower is yellow.|花瓣展开，读出新出现的颜色。','The bee is yellow and black.|看看来采食的蜜蜂，观察它身上相间的两种颜色。',a=>{
      leaves(a,-1.76,-1.56,0);flower(a,-1.76,.41,1,gold)
      a.move(bee(a,3.17,1.29,2),2,[-.21,.47],.41)
    }),
    talk('阅读 · 从种子到新芽','The flower turns brown.|花盘变成棕色。找一找里面的种子。','The seeds fall.|种子落地了。留意复数，看看有几粒。','New plants grow.|小芽长起来了。故事里说的孩子们指哪些新生命？',a=>{
      a.drum(-2.38,-.31,0,.094,2.08,green,0,'stem')
      a.ball(-2.38,.82,0,.87,wood,0,'seed head')
      a.box(0,-1.57,0,7.42,.43,1.2,wood,0,'soil')
      for(const i of range(3)){
        const x=-.44+i*1.62
        a.move(a.ball(-2.67+.31*i,.81,.86,.121,navy,0,'seed'),1,[x,-1.33,.43],.63)
        leaves(a,x,-1.32,2)
      }
    }),
  ]],
  ['Unit 6',[
    talk('顺数和倒数','Five, four, three.|看数字从大到小排列。手指跟着金圈移动。','Two, one.|继续往小数，听到一就准备起跳。','Jump!|动作完成后，试试从一顺数回五。',countdown),
    talk('购物清单 · 问数量','How many apples do we need?|看购物篮，问数量时要说出数的是什么。','We need two apples.|数着放进两个苹果。答句里把数量放在物品前。','And one orange, please.|再加一个橙子。比较一个和两个后面的名词形式。',a=>{
      a.box(0,-1.28,0,4.78,.24,1.71,wood,0,'basket')
      for(const d of [-1,1])a.rod([2.31*d,-1.28,0],[2.86*d,.52,0],.12,wood,0,'basket')
      for(const i of [0,1])a.move(a.size(a.fruit(-1.51+i*1.21,1.41),1.36),1,[-1.51+i*1.21,-.73])
      a.move(a.ball(2.91,1.46,.39,.56,orange,2,'orange'),2,[1.13,-.58],.32)
    }),
    talk('在商店付钱','How much is it?|要问价钱。看看小汽车的价签，这次问的不是有几辆车。','It is ten yuan.|把十元拆成两份，每份五元。数钱时元的说法不变。','Here you are.|把钱递到柜台上，跟着说给您。',a=>{
      a.cart(1.98,.28);a.label('¥10',[2.09,1.64],0,.67)
      a.box(1.79,-.51,0,4.23,.22,1.79,wood,0,'counter')
      for(const i of [0,1]){
        const x=-3.03+i*1.29
        const coin=a.drum(x,.64,0,.54,.15,gold,1,'5 yuan')
        coin.rotation.x=pi/2
        a.move(coin,2,[x+3.86,-1.26])
        a.move(a.label('5',[x,.64,.26],1,.56,'#2c3841'),2,[x+3.86,-1.26])
      }
    }),
    talk('找规律 · 两个一组','Count in pairs.|把五个点两个一组，哪一个没有伙伴？','Five is odd.|有一个点落单，五是奇数。再往下看七和九也有同样的特点。','Six is even.|右边六个点恰好两两配对。试着继续说八和十。',a=>{
      pairedDots(a,5,-1.89,0);a.ring(-2.33,.2,.77,.39,gold,1,'one left')
      a.label('1  3  5  7  9',[-1.96,-1.04],1,.54)
      pairedDots(a,6,1.89,2);a.label('2  4  6  8  10',[1.96,-1.04],2,.54)
    }),
    talk('数身体部位 · 猜小动物','It has one head.|先看头和身体。只凭这一条，能猜出它是什么吗？','It has six legs.|两边各有三条腿，一共六条。','It has four wings.|再数翅膀，前后两对。看看它是不是一只蜜蜂。',a=>{
      const insect=a.size(bee(a,0,0,0),2.23)
      a.actions.push(s=>insect.children.forEach(o=>{
        if(o.position.y<0)o.visible=s>=1
        if(o.position.y>.25)o.visible=s===2
      }))
      a.animate(1,t=>insect.rotation.x=-.82*t)
      a.animate(2,t=>insect.rotation.x+=2.09*t)
    }),
    talk('读邀请 · 分清岁数和时间','My party is at three.|先看钟。三表示聚会开始的时间。','I am seven today.|再数蛋糕上的蜡烛，七才表示年龄。','See you at three!|约好三点见。英语中说在几点钟，用哪个小词？',a=>{
      clock(a,3)
      a.drum(-2.09,-.83,0,1.44,.72,wood,1,'cake')
      for(const i of range(7)){
        const x=-3.23+.38*i
        a.drum(x,-.04,0,.079,.96,sky,1,'candle');a.ball(x,.54,0,.091,gold,1,'flame')
      }
      a.ring(2.15,.06,.61,1.49,gold,2,'time')
    }),
    talk('项目 · 做一张生日卡','This card is for a friend.|看卡片中间的数字，猜猜朋友几岁了。','Happy seventh birthday!|送上七岁生日祝福。这里用的是第七的说法。','Thank you for the card.|把贺卡送过去。换到收卡片的一方，练习道谢。',card),
    talk('阅读 · 同一个六','How many cards are there?|数一数小卡片，注意每张只数一次。','Six cards.|六张卡片可以用一个阿拉伯数字表示。','This means six too.|再看右边的汉字。写法不同，表示的数量相同。',a=>{
      for(const i of range(6)){
        const x=-3.62+i%3*.82
        a.move(a.box(x,1.98,0,.68,.96,.08,i%2?sky:cream,0,'card'),0,[x,.78-Math.floor(i/3)*1.24])
      }
      a.move(a.label('6',[0,1.53],1,1.61),1,[0,.16])
      a.move(a.label('六',[2.74,1.53],2,1.51),2,[2.74,.16])
      a.rod([.86,.17,0],[1.57,.17,0],.047,gold,2,'same')
      a.rod([.86,-.03,0],[1.57,-.03,0],.047,gold,2,'same')
    }),
  ]],
  ['Revision',[
    talk('做客 · 先问再敲门','May I visit a friend?|出门前先和家人商量，问可不可以去朋友家。','Knock on the door.|到了门外，先敲门。想一想这时还要等谁回应。','Please come in.|听到主人邀请再进门。角色换一换，说一遍。',a=>{
      const kid=a.actor(-2.91,-.41,sky,0,'guest',1.07)
      const door=a.group(3.17,-.04,-.54,0,'door')
      door.add(a.box(-1.09,0,0,2.18,3.66,.24,wood),a.ball(-1.91,0,.26,.12,gold))
      a.move(kid,1,[.16,-.41])
      const hand=a.ball(.89,.22,.21,.19,cream,1,'knock')
      a.animate(1,t=>hand.position.x=.79+.43*Math.sin(5*pi*t)**2)
      a.animate(2,t=>{door.rotation.y=-1.65*t;kid.position.x+=1.71*t;hand.visible=t===0})
    }),
    talk('做客 · 介绍同伴和送礼','This is my friend.|先向家人介绍一起做客的朋友。','This is for you.|说出礼物送给谁。盒子送到了主人这边。','Thank you very much.|主人接过礼物，礼貌地道谢。',a=>{
      paired(a);a.actor(-1.37,-.62,green,0,'friend',.83)
      const gift=a.group(-1.22,-.61,.91,0,'gift')
      gift.add(a.box(0,0,0,1,.89,.86,red),a.box(0,0,0,.21,.92,.9,gold),a.ring(0,.58,0,.17,gold))
      a.move(gift,1,[2.19,-.46],.62)
      a.ring(2.19,-.46,1.61,.87,gold,2,'thank you')
    }),
    talk('做客 · 观察猫的数量和颜色','How many cats can you see?|先看上排的三只小猫。','Six cats in all.|下排又来了三只。数一数一共有几只。','Which ones have pointed ears?|用尖耳朵这个线索再确认一遍。说说两排小猫的毛色。',a=>{
      for(const i of range(6)){
        const s=i<3?0:1,x=(i%3-1)*2.09,y=1.07-s*2
        a.size(pet(a,x,y,s,true,i>=3?wood:gold),.76)
        a.ring(x,y,.88,.88,sky,2,'cat')
      }
    }),
    talk('做客 · 看玩具轻声问答','Is that a tiger?|看左边的玩具。先猜一猜它是不是老虎。','No, it is a lion.|鬃毛是线索。否定以后说出正确名称。','Please be quiet.|小熊睡着了，把玩具轻轻放下。做客时留意周围的人。',a=>{
      const lion=face(a,'lion',-1.67,.21,0)
      a.move(a.ring(-1.67,.21,1.18,1.34,gold,1,'mane'),2,[-1.67,-.54])
      const bear=toyBear(a,2.04,-.19,2);bear.rotation.z=pi/2
      a.label('Z z z',[2.41,1.29],2,.53)
      a.move(lion,2,[-1.67,-.54])
    }),
    talk('做客 · 收好玩具再告别','Let us put the toys away.|玩过的玩具要收好。先看看盒子外面还有什么。','Thanks for having me.|小车收好以后，向主人表示感谢。','See you next time!|准备离开时，和朋友约好下次再见。',a=>{
      const [left]=paired(a)
      a.box(0,-1.26,.92,2.34,.86,.42,wood,0,'box')
      a.move(a.size(a.cart(-1.32,.39,red,0,'car'),.79),1,[0,-1.24,.21],.59)
      a.animate(2,t=>{left.rotation.y=.72-2.11*t;left.position.x=-2.86-.91*t})
    }),
  ]],
]
