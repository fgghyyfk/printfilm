import type { Entry } from './books.ts'
import { type Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { sky,green,gold,red,cream,pi } from './stage.ts'

function wave(a:Stage,bye:boolean){
  const child=pupil(a,bye?1.2:-1.2,bye?green:sky)
  const d=bye?-1:1,arm=child.limbs[bye?0:1]
  const friend=a.actor(d*2.51,-.51,gold,0,'回应的人',1.04)
  const halo=floorMark(a,d*2.51,-1.73,.88,2,'轮到同伴回应',green)
  a.actions.push((s,t)=>{
    const up=s===0?t:1,beat=s===1?Math.sin(4*pi*t):0
    child.pose()
    arm.upper.rotation.z=d*(.19+up*(bye?2.22+.41*beat:1.14))
    arm.fore.rotation.z=d*up*(bye?.31:1.57)
    arm.hand.rotation.z=bye?0:.74*beat
    child.head.rotation.y=d*.44*up
    friend.rotation.y=-d*(s<2?.18:.18+.66*t)
    halo.scale.setScalar(.7+.3*t)
    if(s===2)child.body.position.x=d*(-1.2+(bye?-.88:.88)*t)
    else child.body.position.x=-d*1.2
  })
  const x=d*(bye?-.51:-.06),y=bye?1.48:1.05
  for(const i of [0,1]){
    const arc=a.solid(new a.T.TorusGeometry(.42+i*.19,.032,8,25,1.09),gold,[x,y,.3],1,bye?'整条手臂在动':'留意手腕')
    arc.rotation.z=bye?2.38:.07
  }
}
function point(a:Stage,ear:boolean){
  const child=pupil(a,0,ear?green:sky,1.08)
  const d=ear?-1:1,limb=child.limbs[ear?0:1]
  const x=ear?-.61:0,y=ear?1.28:1.11
  const mark=a.ring(x,y,.87,ear?.234:.259,gold,1,ear?'ear · 耳朵':'mouth · 嘴')
  const down=new a.T.Vector3(0,-1,0)
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1,v=s===2?t:0
    child.pose()
    const elbow=ear?new a.T.Vector3(-.51,-.12,.22):new a.T.Vector3(.32,-.12,.46)
    const wrist=ear?new a.T.Vector3(.24,.47,-.12):new a.T.Vector3(-.46,.23,.175)
    limb.upper.quaternion.slerp(new a.T.Quaternion().setFromUnitVectors(down,elbow.normalize()),u)
    const relative=limb.upper.quaternion.clone().invert().multiply(new a.T.Quaternion().setFromUnitVectors(down,wrist.normalize()))
    limb.fore.quaternion.slerp(relative,u)
    mark.position.set(x+d*1.94*(1-u),y,.87)
    child.head.rotation.z=ear?.12*v:0
    child.mouth.scale.x=1.39+(ear?0:v*.86)
  })
  if(ear){
    for(const i of [0,1,2]){
      const arc=a.solid(new a.T.TorusGeometry(.44+i*.25,.035,8,28,1.38),cream,[-2.93,1.19,.16],2,'声音传向耳朵')
      arc.rotation.z=-.69
      a.move(arc,2,[-2.11,1.19,.16])
    }
  }else{
    for(const d of [-1,1])a.move(a.ball(0,1.11,.7,.069,red,2,'嘴角向上'),2,[d*.33,1.21,.65])
  }
}
export const pepGreetings:Entry[]=[
  talk('抬手问好时哪里在动','A hand.|先看蓝衣同学举起的一只手。','Wave to me.|留意手腕左右摆，手臂没有跟着大幅摆动。','Hi there!|同伴转向你了，也可以挥手回应。',a=>wave(a,false)),
  talk('和同伴说话时看哪里','Two eyes.|找出两只眼睛，听一听末尾的声音。','Look at me.|两人把脸转向对方，让目光相遇。','Nice to meet you.|看到同伴的回应，再笑着点个头。',a=>{
    const pair=[pupil(a,-1.94,sky),pupil(a,1.94,gold)]
    for(const [i,kid] of pair.entries()){
      const d=i?-1:1
      a.animate(1,t=>{kid.body.rotation.y=d*t*pi/2})
      a.animate(2,t=>{kid.head.rotation.x=.44*Math.sin(pi*t)})
      floorMark(a,-1.94*d,-1.76,.75,2,'回应问候',i?green:sky)
    }
    for(const i of [-1,1]){
      const dot=a.ball(-1.39,1.13,i*.22,.072,cream,1,'目光的方向')
      a.move(dot,1,[1.39,1.13,i*.22])
    }
  }),
  talk('听到耳朵的英语就指一指','My ear.|耳朵在脸的侧面，先找到它。','Show me your ear.|抬手指向一只耳朵，听清部位再做动作。','Listen closely.|声音从左边传来，侧耳听一听。',a=>point(a,true)),
  talk('听口令找嘴巴和做表情','My mouth.|眼睛下方可以说话的部位是嘴。','Show me your mouth.|听到嘴的英文时，把手指向自己的嘴。','Smile at me.|嘴角向上，给同伴一个微笑。',a=>point(a,false)),
  talk('和远处同伴挥臂告别','One arm.|这次看看从肩膀到手腕的整条手臂。','Wave goodbye with your arm.|手臂举高，从肩部开始摆，动作更大。','See you soon!|边挥手边走远，这个时候是在告别。',a=>wave(a,true)),
  talk('连续听三条交友指令','Say hi.|走到朋友面前，先抬起手问好。','Listen to your friend.|放下手，转向同伴，听他说话。','Smile and wave.|最后再微笑挥手，把两个动作连起来。',a=>{
    const kid=pupil(a,-2.89),peer=pupil(a,2.02,green)
    const speaker=floorMark(a,-1.63,-1.76,.82,0,'轮到谁说话')
    a.actions.push((s,t)=>{
      const v=s===0?t:s===1?1-t:t
      kid.pose()
      kid.body.position.x=-2.89+1.26*(s===0?t:1)
      kid.body.rotation.y=s===0?.43:s===1?.43+.51*t:.94-.51*t
      peer.body.rotation.y=-.93
      kid.limbs[1].upper.rotation.z=.19+v*1.67
      kid.limbs[1].fore.rotation.z=v*1.28
      kid.limbs[1].hand.rotation.z=s===2?.66*Math.sin(4*pi*t):0
      kid.mouth.scale.x=s===2?1.39+t:1.39
      speaker.position.x=s===0?-1.63:s===1?-1.63+3.65*t:2.02-3.65*t
    })
    a.move(a.ball(2.02,1.48,.19,.113,gold,1,'听同伴说话'),1,[.53,1.47,.19],.41)
    floorMark(a,2.02,-1.76,.77,2,'同伴也可以挥手',green)
  })
]
