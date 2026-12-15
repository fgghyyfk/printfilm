import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { talk,whale } from './pepStories.ts'
import { pupil,floorMark } from './pepMotion.ts'
import { fish,cup,flower } from './englishThree.ts'
import { face } from './pepZoo.ts'
import { sky,green,gold,red,navy,cream,blue,wood,pi,range } from './stage.ts'

function familyGame(a:Stage,large:boolean){
  const kids=[]
  for(const i of range(large?5:2)){
    const x=large?(i-2)*1.62:(i-.5)*4.36
    kids.push(a.actor(x,-.37,[sky,gold,green,red,blue][i],large&&i>1?1:0,i===0?'我':i===1?'兄弟':i===2?'姐妹':'堂表亲',.83))
  }
  if(large){
    for(const i of [0,1,2]){
      const x=kids[i].position.x
      a.move(a.fruit(-3.25,.76,1),1,[x,-.53,.62],.63)
    }
    for(const i of [0,1,2])a.move(a.ball(0,1.29,.12,.086,cream,2,'交谈'),2,[2.57,.97,.13],i*.42)
  }else{
    const ball=a.ball(-1.52,-.59,.4,.389,red,0,'共用的玩具')
    a.actions.push((s,t)=>ball.position.set(-1.52+3.04*(s===0?t:s===1?1-t:0),-.59+(s<2?1.26*Math.sin(pi*t):0),.4))
    a.move(a.fruit(-1.69,-.45,1),1,[1.52,-.48,.45],.81)
    floorMark(a,-2.18,-1.44,.747,2,'轮到我听')
  }
}
function pass(a:Stage,go:boolean){
  const sign=go?green:red
  const panel=a.drum(1.26,1.14,0,.814,.188,sign,0,go?'允许前进':'禁止进入')
  panel.rotation.x=pi/2
  a.rod([1.26,-1.48,0],[1.26,1.14,0],.071,cream,0,'标志杆')
  a.box(1.26,1.14,.16,1.12,.19,.19,cream,0,go?'箭头':'禁止')
  if(go)for(const d of [-1,1])a.rod([1.81,1.14,.17],[1.34,1.14+d*.42,.17],.093,cream,0,'箭头')
  const car=a.cart(-3.07,-.92,sky,0,'模型小车')
  a.box(0,-1.61,.01,8.46,.13,1.49,wood,0,'路')
  a.actions.push((s,t)=>{car.position.x=s===0?-3.07:s===1?-3.07+2.68*t:-.39+(go?3.46*t:0)})
  if(go)for(const i of range(6))a.ball(-.22+i*.41,-.93,.47,.072,gold,2,'经过的路线')
  else a.box(.813,-.83,.45,.123,1.41,.31,red,2,'停在前面')
}
export const pepReadAlong:Entry[]=[
  talk('玩同一个玩具怎么轮流','Your turn.|蓝衣同伴把球传出去。换对方玩了。','My turn.|球回到身边。轮到我时，开头的词会变。','We take turns.|两个人在轮流玩同一个球，试着看球的方向说一遍。',a=>{
    const kids=[pupil(a,-2.55,sky,.79),pupil(a,2.55,green,.79)]
    const ball=a.ball(-1.83,-.49,.11,.437,gold,0,'轮到谁')
    a.actions.push((s,t)=>{
      const f=s===0?t:s===1?1-t:t/2
      ball.position.set((f-.5)*3.66,-.49+4.89*f*(1-f),.16)
      kids.forEach((kid,i)=>{kid.body.rotation.y=(i?-1:1)*.78;kid.limbs[1-i].upper.rotation.x=-1.1*(i?f:1-f)})
    })
    floorMark(a,2.55,-1.72,.72,1,'同伴接球')
    floorMark(a,-2.55,-1.72,.72,2,'把球递回去')
  }),
  talk('同伴说不舒服时如何回应','Are you OK?|同伴停下来了，先询问他的情况。','Can I help?|再问需不需要帮助，留出时间等回答。','Here is my hand.|同伴同意后，再伸出手。把三个动作按先后顺序说一遍。',a=>{
    const left=pupil(a,-1.64,gold),right=pupil(a,2.47,sky)
    left.body.rotation.y=.68
    right.body.rotation.y=-.68
    a.actions.push((s,t)=>{
      const v=s===2?t:0
      left.pose(.67*(1-v),.61*(1-v))
      right.body.position.x=2.47-1.36*(s===0?0:s===1?t:1)
      left.limbs[1].upper.rotation.z=.19+v*1.21
      right.limbs[0].upper.rotation.z=-.19-v*1.21
    })
    a.move(a.ball(1.57,1.38,0,.141,green,1,'等待回应'),1,[-.83,1.19,.1],.43)
    floorMark(a,-1.64,-1.73,.76,2,'同伴站起来')
  }),
  talk('小家庭里两个人做了什么','We play.|先看两个人一起玩球。','We share.|水果递到对方手里，这个动作叫分享。','We listen.|让同伴说完，自己认真听。用三个动词说说这一家。',a=>familyGame(a,false)),
  talk('大家庭中谁在和谁交谈','My brother and I.|先认出我和兄弟两个人。','We share fruit.|姐妹和其他家人来了，先把水果分给大家。','We talk to our cousins.|最后和堂亲或表亲交谈。英文这个词不区分堂亲和表亲。',a=>familyGame(a,true)),
  talk('从一个词尾听出几个人','One brother.|一个人时，先听单数。','Two brothers.|又来一位。第二次读的是复数，留心结尾的声音。','We play together.|三个人一起玩，讲述者自己不算在两位兄弟里面。',a=>{
    a.actor(-2.31,-.23,sky,0,'讲述者',1.19)
    for(const i of [0,1])a.move(a.actor(3.67,-.31,gold,i,'兄弟 '+(i+1)),i,[.31+2.11*i,-.31])
    a.move(a.ball(-1.69,.61,.46,.321,green,2,'一起玩'),2,[1.84,.35,.26],1.069)
  }),
  talk('说长颈鹿高时看哪一边','A giraffe.|头顶有两只小角，看看脖子有多长。','It is tall.|从脚底沿竖直方向量高度。','A tall giraffe.|把表示高的词放在动物名字前面，再连起来说。',a=>{
    a.ball(-.79,-.58,0,.63,gold,0,'身体')
    a.rod([-.34,-.49,0],[.22,1.51,0],.239,gold,0,'长颈')
    a.ball(.32,1.54,0,.46,gold,0,'头')
    a.ball(.53,1.61,.414,.083,navy,0,'眼')
    for(const d of [-1,1]){
      a.rod([-.79+.37*d,-.68,0],[-.79+.37*d,-1.68,0],.127,gold,0,'腿')
      a.rod([.34+d*.21,1.8,0],[.34+d*.21,2.13,0],.069,wood,0,'角')
    }
    for(const i of range(5))a.ball(-.29+.11*i,-.21+.36*i,.206,.104,wood,0,'斑点')
    const bar=a.box(2.02,-1.68,0,.167,3.81,.143,green,1,'竖向比较')
    a.animate(1,t=>{bar.scale.y=t;bar.position.y=-1.68+1.905*t})
    for(const y of [-1.68,2.13])a.rod([.21,y,.22],[2.51,y,.22],.037,cream,2,'对齐两端')
  }),
  talk('从移动的距离看快慢','Look at the lion.|先看起点，记住狮子在哪里。','It moves fast.|相同时间里，狮子越过了四个标记。这里说的是快慢。','A fast lion.|比较它移动的距离，换成名词前的说法。',a=>{
    const lion=face(a,'lion',-3.14,.16,0)
    a.size(lion,.819)
    for(const i of range(4))a.box(-1.88+1.31*i,-1.14,0,.16,.43,.45,cream,0,'路标')
    a.move(lion,1,[2.96,.16,.1],.65)
    a.move(a.ball(-3.14,-1.57,0,.172,gold,2,'走过的距离'),2,[2.96,-1.57,0])
  }),
  talk('大象和小鱼分别用什么词形容','A big elephant.|先看图中占地方较多的大象。','A small fish.|小鱼游过来了。用小来形容它。','Big and small.|两个词比较大小。重新看看两边的圈，哪个词说的是小鱼？',a=>{
    a.size(face(a,'elephant',-1.95,.12,0),1.21)
    a.move(a.size(fish(a,3.28,-.77,1),.48),1,[2.13,.19,0],.74)
    for(const d of [-1,1])a.ring(d<0?-1.95:2.13,.16,.28,d<0?1.91:.71,gold,2,d<0?'big':'small')
  }),
  talk('鲸很大，大象也很大','We are big.|这次说话的是鲸。注意这里用我们。','Elephants are big too.|另一边的大象也有这个特点。听句末表示也的词。','They are both big.|只知道个头大，能确定说的一定是鲸吗？',a=>{
    a.move(whale(a,-3.26,.21),0,[-1.91,.21])
    a.move(face(a,'elephant',3.29,.22,1),1,[2.01,.22])
    for(const x of [-1.91,2.01])floorMark(a,x,-1.37,1.49,2,'都有这个特点',green)
  }),
  talk('食量大是谁的特点','Whales eat.|左边的鲸在进食。','Pandas eat too.|右边熊猫也在吃。比较动词，注意表示也的词。','They eat a lot.|这里说吃得多，图里的小鱼和竹子只表示食物种类。',a=>{
    a.size(whale(a,-2.68,.42),.74)
    a.size(face(a,'panda',2.47,.38,1),.86)
    for(const i of range(3)){
      a.move(a.size(fish(a,-.51,-1.42+i*.43,0),.22),0,[-1.73,.02+i*.25,.41])
      a.move(a.rod([.41+i*.29,-1.21,0],[.82+i*.29,-.39,0],.082,green,1,'竹子'),1,[1.81+i*.29,-.68,.46])
    }
    a.ring(0,.22,.1,.36,gold,2,'共同特点')
  }),
  talk('听到最后一条线索再回答','Whales can swim.|游得快是故事里前面提到的特点。','Listen to the whale.|再听一个线索，观察水里的声波。','Whales can sing.|故事最后说会唱歌。找到这一句，不必推断只有鲸才有这种本领。',a=>{
    const w=whale(a,-2.51,.18)
    a.move(w,0,[-1.86,.18])
    for(const i of range(4)){
      const arc=a.solid(new a.T.TorusGeometry(.42+i*.42,.045,8,32,1.84),i%2?green:sky,[0,0,.12],1,'鲸声')
      arc.rotation.z=-.92
      a.move(arc,2,[1.46,0,.12])
    }
    a.animate(2,t=>w.rotation.z=.19*t)
  }),
  talk('树需要的三样东西','Fresh air.|浅色小球随风飘过，表示空气。','Water.|蓝色水滴落在树根附近。','Sunlight.|阳光照下来，把三种需要和树结出的果实分开。',a=>{
    a.tree(0,-1.73,0,1.06)
    for(const i of range(4)){
      a.move(a.ball(-3.53,i*.51-.39,.12,.094,cream,0,'air'),0,[-1.13,.41*i,.12],.24)
      a.move(a.ball(1.36+i*.41,.83,.18,.129,sky,1,'water'),1,[.19+.38*i,-1.49,.21])
    }
    a.move(a.ball(3.11,.17,0,.522,gold,2,'sun'),2,[2.84,1.58,0])
  }),
  talk('同一个词可以是物品也可以是动作','A plant.|看手边的一棵植物。这个词说的是物品。','Plant it here.|同样的词放到句首，是让人把它种下。','Water it.|浇水也是动作。请把这两个动作按先后说出来。',a=>{
    a.actor(-2.76,-.47,gold,0,'种树人')
    const sapling=a.tree(-1.41,.18,0,.66)
    a.drum(1.06,-1.51,0,1.31,.34,wood,0,'土')
    a.move(sapling,1,[1.06,-1.32,-.21],.49)
    for(const i of range(5))a.move(a.ball(-.56,.96,.41,.127,sky,2,'浇水'),2,[.43+i*.22,-1.29,.23],i*.124)
  }),
  talk('从花到果实怎么复述','I see flowers.|先看到的是花，数数有几朵。','Small apples grow.|花谢后，有的地方长出了小果子。','The apples are big now.|后来苹果长大了，注意现在和以前的差别。',a=>{
    a.tree(0,-1.82,0,1.31)
    for(const [x,y] of [[-1.04,.45],[.25,1.21],[1.19,.3]]){
      const f=flower(a,x,y,0,cream)
      const apple=a.fruit(x,y,1)
      a.animate(1,t=>f.scale.setScalar(.5*(1-t)))
      a.animate(2,t=>{apple.scale.setScalar(.48+.62*t)})
    }
  }),
  talk('用树的口气说谁给谁','They help me.|左边是照料树的人。这句话里的我是树。','I give them apples.|苹果从树上送到人手里。这次给东西的是树。','We help each other.|两次方向相反，讲的是互相帮助。',a=>{
    a.tree(1.76,-1.58,0,1.21)
    a.actor(-2.29,-.37,blue,0,'照料者')
    a.move(cup(a,-1.68,.46,0,sky,'water'),0,[.42,-.71,.18])
    a.move(a.fruit(1.81,.61,1),1,[-1.72,-.51,.61],.81)
    for(const d of [-1,1])a.move(a.ball(1.46*d,1.51+.36*d,.16,.114,green,2,'互相帮助'),2,[-1.46*d,1.51+.36*d,.16])
  }),
  talk('红色横杠告诉我们什么','Red.|先认出红色和中间的白色横杠。','No entry.|例子里的标志表示禁止进入。看小车停在哪里。','Stop here.|颜色和图案配合起来传达意思。',a=>pass(a,false)),
  talk('绿色箭头传达的意思','Green.|找出绿色和向右的箭头。','Go ahead.|在这组示意图中，绿色表示可以通行。','Follow the arrow.|小车沿箭头前进。换个图案，要重新判断。',a=>pass(a,true)),
  talk('蓝色例子中的再次使用','A blue sign.|课堂用蓝色的循环符号表示重复使用。','Use this cup.|先用这个杯子，再把它洗干净。','Use it again.|把原来的杯子拿回来再用，听清末尾表示再次的词。',a=>{
    const mug=cup(a,-2.53,-.25,0,green,'同一只杯子')
    a.ring(.59,.49,0,1.17,blue,0,'重复使用',.13)
    a.box(2.76,-1.07,0,1.79,.61,1.16,sky,1,'清洗')
    a.actions.push((s,t)=>{mug.position.x=-2.53+5.21*(s===0?0:s===1?t:1-t)})
    a.move(a.ball(.58,1.67,.19,.181,cream,2,'回到原处'),2,[-1.28,.43,.35],.24)
  }),
  talk('黄色提醒要结合图案','Yellow.|先看黄色的三角形。','Be careful.|里面出现了感叹号，提醒我们当心。','Look again.|比较旁边的黄色花朵。同一种颜色在不同场合意思不同。',a=>{
    a.path([[-3.33,-1.31],[-1.51,1.97],[.31,-1.31],[-3.33,-1.31]],gold,0,.156,'黄色边框')
    a.move(a.box(-1.51,1.61,.18,.21,.99,.25,cream,1,'提醒'),1,[-1.51,.37,.18])
    a.ball(-1.51,-.58,.22,.145,cream,1,'感叹号')
    a.move(flower(a,3.4,.81,2,gold),2,[2.33,.66,.31])
  })
]
