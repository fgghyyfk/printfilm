import type { Entry } from './books.ts'
import { model } from './jingListen.ts'
import { talk } from './pepStories.ts'
import { pupil } from './pepMotion.ts'
import { gold,green,sky,navy,pi,range } from './stage.ts'

// 录音中的线索与问答对象保留，干扰项和陈列顺序由课堂另设。
function pick(title:string,name:string,items:string[],answer:number,start:string,clue:string,reason:string):Entry{
  return talk('听后取物 · '+title,start,clue,reason,a=>{
    const child=pupil(a,0,[sky,gold,green][answer],.539)
    child.body.userData.note=name
    a.actions.push(()=>child.body.position.y=.969)
    a.label(name,[-2.53,1.65],0,.516)
    const hand=child.limbs[1].upper
    a.animate(1,t=>hand.rotation.z=.19+1.28*t)
    for(const i of range(3)){
      const x=2.9*(i-1),word=items[i],ok=i===answer
      const note=(ok?'选对了':'再听听')+' · '+word+' · '+(ok?reason:clue).split('|')[1]
      const item=model(a,word,x,0)
      a.size(item,.746)
      item.position.y=-.589
      item.userData.note=note
      const base=a.drum(x,-1.56,0,1.23,.15,navy,0,note)
      base.rotation.x=.14
      const caption=a.label(word,[x,-1.56,1.36],1,.386)
      caption.userData.note=note
      a.animate(0,t=>item.rotation.y=(i-1.36)*(1-t))
      a.animate(1,t=>item.position.y=-.589+.313*Math.sin(pi*Math.max(0,Math.min(1,3*t-i))))
      if(!ok)continue
      const track=a.ring(x,-1.488,.13,1.23,gold,2,note)
      track.rotation.x=1.41
      a.animate(2,t=>{
        item.position.set(x+(1.79-x)*t,-.589+1.94*t+.43*Math.sin(pi*t),.42)
        if(word==='ball')item.rotation.z=-2.71*t
        if(word==='kite')item.rotation.z=.47*Math.sin(2*pi*t)
        if(word==='bike')for(const w of item.children[0].children.slice(0,2))w.rotation.z=-4.94*t
        item.scale.setScalar(.746-.092*t)
      })
    }
  })
}
export const jingMatch:Entry[]=[
  pick('铅笔还是装铅笔的盒子','New',['pencil','pencil box','sharpener'],1,'A new pencil box.|先别急着选铅笔，等末尾那个词。','Which one opens?|点一点带盒盖的文具。','Here is the box.|合起来读指的是文具盒。'),
  pick('能背在肩上的新物品','New',['schoolbag','pen','pencil box'],0,'A new schoolbag.|先找可以装下课本的物品。','Look at the straps.|找带背带的那件，转一转看背面。','My schoolbag looks nice.|听到赞美时，想想是在说哪一件。'),
  pick('哪个工具能削铅笔','New',['eraser','ruler','sharpener'],2,'A new sharpener.|先听清这个较长的名称。','Find the hole.|点一下有圆孔的工具。','A pencil sharpener.|加上铅笔这个词，也是在说卷笔刀。'),
  pick('尺子不见以后向谁借','Yaoyao',['pen','ruler','crayon'],1,'Excuse me, Yaoyao.|听开头叫到的名字。','May I borrow a ruler?|选有刻度的那一件。','Thanks for the ruler.|尺子原本属于被问到的同学。'),
  pick('从句尾的称呼找物主','Sofia',['eraser','pencil','crayon'],2,'A crayon, please.|请求借一支蜡笔。','Can you help, Sofia?|这一次称呼放在后面。点出要借的东西。','Here is my crayon.|注意蜡笔两边露出的颜色。'),
  pick('橡皮前面听到哪个小词','Haoran',['eraser','pen','pencil'],0,'Hello, Haoran.|先记下对方的名字。','An eraser, please.|橡皮的英文以元音起音，前面跟着哪个小词？','Here is an eraser.|点出能擦掉铅笔痕迹的文具。'),
  pick('听清短词还是长词','Andy',['pencil','crayon','pen'],2,'Andy, can you help?|先听称呼。','I need a pen.|只听到短短一拍，找有笔帽的钢笔。','May I use your pen?|跟较长的铅笔一词区分开。'),
  pick('听回答认球','Haoran',['ball','doll','kite'],0,'What do you see, Haoran?|前半句在问，还没说出玩具。','A ball.|双唇先闭再开，选能滚动的那个。','The ball is round.|找圆形的玩具，核对刚才的读音。'),
  pick('球和娃娃听开头','Xinxin',['kite','bus','doll'],2,'Xinxin, what is it?|先确定谁在回答。','A doll.|起音时舌尖碰上齿龈，点出娃娃。','My little doll.|留意头发和裙子，回忆完整的读音。'),
  pick('礼物是送给谁的','Sofia',['bike','kite','ball'],1,'What is that, Sofia?|先问那件礼物是什么。','A kite for you.|找有尾巴的风筝，后半句说明是给你的。','Thank you for the kite.|听到致谢，想想谁收到了礼物。'),
  pick('赞美别人展示的玩具','Yaoyao',['cat','dog','doll'],0,'A toy cat.|找尖耳朵的小猫。','How cute!|后面在夸它可爱，点出刚才听到的玩具。','Your cat is cute.|把玩具名和特征放在一句话里说。'),
  pick('听到它时回头找玩具','Sofia',['doll','dog','bus'],1,'Your toy dog.|先找到小狗玩具。','Can we play with it?|听到它时，要回想上句的物品。','Here is the dog.|递出的是刚才夸过的小狗。'),
  pick('展示以后换谁玩','A new turn',['bus','ball','bike'],2,'I have a toy bike.|找两轮的玩具。','May I try it?|第二个人想试一试，点出他要的东西。','Your turn on the bike.|玩具换到对方手上，跟着轮子读一遍。'),
  pick('从同伴的玩具中找车','Harry',['bus','bike','cat'],0,'Harry, is this yours?|先听是在问谁。','A toy bus.|点有一排车窗的公共汽车。','We can share the bus.|听到同意，才把车交给同伴。'),
  pick('复习一 · 夸奖的是谁的新车','Harry',['doll','bike','bus'],2,'Look at my new bus!|听谁在展示新玩具。','It looks great!|回应夸的是刚才听到的车。','Harry has a new toy bus.|车在介绍自己玩具的人手里。'),
  pick('复习一 · 分清物主和借用人','Haoran',['ruler','crayon','pen'],0,'Andy, where is my ruler?|说话的人在找自己的尺子。','May I use yours?|听到请求，点出他想借用的文具。','Here you go, Haoran.|同伴把尺子交给借用人，听清答句里的称呼。'),
  pick('复习一 · 早晨的电话邀请','Morning',['dog','doll','kite'],1,'Good morning!|电话里的两人先互相问早。','I have a new doll.|留意新玩具的名称，点出相应物品。','Shall we play together?|最后是邀请同伴一起玩。'),
]
