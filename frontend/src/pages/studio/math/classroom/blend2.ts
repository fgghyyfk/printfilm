import type { Entry } from './books.ts'
import { blend } from './blend.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import * as pin from './recognitionPinyin.ts'
import * as first from './recognitionOne.ts'
import * as tales from './recognitionTales.ts'
import * as autumn from './recognitionAutumn.ts'
import * as sounds from './pinyinTable.ts'

type Stage=Parameters<LessonScene>[0]

export const blend2:[string,Entry[]][]=[['第2单元',[
  blend('bā','八颗','苹果一个个出现了，一起数到八。','八，八颗苹果。再说八个，保持第一个字的声音平稳。',first.apples(8)),
  blend('bá','拔萝卜','看看地里的萝卜怎样离开泥土，拔起来了。','拔，拔萝卜。手向上提，声音也向上扬。',radish),
  blend('bǎ','一把伞','伞面撑开了。数伞用什么量词？一把。','把，一把伞。单独读把，跟着小球拐个弯。',tales.umbrella),
  blend('bà','爸爸','大人身边站着孩子。看看亮圈圈住了谁。','爸，爸爸。第一个爸重，第二个轻。',pin.family(0)),
  blend('bō','波纹','小圈慢慢变大，一圈一圈向外散开。','波，波纹。末尾的嘴唇拢成圆形。',sounds.ripples),
  blend('bí','鼻子','在眼睛和嘴巴之间找鼻子，金圈来帮忙。','鼻，鼻子。把鼻的声音往上扬，子轻轻带过。',nose),
  blend('bù','布料','一块蓝布从高处展开，上面还有一道道条纹。','布，蓝布。最后拢圆双唇，声音往下降。',cloth),
  blend('pá','爬台阶','小朋友从低处往高处爬，数一数，上了几级？','爬，爬台阶。开头送一股气，再往上扬。',pin.stairs(3)),
  blend('pò','破了','气球鼓起来，忽然破了。一块块碎片散了开来。','破，气球破了。把破读得短促有力。',burst),
  blend('pī','披风','红色的披风从肩上垂下来。披，说的就是这个动作。','披，披风。两个字都读得高而平稳。',cape),
  blend('pǔ','乐谱','看五条线上出现的音符。音乐可以记在乐谱上。','谱，乐谱。圆起嘴，把谱的声调读完整。',score),
  blend('mǎ','小马','草地上有一匹马，看一看它跑动的腿。','马，小马。试着把马和妈分开念一念。',pin.horse),
  blend('mō','摸球','手慢慢靠近，指尖轻轻摸到球面。','摸，摸一摸。想想摸和马的开头有什么相同。',touch),
  blend('mǐ','米饭','勺子从碗里舀起来的白色小粒是米饭。','米，米饭。先把米单独读清楚，再说这个词。',sounds.meal),
  blend('mù','木头','三根圆木垒在一起，都是木头。','木，木头。木和目读音一样，意思不同。',pin.logs),
  blend('fā','发芽','泥土里冒出了小苗，种子发芽了。','发，发芽。读发的时候，开头能感到气流擦过下唇。',pin.soil),
  blend('fó','佛塔','从塔底向上看，屋檐一层比一层小。这是一座佛塔。','佛，佛塔。先向上扬，注意和坡的开头区分。',pagoda),
  blend('fǔ','俯身','小朋友向前弯腰看地上的小花，这个动作叫俯身。','俯，俯身。读俯时末尾的嘴唇拢起来。',bow),
  blend('dǎ','打球','球拍碰到球，球又弹回去了。你会打球吗？','打，打球。试着用手势比出打的声调。',pin.hitBall),
  blend('dé','得到','小朋友伸出手，得到了一颗星。','得，得到。注意得到的得读第二声。',prize),
  blend('dī','水滴','一滴水向下落，在水面上荡起一圈波纹。','滴，水滴。虽然水滴往下落，滴的声音却保持平稳。',first.water),
  blend('dú','读书','书翻开了。让我们一起大声读书。','读，读书。读的声音向上扬，书读得平稳。',pin.openBook(true)),
  blend('tā','他','红衣服的小朋友正在说话，指着旁边的男孩介绍他。','他，他来了。想想谁是说话人，谁是他说的他。',first.pronoun(2)),
  blend('tè','特别','找到一群蓝球里那颗颜色特别的球。','特，特别。声音先落下去，再接上别。',special),
  blend('tǐ','体操','先把手臂抬平，再放下。跟着小朋友做体操。','体，体操。体的开头送气，末尾嘴角展开。',exercise),
  blend('tú','图画','画笔走了一圈。图画里出现了一个什么形状？','图，图画。图向上扬，画向下落。',pin.drawing),
  blend('ná','拿书','桌上有一本书，手把它拿了起来。','拿，拿书。开头轻轻哼一下，再把嘴张大。',take),
  blend('né','哪吒的哪','听一听，哪吒。这个名字的第一个字怎么读？看两个同样转动的圆轮。','哪吒。名字开头的音往上扬，和哪里的哪读音不同。',wheels),
  blend('nǐ','你','说话的人指向听话的人。你，指的是谁？','你，你们。比较你和里的开头，一个从鼻子出气，一个从舌边出气。',first.pronoun(1)),
  blend('nù','发怒','眉头压低，嘴角向下。想一想，发怒时表情有什么变化？','怒，发怒。读怒的结尾时，嘴唇要拢圆。',expression(false)),
  blend('nǚ','女儿','看这对母女，金圈圈出小女孩。她是妈妈的女儿。','女，女儿。女的韵母上两点要保留。',daughter),
  blend('lā','拉车','拉绳绷紧了，小车跟着向前走。','拉，拉车。张开嘴，声音平平地延长一点。',pull),
  blend('lè','快乐','看小朋友嘴角上扬，猜一猜他现在快乐吗？','乐，快乐。这里的乐和乐谱里的乐读音不同。',expression(true)),
  blend('lǐ','里面','小球从圆圈外面移到了哪里？现在它在里面。','里，里面。舌头两侧出气，再把嘴角展开。',autumn.inside(true)),
  blend('lù','马路','沿着白色标线看，马路通向远方。','路，马路。最后的韵母上没有两点。',pin.road),
  blend('lǘ','小驴','小驴竖着两只长耳朵，往前走了几步。','驴，小驴。看韵母上的两点，跟路的读音分清楚。',donkey),
]]]

