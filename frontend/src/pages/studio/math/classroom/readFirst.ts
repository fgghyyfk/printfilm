import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { flag } from './chineseOne.ts'
import { bird } from './recognitionPinyin.ts'
import { face,field,flame,grain,hand,posture } from './recognitionOne.ts'
import { bamboo } from './recognitionAutumn.ts'
import { cattle,jump as rabbit } from './recognitionTales.ts'
import { revealCharacter } from './writingOne.ts'

type Stage=Parameters<LessonScene>[0]

export const readFirst:[string,Entry[]][]=[
  ['我上学了',[
    ['从我到我们','个人 一个小朋友介绍自己时，说的是我。','集体 同学们走到一起，把自己和身边的伙伴合起来说，可以用我们。','说完整 一个人说，我是中国人。大家一起说，我们都是中国人。听一听前面加了哪个字。',together],
    ['像一家人一样相处','观察 来到学校，有的同学个子高，有的个子矮。','合作 大家有不同的长处。有人拿材料，有人帮忙搭好屋顶。','联系 家人之间互相关心。读到中华民族是一家，想想各族小朋友能怎样互相帮助。',littleHouse],
    ['从城楼认北京天安门','看外形 看红色的城墙和下面并排的门洞。','往上看 城楼的屋檐有上下两层，屋角微微翘起。','说地点 这是北京天安门的简化模型。先说地点，再用我爱开头，说一句完整的话。',gate],
    ['长江和黄河都是河流','读名 看两条从远处流来的大河。跟着读，长江，黄河。','找相同 两个名字里，一个带江，一个带河。它们都是我国的河流。','表达 先介绍长江，再介绍黄河。用我爱开头，把两句话连起来说。',rivers],
    ['用国名介绍自己的祖国','认识 看五星红旗，说说这是哪个国家的国旗。','全称 中国是简称。我们的祖国全称是中华人民共和国。','表达 先用简称说一句话，再用全称介绍自己的祖国。',country],
    ['听小鸟问上学的事','早晨 太阳出来了，花朵张开，像在对小朋友微笑。','问话 小鸟看到小朋友背着书包。想想小鸟为什么会问他去哪里。','回答 换成小朋友来回答。我去上学，要按时到校。轮流扮演小鸟和小朋友说一说。',schoolDay],
    ['认真听故事再讲给同学','先听 听故事时先看着讲故事的人，记住故事里出现了谁。','抓动作 小鸟落到树枝上，接着唱起歌。按顺序记下它做的两件事。','再讲 换成你来讲。先说是谁，再讲它先做了什么，后来又做了什么。',story],
  ]],
  ['第1单元',[
    ['天地人和你我他分组读','看第一组 头上是天，脚下是地，中间站着人。按这个顺序读第一组。','看第二组 说话时用你、我、他来称呼不同的人。','连读 两组三个字，组内一个一个读清楚，两组之间停一停。试试不看字，按图说出来。',groups],
    ['换一个人说话我是谁','先听 穿红衣的同学介绍自己，说我。穿蓝衣的同学在听，是你。','交换 现在穿蓝衣的同学开口了。谁要换成我？谁又成了你？','再试 他们都可以用他来介绍旁边的同学。和伙伴轮流说一句话，看看称呼怎样变。',pronouns],
    ['天地上下和日月今古','上下 先抬头看天空，再低头看大地。上和下是一对方向。','日月 白天看到太阳，夜晚想到月亮。古时候的人也看到过日月。','今古 把古时候和现在放在一起，读今古。说说上和下、今和古，各在比较什么。',past],
    ['用五个数读出歌谣的节奏','计数 看小球一个个落下，从一数到五。','配节奏 再读金、木、水、火、土。每说一个字，对应一次敲击。','试背 先数数，再读五个名字，接着想上下和今古。照这个次序背一背这首歌谣。',beats],
    ['田字格里的横中线和竖中线','外框 先看正方形的外框。中间横着的一条线叫横中线，分出上下。','竖中线 从上到下穿过中心的是竖中线，它把格子分成左右。','找中心 两条线相交的地方是中心点。指指左上格和右下格各在哪里。',grid(false)],
    ['在田字格里安排上字','定位 找到竖中线。上的第一笔是竖，写在竖中线附近。','短横 第二笔是短横，从竖画向右写。看看这一横在横中线的哪一边。','长横 最后一横长，托住上面的两笔。比较短横和长横伸出去的方向。',grid(true)],
    ['用口耳目说完整的话','用口 小朋友开口说话。把口和说话合在一起说，我用口说话。','用耳 同伴说话时，我们用耳朵听，听清他在说什么。','用目 目指眼睛。跟着小球看一看，再用我用什么做什么的句式说出来。',senses],
    ['手能做什么足能做什么','双手 看看手掌和手指。拿东西、写字，都要用到手。','双脚 足就是脚。走路要用脚，踢球也可以用脚。','分辨 同样是球，用手拍，用脚踢。试着选一个动作，让别人猜用的是手还是足。',handsFeet],
    ['站如松和坐如钟','站如松 松树的树干挺直。小朋友站好，身体也直直的。','坐如钟 坐下时，上身端正，像摆得稳稳的一口钟。','理解 如在这里是像的意思。站和坐是两种姿势，一个要挺拔，一个要稳当。',postures],
    ['行如风和卧如弓','行如风 行是走路。看小朋友轻快地走过，像一阵风吹来。','卧如弓 卧是躺下。看侧身躺着的人，身体和腿略微弯曲，像一道弧线。','比较 前面一句说走路轻快，后面一句说身体的形状。用手比一比这两种动作。',walkingRest],
    ['辨字 · 水流和水字','找形状 中间一股水一直向前流，旁边还有分开的水流。','看字 水字中间有竖钩，两旁的笔画向外分开。','联系 对照图和字，找找哪一笔在中间。说一说生活中在哪里见过水。',picture('水',1,stream)],
    ['辨字 · 火苗和火字','找形状 看烛芯上方的火苗，中间高，两边有细小的火光。','看字 找到火字上方的点和短撇，下面的撇和捺向两边展开。','联系 观察图里向上跳动的火苗。读火，试着说一个带火的词。',picture('火',2,flame)],
    ['辨字 · 田埂和田字','找外框 从上面看，一块农田周围有一圈田埂。','看里面 田字里面的一横一竖像交叉的田埂，把大格分成四小格。','辨认 指一指图中交叉的地方。试着把田字和这幅图连起来。',picture('田',[3,4],field)],
    ['辨字 · 谷穗和禾字','看植株 植株下面有直直的秆，上面有垂下来的谷穗。','看字 禾的第一笔是短撇，让人想到低垂的谷穗。','比较 把第一笔遮起来，剩下的部分像哪个字？再读一遍，禾苗的禾。',picture('禾',1,grain)],
    ['辨字 · 从长耳朵猜兔','观察 看一看，这只小动物耳朵长，尾巴短。','猜字 想到兔子，再找兔字。注意右下角小小的一点。','连线 把兔和长耳朵的小动物连起来。数一数，一共有几只兔？',picture('兔',-1,rabbit)],
    ['辨字 · 从羽毛和喙猜鸟','观察 有尖尖的嘴和一对翅膀，飞起来靠翅膀扇动。','猜字 这是鸟。看鸟字里面的小点，可以把它想成眼睛。','连线 把鸟和会飞的这幅图连起来。再找一找鸟字里面的点。',picture('鸟',[3],flying)],
    ['辨字 · 从竹节和竹叶猜竹','观察 一节一节的秆上，斜伸出细长的叶片。','猜字 这幅图画的是竹。看竹字左右两部分，起笔都是撇。','连线 把竹和有竹节的那幅图连起来，读竹子。',picture('竹',[1,4],bamboo)],
    ['辨字 · 从羊角猜羊','观察 小动物头上有角，身体上有卷卷的毛。','猜字 找到羊。上面的点和撇，可以帮助我们联想到一对角。','连线 把羊和有一对角的小动物连起来。再读山羊的羊。',picture('羊',2,cattle(true))],
    ['辨字 · 从树干和树枝猜木','观察 树干直直地向上长，树根向两侧分开。','猜字 木的中间是一竖，撇和捺向两边分开。','连线 用树干的位置找到木的竖画。想一想，木字上面再加一撇就变成了什么字？',picture('木',[2],trunk)],
    ['辨字 · 从网眼猜网','观察 看交错的细绳，中间有一个个空隙，叫网眼。','猜字 网字的外框里有两组交叉的笔画，可以让我们想到网眼。','连线 找到绳线交叉的地方，把它和网连起来。说说你在哪里见过网。',picture('网',-4,net)],
    ['和家人一起读故事书','选书 两个人各选一本想读的书，再商量今天先读哪本。','共读 一个人翻页，一个人看图讲。看到有趣的地方，停下来猜一猜。','轮换 交换角色，再讲下一页。说说哪一幅图让你印象最深。',reading(0)],
    ['在书架上挑一本图画书','找书 看看书架上不同颜色的书脊，选一本自己感兴趣的书。','看封面 把书拿下来，看看封面上画了什么，猜猜书里的故事。','翻一翻 翻到里面，发现了哪些新景物？说说你为什么想把这本书读下去。',reading(1)],
    ['看图当一次故事大王','开头 看第一幅图，一颗种子落到了泥土里。','经过 再看第二幅图，雨落下来，种子发芽了。','结尾 最后一幅图里，嫩芽长成了小树。按三幅图的先后顺序，把故事讲给同学听。',reading(2)],
    ['用拼音读出书中的生字','看图 这页书画着一座山，旁边的字不认识怎么办？','拼读 找到字上面的拼音，读山。开头翘舌，后面是前鼻韵母。','回读 把山放回高山这个词里，再看一看图，检查自己读得对不对。',reading(3)],
  ]],
]

