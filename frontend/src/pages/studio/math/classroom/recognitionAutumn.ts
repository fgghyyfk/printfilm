import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { read, mountains, posture, sunrise } from './recognitionOne.ts'
import { bird, books, colors, fish, fishScene, grass, openBook, snowfall, writing } from './recognitionPinyin.ts'
import { flag } from './chineseOne.ts'

type Stage=Parameters<LessonScene>[0]

export const autumnReading:[string,Entry[]][]=[
  ['第5单元',[
    read('秋','qiū','秋天','树叶从绿变黄，又飘落下来。','左边是禾，右边是火。','秋天到了，树叶黄了。秋天还有什么变化？',autumn,5),
    read('气','qì','空气','气球一点点鼓起来，里面装进了什么？','最后一笔横斜钩，和飞的第一笔很像。','空气看不见，却能把气球撑起来。',breath,-1),
    read('了','le','黄了','看看叶子刚才什么颜色，现在什么颜色。','只有两笔，在黄了这个词里读轻声。','叶子黄了。用一个了，告诉大家发生了变化。',turnLeaf,-1),
    read('树','shù','大树','先看树干，再看树冠。','左边是木字旁，中间一个又，右边是寸。','一棵大树。找一找树叶长在哪里。',woods(1),4),
    read('叶','yè','叶子','从树枝上飘下来两片薄薄的东西。','左边小口，右边是十。','一片树叶，两片树叶。找找叶字的口。',falling(2),3),
    read('黄','huáng','黄色','叶子最后变成了什么颜色？','上面像草字头，下面有分开的两笔。','秋天的树叶黄了。再找一样黄色的东西。',turnLeaf,3),
    read('片','piàn','一片','一片叶子转着圈落下。','右边开着口，最后一笔是横折。','说一片树叶，也可以说一片白云。',falling(1),-1),
    read('从','cóng','从树上','三片叶子离开树枝，谁能说清起点？','两个人一前一后，左边的捺变成点。','树叶从树上落下来。从告诉我们起点在哪儿。',falling(3),2),
    read('来','lái','过来','小朋友离我们越来越近。','中间的一竖穿过两横，下面有撇和捺。','他向我走来。来和去，方向正好相反。',walkToward,-3),
    read('飞','fēi','飞来','小鸟展开翅膀，从左边飞到右边。','横斜钩旁有一撇一点。','一只鸟飞来了。还有什么能在天上飞？',flight,1),
    read('江','jiāng','长江','两岸之间，宽阔的水面上有一条小船。','三点水旁边是工。','长江是一条大河。江和河都有三点水。',wideRiver,3),
    read('南','nán','南方','地图上北下南时，指针转向下面。','先看上面的十，下面的框里还有两横一竖。','南和北相对。地图上标北的一边对面是哪边？',compass(2),2),
    read('可','kě','可以','门打开了，小朋友可以过去了。','里面是口，最右边有竖钩。','现在可以通过。用可以问一句话吧。',gate(true),-1),
    read('采','cǎi','采摘','手从上面伸下来，摘走一个果子。','上面像一只手，下面是木。','从树上采下果子。谁来做个采摘的动作？',pickFruit,4),
    read('莲','lián','莲花','池塘里，粉色花瓣从绿叶间展开。','草字头下面是连。','水面上有莲花，莲花旁有莲叶。',lotus,3),
    read('戏','xì','嬉戏','两条小鱼绕着莲叶追来追去。','左边是又，右边是戈。','小鱼在水中嬉戏。嬉戏就是玩耍。',playFish,2),
    read('间','jiān','中间','小鱼游进两片叶子之间。','门字框里有一个日。','小鱼在两片莲叶中间。两边各有什么？',between,3),
    read('东','dōng','东方','地图上北下南时，指针指向右边。','下面有竖钩、撇、点，别看成车。','东方和西方相对。早晨太阳从东方升起。',compass(1),-3),
    read('北','běi','北方','找到地图上标着北的一端。','左右两部分像两个人背靠背。','指针从北转半圈会指向南。',compass(0),-2),
    read('的','de','我的','铅笔从桌面移到一个小朋友手里。','左边是白，在我的里面读轻声。','这是我的笔。把我换成你，再说一次。',belongs,5),
    read('家','jiā','家人','一家人走进屋子。','上面是宝盖头，像房子的屋顶。','我和家人一起回家。家里有谁？',home,3),
    read('鸡','jī','小鸡','一只小鸡走过来，地上留下小爪印。','左边是又，右边是鸟。','小鸡在雪地上走。小鸡的脚印像什么？',chick,-5),
    read('竹','zhú','竹叶','一节一节的竹竿上，长出细长的叶子。','左右两部分很像，右边的最后一笔带钩。','竹子长高了。竹叶是细长的。',bamboo,3),
    read('牙','yá','月牙','一弯细细的月亮挂在天上。','竖钩旁有向左下伸的长撇。','弯弯的月亮叫月牙。牙齿里也有牙。',crescent,-1),
    read('用','yòng','用笔','铅笔留下了一道横线。','里面有两横，最后一竖从中间穿过。','我用铅笔写字。你用什么画画？',writing,-1),
    read('几','jǐ','几条','三条小鱼一条接一条地出现。','一撇和一个横折弯钩，里面空着。','有几条小鱼？有三条。几可以用来问数量。',fishCount,-1),
    read('步','bù','脚步','左脚一步，右脚一步。','上面是止，下面和少比一比，右边没有点。','慢慢走三步，数数有几个脚印。',prints,-1),
    read('没','méi','没有','盘子里的苹果被拿走了。','左边有三点水，没有的没读第二声。','盘子里没有苹果了。刚才有没有？',vanish,3),
    read('参','cān','参加','班级活动开始了，又有一位小朋友走进队伍。','下边三撇一笔比一笔长。','我参加了班级活动。试试用参加说句话。',join,-3),
    read('加','jiā','加上','两个苹果旁边又放来一个。','左边力，右边口。','二加一是三。再加一个会是多少？',more(2,1),2),
    read('鸟','niǎo','小鸟','小动物扇着翅膀飞起来。','里面的一点像眼睛，去掉它就是乌。','小鸟飞过天空。鸟和乌只差一点。',flight,1),
    read('说','shuō','说话','看声音从谁的嘴边传出来。','左边是言字旁，和语言的语一样。','你说我听，我说你听。',talk(false),2),
    read('是','shì','是的','看两个东西，哪个是苹果？','上面是日，下面最后两笔向两边展开。','这是苹果，那是小球。说说你看到了什么。',identify,4),
    read('春','chūn','春天','小树长出了新叶，花也开了。','下面有一个日，上面有三横。','春天来了。说一件春天会发生的事。',spring,-4),
    read('青','qīng','青色','看看刚长出来的小草是什么颜色。','上面一竖穿过三横，下面像月。','青青的小草。这里的青说的是绿色。',grass,4),
    read('蛙','wā','青蛙','鼓鼓的眼睛，长长的后腿，一下就跳上了荷叶。','虫字旁右边有两个土。','青蛙跳上荷叶。它是怎样跳的？',frog,6),
    read('夏','xià','夏天','太阳高高照着，小朋友摇起扇子。','下边是折文，冬字也有这个部件。','夏天很热。夏天过后是哪个季节？',summer,-3),
    read('着','zhe','看着','小朋友一直看着飞过去的球。','下边有目。看着的着读轻声。','他看着球。一个着字告诉我们，看的动作还在继续。',watching,-5),
    read('皮','pí','果皮','橘子外面的一层慢慢分开，露出里面的果肉。','最下面像个又。','果子外面有果皮，树干外面有树皮。',peel,-2),
    read('地','de','轻轻地','树叶轻轻地往下落。','左边是提土旁，在轻轻地里读轻声。','轻轻地落下。说大地时，地要读第四声。',gently,3),
    read('就','jiù','就来','灯一变成绿色，小车马上出发。','左边是京，右边是尤。','绿灯一亮，小车就开走了。试着用一和就说话。',signal,-4),
    read('冬','dōng','冬天','空中飘起雪花，地上积了雪。','上面是折文，底下有两个点。','冬天来了。你在冬天会穿什么衣服？',snowfall,3),
    read('男','nán','男孩','这两个小朋友中，举起小旗的是男孩。','上面是田，下面是力。','男孩举起旗子，女孩在旁边看。',children(0),5),
    read('女','nǚ','女孩','这一次轮到女孩举旗。','第一笔是撇点，末笔是横。','女孩举起旗子，男孩在旁边看。',children(1),1),
    read('关','guān','关门','敞开的门慢慢合上了。','上面一点一撇，下面是天。','出门时轻轻关门。关和开意思相反。',gate(false),2),
    read('正','zhèng','正面','把画着太阳的一面朝向我们。','一横下面是止。','这一面叫正面，翻过去是什么面？',flip(false),-4),
    read('反','fǎn','反面','太阳转到背后，另一面的月亮出现了。','外面是厂，里面是又。','卡片的正面是太阳，反面是月亮。',flip(true),-2),
    read('先','xiān','先到','两辆车出发，哪一辆先到终点？','下半部是儿，注意右边的竖弯钩。','红车先到，蓝车后到。谁先到？',race(true),-2),
    read('后','hòu','后到','看第二辆车什么时候到达。','下面一个口，上面一横两撇。','蓝车后到。说说两辆车到达的先后顺序。',race(false),-3),
    read('内','nèi','圈内','小球从圈外移进圈里。','外框下方开口，里面像个人。','小球在圈内。内就是里面。',inside(true),2),
    read('外','wài','外面','小球从圈里滚到了圈外。','左边是夕，右边有竖和点。','小球在圈外。请再指一下圈内。',inside(false),3),
  ]],
  ['第6单元',[
    read('对','duì','一对','一只小鸟飞来，和另一只并排停下。','左边是又，右边是寸。','两只小鸟凑成一对。什么东西常常成对出现？',pair,2),
    read('歌','gē','唱歌','小朋友张开嘴，音符升了起来。','左边是哥，右边是欠。','哥哥在唱歌。哥哥的哥和唱歌的歌读音相同。',talk(true),-4),
    read('雨','yǔ','雨点','水滴从云下落下来。','框里有四个点，像雨点。','雨从天上落下来。小雨点落到了哪里？',rain(false),-4),
    read('风','fēng','大风','风车转起来了，是什么在推动它？','外面两笔像几，里面是一撇一点。','风吹动风车。你还可以怎样发现风？',wind,2),
    read('虫','chóng','小虫','一只带斑点的小虫在叶片上爬。','竖从口中穿过，下面有提和点。','叶子上有小虫。你见过什么虫子？',bug,-2),
    read('清','qīng','清水','透过水面能看清水底的石子。','三点水加青，清和水有关。','河水清清的。青草的青加三点水就变成清。',clearWater,3),
    read('绿','lǜ','绿色','球的颜色像一片新叶。','左边有绞丝旁，读绿时嘴唇拢圆。','绿叶，绿草。再说一种绿色的东西。',colors(green),3),
    read('桃','táo','桃子','看树枝上长着什么粉红的果子。','木字旁右边是兆。','桃树上结桃子。桃花开在什么树上？',peach,4),
    read('红','hóng','红色','一个红球滚到了右边。','左边是绞丝旁，右边是工。','红花、红旗、红苹果。你还能说出什么？',colors(red),3),
    read('力','lì','用力','小朋友一推，箱子移动了。','撇从横折钩上方穿过，和刀字比一比。','推箱子要用力。还可以用力拉。',push,1),
    read('尖','jiān','尖头','看这个形状，上面小，下面大。','上面是小的变形，下面是大。','铅笔尖尖的。找一找尖在哪一端。',point,3),
    read('尘','chén','灰尘','一粒粒细小的颗粒慢慢落到地上。','上面像小，下面是土，想一想细小的土。','桌面落了灰尘。尘和尖上面有什么相同？',dust,-3),
    read('众','zhòng','众人','先有一个人，接着又来了两个人。','上面一个人，下面两个人。','众人一起做事。众有许多的意思。',crowd,2),
    read('双','shuāng','一双','两只鞋，一左一右，合在一起。','左右各有一个又。','一双鞋有两只。两双鞋有几只？',shoes,2),
    read('林','lín','树林','一棵树旁又长出一棵树。','两个木并排，左边木的捺变成点。','树木聚在一起成了树林。',woods(2),4),
    read('森','sēn','森林','前后都有树，一片绿油油的。','上面一个木，下面两个木。','木、林、森。哪个字里的木最多？',woods(3),4),
    read('不','bù','不同','两个球，大小一样吗？','长横下有撇、竖和点。','一个大，一个小，它们不一样。不可以表示否定。',unequal,-1),
    read('条','tiáo','一条','水里游着几条小鱼？','下面像个木，上面有折文。','一条鱼，一条河，还能说一条什么？',fishScene,-4),
    read('心','xīn','爱心','看弯弯的轮廓拼成爱心。','三个点分布在卧钩周围。','爱心、开心。心字还能和谁做朋友？',heart,1),
    read('金','jīn','金色','金灿灿的圆片叠在一起。','上面是人字头，下边有两点向中间靠。','谷穗金黄金黄，像金子的颜色。',coins,2),
    read('包','bāo','书包','书和本子放进了带背带的袋子里。','包字头围住里面的巳。','我把课本放进书包里。你还会装什么？',backpack,2),
    read('尺','chǐ','尺子','一排长短刻度从头到尾排开。','前两笔横折和横组成扁扁的框。','我用尺子量铅笔。量的时候从零刻度开始。',ruler,2),
    read('作','zuò','作业','铅笔移动，小朋友正在写作业。','单人旁在左，右边和昨天的昨一样。','我认真写作业。作和坐读音相同，意思不同。',writing,2),
    read('业','yè','作业本','两本作业本摞在一起。','中间有两竖，下面一横托住它们。','我把作业本放好。作业的业和树叶的叶同音。',books(2),-1),
    read('笔','bǐ','铅笔','铅笔转过来，能看到笔尖和笔杆。','竹字头下面是毛。','毛笔、铅笔、彩笔，最后一个字都是什么？',pencil,6),
    read('刀','dāo','剪刀','看文具盒里的剪刀，两只圆环靠在一起。','横折钩里面有一撇，撇不出头。','剪刀的刀和力气的力，撇从哪里起笔？',scissors,-1),
    read('宝','bǎo','宝贝','盒子打开了，里面藏着一块玉。','宝盖头下面是玉。','这块玉是他珍爱的宝贝。',treasure,3),
    read('贝','bèi','贝壳','海边的贝壳慢慢张开。','先看外框，再看里面的一撇一点。','一枚贝壳。你见过什么颜色的贝壳？',shell,2),
    read('少','shǎo','少了','两个苹果拿走一个，数量有什么变化？','最下面有一长撇，和小字比一比。','苹果少了。少和多的意思相反。',fewer,-1),
    read('课','kè','上课','课本打开，同学们开始朗读。','言字旁右边是果。','上课时认真听讲。你今天上了什么课？',openBook(true),2),
    read('早','zǎo','早晨','太阳从山后升起。','日下面是十，和草字头下面的字一样。','早晨见面说早上好。早的反义词是晚。',sunrise,4),
    read('升','shēng','上升','气球的位置越来越高。','最后一竖穿过横，左面有两撇。','气球在上升。升和降是一对反义词。',balloon,-1),
    read('国','guó','中国','看红旗左上方的五颗星。','国字框里是玉，最后一横封底。','我们的祖国是中国。',national(false),-1),
    read('旗','qí','国旗','鲜红的旗面沿着旗杆缓缓升起。','左边有方，右下是其。','五星红旗是中国的国旗。数一数有几颗星。',national(true),-8),
    read('中','zhōng','中间','三个球并排，哪一个在正中间？','一根竖从口的中间穿过。','黄球在红球和蓝球中间。',middle,-1),
    read('们','men','我们','一个人变成了一群人。','单人旁加门，在我们里面读轻声。','我们、你们、他们。把一个人换成一群人。',crowd,2),
    read('声','shēng','声音','铃铛来回摆，周围的圆圈表示传开的声音。','上面是士，上横长，下横短。','铃声、歌声、雨声。再说一种声音。',bell,-4),
    read('起','qǐ','起立','身体离开凳子，双腿慢慢伸直。','走字旁托着右边的己。','请起立，就是请大家站起来。',posture(true),-3),
    read('多','duō','许多','两个苹果旁又添了三个。','上下两个夕，下面的略大。','苹果变多了。多少的多和少意思相反。',more(2,3),3),
    read('么','me','多么','最高的山峰一直伸向云朵。','先撇，再写撇折和点。在多么里读轻声。','这座山多么高啊！请你也用多么来夸一夸。',mountainsView,-2),
    read('向','xiàng','方向','指针转向了右边。','上面一撇，外框里面藏着一个口。','小朋友面向东方。说说你的脸朝向哪里。',compass(1),1),
    read('立','lì','站立','看小朋友站直，脚落在地上。','最下面的长横像平稳的地面。','站立、起立。试试看站字里有没有立。',posture(true),-1),
    read('老','lǎo','老师','老师走到讲台前。','上半部有土和撇，下面像匕。','老师和老人都有老字。老师是一种称呼。',teacher(false),-2),
    read('师','shī','教师','看老师指着黑板上的图形。','右边像一横下面有个巾。','教师教我们知识。你还知道什么师？',teacher(true),-4),
    read('工','gōng','工厂','两根立柱和横梁正在搭起来。','两横中间一竖，竖不出头。','工人工作。工和土的中竖有什么不同？',factory(false),2),
    read('厂','chǎng','工厂','看一排厂房和里面移动的箱子。','只有一横一撇，左边和上边连着。','工厂里生产东西。厂房的厂读第三声。',factory(true),1),
    read('医','yī','医院','医院的门口有一个急救标志。','外面像一个向右开口的框，里面是矢。','医院里有医生。医字在这两个词里排第几？',clinic,-1),
    read('院','yuàn','院子','房屋前面有一块围起来的空地。','左边双耳旁，右边是完。','我在院子里种花。医院的院也是这个字。',yard,2),
    read('生','shēng','学生','在老师面前学习的是学生。','第一笔短撇，末尾长横。','学生在教室里上课。医生的生也是这个字。',teacher(false),-1),
    read('门','mén','大门','两扇门向旁边打开，露出里面的小路。','左上有一点，下面敞开。','开门、关门。用门字说一句话。',gate(true),1),
    read('卫','wèi','门卫','有人在校门旁值班。','上面是横折钩，最下面一横托住竖。','门卫在门口值班，卫有守护的意思。',guard,-1),
  ]],
]

