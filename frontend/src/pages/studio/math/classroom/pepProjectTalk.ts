import type { Entry } from './books.ts'
import { type Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { object } from './pepListening.ts'
import { fish,pet } from './englishThree.ts'
import { face } from './pepZoo.ts'
import { bird } from './recognitionPinyin.ts'
import { sky,green,gold,red,cream,navy,wood,blue,pi,range } from './stage.ts'

const orange=0xff922d
function family(a:Stage,order:number[]){
  const members=['Li Na','brother','mother','father','grandmother','grandfather']
  for(const [i,name] of members.entries()){
    const row=Math.floor(i/2),s=order[row],x=i%2?1.38:-1.38,y=-1.27+row*1.56
    const g=a.actor(x*2.2,y,[sky,green,gold][row],s,name,.5)
    a.move(g,s,[x,y,0])
    a.label(name,[x*2.2,y,.15],s,.324)
    a.rod([0,y,0],[x*.8,y,0],.028,cream,s,'同一代')
    if(row)a.rod([0,y-1.56,0],[0,y,0],.028,cream,Math.max(s,order[row-1]),'上一代')
  }
}
function pictures(a:Stage,list:string[]){
  const animals=list.map((name,i)=>{
    const x=(i-(list.length-1)/2)*(list.length===3?2.78:2.03)
    const g=name==='bird'?bird(a,x,.64,sky):name==='fish'?fish(a,x,.64,0):face(a,name,x,.64,0)
    a.size(g,.714)
    g.userData.note='第 '+(i+1)+' 个 · '+name
    return g
  })
  for(const [i,g] of animals.entries()){
    const step=i?2:1
    const x=g.position.x
    a.move(g,step,[x,-.33,.12],.39)
    a.label(list[i],[x,-1.54],step,.423)
    a.ring(x,-.28,.05,.923,green,step,list[i],.024)
  }
}
function fruitChoice(a:Stage,grapes:boolean){
  const left=grapes?object(a,'grapes',-2.7):a.fruit(-2.7,.15)
  const right=a.group(2.7,.22,.2,0,grapes?'oranges · 这是被问到的水果':'bananas · 另一位喜欢香蕉')
  if(grapes){
    right.add(a.ball(0,0,0,.67,orange),a.ball(.17,.63,0,.155,green))
    a.size(left,.78)
  }else{
    const banana=a.solid(new a.T.TorusGeometry(.73,.228,12,36,2.63),gold,[0,.3,0],0)
    banana.rotation.z=-pi/2-1.315
    right.add(banana,a.ball(-.711,.09,0,.078,wood))
  }
  left.userData.note=grapes?'答对了 · grapes':'答对了 · apples'
  a.actor(0,-.29,grapes?gold:sky,0,grapes?'Sarah':'John',1.24)
  const halo=a.ring(2.7,.14,.63,1.04,grapes?red:gold,1,grapes?'先听否定回答':'听第二个人的回答')
  a.animate(1,t=>{halo.scale.setScalar(.1+.9*t)})
  a.move(left,2,[-.92,-.35,.54],.54)
  a.move(a.ring(-2.7,.14,.69,1.03,green,2,'听清谁喜欢它'),2,[-.92,-.35,.69])
}
function candles(a:Stage){
  a.drum(0,-.86,0,2.01,1.21,0xff92aa,0,'蛋糕')
  a.drum(0,-.21,0,2.05,.16,cream,0,'奶油')
  for(const i of range(6)){
    const x=(i-2.5)*.637,s=i===5?2:0
    a.drum(x,.22,.64,.108,.88,i===5?gold:sky,s,'第'+(i+1)+'支')
    const fire=a.ball(x,.86,.64,.133,orange,i===5?2:1,'烛光')
    a.actions.push((_,t)=>fire.scale.y=1.33+.36*Math.sin(8*pi*t+i))
  }
}
export const pepProjectTalk:Entry[]=[
  talk('交友建议里有哪两个动作','How can I make friends?|小朋友第一次见到同学，还没开口。','Wave and smile.|先挥手，再微笑。听到连接词时，把两个动作放在一组。','Hello there!|轮到同伴回应。点一点评价他有没有注意到问候。',a=>{
    const k=pupil(a,-1.63)
    const p=a.actor(2.11,-.51,green,0,'新同伴',1.09)
    k.body.rotation.y=.32
    a.animate(1,t=>{k.limbs[1].upper.rotation.z=.19+1.76*t;k.limbs[1].fore.rotation.z=1.17*t;k.mouth.scale.x=1.39+t})
    a.animate(2,t=>{p.rotation.y=-.74*t})
    floorMark(a,2.11,-1.69,.9,2,'听到了问候',green)
  }),
  talk('看和听是哪两条交友建议','Look at your friend.|交朋友时，用眼睛看着同伴。','Now listen.|再用耳朵听他讲。观察两个圈先后落在哪里。','Eyes and ears.|从思维导图的中心向两边看，把动作连到相应的身体部位。',a=>{
    const person=pupil(a,0,gold)
    a.move(a.ring(-2.85,1.09,.82,.29,sky,0,'eyes'),0,[-.217,1.1,.82])
    a.move(a.ring(2.85,1.09,.82,.226,green,1,'ear'),1,[.569,1.05,.82])
    for(const d of [-1,1]){
      const x=2.72*d
      a.rod([0,-1.39,.54],[x,.3,.42],.038,cream,2,'关联动作')
      a.label(d<0?'look':'listen',[x,.73],2,.52)
    }
    a.animate(1,t=>{person.head.rotation.z=.065*Math.sin(pi*t)})
  }),
  talk('怎样检查自己能否主动问好','I need help.|左边的同学需要帮助，先跟着示范说。','Let me try.|走到中间，少看一次提示，试试独立问好。','I can do it.|右侧代表自己完成。能挥手问好并听同伴回应，再选这一档。',a=>{
    const k=pupil(a,-2.61,green,.89)
    for(const i of range(3)){
      const x=(i-1)*2.61
      floorMark(a,x,-1.76,.76,i,['还要帮忙','基本会了','可以独立完成'][i],[red,gold,green][i])
      for(const j of range(i+1))a.ball(x+(j-i/2)*.36,1.96,0,.139,gold,i,'自评第'+(i+1)+'档')
    }
    a.actions.push((s,t)=>{k.body.position.x=-2.61+2.61*(s===0?0:s-1+t);k.limbs[1].upper.rotation.z=.23+1.96*t})
  }),
  talk('听李娜介绍同住的家人','I have a brother.|先算上李娜自己，再找一位兄弟。没有交代哥哥还是弟弟。','My parents live with us.|加上爸爸妈妈，现在有四人。','My grandparents are here too.|再加两位祖辈，应该找六人的家庭图。',a=>family(a,[0,1,2])),
  talk('先找到父母再向上下补家谱','These are my parents.|先将爸爸妈妈放到中间一层。','Here are my grandparents.|往上一辈，找到祖父母这一层。','We are their children.|最后把两个孩子放在父母下面，同辈放在同一层。',a=>family(a,[2,0,1])),
  talk('同一个人怎么换个角度介绍','This is my brother.|蓝衣女孩介绍身旁的哥哥，听她怎样称呼他。','This is my sister.|换哥哥介绍蓝衣女孩，这次叫妹妹。','We are family.|两个人的位置没换，变的是说话的人。',a=>{
    const kids=[pupil(a,-1.72,sky,.78),pupil(a,1.72,gold,.99)]
    const spot=floorMark(a,-1.72,-1.72,.84,0,'说话人')
    a.move(spot,1,[1.72,-1.72,.14])
    kids.forEach(({body},i)=>a.animate(2,t=>body.position.x=(i?1:-1)*(1.72-.83*t)))
    a.rod([-.81,.11,.12],[.81,.11,.12],.069,green,2,'同辈')
  }),
  talk('动物图册里第一位喜欢哪三种','Which animals do you like?|先听第一位同学列举的动物，留心并列的最后一项。','Elephants first.|长鼻子的大象是第一种。','Lions and monkeys too.|再圈出狮子和猴子，一共三种。',a=>pictures(a,['elephant','lion','monkey'])),
  talk('第二位同学的动物清单','Listen to Mike.|这次换了说话人，重新开始记。','I like fish.|第一种在水里游。表示多条鱼时，这里读音不变。','Cats, rabbits and birds.|还有猫、兔子和鸟。一共选出四种。',a=>pictures(a,['fish','cat','rabbit','bird'])),
  talk('喜欢的动物都能当宠物吗','A pet cat.|猫可以作为宠物养在家里。','A wild panda.|大熊猫归到野生动物组。','I like both.|喜欢的动物可以来自两组。看同一个圈怎样把两种都选进来。',a=>{
    a.move(face(a,'cat',0,.76,0),0,[-1.87,.12,.1])
    a.move(face(a,'panda',0,.76,1),1,[1.87,.12,.1])
    const ring=a.ring(0,.16,.26,1.32,green,2,'喜欢的两种动物')
    ring.userData.scale.x=2.68
  }),
  talk('水果连线先找到约翰','Which fruit does John like?|听问题里的人名，再听下一句的水果。','Bananas are my favourite.|另一位说的是香蕉。小心别把两个人的答案连反。','John likes apples.|约翰对应苹果。现在点一下正确的水果。',a=>fruitChoice(a,false)),
  talk('问到橙子就说明喜欢吗','Does Sarah like oranges?|问题里有橙子，还要听回答。','No, she does not.|红圈是她说不喜欢的水果。','She likes grapes.|她另说了喜欢葡萄。把葡萄连给她。',a=>fruitChoice(a,true)),
  talk('浇水和水在纸花园里怎么分','Water and sunlight.|水和阳光是植物需要的。看看树旁的一滴水。','Water the tree.|这个词放在句首变成动作，表示给树浇水。','The tree gives us apples.|树成熟结果。按需要什么、我们做什么、得到什么分好三组。',a=>{
    a.tree(.31,-1.79,0,1.19)
    a.ball(-2.79,1.79,0,.487,gold,0,'sun')
    a.ball(2.96,.77,.29,.22,sky,0,'water · 水')
    for(const i of range(5))a.move(a.ball(2.96,.63,.34,.091+i*.015,sky,1,'water · 浇水'),1,[.3+i*.238,-1.56,.29],.22*i)
    for(const i of range(3))a.move(a.size(a.fruit(.63*i-.33,.59,2),.69),2,[-3.42+i*.82,-1.29,.32],.43)
  }),
  talk('翻页书上的三种绿色事物','Green trees.|先给树找到颜色。','Green grass.|草也可以放到绿色这一页。','Green grapes.|第三种是绿色的葡萄。泛指葡萄时注意词末的声音。',a=>{
    a.tree(-2.53,-1.39,0)
    for(const i of range(13))a.rod([-.82+i*.144,-1.31,0],[-.87+i*.144,-.63+.43*Math.cos(i),.12],.058,green,1,'grass')
    for(const i of range(4))for(const j of range(4-i))a.move(a.ball(2.63,1.94,0,.279,green,2,'grapes'),2,[2.63+(j-1.5+i*.5)*.56,1.01-.498*i,.09*i])
  }),
  talk('再找三个黑色的动物','A black rabbit.|先找长耳朵的兔子。','A black bird.|再找有翅膀的小鸟，颜色相同。','A black cat.|猫也在黑色这一页。颜色词放在动物名称前面。',a=>{
    const rabbit=face(a,'rabbit',-2.72,-.31,0)
    rabbit.traverse(o=>{if(o instanceof a.T.Mesh&&o.material.color.getHex()===cream)o.material.color.setHex(navy)})
    for(const d of [-1,1])rabbit.add(a.ball(d*.31,.14,.834,.051,cream))
    a.move(bird(a,-.46,1.82,navy),1,[0,-.14,.34])
    a.move(pet(a,3.62,1.05,2,true,navy),2,[2.74,-.18,.34])
  }),
  talk('听四个颜色补齐翻页书','Pink and orange.|粉色和橙色，先翻开这两页。','Blue and yellow.|下一组是蓝色和黄色。','Four more colours.|把四个新增颜色从左到右说一遍，再试着换一个顺序。',a=>{
    for(const [i,c] of [0xff93b8,orange,blue,gold].entries()){
      const x=(i-1.5)*1.82,s=i<2?0:1
      const sheet=a.box(x,.47,0,1.57,2.26,.14,c,s,['pink','orange','blue','yellow'][i])
      a.animate(s,t=>{sheet.rotation.y=(1-t)*pi*.5})
      a.move(a.ball(x,-1.24,.31,.146,cream,2,'翻读顺序'),2,[-x,-1.24,.31],i*.08)
    }
  }),
  talk('现在六岁和快六岁差几支蜡烛','How old are you now?|欣欣的生日还没到，现在是五岁。','I will be six soon.|马上六岁说的是将来。先数点亮的五支。','Six on my birthday.|再添第六支，才是邀请卡上庆祝的年龄。',candles),
  talk('邀请上的六和五哪个表示时间','Six candles.|六支蜡烛告诉我们是几岁生日。','At five.|指针从十二点出发，时针走到五，分针回到十二。','Five in the afternoon.|看到下午的标记，应该选下午五点。',a=>{
    for(const i of range(6))a.drum(-3.72+i*.52,.37,0,.133,1.13,i%2?sky:gold,0,'蜡烛')
    a.ring(1.85,.21,0,1.67,cream,1,'钟面')
    for(const i of range(12))a.label(String(i+1),[1.85+1.4*Math.sin((i+1)*pi/6),.21+1.4*Math.cos((i+1)*pi/6)],1,.32)
    for(const k of [1,12]){
      const hand=a.group(1.85,.21,.19,1,k===1?'时针':'分针')
      const l=k===1?.79:1.19
      hand.add(a.box(0,l/2,0,.084,l,.12,k===1?gold:sky))
      a.animate(1,t=>hand.rotation.z=-5*pi*k*t/6)
    }
    a.move(a.ball(-3.55,1.87,0,.315,gold,2,'下午'),2,[-1.05,.92,0])
    a.label('p.m.',[-2.35,-1.07],2,.63)
  }),
  talk('把邀请卡上的数字按用途归组','A date.|日期栏里看到八和一。只认数字，先不猜日期顺序。','Time and age.|五和下午标记在一起，六和生日序数在一起。','One, five, six, eight.|把看到的数字从小到大排好，别把日期、时间、年龄混起来。',a=>{
    for(const [i,n] of [8,1,5,6].entries()){
      const x=(i-1.5)*1.86,s=i<2?0:1
      const g=a.group(x,1.04,0,s,['日期','日期','时间','年龄'][i])
      g.add(a.drum(0,0,0,.64,.23,[sky,sky,gold,green][i]),a.label(String(n),[0,0,.22],0,.65,'#132f39'))
      g.children[0].rotation.x=pi/2
      a.move(g,2,[([1,5,6,8].indexOf(n)-1.5)*1.86,-.93,0],i===0?.86:0)
      a.label(['8','1','5 p.m.','6th'][i],[x,1.98],s,.399)
    }
  })
]
