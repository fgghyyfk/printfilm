import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { model } from './jingListen.ts'
import { talk } from './pepStories.ts'
import { gold,green,red,sky,cream,wood,navy,range } from './stage.ts'

function order(title:string,name:string,items:string[],chosen:number[],call:string,reply:string,why:string,shop=false):Entry{
  return talk('听清单 · '+title,call,reply,why,a=>{
    const plate=a.group(0,-1.44,-.13,0,shop?'购物篮':'餐盘')
    plate.add(a.box(0,0,0,5.12,.16,1.93,shop?wood:cream))
    for(const d of [-1,1]){
      plate.add(a.box(d*2.51,shop?.394:.086,0,.121,shop?.864:.26,1.94,shop?wood:sky))
      if(shop){
        plate.add(a.box(0,.16,.9*d,5.12,.123,.13,wood))
        for(const i of range(9))plate.add(a.box(.586*(i-4),.389,.9*d,.065,.667,.058,wood))
        plate.add(a.box(0,.751,.9*d,5.12,.093,.079,wood))
      }
    }
    plate.rotation.x=.18
    a.label(name,[-3.21,2.058],0,.52)
    for(const i of range(3)){
      const x=2.787*(i-1),word=items[i]
      const index=chosen.indexOf(i)
      const mark=(index===-1?'没有选':'清单内')+' · '+word+' · '+why.split('|')[1]
      const obj=model(a,word,x,0)
      obj.position.y=1.072
      obj.userData.note=mark
      const k=shop?.856:.87
      a.size(obj,k)
      const label=a.label(word,[x,.046,.42],0,word.length>10?.307:.374)
      label.userData.note=mark
      a.animate(0,t=>obj.rotation.y=.72*(i-1.45)*(1-t))
      if(index===-1)continue
      const to=chosen.length===1?0:(index-.5)*2.21
      const s=index===0?1:2
      a.move(obj,s,[to,shop?-.81:-.835,.149],.17)
      if(shop)a.animate(s,t=>obj.position.z+=1.27*Math.sin(Math.PI*t))
      const rim=a.ring(to,-1.256,.11,.936,green,2,mark,.034)
      rim.rotation.x=1.33
      a.animate(2,t=>rim.scale.setScalar(t))
    }
  })
}
function vote(a:Stage,words:string[],scores:number[]){
  words.forEach((word,i)=>{
    const x=(i-1)*2.82
    const obj=model(a,word,x,0)
    const score=scores[i]
    const answer=score===0?'没有说明':score>0?'喜欢':'不喜欢'
    const note=word+' · '+answer
    obj.userData.note=note
    a.size(obj,.944)
    obj.position.y=.87
    a.animate(0,t=>obj.rotation.y=(i-1.64)*(1-t))
    const phase=score<0||score>0&&!scores.includes(-1)?1:2
    a.move(obj,phase,[x,.87+.42*score,.12],.17)
    const rim=a.ring(x,-1.03,0,.506,score===0?sky:score>0?green:red,phase,note)
    a.animate(phase,t=>rim.scale.setScalar(t))
    if(score===0){
      const q=a.label('?',[x,-1.03,.15],2,.613)
      q.userData.note=note
    }else if(score<0){
      for(const d of [-1,1])a.rod([x-.267,-1.03+.267*d,.08],[x+.267,-1.03-.267*d,.08],.057,red,1,note)
    }else{
      a.rod([x-.293,-1.03,.08],[x-.073,-1.247,.08],.054,green,phase,note)
      a.rod([x-.073,-1.247,.08],[x+.312,-.832,.08],.054,green,phase,note)
    }
    a.label(word,[x,-.018,.84],0,.362).userData.note=note
  })
}
function favourites(a:Stage,items:string[][]){
  for(const [i,words] of items.entries()){
    const x=2.9*(i-1),name=['Mum','Dad','I'][i]
    const diner=a.actor(x,1.054,[green,sky,gold][i],0,name,i===2?.621:.827)
    a.label(name,[x,2.156],0,.491)
    a.animate(i,t=>diner.rotation.y=.872*(1-t))
    const plate=a.drum(x,-1.406,0,1.26,.149,navy,0,name)
    plate.rotation.x=.24
    const ring=a.ring(x,-1.381,0,1.25,gold,i,name,.035)
    ring.rotation.x=1.327
    a.animate(i,t=>ring.scale.x=t)
    for(const [j,word] of words.entries()){
      const tx=x+(j-(words.length-1)/2)*1.075
      const item=model(a,word,tx,i)
      a.size(item,words.length>1?.77:.861)
      item.position.set(tx-.877,-.37,.37)
      item.userData.note=name+' · '+word
      a.move(item,i,[tx,-.732,.281],.188)
    }
  }
}
export const jingDine:Entry[]=[
  order('多买的一样饮料','Haoran',['juice','water','tea'],[0,2],'Some juice, please.|先听要果汁，再听有没有补充。','Tea for Dad too.|爸爸喜欢喝茶，再加一种饮料。','Juice and tea.|带吸管的是果汁，带把手的是茶。',true),
  order('两杯颜色浅的饮料','Xinxin',['juice','milk','water'],[1,2],'Milk first.|先挑白色的牛奶。','Water too.|还需要水，点另一杯。','Milk and water.|没有听到果汁，带吸管的留在原处。',true),
  order('两种都提到了吗','Harry',['water','juice','milk'],[0,1],'Some water.|先把水放进篮子。','And some juice.|再找橙色饮料，杯子上有吸管。','Water and juice.|这次两样都买，白色的牛奶留在原处。',true),
  talk('水果调查 · 先否定再补充','Do you like lemons?|先听问到了哪种水果。',"No, I don't.|回答是否定的，柠檬下面画叉。",'Apples and oranges, please.|还说了两种喜欢的水果，点一点，看你是否找齐。',a=>vote(a,['apple','lemon','orange'],[1,-1,1])),
  talk('水果调查 · 只回答了一种','Do you like apples?|这次只问苹果。','Yes, I do.|听到肯定回答，先找有叶柄的红苹果。','I like apples.|其他两种没有问到。问号表示不知道，不能直接画叉。',a=>vote(a,['banana','grape','apple'],[0,0,1])),
  talk('水果调查 · 换成另一种','Do you like bananas?|问题里是黄色弯弯的香蕉。','No, thanks.|先标出明确不喜欢的那一种。','I like grapes.|听完补充才知道喜欢葡萄。苹果的情况还不知道。',a=>vote(a,['banana','grape','apple'],[-1,1,0])),
  order('早餐一 · 只听到一样','Sofia',['bread','cake','rice'],[1],'Breakfast is ready!|这次听家长拿出了什么。','Have some cake.|蛋糕上有一层奶油。','Thanks for the cake.|一声谢谢之后没有再添别的。'),
  order('早餐二 · 碗里有面','Yaoyao',['egg','soup','noodles'],[2,0],'Have some noodles.|先听到面条，点一下有弯曲面条的碗。','And an egg.|再加一个鸡蛋，听前面的小词。','Noodles and an egg.|两样都要选。旁边带勺的是汤。'),
  order('早餐三 · 带勺的是哪一碗','Andy',['soup','egg','noodles'],[0,1],'Some soup.|先按声音找汤碗。','One egg too.|还要一个鸡蛋。','Soup and an egg.|这组也有蛋，但另一件是带勺的汤。'),
  order('早餐四 · 吃的和喝的','Harry',['rice','milk','bread'],[2,1],'Have some bread.|先找切成片的面包。','Here is some milk.|再找白色饮品。','Bread and milk.|盘子里一种能吃，一种能喝。'),
  order('晚餐一 · 两个词怎么分','Haoran',['potato','noodles','tomato'],[1,0],'Noodles, please.|先听想吃的主食。','A potato too.|再听土豆这个词的开头。','Noodles and potato.|形状不规则的是土豆，红色的是西红柿。'),
  order('晚餐二 · 第二种是主食','Yaoyao',['fish','rice','soup'],[0,1],'Fish for dinner.|先选鱼，注意短促的元音。','Rice too, please.|还要米饭。','Fish and rice.|点两件确认，不要把汤碗当饭碗。'),
  order('晚餐三 · 三个词两道菜','Harry',['egg','tomatoes with eggs','chicken'],[2,1],'Some chicken.|第一道是鸡肉。','Tomatoes with eggs.|后面两个食材组成一道菜。','Two dishes.|合起来是两道菜，不用再添一个单独的鸡蛋。'),
  order('复习二 · 听出米饭搭配什么','Haoran',['rice','fish','tomatoes with eggs'],[0,1],'What is for dinner?|有两位同学都想要米饭。','Rice with fish, please.|第一位还提到鱼。','Rice and fish.|选择这两样，留意顺序与上一组问答的差异。'),
  order('复习二 · 同样的主食不同的菜','Xinxin',['tomatoes with eggs','fish','rice'],[2,0],'I want rice.|先找到米饭。','And tomatoes with eggs.|再听西红柿和鸡蛋一起做成的菜。','Rice and a dish.|这一次剩下的是鱼。'),
  order('复习二 · 既吃又喝','Lisa',['bread','tea','milk'],[0,2],'Eat and drink.|听清问句里有两个动作。','Bread, please.|先找到吃的面包。','Milk to drink.|喝的是牛奶，排除另一杯茶。'),
  talk('横着读饮料栏 · 三个人喝什么','Mum likes milk.|先给妈妈摆上白色的牛奶。','Dad likes tea.|轮到爸爸，找有把手的茶杯。','I like juice.|把带吸管的果汁放在我面前，留意动词结尾的变化。',a=>favourites(a,[['milk'],['tea'],['juice']])),
  talk('横着读菜肴栏 · 听到鸡蛋还是鸡肉','Tomatoes with eggs for Mum.|听到鸡蛋，先找到妈妈的西红柿炒鸡蛋。','Fish for Dad.|爸爸这栏只提到鱼。','Chicken for me.|最后说的是鸡肉，不能和妈妈那道菜里的鸡蛋混淆。',a=>favourites(a,[['tomatoes with eggs'],['fish'],['chicken']])),
  talk('横着读水果栏 · 三个人四种水果','Mum likes apples.|先听妈妈喜欢什么。','Dad likes oranges.|中间放橙子，留意词尾的变化。','I like bananas and grapes.|最后一位喜欢两种水果，三个人一共提到四种。',a=>favourites(a,[['apple'],['orange'],['banana','grape']])),
]
