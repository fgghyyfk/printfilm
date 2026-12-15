import {type Entry} from './books.ts'
import {type LessonScene,cream,gold,green,red,sky,navy} from './stage.ts'
import data from './hanziOne.json' with {type:'json'}

function character(c:keyof typeof data.glyphs,pinyin:string,word:string,order:string,sentence:string,tip:string):Entry {
  const build:LessonScene=a=>draw(a,data.glyphs[c],order.split('、'),pinyin,word)
  return ['写字 · '+c,'读一读 '+word+'。'+sentence,'写一写 '+order+'。','对一对 '+tip,build]
}

// 语文一年级上册，第 108 页写字表，依教材分组次序保留课号。
export const writingOne:[string,Entry[]][]=[
  ['第1单元',[
    character('一','yī','第一','横','跑在最前面的小朋友得了第一。','一横从左向右，写在格子中间。'),
    character('二','èr','二月','横、横','春节有时在二月。','两横隔开，上短下长。'),
    character('三','sān','三角形','横、横、横','三角形有三条边。','中间的横最短，下面的横最长。'),
    character('上','shàng','上面','竖、横、横','书在桌子上面。','先写中间的竖，短横在竖的右边。'),
    character('口','kǒu','开口','竖、横折、横','张开嘴巴，开口说话。','上宽下窄，最后一横封口。'),
    character('耳','ěr','耳朵','横、竖、竖、横、横、横','用耳朵听一听鸟叫。','右竖长，穿过最后一横。'),
    character('目','mù','目光','竖、横折、横、横、横','眼睛看向哪里，目光就落在哪里。','外框要写得瘦长，里面两横分开。'),
    character('手','shǒu','手心','撇、横、横、竖钩','摊开手掌，看看手心。','起笔是短撇，第二横比第一横长。'),
    character('日','rì','日出','竖、横折、横、横','太阳升起来，叫日出。','中间只有一横，和目字比一比。'),
    character('火','huǒ','火苗','点、撇、撇、捺','蜡烛上跳动着小火苗。','第二笔是短撇，长撇和捺向两边伸展。'),
    character('田','tián','田地','竖、横折、横、竖、横','田地里长着庄稼。','先在框里写十，最后封底。'),
    character('禾','hé','禾苗','撇、横、竖、撇、捺','稻田里长出了绿绿的禾苗。','平撇盖在木字上，竖穿过横的中间。'),
    character('六','liù','六边形','点、横、撇、点','蜂巢的小格子像六边形。','点在上方正中，下边的撇和点分开。'),
    character('七','qī','七天','横、竖弯钩','一个星期有七天。','横稍稍向右上斜，竖弯钩穿过它。'),
    character('八','bā','八只','撇、捺','河里游着八只小鸭。','撇捺在上面分开，下面越写越宽。'),
    character('十','shí','十指','横、竖','两只手的手指合起来叫十指。','横竖交叉，交点靠近格子中心。'),
  ]],
  ['第2单元',[
    character('九','jiǔ','九月','撇、横折弯钩','九月到了，我们开学了。','横折弯钩一笔写完，弯处要圆。'),
    character('王','wáng','王子','横、横、竖、横','童话故事里的王子骑着白马。','先写两横，再写竖，最后写托底的长横。'),
  ]],
  ['第3单元',[
    character('午','wǔ','中午','撇、横、横、竖','太阳升得很高，到了中午。','竖的上端碰到短横，不要冒头。'),
    character('下','xià','下面','横、竖、点','小猫躲在桌子下面。','长横在最上面，点写在竖的右边。'),
  ]],
  ['第4单元',[
    character('个','gè','个子','撇、捺、竖','小树和我比个子。','撇和捺像屋顶，竖在屋顶下面。'),
    character('去','qù','回去','横、竖、横、撇折、点','走到半路，我又跑回去了。','上面是土，下面的撇折一笔写完。'),
  ]],
  ['第5单元',[
    character('了','le','来了','横撇、弯钩','春天来了，花开了。','横撇转向左下，弯钩略向右弯。'),
    character('子','zǐ','子女','横撇、弯钩、横','儿子和女儿都是父母的子女。','比了字多一横，这一横从中间穿过。'),
    character('大','dà','大小','横、撇、捺','西瓜和葡萄比大小。','撇从横上方起笔，捺向右下伸开。'),
    character('人','rén','人们','撇、捺','广场上，人们在跳舞。','捺从撇的上半段起笔，两脚站稳。'),
    character('可','kě','可爱','横、竖、横折、横、竖钩','这只小兔真可爱。','长横下面先写小口，最后写右边的竖钩。'),
    character('叶','yè','树叶','竖、横折、横、横、竖','秋风吹落了树叶。','左边的口小而靠上，右边的十要高一些。'),
    character('东','dōng','东方','横、撇折、竖钩、撇、点','早晨，太阳从东方升起。','第二笔撇折穿过横，竖钩写在中间。'),
    character('西','xī','西边','横、竖、横折、撇、竖弯、横','傍晚，太阳落向西边。','框里先撇后竖弯，竖弯收笔不带钩。'),
    character('竹','zhú','竹子','撇、横、竖、撇、横、竖钩','竹子一节一节往上长。','左边收笔是竖，右边收笔是竖钩。'),
    character('马','mǎ','小马','横折、竖折折钩、横','小马在草地上奔跑。','第二笔连折两次再钩，末横从左边伸进去。'),
    character('牙','yá','牙齿','横、竖折、竖钩、撇','早晚刷牙，保护牙齿。','竖折在左边，最后一撇向左下伸。'),
    character('用','yòng','用力','撇、横折钩、横、横、竖','我们一起用力推小车。','框内两横之间留空，末笔竖从中间穿过。'),
    character('几','jǐ','几只','撇、横折弯钩','池塘里有几只鸭子？','撇和横折弯钩围出空当，中间没有横。'),
    character('四','sì','四季','竖、横折、撇、竖弯、横','春夏秋冬是一年四季。','外框稍扁，里面的竖弯不带钩。'),
    character('小','xiǎo','小草','竖钩、撇、点','小草从泥土里钻出来。','先写中间的竖钩，再写左撇和右点。'),
    character('鸟','niǎo','小鸟','撇、横折钩、点、竖折折钩、横','树枝上站着一只小鸟。','第三笔点像鸟的眼睛，别漏掉。'),
    character('是','shì','是非','竖、横折、横、横、横、竖、横、撇、捺','对和错，也可以说是非。','上面的日写扁一点，下面的捺舒展开。'),
    character('天','tiān','天空','横、横、撇、捺','白云飘在蓝蓝的天空中。','上横短，下横长，撇从上横起笔。'),
    character('女','nǚ','女孩','撇点、撇、横','小女孩在跳绳。','第一笔撇点不要断开，最后用长横穿过。'),
    character('开','kāi','开门','横、横、撇、竖','轻轻开门，走进教室。','第二横稍长，撇和竖都从第一横下方起笔。'),
    character('关','guān','关灯','点、撇、横、横、撇、捺','离开房间前记得关灯。','上面一点一撇，下边像个天字。'),
    character('先','xiān','先后','撇、横、竖、横、撇、竖弯钩','按先后顺序排队。','第四笔横要长，下边的儿托住上半部。'),
  ]],
  ['第6单元',[
    character('云','yún','白云','横、横、撇折、点','风把白云吹成了小羊的样子。','第二横比第一横长，点在撇折的右下方。'),
    character('雨','yǔ','雨点','横、竖、横折钩、竖、点、点、点、点','雨点落在荷叶上。','框里先写中竖，再写左边两点和右边两点。'),
    character('虫','chóng','小虫','竖、横折、横、竖、提、点','一只小虫趴在叶子上。','竖从口中穿过，提向右上，点落右下。'),
    character('山','shān','高山','竖、竖折、竖','一座高山直插云霄。','中间的竖最高，左边和底边连成一笔。'),
    character('水','shuǐ','河水','竖钩、横撇、撇、捺','河水向远处流去。','先写中间，左边横撇一笔，右边撇捺两笔。'),
    character('力','lì','力气','横折钩、撇','搬起这块石头要花不少力气。','先写横折钩，撇从横的上方起笔。'),
    character('男','nán','男孩','竖、横折、横、竖、横、横折钩、撇','小男孩在操场上跑步。','上面的田稍扁，下面力字的撇伸向左下。'),
    character('土','tǔ','泥土','横、竖、横','雨后的泥土湿湿的。','上横短，下横长，竖落在下横上。'),
    character('木','mù','木头','横、竖、撇、捺','一段木头可以做成小凳子。','横竖先交叉，再向两边写撇和捺。'),
    character('心','xīn','爱心','点、卧钩、点、点','送出一份爱心，帮助小伙伴。','卧钩像一弯月亮，三点之间留出空隙。'),
    character('尺','chǐ','尺子','横折、横、撇、捺','我用尺子量书本的长度。','上面横折接短横，下面撇和捺分开。'),
    character('本','běn','书本','横、竖、撇、捺、横','把书本放进书包。','在木字的下半部加一短横，别写到竖的最底下。'),
    character('刀','dāo','剪刀','横折钩、撇','这把剪刀有两个圆圆的手柄。','撇从横的下方起笔，和力字比一比。'),
    character('不','bù','不同','横、撇、竖、点','两朵花的颜色不同。','撇从横下起笔，右边最后写长点。'),
    character('少','shǎo','多少','竖、撇、点、撇','树上有多少个苹果？','第一笔是竖，最后一撇比第二笔长。'),
    character('中','zhōng','中间','竖、横折、横、竖','两棵树的中间有一张长椅。','先写扁口，竖从正中穿过，上下都出头。'),
    character('五','wǔ','五角星','横、竖、横折、横','五角星有五个尖角。','第二笔写竖，第三笔横折，末横最长。'),
    character('风','fēng','春风','撇、横折弯钩、撇、点','春风吹绿了柳树。','先写外面两笔，里面先撇后点。'),
    character('立','lì','站立','点、横、点、撇、横','小朋友在队伍里站立。','上点居中，下面一点一撇，最后长横托底。'),
    character('正','zhèng','端正','横、竖、横、竖、横','写字时坐姿要端正。','先写中间的竖和右边的短横，再写左边的短竖。'),
    character('工','gōng','工人','横、竖、横','工人正在修路。','中间的竖连着两横，上面不要出头。'),
    character('厂','chǎng','工厂','横、撇','工厂里造出了新汽车。','横从左向右，撇从横的左端向左下伸。'),
    character('门','mén','大门','点、竖、横折钩','早晨，学校的大门打开了。','左上先写点，右边的横折钩一笔写成。'),
    character('卫','wèi','卫生','横折钩、竖、横','饭前洗手，讲卫生。','横折钩写在上方，下面长横托住竖。'),
  ]],
  ['第7单元',[
    character('月','yuè','月亮','撇、横折钩、横、横','月亮有时圆，有时弯。','左边是长撇，里面两横之间要留空。'),
    character('儿','ér','儿童','撇、竖弯钩','六月一日是儿童节。','右边先直向下写，再转弯向右，最后向上钩。'),
    character('头','tóu','头发','点、点、横、撇、点','风吹动了我的头发。','左上两点分开写，最后一笔是长点。'),
    character('里','lǐ','里面','竖、横折、横、横、竖、横、横','抽屉里面放着一本书。','先写扁日，再写贯穿中间的竖，末横最长。'),
    character('见','jiàn','看见','竖、横折、撇、竖弯钩','我看见天上有一道彩虹。','外框下面开口，里面的撇和竖弯钩伸出来。'),
    character('在','zài','正在','横、撇、竖、横、竖、横','妹妹正在看书。','第三笔竖在左边，右下角写土。'),
    character('我','wǒ','我们','撇、横、竖钩、提、斜钩、撇、点','我和你在一起，可以说我们。','左边竖钩向左钩，右边斜钩向右下伸。'),
    character('左','zuǒ','左手','横、撇、横、竖、横','伸出左手，挥一挥。','横和撇交叉，右下角写工。'),
    character('右','yòu','右手','横、撇、竖、横折、横','举起右手，敬个礼。','看右下角，这里是口，和左字分开记。'),
    character('和','hé','和平','撇、横、竖、撇、点、竖、横折、横','白鸽常常象征和平。','左边的禾把捺换成点，给右边的口留位置。'),
    character('也','yě','也是','横折钩、竖、竖弯钩','你是学生，我也是学生。','先写横折钩，中间的竖高，最后竖弯钩托底。'),
    character('又','yòu','又来','横撇、捺','昨天来的小燕子，今天又来了。','第一笔横撇连着写，捺和撇交叉。'),
    character('才','cái','刚才','横、竖钩、撇','刚才还在下雨，现在天晴了。','先横后竖钩，最后一撇穿过竖钩。'),
    character('爸','bà','爸爸','撇、点、撇、捺、横折、竖、横、竖弯钩','爸爸陪我一起读书。','上面父字的撇捺张开，下面的巴写扁一点。'),
    character('妈','mā','妈妈','撇点、撇、提、横折、竖折折钩、横','妈妈教我骑车。','左边女字旁的最后一笔向右上提。'),
  ]],
  ['第8单元',[
    character('比','bǐ','比一比','横、竖提、撇、竖弯钩','拿两根铅笔，比一比谁长。','左边竖提向右上提，右边先撇后竖弯钩。'),
    character('巴','bā','巴士','横折、竖、横、竖弯钩','我们坐上了开往公园的巴士。','中间的竖短，最后一笔从左边向下转弯。'),
    character('长','cháng','长短','撇、横、竖提、捺','两条绳子，长短不同。','起笔先撇，第三笔竖提穿过横。'),
    character('公','gōng','公园','撇、捺、撇折、点','公园里开满了花。','上面八字要舒展，下面撇折和点靠近。'),
    character('只','zhī','一只','竖、横折、横、撇、点','树上飞来了一只乌鸦。','上面一个口，下边的撇和点分开。'),
    character('多','duō','许多','撇、横撇、点、撇、横撇、点','瓶子旁边有许多小石子。','两个夕上下排列，上边小，下边大。'),
    character('办','bàn','办法','横折钩、撇、点、点','乌鸦想到了喝水的办法。','先写中间的力，再写左点和右点。'),
    character('石','shí','石头','横、撇、竖、横折、横','河边有块圆圆的石头。','撇从横的下边起笔，和右字比一比。'),
    character('出','chū','出门','竖折、竖、竖、竖折、竖','出门前，穿好鞋子。','第三笔是中间的一根长竖，从上写到底。'),
    character('来','lái','回来','横、点、撇、横、竖、撇、捺','春天，燕子飞回来了。','两横之间写点和撇，再写中竖和撇捺。'),
    character('半','bàn','一半','点、撇、横、横、竖','一张纸对折，每一份是一半。','上面点和撇相对，末笔竖穿过两横。'),
    character('你','nǐ','你好','撇、竖、撇、横钩、竖钩、撇、点','见到新朋友，说声你好。','左边单人旁写窄，右边横钩下面写小。'),
    character('有','yǒu','没有','横、撇、竖、横折钩、横、横','云散了，天上没有雨点了。','撇从横上方穿过，右下部分第一笔是竖。'),
    character('牛','niú','小牛','撇、横、横、竖','小牛在草地上吃草。','最后写竖，顶端要穿出短横，和午字比一比。'),
    character('羊','yáng','山羊','点、撇、横、横、横、竖','山羊沿着山坡往上爬。','点和撇像两只角，三横中最下面的横最长。'),
    character('爪','zhuǎ','爪子','撇、撇、竖、捺','小猫用爪子拨毛线球。','第一撇平，第二撇长，最后的捺伸向右下。'),
    character('白','bái','白色','撇、竖、横折、横、横','雪花是白色的。','日字的上面有一短撇，别把它写成点。'),
  ]],
]