function radish(a:Stage){
  const g=a.group(2.19,-.86,-.11,0,'萝卜')
  g.add(a.ball(0,0,0,.63,cream),a.solid(new a.T.ConeGeometry(.54,1.08,18),cream,[0,-.72,0],0))
  g.children[1].rotation.z=pi
  for(const d of [-1,0,1])g.add(a.rod([0,.37,0],[d*.54,1.11,0],.135,green))
  a.box(2.19,-1.18,.65,3.57,1.15,.51,wood,0,'泥土')
  a.move(g,0,[2.19,1.02])
}
function nose(a:Stage){
  first.face('鼻')(a)
  a.ball(2.1,.09,1.55,.174,wood,0,'鼻子')
  const circle=a.ring(2.1,.09,1.79,.29,gold,0,'鼻子')
  a.animate(0,t=>circle.scale.setScalar(2.7-1.7*t))
}
function cloth(a:Stage){
  const fabric=a.group(2.22,1.63,0,0,'条纹布')
  fabric.add(a.box(0,-1.36,0,3.14,2.72,.09,blue))
  for(const j of range(5))fabric.add(a.box(0,-.31-j*.51,.064,3.13,.14,.03,sky))
  a.animate(0,t=>fabric.scale.y=t)
}
export function burst(a:Stage){
  const balloon=a.ball(2.17,.41,0,1.03,sky,0,'气球')
  a.animate(0,t=>balloon.scale.setScalar(t<.59?.5+1.13*t:0))
  for(const i of range(9)){
    const bit=a.box(2.17,.41,0,.29,.16,.16,sky,0,'碎片')
    a.animate(0,t=>{
      const u=Math.max(0,(t-.59)/.41)
      bit.scale.setScalar(u>0?1:0)
      bit.rotation.z=i+u*3
      bit.position.set(2.17+Math.cos(i*.7)*1.73*u,.41+Math.sin(i*.7)*1.35*u-.46*u*u,0)
    })
  }
}
function cape(a:Stage){
  const p=a.actor(2.22,.22,blue,0,'背影',1.21)
  p.rotation.y=pi
  const g=a.group(2.22,.57,.51,0,'披风')
  g.add(a.solid(new a.T.CylinderGeometry(.48,1.18,1.74,20),red,[0,-.87,0],0))
  a.animate(0,t=>g.scale.set(1,t,.24))
}
function score(a:Stage){
  for(const i of range(5))a.box(2.22,1.14-i*.47,0,3.91,.032,.05,cream,0,'五线谱')
  for(const i of range(4)){
    const x=.87+.87*i
    const note=a.group(x,-.75+i*.47,.12,0,'音符')
    note.add(a.ball(0,0,0,.21,gold),a.drum(.18,.48,0,.036,.96,gold))
    a.animate(0,t=>note.scale.setScalar(Math.min(1,Math.max(0,4*t-i))))
  }
}
function touch(a:Stage){
  a.ball(2.16,-.66,0,.94,red,0,'球面')
  const palm=a.group(2.36,2.3,0,0,'手指')
  palm.add(a.ball(0,0,0,.47,0xffb589))
  for(const i of [-1,0,1])palm.add(a.rod([.23*i,0,0],[.23*i,i?-.64:-.92,0],.117,0xffb589))
  a.move(palm,0,[2.24,1.32])
}
function pagoda(a:Stage){
  for(const i of range(4)){
    const tier=a.group(2.21,-1.08+i*.84,0,0,'塔身')
    tier.add(a.drum(0,0,0,1.12-i*.21,.62,wood),a.solid(new a.T.ConeGeometry(1.71-i*.28,.64,8),green,[0,.47,0],0))
    a.animate(0,t=>tier.scale.setScalar(Math.max(0,Math.min(1,4*t-i))))
  }
  a.drum(2.21,2.17,0,.068,.45,gold,0,'塔尖')
}
function bow(a:Stage){
  const p=a.actor(1.34,.11,sky,0,'俯身',1.16)
  p.rotation.y=pi/2
  a.animate(0,t=>{p.rotation.x=t*.96;p.position.set(1.34+Math.sin(t*.96)*1.29,1.29*Math.cos(t*.96)-1.18,0)})
  a.drum(3.43,-1.07,0,.054,.77,green,0,'茎')
  for(const i of range(6))a.ball(3.43+.27*Math.cos(i*pi/3),-.73+.27*Math.sin(i*pi/3),0,.19,red,0,'花瓣')
}
export function prize(a:Stage){
  a.actor(2.69,.11,red,0,'领奖',1.26)
  const g=a.group(.72,1.08,.41,0,'五角星')
  for(const i of range(5)){
    const tip=a.solid(new a.T.ConeGeometry(.23,.53,4),gold,[.33*Math.sin(i*.4*pi),.33*Math.cos(i*.4*pi),0],0)
    tip.rotation.z=-i*.4*pi;g.add(tip)
  }
  a.move(g,0,[2.11,-.21,.49],.46)
}
function special(a:Stage){
  for(const i of range(9)){
    const ball=a.ball(1.14+i%3,1.18-Math.floor(i/3),0,.39,i===5?gold:blue,0,i===5?'特别的黄球':'蓝球')
    if(i===5)a.animate(0,t=>ball.position.z=1.22*t)
  }
}
export function exercise(a:Stage){
  const kid=a.person(2.18,.26,0,red,0,'体操')
  for(const d of [-1,1]){
    const arm=a.group(d*.27,.16,0)
    arm.add(a.drum(0,-.47,0,.112,.94,red),a.ball(0,-.97,0,.14,cream))
    kid.add(arm)
    a.animate(0,t=>arm.rotation.z=d*pi/2*Math.sin(pi*t))
  }
  a.size(kid,1.35)
}
function take(a:Stage){
  a.box(2.14,-.86,0,3.86,.22,1.28,wood,0,'桌子')
  const g=a.group(2.26,-.47,0,0,'拿书')
  g.add(a.book(0,0,0,red,0,'书'),a.ball(.6,.21,.21,.29,0xffb781),a.rod([.6,.21,.21],[1.74,.57,.21],.21,blue))
  a.move(g,0,[2.02,1.04])
}
function wheels(a:Stage){
  for(const x of [1.29,3.22]){
    const wheel=a.group(x,.21,0,0,'转轮')
    wheel.add(a.ring(0,0,0,.81,red,0,'',.098),a.ball(0,0,0,.16,cream))
    for(const i of range(6))wheel.add(a.rod([0,0,0],[.81*Math.cos(i*pi/3),.81*Math.sin(i*pi/3),0],.05,gold))
    a.animate(0,t=>wheel.rotation.z=-t*2*pi)
  }
}
export function expression(up:boolean):LessonScene{
  return a=>{
    a.ball(2.18,.16,0,1.46,0xffbd8a,0,'表情')
    for(const d of [-1,1]){
      a.ball(2.18+d*.51,.42,1.33,.134,navy,0,'眼睛')
      const brow=a.box(2.18+d*.51,.82,1.21,.63,.094,.07,wood,0,'眉毛')
      a.animate(0,t=>brow.rotation.z=d*(up?-.12:.52)*t)
    }
    for(const i of range(19)){
      const x=(i-9)/9
      const p=a.ball(2.18+.69*x,-.43,1.36,.078,red,0,'嘴角')
      a.animate(0,t=>p.position.y=-.43+(up?.38:-.38)*t*(x*x-.4))
    }
  }
}
function daughter(a:Stage){
  pin.family(4)(a)
  for(const d of [-1,1])a.ball(2.61+d*.26,.36,.61,.123,navy,0,'辫子')
}
function pull(a:Stage){
  const g=a.group(1.08,-.16,0,0,'拉车')
  g.add(a.cart(0,0,red),a.rod([.89,0,0],[1.86,.64,0],.037,cream),a.ball(1.86,.64,0,.17,gold))
  a.move(g,0,[2.4,-.16])
}
function donkey(a:Stage){
  const g=pin.pony(a,1.64,-.19)
  g.userData.note='小驴'
  for(const d of [-1,1]){
    const ear=a.ball(.81,1.66,d*.19,.141,wood)
    ear.scale.y=3.31;ear.rotation.z=d*.28;g.add(ear)
  }
  a.move(g,0,[2.61,-.19])
}
