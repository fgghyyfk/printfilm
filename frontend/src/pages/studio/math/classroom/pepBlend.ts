import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,green,red,cream,blue,wood,navy,pi,range } from './stage.ts'
import { talk } from './pepStories.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { picture } from './pepSoundPairs.ts'
import { face } from './pepZoo.ts'
import { cup } from './englishThree.ts'

function blend(word:string,clue:string,compare:string,sentence:string,scene:LessonScene):Entry{
  const parts=word==='quit'?['qu','i','t']:word.split('')
  return talk('看图拼读 · '+word,word+'|'+clue,compare,sentence,a=>{
    scene(a)
    parts.forEach((letter,i)=>{
      const x=(i-1)*1.52
      const glyph=a.label(letter,[x,1.96,.15],0,.632,i===1?'#ffcf63':'#a7ebff')
      const marker=a.ball(x,1.54,.1,.075,i===1?gold:sky,0,letter)
      a.animate(0,t=>marker.position.y=1.54+.15*Math.sin(pi*Math.min(1,Math.max(0,t*3-i))))
      for(const o of [glyph,marker])a.animate(1,t=>o.position.x=x*(1-.674*t)-(i===0&&word==='quit'?.17*t:0))
    })
  })
}
export const pepBlend:Entry[]=[
  blend('bad','听中间的短元音，看看哪只苹果坏了。','A bad apple.|末尾舌尖碰上齿龈，右边有褐斑。','Pick the good one.|把完好的那个挑出来。',a=>{
    a.size(a.fruit(-1.34,-.39),1.89)
    a.size(a.fruit(1.34,-.39),1.89)
    const spot=a.ball(1.54,-.37,1,.283,wood,1,'坏斑')
    a.animate(1,t=>spot.scale.setScalar(t))
    a.ring(-1.34,-.27,.31,1.11,green,2,'完好')
  }),
  blend('cab','先听出租车开头的音，舌后部抬起。','A yellow cab.|读到最后闭住双唇，留意车顶的灯。','The cab stops here.|出租车开到乘客面前停下。',a=>{
    const cab=a.cart(-2.82,-.84,gold,0,'出租车')
    cab.add(a.box(-.19,.79,0,.51,.2,.38,cream))
    a.box(0,-1.62,0,8.76,.17,1.92,wood,0,'道路')
    a.actor(2.93,-.43,sky,1,'乘客')
    a.move(cab,2,[1.25,-.84])
  }),
  blend('dad','爸爸这个词的开头和结尾是同一个音。','Hi, Dad!|中间张嘴读短元音，看看谁转过身。','Dad and I.|爸爸和我一起向前走。',a=>{
    const dad=a.actor(2.36,-.26,blue,0,'爸爸',1.21)
    a.animate(1,t=>dad.rotation.y=pi*(1-t)-.84*t)
    a.move(dad,2,[1,-.26])
    a.move(a.actor(-2.36,-.91,gold,0,'我',.582),2,[-.57,-.91])
  }),
  blend('bed','看床头和枕头，中间是短元音。','A bed.|听首音，双唇先合再开。','My bed is blue.|把三个音连起来，看看被子是什么颜色。',a=>{
    const bed=picture(a,'bed',0)
    a.size(bed,1.47)
    a.move(bed,1,[0,-.42])
    a.animate(2,t=>bed.rotation.y=.61*t)
  }),
  blend('fed','听喂过的喂，和床的英文只差开头。','I fed it.|上齿轻碰下唇送气，再接后两个音。','I fed my dog.|小狗已经吃到了，讲的是过去的事。',a=>{
    const dog=face(a,'dog',1.49,-.27,0)
    a.drum(-1.37,-1.04,.18,.754,.42,blue,0,'食盆')
    for(const i of [-1,0,1])a.move(a.ball(-1.36+.32*i,.63,.12,.18,gold,0,'食物'),1,[-1.36+.32*i,-.67,.12])
    a.move(dog,2,[-.65,-.18,.59])
  }),
  blend('gab','两个人在闲聊，开头用舌根挡一下气。','We gab.|中间张大嘴，末尾闭住嘴唇。','We gab at home.|听两个人一来一回说话。',a=>{
    for(const d of [-1,1]){
      a.actor(d*2.25,-.41,d<0?red:blue,0,'聊天').rotation.y=-d*.72
      for(const i of range(3))a.move(a.ball(d*1.62,.25,.45,.128,d<0?red:sky,d<0?1:2,'说话'),d<0?1:2,[-d*(.74+.44*i),.25+.53*d,.48],.33)
    }
  }),
  blend('had','这个词可以说过去拥有的东西。','I had two.|开头轻轻哈气，原先有两个。','Now I have one.|送出一个，还剩一个。听现在和过去用词的变化。',a=>{
    a.actor(-2.17,-.38,sky,0,'我')
    a.actor(2.17,-.38,green,1,'朋友')
    a.fruit(-2.76,-.7)
    a.move(a.fruit(-1.57,-.7),2,[1.57,-.7],.86)
  }),
  blend('big','哪个球更大？先听短促的中间音。','A big ball.|先闭唇，再放开，连到最后的舌根音。','The red ball is big.|用旁边的小球作比较。',a=>{
    a.ball(-1.77,-.98,0,.42,sky,0,'小球')
    const b=a.ball(1.37,-.98,0,.42,red,0,'大球')
    a.animate(1,t=>{b.scale.setScalar(1+1.86*t);b.position.y=-.98+.781*t})
    a.ring(1.37,-.2,0,1.33,gold,2,'更大')
  }),
  blend('dig','舌尖碰上齿龈起音，中间的元音很短。','Dig a hole.|小铲子向下挖。','Dig in the sand.|连起来读，看沙子移到哪里。',a=>{
    a.box(0,-1.55,0,6.44,.31,1.59,gold,0,'沙地')
    const shovel=a.group(-.6,.42,0,0,'小铲子')
    shovel.add(a.drum(0,.19,0,.072,1.28,wood),a.box(0,-.632,0,.72,.62,.11,blue))
    a.move(shovel,1,[-.6,-.49])
    const sand=a.ball(-.6,-1.21,.12,.345,gold,0,'沙子')
    a.animate(2,t=>{shovel.position.x=-.6+2.32*t;shovel.position.y+=1.06*Math.sin(pi*t)})
    a.move(sand,2,[1.72,-1.09],1.06)
  }),
  blend('Jim','这是人名，首字母要大写。','Hi, Jim!|听开头的摩擦声，中间读短音。','Jim is in blue.|结尾双唇合上，蓝衣男孩在回应。',a=>{
    const boy=pupil(a,1.76,blue,.79)
    a.actor(-1.81,-.51,green,0,'同伴')
    a.animate(1,t=>boy.limbs[1].upper.rotation.z=.19+2.41*t)
    floorMark(a,1.76,-1.65,.71,2,'Jim')
  }),
  blend('lab','看实验室里的量杯，开头舌尖轻轻抬起。','In the lab.|中间张大口，末尾合唇。','Two cups in the lab.|找到两个带刻度的杯子。',a=>{
    a.box(0,-1.19,0,6,.23,2.46,wood,0,'实验台')
    for(const d of [-1,1]){
      const x=d*1.31
      a.move(a.drum(x,.35,0,.56,1.49,sky,d<0?0:1,'量杯'),1,[x,-.34])
      for(const i of range(5))a.box(x-.14,i*.232-.74,.56,.27,.038,.044,cream,2,'刻度')
    }
  }),
  blend('led','听带路这个动作，先发舌尖音。','I led.|中间开口比实验室一词小，留心结尾。','I led the way.|蓝衣人走在前面，讲刚才谁带了路。',a=>{
    a.move(a.actor(-.41,-.36,blue,0,'带路的人'),1,[2.7,-.36])
    a.move(a.actor(-2.54,-.36,green,0,'跟随的人'),2,[.56,-.36])
    for(const i of range(8))a.ball(-2.31+.6*i,-1.61,.38,.084,gold,0,'路线')
  }),
  blend('nod','看头的动作，起音时气流经过鼻子。','Nod once.|低下头再抬起来，做一次点头。','Nod twice.|再点两次，听清末尾的舌尖音。',a=>{
    const boy=pupil(a,0,green,.796)
    a.actions.push((s,t)=>boy.head.rotation.x=s===0?0:.57*Math.abs(Math.sin(pi*t*s)))
    for(const i of [1,2])a.ball(1.48+.52*i,.24,0,.182,gold,i,'点头次数')
  }),
  blend('hop','听开头的送气声，准备像兔子那样跳。','Hop up.|身体离开地面，留意中间的短元音。','Hop down.|脚落地，嘴唇合起来收尾。',a=>{
    const bunny=face(a,'rabbit',-1.9,-.95,0)
    a.size(bunny,.71)
    a.actions.push((s,t)=>{
      const f=s===0?0:s===1?t*.5:.5+t*.5
      bunny.position.set(-1.9+3.8*f,-.95+3.44*f*(1-f),0)
    })
    for(const d of [-1,1])floorMark(a,1.9*d,-1.57,.78,0,'落脚点')
  }),
  blend('men','一个人变成两位，留心中间的元音。','One man.|一个成年男子，嘴张大一点。','Two men.|两位成年男子，嘴张小一点。结尾没有多出一个音。',a=>{
    a.move(picture(a,'man',0),1,[-1.64,-.31])
    a.move(a.actor(3,-.28,blue,2,'另一位男子',1.2),2,[1.64,-.28])
  }),
  blend('nap','看小猫怎样小睡，听开头的鼻音。','A short nap.|中间张大口，末尾闭上嘴唇。','The nap is over.|小猫抬头了，短暂的休息结束。',a=>{
    a.box(0,-1.29,0,4.48,.46,2.48,sky,0,'软垫')
    const cat=face(a,'cat',0,.12,0)
    a.actions.push((s,t)=>{
      const u=s===0?0:s===1?t:1-t
      cat.position.set(.79*u,.12-.37*u,0)
      cat.rotation.z=-.46*u
    })
    for(const i of range(3))a.move(a.ball(-1.22,.53,.08,.103,gold,2,'醒来'),2,[-1.84-.29*i,.86-.53*i])
  }),
  blend('pig','找到小猪的圆鼻子，起音要闭唇再放开。','A pink pig.|中间是短元音，末尾舌根抬高。','Look at its nose.|一对小鼻孔跟着头一起转过来。',a=>{
    const pink=0xffa5bb
    const head=a.group(0,-.34,0,0,'小猪')
    head.add(a.ball(0,0,0,1.073,pink),a.ball(0,-.27,1.02,.481,red))
    for(const d of [-1,1])head.add(a.ball(.69*d,.78,0,.372,pink),a.ball(.457*d,.27,.94,.098,navy),a.ball(.19*d,-.27,1.47,.069,navy))
    a.animate(1,t=>head.rotation.y=.82*(1-t))
    a.animate(2,t=>head.rotation.x=-.247*t)
  }),
  blend('cut','剪开纸带时，听清开头的舌根音。','Cut the paper.|中间是短元音，剪口在中央。','Two pieces.|末尾舌尖抬起，两段纸带分开。',a=>{
    for(const d of [-1,1]){
      a.move(a.box(1.22*d,-.65,0,2.44,.56,.058,green,0,'纸带'),2,[2.02*d,-.65])
      const blade=a.group(0,-.038,.144*d,0,'剪刀')
      blade.add(a.box(0,-.44,0,.084,1.45,.084,cream),a.ring(0,.593,0,.254,red))
      a.animate(1,t=>blade.rotation.z=.697*d*(1-t))
    }
  }),
  blend('quit','前两个字母一起看，起音后紧接着圆唇。','I quit.|接上短元音，再听末尾的舌尖音。','I quit the game.|蓝衣同学离开比赛圈，表示退出。',a=>{
    const ring=floorMark(a,-.89,-1.36,1.83,0,'比赛圈')
    ring.rotation.x=1.43
    a.actor(-1.65,-.36,red,0,'留下的同伴')
    a.ball(-.86,-1.11,.51,.33,gold,1,'球')
    a.move(a.actor(-.17,-.36,blue,0,'退出者'),2,[3.05,-.36])
  }),
  blend('rot','听开头的音，看看苹果放久了有什么变化。','Apples can rot.|中间读短音，表皮慢慢变色。','A brown spot.|褐色斑块扩大，记住表示腐烂的词。',a=>{
    a.size(a.fruit(0,-.38),2.49)
    for(const i of range(5)){
      const spot=a.ball((i-2)*.318,-.47+.29*(i%2),1.23,.26,wood,i<2?1:2,'变色的果皮')
      a.animate(i<2?1:2,t=>spot.scale.setScalar(t))
    }
  }),
  blend('set','先听开头的摩擦声，看餐具怎么摆好。','Set the table.|中间读短音，先放盘子。','Set down the cup.|听最后的舌尖音，再轻轻放下杯子。',a=>{
    a.box(0,-1.14,0,6.38,.23,3.21,wood,0,'餐桌')
    const plate=a.drum(-.75,.68,0,1.13,.12,cream,0,'盘子')
    plate.rotation.x=.218
    a.move(plate,1,[-.75,-.78])
    a.move(cup(a,1.56,.68,2,sky,'杯子'),2,[1.56,-.24])
  }),
  blend('tap','轻敲小鼓。先听舌尖放开气流的声音。','Tap once.|嘴张大读中间音，鼓槌落下一次。','Tap twice.|再轻敲两下，读到末尾合上嘴唇。',a=>{
    a.drum(0,-.93,0,1.29,1.03,red,0,'小鼓')
    a.drum(0,-.39,0,1.31,.124,cream,0,'鼓面')
    const stick=a.group(0,.62,0,0,'鼓槌')
    stick.add(a.ball(0,0,0,.19,gold),a.rod([0,0,0],[2.14,.54,0],.084,wood))
    a.actions.push((s,t)=>stick.position.y=.62-.759*Math.abs(Math.sin(pi*s*t)))
    for(const i of [1,2])a.ring(-1.23-.61*i,.32,0,.23,gold,i,'鼓点')
  }),
  blend('tub','看看浴缸，中间的短元音跟剪开的剪相同。','A tub.|词尾双唇合拢。蓝色的是水。','In the tub.|小球浮在水面上，把三个音再连读一遍。',a=>{
    const tub=a.group(0,-.51,0,0,'浴缸')
    tub.rotation.x=.34
    tub.scale.x=1.84
    const rim=a.ring(0,.42,0,1.11,cream,0,'',.104)
    rim.rotation.x=pi/2
    tub.add(a.drum(0,-.16,0,1.12,1.09,cream),a.drum(0,.4,0,1.04,.041,sky),rim)
    a.animate(1,t=>tub.rotation.x=.15+.32*t)
    a.move(a.ball(-1.27,.92,0,.32,red,2,'小球'),2,[.56,.11,.36],.22)
  }),
  blend('wet','先圆唇再松开，看看雨点落在哪里。','Wet shoes.|中间读短音，鞋面被雨淋湿了。','My shoes are wet.|轻收尾音，看看鞋边的水。',a=>{
    for(const d of [-1,1]){
      a.box(d*1.27,-.58,0,.962,1.12,.868,gold,0,'雨鞋')
      a.ball(d*1.27+.42,-.93,0,.473,gold,0,'鞋头')
      for(const i of range(5))a.move(a.ball(d*(.98+i*.167),1.16-.142*i,.46,.084,sky,1,'雨点'),1,[d*(.98+i*.167),-.176-.226*i,.46])
      a.drum(d*1.27,-1.42,0,1.14,.069,blue,2,'水洼').rotation.x=.18
    }
  }),
  blend('yes','听肯定的回答，词首先滑向中间的元音。','Is this a ball?|先看清圆球，再回答。','Yes, it is.|点头表示肯定，留意末尾持续的摩擦声。',a=>{
    const child=pupil(a,-1.65,sky,.771)
    a.move(a.ball(2.68,-.76,0,.748,red,0,'球'),1,[1.46,.014],.36)
    a.animate(2,t=>child.head.rotation.x=.67*Math.sin(pi*t))
    floorMark(a,-1.65,-1.67,.71,2,'肯定回答',green)
  }),
  blend('yum','表示好吃时，开头跟肯定回答一样。','Yum!|中间的元音变了，结尾合唇发鼻音。','Yum! An apple!|听见赞叹声，看看喜欢吃的是什么。',a=>{
    const kid=pupil(a,-.87,gold,.81)
    a.move(a.fruit(2.42,-.64),1,[-.06,-.233,.56],.39)
    a.animate(1,t=>kid.limbs[1].fore.rotation.x=-.14-2.24*t)
    a.animate(2,t=>kid.mouth.scale.y=.32+.85*Math.sin(pi*t))
    a.ring(-.06,-.233,.54,.664,green,2,'喜欢的食物')
  }),
]
