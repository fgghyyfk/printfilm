import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,cream,green,blue,pi,range } from './stage.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { tool } from './jingSchool.ts'
import { doll,bus,toyBike,paperKite } from './jingToys.ts'
import { portrait } from './jingFace.ts'
import { snack } from './jingFruit.ts'
import { meal } from './jingFood.ts'

type Stage=Parameters<LessonScene>[0]
export function model(a:Stage,name:string,x:number,s:number){
  const g=a.group(x,.22,0,s,name)
  switch(name){
    case 'Tom':case 'Sue':case 'Ann':
      g.add(a.actor(0,0,name==='Tom'?green:name==='Sue'?sky:red))
      g.add(a.label(name,[0,1.63],s,.58))
      break
    case 'morning':case 'afternoon':case 'evening':{
      const h=name==='morning'?8:name==='afternoon'?14:20
      g.add(a.ring(0,0,0,1.07,sky),a.rod([0,0,0],[0,.89,0],.046,cream),
        a.rod([0,0,.09],[.69*Math.sin(h*pi/6),.69*Math.cos(h*pi/6),.09],.071,gold))
      g.add(a.label(h+':00',[0,1.63],s,.55))
      break
    }
    case 'ball':g.add(a.ball(0,0,0,.81,red),a.ring(0,0,.02,.83,cream));break
    case 'doll':g.add(doll(a,0,0,0));break
    case 'bike':{
      const {frame}=toyBike(a)
      frame.position.set(0,-.25,0)
      frame.scale.setScalar(.65)
      g.add(frame)
      break
    }
    case 'kite':{
      const kite=paperKite(a)
      kite.position.set(0,.24,0)
      kite.scale.setScalar(.84)
      g.add(kite)
      break
    }
    case 'bus':g.add(bus(a,0,0,0));g.children[0].scale.setScalar(.81);break
    case 'cat':case 'dog':g.add(face(a,name,0,0,0));break
    case 'ruler':case 'pencil box':case 'pencil':case 'pen':case 'eraser':case 'crayon':case 'schoolbag':case 'sharpener':
      g.add(tool(a,name,0,0,0));break
    case 'ear':case 'eye':case 'mouth':case 'long hair':case 'short hair':case 'big eyes':{
      const head=portrait(a,0,0,0,name==='long hair',name==='big eyes')
      g.add(head.g)
      if(name==='ear'||name==='eye'||name==='mouth'){
        const p=name==='ear'?head.ears[1]:name==='eye'?head.eyes[0]:head.mouth
        g.add(a.ring(p.position.x,p.position.y,1.42,.34,gold))
      }
      break
    }
    case 'lemon':case 'orange':case 'milk':case 'tea':case 'water':case 'juice':case 'banana':case 'apple':case 'grape':
      g.add(snack(a,name,0,0,0));g.children[0].scale.setScalar(1.54);break
    default:g.add(meal(a,name,0,0,0))
  }
  return g
}

