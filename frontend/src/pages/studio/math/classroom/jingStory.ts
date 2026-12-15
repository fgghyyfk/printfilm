import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { tool } from './jingSchool.ts'
import { model } from './jingListen.ts'
import { gold,cream,sky,green,violet,red,wood,navy,range,pi } from './stage.ts'

function bird(a:Stage,owl:boolean){
  const g=a.group(owl?2.446:-2.446,.174,0,0,owl?'owl':'rooster')
  const c=owl?wood:cream
  const body=a.ball(0,-.291,0,.646,c)
  body.scale.y=1.24
  g.add(body,a.ball(0,.479,0,.714,c))
  for(const d of [-1,1]){
    const wing=a.ball(.569*d,-.348,0,.292,owl?0x934c21:0xd9922b)
    wing.scale.y=1.87
    const eye=a.ball(.281*d,.524,.689,.071,navy)
    g.add(wing,eye,a.drum(.218*d,-1.168,0,.06,.278,gold))
    if(owl)g.add(a.ball(.281*d,.524,.492,.268,cream))
    a.animate(owl?1:0,t=>wing.rotation.z=d*.937*Math.sin(2*pi*t))
  }
  const beak=a.solid(new a.T.ConeGeometry(.164,.328,5),gold,[0,.272,.734],0)
  beak.rotation.x=pi/2
  g.add(beak)
  if(!owl)for(const i of [-1,0,1])g.add(a.ball(i*.231,1.181-.08*Math.abs(i),0,.176,red))
  a.rod([g.position.x-1.19,-1.161,0],[g.position.x+1.19,-1.161,0],.083,wood,0,'树枝')
  return g
}
function butterfly(a:Stage){
  const g=a.group(-2.824,.997,0,0,'butterfly')
  g.add(a.drum(0,0,0,.061,.814,wood))
  for(const d of [-1,1]){
    const wing=a.group(0,0,0)
    g.add(wing)
    wing.add(a.ball(.372*d,.142,0,.403,gold),a.ball(.329*d,-.283,0,.267,red),a.ball(.452*d,.173,.368,.143,cream))
    a.animate(1,t=>wing.rotation.y=d*1.267*Math.abs(Math.sin(pi*6*t)))
  }
  return g
}
function turtle(a:Stage){
  const body=a.group(-2.715,-.584,0,0,'turtle')
  const shell=a.ball(0,0,0,.68,green)
  shell.scale.set(1.543,.823,1)
  body.add(shell,a.ball(1.134,.106,0,.318,green),a.ball(1.224,.186,.288,.063,navy))
  for(const d of [-1,1]){
    const fin=a.ball(d*.56,-.291,.536,.239,0x349855)
    fin.scale.y=1.8
    body.add(fin)
    a.animate(1,t=>fin.rotation.z=d*.674*Math.sin(6*pi*t))
  }
  for(const i of [-1,0,1])body.add(a.ball(.523*i,.044,.621,.179,wood))
  return body
}
function hippo(a:Stage,x:number){
  const g=a.group(x,.243,0,0,'hippo')
  g.add(a.ball(0,0,0,.964,violet))
  const jaw=a.ball(0,-.341,.741,.581,0xe3b5d5)
  jaw.scale.x=1.684
  g.add(jaw)
  for(const d of [-1,1])g.add(a.ball(.572*d,.804,0,.293,violet),a.ball(.366*d,.332,.897,.089,navy),a.ball(.327*d,-.247,1.292,.076,wood))
  return g
}
function missing(a:Stage,kind:string,owner:string){
  const animal=face(a,owner,2.83,.336,0)
  a.size(animal,.821)
  a.label(owner,[2.833,1.75],0,.511)
  hippo(a,-2.833)
  const food=kind==='cookies'?a.group(1.417,-.621,.26,0,'cookies'):model(a,kind,1.417,0)
  if(kind==='cookies')for(const d of [-1,1]){
    const cookie=a.drum(.307*d,0,0,.34,.138,0xd3984b)
    cookie.rotation.x=pi/2
    food.add(cookie)
    for(const i of range(4))food.add(a.ball(d*.307+.176*Math.cos(i*1.57),.174*Math.sin(i*1.57),.091,.057,wood))
  }
  food.position.y=-.628
  a.drum(1.417,-1.303,0,1.039,.169,cream,0,'原主人的盘子')
  a.move(food,1,[-2.817,-.237,1.686],.82)
  a.animate(2,t=>food.scale.setScalar(1-t))
  const rim=a.ring(1.417,-1.173,0,1.018,red,2,'空盘子')
  rim.rotation.x=1.209
}
export const jingStory:Entry[]=[
  talk('招呼声后为什么又问一遍','Good morning!|公鸡先向伙伴问早。','Hello?|没有马上得到回应，再出声确认。','Good evening!|换成夜晚，看看这一次谁在问候。',a=>{
    const left=bird(a,false),right=bird(a,true)
    a.animate(0,t=>left.rotation.y=.639*t)
    a.animate(2,t=>right.rotation.y=-.691*t)
    const sun=a.ball(0,1.578,0,.451,gold,0,'早上')
    a.animate(1,t=>sun.scale.setScalar(1-t))
    a.move(a.ball(0,.371,0,.417,cream,2,'晚上'),2,[0,1.658])
    for(const i of range(3))a.move(a.ball(-1.69,.479,.13,.107,sky,1,'呼唤'),1,[1.384-i*.29,.726,.11],.18*i)
  }),
  talk('先报名字还是先叫对方','My name is Rooster.|公鸡先说自己的名字。','And your name?|提问以后，轮到另一只鸟。','I am Owl.|猫头鹰回答。把表示我的和你的两个词分开。',a=>{
    bird(a,false);bird(a,true)
    a.label('Rooster',[-2.446,2.156],0,.51)
    a.move(a.ball(-1.671,.417,.26,.171,gold,1,'轮到谁'),1,[1.536,.433,.268],.733)
    a.label('Owl',[2.446,1.948],2,.567)
    a.ring(2.446,.158,0,1.346,green,2,'回答者')
  }),
  talk('谁可以把笔尖变尖','I can write.|先看铅笔留下的痕迹。','I can sharpen.|卷笔刀能把铅笔削尖。','I can erase.|橡皮接着擦掉痕迹，三个动作各有用处。',a=>{
    const pencil=tool(a,'pencil',-3.291,.68,0)
    const sharp=tool(a,'sharpener',2.756,-.574,0)
    sharp.rotation.x=.073
    const ink=a.box(-3.454,-.496,.152,3.66,.078,.074,cream,0,'铅笔痕迹')
    a.animate(0,t=>{ink.position.x=-3.454+1.83*t;ink.scale.x=t;pencil.position.x=-3.291+3.66*t})
    a.animate(1,t=>{pencil.position.x+=2.588*t;pencil.position.y=.68-.045*t+.776*Math.sin(pi*t);pencil.position.z=.24+.317*t})
    a.animate(1,t=>pencil.rotation.y=4*pi*t)
    a.move(tool(a,'eraser',.232,-.437,2),2,[-3.457,-.437,.213])
    a.animate(2,t=>{ink.scale.x*=1-t;ink.position.x-=1.83*t})
  }),
  talk('从比本领到一起收好文具','Who is the best?|三件文具都在比本领。','I can help.|还有一件可以把它们装起来。','We work together.|各有用处，把三件文具收回文具盒。',a=>{
    const box=tool(a,'pencil box',0,-.823,1)
    a.size(box,1.462)
    a.animate(2,t=>box.children[1].position.y=1.121-.511*t)
    for(const [i,key] of ['pencil','eraser','sharpener'].entries()){
      const item=a.size(tool(a,key,(i-1)*2.312,1.186,0),.676)
      a.move(item,1,[(i-1)*1.09,-.673,-.037],.227*i)
    }
  }),
  talk('提议交朋友 · 他的长处','How about the elephant?|听建议，先看大象。','He is strong.|讲力气大时用他来指刚才的大象。','That sounds good.|同意这个提议，用动作表演力气大。',a=>{
    const elephant=face(a,'elephant',-1.671,.331,0)
    const crate=a.box(.788,-.928,0,1.496,1.447,1.523,wood,0,'木箱')
    a.box(0,-1.766,0,8.127,.14,2.472,green,0,'地面')
    a.animate(1,t=>{elephant.position.x=-1.671+2.071*t;crate.position.x=.788+2.071*t})
    a.ring(2.877,-.926,.036,1.119,gold,2,'结果')
  }),
  talk('提议交朋友 · 和她一起跑','What about the butterfly?|先看上方的蝴蝶。','I can run with her.|蝴蝶在飞，小狗跟着跑。听句尾的她指谁。','We can play together.|两种不同的动作也能一起玩。',a=>{
    const fly=butterfly(a)
    const dog=face(a,'dog',-2.778,-.809,0)
    a.move(fly,1,[2.988,1.04],.713)
    a.animate(1,t=>dog.position.set(-2.778+5.317*t,-.809+.185*Math.abs(Math.sin(5*pi*t)),0))
    for(const i of range(7))a.ball(-2.721+.844*i,-1.684,.21,.078,gold,2,'移动路线')
  }),
  talk('提议交朋友 · 和他一起游','How about the turtle?|先找乌龟。','I can swim with him.|看它划水，听末尾的他指谁。','We can swim together.|两位伙伴一起游，复述共同的活动。',a=>{
    const shell=turtle(a)
    const dog=a.size(face(a,'dog',-2.772,1.132,0),.793)
    a.move(shell,1,[2.516,-.584])
    a.move(dog,1,[2.182,1.132],.175)
    for(const i of range(6))a.move(a.ball(1.937,-.189,.458,.062,sky,2,'气泡'),2,[.561-.461*i,-.23+.316*(i%3)])
  }),
  talk('交朋友一定要有相同本领吗','Different friends.|看看伙伴的外形有什么不同。','We can help each other.|想想彼此能怎样帮助。','Let us all be friends.|把三个伙伴放到一起，听表示全部的词。',a=>{
    const fly=butterfly(a),t=turtle(a)
    a.size(t,.774)
    a.move(t,1,[2.807,-.609])
    a.move(fly,1,[0,1.042],.456)
    a.size(face(a,'elephant',-2.778,-.26,1),.76)
    const ring=a.ring(0,.023,-.218,2.038,green,2,'一起')
    ring.userData.scale.x=2.043
    a.animate(2,u=>ring.scale.y=.51+.49*u)
  }),
  talk('谁的食物不见了 · 饼干','The cat has cookies.|饼干一开始在小猫旁边。','The hippo eats them.|河马拿去吃了，留意复数代词。','Whose cookies?|看空盘子的位置，饼干原来属于谁？',a=>missing(a,'cookies','cat')),
  talk('谁的食物不见了 · 蛋糕','The dog has a cake.|蛋糕原本是小狗的。','The hippo eats it.|现在换成一个蛋糕，听代词的变化。','The dog is upset.|回到小狗面前的空盘子，想想它的心情。',a=>missing(a,'cake','dog')),
  talk('谁的食物不见了 · 香蕉','Look at the bananas.|猴子旁边原本放着香蕉。','The hippo takes them.|又有食物被拿走。','They belong to the monkey.|指出原来的主人，转述是谁的香蕉。',a=>{
    missing(a,'banana','monkey')
    const item=model(a,'banana',1.209,0)
    item.position.y=-.231
    a.move(item,1,[-2.93,-.042,1.432],.81)
    a.animate(2,t=>item.scale.setScalar(1-t))
  }),
  talk('读表情 · 生气和难过','The animals are angry.|从皱起的眉毛看出伙伴们很生气。','The hippo is sad.|河马低下头，换成难过。','I am sorry.|道歉要说给受影响的伙伴听。',a=>{
    const h=hippo(a,-2.773)
    for(const [i,kind] of ['dog','cat','monkey'].entries()){
      const x=.261+1.676*i
      a.size(face(a,kind,x,.241,0),.679)
      for(const d of [-1,1])a.rod([x+.068*d,.463,.87],[x+.387*d,.607,.87],.041,red,0,'生气')
    }
    a.animate(1,t=>h.rotation.x=.378*t)
    for(const i of range(3))a.move(a.ball(-1.643,.146,.11,.087,cream,2,'道歉'),2,[-.79+.713*i,-.565,.12],.421)
  }),
  talk('带来的梨是给谁的','Some pears.|找到河马带来的梨。','These are for you.|看梨送往哪边，听给谁的部分。','Let us eat together.|大家接受道歉后一起分享。',a=>{
    hippo(a,-2.826)
    for(const [i,kind] of ['dog','cat','monkey'].entries()){
      const x=.021+1.681*i
      a.size(face(a,kind,x,.874,0),.611)
      const pear=a.group(-3.496+i*.775,-1.376,.13,0,'pear')
      pear.add(a.ball(0,0,0,.364,gold),a.ball(0,.263,0,.238,gold),a.drum(0,.561,0,.038,.243,wood))
      a.move(pear,1,[x,-.961,.173],.573)
      a.drum(x,-1.357,0,.604,.11,cream,2,'收到礼物')
    }
  }),
  talk('只想要和也要听哪个词','Only cheese?|小老鼠只想要奶酪。','Fruit too?|另一句在建议也吃水果。','Vegetables too.|再听也，看看桌上增加了什么。',a=>{
    const cheese=a.group(-2.853,.158,0,0,'奶酪')
    cheese.add(a.box(0,0,0,1.813,1.315,.81,gold))
    for(const i of range(6))cheese.add(a.ball((i%3-1)*.513,i<3?-.269:.269,.361,.142,wood))
    a.animate(0,t=>cheese.rotation.y=.793*(1-t))
    a.move(model(a,'apple',0,1),1,[0,.113,.17],.643)
    a.move(model(a,'tomato',3.678,2),2,[2.539,.226,.237],.316)
    a.box(0,-.696,0,8.632,.142,1.813,wood,0,'餐桌')
  }),
  talk('听到再次时往前找','It fits.|看图里的衣扣，起先能合上。','It is too small.|两边分开以后，纽扣对不准了。','It fits again.|再次合上，表示回到从前的状态。这里只比较故事里的衣服。',a=>{
    for(const d of [-1,1]){
      const half=a.group(.983*d,0,0,0,'衣襟')
      const sleeve=a.box(d*1.317,.679,0,.963,1.347,.335,sky)
      sleeve.rotation.z=d*.67
      half.add(sleeve,a.box(0,0,0,1.966,2.746,.194,sky))
      for(const i of [-1,0,1])half.add(d===1?a.ring(-.978,i*.76,.16,.196,cream):a.ball(.982,i*.76,.19,.148,gold))
      a.actions.push((s,t)=>half.position.x=d*(.983+.773*(s===0?0:s===1?t:1-t)))
    }
  }),
]
