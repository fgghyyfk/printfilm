import type { Entry } from './books.ts'
import { type LessonScene, sky,blue,green,gold,red,cream,wood,navy,violet,range,pi } from './stage.ts'
import { pair } from './gardenSix.ts'
import { tones } from './gardensOne.ts'
import { tongue,vowels } from './chineseOne.ts'
import { bird,fish,pony } from './recognitionPinyin.ts'

type Stage=Parameters<LessonScene>[0]

export const gardenPractice:[string,Entry[]][]=[
  ['第1单元',[
    ['辨字 · 十和田里面的两笔','看十 先写一横，再从上往下写一竖。','看田 找到田字里面的两笔，第三笔横，第四笔竖，最后一横封口。','比较 看金色的部分。十和田里面相交的两笔，都按先横后竖的顺序写。',pair('十',2,'田',[3,4],'一横一竖','先横后竖')],
    ['听清左右再抬腿','听指令 先听完这句话。请你像图里的小朋友一样，抬起左腿。','辨方向 小朋友背对我们，和我们朝同一方向。先找出左腿。','做动作 左腿抬起来，右脚站稳。换你发出一条清楚的指令。',lift],
  ]],
  ['第2单元',[
    ['鼻和笔的声调走向','二声 读鼻子的鼻，第二声，从较低的地方往上扬。','三声 单独读铅笔的笔，第三声，先降下来，再升上去。','对比 鼻，笔。手指跟着两条线走，听听哪一个音先往下走。',tones('bí','bǐ',2,3)],
    ['普和铺的声调走向','三声 单读普通的普，先降后升。','四声 单读店铺的铺，声音从高处往下落。','对比 普通，店铺。重读普和铺，听听它们末尾的高低。',tones('pǔ','pù',3,4)],
  ]],
  ['第3单元',[
    ['字母和蜘蛛的起音','字母 读字母。字是平舌音，舌尖在前。','蜘蛛 读蜘蛛。两个字开头都往后翘舌。','比较 字，蜘，蛛。后两个开头相同，舌尖和第一个字的位置不同。',tongue(['zì 字','zhī 蜘','zhū 蛛'],[.67,.38,.38])],
    ['擦玻璃和喝茶的起音','擦 读擦玻璃的擦，舌尖在前，送气强。','茶 读喝茶的茶，舌尖往后翘，也要送气。','练习 再读一次，擦，茶，擦。跟着图把舌尖先往后、再往前。',tongue(['cā 擦','chá 茶','cā 擦'],[.67,.38,.67])],
    ['四和书架的起音','四 读四。舌尖在前，气流从缝里擦过。','书 读书架的书，舌尖翘起来。','换读 四，书，四。先放平，后翘起，再放平，比较舌尖的位置。',tongue(['sì 四','shū 书','sì 四'],[.67,.38,.67],[.23,.23,.23])],
    ['拼读骑马和吃西瓜','骑马 看小马驮着人往前走，读骑马。','吃西瓜 看到红色的瓜瓤和绿色的皮，读吃西瓜。','理发 再看梳子从头发上梳过，读理发。你来做一个动作，让同桌猜。',actions],
    ['给鸡鱼和河配上量词','找鸡 岸上有一只鸡。数鸡，可以用只。','找鱼 水中游过来两条鱼。数鱼，可以用条。','找河 鱼在哪里游？一条河里。虽然河比鱼大得多，也可以用条。',count],
    ['从三头六臂想到本领','三头 看看这个想象出来的泥偶，长着三个脑袋。','六臂 再数一数，左右各三条胳膊，合起来是六条。','意思 三头六臂。用它来夸一个人，是说这个人本领大，能办很多事。',arms],
    ['五颜六色一定是五种颜色吗','找色 红色，黄色，蓝色。这里只有三种颜色。','添色 绿色、紫色、橙色也来了。数一数，已经超过五种了。','意思 再加上一种颜色。五颜六色形容颜色丰富，不用正好五种或六种。',palette],
    ['十全十美的意思','观察 一朵拼好的花，还缺了最后一片花瓣。','补齐 找一片形状、颜色都合适的花瓣，把它补上。','意思 十全十美是说各方面都很完美。即使花瓣不到十片，也能这样夸这件作品。',perfect],
  ]],
  ['第4单元',[
    ['眼和远的口形','眼 读眼睛的眼，嘴角向两边展开起音。','远 读远处的远。开头改成圆唇，舌面仍然靠前。','比较 眼，远。都是第三声，读远时不要漏掉圆唇起音。',vowels(['ia','üa','üa'],['yǎn 眼','yuǎn 远','yuǎn 远'])],
    ['音和鹰的鼻音收尾','音 读声音的音，最后舌尖抬起，是前鼻音。','鹰 读老鹰的鹰，收尾改成舌面后部抬高，是后鼻音。','辨别 音，鹰，音。找一找哪一个音节末尾多了一个字母。',tongue(['yīn 音','yīng 鹰','yīn 音'],[.54,-.43,.54],[0,0,0])],
    ['剪和卷的介音','剪 读剪纸的剪，开头的声母之后，嘴角是展开的。','卷 读卷起的卷。声母之后接鱼的口形，拼写时上面的两点省去了。','比较 剪，卷，剪。保持第三声，注意中间的口形变了。',vowels(['ia','üa','ia'],['jiǎn 剪','juǎn 卷','jiǎn 剪'])],
    ['钻和砖的声母','钻 钻山洞的钻，开头用平舌音。','砖 一块砖的砖，开头用翘舌音。','辨别 钻，砖，钻。韵母和声调都一样，注意开头的声母多了哪个字母。',tongue(['zuān 钻','zhuān 砖','zuān 钻'],[.66,.38,.66])],
    ['蝉船床的介音和鼻音','蝉 读树上的蝉，翘舌开头，前鼻音收尾。','船 读小船的船。比蝉多了一个圆唇的过渡音。','床 读小床的床。开头和船一样，收尾换成了后鼻音。三个字都是第二声。',tongue(['chán 蝉','chuán 船','chuáng 床'],[.54,.54,-.43],[0,0,0])],
    ['从姓名里找声母和韵母','姓 有位同学叫林山。林，先读开头的声母，再听前鼻韵母。','名 山，开头是翘舌音，后面也跟着前鼻韵母。','连读 林山。林是第二声，山是第一声。试着说出自己名字的声母和韵母。',nameParts],
    ['从马车到汽车和车厢','马车 马在前面拉车，合起来说马车。','汽车 看有车轮和车窗的汽车。汽车和马车都把车放在后面。','车厢 再看火车里坐人的部分，读车厢。车跑到词的前面了。',carriages],
  ]],
]

