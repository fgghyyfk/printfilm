import type { Entry } from './books.ts'
import { type LessonScene,sky,green,red,gold,cream,wood,navy,blue,pi,range } from './stage.ts'
import { word } from './pepPeople.ts'
import { paired } from './englishThree.ts'

type Stage=Parameters<LessonScene>[0]
function meeting(name:string,other:string,side:number,mode:'intro'|'ask'|'reply'|'wave'|'short'):LessonScene{
  return a=>{
    const kids=paired(a)
    const who=side===1?kids[1]:kids[0]
    const friend=side===1?kids[0]:kids[1]
    a.animate(0,t=>who.position.x=side*(3.65-1.23*t))
    if(mode==='ask')a.animate(1,t=>friend.rotation.z=.23*side*Math.sin(pi*t))
    a.animate(1,t=>friend.position.x=-side*(2.86-.44*t))
    if(a.labels[0]==='I'||a.labels[0]==='am'){
      const hand=a.ball(0,.27,.91,.165,cream,0,'指向自己')
      a.animate(1,t=>hand.position.x=side*2.42*t)
      a.animate(2,t=>hand.position.x-=side*4.84*t)
    }
    const ask=mode==='ask'
    const card=a.label(ask?'?':name,[0,1.96],ask?0:1,.72)
    a.move(card,ask?0:1,[side*2.42,1.96])
    if(ask){
      a.animate(2,t=>card.visible=t===0)
      a.move(a.label(name,[0,1.96],2,.73),2,[side*2.42,1.96])
    }else a.move(a.label(other,[0,1.96],2,.72),2,[-side*2.42,1.96])
    if(mode==='short'){
      const sound=a.ring(0,.64,0,.67,gold,1,'连起来读')
      a.animate(2,t=>sound.scale.x=1.69-t)
    }
    if(mode==='wave')a.animate(1,t=>who.rotation.z=.18*Math.sin(3*pi*t))
    if(mode==='reply')a.animate(2,t=>friend.rotation.z=.19*Math.sin(3*pi*t))
    for(const [i,x] of [side*2.42,side*2.42,-side*2.42].entries()){
      const spot=a.ring(ask&&i===1?-x:mode==='short'&&i===2?-x:x,-1.66,0,.73,i===2?green:gold,i,'说话的人')
      spot.rotation.x=1.32
      a.actions.push(s=>spot.visible=s===i)
    }
  }
}
function teacher(a:Stage,miss:boolean){
  const d=miss?1:-1
  const teacher=a.actor(2.48*d,-.07,miss?green:blue,0,miss?'Miss Lin':'Mr Xu',1.38)
  if(miss)teacher.add(a.ball(.34,.77,0,.21,navy))
  for(const [i,text] of (miss?['Miss','Lin']:['Mr','Xu']).entries()){
    const obj=a.label(text,[2.48*d+(i?1:-1)*1.41,2.04],i,.68)
    a.move(obj,i,[2.48*d+(i?1:-1)*.74,2.04])
  }
  for(const i of range(2)){
    const kid=a.actor((-2.47+i*1.46)*d,-.67,i?red:sky,2,'student',.87)
    a.animate(2,t=>kid.rotation.y=d*.94*t)
  }
}
export function posture(a:Stage,stand:boolean){
  for(const i of range(3)){
    const x=(i-1)*2.46
    a.box(x,-.79,0,1.16,.17,1,wood,0,'seat')
    a.box(x,-.26,-.41,1.17,1.09,.16,wood)
    for(const d of [-1,1])a.drum(x+d*.39,-1.29,0,.069,.98,wood)
    const p=a.group(x,.04,.82,0,'student')
    const shirt=[green,blue,red][i]
    p.add(a.ball(0,.74,0,.43,0xffbd91),a.drum(0,-.04,0,.39,.86,shirt))
    for(const d of [-1,1]){
      p.add(a.ball(d*.16,.74,.4,.049,navy),a.rod([d*.36,.21,0],[d*.54,-.27,.09],.09,shirt))
      const hip=a.group(d*.2,-.43,0),knee=a.group(0,-.61,0)
      hip.add(a.drum(0,-.31,0,.118,.62,navy),knee)
      knee.add(a.drum(0,-.36,0,.12,.72,navy),a.box(0,-.77,.11,.33,.17,.48,cream))
      p.add(hip)
      a.animate(i,t=>{
        const angle=(stand?1-t:t)*pi/2
        hip.rotation.x=-angle;knee.rotation.x=angle
        p.position.y=.05-.61*(1-Math.cos(angle))
      })
    }
  }
}
function classmate(focus:'boy'|'girl'|'and'):LessonScene{
  return a=>{
    const d=focus==='girl'?1:-1
    for(const i of [0,1]){
      const pupil=a.actor(2.2*d*(i?-1:1),-.19,i?red:sky,i,i?'girl':'boy',1.33)
      if(i)pupil.add(a.ball(.33,.76,0,.19,navy))
      a.animate(i,t=>pupil.rotation.y=d*(i?1:-1)*(1-t))
    }
    if(focus==='and')a.path([[-3,-1.54],[-3,-1.83],[3,-1.83],[3,-1.54]],gold,2,.044,'and')
    else a.move(a.ring(0,1.54,.79,.76,gold,2,focus),2,[focus==='girl'?-2.2:2.2,.67])
  }
}
function timeOfDay(start:number,night=false):LessonScene{
  return a=>{
    a.box(0,-1.13,0,8,.16,2.44,green,0,'ground')
    a.building(-2.33,-.7,blue,0,night?'home':'school')
    const sun=a.ball(0,0,-1,.52,gold,0,'sun')
    a.animate(0,t=>{
      const angle=(start+t)*pi/3
      sun.position.set(3.43*Math.sin(angle-pi/2)+.77,-.58+2.69*Math.sin(angle),-1)
      sun.visible=angle<pi
    })
    if(start===2||night){
      a.move(a.ball(2.57,-.16,-1,.44,cream,1,'moon'),1,[2.57,1.78])
      for(const i of range(5))a.ball(i*.51-.68,1.74+.42*Math.sin(i*7),-.61,.064,cream,1,'star')
    }
    if(night){
      a.box(1.35,-.67,0,3.33,.39,1.31,wood,1,'bed')
      a.box(.14,-.37,0,.86,.19,1.19,cream,1,'pillow')
      const child=a.actor(1.34,.53,sky,2,'sleep',.82)
      a.animate(2,t=>{child.rotation.z=t*pi/2;child.position.y=.53-.52*t})
    }else{
      a.actor(-.56,-.21,red,1,'teacher',.77)
      a.move(a.actor(3.64,-.39,gold,2,'pupil',.62),2,[.61,-.39],.23)
    }
  }
}
function leave(a:Stage,both:boolean){
  const [left,right]=paired(a)
  a.animate(0,t=>left.rotation.z=.23*Math.sin(4*pi*t))
  a.animate(1,t=>right.rotation.y=-.72+2.28*t)
  a.move(right,2,[3.82,-.11])
  if(both)a.animate(2,t=>{left.position.x=-2.86-.96*t;left.rotation.y=.72-2.29*t})
  else a.tree(-.67,-1.43,2,1.19)
}
export const greetings:Entry[]=[
  word('hello','你好','见面打招呼。听一听，重音落在后面。','Hello, Ben!','左边先开口，问候后面带上对方的名字。','Hello, May!','换到右边，喊出刚才向你问好的人。',meeting('May','Ben',-1,'wave')),
  word('hi','嗨','和熟悉的朋友碰面，可以用这个短短的招呼。','Hi, May!','右边的男孩向女孩打招呼。','Hi, Ben!','轮到女孩回答，听听名字换成了谁。',meeting('Ben','May',1,'reply')),
  word('I','我','脚下的圈指着说话的人。表示我的这个词总要大写。','I am May.','先由左边的小朋友说，我是梅。','I am Ben.','换人说话，听听我现在指谁。',meeting('May','Ben',-1,'intro')),
  word('am','是','说自己是谁，跟在我后面的这个词表示是。','I am Ben.','右边是本。把我和是连起来念。','I am May.','换一个人自我介绍，我后面的词变了吗？',meeting('Ben','May',1,'intro')),
  word("I'm",'我是的缩写','读时只占一拍。先把嘴张开，收尾时双唇合拢。','I am May.','听完整的两个词。观察中间的圆圈。',"I'm May.",'圆圈收紧，两个词也缩在一起。两种说法意思相同。',meeting('May','Ben',-1,'short')),
  word('Miss','女士','在学校可以这样称呼女老师，注意开头大写。','Miss Lin','加上姓，听称呼在前还是在后。','Hello, Miss Lin!','学生们转向老师。试着带上称呼问好。',a=>teacher(a,true)),
  word('what','什么','问号表示还不知道答案。想问什么，可以用这个词开头。','What is your name?','右边在问左边的同学叫什么。','My name is May.','问号变成了名字。换用你的名字回答。',meeting('May','Ben',-1,'ask')),
  word('is','是','想知道男孩是谁，先看他头上的问号。','What is his name?','听清什么后面的这个词。','His name is Ben.','回答时，把是放在名字这个词后面。',meeting('Ben','May',1,'ask')),
  word("what's",'是什么的缩写','两个词缩成一拍，注意末尾有轻轻的气流声。','What is your name?','听完整问句，前面是两个词。',"What's your name?",'再听缩短的问句，意思一样。试着接着报出姓名。',meeting('Ben','May',1,'short')),
  word('your','你的或你们的','从说话者指向听话人，这个词说明东西属于谁。','your book','左边的书送给右边。说你的书，先说是谁的。','Is this your book?','金圈标出拿到书的人，向他确认书是不是他的。',a=>{
    paired(a);a.move(a.book(-1.93,-.41,.41,green,0,'book'),1,[2.11,-.41],.72)
    a.ring(2.86,.71,.69,.74,gold,2,'you')
  }),
  word('name','名字','小朋友胸前有一张名牌。这个词末尾要合上双唇。','my name','名牌上写着自己的名字。把我的放在前面。','My name is Kim.','指着名牌介绍自己，最后报出姓名。',a=>{
    a.actor(0,0,blue,0,'Kim',1.48)
    a.move(a.box(2.62,1.26,.58,1.38,.68,.09,cream,0,'badge'),0,[0,-.06])
    a.move(a.label('Kim',[2.62,1.26,.67],1,.54,'#163140'),1,[0,-.06])
    a.ring(0,-.06,.77,.91,gold,2,'name').userData.scale.y=.51
  }),
  word('stand up','起立','听口令，看第一位同学从椅子上起身。','Please stand up.','再看中间的同学。把请放在前面，语气更礼貌。','Stand up, please.','最后一位也站起来了。请也能放在后面。',a=>posture(a,true)),
  word('boy','男孩','蓝衣服的男孩先出现。词尾的元音从圆唇滑向展唇。','a boy','又来了一位同学。先说一个男孩。','Where is the boy?','找找蓝衣服的男孩在左边还是右边。',classmate('boy')),
  word('and','和','先看看左边是谁。这个词把并列的人或事物连起来。','a boy and a girl','现在两个人都出现了。听中间的连接词。','Boys and girls, hello!','横线把两边连起来。向全班同学问好时，称呼用复数。',classmate('and')),
  word('girl','女孩','红衣服的女孩在下一步出现。读到末尾，舌尖抵住上齿龈。','a girl','看看左边的同学，说一个女孩。','This is the girl.','圆圈移到女孩脸旁。试着向别人指出她。',classmate('girl')),
  word('sit down','坐下','第一位同学屈膝坐下。注意口令有两个词。','Sit down, please.','第二位也坐下了。听末尾表示礼貌的词。','Please sit down.','现在三人都坐好了。比较请在句子里的位置。',a=>posture(a,false)),
  word('Mr','先生','男老师的姓前可以加这个称呼。看清书写时的大小写。','Mr Xu','称呼加上姓，合起来就是徐老师。','Good morning, Mr Xu!','早晨见到这位老师，试着向他问好。',a=>teacher(a,false)),
  word('dad','爸爸','这是家里亲切的叫法，留意开头和结尾相同的辅音。','Hi, Dad!','小朋友跑向爸爸。直接叫爸爸时，开头字母大写。','This is my dad.','向别人介绍时，在爸爸前加上我的。',a=>{
    a.actor(1.31,0,green,0,'Dad',1.42)
    a.move(a.actor(-3.18,-.61,sky,1,'child',.8),1,[-.21,-.61],.36)
    a.ring(1.31,.91,.74,.71,gold,2,'dad')
  }),
  word('Good morning!','早上好','太阳升起。早晨和上午见面，可以这样打招呼。','Morning!','在熟悉的人之间，也能用短一点的说法。','Good morning, Miss Lin!','学生走到校门口，向老师说早上好。',timeOfDay(0)),
  word('Good afternoon!','下午好','太阳经过高处，想想中午以后怎样问候。','Good afternoon, Ben!','下午遇到熟人，问好时加上对方名字。','Good afternoon, Mr Xu!','向老师回应，注意下午这个词后面的重音。',timeOfDay(1)),
  word('Good evening!','晚上好','太阳落山了。这句用在晚上见面的时候。','Good evening, May!','月亮升起，听别人向你问好。','Good evening, Miss Lin!','走上前去问好。和睡前说的晚安分开记。',timeOfDay(2)),
  word('Goodbye!','再见','离开时向同伴道别。第二拍读得重。','Goodbye, Ben!','男孩转身了，试试把他的名字放在告别语后。','Goodbye, May!','男孩走远，回应向他道别的朋友。',a=>leave(a,false)),
  word('Good night!','晚安','一天快结束了，临睡前可以这样说。','Good night, Dad!','看到月亮和床，试着对爸爸说晚安。','Good night, Sam!','临睡前听到的回应，和傍晚刚见面时的问好不同。',timeOfDay(2,true)),
  word('Bye!','再见的简短说法','朋友之间道别可以只说一拍。','Bye, Kim!','朝同学挥挥手，准备离开。','Bye for now!','两人分别走开。说暂时再见，注意后面加的两个词。',a=>leave(a,true)),
]
