import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { object } from './pepListening.ts'
import { fish,pet,cup } from './englishThree.ts'
import { sky,green,gold,red,navy,cream,blue,wood,pi,range } from './stage.ts'

export function picture(a:Stage,name:string,x:number){
  const g=a.group(x,.23,0,0,name)
  switch(name){
    case 'dog':g.add(pet(a,0,0,0,false));break
    case 'bed':
      g.add(a.box(0,-.24,0,2.41,.4,1.46,cream),a.box(.41,.05,0,1.61,.27,1.48,blue),a.box(-.87,.11,0,.52,.27,1.13,gold),a.box(-1.21,.04,0,.14,1.24,1.56,wood))
      for(const d of [-1,1])for(const e of [-1,1])g.add(a.box(d*1.05,-.63,e*.56,.16,.41,.16,wood))
      g.rotation.x=.32
      break
    case 'can':
      g.add(a.drum(0,0,0,.59,1.66,red),a.drum(0,.84,0,.614,.07,cream),a.drum(0,-.86,0,.614,.07,cream),a.ball(0,0,.57,.31,gold))
      g.rotation.x=.31
      break
    case 'apple':{
      const apple=a.fruit(0,0)
      apple.scale.setScalar(1.85)
      g.add(apple)
      break
    }
    case 'house':
      g.add(a.box(0,-.25,0,1.66,1.27,1.33,cream),a.solid(new a.T.ConeGeometry(1.43,.94,4),red,[0,.85,0],0),a.box(-.34,-.4,.71,.55,.97,.12,wood),a.box(.41,-.14,.71,.49,.49,.16,sky))
      g.children[1].rotation.y=pi/4
      break
    case 'fish':g.add(fish(a,0,0,0));break
    case 'egg':{
      const egg=a.ball(0,0,0,.71,cream)
      egg.scale.y=1.38;g.add(egg)
      break
    }
    case 'good':{
      const palm=a.box(0,-.21,0,.97,1.03,.55,gold)
      g.add(palm,a.rod([-.32,0,0],[-.16,1.04,0],.191,gold),a.ball(-.16,1.04,0,.191,gold),a.box(-.14,-.91,0,.84,.39,.58,blue))
      for(const i of range(4))g.add(a.ball(.51,.18-i*.238,.13,.212,cream))
      break
    }
    case 'in':case 'on':{
      const inside=name==='in'
      const b=a.ball(0,1.16,0,.31,gold)
      g.add(a.box(0,-.76,0,1.69,.18,1.46,wood),b)
      for(const d of [-1,1])g.add(a.box(.79*d,-.22,0,.16,1.12,1.46,sky))
      if(inside)for(const i of range(4))g.add(a.box(-.64+i*.424,-.34,.72,.061,.91,.068,sky))
      else g.add(a.box(0,.33,0,1.71,.19,1.49,sky))
      a.move(b,0,[0,inside?-.32:.73,0])
      g.rotation.x=.22
      break
    }
    case 'leg':
      g.add(a.drum(0,.48,0,.286,1.18,blue),a.drum(0,-.44,0,.214,.85,0xffbc87),a.box(.16,-.91,0,.81,.32,.57,red))
      break
    case 'juice':
      g.add(cup(a,0,-.24,0,0xff962f,'juice'),a.rod([0,.16,.11],[.32,1.11,.11],.057,green))
      break
    case 'kid':case 'man':{
      const person=a.actor(0,-.15,name==='kid'?gold:blue,0,name)
      person.scale.setScalar(name==='kid'?.78:1.02)
      g.add(person)
      if(name==='man')g.add(a.box(0,.39,.36,.26,.074,.08,wood))
      break
    }
    case 'no':
      g.add(a.ring(0,0,0,.96,red,0,'',.122),a.rod([-.72,.72,0],[.72,-.72,0],.136,red))
      break
    case 'pan':
      g.add(a.drum(-.34,0,0,.77,.36,navy),a.drum(-.34,.19,0,.67,.053,cream),a.box(.62,0,0,1.31,.148,.269,wood))
      g.rotation.x=.59
      break
    case 'rat':
      g.add(a.ball(.32,0,0,.56,cream),a.ball(-.36,-.13,0,.62,wood),a.ball(.84,-.09,.2,.144,red),a.ball(.62,.16,.43,.081,navy))
      for(const d of [-1,1])g.add(a.ball(.11,.48,.27*d,.262,0xff93b8))
      g.add(a.rod([-.72,0,0],[-1.29,.39,0],.046,0xff93b8))
      break
    case 'tall':
      for(const d of [-1,1]){
        const tree=a.tree(d*.59,-1.21)
        tree.scale.setScalar(d<0?.95:.43)
        g.add(tree)
      }
      break
    case 'up':{
      const arrow=a.group(0,-.61,0)
      arrow.add(a.drum(0,0,0,.133,1.04,gold),a.solid(new a.T.ConeGeometry(.52,.63,5),gold,[0,.78,0],0))
      g.add(arrow);a.move(arrow,0,[0,.11,0]);break
    }
    case 'seal':
      g.add(a.ball(0,-.24,0,.76,0x829dbe),a.ball(0,.42,0,.62,0x829dbe),a.ball(0,.37,.59,.12,navy))
      for(const d of [-1,1]){
        g.add(a.ball(.27*d,.62,.52,.081,navy),a.rod([d*.48,-.31,0],[d*1.06,-.77,0],.167,0x829dbe))
        for(const i of [-1,1])g.add(a.rod([0,.28,.65],[d*.69,.28+i*.1,.62],.025,cream))
      }
      break
    case 'question':
      g.add(a.actor(-.43,-.29,sky,0,'提问',.88),a.rod([-.21,-.19,0],[.33,.73,.08],.099,sky),a.ball(.33,.73,.08,.126,cream),a.label('?',[.84,.87],0,.8))
      break
    case 'yum':
      g.add(a.drum(0,-.57,0,.93,.11,cream),a.drum(0,-.13,0,.74,.84,wood),a.drum(0,.29,0,.78,.18,cream))
      for(const i of range(3))g.add(a.ball((i-1)*.43,.54,0,.173,red))
      g.rotation.x=.23
      break
    case 'zebra':
      g.add(a.ball(0,.18,0,.79,cream),a.ball(0,-.41,.51,.57,navy))
      for(const d of [-1,1]){
        g.add(a.rod([d*.33,.68,0],[d*.63,1.13,0],.145,navy),a.ball(d*.34,.27,.689,.091,navy))
        for(const i of range(3))g.add(a.rod([d*(.67-.081*i),.24*i,.41],[d*.12,.24*i-.16,.78-.045*i],.05,navy))
      }
      break
    case 'wheel':
      g.add(a.ring(0,0,0,.92,navy,0,'',.13),a.ball(0,0,0,.172,gold))
      for(const i of range(8))g.add(a.rod([0,0,0],[.89*Math.cos(i*pi/4),.89*Math.sin(i*pi/4),0],.043,cream))
      break
    case 'vest':
      g.add(a.box(0,-.31,0,1.43,1.24,.46,blue),a.box(0,-.26,.24,.074,1.32,.061,cream))
      for(const d of [-1,1])g.add(a.box(d*.47,.54,0,.33,.94,.44,blue),a.box(d*.374,-.55,.23,.42,.27,.07,sky))
      break
    case 'box':
      g.add(a.box(0,-.14,0,1.64,1.28,1.32,wood),a.box(0,.55,0,1.74,.19,1.42,gold),a.box(0,0,.69,.28,.39,.11,cream))
      g.rotation.x=.27
      break
    case 'quiz':
      g.add(a.box(0,0,0,1.51,2.14,.19,cream),a.box(0,.97,.12,.78,.34,.13,wood))
      for(const i of range(3)){
        g.add(a.box(.13,.53-.55*i,.099,.84,.07,.07,navy),a.ball(-.48,.53-.55*i,.132,.097,i?green:red))
      }
      break
    default:g.add(object(a,name,0))
  }
  return g
}
function match(word:string,left:string,right:string,reason:string,last=false):Entry{
  const at=last?'尾音':'首音'
  // 词首 qu 作一组，词尾 x 要听完两个辅音。
  const key=(v:string)=>last?v==='fox'||v==='box'?'ks':v==='quiz'||v==='nose'?'z':'s':v.startsWith('qu')?'qu':v[0]
  const answer=key(left)===key(word)?left:right
  return ['找同音伙伴 · '+word,
    word+' 先听中间的示范词，记住它的'+at+'。点选两边与它'+at+'相同的物品。',
    left+' 蓝圈指向左边。把左边的词和示范词各读一次，比较'+at+'。',
    right+' 金圈指向右边。'+reason,a=>{
      const sample=picture(a,word,0)
      a.size(sample,.994)
      a.label(word,[0,1.97],0,.59)
      a.animate(0,t=>sample.rotation.y=.68*(1-t))
      for(const [i,name] of [left,right].entries()){
        const x=i?2.89:-2.89
        const choice=picture(a,name,x)
        a.size(choice,.807)
        const note=(name===answer?'答对了':'再听一次')+' · '+name+' · '+reason
        choice.userData.note=note
        const halo=a.ring(x,.23,.19,1.271,i?gold:sky,i+1,note,.033)
        a.animate(i+1,t=>{halo.scale.setScalar(.16+.84*t);choice.position.y=.23+.37*Math.sin(pi*t)})
        a.label(name,[x,-1.58],i+1,.461).userData.note=note
      }
      a.label(last?'听词尾':'听开头',[0,-1.79],0,.38,'#ffdf88')
    }]
}
export const pepSoundPairs:Entry[]=[
  match('dog','duck','bear','开口前舌尖轻碰上齿龈，狗和鸭子起音相同。'),
  match('can','sun','car','听罐子和小汽车的开头，舌头后部先挡住气流再放开。'),
  match('bed','bear','van','床和小熊的起音要先闭住两片嘴唇。'),
  match('ant','ink','apple','蚂蚁和苹果的第一个元音都要把嘴张得较大。'),
  match('hat','house','car','帽子和房子的词首像在轻轻哈气。'),
  match('fish','van','fox','鱼和狐狸起音时上齿轻触下唇，只送气。'),
  match('good','grapes','key','表示好和葡萄的开头都是舌根音，注意和钥匙的起音区分。'),
  match('elephant','ant','egg','大象和鸡蛋的开头都是短元音，和蚂蚁的开口度不同。'),
  match('in','ink','sun','听表示在里面的词，开头像墨水的第一个音。'),
  match('leg','rabbit','lion','腿和狮子的开头，舌尖要轻碰上齿龈。'),
  match('jump','juice','tree','跳跃和果汁的起音先挡住气流，随后有摩擦声。'),
  match('kid','grapes','key','小朋友和钥匙的开头，听舌根放开的一股气。'),
  match('on','octopus','ink','在上面和章鱼的第一个音相同，仔细听开头的短元音。'),
  match('man','nest','monkey','男人和猴子的起音都要合上双唇，让气从鼻子出来。'),
  match('no','nest','monkey','说不时的第一个音跟鸟窝一样，嘴唇打开，舌尖抵住上齿龈。'),
  match('pan','bear','panda','平底锅和熊猫起音时先闭唇，放开时送气。'),
  match('rat','rabbit','lion','老鼠和兔子起音相同，和狮子的开头对比听。'),
  match('tall','duck','tiger','表示高和老虎，起音时舌尖放开，有一股气。'),
  match('up','umbrella','ink','表示向上和雨伞的开头都是短元音，嘴唇自然放松。'),
  match('sun','zip','seal','太阳和海豹都有一段轻轻的摩擦声，喉咙不振动。'),
  match('question','queen','key','问题和王后的起音里，舌根放开后紧接着圆唇。仔细听两个音。'),
  match('yum','jump','yo-yo','表示好吃的感叹词，和悠悠球开头一样，迅速滑向后面的元音。'),
  match('zebra','zip','sun','斑马和拉链的第一个音都有摩擦声，喉咙也振动。'),
  match('water','rabbit','wheel','水和轮子的开头都先圆唇，然后迅速松开。'),
  match('vest','van','fox','背心和面包车的开头，上齿轻触下唇，喉咙有振动。'),
  match('fox','bus','box','狐狸和箱子都以两个辅音连在一起收尾。先挡气，再发出丝丝声。',true),
  match('quiz','nose','bus','小测验和鼻子结尾都有摩擦声，喉咙振动。',true),
]
