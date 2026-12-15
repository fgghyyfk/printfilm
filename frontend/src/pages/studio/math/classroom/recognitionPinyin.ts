import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { read, apples, pronoun, river, skyScene } from './recognitionOne.ts'

type Stage=Parameters<LessonScene>[0]

export const pinyinReading:[string,Entry[]][]=[
  ['第2单元',[
    read('爸','bà','爸爸','孩子跑向穿蓝衣的爸爸。','上面是父，下面是巴。','叫两声爸爸，第二个爸读得轻一些。',family(0),4),
    read('妈','mā','妈妈','妈妈把孩子接到身边。','左边是女，右边是马。','妈妈的妈读第一声，小马的马读第三声。',family(1),3),
    read('大','dà','大小','两个球并排，哪个占的地方多？','人字加上一横，像人张开双臂。','大球旁边放着一个小球。',sizes(true),-2),
    read('马','mǎ','小马','看长脖子、四条腿，还有一条长尾巴。','弯弯的笔画里面还有一横。','小马走过草地。把马和妈放在一起读读。',horse,-1),
    read('路','lù','马路','一辆小车沿着宽宽的道路往前开。','左边是足字旁，走路要用脚。','马路上有车，人走在人行道上。',road,7),
    read('土','tǔ','泥土','绿芽从棕色的土里钻了出来。','上横短，下面一横长。','花盆里有泥土，泥土里有种子。',soil,-1),
    read('本','běn','书本','桌上有一本书。','木字的下边加一短横。','一本书，两本书。数书可以用本。',books(1),-1),
    read('学','xué','学习','小朋友走进学校。','下面是子，想想上学的孩子。','我在学校学认字，也学唱歌。',school(false),-3),
    read('校','xiào','学校','看学校门口升起的小旗。','木字旁在左，右边是交。','早上进校门，下午离开学校。',school(true),4),
    read('班','bān','班级','三位同学走到一起，他们在同一个班。','左右都像王，中间有点和撇。','我在一年级一班。你在几班？',classGroup,-4),
    read('级','jí','年级','走楼梯，每上一个台阶叫上一级。','左边是绞丝旁，右边是及。','从一年级升到二年级，年级也往上走了一级。',stairs(1),3),
    read('姓','xìng','姓名','两个小朋友都姓王。','左边是女，右边是生。','王小明姓王。请说说你姓什么。',nameTag(false),3),
    read('名','míng','名字','两个小朋友都姓王，怎么分清他们？','上面是夕，下面是口。','一个叫王明，一个叫王林。他们同姓不同名。',nameTag(true),-3),
    read('王','wáng','小王','看两位同学名字开头相同的字。','三横一竖，竖把三横连起来。','小王和王老师的姓都是王。',nameTag(false),-1),
  ]],
  ['第3单元',[
    read('哥','gē','哥哥','看这对兄弟，哥哥先来接弟弟。','上下各像一个可，上面的竖没有钩。','同一家的男孩子中，年纪大的可以是哥哥。',family(2),-5),
    read('弟','dì','弟弟','年纪小的男孩子跑向哥哥。','上面一点一撇，和关字的开头一样。','哥哥带着弟弟回家。谁的年纪小？',family(3),2),
    read('画','huà','画画','铅笔走一圈，纸上出现了什么？','上面一横，中间是田，下面像个小托架。','我画了一个圆。你想在圆里画什么？',drawing,-2),
    read('花','huā','花朵','看花瓣围着花心展开。','草字头下面是化。','一朵花开了。你喜欢什么颜色的花？',blossom(red),3),
    read('打','dǎ','打球','球拍碰到球，球弹了出去。','提手旁提醒我们，打是用手做的动作。','我会打球，还会打拍子。',hitBall,3),
    read('棋','qí','下棋','一颗棋子落在两条线交叉的地方。','左边是木字旁，右边是其。','我和朋友下棋。轮到谁放棋子了？',chess,4),
    read('积','jī','积木','彩色积木一块一块摞高。','左边是禾，右边是只。','把积木搭成一座高塔。积还有慢慢聚在一起的意思。',blocks,5),
    read('木','mù','木头','一根木头滚到另外两根旁边。','横竖相交，撇和捺向两边展开。','木头能做木桌、木椅。再说一样木头做的东西。',logs,-2),
    read('字','zì','汉字','一本打开的书上出现一个山。','宝盖头下面写子，这就是字。','山是一个字。你还认识哪个字？',glyphLine(1),3),
    read('词','cí','词语','山和水两个字走到一起。','言字旁右边是司。','山水是一个词。读词的时候把两个字连起来。',glyphLine(2),2),
    read('句','jù','句子','书页上的字连起来了，末尾多了一个小圆点。','包字头里有个口。','山很高。这句话说完了，末尾用句号。',glyphLine(3),-3),
    read('子','zǐ','子女','妈妈身边站着她的孩子。','弯钩中间穿过一横。','子女的子读第三声，句子的子读轻声。',family(4),-1),
    read('桌','zhuō','桌子','一块平平的面，下面有四条腿。','下边是木，想想木头做的桌子。','我把书放在桌子上。',deskBook,-4),
    read('纸','zhǐ','白纸','卷起的一页纸慢慢展开。','左边是绞丝旁，右边是氏。','一张白纸，可以写字，也可以画画。',sheet,3),
    read('读','dú','读书','书本打开，小朋友出声地念。','左边是言字旁，右边是卖。','读书时，看清每个字，读完一句停一停。',openBook(true),2),
    read('书','shū','书包','三本书依次摞在一起。','最后一笔是右上角的点。','书包里有三本书。你最想读哪一本？',books(3),-1),
    read('鱼','yú','小鱼','小动物摆动尾巴，在水中游。','上面像鱼头，中间像鱼身，下面一横像鱼尾。','小鱼在水里游来游去。',fishScene,-1),
    read('鸭','yā','鸭子','看扁扁的嘴巴，小动物浮在水上。','左边是甲，右边是鸟。','小鸭子在水面游，小鱼在水下游。',duckScene,-5),
    read('乌','wū','乌黑','一只黑色的鸟飞来了。','鸟字少了里面的一点，就变成乌。','头发乌黑，羽毛也可以乌黑。',crow(false),1),
    read('鸦','yā','乌鸦','看乌鸦收起翅膀，落在枝头。','左边是牙，右边是鸟。','乌鸦和鸭子都带鸟，找找另半边有什么不同。',crow(true),4),
    read('午','wǔ','中午','太阳升高，钟面上的两根针在十二处重合。','竖不穿出最上面的横，和牛字不同。','中午十二点，我们吃午饭。',daytime(12),-1),
    read('星','xīng','星星','夜空里一个个亮点闪了起来。','上面是日，下面是生。','天上有许多星星。第二个星读轻声。',night(true),4),
    read('期','qī','星期','一排七个圆片依次亮起来，表示七天。','左边是其，右边是月。','从星期一到星期日，一共七天。',week,-4),
    read('语','yǔ','语文','小朋友在书前开口说话。','左边的言字旁跟说话有关。','语文课上，我们学说话、学读书。',openBook(true),2),
    read('文','wén','文字','翻开书页，找一找上面的文字。','上面一点一横，下面撇捺交叉。','山和水都是汉字，我们用文字记下见闻。',glyphLine(2),-2),
    read('数','shù','数学','算盘上三颗珠子挨在了一起。','右边是反文旁。数学的数读第四声。','三表示珠子的个数。请再说一个数。',beads(3),-4),
    read('写','xiě','写字','笔尖在纸上移动，留下笔迹。','上面是秃宝盖，和字的宝盖头比一比。','我用笔写字。写完，把笔放好。',writing,2),
    read('会','huì','学会','小朋友终于能把积木搭稳了。','上面是人字头，下面是云。','我学会了搭积木。你学会了什么？',blocks,2),
  ]],
  ['第4单元',[
    read('白','bái','白色','一个球滚过来，像雪一样白。','日的上方加一短撇。','雪是白色的。你还能找到什么白色的东西？',colors(cream),1),
    read('菜','cài','白菜','一片片绿叶围在菜心周围。','草字头下面是采。','白菜是蔬菜。请再说一种蔬菜。',cabbage,3),
    read('西','xī','西边','看太阳从山边落下去。','上面一横，框里有撇和竖弯。','傍晚太阳落向西边。西和东是一对方向。',sunset,-1),
    read('瓜','guā','西瓜','绿皮的瓜分开了，里面是红瓤和黑籽。','看中间的竖提和点，和爪字比一比。','西瓜、南瓜、冬瓜，词尾都有瓜。',melon,-1),
    read('果','guǒ','水果','树上的苹果落下来。','上面像田，下面像木，中间的竖连在一起。','苹果是水果。你还认识哪些水果？',fruitTree,5),
    read('小','xiǎo','小球','把两个球放在一起，哪个占的地方少？','先看中间的竖钩，再看两边。','小球在大球旁。说小的时候，是和哪个球比呢？',sizes(false),1),
    read('桥','qiáo','小桥','小河两岸架起了一条通道。','左边是木字旁，右边是乔。','小朋友从桥上走过，河水从桥下流过。',bridge,4),
    read('流','liú','流水','三条弯曲的水道里，水珠顺着河道走。','左边三点水，右下有三笔向下伸。','水从高处往低处流。',river,3),
    read('柳','liǔ','柳树','细长的树枝弯下来，随风摆动。','木字旁在左，右边是卯。','柳树长在河边，柳条垂向水面。',willow,4),
    read('开','kāi','开花','花瓣从合拢到展开。','两横下面有撇和竖。','花开了，门也能打开。请用开说句话。',blossom(gold),2),
    read('雪','xuě','下雪','白色的小雪花从空中落下来。','雨字头下面有三道横的形状。','雪落在地上，地面变白了。',snowfall,8),
    read('夜','yè','夜晚','月亮出现，天空暗了下来。','上面一点一横，下面左边像单人旁。','夜晚能看见月亮。夜晚和白天有什么不同？',night(false),2),
    read('色','sè','颜色','三个颜色不同的球排成一行。','上半部像兔字的开头，下面是巴。','红色、黄色、蓝色。你能指出蓝色的球吗？',palette,2),
    read('美','měi','美丽','粉色的花慢慢开放。','上面像羊字少了中竖的下半截，下面是大。','花儿真美。用美丽来夸一夸你喜欢的景物。',blossom(0xff9dbc),-3),
    read('蓝','lán','蓝天','找一找和晴天天空颜色相近的球。','草字头下面是监。','蓝天、蓝色、深蓝，听听蓝的读音。',colors(blue),3),
    read('云','yún','白云','太阳旁边飘过一团白白的东西。','上面两横，下面撇折和点。','风一吹，白云向前飘。',skyScene,2),
    read('草','cǎo','小草','一根根绿色的小叶子从地面探出来。','草字头下面是早。','草地上长满了小草。',grass,3),
    read('原','yuán','草原','放眼望去，草地一直连到远处。','外面是厂，里面上边是白，下面是小。','宽广的草原上，小马在跑。',meadow,2),
    read('冰','bīng','冰块','透明的小方块慢慢变成了一摊水。','左边两点，右边是水。','水冻成冰，冰化成水。分清两点水和三点水。',ice,2),
    read('自','zì','自己','小朋友把手指向自己。','目字上面有一撇，和白字比比里面有几横。','自己的事情自己做。你能自己做什么？',pronoun(0),1),
    read('行','xíng','行走','小朋友迈开腿往前走。','左边是双人旁，行走的行读第二声。','人在路上行走，车在路上行驶。',walk,3),
    read('车','chē','汽车','四个轮子带着车身往前走。','横、撇折、横、竖，最后一竖穿过两横。','汽车和自行车都是车。你见过几种车？',road,-1),
    read('晚','wǎn','晚上','天色渐暗，太阳快落山了。','日字旁在左边，右边是免。','傍晚回家，晚上看书。晚和早意思相反。',sunset,4),
    read('昨','zuó','昨天','以中间一天为今天，往前退一天。','日字旁右边是乍，和作字的右边相同。','今天是星期二，昨天就是星期一。',days(-1),4),
    read('今','jīn','今天','找出前一天和后一天之间的今天。','人字头下面有一点，最下面没有令字的点。','今天是星期二。说一说你今天做了什么。',days(0),2),
    read('明','míng','明天','从今天向后数一天。','左边日、右边月，合起来是明。','今天是星期二，明天就是星期三。',days(1),4),
    read('个','gè','一个','数一数眼前的苹果。','人字下面一竖，个可以用来表示数量。','一个苹果，一个书包。请你也说一个。',apples(1),2),
    read('这','zhè','这个','两个苹果一近一远，指一指近的那个。','文的外面有走之底。','这个苹果离我近，那个苹果离我远。',nearFar,-3),
    read('去','qù','出去','小朋友从屋里走到门外。','上面是土，下面是撇折和点。','我走出门，去上学。说一说你要去哪儿。',goOut,3),
    read('年','nián','一年','一圈十二个月走完，又回到一月。','最后一竖穿过中间和下面的横。','一年有十二个月。去年过了是今年。',calendar,-1),
  ]],
]

