import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,green,cream,blue,wood,violet,pi,range } from './stage.ts'
import { word } from './pepPeople.ts'
import { paired } from './englishThree.ts'
import { orange } from './pepGarden.ts'

type Stage=Parameters<LessonScene>[0]
const liquids:Record<string,number>={milk:0xfffbed,water:sky,tea:0xcb8127,juice:orange,cola:0x68382b}
export function snack(a:Stage,kind:string,x:number,y:number,s:number){
  if(kind==='apple')return a.fruit(x,y,s)
  const g=a.group(x,y,.18,s,kind)
  if(kind in liquids){
    const c=liquids[kind]
    g.add(a.drum(0,0,0,.48,1.16,c))
    for(const h of [-.58,.58]){
      const rim=a.ring(0,h,0,.48,cream,0,'',.036)
      rim.rotation.x=pi/2;g.add(rim)
    }
    if(kind==='tea')g.add(a.ring(.54,0,0,.28,wood),a.box(-.14,.61,.03,.34,.053,.16,green))
    if(kind==='juice')g.add(a.rod([.14,.11,0],[.41,1.08,0],.046,red),a.rod([.41,1.08,0],[.76,1.08,0],.046,red))
    if(kind==='cola')for(const i of range(6)){
      const bubble=a.ball(.28*Math.sin(i*5),0,.46,.049,cream)
      g.add(bubble)
      a.actions.push((_,t)=>bubble.position.y=(i/6+2*t)%1-.48)
    }
    g.rotation.x=.25
  }else if(kind==='banana'){
    const curve=a.solid(new a.T.TorusGeometry(.67,.18,12,30,2.17),gold,[0,.34,0],0)
    curve.rotation.z=-pi/2-1.085
    g.add(curve,a.drum(.6,.15,0,.093,.29,green),a.ball(-.58,.03,0,.079,wood))
  }else if(kind==='grape'){
    for(const i of range(3))for(const j of range(3-i))g.add(a.ball(.34*(j-1+i*.5),.34-.34*i,.049*j,.205,violet))
    g.add(a.rod([0,.36,0],[.23,.72,0],.044,wood))
  }else if(kind==='lemon'){
    const skin=a.ball(0,0,0,.44,0xffde20)
    skin.scale.x=1.36;g.add(skin)
    for(const d of [-1,1])g.add(a.ball(.54*d,0,0,.122,0xffde20))
    g.rotation.z=.23
  }else if(kind==='orange'){
    g.add(a.ball(0,0,0,.51,orange),a.ball(.13,.46,0,.139,green))
  }else if(kind==='ice cream'){
    const cone=a.solid(new a.T.ConeGeometry(.42,1.14,16),0xe09c52,[0,-.37,0],0)
    cone.rotation.z=pi
    g.add(cone,a.ball(0,.41,0,.48,0xffb2c6),a.ball(0,.87,0,.138,red))
  }else if(kind==='candy'){
    g.add(a.ball(0,0,0,.42,red),a.drum(0,0,0,.43,.17,cream))
    for(const d of [-1,1]){
      const end=a.solid(new a.T.ConeGeometry(.34,.47,5),sky,[.56*d,0,0],0)
      end.rotation.z=d*pi/2;g.add(end)
    }
    g.rotation.z=.34
  }else throw Error(kind)
  return g
}
function pour(kind:string):LessonScene{
  return a=>{
    const c=liquids[kind]
    const source=snack(a,kind,-2.68,.95,0)
    a.animate(1,t=>{source.rotation.z=-1.73*Math.sin(pi*t);source.position.x=-2.68+1.59*Math.sin(pi*t)})
    const drink=snack(a,kind,.21,-.74,1)
    a.animate(1,t=>{drink.scale.y=t;drink.position.y=-1.32+.58*t})
    for(const i of range(8)){
      const drop=a.ball(0,0,0,.087,c,1,'drop')
      a.animate(1,t=>{
        const u=(t-.29)*3-i*.064
        drop.visible=u>0&&u<1
        drop.position.set(-.62+.83*u,1.02-1.78*u*u,.24)
      })
    }
    a.actor(3.14,-.01,green,2,'child',1.16)
    a.animate(2,t=>{drink.position.x=.21+2.21*t;drink.position.y+=.55*t})
  }
}
function pair(one:string,two:string,choose=0):LessonScene{
  return a=>{
    const items=[one,two].map((name,i)=>{
      const x=i?1.79:-1.79
      const obj=a.size(snack(a,name,x,1.54,i),1.57)
      a.move(obj,i,[x,-.06],.14)
      a.drum(x,-1.22,0,1.28,.16,cream,i,'plate')
      return obj
    })
    if(choose===2)a.path([[-3.29,-1.36],[-3.29,-1.68],[3.29,-1.68],[3.29,-1.36]],gold,2,.047,'both')
    else{
      const obj=items[choose]
      a.animate(2,t=>obj.position.y+=.57*t+.76*t*(1-t))
      a.ring(obj.position.x,.53,1.31,1.31,gold,2,obj.userData.note)
    }
  }
}
export function shop(a:Stage,first:string,second:string){
  const basket=a.group(0,-1.1,.87,0,'basket')
  basket.add(a.box(0,-.44,0,3.61,.17,.41,wood),a.box(0,.26,0,3.72,.13,.41,wood))
  for(const i of range(9))basket.add(a.box(-1.69+i*.423,-.11,0,.092,.69,.31,wood))
  for(const [i,name] of [first,second].entries()){
    const d=i?1:-1
    a.move(snack(a,name,d*3.02,.97,0),i+1,[.75*d,-.85],.38)
  }
}
function group(a:Stage,kind:string){
  for(const i of range(3)){
    const x=(i-1)*2.54
    const item=a.size(snack(a,kind,x,1.78,i),1.28)
    a.move(item,i,[x,0],.16)
  }
  a.drum(0,-1.05,0,3.6,.14,cream,0,'plate')
}
export const drinks:Entry[]=[
  word('milk','牛奶','看杯子里的白色饮料。词尾两个辅音之间不添元音。','some milk','牛奶倒进杯中。说一些牛奶，不用加复数词尾。','I want some milk.','杯子送到小朋友手边，试着说自己想喝牛奶。',pour('milk')),
  word('water','水','这是水，读开头时嘴唇先拢圆。','a glass of water','看水倒进杯子。用杯来说明水的量。','Some water, please.','需要水时可以这样说，末尾加上请。',pour('water')),
  word('tea','茶','茶杯有个把手。读单词时，先碰上齿龈再送气。','a cup of tea','倒出一杯茶，说出容器和里面的饮料。','This tea is for you.','把茶送给对方。句尾说明给谁。',pour('tea')),
  word('juice','果汁','看橙色的饮料。听词尾轻轻的气流声。','orange juice','把橙子的名称放在前面，就说出了果汁口味。','I like orange juice.','果汁递过来了，试着说出自己喜欢的饮料。',pour('juice')),
  word('cola','可乐','看看杯里的气泡，读的时候第一拍重，第二拍轻。','some cola','杯中多了一些可乐。这个饮料名通常不直接跟数字。','Is this cola?','看着递过来的饮料，向对方确认是不是可乐。',pour('cola')),
  word('apple','苹果','先看一只苹果。这个词是元音开头。','two apples','第二个苹果放好了，数两只时加上复数词尾。','I want three apples.','把第三个也数上。说清自己想买多少个。',a=>group(a,'apple')),
  word('banana','香蕉','看弯曲的黄色水果。听三拍中哪一拍最重。','two bananas','又多了一根香蕉。仔细听复数的声音。','Three bananas, please.','现在是三根，购物时说出数量，别忘了请。',a=>group(a,'banana')),
  word('orange','橙子','左边是圆圆的橙子。这里说的是水果。','an orange','柠檬也来了。先说一个橙子，听前面的冠词。','I like oranges.','被圈出的水果是橙子。泛指喜欢橙子，听复数多出来的一拍。',pair('orange','lemon')),
  word('grape','葡萄','一串里有很多颗，单独一粒葡萄用这个词。','some grapes','再来一串。说一些葡萄，听词尾两个辅音。','Three bunches of grapes.','数整串的葡萄，这次用串作单位。',a=>group(a,'grape')),
  word('lemon','柠檬','先出现的是橙子。等一等，看看哪种水果两头尖。','a lemon','右边是黄柠檬，读第一拍时舌尖抵住上齿龈。','Do you like lemons?','金圈停在柠檬旁，问问同学是否喜欢吃。',pair('orange','lemon',1)),
  word('drink','饮料','先看第一杯。这个词能用来表示一类喝的东西。','two drinks','水和果汁各一杯，合在一起说两份饮料。','Which drink do you like?','用哪一种开头提问，请朋友从两杯中选一杯。',pair('water','juice',2)),
  word('fruit','水果','看到苹果，想一想它属于哪一类食物。','some fruit','现在又有香蕉。把水果作为一类东西来讲。','Apples and bananas are fruit.','把两种水果放在一起，说出它们的共同类别。',pair('apple','banana',2)),
  word('buy','买','购物篮是空的。读这个词，听元音从大口滑向小口。','buy some milk','先把牛奶放进篮子，表示买的动词在前面。',"Let's buy some tea too.",'再添上茶。用一句话邀请家人也买些茶。',a=>shop(a,'milk','tea')),
  word('some','一些','不说确切数量时可以用这个词。','some water','水放进篮子，这里表示一些水。','I want some apples.','再放入苹果。这个词既能修饰水，又能修饰复数名词。',a=>{
    shop(a,'water','apple')
    a.move(a.fruit(2.36,.89,2),2,[.03,-.76],.69)
  }),
  word('too','也','先听一种饮料，然后看看还需要买什么。','I want some juice.','先把果汁放进篮子，听第一句。','I want some water too.','又要水，听表示也的词放在句末。',a=>shop(a,'juice','water')),
  word('tomorrow','明天','看日历上今天是哪一天。明天就是今天的下一天。','today and tomorrow','左边是今天，右边是明天。金圈向右移动一格。',"Tomorrow is Dad's birthday.",'礼物落在明天这一格。试着说爸爸的生日在明天。',a=>{
    for(const i of [0,1]){
      a.box(i*3.22-1.61,.21,0,2.64,2.93,.14,cream,0,'day')
      a.box(i*3.22-1.61,1.43,.21,2.64,.47,.21,red,0,'calendar')
      a.label(String(i+8),[i*3.22-1.61,.09,.23],0,1.14,'#22455e')
    }
    a.move(a.ring(-1.61,.08,.44,.87,gold,0,'day'),1,[1.61,.08],.61)
    const box=a.group(3.62,.91,.46,2,'gift')
    box.add(a.box(0,0,0,.89,.77,.74,blue),a.box(0,0,0,.17,.84,.81,gold));a.move(box,2,[2.61,-.83])
  }),
  word('like','喜欢','先想想自己对葡萄的喜好。','Do you like grapes?','出现了两种水果。问题问的是葡萄，注意听名词。','Yes, I like grapes.','金圈标出喜欢的那种，先肯定再说出喜好。',pair('grape','orange')),
  word('want','想要','看看盘子里的苹果。想要哪一种，可以直接说。','What do you want?','有了两种选择，问问朋友想要什么。','I want a banana.','右边的香蕉升起来了。回答时把东西放在想要的后面。',pair('apple','banana',1)),
  word('make','制作','先准备几种水果，想想要做什么。','make a fruit salad','苹果和香蕉放到碗里。制作后面说出成品。','We can make it together.','最后加上葡萄。说说我们能一起做这件事。',a=>{
    a.solid(new a.T.CylinderGeometry(1.8,.94,1.03,32),blue,[0,-.91,.08],0,'bowl')
    for(const [i,name] of ['apple','banana','grape'].entries())a.move(snack(a,name,(i-1)*2.79,1.34,0),i===2?2:1,[(i-1)*.86,-.26],.4)
  }),
  word('say','说','看看谁要开口了。表示说的时候，常在后面接说出的内容。','Say yes.','左边的人点头。听一听肯定的回答。','I say no to candy.','右边摇头，向糖果说不。听清拒绝的是什么。',a=>{
    const [l,r]=paired(a);snack(a,'candy',0,0,0)
    a.animate(1,t=>l.rotation.z=.26*Math.sin(pi*t));a.animate(2,t=>r.rotation.y=-.72+.64*Math.sin(4*pi*t))
    a.label('Yes',[-2.86,1.98],1,.57);a.label('No',[2.86,1.98],2,.57)
  }),
  word('ice cream','冰激凌','上面有冰激凌球，下面是蛋筒。听清两个词。','some ice cream','看左边这份。泛指一些冰激凌，用表示一些的词。','I like ice cream.','说出自己的喜好，听两个词怎样连起来。',pair('ice cream','apple')),
  word('candy','糖果','留意彩色糖纸两边扭起来的样子。','some candy','右边出现水果。指着左边说一些糖果。','No candy, thank you.','如果不想要金圈里的糖果，可以礼貌地婉拒。',pair('candy','grape')),
  word('they','它们','先看一个苹果。再来一样水果，怎样一起指代？','an apple and a lemon','前面说过的苹果和柠檬，现在可以一起指代。','They are fruit.','横线连起两样东西。听句首的词，代替了哪两个名称？',pair('apple','lemon',2)),
  word('bad','不好的','听故事里家长怎样提醒孩子。这个词的意思和好相反。','too much candy','糖果和冰激凌都出现了。注意前面说的是太多。','Too much candy is bad for you.','这里的不好说的是吃得太多。用词组说明对谁不好。',pair('ice cream','candy',1)),
]