type Stage=Parameters<LessonScene>[0]
type Glyph={strokes:string[],medians:number[][][]}

// Make Me a Hanzi 使用左下方原点，字框纵向范围是 -124 到 900。
const xOf=(x:number)=>(x-512)/238
const yOf=(y:number)=>(y-388)/238
export function outline(T:Stage['T'],path:string) {
  const shape=new T.Shape()
  const tokens=path.split(' ')
  let i=0
  const x=()=>xOf(Number(tokens[i++]))
  const y=()=>yOf(Number(tokens[i++]))
  while(i<tokens.length){
    switch(tokens[i++]){
      case 'M': shape.moveTo(x(),y());break
      case 'L': shape.lineTo(x(),y());break
      case 'Q': shape.quadraticCurveTo(x(),y(),x(),y());break
      case 'C': shape.bezierCurveTo(x(),y(),x(),y(),x(),y());break
      case 'Z': shape.closePath();break
      default: throw Error('未识别的笔画轮廓')
    }
  }
  return new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false,curveSegments:4})
}

function centerLine(T:Stage['T'],median:number[][]) {
  const points=median.map(([u,v])=>new T.Vector3(xOf(u),yOf(v),0))
  const path=new T.CurvePath<InstanceType<typeof T.Vector3>>()
  for(let j=1;j<points.length;j++)if(!points[j].equals(points[j-1]))path.add(new T.LineCurve3(points[j-1],points[j]))
  return path
}

