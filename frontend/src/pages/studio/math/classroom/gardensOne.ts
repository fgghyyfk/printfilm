import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { revealCharacter } from './writingOne.ts'
import { bird, fish, pony } from './recognitionPinyin.ts'

type Stage=Parameters<LessonScene>[0]
type Character=Parameters<typeof revealCharacter>[1]

export const gardens:[string,Entry[]][]=[
  ['第1单元',[
    ['从数片到猜出雪花','数一数 一片，两片。再往上数，落下的白片越来越多。','找线索 它们从天上落下来，碰到白白的芦花就很难分清了。','猜一猜 想一想，什么东西又轻又白，从天上落下来？谜底是雪花。',flakes],
    ['辨字 · 人和天','先看 人字由一撇一捺组成，两笔向两边展开。','再看 天字上面多了两横，撇从上横起笔。','组词 一个人，一片天。分别指出哪个字有两横。',contrast('人','天',2,'人们','天空')],
    ['辨字 · 口和田','外框 口字里面是空的。','里面 田字里面多了相交的一横一竖，像田埂把土地分开。','组词 张口的口，田地的田。数数田里面有几个小格子。',contrast('口','田',0,'开口','水田')],
    ['辨字 · 日和目','数横 日字外框里面有一横。','再数 目字框里有两横，整个字也更瘦长。','联想 太阳和日有关，眼睛和目有关。指一指目光的目。',contrast('日','目',0,'日出','目光')],
    ['先撇后捺的笔顺','起笔 先看八字两笔的起点，它们没有连在一起。','行笔 第一笔向左下写撇，再向右下写捺。','迁移 看禾字的最后两笔。它们也是先撇后捺。',slashes],
    ['咏鹅里的颜色','白毛 看水上浮着的大白鹅，找出白色的羽毛。','绿水 低头看水面，绿色的水衬着白色的鹅。','红掌 水下还有一双红脚掌。请按顺序说出三种颜色。',goose(false)],
    ['咏鹅里的浮与拨','弯颈 白鹅把脖子弯起来，仰头鸣叫。','浮起 身体停在水面上，这个动作可以用浮来形容。','拨动 水下脚掌向后划，水面出现波纹。拨和浮写的是不同动作。',goose(true)],
    ['听清一句指令再行动','听清 先听完整句话，再行动。请把左边的红球放到圆盘里。','分辨 看清颜色和位置。右边也有球，可它是蓝色的。','执行 让红球进盘。换你发一条清楚的指令，试试让同伴移动蓝球。',instructions(false)],
    ['按先后顺序执行两件事','第一步 听完整句话。先把铅笔放进笔盒，再合上书。','第二步 笔已放好，接下来把书合上。','复述 回想两件事，试着用先和再把它们说清楚。',instructions(true)],
    ['窗花里的形象和想象','观察 一张红纸展开，先看轮廓，再猜窗花像什么。','联想 摇摆的尾巴、圆圆的眼睛，原来是条鱼。','续说 窗花还可以剪出花朵和小动物。挑一个形象，说说它会做什么。',paperFish],
  ]],
  ['第2单元',[
    ['拼音本封面上的信息','学校 先找到校名，学校是我们一起学习的地方。','班级 再找年级和班级。同一所学校可以有很多班。','姓名 最后填自己的姓名。核对三处，就能认出自己的本子。',cover],
    ['同一音节换声调','三声 先读打球的打，声音先降下来，再升上去。','四声 再读大小的大，声音从高处往下落。','辨义 打球，大球。声母和韵母相同，声调变了，意思也变了。',tones('dǎ','dà',3,4)],
    ['第一声和第三声的区别','一声 摸一摸的摸，单独读时声音高而平。','三声 再读抹粉的抹，先降后升。','练习 比一比鼻子的鼻和铅笔的笔，听听哪个字读第三声。',tones('mō','mǒ',1,3)],
    ['左右转身分清两个声母','找竖 看笔的声母，竖在左边，半圆在右下方。','翻转 翻过来以后，竖在右边，半圆转到左下方，像大的声母。','应用 读蜡笔、大米。指出笔和大各用哪个声母。',letterPair(false)],
    ['上弯和下弯的声母','上弯 读一读扶手的扶，字母上面向右弯。','下弯 再看踢球的踢的声母，弯在下面，方向也向右。','比较 看横线在什么位置。把这两个声母分别放进扶和踢里读。',letterPair(true)],
    ['按照韵母给汉字分组','第一组 他、八、马。听末尾，嘴巴张得大。','第二组 七、地、你。嘴角向两边展开。','第三组 目、土、足。嘴唇拢圆。这三组的韵母各不相同。',rhymeGroups],
    ['画中的远近与动静','远近 远处看得见青山，近处却听不见画里的流水。','时间 季节变了，画里的花还在原处。','推断 人走近，画里的鸟也不飞。这些反常的线索告诉我们，眼前是一幅画。',painting],
    ['白菜与菜籽的两种选择','比较 一边是已经长好的白菜，一边是一小包菜籽。','经过 想让菜籽变成白菜，还要播种、浇水、照料。','结果 看两边有什么变化。试着按选择、行动和结果把故事讲给家人听。',seeds],
  ]],
  ['第3单元',[
    ['看课程表找一节课','列 先沿着星期一、星期二找到星期三这一列。','行 再从左边找到第二节这一行。','交点 一行和一列相交的位置就是答案。星期三第二节是语文课。',schedule],
    ['用小棒摆声母','摆竖 先竖着放一根小棒。','加圆 再把圆环放到竖棒的右下方，像笔字的声母。','移动 把圆环移到右上方，像跑字的声母。移动前后哪里变了？',buildLetter],
    ['平舌和翘舌成对听','第一对 先读字，再读纸。第二个字的舌尖要翘起。','第二对 读擦和插，注意开头舌尖的位置。','第三对 读四和是。声调相同，舌尖位置不同。',tonguePairs],
    ['拼音指令变成生活动作','读词 看第一个词，读刷牙，想一想手怎样动。','换词 看第二个词，读拖地，把动作换到地面上。','猜词 看到两手向上拉的动作，猜一猜，是在拔什么？读拔萝卜。',motions],
    ['一座山和一棵树','找山 先找画面中高高隆起的山，数山可以用座。','找树 再找枝叶茂密的树，数树可以用棵。','完整说 把数量和事物连着说，一座山，一棵树。',measure(false)],
    ['数鸽子和花的量词','数鸟 从左到右找出四只鸽子，数鸟可以用只。','数花 再看草地，按先上后下的顺序数出七朵花。','换说 一只鸽子，一朵花。换个数量，再说完整。',measure(true)],
    ['带一的成语怎样用','相同 两只小鼓形状、大小和颜色都相同，可以说一模一样。','专心 只专心读手里的书，可以说一心一意。','唯一 一群蓝球里只有一颗金球。独一无二强调没有第二个相同的。',idioms],
    ['问谁会做和怎样做','问谁 谁能飞？鸟儿会飞。回答时说清是谁。','问怎样 小鱼怎样游？留意它摆动的尾巴。','分清问题 说小马会跑，回答了谁会跑。再看看四条腿，试着回答怎样跑。',animals],
  ]],
  ['第4单元',[
    ['从上午到晚上','上午 太阳升起以后，小朋友到学校上课。','下午 过了中午，太阳慢慢向西边移动。','晚上 天暗下来，月亮出现在画面里。按时间顺序说说你的一天。',day],
    ['跨月和跨年的前后关系','本月 从十二月出发，前一个月是十一月。','下月 向后走一个月，到了下一年的一月。','年份 十二月和紧接着的一月不在同一年。试着说出今年、明年和去年的关系。',months],
    ['韵母次序不能颠倒','起音 一起读写和雷，听听哪个字的韵母从衣的音开始。','换序 调换两个字母的顺序，开头的口形也变了。','巩固 读球和吹。看看球的韵母，带点的字母在前。再看吹，两个字母的顺序正好反过来。',vowels],
    ['为秋游挑选物品','想需要 出门会口渴，先找水壶。太阳晒，可以带帽子。','看天气 如果预报会下雨，别忘了雨伞。','说理由 想想还需要什么。请用我想带什么、因为怎样，说一句完整的话。',trip],
    ['围绕车字组成词语','前面加字 给车的前面加上火，可以说火车。','后面加字 给车的后面加上站，就成了车站。','动作 把上放到车前面，组成上车。说一说哪个词表示动作。',train],
    ['把拼音和熟悉的字连起来','读音节 看门旁边的拼音，先试着拼读。','补词 门口的口，能让这个词完整。','再试 生日的日，题目的目，框里一横还是两横？',fillWords],
    ['一粒米从哪里来','田间 太阳当头，农人在田里给庄稼除草。','收获 稻谷成熟后，还要经过收割、加工，才有碗里的米。','体会 想想每粒米背后的辛苦。读悯农时，为什么要从田里写到餐桌？',harvest],
    ['窗内窗外的声音','窗内 老师读一句，同学们跟着读一句。','窗外 风吹树叶，小鸟也叫起来。听，哪两种声音像在一问一答？','想象 把风想成老师，把小鸟想成学生。再找一组声音，编一句有趣的话。',echo],
  ]],
]