export function family(target:number):LessonScene{
  return a=>{
    const adult=target===0 || target===1 || target===4
    const big=a.actor(1.15,.31,target===1||target===4?red:blue,0,adult?'家长':'哥哥',adult?1.28:1.04)
    const kid=a.actor(3.89,-.3,gold,0,adult?'孩子':'弟弟',.71)
    if(target===2)a.move(big,0,[2.46,.08,.24],.27)
    else a.move(kid,0,[2.6,-.32,.46],.38)
    const left=target<3
    a.ring(left?(target===2?2.46:1.15):2.6,left?(target===2 ? .75 : 1.08):.16,1.1,left ? .66 : .44,gold,1,'找出称呼对应的人')
    a.label(['爸爸','妈妈','哥哥','弟弟','孩子'][target],[2.22,-1.69],2)
  }
}
export function sizes(big:boolean):LessonScene{
  return a=>{
    a.ball(1.46,.15,0,1.11,red,0,'大球')
    a.move(a.ball(4.1,1.17,0,.49,sky,0,'小球'),0,[3.53,-.47,0],.32)
    a.box(2.27,-1.03,0,4,.11,1.7,wood,0,'同一平面')
    a.ring(big?1.46:3.53,big ? .15 : -.47,1.22,big?1.22:.6,gold,1,'比较大小')
  }
}

