import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { flag } from './chineseOne.ts'
import { bird } from './recognitionPinyin.ts'
import { outline } from './writingOne.ts'
import data from './hanziOne.json' with {type:'json'}

type Stage=Parameters<LessonScene>[0]

export const readCharacters:[string,Entry[]][]=[
  ['第6单元',[
    ['云雨雪风怎样配对','找天气 看到云，想想从云里落下的一颗颗水滴。云可以对雨。','接下句 雪花飘起来了，风车也转起来了。试着用雪对风。','拍节拍 跟着小球读，每组三拍，读到第三拍稍微停一停。再换你来接后面的词。',weatherPair],
    ['花树和鸟虫怎样配对','植物 先找一朵花，再找一棵树。花和树都是植物。','动物 看小鸟在找什么。小虫和小鸟都是动物，可以配成一对。','接对子 先说出前面的词，等同桌来接。花对什么？鸟对什么？',naturePair],
    ['山清水秀写的是什么','山清 远山轮廓清楚，青翠秀丽，想想山清的画面。','水秀 再看山下流动的水。水秀说的是水边景色好看。','节奏 读山清对水秀。两边各有两个字，把山清和水秀分别连起来读。',landPair(false)],
    ['从柳绿和桃红读颜色','柳绿 柳枝垂了下来。柳说的是树，绿说的是颜色。','桃红 桃花开了。指一指红写的是哪一种花的颜色。','对称 柳和桃相对，绿和红相对。想一想，白云和蓝天也能配对吗？',landPair(true)],
    ['听风虫红的韵脚','听风 风吹动风车。把风放在句子末尾，听最后的鼻音。','听虫 一只小虫爬过来。再读虫，留意收尾时舌头后面抬起来。','听红 桃花红。虫和红的韵母相同，和风一样都有后鼻音。试着把句末的字读得清楚些。',rhyme],
    ['辨字 · 田和力合成男','找上面 上面五笔合成一个田字，里面有相交的横竖。','找下面 下面是力，横折钩和撇伸到田的下方。','合起来 把田和力上下合在一起，就是男子的男。想想田间劳动要出力，用这个画面帮自己记字。',assemble('男',5,'田','力')],
    ['辨字 · 上小下大猜尖','上面 上边看起来像小，在这里中间一竖不带钩。','下面 下边是大，撇和捺向两边伸展开。','猜一猜 上面小，下面大，顶端细细的。看铅笔尖，记住尖的意思。',assemble('尖',3,'小','大')],
    ['辨字 · 小和土合成尘','上面 先找小。放在上面时，它的中间一竖也不带钩。','下面 下边是土，最后一横写得平稳。','联想 微小的土粒让人想到灰尘。看两部分合在一起，读尘土。',assemble('尘',3,'小','土')],
    ['辨字 · 两个人一前一后','一个人 先看左边的人，最后一笔变成了点。','另一个 右边还有一个人。想象两个人朝着同一个方向走。','合起来 一个人跟着另一个人，读跟从的从。把这个画面记在心里。',assemble('从',2,'人','人',true)],
    ['辨字 · 三个人合成众','上面 先找到最上面的人，撇和捺向两边伸展。','下面 下面的两个人并排站着。数数一共有几个人字。','理解 三个人字合成众。众表示许多，大家在一起就是众人。',assemble('众',2,'人','从')],
    ['辨字 · 三点水和目猜泪','左边 看左边的三个点，三点水常常提示这个字跟水有关。','右边 右边是目，想想身体的哪个地方可以用目来表示。','猜字义 眼睛里流出来的水是什么？就是眼泪。读泪，试着说说你是怎样猜到的。',assemble('泪',3,'氵','目',true)],
    ['辨字 · 草字头和田猜苗','上面 草字头在上，想想它常常和什么有关。','下面 下面是田。想象田里冒出小小的绿芽。','猜字义 刚刚长出来的小植物可以叫苗。说一说，禾苗和树苗有什么共同点？',assemble('苗',3,'艹','田')],
    ['辨字 · 不和正猜歪','上面 先认上面的不。它在这里表示否定。','下面 再看下边的正，想象竖直站好的铅笔。','猜字义 铅笔斜过去了，放得不正，就叫歪。把不和正连起来想，能猜到歪的意思。',assemble('歪',4,'不','正')],
    ['力气和双手怎么用','力气 一个小朋友抱起箱子，搬东西要用力气。','双手 左手和右手一起托住箱子。双就是两个，一双手有两只手。','说一句话 试着把力气和双手放进同一句话，说说箱子怎样上了桌。',lifting],
    ['尘土和金黄描写什么','尘土 地上有小小的土粒，风一吹，尘土飞起来了。','金黄 旁边成熟的谷穗像金子一样黄。金黄说的是颜色。','换一换 哪个词能放在稻穗前面说它的颜色？再找一样金黄色的东西。',dust],
    ['树林和森林的联系','一棵 一棵树还不能叫树林。','一片 许多树长在一起，形成一片树林。','比较 森林通常范围更大。读树林、森林，找出这两个词里共有的字。',grove],
    ['关心和开心里的心','发现 同学的书掉在地上了，有人停下来问，你还好吗？','帮助 帮同学把书捡起来，这就是关心同学。','感受 同学笑了，心里很开心。两个词里都有心，一个说怎样对人，一个说自己的心情。',caring],
    ['众人一条心的意思','独自 一个人搬不动一根长木头，怎么办？','一起 几个人一起托住木头，朝着同一个地方走。','结果 大家把木头架成小桥。这就叫一条心。课文用黄土变成金，夸大家齐心做事的力量。',teamwork],
    ['橡皮和尺子的不同用途','画线 贴着尺子的直边画一条线。尺子能帮我们把线画直。','改错 线的一头多画了一点。把橡皮移过去，擦掉这一段。','说用途 找一找哪个是尺子，哪个是橡皮。用它能帮我做什么来介绍一种文具。',eraser],
    ['笔袋里装什么','打开 打开笔袋，先找一找长长的铅笔。','放入 铅笔和小橡皮都能放进笔袋。','分清 笔袋装文具，书包装书本和笔袋。试着说说你的笔袋里还有什么。',pack(false)],
    ['转笔刀的名字怎么记','看笔尖 铅笔尖用久了，会变得又短又钝。','联想 读转笔刀。转说的是旋转的动作，笔说的是铅笔。','理解 对照两支笔尖，想一想转笔刀能帮铅笔做什么。再读一遍这个词。',tips],
    ['课本和作业本怎么分','课本 看图和文字，这本书上有要学习的课文，可以叫课本。','作业本 另一本有一行行空格，能用来写作业。','说清楚 两种本子用处不同。请用书包里有，还有，介绍这两样学习用品。',notebooks],
    ['文具怎样摆放整齐','观察 桌面上的文具有长有短，朝向也不一样。','整理 把长的文具摆在一起，短的橡皮放在旁边。','检查 看看铅笔和尺子有没有排齐。照着做一遍，再讲讲你的整理顺序。',tidy],
    ['我会自己整理书包','分类 把课本和作业本放在一起，先看看要带的东西齐不齐。','装书本 把书本放进书包的大口袋，书角放平。','装文具 笔袋放在容易拿到的地方。按先、再、最后的顺序说说自己做了什么。',pack(true)],
    ['把学习用品当朋友来写','认一认 书包里有几样宝贝，指一指课本和铅笔。','想一想 早上背起书包，文具也跟着小朋友一起出发。','仿说 课文说它们起得早，把文具当作朋友。你能用陪我说一句话吗？',companions],
    ['从中国到五星红旗','名称 先读中国。说一说，我们的国家叫什么名字？','观察 看国旗的颜色，再数左上角的一颗大星和四颗小星。','连说 一共五颗星。把中国、国旗、五星红旗连在一起，说成一句完整的话。',raiseFlag(0)],
    ['徐徐升起的徐徐','开始 看升旗前国旗在旗杆的什么位置。','移动 旗子平稳地往上升。用徐徐形容动作缓慢、从容。','运用 把徐徐换成慢慢，意思很接近。读到这里，声音也可以舒展开。',raiseFlag(1)],
    ['向着和望着有何不同','向着 身体转过去，面向正在升起的国旗。','望着 再抬起头，把目光投向高处的国旗。','比较 向着说的是身体的朝向，望着强调眼睛看向哪里。做一做，再读这两个词。',raiseFlag(2)],
    ['按旗子和同学的动作背诵','先看旗 开头先说国旗的名称。','再看变化 接着想想国旗升起、迎风飘扬的样子。','再看人 最后读到同学们立正、敬礼。按国旗、升旗、同学的次序试着背一遍。',raiseFlag(3)],
  ]],
]

