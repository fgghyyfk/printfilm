import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { lips } from './chineseOne.ts'
import { pitch,frog } from './readAutumn.ts'
import { bird,fish } from './recognitionPinyin.ts'
import { animal } from './readTails.ts'
import { blossom } from './readCharacters.ts'
import { crescent } from './readMoon.ts'
import { boat } from './recognitionAutumn.ts'
import { livestock } from './recognitionTales.ts'

type Stage=Parameters<LessonScene>[0]

export const readPinyin:[string,Entry[]][]=[
  ['第2单元',[
    ['张大嘴巴读啊的四声','平升 跟着两条线，第一声高而平，第二声从低处扬起来。','转弯 单独读第三声，嘴巴仍然张大，先往下走，再往上转。','下落 第四声从高处往下落。用手指跟着四个球，依次读一遍。',tones('āáǎà')],
    ['圆起嘴唇读喔的四声','前两声 圆起嘴。第一声平平的，第二声像在追问，往上走。','第三声 看小球拐个弯。嘴唇还拢着，声音先降后升。','第四声 从高处往下滑。试着只变声调，保持嘴唇圆圆的。',tones('ōóǒò')],
    ['鹅的韵母读四声','看前两条 发鹅的韵母，嘴角向两边拉开一点。先读平的，再读升的，鹅。','看弯道 跟着弯弯的线，慢慢读第三声。','看斜坡 肚子饿了，饿。这个音从上往下落，是第四声。',tones('ēéěè')],
    ['衣的韵母标调后还剩几个点','看字形 没有标调，竖线上方有一个点。','标调 戴上声调的帽子，原来那一点就去掉了。读衣，移。','换调 换成第三声、第四声，上面仍然只有声调符号。读椅，意。',dots(false)],
    ['鱼的韵母标调时两点留不留','观察 鱼的韵母上有两点。和只有一个点的单韵母比一比。','加调 标第一声和第二声，两点都留着。把第二声读出来，鱼。','换调 雨，玉。换第三声和第四声，两点也还在，声调标在两点上方。',dots(true)],
    ['乌的韵母读四声','平升 嘴唇拢圆向前伸。先平着读乌，再向上扬，读无。','转折 看小球先降再升，单独念五。','降调 球从高处落下来，读雾。试着连读，乌，无，五，雾。',tones('ūúǔù')],
    ['从八到爸换了什么','读一读 八，拔。开头双唇轻轻一碰就打开，后面的韵母响亮，两个音紧紧相连。','变一变 拿着一把尺子，读把。开头不变，声音先降再升。','再变 爸爸的爸，声音往下落。八，拔，把，爸，变的是声调。',tones('bā bá bǎ bà'.split(' '))],
    ['爸爸妈妈第二个字轻轻读','爸爸 读爸爸。第一个爸读第四声，第二个爸短而轻。','妈妈 读妈妈。第一个妈读第一声，后面轻轻带过。','比较 看两组节拍。第二个音节都没有标声调。再叫一遍，爸爸，妈妈。',parents],
    ['女和绿上面为什么有两点','女 女孩的女，开头让气流从鼻子走，接着圆唇。写的时候，韵母上的两点留着。','绿 绿叶的绿，开头让气流从舌头两侧通过。看看韵母上方，两点也保留。','比较 读女、绿，再读怒、路。辨认这两组韵母，要看上面有没有两点。',keepDots],
    ['给大地马路和泥土找位置','远看 放眼望去，脚下广阔的土地叫大地。大地，两个音节都往下落。','近看 弯弯的马路通向远处。马路，第二个字读第四声。','细看 看路边小草下面的泥土。泥土，前一个音向上扬，后一个音拐弯。',ground],
    ['从小白兔的耳朵看到尾巴','毛色 白兔身上的白毛，像一件暖暖的皮袄。','长短 耳朵长长的，尾巴却只有一小团。用手比一比长短。','动作 看看嘴边翘起的胡须。读到嘴巴动的时候，想想小兔子在干什么。',bunny],
  ]],
  ['第3单元',[
    ['画画和荷花的花','画画 听，画画。看画笔从上面落下来，画是第四声。','荷花 荷花的花，声母和韵母跟画一样，声音却高而平。','对比 画一朵花。跟着两条线，说清楚哪个音往下走，哪个音平平的。',paint],
    ['溪流和雨点怎样说话','小溪 看小溪从山坡上流下来，模仿流水的声音，哗哗。','小雨 小雨点落到草地上，轻轻地说，沙沙。','仿说 想一想，风吹过树叶会发出什么声音？试着替风说句话。',waterSounds],
    ['鸽子和鸭子怎样说话','鸽子 看小鸽子落下来。学一学，咕咕，咕咕。','鸭子 小鸭子游过来。换个声音，嘎嘎，嘎嘎。','听辨 咕咕，嘎嘎。两种声音的开头相同，嘴巴后来张得一样大吗？',calls(false)],
    ['花猫和青蛙怎样说话','花猫 花猫的耳朵尖尖的。听一听，喵喵，谁在说话？','青蛙 青蛙跳出来了。嘴唇先拢再张开，读呱呱。','仿说 喵喵，呱呱。你还能想到哪种动物？学着它的声音说一说。',calls(true)],
    ['打鼓下棋搭积木各用哪个动词','打 举起鼓槌，落在鼓面上。这叫打鼓。','下 拿起一颗棋子，放到棋盘上。说下棋。','搭 把积木一块块垒起来。搭积木。只看动作，再把三个词说一遍。',actions],
    ['两只小鸡一起做什么','谁 先说颜色。一只小黄鸡和一只小黑鸡，凑到一起了。','做什么 小爪子刨刨土，小嘴巴捉捉虫。听听刨和捉各说了几次。','仿说 两只小鸡在草地上做游戏。你能用跳跳、跑跑，说一说它们的动作吗？',chicks],
    ['从花到一句完整的话','字 看一朵花。花，写下来是一个字。','词 这是什么颜色的花？红花。红和花连起来，组成一个词。','句子 红花开了。说清楚什么怎么样了，写完这句话，还要加上句号。',sentence],
    ['为什么把等号比作桥','看两边 左边有两颗球，又来一颗。右边现在只有两颗。两边的数量相等吗？','想一想 右边还缺一颗。补上它，左右两边都是三颗，等号把两边连起来。','过桥 小人走过桥了。儿歌把算对题目想成过桥，过桥以前要仔细算一算。',equal],
    ['擦桌子折纸和读书','擦 抹布贴着桌面来回移动，读擦桌子。擦的开头是平舌音。','折 把纸的一边翻向另一边，读折纸。两个字的开头都是翘舌音。','读 书页打开，试着大声读书。书的开头，舌尖也要翘起来。',desk],
    ['绕口令里的十四和四十','十四 一排十颗，再加四颗，十四。先翘舌，再平舌。','四十 每排十颗，一共四排，四十。先平舌，再翘舌。','分清 看着两堆珠子，慢慢说，十四，四十。说清楚了，再加快一点。',numbers],
    ['从鱼鸭乌鸦和蚂蚁中找音节','鱼鸭 水里游来一条鱼和一只鸭。读鱼，鸭。鱼要整体认读，鸭子后一个字读轻声。','乌鸦 树旁飞来乌鸦。乌，鸦。乌是整体认读音节，鸦和鸭读音相同。','蚂蚁 地面上走来小蚂蚁。单独读蚁，和椅子的椅读音一样。',animals],
    ['哪座房子最漂亮的观察顺序','看房子 先找房顶的瓦和下面的墙，用叠词说颜色，青青的，白白的。','看周围 以门口为前面。门前有花，屋后树木排成一行。','问答 你觉得哪座房子最漂亮？儿歌最后点出小学堂。说一说你喜欢它的理由。',school],
  ]],
  ['第4单元',[
    ['萝卜白菜和鸭梨西瓜分两组','看菜 萝卜、白菜，放进同一只篮子里。它们都属于蔬菜。','看果 鸭梨、西瓜，放进另一只篮子里。这一篮是水果。','说类名 说蔬菜，一次就说出了左边两样东西所属的一类。再给右边添一个苹果吧。',baskets],
    ['洗手歌里搓冲擦的顺序','搓 先用肥皂搓搓手。两只手贴在一起，来回移动。','冲 再让清水把泡沫冲走。冲冲手，开头是翘舌音。','擦 最后用毛巾擦擦手。擦，开头是平舌音。跟着动作说，搓，冲，擦。',washing],
    ['从小桥流水看到垂柳桃花','桥下 看小桥下的流水。桥的声音往上扬，流的声音也往上扬。','桥边 柳枝向下垂，所以叫垂柳。注意听，流，柳，声调一样吗？','远处 桃花开了。沿着桥、水、柳树和花的顺序，把你看到的景物说一遍。',spring],
    ['怎样欢迎台湾小朋友','扬帆 小船张开帆，朝台湾驶去。读船、帆，听清一扬一平。','邀请 小朋友登上小船，一起回到学校这边来。','欢迎 两个人面对面，伸手相握。想一想，你会怎样欢迎来参观的朋友？',welcome],
    ['梅花雪花和夜色后面接什么','梅花 梅花怎样了？看花瓣慢慢展开。梅花开。','雪花 雪花在空中飘落。雪花飘。换成动作来回答。','夜色 月亮出来了。夜色怎么样？夜色美。美说的是你的感受。',winter],
    ['月儿和山路哪里相像','看天 月儿弯弯的，读到儿时舌尖轻轻卷起。','看水 小溪绕过山坡，大河一直流向海边。顺着水道画一画弯。','看路 再顺着山路走到学校。月亮和路差别这么大，为什么都能用弯弯来形容？',curves],
    ['蓝天白云和草原森林','抬头 蓝天上飘着白云。天和云，收尾时舌尖轻轻抵住上齿龈。','低头 地上是草原。原，整个音节一起读，读第二声。','远望 远处是森林。听，森，林。两个音收尾时舌尖都要抵住上齿龈。',landscape],
    ['白云小鸟和鱼儿的家','白云 看天上的白云。先说家在哪里，再说是谁的家，蓝天是白云的家。','小鸟 小鸟飞回树林。学着前面的样子，把树林放在前面，试着说一遍。','小鱼 鱼儿游进小河。换成小河开头，你能说完整吗？',homes],
    ['种子的家和我们的家','种子 一粒种子钻进土里，泥土就是它的家。','花朵 一棵小苗慢慢长大，开出了花朵。','比喻 儿歌里用花朵来比喻小朋友。我们在祖国的怀抱里长大，祖国就是我们的家。',seed],
    ['游泳滑冰和打乒乓球','游泳 看手臂在水里划动。泳，声音收在后鼻音上。','滑冰 冰刀贴着冰面向前滑。冰，读第一声，舌面后部抬起收尾。','打球 球在两只球拍之间来回跳。乒，乓。听一听，两个音的后半段一样吗？',sports],
    ['骑自行车的行怎么读','看轮子 自行车有前后两个轮子。找找两个轮子的中心在哪里。','看动作 脚踏板转动，链条带动后轮，车就向前行进。','读一读 骑自行车。这里的行和行走的行读音相同，舌面后部抬起收尾。',bicycle],
    ['两只羊从哪儿来','方向 图上左西右东。两只羊从不同的方向向桥中央走来。','相遇 一只往东，一只往西，在窄桥上碰了头，谁也不肯让。','结果 两只羊一起掉下去了。想一想，为什么会有这个结果？',cross(false)],
    ['怎样让两只羊都能过桥','看桥 桥面太窄，两只羊不能并排走。先停下来，想个办法。','先让 改编一下故事。东边的羊先等一等，西边的羊走过去。','再走 等桥上空了，另一只羊再过桥。用先和再把你想出的办法说给大家听。',cross(true)],
  ]],
]

