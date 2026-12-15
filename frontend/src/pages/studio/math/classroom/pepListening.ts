import type { Entry } from './books.ts'
import { type LessonScene,sky,red,gold,cream,green,blue,wood,navy,violet,pi,range } from './stage.ts'
import { toyBear,flower,cup } from './englishThree.ts'
import { face } from './pepZoo.ts'
import { bird } from './recognitionPinyin.ts'

type Stage=Parameters<LessonScene>[0]
export function object(a:Stage,word:string,x:number){
  const g=a.group(x,.18,0)
  switch(word){
    case 'ant':
      for(const i of [-1,0,1]){
        g.add(a.ball(i*.58,0,0,i===1?.43:.33,wood))
        for(const d of [-1,1])g.add(a.rod([i*.36,0,0],[i*.69,-.68,d*.5],.053,wood))
      }
      for(const d of [-1,1])g.add(a.rod([-.63,.17,0],[-1.06,.76,d*.39],.035,gold))
      g.add(a.ball(-.71,.08,.28,.066,cream))
      break
    case 'bear':g.add(toyBear(a,0,0,0));break
    case 'car':g.add(a.cart(0,0,blue));break
    case 'duck':g.add(bird(a,0,0,gold,true));break
    case 'flower':g.add(flower(a,0,.57,0,red));break
    case 'grapes':
      for(const i of range(4))for(const j of range(4-i))g.add(a.ball(.45*(j-1.5+.5*i),.47-.43*i,0,.26,violet))
      g.add(a.rod([0,.57,0],[.22,1.08,0],.078,green))
      break
    case 'hat':
      g.add(a.drum(0,-.29,0,1.2,.14,blue),a.drum(0,.16,0,.76,.84,blue),a.drum(0,-.07,0,.78,.19,gold))
      g.rotation.x=.27;break
    case 'ink':
      g.add(a.drum(0,-.43,0,.73,.81,navy),a.drum(0,.02,0,.45,.24,blue),a.box(0,-.43,.73,.81,.34,.06,sky))
      g.add(a.ball(0,.51,0,.17,blue),a.rod([0,.91,0],[.6,1.52,0],.11,cream))
      break
    case 'jump':{
      const kid=a.actor(0,-.51,sky,0,'jump',.81);g.add(kid)
      a.actions.push((_,t)=>kid.position.y=-.51+1.04*Math.abs(Math.sin(2*pi*t)))
      g.add(a.box(0,-1.52,0,2.08,.12,.84,wood))
      break
    }
    case 'key':
      g.add(a.ring(-.61,.22,0,.44,gold,0,'',.13),a.rod([-.16,.22,0],[1.17,.22,0],.119,gold))
      for(const i of [0,1])g.add(a.box(.57+.41*i,.04,0,.18,.55,.23,gold))
      g.rotation.z=.36;break
    case 'nest':
      for(const i of range(3)){
        const hoop=a.ring(0,-.58+i*.21,0,.67+.21*i,wood,0,'',.153)
        hoop.rotation.x=pi/2
        g.add(hoop,a.ball((i-1)*.61,.11,0,.283,cream))
      }
      g.rotation.x=.35;break
    case 'octopus':
      g.add(a.ball(0,.54,0,.74,red))
      for(const d of [-1,1])g.add(a.ball(.26*d,.57,.69,.085,navy))
      for(const i of range(8)){
        const x=(i-3.5)*.32
        g.add(a.rod([x*.32,.15,0],[x,-.82,.24*Math.cos(i)],.122,red),a.ball(x,-.82,.24*Math.cos(i),.147,red))
      }
      break
    case 'queen':
      g.add(a.actor(0,-.28,red,0,'queen',.97),a.drum(0,.77,0,.48,.24,gold))
      for(const d of [-1,0,1])g.add(a.solid(new a.T.ConeGeometry(.18,.43,4),gold,[.31*d,1.04,0],0))
      break
    case 'sun':
      g.add(a.ball(0,0,0,.69,gold))
      for(const i of range(10)){
        const t=i*pi/5
        g.add(a.rod([.82*Math.cos(t),.82*Math.sin(t),0],[1.19*Math.cos(t),1.19*Math.sin(t),0],.06,gold))
      }
      break
    case 'tree':g.add(a.tree(0,-1.23));break
    case 'tiger': case 'elephant': case 'fox': case 'rabbit': case 'lion': case 'monkey': case 'panda':
      g.add(face(a,word,0,word==='rabbit'?-.33:0,0));break
    case 'umbrella':
      g.add(a.solid(new a.T.SphereGeometry(1.19,24,12,0,2*pi,0,pi/2),red,[0,.08,0],0),a.drum(0,-.45,0,.068,1.18,cream))
      g.add(a.solid(new a.T.TorusGeometry(.21,.07,10,18,pi),gold,[-.21,-1,0],0))
      g.children[2].rotation.z=pi;break
    case 'van':
      g.add(a.cart(0,-.29,green),a.box(-.29,.31,.28,1.24,1.09,.89,cream))
      break
    case 'water':
      g.add(cup(a,0,-.47,0,sky,'water'))
      for(const i of range(3))g.add(a.ball(.27*(i-1),.63+.36*(i%2),0,.13,sky))
      break
    case 'yo-yo':{
      const toy=a.drum(0,-.55,0,.59,.71,red);toy.rotation.x=pi/2
      g.add(toy,a.drum(0,.68,0,.037,1.36,cream),a.ring(0,-.55,.37,.32,gold))
      break
    }
    case 'zip':
      for(const d of [-1,1]){
        g.add(a.box(.48*d,0,0,.92,2.28,.22,blue))
        for(const i of range(8))g.add(a.box(.14*d,.94-.27*i,.14,.28,.098,.11,cream))
      }
      g.add(a.ring(0,.41,.28,.27,gold,0,'',.092));break
    case 'nose':{
      const head=a.ball(0,.12,0,1.09,0xffba88)
      g.add(head,a.ball(0,.08,1.04,.22,0xef8d6c),a.ring(0,.08,1.32,.36,gold))
      for(const d of [-1,1])g.add(a.ball(.41*d,.45,.91,.093,navy))
      break
    }
    case 'bus':
      g.add(a.box(0,.04,0,2.46,1.28,.84,gold))
      for(const d of [-1,1])g.add(a.ball(.77*d,-.64,.36,.29,navy))
      for(const i of [-1,0,1])g.add(a.box(.77*i,.29,.46,.63,.59,.08,sky))
      break
    default:throw Error('缺少听辨模型 '+word)
  }
  return g
}
// 每组仅在图上给出两个可选实物，点击后才在提示区显示判断和理由。
function listen(sample:string,left:string,right:string,answer:string,why:string,last=false):Entry{
  const at=last?'末尾':'开头'
  return ['听辨'+(last?'尾音':'首音')+' · '+sample,
    sample+' 听示范词的'+at+'。再听左右两项，点击声音相配的模型。',
    left+' 先听左边。把这个词和示范词轮流读，比较'+at+'。',
    right+' 再听右边。'+why+'点选答案，拖动模型能回到前一步。',a=>{
      a.label(sample,[0,2.29],0,.72,'#ffdd77')
      // 对比喉部振动、送气强弱和双唇开合，给同一对选项不同的发音线索。
      if(['fish','vet','map','new'].includes(sample)){
        const lip=a.ring(0,.34,0,.51,red,0,'双唇')
        const teeth=sample==='fish'||sample==='vet'
        if(teeth)a.box(0,.43,0,.69,.19,.23,cream,0,'上牙')
        a.actions.push((_,t)=>{
          lip.scale.y=sample==='map'?.08:teeth?.34:.61
          lip.position.y=.34+(sample==='vet'?.04*Math.sin(18*pi*t):0)
        })
        if(!teeth)for(const d of [-1,1])a.ball(.23*d,.96,0,.092,wood,0,'鼻腔出气')
      }
      if(sample==='girl'||sample==='kite'){
        for(const i of range(4)){
          const air=a.ball(-.54,-.44+.26*i,0,.081,sky,0,'送气')
          a.actions.push((_,t)=>air.position.x=-.54+(sample==='kite'?1.11:.39)*Math.sin(pi*t))
        }
      }
      for(const [i,name] of [left,right].entries()){
        const x=i?2.17:-2.17
        const target=object(a,name,x)
        target.userData.note=(name===answer?'答对了':'再听一次')+' · '+name+' · '+why
        a.animate(i+1,t=>{target.rotation.y=.64*Math.sin(pi*t);target.position.y=.18+.29*Math.sin(pi*t)})
        const pointer=a.ring(x,-1.58,.26,1.46,i?gold:sky,i+1,name)
        pointer.rotation.x=1.28
        a.actions.push((step,t)=>pointer.visible=step===i+1&&t<.96)
        a.label(name,[x,-2.29],i+1,.62).userData.note=target.userData.note
      }
    }]
}
export const listening:[string,Entry[]][]=[
  ['Unit 1',[
    listen('apple','ant','ink','ant','发开头的音时，张大嘴，嘴角向两边拉。'),
    listen('bed','duck','bear','bear','开头先闭住双唇，再放开。'),
    listen('cat','car','sun','car','开头用舌面后部挡气再放开。'),
    listen('dog','bear','duck','duck','嘴唇不用合拢，舌尖在上齿龈后放开。'),
  ]],
  ['Unit 2',[
    listen('end','elephant','ant','elephant','听短元音，开口比读蚂蚁的英文时小。'),
    listen('fish','fox','van','fox','上齿轻碰下唇，先送气，喉咙不振动。'),
    listen('girl','key','grapes','grapes','舌面后部先抬起，放开时不要用力送气。'),
    listen('hot','car','hat','hat','听开头像是轻轻哈气。'),
  ]],
  ['Unit 3',[
    listen('ill','ink','ant','ink','发开头的短元音时，下巴不必放得太低。'),
    listen('jet','tree','jump','jump','开头挡气再摩擦，喉咙有振动。'),
    listen('kite','key','grapes','key','舌面后部放开时有一股气流。'),
    listen('leg','rabbit','lion','lion','开头舌尖接触上齿龈，气从两侧走。'),
  ]],
  ['Unit 4',[
    listen('map','nest','monkey','monkey','开头发鼻音时，双唇合上。'),
    listen('new','nest','monkey','nest','开头发鼻音时，嘴唇分开，舌尖抵住上齿龈。'),
    listen('otter','ink','octopus','octopus','注意水獭的英文开头，发第一个元音时嘴张得比较大。'),
    listen('pen','panda','bear','panda','先闭住双唇，放开时明显送气。'),
  ]],
  ['Unit 5',[
    listen('quiet','queen','key','queen','听开头的两个辅音，舌面后部放开后迅速圆唇。'),
    listen('red','lion','rabbit','rabbit','发第一个音时，舌尖不要碰到上腭。'),
    listen('see','sun','zip','sun','开头有气流通过窄缝，声带不振动。'),
    listen('ten','duck','tiger','tiger','听舌尖从上齿龈放开时的送气声。'),
    listen('up','umbrella','ink','umbrella','嘴唇放松，听开头短促的元音。'),
  ]],
  ['Unit 6',[
    listen('vet','fox','van','van','上牙轻触下唇，发音时喉咙振动。'),
    listen('win','water','rabbit','water','开头先圆起双唇，然后迅速滑向元音。'),
    listen('yellow','jump','yo-yo','yo-yo','起音时舌面前部靠近硬腭，很快滑向元音。'),
    listen('zoo','zip','sun','zip','留意开头的摩擦声，喉咙也在振动。'),
    listen('box','bus','fox','fox','结尾先在口腔后部短暂挡气，再发出丝丝声。',true),
    listen('quiz','nose','bus','nose','末尾有摩擦声，声带振动。',true),
  ]],
]