function draw(a:Stage,glyph:Glyph,names:string[],pinyin:string,word:string) {
  const {T,solid,label}=a
  const x=-2.15,y=.27,r=2.2,n=names.length
  a.box(x,y,-.15,2*r,2*r,.18,0x164947,0,'田字格')
  a.path([[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r],[x-r,y-r]],green,0,.022,'田字格')
  for(let j=-7;j<7;j++){
    const d=j*r/7
    a.path([[x+d,y],[x+d+.17,y]],0x61a59c,0,.014,'横中线')
    a.path([[x,y+d],[x,y+d+.17]],0x61a59c,0,.014,'竖中线')
  }
  label(pinyin,[2.25,2.25],0,.66,'#9ee7da')
  label(word,[2.25,1.44],0,.84)
  a.captions(a.labels,-2.64)
  const pen=a.group(0,0,0,1,'沿笔画中线运笔')
  const tip=solid(new T.ConeGeometry(.11,.34,8),cream,[0,.17,0],0)
  tip.rotation.z=Math.PI
  pen.add(tip,a.drum(0,.8,0,.11,.96,gold),a.drum(0,1.3,0,.115,.1,navy),a.drum(0,1.43,0,.11,.16,red))
  pen.rotation.set(.56,0,-.57)

  const shapes=glyph.strokes.map(path=>outline(T,path))
  const cols=Math.min(n,3),rows=Math.ceil(n/cols)
  // 小字逐步累积，点击任一笔可停在该笔的收笔处。
  shapes.forEach((geo,i)=>{
    const note=`第 ${i+1} 笔 · ${names[i]}`
    const tileX=2.47+(i%cols-(cols-1)/2)*1.39
    const tileY=-.59+((rows-1)/2-Math.floor(i/cols))*1.03
    const tile=a.group(tileX,tileY,0,0,note)
    const end=(i+1)/n
    tile.userData.trace=end
    tile.add(a.box(0,0,-.09,1.24,.94,.1,0x173e42))
    for(let j=0;j<=i;j++){
      const part=solid(shapes[j],i===j?gold:0x8eb7ae,[0,0,j*.025],0)
      part.scale.setScalar(.216)
      tile.add(part)
    }
    const number=label(String(i+1),[tileX-.47,tileY+.28,.23],0,.255,'#a4d5d0')
    number.userData.trace=end
    number.userData.note=note

    const z=.06+i*.022
    const ghost=solid(geo,0x417772,[x,y,z],0,note)
    const ink=solid(geo,cream,[x,y,z],1,note)
    const focus=solid(geo,sky,[x,y,z],2,note)
    const path=centerLine(T,glyph.medians[i])
    const tube=new T.TubeGeometry(path,72,.083,8,false)
    const trace=solid(tube,gold,[x,y,.41],1,note)
    for(const obj of [ghost,ink,focus,trace])obj.userData.trace=end
    a.actions.push((s,t)=>{
      const p=s===0?0:s===2?n:Math.round(t*n*1e5)/1e5
      const u=p-i
      ghost.visible=s===1 && u<1
      ink.visible=s===0 || u>=1 && !(s===2 && i===n-1)
      focus.visible=s===2 && i===n-1
      focus.position.z=z+.54*Math.sin(Math.PI*t)
      trace.visible=s===1 && u>=0 && u<1
      ink.scale.setScalar(1)
      focus.scale.setScalar(1)
      trace.scale.setScalar(1)
      if(s===0)ink.position.z=z+(1-t)*(n-i)*.16
      else ink.position.z=z
      tile.position.z=s===1 && Math.ceil(p)===i+1 ? .35 : 0
      pen.visible=s===1 && !Number.isInteger(p)
      if(trace.visible){
        tube.setDrawRange(0,Math.floor(u*72)*8*6)
        const point=path.getPointAt(u)
        pen.position.set(x+point.x,y+point.y,.52)
        pen.scale.setScalar(1)
      }
    })
  })
}

