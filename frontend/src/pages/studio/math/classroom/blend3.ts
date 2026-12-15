import type { Entry } from './books.ts'
import { blend } from './blend.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import * as pin from './recognitionPinyin.ts'
import * as first from './recognitionOne.ts'
import * as tales from './recognitionTales.ts'
import * as autumn from './recognitionAutumn.ts'
import * as sounds from './pinyinTable.ts'

import { expression,prize } from './blend2.ts'

type Stage=Parameters<LessonScene>[0]

export const blend3:[string,Entry[]][]=[['第3单元',[
  blend('guā','西瓜','圆圆的西瓜分成两半。你看见了什么颜色的瓜瓤？','瓜，西瓜。中间的小圆口要一带而过。',pin.melon),
  blend('gā','嘎嘎','鸭子游来了，猜猜它怎样叫。','嘎，嘎嘎叫。读嘎时直接张大嘴，和瓜比一比。',pin.duckScene),
  blend('gè','一个','桌上一共有几个苹果？只有一个。','个，一个苹果。注意数字后面的量词。',first.apples(1)),
  blend('gù','牢固','桥面架好后，放上重物也没有歪斜。桥搭得很牢固。','固，牢固。读到最后，嘴唇向前拢圆。',stable),
  blend('kǎ','卡片','方卡片转了半圈，星星从背面露出来。','卡，卡片。听开头送出的气，再把声音拐个弯。',card),
  blend('kē','一棵','树苗慢慢长高了。数树用什么量词？一棵。','棵，一棵树。再说一棵小树。',autumn.woods(1)),
  blend('kǔ','苦瓜','看看这根长长的绿瓜，表面有许多小疙瘩。','苦，苦瓜。苦和瓜的声调相同吗？',gourd),
  blend('hā','哈哈','嘴角向上扬，一起学一学哈哈大笑。','哈，哈哈。先向外呼气，再把嘴张大。',expression(true)),
  blend('hē','喝水','杯子靠近嘴边，慢慢倾斜，喝一口水。','喝，喝水。再说小河，比一比喝和河的声调。',sip),
  blend('hǔ','老虎','金黄色的脸上有黑条纹，猜一猜这是什么动物。','虎，老虎。读虎的末尾，双唇向前伸。',a=>fur(a,true)),
  blend('guà','挂衣服','小外套向上移动，挂到了衣架上。','挂，挂好。和瓜比较，嘴形不变，声音往下落。',tales.shirt),
  blend('kuā','夸奖','小朋友画得好，老师送他一颗星作为夸奖。','夸，夸奖。夸和瓜的开头，哪个送气强？',prize),
  blend('huá','划船','看船桨向后划，小船向前进。','划，划船。再说花朵，听听声调的变化。',paddle),
  blend('guō','锅盖','圆圆的盖子抬起来，下面有一口锅。','锅，锅盖。读锅，声音高高的、平平的。',pot),
  blend('kuò','扩大','圆圈越变越大，围起来的地方扩大了。','扩，扩大。两个字都往下读。',expand),
  blend('huǒ','火苗','小火苗向上跳动，红色和黄色交织在一起。','火，火苗。再单独读一次火，注意声音的转弯。',first.flame),
  blend('jī','小鸡','小鸡的身体圆圆的，走起路来一摇一摆。','鸡，小鸡。嘴角向外展开，轻轻起音。',autumn.chick),
  blend('qì','气球','红气球飘上去，下面还系着一根线。','气，气球。再读数字七，哪一个声音向下落？',autumn.balloon),
  blend('xī','小溪','一条细细的水流，绕着石头流向远处。','溪，小溪。西边的西和溪流的溪，听着一样吗？',stream),
  blend('jiā','回家','看小朋友走近家门，家人都在等他。','家，回家。读家时，嘴角先展开再张大。',autumn.home),
  blend('qiā','掐住','两根手指合在一起，轻轻掐住一小块彩泥。','掐，掐住。先送气，再把中间的介音快速带过。',a=>fingers(a,true)),
  blend('xiá','晚霞','太阳慢慢西沉，云朵被染成了红色。','霞，晚霞。霞向上扬，和下面的下分清楚。',sunCloud),
  blend('jū','居住','有屋顶、有门窗，这就是我们居住的房子。','居，居住。韵母虽然省写两点，嘴唇仍然要圆。',autumn.house),
  blend('qū','弯曲','看一列排得直直的珠子，慢慢变得弯曲。','曲，弯曲。再说小区，两个词里的哪个音相同？',tales.bend),
  blend('xū','胡须','看小猫的鼻子两边，长着几根长长的胡须。','须，胡须。这个音和需要的需相同。',a=>fur(a,false)),
  blend('zá','杂色','不同颜色的小球混在一起，可以说颜色很杂。','杂，杂色。舌尖放平，声音往上扬。',pin.palette),
  blend('zé','选择','面前有三个盒子，金色的小圈选中了一个。','择，选择。把两个字合起来读，听听第二个字。',pickBox),
  blend('zǔ','小组','三个同学聚到一块，组成一个小组。','组，小组。单独读组，先往下，再往上。',team),
  blend('zuó','昨天','从今天往前退一天，就是昨天。','昨，昨天。舌尖放平，别把中间的介音漏掉。',pin.days(-1)),
  blend('cā','擦桌子','抹布在桌面上移动，把小灰点擦掉了。','擦，擦桌子。先送气，再开大口。',wipe),
  blend('cè','手册','把几页纸合在一起，加上封面，就是一本小册子。','册，手册。册往下落，和测试的测同音。',pin.openBook(false)),
  blend('cū','粗细','两根柱子一样高，哪一根更粗？','粗，粗细。读粗时收圆嘴唇，声音高而平。',pillars),
  blend('cuō','搓手','两只小手靠在一起，来回摩擦。','搓，搓手。加上圆唇的介音，一口气连起来。',rub),
  blend('sǎ','洒水','水从壶嘴散开，小苗喝到了水。','洒，洒水。先单独读洒，声音拐个弯。',watering),
  blend('sè','颜色','找到红、黄、蓝三种不同的颜色。','色，颜色。末尾收得快，舌尖不翘起来。',swatches),
  blend('sù','速度','同时出发的两辆小车，哪一辆速度快？','速，速度。连读两个往下落的音。',race),
  blend('suǒ','门锁','锁梁抬起来，这把锁就打开了。','锁，门锁。先单独读锁，再试着连读。',lock),
  blend('zǐ','种子','泥土里先有一粒种子，后来长出了芽。','子，种子。单独读子时把声调读足，注意舌尖放平。',seed),
  blend('cì','小刺','刺猬背上一根根尖尖的就是刺。','刺，小刺。把刺和次数的次连着念。',sounds.hedgehog),
  blend('sī','丝线','线轴转起来，拉出一根细丝。','丝，丝线。单独读丝，舌尖要放平。',thread),
  blend('zhā','扎辫子','两束头发用发圈扎起来了。','扎，扎辫子。舌尖先翘起来，声音高而平。',braids),
  blend('zhè','这个','比较远近，靠我近的一个可以叫这个。','这，这个。读这时开头要翘舌。',pin.nearFar),
  blend('zhù','住处','家门打开了，这里是小朋友的住处。','住，住处。连续两个翘舌音，注意开头送气不同。',autumn.gate(true)),
  blend('chá','茶杯','杯里有茶水，水面上飘着两片茶叶。','茶，茶杯。读茶和擦时，舌尖的位置不同。',tea),
  blend('chē','汽车','四个轮子滚起来，汽车沿着道路向前。','车，汽车。翘起舌尖，送气后平稳地读。',pin.road),
  blend('chū','出门','小朋友走出门，来到了外面。','出，出门。注意出是翘舌音，粗是平舌音。',pin.goOut),
  blend('shà','霎时','一道亮光闪过，只用很短的时间。霎时就是一会儿工夫。','霎，霎时。翘起舌尖，把声音放下来。',flash),
  blend('shé','小蛇','身体细长，弯来弯去地向前爬。这是什么动物？','蛇，小蛇。声音从低处升起来。',snake),
  blend('shǔ','数数','看算珠一颗一颗靠拢，跟着数一数。','数，数一数。单独读这个动作时，声音拐个弯。',pin.beads(4)),
  blend('rè','热气','杯口上面的热气慢慢往上飘。','热，热气。读热的时候，喉咙也在振动。',hot),
  blend('rǔ','乳汁','白色的乳汁流进杯里，杯里的液面慢慢升高。','乳，乳汁。乳单独读时，先降下去再升起来。',milk),
  blend('zhuǎ','爪子','雪地上留下一串爪印，数一数有几枚。','爪，爪子。先翘舌，再圆唇，最后张口。',tales.paw),
  blend('zhuō','桌子','四条腿撑住平平的桌面，书放到桌子上。','桌，桌子。第二个字要读得短而轻。',desk),
  blend('chuō','戳一下','手指轻轻戳一下软软的彩泥，彩泥被压扁了。','戳，戳一下。读戳开头送气，和桌比一比。',a=>fingers(a,false)),
  blend('shuā','刷子','刷子从左向右移动，留下了一道蓝色的痕迹。','刷，刷子。舌尖翘起，嘴唇拢圆，再张大。',brush),
  blend('shuō','说话','一个人说话，一个人听，声音从谁那边传来？','说，说话。读说时，声音平稳，嘴唇要圆。',autumn.talk(false)),
  blend('ruò','弱光','同一盏小灯，光圈慢慢变小，光变弱了。','弱，弱光。弱的声音往下走。',lamp(false)),
  blend('zhí','直线','把弯弯的一排小珠拉成直线。','直，直线。读直舌尖翘起来，声音向上扬。',straight),
  blend('chī','吃饭','勺子舀起米饭，准备吃饭。','吃，吃饭。吃读第一声，要听清开头的送气。',sounds.meal),
  blend('shī','老师','一位老师站在黑板前，孩子们在听讲。','师，老师。试试先说丝，再说师，舌尖有什么变化？',autumn.teacher(false)),
  blend('rì','日出','太阳从山后升起，这是日出。','日，日出。开头舌尖翘起来，声音很快落下。',first.sunrise),
  blend('yá','牙齿','嘴巴张开，上下两排白白的是什么？','牙，牙齿。读牙时声音向上扬。',teeth),
  blend('wá','娃娃','布娃娃坐起来了，看看它身上的纽扣。','娃，娃娃。第二个娃念得轻而短。',doll),
  blend('wō','鸟窝','树枝上有一个圆圆的窝，里面躺着几颗蛋。','窝，鸟窝。读窝的时候嘴唇保持圆形。',nest),
  blend('yī','衣服','看衣服的袖子和领口，读衣服。','衣，衣服。这个音节中，短竖上的点换成了声调。',tales.shirt),
  blend('wǔ','五颗','让算珠向左滑，看一共有几颗。','五，五颗。单独念五，跟着小球读。',pin.beads(5)),
  blend('yǔ','下雨','雨点从云里落下来，伸出手比一比雨点的方向。','雨，下雨。雨的音节里省去两点，仍然圆唇读。',autumn.rain(false)),
]]]

