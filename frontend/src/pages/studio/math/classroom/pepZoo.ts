import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,red,cream,navy,blue,wood,pi,range } from './stage.ts'
import { fish,pet } from './englishThree.ts'
import { bird } from './recognitionPinyin.ts'
import { word } from './pepPeople.ts'

type Stage=Parameters<LessonScene>[0]
const orange=0xff913a, slate=0x94b6c7, rust=0xcd5724
export function face(a:Stage,kind:string,x:number,y:number,s:number){
  if(kind==='cat'||kind==='dog')return pet(a,x,y,s,kind==='cat')
  const g=a.group(x,y,0,s,kind)
  const c=kind==='elephant'?slate:kind==='fox'||kind==='tiger'?orange:kind==='red panda'?rust:
    kind==='lion'?gold:kind==='monkey'?wood:cream
  const bear=kind.endsWith('panda')
  if(kind==='lion')for(const i of range(12))g.add(a.ball(.88*Math.cos(i*pi/6),.88*Math.sin(i*pi/6),-.14,.35,wood))
  g.add(a.ball(0,0,0,.83,c))
  for(const d of [-1,1]){
    if(kind==='rabbit'){
      const ear=a.ball(d*.36,.95,0,.22,cream)
      ear.scale.y=3.21;g.add(ear)
      const inner=a.ball(d*.36,.95,.13,.13,0xffb1be)
      inner.scale.y=4;g.add(inner)
      a.animate(1,t=>ear.rotation.z=inner.rotation.z=-d*.23*Math.sin(pi*t))
    }else if(kind==='fox'||kind==='red panda'){
      const ear=a.solid(new a.T.ConeGeometry(.34,.82,4),c,[d*.57,.79,0],0)
      ear.rotation.z=-d*.34
      g.add(ear,a.ball(d*.46,-.24,.46,.34,cream))
    }else if(kind==='elephant'){
      const ear=a.ball(d*.83,.11,0,.61,slate)
      ear.scale.y=1.4;g.add(ear)
      a.animate(1,t=>ear.rotation.y=d*.87*Math.sin(3*pi*t))
    }else g.add(a.ball(d*(kind==='monkey'?.86:.61),kind==='monkey'?.13:.58,0,.32,bear?navy:c))
    if(bear||kind==='monkey'){
      const patch=a.ball(.31*d,.14,.69,.243,kind==='panda'?navy:cream)
      patch.scale.y=1.25;patch.rotation.z=-d*.39;g.add(patch)
    }
    g.add(a.ball(.31*d,.14,bear||kind==='monkey'?.94:.77,.085,kind==='panda'?cream:navy))
    if(kind==='tiger'){
      for(const h of [-.24,.07,.38])g.add(a.rod([d*.8,h,0],[d*.53,h-.1,.64],.052,navy))
      g.add(a.rod([d*.18,.79,.17],[d*.11,.44,.71],.055,navy))
    }
  }
  if(kind==='elephant'){
    const trunk=a.group(0,-.09,.73)
    for(const i of range(14))trunk.add(a.ball(Math.max(i-8,0)*.11,-.12*Math.min(i,8)+.02*(i-8>0?(i-8)**2:0),.14,.23-.006*i,slate))
    g.add(trunk);a.animate(2,t=>trunk.rotation.z=.66*t)
  }else g.add(a.ball(0,-.26,.75,.29,cream),a.ball(0,-.14,1.01,.11,kind==='rabbit'?red:navy))
  return g
}
function compare(first:string,next:string,part:number[],focus=true):LessonScene{
  return a=>{
    const main=face(a,first,-1.84,0,0)
    a.animate(0,t=>main.rotation.y=(1-t)*1.21)
    a.ring(-1.84+part[0],part[1],1.24,part[2],gold,1,first)
    a.move(face(a,next,3.41,0,2),2,[1.84,0],.36)
    const marker=a.ring(focus?-1.84:1.84,-1.58,0,1.17,sky,2,focus?first:next)
    marker.rotation.x=1.31
  }
}
function pool(a:Stage){
  a.drum(0,-1.37,0,3.72,.16,blue,0,'water')
  a.move(fish(a,-2.59,.09,0),0,[2.14,.14],.51)
  a.move(a.size(fish(a,-2.94,-.69,1),.67),1,[.24,-.57],.27)
  a.move(a.size(fish(a,-2.71,1.15,2),.73),2,[-1.92,.82])
}
function park(a:Stage,walk:boolean){
  for(const d of [-1,1])a.drum(1.21+d*1.81,-.16,-.75,.19,3.07,wood,0,'gate')
  a.box(1.21,1.56,-.75,4.16,.81,.32,green,0,'gate')
  a.label('ZOO',[1.21,1.56,-.51],0,.71)
  a.move(a.actor(-3.36,-.37,red,0,'visitor',1.09),1,[walk?1.21:-1.59,-.37,.89],.34)
  for(const [i,name] of ['panda','tiger'].entries())a.size(face(a,name,1.21+(i?1:-1)*.99,.17,2),.61)
}
function giraffe(tall:boolean):LessonScene{
  return a=>{
    const g=a.group(-1.32,-.82,0,0,'giraffe')
    g.add(a.ball(0,0,0,.67,gold),a.rod([.36,.15,0],[.68,2.35,0],.23,gold),a.ball(.75,2.35,0,.53,gold),a.ball(1.19,2.18,.17,.28,cream),a.ball(.9,2.42,.51,.076,navy))
    for(const d of [-1,1]){
      g.add(a.drum(d*.4,-.54,0,.126,1.18,gold),a.drum(.74+d*.18,2.88,0,.059,.39,wood),a.ball(.74+d*.18,3.09,0,.097,wood))
    }
    for(const i of range(4))g.add(a.ball(.45+.065*i,.65+.39*i,.17,.096,wood))
    a.animate(0,t=>g.rotation.y=.58*(1-t))
    a.tree(1.69,-1.91,1,1.54)
    if(tall){
      a.move(a.actor(-3.68,-.92,blue,1,'child',.84),1,[-3.06,-.92])
      a.path([[-3.18,.12,.34],[-2.36,.12,.34],[-2.36,2.36,.34],[-.95,2.36,.34]],sky,2,.034,'tall')
    }else{
      a.move(a.ball(.88,1.67,1,.22,green,2,'leaf'),2,[.16,1.36,1])
      a.animate(2,t=>g.rotation.z=-.11*t)
    }
  }
}
export const zooWords:Entry[]=[
  word('like','喜欢','看左边的小猫，想一想你喜欢它吗？','I like cats.','先说我喜欢，再说喜欢的动物。泛指小猫时用复数。','Do you like dogs?','小狗也来了。蓝圈指向小狗，换你回答。',compare('cat','dog',[0,-.12,1.18],false)),
  word('dog','狗','长耳朵垂在脸的两边。','a dog','看看圈出的耳朵。跟读一只狗。','The dog is on the left.','和尖耳朵的小猫比一比，左边的是小狗。',compare('dog','cat',[.76,-.07,.58])),
  word('pet','宠物','看看这只家里养的小狗。宠物是动物和人的一种关系。','my pet','金圈里的小狗是我的宠物。','Cats can be pets too.','猫也可以做宠物。注意句末表示也的词。',compare('dog','cat',[0,0,1.22],false)),
  word('cat','猫','小猫有尖耳朵，鼻子旁边有胡须。','a cat','看看金圈里的胡须，跟读一只猫。','Is it a cat or a rabbit?','看蓝圈上方，是猫还是兔子？看看耳朵再回答。',compare('cat','rabbit',[.67,-.22,.37])),
  word('fish','鱼','一条鱼游过来。这里说的是水里游的鱼。','two fish','来了第二条，听一听，说两条鱼时这个词没有变。','I see three fish.','又来了一条。说出一共看见几条鱼。',pool),
  word('bird','鸟','留意翅膀扇动的样子。单词结尾短促收住。','a blue bird','颜色放在鸟的前面。这只蓝色的鸟飞向哪里？','The bird is in the tree.','小鸟停在树上，试着说说它的位置。',a=>{
    const b=bird(a,-3.28,-.7,sky)
    a.animate(0,t=>b.position.set(-3.28+1.3*t,-.7+1.86*t,.2))
    a.tree(2.31,-1.83,1,1.47)
    a.animate(2,t=>{b.position.x+=3.96*t;b.position.y+=-.34*t+.73*Math.sin(pi*t);b.position.z+=.65*t})
  }),
  word('rabbit','兔子','头顶竖着两只长耳朵，听第一拍的重音。','long ears','金圈标出一只长耳朵。数一数有几只。','A rabbit has long ears.','和旁边的小猫比较，用长耳朵说出兔子的特点。',compare('rabbit','cat',[.38,1.04,.63])),
  word('go','去','红衣服的小朋友准备出发。听末尾滑动的元音。','Go to the zoo.','小朋友穿过大门，说去哪里要带上地点。','Let us go together.','两只动物露面了。试着邀请同伴一起去。',a=>park(a,true)),
  word('zoo','动物园','听开头，声带振动。观察大门上的英文。','at the zoo','小朋友来到了动物园。跟读表示地点的短语。','What can you see at the zoo?','仔细看门里面，试着说出两种动物的名字。',a=>park(a,false)),
  word('fox','狐狸','看狐狸的尖耳朵，听末尾两个紧连的辅音。','a fox','圈出狐狸的耳朵，注意它的形状。','A fox and a dog.','比较两种动物的耳朵。先说狐狸，再说狗。',compare('fox','dog',[.58,.86,.39])),
  word('Miss','老师的称呼','用这个称呼向女老师问好时，开头字母大写。','Miss Lin','把老师的姓放在称呼后面。','Good morning, Miss Lin.','同学走到老师面前，用完整的句子问早。',a=>{
    a.actor(1.42,-.14,green,0,'Miss Lin',1.36)
    a.label('Miss',[.75,1.96],0,.65);a.move(a.label('Lin',[3.52,1.96],1,.65),1,[2.22,1.96])
    a.move(a.actor(-3.42,-.58,gold,2,'pupil',.93),2,[-.89,-.58],.22)
  }),
  word('panda','大熊猫','白脸、黑耳朵，听重音落在第一拍。','a panda','找找圈出的黑眼圈，说一只大熊猫。','The panda is black and white.','看看两种动物的毛色，蓝圈上方是黑白相间的大熊猫。',compare('panda','red panda',[.32,.13,.32])),
  word('red panda','小熊猫','红褐色的脸、白色的眉斑。两个词合起来指小熊猫。','a red panda','看白色的脸颊。小熊猫是另一种动物。','Is that a baby panda?','左边的小熊猫和右边的大熊猫不同。它并非大熊猫的幼崽。',compare('red panda','panda',[.46,-.28,.36])),
  word('cute','可爱的','看圆脸的小兔子。这个词用来夸它可爱。','a cute rabbit','把可爱的放在兔子前面，听听这个词里的长音。','The panda is cute too.','蓝圈移到大熊猫下面。说说它也很可爱。',compare('rabbit','panda',[0,0,.92],false)),
  word('monkey','猴子','圆耳朵向两边突出。读时第一拍重，第二拍轻。','a monkey','金圈里是猴子的圆耳朵。','I see a monkey and a tiger.','左边猴子，右边老虎。用一个连接词把它们连起来。',compare('monkey','tiger',[-.86,.12,.37])),
  word('tiger','老虎','橙色的脸上有深色条纹。听开头的送气声。','a tiger','看看圈出的条纹。再说一遍老虎的英文。','Which one is the tiger?','右边有一圈鬃毛，左边有条纹。找出老虎。',compare('tiger','lion',[.66,.1,.39])),
  word('elephant','大象','观察两边的大耳朵。读这个词时第一拍最重。','big ears','大耳朵扇动起来了。试着说出这对耳朵的特点。','An elephant has a long trunk.','鼻子卷起来了。说一头大象，注意开头元音前的冠词。',compare('elephant','monkey',[.88,.09,.67])),
  word('lion','狮子','观察这只雄狮脸周围的鬃毛。','a lion','看看金圈里的鬃毛。读这个词时从第一拍滑向第二拍。','Is it a lion?','看看蓝圈上方的动物，能根据鬃毛回答吗？',compare('lion','tiger',[-.84,.25,.44])),
  word('animal','动物','看看第一只动物，先说它的名字。','an animal','泛指一只动物时，单词以元音开头，听前面的冠词。','They are animals.','兔子和大象都属于动物，听末尾复数的变化。',compare('rabbit','elephant',[0,0,1.15],false)),
  word('giraffe','长颈鹿','脖子高高的，身上有斑点。读这个词，重音靠后。','a giraffe','旁边长着树，长颈鹿能够到树叶吗？','The giraffe eats leaves.','抬起长脖子，够到树上的叶子。跟读这句话。',giraffe(false)),
  word('tall','高的','观察长颈鹿从脚到头的高度。','a tall tree','看看旁边的树。形容树很高，也能用这个词。','The giraffe is tall.','蓝线标出了高度差。用一句话说出长颈鹿的特点。',giraffe(true)),
  word('fast','快的','两位选手从同一条起跑线出发。','Run fast!','同时开始，留意谁在相同时间内跑得远。','The rabbit is fast.','兔子先到了终点。这个词可以说跑得快，也可以形容兔子快。',a=>{
    for(const x of [-3.19,3.19])a.rod([x,-1.61,-.31],[x,2.04,-.31],.036,cream,0,x<0?'start':'finish')
    for(const [i,name] of ['rabbit','dog'].entries()){
      const y=i?-.83:1.01
      const g=a.size(face(a,name,-3.19,y,0),.56)
      a.animate(1,t=>g.position.set(-3.19+(i?3.87:6.38)*t,y+.23*Math.abs(Math.sin(pi*4*t)),0))
    }
    a.ring(3.19,1.16,.91,.87,gold,2,'fast')
  }),
]
