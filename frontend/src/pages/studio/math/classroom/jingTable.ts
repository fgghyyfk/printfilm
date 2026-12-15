import type { Entry } from './books.ts'
import { type Stage,adjust } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { say } from './englishThree.ts'
import { model } from './jingListen.ts'
import { snack } from './jingFruit.ts'
import { pupil } from './pepMotion.ts'
import { gold,sky,green,red,cream,wood,blue,pi,range } from './stage.ts'

function buy(a:Stage,items:string[]){
  const cart=a.group(0,-1.33,.31,0,'购物车')
  cart.add(a.box(0,0,0,4.737,.15,1.359,wood),a.box(0,.523,.768,4.651,.109,.093,sky))
  for(const i of range(9))cart.add(a.drum(.553*(i-4),.288,.765,.038,.611,cream))
  for(const d of [-1,1])cart.add(a.ball(d*1.813,-.312,.328,.251,blue))
  for(const [i,word] of items.entries()){
    const x=(i-(items.length-1)/2)*1.377
    const drink=snack(a,word,x*1.626,1.16,0)
    a.move(drink,i,[x,-.647,.316],.297)
    a.label(word,[x*1.626,2.053,.29],i,.427)
    if(items.length===2)a.animate(2,t=>drink.position.x=x+1.258*t)
  }
  if(items.length===2)a.animate(2,t=>cart.position.x=1.258*t)
}
function survey(name:string,plural:string,meaning:string,initial:number):Entry{
  return adjust('水果调查 · '+meaning,['回答（0 否、1 是）',0,1,initial],
    ['Do·you·like·'+plural+'?',"Yes,·I·do.·No,·I·don't.",'Record·the·answer.'],n=>({
      steps:['只问同伴是否喜欢'+meaning+'，看图认出这种水果。','先听肯定与否定两种说法。拖动水果切换示例里的回答。',n?'回答是肯定的，在'+meaning+'一栏打钩。':'回答是否定的，给'+meaning+'标叉，别改动其他水果的记录。'],
      demo:a=>{
        const person=pupil(a,-2.771,initial?sky:gold,.966)
        const item=model(a,name,0,0)
        item.userData.note='拖动更改'+meaning+'这一项'
        a.size(item,1.366)
        a.animate(0,t=>item.rotation.y=.884*(1-t))
        a.animate(1,t=>{
          person.head.rotation.x=n?.55*Math.abs(Math.sin(pi*t)):0
          person.head.rotation.y=n?0:.788*Math.sin(2*pi*t)
        })
        const color=n?green:red
        const mark=a.group(2.817,.147,0,2,n?'喜欢':'不喜欢')
        mark.add(a.ring(0,0,0,1.027,color))
        if(n)mark.add(a.rod([-.573,0,.082],[-.138,-.461,.082],.102,color),a.rod([-.138,-.461,.082],[.626,.433,.082],.102,color))
        else for(const d of [-1,1])mark.add(a.rod([-.529,.529*d,0],[.529,-.529*d,0],.106,color))
        a.animate(2,t=>mark.scale.setScalar(t))
        a.label(n?'Yes, I do.':"No, I don't.",[0,1.931],1,.589)
        say(a)
      },
    }))
}
function askDad(a:Stage,yes:boolean){
  const father=pupil(a,-2.81,blue,1.057)
  father.body.rotation.y=.564
  const fruit=model(a,yes?'orange':'lemon',1.254,0)
  a.size(fruit,1.113)
  a.animate(1,t=>{
    father.head.rotation.y=yes?0:.727*Math.sin(pi*2.5*t)
    father.head.rotation.x=yes?.616*Math.sin(pi*t):0
  })
  a.move(fruit,2,[yes?-1.121:2.571,.218,.271],.528)
  const ring=a.ring(yes?-1.121:2.571,.218,.02,1.233,yes?green:red,2,yes?'肯定':'否定')
  a.animate(2,t=>ring.scale.setScalar(t))
}
function salad(a:Stage,x:number,y:number,vegetable:boolean,s:number){
  const bowl=a.group(x,y,0,s,vegetable?'vegetable salad':'fruit salad')
  bowl.add(a.solid(new a.T.CylinderGeometry(1.104,.683,.769,28),vegetable?sky:cream,[0,-.333,0],0))
  for(const i of range(12)){
    const r=.234*Math.sqrt(i),c=(vegetable?[green,red,green]:[gold,red,0x9265db])[i%3]
    const bit=a.ball(r*Math.sin(i*2.4),.353-r*r*.379,r*Math.cos(i*2.4),.216,c)
    if(vegetable)bit.scale.x=1.29
    bowl.add(bit)
  }
  bowl.rotation.x=.424
  return bowl
}
function send(a:Stage,word:string,accept:boolean){
  const host=pupil(a,-2.946,green,.957)
  const guest=pupil(a,2.946,sky,.847)
  host.body.rotation.y=.781
  guest.body.rotation.y=-.752
  const plate=a.group(-1.548,-.137,.431,0,word)
  const item=model(a,word,0,0)
  item.position.y=.591
  plate.add(a.drum(0,0,0,1.033,.137,cream),item)
  a.animate(0,t=>host.limbs[1].upper.rotation.x=-1.416*t)
  a.animate(1,t=>{
    plate.position.x=-1.548+1.833*t
    guest.head.rotation.y=accept?0:-.611*Math.sin(2*pi*t)
    guest.head.rotation.x=accept?.546*Math.sin(pi*t):0
  })
  a.animate(2,t=>{
    plate.position.x+=(accept?1.322:-1.833)*t
    guest.limbs[0].upper.rotation.x=accept?-1.446*t:-.136
  })
  const halo=a.ring(accept?1.607:-1.548,-.204,.303,1.088,accept?green:red,2,accept?'接过':'婉拒')
  halo.rotation.x=1.296
}
export const jingTable:Entry[]=[
  talk('购物提议 · 最初是哪两种','Shall we buy some water?|先找水。','How about juice too?|另一种是果汁，不要漏掉。','Water and juice.|车中现在有两样，听把它们连起来的词。',a=>buy(a,['water','juice'])),
  talk('购物提议 · 加一样','Water and juice.|记住原先的两杯，先放水。','One glass of juice.|放进果汁，再听同伴说什么。','Let us get milk too.|最后加的是牛奶。也表示保留原来的两种。',a=>buy(a,['water','juice','milk'])),
  talk('为谁选茶 · 联系明天的事','Dad likes tea.|先找爸爸喜欢的茶。','His birthday is tomorrow.|明天是爸爸的生日。注意这里说的是谁。','Tea for Dad.|把茶送到爸爸那一边。',a=>{
    a.actor(2.764,-.262,green,0,'爸爸',1.214)
    const tea=a.size(model(a,'tea',-2.822,0),.79)
    a.move(tea,2,[1.556,-.327,.217],.754)
    for(const i of [0,1]){
      a.label(i?'tomorrow':'today',[i*2.621-1.31,2.01],1,.516)
      const day=a.ring(i*2.621-1.31,1.232,0,.49,i?gold:sky,1,i?'明天':'今天')
      a.animate(1,t=>day.rotation.y=pi*.5*(1-t))
    }
    a.move(a.ball(-1.31,1.232,0,.194,gold,1,'隔一天'),1,[1.31,1.232])
  }),
  talk('购物接龙 · 别漏了上一位','Some milk, please.|听清第一杯是牛奶。','Some water too.|下一位提议买水，末尾加上也。','Milk and water.|最后两种一起带走，说完再检查。',a=>buy(a,['milk','water'])),
  talk('给家人做东西前先问 · 橙子','Do you like oranges?|先问爸爸喜不喜欢橙子。','Yes, I do.|看到他点头，听完整的肯定回答。','Dad likes oranges.|把回答换成自己的转述，水果可以移向爸爸。',a=>askDad(a,true)),
  talk('同一个人会不会有不同回答','How about lemons?|问题里的水果换成了柠檬。',"No, I don't.|爸爸摇头，注意回答里多出来的否定。","Dad doesn't like lemons.|把柠檬移开。不能沿用上一个问题的答案。",a=>askDad(a,false)),
  survey('apple','apples','苹果',1),
  survey('banana','bananas','香蕉',0),
  survey('grape','grapes','葡萄',1),
  survey('orange','oranges','橙子',0),
  survey('lemon','lemons','柠檬',1),
  talk('阅读购物清单 · 想买和买到','I want ice cream.|先看孩子想要的第一样。','And some candy.|第二样是糖果。','Mum says no.|妈妈没有同意。想要不能直接算成已经买到。',a=>{
    const basket=a.group(0,-1.238,0,0,'购物篮')
    basket.add(a.box(0,0,0,3.136,.118,1.475,wood))
    for(const d of [-1,1]){
      basket.add(a.box(d*1.504,.418,0,.113,.832,1.462,wood))
      const sweet=snack(a,d<0?'ice cream':'candy',d*2.515,.674,d<0?0:1)
      a.animate(2,t=>sweet.position.x=d*(2.515+.809*t))
      a.rod([-.733,d*.631,.427],[.733,-d*.631,.427],.089,red,2,'未同意')
    }
  }),
  talk('水果沙拉 · 先问再选','Which fruit do you like?|先听家长喜欢哪种水果。','Apples and grapes.|这里选苹果和葡萄，点出这两种。','Buy those two.|把同意的两样放在一起，香蕉留在原位。',a=>{
    for(const [i,name] of ['apple','banana','grape'].entries()){
      const item=model(a,name,(i-1)*2.735,0)
      item.userData.note=i===1?'这次没选香蕉':'选中了 · '+name
      if(i!==1)a.move(item,1,[(i-1)*.865,-.816,.177],.644)
    }
    a.box(0,-1.536,0,3.563,.184,1.593,wood,2,'买下这两样')
  }),
  talk('水果沙拉 · 从原料到送给谁','Here is the fruit.|看一看选好的水果。','A fruit salad.|做成一碗沙拉，注意成品的名称。','This is for you.|最后把沙拉端给家长。',a=>{
    a.actor(2.884,-.239,blue,0,'家长',1.241)
    a.move(model(a,'apple',-3.18,0),1,[-1.01,-.917])
    a.move(model(a,'grape',-1.224,0),1,[-1.02,-.917])
    const bowl=salad(a,-1.139,-.593,false,1)
    a.move(bowl,2,[1.328,-.136,.431],.669)
  }),
  talk('早餐里的动作 · 请吃面','Noodles for breakfast?|先听妈妈建议吃什么。','Have some noodles.|这里是请吃面条的意思。','Thanks. I like noodles.|先接受再说喜欢，面碗到了孩子这一边。',a=>send(a,'noodles',true)),
  talk('再添一样 · 一个鸡蛋','One more thing.|再听还想添什么。','An egg too?|鸡蛋的开头是元音，用表示一个的小词。','Yes, please.|这一轮是接受的示范，鸡蛋移向客人。',a=>send(a,'egg',true)),
  talk('早餐转折 · 开头的谢谢不等于答应','An egg?|先听建议。','Thank you, but ...|表示谢意以后有转折，别提前判断。',"I don't like eggs.|说到这里表示不喜欢。看托盘先退回来。",a=>send(a,'egg',false)),
  talk('换成面包怎样婉拒','Some bread?|先认面包的切片。','No, thank you.|拒绝也可以表示感谢。','Not today, thanks.|这一回没有接过来，听清末尾的礼貌用语。',a=>send(a,'bread',false)),
  talk('晚饭前先说自己的状态','I am hungry.|肚子饿了，说的是自己的感受。','Dinner soon?|再问是否快吃晚饭了。','Time for dinner.|桌子摆好，可以准备吃了。',a=>{
    const kid=pupil(a,-1.766,sky,.967)
    a.animate(0,t=>{for(const l of kid.limbs){l.upper.rotation.x=-.792*t;l.fore.rotation.z=-l.d*1.428*t}})
    a.move(a.box(2.928,-.691,0,3.587,.172,1.793,wood,1,'餐桌'),1,[1.571,-.691])
    for(const d of [-1,1])a.box(1.571+d*1.492,-1.276,0,.136,1.012,.137,wood,2,'桌腿')
    a.move(model(a,'rice',1.655,2),2,[1.655,-.089])
  }),
  talk('晚饭回答里先说了什么','What would you like?|听到想吃什么，要用食物回答。','Some fish.|先点鱼，看看盘子在哪一边。','Fish and rice.|后面又补了米饭。两样都要留在桌上。',a=>{
    a.box(0,-.933,0,6.941,.142,2.236,wood,0,'晚餐')
    for(const d of [-1,1])a.drum(1.595*d,-.767,0,1.257,.113,cream,0,'餐位')
    a.move(model(a,'fish',-3.173,1),1,[-1.595,-.149,.16],.553)
    a.move(model(a,'rice',3.173,2),2,[1.595,-.149,.13],.472)
  }),
  talk('听建议 · 蔬菜可以怎么加','What about tomatoes?|对方开始提议加一道菜。','Tomatoes with eggs?|听两个食材怎么搭配。','That sounds good.|同意提议后，两种食材出现在同一盘中。',a=>{
    for(const [i,k] of ['tomato','egg'].entries()){
      const item=model(a,k,(i-.5)*4.72,i)
      a.move(item,2,[0,-.38],.421)
      a.animate(2,t=>item.scale.setScalar(1-t))
    }
    const dish=model(a,'tomatoes with eggs',0,2)
    a.animate(2,t=>dish.scale.setScalar(1.27*t))
    a.drum(0,-.522,.23,1.32,.132,cream,2,'一道菜')
  }),
  talk('晚餐调查 · 谁想要哪道菜','What is for dinner?|先明确调查的是晚餐。','I would like chicken.|第一位选鸡肉。','I would like fish.|第二位选鱼。把每道菜和回答的人配起来。',a=>{
    for(const [i,d] of [-1,1].entries()){
      a.actor(2.784*d,.083,i?sky:gold,0,'回答人')
      a.move(model(a,i?'fish':'chicken',0,i+1),i+1,[1.828*d,-.515,.517],.513)
    }
  }),
  talk('午餐点单 · 一个人到两个人','What do you want for lunch?|这次调查午餐，轮到谁说？','Rice for me.|先为一人点米饭。','Rice for both of us.|第二位也想要，合并成两份。',a=>{
    for(const d of [-1,1]){
      a.drum(1.853*d,-.776,0,1.243,.137,sky,0,'午餐位')
      a.move(model(a,'rice',3.027*d,d<0?1:2),d<0?1:2,[1.853*d,-.12,.28],.436)
    }
    a.path([[-3.116,1.242],[-3.116,1.66],[3.116,1.66],[3.116,1.242]],gold,2,.057,'两份')
  }),
  talk('复习二 · 我会做的菜','I can cook potatoes.|先听土豆，注意复数词尾。','Tomatoes with eggs too.|第二道菜里有两种食材。','I can cook both.|再用一个动词概括两道菜。',a=>{
    for(const d of [-1,1]){
      a.drum(d*1.794,-.594,.18,1.327,.14,cream,0,'熟食')
      a.move(model(a,d<0?'potato':'tomatoes with eggs',d*3.054,d<0?0:1),d<0?0:1,[1.794*d,.073,.15],.447)
      a.move(a.ball(d*1.794,1.026,.186,.088,cream,2,'热气'),2,[d*1.694,1.813,.12])
    }
  }),
  talk('复习二 · 朋友会拌哪两种沙拉','Fruit salad.|先看水果沙拉。','Vegetable salad.|第二碗换了原料，听开头的词。','He can make both.|两种都是朋友会做的。注意动词。',a=>{
    for(const d of [-1,1]){
      const bowl=salad(a,d*3.167,.562,d>0,d<0?0:1)
      a.move(bowl,d<0?0:1,[1.629*d,-.114],.426)
      a.ring(1.629*d,-.947,0,1.24,gold,2,'沙拉').rotation.x=1.378
    }
  }),
  talk('复习二 · 谁喜欢谁做的东西','I like his salads.|蓝衣人喜欢朋友做的沙拉。','He likes my dishes.|朋友也喜欢蓝衣人做的菜。','We like each other’s food.|交换两种食物，确认两个物主。',a=>{
    for(const d of [-1,1])a.actor(3.21*d,-.221,d<0?sky:gold,0,'朋友')
    a.move(salad(a,1.68,.418,false,0),0,[-1.647,.08],1.241)
    a.move(model(a,'potato',-1.433,1),1,[1.614,.138],.461)
    for(const d of [-1,1])a.ring(1.621*d,-.978,0,1.247,green,2,'喜欢').rotation.x=1.316
  }),
]
