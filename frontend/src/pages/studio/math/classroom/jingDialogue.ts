import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { talk } from './pepStories.ts'
import { tool } from './jingSchool.ts'
import { model } from './jingListen.ts'
import { green,red,sky,blue,gold,cream,wood,navy,pi,range } from './stage.ts'

function groupTalk(a:Stage,second:boolean){
  const focus=second?2:1
  for(const i of range(3)){
    const x=(i-1)*2.79
    const kid=pupil(a,x,[green,sky,gold][i],i?.78:.986)
    kid.body.rotation.y=i===0?.71:i===2?-.68:-.34
    const name=['Miss Wu','Li Yaoyao','Harry White'][i]
    kid.body.userData.note=name
    a.label(name,[x,i?1.429:1.976],i===focus?1:0,.485)
    a.animate(i===0?0:1,t=>kid.limbs[1].upper.rotation.z=.19+(i===0?1.29:i===focus?2.46:0)*t)
    if(i===focus)floorMark(a,x,-1.73,.8,2,'回答者',green)
  }
  const prompt=a.ball(-1.937,.57,.36,.146,gold,0,'轮到谁')
  a.move(prompt,1,[second?2.01:-.297,.01,.58],second?1.51:.686)
}
function school(a:Stage,rise:boolean){
  a.box(0,-1.85,0,8.7,.16,2.4,wood,0,'地面')
  const teacher=pupil(a,-2.96,green,1.068)
  teacher.body.rotation.y=1.077
  a.animate(0,t=>teacher.limbs[0].upper.rotation.x=-.17-(rise?t:1-t)*1.415)
  for(const i of range(3)){
    const x=-.846+1.991*i
    const student=pupil(a,x,[gold,sky,red][i],.766)
    student.body.rotation.y=-.813
    a.box(x+.323,-1.38,-.306,.84,.096,.842,blue,0,'椅面')
    for(const d of [-1,1])for(const j of [-1,1])a.box(x+.323+d*.347,-1.599,-.306+.346*j,.063,.346,.063,cream,0,'椅腿')
    a.animate(1,t=>{
      const h=(rise?1-t:t)*pi/2
      student.body.position.set(x+.322*Math.sin(h),-.764-.443*(1-Math.cos(h)),-.304*Math.sin(h))
      for(const limb of student.limbs){
        limb.thigh.rotation.x=-h
        limb.shin.rotation.x=h
        limb.upper.rotation.x=-.14-.81*Math.sin(h)
      }
    })
    const signal=a.ball(x,1.364,.13,.099,gold,2,rise?'学生齐声回应':'已经就座')
    a.move(signal,2,[x,1.661,.13],.41)
  }
}
function givenName(a:Stage,english:boolean){
  const names=english?['Lisa','Miller']:['Zhao','Xinxin']
  const given=english?0:1
  const kid=pupil(a,0,english?sky:gold,.834)
  for(const i of [0,1]){
    const x=(i-.5)*4.6,correct=i===given
    const label=names[i]+(correct?' · 名，可以这样称呼':' · 姓，再找找名')
    const disc=a.drum(x,.57,0,.943,.203,correct?green:blue,0,label)
    disc.rotation.x=pi/2
    const name=a.label(names[i],[x,.57,.19],0,.546)
    name.userData.note=label
    if(correct)for(const obj of [disc,name])a.move(obj,2,[0,1.768],.34)
    else a.animate(1,t=>disc.rotation.x=pi/2+.48*t)
  }
  a.animate(2,t=>kid.limbs[given].upper.rotation.z=(given?1:-1)*(.19+1.84*t))
}
function pair(a:Stage,reverse=false){
  const first=pupil(a,-2.796,sky,.856),next=pupil(a,2.796,gold,.839)
  first.body.rotation.y=.894
  next.body.rotation.y=-.894
  for(const [i,child] of [first,next].entries())a.animate(reverse?1-i:i,t=>child.limbs[1-i].upper.rotation.x=-.13-1.483*t)
}
function display(a:Stage,box:boolean){
  pair(a,box)
  const kind=box?'pencil box':'schoolbag'
  const item=tool(a,kind,box?1.473:-1.473,-.26,0)
  a.size(item,box?.739:1.049)
  a.move(item,1,[0,.556,.84],.618)
  a.animate(1,t=>item.rotation.y=(box?.73:-.98)*(1-t))
  if(box){
    const pen=tool(a,'pencil',0,-.827,2)
    pen.rotation.z=pi/2
    a.size(pen,.84)
    a.ring(0,-.827,0,1.33,gold,2,'新铅笔').userData.scale.y=.378
  }else a.ring(0,.59,.23,1.445,gold,2,'被夸奖的书包')
}
function desk(a:Stage,objects:string[]){
  a.box(0,-1.11,0,8.118,.192,2.17,wood,0,'文具桌')
  for(const [i,name] of objects.entries()){
    const x=(i-(objects.length-1)/2)*7.39/objects.length
    const item=tool(a,name,x,1.36,0)
    const k=objects.length===6?.578:.814
    a.size(item,name==='ruler'&&objects.length===6?.353:k)
    const phase=objects.length===6?Math.floor(i/2):i
    a.move(item,phase,[x,-.037,.36],.218)
    const rim=a.ring(x,-.921,.32,3.08/objects.length,[green,sky,gold][phase],phase,name,.039)
    rim.rotation.x=1.318
    a.label(name,[x,-1.533,.26],phase,objects.length===6?.283:.485)
  }
}
export const jingDialogue:Entry[]=[
  talk('听称呼 · 老师的姓放在哪里','Hello, Miss Wu.|先听称呼。老师的姓放在称呼后。','I am Li Yaoyao.|蓝衣同学回答时说自己的全名。','Hi, Yaoyao!|再称呼熟悉的同学，可以直接叫名。',a=>groupTalk(a,false)),
  talk('老师的同一个问题谁接着答','What is your name?|从老师那边看话轮交给谁。','I am Harry.|第二位同学介绍自己。','Harry White.|听完整姓名，把后面的姓和前面的名分开。',a=>groupTalk(a,true)),
  talk('报完名字再提问','Hi, I am Yaoyao.|左边先自我介绍。',"What's your name?|接着把问题交给右边。","I'm Jiaming.|右边说自己的名字。再换个方向练一次。",a=>{
    pair(a)
    const ball=a.ball(-2.123,.49,.36,.354,gold,0,'说话权')
    a.label('Yaoyao',[-2.797,1.649],0,.543)
    a.move(ball,1,[2.095,.32,.31],.954)
    a.label('Jiaming',[2.796,1.649],2,.543)
    floorMark(a,2.796,-1.719,.806,2,'正在回答')
  }),
  talk('上课的第一声指令','Stand up, please.|老师抬手示意，听到起立要做什么？','Up we go.|看膝盖伸直，身体升高。','Good morning, everyone!|站好以后相互问早。',a=>school(a,true)),
  talk('问早以后再听一句','Good morning, Miss Wu!|全班先回应老师。','Sit down, please.|听清是坐下，膝盖向前弯。','Thank you.|等同学坐好，再回忆最后的礼貌用语。',a=>school(a,false)),
  talk('同伴互相问好时换哪个词','Good afternoon, Yaoyao!|下午见面，留意叫到谁。','Good afternoon, Haoran!|回话时问候语不变，改叫对方的名。','Good afternoon!|只说问候语也能回应。',a=>{
    pair(a,true)
    a.label('Yaoyao',[-2.792,1.64],0,.59)
    a.label('Haoran',[2.792,1.64],1,.59)
    const light=a.ball(0,1.173,.27,.44,gold,0,'午后的太阳')
    a.move(light,1,[1.249,.29])
    a.move(a.ball(-1.86,.07,.17,.17,cream,2,'回复'),2,[1.86,.13],.695)
  }),
  talk('姓名拆分 · 赵欣欣怎么称呼','Zhao Xinxin.|先从左到右读全名，点选名。','Zhao is my family name.|左边是姓。','Call me Xinxin.|熟悉的同学可以这样叫我。',a=>givenName(a,false)),
  talk('姓名拆分 · 名在姓之前','Lisa Miller.|先读全名，点选能直接称呼的名。','Miller is my family name.|这一次姓在右边。','Call me Lisa.|回到左边找到名。',a=>givenName(a,true)),
  talk('谁在展示新书包','Look over here!|先邀请同伴看过来。','Here is my new schoolbag.|看蓝书包从谁手里移到中间。','It looks nice!|用一个代词接着夸书包，无须重复名称。',a=>display(a,false)),
  talk('同一句称赞能接在哪个词后','My new pencil box.|先说文具盒。','What a nice box!|右边展示，左边赞美。','And a new pencil!|又出现一支铅笔。现在再夸一次，说的是新出现的物品。',a=>display(a,true)),
  talk('说找不到和提出借用有什么不同','Where is my ruler?|先说明自己找不到直尺。','May I use yours?|提出借用，等对方同意。','Of course.|同伴答应了，再把尺子递过去。',a=>{
    pair(a,true)
    const spot=a.ring(-1.386,-.823,.41,.813,gold,0,'原来的位置')
    spot.rotation.x=1.36
    const ruler=a.size(tool(a,'ruler',1.474,-.313,0),.793)
    a.animate(1,t=>ruler.rotation.z=.42*t)
    a.move(ruler,2,[-1.478,-.411,.39],.674)
  }),
  talk('借到直尺后如何回应','Here is the ruler.|把直尺从右边送到左边。','Thanks for your help!|借用人收到以后道谢。',"You're welcome!|最后是物主回应，看看话轮怎样回到右边。",a=>{
    pair(a)
    a.move(a.size(tool(a,'ruler',1.637,-.158,0),.641),0,[-1.634,-.21],.717)
    for(const i of [1,2]){
      const d=i===1?-1:1
      a.move(a.ball(1.91*d,.67,.44,.159,i===1?sky:gold,i,'回应'),i,[-1.89*d,.573,.371],.626)
      floorMark(a,2.797*d,-1.715,.748,i,'说话人',i===1?sky:gold)
    }
  }),
  talk('同伴没有要借的东西时','Can I borrow a pencil?|问的是铅笔，先看盒里装了什么。','Sorry, I have a pen.|同伴只有钢笔。先表示抱歉。','I have no pencil.|没有铅笔，不能答应把它递过来。',a=>{
    const box=a.size(tool(a,'pencil box',0,-.62,0),1.48)
    const lid=box.children[1]
    a.animate(0,t=>lid.position.y=.61+.529*t)
    const pen=tool(a,'pen',0,-.676,1)
    a.move(pen,1,[1.662,.92,.76])
    for(const d of [-1,1])a.rod([-3.706,.538+.32*d,.68],[-2.906,.538-.32*d,.68],.09,red,2,'没有铅笔')
  }),
  talk('两次听到里面分别指什么','In my schoolbag.|先确定外面的容器是书包。','Inside the pencil box.|再从文具盒里面寻找。','There is a pen inside.|钢笔直接放在盒中，盒子又在书包里。',a=>{
    a.size(tool(a,'schoolbag',-2.697,-.131,0),1.294)
    a.move(a.size(tool(a,'pencil box',-2.676,-.124,1),.82),1,[.178,.69,.862],.725)
    a.move(tool(a,'pen',.249,.69,2),2,[2.914,-.11],.922)
    for(const i of [1,2])a.rod([-2.369+2.794*(i-1),-1.63,.13],[-.042+2.794*(i-1),-1.63,.13],.036,gold,i,'层层取出')
  }),
  talk('文具清单前半段','A pen.|先选带笔帽的。','A pencil.|第二件名称较长，能看见木头笔尖。','And a ruler.|前三件说完，依次点出钢笔、铅笔和直尺。',a=>desk(a,['pen','pencil','ruler'])),
  talk('文具清单后半段','An eraser.|这个词是元音起音，注意前面用哪个词。','A crayon.|换成蜡笔，前面的小词也要换。','And a sharpener.|再补卷笔刀。把这三个名称连起来读。',a=>desk(a,['eraser','crayon','sharpener'])),
  talk('每天用它们 · 它们指什么','My school things.|先看同一份清单。','Six things.|这六件是盒内的文具，书包和文具盒本身另算。','I use them daily.|最后用一个复数代词回指六件东西。',a=>desk(a,['pen','pencil','ruler','eraser','crayon','sharpener'])),
  talk('复习一 · 谁在打远方电话','I am in China.|先定位说话人的地点。','A friend in the USA.|另一位朋友在美国。','Morning here, evening there.|同一通电话可能有两种问候。只描述这次对话，不把时差固定为一个数。',a=>{
    for(const d of [-1,1]){
      const person=a.actor(d*2.78,-.31,d<0?sky:gold,d<0?0:1,'通话者')
      a.animate(d<0?0:1,t=>person.rotation.y=-d*.75*t)
      a.label(d<0?'China':'USA',[d*2.78,1.83],d<0?0:1,.52)
      const phone=a.box(d*2.244,.114,.52,.279,.768,.149,navy,d<0?0:1,'电话')
      phone.rotation.z=d*.328
      a.ball(2.789*d,1.171,-.22,.317,d<0?gold:cream,2,d<0?'上午':'晚上')
    }
    for(const i of range(4))a.move(a.ball(-1.537,.168,.1,.111,green,2,'信号'),2,[.353*i+.226,.13,.11],.31*i)
  }),
  talk('复习一 · 身边的同学分享什么','We share pens and pencils.|看两人分享文具，两种笔分别递向对方。','We share erasers too.|再看橡皮，留意复数。','And our toys!|还提到玩具。把学习用品和玩具分开说。',a=>{
    pair(a)
    for(const [i,word] of ['pen','pencil','eraser','bus'].entries()){
      const d=i%2?-1:1
      const item=a.size(model(a,word,d*1.408,Math.max(0,i-1)),.531)
      item.position.y=(i-1.5)*.927
      a.move(item,Math.max(0,i-1),[-d*1.408,item.position.y,.129],.198)
    }
  }),
]