// 第 109 页列出笔画名称，这里另选例字，笔次从 1 开始。
function stroke(name:string,c:Character,position:number,move:string,check:string):Entry {
  const num='一二三四五六七八九'[position-1]
  return ['笔画 · '+name,'找一找 '+c+'字的第'+num+'笔是'+name+'。','运笔 '+move,'辨认 '+check,
    a=>strokeDemo(a,c,position-1,name)]
}

type Character=keyof typeof data.glyphs
export const strokeTable:Entry[]=[
  stroke('横','十',1,'左边落笔，向右行笔，末端稍停。','竖还没写，先看横从格子中间穿过。'),
  stroke('竖','上',1,'从上向下写，保持竖直。','长横托住这根竖的下端。'),
  stroke('撇','人',1,'从上向左下舒展，末端渐渐提起。','左边的撇和右边的捺撑起人字。'),
  stroke('点','六',1,'左上轻轻起笔，向右下按一按。','顶上的点正对下边两笔之间的空隙。'),
  stroke('捺','大',3,'向右下行笔，逐渐加重，再向右出锋。','捺和左边的撇方向不同，两个收笔处相隔很远。'),
  stroke('提','虫',5,'从左下向右上写，越写越轻。','看清提的尖端朝上，右边还要留地方写点。'),
  stroke('横折','口',2,'先向右写横，再向下折，转角处不抬笔。','上边和右边连成一笔，口字一共三笔。'),
  stroke('横撇','水',2,'短横向右，再折向左下写撇。','左边的横撇是一笔，右边的撇和捺是两笔。'),
  stroke('横钩','你',4,'先写短横，到右端向左下轻轻钩出。','横钩在小字的上方，钩不能拖得太长。'),
  stroke('竖折','山',2,'先向下写竖，在底部折向右写横。','左边和底边是同一笔，转折处有个角。'),
  stroke('竖弯','西',5,'先向下，圆圆地转向右，平稳收笔。','框里这笔没有钩，和儿字右边比一比。'),
  stroke('竖提','长',3,'向下写竖，停一下，向右上写提。','竖提穿过横，提的尖端朝向右边。'),
  stroke('竖钩','小',1,'竖直向下，到了底部向左上方钩。','左撇和右点分别写在竖钩两边。'),
  stroke('撇折','云',3,'先向左下写撇，再折向右上。','这一笔藏在两横下面，收笔处旁边还有一点。'),
  stroke('撇点','女',1,'先撇向左下，不抬笔，再向右下写长点。','看清第一笔转了方向，别把它分成两笔。'),
  stroke('弯钩','了',2,'略向右鼓起，弯着向下写，再向左上钩。','和小字的竖钩相比，这一笔中间是弯的。'),
  stroke('斜钩','我',5,'从上向右下斜着写，末端向上钩。','斜钩横跨右半边，左边的竖钩却是直的。'),
  stroke('卧钩','心',2,'先向右下，顺势向右平躺，末端向上钩。','这笔像一张小吊床，三点分布在它周围。'),
  stroke('横折折','凹',2,'向右写横，折向下，再折向右。','连折两次，小小的台阶落进凹字中间。'),
  stroke('横折弯','朵',2,'先横后折向下，再圆转向右。','这一笔在木字上方，弯过去就收笔，不钩。'),
  stroke('横折提','说',2,'写短横，折向下写竖，再向右上提。','加上第一点，正好组成言字旁。'),
  stroke('横折钩','月',2,'先写横，再向下折，末端向左上钩。','横折钩守住右边，框里能放两横。'),
  stroke('横斜钩','飞',1,'写横后转向右下，斜着伸出去再向上钩。','斜着的长段像滑梯，撇和点在右边。'),
  stroke('竖折折','鼎',6,'从左边向下，折向右，再折向下。','目字左下方的这一笔先短后长，中间连着一小横。'),
  stroke('竖折撇','专',3,'向下略斜，折向右，再折向左下撇出。','前半段穿过两横，收笔是撇，后面另写一点。'),
  stroke('竖弯钩','儿',2,'向下写竖，圆转向右，末端向上钩。','先和西字里面的竖弯比一比，这里多了钩。'),
  stroke('横折折折','凸',4,'从顶端向右，折向下、向右、再向下。','数一数，三个转角连成一笔，写出了右边的台阶。'),
  stroke('横折折撇','及',2,'先写横，向左下折，再向右折，最后向左下撇出。','认准两段向左下的线，末尾没有钩。'),
  stroke('横折弯钩','九',2,'横过来，折向下，弯向右，最后向上出钩。','前面转折有角，后面转弯圆润。'),
  stroke('横撇弯钩','队',1,'短横后向左下撇，再向右下弯，末端向左钩。','看左耳旁，弯钩旁边那根竖要另起一笔。'),
  stroke('竖折折钩','马',2,'先竖，折向右，再折向下，末端向左上钩。','下半部的两个转角和钩连在一起写。'),
  stroke('横折折折钩','乃',1,'先写横，向左下、向右、再向下折，最后钩出。','反复改变方向，写完钩才抬笔，整个字只有两笔。'),
]