function tones(words:string|string[]):LessonScene{
  return a=>{
    const vowels=words[0].normalize('NFD').replace(/[^aeiou]/g,'')
    const [w,h]=lips[vowels[0]],[endW,endH]=lips[vowels.at(-1)!]
    const head=a.group(-3.11,.33,0,0,'观察口形')
    const mouth=a.ball(0,-.31,1.16,1,0x54242b)
    const rim=a.ring(0,-.31,1.22,1,red,0,'嘴唇',.086)
    head.add(a.ball(0,0,0,1.14,0xffbf8d),mouth,rim)
    for(const d of [-1,1])head.add(a.ball(.43*d,.48,.98,.097,navy))
    a.actions.push((step,t)=>{
      const u=step===0&&t<1?(t*2)%1:t
      const open=Math.min(1,u*5)
      const slide=Math.max(0,(u-.21)/.79)
      const width=w+(endW-w)*slide,height=(h+(endH-h)*slide)*open
      mouth.scale.set(width,height,.05)
      rim.scale.set(width,height,.74)
    })
    for(const j of range(4))pitch(a,j%2?2.91:-.28,j<2?1.55:-.54,j+1,Math.max(0,j-1),words[j])
    a.captions()
  }
}
function dots(pair:boolean):LessonScene{
  return a=>{
    for(const i of range(5)){
      const x=(i-2)*1.81,s=Math.ceil(i/2)
      if(pair)a.path([[x-.43,.56],[x-.43,-.47],[x-.28,-.71],[x+.14,-.71],[x+.39,-.48],[x+.39,.56],[x+.39,-.71]],cream,s,.082,'圆底')
      else a.rod([x,.51,0],[x,-.71,0],.094,cream,s,'竖')
      if(pair||!i)for(const d of pair?[-1,1]:[0]){
        a.move(a.ball(x+.26*d,1.66,0,.126,gold,s,'韵母上的点'),s,[x+.26*d,.96])
      }
      if(i){
        const y=pair?1.67:1.14
        const path=[[],[-.02,-.02],[-.23,.23],[.16,-.21,.16],[.23,-.23]][i]
        a.path(path.map((h,j)=>[x-.41+.82*j/(path.length-1),y+h]),sky,s,.076,'第'+i+'声')
      }
      a.label((pair?'üǖǘǚǜ':'iīíǐì')[i],[x,-1.48],s,.59)
    }
    a.captions()
  }
}
function parents(a:Stage){
  for(const i of [0,1]){
    const x=i?2:-2
    const p=a.actor(x,.93,i?red:blue,i,i?'妈妈':'爸爸',.86)
    a.animate(i,t=>p.rotation.z=.17*Math.sin(4*pi*t))
    a.label(i?'mā  ma':'bà  ba',[x,-.52],i,.57)
    for(const d of [-1,1]){
      const pulse=a.ball(x+d*.51,-1.42,0,d===1?.15:.38,d===1?cream:gold,2,d===1?'轻声':'原调')
      a.animate(2,t=>pulse.position.y=-1.42+(d===1?.21:.48)*Math.max(0,-d*Math.sin(2*pi*t)))
    }
  }
  a.captions()
}
function keepDots(a:Stage){
  a.actor(-2,.88,gold,0,'女孩',.86)
  const leaf=a.group(2,.91,0,1,'绿叶')
  const blade=a.ball(0,0,0,.73,green)
  blade.scale.set(1.6,.71,.21)
  leaf.add(blade,a.rod([-.99,0,.15],[.92,0,.15],.034,cream))
  a.animate(1,u=>leaf.rotation.z=.71*u)
  for(const i of [0,1]){
    const x=i?2:-2
    a.label(i?'lǜ  绿':'nǚ  女',[x,-.61],i,.66)
    for(const d of [-1,1])a.move(a.ball(x+d,2.13,.38,.105,gold,i,'保留两点'),i,[x+.16*d,-.05])
    a.label(i?'lù  路':'nù  怒',[x,-1.51],2,.61)
  }
  a.captions()
}
function ground(a:Stage){
  const hill=a.box(0,-.64,-.7,8.11,1.26,2.42,wood,0,'大地')
  hill.rotation.x=.2
  a.box(0,.02,-.67,8.13,.16,2.36,green,0,'草地').rotation.x=.2
  a.tree(-3.11,.26,0,.77)
  const route=(t:number)=>[-2.26+4.17*t,.14+.21*Math.sin(t*2*pi),.57]
  a.path(range(54).map(i=>route(i/53)),navy,1,.208,'马路')
  const car=a.size(a.cart(-2,.42,red,1,'马路上的车'),.42)
  a.animate(1,t=>{car.position.fromArray(route(t));car.position.y+=.43})
  for(const d of [-1,0,1]){
    a.rod([2.89,-.45,.81],[2.89+d*.53,.94,.81],.074,green,2,'小草')
    a.rod([2.89,-.45,.81],[2.89+d*.45,-1.13,.81],.035,cream,2,'泥土里的根')
  }
  a.captions(['大地','马路','泥土'])
}
function bunny(a:Stage){
  const rabbit=animal(a,1,0,-.28,0)
  a.move(rabbit,0,[-.57,-.28],.39)
  a.rod([-1.05,.7,.75],[-1.05,1.91,.75],.037,gold,1,'长耳朵')
  for(const i of [-1,0,1]){
    const w=a.rod([.77,.2,.57],[1.87,.61+.24*i,.57],.025,cream,2,'胡须')
    a.animate(2,t=>w.rotation.z=-1.24+i*.21+.08*Math.sin(8*pi*t))
  }
  a.label('长',[-1.76,1.44],1,.48)
  a.label('小',[-2.49,-.19],1,.48)
  a.label('翘',[2.46,.69],2,.48)
  a.captions()
}
function paint(a:Stage){
  a.box(-2,.86,-.26,2.26,1.92,.11,cream,0,'画纸')
  const brush=a.rod([-2.74,1.62,0],[-2.07,2.09,.04],.085,wood,0,'画笔')
  const stroke=a.rod([-2.74,1.62,0],[-1.47,.19,0],.05,red,0,'画下斜线')
  a.animate(0,t=>{brush.position.set(-2.41+1.27*t,1.86-1.43*t,.23);stroke.scale.y=t;stroke.position.set(-2.74+.635*t,1.62-.715*t,0)})
  blossom(a,2,1.12,1)
  pitch(a,-2,-.71,4,2,'huà')
  pitch(a,2,-.71,1,2,'huā')
  a.captions()
}
function waterSounds(a:Stage){
  const point=(u:number)=>[-4+3.47*u,1.57-2.87*u+.24*Math.sin(4*pi*u),0]
  a.path(range(41).map(i=>point(i/40)),blue,0,.28,'溪流')
  for(const i of range(5)){
    const foam=a.ball(0,0,0,.11,cream,0,'哗哗')
    a.animate(0,t=>foam.position.fromArray(point((i/5+t)%1)).setZ(.25))
  }
  a.label('哗哗',[-1.19,1.28],0,.51)
  a.box(2.37,-1.41,.12,3.63,.19,.49,green,1,'草地')
  for(const i of range(12)){
    const x=.72+i*.29
    const drop=a.ball(x,1.77,-.52,.085,sky,1,'雨点')
    a.animate(1,t=>drop.position.y=1.92-3.21*((i*.38+2*t)%1))
  }
  a.label('沙沙',[2.22,1.39,.32],1,.51)
  const tree=a.tree(2.33,-1.35,2,.92)
  a.animate(2,t=>tree.rotation.z=.19*Math.sin(4*pi*t))
  a.captions()
}
function calls(cat:boolean):LessonScene{
  return a=>{
    if(cat){
      const face=a.group(-2,.82,0,0,'小花猫')
      face.add(a.ball(0,0,0,.88,gold),a.ball(0,-.21,.86,.12,red))
      for(const d of [-1,1]){
        face.add(a.solid(new a.T.ConeGeometry(.37,.74,4),gold,[d*.57,.76,0],0),
          a.ball(d*.32,.13,.81,.093,navy))
        for(const i of [-1,1])face.add(a.rod([d*.27,-.25,.81],[d*1.03,-.24+i*.18,.81],.023,cream))
      }
      a.animate(0,t=>face.rotation.z=.22*Math.sin(4*pi*t))
      a.move(frog(a,2,.76,1),1,[2,.71],.77)
    }else{
      a.move(bird(a,-3,1.56,cream),0,[-2.33,.45])
      const duck=bird(a,3,.35,gold,true)
      duck.userData.phase=1;duck.userData.scale.x=-1
      a.move(duck,1,[1.81,.35],.22)
      a.box(2,-.18,-.34,3.46,.21,1.04,blue,1,'水面')
    }
    for(const i of [0,1]){
      const x=i?2:-2
      a.label((cat?['喵喵','呱呱']:['咕咕','嘎嘎'])[i],[x,-.79],i,.53)
      for(const j of [0,1,2]){
        const pulse=a.ring(x+.49*(j-1),-1.54,0,.17,gold,2,'模仿叫声',.027)
        a.animate(2,t=>pulse.scale.setScalar(.81+.6*Math.sin((4*t-j*.52)*pi)))
      }
    }
    a.captions()
  }
}
function actions(a:Stage){
  a.drum(-3,-.06,0,.99,.92,red,0,'鼓')
  a.drum(-3,.4,0,1,.09,cream,0,'鼓面')
  const stick=a.group(-3.71,1.32,0,0,'鼓槌')
  stick.add(a.rod([0,0,0],[1.26,0,0],.07,wood),a.ball(1.25,0,0,.15,gold))
  a.animate(0,t=>stick.rotation.z=-.65*Math.abs(Math.sin(3.5*pi*t)))
  a.box(0,.31,-.2,2.18,2.18,.21,wood,1,'棋盘')
  for(const j of range(5)){
    a.box(j*.43-.86,.31,0,.025,1.72,.06,cream,1)
    a.box(0,1.17-j*.43,0,1.72,.025,.06,cream,1)
  }
  a.move(a.ball(0,2.04,.18,.19,navy,1,'棋子'),1,[.43,.31])
  for(const d of [-1,1])a.box(3+d*.52,-.23,0,.56,1.17,.76,blue,2,'积木')
  a.move(a.box(3,2.1,0,1.91,.54,.79,gold,2,'搭桥'),2,[3,.62])
  a.captions(['打鼓','下棋','搭积木'])
}
function chicks(a:Stage){
  a.box(0,-1.34,-.11,7.82,.24,1.63,green,0,'草地')
  for(const d of [-1,1]){
    const b=bird(a,d*3,.13,d===1?navy:gold)
    for(const j of [-1,1]){
      const foot=a.rod([j*.23,-.26,0],[j*.23,-1.21,0],.06,gold)
      b.add(foot)
      a.animate(1,t=>foot.rotation.z=j*.42*Math.sin(6*pi*t))
    }
    a.animate(0,t=>{b.scale.x=-d;b.position.x=d*(3-1.28*t)})
    a.animate(1,t=>b.rotation.z=d*1.12*Math.sin(2*pi*t))
    a.animate(2,t=>b.position.y=.08+.82*Math.abs(Math.sin(2*pi*t)))
  }
  for(const i of range(5))a.move(a.ball((i-2)*.19,-1.12,.37,.13,red,1,'虫子'),1,[-.72+i*.13,-.87],.22)
  a.label('一起跳',[0,1.91],2,.53)
  a.captions()
}
function sentence(a:Stage){
  a.drum(-1.81,-.39,0,.078,2.67,green,0,'茎')
  a.ball(-1.81,1.04,0,.38,green,0,'花苞')
  for(const i of range(6)){
    const v=i*pi/3
    const petal=a.ball(-1.81,1.13,.29,.43,red,1,'红色花瓣')
    a.animate(2,t=>petal.position.set(-1.81+(.18+.53*t)*Math.cos(v),1.13+(.18+.53*t)*Math.sin(v),.31))
  }
  a.ball(-1.81,1.13,.67,.35,gold,2,'花心')
  for(const [i,line] of ['花','红花','红花开了。'].entries())a.label(line,[1.85,1.47-1.25*i],i,.69)
  a.captions()
}
function equal(a:Stage){
  for(const d of [-1,1]){
    a.box(2.96*d,-.65,0,2.69,.29,1.24,green,0,'岸边')
    for(const i of [0,1])a.ball(2.64*d+i*d*.79,-.16,.47,.31,gold,0,'数一数')
    a.move(a.ball(1.93*d,1.69,.47,.31,red,d===1?1:0,'第三颗'),d===1?1:0,[1.93*d,-.16])
  }
  for(const d of [-1,1])a.box(0,-.86+.21*d,0,3.29,.19,1.2,wood,1,'等号像桥')
  a.move(a.actor(-1.62,.26,sky,2,'过桥',.67),2,[1.63,.26],.46)
  a.label('2 + 1',[-3,1.52],0,.56)
  a.label('3',[3,1.52],1,.56)
  a.captions()
}
function desk(a:Stage){
  a.box(-3,.31,0,2.43,.24,1.12,wood,0,'桌面')
  for(const d of [-1,1])a.box(-3+.89*d,-.62,0,.17,1.79,.21,wood,0)
  const rag=a.box(-3,.57,0,.81,.23,.81,sky,0,'抹布')
  a.animate(0,t=>rag.position.x=-3+.79*Math.sin(6*pi*t))
  a.box(-.52,.22,-.11,1.02,2.01,.06,cream,1,'纸')
  const fold=a.group(0,.22,.03,1,'对折')
  fold.add(a.box(.52,0,0,1.02,2.01,.05,gold))
  a.animate(1,t=>fold.rotation.y=-t*pi)
  a.box(3.45,.21,-.14,1.11,1.84,.13,cream,2,'书页')
  const cover=a.group(2.91,.21,.06,2,'打开书')
  cover.add(a.box(.54,0,0,1.09,1.84,.11,blue))
  a.animate(2,t=>cover.rotation.y=-t*2.82)
  for(const i of range(4))a.box(3.45,.74-i*.29,.02,.79,.08,.05,navy,2)
  a.captions(['擦桌子','折纸','读书'])
}
function numbers(a:Stage){
  for(const [s,n] of [14,40].entries()){
    const x=s?2.17:-2.17
    for(const i of range(n)){
      const y=1.52-.51*Math.floor(i/10)
      const ball=a.ball(x+(i%10-4.5)*.37,y,0,.158,i>=10&&n===14?red:sky,s,'第'+(i+1)+'颗')
      a.animate(s,t=>ball.position.y=y+(.63*(1-Math.min(1,Math.max(0,t*n-i)))))
    }
    a.label(s?'四十':'十四',[x,-.59],s,.53)
    a.label(s?'sì shí':'shí sì',[x,-1.47],2,.53)
  }
  a.captions()
}
function animals(a:Stage){
  a.box(-2.26,-1.31,-.69,3.79,.97,1.04,blue,0,'池塘')
  a.move(a.size(fish(a,-3.17,-1.39),.53),0,[-1.34,-1.31])
  a.move(bird(a,-3,-.36,gold,true),0,[-2.71,-.36])
  a.tree(3.1,-1.43,1,1.14)
  const crow=bird(a,-1.41,1.51,navy)
  crow.userData.phase=1
  a.move(a.size(crow,.81),1,[1.22,1.41],.25)
  const ant=a.group(3,-1.21,.72,2,'蚂蚁')
  for(const i of [-1,0,1]){
    ant.add(a.ball(i*.42,0,0,i===0?.17:.29,wood))
    for(const d of [-1,1])ant.add(a.rod([i*.24,0,0],[i*.44,-.41,d*.39],.042,wood))
  }
  for(const d of [-1,1])ant.add(a.rod([-.41,.11,0],[-.83,.41+d*.18,d*.32],.034,wood))
  a.move(ant,2,[1,-1.21])
  a.captions(['鱼和鸭子','乌鸦','蚂蚁'])
}
function schoolhouse(a:Stage,x:number,y:number,s:number,k=1){
  const g=a.group(x,y,-.38,s,'小学堂')
  g.add(a.box(0,0,0,3.17,1.83,1.43,cream),
    a.solid(new a.T.ConeGeometry(2.67,1.07,4),0x24878d,[0,1.44,0],0),
    a.box(0,-.31,.73,.76,1.23,.14,wood))
  g.children[1].rotation.y=pi/4
  for(const d of [-1,1])g.add(a.box(d,.19,.76,.61,.64,.08,sky))
  return a.size(g,k)
}
function school(a:Stage){
  schoolhouse(a,0,.09,0)
  for(const i of range(5)){
    const t=a.tree((i-2)*1.67,-.21,1,.92)
    t.position.z=-2.1
  }
  for(const d of [-1,1])blossom(a,2.81*d,-.39,1)
  a.move(a.actor(-1.64,-1.21,gold,2,'上学',.54),2,[0,-1.21,.74],.21)
  a.label('小学堂',[0,1.34,.92],2,.46)
  a.captions()
}
function baskets(a:Stage){
  for(const d of [-1,1]){
    const x=d*2.16,s=d===1?1:0
    a.box(x,-1,.9,3.69,.98,.22,wood,s,'篮子')
    a.ring(x,.16,-.74,1.45,wood,s,'提手',.088)
    a.label(s?'水果':'蔬菜',[x,-1,1.08],s,.46)
  }
  const root=a.group(-3,1.36,0,0,'萝卜')
  root.add(a.solid(new a.T.ConeGeometry(.49,1.43,16),red,[0,0,0],0))
  root.children[0].rotation.z=pi
  const greens=a.group(-1.37,1.36,0,0,'白菜')
  for(const i of [-1,0,1]){
    root.add(a.rod([0,.57,0],[.41*i,1.13,0],.115,green))
    const leaf=a.ball(i*.29,0,.14*i,.43,i===0?cream:green)
    leaf.scale.y=2;leaf.rotation.z=-i*.31;greens.add(leaf)
  }
  a.move(root,0,[-3,0])
  a.move(greens,0,[-1.37,0])
  const pear=a.group(1.12,1.5,0,1,'鸭梨')
  pear.add(a.ball(0,0,0,.5,gold),a.ball(0,.42,0,.31,gold),a.drum(0,.77,0,.05,.34,wood))
  a.move(pear,1,[1.12,-.21])
  const melon=a.group(3.19,1.42,0,1,'西瓜')
  melon.add(a.ball(0,0,0,.76,green))
  for(const i of [-1,0,1]){
    const stripe=a.ring(i*.38,0,0,i===0?.76:.66,0x168742,0,'',.051)
    stripe.rotation.y=pi/2;melon.add(stripe)
  }
  a.move(melon,1,[3.19,.07])
  a.move(a.fruit(2.01,1.45,2),2,[2,.07])
  a.captions()
}
function washing(a:Stage){
  for(const d of [-1,1]){
    const palm=a.group(-d*.58,-.16,-d*.27,0,'手掌')
    palm.add(a.ball(0,0,0,.68,0xffb789),a.rod([-d*.36,0,0],[-d*2.91,-.59,0],.37,d===1?blue:red))
    for(const j of range(4))palm.add(a.rod([0,.33-j*.23,0],[1.27*d,.33-j*.23,0],.11,0xffb789))
    a.animate(0,t=>palm.position.x=d*(-.58+.47*Math.sin(6*pi*t)))
  }
  for(const j of range(15)){
    const x=(j%5-2)*.41
    const foam=a.ball(x,-.6+Math.floor(j/5)*.59,1.03,.163,cream,0,'泡沫')
    a.animate(0,t=>foam.position.x=x+.21*Math.sin(8*pi*t))
    a.animate(1,t=>foam.scale.setScalar(1-t))
    const drop=a.ball(x,2,.91,.105,sky,1,'清水')
    a.animate(1,t=>{drop.position.y=2-3.61*((j*.21+2*t)%1);drop.scale.setScalar(t<1?1:0)})
  }
  a.rod([-2.54,1.92,0],[0,1.92,0],.21,sky,1,'水龙头')
  a.drum(0,1.72,0,.22,.63,sky,1,'水龙头')
  a.move(a.box(2.77,-.22,1.21,2.47,1.72,.19,gold,2,'毛巾'),2,[.62,-.26])
  a.captions()
}
function spring(a:Stage){
  a.box(-1.82,-1.37,-.51,4.61,.46,1.46,blue,0,'流水')
  for(const i of [0,1,2])a.move(a.ball(-3.96,-1.34+.09*i,.29,.084,cream,0,'水花'),0,[-.22-i*.57,-1.34])
  a.path(range(33).map(i=>[-4.18+i*.15,-1.05+1.39*Math.sin(pi*i/32)]),wood,0,.16,'小桥')
  a.drum(1.12,-.07,0,.22,2.68,wood,1,'柳树')
  for(const d of [-1,1])for(const i of range(4)){
    const x=d*(.57+i*.32)
    a.path([[1.12,1.13],[1.12+x*.74,1.94],[1.12+x,1.71],[1.12+x,.26+i*.18]],green,1,.058,'垂柳')
  }
  blossom(a,3.37,.02,2)
  a.captions()
}
function welcome(a:Stage){
  a.box(.27,-1.49,-.3,6.74,.57,1.73,blue,0,'海面')
  schoolhouse(a,-3.19,.95,0,.53)
  const ship=boat(a,-1.73,-.85)
  const guest=a.actor(3.31,.02,gold,1,'来参观的朋友',.63)
  a.actions.push((s,t)=>{
    const x=s===0?-1.73+t*4.3:2.57-4.3*(s===1?t:1)
    ship.position.x=x
    guest.position.set(s===2?-1.29-t*.64:x+.53,-.08+(s===2?.44*t:0),.39)
  })
  a.move(a.actor(-3.71,.41,red,2,'欢迎',.66),2,[-2.59,.36,.39])
  a.label('欢迎你',[1,1.32],2,.64)
  a.captions()
}
function winter(a:Stage){
  blossom(a,-2.61,.26,0)
  for(const j of range(20)){
    const x=-1.44+(j%5)*1.26
    const flake=a.group(x,2.22,0,1,'雪花')
    for(const i of range(3)){
      const arm=a.box(0,0,0,.39,.04,.04,cream)
      arm.rotation.z=i*pi/3;flake.add(arm)
    }
    a.animate(1,t=>flake.position.set(x+.12*Math.sin(4*pi*t),2.21-3.99*((t+j*.236)%1),0))
  }
  a.move(a.size(crescent(a,2),.61),2,[2.24,1.92,.92])
  a.captions(['梅花开','雪花飘','夜色美'])
}
function curves(a:Stage){
  a.move(a.size(crescent(a,0),.68),0,[-2.46,1.98])
  a.solid(new a.T.ConeGeometry(.98,1.77,5),green,[-3.51,-.44,-.61],1,'青山')
  a.box(-1.81,-1.64,0,4.24,.48,.61,blue,1,'海')
  schoolhouse(a,3.12,-1.02,2,.51)
  for(const i of [0,1]){
    const at=(u:number)=>[i?2.11+.94*Math.sin(u*2*pi):-1.62+.71*Math.sin(u*2*pi),i?2.1-2.83*u:.71-2.19*u,.19]
    a.path(range(41).map(j=>at(j/40)),i?wood:sky,i+1,i?.12:.18,i?'山路':'溪流')
    const bead=a.ball(0,0,.42,.126,gold,i+1,'沿弯道走')
    a.animate(i+1,t=>bead.position.fromArray(at(t)).setZ(.47))
  }
  a.captions()
}
function skyCloud(a:Stage){
  a.box(0,1.54,-2.2,8.36,1.64,.16,blue,0,'蓝天')
  const cloud=a.group(-2.38,1.53,-.87,0,'白云')
  for(const i of [-1,0,1])cloud.add(a.ball(i*.61,0,0,i?.45:.66,cream))
  a.move(cloud,0,[1.52,1.51])
}
function landscape(a:Stage){
  skyCloud(a)
  a.box(0,-1.43,0,8.26,.61,1.36,green,1,'草原')
  for(const i of range(14)){
    const x=-3.94+.31*i
    const grass=a.rod([x,-1.18,.21],[x+.14,-.69+.18*Math.sin(i),.21],.05,green,1,'草')
    a.animate(1,t=>grass.rotation.z=-.27+.25*Math.sin(5*t+i*.22))
  }
  for(const i of range(4))a.tree(.79+.87*i,-1.09,2,.67+.29*(i%2))
  a.captions()
}
function homes(a:Stage){
  skyCloud(a)
  for(const i of range(3))a.tree(-3.27+.92*i,-1.61,1,.93)
  const sparrow=bird(a,2.1,.36,gold)
  sparrow.userData.phase=1
  a.size(sparrow,.67).userData.scale.x=-.67
  a.move(sparrow,1,[-2.17,.93],.48)
  a.box(2.13,-1.04,-.71,3.92,1.13,.71,blue,2,'小河')
  a.move(a.size(fish(a,.71,-1.04,2),.69),2,[3.03,-1.04])
  a.captions()
}
function seed(a:Stage){
  a.box(-1.68,-1.26,-.41,4.17,.97,.73,wood,0,'泥土')
  a.move(a.ball(-1.68,.79,.12,.24,gold,0,'种子'),0,[-1.68,-1.26])
  blossom(a,-1.68,.55,1)
  for(const d of [-1,1]){
    const leaf=a.ball(-1.68+.37*d,-.53,.14,.24,green,1,'叶子')
    a.animate(1,t=>{leaf.scale.set(1.91*t,t,.73*t);leaf.rotation.z=.46*d})
    a.actor(2.29+d*.83,.21,d===1?red:sky,2,'小朋友',.93)
  }
  a.label('我们的家',[2.29,1.91],2,.51)
  a.captions()
}
function sports(a:Stage){
  a.box(-2.93,-.41,.49,2.56,.61,.18,blue,0,'水面')
  a.ball(-2.27,.25,0,.32,cream,0,'游泳')
  a.rod([-3.62,.04,0],[-2.46,.04,0],.19,gold,0,'身体')
  const arm=a.group(-2.73,.17,.32,0,'划水')
  arm.add(a.rod([0,0,0],[.77,0,0],.117,cream))
  a.animate(0,t=>arm.rotation.z=-4*pi*t)
  a.box(0,-.83,0,2.37,.1,1.07,sky,1,'冰面')
  const skater=a.actor(-.69,.16,red,1,'滑冰',.76)
  for(const d of [-1,1])skater.add(a.box(d*.18,-1.22,.06,.34,.06,.58,cream))
  a.move(skater,1,[.57,.16]);skater.rotation.z=-.2
  a.box(2.94,-.34,0,2.39,.16,.93,blue,2,'球台')
  a.box(2.94,-.09,0,.064,.37,.98,cream,2,'球网')
  for(const d of [-1,1]){
    a.ring(2.94+d*1.2,.43,0,.19,red,2,'球拍',.15)
    a.drum(2.94+d*1.2,.06,0,.076,.46,wood,2)
  }
  const ball=a.ball(2.94,.31,0,.12,gold,2,'乒乓球')
  a.animate(2,t=>{const u=1-Math.abs(2*t-1);ball.position.set(2.14+1.6*u,.31+.64*Math.sin(pi*u),0)})
  a.captions()
}
function bicycle(a:Stage){
  const bike=a.group(-1.55,-.52,0,0,'自行车')
  for(const d of [-1,1]){
    const wheel=a.group(1.49*d,0,0)
    wheel.add(a.ring(0,0,0,.91,cream,0,'',.09),a.ball(0,0,0,.121,gold))
    for(const i of range(6)){
      const spoke=a.box(0,0,0,.037,1.78,.045,sky)
      spoke.rotation.z=i*pi/6;wheel.add(spoke)
    }
    bike.add(wheel)
    a.animate(1,t=>wheel.rotation.z=-3.1*t/.91)
  }
  const back=[-1.49,0,0],pedal=[0,0,0],seat=[-.51,1.37,0],bar=[1.13,1.37,0]
  for(const [p,q] of [[back,seat],[seat,pedal],[pedal,bar],[bar,seat],[bar,[1.49,0,0]],[pedal,back],[bar,[.96,1.96,0]]])bike.add(a.rod(p,q,.079,red))
  bike.add(a.box(-.52,1.47,0,.86,.16,.34,navy),a.box(1.16,1.97,0,.67,.12,.57,wood))
  const chain=a.group(0,0,.24,1,'链条与脚踏板')
  for(const d of [-1,1])chain.add(a.rod([-1.49,d*.12,0],[0,d*.27,0],.033,cream))
  const crank=a.box(0,0,.11,.14,.87,.09,gold)
  chain.add(crank,a.ring(0,0,0,.29,gold))
  bike.add(chain)
  a.animate(1,t=>{chain.scale.setScalar(t>0?1:0);crank.rotation.z=-1.71*t;bike.position.x=-1.55+3.1*t})
  a.label('自行车  zì xíng chē',[-2.17,1.39],2,.45)
  a.captions()
}
function cross(yielding:boolean):LessonScene{
  return a=>{
    a.box(0,-1.63,-.41,5.33,.66,1.74,blue,0,'小河')
    a.box(0,-.16,-.52,5.41,.21,.92,wood,0,'窄桥')
    for(const d of [-1,1]){
      a.box(d*3.31,-.36,-.53,2.23,.58,2.04,green,0,'河岸')
      a.label(d===1?'东':'西',[d*3.54,1.93],0,.47)
      const sheep=livestock(a,true)
      a.actions.push((s,t)=>{
        const progress=s+t
        let x,y=.57
        if(yielding){
          const u=Math.min(1,Math.max(0,progress-(d===1?2:1)))
          x=d*(3.39-6.78*u)
          // The waiting sheep steps aside on the bank.
          if(d===1)x+=.31*(1-u)
          else x-=1.24*u**5
        }else{
          x=d*(3.49-1.63*Math.min(1,progress)-.97*Math.min(1,Math.max(0,progress-1)))
          if(s===2){y-=1.83*t*t;sheep.rotation.z=d*.52*t}
          else sheep.rotation.z=0
        }
        sheep.scale.set(-d*.55,.55,.55)
        sheep.position.set(x,y+.084*Math.abs(Math.sin(4*pi*progress)),yielding&&d===1?1.38:.09)
      })
    }
    a.captions()
  }
}

