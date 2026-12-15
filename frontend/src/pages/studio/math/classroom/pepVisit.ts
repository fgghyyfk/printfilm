import type { Entry } from './books.ts'
import { adjust,type Stage } from './mathLab.ts'
import { talk } from './pepStories.ts'
import { bee } from './pepStoriesB.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { face } from './pepZoo.ts'
import { pet,flower,toyBear,say } from './englishThree.ts'
import { orange } from './pepGarden.ts'
import { sky,gold,green,red,navy,cream,violet,wood,pi,range } from './stage.ts'

function spider(a:Stage,x:number,y:number,k:number){
  const g=a.group(x,y,0,0,'spider · 数两侧的足')
  g.add(a.ball(0,.32,0,.72,0x635282),a.ball(0,-.51,.15,.626,violet))
  for(const d of [-1,1])for(const i of range(4)){
    const h=.67-i*.44
    const tip=[d*(1.61+.21*Math.sin(i)),1.16-i*.78,.04]
    const leg=a.group(0,0,0)
    leg.add(a.rod([d*.47,h,0],[d*1.24,h*1.79+.36,0],.065,0x635282),a.rod([d*1.24,h*1.79+.36,0],tip,.065,0x635282))
    g.add(leg)
    a.animate(1,t=>{leg.scale.x=.45+.55*t})
    const eye=a.ball(d*(.134+.205*(i%2)),-.35-.26*Math.floor(i/2),.747,.087,navy)
    g.add(eye)
    a.animate(0,t=>eye.scale.setScalar(t))
  }
  a.size(g,k)
  return g
}
function identify(a:Stage,parts:string[],coords:number[][]){
  pupil(a,0,sky,1.11)
  coords.forEach(([x,y,r],i)=>{
    const correct=i===1
    const mark=a.ring(x,y,.97,r,correct?green:gold,i,parts[i],.038)
    a.animate(i,t=>mark.position.x=x+(i?1:-1)*2.18*(1-t))
    a.label(parts[i],[i?2.66:-2.66,1.75],i,.51)
    a.rod([x+(i?r:-r),y,.96],[(i?1:-1)*2.58,1.39,.96],.029,cream,i,parts[i])
  })
  floorMark(a,0,-1.74,.73,2,'再听一次，点选身体部位',sky)
}
function question(kind:'cats'|'apples'|'grapes'):Entry{
  const cats=kind==='cats',grapes=kind==='grapes'
  const name=cats?'猫':grapes?'葡萄':'苹果'
  return adjust('做客读图练习 · 只数'+name,[name+'数量',cats?6:grapes?9:2,cats?8:grapes?10:3,cats?7:grapes?9:2],
    ['How·many·'+kind+'?','Count·them.','Check·your·answer.'],n=>({
      steps:['这是另做的练习图。听清问题，只数'+name+'。',cats?'先看上排四只，再看下排，不同毛色都要算。':grapes?'每一颗都算一个，从左到右分两排数。':'分开苹果和橙子，注意只数有叶子的红苹果。','这一幅里有'+n+(cats?'只猫。':grapes?'颗葡萄。':'个苹果。')+'拖动模型改变数量，再试一次。'],
      demo:a=>{
        const cols=cats?4:grapes?5:n
        if(!cats&&!grapes)for(const i of range(3))a.ball((i-1)*1.74,1.16,.24,.49,orange,0,'橙子不计入')
        for(const i of range(n)){
          const x=(i%cols-(cols-1)/2)*(cats?1.87:grapes?1.48:2.37)
          const y=cats||grapes?1.26-1.91*Math.floor(i/cols):-.54
          const g=cats?a.size(pet(a,x,y,0,true,[cream,orange,navy][i%3]),.583):grapes?a.ball(x,y,.18,.429,violet,0,'葡萄'):a.fruit(x,y)
          g.userData.note='第 '+(i+1)+(cats?' 只猫':grapes?' 颗葡萄':' 个苹果')
          const rim=a.ring(x,y,.31,cats?.723:.564,gold,1,g.userData.note,.036)
          a.animate(1,t=>rim.scale.setScalar(Math.min(1,Math.max(.01,t*n-i))))
          a.label(String(i+1),[x,y-.77,.792],2,.33)
        }
        const x=((n-1)%cols-(cols-1)/2)*(cats?1.87:grapes?1.48:2.37)
        a.move(a.ball(-3.54,-1.88,.13,.103,green,2,'总数 '+n),2,[x,-1.88,.13],.27)
        say(a)
      }
    }))
}
export const pepVisit:Entry[]=[
  talk('两条腿为什么能数出十个脚趾','Two legs.|先把两条腿分别指出来。','Five toes on each foot.|每只脚的前面各有五个脚趾，按两组数。','I have ten toes.|一共十个。先听数字，再判断数的是腿还是脚趾。',a=>{
    for(const d of [-1,1]){
      const x=1.42*d
      a.drum(x,1.16,0,.423,1.47,sky,0,'leg')
      const foot=a.ball(x,-.24,.08,.68,0xffbd8a,0,'foot')
      foot.userData.scale.y=1.39
      for(const i of range(5)){
        const u=x+d*(i-2)*.329,y=-1.37+.061*i
        a.move(a.ball(u,.01,.48,.177-i*.013,cream,1,'toe'),1,[u,y,.48])
      }
      const ring=a.ring(x,-1.29,.41,.944,gold,2,'五个脚趾')
      ring.userData.scale.y=.41
    }
  }),
  talk('八只眼睛八条腿的猜谜','Count the eyes.|看图中这只蜘蛛，眼睛分两排，每排四只。','Count the legs.|左边四条，右边四条。眼睛和腿的数量相同。','Eight eyes and eight legs.|八只眼睛是这幅图的线索。先听数量，再说动物。',a=>{
    spider(a,0,.38,1.27)
    for(const d of [-1,1])for(const i of range(4))a.ring(d*(1.61+.21*Math.sin(i))*1.27,.38+(1.16-i*.78)*1.27,.16,.186,gold,2,'第'+(i+1)+'条足')
  }),
  talk('蜜蜂和蜘蛛容易数错哪里','How many wings?|左边蜜蜂有两对翅膀。不要把翅膀当成腿。','Six legs or eight?|蜜蜂有六条腿，右边蜘蛛有八条腿。','Which one can fly?|看飞起来的是哪一只。先用翅膀区分，再用腿数检查。',a=>{
    const b=bee(a,-2.11,-.32,0)
    a.size(b,1.43)
    spider(a,2.11,.14,.92)
    a.move(b,2,[-2.11,1.02,.51],.21)
    for(const d of [-1,1])floorMark(a,2.11*d,-1.61,1.34,1,'数足')
  }),
  talk('生日会开始前为什么要快一点',"It's seven o'clock.|看表盘，分针指十二，时针指七。现在是七点。",'Hurry up!|小朋友离门口还很远，听到催促就加快脚步。','Here we are.|到了门前。七在这里说时间，不能用来推断年龄。',a=>{
    a.ring(-2.48,.89,0,1.32,cream,0,'钟')
    for(const n of range(12))a.label(String(n+1),[-2.48+1.07*Math.sin(pi*(n+1)/6),.89+1.07*Math.cos(pi*(n+1)/6)],0,.263)
    a.rod([-2.48,.89,0],[-2.48,1.79,0],.042,sky,0,'分针')
    a.rod([-2.48,.89,0],[-2.8,.336,0],.07,gold,0,'时针')
    const k=pupil(a,-.55,red,.64)
    k.body.rotation.y=1.04
    a.move(k.body,1,[2.18,k.body.position.y,0])
    const door=a.box(3.34,-.22,0,1.43,3.04,.15,wood,0,'门')
    a.animate(2,t=>{door.rotation.y=-1.21*t;door.position.x=4.055-.715*Math.cos(1.21*t)})
  }),
  talk('按购物清单分别数三种水果','One orange.|先在左边放一个橙子。','Two apples.|接着放两个苹果，重新从一开始数。','Three bananas.|最后添三根香蕉。三个数说的是三种水果各有多少。',a=>{
    a.ball(-2.63,.19,0,.62,orange,0,'orange')
    for(const i of [0,1])a.move(a.fruit(-.42+i*.82,1.73,1),1,[-.42+i*.82,.16])
    for(const i of range(3)){
      const b=a.solid(new a.T.TorusGeometry(.89,.149,12,28,2.18),gold,[2.64,1.51-.61*i,0],2,'banana')
      b.rotation.z=-pi/2-1.09
      a.animate(2,t=>{b.rotation.z=-pi/2-1.09+.74*(1-t)})
    }
  }),
  talk('再一次要在原数上增加多少','Count three.|每听到一声就添一颗计数珠。三声留下三颗。','One more.|再来一次，只添一颗，不把第一组移走。','Four in all.|一共四次。数的是动作次数，没有说分成了几块。',a=>{
    for(const i of range(4)){
      const x=(i-1.5)*1.63,s=i===3?1:0
      const b=a.ball(x,1.68,.16,.443,s?gold:sky,s,'第'+(i+1)+'次')
      a.animate(s,t=>b.position.y=1.68-1.73*Math.min(1,Math.max(0,s?t:t*3-i)))
      a.ring(x,-.04,.18,.573,green,2,'一起计数')
    }
  }),
  talk('电话中的我是谁','Who is calling?|听电话两端谁先开口。蓝衣同学发起通话。','It is me.|在电话里先报自己的名字，让对方听清。','How are you?|问候从另一端传回来，现在轮到谁回答？',a=>{
    for(const d of [-1,1]){
      a.actor(2.59*d,-.37,d<0?sky:gold,0,d<0?'来电者':'接听者',1.17)
      a.box(1.97*d,.28,.18,.299,.93,.28,navy,0,'电话').rotation.z=.28*d
      for(const i of range(3))a.move(a.ball(1.79*d,.09+i*.267,0,.091,d<0?sky:gold,d<0?1:2,'说话方向'),d<0?1:2,[-1.42*d,.09+i*.267,0],d<0?.74:-.74)
    }
  }),
  talk('电话里说有两只是指全部吗','A black kitten?|问话已经限定颜色。听听接下来的数字指哪一类。','Two black kittens.|已知的是两只黑猫。画面只摆出已经确定的两只。','How many altogether?|别的颜色还不知道。仅凭这句回答不能确定小猫总数。',a=>{
    for(const i of [0,1]){
      const x=-2.77+i*2.47
      a.move(pet(a,x,1.11,i,true,0x25384a),i,[x,.04,.14])
      for(const d of [-1,1])a.ball(x+d*.28,.2,.94,.052,cream,i,'眼睛')
    }
    a.ring(2.64,.09,.1,1.04,gold,2,'其他颜色未知')
    a.label('?',[2.64,.08],2,1.17)
  }),
  talk('请求做客和答应之前先商量','May we visit?|两位朋友提出请求。现在还没得到家长的答复。','Let me ask first.|主人先转向家长，听清先做什么。','We can wait.|门外的朋友等消息。先询问和已经同意是两回事。',a=>{
    for(const x of [-3.31,-1.99])a.actor(x,-.58,sky,0,'访客',.81)
    a.box(-.31,-.06,0,.17,3.84,1.49,wood,0,'门')
    const k=pupil(a,.89,gold,.68)
    a.actor(3.24,-.08,green,1,'家长',1.47)
    a.animate(1,t=>k.body.rotation.y=-.88+1.85*t)
    floorMark(a,-2.65,-1.63,1.44,2,'等答复')
  }),
  talk('听音点选手臂和手','Point to an arm.|听第一个词。手臂从肩膀延伸到手腕。','Where is the hand?|第二个词只指手，观察绿圈的位置。','Now point again.|用手指向手臂，再把整只手举起来。',a=>identify(a,['arm','hand'],[[-.58,.31,.29],[.74,-.34,.23]])),
  talk('耳朵和眼睛的英语怎么区分','Find the ear.|先找脸侧面能听声音的耳朵。','Find the eye.|绿圈指向可以看东西的眼睛。','Listen and look.|先听再看。用动作记住两个容易混淆的词。',a=>identify(a,['ear','eye'],[[-.63,1.36,.192],[.24,1.45,.147]])),
  talk('从发声动作找到嘴巴','Look at my mouth.|眼睛下方的嘴会动，找找它的位置。','Open your mouth.|示范张嘴时，下面的深色部分变大。','Close it.|再合上。最后一个词指前面提到的嘴。',a=>{
    const child=pupil(a,0,sky,1.13)
    a.actions.push((s,t)=>{child.mouth.scale.y=.32+1.04*(s===0?0:s===1?t:1-t)})
    a.ring(0,1.28,.84,.31,gold,1,'mouth')
    for(const d of [-1,1])a.move(a.ball(d*.55,1.28,.86,.091,red,2,'嘴角'),2,[d*.24,1.28,.86])
  }),
  question('cats'),
  talk('做客时能怎么帮忙','Flowers or trees?|左边是花，右边是树。先听帮助的对象。','Plant a tree.|树苗落到土里，表示种树。','Water the flowers.|水滴落到花旁，表示给花浇水。把动作和对象一起选对。',a=>{
    for(const i of range(3))a.size(flower(a,-3.17+i*.87,-.36,0,[gold,sky,red][i]),.67)
    a.move(a.tree(2.11,-.24,0,.86),1,[2.11,-1.63,-.57])
    a.box(0,-1.71,0,8.09,.21,1.17,wood,0,'土壤')
    for(const i of range(7))a.move(a.ball(-3.48+i*.376,1.64,.31,.093,sky,2,'水滴'),2,[-3.48+i*.376,-1.26,.26])
  }),
  question('apples'),question('grapes'),
  talk('玩具熊和狮子看哪里','A bear.|圆耳朵的玩具熊先出来。','A lion.|看第二只动物脸旁的一圈鬃毛。','Is it a tiger?|老虎脸上有条纹。根据线索再回答它是不是老虎。',a=>{
    a.size(toyBear(a,-2.83,-.14,0),.84)
    a.move(a.size(face(a,'lion',0,1.14,1),.83),1,[0,0,.18])
    a.move(face(a,'tiger',3.42,.97,2),2,[2.74,.03,.22])
  }),
  talk('一起玩怎么邀请和回应','Can we play?|先发出邀请，看看小车在哪一边。','Yes, let us play.|同伴答应了，把小车推到两人之间。','Your turn now.|轮流玩，下一次由谁来推？',a=>{
    for(const d of [-1,1])a.actor(2.8*d,.14,d<0?sky:gold,0,'同伴',1.14)
    const toy=a.size(a.cart(-2.15,-1.29,green),.69)
    a.actions.push((s,t)=>toy.position.x=-2.15+2.15*(s===0?0:s-1+t))
    floorMark(a,2.81,-1.12,.76,2,'轮到右边')
  }),
  talk('做客时如何用英语提醒轻声','Listen first.|旁边有人在休息。观察左边说话声的大小。','Please be quiet.|听到提醒，把说话的音量降下来。','A quiet voice.|声波变小了。用轻柔的声音练一遍提醒。',a=>{
    a.actor(-2.79,-.36,green,0,'说话人',1.16)
    a.box(2.39,-.73,0,2.81,.48,1.39,sky,0,'软垫')
    const cat=pet(a,2.28,.13,0,true,cream)
    cat.rotation.z=-.48
    for(const i of range(4)){
      const wave=a.solid(new a.T.TorusGeometry(.45+.28*i,.041,8,30,2.06),i%2?sky:gold,[-1.98,.46,.13],0,'音量示意')
      wave.rotation.z=-1.03
      a.animate(1,t=>wave.scale.setScalar(1-.69*t))
    }
    a.ring(-2.81,.21,.75,.31,green,2,'轻声')
  })
]
