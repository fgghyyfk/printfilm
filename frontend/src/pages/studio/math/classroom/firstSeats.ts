import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {gold,green,red,sky,navy,cream,wood,range,pi} from './stage.ts'

const directions=['前','后','左','右']
function classroom(k:number):Entry{
  const objects=['黑板','最后一排课桌','窗户','教室门']
  const direction=directions[k],target=objects[k]
  return adjust('站在教室中间 · '+target+'在我哪边',['1前 2后 3左 4右',1,4,k+1],['先定朝向','选择方向','再看实物'],n=>({
    steps:['我站在教室中央，脸朝黑板。找找'+target+'。','我选的是'+directions[n-1]+'面，跟着金色小球看。',(n===k+1?'选对了，':'再看绿色线，')+target+'在我的'+direction+'面。'],demo:a=>{
      const room=a.group(0,.534,0,0,'面对黑板')
      room.add(a.box(0,-.655,0,7.918,.125,5.136,navy))
      const me=a.actor(0,.118,red,0,'站在教室中央的我',.59)
      me.rotation.y=pi;room.add(me)
      room.add(a.box(0,.244,-2.483,4.466,1.623,.132,green,0,'黑板'))
      for(const d of [-1,0,1]){
        const desk=a.group(2.041*d,-.517,1.889,0,'最后一排课桌')
        desk.add(a.box(0,.299,0,1.656,.142,.91,wood))
        for(const dir of [-1,1])desk.add(a.drum(dir*.663,.081,0,.079,.458,cream))
        room.add(desk)
      }
      const windowFrame=a.group(-3.476,.474,0,0,'左边的窗户')
      windowFrame.add(a.box(0,0,0,.126,1.816,2.214,sky),a.box(.076,0,0,.07,1.829,.096,cream),a.box(.076,0,0,.07,.118,2.236,cream))
      windowFrame.rotation.y=.516
      const door=a.group(3.447,.455,0,0,'右边的门')
      door.add(a.box(0,.019,0,.158,2.198,1.333,wood),a.ball(-.126,.031,.368,.109,gold))
      door.rotation.y=-.62
      room.add(windowFrame,door)
      const ends=[[0,-2.091],[0,1.953],[-3.168,0],[3.168,0]]
      const [x,z]=ends[n-1]
      const ball=a.ball(0,.917,0,.192,gold,1,'我选的'+directions[n-1]+'面')
      room.add(ball)
      a.animate(0,t=>room.rotation.x=.391+.474*t)
      a.animate(1,t=>{ball.visible=t>0;ball.position.set(x*t,.897+.235*Math.sin(t*pi),z*t)})
      const [u,v]=ends[k]
      const path=a.rod([0,.604,0],[u,.604,v],.056,green,2,target)
      room.add(path)
      a.animate(2,t=>{path.visible=t>0;path.scale.y=t;path.position.set(u*t/2,.604,v*t/2)})
      const halo=a.ring(u,.728,v,.451,green,2,'正确方向',.043)
      halo.rotation.x=pi/2;room.add(halo)
      a.animate(2,t=>halo.visible=t>.866)
      result(a,target+'在我的'+direction+'面')
    }
  }))
}
function seats(front:boolean):Entry{
  const want=front?2:3,word=front?'前面':'左边'
  return adjust('四人座位 · 蓝衣同学的'+word,['选择座号',1,4,want],['找自己','看同排同列','核对座号'],n=>({
    steps:['四人都朝着黑板坐，蓝衣同学在右后方。','找他的'+word+'，你选了'+n+'号。',(n===want?'选对了，':'再看座位，')+(front?'同一列，前排靠右的是二号。':'同一排，左边挨着他的是三号。')],demo:a=>{
      a.box(0,2.492,-.561,6.688,.345,.155,green,0,'黑板')
      const x=(i:number)=>i%2?1.749:-1.749,y=(i:number)=>i>2?-.701:1.203
      for(const i of [1,2,3,4]){
        const kid=a.actor(x(i),y(i),[cream,gold,red,sky][i-1],0,i===4?'蓝衣同学':'同学'+i,.534)
        kid.rotation.y=pi
        const desk=a.box(x(i),y(i)+.529,-.585,1.72,.222,.985,wood,0,'座位'+i)
        desk.rotation.x=.583
        a.label(String(i),[x(i)+.763,y(i),.237],0,.409)
      }
      a.ring(x(n),y(n),.432,.683,n===want?gold:red,1,'选中'+n+'号',.033)
      const pin=a.ball(x(4),y(4),.636,.137,green,1,'同'+(front?'列':'排'))
      a.move(pin,1,[x(want),y(want),.582],.237)
      a.rod([x(4),y(4),.577],[x(want),y(want),.577],.034,green,2,'正确方向')
      result(a,word+'是 '+want+' 号')
    }
  }))
}
function directionGame(reverse:boolean):Entry{
  return adjust(reverse?'换个角度 · 发令员背对我':'面对面 · 发令员的左边',['画面 1右 2左',1,2,reverse?2:1],['看谁发令','找他的左手','数到第三位'],n=>({
    steps:['中间穿黄衣服的人发令，请他左边第三位同学蹲下。','他'+(reverse?'和我朝同一个方向':'面对我')+'，你从画面'+(n===1?'右边':'左边')+'开始数。',((n===2)===reverse?'选对了，':'方向反了，')+'他的左边在画面'+(reverse?'左边':'右边')+'，从身边数第三人蹲下。'],demo:a=>{
      const dir=reverse?-1:1
      for(const i of range(9)){
        const j=i-4,x=j*.979
        const p=a.actor(x,.647,j?sky:gold,0,j===0?'发令员':(j*dir>0?'发令员左边':'发令员右边')+'第'+Math.abs(j)+'人',.636)
        if(reverse)p.rotation.y=pi
        if(j===dir*3)a.animate(2,t=>{p.scale.y=.636-.231*t;p.position.y=.647-.276*t})
        if(j*dir>0&&j*dir<=3){
          const tag=a.label(String(Math.abs(j)),[x,-.631],1,.413)
          a.animate(1,t=>tag.visible=t*3>=Math.abs(j))
        }
      }
      const hand=a.ball(0,1.988,0,.164,gold,1,'发令员的左边')
      a.move(hand,1,[dir*2.937,1.988,0])
      a.ring((n===1?1:-1)*2.937,.478,.292,.683,(n===2)===reverse?green:red,1,'试选第三位',.036)
      segment(a,dir*.549,dir*3.299,-1.159,2,green,'发令员不算在内')
      result(a,'向画面'+(reverse?'左':'右')+'数第三位')
    }
  }))
}
function raise(a:Stage,choice:number){
  const g=a.person(0,.457,0,sky,0,'举手发言的同学')
  a.size(g,1.277)
  a.animate(0,t=>g.rotation.y=pi*t)
  for(const d of [-1,1]){
    const arm=a.group(.291*d,.158,0,0,d===-1?'右臂':'左臂')
    const palm=a.ball(0,-1.012,0,.128,cream)
    arm.add(a.drum(0,-.419,0,.093,.904,sky),palm)
    g.add(arm)
    a.animate(1,t=>arm.rotation.z=d*(.385+(d===-1?2.318*t:0)))
  }
  a.ring(choice===1?.913:-.913,1.838,.311,.393,choice===1?green:red,1,'我选的手',.036)
  a.rod([.955,.793,-.066],[1.931,1.812,0],.036,gold,2,'右手')
  a.label('右手',[2.447,1.841],2,.479)
  result(a,'同向观察，举起右手')
}
export const firstSeats:Entry[]=[
  ...range(4).map(classroom),seats(true),seats(false),directionGame(false),directionGame(true),
  adjust('上课发言 · 转身举右手',['同向看 1右 2左',1,2,1],['先转身','选一边','检查'],n=>({
    steps:['先和这位同学面朝同一边。','请他举起右手发言，你选了画面'+(n===1?'右边':'左边')+'。',(n===1?'选对了，':'换一边，')+'此时他的右手也在画面右边。'],demo:a=>raise(a,n)
  }))
]
