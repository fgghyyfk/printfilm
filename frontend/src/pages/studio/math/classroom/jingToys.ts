import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,green,cream,blue,wood,navy,violet,pi,range } from './stage.ts'
import { word } from './pepPeople.ts'
import { paired,pet,cake } from './englishThree.ts'
type Stage=Parameters<LessonScene>[0]
export function doll(a:Stage,x:number,y:number,s:number){
  const toy=a.group(x,y,0,s,'doll')
  toy.add(a.ball(0,.54,0,.49,cream),a.ball(0,.78,-.13,.42,wood))
  toy.add(a.solid(new a.T.CylinderGeometry(.26,.62,.81,24),red,[0,-.26,0],0))
  for(const d of [-1,1]){
    toy.add(a.ball(d*.49,.69,0,.19,wood),a.ball(d*.18,.59,.43,.058,navy),
      a.rod([d*.29,.03,0],[d*.72,-.21,0],.098,cream),a.ball(d*.26,-.79,0,.18,sky))
  }
  return toy
}
export function bus(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'toy bus')
  g.add(a.box(0,.22,0,2.96,1.23,1.12,gold))
  for(const d of [-1,1]){
    for(const k of [-1,1])g.add(a.ball(d*.96,-.43,k*.48,.31,navy))
    g.add(a.box(d*1.47,.41,0,.06,.56,.86,sky))
  }
  for(const i of range(4))g.add(a.box(-1.08+.72*i,.47,0,.57,.52,1.15,blue))
  return g
}
export function toyBike(a:Stage){
  const frame=a.group(-2.27,-.57,0,0,'toy bike')
  const wheels:import("three").Object3D[]=[]
  for(const d of [-1,1]){
    const wheel=a.group(1.14*d,0,0)
    wheel.add(a.ring(0,0,0,.71,cream,0,'',.094))
    for(const i of range(8))wheel.add(a.rod([0,0,0],[.69*Math.cos(i*pi/4),.69*Math.sin(i*pi/4),0],.016,sky))
    wheels.push(wheel)
    frame.add(wheel)
  }
  for(const [x,y,x1,y1] of [[-1.14,0,-.42,.97],[-.42,.97,0,0],[-1.14,0,0,0],[0,0,.86,.97],[.86,.97,-.42,.97],[1.14,0,.69,1.49]]){
    frame.add(a.rod([x,y,.13],[x1,y1,.13],.069,red))
  }
  frame.add(a.box(-.43,1.08,.08,.67,.16,.36,navy),a.box(.64,1.48,0,.53,.11,.62,gold))
  return {frame,wheels}
}
function cycle(a:Stage){
  const {frame,wheels}=toyBike(a)
  a.rod([-4.22,-1.39,0],[4.22,-1.39,0],.055,sky,1,'road')
  a.animate(1,t=>{frame.position.x=-2.27+4.54*t;wheels.forEach(w=>w.rotation.z=-4.54*t/.71)})
  a.actor(-2.37,-.13,green,2,'child',1.02)
}
function puzzle(a:Stage){
  for(const i of range(4)){
    const d=i%2?1:-1,u=i<2?1:-1
    const g=a.group(3.11*d,1.24*u,0,0,'piece '+(i+1))
    g.add(a.box(0,0,0,1.66,1.65,.27,[blue,sky,green,gold][i]))
    const part=a.solid(new a.T.TorusGeometry(.96,.14,12,24,pi/2),cream,[-.83*d,-.825*u,.17],0)
    part.rotation.z=[1,0,2,3][i]*pi/2;g.add(part)
    a.move(g,i<2?1:2,[.83*d,.825*u])
  }
}
function gift(a:Stage,x:number,s:number){
  const box=a.group(x,-.31,0,s,'gift')
  box.add(a.box(0,0,0,1.62,1.38,1.46,red),a.box(0,0,0,.19,1.44,1.49,cream))
  for(const d of [-1,1]){
    const bow=a.ring(d*.31,.87,0,.32,gold)
    bow.scale.y=.58;bow.rotation.z=.41*d;box.add(bow)
  }
  return box
}
function transfer(kind:'cat'|'dog'|'doll'|'bus'|'ball'|'gift',d:number,play=false):LessonScene{
  return a=>{
    const [left,right]=paired(a)
    const x=1.91*d
    const toy=kind==='doll'?doll(a,x,-.38,0):kind==='bus'?bus(a,x,-.38,0):kind==='ball'?a.ball(x,-.38,.33,.61,red,0,'ball'):
      kind==='gift'?gift(a,x,0):pet(a,x,-.38,0,kind==='cat')
    a.size(toy,kind==='bus'?.61:.77)
    a.animate(1,t=>{toy.position.x=x*(1-2*t);toy.position.y=-.38+(play?1.63:.58)*Math.sin(pi*t)})
    if(play)a.animate(2,t=>{toy.position.x=-x*Math.cos(pi*t);toy.position.y=-.38-.86*Math.sin(pi*t)})
    else a.ring(-x,-.38,1.36,1.04,gold,2,'recipient')
    a.animate(2,t=>(d>0?left:right).rotation.z=-d*.24*Math.sin(pi*t))
  }
}
export function paperKite(a:Stage){
  const flying=a.group(-1.96,.13,0,0,'kite')
  const sheet=a.box(0,0,0,1.39,1.39,.094,red)
  sheet.rotation.z=pi/4
  flying.add(sheet,a.rod([-.96,0,.07],[.96,0,.07],.046,cream),a.rod([0,-.96,.07],[0,.96,.07],.046,cream))
  for(const i of range(3))flying.add(a.box(0,-1.08-i*.22,0,.24,.123,.096,[green,sky,gold][i]))
  return flying
}
export function kite(a:Stage){
  const flying=paperKite(a)
  a.actor(-2.49,-.62,blue,1,'child',.86)
  const cord=a.rod([0,0,0],[1,0,0],.021,cream,1,'string')
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1
    const x=-1.96+4.13*u,y=.13+1.24*u+(s===2?.27*Math.sin(4*pi*t):0)
    flying.position.set(x,y,0)
    flying.rotation.z=s===2?.35*Math.sin(t*3*pi):0
    cord.position.set((x-2.08)/2,(y-.91)/2,0)
    cord.rotation.z=Math.atan2(y+.91,x+2.08)-pi/2
    cord.scale.y=Math.hypot(x+2.08,y+.91)
  })
}
export const toys:Entry[]=[
  word('ball','球','看圆球落向地面。读末尾时舌尖抵住上齿龈。','a ball','跟着球的起落说一只球。','I can bounce the ball.','数数它弹了几次。你也能边拍球边说吗？',a=>{
    const ball=a.ball(-2.98,1.57,0,.54,red,0,'ball')
    a.rod([-4,-1.32,0],[4,-1.32,0],.063,cream,0,'floor')
    a.actions.push((s,t)=>{
      const u=s+t
      ball.position.set(-2.98+2*u,-.78+2.35*(1-(u<1?u:2*(t-.5))**2)*.67**s,0)
    })
    for(const i of [1,2])a.ring(-.98+2*i,-1.33,0,.68,gold,i,'bounce').rotation.x=1.31
  }),
  word('doll','玩具娃娃','小裙子、两只小辫子。听单词开头的辅音。','a doll','给娃娃戴上一顶小帽子。','This is my doll.','娃娃转过来，跟着介绍自己的玩具。',a=>{
    const g=doll(a,0,.03,0);a.size(g,1.4)
    const hat=a.drum(0,2.41,0,.71,.32,violet,1,'hat');a.move(hat,1,[0,1.63])
    a.animate(2,t=>g.rotation.y=2*pi*t)
  }),
  word('kite','风筝','看菱形的纸面。读中间的音时，嘴巴从打开慢慢收小。','my kite','风筝顺着线升高，试着说我的风筝。','My kite is in the sky.','风筝在空中摇摆。说一说它在哪里。',kite),
  word('jigsaw','拼图','四块拼板散开了。观察白色弧线。','a jigsaw','先拼好上面的两块。第一拍重读，第二拍把嘴张开。','Let us finish the jigsaw.','把下半部分拼好，白线围成圆。请朋友一起来完成拼图。',puzzle),
  word('toy','玩具','看这辆小车，它是缩小的玩具。','a toy bus','说清是哪种玩具，把玩具放在公共汽车前面。','I like this toy.','指一指朋友手里的玩具，说出自己的喜好。',transfer('bus',-1)),
  word('cat','猫','看尖耳朵和胡须。这里是玩具猫。','a toy cat','把玩具猫传给同伴。','Can I play with the cat?','看它又回来了。想玩别人的玩具，先问可不可以。',transfer('cat',-1,true)),
  word('dog','狗','看看垂下的耳朵，认一认玩具狗。','my toy dog','说我的玩具狗，先说属于谁。','You can play with my dog.','玩具到同伴手里。试着说允许别人玩自己的玩具。',transfer('dog',1)),
  word('bike','自行车','看看两个轮子和脚踏车架。听中间滑动的元音。','a toy bike','轮子向前转动。说出这是一辆玩具自行车。','Look at my bike.','小朋友请你看他的自行车。换成你来介绍。',cycle),
  word('bus','公共汽车','看车窗和轮子。词尾有轻轻的嘶声。','a toy bus','这是一辆玩具公共汽车。仔细看车身侧面。','The bus can move.','小车向前开了。你还能找到哪种会动的玩具？',a=>{
    const car=bus(a,-2.19,.03,0)
    a.animate(0,t=>car.rotation.y=1.49*(1-t))
    a.rod([-4,-.74,0],[4,-.74,0],.056,cream,1,'road')
    a.move(car,2,[2.29,.03])
  }),
  word('this','这个','比较远处和近处的两个玩具。说这个，指离自己近的那个。','What is this?','近处的娃娃被圈住了。试着问它是什么。','This is a doll.','娃娃来到面前。回答时，可以用这个开头。',a=>{
    a.size(bus(a,2.42,1.11,0),.44)
    const toy=doll(a,-1.73,-.31,0)
    const ring=a.ring(-1.73,-.31,1.2,1.38,gold,1,'this')
    for(const obj of [toy,ring])a.move(obj,2,[0,-.31])
  }),
  word('mum','妈妈','这是对妈妈的亲切称呼。听开头和结尾，双唇都要合上。','Mum, look!','小朋友拿着礼物，请妈妈看。','This is for you, Mum.','礼物送到妈妈手里。注意句尾的称呼。',a=>{
    a.actor(2.34,-.04,green,0,'mum',1.27);a.actor(-2.33,-.49,sky,1,'child',.87)
    a.move(a.size(gift(a,-1.55,1),.71),2,[1.53,-.31],.81)
  }),
  word('gift','礼物','看盒子上面的蝴蝶结。读末尾两个辅音，中间不加元音。','a gift for you','把礼物送给朋友。表示收礼的人，放在礼物的后面。','Thank you for the gift.','换成收到礼物的人，说谢谢你的礼物。',transfer('gift',-1)),
  word('for','给','先确定礼物从哪边来。这个词能引出收礼的人。','for my friend','右边把礼物送给左边的朋友。','This gift is for you.','金圈标出收到的礼物。对朋友说这是给你的。',transfer('gift',1)),
  word('so','很','看到朋友的玩具娃娃，想夸它特别可爱。','so cute','说程度的词放在可爱前面，语气更强。','Your doll is so cute!','看朋友收到的娃娃。试着用赞叹的语气夸一夸。',transfer('doll',1)),
  word('cute','可爱的','先看小猫的圆脸。听中间的长音。','a cute cat','把可爱的放在猫前面，描述这只玩具猫。','It is cute!','玩具传到右边。换个说法，把可爱的放在最后。',transfer('cat',-1)),
  word('play with','玩或和谁一起玩','这个词组可以接玩具，也可以接一起玩的人。','play with a ball','球抛过去了。接上球，表示玩球。','I play with my friend.','两个人互相传球。接上朋友，表示和朋友一起玩。',transfer('ball',-1,true)),
  word('good','好的','同伴愿意借玩具给你。怎样夸夸他呢？','a good friend','一位好朋友。把好的放在朋友前面。','You are a good friend.','轮流玩玩具狗。用完整的一句话夸夸朋友。',transfer('dog',-1,true)),
  word('friend','朋友','先看看来找你玩的人。单词末尾不要多加一个元音。','my friend','右边的朋友把球传过来。','This is my friend.','向别人介绍送球给你的朋友。',transfer('ball',1)),
  word('she','她','留意女孩手里的娃娃。说过她的名字以后，可以怎样指代她？','She is Kim.','她是金。现在用她代替女孩的名字。','She has a doll.','先看金圈，再说出她的玩具。',a=>{
    a.actor(-1.91,-.21,green,0,'Kim',1.26)
    a.ring(-1.91,.57,.78,.69,gold,1,'she')
    a.move(doll(a,-.71,-.54,0),2,[1.26,.11],.58)
  }),
  word('has','有','左边说我有一辆车。换成她有时，表示有的词要变。','I have a bus.','先听我有。看小车在哪一边。','She has a bus.','小车移到女孩身边。对比两句，听出变化。',a=>{
    paired(a);a.label('I',[-2.86,1.87],1,.62);a.label('she',[2.86,1.87],2,.62)
    a.move(a.size(bus(a,-1.62,-.56,0),.64),2,[1.62,-.56],.37)
  }),
  word('often','经常','看朋友第一次遇到一起。这个词表示同一件事多次发生。','We often play.','第二次见面，又一起玩球。听经常在句中的位置。','We often share toys.','第三次见面还是分享玩具。三次只是举例，经常没有固定次数。',a=>{
    paired(a);const ball=a.ball(-1.91,-.32,.42,.43,red,0,'ball')
    for(const i of range(3))a.label(String(i+1),[(i-1)*.92,1.87],i,.58)
    a.actions.push((s,t)=>ball.position.set(-1.91*Math.cos(pi*(s+t)),-.32+1.43*Math.sin(pi*t),.42))
  }),
  word('share','分享','把自己的玩具给别人一起玩。留意开头的摩擦声。','share my toys','把玩具车交给朋友。说我的玩具，用复数。','We share our toys.','轮流玩，换成说我们的玩具，听听物主词的变化。',transfer('bus',1,true)),
  word('Happy birthday!','生日快乐','看到生日蛋糕，试着说祝福。','Happy birthday, Kim!','加上过生日的人的名字。','Thank you for the gift!','生日礼物送到了，收礼物后要道谢。',a=>{
    cake(a,0,5);a.actor(2.83,-.23,sky,1,'Kim',1.14)
    a.move(a.size(gift(a,-3.14,2),.71),2,[1.41,.61],1.1)
  }),
]