function flakes(a:Stage){
  for(const i of range(8)){
    const x=-3.56+i
    a.rod([x-.28,-1.81,0],[x,-.13,0],.039,green,1,'芦苇')
    const flower=a.ball(x,-.11,0,.24,cream,1,'白色芦花')
    flower.userData.scale.set(.71,2.12,.89)
  }
  for(const i of range(10)){
    const x=-3.12+i%5*1.56,y=1.8-Math.floor(i/5)*1.11
    const flake=a.group(x,y,.32,0,'第 '+(i+1)+' 片')
    for(const j of range(3)){
      const arm=a.box(0,0,0,.056,.62,.061,cream)
      arm.rotation.z=j*pi/3
      flake.add(arm)
    }
    a.animate(0,t=>flake.visible=t*10>=i)
    a.animate(1,t=>{flake.position.y=y*(1-t);flake.position.x=x+Math.sin(t*pi*2+i)*t*.48;flake.rotation.z=3*t})
  }
  a.label('雪花',[0,1.72],2,.74)
  a.captions()
}
function contrast(left:Character,right:Character,focus:number,w1:string,w2:string):LessonScene{
  return a=>{
    revealCharacter(a,left,0,-2.21,0)
    revealCharacter(a,right,left==='口'?[3,4]:left==='日'?[3,4]:focus,2.21,1)
    if(left==='日')for(const [x,y] of [[-3.29,.31],[1.12,.76],[1.12,.08]])a.ball(x,y,.33,.089,gold,1,'数框里的横')
    a.label(w1,[-2.21,-1.71],2)
    a.label(w2,[2.21,-1.71],2)
    a.captions()
  }
}
function slashes(a:Stage){
  const points=[[[-1.9,1.58],[-2.28,.41],[-3.51,-.84]],[[-1.44,1.74],[-.98,.27],[-.22,-.74]]]
  for(const i of [0,1]){
    const p=points[i]
    a.ball(p[0][0],p[0][1],0,.137,gold,0,'起笔点')
    const [start,control,end]=p.map(([x,y])=>new a.T.Vector3(x,y,0))
    const line=new a.T.QuadraticBezierCurve3(start,control,end)
    const geo=new a.T.TubeGeometry(line,48,.112,8,false)
    a.solid(geo,cream,[0,0,0],1,i?'捺':'撇')
    a.animate(1,u=>geo.setDrawRange(0,Math.floor(48*Math.max(0,Math.min(1,u*2-i)))*48))
  }
  revealCharacter(a,'禾',-2,2.31,2)
  a.captions()
}
function goose(motion:boolean):LessonScene{
  return a=>{
    const g=a.group(-1.61,.16,0,0,'白鹅')
    const body=a.ball(0,0,0,.76,cream)
    body.scale.x=1.55
    const neck=new a.T.CatmullRomCurve3([[.65,.24],[1,.84],[.88,1.42],[1.22,1.69]].map(([x,y])=>new a.T.Vector3(x,y,0)))
    g.add(body,a.solid(new a.T.TubeGeometry(neck,36,.21,12,false),cream,[0,0,0],0),a.ball(1.29,1.69,0,.38,cream),
      a.ball(1.43,1.78,.34,.064,navy),a.box(1.79,1.66,0,.49,.17,.31,red))
    a.box(0,-1.04,-.61,8,1.29,.24,green,1,'绿水')
    a.actions.push((s,t)=>g.position.x=-1.61+(s===2?t:0)*(motion?2.71:1.61))
    for(const i of [-1,1]){
      const foot=a.group(i*.42,-.41,.34,2,'红掌')
      foot.add(a.drum(0,-.29,0,.073,.58,red),a.box(.19,-.59,0,.49,.12,.47,red))
      a.animate(2,t=>{foot.position.x=g.position.x+i*.42;foot.rotation.z=i*.72*Math.sin(t*6*pi)})
    }
    a.captions()
  }
}
function instructions(pen:boolean):LessonScene{
  return a=>{
    if(pen){
      a.box(-2.16,-.61,0,3.29,.62,.92,sky,0,'文具盒')
      const pencil=a.drum(-2.18,1.53,0,.12,2.67,gold,0,'铅笔')
      pencil.rotation.z=pi/2
      a.move(pencil,0,[-2.18,-.25,.14])
      a.box(2.59,-.73,0,1.73,.27,1.49,cream,0,'书页')
      const page=a.group(1.74,-.53,0,0,'书皮')
      page.add(a.box(.86,0,0,1.72,.15,1.53,green))
      a.animate(1,t=>page.rotation.z=pi*(1-t))
    }else{
      a.drum(0,-.82,0,1.22,.26,cream,0,'圆盘')
      const ball=a.ball(-2.62,.34,.18,.59,red,0,'红球')
      a.ball(2.62,.34,0,.59,blue,0,'蓝球')
      a.ring(-2.62,.34,.81,.83,gold,1,'左边')
      a.move(ball,2,[0,-.12,.09],1.31)
    }
    a.captions()
  }
}
function paperFish(a:Stage){
  for(const d of [-1,1]){
    const sheet=a.group(0,.17,0,0,'剪纸')
    const half=new a.T.Shape()
    half.moveTo(-2,0).quadraticCurveTo(-.41,2.13,1.41,.31).lineTo(2.61,1.12).lineTo(2.41,0).closePath()
    sheet.add(a.solid(new a.T.ExtrudeGeometry(half,{depth:.07,bevelEnabled:false}),red,[0,0,0],0))
    a.animate(0,t=>sheet.rotation.x=d===1?0:pi*(.12+.88*t))
  }
  a.ball(-1.13,.36,.15,.19,cream,1,'鱼眼')
  a.ball(-1.13,.36,.29,.098,navy,1,'鱼眼')
  a.captions()
}
function cover(a:Stage){
  a.box(0,.17,0,4.92,4.12,.29,blue,0,'拼音本')
  a.label('拼音本',[0,1.71,.31],0,.63)
  for(const [i,t] of ['学校　向阳小学','班级　一年一班','姓名　王小雨'].entries()){
    const y=.79-i*.89
    a.box(0,y,.23,4.14,.78,.11,cream,i,t)
    a.move(a.label(t,[1.43,y,.37],i,.41,'#1f4643'),i,[0,y,.37])
  }
  a.captions()
}
export function tones(one:string,two:string,first:number,last:number):LessonScene{
  return a=>{
    for(const [i,tone] of [first,last].entries()){
      const x=i?2.16:-2.16
      const p=(u:number)=>[x-1.56+3.12*u,tone===1?1.39:tone===2?-.36+1.87*u:tone===4?1.52-1.94*u:4.7*(u-.46)**2-.36,0]
      a.path(range(57).map(j=>p(j/56)),i?green:sky,i,.061,'第 '+tone+' 声')
      const ball=a.ball(0,0,0,.18,gold,i,'声调走向')
      a.animate(i,t=>ball.position.fromArray(p(t)))
      a.label(i?two:one,[x,-1.28],i,.81)
    }
    a.captions()
  }
}
function letterPair(curved:boolean):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const g=a.group(i?2.07:-2.07,.16,0,i,'声母')
      g.add(a.drum(0,0,0,.098,2.61,cream))
      if(curved){
        g.add(a.box(.03,i ? .56 : .23,0,1.27,.17,.18,cream))
        const hook=a.solid(new a.T.TorusGeometry(.47,.092,10,36,pi*.89),sky,[.47,i?-1.26:1.28,0],0)
        hook.rotation.z=i?pi:.11*pi
        g.add(hook)
      }else{
        g.add(a.solid(new a.T.TorusGeometry(.78,.093,10,46),gold,[.79,-.51,0],0))
        g.position.x=i?2.84:-2.84
      }
      a.animate(i,t=>g.rotation.y=curved?pi*(1-t):i*pi*t)
      a.label((curved?['f　扶','t　踢']:['b　笔','d　大'])[i],[i?2:-2,-1.83],2,.42)
    }
    a.captions()
  }
}
function rhymeGroups(a:Stage){
  for(const [i,words] of ['他八马','七地你','目土足'].entries()){
    const x=(i-1)*2.84
    a.drum(x,-1.15,0,1.16,.22,[sky,red,green][i],i,'相同韵母')
    a.label(['a','i','u'][i],[x,1.63],i,.79)
    for(const [j,c] of [...words].entries()){
      const target=x+(j-1)*.81
      a.move(a.ball(target,1.13,0,.35,[sky,red,green][i],i,c),i,[target,-.68,0],.16*j)
      a.label(c,[target,.17],i,.51)
    }
  }
  a.captions()
}
function painting(a:Stage){
  a.box(0,.24,-1.47,7.29,3.8,.23,wood,0,'画框')
  a.box(0,.24,-1.26,6.92,3.52,.13,cream)
  for(const x of [-2.01,-.54])a.solid(new a.T.ConeGeometry(1.23,2.33,7),green,[x,.46,-.65],0,'山')
  a.path(range(27).map(i=>[-3+i*.22,-.82+.11*Math.sin(i*.74),0]),blue,0,.079,'水')
  for(const i of range(6))a.ball(.45+.28*Math.sin(i*pi/3),-.09+.28*Math.cos(i*pi/3),0,.17,red,1,'花')
  const paintedBird=a.group(2.16,.38,0,0,'画上的鸟')
  paintedBird.add(a.ball(0,0,0,.4,navy),a.ball(.29,.35,0,.26,navy),a.box(.58,.36,0,.24,.11,.11,gold))
  a.move(a.actor(-3.97,-1.01,gold,2,'看画人',.69),2,[1.02,-.95,.9])
  a.captions()
}
function seeds(a:Stage){
  for(const x of [-2.08,2.08])a.box(x,-.97,0,3.41,.41,1.68,wood,0,'泥土')
  for(const i of [-1,0,1]){
    const x=2.07+i
    a.ball(x,-.74,0,.114,gold,0,'菜籽')
    const veg=a.group(x,-.78,0,1,'种出的白菜')
    veg.add(a.ball(0,.53,0,.39,cream))
    for(const d of [-1,1])veg.add(a.ball(d*.28,.43,0,.25,green))
    a.animate(1,t=>veg.scale.set(t,t*1.42,t))
  }
  a.ball(-2.08,-.04,0,.71,cream,0,'白菜')
  for(const d of [-1,1])a.ball(-2.08+d*.49,-.14,0,.39,green)
  a.label('白菜',[-2.08,1.61],0)
  a.label('菜籽',[2.08,1.61],0)
  a.captions()
}

