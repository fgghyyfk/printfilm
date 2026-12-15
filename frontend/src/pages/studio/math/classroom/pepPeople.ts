import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,red,cream,navy,blue,violet,pi } from './stage.ts'
import { say,paired } from './englishThree.ts'

type Stage=Parameters<LessonScene>[0]

// 首步听词辨物，后两步用短语和句子演示同一词在情境里的用法。
export function word(term:string,meaning:string,focus:string,phrase:string,hint:string,line:string,explain:string,scene:LessonScene):Entry{
  const cue=(english:string,zh:string)=>english.replaceAll(' ','·')+' '+zh
  return ['单词 · '+term+' '+meaning,cue(term,focus),cue(phrase,hint),cue(line,explain),a=>{scene(a);say(a)}]
}
function face(a:Stage){
  const child=a.actor(0,-.11,blue,0,'Ben',1.62)
  for(const d of [-1,1])child.add(a.ball(d*.39,.62,0,.105,0xffbb83))
  child.add(a.box(0,.49,.37,.19,.04,.04,navy))
  return child
}
function point(x:number,y:number,r:number,both:boolean):LessonScene{
  return a=>{
    face(a)
    const spot=a.ring(x,y,1,r,gold,0,a.labels[0])
    a.animate(0,t=>spot.position.x=x+2.6*(1-t))
    a.path([[x+r,y,1],[2.41,1.56,1],[3.26,1.56,1]],sky,1,.032,'one')
    a.label('1',[3.58,1.56],1,.7)
    if(both){
      a.move(a.ring(x,y,1,r,gold,2,a.labels[0]),2,[-x,y],.67)
      a.label('2',[-3.58,1.56],2,.7)
      a.path([[-x-r,y,1],[-2.41,1.56,1],[-3.26,1.56,1]],sky,2,.032,'two')
    }else{
      const lip=a.ball(0,y,.62,.155,navy,2,'open')
      a.animate(2,t=>lip.scale.y=t)
    }
  }
}
function exchange(item:'apple'|'car'|'book',fromLeft=true):LessonScene{
  return a=>{
    paired(a)
    const d=fromLeft?1:-1
    const toy=item==='car'?a.size(a.cart(-1.78*d,-.86,red,0,'toy car'),.74):
      item==='book'?a.book(-1.73*d,-1.37,.31,sky,0,'book'):a.fruit(-1.99*d,-.41)
    a.animate(1,t=>{
      toy.position.x=d*(-1.79+3.58*t)
      toy.position.y=(item==='book'?-1.37:-.56)*(1-t)-.37*t+.81*Math.sin(pi*t)
    })
    const halo=a.ring(2.86*d,-1.66,0,.79,gold,2,'接到东西的人')
    halo.rotation.x=1.31
    if(item==='apple')a.move(a.fruit(0,-1.28,2),2,[-1.88,-.43],.43)
  }
}
function greet(a:Stage,mode:string){
  const [left,right]=paired(a)
  if(mode==='name'){
    for(const [i,x] of [-2.86,2.86].entries())a.move(a.label(i?'Ben':'May',[0,1.9],i,.67),i,[x,1.9])
    a.animate(0,t=>left.rotation.y=.72*(1-t))
    a.animate(1,t=>right.rotation.y=-.72*(1-t))
    a.ring(-2.86,.73,.66,.69,gold,2,'May')
  }else if(mode==='bye'){
    a.animate(0,t=>right.rotation.y=-.72+2*t)
    a.move(right,1,[3.68,-.11])
    a.animate(2,t=>{left.rotation.y=.72-2*t;left.position.x=-2.86-.82*t})
    a.path([[-2,-1.6,0],[2,-1.6,0]],cream,2,.036,'分开走')
  }else{
    a.move(left,0,[-.89,-.11]);a.move(right,1,[.89,-.11])
    if(mode==='friend')a.move(a.cart(-2.56,-1.48,gold,2,'一起玩'),2,[0,-1.48])
    if(mode==='nice')a.animate(2,t=>{right.rotation.z=.21*Math.sin(pi*t);left.rotation.z=-right.rotation.z})
    if(mode==='good')a.move(a.book(-3.76,-.31,.54,sky,2,'借书'),2,[.26,-.34,1.1],.36)
  }
}
function voice(a:Stage,listening:boolean){
  const [left,right]=paired(a)
  right.add(a.ball(-.39,.64,0,.11,0xffbb83))
  left.add(a.ball(0,.49,.36,.087,navy))
  for(const i of [0,1,2]){
    const sound=a.solid(new a.T.TorusGeometry(.37+i*.14,.046,10,25,1.63),sky,[-2,.62,.36],i,'声音传到耳边')
    sound.rotation.z=-.815
    a.move(sound,i,[-.96+1.12*i,.62])
  }
  if(listening){
    a.ring(2.48,.74,.64,.28,gold,0,'ear')
    a.animate(2,t=>right.rotation.z=.26*t)
  }else{
    a.ring(-2.54,.52,.64,.26,gold,0,'mouth')
    a.animate(2,t=>left.rotation.z=-.24*t)
  }
}
export const friends:Entry[]=[
  word('name','名字','听到名字，看看它落在哪个小朋友头上。','your name','问对方的名字，先说你的。','My name is May.','左边的女孩介绍自己。把她的名字换成你的名字再说一遍。',a=>greet(a,'name')),
  word('nice','愉快的','两个同学见面了。这个词能说见到朋友时的愉快心情。','Nice to meet you.','第一次见面，可以这样问好。','Nice to meet you too.','两人点头。回答时加上也，表示我也很高兴。',a=>greet(a,'nice')),
  word('ear','耳朵','圆圈停在脸的侧面。耳朵用来听。','one ear','摸摸一只耳朵，听词的开头。','I have two ears.','另一边也有一只。两只耳朵，听词尾多出的声音。',point(.64,.9,.22,true)),
  word('hand','手','看胳膊末端的圆圈，跟着伸出手。','one hand','伸出一只手，注意单词开头轻轻哈气。','Show me two hands.','把两只手都伸出来，做给同桌看。',point(.79,-.64,.27,true)),
  word('eye','眼睛','圆圈找到脸上的眼睛。这个词和英语里的我读音一样。','one eye','先用手遮住一只眼睛。','I have two eyes.','数一数两个小圆圈。说两只眼睛，词尾要有变化。',point(.23,.94,.17,true)),
  word('mouth','嘴巴','眼睛下面有张嘴。读到词尾，舌尖轻触上下齿之间，轻轻送气。','one mouth','用一张嘴，跟读这个短语。','Open your mouth.','嘴巴张开了。听到这句口令，做同样的动作。',point(0,.68,.208,false)),
  word('arm','胳膊','从肩到手的这段是胳膊。','one arm','抬起一条胳膊，听开头的长元音。','Stretch your arms.','两边都圈到了。把两条胳膊向两侧伸开。',point(.62,-.25,.36,true)),
  word('can','可以','看看右边的玩具车。想借来玩，先开口问。','Can I play?','把表示可以的词放在开头，问我能玩吗？','Yes, you can.','小车推过来了。肯定回答时，这个词放在末尾。',exchange('car',false)),
  word('share','分享','左边的小朋友拿着苹果，想和朋友一起吃。','share an apple','苹果送到朋友手里。注意单词开头的气流声。','We share the apples.','现在两人都有苹果。说出他们做的事。',exchange('apple')),
  word('smile','微笑','看嘴角，读这个词时先发出轻轻的嘶声。','a smile','嘴角弯起来了。这里说的是一个微笑。','I smile at you.','面对朋友笑一笑。这里说的是微笑这个动作。',a=>{
    const kid=face(a)
    for(const d of [-1,1]){
      const corner=a.rod([d*.08,.49,.37],[d*.19,.55,.34],.022,navy)
      kid.add(corner)
      a.animate(1,t=>corner.scale.setScalar(t))
    }
    a.move(kid,2,[-1.33,-.11]);a.actor(1.42,0,red,2,'you',1.19).rotation.y=-.74
    a.animate(2,t=>kid.rotation.y=.54*t)
  }),
  word('listen','倾听','注意右边小朋友的耳朵。读这个词中间的字母组合时不发特的音。','Listen to me.','声音传向耳朵。说听我讲，记得在听和我之间加个小词。','I listen to you.','右边的小朋友侧过头，专心听你讲话。',a=>voice(a,true)),
  word('help','帮助','一本书掉下来了。看看同学怎样帮忙。','Can I help?','捡起书递过去，可以先问需要我帮忙吗？','Thank you for your help.','听接书的人道谢。这里的帮助指对方帮的忙。',exchange('book')),
  word('say','说','圆圈标出了说话的嘴。听开头的气流声。','Say hello.','声音向右传去。试着向同学问好。','I say hello to Ben.','说出问候的对象，放在句子后面。',a=>voice(a,false)),
  word('and','和','先说出一个东西的名字。这个词能把它和另一个并列起来。','an apple and a book','看右边的书，听连接两个物品的词。','I have a book and an apple.','把书放在前面再说一次。两件东西都在。',a=>{
    const apple=a.size(a.fruit(-2,0),1.96),book=a.size(a.book(2,0,0,sky,1,'book'),1.39)
    a.label('and',[0,0],1,.58)
    a.move(apple,2,[2,0],1.37);a.move(book,2,[-2,0],-1.24)
  }),
  word('goodbye','再见','同学准备离开了。这个时候要道别。','Goodbye, Ben.','右边的男孩走远了。道别后面可以加上名字。','Goodbye, May.','换到另一边，听男孩向女孩道别。',a=>greet(a,'bye')),
  word('toy','玩具','看小车。能拿来玩的东西叫玩具。','a toy car','把玩具放在车的前面，说明这是玩具车。','This is my toy.','小车到了右边。跟着右边的同学说这是我的玩具。',exchange('car')),
  word('friend','朋友','一个小朋友走过来。想想你要介绍哪位朋友。','my friend','两人站在一起。说我的朋友，把我的放在前面。','We are friends.','他们一起玩车。两人是朋友，注意词尾的复数。',a=>greet(a,'friend')),
  word('good','好的','这个词可以夸人，也可以夸一件事。','a good friend','说一位好朋友，好的放在朋友前面。','You are a good friend.','朋友把书借给你。试着用这句话夸夸他。',a=>greet(a,'good')),
]