function select(title:string,items:string[],answer:number,ask:string,reply:string,check:string):Entry{
  return talk('听音选择 · '+title,ask,reply,check,a=>{
    for(const [i,name] of items.entries()){
      const x=2.97*(i-1),obj=model(a,name,x,0)
      obj.userData.note=(answer===i?'选对了':'再听听')+' · '+name
      a.drum(x,-1.29,0,1.23,.13,i===1?green:blue,0,'第'+(i+1)+'项')
      a.animate(0,t=>obj.rotation.y=(1-t)*(i-1.5)*.64)
      a.animate(1,t=>obj.position.y=.22+.26*Math.sin(pi*Math.max(0,Math.min(1,3*t-i))))
      if(answer===i){
        const halo=a.ring(x,-1.24,.03,1.28,gold,2,name,.087)
        halo.rotation.x=1.31
        a.animate(2,t=>{obj.position.y=.22+t*.43;halo.position.y=-1.24+.48*t})
      }
    }
  })
}
export const listeningJT:[string,Entry[]][]=[
  ['Unit 1',[
    select('谁回答了问题',['Sue','Tom','Ann'],2,"What's your name?|先看看三位同学的名字。","I'm Ann.|点出作自我介绍的同学。",'Hello, Ann!|听一听，问候时又叫到了同一个名字。'),
    select('放学后几点见面',['morning','afternoon','evening'],1,'Good afternoon!|听问候语，判断是几点见面。','Two in the afternoon.|看看三个钟面，点出符合下午两点的那一个。','It is two.|十四点就是下午两点，时针指向二。'),
  ]],
  ['Unit 2',[
    select('新买的文具',['sharpener','pencil','schoolbag'],0,'Look!|仔细听同学展示的新东西。','I have a new sharpener.|点出这件学习用品。','It is a sharpener.|观察圆孔，想想可以把什么放进去。'),
    select('丢了什么',['pen','eraser','crayon'],2,"I can't find my crayon.|先听没有找到的是什么。","Can I use your crayon?|点出要借的东西。",'Here is a crayon.|这是画画用的蜡笔。听两次提到的物品名。'),
  ]],
  ['Unit 3',[
    select('猜礼物',['bus','doll','ball'],1,'Is it a ball?|先听猜测。不要急着选。',"No, it's a doll.|听清否定之后提到的玩具，点一下。",'A doll for you!|有小裙子的是玩偶，注意它和球的开头发音。'),
    select('想借的玩具',['dog','cat','bus'],0,'I have a toy cat.|这是说话的人已经有的。','Can I play with your toy dog?|点出他想借的玩具。','Here is the dog.|耳朵向下垂的是小狗。注意区分已有和想借。'),
  ]],
  ['Unit 4',[
    select('指一指脸上的位置',['mouth','ear','eye'],1,'Look at my face.|看金圈标出的位置。','This is my ear.|点出听到的部位所在的头像。','My ear.|耳朵在脸的侧面。把眼睛和耳朵的读音分清。'),
    select('两条外貌线索',['short hair','long hair','big eyes'],2,'My friend has short hair.|先排除长头发的朋友。','He has big eyes too.|还要眼睛大，点出同时满足两个条件的朋友。','Short hair and big eyes.|把两个线索连起来，再看一遍选中的头像。'),
  ]],
  ['Unit 5',[
    select('购物时改主意',['water','juice','tea'],0,"Let's buy some juice.|先听第一位的提议。","No, let's buy some water.|点出第二位改选的饮料。",'Water, please.|确认最后的选择，听否定词后面的内容。'),
    select('水果调查',['grape','banana','apple'],1,"I don't like apples.|说话人不喜欢苹果。",'I like bananas.|选出他喜欢的水果。','Bananas, please.|看弯弯的香蕉。点水果时可以在后面加上请。'),
  ]],
  ['Unit 6',[
    select('早餐选了什么',['rice','bread','egg'],2,'Have some bread.|先听主人请客人吃什么。','An egg, please.|客人想吃别的。点出客人选的那一样。','Here is your egg.|递给客人的是鸡蛋。留意单数名词前的小词。'),
    select('晚饭需要的食材',['potato','fish','tomato'],0,'What do we need?|看看桌上的三样食材。','We need potatoes.|点选听到的蔬菜。','A potato.|看浅褐色的表皮，区分土豆和番茄。'),
  ]],
]

