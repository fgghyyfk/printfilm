import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { trace } from './letterStrokes.ts'
import { portrait } from './jingFace.ts'
import { pupil } from './pepMotion.ts'
import { face } from './pepZoo.ts'
import { model } from './jingListen.ts'
import { picture } from './pepSoundPairs.ts'
import { object } from './pepListening.ts'
import { gold,green,blue,red,sky,cream,wood,pi,range } from './stage.ts'

function example(a:Stage,word:string){
  const x=2.17
  switch(word){
    case 'bye':case 'quiet':case 'yes':case 'listen':case 'sing':{
      const child=pupil(a,x,word==='quiet'?green:word==='sing'?red:sky,.842)
      child.body.userData.note=word
      a.actions.push((s,t)=>{
        const u=s===0?0:s===1?t:1
        child.pose()
        child.body.position.y=.081
        const arm=child.limbs[1]
        if(word==='bye')arm.upper.rotation.z=.19+u*2.41+.413*(s===2?Math.sin(4*pi*t):0)
        if(word==='yes')child.head.rotation.x=s===2?.517*Math.abs(Math.sin(2*pi*t)):0
        if(word==='listen'){
          arm.upper.rotation.z=.19+u*1.96
          arm.fore.rotation.z=u*1.62
          child.body.rotation.y=-u*.59
        }
        if(word==='quiet'){
          arm.upper.rotation.z=.19-.23*u
          arm.upper.rotation.x=-u*1.53
          arm.fore.rotation.x=-u*1.51
          arm.fore.rotation.z=-u*.87
          child.mouth.scale.y=.37-.29*u
        }
        if(word==='sing')child.mouth.scale.y=.32+(s===2?1.31*Math.abs(Math.sin(5*pi*t)):0)
      })
      if(word==='listen'||word==='sing'||word==='quiet'){
        const incoming=word==='listen'
        for(const i of range(3)){
          const arc=a.solid(new a.T.TorusGeometry(.31+i*.199,.036,8,28,1.59),gold,[3.25,1.25,.24],1,word)
          arc.rotation.z=incoming?pi-.796:-.796
          a.animate(2,t=>{
            arc.position.x=incoming?4.08-.72*t:3.08+.41*t
            arc.scale.setScalar(word==='quiet'?1-t:1)
          })
        }
      }
      break
    }
    case 'face':case 'nose':case 'hair':case 'mouth':{
      const h=portrait(a,x,.24,0,word==='hair')
      const y=word==='hair'?1.11:word==='mouth'?-.24:.21
      const r=word==='face'?1.425:word==='hair'?.842:word==='nose'?.319:.439
      const ring=a.ring(x,y,1.38,r,gold,1,word)
      a.animate(1,t=>ring.scale.setScalar(t))
      if(word==='mouth')a.animate(2,t=>h.mouth.scale.set(1+.427*t,1+1.67*Math.sin(pi*t),1))
      if(word==='hair')a.animate(2,t=>h.hair.rotation.z=.147*Math.sin(3*pi*t))
      if(word==='nose')a.move(a.ball(3.87,-.61,1.49,.117,cream,2,'指鼻尖'),2,[2.32,.21,1.36])
      if(word==='face')a.animate(2,t=>h.g.rotation.y=.76*Math.sin(pi*2*t))
      break
    }
    case 'jigsaw':
      for(const i of range(4)){
        const dx=i%2?1:-1,dy=i<2?1:-1
        const tile=a.group(x+1.35*dx,.26+1.31*dy,0,0,'第'+(i+1)+'片')
        tile.add(a.box(0,0,0,1.18,1.18,.27,[red,green,blue,sky][i]))
        const arc=a.solid(new a.T.TorusGeometry(.83,.083,8,22,pi/2),cream,[-dx*.59,-dy*.59,.16],0)
        arc.rotation.z=[1,0,2,3][i]*pi/2
        tile.add(arc)
        a.move(tile,1,[x+.59*dx,.26+.59*dy,.03])
      }
      a.ring(x,.26,.32,1.022,gold,2,'拼成圆环')
      break
    case 'open':case 'box':{
      const chest=picture(a,'box',x)
      a.size(chest,1.514)
      const lid=chest.children[1]
      a.animate(1,t=>{
        const angle=(word==='open'?t:1-t)*1.29
        lid.rotation.x=-angle
        lid.position.set(0,.55+.71*Math.sin(angle),-.71+.71*Math.cos(angle))
      })
      if(word==='open')a.move(a.ball(x,.65,.41,.392,gold,2,'拿出小球'),2,[3.86,1.28,.56],.83)
      else a.move(a.ring(x,1.61,1.1,.383,green,2,'盒扣'),2,[x,.018,1.15])
      break
    }
    case 'vegetables':
      a.drum(x,-.817,0,1.613,.183,cream,0,'菜盘').rotation.x=.18
      a.move(model(a,'potato',x-.69,0),1,[x-.69,-.217,.26],.41)
      a.move(model(a,'tomato',x+.69,1),2,[x+.69,-.195,.08],.54)
      break
    case 'zoo':
      for(const d of [-1,1]){
        const post=a.drum(x+1.53*d,.114,.16,.13,2.94,wood,0,'动物园大门')
        a.ball(post.position.x,1.58,.16,.19,gold,0,'门柱')
        const door=a.group(post.position.x,-.18,.36,0,'推开')
        for(const i of range(5))door.add(a.drum(-d*(.275*i+.241),0,0,.034,1.86,green))
        for(const h of [-.78,.78])door.add(a.box(-d*.753,h,0,1.48,.094,.12,green))
        a.animate(1,t=>door.rotation.y=d*1.48*t)
      }
      a.size(face(a,'panda',x,.107,2),1.064)
      break
    case 'water':case 'tea':{
      const drink=model(a,word,x,0)
      a.size(drink,1.112)
      a.animate(1,t=>drink.rotation.y=t*.41)
      if(word==='tea')for(const i of [-1,0,1])a.move(a.ball(x+i*.32,1.39,0,.083,cream,2,'热气'),2,[x+i*.38,1.94-.217*Math.abs(i),0])
      else for(const i of [0,1,2])a.move(a.ball(x+.28*i,2.11-.31*i,0,.114,sky,2,'水滴'),2,[x+.18*i,1.08,0])
      break
    }
    case 'pen':{
      const pen=model(a,word,1.07,0)
      a.move(pen,1,[3.57,.24,.18])
      const line=a.box(.78,-.918,0,2.51,.084,.097,blue,1,'墨迹')
      a.animate(1,t=>{line.scale.x=t;line.position.x=.78+1.25*t})
      a.ring(3.31,-.92,.51,.314,gold,2,'笔尖')
      break
    }
    case 'kite':{
      const kite=model(a,'kite',1.19,0)
      const tail=a.rod([1.19,-.94,.04],[2.82,.69,.04],.024,cream,1,'风筝线')
      a.animate(1,t=>{
        kite.position.set(1.19+1.63*t,-.15+1.09*t,0)
        const h=.79+1.09*t
        tail.scale.y=Math.hypot(1.63*t,h)/(Math.SQRT2*1.63)
        tail.position.set(1.19+.815*t,-.94+h/2,.04)
        tail.rotation.z=-Math.atan2(1.63*t,h)
      })
      a.animate(2,t=>kite.rotation.z=.42*Math.sin(2*pi*t))
      break
    }
    case 'up':{
      const arrow=picture(a,'up',x)
      a.move(arrow,1,[x,1.039])
      a.move(a.ball(3.46,-1.22,0,.318,red,2,'向上'),2,[3.46,1.64])
      break
    }
    case 'ink':{
      const ink=object(a,'ink',x)
      a.animate(1,t=>ink.children[3].position.y=.51-.39*t)
      for(const d of [-1,1])a.move(a.ball(x,.29,.08,.104,blue,2,'墨滴'),2,[x+d*.923,.31,.09],.68)
      break
    }
    case 'rice':{
      const bowl=model(a,word,x,0)
      a.size(bowl,1.55)
      a.animate(1,t=>bowl.rotation.x=.54*t)
      for(const i of range(5))a.move(a.ball(x+.23*(i-2),1.87,.12,.127,cream,2,'米粒'),2,[x+.23*(i-2),.924,.22])
      break
    }
    default:{
      const obj=word==='cat'?face(a,word,x,.23,0):picture(a,word,x)
      a.size(obj,1.18)
      a.animate(1,t=>obj.rotation.y=(word==='dog'?-.89:.73)*(1-t))
      if(word==='good')a.animate(2,t=>obj.position.y=.23+.51*Math.sin(pi*t))
      if(word==='dog'||word==='cat')a.animate(2,t=>obj.rotation.z=(word==='dog'?1:-1)*.23*Math.sin(2*pi*t))
      if(word==='egg')a.animate(2,t=>obj.rotation.z=.927*t)
      if(word==='apple')a.move(a.fruit(3.84,1.63,2),2,[3.74,-.72,.24])
    }
  }
}
function complete(word:string,other:string,meaning:string,tip:string,phrase:string,why:string):Entry{
  const at=word==='box'?2:0
  const letter=word[at],upper=letter.toUpperCase()
  return talk('听音补字母 · '+word,word+'|'+meaning+'。比较'+(at?'最后的音':'开头的音')+'，点选合适的字母。', 'Letter '+upper+'.|'+tip,phrase+'|'+why,a=>{
    example(a,word)
    for(const i of range(4))a.rod([-4.33,2.12-.716*i,-.19],[-.46,2.12-.716*i,-.19],.017,0x559890,0,'四线格')
    trace(a,upper,-3.32,.688,.716,0)
    trace(a,letter,-1.46,.688,.716,1)
    const correct=letter.charCodeAt(0)%2
    const letters=correct?[other[0],letter]:[letter,other[0]]
    for(const i of [0,1]){
      const x=-3.32+i*1.86,ok=i===correct
      const key=a.group(x,-.873,0,0,(ok?'补对了':'再读一遍')+' · '+letters[i]+' · '+tip)
      const disc=a.drum(0,0,0,.424,.18,i?sky:gold)
      disc.rotation.x=pi/2
      key.add(disc,a.ring(0,0,.13,.388,cream,0,'',.029))
      const letterSprite=a.label(letters[i],[x,-.873,.167],0,.689,'#102d3b')
      letterSprite.userData.note=key.userData.note
      if(ok){
        const dx=Math.min(.607,4.57/word.length)
        const px=(j:number)=>2.037+(j-(word.length-1)*.5)*dx
        const y=-1.596
        for(const [j,ch] of [...word].entries()){
          if(j===at)a.rod([px(j)-.19,y-.305,0],[px(j)+.19,y-.305,0],.032,gold,0,'缺字母')
          else a.label(ch,[px(j),y,.11],0,dx*1.22)
        }
        a.move(key,2,[px(at),y,.22],.38)
        a.move(letterSprite,2,[px(at),y,.41],.38)
        a.animate(2,t=>key.scale.setScalar(1-.39*t))
      }
    }
  })
}
export const jingComplete:Entry[]=[
  complete('apple','egg','苹果','开头张大嘴，听短元音。','Two apples.','小苹果落在旁边，听复数的结尾。'),
  complete('bye','pie','告别','挥手时先闭住嘴唇，起音时声带振动。','Bye for now!','注意末尾听到的双元音。'),
  complete('cat','hat','小猫','起音时抬起舌根，再放开气流。','A little cat.','尖耳朵和胡须能帮你认出它。'),
  complete('dog','log','小狗','起音时舌尖先抵住上齿龈。','My dog listens.','小狗歪过头，看长耳朵跟着动。'),
  complete('egg','arm','鸡蛋','开头是短元音，注意嘴张开的大小。','Roll the egg.','看鸡蛋滚动，再连读到结尾。'),
  complete('face','vase','脸','上齿轻触下唇，起音时送气，喉咙不振动。','Look at my face.','转动时看整张脸。'),
  complete('good','book','好','起音时舌根抬起，声带振动。','Good work!','竖起大拇指，表示赞许。'),
  complete('hair','air','头发','先轻轻哈气，再接后面的音。','My hair moves.','头发随着动作摆动。'),
  complete('ink','ant','墨水','开头的元音短而轻。','Blue ink.','看蓝色墨滴落进瓶口。'),
  complete('jigsaw','gift','拼图','起音先挡住气，再摩擦着放开。','Finish the jigsaw.','观察四个小块拼成的圆环。'),
  complete('kite','tie','风筝','舌根抬起，松开时有气流。','Fly a kite.','听尾音，再看飞起来的风筝。'),
  complete('listen','rice','倾听','舌尖碰上齿龈，气流从两侧出来。','Listen to me.','注意词中的字母组合，听到几个音节？'),
  complete('mouth','nose','嘴','起音时先闭合双唇，让声音从鼻子出来。','Open your mouth.','读到末尾，舌尖轻轻靠近上下齿之间。'),
  complete('nose','mouse','鼻子','嘴唇分开，舌尖抵住上齿龈，气从鼻子出来。','Touch your nose.','指向脸的中间，听末尾振动的声音。'),
  complete('open','up','打开','开头的元音有滑动，嘴唇逐渐收圆。','Open the box.','盒盖打开以后，小球就能拿出来。'),
  complete('pen','ten','钢笔','开头先把双唇合上，松开时轻轻送气。','A blue pen.','看笔尖画出的蓝色墨迹。'),
  complete('quiet','kite','安静','前两个字母一起看，放开舌根后迅速圆唇。','Keep quiet.','声波逐渐消失，记住安静的说法。'),
  complete('rice','lice','米饭','舌尖稍向后收，不碰上齿龈。','A bowl of rice.','看米粒落入碗里，按一碗来表示数量。'),
  complete('sing','zoo','唱歌','牙齿靠近送气，喉咙不振动。','I can sing.','末尾是鼻音，别再另加一声。'),
  complete('tea','key','茶','舌尖抵住上齿龈再松开，发音时送气。','Hot tea.','看杯口上升的热气，末尾的元音拉长。'),
  complete('up','open','向上','嘴唇自然放松，读短元音后合唇。','Look up.','跟着箭头找上升的小球。'),
  complete('vegetables','fish','蔬菜','起音时上齿轻触下唇，喉咙要振动。','Two vegetables.','看土豆和西红柿，留意复数结尾。'),
  complete('water','van','水','先把嘴唇收圆，紧接着放松。','A glass of water.','水滴落入杯里，听按杯说数量的方式。'),
  complete('box','bus','盒子','听到词尾先挡气再送气，两个辅音紧接在一起。','Close the box.','留意金圈标出的盒扣。'),
  complete('yes','jam','肯定','开头迅速滑向后面的短元音。','Yes, please.','点头表示肯定，末尾有轻轻的摩擦声。'),
  complete('zoo','sun','动物园','牙齿靠近，起音时让喉咙振动。','At the zoo.','大门打开，能看到大熊猫。'),
]