// 从 me 出发。支线跟随辈分变化，同一辈的角色并排。
function kin(relative:string,via:string,level:number):LessonScene{
  return a=>{
    const y=level===2?-1.17:-.79
    const kid=a.actor(-2.76,y,sky,0,'me',.58)
    a.label('me',[-3.72,y],0,.45)
    const adult=level>0
    const mid=adult?.52:1.17
    const end=level===2?1.81:level===1?.52:y
    const parent=a.actor(-.83,mid,green,1,via,.62)
    if(via==='mum'||via==='mother')parent.add(a.ball(.32,.72,-.14,.21,navy))
    a.label(via,[-.83,mid+.93],1,.44)
    a.path([[-2.76,y+.72,0],[-2.76,mid,0],[-1.24,mid,0]],green,1,.032,via)
    const other=a.actor(2.29,end,red,0,relative,relative==='baby'?.41:adult?.65:.56)
    if(['mum','mother','grandma','grandmother','aunt','sister'].includes(relative)){
      for(const d of [-1,1])other.add(a.ball(d*.34,.63,-.11,.19,level===2?cream:navy))
    }
    if(['mother','father','grandmother','grandfather'].includes(relative)){
      a.ring(-.83,mid,.57,.75,green,1,via)
    }
    if(level===2){
      other.add(a.ball(0,.89,-.02,.34,cream))
      for(const d of [-1,1])other.add(a.ring(d*.15,.64,.41,.118,navy,0,'',.019))
    }
    if(relative==='baby')other.add(a.ball(0,.48,.4,.115,gold))
    a.label(relative,[2.29,end-.99],0,.47)
    if(level===2)a.path([[-.42,mid,0],[.71,mid,0],[.71,end,0],[1.84,end,0]],gold,2,.041,relative)
    else if(relative==='aunt'||relative==='uncle'){
      a.path([[-.38,mid,0],[.24,mid,0],[.24,1.92,0],[2.29,1.92,0],[2.29,1.32,0]],gold,2,.04,relative)
      a.actor(1.27,1.92,cream,2,'grandparent',.49)
    }else if(level===1){
      a.rod([-.41,mid,0],[1.82,mid,0],.04,gold,2,relative)
      a.path([[-2.36,y,0],[.49,y,0],[.49,mid,0]],green,2,.032,'parents')
    }
    else if(relative==='cousin'){
      a.actor(2.29,mid,violet,2,'uncle',.62)
      a.label('uncle',[2.29,mid+.93],2,.44)
      a.path([[-.4,mid,0],[1.85,mid,0]],gold,2,.032,'brothers')
      a.rod([2.29,mid-.73,0],[2.29,end+.65,0],.037,gold,2,relative)
    }else a.path([[-.42,mid,0],[2.29,mid,0],[2.29,end+.74,0]],gold,2,.04,relative)
    a.animate(0,t=>other.rotation.y=1.52*(1-t))
    a.animate(1,t=>kid.rotation.y=.69*t)
    a.move(a.ring(-2.76,y,.63,.78,gold,2,relative),2,[2.29,end],.28)
    if(a.labels[0]==='me')a.ring(-2.76,y,.65,.75,sky,0,'me')
    if(a.labels[0]==='have')a.path([[-2.76,y-.72],[.72,y-1.01],[1.99,y-.68]],sky,2,.033,'I have a brother')
  }
}
function household(n:number,focus:number):LessonScene{
  return a=>{
    const width=1.3*(n-1)
    for(let i=0;i<n;i++){
      const x=1.3*i-width/2
      const person=a.actor(x,-.41,[blue,red,sky,violet,green,gold][i],i<2?0:1,i===2?'me':'family',i<2?1.03:.71)
      a.animate(i<2?0:1,t=>person.position.y=-.41+(i<2?.37:0)+.36*Math.sin(t*pi))
      if(i<focus)a.ring(x,-.21,.53,.58,gold,2,'some').userData.scale.y=1.51
    }
    if(focus===0)a.path([[-width/2-.68,-1.54],[-width/2-.68,1.31],[0,2.16],[width/2+.68,1.31],[width/2+.68,-1.54],[-width/2-.68,-1.54]],gold,2,.05,'family')
  }
}
export const families:Entry[]=[
  word('mum','妈妈','这是家里亲切地叫妈妈的说法。','Mum and Dad','绿色衣服的是爸爸，和右边的妈妈站在同一辈。','I love my mum.','从我出发找到妈妈。说出你对妈妈的爱。',kin('mum','dad',1)),
  word('dad','爸爸','爸爸的日常叫法。听开头和结尾相同的辅音。','my dad','从我往上一辈看，妈妈旁边是谁？','This is my dad.','金圈找到爸爸。跟着蓝衣服的小朋友做介绍。',kin('dad','mum',1)),
  word('grandma','奶奶或外婆','这个亲切的称呼，奶奶和外婆都能用。','my mum','从我往上先找到妈妈。','This is my grandma.','沿线再上一辈，妈妈的妈妈就是我的外婆。',kin('grandma','mum',2)),
  word('grandpa','爷爷或外公','两边的祖父都可以这样称呼。','my dad','先找到爸爸，看看他上面还有谁。','He is my grandpa.','再上一辈，爸爸的爸爸就是我的爷爷。',kin('grandpa','dad',2)),
  word('grandfather','祖父或外祖父','听这个较长的称呼，后半段和父亲的英文相同。','my mother','从我往上先看到母亲。','My grandfather is here.','顺着金线找母亲的父亲。这次指的是外祖父。',kin('grandfather','mother',2)),
  word('grandmother','祖母或外祖母','听后半段，里面有母亲的英文。','my father','绿色衣服的是我的父亲。','She is my grandmother.','在父亲上面一辈找到他的母亲，这里指祖母。',kin('grandmother','father',2)),
  word('mother','母亲','这是妈妈较正式的说法，后半段发音要轻。','my mother','我上面一辈，和父亲并排的是母亲。','My mother and I.','指指母亲，再指自己。说妈妈和我，礼貌地把别人放在前面。',kin('mother','father',1)),
  word('father','父亲','爸爸也可以这样说。读中间的音时舌尖轻触牙齿。','my father','在母亲旁边找到我的父亲。','He is my father.','指着父亲说他是谁，开头用表示他的词。',kin('father','mother',1)),
  word('me','我','左边蓝衣服的小朋友是我，读时双唇先合在一起。','Look at me.','请妈妈看我，表示我的这个词放在后面。','My sister and me.','连到右边的姐妹。指着照片介绍，这是我的姐妹和我。',kin('sister','mum',0)),
  word('sister','姐妹','姐姐和妹妹都能用这个词。','my sister','绿色衣服的是妈妈，找和我同一辈的孩子。','I have a sister.','沿线找到姐妹。单说这句话还不知道谁更大。',kin('sister','mum',0)),
  word('family','家庭','先看看合影里的两位家人。','my family','其他成员也来了。这些人组成了我的家庭。','This is my family.','屋顶把大家围在一起。指着整张合影做介绍。',household(4,0)),
  word('have','有','介绍自己有哪些家人时，可以用这个词。','a brother','先找到爸爸，再找和我同一辈的男孩子。','I have a brother.','我有一个兄弟。把有放在我和家人之间。',kin('brother','dad',0)),
  word('big','大的','大也能用来形容家庭里的人多。','a big family','数一数，有六个人站到了一起。','We have a big family.','这个家庭人口多。听清形容词放在家庭前面。',household(6,0)),
  word('cousin','堂表兄弟姐妹','这个词能指堂兄弟姐妹，也能指表兄弟姐妹。','my dad','绿色衣服的是爸爸。他和叔叔是兄弟。','This is my cousin.','金线经过叔叔再往下，叔叔的孩子和我同一辈。',kin('cousin','dad',0)),
  word('brother','兄弟','哥哥和弟弟都能用这个词。','my brother','先找到爸爸，从爸爸这边看他的两个孩子。','This is my brother.','金圈从我移到兄弟身上。试试把他介绍给同学。',kin('brother','dad',0)),
  word('baby','婴儿','找找个子最小、嘴里有奶嘴的小宝宝。','a baby','从妈妈出发，看右边的小宝宝和我是什么关系。','The baby is my sister.','这句话告诉我们，小宝宝是我的妹妹。',kin('baby','mum',0)),
  word('uncle','叔伯或舅舅等','父母的兄弟都可以这样称呼。','my mother','从我出发，先找到母亲。','He is my uncle.','这次右边是母亲的兄弟，所以他是我的舅舅。',kin('uncle','mother',1)),
  word('aunt','姑姑或阿姨等','父母的姐妹都可以这样称呼。','my father','先找到父亲，看一看同一辈的亲人。','She is my aunt.','这次右边是父亲的姐妹，所以她是我的姑姑。',kin('aunt','father',1)),
  word('some','一些','想说一些人，不用说出确切的数目。','some people','看全家人都到齐了。先猜猜会圈出谁。','Some of us are tall.','两个高个子被圈住了。说我们中的一些人，只指其中一部分。',household(5,2)),
  word('small','小的','这个词也可以用来形容人口少的家庭。','a small family','两个大人和一个小朋友，组成了三口之家。','My family is small.','这一次表示小的词放在句尾，说明家庭人口少。',household(3,0)),
]
