import type { Entry } from './books.ts'
import { type LessonScene,sky,green,red,gold,cream,navy,blue,wood,violet,pi,range } from './stage.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { paired } from './englishThree.ts'
import { portrait } from './jingFace.ts'
import { snack } from './jingFruit.ts'
import { meal } from './jingFood.ts'
import { bus } from './jingToys.ts'
import { trace } from './letterStrokes.ts'

type Stage=Parameters<LessonScene>[0]
function features(a:Stage){
  for(const i of range(3)){
    const x=3*(i-1)
    const {g,nose}=portrait(a,x,.61,i,i===1,i===0)
    if(i===2)nose.scale.setScalar(2.11)
    a.animate(i,t=>g.rotation.y=1.49*(1-t))
    const r=a.ring(x,[.82,1.49,.58][i],1.45,[.71,.99,.49][i],gold,i,['eyes','hair','nose'][i])
    if(i!==2)r.userData.scale.y=.48
    a.label(['Tim','Jan','Dan'][i],[x,-1.16],i,.58)
  }
}
function choose(a:Stage){
  const left=portrait(a,-2.12,.24,0,true)
  const right=portrait(a,2.12,.24,0,false,true)
  left.g.userData.note='再看发型 · long hair'
  right.g.userData.note='找对了 · short hair'
  a.animate(1,t=>right.eyes.forEach(eye=>eye.scale.y=1-.87*Math.sin(pi*t)**2))
  a.move(a.ring(-2.12,.24,1.37,1.61,gold,2,'Ben'),2,[2.12,.24])
}
function gallery(a:Stage){
  for(const i of range(3)){
    const x=2.91*(i-1)
    const frame=a.group(x,.29,0,i,'picture')
    frame.add(a.box(0,0,-.41,2.73,3.28,.24,wood),a.box(0,0,-.26,2.46,3.01,.06,cream))
    const {g}=portrait(a,0,0,0,i!==1,i===2)
    frame.add(g)
    g.scale.setScalar(.84)
    a.animate(i,t=>frame.rotation.y=(1-t)*pi/2)
  }
}
function care(a:Stage){
  const children=paired(a)
  a.animate(0,t=>children[0].rotation.z=-.37*t)
  a.move(children[1],1,[.14,-.11])
  const cup=snack(a,'water',-.34,.24,2)
  a.move(cup,2,[-1.86,.24],.41)
  a.animate(2,t=>children[0].rotation.z+=.37*t)
}
function join(a:Stage){
  const team=paired(a)
  a.animate(0,t=>team[1].position.x=3.78-.92*t)
  const ball=a.ball(-1.86,-.78,.44,.58,gold,1,'ball')
  a.actions.push((s,t)=>{
    if(s===0)return
    const u=s===1?t:1-t
    ball.position.set(3.72*u-1.86,-.78+6*u*(1-u),.44)
  })
}
function butterflies(a:Stage){
  const bug=a.group(-3.44,1.27,0,0,'butterfly')
  bug.add(a.drum(0,0,0,.095,1.07,navy))
  for(const d of [-1,1]){
    const wing=a.group(0,0,0)
    wing.add(a.ball(.52*d,.27,0,.56,violet),a.ball(.42*d,-.34,0,.38,gold))
    wing.scale.z=.18
    bug.add(wing)
    a.actions.push((_,t)=>wing.rotation.y=d*.99*Math.sin(6*pi*t))
  }
  a.size(face(a,'elephant',2.56,-.27,1),1.27)
  a.move(bug,2,[1.31,1.51],.62)
}
function turtle(a:Stage){
  a.box(0,-1.01,-.41,8.41,1.26,.18,blue,0,'water')
  const g=a.group(-2.86,-.42,.12,0,'turtle')
  const shell=a.ball(0,0,0,.78,green)
  shell.scale.x=1.28
  g.add(shell,a.ball(1.07,.17,0,.42,0x92b75a),a.ball(1.17,.26,.36,.077,navy))
  for(const d of [-1,1]){
    const fin=a.ball(d*.57,-.48,.58,.23,gold)
    fin.scale.y=1.71
    g.add(fin)
    a.actions.push((_,t)=>fin.rotation.z=d*.71*Math.sin(6*pi*t))
  }
  a.move(g,1,[1.19,-.42],.43)
  const kid=a.actor(-2.69,.21,sky,2,'swim',.81)
  kid.rotation.z=-1.12
  a.move(kid,2,[-.84,.12],.38)
}
function list(who:string,names:string[]):LessonScene{
  return a=>{
    const shopper=who==='Dad'?blue:who==='Mum'?green:gold
    a.actor(-3.46,.16,shopper,0,who,who==='I'?1:1.31)
    a.label(who,[-3.46,2.11],0,.49)
    for(const [i,name] of names.entries()){
      const x=-1.19+2.27*i
      const dish=['fish','tomatoes with eggs','chicken'].includes(name)
      const item=dish?meal(a,name,x,1.61,i):snack(a,name,x,1.61,i)
      a.move(a.size(item,dish?1.01:1.33),i,[x,.16],.19)
      a.drum(x,-.93,0,.94,.13,cream,i,'plate')
    }
    if(names.length===2){
      if(who==='I'){
        for(const d of [-1,1])a.rod([-2.03,d*1.19,1.27],[2.03,-d*1.19,1.27],.091,red,2,'no')
      }else a.path([[-2.18,-1.14],[-2.18,-1.51],[2.11,-1.51],[2.11,-1.14]],gold,2,.056,'both')
    }
  }
}
function serve(a:Stage){
  paired(a)
  const tray=a.group(-1.68,-.69,.51,1,'fruit salad')
  tray.add(a.drum(0,0,0,1.11,.21,cream),snack(a,'apple',-.42,.49,0),snack(a,'grape',.42,.47,0))
  a.move(tray,2,[1.51,-.69],.66)
}
function prep(a:Stage){
  const fruit=a.ball(-2.83,.12,0,.81,0xff9630,0,'orange')
  for(const i of range(6)){
    const drop=a.ball(-3.42+.23*i,2.13,.41,.095,sky,0,'wash')
    a.animate(0,t=>drop.position.y=2.13-1.17*(t*3+i/6)%1.17)
    a.actions.push(s=>drop.visible=s===0)
  }
  a.animate(1,t=>fruit.scale.setScalar(1-t))
  for(const d of [-1,1]){
    const rind=a.solid(new a.T.SphereGeometry(.82,22,14,d<0?pi/2:-pi/2,pi),0xff9630,[-2.83,.12,0],1,'peel')
    a.move(rind,1,[-2.83+d*.74,-.82])
    const half=a.solid(new a.T.SphereGeometry(.71,24,12,d<0?pi/2:-pi/2,pi),gold,[-2.83,.12,.17],1,'cut')
    a.move(half,1,[.13,.12],1.31)
    a.animate(2,t=>{half.position.x+=(2.53+d*.56)*t;half.rotation.y=d*t*.29})
  }
  a.box(2.71,-.84,.12,3.31,.19,1.56,wood,2,'board')
}
function mix(a:Stage){
  a.solid(new a.T.CylinderGeometry(1.68,1.03,.91,36),sky,[0,-.94,0],0,'bowl').rotation.x=.28
  for(const i of range(9)){
    const piece=a.ball((i%3-1)*2.63,1.89,.19,.33,[gold,red,green][i%3],0,'fruit')
    const angle=2*pi*i/9,r=.46+i*.113
    a.move(piece,0,[r*Math.cos(angle),-.32+.31*Math.sin(angle),r*Math.sin(angle)])
    a.animate(2,t=>{
      piece.position.x+=r*(Math.cos(angle+2*pi*t)-Math.cos(angle))
      piece.position.z=r*Math.sin(angle+2*pi*t)
    })
  }
  const jar=a.drum(2.34,1.44,.21,.39,1.21,cream,1,'dressing')
  a.animate(1,t=>jar.rotation.z=1.38*t)
  for(const i of range(4))a.move(a.ball(1.62,1.33,.38,.094,cream,1,'dressing'),1,[-.93+i*.61,.02],.26)
  const spoon=a.rod([0,-.26,.41],[.67,1.89,.41],.079,wood,2,'mix')
  a.animate(2,t=>spoon.position.x=.34+1.11*Math.cos(2*pi*t))
}
function hippo(a:Stage){
  const head=a.group(-2.34,.16,0,0,'hippo')
  head.add(a.ball(0,0,0,1.14,violet))
  const snout=a.ball(0,-.31,.84,.83,0xd0adbe)
  snout.scale.x=1.64
  head.add(snout)
  for(const d of [-1,1])head.add(a.ball(.71*d,.88,0,.32,violet),a.ball(.46*d,.51,.94,.11,navy),a.ball(.41*d,-.09,1.58,.081,wood))
  const cake=meal(a,'cake',2.83,.18,0)
  a.move(cake,1,[-.46,.18],.61)
  a.animate(2,t=>cake.position.x+=2.14*t)
  a.size(snack(a,'banana',3.46,.21,2),1.19)
}
export const readB:[string,Entry[]][]=[
  ['Unit 4',[
    talk('阅读 · 三位朋友的特征','Tim has big eyes.|第一位朋友的眼睛有什么特点？','Jan has long hair.|听到头发，看看中间这位朋友。','Dan has a big nose.|最后是鼻子。说一个鼻子，要用单数。',features),
    talk('阅读 · 根据两条线索找人','Who is Ben?|先看两张脸。','He has big eyes.|第一条线索是眼睛大。点一点你选中的朋友。','He has short hair too.|第二条线索是短发。看看两条线索是否都符合。',choose),
    talk('朋友画廊 · 给画像配介绍','This is my friend.|先把朋友的画像挂上墙。','He has short hair.|第二幅画里的人留着短发。','She has long hair and big eyes.|最后用一个连接词把头发和眼睛的特点连起来。',gallery),
    talk('朋友之间 · 看见同伴需要帮助','Are you OK?|左边的朋友弯下腰，先问问他怎么样。','Can I help?|走近一点，主动问要不要帮忙。','Here is some water.|递过一杯水。用行动表示关心。',care),
    talk('朋友之间 · 邀请加入','Can I join you?|右边的同学走过来，先问能不能加入。','Sure! Catch!|球从左边弹过来，试着听懂接球的指令。','We play together.|球传回去了。用我们来说两人一起玩。',join),
    talk('故事 · 不同的朋友','Look at the butterfly!|蝴蝶在空中扇动翅膀。','The elephant is strong.|大象来了，听听描述力气的词。','They can be friends.|两个伙伴靠在一起。用他们指代刚才的两位伙伴。',butterflies),
    talk('故事 · 谁会游泳','What about the turtle?|看到水里的乌龟，提议和它一起玩。','He can swim.|乌龟游向另一边。听表示能够的词。','I can swim with him.|小朋友跟上来。说和他一起时，最后一个词变了。',turtle),
  ]],
  ['Unit 5',[
    talk('阅读 · 妈妈的购物清单','Mum wants apples.|先确定这是谁的清单。','She wants grapes too.|同一个人还想买葡萄。','Apples, grapes and juice.|补上果汁，找出清单中唯一的饮品。',list('Mum',['apple','grape','juice'])),
    talk('阅读 · 爸爸买哪两样','Dad wants lemons.|先找到两头尖的水果。','He wants milk too.|第二样是牛奶，注意代词指的是谁。','Lemons and milk.|把两件商品连起来，复述爸爸的清单。',list('Dad',['lemon','milk'])),
    talk('阅读 · 愿望和最后的决定','I want ice cream.|先听孩子想买什么。','And some candy.|孩子还想买糖果。','No ice cream or candy today.|家长说今天两样都不买。听否定句中间的连接词。',list('I',['ice cream','candy'])),
    talk('水果沙拉 · 先问家人的喜好','Do you like fruit?|先问问家人是否喜欢水果。','Yes, I do.|听到肯定回答，准备好水果拼盘。','This is for you.|把水果端给对方。说清楚是送给谁的。',serve),
    talk('制作顺序 · 洗净、去皮、切开','Wash the orange.|看水滴落下，听表示清洗的动词。','Peel it.|果皮分开，听代词指的是刚才的橙子。','Cut it in half.|请大人帮忙把橙子分成两半。',prep),
    talk('制作顺序 · 入碗、加酱、拌匀','Put the fruit in a bowl.|让水果落到碗里。','Add some dressing.|看白色的小滴落下来，听表示添加的词。','Mix and enjoy!|勺子让果块在碗里转动，最后和大家一起品尝。',mix),
    talk('故事 · 河马想吃什么','The hippo likes cake.|先找出河马喜欢的蛋糕。','Is this your cake?|蛋糕靠近了，先问一问是谁的。','Can we share?|把蛋糕放回中间，问问能否和伙伴分享。',hippo),
  ]],
]