function autumn(a:Stage){
  a.tree(2.11,-1.33,0,1.29)
  for(const i of range(9)){
    const x=1.29+i%3*.81,y=.29+Math.floor(i/3)*.49
    const leaf=a.ball(x,y,.77,.28,gold,0,'黄叶')
    a.animate(0,t=>{
      const u=Math.max(0,t-i/12)
      leaf.scale.set(Math.min(1,t*4),.53,.26)
      leaf.rotation.z=i+u*4
      leaf.position.set(x+.27*Math.sin(7*u),y-1.81*u,.77)
    })
  }
}
export function balloon(a:Stage){
  const toy=a.group(2.2,-.37,0,0,'气球')
  const body=a.ball(0,.32,0,.72,red)
  body.scale.y=1.21
  toy.add(body,a.drum(0,-1.06,0,.021,1.11,cream))
  a.move(toy,0,[2.2,1.34,0])
}
function breath(a:Stage){
  const air=a.ball(2.22,.28,0,.97,sky,0,'充气')
  a.drum(2.22,-1.24,0,.15,.81,red,0,'气嘴')
  a.animate(0,t=>{
    air.scale.setScalar(.19+t)
    air.position.y=-.91+.97*(.19+t)
  })
}
function turnLeaf(a:Stage){
  const leaf=a.group(2.14,.19,0,0,'翻看叶片')
  for(const k of [-1,1]){
    const face=a.ball(0,0,k*.12,.89,k===1?green:gold)
    face.scale.set(1.29,.78,.14)
    leaf.add(face,a.rod([-1.61,0,k*.27],[.96,0,k*.27],.039,wood))
    for(const j of [-1,0,1])for(const d of [-1,1])leaf.add(a.rod([.46*j,0,k*.27],[.46*j+.3,.39*d,k*.27],.024,wood))
  }
  leaf.rotation.z=.53
  a.animate(0,u=>leaf.rotation.y=pi*u)
}
export function woods(n:number):LessonScene{
  return a=>{
    for(const i of range(n)){
      const x=n===1?2.18:i===2?2.2:1.18+i*2.01
      const y=i===2?-.23:-1.29
      const tree=a.tree(x,y,0)
      a.animate(0,t=>{
        const u=Math.max(0,Math.min(1,n*t-i))
        tree.scale.setScalar((n===1?1.33:.96)*u)
        tree.position.z=i===2?-1.53:.14
      })
    }
  }
}
export function falling(n:number):LessonScene{
  return a=>{
    a.rod([.33,1.34,0],[3.94,1.92,0],.091,wood,0,'树枝')
    for(const i of range(n)){
      const x=2.16+(i-(n-1)/2)*1.07
      const leaf=a.ball(x,1,0,.43,gold,0,'叶片')
      a.animate(0,t=>{
        const u=Math.min(1,Math.max(0,(t-i*.13)*1.25))
        leaf.scale.set(1,.57,.23)
        leaf.position.set(x+.41*Math.sin(6*u),1.34-2.68*u,0)
        leaf.rotation.z=5*u+i
      })
    }
  }
}
function walkToward(a:Stage){
  const child=a.actor(2.17,.18,sky,0,'走过来')
  a.animate(0,u=>{child.position.set(2.17,.18+.09*Math.sin(6*pi*u),3*u-1.5);child.scale.setScalar(.42+.97*u)})
}
export function flight(a:Stage){
  a.move(bird(a,1.09,-.29,blue),0,[3.18,.96,.19],.87)
}
export function boat(a:Stage,x:number,y:number){
  const ship=a.group(x,y,0,0,'小船')
  const hull=new a.T.Shape()
  hull.moveTo(-1.22,0).lineTo(-.88,-.51).lineTo(.88,-.51).lineTo(1.22,0).closePath()
  const sail=new a.T.Shape()
  sail.moveTo(.08,.13).lineTo(.08,1.45).lineTo(.99,.13).closePath()
  ship.add(a.solid(new a.T.ExtrudeGeometry(hull,{depth:.46,bevelEnabled:false}),wood,[0,0,0],0),
    a.drum(0,.83,0,.048,1.72,cream),a.solid(new a.T.ExtrudeGeometry(sail,{depth:.056,bevelEnabled:false}),gold,[0,0,0],0))
  return ship
}
function wideRiver(a:Stage){
  a.box(2.22,-.38,0,3.5,.22,3.6,blue,0,'江面')
  for(const d of [-1,1])a.box(2.22+1.91*d,-.27,0,.34,.63,3.6,green,0,'江岸')
  const ship=a.size(boat(a,1.5,.07),.67)
  a.move(ship,0,[2.85,.07,.78],.19)
}
export function compass(dir:number):LessonScene{
  return a=>{
    a.ring(2.2,.24,0,1.46,sky,0,'方向盘')
    for(const i of range(4)){
      const t=i*pi/2
      a.label('北东南西'[i],[2.2+1.85*Math.sin(t),.24+1.85*Math.cos(t)],0,.42)
    }
    const arrow=a.group(2.2,.24,.22,0,'方向')
    arrow.add(a.drum(0,.28,0,.063,1.59,cream),a.solid(new a.T.ConeGeometry(.24,.61,6),red,[0,1,0],0),a.ball(0,0,.11,.114,gold))
    a.animate(0,t=>arrow.rotation.z=-pi*(dir*t+(1-t)*(dir===2?0:2))/2)
  }
}
export function gate(open:boolean):LessonScene{
  return a=>{
    for(const d of [-1,1]){
      const frame=a.group(2.18+1.52*d,.26,.19,0,'门扇')
      frame.add(a.box(-.75*d,0,0,1.5,2.85,.16,wood),a.ball(-1.3*d,0,.15,.114,gold))
      a.animate(0,t=>frame.rotation.y=d*1.46*(open?t:1-t))
    }
    a.box(2.18,-1.26,0,3.53,.13,3.96,cream,0,'小路')
    if(open)a.move(a.actor(2.18,-.16,red,0,'通过',.73),0,[2.18,-.19,1.12])
  }
}
function pickFruit(a:Stage){
  a.rod([.32,.67,0],[4.13,.91,0],.083,wood,0,'树枝')
  for(const d of [-1,1])a.fruit(2.13+d*1.21,.31)
  const apple=a.fruit(2.16,.31)
  const hand=a.group(2.16,1.8,.73,0,'手')
  hand.add(a.ball(0,0,0,.34,0xffbf8d))
  for(const i of range(4))hand.add(a.drum((i-1.5)*.18,-.26,0,.081,.42,0xffbf8d))
  a.animate(0,t=>{
    const v=Math.max(0,t*2-1)
    hand.position.y=1.84-1.06*Math.min(1,t*2)-1.38*v
    apple.position.y=.31-1.38*v
  })
}
function pad(a:Stage,x:number,y:number){
  const leaf=a.drum(x,y,0,.91,.085,green,0,'莲叶')
  leaf.rotation.x=.46
}
function lotus(a:Stage){
  a.drum(2.2,-.31,0,.049,2.16,green,0,'莲茎')
  for(const x of [1.12,3.22])pad(a,x,-.7)
  for(const i of range(9)){
    const t=i*pi*2/9
    const petal=a.ball(0,0,0,.36,0xff8eb0,0,'莲花')
    a.animate(0,u=>{
      petal.scale.set(1,1.97,.39)
      petal.position.set(2.21+.62*u*Math.sin(t),.94,.58*u*Math.cos(t))
      petal.rotation.set(u*Math.cos(t),t,-u*Math.sin(t))
    })
  }
  a.ball(2.21,1.21,0,.41,gold,0,'莲蓬')
}
function playFish(a:Stage){
  pad(a,2.18,.21)
  for(const d of [-1,1]){
    const swimmer=a.size(fish(a,0,0),.49)
    a.animate(0,t=>{
      const ang=t*2*pi
      swimmer.position.set(2.18+d*1.58*Math.sin(ang),.21+d*1.07*Math.cos(ang),d*.45)
      swimmer.rotation.z=-ang+(d>0?0:pi)
    })
  }
}
export function between(a:Stage){
  for(const x of [.93,3.44])pad(a,x,.4)
  a.move(a.size(fish(a,2.18,-1.13),.47),0,[2.18,.41,.61])
}
function belongs(a:Stage){
  a.actor(3.24,.22,green,0,'我')
  a.box(.99,-.55,0,1.53,.22,1.12,wood,0,'桌面')
  a.move(a.drum(1,.06,.12,.093,1.04,gold,0,'我的铅笔'),0,[2.66,.15,.57],.47)
}
export function house(a:Stage){
  a.box(2.22,.12,-.53,3.18,2.3,1.11,cream,0,'房屋')
  const roof=a.solid(new a.T.ConeGeometry(2.63,1.23,4),red,[2.22,1.78,-.42],0,'屋顶')
  roof.rotation.y=pi/4
  a.box(2.22,-.22,.11,1.23,1.52,.09,wood,0,'门')
  for(const x of [1.09,3.37])a.box(x,.51,.09,.63,.68,.08,blue,0,'窗户')
}
export function home(a:Stage){
  house(a)
  for(const k of [-1,0,1])a.move(a.actor(2.2+k*1.69,-.9,[blue,gold,red][k+1],0,'家人',k ? .64 : .4),0,[2.2+.74*k,-.43,.87])
}
export function chick(a:Stage){
  a.move(a.size(bird(a,1.06,.12,gold,true),.78),0,[3.44,.12,0])
  for(const i of range(3)){
    const foot=a.group(.81+.81*i,-.81,0,0,'鸡爪印')
    for(const d of [-1,0,1])foot.add(a.rod([0,0,0],[.35,.21*d,0],.036,cream))
    a.animate(0,t=>foot.visible=t*3>=i+.4)
  }
}
export function bamboo(a:Stage){
  for(const i of range(5)){
    const piece=a.drum(1.64,-1.19+i*.7,0,.18,.66,green,0,'一节竹子')
    a.animate(0,t=>piece.visible=t*5>=i)
    if(i>0){
      const leaf=a.ball(2.39,-.87+i*.7,0,.2,green,0,'竹叶')
      leaf.rotation.z=.36
      a.animate(0,t=>{leaf.visible=t*5>=i;leaf.scale.set(3.73,.74,.43)})
    }
  }
}
function crescent(a:Stage){
  const shape=new a.T.Shape()
  shape.moveTo(-1.68,.74).bezierCurveTo(-.81,-2.13,.81,-2.13,1.68,.74).bezierCurveTo(.74,-.71,-.74,-.71,-1.68,.74)
  const moon=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:false}),gold,[2.17,.67,0],0,'月牙')
  a.animate(0,t=>moon.rotation.z=.48*Math.sin(2*pi*t))
}
function fishCount(a:Stage){
  for(const i of range(3)){
    const swimmer=a.size(fish(a,.98,1.41-1.16*i),.74)
    a.animate(0,t=>swimmer.position.x=.98+Math.min(1,Math.max(0,t*3-i))*2.18)
  }
}
function prints(a:Stage){
  for(const i of range(3)){
    const foot=a.group(.76+i*1.26,i===1 ? .75 : -.21,0,0,'脚印 '+(i+1))
    foot.add(a.ball(-.29,0,0,.22,sky),a.ball(.12,0,0,.34,sky))
    for(const j of range(4))foot.add(a.ball(.52,.14*(j-1.5),0,.073,sky))
    a.animate(0,t=>foot.visible=3*t>=i)
  }
}
export function vanish(a:Stage){
  a.drum(2.16,-.24,0,1.29,.21,cream,0,'空盘子')
  const fruit=a.fruit(2.16,.19)
  a.move(fruit,0,[3.89,1.82,0])
  a.animate(0,t=>fruit.visible=t<.99)
}
function join(a:Stage){
  for(const x of [.61,1.59,2.57])a.actor(x,.54,blue,0,'队员',.73)
  a.move(a.actor(1.32,-1.12,gold,0,'新队员',.73),0,[3.55,.54,.17])
}
export function more(before:number,added:number):LessonScene{
  return a=>{
    for(const i of range(before+added)){
      const x=2.18+(i-(before+added-1)/2)*.86
      const apple=a.size(a.fruit(x,i<before ? .12 : 1.85),.82)
      if(i>=before)a.move(apple,0,[x,.12,.45])
    }
  }
}
export function talk(sing:boolean):LessonScene{
  return a=>{
    a.actor(1.18,.24,red,0,sing?'唱歌':'说话',1.23)
    if(!sing)a.actor(3.54,.24,sky,0,'听话',1.23)
    for(const i of range(3)){
      const note=a.group(1.77,.86,0,0,sing?'音符':'声音')
      if(sing)note.add(a.ball(0,0,0,.136,gold),a.drum(.115,.26,0,.03,.56,gold))
      else note.add(a.solid(new a.T.TorusGeometry(.41,.04,9,33,1.94),gold,[0,0,0],0)).children[0].rotation.z=-.97
      a.animate(0,t=>{
        const u=(t+i/3)%1
        note.position.set(1.77+u*(sing?2.12:1.03),.86+(sing ? .84*u : 0),.45)
      })
    }
  }
}
function identify(a:Stage){
  a.size(a.fruit(1.29,.18),1.58)
  a.ball(3.26,.18,0,.69,blue,0,'小球')
  a.move(a.ring(3.26,.18,1,.88,gold,0,'这是苹果'),0,[1.29,.18,1],.63)
}
export function spring(a:Stage){
  woods(1)(a)
  for(const [x,y] of [[1.53,.62],[2.3,1.5],[2.93,.59]]){
    const bloom=a.group(x,y,.92,0,'春花')
    for(const i of range(5))bloom.add(a.ball(.21*Math.cos(i*2*pi/5),.21*Math.sin(i*2*pi/5),0,.15,red))
    bloom.add(a.ball(0,0,.05,.14,gold))
    a.animate(0,t=>bloom.scale.setScalar(Math.max(0,2*t-1)))
  }
}
function frog(a:Stage){
  pad(a,3.25,-.89)
  const f=a.group(.98,-.27,0,0,'青蛙')
  f.add(a.ball(0,0,0,.54,green),a.ball(.26,.47,0,.48,green))
  for(const d of [-1,1])f.add(a.ball(-.36,-.21,.4*d,.31,green),a.ball(.38,.82,d*.26,.2,cream),a.ball(.49,.86,d*.37,.102,navy))
  a.move(f,0,[3.17,-.23,.17],1.58)
}
function summer(a:Stage){
  a.ball(3.38,1.51,0,.55,gold,0,'太阳')
  a.actor(1.44,.33,red,0,'小朋友')
  const fan=a.group(2.09,-.14,.36,0,'扇子')
  fan.add(a.drum(0,.31,0,.053,.73,wood),a.drum(0,1.09,0,.51,.11,sky))
  fan.children[1].rotation.x=pi/2
  a.animate(0,t=>fan.rotation.z=-.47+.48*Math.sin(6*pi*t))
}
function watching(a:Stage){
  const child=a.actor(.94,.16,green,0,'看着球')
  a.move(a.ball(1.97,-.67,.49,.38,red,0,'球'),0,[3.96,.21,.49],1.79)
  a.animate(0,t=>child.rotation.y=.54+.8*t)
}
function peel(a:Stage){
  a.ball(2.16,.24,0,.87,0xff982f,0,'果肉')
  for(const i of range(6)){
    const angle=i*pi/3
    const peel=a.solid(new a.T.SphereGeometry(.98,12,16,angle,pi/3),gold,[2.16,.24,0],0,'果皮')
    a.animate(0,t=>peel.position.set(2.16-.88*t*Math.cos(angle+pi/6),.24-.97*t,.88*t*Math.sin(angle+pi/6)))
  }
}
function gently(a:Stage){
  const leaf=a.ball(0,0,0,.52,green,0,'轻轻飘落')
  a.animate(0,t=>{leaf.position.set(2.15+1.21*Math.sin(t*2*pi),1.83-3.12*t,0);leaf.scale.set(1,.44,.2);leaf.rotation.z=.47*Math.cos(2*pi*t)})
}
function signal(a:Stage){
  a.box(3.47,1.15,0,.85,1.65,.26,navy,0,'信号灯')
  const stop=a.ball(3.47,1.53,.18,.31,red,0,'红灯')
  const go=a.ball(3.47,.83,.18,.31,green,0,'绿灯')
  const car=a.size(a.cart(1.04,-.64),.77)
  a.animate(0,t=>{stop.visible=t<.44;go.visible=!stop.visible;car.position.x=1.04+2.27*Math.max(0,(t-.44)/.56)})
}