function lift(a:Stage){
  a.ball(0,1.48,0,.51,navy,0,'背朝我们')
  a.drum(0,.51,0,.46,1.14,sky,0,'身体')
  for(const d of [-1,1]){
    a.rod([d*.33,.79,0],[d*1.16,.51,0],.118,sky,0,'手臂')
    const leg=a.group(.26*d,-.07,0,0,d<0?'左腿':'右腿')
    leg.add(a.drum(0,-.7,0,.16,1.45,blue),a.box(0,-1.45,-.14,.41,.22,.67,cream))
    a.label(d<0?'左':'右',[1.94*d,-.56],1)
    if(d<0)a.animate(2,t=>leg.rotation.z=-1.15*t)
  }
  a.captions()
}
function actions(a:Stage){
  const horse=a.size(pony(a,-3.47,-.36),.74)
  const rider=a.actor(-3.47,.44,sky,0,'骑马',.61)
  for(const g of [horse,rider])a.move(g,0,[g.position.x+.73,g.position.y],.21)
  const melon=a.group(0,-.61,0,1,'西瓜')
  for(const [r,c] of [[1.21,green],[1.07,red]]){
    const slice=a.solid(new a.T.CylinderGeometry(r,r,c===green?.32:.39,36,1,false,pi/2,pi),c,[0,0,0],1)
    slice.rotation.x=pi/2
    melon.add(slice)
  }
  a.move(melon,1,[0,.59])
  for(const i of [-1,0,1])melon.add(a.ball(.41*i,.39,.22,.062,navy))
  a.actor(2.91,0,gold,2,'理发',1.19)
  const comb=a.group(2.38,1.7,.48,2,'梳子')
  comb.add(a.box(0,0,0,1.14,.16,.12,red))
  for(const i of range(7))comb.add(a.drum(-.49+i*.16,-.19,0,.035,.38,red))
  a.move(comb,2,[3.37,1.44])
  a.captions(['qí mǎ','chī xī guā','lǐ fà'])
}
function count(a:Stage){
  a.box(-2.86,-.08,-.12,2.41,.45,1.34,green,0,'河岸')
  const chick=a.size(bird(a,-3.6,.68,gold),.86)
  chick.add(a.ball(.48,.94,0,.16,red),a.ball(.71,.89,0,.12,red))
  for(const d of [-1,1])chick.add(a.drum(.24*d,-.57,0,.044,.31,wood))
  a.move(chick,0,[-2.82,.62],.18)
  for(const i of [0,1]){
    const f=a.size(fish(a,.14,1.03-i*1.41,1),.78)
    a.move(f,1,[1.49+i*1.23,1.03-i*1.41])
  }
  for(const i of range(4))a.path(range(30).map(j=>[-1.22+.18*j,1.72-i*.99+.11*Math.sin(j*.65),-.53]),sky,2,.042,'一条河')
  a.captions(['一只鸡','两条鱼','一条河'])
}
function arms(a:Stage){
  a.drum(0,-.43,0,.57,1.79,blue,0,'泥偶')
  for(const i of [-1,0,1]){
    const y=1.46-.42*Math.abs(i),x=i*1.02
    a.rod([0,.12,0],[x,y,0],.19,blue,0,'脖子')
    a.ball(x,y,0,.48,cream,0,'头')
    for(const d of [-1,1]){
      a.ball(x+d*.15,y,.46,.046,navy,0,'眼睛')
      const arm=a.group(.39*d,-.36+i*.53,0,1,'手臂')
      arm.add(a.rod([0,0,0],[1.82*d,0,0],.146,sky),a.ball(d*1.82,0,0,.21,cream))
      a.animate(1,t=>arm.rotation.z=i*d*.45*t)
    }
  }
  a.label('三头',[-3.23,.69],2)
  a.label('六臂',[3.21,-.12],2)
  a.captions()
}
function palette(a:Stage){
  const box=a.box(0,-.91,0,8.05,.34,1.41,wood,0,'彩笔盒')
  box.rotation.x=.21
  for(const [i,c] of [red,gold,blue,green,violet,0xff8e24,sky].entries()){
    const s=Math.floor(i/3),x=(i-3)*1.08
    const pen=a.group(x,1.01,0,s,'彩笔')
    pen.add(a.drum(0,0,0,.29,1.92,c),a.solid(new a.T.ConeGeometry(.29,.6,10),cream,[0,1.26,0],0),a.ball(0,1.57,0,.095,c))
    a.move(pen,s,[x,.11])
  }
  a.captions()
}
function perfect(a:Stage){
  a.ball(0,.27,.14,.47,gold,0,'花心')
  for(const i of range(8)){
    const v=i*pi/4,x=1.23*Math.sin(v),y=.27+1.23*Math.cos(v)
    const petal=a.ball(i===2?3.68:x,y,0,.41,red,i===2?1:0,'花瓣')
    a.animate(i===2?1:0,t=>{petal.scale.set(t,t*1.91,t);petal.rotation.z=-v})
    if(i===2)a.move(petal,1,[x,y])
  }
  for(const d of [-1,1])a.label(d<0?'十全':'十美',[3.1*d,.36],2)
  a.captions()
}
function nameParts(a:Stage){
  for(const i of [0,1]){
    const x=i?2.21:-2.21
    const symbols=i?['sh','an']:['l','in']
    for(const j of [0,1]){
      const d=j?1:-1
      const ball=a.ball(x+d*1.41,.51,0,.73,j?sky:gold,i,j?'韵母':'声母')
      const label=a.label(symbols[j],[x+d*1.41,.51,.8],i,.74,'#16344a')
      for(const part of [ball,label])a.move(part,i,[x+d*.74,.51],.21)
    }
    a.label(i?'山　shān':'林　lín',[x,-1.09],2,.67)
  }
  a.captions()
}
function carriages(a:Stage){
  a.move(a.size(pony(a,-2.43,.28),.62),0,[-1.98,.28])
  a.move(a.size(a.cart(-3.81,.02,wood,0,'马车车厢'),.57),0,[-3.36,.02])
  a.move(a.size(a.cart(-.63,.14,red,1,'汽车'),.89),1,[.39,.14])
  const coach=a.group(3.23,.38,0,2,'火车车厢')
  coach.add(a.box(0,0,0,2.09,1.64,1.1,blue))
  for(const d of [-1,1])coach.add(a.box(d*.47,.28,.58,.74,.66,.069,sky),a.ball(d*.59,-.88,.26,.29,navy))
  a.move(coach,2,[2.86,.38])
  a.captions(['马车','汽车','车厢'])
}
