import type { Entry } from './books.ts'
import { type LessonScene, sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { pair } from './gardenSix.ts'

type Stage=Parameters<LessonScene>[0]

export const gardenEight:[string,Entry[]][]=[
  ['第8单元',[
    ['辨字 · 牛和羊怎样归类','牛 牛的几笔连成一个整体，竖从中间穿过。','羊 羊字的三横也被一竖穿在了一起。','归类 和口一样，牛和羊都属于独体字。试试找出别的独体字。',pair('牛',0,'羊',0,'独体字','独体字')],
    ['辨字 · 爪和白看整体','爪 爪子伸出来了。爪字几笔连在一起，看成一个整体。','白 白字里面有横，上面有短撇，也要看成一个整体。','连线 爪和白都能跟口分到一起，它们都是独体字。',pair('爪',0,'白',0,'爪子','白云')],
    ['辨字 · 只和花分上下','找上部 一只鸟的只，上面是口，下面还有两笔。','看花 花字上面是草字头，下面是化。','归类 上面一部分，下面一部分。两个字都能按上下结构来分。',pair('只',3,'花',3,'上面是口','上面是艹')],
    ['辨字 · 叶和作分左右','看叶 叶子左边的口窄，右边是十。','看作 作业的作，左边是单人旁，右边还有一部分。','归类 用手从中间竖着划一下。这两个字都能分成左和右两部分。',pair('叶',3,'作',2,'左右结构','左右结构')],
    ['辨字 · 拼音两个字怎样连线','拼 拼字的提手旁写在左边，和叶字一样是左右结构。','音 音的上面是立，下面是日。它和花一样是上下结构。','选择 读拼音。两个字挨在一起，归类时却要分别找不同的伙伴。',pair('拼',3,'音',5,'拼和叶','音和花')],
    ['果皮和树皮在什么地方','果皮 苹果的外面裹着一层果皮。','树皮 树干外面也包着一层，叫树皮。','共同点 看看里面和外面。这两个词里的皮都指外面的一层。',peel],
    ['算加法和想办法','加法 两个苹果又添一个，用加法算，一共三个。','办法 怎样一次把它们带走？找一个篮子，这是一个办法。','区别 加法是一种算法，办法是解决问题的做法。试用这两个词各说一句话。',basket],
    ['回来和回答表示什么动作','回来 小朋友从远处走到我身旁，我可以说，他回来了。','问话 我问，你带来了什么？对方听见了这个问题。','回答 他举起书说，我带来了一本书。这次的回用在回答里，表示答话。',reply],
    ['许多和不许的许','许多 枝头挂满了苹果，数量很多，可以说许多。','不许 看见不许采摘的标志，伸出去的手就要收回来。','辨义 不许就是不允许。试着连起来说，树上有许多苹果，公园里不许采摘。',orchard],
    ['到处和四处怎样用','到处 花园里，这里有花，那里也有花。到处都开着花。','四处 蝴蝶从一朵飞到另一朵，四处寻找花蜜。','替换 把到处开花换成四处开花，意思很接近。这里的四处不只指四个地方。',butterfly],
    ['方向和地方有什么不同','方向 看路标，箭头指向右边。它告诉我们往哪个方向走。','地方 沿着路走过去，就到了公园。公园是一个地方。','运用 指一指要往哪个方向走，再说一说要去什么地方。',destination],
    ['给家人写一句新年祝福','称呼 想想贺卡要送给谁。送给爷爷，就在开头写爷爷。','祝愿 接下来写自己的心愿。祝您新年快乐，身体健康！','检查 读一遍，检查称呼和句末标点。在下面写上自己的名字。',greeting(false)],
    ['给朋友写合适的祝福','对象 这张卡片要给爱踢球的朋友。想想他最喜欢做什么。','内容 可以写，小山，祝你新的一年踢进更多的球！','修改 读给自己听。换一个朋友，试着把心愿也换成他喜欢的事。',greeting(true)],
    ['辨字 · 月和风先写哪里','月 月字先写外面的撇和横折钩，再写里面的两横。','风 风字先写撇和横斜钩，再写里面的撇和点。','归纳 先写外面，再写里面。用手比画一下两个字的第二笔。',pair('月',2,'风',2,'先外后内','先外后内')],
    ['辨字 · 小和水先写哪里','小 小字先写中间的竖钩，再写左边和右边的点。','水 水字也先写竖钩。接着写左边的横撇，再写右边的撇和捺。','归纳 先中间，后两边。指一指这两个字的第一笔。',pair('小',1,'水',1,'先写中间','先写中间')],
    ['秋叶为什么离开树枝','找季节 李峤的诗里，三秋让我们想到秋天。看看枝头变黄的树叶。','看变化 树叶脱离了树枝，打着转儿飘向地面。','读诗 读解落三秋叶。试着用手比画叶子被风吹落的样子。',leaves],
    ['二月花开的画面','找季节 农历二月是春天。看看枝头还没张开的花苞。','看变化 春风吹来，花瓣渐渐张开了。','对比 秋天的叶子落下来，春天的花朵开起来。同样写风，季节和景物都变了。',bloom],
    ['过江千尺浪的夸张','江面 没起风时，江面比较平静。','起浪 风吹过江面，浪头一个接一个地升高。','想象 千尺浪是夸张的说法，让我们感受到风大浪高。读的时候可以有力些。',waves],
    ['竹林为什么一起弯腰','竹林 看一排排竹子直直地立着。诗里的万竿说的是竹子很多。','倾斜 风吹进竹林，竹梢纷纷向一边倾斜。','推断 诗句中没有直接说出风，看到竹子斜了，我们也能想到风。再找找前面三幅画的线索。',bamboo],
    ['让圆南瓜滚起来','看形状 这个南瓜很大，正面看上去接近圆形。','提办法 平路上把南瓜立稳，轻轻推一推，让它慢慢往前滚。','讲理由 这样可以少搬一段路。遇到石头或坡道时，想想这个办法还合适吗？',pumpkin(false)],
    ['滚南瓜还是用车运','遇到问题 小路上有一块石头，南瓜滚到这里就停住了。','换办法 请人帮忙，把南瓜放进小推车，推车绕开石头。','比较 说说两个办法各适合什么路面。还可以请谁来一起想办法？',pumpkin(true)],
    ['腊八到小年的日子','开头 读这首童谣，先抓住腊八这个日子。碗里面是腊八粥。','接着 顺着日子往后数，童谣唱到腊月二十三，提到了糖瓜。','再接 二十四扫房子。读出日期，让家人接着说做什么。各地过年的习惯可能不同。',festival(0)],
    ['从磨豆腐说到蒸馒头','准备 童谣里，二十五磨豆腐。看看圆圆的石磨怎么转。','接读 二十六买肉，二十七准备鸡。接下来二十八，面团慢慢发起来了。','押韵 二十九蒸馒头。把日子和事情连着读，听一听九和头的韵脚。',festival(1)],
    ['按日子复述春节童谣','年前 摆好过年的食物。想想准备食物以前，童谣里还有哪些活动？','除夕 童谣里唱到三十晚上，家人一起守岁。除夕是农历一年的最后一天。','年初 新年到了，初一初二走亲访友。按年前、除夕、新年的顺序再讲一遍。',festival(2)],
  ]],
]

function peel(a:Stage){
  const apple=a.group(-2.17,.16,0,0,'苹果的外皮')
  apple.add(a.ball(0,0,0,.94,cream),a.drum(0,.99,0,.064,.73,wood),a.ball(.29,1.21,0,.24,green))
  for(const d of [-1,1]){
    const skin=a.solid(new a.T.SphereGeometry(1,32,20,d<0?-pi/2:pi/2,pi),red,[-2.17,.16,0],0,'果皮')
    a.animate(0,t=>skin.position.x=-2.17+d*.71*t)
    const bark=a.solid(new a.T.CylinderGeometry(.87,.93,2.59,24,1,true,d<0?pi:0,pi),wood,[2.13,.24,0],1,'树皮')
    a.animate(1,t=>bark.position.x=2.13+d*.63*t)
  }
  a.drum(2.13,.24,0,.85,2.55,cream,1,'树干')
  for(const d of [-1,1])a.label(d<0?'果皮':'树皮',[d*2.16,-1.6],2)
  a.captions()
}
function basket(a:Stage){
  const handle=a.ring(2,-.64,0,1.23,wood,1,'篮子提手')
  a.box(2,-.96,.14,2.66,.97,1.19,wood,1,'篮子')
  for(const i of range(3)){
    const x=-3.8+i*1.27
    const item=a.fruit(x,.35,0)
    a.actions.push((s,t)=>{
      if(i===2&&s===0)item.position.x=x+1.51*(1-t)
      else item.position.x=x+(s===2?t:0)*(2+(i-1)*.82-x)
      item.position.y=.35+(s===2?1.35*Math.sin(t*pi)-.83*t:0)
    })
  }
  a.label('2 + 1 = 3',[-2.57,-.97],0)
  a.animate(1,t=>handle.scale.y=t)
  a.captions()
}
function reply(a:Stage){
  a.actor(2.1,0,gold,0,'提问的人')
  a.move(a.actor(-3.62,0,sky,0,'回来的人'),0,[-1.17,0],.31)
  a.move(a.label('？',[2.1,1.76],1,.87),1,[.24,1.77])
  a.move(a.book(-1.17,-.71,.63,green,2,'带来的书'),2,[-.33,.33,.63])
  a.captions()
}
function orchard(a:Stage){
  a.tree(-1.78,-1.61,0,1.39)
  for(const i of range(7)){
    const f=a.fruit(-1.78+1.12*Math.sin(i*2.41),.83+.75*Math.cos(i*2.41))
    a.animate(0,t=>f.scale.setScalar(.56*t))
  }
  a.drum(2.31,-.42,0,.074,2.37,wood,1,'标志杆')
  a.ring(2.31,.79,0,.9,red,1,'不许采摘',.11)
  a.fruit(2.31,.79,1)
  a.rod([1.7,.19,.88],[2.92,1.39,.88],.094,red,1,'不许')
  const hand=a.group(-.5,.4,.6,1,'收回手')
  hand.add(a.ball(0,0,0,.21,cream),a.rod([0,0,0],[.82,-.86,0],.15,sky))
  a.move(hand,1,[.58,-.65,.6])
  a.label('不许采摘',[2.31,-1.13,.12],2,.41)
  a.captions()
}
function flower(a:Stage,x:number,y:number,s:number){
  a.drum(x,y-.54,0,.044,1.08,green,s,'花茎')
  a.ball(x,y,.21,.18,gold,s,'花心')
  for(const j of range(6)){
    const v=j*pi/3
    const petal=a.ball(x,y,0,.23,j%2?red:cream,s,'花瓣')
    a.animate(s,t=>{
      petal.position.set(x+.32*t*Math.sin(v),y+.32*t*Math.cos(v),.38*(1-t))
      petal.scale.set(.88,1.3,.73)
      petal.rotation.z=-v
      petal.rotation.x=(1-t)*1.35
    })
  }
}
function butterfly(a:Stage){
  for(const i of range(7))flower(a,-3.64+i*1.22,-.41+.31*(i%2),0)
  const insect=a.group(-3.57,.57,.6,1,'四处飞的蝴蝶')
  insect.add(a.drum(0,0,0,.073,.61,navy))
  for(const d of [-1,1]){
    const wing=a.ball(.34*d,.08,0,.31,sky)
    wing.scale.set(1,1.33,.28)
    insect.add(wing)
    a.actions.push((s,t)=>wing.rotation.y=d*Math.sin(t*pi*10)*(s===1?1:.4))
  }
  a.move(insect,1,[3.51,.62,.6],.87)
  a.label('到处开花　四处开花',[0,1.95],2,.5)
  a.captions()
}
function destination(a:Stage){
  a.box(-1.31,.73,0,1.51,.19,.14,sky,0,'方向')
  const arrow=a.solid(new a.T.ConeGeometry(.41,.74,6),sky,[-.34,.73,0],0,'往右走')
  arrow.rotation.z=-pi/2
  a.box(0,-1.36,0,8.02,.16,1.78,wood,0,'小路')
  for(const x of [1.69,3.03])a.tree(x,-1.29,1,x===1.69?.86:1.23)
  const p=a.actor(-3.5,-.39,gold,0,'去公园',.76)
  a.move(p,1,[1.84,-.39,.72],.19)
  a.label('公园',[2.14,2.13],2)
  a.captions()
}
function greeting(friend:boolean):LessonScene{
  return a=>{
    const card=a.group(0,.32,-.43,0,'新年贺卡')
    card.add(a.rounded(5.17,3.18,.23,.14,cream,0,0,0))
    const cover=a.group(-2.51,.32,-.16,0,'打开贺卡')
    cover.add(a.box(2.51,0,0,5.02,3.05,.11,red),a.ring(2.51,0,.13,.94,gold))
    a.animate(0,t=>cover.rotation.y=-pi*.56*t)
    a.animate(0,t=>cover.visible=t<1)
    a.label(friend?'小山，':'爷爷，',[-1.52,1.27,0],0,.43,'#9d342b')
    a.label(friend?'祝你新的一年':'祝您新年快乐，',[-.32,.64,0],1,.43,'#153b46')
    a.label(friend?'踢进更多的球！':'身体健康！',[.14,.07,0],1,.43,'#153b46')
    a.label('小雨',[1.61,-.67,0],2,.39,'#9d342b')
    if(friend){
      const football=a.ball(3.5,-.46,0,.65,cream,0,'足球')
      for(const i of range(5))football.add(a.ball(.44*Math.cos(i*2*pi/5),.44*Math.sin(i*2*pi/5),.41,.17,navy))
      a.animate(1,t=>football.rotation.z=pi*t)
    }else{
      a.actor(3.51,-.14,blue,0,'爷爷')
      for(const d of [-1,1])a.ring(3.51+d*.16,.49,.37,.15,navy,0,'眼镜',.019)
    }
    a.captions()
  }
}
function leaves(a:Stage){
  a.drum(-2.13,-.21,0,.17,2.72,wood,0,'树干')
  for(const d of [-1,1])a.rod([-2.13,.41,0],[-2.13+d*1.37,1.69,0],.09,wood,0,'树枝')
  for(const i of range(13)){
    const x=-2.18+1.47*Math.sin(i*2.46),y=1.24+.64*Math.cos(i*2.46)
    const leaf=a.ball(x,y,.21,.33,i%3?gold:red,0,'秋叶')
    a.animate(1,t=>{
      const u=i%4?t:0
      leaf.rotation.set(.16+5*u,i+4*u,i+8*u)
      leaf.scale.set(.62,1.52,.41)
      leaf.position.set(x+u*(3+i*.17),y-(y+1.4-.28*(i%2))*u*u,.24)
    })
  }
  a.label('解落三秋叶',[2.34,1.34],2)
  a.captions()
}
function bloom(a:Stage){
  a.rod([-4.11,-1.43,0],[3.98,-1.43,0],.12,wood,0,'枝条')
  for(const i of range(5)){
    const x=-3.2+i*1.6
    a.drum(x,-.92,0,.063,1,green,0,'枝条')
    const bud=a.ball(x,-.32,.13,.31,red,0,'花苞')
    a.animate(1,t=>bud.scale.setScalar(1-t))
    flower(a,x,-.32,1)
  }
  a.label('能开二月花',[0,1.46],2)
  a.captions()
}
function waves(a:Stage){
  for(const j of range(4)){
    const wave=a.solid(new a.T.PlaneGeometry(8.34,1.03,72,5),[blue,sky,green,blue][j],[0,-.34-j*.34,j*.43],0,'江浪') as import('three').Mesh
    const p=wave.geometry.getAttribute('position')
    const y=Array.from({length:p.count},(_,i)=>p.getY(i))
    a.actions.push((s,t)=>{
      const h=s===0?.07:s===1?.07+.82*t:.89
      for(let i=0;i<p.count;i++){
        const v=p.getX(i)*2.41-(s+t)*2*pi+j*.23
        p.setY(i,y[i]+(y[i]+.52)*h*(Math.sin(v)+.24*Math.sin(v*2)))
      }
      p.needsUpdate=true
      wave.geometry.computeVertexNormals()
    })
  }
  a.label('过江千尺浪',[0,1.96],2)
  a.captions()
}
function bamboo(a:Stage){
  for(const i of range(9)){
    const stalk=a.group(-3.9+i*.78,-1.56,i%2*.35,0,'竹竿')
    for(const j of range(5+i%3)){
      stalk.add(a.drum(0,j*.54+.27,0,.07,.54,green),a.drum(0,j*.54+.5,0,.09,.046,gold))
      if(j>2){
        const leaf=a.ball(j%2?.19:-.19,.54*j+.33,0,.2,green)
        leaf.scale.set(1.62,.35,.44)
        leaf.rotation.z=j%2?-.67:.67
        stalk.add(leaf)
      }
    }
    a.animate(1,t=>stalk.rotation.z=-.46*Math.min(1,Math.max(0,1.54*t-i*.067)))
  }
  a.label('入竹万竿斜',[0,2.09],2)
  a.captions()
}
function pumpkin(cart:boolean):LessonScene{
  return a=>{
    a.box(0,-1.46,0,8.44,.19,3.2,wood,0,'路面')
    const fruit=a.group(-3.25,-.53,0,0,'南瓜')
    for(const i of range(9)){
      const v=i*2*pi/9
      const part=a.ball(.53*Math.sin(v),.53*Math.cos(v),0,.34,i%2?gold:0xfe9627)
      part.scale.z=1.88
      fruit.add(part)
    }
    fruit.add(a.ball(0,0,.46,.21,green),a.ball(0,0,0,.61,gold))
    const stone=a.ball(.83,-1.08,0,.38,navy,cart?0:2,'石头')
    if(!cart){
      a.move(fruit,1,[2.74,-.53])
      a.animate(1,t=>fruit.rotation.z=-6.89*t)
      stone.position.x=4
    }else{
      const vehicle=a.group(-2.61,-.96,1.22,1,'小推车')
      vehicle.add(a.box(0,.25,0,2.26,.19,1.12,red),a.rod([-1,.26,0],[-1.59,1,0],.062,wood))
      for(const d of [-1,1])vehicle.add(a.ring(.65*d,-.08,.48,.29,sky))
      a.actions.push((s,t)=>{
        vehicle.position.x=s===2?-2.61+t*5.18:-2.61
        fruit.position.set(s===0?-3.25+2.79*t:s===1?-.46-2.15*t:vehicle.position.x,s===0?-.53:s===1?-.53+.79*t+1.69*Math.sin(pi*t):.26,s===0?0:s===1?1.22*t:1.22)
        fruit.rotation.z=-3.21*(s===0?t:1)
      })
    }
    a.captions()
  }
}
function festival(n:number):LessonScene{
  return a=>{
    if(n===0){
      a.solid(new a.T.CylinderGeometry(.94,.5,.77,32),cream,[-2.91,-.26,0],0,'粥碗')
      a.drum(-2.91,.13,0,.86,.084,wood,0,'腊八粥')
      for(const j of range(11))a.move(a.ball(-3.53+j*.12,1.12,.21*Math.cos(j),.09,j%2?gold:red,0,'米豆'),0,[-3.53+j*.12,.19])
      for(const j of range(9))a.ball(.51*Math.cos(j*.698),0,.51*Math.sin(j*.698),.32,cream,1,'糖瓜')
      const broom=a.group(2.15,-.72,0,2,'笤帚')
      broom.add(a.drum(0,1.18,0,.062,2.2,wood),a.solid(new a.T.CylinderGeometry(.17,.61,.71,12),gold,[0,0,0],0))
      a.animate(2,t=>broom.rotation.z=.73*Math.sin(t*pi*5))
      a.captions(['腊八','二十三','二十四'])
    }else if(n===1){
      const mill=a.group(-2.89,.18,0,0,'石磨')
      mill.add(a.drum(0,0,0,1.03,.56,navy),a.drum(.74,.62,0,.09,.75,wood))
      a.drum(-2.89,-.51,0,1.14,.74,cream,0,'下磨盘')
      a.animate(0,t=>mill.rotation.y=t*4*pi)
      a.drum(0,-.72,0,1.03,.38,wood,1,'面盆')
      const dough=a.ball(0,-.46,0,.82,cream,1,'发面')
      a.animate(1,t=>{dough.scale.setScalar(.48+.52*t);dough.position.y=-.46+.52*t})
      a.drum(2.86,-.53,0,1.14,.86,wood,2,'蒸笼')
      for(const j of range(3))a.ball(2.29+j*.57,.08,0,.33,cream,2,'馒头')
      for(const j of range(4))a.move(a.ball(2.24+j*.41,.39,0,.088,sky,2,'蒸汽'),2,[2.3+j*.41,1.02+.35*(j%2)])
      a.captions(['二十五','二十八','二十九'])
    }else{
      a.drum(-2.74,-.36,0,1.04,.24,red,0,'年夜饭')
      for(const j of range(3))a.fruit(-3.35+.61*j,.02,0,j%2?gold:red)
      a.move(a.ball(0,-.39,-.61,.69,red,1,'除夕灯笼'),1,[0,1.41])
      a.drum(0,.46,-.61,.06,.57,gold,1,'灯穗')
      for(const d of [-1,1])a.move(a.actor(2.36+d*1.41,-.31,d<0?sky:gold,2,'拜年',.83),2,[2.36+d*.66,-.31],.24)
      a.captions()
    }
  }
}