function children(which:number):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const x=1.19+i*1.92
      a.actor(x,.19,i?sky:green,0,i?'女孩':'男孩',.93)
      a.label(i?'女孩':'男孩',[x,-1.36],2,.43)
      if(i===which){
        const flag=a.group(x+.48,.1,.29,0,'小旗')
        flag.add(a.drum(0,.55,0,.039,1.5,cream),a.box(.32,1.09,0,.63,.43,.061,red))
        a.animate(0,t=>flag.rotation.z=(t-1)*1.23)
      }
    }
  }
}
function flip(back:boolean):LessonScene{
  return a=>{
    const card=a.group(2.15,.21,0,0,'正面与反面')
    card.add(a.box(0,0,0,2.76,3.04,.16,navy),a.drum(0,0,.13,.61,.083,gold))
    card.children[1].rotation.x=pi/2
    for(const i of range(8)){
      const t=i*pi/4
      card.add(a.rod([.77*Math.cos(t),.77*Math.sin(t),.17],[1.01*Math.cos(t),1.01*Math.sin(t),.17],.056,gold))
    }
    const moon=new a.T.Shape()
    moon.moveTo(.45,1).bezierCurveTo(-1.5,.7,-1.5,-.7,.45,-1).bezierCurveTo(-.46,-.52,-.46,.52,.45,1)
    card.add(a.solid(new a.T.ExtrudeGeometry(moon,{depth:.18,bevelEnabled:false}),cream,[0,0,-.32],0))
    a.animate(0,t=>card.rotation.y=(back?t:1-t)*pi)
  }
}
function race(first:boolean):LessonScene{
  return a=>{
    a.box(3.62,.21,-.42,.093,3.55,.11,cream,0,'终点')
    for(const i of [0,1]){
      const car=a.size(a.cart(.84,1.04-i*1.65,i?blue:red),.62)
      a.animate(0,t=>car.position.x=.84+2.82*Math.min(1,t/(i?1:.58)))
    }
    a.ring(3.62,first?1.03:-.61,.78,.81,gold,1,first?'先到':'后到')
  }
}
export function inside(enter:boolean):LessonScene{
  return a=>{
    a.ring(1.59,.24,0,1.21,gold,0,'圆圈')
    const ball=a.ball(0,.24,.47,.37,blue,0,'小球')
    a.animate(0,t=>ball.position.x=1.59+2.38*(enter?1-t:t))
  }
}
export function pair(a:Stage){
  a.rod([.39,-.41,0],[4.06,-.41,0],.079,wood,0,'树枝')
  a.size(bird(a,1.12,-.06,blue),.72)
  a.move(a.size(bird(a,3.44,1.56,red),.72),0,[3.03,-.06,0])
}
export function rain(colorful:boolean):LessonScene{
  return a=>{
    const cloud=a.group(2.23,1.62,0,0,'雨云')
    for(const i of [-1,0,1])cloud.add(a.ball(i*.72,i ? .03 : .32,0,.57,cream))
    for(const i of range(14)){
      const drop=a.ball(.81+i%7*.47,0,0,.111,colorful?[red,sky,gold][i%3]:sky,0,'雨点')
      a.animate(0,t=>{
        drop.scale.y=1.46
        drop.position.y=1.23-2.75*((t+i/14)%1)
      })
    }
  }
}
export function wind(a:Stage){
  a.drum(2.19,-.49,0,.073,2.18,wood,0,'支架')
  const wheel=a.group(2.19,.79,.23,0,'风车')
  for(const i of range(4)){
    const t=i*pi/2
    const blade=a.box(.72*Math.sin(t),.72*Math.cos(t),0,.58,1.18,.084,[red,sky,gold,green][i])
    blade.rotation.set(.14,.21,-t+.35)
    wheel.add(blade)
  }
  wheel.add(a.ball(0,0,.21,.21,cream))
  a.animate(0,t=>wheel.rotation.z=2*pi*t*t)
}
function bug(a:Stage){
  const leaf=a.ball(2.22,-.47,0,1.2,green,0,'叶片')
  leaf.userData.scale.set(1.62,.32,.91)
  const bug=a.group(.88,.19,.15,0,'小虫')
  bug.add(a.ball(0,0,0,.41,red),a.ball(.39,-.04,0,.2,navy))
  for(const d of [-1,1])for(const i of [-1,0,1])bug.add(a.ball(i*.21,i ? .14 : .25,.31*d,.069,navy),a.rod([i*.17,0,d*.31],[i*.27,-.31,d*.43],.041,navy))
  a.move(bug,0,[3.46,.15,.11],.19)
}
function clearWater(a:Stage){
  for(const i of range(6))a.ball(.97+.49*i,-.72+.1*Math.sin(4*i),-.4,.23,i%2?wood:cream,0,'水底石子')
  const glass=a.solid(new a.T.CylinderGeometry(1.71,1.56,2.35,36,1,true),sky,[2.19,.16,0],0,'清水')
  const mesh=glass as import('three').Mesh<import('three').CylinderGeometry,import('three').MeshStandardMaterial>
  mesh.material.transparent=true
  a.animate(0,u=>mesh.material.opacity=.69-.57*u)
  a.ring(2.19,1.36,0,1.69,sky,0,'水面').rotation.x=pi/2
}
export function peach(a:Stage){
  a.rod([.51,1.67,0],[3.92,1.06,0],.091,wood,0,'桃枝')
  const fruit=a.group(2.12,1.29,0,0,'桃子')
  for(const d of [-1,1])fruit.add(a.ball(.33*d,-.86,0,.74,0xff96a2))
  fruit.add(a.drum(0,-.14,0,.061,.49,wood))
  const leaf=a.ball(.54,-.03,0,.23,green)
  leaf.scale.x=2;leaf.rotation.z=.45
  fruit.add(leaf)
  a.animate(0,t=>fruit.scale.setScalar(.29+t*.86))
}
function push(a:Stage){
  const crate=a.box(1.86,.07,0,1.26,1.31,1.26,wood,0,'箱子')
  const kid=a.actor(.66,.17,blue,0,'推箱子',.75)
  a.animate(0,t=>{kid.position.x=.66+1.78*t;crate.position.x=1.86+1.78*t;kid.rotation.z=-.24*Math.sin(pi*t)})
}
function point(a:Stage){
  const cone=a.solid(new a.T.ConeGeometry(1.34,3.15,16),sky,[2.16,.24,0],0,'上小下大')
  const r=a.ring(2.16,-1.25,0,1.31,gold,0,'越往上越细')
  r.rotation.x=pi/2
  a.animate(0,t=>{r.position.y=-1.25+2.92*t;r.scale.setScalar(1-.91*t);cone.rotation.y=t*pi})
}
export function dust(a:Stage){
  a.box(2.22,-.91,0,3.87,.21,1.36,wood,0,'桌面')
  for(const i of range(27)){
    const mote=a.ball(0,0,0,.047+i%3*.018,cream,0,'灰尘')
    a.animate(0,t=>mote.position.set(.59+i*.12+.16*Math.sin(i+t*5),-.74+(1-t)*(1.33+1.37*Math.abs(Math.sin(i))),.52*Math.cos(i)))
  }
}
export function crowd(a:Stage){
  a.actor(2.21,.78,gold,0,'一个人',.98)
  for(const d of [-1,1])a.move(a.actor(2.21+d*1.71,-.61,sky,0,'同伴',.73),0,[2.21+d*.78,-.61,.39])
}
export function shoes(a:Stage){
  for(const d of [-1,1]){
    const shoe=a.group(2.16+d*1.61,.18,0,0,d<0?'左鞋':'右鞋')
    shoe.add(a.box(0,0,0,1,1.48,.62,red),a.ball(0,-.69,0,.52,red),a.ball(0,.52,.28,.38,navy))
    for(const y of [-.12,-.34,-.56])shoe.add(a.box(0,y,.46,.67,.062,.08,cream))
    a.move(shoe,0,[2.16+d*.68,.18,.11],.46)
  }
}
function unequal(a:Stage){
  a.ball(1.17,.24,0,.48,green,0,'小球')
  const bigger=a.ball(3.12,.24,0,.48,green,0,'大球')
  a.animate(0,t=>bigger.scale.setScalar(1+1.22*t))
}
export function heart(a:Stage){
  const s=new a.T.Shape()
  s.moveTo(0,-1.33).bezierCurveTo(-3.18,1.07,-.77,2.14,0,1.06).bezierCurveTo(.77,2.14,3.18,1.07,0,-1.33)
  const item=a.solid(new a.T.ExtrudeGeometry(s,{depth:.38,bevelSegments:3,bevelSize:.081,bevelThickness:.089}),red,[2.21,.26,0],0,'爱心')
  a.animate(0,t=>{item.rotation.y=(1-t)*pi;item.scale.setScalar(.75+.19*t)})
}
export function coins(a:Stage){
  for(const i of range(5)){
    const coin=a.drum(2.17,0,0,1.04,.26,gold,0,'金色圆片')
    a.animate(0,t=>{coin.visible=5*t>=i;coin.position.y=1.92-Math.min(1,Math.max(0,t*5-i))*(2.92-i*.26)})
  }
}
function backpack(a:Stage){
  a.rounded(2.44,2.41,.37,.71,blue,2.13,-.27,0)
  a.rounded(1.95,.98,.21,.21,sky,2.13,-.81,.82)
  for(const d of [-1,1])a.ring(2.13+d*1.08,.28,.1,.66,gold,0,'背带')
  for(const i of [0,1]){
    const book=a.book(1.56+i*1.04,1.68,.29,i?gold:red,0,'书本')
    book.rotation.x=pi/2
    a.animate(0,t=>{const u=Math.max(0,t*2-i);book.position.y=1.68-1.41*u;book.visible=u<.82})
  }
}
export function ruler(a:Stage){
  a.box(2.18,-.36,0,4,.88,.18,gold,0,'直尺')
  for(const i of range(31)){
    const x=.38+i*.12
    a.box(x,-.056,.12,.019,i%5 ? .19 : .33,.038,navy)
    if(i%5===0)a.label(String(i/5),[x,-.51,.16],0,.28,'#142e38')
  }
  const pen=a.drum(0,0,0,.141,3,red,0,'铅笔')
  pen.rotation.z=pi/2
  a.move(pen,0,[1.88,.36,.15])
}
export function pencil(a:Stage){
  const pen=a.group(2.16,.14,0,0,'铅笔')
  pen.add(a.drum(0,0,0,.26,2.76,gold),a.solid(new a.T.ConeGeometry(.26,.74,8),cream,[0,1.75,0],0),
    a.solid(new a.T.ConeGeometry(.093,.26,8),navy,[0,1.98,0],0),a.drum(0,-1.52,0,.26,.31,red))
  a.animate(0,t=>pen.rotation.z=1.07*Math.cos(pi*t))
}
function scissors(a:Stage){
  for(const d of [-1,1]){
    const half=a.group(2.11,.19,0,0,'剪刀')
    const arc=a.solid(new a.T.TorusGeometry(.43,.089,8,38),d===1?red:gold,[0,-1.14,0],0)
    half.add(arc,a.box(0,.39,0,.19,2.21,.1,cream),a.ball(0,1.49,0,.093,cream))
    a.animate(0,t=>half.rotation.z=d*(.61-.16*t))
  }
  a.ball(2.11,.19,.16,.17,navy,0,'圆点')
}
function treasure(a:Stage){
  a.box(2.17,-.86,0,2.63,.83,1.27,wood,0,'盒子')
  const lid=a.group(2.17,-.41,-.62,0,'盒盖')
  lid.add(a.box(0,0,.68,2.72,.27,1.34,wood))
  a.animate(0,t=>lid.rotation.x=-1.68*t)
  const stone=a.ring(2.17,-.77,0,.49,green,0,'玉',.23)
  a.animate(0,t=>{stone.visible=t>.33;stone.position.y=-.74+2.71*Math.max(0,t-.33)})
}
function shell(a:Stage){
  for(const d of [-1,1]){
    const half=a.group(2.15,-.23,0,0,'贝壳')
    for(const i of range(9)){
      const t=(i-4)*.27
      const ridge=a.ball(Math.sin(t),Math.cos(t),0,.35,i%2?0xffc4a4:cream)
      ridge.scale.set(.77,2.93,.69)
      ridge.rotation.z=-t
      half.add(ridge)
    }
    a.animate(0,t=>half.rotation.x=d*(1.47-1.01*t))
  }
}
function fewer(a:Stage){
  a.fruit(1.55,.19)
  a.move(a.fruit(2.76,.19),0,[3.85,1.73,.38])
  a.drum(2.17,-.29,0,1.31,.18,cream,0,'盘子')
}
function national(lift:boolean):LessonScene{
  return a=>flag(a,0,lift?0:1,2.42)
}
function middle(a:Stage){
  for(const i of range(3))a.ball(.83+i*1.36,.19,0,.56,[red,gold,blue][i],0,['左','中','右'][i])
  a.move(a.ring(.83,.19,.65,.71,cream,0,'中间'),0,[2.19,.19,.65],.6)
}
export function bell(a:Stage){
  const bell=a.group(2.17,1.28,0,0,'铃铛')
  bell.add(a.solid(new a.T.CylinderGeometry(.29,.76,1.23,28),gold,[0,-.57,0],0),a.ball(0,-1.29,0,.18,red))
  a.animate(0,t=>bell.rotation.z=.43*Math.sin(6*pi*t))
  for(const i of [0,1]){
    const r=a.ring(2.17,.31,-.28,1,sky,0,'声音传播')
    a.animate(0,t=>r.scale.setScalar(.43+1.39*((t+i*.5)%1)))
  }
}
function mountainsView(a:Stage){
  mountains(a)
  for(const i of [-1,0,1])a.ball(2.94+.43*i,1.84+i*.09,.27,.34,cream,0,'云')
}
export function teacher(point:boolean):LessonScene{
  return a=>{
    a.box(2.28,.95,-.48,3.39,1.93,.23,0x25665a,0,'黑板')
    a.ring(2.82,1.08,0,.58,gold,0,'圆')
    a.move(a.actor(.71,.11,blue,0,'老师',1.14),0,[1.22,.11,.21])
    if(point)a.rod([1.61,.03,.51],[2.56,.87,.16],.039,cream,0,'指向圆')
    else for(const x of [2.48,3.59])a.actor(x,-.91,red,0,'学生',.59).rotation.y=pi
  }
}
function factory(ready:boolean):LessonScene{
  return a=>{
    for(const d of [-1,1]){
      const pillar=a.box(2.22+1.46*d,0,0,.27,2.71,.41,wood,0,'立柱')
      if(!ready)a.animate(0,t=>{pillar.scale.y=t;pillar.position.y=-1.13+1.35*t})
    }
    const beam=a.box(2.22,1.66,0,3.71,.28,.48,cream,0,'横梁')
    if(ready){
      a.box(2.2,-.74,0,3.03,.25,.87,navy,0,'传送带')
      a.move(a.box(.97,-.26,.52,.69,.71,.61,gold,0,'箱子'),0,[3.39,-.26,.52])
    }else a.animate(0,t=>beam.visible=t>.84)
  }
}
function clinic(a:Stage){
  a.box(2.21,.24,-.29,3.09,2.88,.64,cream,0,'医院')
  a.box(2.21,-.57,.1,1.11,1.27,.21,sky,0,'门')
  const mark=a.group(2.22,.88,.14,0,'标志')
  mark.add(a.box(0,0,0,.36,1.19,.1,green),a.box(0,0,0,1.19,.36,.12,green))
  a.animate(0,t=>mark.scale.setScalar(t))
}
function yard(a:Stage){
  house(a)
  for(const i of range(8)){
    const fence=a.box(.61+i*.46,-1.13,1,.32,1.01,.15,wood,0,'院子')
    a.animate(0,t=>fence.visible=8*t>=i)
  }
}
function guard(a:Stage){
  for(const x of [1.16,3.55])a.box(x,.16,-.37,.47,3.21,.52,cream,0,'校门')
  a.box(2.34,1.67,-.37,3.2,.41,.62,wood)
  a.move(a.actor(2.16,-.16,blue,0,'值班员',.94),0,[1.17,-.16,.49])
}