function schedule(a:Stage){
  const cells=[['语文','语文','数学','语文','数学'],['数学','数学','语文','美术','语文']]
  for(const i of range(5)){
    const x=-2.08+i*1.56
    a.label('周'+'一二三四五'[i],[x,1.68],0,.46)
    for(const r of [0,1]){
      const y=.56-r*1.14
      a.box(x,y,0,1.47,.99,.15,i===2?blue:navy,0,cells[r][i])
      a.label(cells[r][i],[x,y,.22],0,.44)
    }
  }
  for(const i of [0,1])a.label('第'+'一二'[i]+'节',[-3.69,.56-i*1.14],0,.38)
  a.move(a.box(-2.08,1.33,.32,1.43,.061,.11,gold,0,'星期三'),0,[1.04,1.33,.32])
  a.move(a.box(-3.69,.17,.32,1.39,.061,.11,sky,1,'第二节'),1,[-3.69,-.98,.32])
  a.ring(1.04,-.58,.39,.69,gold,2,'周三第二节语文')
  a.captions()
}
function buildLetter(a:Stage){
  a.rod([-.84,-1.31,0],[-.84,1.97,0],.11,wood,0,'小棒')
  const ring=a.ring(2.97,-.44,0,.83,gold,0,'圆环',.099)
  a.move(ring,1,[0,-.44,0])
  a.animate(2,t=>ring.position.y=-.44+1.54*t)
  a.label('b',[-2.14,-.61],1,.68)
  a.label('p',[-2.14,1.23],2,.68)
  a.captions()
}
function tonguePairs(a:Stage){
  for(const [i,pair] of [['z　字','zh　纸'],['c　擦','ch　插'],['s　四','sh　是']].entries()){
    const x=(i-1)*2.92
    a.label(pair[0],[x,1.86],i,.47)
    a.label(pair[1],[x,-1.24],i,.47)
    a.path([[x-.98,.09],[x-.99,.71],[x-.47,1.12],[x+.93,1.14]],cream,i,.056,'上腭示意')
    a.box(x-.93,.51,0,.18,.62,.16,cream,i,'上门牙')
    const tongue=a.group(x+.66,-.04,0,i,'舌尖后移上翘')
    tongue.add(a.rod([0,0,0],[-1.32,.26,0],.14,red),a.ball(-1.32,.26,0,.144,red))
    a.animate(i,t=>{tongue.rotation.z=-.55*t;tongue.position.x=x+.66+.31*t})
  }
  a.captions()
}
function motions(a:Stage){
  a.box(-2.94,.12,0,1.73,.61,.34,cream,0,'牙齿')
  const brush=a.group(-3.41,.51,.29,0,'牙刷')
  brush.add(a.box(.46,0,0,1.52,.12,.18,sky),a.box(0,-.21,0,.61,.34,.22,cream))
  a.animate(0,t=>brush.position.x=-2.96+.48*Math.sin(5*pi*t))
  const mop=a.group(-.58,-.21,0,1,'拖把')
  mop.add(a.drum(0,1,0,.061,2.11,wood),a.box(0,0,0,1.11,.33,.6,sky))
  a.animate(1,t=>mop.position.x=.53*Math.sin(t*4*pi))
  a.box(2.9,-.83,0,2.15,.67,.66,wood,2,'泥土')
  const veg=a.group(2.9,-.26,0,2,'萝卜')
  const root=a.solid(new a.T.ConeGeometry(.42,1.12,14),red,[0,0,0],0)
  root.rotation.z=pi
  veg.add(root,a.ball(0,.76,0,.27,green))
  a.move(veg,2,[2.9,1,0])
  ;['shuā yá','tuō dì','bá luó bo'].forEach((w,i)=>a.label(w,[(i-1)*2.91,-1.59],i,.46))
  a.captions()
}
function measure(many:boolean):LessonScene{
  return a=>{
    if(many){
      for(const i of range(4))a.move(a.size(bird(a,-3.51+i*.73,.92,cream),.34),0,[-3.52+i*.73,.18,.16],.26)
      for(const i of range(7)){
        const x=.41+i%4*.94,y=i<4?1:-.54
        a.drum(x,y-.38,0,.04,.78,green,1,'花茎')
        for(const d of range(5))a.ball(x+.22*Math.cos(d*pi*.4),y+.22*Math.sin(d*pi*.4),0,.17,red,1,'花瓣')
        a.ball(x,y,.16,.141,gold,1,'花心')
      }
    }else{
      a.solid(new a.T.ConeGeometry(1.62,2.87,7),green,[-2.15,.41,0],0,'山')
      a.tree(2,-1,1,1.08)
    }
    a.label(many?'四只鸽子':'一座山',[-2.13,-1.64],2)
    a.label(many?'七朵花':'一棵树',[2.14,-1.64],2)
    a.captions()
  }
}
function idioms(a:Stage){
  for(const x of [-3.57,-2.35]){
    a.drum(x,.36,0,.51,.87,red,0,'鼓')
    a.drum(x,.83,0,.55,.093,cream)
  }
  a.actor(0,.49,sky,1,'专心读书')
  a.book(0,.51,.63,gold,1,'书').rotation.x=.69
  for(const i of range(5))a.ball(2.87+.79*Math.sin(i*pi*.4),.43+.79*Math.cos(i*pi*.4),0,.36,i===2?gold:blue,2,'找不同')
  a.captions(['一模一样','一心一意','独一无二'])
}
function animals(a:Stage){
  a.move(a.size(bird(a,-3.3,.24,blue),.69),0,[-2.38,.64,.11],.81)
  a.move(a.size(fish(a,-.42,.09),.71),1,[.51,.34,.19])
  a.move(a.size(pony(a,2.44,.21),.78),2,[3.17,.21,0],.31)
  a.captions(['飞','游','跑'])
}
function day(a:Stage){
  const sun=a.ball(-3.14,0,0,.61,gold,0,'太阳')
  a.box(0,-.71,0,7.82,.44,1.31,green)
  a.building(0,0,blue,0,'学校')
  a.actions.push((s,t)=>{
    const u=Math.min(1,(s+t)/2)
    sun.position.set(6.73*u-3.35,-.47+2.31*Math.sin(pi*u),-.79)
    sun.visible=s<2
  })
  a.move(a.ball(-2.21,-.18,0,.47,cream,2,'月亮'),2,[-2.21,1.62,0])
  a.captions()
}
function months(a:Stage){
  for(const i of [-1,0,1]){
    const x=i*2.91
    a.box(x,.17,0,2.36,2.61,.18,cream,0,'月历')
    a.box(x,1.35,.13,2.36,.42,.16,i===1?blue:red)
    a.label([11,12,1][i+1]+' 月',[x,.22,.26],0,.62,'#1f4241')
    a.label(i===1?'明年':'今年',[x,-.64,.26],2,.38,'#1f4241')
  }
  const hand=a.solid(new a.T.ConeGeometry(.22,.46,8),gold,[0,2.01,.24],0,'前后月份')
  hand.rotation.z=pi
  a.actions.push((s,t)=>hand.position.x=s===0?-2.91*Math.sin(t*pi):s===1?2.91*t:2.91)
  a.captions()
}
function vowels(a:Stage){
  for(const [i,letters] of ['ie','iu'].entries()){
    const phase=i*2
    const x=i?1.99:-1.99
    for(const d of [-1,1]){
      const orb=a.ball(x+d*.57,.31,0,.46,d<0?sky:gold,phase,'韵母中的字母')
      const txt=a.label(letters[(d+1)/2],[x+d*.57,.31,.56],phase,.61,'#172d38')
      a.animate(phase||1,t=>{
        const u=pi*t
        orb.position.set(x+d*.57*Math.cos(u),.31+d*.73*Math.sin(u),0)
        txt.position.copy(orb.position);txt.position.z=.56
      })
    }
    a.label(i?'qiú → chuī':'xiě → léi',[x,-1.36],phase,.49)
  }
  a.captions()
}
function trip(a:Stage){
  a.rounded(2.44,2.17,.32,.48,blue,-1.25,-.48,0)
  a.ring(0,.95,.18,.53,sky,0,'背带')
  const bottle=a.group(-3.17,.21,.47,0,'水壶')
  bottle.add(a.drum(0,0,0,.39,1.21,green),a.drum(0,.71,0,.26,.22,gold))
  a.move(bottle,0,[-.51,.69,.47],.76)
  a.drum(-2.16,-.83,0,.69,.11,red,0,'帽檐')
  a.ball(-2.16,-.76,0,.46,red,0,'帽子')
  const umbrella=a.group(2.73,.66,0,1,'雨伞')
  umbrella.add(a.drum(0,-.67,0,.071,1.84,wood),a.solid(new a.T.SphereGeometry(.99,24,12,0,pi*2,0,pi/2),gold,[0,0,0],0))
  a.move(umbrella,1,[1.55,.72,0])
  a.captions()
}
function train(a:Stage){
  for(const i of range(3)){
    const coach=a.group(-3.35+i*1.59,-.24,.17,0,'车厢')
    coach.add(a.box(0,0,0,1.51,1.16,.83,blue))
    for(const d of [-1,1])coach.add(a.box(d*.35,.17,.44,.53,.42,.05,sky),a.ball(d*.46,-.61,.29,.19,navy))
    a.move(coach,0,[-1.51+i*1.59,-.24,.13])
  }
  a.box(3.43,.38,0,.13,2.85,.18,wood,1,'站牌')
  a.label('车站',[3.43,1.79,.26],1,.47)
  a.move(a.actor(-3.62,-.26,gold,2,'上车',.67),2,[-1.54,-.23,.96],.24)
  a.label('火车',[0,1.29],0)
  a.captions()
}
function fillWords(a:Stage){
  for(const [i,g] of ['kǒu','rì','mù'].entries()){
    const x=(i-1)*2.8
    a.label(g,[x,1.72],i,.59)
    a.path([[x-.91,-.64],[x-.91,1.06],[x+.91,1.06],[x+.91,-.64],[x-.91,-.64]],cream,i,.062,'外框')
    for(const j of range(i))a.move(a.box(x,1.18,0,1.75,.116,.16,gold,i,'框里的横'),i,[x,i===1 ? .21 : .54-j*.69,0])
    a.label(['门口','生日','题目'][i],[x,-1.47],i)
  }
  a.captions()
}
function harvest(a:Stage){
  a.ball(-3.09,1.81,0,.49,gold,0,'太阳')
  a.actor(-2.93,-.33,sky,0,'劳动的人',.73)
  for(const i of range(4)){
    const x=-1.81+i*.54
    a.drum(x,-.29,0,.045,1.81,green,0,'稻秆')
    for(const j of range(3))a.ball(x+.1*j,.65-.1*j,.11,.123,gold,0,'稻穗')
  }
  a.solid(new a.T.CylinderGeometry(1.06,.62,.91,32),cream,[2.42,-.52,0],1,'碗')
  for(const i of range(12)){
    const rice=a.ball(-.52,.72,.33,.126,cream,1,'米粒')
    a.move(rice,1,[1.79+i%6*.25,.01+.21*Math.floor(i/6),.33],1+i*.071)
  }
  a.captions()
}
function echo(a:Stage){
  a.actor(-3.39,.29,blue,0,'老师')
  a.actor(-1.69,.14,red,0,'学生',.78)
  a.box(0,.19,0,.22,3.83,.31,wood,0,'窗框')
  a.tree(2.45,-1.46,1,1.26)
  a.size(bird(a,2.51,.34,navy),.64)
  for(const [i,x] of [-3.39,-1.69,1.1,2.51].entries()){
    const pulse=a.ring(x,1.35,.92,.49,gold,Math.floor(i/2),'谁在说话')
    a.animate(Math.floor(i/2),u=>pulse.scale.setScalar(.61+.67*Math.sin(Math.PI*Math.min(1,Math.max(0,u*2-i%2)))))
  }
  a.captions()
}