function stable(a:Stage){
  for(const d of [-1,1])a.box(2.21+1.37*d,-.62,0,.52,1.49,1.12,wood,0,'桥墩')
  a.box(2.21,.18,0,3.92,.23,1.16,cream,0,'桥面')
  a.move(a.box(2.21,1.92,0,1.18,.86,.94,blue,0,'重物'),0,[2.21,.73])
}
function card(a:Stage){
  const c=a.group(2.18,.19,0,0,'卡片')
  c.add(a.box(0,0,0,2.43,3.01,.11,blue))
  for(const i of range(5)){
    const v=i*2*pi/5
    const spike=a.solid(new a.T.ConeGeometry(.38,1.02,4),gold,[.46*Math.sin(v),.46*Math.cos(v),-.13],0)
    spike.rotation.z=-v;c.add(spike)
  }
  a.animate(0,t=>c.rotation.y=pi*t)
}
function gourd(a:Stage){
  const g=a.group(2.21,.09,0,0,'苦瓜')
  const body=a.ball(0,0,0,.67,green);body.scale.y=2.34
  g.add(body,a.drum(0,1.62,0,.053,.49,wood))
  for(const j of range(9)){
    const y=j*.3-1.2,r=.63*Math.sqrt(1-(y/1.56)**2)
    for(const i of range(8))g.add(a.ball(r*Math.sin(i*pi/4),y,r*Math.cos(i*pi/4),.15,0x38b276))
  }
  g.rotation.z=-.36
  a.animate(0,t=>g.rotation.y=pi*t)
}
function sip(a:Stage){
  a.actor(2.91,.16,red,0,'喝水',1.26).rotation.y=-pi/2
  const cup=a.group(1.02,-.29,.37,0,'杯子')
  cup.add(a.drum(0,0,0,.52,.93,sky),a.ring(-.54,0,0,.24,cream))
  a.move(cup,0,[1.91,.87,.39])
  a.animate(0,t=>cup.rotation.z=-.79*t*t)
}
function fur(a:Stage,tiger:boolean){
  const head=a.group(2.14,.24,0,0,tiger?'老虎':'小猫')
  head.add(a.ball(0,0,0,1.22,gold),a.ball(0,-.29,1.19,.176,navy))
  for(const d of [-1,1]){
    head.add(a.ball(.44*d,.21,1.12,.129,navy),a.ball(d*.3,-.47,1.04,.29,cream))
    if(tiger){
      head.add(a.ball(d*.89,.88,0,.39,gold))
      for(const j of range(3))head.add(a.box(1.03*d,.21-j*.24,.81,.42,.081,.09,navy))
    }else{
      head.add(a.solid(new a.T.ConeGeometry(.46,.98,3),gold,[.79*d,1.02,0],0))
      for(const i of [-1,0,1])head.add(a.rod([.54*d,-.49,1.13],[1.84*d,-.47+i*.36,1.13],.025,cream))
    }
  }
  if(tiger)for(const i of [-1,0,1])head.add(a.box(.24*i,.81,.96,.083,.52,.07,navy))
  a.animate(0,t=>head.rotation.z=.18*Math.sin(2*pi*t))
}
function paddle(a:Stage){
  const ship=autumn.boat(a,1.37,.03)
  const oar=a.group(0,-.03,.68)
  oar.add(a.drum(0,0,0,.046,1.86,wood),a.box(0,-1,0,.31,.47,.12,red))
  ship.add(oar)
  a.box(2.22,-.73,.21,4.07,.51,1.24,blue,0,'水面')
  a.animate(0,t=>{ship.position.x=1.37+1.84*t;oar.rotation.z=.81*Math.cos(3*pi*t)})
}
function pot(a:Stage){
  a.drum(2.19,-.48,0,1.29,1.07,navy,0,'锅')
  for(const d of [-1,1])a.ring(2.19+d*1.39,-.39,0,.34,cream,0,'把手')
  const lid=a.group(2.19,.11,0,0,'锅盖')
  lid.add(a.drum(0,0,0,1.34,.19,sky),a.ball(0,.17,0,.21,gold))
  a.move(lid,0,[2.19,1.24])
}
function expand(a:Stage){
  a.ring(2.18,.23,0,.53,cream,0,'原来的大小')
  const rim=a.ring(2.18,.23,0,.56,gold,0,'扩大',.038)
  a.animate(0,t=>rim.scale.setScalar(1+1.91*t))
}
function stream(a:Stage){
  const at=(t:number)=>[2.15+.68*Math.sin(t*2*pi),1.93-3.64*t,0]
  a.path(range(40).map(i=>at(i/39)),blue,0,.41,'小溪')
  for(const d of [-1,1])a.ball(2.18+d*1.31,d*-.62,0,.51,wood,0,'石头')
  for(const i of range(6)){
    const p=a.ball(0,0,0,.089,cream,0,'水花')
    a.animate(0,t=>p.position.fromArray(at((i/6+t)%1)).setZ(.41))
  }
}
function fingers(a:Stage,both:boolean){
  const clay=a.ball(2.21,-.39,0,.97,red,0,'彩泥')
  for(const d of both?[-1,1]:[1]){
    const x=both?d:0
    const hand=a.group(2.21+x*1.56,1.61,0,0,'指尖')
    hand.add(a.drum(0,0,0,.28,1.19,0xffb476),a.ball(0,-.57,0,.28,0xffb476))
    a.animate(0,t=>{hand.position.set(2.21+x*(1.5-.76*t),1.57-(both?.84:1.32)*t,.49);hand.rotation.z=-.39*x})
  }
  a.animate(0,t=>clay.scale.set(1+(both?-.4:.26)*t,1+(both?.16:-.39)*t,1))
}
function sunCloud(a:Stage){
  pin.sunset(a)
  for(const i of range(5))a.move(a.ball(.93+i*.54,1.86,-.12,.38,red,0,'晚霞'),0,[1.47+i*.54,1.56+.11*Math.sin(i)])
}
function pickBox(a:Stage){
  for(const i of range(3))a.box(.86+i*1.29,.36,0,.96,1.07,1.16,[sky,red,green][i],0,'盒子')
  a.move(a.ring(.86,.36,.81,.71,gold,0,'选中'),0,[3.44,.36],.92)
}
export function team(a:Stage){
  for(const d of [-1,0,1]){
    const kid=a.actor(2.16+d*1.68,d===0?1.35:0,[gold,red,sky][d+1],0,'组员',.81)
    a.move(kid,0,[2.16+1.01*d,.27],.15)
  }
}
function wipe(a:Stage){
  a.box(2.19,.09,-.24,3.77,2.04,.32,wood,0,'桌面')
  for(const i of range(18)){
    const dust=a.ball(.64+i*.18,.26+.48*Math.sin(i*1.6),0,.078,cream,0,'灰点')
    a.animate(0,t=>dust.scale.setScalar(t*19>i?0:1))
  }
  a.move(a.box(.63,.16,.14,.68,1.82,.23,sky,0,'抹布'),0,[3.82,.16,.14])
}
function pillars(a:Stage){
  a.drum(1.14,.22,0,.19,2.76,sky,0,'细')
  const thick=a.drum(3.09,.22,0,.19,2.76,gold,0,'粗')
  a.animate(0,t=>thick.scale.set(1+3*t,1,1+3*t))
}
function rub(a:Stage){
  for(const d of [-1,1]){
    const g=a.group(2.21,.19+d*.36,0,0,'手掌')
    g.add(a.ball(-d*.52,0,0,.51,0xffb883),a.box(-1.19*d,0,0,.88,.76,.92,d===1?sky:red))
    for(const i of range(4))g.add(a.rod([-.61*d,0,.22*i-.41],[.78*d,0,.22*i-.41],.107,cream))
    a.animate(0,t=>g.position.x=2.21+.46*d*Math.sin(6*pi*t))
  }
}
function watering(a:Stage){
  const can=a.group(1.13,1.37,0,0,'洒水壶')
  can.add(a.drum(0,0,0,.69,.96,red),a.rod([.54,-.11,0],[1.46,.21,0],.12,red))
  a.animate(0,t=>can.rotation.z=-.41*t)
  a.tree(3.11,-1.62,0,.47)
  for(const i of range(7)){
    const drop=a.ball(0,0,0,.093,sky,0,'水滴')
    a.animate(0,t=>{const u=(t+i/7)%1;drop.position.set(2.53+i*.19*u,.96-2.23*u*u,.26)})
  }
}
function swatches(a:Stage){
  for(const [i,c] of [red,gold,blue].entries()){
    const brush=a.group(1.04+i*1.12,-.81,0,0,'彩笔')
    brush.add(a.drum(0,0,0,.28,1.97,c),a.solid(new a.T.ConeGeometry(.28,.47,14),c,[0,1.21,0],0))
    a.move(brush,0,[1.04+i*1.12,.36])
  }
}
export function race(a:Stage){
  for(const i of [0,1])a.move(a.size(a.cart(.76,.93-i*1.43,i===0?red:sky),.59),0,[3.67-1.48*i,.93-i*1.43])
}
function lock(a:Stage){
  a.box(2.18,-.46,.21,2.24,1.61,.68,gold,0,'锁身')
  a.ball(2.18,-.27,.55,.2,navy,0,'钥匙孔')
  a.box(2.18,-.6,.55,.19,.42,.11,navy,0)
  const hoop=a.group(1.54,.09,0,0,'锁梁')
  for(const x of [0,1.28])hoop.add(a.drum(x,.36,0,.109,.93,cream))
  hoop.add(a.solid(new a.T.TorusGeometry(.64,.11,12,36,pi),cream,[.64,.83,0],0))
  a.move(hoop,0,[1.54,.72])
}
function seed(a:Stage){
  a.ball(2.14,-.62,1.39,.27,gold,0,'种子')
  pin.soil(a)
}
function thread(a:Stage){
  const reel=a.group(1.29,.28,0,0,'线轴')
  reel.add(a.drum(0,0,0,.74,1.84,gold))
  for(const d of [-1,1])reel.add(a.drum(0,d*.91,0,.86,.12,wood))
  reel.add(a.box(.73,0,0,.05,1.74,.05,cream))
  a.animate(0,t=>reel.rotation.y=4*pi*t)
  const line=a.box(1.29,.26,.74,2.91,.04,.04,gold,0,'丝线')
  a.animate(0,t=>{line.scale.x=t;line.position.x=1.29+1.455*t})
}
function braids(a:Stage){
  first.face('头')(a)
  for(const d of [-1,1]){
    const x=2.16+d*1.31
    for(const i of range(5))a.ball(x+d*.15*Math.sin(i),1.29-i*.4,0,.29,navy,0,'辫子')
    a.move(a.ball(x+d*.51,1.79,.21,.22,red,0,'发圈'),0,[x,1.13])
  }
}
function cup(a:Stage){
  a.drum(2,.02,0,1.13,1.67,blue,0,'杯子')
  a.ring(3.23,.09,0,.61,sky,0,'杯柄',.104)
}
export function tea(a:Stage){
  cup(a)
  a.drum(2,.87,0,1.11,.05,wood,0,'茶水')
  for(const d of [-1,1]){
    const leaf=a.ball(2+d*.53,1.93,0,.16,green,0,'茶叶')
    a.move(leaf,0,[2+d*.47,.94])
    a.animate(0,t=>{leaf.scale.x=2.01;leaf.rotation.z=d*.92*(1-t)})
  }
}
function hot(a:Stage){
  cup(a)
  for(const i of range(4)){
    const vapour=a.ball(1.41+i*.39,1.08,0,.159,cream,0,'热气')
    a.animate(0,t=>{const u=(i*.28+t)%1;vapour.position.y=1.01+1.27*u;vapour.scale.set(.71,1.9-u,.59)})
  }
}
function milk(a:Stage){
  a.ring(2.18,.46,0,1.03,sky,0,'杯口').rotation.x=pi/2
  for(const d of [-1,1])a.drum(2.18+d*1.03,-.41,0,.081,1.74,sky,0,'杯壁')
  const fill=a.drum(2.18,-1.28,0,1,1.48,cream,0,'牛奶')
  a.animate(0,t=>{fill.scale.y=t;fill.position.y=-1.28+.74*t})
  const jet=a.drum(2.18,.46,0,.121,3.21,cream,0,'乳汁')
  a.animate(0,t=>jet.scale.setScalar(t<.98?1:0))
}
function flash(a:Stage){
  for(const d of [-1,0,1])a.ball(2.21+.81*d,1.51,0,.64,sky,0,'云')
  const points=[[2.17,1.28],[1.29,.01],[2.61,.01],[1.74,-1.58]]
  for(const i of range(3)){
    const bolt=a.rod([...points[i],.42],[...points[i+1],.42],.112,gold,0,'闪电')
    a.animate(0,t=>bolt.scale.setScalar(t<.42?.07:t<.55?1.46:.68))
  }
}
function snake(a:Stage){
  for(const i of range(27)){
    const bead=a.ball(0,0,0,i===26?.32:.093+i*.0055,green,0,'蛇身')
    a.animate(0,t=>bead.position.set(.35+i*.112+.81*t,.17+.64*Math.sin(.36*i-6*t),0))
    if(i===26)bead.add(a.ball(.14,.12,.27,.072,navy))
  }
}
function desk(a:Stage){
  a.box(2.18,.17,0,3.48,.21,1.79,wood,0,'桌面')
  for(const d of [-1,1])for(const j of [-1,1])a.box(2.18+d*1.42,-.74,j*.74,.24,1.76,.23,wood,0,'桌腿')
  a.move(a.book(2.18,1.95,0,red,0,'书'),0,[2.18,.46])
}
function brush(a:Stage){
  const g=a.group(.63,.28,0,0,'刷子')
  g.add(a.box(0,0,0,.43,1.37,.43,blue),a.rod([0,0,0],[.46,1.52,.36],.114,wood))
  a.move(g,0,[3.61,.28])
  const line=a.box(2.21,.28,-.41,2.98,1.32,.09,blue,0,'刷痕')
  a.animate(0,t=>{line.scale.x=t;line.position.x=.63+1.49*t})
}
export function lamp(bright:boolean):LessonScene{
  return a=>{
    a.drum(2.18,-1.24,0,.74,.21,wood,0,'灯座')
    a.drum(2.18,-.47,0,.089,1.42,cream,0,'灯柱')
    a.ball(2.18,.58,0,.49,gold,0,'灯泡')
    for(const j of range(3)){
      const glow=a.ring(2.18,.58,0,.89+.32*j,gold,0,'光圈',.031)
      a.animate(0,t=>glow.scale.setScalar(.36+.64*(bright?t:1-t)))
    }
  }
}
function straight(a:Stage){
  for(const i of range(22)){
    const dot=a.ball(.39+.17*i,.28,0,.093,gold,0,'直线')
    a.animate(0,t=>dot.position.y=.26+1.29*(1-t)*Math.sin(.34*i))
  }
}
function teeth(a:Stage){
  const rim=a.ring(2.18,.17,0,1.17,red,0,'嘴',.16)
  a.animate(0,t=>rim.scale.set(1.49,.31+.61*t,1))
  for(const d of [-1,1])for(const i of range(6)){
    const tooth=a.box(.98+i*.48,.16,0,.45,.41,.34,cream,0,'牙齿')
    a.animate(0,t=>tooth.position.y=.17+d*(.23+.46*t-.14*Math.abs(i-2.5)))
  }
}
function doll(a:Stage){
  const g=a.actor(2.21,.21,red,0,'布娃娃',1.38)
  for(const d of [-1,1])g.add(a.ball(.32*d,.9,0,.19,wood))
  for(const j of range(3))g.add(a.ball(0,.14-.21*j,.32,.064,gold))
  a.animate(0,t=>g.rotation.x=-1.17*(1-t))
}
function nest(a:Stage){
  a.rod([.27,-1.27,0],[4.11,-.61,0],.19,wood,0,'树枝')
  for(const i of range(4))a.ring(2.2,-.7+.18*i,0,.94+.15*i,wood,0,'鸟窝',.14).rotation.x=1.49
  for(const d of [-1,0,1]){
    const egg=a.ball(2.21+d*.72,1.72,0,.37,cream,0,'鸟蛋')
    a.move(egg,0,[2.21+d*.72,.13])
    a.animate(0,t=>{egg.scale.y=1.42;egg.rotation.z=d*.31*t})
  }
}
