import type { Entry } from './books.ts'
import { blend } from './blend.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import * as pin from './recognitionPinyin.ts'
import * as first from './recognitionOne.ts'
import * as tales from './recognitionTales.ts'
import * as autumn from './recognitionAutumn.ts'
import * as sounds from './pinyinTable.ts'

import { burst,exercise,expression } from './blend2.ts'
import { lamp,race,tea,team } from './blend3.ts'

type Stage=Parameters<LessonScene>[0]

export const blend4:[string,Entry[]][]=[['第4单元',[
  blend('gāi','该起床','太阳升起来，钟上的针指向七点。该起床了。','该，该起床。读完声母直接接上复韵母。',pin.daytime(7)),
  blend('guāi','乖巧','小狗乖乖地站着，摇起了尾巴。','乖，乖巧。比较该和乖，乖多了一下圆唇的动作。',tales.dogScene),
  blend('tái','抬高','小桌板原来有点低，把它抬高一点。','抬，抬高。声音和桌板一起往上走。',lift),
  blend('kāi','开门','两扇门向两边分开，路通了。','开，开门。声音平，开头有一股气送出来。',autumn.gate(true)),
  blend('cāi','猜猜','先遮住水果，再移开盖子。猜一猜，里面是什么？','猜，猜猜看。起音时舌尖要平。',guess),
  blend('huài','坏了','车轮脱落，小车歪向一边。哪里坏了？','坏，坏了。介音轻轻带过，声调要落下来。',broken),
  blend('kuài','快车','两辆车同时开动，先到达的是哪一辆？','快，快车。再说开，快多了一个介音。',race),
  blend('lèi','泪水','一小滴水从眼睛旁边滑下来，这就是泪。','泪，泪水。听听劳累的累，是不是同一个音？',tear),
  blend('bēi','水杯','找一找，水杯的把手在哪一边？','杯，水杯。杯的开头双唇轻轻打开，气流弱。',tea),
  blend('péi','陪伴','一只小鸟飞来，陪着另一只小鸟。','陪，陪伴。陪和杯的开头送气强弱不同。',autumn.pair),
  blend('fēi','飞翔','小鸟扇起翅膀，从低处飞向空中。','飞，飞翔。读飞时先让气流擦过下唇。',autumn.flight),
  blend('gěi','送给','红衣服的小朋友把苹果送给同桌，谁接到了？','给，送给。读给，声音先降再升。',give),
  blend('wéi','围起来','栅栏一段一段地围住了中间的小树。','围，围住。注意围字后半段的口形。',fence),
  blend('hēi','黑色','小球滚过来，看清它的颜色，是黑色。','黑，黑色。先平稳发声，再快速落下。',pin.colors(0x151c2b)),
  blend('tuǐ','小腿','抬起脚，看一看膝盖和脚之间的这段小腿。','腿，小腿。复韵母里后一个字母上标第三声，原来的点去掉。',leg),
  blend('huì','开会','同学们围到一起开会，商量周末的活动。','会，开会。读会时口形由圆变扁。',team),
  blend('duī','堆积木','积木一块一块往上放，越堆越高。','堆，堆积木。第一个字的声调读平。',pile),
  blend('chuī','吹风','风吹过来，彩色的风车开始转动。','吹，吹风。两个字的声音都高而平稳。',autumn.wind),
  blend('zuǐ','嘴巴','金圈指向脸上的哪个部位？张开嘴，跟着读。','嘴，嘴巴。嘴的开头是平舌音。',first.face('口')),
  blend('suì','碎片','看看原来完整的气球，破了以后变成了碎片。','碎，碎片。试着把两个向下落的音连起来。',burst),
  blend('ruì','锐角','两根小棒张开，夹角比直角小，这样的角叫锐角。','锐，锐角。把锐的舌尖翘起来。',acute),
  blend('tiào','跳过','看看小兔子怎样从木块这一边跳到另一边。','跳，跳过。声音往下落，介音快速带过。',tales.jump),
  blend('niǎo','小鸟','小鸟从低处飞起来，看看翅膀怎样动。','鸟，小鸟。鼻音起头，注意中间的介音。',autumn.flight),
  blend('shǎo','少了','盘子上原来有一个苹果，现在少了一个。','少，少了。再单独读少，听清声音的转折。',autumn.vanish),
  blend('yào','重要','把重要的那一页夹上书签，下次就能很快找到。','要，重要。这里的要读第四声。',bookmark),
  blend('rào','绕圈','金球沿着圆形跑道绕了一圈，最后回到起点。','绕，绕圈。读绕时从高处往下落。',orbit(false)),
  blend('zǎo','早晨','太阳刚刚露出山头，新的一天开始了。','早，早晨。试着说一句，老师早。',first.sunrise),
  blend('kǒu','一口','看看张开的嘴，口是我们吃东西、说话的地方。','口，开口。开头送一股气，最后把嘴唇拢圆。',first.face('口')),
  blend('ròu','果肉','西瓜分开，绿皮里面红红的部分就是果肉。','肉，果肉。开头翘舌，末尾迅速降下来。',pin.melon),
  blend('tóu','头部','在身体最上面找一找，亮圈圈住的是头。','头，抬头。头的声调跟着小球向上。',head),
  blend('lóu','高楼','一层一层往上盖，楼越盖越高。','楼，高楼。读楼，舌头两侧出气。',tower),
  blend('yóu','游泳','小鱼摆着尾巴，从一边游到另一边。','游，游泳。把游的声调读得向上扬。',pin.fishScene),
  blend('zǒu','走路','观察小朋友的两条腿，怎样交替向前走？','走，走路。走要平舌，声音先降后升。',pin.walk),
  blend('shōu','收书','把桌上的两本书收进书包。','收，收书。收和书都是翘舌音，韵母不同。',pack),
  blend('jiù','舅舅','妈妈和她的兄弟站在一起。你应该怎样称呼妈妈的兄弟？','舅，舅舅。第一个读第四声，后一个轻轻带过。',uncle),
  blend('qiú','皮球','圆圆的皮球碰到地面，又弹了起来。','球，皮球。读球时嘴形从扁变圆，声音往上扬。',bounce),
  blend('diū','丢球','小朋友把球丢出去，球在空中划出一条弧线。','丢，丢球。读丢时声音平稳，别跟着弧线拐弯。',toss),
  blend('liù','六颗','跟着滑动的珠子数一数，正好有六颗。','六，六颗。和流、柳比一比，六的声音向下落。',pin.beads(6)),
  blend('niú','小牛','草地上走来一头小牛，注意它头上的角。','牛，小牛。第二声标在复韵母最后一个字母上。',tales.cattle(false)),
  blend('xiū','休息','走累了，到树下坐一会儿，休息一下。','休，休息。说休的时候，从扁口慢慢收到圆口。',rest),
  blend('piě','撇画','从右上方起笔，向左下方写出一撇。','撇，一撇。读撇时先送气，声音再拐弯。',slant),
  blend('dié','蝴蝶','两对翅膀一起扇动，蝴蝶落到了花旁。','蝶，蝴蝶。末尾开口比开头稍大。',butterfly),
  blend('bié','告别','两位同学挥挥手，分别向两边走开了。','别，告别。读别时两片嘴唇轻轻打开。',part),
  blend('xié','鞋子','一只左鞋和一只右鞋，合起来是一双鞋。','鞋，鞋子。读鞋时，声音慢慢向上扬。',autumn.shoes),
  blend('qiē','切开','从中间分开一个西瓜，可以说把西瓜切开。','切，切开。开头有气送出，末尾声音平稳。',pin.melon),
  blend('jiě','姐姐','姐妹俩站在一起，金圈圈出的是姐姐。','姐，姐姐。单独读姐是第三声，连读时后一个字轻一些。',tales.sisters(true)),
  blend('lüè','省略','看鱼的韵母和居的声母组合时，哪两个点省略了？','略，省略。写略的拼音时却要保留两点，别弄混了。',omit),
  blend('nüè','肆虐','大风吹得小树来回摇晃，可以说狂风肆虐。','虐，肆虐。这个音节的韵母上要保留两点。',storm),
  blend('jué','发觉','仔细看草丛，发觉藏着一只小动物了吗？','觉，发觉。这个音节里省写两点，读时先圆唇。',discover),
  blend('quē','缺口','一个圆环少了一小段，找一找缺口在哪里。','缺，缺口。虽然没有写出两点，韵母还是从圆唇开始读。',gap),
  blend('xué','学校','小朋友向前走，快到学校大门了。','学，学校。读学要把声音向上扬。',pin.school(false)),
  blend('guān','关门','把两扇门慢慢合到一起，这个动作叫关。','关，关门。介音一带而过，最后舌尖抵住上齿龈。',autumn.gate(false)),
  blend('kuān','宽度','看两条岸线之间的距离，河面越来越宽。','宽，宽度。开头送气，最后轻轻收住前鼻音。',widen),
  blend('huān','欢笑','嘴角翘了起来，露出了欢快的笑容。','欢，欢笑。欢和宽的声母一样吗？',expression(true)),
  blend('juān','捐赠','把书放进捐书箱，送给需要的同学。','捐，捐书。中间的介音要圆唇，写时省去两点。',donate),
  blend('quān','圆圈','笔尖走了一圈，又回到了起点。','圈，圆圈。先送气，带过介音，最后收前鼻音。',pin.drawing),
  blend('xuān','宣布','老师站在黑板前，向同学们宣布一个消息。','宣，宣布。读宣时保持平稳，最后抵住上齿龈。',autumn.teacher(false)),
  blend('yuán','一元','一枚硬币掉进了存钱罐，面值是一元。','元，一元。整个认读，别忘了把声音向上扬。',tales.money),
  blend('yīn','声音','鼓槌落在鼓面上。扩散的圆圈表示声音向外传。','音，声音。声的末尾是后鼻音，音的末尾是前鼻音。',tales.soundWave),
  blend('yùn','运动','小朋友正在做运动，跟着动动肩膀。','运，运动。运要整体读，读到最后舌尖抵住上齿龈。',exercise),
  blend('quán','全部','原来只看到几颗球，现在能看到全部了。','全，全部。和圆圈的圈相比，哪个声音往上走？',reveal),
  blend('wān','弯曲','两头高，中间低，直直的一排珠子变弯了。','弯，弯曲。看到弧线，声音仍要保持平稳。',tales.bend),
  blend('yǎn','眼睛','眼睛跟着小球左右移动，找到小球了吗？','眼，眼睛。读眼时，舌尖在最后轻轻收住。',first.face('目')),
  blend('nán','南方','这张图上面是北。小箭头转到下面，指的是南。','南，南方。开头是鼻音，最后也是鼻音。',autumn.compass(2)),
  blend('zhàn','站立','小朋友从椅子上起身，站得直直的。','站，站立。读站先翘舌，收尾再落到前鼻音。',first.posture(true)),
  blend('duǎn','长短','两根绳子左边对齐，哪一根比较短？','短，长短。读短时快速带过中间的介音。',length),
  blend('rǎn','染色','白布放进蓝色的水里，再提起来，颜色变了。','染，染色。舌尖先翘起来，再回到上齿龈。',dye),
  blend('jiān','中间','两片荷叶一左一右，小鱼游到它们中间。','间，中间。先展唇，经过介音，最后收前鼻音。',autumn.between),
  blend('nèn','嫩芽','请看刚从土里钻出来的嫩芽，叶子小小的。','嫩，嫩芽。开头和结尾都要用到鼻音。',pin.soil),
  blend('chén','灰尘','许多细小的灰尘从空中落到桌面。','尘，灰尘。开头翘起舌尖，送出一股气。',autumn.dust),
  blend('kěn','啃苹果','苹果边上缺了一小块，好像被谁啃了一口。','啃，啃苹果。试着把啃单独读一遍。',bite),
  blend('zhēn','指针','看钟面上转动的两根指针，哪一根长？','针，指针。开头翘舌，末尾是前鼻音。',a=>pin.clock(a,4)),
  blend('rén','人群','一个人走来，又来了几个人，聚成了人群。','人，人群。读人时把声音向上扬。',autumn.crowd),
  blend('wèn','提问','老师请同学回答问题。想一想，你想问些什么？','问，提问。读问时从高处落下。',question),
  blend('mín','居民','几户人家住在这里，他们都是这里的居民。','民，居民。注意民收尾时舌尖的位置。',village),
  blend('pīn','拼图','分开的几块图形碰到一起，拼成一个正方形。','拼，拼图。拼一拼，舌尖在最后轻轻收住。',puzzle),
  blend('nín','您好','见到长辈，主动鞠躬问好，您好！','您，您好。比一比，你和您，哪个字有前鼻音收尾？',greet),
  blend('jìn','进去','球从圆圈的外面进入里面，读进去。','进，进去。听听进和近，两个字同音。',autumn.inside(true)),
  blend('xīn','爱心','红色图形转过来，看出它是爱心了吗？','心，爱心。心和新年的新，读音一样。',autumn.heart),
  blend('qīn','亲人','看家人在门口团聚。想想你最想念哪位亲人。','亲，亲人。亲和人的结尾都有前鼻音。',autumn.home),
  blend('chūn','春天','树枝上开出小花，春天到了。','春，春天。读春先翘起舌尖，最后收前鼻音。',autumn.spring),
  blend('rùn','湿润','水滴落到土里，泥土变得湿润了。','润，湿润。读润时声音迅速落下。',wet),
  blend('tūn','吞下','想象小鱼游过来，吞下一小粒鱼食。','吞，吞下。声母送气，韵母用前鼻音收尾。',feed),
  blend('hūn','黄昏','太阳快要落山了，这时候是黄昏。','昏，黄昏。和刚才的吞相比，换了哪个开头？',pin.sunset),
  blend('zhǔn','对准','小圆点向中心移动，正好对准了十字交点。','准，对准。先单独读准，声音拐个弯。',center),
  blend('lún','车轮','轮子转动起来，看看轮子上的辐条怎样转。','轮，车轮。读轮，舌头两侧出气，再用前鼻音收住。',sounds.wheel),
  blend('jūn','军帽','一顶绿色的帽子，前面有一颗红星。','军，军帽。写军时韵母上的两点要省去。',cap),
  blend('qún','一群','几条鱼聚在一起，可以说一群鱼。','群，一群鱼。读群，圆起嘴唇，声音向上扬。',sounds.shoal),
  blend('xún','寻找','金圈从这边移到那边，正在寻找那颗金色的球。','寻，寻找。比一比军、群、寻，开头都不同。',find),
  blend('qiáng','墙壁','一块块砖错开垒起来，变成了一面墙。','墙，墙壁。带过介音，口张大，再抬起舌面后部。',wall),
  blend('bāng','帮忙','一个人推不动箱子，伙伴来了，帮他一起推。','帮，帮忙。两个字都用后鼻音收尾。',help),
  blend('huáng','黄色','滚动的小球是什么颜色？找找身边同样黄的东西。','黄，黄色。读黄时从圆唇转到大口。',pin.colors(gold)),
  blend('chuāng','窗户','两扇窗慢慢向外推开，窗外的小树露出来了。','窗，窗户。开头送气，介音轻快，后鼻音收尾。',windowView),
  blend('fēng','风车','风来了，风车的叶片转得越来越快。','风，风车。风的末尾是后鼻音，注意别读成分。',autumn.wind),
  blend('rēng','扔球','小朋友把球向前扔出去，观察球经过的路线。','扔，扔球。读扔时，声音不要跟着球往下掉。',toss),
  blend('héng','横画','铅笔从左向右写了一横，动手比一比。','横，一横。读横时声音往上扬，笔画却向右走。',pin.writing),
  blend('dēng','开灯','台灯亮了，灯泡周围的光圈变大了。','灯，开灯。读灯要抬起舌面后部收音。',lamp(true)),
  blend('tīng','听铃声','铃铛摆动起来。想一想，听声音用哪个部位？','听，听见。听的开头送气，末尾是后鼻音。',autumn.bell),
  blend('jǐng','水井','小桶从井口慢慢升起来，看看井口的形状。','井，水井。单独读井，先降后升。',well),
  blend('bǐng','圆饼','盘子里有一张圆圆的饼，上面撒着芝麻。','饼，圆饼。读饼时别忘了后鼻音。',cake),
  blend('qīng','青草','地面冒出绿绿的小草，读青草。','青，青草。比较亲人和青草，亲是前鼻音，青是后鼻音。',pin.grass),
  blend('sòng','送礼物','一份扎着丝带的礼物送到了朋友手中。','送，送礼物。读送先平舌，声音往下落。',gift),
  blend('hǒng','哄睡','小床轻轻摇晃，大人正在哄宝宝睡觉。','哄，哄睡。这里的哄读第三声。',cradle),
  blend('zhōng','钟表','看看钟表，长针和短针各指向哪里？','钟，钟表。读钟，舌尖先翘起来，最后用后鼻音收住。',a=>pin.clock(a,8)),
  blend('qióng','无穷','一个点不停地绕圈，可以绕一圈、两圈，还可以一直绕下去。','穷，无穷。中间的介音要轻快，最后用后鼻音收住。',orbit(true)),
]]]

