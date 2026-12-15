import type { Entry } from './books.ts'
import { type LessonScene,sky,green,red,gold,cream,navy,blue,wood,pi } from './stage.ts'
import { word } from './pepPeople.ts'
import { paired } from './englishThree.ts'

type Stage=Parameters<LessonScene>[0]
const skin=0xffc58e
export function portrait(a:Stage,x:number,y:number,s:number,longHair=false,large=false){
  const g=a.group(x,y,0,s,'face')
  const hair=a.group(0,0,0)
  hair.add(a.ball(0,.67,-.21,.73,wood))
  const fringe=a.ball(0,.83,.03,.39,wood);fringe.scale.x=2.09;hair.add(fringe)
  for(const d of [-1,1]){
    const lock=a.ball(d*.93,longHair?-.23:.53,-.26,.28,wood)
    lock.scale.y=longHair?4.61:1.34
    hair.add(lock)
  }
  const nose=a.ball(0,-.03,1.04,.13,0xf08966)
  const mouth=a.group(0,-.47,.92)
  for(const d of [-1,1])mouth.add(a.rod([0,0,0],[d*.24,.073,0],.048,0xa94b46))
  const eyes=[-1,1].map(d=>{
    const eye=a.group(d*.38,.21,.97)
    eye.add(a.ball(0,0,0,large?.194:.125,navy),a.ball(-.029,.052,large?.166:.104,.042,cream))
    return eye
  })
  const ears=[-1,1].map(d=>a.ball(d*1.03,0,0,.22,skin))
  g.add(a.ball(0,0,0,1.07,skin),hair,nose,mouth,...eyes,...ears)
  return {g,hair,nose,mouth,eyes,ears}
}
function locate(part:'face'|'hair'|'eye'|'ear'|'nose'|'mouth'):LessonScene{
  return a=>{
    const head=portrait(a,0,.14,0)
    const pair=part==='eye'||part==='ear'
    const target=part==='face'?head.g:part==='eye'?head.eyes[0]:part==='ear'?head.ears[0]:head[part]
    const r={face:1.67,hair:.78,eye:.31,ear:.39,nose:.27,mouth:.41}[part]
    const x=target.position.x,y=part==='hair'?.83:part==='face'?0:target.position.y
    a.animate(0,t=>{target.position.x=x+(1-t)*2.87;target.rotation.y=(1-t)*.69})
    a.move(a.ring(-3.23,.28,1.47,r,gold,1,part),1,[x,y+.14])
    if(pair)a.move(a.ring(x,y+.14,1.47,r,sky,2,part),2,[-x,y+.14],.43)
    else if(part==='mouth')a.animate(2,t=>head.mouth.scale.set(1+t*.45,1+1.38*t,1))
    else if(part==='nose')a.animate(2,t=>head.nose.scale.setScalar(1+.74*t))
    else if(part==='hair')a.animate(2,t=>head.hair.rotation.z=.34*Math.sin(4*pi*t))
    else a.animate(2,t=>head.g.rotation.y=.91*t)
  }
}
function compare(part:'long'|'short'|'big'|'small'):LessonScene{
  return a=>{
    const hair=part==='long'||part==='short'
    for(const [i,d] of [-1,1].entries()){
      const {g}=portrait(a,d*2.16,.07,i,hair&&d<0,!hair&&d>0)
      a.animate(i,t=>g.rotation.y=d*(1-t)*1.47)
    }
    if(hair){
      const x=part==='long'?-3.68:3.68
      const bottom=x<0?-1.51:.21
      a.path([[x-.26,1.08],[x,1.08],[x,bottom],[x-.26,bottom]],sky,2,.046,'hair')
    }else for(const d of [-1,1])a.ring((part==='big'?2.16:-2.16)+d*.38,.28,1.31,part==='big'?.31:.23,gold,2,part+' eyes')
  }
}
function height(a:Stage){
  for(const i of [0,1]){
    const k=i?1.54:1.03,x=i?1.87:-1.87
    a.actor(x,-1.73+1.17*k,sky,i,'friend',k)
    const y=-1.73+2.36*k
    a.rod([x,y,0],[0,y,0],.04,cream,i,'height')
  }
  a.rod([-3.88,-1.77,0],[3.88,-1.77,0],.05,wood,0,'floor')
  a.move(a.ring(0,.63,0,.21,gold,2,'taller'),2,[0,1.92])
}
function invite(a:Stage,yes:boolean){
  const [left,right]=paired(a)
  const ball=a.ball(-2.21,-.51,.61,.35,red,0,'ball')
  a.animate(0,t=>left.rotation.z=-.21*Math.sin(pi*t))
  a.animate(1,t=>right.rotation.z=.32*Math.sin(pi*t))
  if(yes)a.move(ball,2,[1.96,-.43],1.53)
  else{
    a.move(left,2,[-1.13,-.11]);a.move(right,2,[1.13,-.11])
    a.move(ball,2,[0,-1.32],1.01)
  }
}
function pronoun(person:'he'|'his'|'her'|'or'|'are'):LessonScene{
  return a=>{
    const boy=person==='he'||person==='his'
    const group=person==='or'||person==='are'
    for(const [i,d] of [-1,1].entries()){
      const actor=a.actor(d*1.89,-.23,i?green:blue,group?i:0,i?'May':'Sam',1.14)
      if(i)actor.add(a.ball(.34,.61,-.17,.26,wood))
      a.label(i?'May':'Sam',[d*1.89,1.62],i,.53)
      a.animate(0,t=>actor.rotation.y=d*.84*(1-t))
    }
    if(person==='or'){
      a.label('or',[0,.39],1,.58)
      a.move(a.ring(0,1.71,.77,.68,gold,2,'May'),2,[1.89,.48])
    }else if(person==='are'){
      a.path([[-2.67,-1.51],[-2.67,-1.78],[2.67,-1.78],[2.67,-1.51]],gold,2,.048,'they')
    }else{
      const x=boy?-1.89:1.89
      a.move(a.ring(0,.49,.76,.67,gold,1,person),1,[x,.49])
      if(person==='he')a.label('he',[x,-1.81],2,.54)
      else a.move(a.book(0,1.78,.89,boy?sky:red,2,'book'),2,[x,-.57])
    }
  }
}
export const friendsJT:Entry[]=[
  word('face','脸','看一张脸从侧面转到正面，听开头的气流声。','my face','金圈围住整张脸，先说是谁的。','This is my face.','换个角度看看脸。指着自己的脸，跟着说一句。',locate('face')),
  word('hair','头发','找一找头顶的棕色头发。听单词开头轻轻呼气。','his hair','金圈标出的部分是他的头发。','His hair is short.','头发摆动了。这里把头发作为整体，后面用单数形式。',locate('hair')),
  word('eye','眼睛','把眼睛放回眉毛下方，读音和我相同。','one eye','金圈里有一只眼睛。','I have two eyes.','蓝圈圈出另一只。注意单数和复数结尾的区别。',locate('eye')),
  word('ear','耳朵','耳朵在脸的哪一侧？看它移动的位置。','an ear','前面加一个合适的小词，说一只耳朵。','Touch your ears.','看到两个圈，用双手轻轻摸摸自己的耳朵。',locate('ear')),
  word('nose','鼻子','鼻子回到两眼之间的下方。听开头的鼻音。','his nose','金圈找到鼻子。介绍男孩的鼻子，先说他的。','He has a big nose.','看看鼻子变大了。把大的放在鼻子前面。',locate('nose')),
  word('mouth','嘴','找找鼻子下方的嘴，词尾舌尖轻放在上下牙齿之间送气。','a mouth','指着金圈，说一张嘴。','I can smile.','两边的嘴角向上弯。对朋友笑一笑。',locate('mouth')),
  word('long','长的','先看看左边的头发垂到哪里。','long hair','另一位同学出现了，对比两边的发梢。','She has long hair.','蓝线比出了长度。用她有开头，描述左边的头发。',compare('long')),
  word('short','短的或矮的','先记住左边同学的头发长度。','short hair','对照一下，右边的头发更短。','Her hair is short.','蓝线标出短头发。描述身高时，这个词还表示矮的。',compare('short')),
  word('big','大的','观察左边头像里眼睛的大小。','big eyes','再看右边的两只眼睛。大的放在眼睛前面。','She has big eyes.','哪两只眼睛被圈出来了？一边指一边说。',compare('big')),
  word('small','小的','先看看左边的眼睛，开头两个辅音相连。','small eyes','两张脸一样大，比较眼睛的大小。','He has small eyes.','看金圈所指。描述时读出眼睛的复数形式。',compare('small')),
  word('tall','高的','两人要站在同一个地面上比身高。','a tall boy','看看右边这位同学头顶的白线。','He is tall.','从低处的白线移到高处。描述身高，用他是开头。',height),
  word("let's",'我们一起吧','邀请对方做一件事，先说这个缩写。',"Let's play.",'朋友点头了。表示玩的动词直接跟在缩写后。','Let us play together.','两个人走到了一起。听开头两个词分开读的形式。',a=>invite(a,false)),
  word('OK','好或行','小朋友拿球来邀请你，可以用这个词接受。','OK, Sam!','右边的同学点头答应，后面还加上了名字。','OK, let us play!','球传过来了。答应以后说说接下来一起做什么。',a=>invite(a,true)),
  word('his','他的','先在同伴中找到男孩。这个词放在物品前说明主人是谁。','his book','金圈标出男孩，书会落在谁手里？','This is his book.','蓝色的书到了男孩手里。用整句话说这是他的书。',pronoun('his')),
  word('he','他','左边的男孩叫山姆。说过一次名字，下句能用谁来代替？','He is Sam.','金圈标出他。这个词可以直接指男孩。','He is my friend.','不重复男孩的名字，告诉大家他是我的朋友。',pronoun('he')),
  word('or','或者还是','提出选择问题时，可以用这个词来连接两个选项。','Sam or May?','听清有哪两个名字可以选。','Is it May?','金圈移到右边。试着用问句确认猜测。',pronoun('or')),
  word('her','她的','看右边的女孩。这个词可以说明什么东西属于她。','her book','金圈标出女孩。说她的书，先说主人。','This is her book.','红色的书到了女孩手里。用一句话介绍这是谁的书。',pronoun('her')),
  word('are','是的复数用法','先看一位同学，等一等，还有谁要出现？','They are here.','现在有两个人了。说他们在这里，听他们后面的词。','They are good friends.','横线连起两个好朋友。说他们是，后面的朋友也用复数。',pronoun('are')),
]