function radical(name:string,left:Character,right:Character,first:number[],second:number[],shape:string,compare:string):Entry {
  return ['偏旁 · '+name,'找偏旁 '+left+'和'+right+'都有'+name+'。','拆开看 '+shape,'合起来 '+compare,
    a=>{splitGlyph(a,left,first,-2.24);splitGlyph(a,right,second,2.24);a.captions()}]
}

// 第 110 页的偏旁。左右两字分别指定笔次，如国字框末横要等内框写完。
export const radicalTable:Entry[]=[
  radical('单人旁','作','件',[1,2],[1,2],'先撇后竖，撇和竖靠在字的左边。','把作业的作和一件的件放在一起，左边相同，右边不同。'),
  radical('八字头','公','分',[1,2],[1,2],'左边一撇，右边一捺，顶上留条缝。','公园的公下面是撇折和点，分开的分下面是刀。'),
  radical('人字头','今','会',[1,2],[1,2],'撇和捺在上面相接，下面留出空间。','今天的今和开会的会都有这个屋顶，和八字头比一比。'),
  radical('斜刀头','兔','鱼',[1,2],[1,2],'先撇再横撇，斜斜地盖在上方。','兔子的兔和小鱼的鱼，帽子相同，下面的部分不同。'),
  radical('包字头','包','句',[1,2],[1,2],'撇在左上，横折钩从上边绕向右边。','包里有个巳，句里有个口，外面都没有封底。'),
  radical('倒八','关','前',[1,2],[1,2],'点和短撇在上面，好像把八倒了过来。','看关门的关和前后的前，头两笔下面都有一横。'),
  radical('言字旁','说','语',[1,2],[1,2],'上面一点，下面一笔横折提。','说话的说和语言的语，都和表达有关。'),
  radical('双耳旁','院','队',[1,2],[1,2],'先写横撇弯钩，后写竖，靠在左边。','院子的院右边是完，队伍的队右边是人。'),
  radical('提土旁','地','场',[1,2,3],[1,2,3],'看左边的土，最后一横换成向上的提。','地面的地和操场的场，都给右边留出位置。'),
  radical('提手旁','把','打',[1,2,3],[1,2,3],'横、竖钩、提，三笔写在左边。','用手把门打开，把和打这两个动作都能用手来做。'),
  radical('草字头','莲','花',[1,2,3],[1,2,3],'上面一横，接着两竖，像两棵小草。','莲花的两个字都有草字头，下面一个是连，一个是化。'),
  radical('口字旁','叶','喝',[1,2,3],[1,2,3],'口在左边要写得小一些，位置略靠上。','树叶的叶和喝水的喝都有口字旁，只有喝表示嘴巴的动作。'),
  radical('国字框','国','回',[1,2,8],[1,2,6],'左竖和横折先围住里面，末横最后封底。','国字框里放玉是国，放口是回。'),
  radical('三撇','影','彩',[13,14,15],[9,10,11],'三个撇在右边排开，最下面一撇伸得远。','影子的影左边是景，彩色的彩左边是采。'),
  radical('反犬旁','狗','猫',[1,2,3],[1,2,3],'撇、弯钩、撇，弯钩在两个撇之间。','小狗和小猫都是动物，找一找它们名字左边相同的部分。'),
  radical('折文','夏','冬',[8,9,10],[1,2,3],'先写撇，再写横撇和捺，向两边张开。','夏天的夏把折文放在下面，冬天的冬却放在上面。'),
  radical('门字框','闪','问',[1,2,3],[1,2,3],'一点、一竖、一笔横折钩，下面敞开。','门里站个人是闪，门里添个口是问。'),
  radical('三点水','江','流',[1,2,3],[1,2,3],'从上往下找，前两笔是点，最后一笔向上提。','江水的江和流动的流都带着水，最下面一笔别写成点。'),
  radical('宝盖头','家','它',[1,2,3],[1,2,3],'顶上一点，左边一点，再用横钩盖住下面。','看回家的家和它们的它，屋顶的点都在中间。'),
  radical('走之底','进','这',[5,6,7],[5,6,7],'点、横折折撇、捺，长长的捺托住里面。','进来的进先写井，这里的这先写文，最后再写走之底。'),
  radical('女字旁','奶','妹',[1,2,3],[1,2,3],'撇点、撇、提，女字放左边时变窄。','奶奶的奶右边是乃，妹妹的妹右边是未。'),
  radical('绞丝旁','绿','红',[1,2,3],[1,2,3],'连写两个撇折，再向右上提。','绿色的绿和红色的红，左边都像拧在一起的丝线。'),
  radical('木字旁','树','桥',[1,2,3,4],[1,2,3,4],'木字在左，最后一笔从捺变成点。','树木的树和小桥的桥，左边都能找到变窄的木。'),
  radical('日字旁','晚','明',[1,2,3,4],[1,2,3,4],'日字靠在左边，里面只有一道短横。','看晚上的晚和明亮的明，明字右边还能找到月。'),
  radical('月字旁','朋','服',[1,2,3,4],[1,2,3,4],'先撇再横折钩，里面有两道短横。','朋友的朋有两个月，衣服的服只有左边是月。'),
  radical('四点底','点','黑',[6,7,8,9],[9,10,11,12],'四个点排在下面，左边第一点朝左下。','雨点的点和黑色的黑，数一数底下各有几个点。'),
  radical('禾字旁','秋','和',[1,2,3,4,5],[1,2,3,4,5],'木字旁上面加一小撇，右下收成点。','秋天的秋右边是火，和平的和右边是口。'),
  radical('穴字头','空','穿',[1,2,3,4,5],[1,2,3,4,5],'宝盖头下面还有一撇一点，一起盖在上面。','天空的空下面是工，穿衣的穿下面是牙。'),
  radical('竹字头','笔','答',[1,2,3,4,5,6],[1,2,3,4,5,6],'左边撇、横、点，右边再来一组。','毛笔的笔和回答的答，竹字头下面分别是毛和合。'),
]

