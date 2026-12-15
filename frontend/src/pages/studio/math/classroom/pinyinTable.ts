import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,red,gold,cream,wood,navy,range,pi } from './stage.ts'
import * as pin from './recognitionPinyin.ts'
import * as first from './recognitionOne.ts'
import * as tales from './recognitionTales.ts'
import * as autumn from './recognitionAutumn.ts'

type Stage=Parameters<LessonScene>[0]

// 正面看口形，侧面看舌位。例字保留声调，拼音表本身不标调。
const mouth:Record<string,number[]>={
  a:[.98,.72],o:[.58,.63],e:[.91,.31],i:[1.02,.12],u:[.32,.31],ü:[.4,.22],
}
const opening:Record<string,string>={yi:'i',wu:'u',yu:'ü',ye:'ie',yue:'üe',yuan:'üa',yin:'i',yun:'ü',ying:'i',y:'ia',w:'uo',un:'u',ün:'ü'}
export function lips(a:Stage,phone:string,finish?:string){
  const sound=opening[phone]??phone
  const [w,h]=mouth[sound[0] in mouth?sound[0]:'a']
  const [endW,endH]=mouth[sound.at(-1)!]??[w,h]
  const face=a.group(-2.24,.34,0,1,'嘴唇开合示意')
  const lip=a.ring(0,.01,0,1,red,0,'',.116)
  const inside=a.ball(0,.01,0,1,0x5f2434)
  face.add(inside,lip)
  const closed=['b','p','m','f'].includes(phone)
  if(phone==='f')for(const d of [-1,1])face.add(a.box(d*.29,.21,.14,.56,.35,.16,cream))
  const nose=phone==='m'
  if(nose)for(const d of [-1,1])face.add(a.ball(d*.35,.78,.03,.147,wood))
  a.animate(1,t=>{
    const u=closed?Math.max(0,2*t-1):t
    const width=closed?.87:w+(endW-w)*u
    const height=closed?.055+(nose?0:phone==='f'?.09:.39)*u:h+(endH-h)*u
    lip.scale.set(width,height,.71)
    inside.scale.set(width,height,.081)
    face.rotation.y=(1-t)*.52
  })
  if(closed&&finish){
    const first=mouth[finish[0]]
    const last=mouth[finish.at(-1)!]??first
    a.actions.push((step,t)=>{
      if(step!==2)return
      const u=Math.min(1,3*t),v=Math.min(1,Math.max(0,(t-.34)*1.71))
      const w=.87*(1-u)+u*(first[0]+(last[0]-first[0])*v)
      const h=(nose?.055:phone==='f'?.145:.445)*(1-u)+u*(first[1]+(last[1]-first[1])*v)
      lip.scale.set(w,h,.71)
      inside.scale.set(w,h,.081)
    })
  }
  if(closed)for(const i of range(6)){
    const gas=a.ball(-2.24+(i%2?-.35:.35),0,.21,.066,sky,1,nose?'鼻腔出气':'口腔出气')
    a.animate(1,t=>{
      const u=Math.max(0,(t-.31)*1.45)
      gas.visible=u>i*.081
      gas.position.z=.21+(u-i*.081)*(phone==='p'?2.64:.83)
      gas.position.y=(nose?1.11:.34)-u*(phone==='p'?.54:.17)
    })
  }
}
export function tongue(a:Stage,phone:string){
  const back=['g','k','h'].includes(phone)||phone.endsWith('ng')
  const middle=['j','q','x'].includes(phone)
  const curl=/^(zh|ch|sh|r|er)/.test(phone)
  const flat=['z','c','s','zi','ci','si'].includes(phone)
  const nasal=phone==='n'||phone.endsWith('n')||phone.endsWith('ng')
  const target=back?-.79:middle?.02:curl?.6:flat?1.12:.97
  const top=back?1.14:flat?.47:middle?1.18:1.09
  const x=-2.28
  a.path([[x-1.44,.64],[x-1.13,1.14],[x,1.3],[x+.91,1.14],[x+1.37,.96]],cream,1,.063,'上腭')
  a.box(x+1.39,.69,0,.26,.59,.38,cream,1,'上门牙')
  a.path([[x+1.42,-.19],[x+.91,-.56],[x-1.36,-.56]],wood,1,.084,'下颌')
  const stop=['d','t','g','k','j','q','zh','ch','z','c'].includes(phone)
  for(const i of range(24)){
    const v=i/23,u=-1.28+v*(curl?1.96:2.44)
    const ridge=Math.exp(-((u-target)**2)/(curl?.096:back?.46:.27))
    const part=a.ball(x+u,0,.16,.14,red,1,'红色是舌头')
    a.animate(1,t=>{
      const raise=stop?Math.min(1,t*2.5,1.47-t):t
      const h=.52+raise*ridge*(top+.04-(nasal||stop||phone==='l'?0:.19))
      part.scale.set(1,h/.28,1.59)
      part.position.y=-.55+h/2
    })
  }
  a.ring(x+target,top,.52,.22,gold,1,'注意发音部位',.033)
  if(nasal||phone==='l'||['t','k','q','ch','c','chi','ci'].includes(phone))for(const j of range(5)){
    const p=a.ball(x,0,.18,.061,sky,1,nasal?'鼻腔出气':phone==='l'?'舌侧出气':'送气')
    a.animate(1,t=>{
      const u=(j*.19+t)%1
      p.position.set(x+(nasal?-.95+2.17*u:.14+1.84*u),nasal?1.43:phone==='l'?.1:.33-.2*u,.37)
    })
  }
}
function sound(kind:string,phone:string,example:string,word:string,look:string,how:string,say:string,scene:LessonScene):Entry{
  const tone=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'].findIndex(chars=>[...example].some(c=>chars.includes(c)))
  return [kind+'表 · '+phone,'看图 '+look,'发音 '+how,'跟读 '+say,a=>{
    scene(a)
    a.label(phone,[-2.27,2.04],0,.91,'#81e6ff')
    if(['b','p','m','f','y','w'].includes(phone)||(!phone.endsWith('n')&&!phone.endsWith('ng')&&phone!=='er'&&(kind==='韵母'||['yi','wu','yu','ye','yue'].includes(phone))))lips(a,phone)
    else tongue(a,phone)
    const point=(u:number)=>[-3.66+u*2.82,-1.69+[.67,.67*u,2.06*(u-.41)**2,.69*(1-u)][tone],.15]
    a.path(range(32).map(j=>point(j/31)),sky,2,.045,'例字第'+(tone+1)+'声')
    const bead=a.ball(0,0,0,.129,gold,2,'跟着金球读声调')
    a.animate(2,t=>bead.position.fromArray(point(t)))
    a.captions([phone,example,word])
  }]
}
export function ripples(a:Stage){
  a.drum(2.19,-.42,0,1.94,.23,blue,0,'水面').rotation.x=.48
  for(const i of range(3)){
    const wave=a.ring(2.19,-.24,0,1,sky,0,'波纹')
    wave.rotation.x=1.09
    a.animate(0,t=>wave.scale.setScalar(t*(i+1)*.59))
  }
}
export function wheel(a:Stage){
  const roll=a.group(1.39,.09,0,0,'车轮')
  roll.add(a.ring(0,0,0,1.19,sky,0,'',.11),a.ball(0,0,0,.18,gold))
  for(const i of range(6)){
    const v=i*pi/3
    roll.add(a.rod([0,0,0],[1.16*Math.sin(v),1.16*Math.cos(v),0],.045,cream))
  }
  a.animate(0,t=>{roll.position.x=1.39+1.61*t;roll.rotation.z=-1.35*t})
}
export function shoal(a:Stage){
  for(const i of range(5)){
    const fish=a.size(pin.fish(a,.68+i%2,.9-.52*i),.46)
    a.move(fish,0,[2.4+i%2,.9-.52*i],.54)
  }
}
export function meal(a:Stage){
  a.solid(new a.T.CylinderGeometry(1.26,.62,1.06,32),blue,[2.23,-.56,0],0,'饭碗')
  for(const i of range(7))a.ball(1.28+i*.31,.03+.24*Math.sin(i*pi/6),0,.28,cream,0,'米饭')
  const spoon=a.group(2.46,.35,.47,0,'勺子')
  spoon.add(a.rod([0,0,0],[1.53,.59,0],.057,wood),a.drum(0,0,0,.41,.12,gold),a.ball(0,.15,0,.21,cream))
  a.move(spoon,0,[1.76,1.29,.47])
}
export function hedgehog(a:Stage){
  const animal=a.group(1.29,.03,0,0,'刺猬')
  animal.add(a.ball(0,0,0,.84,wood),a.ball(.85,-.13,0,.48,cream),a.ball(1.31,-.1,0,.11,navy),a.ball(.96,.04,.42,.061,navy))
  for(const j of range(12)){
    const v=j*.22-.76
    const spine=a.solid(new a.T.ConeGeometry(.14,.58,6),gold,[-.93*Math.sin(v),.93*Math.cos(v),.12],0)
    spine.rotation.z=v
    animal.add(spine)
  }
  a.move(animal,0,[2.77,.03],.2)
}
export const sounds:Entry[]=[
  sound('声母','b','bā','八个','数一数，苹果一共有八个。','先闭上双唇，轻轻打开，气流很弱。','连读八个。试试把纸条放在嘴前，它动得厉害吗？',first.apples(8)),
  sound('声母','p','pāi','拍球','看球拍碰到小球，读拍。','闭住双唇再打开，气流一下冲出来，送气比八的开头强。','读拍球。说一说拍和八开头的气流有什么不同。',pin.hitBall),
  sound('声母','m','mǎ','小马','草地上跑来一匹小马。','双唇闭起来，气从鼻子走。摸摸鼻翼，轻轻哼一下。','小马。再读妈妈，两个词里的马和妈声母相同。',pin.horse),
  sound('声母','f','fēi','飞鸟','小鸟展开翅膀，飞起来了。','上齿轻碰下唇，让气流从缝里擦出来。','飞鸟。再读飞和风，它们开头都要用到下唇。',autumn.flight),
  sound('声母','d','dà','大球','比较两个球，先说大。','舌尖先顶住上齿龈，然后放开，气流比较弱。','读大球。再说大地，找出两个字相同的声母。',pin.sizes(true)),
  sound('声母','t','tǔ','泥土','嫩芽从哪里长出来？读土。','舌尖先顶住上齿龈，再放开，送出一股明显的气。','泥土。把土和大连着读一遍，哪一个开头送气强？',pin.soil),
  sound('声母','n','nǐ','你好','看看说话的人在对谁说你。','舌尖抵住上齿龈，让气流从鼻腔通过。','读你好，再说你们。听清开头的鼻音。',first.pronoun(1)),
  sound('声母','l','lù','马路','沿着白色标线，认一认马路。','舌尖抵住上齿龈，气从舌头两边出来。','马路。再读路和鹿，听一听两个字的读音。',pin.road),
  sound('声母','g','gē','哥哥','沿着圆圈找到哥哥。','舌面后部先抬高，接近软腭，再放开，气流弱。','哥哥。第二个哥读得轻短些。',pin.family(2)),
  sound('声母','k','kāi','开门','门扇向两边转动，读开。','舌面后部先抬高再放开，送气很明显。','开门。试着读开和该，比较谁的开头送气更强。',autumn.gate(true)),
  sound('声母','h','hé','河流','水一路流过来，这是一条河。','舌面后部抬起，留下一条缝让气流擦过。','河流。再说河水，感受河字开头的气流。',first.river),
  sound('声母','j','jī','小鸡','看地上的小脚印，读鸡。','舌尖靠近下门牙，舌面前部抬起，放开时送气弱。','小鸡。再读积木，听鸡和积相同的起音。',autumn.chick),
  sound('声母','q','qí','下棋','棋子落在棋盘上，读棋。','舌尖靠近下门牙，舌面前部抬起，再放开，送气强。','下棋。棋和鸡相比，哪一个开头送气更强？',pin.chess),
  sound('声母','x','xiǎo','小球','注意金圈里的球，读小。','舌面前部抬起，留出窄缝，气流从缝里擦出来。','小球。再说小溪，试试两个字开头相同的声母。',pin.sizes(false)),
  sound('声母','zh','zhú','竹子','一节一节往上长的是竹子。','舌尖翘起，先挡住气流再放开，送气弱。','竹子。再说蜘蛛，找找两个音节开头的共同点。',autumn.bamboo),
  sound('声母','ch','chǐ','尺子','读尺，看看尺子上的刻度。','舌尖翘起，先挡住气流，再放开，送气强。','尺子。交替读尺和纸，哪一个起音送气强？',autumn.ruler),
  sound('声母','sh','shū','书本','看桌上的书，单独读书。','舌尖翘起来，和上腭之间留一条缝，气流从中间擦过。','书本。再说书和树，声母一样，声调不一样。',pin.books(2)),
  sound('声母','r','rén','人们','小伙伴走到一起，读人。','舌尖向后翘，不把气流堵死。轻轻摸喉咙，感受振动。','人们。再说日出，感受日字开头的振动。',autumn.crowd),
  sound('声母','z','zuò','坐下','人从站着变成坐着，读坐。','舌尖靠近上门牙背，先挡住气流，再松开，送气弱。','坐下。再说做事，坐和做的读音一样。',first.posture(false)),
  sound('声母','c','cǎo','青草','地面长出一丛青草。','舌尖靠近上门牙背，先挡住气流，再放开，送气强。','青草。把草和早对着读一读，感受气流的不同。',pin.grass),
  sound('声母','s','sān','三个','数一数，算珠一共有三个。','舌尖靠前，气流一直从窄缝里擦过。','三个。再说三和山，后一个要把舌尖翘起。',pin.beads(3)),
  sound('声母','y','yáng','山羊','找到卷角的小羊，读羊。','读羊的时候，先从衣的口形滑向后面的音。','山羊。观察羊的拼音，开头用的是衣这个音节开头的字母。',tales.cattle(true)),
  sound('声母','w','wǒ','我们','看说话的同学指着自己，读我。','读我的开头，嘴唇先拢圆，再慢慢打开。','我们。再看我的拼音，找一找最前面像两道小山谷的字母。',first.pronoun(0)),
  sound('韵母','a','mā','妈妈','看看家长和孩子，读妈妈的妈。','双唇自然展开，嘴张大，舌头放低，发啊的音。','读妈妈，再说爸爸，听两个称呼里相同的韵母。',pin.family(1)),
  sound('韵母','o','bō','波纹','看看圆圈怎么向外扩散，读波。','嘴唇拢圆，开口比啊小。注意保持圆唇。','波纹。再读山坡的坡，听听和波相同的韵母。',ripples),
  sound('韵母','e','hé','禾苗','看谷穗垂下来的样子，读禾。','嘴唇自然展开，开口不大，舌面后部稍稍抬起。','禾苗。读白鹅的鹅，找到和禾相同的韵母。',first.grain),
  sound('韵母','i','bǐ','铅笔','看铅笔的笔尖，读笔。','嘴角向两边展开，上下牙齿靠近，舌面前部抬高。','铅笔。再说小米，听笔和米相同的韵母。',autumn.pencil),
  sound('韵母','u','shù','大树','抬头看树冠，读树。','嘴唇拢圆，口形很小，舌面后部抬起。','大树。再读小路，比较树和路的韵母。',autumn.woods(1)),
  sound('韵母','ü','yú','小鱼','水里游来一条小鱼。','先摆出衣的舌位，舌面前部抬起，再把嘴唇拢圆。','小鱼。看鱼的拼音，韵母上面两点省写了，读音没有变。',pin.fishScene),
  sound('韵母','ai','bái','白色','观察滚动的小球，读白。','从大口形开始，逐渐合小，嘴角向两边展开。','白色。再读白菜，两个字的韵母一样。',pin.colors(cream)),
  sound('韵母','ei','hēi','黑色','看看球的颜色，读黑。','嘴唇自然展开，开口逐渐变小，声音连起来。','黑色。再说飞，试着拉长开头，轻轻收尾。',pin.colors(navy)),
  sound('韵母','ui','shuǐ','水滴','水珠落下来，读水。','嘴唇先拢圆，再逐渐展开，最后接近衣的口形。','水滴。再看水的拼音，声调标在后一个字母上。',first.water),
  sound('韵母','ao','táo','桃子','看枝头的果子，读桃。','先把嘴张大，慢慢收小，嘴唇渐渐拢圆。','桃子。再说毛桃，听两个字相同的韵母。',autumn.peach),
  sound('韵母','ou','gǒu','小狗','看小狗摇尾巴，单独读狗。','先把嘴唇拢圆，再向更小更圆的口形滑动。','小狗。再说手，注意两个音都要圆唇收尾。',tales.dogScene),
  sound('韵母','iu','niú','小牛','看看草地上的牛，读牛。','先展唇，再滑向圆唇。和水的韵母相比，口形变化的方向倒过来了。','小牛。再说水流的流，注意声调标在后一个字母上。',tales.cattle(false)),
  sound('韵母','ie','xié','鞋子','先找一双鞋，读鞋。','开头接近衣的口形，嘴唇展开，开口逐渐变大。','鞋子。再说写字的写，听听它和鞋的韵母。',autumn.shoes),
  sound('韵母','üe','xuě','雪花','雪花飘下来，读雪。','开头是鱼的口形，再把嘴唇展开，一口气读完。','雪花。雪的拼音省去两点，看见前面的声母就能认出来。',pin.snowfall),
  sound('韵母','er','ěr','耳朵','看看声波传到脸的哪一边，读耳。','嘴微微张开，舌尖向上卷。这是一个特殊韵母。','耳朵。再说二，它们能自己成为音节。',first.face('耳')),
  sound('韵母','an','shān','高山','看山峰一高一低，读山。','从大口形开始，最后把舌尖抵到上齿龈，让气流从鼻腔出来。','高山。再说山和伞，听听相同的前鼻韵母。',first.mountains),
  sound('韵母','en','mén','大门','门慢慢关上，读门。','开头嘴唇自然展开，收尾时舌尖向上，抵住上齿龈。','大门。把门和人连着读，听末尾的鼻音。',autumn.gate(false)),
  sound('韵母','in','jīn','金色','看圆片叠起来，读金。','先读衣的音，再让舌尖抵住上齿龈，鼻腔出气。','金色。再读心，找出相同的前鼻韵母。',autumn.coins),
  sound('韵母','un','lún','车轮','看看车轮怎么滚动，读轮。','从圆唇开始，最后舌尖抵住上齿龈，气从鼻腔出来。','车轮。再说春天的春，找出相同的韵母。',wheel),
  sound('韵母','ün','qún','一群','一群小鱼一起游动，读群。','先用鱼的口形起音，舌尖最后抵住上齿龈。','一群。看群的拼音，两点省去了，读时还要保留鱼的起音。',shoal),
  sound('韵母','ang','fāng','正方形','看四条边围出一个方形，读方。','先张大嘴，收尾时抬起舌面后部，舌尖不用顶住上齿龈。','正方形。再说方向，注意方的后鼻音。',tales.square),
  sound('韵母','eng','fēng','大风','看风吹动了什么，读风。','开头嘴唇自然展开，收尾时把舌面后部抬高。','大风。再读风和灯，听听两个字末尾的鼻音。',autumn.wind),
  sound('韵母','ing','bīng','冰块','冰块渐渐融化，读冰。','从衣的口形起音，再抬起舌面后部收尾。','冰块。再读冰和宾，前一个用舌面后部收尾，后一个用舌尖。',pin.ice),
  sound('韵母','ong','dōng','东方','箭头指到了右边，读东。','拢圆嘴唇，舌面后部抬起收尾，气从鼻腔出来。','东方。再说东和冬，听相同的后鼻韵母。',autumn.compass(1)),
  sound('整体认读音节','zhi','zhǐ','白纸','纸张慢慢展开，读纸。','舌尖向后翘，整体读纸，后面不用再加一个衣的音。','白纸。再读一只鸟的只，指出声调变在哪里。',pin.sheet),
  sound('整体认读音节','chi','chī','吃饭','看看碗里的食物，读吃。','舌尖翘起，送气较强，整个音节一口气读出。','吃饭。再说吃和知，比比开头送气的强弱。',meal),
  sound('整体认读音节','shi','shī','老师','看黑板前讲课的人，读师。','翘起舌尖，气从窄缝通过。看到这一组字母，直接读师。','老师。再读石头的石，同一个音节换成了第二声。',autumn.teacher(false)),
  sound('整体认读音节','ri','rì','日出','太阳从低处升起，读日。','舌尖向后翘，气流从缝里通过，喉咙有振动。','日出。再说生日，听清最后的第四声。',first.sunrise),
  sound('整体认读音节','zi','zǐ','子女','指一指大人旁边的孩子，读子。','舌尖在前，整体读子，不要读成翘舌的纸。','子女。再读字，比较第三声和第四声。',pin.family(4)),
  sound('整体认读音节','ci','cì','刺猬','看看背上有小刺的动物，读刺。','舌尖在前，起音送气强，带着第四声整体读。','刺猬。再读词语的词，保持平舌，声调变了。',hedgehog),
  sound('整体认读音节','si','sì','四个','给苹果计数，读四。','舌尖靠近上门牙背，气从缝里擦过，直接读四。','四个。再说四和十，只有后一个要翘舌。',first.apples(4)),
  sound('整体认读音节','yi','yī','衣服','衣架上挂着什么？读衣。','嘴角向两边展开，保持小口形，看到这两个字母直接读衣。','衣服。再说医生的医，找找相同的音节。',tales.shirt),
  sound('整体认读音节','wu','wū','乌鸦','黑色的鸟落到树枝上，读乌。','把嘴唇拢圆，保持小口形，直接读乌。','乌鸦。再读五，音节相同，声调不同。',pin.crow(true)),
  sound('整体认读音节','yu','yǔ','雨点','看一滴滴水从天上落下，读雨。','舌面靠前，嘴唇拢圆。两点虽然省写了，读音仍和鱼的韵母相同。','雨点。再说下雨，读准第三声的雨。',autumn.rain(false)),
  sound('整体认读音节','ye','yè','树叶','树叶从枝头飘下，读叶。','嘴角展开，开口慢慢变大，整个音节一起读。','树叶。夜晚的夜和树叶的叶，读音完全相同。',autumn.falling(2)),
  sound('整体认读音节','yue','yuè','月亮','看星星旁边弯弯的月亮，读月。','从鱼的口形开始，嘴唇逐渐展开，带着第四声读月。','月亮。再说音乐的乐，听听这两个音节。',first.moon),
  sound('整体认读音节','yuan','yuán','圆形','看看老师指着的形状，读圆。','先把嘴唇拢圆，舌面靠前，收尾时舌尖抬起。不要漏掉中间的字母。','圆形。再读远，试着把第二声换成第三声。',autumn.teacher(true)),
  sound('整体认读音节','yin','yīn','声音','铃铛摇起来了，读声音的音。','先从衣的口形开始，舌尖最后抵住上齿龈，直接读音。','声音。再说阴天的阴，它和音读法一样。',autumn.bell),
  sound('整体认读音节','yun','yún','白云','抬头看天上飘着什么，读云。','嘴唇先拢圆，舌面靠前，最后用舌尖收尾。','白云。再说云和音，分清圆唇和展唇。',first.skyScene),
  sound('整体认读音节','ying','yǐng','影子','光从旁边照过来，地上出现影子。','从衣的口形起音，收尾时抬高舌面后部，整体读影。','影子。再读影和引，哪个音节最后多了一个字母？',tales.shadow),
]