export function pony(a:Stage,x:number,y:number){
  const g=a.group(x,y,0,0,'小马')
  const body=a.ball(0,0,0,.54,wood)
  body.scale.x=1.63
  const muzzle=a.ball(1.12,.72,0,.31,wood)
  muzzle.scale.x=1.52
  g.add(body,muzzle,a.rod([.5,.05,0],[.91,1.06,0],.31,wood),a.ball(.93,1.04,0,.38,wood),
    a.rod([-.67,.08,0],[-1.22,-.58,0],.13,navy))
  for(const d of [-1,1]){
    g.add(a.ball(1.06,1.11,d*.32,.069,navy),a.solid(new a.T.ConeGeometry(.14,.44,7),wood,[.83,1.47,d*.19],0))
    for(const k of [-1,1]){
      const leg=a.group(.51*d,-.23,k*.24)
      leg.add(a.drum(0,-.46,0,.115,.86,wood),a.drum(0,-.91,0,.133,.14,navy))
      g.add(leg)
      a.animate(0,t=>leg.rotation.z=k*d*.46*Math.sin(6*pi*t))
    }
  }
  return g
}
export function horse(a:Stage){
  a.box(2.2,-1.27,0,4.16,.19,1.85,green,0,'草地')
  a.move(pony(a,1.39,.02),0,[2.76,.02,0])
}
export function road(a:Stage){
  a.box(2.2,-.61,0,4.29,.18,2.3,navy,0,'马路')
  for(const i of range(6))a.box(.44+i*.69,-.49,.84,.33,.024,.09,cream)
  a.tree(3.33,-.41,0,.93)
  a.move(a.size(a.cart(1.1,.04),.86),0,[3.34,.04,.36])
}
export function soil(a:Stage){
  a.drum(2.15,-.78,0,1.33,.88,wood,0,'泥土')
  const seed=a.group(2.15,-.34,0,0,'嫩芽')
  seed.add(a.drum(0,.77,0,.055,1.54,green))
  for(const d of [-1,1]){
    const leaf=a.ball(d*.42,1.57,0,.29,green)
    leaf.scale.y=2
    leaf.rotation.z=-d*.93
    seed.add(leaf)
  }
  a.animate(0,u=>seed.scale.setScalar(.1+.9*u))
}
export function books(n:number):LessonScene{
  return a=>{
    a.box(2.19,-.66,0,3.32,.18,1.93,wood,0,'桌面')
    for(const i of range(n)){
      const b=a.size(a.book(2.17,1.5+.31*i,.12,[red,sky,gold][i],0,'第 '+(i+1)+' 本书'),1.28)
      b.rotation.y=i*.21-.23
      a.animate(0,t=>{
        const u=Math.max(0,Math.min(1,n*t-i))
        b.visible=u>0
        b.position.y=1.66+(.42*i-2)*u
        b.rotation.x=(1-u)*.36
      })
    }
  }
}
export function school(flag:boolean):LessonScene{
  return a=>{
    a.box(2.12,.29,-.37,3.16,2.24,.76,cream,0,'学校')
    a.box(2.12,1.56,-.32,3.5,.37,.98,red)
    a.box(2.12,-.31,.1,.82,1.15,.17,wood,0,'校门')
    for(const d of [-1,1])for(const h of [-.15,.78])a.box(2.12+d,h,.07,.59,.54,.15,sky)
    a.label('学校',[2.12,1.57,.28],0,.36)
    if(flag){
      a.drum(.38,.51,.51,.042,3.32,cream,0,'旗杆')
      a.move(a.box(.86,-.25,.52,.93,.57,.08,gold,0,'小旗'),0,[.86,1.82,.52])
    }else a.move(a.actor(3.53,-1.12,blue,0,'上学',.54),0,[2.13,-.36,.81],.22)
  }
}
function classGroup(a:Stage){
  for(const d of [-1,0,1]){
    a.move(a.actor(2.2+d*1.77,Math.abs(d),[green,red,sky][d+1],0,'同学',.89),0,[2.2+d*1.14,.21,.2],.3)
  }
  a.label('一年级一班',[2.22,1.91],2)
}
export function stairs(n:number):LessonScene{
  return a=>{
    for(const i of range(4))a.box(.77+i*.92,-1.12+.29*i,0,.91,.57*(i+1),1.36,wood,0,'第 '+(i+1)+' 级')
    a.move(a.actor(.77,-.28,sky,0,'上台阶',.5),0,[.77+n*.92,-.28+.57*n,.16],.47)
  }
}
function nameTag(given:boolean):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const x=1.26+i*1.88
      a.actor(x,.54,i?gold:green,0,'同学',1.05)
      a.label('王',[x-.28,-1.01],0,.53)
      a.label(i?'林':'明',[x+.28,-1.01],0,.53)
      a.move(a.ring(x,.47,.73,.38,gold,0,'姓名'),0,[x+(given ? .28 : -.28),-.93,.73])
    }
  }
}
export function drawing(a:Stage){
  a.box(2.18,.21,-.13,3.26,3.46,.08,cream,0,'画纸')
  const tip=(t:number)=>[2.18+1.14*Math.sin(t*2*pi),.21+1.14*Math.cos(t*2*pi),0]
  const pen=a.group(2.18,1.35,.1,0,'铅笔')
  pen.add(a.drum(0,.62,0,.094,1.17,red),a.ball(0,0,0,.07,navy))
  pen.rotation.z=-.74
  const shape=new a.T.TubeGeometry(new a.T.CatmullRomCurve3(range(49).map(i=>new a.T.Vector3().fromArray(tip(i/48)))),96,.041,8,false)
  a.solid(shape,blue,[0,0,0],0,'圆')
  a.animate(0,u=>{
    const v=tip(u)
    pen.position.set(v[0],v[1],.12)
    shape.setDrawRange(0,Math.floor(u*96)*8*6)
  })
}
export function blossom(color:number):LessonScene{
  return a=>{
    a.drum(2.19,-.59,0,.064,2.22,green,0,'花茎')
    for(const d of [-1,1]){
      const leaf=a.ball(2.19+.43*d,-.79,0,.26,green,0,'叶片')
      leaf.scale.set(2.08,.69,1)
      leaf.rotation.z=.52*d
    }
    const head=a.group(2.19,.87,.21,0,'花朵')
    head.add(a.ball(0,0,.27,.36,gold))
    for(const i of range(7)){
      const petal=a.ball(0,0,0,.4,color)
      const ang=i*2*pi/7
      head.add(petal)
      a.animate(0,u=>{
        petal.position.set(.7*u*Math.cos(ang),.7*u*Math.sin(ang),.41*(1-u))
        petal.scale.set(.42+u,.86,.6)
        petal.rotation.z=ang
      })
    }
  }
}
export function hitBall(a:Stage){
  const paddle=a.group(.91,-.52,0,0,'球拍')
  paddle.add(a.drum(0,.51,0,.074,1,wood),a.drum(0,1.29,0,.51,.19,red))
  paddle.children[1].rotation.x=pi/2
  const ball=a.ball(3.93,.72,0,.22,gold,0,'球')
  a.animate(0,t=>{
    paddle.rotation.z=.24-.61*Math.sin(t*pi)
    ball.position.set(2.1+1.83*Math.abs(t*2-1),.68+.62*Math.sin(t*2*pi)**2,.18)
  })
}
export function chess(a:Stage){
  a.box(2.21,.24,-.14,3.43,3.43,.16,0xe0b165,0,'棋盘')
  for(const i of range(5)){
    a.box(.85+.68*i,.24,-.02,.024,2.74,.025,navy)
    a.box(2.21,-1.12+.68*i,-.02,2.74,.024,.025,navy)
  }
  for(const [x,y,c] of [[1.53,.24,cream],[2.89,.92,navy],[2.21,-.44,cream]])a.ball(x,y,.14,.26,c,0,'棋子')
  a.move(a.ball(3.64,1.87,1,.26,navy,0,'落子'),0,[2.21,.24,.14])
}
export function blocks(a:Stage){
  for(const i of range(4)){
    const block=a.box(0,0,0,1.2,.72,1,[blue,red,gold,green][i],0,'积木 '+(i+1))
    a.animate(0,t=>{
      const u=Math.max(0,Math.min(1,4*t-i))
      block.visible=u>0
      block.position.set(2.2+1.52*(1-u),2.07-(3.2-i*.72)*u,0)
      block.rotation.z=(1-u)*pi/3
    })
  }
}
export function logs(a:Stage){
  for(const i of range(3)){
    const log=a.drum(2.13,.12+i*.64,0,.38,2.73,wood,0,'木头')
    log.rotation.z=pi/2
    a.move(log,0,[2.13,i===2 ? .27 : -.4,i===2?0:i-.5])
  }
}
function glyphLine(n:number):LessonScene{
  return a=>{
    const book=a.size(a.book(2.14,.19,0,blue,0,'书本'),2.36)
    book.rotation.x=pi/2
    a.box(2.15,.17,.47,3.46,2.21,.09,cream,0,'书页')
    const line=['','山','山水','山很高。'][n]
    for(const [i,c] of [...line].entries()){
      const x=2.2+(i-(line.length-1)/2)*.67
      a.move(a.label(c,[x,1.86,.6],0,.61,'#174253'),0,[x,.24,.6],i*.22)
    }
  }
}
function deskBook(a:Stage){
  for(const d of [-1,1])for(const k of [-1,1])a.drum(2.23+1.35*d,-.61,k*.68,.092,1.68,wood,0,'桌腿')
  a.box(2.23,.24,0,3.51,.22,1.69,wood,0,'桌面')
  a.move(a.book(3.44,1.69,.18,sky,0,'书本'),0,[2.19,.52,.18])
}
export function sheet(a:Stage){
  const paper=a.group(.68,.23,0,0,'一张纸')
  const segments=24
  for(const i of range(segments)){
    const panel=a.box(0,0,0,3/segments+.012,3,.045,cream)
    paper.add(panel)
    a.animate(0,t=>{
      const angle=(1-t)*pi*1.47
      const r=3/Math.max(.001,angle)
      const u=(i+.5)/segments*angle
      panel.rotation.y=-u
      panel.position.set(angle===0?3*(i+.5)/segments:r*Math.sin(u),0,r*(1-Math.cos(u)))
    })
  }
}
export function openBook(sound:boolean):LessonScene{
  return a=>{
    a.box(3.08,.12,0,1.73,2.2,.16,cream,0,'书页')
    const cover=a.group(2.21,.12,.18,0,'翻动书页')
    cover.add(a.box(.86,0,0,1.72,2.24,.15,sky))
    a.animate(0,t=>cover.rotation.y=-t*pi)
    for(const i of range(5))a.box(3.08,.89-.34*i,.11,i===4 ? .82 : 1.31,.053,.02,navy)
    if(sound)for(const i of range(3)){
      const arc=a.solid(new a.T.TorusGeometry(.39+i*.24,.041,8,36,1.68),gold,[2.2,1.39,0],0,'读书声')
      arc.rotation.z=.72
      a.animate(0,t=>arc.visible=t>.44+i*.14)
    }
  }
}
export function writing(a:Stage){
  a.box(2.2,.14,0,3.31,3.19,.13,cream,0,'练习纸')
  const pen=a.group(0,0,.31,0,'笔尖')
  pen.add(a.drum(0,.79,0,.104,1.46,gold),a.ball(0,0,0,.089,navy))
  pen.rotation.z=-.56
  const line=a.box(1,.22,.16,2.42,.094,.029,navy,0,'一横')
  a.animate(0,u=>{pen.position.set(1+2.42*u,.22,.24);line.scale.x=u;line.position.x=1+1.21*u})
}

