import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { read, apples, skyScene } from './recognitionOne.ts'
import { bird, books, blocks, goOut, openBook, night, colors } from './recognitionPinyin.ts'
import { boat, house, inside, rain } from './recognitionAutumn.ts'

type Stage=Parameters<LessonScene>[0]

export const taleReading:[string,Entry[]][]=[
  ['第7单元',[
    read('船','chuán','小船','水面上，风帆带着船身向前走。','左边是舟字旁，舟也有船的意思。','小船在水上行驶。你还见过什么船？',sail,6),
    read('弯','wān','弯曲','一条直线慢慢弯成弧线。','下面的弓看起来就是弯的。','弯弯的小船，弯弯的月亮。弯和直意思相反。',bend,-3),
    read('儿','ér','儿童','小朋友从滑梯上滑下来。','一撇加竖弯钩，中间没有横。','儿童的儿单独读，船儿的儿跟在船的后面。',child,-1),
    read('两','liǎng','两个','两个苹果并排放在一起。','框里像有两个人。','两个苹果可以写成数字二。说数量时常用两。',apples(2),-4),
    read('头','tóu','两头','小船的两端都翘起来了。','上面有两点，别把头看成大。','船头在前面，船尾在后面。指指船的两头。',ends,2),
    read('在','zài','在家','小朋友站在哪里？','右下角有一个土，别读成左。','他在家门口。在可以告诉别人位置。',atHome,-3),
    read('里','lǐ','里面','看小球滚到圈里去了。','上面先写日，中间有长竖，下面有两横。','小球在哪里？小球在圈里。',inside(true),4),
    read('看','kàn','看书','一本书打开了，眼睛要看哪里？','下面是目，像把手搭在眼睛上方。','我在看书。你正在看什么？',openBook(false),-5),
    read('见','jiàn','看见','云朵移开，后面的太阳露出来了。','框里伸出一撇和竖弯钩。','我看见太阳了。看是动作，看见说明有了结果。',appear,-2),
    read('闪','shǎn','闪亮','夜空里的星星一会儿亮，一会儿暗。','门字框里面有个人。','星星一闪一闪的。试着说说还有什么会闪光。',night(true),3),
    read('影','yǐng','影子','光从另一边照来，地上的暗影跟着改变位置。','左边是景，右边有三撇。','人有影子，树也有影子。影子和光从哪边来有关。',shadow,-3),
    read('前','qián','前面','两个小朋友排队，朝着箭头的方向走。','字的右下方有立刀旁。','谁走在前面？谁跟在后面？',queue,-2),
    read('常','cháng','常常','日历翻过好几天，每天都看到孩子来读书。','下边是巾，上面有个小口。','他常常读书。常常表示这样的事发生过很多次。',often,-3),
    read('黑','hēi','黑色','深色的小球滚过来，和白色很不一样。','下面有四个点，像四点底。','黑和白相对。说说你见过的黑色物品。',colors(0x20202b),-4),
    read('狗','gǒu','小狗','看小动物摇尾巴，耳朵垂在头两边。','反犬旁加一个句。','小狗跟着主人走。狗和猫的左边有什么相同？',dogScene,3),
    read('左','zuǒ','左边','小朋友背对我们，左边亮起一盏灯。','左的右下角是工。','跟小朋友朝同一方向，伸出自己的左手。',side(-1),-3),
    read('右','yòu','右边','小朋友背对我们，右边亮起一盏灯。','右的右下角是口。','伸出右手，再指一指坐在你右边的人或物。',side(1),-3),
    read('它','tā','它的','小狗摆动尾巴。再说到小狗，可以怎么称呼？','宝盖头下面是匕，和他字长得不一样。','这是一只小狗，它的尾巴在摇。',dogScene,3),
    read('好','hǎo','好朋友','两位小朋友走到一起。','左边是女，右边是子。','好朋友见面了，互相说你好。',friends,3),
    read('朋','péng','朋友','两个小朋友并肩站着。','两个月字靠在一起，左边稍窄。','朋友的朋读第二声。你想和朋友一起做什么？',friends,4),
    read('友','yǒu','友好','一个小朋友把球递给了另一个。','右下有个又，和右下有口的右比较一下。','一起分享玩具，是友好的表现。',share,-2),
    read('件','jiàn','一件','一件衣服挂到了衣架上。','单人旁右边是牛。','一件衣服，一件事。试试用件来数一数。',shirt,2),
    read('有','yǒu','有书','看看桌上有什么。','横和撇下面的部分像月。','桌上有两本书。说说你的书包里有什么。',books(2),-4),
    read('和','hé','我和你','两个人走到了一起。','左边禾，右边口。','我和你是朋友。和把我、你连在一起。',friends,5),
    read('做','zuò','做事','一块块积木搭成了塔，小朋友在做什么？','单人旁右边是故。','做事、做手工。说说今天自己做的一件事。',blocks,2),
    read('也','yě','也会','第一个孩子举起手，第二个孩子跟着举手。','最后一笔竖弯钩托住上面。','我会举手，你也会举手。也表示有相同的地方。',together,-1),
    read('办','bàn','办法','瓶里的水够不着，投入石子试试看。','力字两边各有一点。','乌鸦想到了办法。你能说出它的办法吗？',raiseWater,2),
    read('到','dào','到达','小车停在了终点线旁。','左边至，右边立刀旁。','小车到达终点。到告诉我们已经抵达。',arrive,-2),
    read('又','yòu','又来','小鸟飞过一次，接着又飞过一次。','横撇和捺交叉，一共两笔。','小鸟又来了。又表示相同的事情再次发生。',again,1),
    read('才','cái','才能','小车先等着，等栏杆升起才向前开。','横和竖钩相交，最后写撇。','栏杆打开，小车才能通过。哪件事要先发生？',waitGate,-1),
    read('能','néng','能够','小兔跳过了地上的小障碍。','右边上下各有一个匕。','小兔能跳。请说一说自己能做的事情。',jump,-4),
    read('爷','yé','爷爷','一位长辈走来，爸爸叫他爸爸。','上面是父，下面像卫字去掉底下的一横。','爸爸的爸爸叫爷爷。第二个爷读轻声。',elder(0),4),
    read('奶','nǎi','奶奶','一位长辈走来，爸爸叫她妈妈。','女字旁加乃。','爸爸的妈妈叫奶奶。奶奶和妈妈的左边有什么相同？',elder(1),3),
    read('叔','shū','叔叔','爸爸的弟弟来到家里。','右边是又，左下方像小。','我叫爸爸的弟弟叔叔。第二个叔轻轻读。',elder(2),-2),
    read('姐','jiě','姐姐','姐妹两人中，姐姐先伸出手。','女字旁右边是且。','同一家的女孩子中，年龄大的可以是姐姐。',sisters(true),3),
    read('妹','mèi','妹妹','妹妹跟着姐姐伸出手。','女字旁右边是未，下面的横长一些。','姐姐照顾妹妹。谁的年龄小？',sisters(false),3),
  ]],
  ['第8单元',[
    read('比','bǐ','比一比','把两支铅笔的一端对齐。','两部分并排，左边竖提，右边竖弯钩。','比一比哪支铅笔长。比较前要先对齐。',compare(0),-2),
    read('尾','wěi','尾巴','小动物身后有什么在摆动？','尸字下面是毛。','头在前，尾在后。你还见过谁的尾巴？',wag,-4),
    read('巴','bā','巴士','一辆有好几扇窗的大车开过来。','最后一个竖弯钩从左边写到底下。','巴士的巴读第一声，尾巴的巴常读轻声。',bus,-1),
    read('谁','shuí','是谁','一个小伙伴从树后面走出来，是谁呢？','左边有言字旁，谁可以用来问人。','是谁来了？是我的朋友。轮到你问了。',guess,2),
    read('长','cháng','长短','两支笔左端对齐，红笔右端伸得更远。','第三笔竖提，最后一笔是捺。','红笔比蓝笔长。这里的长读第二声。',compare(1),-1),
    read('短','duǎn','短小','对齐以后，哪支笔先到头？','左边是矢，右边是豆。','蓝笔比红笔短。短和长是一对反义词。',compare(-1),5),
    read('把','bǎ','一把','一只手可以握住伞柄。','左边提手旁，右边是巴。','一把伞，一把椅子。还可以说一把什么？',umbrella,3),
    read('伞','sǎn','雨伞','看伞面从中间向四周打开。','人字头像伞面，中间一竖像伞柄。','下雨了，我撑开雨伞。找找伞面和伞柄。',umbrella,2),
    read('兔','tù','兔子','两只长耳朵的小动物跳了起来。','右下有一点，别把兔看成免。','小兔的尾巴短短的。你还能说说它的耳朵吗？',jump,-1),
    read('最','zuì','最高','三根柱子站在同一条线上，哪根最高？','上面是日，下面是取。','红柱比另外两根都高，可以说它最高。',tallest,4),
    read('公','gōng','公鸡','看红红的鸡冠和翘起的长尾羽。','八字头下面是撇折和点。','公鸡、公共汽车、公园，找出相同的字。',rooster,2),
    read('喝','hē','喝水','小鸟低下头，嘴靠近水面。','口字旁在左边，喝水要用嘴。','小鸟在喝水。喝水的喝和口渴的渴偏旁不同。',drink,3),
    read('只','zhī','一只','树下有几只公鸡？','口字下面有撇和点，作量词时读第一声。','一只公鸡，两只公鸡。试试数一数小鸟。',rooster,3),
    read('处','chù','到处','小鸟飞到这边，又飞到那边。','左边像折文，右边是卜。','小鸟到处找水。到处表示很多地方。',search,3),
    read('找','zhǎo','寻找','小鸟一边飞一边观察地面。','左边是提手旁，右边是戈。','还没有发现水时，小鸟正在找水。',search,3),
    read('着','zháo','找着','小鸟终于发现了水瓶。','找着的着读第二声，表示已经找到了。','找水是过程，找着了水是结果。和看着的着比一比。',found,-5),
    read('许','xǔ','许多','瓶子旁边有不少小石子。','言字旁加一个午。','许多石子，就是很多石子。你还看见过许多什么？',stones,2),
    read('石','shí','石子','一颗颗小东西落下，聚成一堆。','横下面有撇和口，撇不穿出横。','一块石头，一颗石子。试试用石组词。',stones,-3),
    read('出','chū','出门','小朋友从门里走到门外。','中间一根长竖，连着上下两部分。','从屋里出来，和走进去方向相反。',goOut,3),
    read('法','fǎ','想法','石子放进瓶里，水面慢慢升高。','三点水加一个去。','乌鸦找到了喝水的方法。请把它的方法讲给别人听。',raiseWater,3),
    read('放','fàng','放下','看石子从瓶口上方落到瓶子里面。','左边是方，右边是反文旁。','把石子放进瓶子里。说清放什么、放在哪里。',dropStone,-4),
    read('进','jìn','进去','小朋友从门外走进屋里。','先看井，再找下面的走之底。','走进教室，走出教室。进和出方向相反。',enterDoor,-3),
    read('高','gāo','高低','从底下往上看，柱子顶端有高有低。','上面一点一横，下面能看到两个口。','红柱高，蓝柱低。高和低意思相反。',tallest,-3),
    read('点','diǎn','雨点','一小滴一小滴的水从云里落下。','下面的四点底像排成一行的小雨点。','一个雨点，许多雨点。指一点的点也是这个字。',rain(false),-4),
    read('数','shǔ','数一数','看雨点一滴一滴落下，跟着数。','数一数的数读第三声，和数学的数读音不同。','一、二、三，一共数出三滴。再数一遍。',countDrops,-4),
    read('彩','cǎi','彩色','红黄蓝三种颜色的小雨点一起落下。','左边是采，右边是三撇。','彩色的雨点是想象出来的。你想给云朵涂什么颜色？',rain(true),-3),
    read('半','bàn','一半','一个圆分成大小相等的两份。','最后一竖从上到下穿过两横。','每份都是一半。两半合起来是一个整圆。',halves,2),
    read('空','kōng','天空','白云在高处飘动。','穴字头下面是工。','云朵飘在天空中。空在这里读第一声。',skyScene,5),
    read('问','wèn','问话','一位小朋友先开口，想知道球在哪里。','门里面有口，想一想开口问。','球在哪里？这是在提问，句末可以用问号。',dialogue(false),3),
    read('回','huí','回来','小车开出去，转身又回到出发的地方。','大框里面还有一个小口。','小车开回来了。看看出发点和终点在哪里。',returnTrip,2),
    read('答','dá','回答','另一位小朋友指向球，接着说话。','竹字头下面是合。','球在我旁边。这句话回答了球在哪里。',dialogue(true),6),
    read('方','fāng','方形','一条边接着一条边，围成四边一样长的方形。','顶上一点，下面一横，最后写撇。','正方形有四条一样长的边。找找家里的方形物品。',square,2),
    read('久','jiǔ','很久','沙粒一点一点落下，等了好一会儿。','撇、横撇、捺，和九同音不同形。','过了很久，沙子才流完。很久表示时间长。',hourglass,-1),
    read('更','gèng','更高','原来一样高的两座塔，其中一座又添了一层。','下边一撇一捺交叉，这里读第四声。','添了一层以后，塔变得更高了。',higher,-2),
    read('长','zhǎng','长大','小树从矮矮的一棵变成高高的一棵。','长大的长读第三声，和长短的长不同。','小树长高了，树枝也变长了。听听两个长的读音。',grow,-1),
    read('牛','niú','小牛','一头带角的小动物走过草地。','中间一竖穿出上面的横，和午字比一比。','一头牛，两头牛。牛在草地上吃草。',cattle(false),-1),
    read('羊','yáng','小羊','看一身卷卷的白毛和头上的两只角。','上面一点一撇像角，下面有三横一竖。','一只羊，两只羊。牛和羊的角有什么不同？',cattle(true),2),
    read('爪','zhuǎ','爪子','雪地里留下了小动物的脚印。','前面两笔都是撇，第一撇比第二撇短。','猫有爪子，狗也有爪子。这里的爪读第三声。',paw,2),
    read('元','yuán','一元','一枚硬币落进存钱罐。','两横下面有一个儿。','一元加一元是两元。元可以用来表示钱的多少。',money,-2),
    read('拼','pīn','拼图','四块拼图移到一起，组成一个完整的圆。','提手旁右边是并。','用手拼图，用嘴拼读。请用拼说句话。',puzzle,3),
    read('音','yīn','声音','鼓面一动，周围的圆圈向外扩散。','上面是立，下面是日。','声音、音乐、拼音。听听音字在哪个位置。',soundWave,-4),
  ]],
]

