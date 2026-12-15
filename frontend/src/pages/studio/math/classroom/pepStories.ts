import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,red,cream,blue,navy,pi,range } from './stage.ts'
import { say,paired,fish,pet } from './englishThree.ts'
import { face } from './pepZoo.ts'

type Stage=Parameters<LessonScene>[0]
export function talk(title:string,s1:string,s2:string,s3:string,scene:LessonScene):Entry{
  const cue=(s:string)=>s.slice(0,s.indexOf('|')).replaceAll(' ','·')+' '+s.slice(s.indexOf('|')+1)
  return [title,cue(s1),cue(s2),cue(s3),a=>{scene(a);say(a)}]
}
function pointTo(a:Stage,x:number,y:number,s:number,name:string){
  const mark=a.ring(x,y,.82,.71,gold,s,name)
  mark.rotation.x=1.27
  a.actions.push(step=>mark.visible=step===s)
}
function familyTree(a:Stage){
  for(const [i,[x,y]] of [[0,-1.08],[-2.51,.51],[2.51,.51],[-3.63,2],[-1.39,2]].entries()){
    const s=i<1?0:i<=2?1:2
    const name=['me','mum','dad','grandma','grandpa'][i]
    const actor=a.actor(x,y,[sky,green,blue,red,gold][i],s,name,.48)
    a.label(name,[x+.78,y,.31],s,.39)
    a.animate(s,t=>actor.rotation.y=1.61*(1-t))
    if(i===1||i===2)a.path([[0,-.51],[x,-.51],[x,-.06]],green,1,.027,name)
    if(i>2)a.path([[-2.51,1.09],[-2.51,1.31],[x,1.31],[x,1.44]],gold,2,.026,name)
  }
}
function numberOfSiblings(a:Stage){
  a.actor(-2.68,.14,sky,0,'me',1.17)
  for(const i of range(3)){
    const x=-.99+1.64*i
    a.move(a.actor(x+1,.14,gold,i,'brother',.91),i,[x,.14])
    a.label(String(i+1),[x,1.67],i,.61)
  }
  a.path([[-1.68,-1.18],[-1.68,-1.47],[3.04,-1.47],[3.04,-1.18]],cream,2,.038,'brothers')
}
export function whale(a:Stage,x:number,y:number){
  const g=a.group(x,y,0,0,'whale')
  const body=a.ball(0,0,0,.82,blue)
  body.scale.set(1.78,.87,1)
  g.add(body,a.ball(.79,.11,.62,.083,cream),a.ball(.79,.11,.68,.049,navy))
  for(const d of [-1,1]){
    const tail=a.ball(-1.42,.28*d,0,.25,sky)
    tail.scale.y=1.94;tail.rotation.z=d*.72;g.add(tail)
  }
  return g
}
export const storiesA:[string,Entry[]][]=[
  ['Unit 1',[
    talk('初次见面 · 两种自我介绍','Hi, I am May.|左边的同学先问好，再说我是谁。',"Hello, I'm Sam.|右边的同学把我是缩成一个连读的形式。",'My name is Sam.|同一个人还能说我的名字是。注意名字没有变。',a=>{
      paired(a)
      for(const [i,x] of [-2.86,2.86].entries())a.move(a.label(i?'Sam':'May',[0,1.98],i,.67),i,[x,1.98])
      pointTo(a,-2.86,-1.67,0,'May');pointTo(a,2.86,-1.67,1,'Sam')
      a.ring(2.86,1.98,.42,.69,gold,2,'Sam').userData.scale.y=.6
    }),
    talk('回应意外 · 别着急','Oh no!|书从手上掉下来了。听到这句，想想朋友现在是什么心情。',"It's OK.|同伴过来帮忙捡起书，先用这句话安慰他。",'Thank you for helping.|把书接过来，说清楚自己为什么道谢。',a=>{
      const [,right]=paired(a)
      const book=a.book(-2.11,-.39,.38,red,0,'book')
      a.move(book,0,[-.04,-1.51])
      a.animate(1,t=>{right.position.x=2.86-2.04*t;right.rotation.z=.68*t})
      a.animate(2,t=>{right.rotation.z*=1-t;book.position.x-=2.11*t;book.position.y+=1.11*t})
    }),
    talk('读海报 · 分清听和说','Say hello.|蓝衣服同学说话，声音从他这里出发。','Listen carefully.|眼睛看向说话的人。右边的同学在听。','Now it is your turn.|声波换方向了，轮到谁说话？',a=>{
      const [,other]=paired(a)
      for(const [j,d] of [1,-1].entries())for(const i of range(3)){
        const wave=a.solid(new a.T.TorusGeometry(.41+i*.12,.051,10,24,1.5),j?gold:sky,[-1.84*d,.64,.51],2*j,'声音')
        wave.rotation.z=j?pi-.75:-.75
        a.move(wave,2*j,[d*(i-1),.64])
        a.actions.push(s=>wave.visible=j?s===2:s!==2)
      }
      a.animate(1,t=>other.rotation.z=.24*t)
      pointTo(a,-2.86,-1.66,0,'say');pointTo(a,2.86,-1.66,1,'listen')
    }),
    talk('项目 · 画一张交友图','My friends and I.|把自己和朋友画在中心，想想能一起做什么。','We can share books.|左边画一本书，连出分享这条分支。','We can play together.|右边画球，添上一起玩的分支。沿着两条线介绍你的图。',a=>{
      for(const d of [-1,1])a.actor(.58*d,0,d===1?gold:sky,0,'friends',.87)
      a.rod([-1.03,.18,0],[-2.43,1.17,0],.041,sky,1,'share')
      a.move(a.book(-3.13,2.04,.11,green,1,'book'),1,[-3.13,1.34])
      a.label('share',[-3.06,.49],1,.52)
      a.rod([1.09,.18,0],[2.52,-.45,0],.041,gold,2,'play')
      a.move(a.ball(3.22,1.91,0,.49,red,2,'ball'),2,[3.1,-.57])
      a.label('play',[3.12,-1.44],2,.52)
    }),
    talk('阅读 · 从陌生人到朋友','We meet at school.|两个同学第一次见面。先看他们站得有多远。','We share our food.|苹果递过去了。故事里哪个动作让他们熟悉起来？','Now we play together.|再看两人的距离。试着按见面、分享、一起玩的顺序复述。',a=>{
      const kids=paired(a)
      const fruit=a.fruit(-2.12,-.42)
      a.move(fruit,1,[2.12,-.42],.92)
      a.animate(2,t=>{kids.forEach((g,i)=>g.position.x=(i?1:-1)*(2.86-1.57*t));fruit.scale.setScalar(1-t)})
      a.move(a.ball(-1.22,-1.37,.6,.42,gold,2,'ball'),2,[.32,-1.37],.72)
    }),
  ]],
  ['Unit 2',[
    talk('近处和远处的家人','Is this your sister?|指着近处的女孩，听问句里表示这个的词。','No, she is my cousin.|猜错时先回答不是，再说出正确的亲属关系。','Is that your brother?|现在指向远处的男孩。听一听哪个词变成了那个。',a=>{
      a.actor(-2.42,-.02,sky,0,'cousin',1.38)
      const far=a.actor(2.56,.36,red,0,'brother',.71)
      far.position.z=-1.7
      a.label('cousin',[-2.42,1.98],1,.63)
      pointTo(a,-2.42,-1.68,0,'this');pointTo(a,2.56,-.52,2,'that')
      a.path([[-1.63,-1.49,0],[1.81,-.5,-1.64]],gold,2,.034,'far')
    }),
    talk('读合影 · 找到提到的人','Here is my family.|先看看相片里的三个人，听一听接下来提到了谁。','This is my father.|听到父亲的英文，在相片里找到他。','This is my baby sister.|从剩下两人中找出小妹妹，听清前面修饰她的词。',a=>{
      a.actor(-2.21,0,green,0,'father',1.31);a.actor(0,-.51,sky,0,'me',.87)
      a.actor(2.21,-.94,red,0,'baby sister',.49)
      a.path([[-3.56,-1.73],[-3.56,1.98],[3.56,1.98],[3.56,-1.73],[-3.56,-1.73]],cream,0,.054,'family photo')
      a.ring(-2.21,.8,.72,.66,gold,1,'father');a.ring(2.21,-.94,.61,.76,sky,2,'sister')
    }),
    talk('项目 · 三代家谱','Start with me.|从自己开始，先把我放在最下方。','Here are my parents.|沿着绿色的线往上一辈，找到爸爸妈妈。','These are my grandparents.|再从妈妈往上找。最上面两位是我的外祖父母。',familyTree),
    talk('阅读 · 从词尾听出人数','I have one brother.|注意黄衣服的男孩，先听单数结尾。','I have two brothers.|又来了一个，留意数量和词尾的变化。','I play with my brothers.|数数现在有几位兄弟。不说确切数字也能听出超过一位。',numberOfSiblings),
    talk('阅读 · 不同的家庭','Our family is small.|左边一家有三个人。看看右边会有几个人。','Their family is big.|比较两个家庭。表示他们的和我们的，开头用词不同。','We all love our families.|人数不同，家人之间的爱是共同的。试着介绍自己的家。',a=>{
      for(const i of [0,1]){
        const n=i?6:3,x=i?2.13:-2.13
        for(const j of range(n))a.actor(x+(j%3-1)*1.12,.81-1.65*Math.floor(j/3),[red,blue,green][j%3],i,'family',.58)
        const heart=new a.T.Shape()
        heart.moveTo(0,-.35).bezierCurveTo(-.96,.27,-.19,.65,0,.21).bezierCurveTo(.19,.65,.96,.27,0,-.35)
        const love=a.solid(new a.T.ExtrudeGeometry(heart,{depth:.09,bevelEnabled:false}),red,[x,2.17,0],2,'love')
        a.animate(2,t=>love.scale.setScalar(.87+.21*Math.sin(4*pi*t)))
      }
    }),
  ]],
  ['Unit 3',[
    talk('问有没有宠物','Do you have a pet?|先问左边的同学有没有宠物，和问喜好不同。',"No, I don't.|左边的同学摇头，表示没有。",'Yes, I have a cat.|换右边的同学回答。肯定回答之后还能具体说养了什么。',a=>{
      const [left]=paired(a)
      a.animate(1,t=>left.rotation.y=.72+.65*Math.sin(4*pi*t))
      pointTo(a,-2.86,-1.66,1,'no')
      a.move(a.size(pet(a,0,-1.11,2,true),.62),2,[1.41,-.98],.69)
    }),
    talk('动作口令 · 跑、跳、游','Run like a dog.|听第一个动作，像小狗那样向前跑。','Hop like a rabbit.|看兔子起落。这里的像放在动作和动物之间。','Swim like a fish.|小鱼游起来了。打乱顺序，再听动作找动物。',a=>{
      const dog=a.size(pet(a,-3.02,1.62,0,false),.5)
      a.animate(0,t=>dog.position.set(-3.02+6*t,1.62+.14*Math.abs(Math.sin(5*pi*t)),0))
      const rabbit=a.size(face(a,'rabbit',-3.02,.12,1),.48)
      a.animate(1,t=>rabbit.position.set(-3.02+4.47*t,.12+.61*Math.abs(Math.sin(3*pi*t)),0))
      a.move(a.size(fish(a,-3.02,-1.19,2),.53),2,[.14,-1.19],.22)
    }),
    talk('近看和远看 · 这是什么','What is this?|先指一指身边的动物，想一想怎样回答。','It is a fox.|看长脸和尖耳朵。回答时用一个代词指代眼前的动物。','What is that over there?|远处有一只大熊猫。换个指示词，问问同伴。',a=>{
      face(a,'fox',-1.96,-.08,0)
      a.ring(-1.96,.02,1.26,1.46,gold,1,'fox')
      a.move(a.size(face(a,'panda',3.55,.97,2),.59),2,[2.44,.97,-1.6])
    }),
    talk('项目 · 给动物图册分组','Which animals are pets here?|看看这四只动物。按故事里谁和我们住在一起来分组。','My cat and dog live with me.|小猫小狗跟人一起生活。把它们放在图册的左页。','The lion and tiger live in the wild.|把野外生活的两种动物放在右页。选一边做介绍。',a=>{
      for(const d of [-1,1])a.box(1.91*d,.23,-1,3.74,3.79,.23,d===1?0x326a50:0x25506b,0,'page')
      a.rod([0,-1.66,-.77],[0,2.13,-.77],.08,cream,0,'书脊')
      for(const [i,name] of ['cat','lion','dog','tiger'].entries()){
        const g=a.size(face(a,name,(i%2===0?-1:1)*.79,i<2?1.07:-.61,0),.6)
        a.move(g,i%2+1,[i%2?2.19:-2.19,g.position.y],i%2?-.26:.26)
      }
    }),
    talk('阅读 · 动物各有本领','We can swim fast.|蓝色的鲸向前游。先观察它是怎么移动的。','Other animals can swim too.|小鱼也游起来了。听听表示也的词放在哪里。','Listen to the whale sing.|波纹表示鲸发出的声音。比较两种动物，找出故事里最后提到的本领。',a=>{
      const w=whale(a,-2.68,.61)
      a.move(w,0,[1.23,.61],.61)
      a.move(a.size(fish(a,-3.14,-1.04,1),.57),1,[.57,-1.04],.28)
      for(const i of range(3)){
        const signal=a.solid(new a.T.TorusGeometry(.24+.18*i,.041,10,24,1.96),gold,[2.72,.74,.61],2,'鲸声示意')
        signal.rotation.z=-.98
        a.move(signal,2,[2.89+i*.24,.74])
      }
    }),
  ]],
]