// 每一步换一个实物和短句。沿鼓面落下的球给出学生跟读时可重复的拍数。
function chant(title:string,items:string[],counts:number[],one:string,two:string,three:string):Entry{
  return talk('节奏跟读 · '+title,one,two,three,a=>{
    const beats=range(4).map(i=>{
      const x=2.09*(i-1.5)
      const drum=a.group(x,-1.25,0,0,'第'+(i+1)+'拍')
      drum.add(a.drum(0,0,0,.74,.49,blue),a.drum(0,.26,0,.79,.068,cream))
      drum.rotation.x=.32
      return drum
    })
    const ball=a.ball(0,-.64,.31,.22,gold,0,'跟读')
    const objects=items.map((name,i)=>model(a,name,0,i))
    a.actions.push((s,t)=>{
      const n=counts[s],index=Math.min(n-1,Math.floor(n*t))
      const jump=Math.sin(pi*(n*t-index))
      beats.forEach((g,j)=>{
        g.position.x=(j-(n-1)/2)*2.09
        g.visible=j<n
        g.scale.y=j===index?.72+.28*jump:1
      })
      ball.position.x=beats[index].position.x
      ball.position.y=-.64+.47*jump
      objects.forEach((obj,i)=>{
        obj.visible=i===s
        obj.scale.setScalar(.87)
        obj.position.y=.84+.24*jump
        obj.rotation.y=.39*Math.sin(pi*2*t)
      })
    })
  })
}
export const rhythms:[string,Entry[]][]=[
  ['Unit 1',[
    chant('点名接龙',['Sue','Ann','Tom'],[2,2,3],'Hello, Sue!|看鼓面，分两组读问候和名字。','Hi, Ann!|换一种问候，第二拍叫名字。',"Hi, I'm Tom.|换成自己介绍，把名字放在最后一拍。"),
    chant('见面看时间',['morning','afternoon','evening'],[2,3,2],'Morning, Tom!|看八点的钟，分两组读。','Good afternoon, Sue!|午后问好，三拍依次读出问候的两个词和名字。','Evening, Ann!|晚上又见面了，换成两组读。'),
  ]],
  ['Unit 2',[
    chant('文具报到',['pencil','schoolbag','sharpener'],[2,2,3],'My pencil.|两拍，先说我的，再说文具。','My schoolbag.|换成书包，轻轻拍两下。','I have a sharpener.|分成我、拥有、一个卷笔刀三组。'),
    chant('借用再归还',['pen','eraser','crayon'],[3,3,2],'Can I borrow a pen?|按我能否、借、一支钢笔来读。','Can I borrow an eraser?|换成一块橡皮，注意冠词也跟着变。','Your crayon. Thanks!|还蜡笔时，两拍说出你的蜡笔和谢谢。'),
  ]],
  ['Unit 3',[
    chant('打开礼物',['doll','ball','bus'],[2,3,3],'A doll! A doll!|玩偶出现，重复两遍。','Look! A red ball!|三拍读出看、红色的、球。','Look! A toy bus!|把后两组换成玩具和公共汽车。'),
    chant('轮流玩',['cat','dog','ball'],[2,2,3],'My toy cat.|先说我的，再说玩具猫。','Your toy dog.|换成你的，听人称和玩具怎样一起变化。','Our ball. Your turn!|先说我们的球，再把轮到你分成两拍。'),
  ]],
  ['Unit 4',[
    chant('手指和五官',['ear','eye','mouth'],[2,2,3],'My ear.|金圈在脸的侧面，两拍跟读。','My eye.|换到眼睛，听元音的变化。','This is my mouth.|分成这是、我的、嘴巴三组。'),
    chant('外貌短句',['short hair','long hair','big eyes'],[2,2,3],'Short hair.|头发短，两拍依次说特征和部位。','Long hair.|只替换第一拍，描述长头发。','She has big eyes.|先说她有，再分两拍说大眼睛。'),
  ]],
  ['Unit 5',[
    chant('买饮品',['milk','water','juice'],[2,2,3],'Milk, please.|先说牛奶，第二拍说请。','Water, please.|只替换饮品，保持两拍。',"Let's get some juice.|三组跟读，先发出邀请，再说买和果汁。"),
    chant('水果问答',['banana','apple','grape'],[3,3,3],'Do you like bananas?|问句分三组，最后一组换水果。','Yes, I like apples.|先肯定，再读我喜欢和苹果。',"No, I don't like grapes.|先否定，再说我不喜欢和葡萄。"),
  ]],
  ['Unit 6',[
    chant('端早餐',['bread','egg','rice'],[3,3,2],'Have some bread, Sue.|三拍读出请吃、面包和名字。','Have an egg, Tom.|换成鸡蛋，听前面的小词。','Rice, please.|客人开口要米饭，分两组说。'),
    chant('晚饭点菜',['chicken','fish','potato'],[2,3,4],'Chicken for dinner?|先问鸡肉，再说晚餐。','Fish for dinner, please.|换成鱼，最后加上礼貌用语。','I want potatoes too.|四拍依次说我、想要、土豆和也。'),
  ]],
]
