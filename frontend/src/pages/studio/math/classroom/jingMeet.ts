import type { Entry } from './books.ts'
import { type Stage,adjust } from './mathLab.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { talk } from './pepStories.ts'
import { say } from './englishThree.ts'
import { sky,gold,red,green,cream,navy,wood,blue,pi,range } from './stage.ts'

function introduce(order:number,first:string,second:string,hint:string,clue:string){
  const given=second.split(' ')[0]
  return talk('听两人介绍 · 第'+order+'组', 'I am '+first+'.|'+hint,second+'.|'+clue,
    'Hi, '+given+'!|用对方的名字打招呼，按说话顺序把两人连起来。',a=>{
      const c=[sky,green,red,gold]
      for(const [i,d] of [-1,1].entries()){
        const name=i?second:first
        const child=pupil(a,2.47*d,c[(order-1+2*i)%4],.78)
        child.body.userData.note=(i?'第二位 · ':'第一位 · ')+name
        child.body.rotation.y=-d*.68
        a.label(name,[d*2.47,1.72],i,.54)
        a.animate(i,t=>child.limbs[i].upper.rotation.z=d*(.19+2.48*t))
        const mark=floorMark(a,2.47*d,-1.74,.76,i,name,i?gold:sky)
        a.animate(i,t=>mark.scale.x=t)
      }
      for(const i of range(order)){
        const bead=a.ball(.49*(i-(order-1)/2),.81,0,.17,cream,0,'第'+order+'组')
        a.move(bead,2,[bead.position.x,1.43],.24)
      }
      a.move(a.ball(-1.61,.18,.17,.176,gold,2,'转向同伴问好'),2,[1.61,.18,.17],.48)
      a.rod([-1.61,.13,0],[1.61,.13,0],.037,green,2,'听说顺序')
    })
}
function daylight(a:Stage,x:number,y:number,evening:boolean){
  if(evening){
    a.ball(x,y,0,.425,cream,0,'月亮')
    a.ball(x+.169,y+.106,.132,.388,navy,0,'夜色')
    for(const i of [-1,1])a.ball(x+i*.72,y+i*.24,0,.065,gold,0,'星光')
  }else{
    a.ball(x,y,0,.34,gold,0,'阳光')
    for(const i of range(8)){
      const dx=Math.cos(i*pi/4),dy=Math.sin(i*pi/4)
      a.rod([x+dx*.44,y+dy*.44,0],[x+dx*.61,y+dy*.61,0],.031,gold,0,'阳光')
    }
  }
}
function when(name:string,word:string,period:string,start:number):Entry{
  return adjust('什么时候问好 · '+name,['示例整点',start,start+2,start+1],
    ['Good·'+word+'!','Hello,·'+name+'!','Good·'+word+',·'+name+'!'],h=>({
      steps:['先听时段，这一声问候用在'+period+'。','再听对方叫谁，点一下这位同学。','例图设在'+h+'点，拖动钟面更换同一时段的整点。具体钟点是练习设定。'],
      demo:a=>{
        const clock=a.group(-2.01,.11,0,0,period+'示例 · '+h+'点')
        clock.add(a.drum(0,0,-.21,1.47,.16,navy),a.ring(0,0,0,1.47,cream))
        clock.children[0].rotation.x=pi/2
        for(const i of range(12)){
          const r=i*pi/6
          clock.add(a.ball(1.26*Math.sin(r),1.26*Math.cos(r),.08,i%3?.047:.081,cream))
        }
        clock.add(a.rod([0,0,.13],[0,1.13,.13],.045,sky))
        const hand=a.group(0,0,.21)
        hand.add(a.rod([0,0,0],[0,.81,0],.079,gold))
        clock.add(hand)
        a.animate(0,t=>hand.rotation.z=-(h-1+t)*pi/6)
        daylight(a,word==='morning'?-3.68:-.34,1.82,h>18)
        const kid=pupil(a,2.14,h>18?green:h>12?gold:sky,.85)
        kid.body.userData.note=name
        a.animate(1,t=>kid.limbs[1].upper.rotation.z=.19+2.57*t)
        a.label(name,[2.12,1.78],1,.62)
        a.label(h+':00',[-2.01,-1.69],2,.45)
        floorMark(a,2.14,-1.72,.83,2,name)
        say(a)
      },
    }))
}
function meet(a:Stage,arrive:boolean,evening:boolean){
  daylight(a,evening?2.98:-3.21,1.68,evening)
  const visitor=pupil(a,-3,green,.773)
  visitor.body.rotation.y=.82
  const host=pupil(a,1.89,blue,evening?.982:.796)
  host.body.rotation.y=-.82
  for(const d of [-1,1])a.box(d*1.71,-1.83,0,3.44,.13,2.11,wood,0,'地面')
  a.animate(0,t=>visitor.body.position.x=arrive?-3.21+1.73*t:-1.32)
  a.animate(1,t=>host.limbs[1].upper.rotation.z=.19+2.46*t)
  if(arrive)floorMark(a,-1.48,-1.73,.72,2,'走近问好')
  else{
    a.animate(2,t=>{visitor.body.rotation.y=.82-2.23*t;visitor.body.position.x=-1.32-2.08*t})
    for(const i of range(4))a.ball(-1.17-i*.61,-1.68,.49,.086,gold,2,'分别的方向')
  }
}
export const jingMeet:Entry[]=[
  introduce(1,'Zhao Xinxin','Lisa Miller','听第一位同学的全名，这里姓在前。','第二位同学的名在前，姓在后。'),
  introduce(2,'Wang Haoran','Andy Clark','记下第一位同学的姓和名。','听第二位的英文名，开头是元音。'),
  introduce(3,'Li Yaoyao','Sofia Smith','先自我介绍再提问。','这一位是在回答，留意姓和名的开头。'),
  introduce(4,'Su Jiaming','Harry White','第四组先报自己的姓名，再等同伴回应。','把听到的第二个人名和第一位分开。'),
  when('Sofia','afternoon','下午',13),
  when('Xinxin','evening','晚上',19),
  when('Haoran','morning','上午',7),
  talk('刚进教室怎么回应','Hello!|同伴在晨光里向你走来。','Good morning!|听对方说早上好。','Good morning to you!|用相同时段的问候回应。',a=>meet(a,true,false)),
  talk('分别时的简短说法','See you!|已经转身准备离开。','Bye!|先听这声很短的道别。','Bye for now!|一个词就能回应，也可以把告别说得长一点。',a=>meet(a,false,false)),
  talk('听到称呼后是谁在问姓名','Hello, Mr Li.|先看哪一位是被称呼的老师。',"What's your name?|老师在问姓名，话轮要交给同学。",'I am Wang Haoran.|回答用自己的名字，留意开口的人变了。',a=>{
    const adult=pupil(a,-2.16,blue,.99)
    const child=pupil(a,2.16,gold,.724)
    a.label('Mr Li',[-2.16,1.97],0,.49)
    a.animate(0,t=>adult.body.rotation.y=t*.78)
    a.move(a.ball(-1.59,.36,0,.13,gold,1,'轮到学生回答'),1,[1.46,.19],.64)
    a.animate(2,t=>child.limbs[0].upper.rotation.z=-.19-2.29*t)
    a.label('Wang Haoran',[2.16,1.39],2,.48)
  }),
  talk('道别时把两个音节说完整','Goodbye!|准备挥手道别。','Goodbye, friends!|听两个音节，后面还可以加上称呼。','See you tomorrow!|两个人越走越远，约好明天再见。',a=>{
    for(const d of [-1,1]){
      const kid=pupil(a,d*1.53,d<0?sky:red,.82)
      a.animate(0,t=>kid.body.rotation.y=-d*.62*t)
      a.animate(1,t=>kid.limbs[d<0?0:1].upper.rotation.z=d*(.19+2.45*t))
      a.animate(2,t=>kid.body.position.x=d*(1.53+1.44*t))
    }
  }),
  talk('晚上回家先说什么','Dad!|看月亮，已经是晚上了。','Good evening!|这是见面时的问候。','Good evening, Dad!|最后加称呼。刚见面时还没有准备睡觉。',a=>meet(a,true,true)),
  talk('关灯前的一句话','It is late.|月亮升起来，房间里还亮着灯。','Time for bed.|到了睡觉的时间。','Good night!|现在道晚安，和晚上见面时问好分开。',a=>{
    daylight(a,-2.68,1.54,true)
    a.box(-.61,-1.1,0,5,.58,2.3,wood,0,'床')
    a.box(-2.26,-.58,0,1.43,.51,1.65,cream,0,'枕头')
    a.move(a.box(.55,.94,0,2.71,.45,2.29,blue,1,'被子'),1,[.55,-.59])
    a.drum(2.81,-.57,0,.074,1.83,gold,0,'灯柱')
    a.solid(new a.T.CylinderGeometry(.386,.716,.683,16),cream,[2.81,.53,0],0,'灯罩')
    for(const i of range(7)){
      const light=a.ball(2.81+.838*Math.cos(i*pi/3.5),.53+.838*Math.sin(i*pi/3.5),.09,.093,gold,0,'灯光')
      a.animate(2,t=>light.scale.setScalar(1-t))
    }
  }),
]