export function fish(a:Stage,x:number,y:number,phase=0){
  const g=a.group(x,y,0,phase,'小鱼')
  const body=a.ball(0,0,0,.48,gold)
  body.scale.x=1.56
  const tail=a.solid(new a.T.ConeGeometry(.46,.57,3),red,[-.89,0,0],0)
  tail.rotation.z=-pi/2
  g.add(body,tail,a.ball(.44,.1,.37,.086,navy),a.ball(.44,.1,-.37,.086,navy))
  a.animate(phase,t=>tail.rotation.y=.66*Math.sin(8*pi*t))
  return g
}
export function fishScene(a:Stage){
  for(const i of range(3))a.path(range(21).map(j=>[.29+.19*j,.76-i*.94+.11*Math.sin(j*.75),-.67]),sky,0,.037,'水波')
  a.move(fish(a,1.43,-.5),0,[3.34,.3,0],.48)
}
export function bird(a:Stage,x:number,y:number,color:number,duck=false){
  const g=a.group(x,y,.1,0,duck?'鸭子':'小鸟')
  const body=a.ball(0,0,0,.59,color)
  body.scale.set(1.33,.85,1)
  const head=a.ball(.52,.53,0,.38,color)
  const bill=a.box(.97,.48,.02,duck ? .55 : .38,.14,duck ? .44 : .19,gold)
  g.add(body,head,bill,a.ball(.63,.62,.34,.069,navy),a.ball(.63,.62,-.34,.069,navy))
  for(const d of [-1,1]){
    const joint=a.group(0,.09,.4*d)
    const wing=a.ball(-.22,0,d*.39,.43,color===navy?0x335479:gold)
    wing.scale.set(1.35,.31,1.53)
    joint.add(wing);g.add(joint)
    a.animate(0,u=>joint.rotation.x=d*(duck ? .48 : .94*Math.cos(8*pi*u)))
  }
  return g
}
export function duckScene(a:Stage){
  a.box(2.19,-.03,0,4.04,.13,1.85,sky,0,'水面')
  a.move(bird(a,1.14,.42,cream,true),0,[2.93,.42,.03])
  a.move(a.size(fish(a,1.03,-1.07),.57),0,[3.31,-.87,0])
}
export function crow(land:boolean):LessonScene{
  return a=>{
    const b=bird(a,1.18,.16,navy)
    if(land)a.rod([1.42,-1.24,0],[4.1,-.85,0],.13,wood,0,'树枝')
    a.move(b,0,[3,land?-.54:.95,.12],.88)
  }
}
export function clock(a:Stage,hour:number){
  const dial=a.drum(2.14,.06,0,1.34,.24,cream,0,'钟面')
  dial.rotation.x=pi/2
  for(const i of range(12)){
    const t=i*pi/6
    a.label(String(i||12),[2.14+1.11*Math.sin(t),.06+1.11*Math.cos(t),.19],0,.31,'#12364b')
  }
  for(const i of [0,1]){
    const hand=a.group(2.14,.06,.29+.12*i,0,i?'时针':'分针')
    hand.add(a.box(0,i ? .3 : .46,0,.083,i ? .6 : .92,.06,i?red:navy))
    a.animate(0,t=>hand.rotation.z=i?-(hour-1+t)*pi/6:-t*2*pi)
  }
}
export function daytime(h:number):LessonScene{
  return a=>{
    clock(a,h)
    a.move(a.ball(.66,1.19,-.34,.43,gold,0,'太阳'),0,[2.14,2.06,-.34])
  }
}
export function night(stars:boolean):LessonScene{
  return a=>{
    const moon=a.ball(1.66,.97,-.35,.83,cream,0,'月亮')
    a.move(moon,0,[1.65,1.29,-.35],.44)
    for(const [i,[x,y]] of [[.57,-.49],[2.92,.64],[2.34,-.86],[3.46,-.59],[3.82,1.57],[.54,1.87]].entries()){
      const star=a.group(x,y,.11,0,'星星')
      for(const d of [0,1]){
        const ray=a.solid(new a.T.OctahedronGeometry(.21),gold,[0,0,0],0)
        ray.scale.x=.31
        ray.rotation.z=d*pi/2
        star.add(ray)
      }
      a.animate(0,u=>star.scale.setScalar(stars?.81+.32*Math.sin(u*8*pi+i):u*.61))
    }
    if(!stars)a.tree(1.6,-1.51,0,.77)
  }
}
function week(a:Stage){
  for(const i of range(7)){
    const x=2.16+((i%4)-(i<4?1.5:1))*.98,y=i<4?1:-.32
    const disc=a.drum(x,y,0,.43,.18,i>=5?red:sky,0,'星期'+'一二三四五六日'[i])
    disc.rotation.x=pi/2
    a.animate(0,t=>disc.visible=t*7>=i)
    a.label('一二三四五六日'[i],[x,y,.21],2,.44,'#112936')
  }
}
export function beads(n:number):LessonScene{
  return a=>{
    a.rod([.21,.27,0],[4.22,.27,0],.072,wood,0,'算珠杆')
    for(const i of range(n)){
      const b=a.ball(0,.27,0,.25,i%2?red:gold,0,'第 '+(i+1)+' 颗算珠')
      a.animate(0,t=>b.position.x=3.96-(n-1-i)*.51-(3.43-(n-1)*.51)*Math.min(1,Math.max(0,t*n-i)))
    }
  }
}
export function colors(c:number):LessonScene{
  return a=>{
    const ball=a.ball(0,.29,0,.93,c,0,'观察颜色')
    a.box(2.14,-.69,0,4.04,.13,1.51,wood,0,'平面')
    a.animate(0,t=>{ball.position.x=1.24+1.71*t;ball.rotation.z=-1.84*t})
    a.ring(2.95,.29,1,1.1,c,1,'颜色相同')
  }
}
function cabbage(a:Stage){
  a.ball(2.15,.33,0,.76,cream,0,'菜心')
  for(const i of range(8)){
    const t=i*pi/4
    const leaf=a.ball(2.15,.32,0,.62,i%2?0x84c848:green,0,'菜叶')
    leaf.userData.scale.set(.74,1.7,.32)
    a.animate(0,u=>{
      const d=1.21-.51*u
      leaf.position.set(2.15+Math.sin(t)*d,.19,d*Math.cos(t))
      leaf.rotation.set(.29*Math.cos(t),t,-.52*Math.sin(t))
    })
  }
}
export function sunset(a:Stage){
  a.move(a.ball(1,1.89,-1,.68,gold,0,'落日'),0,[3.35,-.69,-1])
  for(const x of [1.13,2.48,3.45])a.solid(new a.T.ConeGeometry(1,.81+x*.21,7),green,[x,-.83,0],0,'远山')
  a.label('西',[3.32,.78],1)
}
export function melon(a:Stage){
  for(const d of [-1,1]){
    const half=a.group(2.13,.19,0,0,'半个西瓜')
    half.add(a.solid(new a.T.SphereGeometry(1.04,32,18,0,pi),green,[0,0,0],0))
    const flesh=a.drum(0,0,-.015,.95,.035,red)
    flesh.rotation.x=pi/2
    half.add(flesh)
    for(const i of range(7)){
      const t=i*2*pi/7
      const seed=a.ball(.57*Math.cos(t),.57*Math.sin(t),-.06,.076,navy)
      seed.scale.x=.63
      half.add(seed)
    }
    a.animate(0,u=>{half.position.x=2.15+1.1*u*d;half.rotation.y=d*(pi/2+1.05*u)})
  }
}
export function fruitTree(a:Stage){
  a.tree(2.15,-1.46,0,1.42)
  for(const d of [-1,1])a.size(a.fruit(2.15+d*.62,1.26),.8)
  a.move(a.size(a.fruit(2.22,.87),.91),0,[2.45,-1.19,1])
}
function bridge(a:Stage){
  a.box(2.21,-.8,0,2.92,.18,3.44,blue,0,'河流')
  for(const d of [-1,1])a.box(2.21+d*1.78,-.54,0,.84,1.22,3.44,green,0,'河岸')
  a.box(2.21,.12,0,3.24,.24,1.18,wood,0,'桥面')
  for(const x of [1.06,3.36])a.box(x,-.34,0,.21,.78,.84,wood,0,'桥墩')
  a.move(a.actor(.49,.97,red,0,'过桥',.59),0,[3.85,.97,0])
}
function willow(a:Stage){
  a.drum(2.19,-.18,0,.17,2.67,wood,0,'柳树')
  for(const d of [-1,1])for(const i of range(4)){
    const x=2.19+d*(.6+.31*i),y=1.87-.19*i
    a.rod([2.19,.83,0],[x,y,0],.047,wood,0,'树枝')
    const branch=a.group(x,y,.11,0,'柳条')
    branch.add(a.drum(0,-1,0,.029,2,green))
    for(const j of range(6)){
      const leaf=a.ball(.068,-j*.33,0,.069,green)
      leaf.scale.y=2.42;leaf.rotation.z=.49
      branch.add(leaf)
    }
    a.animate(0,t=>branch.rotation.z=.24*Math.sin(t*2*pi+.28*i))
  }
}
export function snowfall(a:Stage){
  a.box(2.2,-1.42,0,4.03,.29,1.93,cream,0,'积雪')
  for(const i of range(14)){
    const flake=a.group(0,0,0,0,'雪花')
    for(const k of range(3)){
      const arm=a.box(0,0,0,.048,.41,.049,cream)
      arm.rotation.z=k*pi/3
      flake.add(arm)
    }
    a.animate(0,t=>{
      flake.position.set(.58+(i*17%14)*.24+.14*Math.sin(6*t+i),2.18-3.33*((t+i/14)%1),0)
      flake.rotation.z=i+t*pi
    })
  }
}
export function palette(a:Stage){
  for(const [i,c] of [red,gold,blue].entries())a.move(a.ball(.84+i*1.36,1.62,0,.58,c,0,['红色','黄色','蓝色'][i]),0,[.84+i*1.36,.17,0],.38*i)
}
export function grass(a:Stage){
  a.box(2.21,-.89,0,3.91,.37,1.78,wood,0,'地面')
  for(const i of range(12)){
    const blade=a.group(.54+.3*i,-.73,.26*Math.sin(i),0,'小草')
    blade.add(a.solid(new a.T.ConeGeometry(.17,1.83,5),green,[0,.91,0],0))
    blade.rotation.z=.27*Math.sin(i)
    a.animate(0,t=>blade.scale.y=.1+t*(.86+.26*Math.cos(i)))
  }
}
function meadow(a:Stage){
  a.box(2.19,-.85,0,4.16,.28,4.5,green,0,'草原')
  for(const i of range(4))a.tree(.6+i*.98,-.74,0,.38)
  a.move(a.size(pony(a,.97,.14),.73),0,[3.13,.14,.83])
}
export function ice(a:Stage){
  const cube=a.box(2.18,0,0,1.96,1.96,1.96,sky,0,'冰块')
  const pool=a.drum(2.18,-.74,0,1.93,.23,blue,0,'融水')
  a.animate(0,t=>{
    cube.scale.setScalar(1-t)
    cube.position.y=-.72+.98*(1-t)
    cube.rotation.y=.55
    pool.scale.setScalar(Math.cbrt(t))
  })
}
export function walk(a:Stage){
  const kid=a.person(.86,.34,0,red,0,'行走')
  const legs=kid.children.slice(-2)
  for(const d of [-1,1])kid.add(a.rod([d*.25,.12,0],[d*.47,-.32,.11],.09,red),a.ball(d*.47,-.32,.11,.117,cream))
  a.animate(0,u=>{
    kid.position.x=.86+2.66*u
    kid.position.y=.34+.065*Math.abs(Math.sin(6*pi*u))
    legs.forEach((leg,i)=>{
      const s=(i?1:-1)*.41*Math.sin(u*6*pi)
      leg.rotation.z=s
      leg.position.x=(i?1:-1)*.18+.32*Math.sin(s)
    })
  })
}
export function days(offset:number):LessonScene{
  return a=>{
    for(const i of [-1,0,1]){
      const x=2.2+i*1.39
      a.drum(x,.36,0,.29,.23,i?sky:gold,0,'星期'+'一二三'[i+1]).rotation.x=pi/2
      a.label('星期'+'一二三'[i+1],[x,-.53],0,.36)
      a.label(['昨天','今天','明天'][i+1],[x,1.46],2,.43)
    }
    a.move(a.ring(2.2,.36,.22,.51,gold,0,'从今天出发'),0,[2.2+offset*1.39,.36,.22],.49)
  }
}
export function nearFar(a:Stage){
  a.actor(.69,.31,gold,0,'说话人',.67)
  a.fruit(1.86,.11)
  a.fruit(3.84,.11)
  a.move(a.ring(3.84,.11,.8,.63,green,0,'离我近的'),0,[1.86,.11,.8],.44)
}
export function goOut(a:Stage){
  a.box(1.14,.19,-.51,1.96,2.86,.21,cream,0,'房屋')
  a.box(1.12,-.01,-.32,1.37,2.39,.16,navy,0,'门洞')
  a.move(a.actor(1.12,-.15,red,0,'出门',.78),0,[3.33,-.26,.8],.12)
}
function calendar(a:Stage){
  a.ring(2.17,.23,0,1.49,green,0,'一年')
  for(const i of range(12)){
    const arc=i*pi/6
    a.label(String(i+1),[2.17+1.47*Math.sin(arc),.23+1.47*Math.cos(arc),.17],0,.4)
  }
  const arm=a.group(2.17,.23,.32,0,'十二个月')
  arm.add(a.drum(0,.53,0,.043,1.07,gold),a.ball(0,1.09,0,.12,red))
  a.animate(0,t=>arm.rotation.z=-2*pi*t)
}