function order(a:Stage){
  paired(a)
  a.move(meal(a,'rice',-2.39,-.54,1),1,[-1.09,-.54],.51)
  a.move(meal(a,'fish',2.39,-.54,2),2,[1.09,-.54],.51)
  a.box(0,-1.16,.28,4.24,.21,1.8,wood,1,'table')
}
function utensils(a:Stage){
  const bowl=meal(a,'noodles',-2.81,-.61,0)
  a.size(bowl,1.19)
  for(const d of [-1,1]){
    const stick=a.rod([-2.88+d*.07,-.29,.12],[-2.02+d*.31,1.99,.11],.057,wood,0,'chopsticks')
    const angle=stick.rotation.z
    a.animate(0,t=>stick.rotation.z=angle+d*.16*(1-t))
  }
  a.move(meal(a,'bread',.11,.01,1),1,[.11,-.58])
  const fork=a.group(.43,1.18,.68,1,'fork')
  fork.add(a.drum(0,.24,0,.075,1.51,cream),a.box(0,-.49,0,.46,.18,.1,cream))
  for(const j of [-1,0,1])fork.add(a.drum(.17*j,-.74,0,.047,.42,cream))
  fork.rotation.z=-.37
  a.rod([-.51,.29,.36],[-.99,1.87,.36],.09,sky,1,'table knife')
  a.box(-.49,.39,.41,.29,.84,.17,sky,1,'table knife').rotation.z=.29
  a.move(meal(a,'soup',2.81,.27,2),2,[2.81,-.61])
}
function spoon(a:Stage){
  const spoon=a.group(-3.17,-.31,.86,0,'spoon')
  const bowl=a.ball(0,0,0,.61,cream)
  bowl.scale.set(.71,1,.29)
  spoon.add(bowl,a.drum(0,1.27,0,.099,1.79,cream))
  const soup=a.drum(1.06,-.63,0,1.69,.24,0xd3a134,1,'soup')
  soup.rotation.x=.47
  const rim=a.ring(1.06,-.61,0,1.69,sky,1,'bowl',.11)
  rim.rotation.x=pi/2+.47
  a.move(spoon,1,[1.06,-.63,.13],.61)
  const load=a.ball(0,0,.09,.36,gold)
  load.scale.set(.79,1.26,.41)
  spoon.add(load)
  a.actions.push(s=>load.visible=s===2)
  a.animate(2,t=>{spoon.position.y+=1.17*t;spoon.rotation.z=-.71*t})
}
function mouse(a:Stage){
  const g=a.group(-2.74,.31,.19,0,'mouse')
  g.add(a.ball(0,0,0,.98,0x9bb4c3),a.ball(0,-.19,1,.17,red))
  for(const d of [-1,1]){
    g.add(a.ball(.77*d,.74,0,.47,0x9bb4c3),a.ball(.77*d,.74,.31,.27,0xffc4b5),a.ball(.36*d,.12,.91,.113,navy))
    for(const dy of [-1,1])g.add(a.rod([d*.18,-.27,1],[d*1.21,-.33+dy*.19,1],.029,cream))
  }
  const cheese=a.group(.18,.28,0,0,'cheese')
  cheese.add(a.box(0,0,0,1.58,1.19,.89,gold))
  for(const i of range(5))cheese.add(a.ball((i%3-1)*.42,.23*(i<3?1:-1),.39,.139,wood))
  cheese.rotation.y=-.32
  a.move(a.size(snack(a,'apple',3.47,1.44,1),1.36),1,[2.11,.96])
  a.move(meal(a,'tomato',3.37,-1.21,2),2,[2.11,-.61])
}
function fit(a:Stage){
  const shirt=a.group(0,.02,.54,0,'shirt')
  shirt.add(a.box(0,0,0,1.66,2.13,.24,blue))
  for(const d of [-1,1]){
    const sleeve=a.box(d*.99,.52,0,.81,.89,.24,blue)
    sleeve.rotation.z=d*.53;shirt.add(sleeve)
  }
  for(const i of range(3))shirt.add(a.ball(0,.48-i*.48,.16,.081,cream))
  a.actor(-2.94,.27,sky,1,'small',.91)
  a.actor(2.94,.28,sky,1,'tall',1.49)
  a.move(shirt,2,[-2.94,.15,.54],.57)
  a.animate(2,t=>shirt.scale.setScalar(1-.67*t))
}
function visit(a:Stage){
  a.actor(-2.56,.13,sky,0,'friend',1.43)
  const {g}=portrait(a,1.51,.27,1,false,true)
  a.animate(1,t=>g.rotation.y=.87*(1-t))
  a.move(a.ring(1.51,1.36,1.4,.87,gold,2,'eyes'),2,[1.51,.51]).userData.scale.y=.51
}
function chooseFood(a:Stage){
  const things=[snack(a,'banana',-2.54,.61,0),meal(a,'egg',2.54,.61,0),meal(a,'rice',0,.61,0)]
  for(const [i,g] of things.entries()){
    a.move(g,i,[1.8*(i-1),-.43],.64)
    g.userData.note=['fruit · banana','egg','rice'][i]
  }
  a.box(0,-1.14,.04,6.23,.17,1.47,wood,0,'table')
}
function alphabet(a:Stage){
  const order=[1,2,0]
  for(const i of range(3)){
    const x=(i-1)*2.52
    trace(a,'CAT'[i],x,.94,.74,0)
    const seal=a.drum((order[i]-1)*2.52,-.84,0,.62,.28,sky,1,'cat'[i])
    seal.rotation.x=pi/2
    const glyph=a.label('cat'[i],[seal.position.x,-.84,.21],1,.97,'#132b49')
    a.move(seal,2,[x,-.84],i===2?-.37:.42)
    a.animate(2,()=>{glyph.position.x=seal.position.x;glyph.position.y=seal.position.y})
  }
}
function preferences(a:Stage){
  const drinks=['water','milk','tea']
  for(const [i,d] of drinks.entries()){
    const x=(i-1)*2.88
    a.actor(x,.86,[blue,green,red][i],0,['Ben','Sue','Lee'][i],.78)
    const cup=snack(a,d,0,1.98,i)
    a.move(cup,i,[x,-.83],.41)
  }
}
function toys(a:Stage){
  const bike=a.group(-2.08,.71,0,0,'his bike')
  for(const d of [-1,1])bike.add(a.ring(d*.96,-.31,0,.58,cream))
  for(const [x,y,u,v] of [[-.96,-.31,-.42,.47],[-.96,-.31,.13,-.31],[.13,-.31,.84,.47],[.84,.47,-.42,.47],[-.42,.47,.13,-.31],[.96,-.31,.76,.97]])bike.add(a.rod([x,y,0],[u,v,0],.061,sky))
  bike.add(a.box(-.42,.53,0,.61,.17,.23,wood),a.box(.76,.94,0,.51,.11,.41,gold))
  a.move(bike,2,[2.08,.71])
  a.move(a.size(bus(a,2.08,-.84,1),.89),2,[-2.08,-.84])
}
function dishes(a:Stage){
  a.move(meal(a,'tomatoes with eggs',-2.64,1.32,0),0,[-1.87,.24])
  a.drum(-1.87,-.56,0,1.51,.13,cream,0,'plate')
  a.drum(1.87,-.56,0,1.51,.13,cream,1,'plate')
  for(const [i,n] of ['apple','banana','grape'].entries())a.move(snack(a,n,1.87,1.89,1),1,[1.87+(i-1)*.84,i===1?.56:.03])
  a.path([[-3.41,-.94],[-3.41,-1.36],[3.41,-1.36],[3.41,-.94]],gold,2,.044,'both')
}
readB.push(
  ['Unit 6',[
    talk('阅读 · 喜好表里的第一行','Mum likes milk.|把饮品放在第一格。','She likes apples.|第二格要找水果，注意复数。','She likes tomatoes with eggs.|第三格是菜肴。试着从左到右复述。',list('Mum',['milk','apple','tomatoes with eggs'])),
    talk('阅读 · 喜好表里的第二行','Dad likes tea.|看杯子里的茶叶，这是爸爸喜欢的饮料。','He likes oranges.|换代词复述爸爸喜欢的水果。','He likes fish.|把菜放在最后，和第一行的喜好比一比。',list('Dad',['tea','orange','fish'])),
    talk('阅读 · 说自己的口味','I like juice.|说自己的喜好时，注意动词结尾。','I like bananas.|先从两种水果中说一种。','I like chicken.|最后是鸡肉，能把三样连在一起说吗？',list('I',['juice','banana','chicken'])),
    talk('午餐小剧场 · 合并两份订单','What do you want for lunch?|先问同伴午饭想吃什么。','I want some rice.|第一位点了米饭。','We want rice and fish.|另一位加上鱼，合并时主语换成我们。',order),
    talk('餐具 · 用什么吃饭','chopsticks|看夹面条的筷子，听词尾。','a knife and fork|面包旁是一套餐刀和叉子，留意两个名称的顺序。','a spoon|看汤碗里的小勺。不同家庭都可能用到它。',utensils),
    talk('餐具 · 勺子和汤','a spoon|看勺柄和能盛东西的部分。','a bowl of soup|勺子伸进碗里。听一碗汤怎样说。','Eat soup with a spoon.|舀起一勺汤。这里用哪个词引出工具？',spoon),
    talk('故事 · 小老鼠的选择','I only want cheese.|小老鼠说只想要奶酪。听表示只的词。','Try some fruit.|伙伴又带来了苹果。','And some vegetables too.|还有番茄。用也补上一种食物。',mouse),
    talk('故事 · 衣服合不合身','Look at this shirt.|先看看这件上衣。','It is too small for him.|给右边的人穿会太小。这里说的是衣服的尺寸。','It fits me.|移到左边试一试。衣服正合适时可以这样说。',fit),
  ]],
  ['Revision 2',[
    talk('闯关 · 向大家介绍朋友','He is tall.|先介绍朋友的身高。','He has short hair.|再看近处的发型，注意动词换了。','He has big eyes.|圈出眼睛。把后两句合成一句试试。',visit),
    talk('闯关 · 从买水果到点饭',"Let's buy a banana.|买一种水果，看看哪一样移到桌面。",'Have an egg.|递给伙伴一个鸡蛋。','I want rice for dinner.|最后说晚饭想吃米饭。点一遍桌上的食物。',chooseFood),
    talk('听辨 · 三个人的饮品','Ben likes water.|蓝衣服的孩子要水。','Sue likes milk.|中间的同学喜欢牛奶。','Lee likes tea.|茶杯该移到谁面前？听完从左到右复述。',preferences),
    talk('字母游戏 · 配对后拼词','C A T|看大写字母的顺序。','Find the small letters.|小写圆章顺序打乱了，先找开口向右的那个。','cat|圆章移动到对应的大写字母下面。把三个字母合成一个词。',alphabet),
    talk('阅读 · 我的和他的玩具','He has a toy bike.|他的玩具是自行车。','I have a toy bus.|我的是公共汽车。听拥有的两种说法。','We often share our toys.|两辆车交换位置，哪一个词告诉你他们经常这样做？',toys),
    talk('阅读 · 两位小厨师','I can cook tomatoes with eggs.|第一盘要烹调，听动作词。','He can make fruit salad.|第二盘是水果沙拉，动词换成了制作。','We like both dishes.|两盘菜都喜欢。听表示两者都的词。',dishes),
  ]],
)