function lift(a:Stage){
  const top=a.box(2.22,-.36,0,3.83,.24,1.22,wood,0,'桌板')
  a.move(top,0,[2.22,1.26])
  for(const d of [-1,1]){
    const leg=a.drum(2.22+d*1.32,-.93,0,.129,1,cream,0,'桌腿')
    a.animate(0,t=>{leg.scale.y=1.02+1.62*t;leg.position.y=-.98+.81*t})
  }
}
function guess(a:Stage){
  a.size(a.fruit(2.21,-.57),1.63)
  a.drum(2.21,-1.09,0,1.39,.16,cream,0,'托盘')
  const cover=a.solid(new a.T.SphereGeometry(1.42,30,16,0,2*pi,0,pi/2),blue,[2.21,-.93,.41],0,'盖子')
  a.move(cover,0,[2.21,.82])
}
function broken(a:Stage){
  const car=a.size(a.cart(2.16,.23),1.38)
  const wheel=car.children.at(-1)!
  a.animate(0,t=>{
    wheel.position.set(.6+.65*t,-.35-.64*t,.36+t)
    car.rotation.z=-.41*t*t
  })
}
function tear(a:Stage){
  first.face('目')(a)
  const drop=a.ball(2.66,.19,1.56,.131,sky,0,'泪水')
  a.move(drop,0,[2.79,-1.41,1.23])
  a.animate(0,t=>drop.scale.y=1.47-.41*t)
}
function exchange(a:Stage){
  a.actor(.98,.13,red,0,'送出')
  a.actor(3.41,.13,sky,0,'收到')
}
function give(a:Stage){
  exchange(a)
  a.move(a.fruit(1.43,-.09),0,[3.08,-.07,.52],.47)
}
function fence(a:Stage){
  a.tree(2.2,-.74,0,1.06)
  for(const i of range(18)){
    const angle=i*pi/9
    const z=1.48*Math.cos(angle)
    const bar=a.box(2.21+1.64*Math.sin(angle),-.71-.31*z,z,.34,1.14,.11,wood,0,'栅栏')
    bar.rotation.y=angle
    a.animate(0,t=>bar.scale.y=Math.min(1,Math.max(0,18*t-i)))
  }
}
function leg(a:Stage){
  a.drum(1.83,.76,0,.24,1.72,blue,0,'大腿')
  const g=a.group(1.83,-.09,0,0,'小腿')
  g.add(a.drum(0,-.71,0,.19,1.42,sky),a.ball(0,0,0,.26,cream),a.box(-.16,-1.51,0,.78,.28,.49,red))
  a.animate(0,t=>g.rotation.z=1.11*t)
}
function pile(a:Stage){
  for(const i of range(4)){
    const block=a.box(2.23,1.94,0,1.17,.76,.87,[gold,red,green,sky][i],0,'积木')
    a.animate(0,t=>{
      const u=Math.min(1,Math.max(0,t*4-i))
      block.visible=u>0
      block.position.y=1.94-(3.13-.76*i)*u*u
    })
  }
}
function acute(a:Stage){
  a.path([[1.17,1.89],[1.17,-.94],[4.06,-.94]],cream,0,.049,'直角')
  a.path([[1.17,-.46],[1.65,-.46],[1.65,-.94]],cream,0,.036)
  const arm=a.group(1.17,-.94,.16,0,'锐角')
  arm.add(a.box(1.32,0,0,2.64,.13,.13,gold))
  a.animate(0,t=>arm.rotation.z=.31*pi*t)
}
function bookmark(a:Stage){
  pin.openBook(false)(a)
  a.move(a.box(3.49,1.91,.37,.22,1.42,.061,red,0,'书签'),0,[3.49,1.02,.37])
}
function orbit(repeat:boolean):LessonScene{
  return a=>{
    a.ring(2.22,.23,0,1.48,sky,0,'跑道')
    a.box(3.71,.23,0,.52,.12,.11,cream,0,'起点')
    const ball=a.ball(3.71,.24,.29,.24,gold,0,'绕圈')
    a.animate(0,t=>{const v=t*pi*(repeat?6:2);ball.position.set(2.22+1.48*Math.cos(v),.23+1.48*Math.sin(v),.29)})
  }
}
function head(a:Stage){
  a.actor(2.18,.26,sky,0,'身体',1.62)
  a.move(a.ring(2.17,-.81,.74,.88,gold,0,'头部'),0,[2.17,1.34,.74])
}
function tower(a:Stage){
  for(const i of range(5)){
    const tier=a.group(2.19,-1.16+.7*i,0,0,'楼层')
    tier.add(a.box(0,0,0,2.27,.69,1.27,cream))
    for(const d of [-1,0,1])tier.add(a.box(.71*d,0,.67,.43,.46,.06,sky))
    a.animate(0,t=>tier.scale.y=Math.min(1,Math.max(0,t*5-i)))
  }
}
function pack(a:Stage){
  a.box(2.18,-1.18,0,4.06,.19,1.71,wood,0,'桌面')
  a.box(3.01,-.18,.78,1.97,1.73,.25,red,0,'书包')
  a.ring(3.01,.77,-.56,.43,gold,0,'提手')
  for(const i of [0,1]){
    const b=a.size(a.book(.93,-.92+i*.33,0,i?sky:green,0,'课本'),.87)
    a.animate(0,t=>{
      const u=Math.min(1,Math.max(0,t*2-1+i))
      b.position.set(.93+2.06*u,-.92+i*.33+10.31*u*(1-u),.14)
    })
  }
}
function uncle(a:Stage){
  a.actor(1.05,.28,red,0,'妈妈',1.18)
  a.actor(3.32,.28,blue,0,'妈妈的兄弟',1.18)
  a.move(a.ring(1.05,1.04,.66,.58,gold,0,'舅舅'),0,[3.32,1.04],.34)
  a.label('妈妈',[1.05,-1.59],0,.42)
  a.label('舅舅',[3.32,-1.59],1,.42)
}
function bounce(a:Stage){
  a.box(2.16,-1.29,0,3.94,.21,1.51,green,0,'地面')
  const ball=a.ball(1.23,1.61,0,.56,gold,0,'皮球')
  a.animate(0,t=>{
    const y=t<.43?1-(t/.43)**2:.52*(1-((t-.77)/.34)**2)
    ball.position.set(1.23+2.12*t,2.21*y-.64,0)
    ball.scale.y=1-.18*Math.max(0,1-y*8)
  })
}
function toss(a:Stage){
  a.actor(.91,.11,red,0,'扔球')
  a.move(a.ball(1.36,.46,.43,.31,gold,0,'小球'),0,[3.83,-.91],1.82)
}
function rest(a:Stage){
  a.tree(3.16,-1.48,0,1.42)
  first.posture(false)(a)
}
function slant(a:Stage){
  a.box(2.17,.12,-.31,3.36,3.36,.31,cream,0,'练习纸')
  const curve=new a.T.QuadraticBezierCurve3(new a.T.Vector3(3.11,1.38,0),new a.T.Vector3(2.81,-.61,0),new a.T.Vector3(.94,-1.14,0))
  const line=new a.T.TubeGeometry(curve,52,.087,10,false)
  a.solid(line,navy,[0,0,0],0,'撇')
  const pen=a.ball(0,0,0,.164,red,0,'笔尖')
  a.animate(0,t=>{line.setDrawRange(0,Math.floor(52*t)*60);pen.position.copy(curve.getPointAt(t))})
}
function butterfly(a:Stage){
  pin.blossom(red)(a)
  const body=a.group(.99,1.6,1.11,0,'蝴蝶')
  body.add(a.drum(0,0,0,.061,.74,wood))
  for(const d of [-1,1]){
    const wing=a.group(0,0,0)
    wing.add(a.ball(.32*d,.19,0,.34,sky),a.ball(.22*d,-.23,0,.211,gold))
    body.add(wing)
    a.animate(0,t=>wing.rotation.y=d*1.36*Math.sin(10*pi*t))
  }
  a.move(body,0,[3.27,1.04,1.23],.48)
}
function part(a:Stage){
  for(const d of [-1,1]){
    const p=a.actor(2.21+d*.67,.25,d===1?red:sky,0,'告别')
    const arm=a.group(-.26*d,.16,0)
    arm.add(a.drum(0,.36,0,.11,.74,cream))
    p.add(arm)
    a.animate(0,t=>{p.position.x=2.21+d*(.67+.81*t);arm.rotation.z=d*(.48+.38*Math.sin(6*pi*t))})
  }
}
function omit(a:Stage){
  a.label('j  +',[1.55,1.06],0,.91)
  a.label('u',[3.08,1.06],0,.91)
  for(const d of [-1,1]){
    const dot=a.ball(3.08+d*.17,1.68,.26,.109,gold,0,'省去两点')
    a.animate(0,t=>{dot.position.y=1.68+.4*t;dot.scale.setScalar(1-t)})
  }
  a.label('ju',[2.17,-.55],0,.96)
}
function storm(a:Stage){
  for(const i of [0,1,2]){
    const tree=a.tree(.91+1.31*i,-1.42,0,1.19-i*.16)
    a.animate(0,t=>tree.rotation.z=.18+.17*Math.sin(6*pi*t+i))
  }
}
function discover(a:Stage){
  pin.grass(a)
  a.move(a.size(pin.bird(a,2,-.83,gold),.77),0,[2.13,1.09,.69])
}
function gap(a:Stage){
  const rim=a.solid(new a.T.TorusGeometry(1.32,.141,12,55,1.71*pi),sky,[2.14,.22,0],0,'缺口')
  a.animate(0,t=>rim.rotation.z=1.62*t)
  a.move(a.ball(1.19,.12,.37,.21,gold,0,'看这里'),0,[2.6,1.43])
}
function widen(a:Stage){
  const river=a.box(2.21,.26,-.54,1.08,3.47,.32,blue,0,'河宽')
  a.animate(0,t=>river.scale.x=1+t*2)
  for(const d of [-1,1])a.move(a.box(2.21+d*.73,.26,0,.44,3.47,.32,green,0,'河岸'),0,[2.21+d*1.82,.26])
}
function donate(a:Stage){
  a.box(2.18,-.69,.74,3.21,1.72,.32,wood,0,'捐书箱')
  a.label('捐书箱',[2.18,-.69,.96],0,.49)
  a.move(a.book(2.18,1.67,0,red,0,'书'),0,[2.18,-.56])
}
function reveal(a:Stage){
  for(const i of range(9))a.ball(1.13+i%3,1.23-Math.floor(i/3),0,.39,[red,sky,gold][i%3],0,'第'+(i+1)+'颗')
  const curtain=a.box(2.19,-.35,.69,3.26,2.06,.13,wood,0,'遮挡板')
  a.animate(0,t=>{curtain.scale.y=1-t;curtain.position.y=-.35-t})
}
function length(a:Stage){
  for(const i of [0,1]){
    const y=.94-i*1.41
    const rope=a.rod([.46,y,0],[4.01-i*1.46,y,0],.124,i===0?red:sky,0,i===0?'长':'短')
    if(i)a.animate(0,t=>rope.position.x=1.51+1.31*(1-t))
  }
  a.box(.46,.25,0,.043,2.43,.11,cream,0,'对齐')
}
function dye(a:Stage){
  a.drum(2.16,-.66,0,1.57,1.72,blue,0,'染缸')
  const cloth=a.box(2.16,1.36,0,1.78,1.41,.06,cream,0,'白布')
  const dyed=a.box(2.16,1.36,0,1.78,1.41,.06,sky,0,'染过的布')
  a.animate(0,t=>{
    for(const piece of [cloth,dyed])piece.position.y=1.36-2.11*Math.sin(t*pi)
    cloth.visible=t<.5;dyed.visible=!cloth.visible
  })
}
function bite(a:Stage){
  const apple=a.size(a.fruit(2.17,.12),2.86)
  const rim=a.group(3.04,.31,1.49,0,'咬痕')
  for(const d of [-1,0,1])rim.add(a.ball(d===0?0:.18,d*.41,0,.39,cream))
  a.animate(0,t=>{apple.rotation.z=.31*Math.sin(t*pi);rim.scale.setScalar(Math.max(0,t*2-1))})
}
function question(a:Stage){
  autumn.talk(false)(a)
  a.label('？',[3.54,2.05],0,.69)
}
function village(a:Stage){
  for(const i of range(3)){
    const x=.86+i*1.31
    a.box(x,.74,0,1.09,1.02,.79,cream,0,'住宅')
    a.solid(new a.T.ConeGeometry(.87,.73,4),red,[x,1.57,0],0,'屋顶').rotation.y=pi/4
    a.box(x,.56,.41,.47,.62,.11,wood,0,'门')
    a.move(a.actor(x,.56,sky,0,'居民',.53),0,[x,-.74,.79])
  }
}
function puzzle(a:Stage){
  for(const d of [-1,1])for(const e of [-1,1]){
    const piece=a.box(2.17+1.23*d,.22+1.23*e,0,1.27,1.27,.29,[sky,green,gold,red][1+d+(1+e)/2],0,'拼块')
    a.move(piece,0,[2.17+.64*d,.22+.64*e])
    a.animate(0,t=>piece.rotation.z=(1-t)*pi*.18*d)
  }
}
function greet(a:Stage){
  a.actor(3.33,.16,red,0,'长辈',1.19).rotation.y=-pi/2
  const kid=a.actor(1.11,-.26,gold,0,'问好',.84)
  a.animate(0,t=>{
    const angle=.68*Math.sin(pi*t)
    kid.rotation.set(0,pi/2,-angle,'ZXY')
    kid.position.set(1.11+.94*Math.sin(angle),-1.2+.94*Math.cos(angle),0)
  })
}
function wet(a:Stage){
  a.drum(2.2,-.91,0,1.56,.78,wood,0,'泥土')
  const soil=a.drum(2.2,-.53,0,1.54,.083,0x70402b,0,'湿润的泥土')
  a.animate(0,t=>soil.scale.set(t,1,t))
  for(const i of range(7)){
    const drop=a.ball(1.22+.34*i,1.82,0,.134,sky,0,'水滴')
    a.animate(0,t=>{const u=t*2.2-i*.18;drop.position.y=1.82-2.39*u*u;drop.visible=u>=0&&u<=1})
  }
}
function feed(a:Stage){
  const fish=a.size(pin.fish(a,1.06,-.41),.81)
  a.move(fish,0,[3.34,-.41],.43)
  const crumb=a.ball(3.16,1.76,.06,.14,cream,0,'鱼食')
  a.animate(0,t=>{crumb.position.y=1.76-2.36*t;crumb.visible=t<.69})
}
function center(a:Stage){
  for(const i of range(2))a.box(2.23,.26,0,i?.05:3.22,i?3.22:.05,.07,cream,0,'十字线')
  a.move(a.ball(.84,1.68,.26,.23,gold,0,'圆点'),0,[2.23,.26])
}
function cap(a:Stage){
  const hat=a.group(2.22,.11,0,0,'军帽')
  hat.add(a.solid(new a.T.CylinderGeometry(1.59,1.22,1.41,32),0x558645,[0,.31,0],0),a.drum(0,-.42,.53,1.36,.17,0x386750))
  for(const i of range(5)){
    const v=i*.4*pi
    const ray=a.solid(new a.T.ConeGeometry(.22,.57,4),red,[.29*Math.sin(v),.33+.29*Math.cos(v),1.45],0)
    ray.rotation.z=-v;hat.add(ray)
  }
  a.animate(0,t=>hat.rotation.set(.19,1.12*(1-t),0))
}
function find(a:Stage){
  for(const i of range(8))a.ball(.74+i%4,.76-Math.floor(i/4)*1.16,0,.36,i===6?gold:sky,0,'小球')
  const glass=a.group(.74,.76,.62,0,'寻找')
  glass.add(a.ring(0,0,0,.52,cream),a.rod([.36,-.36,0],[.92,-.92,0],.068,wood))
  a.animate(0,t=>glass.position.set(.74+Math.min(5*t,4-2*t),.76-1.16*t,.62))
}
function wall(a:Stage){
  for(const j of range(4))for(const i of range(4)){
    const x=.73+.88*i+(j%2)*.41
    const brick=a.box(x,1.96,0,.84,.58,.66,i%2?red:wood,0,'砖块')
    a.animate(0,t=>{const u=Math.max(0,Math.min(1,t*16-i-4*j));brick.visible=u>0;brick.position.y=1.96-(3.06-j*.62)*u*u})
  }
}
function help(a:Stage){
  const box=a.box(2.31,.11,0,1.59,1.78,1.11,wood,0,'箱子')
  const kid=a.actor(1.09,.06,red,0,'推箱子',.81)
  const helper=a.actor(.43,.06,sky,0,'帮忙',.76)
  a.animate(0,t=>{
    const x=Math.max(0,t*2-1)*1.21
    box.position.x=2.31+x;kid.position.x=1.09+x
    kid.rotation.z=-.18;helper.rotation.z=-.16
    helper.scale.setScalar(Math.min(1,2.5*t)*.76)
    helper.position.x=.37+x
  })
}
function windowView(a:Stage){
  a.tree(2.19,-1.11,0,1.17).position.z=-2.29
  for(const d of [-1,1]){
    const pane=a.group(2.19+1.63*d,.31,.22,0,'窗扇')
    pane.add(a.box(-.8*d,0,0,1.59,2.91,.08,sky),a.box(-.8*d,0,.072,1.62,.11,.09,wood),a.box(-1.59*d,0,.06,.11,3,.14,wood))
    a.animate(0,t=>pane.rotation.y=-d*1.33*t)
    a.box(2.19,.31+1.52*d,.28,3.61,.14,.43,cream,0,'窗框')
  }
}
function well(a:Stage){
  a.drum(2.2,-.9,0,1.54,1.06,wood,0,'水井')
  a.drum(2.2,-.36,0,1.32,.076,navy,0,'井口')
  const bucket=a.group(2.21,-.93,0,0,'水桶')
  bucket.add(a.drum(0,0,0,.57,.87,sky),a.ring(0,.39,0,.49,cream),a.drum(0,2.23,0,.039,2.76,wood))
  a.animate(0,t=>{bucket.position.y=-.93+1.83*t;bucket.children[2].scale.y=1-t*.66;bucket.children[2].position.y=2.23-.91*t})
}
function cake(a:Stage){
  a.drum(2.22,.16,-.31,1.79,.18,cream,0,'盘子').rotation.x=pi/2
  const biscuit=a.group(2.22,.16,0,0,'圆饼')
  biscuit.add(a.drum(0,0,0,1.44,.36,gold))
  for(const i of range(30)){
    const r=1.29*Math.sqrt(i/30)
    biscuit.add(a.ball(r*Math.cos(i*2.4),.19,r*Math.sin(i*2.4),.054,wood))
  }
  a.animate(0,t=>biscuit.rotation.x=pi*.5*t)
}
function gift(a:Stage){
  exchange(a)
  const box=a.group(1.27,.51,.56,0,'礼物')
  box.add(a.box(0,0,0,.97,.89,.73,green),a.box(0,0,.39,.16,.89,.04,cream))
  for(const d of [-1,1])box.add(a.ring(.19*d,.54,0,.17,gold))
  a.move(box,0,[2.98,.11,.62],.57)
}
function cradle(a:Stage){
  a.actor(.76,.54,sky,0,'家长',.93)
  const bed=a.group(2.68,-.61,.28,0,'摇篮')
  bed.add(a.box(0,0,0,2.54,.61,1.17,wood),a.ball(-.77,.53,0,.37,0xffbf88),a.box(.36,.41,0,1.43,.41,.81,red))
  for(const d of [-1,1])bed.add(a.rod([1.24*d,0,0],[1.47*d,.81,0],.078,wood))
  a.animate(0,t=>bed.rotation.z=.19*Math.sin(5*pi*t))
}