function strokeDemo(a:Stage,c:Character,index:number,name:string){
  const {T,solid}=a
  const glyph=data.glyphs[c]
  const parts=glyph.strokes.map(path=>outline(T,path))
  const focus=parts[index]
  focus.computeBoundingBox()
  const bounds=focus.boundingBox!
  const mid=bounds.getCenter(new T.Vector3())
  const size=bounds.getSize(new T.Vector3())
  const zoom=Math.min(2.9,3.44/Math.max(size.x,size.y))
  const x=2.13-mid.x*zoom,y=.25-mid.y*zoom
  parts.forEach((geo,i)=>{
    const item=solid(geo,i===index?gold:cream,[-2.23,.25,i*.019],0,`${c} · 第 ${i+1} 笔${i===index?' · '+name:''}`)
    if(i===index)a.animate(0,u=>item.position.z=i*.019+.82*Math.sin(u*Math.PI))
  })
  const path=centerLine(T,glyph.medians[index])
  const tube=new T.TubeGeometry(path,96,.066,8,false)
  const guide=solid(focus,0x42716d,[x,y,0],0,name)
  const ink=solid(tube,gold,[x,y,.4],1,name+' · 行笔')
  const complete=solid(focus,sky,[x,y,0],2,name+' · 收笔')
  const ball=a.ball(0,0,.65,.12,red,1,'笔尖')
  const start=path.getPointAt(0)
  a.ball(x+start.x*zoom,y+start.y*zoom,.52,.09,green,0,'起笔')
  a.label(name,[2.13,2.49],0,.51,'#ffe39a')
  a.actions.push((s,t)=>{
    guide.visible=s!==2
    ink.visible=s===1
    guide.scale.setScalar(zoom)
    ink.scale.setScalar(zoom)
    complete.scale.setScalar(zoom)
    complete.position.z=.52*Math.sin(Math.PI*t)
    tube.setDrawRange(0,Math.floor(t*96)*8*6)
    const point=path.getPointAt(s===1?t:1)
    ball.position.set(x+point.x*zoom,y+point.y*zoom,.65)
  })
  a.captions()
}

