import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,green,cream,blue,wood,navy,pi,range } from './stage.ts'
import { word } from './pepPeople.ts'
import { snack } from './jingFruit.ts'

type Stage=Parameters<LessonScene>[0]
export function meal(a:Stage,kind:string,x:number,y:number,s:number){
  const g=a.group(x,y,.1,s,kind)
  switch(kind){
    case 'cake':
      g.add(a.drum(0,0,0,.82,.59,wood),a.drum(0,.31,0,.84,.13,cream),a.ball(0,.52,0,.157,red))
      break
    case 'bread':
      for(const d of [-1,1]){
        g.add(a.box(.18*d,-.06,.31*d,1.08,.91,.37,wood),a.box(.18*d,-.04,.31*d+.18,.96,.83,.08,cream))
        for(const k of [-1,1])g.add(a.ball(.18*d+.23*k,.36,.31*d,.33,cream))
      }
      g.rotation.y=-.34;break
    case 'rice':
    case 'soup':
    case 'noodles':{
      g.add(a.solid(new a.T.CylinderGeometry(.89,.53,.71,32),blue,[0,-.19,0],0))
      g.add(a.drum(0,.18,0,.86,.047,kind==='rice'?cream:0xc88843))
      if(kind==='rice'){
        for(const i of range(41)){
          const r=.12*Math.sqrt(i)
          const grain=a.ball(r*Math.cos(i*2.4),.52-.41*r*r,r*Math.sin(i*2.4),.13,cream)
          grain.scale.z=1.37;g.add(grain)
        }
      }else if(kind==='soup'){
        for(const i of range(5))g.add(a.box(.51*Math.cos(i*2.41),.23,.53*Math.sin(i*2.41),.24,.07,.17,i%2?cream:green))
        g.add(a.rod([.16,.23,.13],[1.19,.86,.11],.068,cream))
      }else{
        for(const i of range(6)){
          const noodle=a.ring(.29*Math.cos(i),.24+.017*i,.26*Math.sin(i),.42,gold,0,'',.051)
          noodle.rotation.x=1.31;g.add(noodle)
        }
      }
      g.rotation.x=.34;break
    }
    case 'egg':{
      const egg=a.ball(0,0,0,.53,cream);egg.scale.y=1.31;g.add(egg);g.rotation.z=.24;break
    }
    case 'chicken':
      g.add(a.ball(-.29,-.11,0,.59,0xbd6833),a.rod([0,0,0],[.74,.43,0],.12,cream))
      for(const d of [-1,1])g.add(a.ball(.74,.43+.11*d,0,.14,cream))
      break
    case 'fish':{
      const body=a.ball(0,0,0,.54,0x78bfcd)
      body.scale.x=1.54
      const fin=a.solid(new a.T.ConeGeometry(.48,.59,4),sky,[-.89,0,0],0)
      fin.rotation.z=-pi/2;g.add(body,fin,a.ball(.48,.11,.41,.067,navy))
      break
    }
    case 'tomato':
      g.add(a.ball(0,0,0,.54,0xf14027))
      for(const i of range(5))g.add(a.rod([0,.56,0],[.4*Math.cos(i*pi*.4),.43,.4*Math.sin(i*pi*.4)],.062,green))
      break
    case 'potato':{
      const tuber=a.ball(0,0,0,.52,0xe4b565)
      tuber.scale.x=1.44;g.add(tuber)
      for(const i of range(5))g.add(a.ball(.42*Math.cos(i*3.7),.27*Math.sin(i*3.7),.42,.052,wood))
      g.rotation.z=.39;break
    }
    case 'tomatoes with eggs':
      for(const i of range(11)){
        const t=i*2.4,r=.21*Math.sqrt(i)
        g.add(a.ball(r*Math.cos(t),.19*Math.cos(i)+.27,r*Math.sin(t),.243,i%2?red:gold))
      }
      break
    default:throw Error(kind)
  }
  return g
}
function serve(first:string,second:string,which=0):LessonScene{
  return a=>{
    for(const [i,name] of [first,second].entries()){
      const x=i?1.93:-1.93
      a.drum(x,-.97,0,1.44,.17,cream,i,'plate')
      const dish=a.size(meal(a,name,x,1.34,i),1.22)
      a.move(dish,i,[x,-.06])
      if(which===i)a.ring(x,0,1.68,1.46,gold,2,name)
    }
    if(which===2)a.path([[-3.68,-1.27],[-3.68,-1.66],[3.68,-1.66],[3.68,-1.27]],sky,2,.046,'both')
  }
}
function mix(a:Stage){
  const tomato=meal(a,'tomato',-2.51,.32,0)
  const egg=meal(a,'egg',2.51,.32,1)
  a.drum(0,-.97,0,1.86,.13,cream,0,'plate')
  const dish=meal(a,'tomatoes with eggs',0,-.63,2)
  a.animate(2,t=>{
    tomato.position.x=-2.51*(1-t);egg.position.x=2.51*(1-t)
    tomato.scale.setScalar(1-t);egg.scale.setScalar(1-t)
    dish.scale.setScalar(1.74*t)
  })
}
export const food:Entry[]=[
  word('cake','蛋糕','看奶油和上面的小红果。中间的元音从半开滑向较小的开口。','some cake','右边又送来面包。先指出哪一份是蛋糕。','Have some cake, please.','金圈里的蛋糕是用来招待朋友的。试着请朋友吃一些。',serve('cake','bread')),
  word('bread','面包','两片面包叠在一起。说面包这类食物时，通常不用复数。','bread and an egg','面包旁边来了一个鸡蛋。留意哪一种食物前面有数量词。','I like bread.','说出喜欢面包。中间两个字母在这里合读一个短元音。',serve('bread','egg')),
  word('rice','米饭','看碗里一粒粒白米。读到最后有轻轻的摩擦声。','a bowl of rice','一碗米饭。想表示数量时，可以用碗来量。','I want some rice.','金圈里的米饭就是我想吃的。这里不用说确切的数目。',serve('rice','soup')),
  word('noodle','面条','先看碗里一圈圈的面条。这是单数形式。','some noodles','盘子旁又来一碗汤。说要吃面条时，英语里常用复数。','I like noodles.','指着面条说自己的喜好。仔细听末尾多出的声音。',serve('noodles','soup')),
  word('soup','汤','碗上搭着勺子，看看汤里还有什么。','a bowl of soup','一碗汤。读单词中间的音时把双唇拢圆。','Would you like some soup?','用这句话问同伴要不要喝点汤。',serve('soup','bread')),
  word('egg','鸡蛋','圆圆的鸡蛋出现了。留意开头的短元音。','an egg','看左边的一枚鸡蛋，听鸡蛋前面的冠词。','I have an egg for breakfast.','在早餐中找到鸡蛋，试着说早餐吃什么。',serve('egg','bread')),
  word('chicken','鸡肉','看盘子里的鸡腿。这里说的是吃的鸡肉。','chicken and rice','两样食物摆到一起，先读鸡肉，再读米饭。','I want some chicken.','指着鸡肉说出需求。这里不用把鸡肉按只来数。',serve('chicken','rice')),
  word('fish','鱼肉','盘子里的是鱼。这里表示菜肴，留意末尾的气流。','fish and rice','右边是米饭了。把两种食物连起来说。','I like fish.','金圈标出的就是喜欢吃的鱼，听这个词没有加复数词尾。',serve('fish','rice')),
  word('tomato','番茄','红色的番茄上面有小小的绿叶。单词有三拍，中间重读。','a tomato','比较番茄和土豆，先说一个番茄。','I like tomatoes.','说喜欢吃番茄，留意复数的收尾。',serve('tomato','potato')),
  word('potato','土豆','看看黄褐色的表皮和上面的小点。这个词的第二拍重读。','a potato','旁边是红番茄。两种蔬菜的英文结尾相似，开头不同。','I want some potatoes.','圈出土豆。要买几个土豆时，可以用复数。',serve('potato','tomato')),
  word('food','食物','先看鸡肉。这个词可以泛指吃的东西。','some food','再看右边的米饭。把两样东西归到一类。','We have food for dinner.','横线把食物放在一起。跟着说晚餐有吃的了。',serve('chicken','rice',2)),
  word('have','吃或喝','在餐桌上，听到这个词要结合后面接的东西来理解。','Have some bread.','把面包递过去，这里的动词表示吃。','Have some milk too.','再把牛奶送过去。同一个动词接饮料时可以表示喝。',a=>{
    a.actor(2.51,-.11,sky,0,'guest',1.31)
    a.move(meal(a,'bread',-2.31,-.39,0),1,[1.41,-.53])
    a.move(snack(a,'milk',-2.56,.78,2),2,[.09,-.57],.71)
  }),
  word('but','但是','先看左边，想一想你喜欢吃面包吗？','I like bread.','第二样食物来了。如果对它的看法不同，怎么把两句连起来？',"But I don't like fish.",'金圈标出第二种。转折词后面表达了不同的喜好。',serve('bread','fish',1)),
  word('hungry','饥饿的','面前只有空盘子，肚子饿了怎么说？','I am hungry.','看看小朋友。用我现在怎么样的句式说自己饿了。','I want some noodles.','面条上桌了。试着接着说自己想吃什么。',a=>{
    a.drum(0,-.96,0,1.44,.16,cream,0,'plate')
    a.move(a.actor(-3.59,-.19,red,1,'hungry',1.27),1,[-2.51,-.19])
    a.move(meal(a,'noodles',3.13,.61,2),2,[0,-.4],.32)
  }),
  word('dinner','晚餐','一天的主餐可以用这个词表示。这里说的是晚饭。','for dinner','鱼肉和土豆都端来了。这个短语能说明是哪一餐。','What do you want for dinner?','两样菜摆好了。问问家人想吃什么。',serve('fish','potato',2)),
  word('need','需要','先看米饭。需要和想要的意思有区别。','need vegetables','还缺一样蔬菜。听动词后面接的东西。','We need vegetables too.','右边的番茄是蔬菜的一种。再说说还需要什么。',serve('rice','tomato',1)),
  word('vegetable','蔬菜','先看土豆。读第一拍时上牙轻碰下唇。','two vegetables','再看番茄。在餐桌上我们把它们归为蔬菜。','I like vegetables.','说喜欢蔬菜这一类食物时，常常用复数。',serve('potato','tomato',2)),
  word('tomatoes with eggs','西红柿炒鸡蛋','先看红番茄。听菜名，除了番茄还有什么？','tomatoes and eggs','鸡蛋也出现了。先用和把两种食材连起来。','I want tomatoes with eggs.','盘子里是做好的菜。说菜名时，听中间表示搭配的词。',mix),
  word('What about ...?','提建议','遇到需要选择的情境，可以用这两个词开头，接上建议。','What about some fish?','看到两道菜，先提议吃鱼。听问句的语调。','What about some chicken?','把鱼换成右边的鸡肉，前面两个词保持不变。',serve('fish','chicken',1)),
]