function together(a:Stage){
  const group=a.actor(0,0,gold,0,'我')
  a.animate(0,t=>group.rotation.x=.24*Math.sin(pi*t))
  for(const i of range(4)){
    const d=i%2?1:-1
    a.move(a.actor(d*(3+i*.21),0,[blue,green,red,sky][i],1,'同学'),1,[d*(1.32+Math.floor(i/2)*1.28),0],.22)
  }
  a.path([[-3.42,-1.26],[-3.42,-1.62],[3.42,-1.62],[3.42,-1.26]],gold,2,.047,'我们')
  a.label('我们',[0,1.78],2)
  a.captions()
}
function littleHouse(a:Stage){
  for(const d of [-1,1]){
    const kid=a.actor(d*3.66,-.17,d===1?sky:gold,0,'同学',d===1?1.17:.84)
    a.move(kid,1,[d*2.34,-.17])
    a.move(a.box(d*2.35,-.47,.48,.39,1.83,.48,wood,0,'墙'),1,[d*1.24,-.47])
    a.move(a.rod([0,2.39,0],[d*1.74,1.36,0],.16,red,1,'屋顶'),1,[d*.87,.94])
  }
  a.move(a.actor(0,-.34,green,2,'伙伴',.77),2,[0,-.34,.36])
  a.captions()
}
function gate(a:Stage){
  a.box(0,-.78,0,7.68,1.37,1.71,0xc8442e,0,'城墙')
  for(const j of [-2,-1,0,1,2]){
    const r=j===0?.44:.29
    const opening=a.group(j*1.36,-1.07,.87,0,'门洞')
    opening.add(a.box(0,-.17,0,r*2,.42,.12,navy),a.drum(0,.04,0,r,.12,navy))
    opening.children[1].rotation.x=pi/2
  }
  a.box(0,-.048,0,7.83,.14,1.83,cream,0,'城台')
  for(const i of [0,1]){
    const roof=a.group(0,.14+i*.97,0,1,'屋檐')
    const w=3.64-i*.45
    roof.add(a.box(0,.32,0,2*w-1.22,.62,1.39,0xbe392f))
    for(const j of range(11))roof.add(a.drum((j-5)*(w-.71)/5,.33,.73,.064,.66,red))
    for(const d of [-1,1]){
      for(const k of range(13)){
        const u=k/12
        roof.add(a.rod([0,1.04-u*.47,-.76+1.81*u],[d*(w-.82+u*.81),1.08-u*.41,-.76+1.81*u],.086,gold))
      }
      roof.add(a.rod([d*w,.68,1.06],[d*(w+.31),.82,1.06],.064,gold))
    }
    a.animate(1,t=>roof.scale.y=t)
  }
  a.label('北京天安门',[0,-1.86],2,.53)
  a.captions()
}
function rivers(a:Stage){
  for(const i of [0,1]){
    const y=i?-.77:1.14
    const points=range(48).map(j=>[-3.94+j*.166,y+.38*Math.sin(j*.22+i*2),.16*Math.sin(j*.25)])
    a.path(points,i?gold:sky,i,.199,'河流示意，非地图')
    const boat=a.group(0,0,0,i,'船')
    boat.add(a.box(0,0,0,.59,.19,.38,wood),a.box(0,.18,0,.28,.21,.24,cream))
    const curve=new a.T.CatmullRomCurve3(points.map(p=>new a.T.Vector3(...p)))
    a.animate(i,t=>{boat.position.copy(curve.getPointAt(t));boat.position.y+=.23})
    a.label(i?'黄河':'长江',[-2.49,y-.73],2,.52)
  }
  a.captions()
}
function country(a:Stage){
  flag(a,0,0,-1.52)
  a.label('中国',[2.03,1.31],0)
  a.label('中华人民共和国',[1.96,.55],1,.49)
  for(const d of [-1,1])a.move(a.actor(1.91+d*1.41,-.81,d<0?gold:green,2,'小朋友',.69),2,[1.91+d*.56,-.81])
  a.captions()
}
function schoolDay(a:Stage){
  a.move(a.ball(-3.21,-.23,-.41,.51,gold,0,'太阳'),0,[-3.21,1.66])
  a.drum(-2.89,-.74,0,.063,1.35,green,0,'花茎')
  for(const j of range(5))a.ball(-2.89+.33*Math.cos(j*2*pi/5),.33*Math.sin(j*2*pi/5),0,.31,red,0,'花瓣')
  const b=a.size(bird(a,-1.51,1.36,gold),.67)
  b.userData.phase=1
  a.move(b,1,[0,1.15])
  const child=a.actor(-.89,-.59,sky,1,'背书包',.69)
  child.rotation.y=1.34
  child.add(a.box(0,.03,-.47,.84,1.07,.51,red))
  a.size(a.building(2.78,-.49,blue,2,'学校'),.98)
  a.move(child,2,[2.44,-.68,.71],.24)
  a.captions()
}
function story(a:Stage){
  for(const d of [-1,1]){
    const p=a.actor(3.21*d,-.38,d<0?sky:gold,0,d<0?'讲故事':'听故事',.91)
    p.rotation.y=-1.17*d
  }
  const book=a.book(-2.51,-.66,.51,green,0,'故事书')
  a.move(book,2,[2.51,-.66],.38)
  a.rod([-1.79,.51,0],[1.36,.3,0],.11,wood,1,'树枝')
  const b=a.size(bird(a,-1.61,1.59,cream),.81)
  b.userData.phase=1
  a.move(b,1,[0,.83])
  for(const j of range(3))a.ring(1.42+j*.27,1.21,0,.14+j*.067,sky,1,'鸟叫声')
  a.captions()
}
function groups(a:Stage){
  a.box(0,-.96,-.41,7.66,.32,1.72,green,0,'地')
  a.move(a.ball(-2.78,.31,-.44,.56,gold,0,'天'),0,[-2.78,1.56])
  for(const [i,v] of [...'你我他'].entries()){
    const x=(i-1)*1.61
    a.actor(x,.04,[green,sky,red][i],i===1?0:1,v,.78)
    a.label(v,[x,-1.57],1)
  }
  a.label('天地人',[.41,1.68],2)
  a.captions()
}
function pronouns(a:Stage){
  for(const [i,c] of [red,sky,gold].entries()){
    const x=[-2.57,0,2.57][i]
    a.actor(x,.16,c,0,'同学')
    const name=a.label('我你他'[i],[x,-1.39],i===2?2:0,.65)
    if(i<2)a.move(name,1,[-2.57-x,-1.39],i?.29:-.28)
  }
  const speaker=a.ring(-2.57,.81,.62,.56,gold,0,'正在说话的人')
  a.move(speaker,1,[0,.81],.64)
  a.captions()
}
function past(a:Stage){
  a.box(-2.11,-1.37,0,3.91,.23,1.46,green,0,'地面')
  a.move(a.ball(-2.14,0,0,.62,gold,0,'太阳'),0,[-2.14,1.5])
  a.drum(-2.18,-.71,0,.96,1.07,wood,1,'以前的房屋')
  a.solid(new a.T.ConeGeometry(1.46,1.13,10),gold,[-2.18,.34,0],1,'屋顶')
  a.ball(2.08,1.55,0,.57,cream,1,'月亮')
  for(const i of range(3)){
    const x=.91+1.11*i
    const house=a.box(x,-.36,0,.91,1.33+i*.36,1,sky,2,'现在的楼房')
    a.animate(2,t=>house.position.y=-1.23+(.665+i*.18)*t)
    for(const j of range(3))a.box(x,-1.01+j*.39,.53,.49,.19,.079,cream,2,'窗')
  }
  a.captions()
}
function beats(a:Stage){
  for(const i of range(5)){
    const x=(i-2)*1.64
    a.drum(x,-.31,0,.68,.84,red,0,'鼓')
    a.drum(x,.14,0,.71,.081,cream,0,'鼓面')
    const ball=a.ball(x,1.72,0,.24,gold,0,'第'+(i+1)+'拍')
    a.actions.push((s,t)=>{
      const u=Math.max(0,Math.min(1,5*t-i))
      ball.position.y=s===0?1.72-1.26*u:.46+1.21*Math.sin(pi*u)
    })
    a.label('一二三四五'[i],[x,-.27,.78],0)
    a.label('金木水火土'[i],[x,-1.38],1)
  }
  a.captions()
}
function grid(write:boolean):LessonScene{
  return a=>{
    a.box(0,.23,-.37,4.16,4.16,.24,cream,0,'田字格')
    a.path([[-2.04,.23],[2.04,.23]],red,0,.026,'横中线')
    a.path([[0,-1.81],[0,2.27]],red,write?0:1,.026,'竖中线')
    if(write){
      const positions=[[.03,1.78,0,-.93],[0,.49,1.17,.56],[-1.48,-.95,1.67,-.91]]
      for(const [i,[x,y,u,v]] of positions.entries()){
        const stroke=a.rod([x,y,.08],[u,v,.08],.079,navy,i,'第'+(i+1)+'笔')
        a.animate(i,t=>{stroke.scale.y=t;stroke.position.set(x+(u-x)*t/2,y+(v-y)*t/2,.08)})
      }
    }else{
      a.ball(0,.23,.09,.13,navy,2,'中心点')
      for(const d of [-1,1])a.label(d<0?'左上格':'右下格',[d,-d+.23,.08],2,.5,'#174b54')
    }
    a.captions()
  }
}
function senses(a:Stage){
  face('口')(a)
  const child=a.actor(-2.61,-.19,sky,0,'说话',1.23)
  child.rotation.y=1.08
  for(const i of range(4))a.move(a.ring(-1.69,.49,.21,.19+i*.064,gold,1,'听'),1,[-.48+i*.31,.39,.19])
  a.move(a.ball(.21,1.81,.57,.21,red,2,'看'),2,[3.46,1.73,.59],.42)
  a.captions()
}
function handsFeet(a:Stage){
  hand(a)
  const boot=a.group(-3.39,.44,0,1,'脚')
  boot.add(a.drum(0,0,0,.27,1.46,blue),a.box(.16,-.78,0,1.03,.39,.67,cream))
  a.animate(1,t=>boot.rotation.z=-.46+t*1.38)
  const ball=a.ball(-2.41,-.45,.47,.53,gold,1,'球')
  a.move(ball,1,[.64,-.41],.37)
  a.animate(2,t=>{if(t>0)ball.position.set(.64+.71*t,-.88+.52*Math.abs(Math.cos(4*pi*t)),.46)})
  a.captions()
}
function postures(a:Stage){
  a.drum(-3.06,-.33,0,.17,2.36,wood,0,'松树')
  for(const i of range(3))a.solid(new a.T.ConeGeometry(1.06-i*.22,1.36,8),green,[-3.06,.27+i*.63,0],0,'松树')
  a.actor(-1.19,-.24,sky,0,'站直')
  posture(false)(a)
  a.solid(new a.T.CylinderGeometry(.29,.64,1.17,16),gold,[.39,.49,0],1,'钟')
  a.ball(.39,-.14,0,.144,wood,1,'钟舌')
  a.label('如　像',[.09,1.79],2)
  a.captions()
}
function walkingRest(a:Stage){
  const child=a.actor(-3.61,-.03,sky,0,'行走')
  child.rotation.y=1.19
  a.move(child,0,[-1.39,-.03],.24)
  for(const j of range(3))a.path([[-3.81,.27-j*.36],[-2.54,.27-j*.36]],cream,0,.026,'风')
  a.box(2.27,-.81,0,3.81,.27,1.42,wood,1,'床')
  a.ball(1.09,-.19,.16,.48,0xffc59a,1,'头')
  a.rod([1.54,-.16,0],[2.44,.04,0],.32,red,1,'躯干')
  a.rod([2.39,.02,0],[2.97,-.47,0],.16,blue,1,'大腿')
  a.rod([2.97,-.47,0],[3.71,-.31,0],.15,blue,1,'小腿')
  a.path(range(27).map(i=>[.91+i*.117,.62+.68*Math.sin(i*pi/26)]),gold,2,.051,'弯弯的弧线')
  a.captions()
}
function picture(c:Parameters<typeof revealCharacter>[1],focus:number|number[],model:LessonScene):LessonScene{
  return a=>{
    model(a)
    revealCharacter(a,c,focus,-2.21,1)
    const ball=a.ball(-2.21,-1.67,.64,.1,gold,2,'图和字连线')
    a.path([[-2.21,-1.67,.61],[2.21,-1.67,.61]],gold,2,.039,'图和字连线')
    a.move(ball,2,[2.21,-1.67])
    a.captions()
  }
}
function stream(a:Stage){
  for(const d of [-1,0,1]){
    const coords=range(25).map(i=>[2.23+d*(.31+i*.046)+.18*Math.sin(i*.31),1.95-i*.131,0])
    a.path(coords,blue,0,.14,'水流')
    const droplet=a.ball(0,0,.17,.13,sky,0,'波纹')
    a.animate(0,t=>droplet.position.fromArray(coords[Math.round(t*24)]))
  }
}
function flying(a:Stage){
  a.move(bird(a,1,.13,cream),0,[2.71,.53],.68)
}
function trunk(a:Stage){
  const tree=a.tree(2.21,-.88)
  a.animate(0,t=>tree.scale.setScalar(.31+t*.72))
  for(const d of [-1,1])a.rod([2.21,-.67,-.66],[2.21+d*.87,-1.25,-.62],.094,wood,0,'树根')
}
function net(a:Stage){
  const frame=a.group(2.21,.31,0,0,'绳网')
  for(const d of [-1,1]){
    frame.add(a.box(1.46*d,0,0,.11,3.02,.11,wood),a.box(0,1.46*d,0,3.02,.11,.11,wood))
    for(const i of range(7)){
      const k=i*.41
      frame.add(a.rod([-1.46*d,1.46-k,0],[(1.46-k)*d,-1.46,0],.03,cream))
      if(i)frame.add(a.rod([1.46*d,-1.46+k,0],[(k-1.46)*d,1.46,0],.03,cream))
    }
  }
  a.animate(0,t=>frame.rotation.y=1.26*(1-t))
}
function reading(n:number):LessonScene{
  return a=>{
    if(n===0){
      a.actor(-2.41,.11,blue,0,'家人',1.33)
      a.actor(2.39,-.42,gold,0,'小朋友',.84)
      const book=a.book(-1.59,.04,.67,green,0,'故事书')
      a.book(1.92,-.91,.7,red,0,'另一本书')
      a.actions.push((s,t)=>{book.position.x=s===0?-1.59:s===1?-1.59*(1-t):1.59*t;book.rotation.x=s===1?1.61*t:s===2?1.61:0})
    }else if(n===1){
      a.box(-2.04,-1.23,0,4.16,.19,1.32,wood,0,'书架')
      for(const j of range(7)){
        const book=a.box(-3.79+j*.55,.11,0,.46,2.41,1.68,[gold,sky,red,green][j%4],0,'书脊')
        if(j===3)a.animate(1,t=>{book.position.set(-2.14+t*4.21,.11,t*.71);book.rotation.y=t*pi/2})
      }
      a.ball(2.09,.56,1.04,.44,gold,1,'封面上的太阳')
      a.tree(.75,-1.31,2,.69).position.z=1.23
    }else if(n===2){
      for(const i of range(3)){
        const x=(i-1)*2.71
        a.box(x,-1.24,0,2.33,.3,1.46,wood,i,'泥土')
        if(i===0)a.move(a.ball(x,.73,0,.24,gold,0,'种子'),0,[x,-1.11,.52])
        else{
          if(i===1)for(const k of range(6))a.move(a.ball(x+(k%3-1)*.52,1.81,0,.106,sky,1,'雨滴'),1,[x+(k%3-1)*.52,.81-k*.18])
          const tree=a.tree(x,-1.08,i)
          a.animate(i,t=>tree.scale.setScalar((i===1?.36:1.16)*t))
        }
      }
    }else{
      a.box(0,.27,0,6.78,3.71,.36,cream,0,'图画书')
      a.box(0,.27,.24,.11,3.71,.16,wood,0,'书脊')
      for(const i of [-1,0,1])a.solid(new a.T.ConeGeometry(.79,i?1.39:2.41,5),green,[-1.64+i*.81,i?-.31:.18,.43],0,'山峰')
      a.label('山',[1.71,.28,.38],0,1.07,'#15384a')
      a.label('shān',[1.71,1.16,.38],1,.59,'#14654e')
      a.label('高山',[1.71,-.88,.38],2,.54,'#15384a')
    }
    a.captions()
  }
}