function splitGlyph(a:Stage,c:Character,indices:number[],x:number){
  const part=a.group(x,.24,0,0,c+' · '+indices.map(i=>'第'+i+'笔').join('、'))
  const rest=a.group(x,.24,0,0,c+' · 剩下的部分')
  data.glyphs[c].strokes.forEach((path,i)=>{
    const selected=indices.includes(i+1)
    const stroke=a.solid(outline(a.T,path),selected?gold:cream,[0,0,.016*i],0)
    if(selected)part.add(stroke)
    else rest.add(stroke)
  })
  // 使用部件相对位置决定拆分方向，遇到国字框等包围结构时沿深度拉开。
  const center=(obj:typeof part)=>new a.T.Box3().setFromObject(obj).getCenter(new a.T.Vector3())
  const delta=center(part).sub(center(rest))
  const dx=Math.abs(delta.x)>.6 ? Math.sign(delta.x)*.44 : 0
  const dy=Math.abs(delta.y)>.6 ? Math.sign(delta.y)*.61 : 0
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1-t
    part.position.set(x+dx*u,.24+dy*u,.3+u)
    part.rotation.y=(x>0?-1:1)*(.12+.65*u)*u
    rest.position.set(x-dx*u,.24-dy*u,-.56*u)
    rest.rotation.y=-part.rotation.y*.35
    if(s===2)part.position.z+=.25*Math.sin(Math.PI*t)
  })
  a.label(c,[x,2.43],2,.58,'#91f2d2')
}

export function revealCharacter(a:Stage,c:Character,focus:number|number[]=0,x=-2.3,phase=1){
  const strokes=data.glyphs[c].strokes
  strokes.forEach((path,i)=>{
    // 正数突出开头几笔，负数突出末尾几笔，和讲稿中的部件对应。
    const highlight=Array.isArray(focus)?focus.includes(i+1):focus>0 ? i<focus : i>=strokes.length+focus
    const part=a.solid(outline(a.T,path),highlight?gold:cream,[x,.34,0],phase,c+' · 第 '+(i+1)+' 笔')
    a.animate(phase,u=>{
      const t=Math.min(1,Math.max(0,u*2-i/strokes.length))
      part.visible=t>0
      part.scale.setScalar(.81*t)
      part.position.z=.016*i+(1-t)*1.6+(highlight ? .52*Math.sin(Math.PI*u):0)
      part.rotation.y=(1-t)*1.4
    })
  })
}
