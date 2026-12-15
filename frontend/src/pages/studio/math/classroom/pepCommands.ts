import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { fish } from './englishThree.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { sky,green,gold,red,cream,navy,wood,pi,range } from './stage.ts'

function race(a:Stage,hop:boolean){
  const c=hop?cream:wood
  const body=a.group(-2.84,-.54,0,0,hop?'rabbit · 兔子':'dog · 小狗')
  const head=face(a,hop?'rabbit':'dog',.65,.47,0)
  head.scale.setScalar(.72)
  head.rotation.y=.83
  const belly=a.ball(-.06,0,0,.56,c)
  belly.scale.x=1.47
  body.add(belly,head)
  if(hop)body.add(a.ball(-.86,.12,0,.23,cream))
  else body.add(a.rod([-.69,.21,0],[-1.31,.85,0],.089,c))
  a.box(0,-1.64,0,8.64,.104,1.53,green,0,'ground')
  const legs:{leg:ReturnType<Stage['group']>,d:number,z:number}[]=[]
  for(const d of [-1,1])for(const z of [-1,1]){
    const leg=a.group(d*.45,-.21,z*.31)
    leg.add(a.drum(0,-.31,0,hop&&d<0?.195:.108,.627,c),a.box(.073,-.73,0,hop?.48:.31,.18,.205,c))
    body.add(leg)
    legs.push({leg,d,z})
  }
  for(const i of [0,1,2])floorMark(a,2.84*(i-1),-1.567,.55,i,'经过的位置',gold)
  a.actions.push((s,t)=>{
    const f=s===0?0:s===1?t:1,u=(f*(hop?2:4))%1
    const h=4*u*(1-u)
    body.position.set(-2.84+5.68*f,-.54+h*(hop?1.129:.147),0)
    for(const {leg,d,z} of legs)leg.rotation.x=hop?-.63*h*d:.71*Math.sin(2*pi*u)*d*z
    head.rotation.y=.83-(s===2?.79*t:0)
  })
}
function respond(a:Stage,action:'sit'|'turn'|'touch'|'jump'){
  const colours={sit:[0x242934],turn:[cream],touch:[0xff8aaf,red],jump:[0xff8832,red]}[action]
  const child=pupil(a,0,colours[0],.89)
  colours.forEach((c,i)=>{
    const ball=a.ball(i?3.03:-3.03,1.06,.17,.58,c,0,'听到的颜色')
    a.ring(ball.position.x,1.06,0,.67,cream,0,'颜色信号',.029)
    a.animate(0,t=>ball.position.y=1.06+.42*Math.sin(pi*t))
  })
  a.box(0,-1.87,0,6.07,.124,2.63,wood,0,'地面')
  const ring=floorMark(a,0,-1.754,.81,2,'回到地面',green)
  if(action==='sit'){
    a.box(-.34,-1.32,-.36,1.04,.13,.94,gold,0,'座面')
    for(const d of [-1,1])for(const e of [-1,1])a.box(-.34+d*.43,-1.579,-.36+e*.39,.094,.398,.094,navy,0,'椅腿')
  }
  if(action==='turn')for(const d of [-1,1])a.rod([1.5*d,-.47,0],[1.95*d,.35,0],.046,sky,1,'旋转方向')
  if(action==='touch')a.ball(1.07,-1.74,1.24,.092,red,1,'手指要碰到地面')
  if(action==='jump')a.rod([-1.48,-1.66,0],[-1.48,-.84,0],.048,green,1,'跳起高度')
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1
    child.body.position.x=0
    child.body.rotation.y=action==='turn'?u*2*pi:action==='touch'?.74:.61
    child.pose()
    if(action==='sit'){
      const hip=u*pi/2
      child.pose(0,.19*Math.sin(pi*u))
      child.body.position.y=-.602-.514*(1-Math.cos(hip))
      child.body.position.z=-.514*Math.sin(hip)*Math.cos(.61)
      child.body.position.x=-.514*Math.sin(hip)*Math.sin(.61)
      for(const l of child.limbs){
        l.thigh.rotation.x=-hip
        l.shin.rotation.x=hip
        l.upper.rotation.x=-u
      }
    }else if(action==='touch'){
      child.pose(.86*u,1.25*u)
      for(const l of child.limbs){
        l.upper.rotation.x=-1.25*u
        l.fore.rotation.x=-.08
      }
    }else if(action==='jump'){
      const v=s<1?0:s===1?u*.5:.5+t*.5
      const f=Math.max(0,Math.min(1,(v-.16)/.68))
      child.pose(.68*Math.sin(pi*Math.min(1,v/.16))+.63*Math.sin(pi*Math.max(0,(v-.84)/.16)),0,3.52*f*(1-f))
      for(const l of child.limbs)l.upper.rotation.z=l.d*(.23+1.36*Math.sin(pi*v))
    }
    ring.scale.setScalar(.86+.23*Math.sin(pi*t))
  })
}
export const pepCommands:Entry[]=[
  talk('听动作找小狗','A dog.|长耳朵的小狗在起点。','Dogs run.|看四条腿交替迈开，听表示跑的词。','Run like a dog.|最后把跑和模仿的动物连起来。',a=>race(a,false)),
  talk('小猫听到哪个词就睡着','A cat.|尖耳朵、长胡须，是小猫。','Cats sleep.|小猫把头靠到垫子上，准备睡觉。','Sleep like a cat.|轻轻闭眼，跟着小猫做睡觉的动作。',a=>{
    const cat=face(a,'cat',0,.88,0)
    a.box(0,-1.31,0,4.37,.48,2.29,sky,0,'垫子')
    const back=a.ball(-.49,-.46,0,.74,gold,0,'蜷起身子')
    back.userData.scale.x=1.64
    a.move(cat,1,[.77,-.22,.57])
    a.animate(1,t=>{cat.rotation.z=-.34*t})
    for(const d of [-1,1]){
      const lid=a.ball(d*.28,.16,.81,.125,gold)
      cat.add(lid)
      a.animate(2,t=>lid.scale.y=t)
      a.move(a.ball(1.53,.84,0,.104,cream,2,'呼吸'),2,[2.08,1.72+.24*d,.08])
    }
  }),
  talk('小鸟唱歌时听哪个动作词','A little bird.|看看枝头的小鸟和鸟喙。','Birds sing.|鸟喙开合时，声音向外传。','Sing like a bird.|先听唱歌的动作词，再听模仿谁。',a=>{
    a.rod([-3,-1.11,0],[1.2,-.97,.2],.111,wood,0,'树枝')
    a.ball(-1,-.25,0,.75,sky,0,'bird')
    a.ball(-.59,.56,0,.563,sky,0,'鸟头')
    a.ball(-.39,.65,.485,.098,navy,0,'眼睛')
    for(const d of [-1,1]){
      const beak=a.group(-.14,.46,0,0,'鸟喙')
      beak.add(a.box(.243,.056*d,0,.48,.101,.25,gold))
      a.animate(1,t=>beak.rotation.z=d*.39*Math.abs(Math.sin(4*pi*t)))
    }
    for(const i of range(4)){
      const arc=a.solid(new a.T.TorusGeometry(.52+.27*i,.04,8,24,1.6),i%2?cream:gold,[.27,.46,0],1,'声音')
      arc.rotation.z=-.8
      a.move(arc,2,[1.95,.46,0])
    }
  }),
  talk('看兔子用后腿起跳','A rabbit.|先从长耳朵认出小兔。','Rabbits hop.|看后腿蹬地，身体离开地面再落下。','Hop like a rabbit.|两次小跳，和小狗连续跑的动作比一比。',a=>race(a,true)),
  talk('小鱼靠什么动作前进','A fish.|找找鱼头和尾巴。','Fish swim.|尾巴从一侧摆到另一侧，小鱼向前游。','Swim like a fish.|小鱼到了水草旁，试着用两手模仿游动。',a=>{
    const f=fish(a,-2.41,.32,0)
    const tail=f.children[1]
    a.move(f,1,[2.08,.32,0],.47)
    a.animate(1,t=>tail.rotation.y=.83*Math.sin(8*pi*t))
    for(const i of range(4)){
      a.rod([2.78+i*.31,-1.71,0],[2.59+i*.31,-.69-.24*(i%2),0],.071,green,1,'水草')
      a.move(a.ball(2.72,.38,.1,.063+i*.028,sky,2,'气泡'),2,[2.97+.24*i,1.02+.33*i,.14])
    }
  }),
  talk('听到黑色就坐下','Black.|找到黑色信号和椅子。','Sit down.|从站立到坐下，注意听动作的后半句。','Stay seated.|现在坐好了。听到黑色时做哪个动作？',a=>respond(a,'sit')),
  talk('白色信号和转身','White.|衣服和旁边的圆球都是白色。','Turn around.|双脚站在中央，身体转一圈。','Face me again.|又回到面对面，和坐下的指令分开记。',a=>respond(a,'turn')),
  talk('听两个颜色词再碰地面','Pink and red.|先分清粉色和红色。','Touch the ground.|屈膝弯腰，留意手指靠近地面的位置。','Hands down.|这组颜色对应向下触地，和向上跳分开。',a=>respond(a,'touch')),
  talk('橙色和红色对应哪个动作','Orange and red.|两个信号中，第一个换成了橙色。','Jump up.|先屈膝，再向上跳。','Come back down.|落地时双膝弯曲，然后重新站好。',a=>respond(a,'jump')),
]