function sail(a:Stage){
  a.move(boat(a,1.52,.02),0,[2.91,.06,0],.24)
  a.path(range(48).map(i=>[.14+.088*i,-.41+.095*Math.sin(i*.59),.51]),sky,0,.081,'水面')
}
export function bend(a:Stage){
  for(const i of range(31)){
    const u=(i-15)/15
    const dot=a.ball(2.14+1.91*u,0,0,.096,gold,0,'从直到弯')
    a.animate(0,t=>dot.position.y=t*(1.79*u*u-.62))
  }
}
function child(a:Stage){
  a.rod([.49,1.11,0],[4,-.98,0],.14,sky,0,'滑梯')
  a.drum(.59,-.12,0,.12,2.31,wood,0,'支撑')
  const kid=a.group(.65,1.55,.22,0,'儿童')
  kid.add(a.ball(0,.79,0,.29,0xffbf8d),a.drum(0,.31,0,.23,.54,red))
  for(const d of [-1,1]){
    kid.add(a.rod([0,.05,.13*d],[.57,-.21,.13*d],.086,blue),a.ball(.57,-.21,.13*d,.111,cream))
    kid.add(a.rod([0,.44,.23*d],[.36,.27,.23*d],.065,red))
  }
  a.move(kid,0,[3.79,-.36,.24])
}
function ends(a:Stage){
  a.size(boat(a,2.16,-.27),1.42)
  for(const d of [-1,1]){
    const ring=a.ring(2.16,-.27,.64,.34,gold,0,d>0?'船头':'船尾')
    a.move(ring,0,[2.16+d*1.62,-.27,.64])
  }
}
function atHome(a:Stage){
  house(a)
  a.move(a.actor(.68,-.68,sky,0,'在门口',.72),0,[2.2,-.54,.91],.11)
}
function appear(a:Stage){
  a.ball(1.64,.84,-.51,.81,gold,0,'太阳')
  const cloud=a.group(1.64,.84,.53,0,'云朵')
  for(const i of [-1,0,1])cloud.add(a.ball(i*.57,0,0,i ? .6 : .88,cream))
  a.move(cloud,0,[3.13,-.46,.53])
}
export function shadow(a:Stage){
  a.actor(2.18,.44,red,0,'人',.82)
  const sun=a.ball(0,2.03,0,.39,gold,0,'光源')
  const shade=a.group(2.18,-.48,0,0,'影子')
  shade.add(a.ball(0,-1.28,0,.22,navy),a.box(0,-.74,0,.42,.73,.08,navy))
  for(const d of [-1,1])shade.add(a.rod([0,-.54,0],[d*.19,0,0],.086,navy))
  a.animate(0,t=>{
    sun.position.x=.49+3.38*t
    shade.rotation.z=.97-1.94*t
  })
}
function queue(a:Stage){
  for(const i of [0,1]){
    const kid=a.actor(.84+1.62*i,.14,i?red:sky,0,i?'前面':'后面',.9)
    kid.rotation.y=1.1
    a.move(kid,0,[1.77+i*1.62,.14,.22],.16)
  }
  a.path([[.79,1.73],[3.64,1.73],[3.25,2.04]],gold,0,.054,'前进方向')
  a.path([[3.64,1.73],[3.25,1.42]],gold,0,.054)
}
function often(a:Stage){
  a.actor(2.22,.18,sky,0,'读书的小朋友')
  const book=a.book(2.19,.17,.66,gold,0,'书')
  book.rotation.x=.64
  for(const i of range(3)){
    const date=a.group(.92+i*1.3,1.96,.1,0,'一天')
    date.add(a.box(0,0,0,.94,.68,.1,cream),a.box(0,.28,.1,.94,.17,.08,red))
    a.animate(0,t=>date.rotation.x=(1-Math.min(1,Math.max(0,3*t-i)))*pi/2)
    a.label(String(i+1),[.92+i*1.3,1.86,.27],1,.4,'#184133')
  }
}
export function dog(a:Stage){
  const g=a.group(2.06,.04,0,0,'小狗')
  const body=a.ball(0,0,0,.66,wood)
  body.scale.x=1.51
  g.add(body,a.ball(.85,.61,0,.69,wood),a.ball(1.29,.45,0,.42,cream),a.ball(1.59,.59,0,.158,navy))
  for(const d of [-1,1]){
    const ear=a.ball(.53,.83,.48*d,.29,0x77411f)
    ear.scale.y=1.85
    g.add(ear,a.ball(1.23,.85,d*.46,.091,navy))
    for(const k of [-1,1])g.add(a.drum(k*.56,-.73,d*.27,.159,.91,wood))
  }
  const tail=a.group(-.88,.03,0)
  tail.add(a.drum(0,.57,0,.116,1.13,wood),a.ball(0,1.12,0,.126,cream))
  g.add(tail)
  a.animate(0,t=>tail.rotation.z=.89+.55*Math.sin(8*pi*t))
  return g
}
export function dogScene(a:Stage){
  const pet=dog(a)
  a.animate(0,u=>pet.rotation.y=-.39*Math.sin(pi*u))
}
function wag(a:Stage){
  dog(a)
  a.ring(.76,.64,.51,.87,sky,1,'尾巴')
}
function side(d:number):LessonScene{
  return a=>{
    a.actor(2.18,.14,gold,0,'背对我们',1.06).rotation.y=pi
    for(const k of [-1,1]){
      const bulb=a.ball(2.18+k*1.44,.34,0,.38,k===d?gold:navy,0,k<0?'左边':'右边')
      a.drum(2.18+k*1.44,-.41,0,.066,1.13,wood)
      if(k===d)a.animate(0,u=>bulb.scale.setScalar(.62+u*.68))
    }
  }
}
function friends(a:Stage){
  for(const d of [-1,1])a.move(a.actor(2.21+d*1.54,.14,d>0?red:sky,0,'好朋友'),0,[2.21+.56*d,.14,.22],.21)
}
function share(a:Stage){
  a.actor(.91,.22,green,0,'小朋友')
  a.actor(3.52,.22,blue,0,'朋友')
  a.move(a.ball(1.39,.07,.54,.39,gold,0,'传球'),0,[3.06,.07,.54],.94)
}
export function shirt(a:Stage){
  const shape=new a.T.Shape()
  const ps=[[.54,1.37],[1.74,.72],[1.33,.04],[.86,.27],[.86,-1.19]]
  shape.moveTo(-.54,1.37).quadraticCurveTo(0,.69,.54,1.37)
  for(const [x,y] of ps.slice(1))shape.lineTo(x,y)
  for(const [x,y] of ps.reverse())shape.lineTo(-x,y)
  const item=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:false}),sky,[2.22,-.31,.21],0,'上衣')
  a.path([[.68,.82],[2.22,1.85],[3.76,.82],[.68,.82]],wood,0,.051,'衣架')
  a.move(item,0,[2.22,.29,.21])
}
function together(a:Stage){
  for(const i of [0,1]){
    const x=1.03+i*1.97
    const kid=a.person(x,.21,0,i?green:red,0,i?'也会举手':'举手')
    const arm=a.group(.27,.09,0)
    arm.add(a.drum(0,-.29,0,.12,.57,gold),a.ball(0,-.61,0,.13,cream))
    kid.add(arm,a.rod([-.25,.07,0],[-.48,-.44,0],.09,gold))
    a.animate(0,t=>arm.rotation.z=2.61*Math.min(1,Math.max(0,2*t-i)))
  }
}
function vessel(a:Stage,x:number){
  a.path([[x-.43,1.09],[x-.43,.71],[x-.77,.46],[x-.77,-1.31],[x+.77,-1.31],[x+.77,.46],[x+.43,.71],[x+.43,1.09]],cream,0,.049,'瓶子')
  const water=a.box(x,-1.13,-.41,1.39,.38,.53,sky,0,'水位')
  return water
}
function fill(a:Stage,n:number){
  const water=vessel(a,2.17)
  for(const i of range(n)){
    const x=2.17+(i%3-1)*.39
    const stone=a.ball(2.17,1.94,0,.22,0xb9977a,0,'石子')
    a.animate(0,t=>{
      const u=Math.max(0,Math.min(1,t*n-i))
      stone.visible=t*n>=i
      stone.position.set(2.17+(x-2.17)*u*u,1.94-(3.02-.34*Math.floor(i/3))*u*u,.16)
    })
  }
  a.animate(0,t=>{
    const count=Math.floor(t*n)
    const level=.38+.19*(count+Math.max(0,4*(t*n-count)-3))
    water.scale.y=level/.38
    water.position.y=-1.29+level/2
  })
}
function raiseWater(a:Stage){fill(a,6)}
function dropStone(a:Stage){fill(a,1)}
function arrive(a:Stage){
  a.box(3.86,.16,-.67,.12,2.07,.12,cream,0,'终点线')
  a.move(a.size(a.cart(1,.14),.83),0,[3.07,.14,.32])
}
function again(a:Stage){
  const b=bird(a,.93,.22,navy)
  a.animate(0,t=>{
    const u=t===1?1:t*2%1
    b.position.set(1.14+1.83*u,.17+3*u*(1-u),0)
  })
}
function waitGate(a:Stage){
  const barrier=a.group(3.65,-.58,.97,0,'栏杆')
  barrier.add(a.box(-.97,0,0,2,.16,.16,red))
  a.drum(3.65,-.96,.97,.12,.86,wood,0,'支柱')
  const car=a.size(a.cart(.91,-.26),.75)
  a.animate(0,t=>{
    barrier.rotation.z=-pi/2*Math.min(1,2*t)
    car.position.x=.91+2.67*Math.max(0,2*t-1)
  })
}
export function jump(a:Stage){
  const rabbit=a.group(.82,-.57,0,0,'小兔')
  rabbit.add(a.ball(0,0,0,.49,cream),a.ball(.33,.52,0,.38,cream),a.ball(-.52,.06,0,.149,cream))
  for(const d of [-1,1]){
    const ear=a.ball(.17,1,d*.17,.144,cream)
    ear.scale.y=3.13;ear.rotation.z=.28+d*.24
    rabbit.add(ear,a.ball(.55,.59,.23*d,.073,red),a.ball(-.26,-.24,d*.33,.26,cream))
  }
  a.box(2.16,-.86,0,.41,.69,.93,wood,0,'障碍')
  a.move(rabbit,0,[3.44,-.57,.22],1.45)
}
function elder(which:number):LessonScene{
  return a=>{
    const father=a.actor(1.13,.26,blue,0,'爸爸',1.03)
    const other=a.actor(3.63,.26,which===1?green:wood,0,'家人',1.03)
    if(which!==2)other.add(a.ball(0,.89,-.06,.34,0xd6d6ce))
    a.move(other,0,[2.96,.26,.53])
    a.animate(0,t=>father.rotation.y=.64*t)
    a.label('爸爸',[1.13,-1.4],1,.43)
    a.label(['爷爷','奶奶','叔叔'][which],[2.96,-1.4],2,.43)
  }
}
export function sisters(older:boolean):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const k=i ? .76 : 1.16
      const person=a.person(1.2+i*1.94,i ? .01 : .37,0,i?gold:green,0,i?'妹妹':'姐姐')
      a.size(person,k)
      for(const d of [-1,1])person.add(a.ball(d*.35,.83,-.03,.14,navy))
      const arm=a.group(i?-.26:.26,.08,.11)
      arm.add(a.drum(0,-.31,0,.094,.59,red),a.ball(0,-.66,0,.12,cream))
      person.add(arm)
      a.animate(0,t=>arm.rotation.z=(i?-1:1)*1.59*Math.min(1,Math.max(0,t*2-i)))
    }
    a.ring(older?1.2:3.14,older?1.12:.52,.68,older ? .69 : .56,gold,1,older?'姐姐':'妹妹')
  }
}
function compare(focus:number):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const length=i?2:3.43
      const y=i?-.32:.81
      const pen=a.group(i?1.56:.44,y,0,0,i?'短笔':'长笔')
      const tip=a.solid(new a.T.ConeGeometry(.17,.35,8),wood,[length,0,0],0)
      tip.rotation.z=-pi/2
      const body=a.drum((length-.17)/2,0,0,.17,length-.17,i?blue:red)
      body.rotation.z=pi/2
      pen.add(body,tip)
      a.move(pen,0,[.57,y,0])
      if(focus===(i?-1:1))a.ring(.57+length,y,.29,.33,gold,1,'比较右端')
    }
    a.box(.49,.22,0,.047,2.61,.14,cream,0,'左端对齐')
  }
}
function bus(a:Stage){
  const vehicle=a.group(1.53,.13,0,0,'巴士')
  vehicle.add(a.box(0,0,0,2.66,1.27,1.02,gold))
  for(const i of range(4))vehicle.add(a.box(-.94+.62*i,.21,.53,.47,.53,.12,sky))
  for(const d of [-1,1])vehicle.add(a.ball(.84*d,-.63,.29,.31,navy))
  a.move(vehicle,0,[3,.13,0])
}
function guess(a:Stage){
  a.tree(1.49,-1.25,0,1.25)
  const person=a.actor(1.49,.69,red,0,'朋友',.81)
  person.position.z=-1.72
  a.move(person,0,[3.51,.3,.34])
}
export function umbrella(a:Stage){
  a.drum(2.18,.11,0,.057,2.38,wood,0,'伞柄')
  const cover=a.solid(new a.T.SphereGeometry(1.78,24,10,0,2*pi,0,pi/2),red,[2.18,.43,0],0,'伞面')
  a.animate(0,t=>cover.scale.set(.21+t*.79,.83-.28*t,.21+t*.79))
  a.ring(2.36,-1.14,0,.19,wood,0,'手柄')
}
function tallest(a:Stage){
  for(const [i,h] of [1.31,3.22,2.33].entries()){
    const pillar=a.box(.91+1.28*i,0,0,.91,h,.83,[blue,red,green][i],0,'柱子')
    a.animate(0,t=>{pillar.scale.y=t;pillar.position.y=-1.27+h*t/2})
  }
  a.box(2.18,-1.34,0,3.95,.13,1,cream,0,'底边')
}
function rooster(a:Stage){
  a.tree(.93,-1.38,0,1.12)
  const b=bird(a,2.73,.17,cream)
  for(const i of range(3)){
    const feather=a.ball(-.91,.17+i*.19,0,.18,[green,navy,blue][i])
    feather.scale.x=3;feather.rotation.z=-.28-i*.21
    b.add(feather,a.ball(.25+.21*i,.93,.02,.16,red))
  }
  for(const d of [-1,1])b.add(a.drum(d*.21,-.79,0,.052,.73,gold))
  a.animate(0,t=>b.rotation.z=.18*Math.sin(4*pi*t))
}

