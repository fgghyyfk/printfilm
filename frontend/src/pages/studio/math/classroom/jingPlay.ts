import { tool } from './jingSchool.ts'
import type { Stage } from './mathLab.ts'
import type { Entry } from './books.ts'
import { gold,red,sky,green,cream,blue,wood,pi,range } from './stage.ts'
import { portrait } from './jingFace.ts'
import { model } from './jingListen.ts'
import { talk } from './pepStories.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { face } from './pepZoo.ts'

function present(a:Stage,open:boolean){
  const box=a.group(open?0:-2.91,-.677,.44,0,'生日礼盒')
  box.add(a.box(0,0,0,2.048,1.328,1.59,red),a.box(0,0,0,.263,1.36,1.61,gold))
  const lid=a.group(0,.749,0)
  box.add(lid)
  lid.add(a.box(0,0,0,2.19,.221,1.72,red),a.box(0,0,0,.275,.228,1.74,gold))
  for(const d of [-1,1]){
    const bow=a.ring(d*.313,.331,0,.356,gold,0,'',.079)
    bow.scale.y=.536;bow.rotation.z=.429*d
    lid.add(bow)
  }
  if(open){
    a.move(lid,1,[-2.68,-.511,.12],1.249)
    a.animate(1,t=>lid.rotation.z=.266*t)
    a.move(model(a,'doll',0,2),2,[.589,1.296,.37],.246)
  }else{
    const child=pupil(a,3.1,green,.908)
    a.animate(0,t=>child.body.rotation.y=-.919*t)
    a.move(box,1,[1.269,-.453,.529],.671)
    a.animate(1,t=>child.limbs[0].upper.rotation.x=-1.28*t)
    floorMark(a,3.1,-1.736,.83,2,'收礼人')
  }
}
function permission(a:Stage,word:string){
  const left=pupil(a,-2.671,sky,.941),right=pupil(a,2.671,gold,.93)
  left.body.rotation.y=.783
  right.body.rotation.y=-.783
  const item=model(a,word,-1.551,0)
  item.position.y=-.36
  a.size(item,.786)
  item.userData.note=word+' · 请求时仍在左边，获准后才传到右边'
  a.animate(0,t=>left.limbs[1].upper.rotation.x=-1.39*t)
  a.animate(1,t=>{
    right.limbs[0].upper.rotation.x=-1.387*t
    left.head.rotation.x=.469*Math.sin(pi*t)
  })
  a.move(item,2,[1.529,-.297,.671],word==='bike'?0:.611)
  if(word==='bike'){
    a.box(0,-.959,0,4.414,.098,1.264,wood,0,'车道')
    const wheels=item.children[0].children.slice(0,2)
    a.animate(2,t=>wheels.forEach(w=>w.rotation.z=-3.08*t/(.786*.65*.71)))
  }else if(word==='cat')a.animate(2,t=>item.rotation.z=.267*Math.sin(pi*3*t))
  else a.animate(2,t=>item.rotation.y=pi*.54*t)
  floorMark(a,2.67,-1.739,.722,2,'轮到右边')
}
function owned(a:Stage,first:boolean){
  const owner=first?'Yaoyao':'Lisa'
  const person=pupil(a,first?-3.418:3.418,first?sky:gold,.818)
  a.label(owner,[person.body.position.x,1.694],0,.511)
  const words=first?['doll','cat','dog']:['ball','bike','bus']
  for(const [i,name] of words.entries()){
    const x=(first?-1.586:1.586)+(first?1:-1)*2.364*i
    const obj=model(a,name,x,i)
    obj.position.set(x,1.231,0)
    obj.userData.note=owner+' · '+name
    a.size(obj,.727)
    a.move(obj,i,[x,-.246,.18],.235)
    a.label(name,[x,-1.536],i,.468)
    const shelf=a.box(x,-1.137,0,2.136,.127,1.69,first?sky:gold,i,owner)
    a.animate(i,t=>shelf.scale.x=t)
  }
}
function facePuzzle(a:Stage,first:boolean){
  const h=portrait(a,0,.14,0)
  const parts=first?[h.hair,h.mouth]:[h.nose,h.ears[1]]
  const labels=first?['hair','mouth']:['nose','ear']
  for(const [i,p] of parts.entries()){
    const start=p.position.clone()
    const x=i?3.07:-3.07
    a.label(labels[i],[x,-1.37],i,.5)
    const frame=a.ring(x,.134,0,1.184,i?sky:gold,0,labels[i])
    a.animate(i,t=>{
      p.position.set(x+(start.x-x)*t,p===h.hair?-.68*(1-t):start.y*t,start.z*t+.771*Math.sin(pi*t))
      p.scale.setScalar(p===h.hair?1:1+1.77*(1-t))
      frame.scale.setScalar(1-.379*t)
    })
  }
  a.animate(2,t=>h.g.rotation.y=(first?1:-1)*.69*t)
}
export const jingPlay:Entry[]=[
  talk('生日礼物要送给谁','Happy birthday!|听到生日祝福，看看哪位同学在等礼物。','This is for you.|礼盒移向收礼人，留意表示给谁的词。','Thank you!|谁收到礼物，谁来道谢。',a=>present(a,false)),
  talk('从礼物这个大类说到里面的东西','A gift.|盒子合着，先说这是礼物。','What is inside?|揭开盖子以后再猜。','It is a doll.|看清里面的玩偶以后再说它的具体名称。',a=>present(a,true)),
  talk('摸一摸猜一猜 · 要不要再猜','A kite?|先猜是风筝，等同伴回答。','No, try again.|否定第一种猜测，再看出现的几块彩片。','A jigsaw!|把彩片合上，原来是一幅拼图。',a=>{
    const kite=model(a,'kite',-2.415,0)
    a.animate(1,t=>kite.rotation.y=1.09*t)
    for(const d of [-1,1])a.rod([-2.949,.231+d*.51,.933],[-1.897,.231-d*.51,.933],.064,red,1,'第一种猜测不对')
    for(const i of range(4)){
      const d=i%2?1:-1,h=i<2?1:-1
      const tile=a.group(1.838+d*1.354,.294+h*1.345,0,1,'拼图')
      const part=a.solid(new a.T.TorusGeometry(.83,.121,10,24,pi/2),cream,[-.614*d,-.614*h,.19],0)
      part.rotation.z=[1,0,2,3][i]*pi/2
      tile.add(a.box(0,0,0,1.228,1.228,.29,[green,red,sky,gold][i]),part)
      a.move(tile,2,[1.838+d*.614,.294+h*.614])
    }
  }),
  talk('借玩具 · 从玩偶说到它','Here is my doll.|听清左边拿的是玩偶。','May I play with it?|右边问能不能玩。句尾的它指上句的玩偶。','Sure, take a turn.|得到同意再拿，看看玩偶转向谁。',a=>permission(a,'doll')),
  talk('借玩具 · 先夸小猫再提请求','My new toy cat.|先看左边介绍的新玩具。','How cute! Can I try?|先说可爱，再问能不能玩。','Here you go.|玩具猫到了右边，同伴可以道谢了。',a=>permission(a,'cat')),
  talk('借玩具 · 自行车什么时候能推过去','Look at my toy bike.|玩具自行车还在左边。','Can I play with it?|右边提出请求，先看同伴有没有点头。','Yes, go ahead.|听到同意再推车，轮子开始转动。',a=>permission(a,'bike')),
  talk('两组玩具 · 第一人称的三样','I am Yaoyao.|第一组是叙述者本人的。先放玩偶。','A toy cat too.|再放尖耳朵的猫。','And a toy dog.|最后是玩具狗。点一下核对三样玩具属于谁。',a=>owned(a,true)),
  talk('两组玩具 · 朋友的三样','Lisa has a ball.|换到朋友这一组，从球开始。','She has a toy bike.|第二样有两个轮子。','And a toy bus.|第三样是玩具公共汽车，注意名字换成了代词。',a=>owned(a,false)),
  talk('经常分享 · 动作重复几次','My ball.|球先在左边。','Your turn.|传给右边，两人轮流玩。','We often share.|多次来回表示经常，这里没有规定具体次数。',a=>{
    a.actor(-2.933,-.374,sky,0,'我')
    a.actor(2.933,-.374,green,0,'同伴')
    a.box(0,-1.544,0,8.237,.096,1.524,wood,0,'地面')
    const ball=a.ball(-2.23,-.931,.3,.532,red,0,'球')
    a.actions.push((s,t)=>{
      const u=s===0?0:s===1?t:1+4*t
      ball.position.set(-2.23*Math.cos(pi*u),-.931+1.624*Math.abs(Math.sin(pi*u)),.3)
    })
    floorMark(a,2.933,-1.422,.734,2,'轮流玩')
  }),
  talk('分享东西时先说明是什么','A book for us.|一本书可以怎样分享？','Shall we share it?|先问同伴，再把书放到中间。','We can read together.|翻开书，两个人可以同时阅读。',a=>{
    for(const d of [-1,1]){
      const kid=pupil(a,2.546*d,d<0?gold:green,.918)
      kid.body.rotation.y=-d*.826
      a.animate(2,t=>kid.head.rotation.x=.417*t)
    }
    const book=a.group(-1.449,-.17,.75,0,'书')
    const cover=a.group(0,0,0)
    cover.add(a.box(.614,0,0,1.211,1.64,.12,red),a.box(.61,0,-.07,1.119,1.492,.044,cream))
    book.add(cover,a.box(.614,0,-.13,1.211,1.64,.12,cream))
    for(const i of range(4))book.add(a.box(.609,.477-i*.285,-.054,.847,.041,.047,blue))
    a.move(book,1,[0,-.17,.75])
    a.animate(2,t=>cover.rotation.y=-pi*t)
  }),
  talk('分享任务 · 两人怎样分工','I can carry these.|右边有四件物品。','Can I help?|同伴提出帮忙，开始分工。','Two for each of us.|一人两件，分享也可以指共同承担。',a=>{
    for(const d of [-1,1])a.actor(d*2.751,-.262,d<0?sky:green,0,'同学')
    for(const i of range(4)){
      const item=tool(a,['eraser','pen','pencil','crayon'][i],1.837+.513*i,-1.346,0)
      a.size(item,.516)
      a.move(item,i<2?1:2,[i<2?-2.39+i*.657:1.654+.712*(i-2),-.34,.644],1.368)
    }
  }),
  talk('故事 · 现在没空怎么回应','Shall we play?|左边的同学想邀请别人一起玩。','Sorry, I am busy.|右边还在搭东西，忙指的是暂时没空。','Maybe later.|可以约个晚一点的时间。',a=>{
    a.actor(-2.643,-.172,sky,0,'发出邀请')
    a.actor(2.676,-.172,red,0,'正在忙')
    for(const i of range(3)){
      a.move(a.box(.765+.31*i,.773,.24,.783,.558,.762,[gold,green,sky][i],i,'积木'),i,[.759,.567*i-1.231,.24])
    }
    a.move(a.ball(-1.689,-.52,.245,.393,gold,1,'先收回球'),1,[-2.158,-.43,.527])
  }),
  talk('故事 · 空动物园添了谁','A big zoo.|先看围栏里面有没有动物。','No animals yet.|空着，先把大门打开。','Here is a panda.|朋友送来一只熊猫，动物园里从没有变成有一只。',a=>{
    for(const d of [-1,1]){
      a.box(2.71*d,-1.074,0,2.411,.154,.192,wood,0,'围栏')
      for(const i of range(5))a.box(d*(1.602+i*.543),-1.011,0,.129,1.442,.217,cream,0,'围栏')
      const gate=a.group(1.52*d,-.891,.123,0,'动物园门')
      gate.add(a.box(-d*.744,0,0,1.497,1.393,.183,green))
      a.animate(1,t=>gate.rotation.y=1.473*d*t)
    }
    a.move(face(a,'panda',0,1.634,2),2,[0,.044,.384])
  }),
  talk('拼脸时说他的 · 第一组','His hair.|先看同伴拿来的头发。','His mouth.|再找嘴巴，放到鼻子下方。','This is his face.|同一个词说明这两个部位属于他。',a=>facePuzzle(a,true)),
  talk('拼脸时说他的 · 第二组','His nose.|把鼻子放回中间。','His ear.|听到耳朵，找脸的侧面。','Look at him!|最后一句是在邀请大家看这个人。',a=>facePuzzle(a,false)),
  talk('从你的耳朵换成我的耳朵','Touch your ear.|发指令的人说你的，听的人要摸自己。','My ear.|先找到右边自己的耳朵。','Here is my ear.|轮到自己回答，就用表示我的词。',a=>{
    const kid=pupil(a,0,sky,1.102)
    a.animate(1,t=>{
      kid.limbs[1].upper.rotation.z=.19+1.958*t
      kid.limbs[1].fore.rotation.z=1.899*t
    })
    const rim=a.ring(2.763,1.106,1,.336,gold,2,'自己的耳朵')
    a.move(rim,2,[.631,1.363,1])
  }),
  talk('复习二 · 多辆车的主人','He has toy bikes.|看左边的多辆自行车，听名称末尾。','I have toy buses.|右边是我的公共汽车，留意复数多出的音节。','We share our toys.|各借给对方一辆。图中的辆数只是举例。',a=>{
    for(const d of [-1,1]){
      const kind=d<0?'bike':'bus'
      a.label(d<0?'he':'I',[2.211*d,2.106],0,.549)
      for(const i of [0,1]){
        const v=model(a,kind,d*2.211,d<0?0:1)
        a.size(v,.886)
        v.position.y=i===0?.952:-.961
        if(i)a.move(v,2,[-2.211*d,-.961,d*.511],d<0?1.177:0)
        a.animate(d<0?0:1,t=>v.rotation.y=(1-t)*.837)
      }
    }
  }),
]