export const compoundTones:[string,Entry[]][]=[['第4单元',[
  ['复韵母四声 · ai','平升 先张大嘴，再滑向较扁的口形。听，开，台。先是第一声，接着是第二声。','转折 看金球转弯，读海。第三声单独读，声音有低下去又升上来的变化。','下降 爱，第四声。比较开、台、海、爱，四种声调都标在复韵母的第一个字母上。',tones(['āi','ái','ǎi','ài'])],
  ['复韵母四声 · ei','平升 口形从半开滑向扁口。读杯、陪。第一声平，第二声升。','转折 美，第三声。听一听，声音转弯的时候，口形仍然往两边展开。','下降 贝壳的贝，第四声。试着把杯和贝接着念，声母、韵母相同，声调不同。',tones(['ēi','éi','ěi','èi'])],
  ['复韵母四声 · ui','平升 从圆唇滑向扁口，读吹、回。第一声和第二声的线，哪一条向上斜？','转折 水，第三声。注意后面字母原来的一点，要换成拐弯的声调符号。','下降 对，第四声。顺着四条线，读吹、回、水、对。看清声调都写在后一个字母上。',tones(['uī','uí','uǐ','uì'])],
  ['复韵母四声 · ao','平升 先把嘴张大，再慢慢收圆。读高、毛，分别是第一声、第二声。','转折 单独读好，声音先降后升。第三声的符号标在前一个字母上。','下降 跳，第四声。换个词，跑步的跑和跳，韵母相同，声调一样吗？',tones(['āo','áo','ǎo','ào'])],
  ['复韵母四声 · ou','平升 拢圆嘴唇，再收紧一点。读收和头，第一声平稳，第二声上扬。','转折 走，单独读第三声。跟着小球先往下走，再往上拐。','下降 豆，第四声。观察四个声调符号，都在圆圈的上方。',tones(['ōu','óu','ǒu','òu'])],
  ['复韵母四声 · iu','平升 从扁口滑向圆口，读秋、球。第一声和第二声都标在后一个字母上。','转折 读数字九，第三声拐个弯。前面字母上方的点还在。','下降 读六，第四声往下落。再说秋、球、九、六，观察这四次的收口。',tones(['iū','iú','iǔ','iù'])],
]]]