function drink(a:Stage){
  const b=a.size(bird(a,1.36,.16,navy),.96)
  for(const d of [-1,1])b.add(a.drum(d*.21,-.71,0,.043,.82,wood))
  a.drum(2.79,-.66,0,.87,.89,wood,0,'水碗')
  a.drum(2.79,-.17,0,.79,.06,sky,0,'水面')
  a.animate(0,t=>b.rotation.z=-.73*Math.sin(t*pi))
}
function search(a:Stage){
  const b=a.size(bird(a,0,0,navy),.72)
  a.tree(.79,-1.31,0,.67)
  a.tree(3.68,-1.31,0,.53)
  a.animate(0,t=>{
    b.position.set(2.25+1.28*Math.sin(2*pi*t),1.13+.38*Math.sin(4*pi*t),0)
    b.rotation.y=Math.cos(2*pi*t)<0?pi:0
  })
}
function found(a:Stage){
  a.move(a.size(bird(a,1.07,1.48,navy),.67),0,[2.07,.97,.24])
  vessel(a,3.29)
  a.ring(3.3,.13,.37,1.31,gold,1,'找到水瓶')
}
function stones(a:Stage){
  vessel(a,1.14)
  for(const i of range(10)){
    const x=2.37+i%4*.53
    const stone=a.solid(new a.T.DodecahedronGeometry(.26),i%2?wood:cream,[x,0,0],0,'石子')
    a.animate(0,t=>{
      const u=Math.min(1,Math.max(0,t*10-i))
      stone.visible=u>0
      stone.position.y=1.67-(2.74-.44*Math.floor(i/4))*u*u
      stone.rotation.z=4*u
    })
  }
}
function enterDoor(a:Stage){
  house(a)
  const child=a.actor(3.79,-.69,gold,0,'走进去',.61)
  a.move(child,0,[2.22,-.21,.51],.14)
  a.animate(0,t=>{child.rotation.y=pi;child.scale.setScalar(.61*Math.min(1,4*(1-t)))})
}
function countDrops(a:Stage){
  a.drum(2.18,-1.09,0,1.91,.16,sky,0,'水面')
  for(const i of range(3)){
    const x=.97+i*1.22
    const dot=a.ball(x,1.83,0,.23,sky,0,'雨点 '+(i+1))
    const count=a.label(String(i+1),[x,.36],0)
    a.animate(0,t=>{
      const u=Math.min(1,Math.max(0,3*t-i))
      dot.position.y=1.83-2.58*u*u
      dot.visible=u>0
      count.visible=u===1
    })
  }
}
function halves(a:Stage){
  for(const d of [-1,1]){
    const half=a.solid(new a.T.CylinderGeometry(1.31,1.31,.32,48,1,false,d===1?0:pi,pi),d===1?sky:gold,[2.16,.27,0],0,'二分之一')
    half.rotation.x=pi/2
    a.animate(0,t=>half.position.x=2.16+.48*d*t)
  }
}
function dialogue(answer:boolean):LessonScene{
  return a=>{
    const x=answer?3.21:.93
    a.actor(.93,.24,blue,0,'提问')
    a.actor(3.21,.24,green,0,'回答')
    a.ball(3.95,-.51,0,.31,gold,0,'球')
    a.move(a.label(answer?'在这里。':'在哪里？',[x,1.28,.28],0,.48),0,[x,1.88,.28])
    if(answer)a.ring(3.95,-.51,.38,.44,cream,1,'我的旁边')
    else a.ring(.93,.89,.54,.5,sky,1,'谁在问')
  }
}
function returnTrip(a:Stage){
  const car=a.size(a.cart(1,.2),.73)
  a.box(1,-.34,0,1.64,.09,1.11,green,0,'出发点')
  a.animate(0,t=>{car.position.x=1+2.44*Math.sin(pi*t);car.rotation.y=pi*Math.min(1,Math.max(0,5*t-2))})
}
export function square(a:Stage){
  const corners=[[.71,1.72],[3.64,1.72],[3.64,-1.21],[.71,-1.21],[.71,1.72]]
  for(const i of range(4)){
    const x=corners[i],y=corners[i+1]
    const edge=a.box(0,0,0,1,1,.17,i%2?green:gold,0,'边 '+(i+1))
    a.animate(0,t=>{
      const u=Math.max(0,Math.min(1,4*t-i))
      edge.visible=u>0
      edge.position.set(x[0]+(y[0]-x[0])*u/2,x[1]+(y[1]-x[1])*u/2,0)
      edge.scale.set(i%2 ? .13 : 2.93*u,i%2?2.93*u:.13,1)
    })
  }
}
function hourglass(a:Stage){
  for(const d of [-1,1]){
    a.drum(2.21,.26+1.7*d,0,1.17,.13,wood,0,'沙漏')
    for(const k of [-1,1])a.rod([2.21+k*.04,.26,0],[2.21+k*1.08,.26+1.66*d,0],.036,cream,0,'玻璃')
  }
  const pile=a.solid(new a.T.ConeGeometry(.91,1.23,32),gold,[2.21,0,0],0,'积沙')
  const top=a.solid(new a.T.ConeGeometry(.96,1.51,32),gold,[2.21,0,0],0,'余沙')
  top.rotation.z=pi
  a.animate(0,u=>{
    const h=Math.cbrt(u),k=Math.cbrt(1-u)
    pile.scale.setScalar(h);pile.position.y=-1.34+.615*h
    top.scale.setScalar(k);top.position.y=.26+.755*k
  })
  for(const i of range(6)){
    const sand=a.ball(2.21,0,0,.041,gold,0,'下落的沙粒')
    a.animate(0,t=>{sand.visible=t<1;sand.position.y=.23-1.53*((t*5+i/6)%1)})
  }
}
function higher(a:Stage){
  for(const x of [1.17,3.13])for(const i of range(3))a.box(x,-.91+.66*i,0,1.17,.64,.96,sky,0,'同样高')
  a.move(a.box(1.17,2.01,0,1.17,.64,.96,gold,0,'多一层'),0,[3.13,1.07,0])
}
function grow(a:Stage){
  const tree=a.tree(2.18,-1.34)
  a.animate(0,t=>tree.scale.setScalar(.43+.94*t))
}
export function livestock(a:Stage,sheep:boolean){
  const animal=a.group(1.54,.19,0,0,sheep?'小羊':'小牛')
  const body=a.ball(0,0,0,.71,sheep?cream:wood)
  body.scale.x=1.42
  animal.add(body,a.ball(.97,.41,0,.5,cream),a.ball(1.28,.21,0,.32,sheep?cream:0xffbe9b))
  if(sheep)for(const i of range(10)){
    const ang=i*pi/5
    animal.add(a.ball(.91*Math.cos(ang),.55*Math.sin(ang),0,.29,cream))
  }
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      const leg=a.drum(k*.62,-.8,d*.31,.12,.82,wood)
      animal.add(leg)
      a.animate(0,t=>leg.rotation.z=k*d*.34*Math.sin(6*pi*t))
    }
    animal.add(a.ball(1.21,.54,d*.37,.075,navy))
    if(sheep)animal.add(a.solid(new a.T.TorusGeometry(.22,.063,9,33),wood,[.8,.74,d*.43],0))
    else animal.add(a.rod([.91,.72,d*.23],[.76,1.16,d*.72],.083,gold))
  }
  return animal
}
export function cattle(sheep:boolean):LessonScene{
  return a=>{
    a.box(2.16,-1.08,0,4.09,.17,1.56,green,0,'草地')
    const animal=livestock(a,sheep)
    a.move(animal,0,[2.6,.19,0])
  }
}
export function paw(a:Stage){
  a.box(2.18,.23,-.23,3.65,3.42,.13,cream,0,'雪地')
  for(const i of range(3)){
    const print=a.group(i===1?2.76:1.48,-.83+1.02*i,0,0,'爪印')
    print.add(a.ball(0,0,0,.29,navy))
    for(const k of range(4)){
      const ang=(k-1.5)*.76
      print.add(a.ball(.49*Math.sin(ang),.51*Math.cos(ang),0,.12,navy))
    }
    a.animate(0,u=>print.visible=u*3>=i)
  }
}
export function money(a:Stage){
  a.drum(2.17,-.49,0,1.26,1.66,red,0,'存钱罐')
  a.box(2.17,.38,0,.92,.11,.16,navy,0,'投币口')
  const coin=a.group(2.17,1.79,0,0,'一元')
  coin.add(a.drum(0,0,0,.42,.09,gold))
  coin.children[0].rotation.x=pi/2
  const digit=a.label('1',[2.17,1.79,.13],0,.48,'#172f37')
  a.animate(0,t=>{coin.position.y=digit.position.y=1.79-2.18*t*t;digit.visible=coin.position.y>.58})
}
function puzzle(a:Stage){
  for(const i of range(4)){
    const angle=i*pi/2
    const piece=a.solid(new a.T.CylinderGeometry(1.29,1.29,.31,24,1,false,angle,pi/2),[sky,red,green,gold][i],[0,0,0],0,'拼图 '+(i+1))
    piece.rotation.x=pi/2
    a.animate(0,t=>{
      const d=.67*(1-Math.min(1,Math.max(0,4*t-i)))
      piece.position.set(2.2+d*Math.sin(angle+pi/4),.24-d*Math.cos(angle+pi/4),d*.87)
    })
  }
}
export function soundWave(a:Stage){
  a.drum(2.19,-.51,0,1.01,1.27,red,0,'鼓')
  a.drum(2.19,.18,0,1.09,.12,cream,0,'鼓面')
  const stick=a.group(2.19,.43,.2,0,'鼓槌')
  stick.add(a.ball(0,0,0,.16,gold),a.rod([0,0,0],[1.14,.72,0],.067,wood))
  a.animate(0,t=>stick.position.y=.43+Math.abs(Math.sin(t*3*pi))*.86)
  for(const i of [0,1]){
    const ring=a.ring(2.19,.18,0,1,sky,0,'声波示意')
    ring.rotation.x=pi/2
    a.animate(0,t=>ring.scale.setScalar(1.1+.87*((3*t+i*.5)%1)))
  }
}