function windmill(a:Stage,x:number,y:number,s:number){
  a.drum(x,y-.76,0,.067,1.92,wood,s,'风车支架')
  const hub=a.group(x,y,.27,s,'风吹转叶片')
  for(const j of range(4)){
    const v=j*pi/2
    const paddle=a.box(.56*Math.sin(v),.56*Math.cos(v),0,.39,.94,.07,[sky,gold,red,cream][j])
    paddle.rotation.set(.22,.11,-v+.29)
    hub.add(paddle)
  }
  hub.add(a.ball(0,0,.11,.153,navy))
  a.animate(s,t=>hub.rotation.z=-t*pi*3)
}
function weatherPair(a:Stage){
  for(const i of [-1,0,1])a.ball(-2.47+i*.56,1.44,0,i?.46:.72,cream,0,'云朵')
  for(const i of range(12)){
    const x=-3.54+i%4*.71
    a.move(a.ball(x,1.23,0,.088,sky,0,'雨滴'),0,[x,.61-Math.floor(i/4)*.54])
    a.move(a.ball(x+4.6,1.85,.52,.072,cream,1,'雪花'),1,[x+5.41,1.63-i%5*.47])
  }
  windmill(a,2.01,.61,1)
  for(const d of [-1,1])for(const i of range(3)){
    const beat=a.ball(2.28*d+.68*(i-1),-1.52,0,.19,i===1?red:gold,2,'一字一拍')
    a.animate(2,t=>beat.position.y=-1.52+.36*Math.sin(pi*Math.min(1,Math.max(0,t*6-(d===1?3:0)-i))))
  }
  a.captions()
}
export function blossom(a:Stage,x:number,y:number,s:number){
  a.drum(x,y-.68,0,.05,1.36,green,s,'花茎')
  for(const j of range(5)){
    const v=j*2*pi/5
    const petal=a.ball(x,y,0,.38,red,s,'花瓣')
    a.animate(s,t=>petal.position.set(x+.45*t*Math.sin(v),y+.45*t*Math.cos(v),0))
  }
  a.ball(x,y,.28,.27,gold,s,'花心')
}
function bug(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'虫')
  for(const i of range(5)){
    const part=a.ball(i*.31,0,0,.231,green)
    g.add(part)
    a.animate(s,t=>part.position.y=.134*Math.sin(t*6*pi+i))
  }
  g.add(a.ball(1.32,.05,.21,.057,navy))
  a.move(g,s,[x+.79,y])
}
function naturePair(a:Stage){
  blossom(a,-3.48,.29,0)
  a.tree(-1.58,-1.09,0,1.15)
  const guest=bird(a,3.62,.86,cream)
  guest.userData.phase=1
  guest.rotation.y=pi
  a.move(guest,1,[2.36,.62])
  bug(a,.92,-.79,1)
  for(const x of [-2.41,2.28])a.label('对',[x,-1.62],2)
  a.captions()
}
function landPair(color:boolean):LessonScene{
  return a=>{
    if(color){
      a.rod([-3.92,1.15,0],[-.64,1.84,0],.13,wood,0,'柳枝')
      for(const i of range(7)){
        const twig=a.group(-3.61+i*.47,1.25+i*.1,0,0,'绿柳')
        twig.add(a.drum(0,-1.12,0,.038,2.21,green))
        for(const j of range(4)){
          const bud=a.ball(.1,-.46-j*.45,0,.158,green)
          bud.scale.set(.48,1.62,.65)
          bud.rotation.z=.51
          twig.add(bud)
        }
        a.animate(0,t=>twig.rotation.z=.28*Math.sin(t*3*pi+i*.31))
      }
      for(const j of range(3))blossom(a,.99+j*1.28,j===1?1.11:.14,1)
    }else{
      for(const j of range(3)){
        const hill=a.solid(new a.T.ConeGeometry(1.04,j===1?3.01:1.79,8),green,[-3.11+j*1.06,j===1?.53:-.12,-.3],0,'山清')
        a.animate(0,t=>hill.rotation.y=t*.7)
      }
      for(const j of range(6))a.path(range(25).map(k=>[.38+.15*k,.89-j*.34+.18*Math.cos(k*.49+j),0]),j%2?blue:sky,1,.074,'水秀')
    }
    a.label(color?'柳绿':'山清',[-2.1,-1.55],2)
    a.label(color?'桃红':'水秀',[2.1,-1.55],2)
    a.captions()
  }
}
function rhyme(a:Stage){
  windmill(a,-2.79,.74,0)
  bug(a,-1.61,.34,1)
  blossom(a,2.78,.51,2)
  for(const [i,v] of ['fēng','chóng','hóng'].entries())a.label(v,[2.81*(i-1),-1.51],i,.57)
  a.captions(['风','虫','红'])
}
function assemble(c:keyof typeof data.glyphs,count:number,one:string,two:string,horizontal=false):LessonScene{
  return a=>{
    const parts=[a.group(-2.18,.26,0,0,one),a.group(2.18,.26,0,1,two)]
    data.glyphs[c].strokes.forEach((d,i)=>{
      const key=i<count?0:1
      parts[key].add(a.solid(outline(a.T,d),key?cream:gold,[0,0,.015*i],key))
    })
    for(const [i,p] of parts.entries()){
      const center=new a.T.Box3().setFromObject(p).getCenter(new a.T.Vector3())
      const dx=p.position.x-center.x,dy=p.position.y-center.y
      a.animate(2,t=>{
        p.position.set((1-t)*(dx+(i?2.11:-2.11)),.21+(1-t)*dy,0)
        p.rotation.y=(i?1:-1)*.41*Math.sin(pi*t)
        p.scale.setScalar(.84+.17*t)
      })
      a.label(i?two:one,[i?3.44:-3.44,-1.52],i,.63)
    }
    for(const d of [-1,1])a.path([[d*3.71,.34],[d*2.47,.34],[d*2.83,.68]],sky,2,.041,'合起来')
    a.captions([one,two,horizontal?'左右合成':'上下合成'])
  }
}
function lifting(a:Stage){
  a.actor(-1.84,.04,sky,0,'小朋友')
  a.box(2.14,-.27,0,2.97,.17,1.44,wood,0,'桌面')
  for(const x of [1.18,3.11])a.drum(x,-.94,0,.09,1.33,wood,0,'桌腿')
  const crate=a.box(-1.84,-1.19,.71,1.36,.91,.87,gold,0,'箱子')
  a.actions.push((s,t)=>crate.position.set(s===2?-1.84+3.87*t:-1.84,s===0?-1.19+.91*t:s===1?-.28:-.28+.58*t+.86*Math.sin(pi*t),.71))
  for(const d of [-1,1]){
    const ring=a.ring(-1.84+d*.51,-.34,1.28,.23,red,1,'手')
    a.animate(2,t=>ring.scale.setScalar(1-t))
  }
  a.captions()
}
function dust(a:Stage){
  a.box(-2.29,-.98,0,3.74,.36,1.24,wood,0,'土地')
  for(const j of range(24)){
    const x=-3.88+j%8*.35
    a.move(a.ball(x,-.76,.19,.061,0xf3b681,0,'小土粒'),0,[x+.81,-.52+(j*11)%17*.131],.31)
  }
  a.drum(1.71,-.01,0,.06,2.51,green,1,'禾秆')
  for(const j of range(11))a.ball(1.71+j*.144,1.33+.21*Math.sin(j*.51)-j*.061+.21*(j%2),0,.158,gold,1,'谷粒')
  a.move(a.ball(3.21,-1.43,-.61,.53,gold,2,'金黄色'),2,[3.21,-.33])
  a.captions()
}
function grove(a:Stage){
  const tree=a.tree(0,-1.36)
  a.animate(0,t=>tree.scale.setScalar(1.31*t))
  for(const i of range(4))a.tree((i<2?-1:1)*(.69+i%2*.76),-1.36,1,.79+i%2*.2)
  for(const i of range(18)){
    const item=a.tree(-3.88+i%9*.94,.13-Math.floor(i/9)*1.61,2)
    item.position.z=-1.83
    a.animate(2,t=>item.scale.setScalar((.58+.09*(i%4))*t))
  }
  a.captions()
}
function caring(a:Stage){
  a.actor(1.4,-.15,sky,0,'同学')
  a.move(a.actor(-3.44,-.15,gold,0,'我'),0,[-1.31,-.15],.26)
  a.move(a.book(-.25,-1.24,0,red,0,'书'),1,[.78,-.38,.61],.43)
  a.path(range(17).map(i=>[1.21+i*.024,.39-.084*Math.sin(i*pi/16),.42]),red,2,.024,'笑脸')
  a.label('你还好吗？',[-1.2,1.47],1)
  a.label('谢谢！',[1.64,1.47],2)
  a.captions()
}
function teamwork(a:Stage){
  a.box(-2.44,-1.41,0,4.03,.28,1.61,wood,0,'岸')
  a.box(3.72,-1.41,0,1.51,.28,1.61,wood,0,'岸')
  a.box(1.27,-1.73,0,3.47,.12,1.89,sky,0,'小河')
  const log=a.rod([-4.26,-1.04,.68],[-.32,-1.04,.68],.19,wood,0,'木头')
  a.actions.push((s,t)=>log.position.set(-2.29+(s===0?0:s===1?1.08*t:1.08+2.43*t),-1.04+(s===0?.1*Math.sin(pi*t):s===1?.61*t:.61*(1-t)),.68))
  for(const i of [-1,0,1]){
    const person=a.actor(-2.29+i*1.15,-.35,i===0?sky:gold,Math.abs(i),'合力搬木头',.76)
    a.move(person,1,[-1.21+i*1.15,-.35],.13)
  }
  a.captions()
}
function eraser(a:Stage){
  const ruler=a.box(0,.51,0,6.27,.78,.21,gold,0,'尺子')
  for(const j of range(25))ruler.add(a.box(-2.88+.24*j,.24,.13,.029,j%5?.16:.32,.04,navy))
  const line=a.box(-2.77,1.04,0,5.61,.061,.1,cream,0,'铅笔线')
  a.actions.push((s,t)=>{
    const size=s===0?t:s===1?1-.26*t:.74
    line.scale.x=size
    line.position.x=-2.77+size*2.805
  })
  a.move(a.box(3.08,1.14,.47,.61,.52,.54,red,1,'橡皮'),1,[1.71,1.14])
  a.label('尺子',[-1.49,-.79],2)
  a.label('橡皮',[1.72,-.79],2)
  a.captions()
}
function pencil(a:Stage,x:number,y:number,s:number,sharp=true){
  const pen=a.group(x,y,.59,s,'铅笔')
  pen.add(a.drum(0,0,0,.14,2.32,gold),a.drum(0,-1.14,0,.14,.27,red))
  pen.add(a.solid(new a.T.CylinderGeometry(sharp?.012:.12,.14,sharp?.53:.17,12),cream,[0,sharp?1.42:1.24,0],0))
  pen.add(a.ball(0,sharp?1.64:1.32,0,sharp?.038:.083,navy))
  return pen
}
function pack(bag:boolean):LessonScene{
  return a=>{
    const shell=a.group(1.92,-.15,.12,0,bag?'书包':'笔袋')
    shell.add(a.rounded(3.69,bag?3.39:1.91,.26,.31,blue,0,0,-.21))
    if(bag)shell.add(a.ring(0,1.61,-.24,.53,gold))
    const pocket=a.box(1.92,bag?-1:-.54,1.11,3.69,bag?1.77:1.16,.12,sky,0,'口袋')
    a.animate(0,t=>pocket.rotation.x=-.32*t)
    if(bag){
      for(const i of [0,1]){
        const book=a.book(-3.07+i*1.55,.16,.58,i?red:green,0,'课本和作业本')
        book.rotation.x=1.41
        a.move(book,1,[1.14+i*1.49,.31,.58],.91)
      }
      a.move(a.box(-2.31,-1.31,.47,2.34,.61,.44,gold,2,'笔袋'),2,[1.92,-.31,.86],.73)
    }else{
      const pen=pencil(a,-2.22,.34,0)
      pen.rotation.z=-pi/2
      a.move(pen,1,[1.72,.11,.45],.67)
      a.move(a.box(-2.54,-.66,.42,.69,.41,.46,red,0,'橡皮'),1,[.68,-.39,.47],.46)
      a.move(a.book(-2.31,1.29,0,green,2,'课本'),2,[-2.31,-.18,0])
    }
    a.captions()
  }
}
function tips(a:Stage){
  const old=pencil(a,-2.46,-.12,0,false)
  a.animate(0,t=>old.rotation.z=.86*(t-1))
  const tool=a.group(0,.23,0,1,'转笔刀')
  tool.add(a.rounded(1.38,1.73,.21,.56,blue,0,0,0),a.ring(0,.33,.67,.27,gold),a.ball(0,.33,.49,.24,navy))
  a.animate(1,t=>tool.rotation.y=t*2*pi)
  a.move(pencil(a,2.41,-.44,2),2,[2.41,-.12])
  a.captions()
}
function notebooks(a:Stage){
  for(const d of [-1,1]){
    const phase=d<0?0:1
    const page=a.group(d*2.11,.27,.06,phase,phase?'作业本':'课本')
    page.add(a.box(0,0,0,2.74,3.26,.22,cream),a.box(-1.39,0,0,.15,3.31,.27,d<0?red:sky))
    for(const i of range(phase?8:4))page.add(a.box(0,-1.16+i*.34,.16,2.31,.022,.06,blue))
    if(d<0)page.add(a.ball(-.64,.86,.26,.39,gold),a.solid(new a.T.ConeGeometry(.61,.92,6),green,[.39,.69,.21],0))
    a.animate(phase,t=>page.rotation.y=(1-t)*1.45)
    a.label(d<0?'课本':'作业本',[2.11*d,-1.74],2)
  }
  a.captions()
}
function tidy(a:Stage){
  const pens=[pencil(a,-2.36,.76,0),pencil(a,1.09,-.98,0),a.box(2.82,.19,.26,.56,3.12,.34,sky,0,'尺子')]
  for(const [i,p] of pens.entries()){
    a.animate(1,t=>p.rotation.z=(1-t)*[1.25,-1.07,.41][i])
    a.move(p,1,[i-1.96,.14])
  }
  a.move(a.box(-.15,1.18,0,.89,.53,.39,red,0,'橡皮'),1,[1.49,-1.16])
  a.path([[-3.22,-1.51],[2.52,-1.51]],cream,2,.032,'沿线排齐')
  a.captions()
}
function companions(a:Stage){
  const child=a.actor(1.64,0,green,0,'背书包去学校',1.18)
  child.rotation.y=1.24
  child.add(a.box(0,0,-.44,.79,.97,.49,red))
  const pen=a.size(pencil(a,-1.41,.26,0),.61)
  const book=a.book(-2.91,.18,0,blue,0,'课本')
  book.rotation.x=1.21
  for(const item of [pen,book])a.animate(1,t=>{
    item.position.y=.24+.84*Math.sin(t*pi)
    item.position.x=(item===pen?-1.41:-2.91)*(1-t)+1.11*t
    item.scale.setScalar(.61*(1-t))
  })
  a.move(child,2,[3.16,0],.23)
  a.label('陪我上学',[-1.48,.49],2)
  a.captions()
}
function raiseFlag(n:number):LessonScene{
  return a=>{
    const sheet=flag(a,n===0?1:0,n===0?1:n===2?0:1,-1.21)
    if(n===0){
      a.label('中国',[2.01,.94],0,.87)
      a.label('五星红旗',[2.01,-.61],2,.66)
    }else{
      const kid=a.actor(2.08,-.46,sky,n===3?2:0,'面向国旗')
      a.animate(0,t=>kid.rotation.y=-1.24*t)
      if(n===2){
        a.path([[1.73,.17,.32],[-.53,1.11,.32]],gold,1,.028,'目光')
        a.label('望着',[1.87,1.43],2)
      }else if(n===3){
        const arm=kid.children.find(o=>o.position.x>.31&&o.position.y>-.23)!
        const hand=kid.children.find(o=>o.position.x>.43&&o.position.y<-.24)!
        const shoulder=a.group(.26,.12,0)
        kid.add(shoulder)
        for(const o of [arm,hand]){o.position.sub(shoulder.position);shoulder.add(o)}
        a.animate(2,t=>shoulder.rotation.x=-2.51*t)
      }else{
        a.path([[.59,-1.35],[.59,1.76],[.41,1.51]],gold,1,.05,'向上')
        a.label('徐徐',[2.08,1.36],2)
      }
    }
    a.animate(2,t=>sheet.rotation.y=.29*Math.sin(4*pi*t))
    a.captions()
  }
}
