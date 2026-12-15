import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, navy, range, pi } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
type Unit=[string,Entry[]]
const at=(i:number)=>(i-1)*3
const clamp=(x:number)=>Math.max(0,Math.min(x,1))
const skin=0xffbf8d
function crescent(a:Stage,x:number,y:number,s:number){
  const shape=new a.T.Shape()
  shape.moveTo(-1.3,.51).quadraticCurveTo(0,-1.98,1.3,.51).quadraticCurveTo(0,-.72,-1.3,.51)
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false}),gold,[x,y,0],s,'弯月')
}
export function flag(a:Stage,s:number,lift=s,offset=0) {
  a.drum(offset-1.78,.13,0,.052,3.96,cream,s,'旗杆')
  a.ball(offset-1.78,2.14,0,.103,gold,s,'杆顶')
  const sheet=a.group(offset-1.71,0,0,s,'五星红旗')
  sheet.add(a.box(1.5,-1,0,3,2,.04,0xe52926))
  for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const star=new a.T.Shape()
    const start=x===5?pi/2:Math.atan2(y-5,5-x)
    for(const i of range(10)){
      const angle=start+i*pi/5, radius=r*(i%2?.382:1)/10
      const u=radius*Math.cos(angle),v=radius*Math.sin(angle)
      if(i)star.lineTo(u,v)
      else star.moveTo(u,v)
    }
    star.closePath()
    sheet.add(a.solid(new a.T.ExtrudeGeometry(star,{depth:.02,bevelEnabled:false}),0xffdf00,[x/10,-y/10,.021],0))
  }
  a.animate(lift,t=>sheet.position.y=.21+1.73*t)
  return sheet
}
const school:Entry[]=[
  ['向同学介绍自己','站好 面向大家，大大方方打个招呼。','名字 说说自己叫什么名字。','家乡 接着介绍自己来自哪里，还可以说，我是中国人。',a=>{
    const child=a.actor(0,.12,gold,0,'说话的同学',1.09)
    a.animate(0,t=>child.rotation.x=.24*Math.sin(pi*t))
    for(const d of [-1,1]){
      a.actor(d*3.62,-.42,sky,1,'听的同学',.89).rotation.y=-d*1.12
      a.path([[d*.59,.66],[d*.94,.71],[d*1.19,.84]],cream,1)
    }
    a.building(-2.07,-1.62,red,2,'家乡')
    a.tree(1.87,-.94,2,.86)
    a.captions()
  }],
  ['辨认五星红旗','国旗 看看旗杆上升起的国旗。','观察 红色的旗面上有一颗大星和四颗小星。','表达 试着说完整，五星红旗是我国的国旗。',a=>{
    flag(a,0)
    a.ring(-1.21,1.44,.22,.356,cream,1,'大星',.018)
    a.ring(-.59,1.39,.22,.48,cream,1,'四颗小星',.018)
    a.actor(2.74,-.37,sky,2,'说完整的话',.91).rotation.y=-.74
    a.captions()
  }],
  ['在校园里问好','到校 走进校门，看到老师。','问好 面向老师，说一声老师好。','回应 老师也向你问好，留心听对方的话。',a=>{
    a.building(0,-1.61,red,0,'学校')
    const teacher=a.actor(2.43,-.33,sky,0,'老师',1.27)
    teacher.rotation.y=-1.04
    const pupil=a.actor(-4,-.72,gold,0,'学生',.89)
    pupil.rotation.y=1.04
    a.move(pupil,0,[-1.68,-.72])
    a.animate(1,t=>pupil.rotation.z=-.28*Math.sin(pi*t))
    a.animate(2,t=>teacher.rotation.z=.19*Math.sin(pi*t))
    a.label('老师好',[-2.63,1.44],1)
    a.label('你好',[2.65,1.44],2)
    a.captions()
  }],
  ['听说读写的习惯','读书 把书拿稳，坐直了读。','写字 把本子放平，握好笔，慢慢写。','听说 同学发言时认真听，听完再说自己的想法。',a=>{
    a.actor(-2.76,.33,gold,0,'读书',1.12)
    const book=a.book(-2.76,-.18,.69,sky,0,'书')
    book.rotation.x=1.16
    a.box(0,-1.32,0,7.89,.29,2.38,wood,0,'书桌')
    a.book(0,-.97,.34,red,1,'本子')
    const pencil=a.drum(-.5,-.25,.62,.078,1.46,gold,1,'铅笔')
    pencil.rotation.z=-.3
    a.move(pencil,1,[.56,-.24])
    a.actor(2.62,.32,green,2,'发言者',1.1).rotation.y=-.74
    a.path([[2.06,.92],[1.61,1.12]],gold,2)
    a.captions()
  }],
]
const read:Entry[]=[
  ['天地人和空间位置','天 抬头看天空，太阳在天上。','地 脚下是大地，树扎根在地里。','人 站在天地之间的是人，指着图读，天，地，人。',a=>{
    a.ball(0,1.76,-.62,.54,gold,0,'天')
    a.box(0,-1.26,0,7.64,.29,2,green,1,'地')
    a.tree(-2.78,-1.1,1,.83)
    a.move(a.actor(2.68,-.16,red,2,'人',.81),2,[0,-.16])
    for(const [i,v] of ['天','地','人'].entries())a.label(v,[1.44,1.73-i*1.4],i,.86)
    a.captions()
  }],
  ['谁是你我他','我 红衣同学说话时，用我指自己。','你 他面对蓝衣同学说话，称对方为你。','他 他们谈起旁边的黄衣同学，可以用他来指代。',a=>{
    for(const [i,v] of ['我','你','他'].entries()){
      const x=[-2.81,2.81,0][i]
      a.actor(x,0,[red,sky,gold][i],0,v,.89).rotation.y=[.74,-.74,0][i]
      a.label(v,[x,1.57],i,.91)
      a.move(a.ring(-2.81,-1.13,.18,.73,cream,i,v),i,[x,-1.13]).rotation.x=1.23
    }
    a.captions()
  }],
  ['从实物辨认金木水火土','金木 看一看金属做的圆环和木头做的小凳。','水火 水滴向下落，火苗向上蹿。','土 最后看小树脚下的泥土，连起来读，金木水火土。',a=>{
    a.ring(-3.53,.24,0,.51,gold,0,'金属环',.13)
    a.box(-1.76,.42,0,1.21,.2,.67,wood,0,'木凳')
    for(const d of [-1,1])a.box(-1.76+d*.43,-.07,0,.14,.92,.45,wood,0,'凳腿')
    for(const i of range(3)){
      const drop=a.ball((i-1)*.32,.98,0,.16,sky,1,'水滴')
      a.animate(1,t=>drop.position.y=1.41-((t+i/3)%1)*1.83)
      const flame=a.ball(1.76+(i-1)*.29,.08,0,.22,i===1?gold:red,1,'火苗')
      a.animate(1,t=>flame.scale.y=1.72+(i%2)+.21*Math.sin(t*7))
    }
    a.box(3.51,-.38,0,1.46,.44,1.24,wood,2,'土')
    a.tree(3.51,-.16,2,.61)
    for(const [i,v] of [...'金木水火土'].entries())a.label(v,[(i-2)*1.76,-1.41],Math.floor(i/2),.79)
    a.captions()
  }],
  ['横画的方向和长短','一 一横从左向右写。','二 两横先上后下，上面短，下面长。','三 三横也从上往下写，最后一横最长。',a=>{
    for(const i of range(3)){
      const x=at(i)
      for(const j of range(i+1)){
        const y=(i/2-j)*.84,w=(j===i?1.18:j===0?.92:.71)
        const line=a.rod([x-w,y,0],[x+w,y,0],.096,cream,i,'第 '+(j+1)+' 横')
        a.animate(i,t=>{
          const u=clamp(t*(i+1)-j)
          line.scale.y=u
          line.position.x=x-w*(1-u)
        })
      }
    }
    a.captions()
  }],
  ['口耳目手足和动作','口耳 嘴巴说话，耳朵听声音。','目 两只眼睛用来看，目就是眼睛。','手足 手可以拿东西，足就是脚，走路要用脚。',a=>{
    a.actor(0,.12,blue,0,'身体',1.48)
    for(const d of [-1,1])a.ball(d*.56,1.07,.11,.13,skin,0,'耳')
    a.box(0,.87,.52,.23,.045,.07,red,0,'口')
    const parts:[string,number,number,number][]=[['口',0,.86,0],['耳',.56,1.07,0],['目',-.21,1.12,1],['手',.72,-.37,2],['足',-.28,-1.42,2]]
    parts.forEach(([v,x,y,s],i)=>{
      const end=i%2?2.47:-2.47,dy=[.36,1.43,1.58,-.55,-1.32][i]
      a.path([[x,y,.71],[end*.76,dy,.71]],gold,s,.026,v)
      a.label(v,[end,dy],s,.78)
    })
    a.captions()
  }],
  ['从自然景物认日月山川','日月 太阳让人想到日，弯弯的月亮让人想到月。','山 观察一高两低的山峰，找一找山字的形状。','川 看水从山间流过，川可以表示河流。',a=>{
    a.ball(-2.86,1.14,0,.58,gold,0,'日')
    a.size(crescent(a,2.76,1.27,0),.64)
    for(const d of [-1,0,1]){
      const h=d?1.09:1.84
      a.solid(new a.T.ConeGeometry(.89,h,7),green,[d*.98,-.33+h/2,-.43],1,'山峰')
      a.path([[d*.56,-.39,.32],[d*.52-.26,-.87,.32],[d*.67+.27,-1.48,.32]],sky,2,.072,'河川')
    }
    for(const [i,v] of [...'日月山川'].entries())a.label(v,[[-2.86,2.76,0,1.67][i],[0,0,1.89,-1.19][i]],[0,0,1,2][i],.72)
    a.captions()
  }],
]
const intro:Unit[]=[['我上学了',school],['第1单元',read]]

// 口形是唇部正面示意，配音读例字，避免合成器把拼音按英文字母念。
export const lips:Record<string,number[]>={
  a:[.71,.65],o:[.45,.49],e:[.66,.27],i:[.74,.11],u:[.28,.21],ü:[.31,.16],
}
export const vowels=(pairs:string[],examples:string[]):LessonScene=>a=>{
  pairs.forEach((sounds,i)=>{
    const x=at(i)
    const head=a.group(x,.34,0,i,examples[i])
    const face=a.ball(0,0,0,1.23,skin)
    face.scale.set(.94,1.1,.72)
    const mouth=a.ball(0,-.34,.89,1,0x54242b)
    const lip=a.ring(0,-.34,.94,1,red,0,'嘴唇',.102)
    head.add(face,mouth,lip)
    for(const d of [-1,1])head.add(a.ball(d*.41,.47,.8,.104,navy))
    const [w,h]=lips[sounds[0]],[endW,endH]=lips[sounds.at(-1)!]
    a.animate(i,t=>{
      const u=clamp((t-.21)/.79)
      const width=w+(endW-w)*u,height=h+(endH-h)*u
      mouth.scale.set(width,height,.073)
      lip.scale.set(width,height,.74)
      head.rotation.y=(1-t)*.36
    })
    a.label(examples[i],[x,-1.48],i,.71)
  })
  a.captions()
}
const voiceFlow=(examples:string[],breath:number[]):LessonScene=>a=>{
  examples.forEach((v,i)=>{
    const x=at(i)
    const clip=a.drum(x,1.37,0,.082,1.46,wood,i,'纸条上端')
    clip.rotation.z=pi/2
    const hinge=a.group(x,1.34,0,i,'用纸条感受气流')
    hinge.add(a.box(0,-.89,0,.72,1.78,.056,cream))
    a.animate(i,t=>hinge.rotation.x=breath[i]*(.34*t+.83*Math.sin(pi*t)))
    for(const j of range(4)){
      const p=a.ball(x-.73,.41-j*.22,1.13,.071,sky,i,'气流强弱示意')
      a.animate(i,t=>p.position.z=1.13-breath[i]*2.28*t)
      a.animate(i,t=>p.position.x=x-.94+breath[i]*1.67*t)
    }
    a.label(v,[x,-1.32],i,.74)
  })
  a.captions()
}
// 口腔侧视示意，嘴朝右，突出舌头前部、中部和后部的不同位置。
export const tongue=(examples:string[],targets:number[],gaps:number[]=[.06,.06,.23]):LessonScene=>a=>{
  examples.forEach((v,i)=>{
    const x=at(i)
    a.path([[x-1.07,-.98],[x-1.07,.75],[x-.62,1.26],[x+.41,1.34],[x+.97,1.1]],cream,i,.062,'上腭')
    a.box(x+.96,.81,0,.23,.54,.58,cream,i,'上齿')
    a.box(x+.96,-.35,0,.23,.47,.58,cream,i,'下齿')
    a.path([[x+.97,-.58],[x+.32,-.78],[x-.67,-.74]],skin,i,.12,'下颌')
    for(const j of range(15)){
      const u=j/14,px=-.92+1.61*u
      const distance=px-targets[i]
      const peak=Math.exp(-distance*distance/.28)
      const part=a.ball(x+px,0,.09,.173,red,i,'舌面示意')
      a.animate(i,t=>{
        const top=(targets[i]>.49?.95:1.17)-gaps[i]
        const high=-.26+t*(.42+(top-.16)*peak)
        part.position.y=(high-.62)/2
        part.scale.set(1,(high+.62)/.346,1.66)
      })
    }
    a.label(v,[x,-1.45],i,.59)
    a.ring(x+targets[i],(targets[i]>.49?.95:1.17)-gaps[i],.62,.24,gold,i,'留意这里的舌位',.03)
  })
  a.captions()
}
const second:Entry[]=[
  ['单韵母的开口和圆唇','张口 张大嘴巴，说一声，啊。','圆唇 把嘴唇拢圆，听一听，喔喔叫。','展唇 嘴唇自然展开，读白鹅的鹅。',vowels(['a','o','e'],['a　啊','o　喔','e　鹅'])],
  ['衣乌鱼的嘴形','衣 齿间留小缝，嘴角向两边展开，衣。','乌 嘴唇拢圆，向前伸，乌。','鱼 舌头像读衣时那样靠前，嘴唇拢圆，鱼。',vowels(['i','u','ü'],['i　衣','u　乌','ü　鱼'])],
  ['四声的高低变化','平和升 听，妈，麻，第一声高而平，第二声向上扬。','先降后升 单独读马，声音先降低，再升上来。','下降 再听骂，从高处很快落下来，妈，麻，马，骂。',a=>{
    const tracks=[[1,1,1],[-.12,.43,1.2],[0,-.78,.63],[1.28,.26,-.76]]
    tracks.forEach((ys,i)=>{
      const x=(i-1.5)*2.21,s=Math.max(0,i-1)
      const pts=ys.map((y,j)=>[x+(j-1)*.84,y,0])
      a.path(pts,[sky,gold,green,red][i],s,.052,'第 '+(i+1)+' 声')
      const ball=a.ball(x-.84,ys[0],.11,.173,cream,s,'音高')
      a.animate(s,t=>{
        const k=2*(i<2?clamp(t*2-i):t),j=Math.min(1,Math.floor(k))
        ball.position.set(x+(k-1)*.84,ys[j]+(ys[j+1]-ys[j])*(k-j),.11)
      })
      a.label(['mā 妈','má 麻','mǎ 马','mà 骂'][i],[x,-1.45],s,.6)
    })
    a.captions()
  }],
  ['双唇起音和送气','八 把纸条放在嘴前，读八，看看纸条怎样动。','趴 同样先闭唇，再读趴，冲出的气更强。','比较 轮流说八和趴，比较开头的气流。',voiceFlow(['b　八','p　趴','p　趴'],[.17,1.24,1.24])],
  ['鼻音和唇齿音','摸 先合上双唇，读摸，开头的气从鼻子出来。','发 上齿轻轻碰下唇，读发，让气流从缝里出来。','分辨 再读妈妈和发芽，感受嘴唇碰到的位置。',a=>{
    for(const [i,x] of [-1.98,1.98].entries()){
      a.ball(x,.41,0,1.27,skin,i,'面部')
      a.ball(x,.46,1.22,.22,wood,i,'鼻子')
      a.box(x,-.31,1.13,1.15,.16,.2,red,i,'下唇')
      a.box(x,-.14,1.13,1.15,.16,.2,i?cream:red,i,i?'上齿':'上唇')
      a.label(i?'f　发':'m　摸',[x,-1.41],i,.78)
      for(const d of [-1,1]){
        const p=a.ball(x+d*.14,i?-.25:.41,1.39,.083,sky,i,'气流')
        a.animate(i,t=>p.position.set(x+d*(.14+t*.81),(i?-.25:.41)-.53*t,1.39+t*.91))
      }
      a.ring(x,i?-.22:.47,1.56,.47,gold,2,'气流出口')
    }
    a.captions()
  }],
  ['舌尖起音读大和他','大 舌尖先抵住上齿龈，再松开，读大。','他 舌尖的位置相同，读他时送出的气更强。','对照 说大，踏，再用纸条试试。',voiceFlow(['d　大','t　他','t　踏'],[.19,1.29,1.19])],
  ['鼻音和边音的区别','拿 读拿的开头，舌尖抵住上齿龈，气从鼻腔出来。','拉 读拉的开头，舌尖也抬起，气从舌头两边出来。','练习 交替读拿、拉，注意气流从哪里走。',a=>{
    for(const [i,x] of [-2.08,2.08].entries()){
      a.ring(x,.21,0,1.17,skin,i,'口腔示意')
      const tongue=a.ball(x,.23,0,.64,red,i,'舌头')
      tongue.userData.scale.y=1.42
      a.label(i?'l　拉':'n　拿',[x,-1.51],i,.71)
      for(const d of [-1,1]){
        const x1=x+d*(i?.89:.21)
        const p=a.ball(x1,i?-.71:1.22,.58,.098,sky,i,'气流')
        a.move(p,i,[x1,i?.89:2.02,.58])
        a.path([[x1,i?-.71:1.22,.58],[x1,i?.89:2.02,.58]],sky,2,.032)
      }
    }
    a.captions()
  }],
]
const third:Entry[]=[
  ['舌根音的起音位置','哥 读哥，舌面后部先抬起，再放开。','科 读科，起音位置相近，送出的气更强。','喝 读喝，舌面后部留出窄缝，让气流擦过。',tongue(['g　哥','k　科','h　喝'],[-.38,-.38,-.38])],
  ['舌面前部怎样发音','鸡 读鸡，舌尖靠近下齿，舌面前部抬起来。','七 读七，舌面前部也抬高，送出的气更强。','西 读西，舌面前部靠近上腭，气从缝中擦过。',tongue(['j　鸡','q　七','x　西'],[.14,.14,.14])],
  ['拼读居区需时的两点','居 看鱼的韵母，拼成居时上面两点省写。','区 拼成区也省写两点，仍然要圆唇。','需 读需要的需，写的时候也省去两点。',a=>{
    for(const [i,v] of ['j','q','x'].entries()){
      const x=at(i)
      a.label(v,[x-.67,.61],i,1)
      a.label('u',[x+.27,.61],i,1)
      for(const d of [-1,1]){
        const dot=a.ball(x+.27+d*.137,1.01,0,.071,gold,i,'省写的点')
        a.animate(i,t=>{dot.position.y=1.01+t*.61;dot.scale.setScalar(1-t)})
      }
      const mouth=a.ring(x,-.26,0,.26,red,i,'圆唇',.071)
      a.animate(i,t=>mouth.scale.x=2-t)
      a.label(['jū 居','qū 区','xū 需'][i],[x,-1.29],i,.68)
    }
    a.captions()
  }],
  ['舌尖靠前的平舌音','字 读字，舌尖靠近上门牙的背面。','次 读次，位置靠前，开头送气更强。','丝 读丝，舌尖靠前留出细缝，让气流擦过。',tongue(['z　字','c　次','s　丝'],[.66,.66,.66])],
  ['舌尖翘起的三个音','知 跟着读知，舌尖抬起，位置比读字时靠后。','吃 读吃，起音时舌尖也翘起，送气更强。','师 读师，舌尖翘起留缝，气流从缝中通过。',tongue(['zh　知','ch　吃','sh　师'],[.39,.39,.39])],
  ['日的声母和翘舌音','丝 先读丝，感觉舌尖在前面。','师 再读师，舌尖抬起，位置往后移。','日 读日，舌尖也翘起来，听一听和师的差别。',tongue(['s　丝','sh　师','r　日'],[.66,.39,.39],[.24,.24,.24])],
  ['衣乌鱼的整体认读','衣 看到衣服，读衣，整个音节一起读。','乌 看到乌云，读乌，注意开头的写法。','鱼 看到游鱼，读鱼，鱼这个音节省去两点。',a=>{
    a.box(-3,.31,0,1.19,1.69,.37,sky,0,'衣服')
    for(const d of [-1,1])a.box(-3+d*.79,.76,0,.55,.85,.37,sky,0,'衣袖').rotation.z=d*.62
    for(const i of range(3))a.move(a.ball((i-1)*.57,.54,0,.62,navy,1,'乌云'),1,[(i-1)*.57,i===1?.81:.37])
    const fish=a.group(3.81,.42,0,2,'鱼')
    const body=a.ball(0,0,0,.54,gold)
    body.scale.x=1.49
    fish.add(body,a.ball(-.42,.07,.47,.074,navy),a.box(.81,0,0,.41,.81,.22,red))
    a.move(fish,2,[2.84,.42],.24)
    for(const [i,v] of ['yī 衣','wū 乌','yú 鱼'].entries())a.label(v,[at(i),-1.21],i,.74)
    a.captions()
  }],
]
const fourth:Entry[]=[
  ['读爱、杯、灰的韵母','爱 从大口形滑向小口形，读爱。','杯 先舒展嘴角，再收小，读杯。','灰 先把嘴唇拢圆再展开，读灰。',vowels(['ai','ei','ui'],['ai　爱','ei　杯','ui　灰'])],
  ['读袄、藕、牛的韵母','袄 先开口，再慢慢收圆，读棉袄的袄。','藕 嘴唇由圆变得更小，读莲藕的藕。','牛 从展唇滑向圆唇，读小牛的牛。',vowels(['ao','ou','iu'],['ao　袄','ou　藕','iu　牛'])],
  ['读叶、月、耳的韵母','叶 从展唇的小口形开始，读树叶的叶。','月 先圆唇，再展开，读月亮的月。','耳 读耳朵的耳，舌尖向上卷起来。',a=>{
    const leaf=a.ball(-3,.21,0,.62,green,0,'树叶')
    leaf.userData.scale.set(1,1.56,.38)
    a.animate(0,t=>leaf.rotation.z=t*.52)
    a.move(crescent(a,0,-.81,1),1,[0,.61])
    const ear=a.ring(3,.32,0,.61,skin,2,'耳朵',.16)
    ear.userData.scale.y=1.41
    a.path([[3,.01],[3.26,.24],[3.17,.67],[2.88,.64]],wood,2,.087)
    for(const [i,v] of ['ie　叶','üe　月','er　耳'].entries())a.label(v,[at(i),-1.31],i,.67)
    a.captions()
  }],
  ['前鼻韵母的收尾','安 先开口读安，收尾时舌尖抵住上齿龈。','门 再读门，开头不一样，收尾时舌尖也抬起。','心 读心，听一听三个字末尾相似的鼻音。',tongue(['an　安','en　门','in　心'],[.54,.54,.54],[0,0,0])],
  ['分清温和云的韵母','温 读温，先把嘴唇拢起来。','云 读云，起音的舌位比温更靠前，嘴唇也拢圆。','比较 再读群，和云的韵母一样，收尾时舌尖也抬起来。',vowels(['ue','üe','üe'],['un　温','ün　云','ün　群'])],
  ['后鼻韵母的收尾','帮 读帮，收尾时舌面后部抬起。','灯 读灯，末尾也要抬起舌面后部。','星 读星，感受后鼻音，别用舌尖抵住上齿龈。',tongue(['ang　帮','eng　灯','ing　星'],[-.43,-.43,-.43],[0,0,0])],
  ['东的后鼻音和前后鼻音辨别','东 读东，最后抬起的是舌面后部。','金 换成金，收尾时换成舌尖抬起。','京 再读京，收尾时又是舌面后部抬起，金，京。',tongue(['ong　东','in　金','ing　京'],[-.43,.58,-.43],[0,0,0])],
]
export const chineseOne:Unit[]=[...intro,['第2单元',second],['第3单元',third],['第4单元',fourth]]

// 阅读课从画面里找证据，练习把观察到的动作、顺序和因果说完整。
chineseOne.push(
  ['第1单元',[
    ['笔画先横后竖','定位 在田字格上找到中心。','起笔 从左到右写横，穿过中间。','收笔 从上往下写竖，穿过横的中间，写成十。',a=>{
      a.box(0,0,-.21,3.83,3.83,.27,cream,0,'田字格')
      for(const d of [-1,0,1]){
        a.path([[-1.83,d*1.83],[1.83,d*1.83]],red,0,.018)
        a.path([[d*1.83,-1.83],[d*1.83,1.83]],red,0,.018)
      }
      a.path([[-1.39,.23,.15],[1.38,.23,.15]],navy,1,.105,'横')
      a.path([[0,1.49,.15],[0,-1.48,.15]],navy,2,.112,'竖')
      a.captions()
    }],
    ['翻开一本书','选择 先看封面，猜一猜这本书里会有什么。','翻页 从右边轻轻翻开，顺着图画往下看。','分享 指着喜欢的画面，讲讲你看到了什么。',a=>{
      a.box(0,0,-.48,6.62,3.68,.52,wood,0,'封面')
      a.box(0,0,-.13,6.36,3.47,.25,cream,0,'书页')
      const cover=a.group(0,0,.18,0,'从右往左翻')
      cover.add(a.box(1.59,0,0,3.16,3.47,.12,blue))
      a.animate(1,t=>cover.rotation.y=-pi*t)
      a.ball(2.34,.92,.03,.43,gold,1,'太阳')
      const tree=a.tree(1.41,-1.14,1,.82)
      tree.position.z=.12
      a.ring(1.47,.29,.91,1.16,red,2,'讲给同学听')
      a.captions()
    }],
  ]],
  ['第2单元',[
    ['分清相似的声母字形','右下 先看八的声母，右下方有个半圆。','右上 再看趴的声母，半圆在右上方。','左下 看大的声母，半圆在左下方，注意竖的位置。',a=>{
      for(const [i,v] of ['b','p','d'].entries()){
        const x=at(i),d=i===2?-1:1
        const y=i===1?.87:-.25
        a.rod([x-.44*d,-.81,0],[x-.44*d,1.48,0],.073,cream,i,'竖')
        const pts=range(21).map(k=>[x+d*(.05-.49*Math.cos(pi*k/10)),y+.56*Math.sin(pi*k/10),.11])
        a.path(pts,gold,i,.074,'圆弧的位置')
        a.label(v,[x,-1.51],i,.82)
      }
      a.captions()
    }],
  ]],
  ['第3单元',[
    ['看图练习三拼音节','开头 读瓜的开头，声母读得轻而短。','过渡 嘴唇拢圆，快速带过中间的介音。','连读 张开嘴，三个部分连起来读，瓜，西瓜。',a=>{
      for(const [i,v] of ['g','u','ā'].entries()){
        const x=at(i)
        const slice=a.solid(new a.T.SphereGeometry(1.3,34,18,i*2*pi/3,2*pi/3),green,[x*.81,.44,0],i,'一块瓜皮')
        a.move(slice,2,[0,.44])
        a.move(a.label(v,[x,-1.51],i,.91),2,[x*.21,-1.51])
      }
      for(const i of range(5)){
        const stripe=a.ring(0,.44,.02,1.31,0x297957,2,'瓜纹',.032)
        stripe.rotation.y=pi*(i+.5)/5
      }
      a.captions()
    }],
  ]],
  ['第4单元',[
    ['复韵母的标调位置','先找 看小猫的猫，声调标在开口大的那个字母上。','再看 读水，声调写在最后一个字母上，原来的小点去掉。','比较 读牛，后面是乌的韵母，声调就写在后面。',a=>{
      for(const [i,v] of ['māo','shuǐ','niú'].entries()){
        const x=at(i)
        a.label(v,[x,.02],i,1.24)
        const dx=[.11,.68,.37][i]
        a.move(a.solid(new a.T.ConeGeometry(.16,.42,12),gold,[x+dx,1.88,0],i,'声调位置'),i,[x+dx,.89]).rotation.z=pi
      }
      a.ball(-3,-1.36,0,.43,wood,0,'猫')
      for(const d of [-1,1])a.solid(new a.T.ConeGeometry(.18,.43,4),wood,[-3+d*.27,-1,0],0,'猫耳')
      a.ball(0,-1.42,0,.32,sky,1,'水滴')
      a.ball(3,-1.39,0,.42,cream,2,'牛')
      for(const d of [-1,1])a.path([[3+d*.21,-1.17,.16],[3+d*.52,-1.01,.16],[3+d*.58,-.81,.16]],gold,2,.078,'牛角')
      a.captions()
    }],
  ]],
  ['第5单元',[
    ['从景物变化读四季','春夏 先看春天的小芽，再看夏天撑开的荷叶。','秋天 秋天，果子熟了，树叶开始变黄。','冬天 冬天下雪了，试着按季节顺序说说四幅画。',a=>{
      const plant=a.group(-3.38,-1.18,0,0,'春芽')
      plant.add(a.drum(0,.63,0,.066,1.24,green))
      for(const d of [-1,1]){
        const leaf=a.ball(d*.28,1.23,0,.21,green)
        leaf.scale.y=2
        leaf.rotation.z=-d*.96
        plant.add(leaf)
      }
      a.animate(0,t=>plant.scale.setScalar(.3+.7*t))
      a.drum(-1.13,-.39,0,.061,1.54,green,0,'叶柄')
      const pad=a.drum(-1.13,.38,0,.88,.14,green,0,'夏荷')
      pad.rotation.x=.48
      a.animate(0,t=>pad.scale.setScalar(clamp(t*2-1)))
      a.tree(1.14,-1.18,1,.91)
      a.fruit(1.18,.33,1)
      a.move(a.ball(1.58,.62,0,.14,gold,1,'黄叶'),1,[1.97,-1.14])
      for(const i of range(8))a.move(a.ball(2.73+i%4*.45,1.87,0,.083,cream,2,'雪花'),2,[2.73+i%4*.45,-1+i*.36])
      for(const [i,v] of [...'春夏秋冬'].entries())a.label(v,[(i-1.5)*2.25,-1.73],Math.max(0,i-1),.66)
      a.captions()
    }],
  ]],
  ['第6单元',[
    ['找成对的景物和词语','天地 上面是天，下面是地，可以说天对地。','山水 青山和流水也是一对，试着说山对水。','长短 比一比两根小棒，还可以用长对短。',a=>{
      for(const i of range(3)){
        const x=at(i)
        if(i===0){a.ball(x,1,0,.42,gold,0,'天');a.box(x,-.85,0,1.66,.34,1,wood,0,'地')}
        if(i===1){a.solid(new a.T.ConeGeometry(.79,1.33,6),green,[0,.91,0],1,'山');a.drum(0,-.87,0,.82,.17,sky,1,'水').rotation.x=.43}
        if(i===2)for(const d of [-1,1])a.move(a.box(x,d,.13,1.41+d*.63,.22,.24,gold,2,d>0?'长':'短'),2,[x-.32*d,d])
        a.label(['天对地','山对水','长对短'][i],[x,-1.68],i,.59)
      }
      a.captions()
    }],
    ['从木到林再到森','独木 一棵树可以帮助我们记住木字。','双木 两个木并排组成林，可以组词，树林。','三木 上面再添一个木，组成森，连起来读，森林。',a=>{
      for(const [i,v] of ['木','林','森'].entries()){
        const x=at(i)
        if(!i)a.tree(x,-.88,0,1.11)
        else for(const d of [-1,1])a.tree(x+d*.62,-.77,i,.66)
        if(i===2)a.tree(x,.43,i,.61)
        a.label(v,[x,-1.52],i,.93)
      }
      a.captions()
    }],
    ['用动作理解升起和立正','准备 看国旗还在旗杆的下方。','升起 国旗顺着旗杆向上移动，这个动作叫升起。','立正 同学们站直身体，面向国旗，读立正。',a=>{
      flag(a,0,1)
      a.path([[1.81,-1.26],[1.81,1.68]],gold,1,.049,'向上')
      for(const d of [-1,1])a.path([[1.81+d*.26,1.26],[1.81,1.68]],gold,1)
      a.actor(3.07,-.61,blue,2,'立正',1).rotation.y=-.8
      a.captions()
    }],
  ]],
  ['第7单元',[
    ['弯月和小船哪里相像','月亮 看天上的弯月，两头尖尖，下面弯弯。','小船 再看水上的小船，找一找相像的地方。','比喻 它们的外形很像，所以可以把弯月比作小船。',a=>{
      const moon=crescent(a,-2.25,1.27,0)
      const boat=crescent(a,2.25,-.45,1)
      a.box(2.25,-.39,.13,1.83,.17,.69,wood,1,'船板')
      a.box(2.25,-1.36,-.28,4.11,.18,1.33,sky,1,'水面')
      a.move(moon,2,[2.25,.98])
      a.animate(1,t=>boat.rotation.z=.16*Math.sin(pi*2*t))
      a.captions()
    }],
    ['手和脑怎样一起工作','观察 桌面上有两座桥墩和一块木板。','思考 先想一想，木板要怎么放才搭得成桥。','动手 把板转平，搭在两个桥墩上，用一句话说说先想什么，再做什么。',a=>{
      for(const x of [-1.73,1.73])a.box(x,-.93,0,.79,1.22,1.23,wood,0,'桥墩')
      const deck=a.box(0,1.17,0,4.67,.28,1.39,gold,0,'桥板')
      a.animate(2,t=>{deck.rotation.z=.39*(1-t);deck.position.y=1.17-t*1.35})
      a.path([[-2.33,-.16,.82],[2.33,-.16,.82]],cream,1,.029,'预想的位置')
      a.captions()
    }],
  ]],
  ['第8单元',[
    ['大小雨点的对话和去向','角色 云下面有大雨点，也有小雨点。','对话 让它们互相问问，你要去哪里？注意问句的语气。','结果 小雨点落在花草间，大雨点落到空地上，看看哪里发芽了。',a=>{
      for(const x of [-1,0,1])a.ball(x,1.66,-.34,.72,cream,0,'云')
      a.box(0,-1.53,0,8.31,.32,1.73,wood,0,'地面')
      a.tree(-3.16,-1.37,0,.79)
      for(const d of [-1,1]){
        const rain=a.ball(d*.67,.44,0,d<0?.21:.34,sky,0,d<0?'小雨点':'大雨点')
        a.animate(2,t=>{rain.position.set(d*(.67+t*1.58),.44-1.81*t,0);rain.scale.setScalar(1-t*t)})
        a.path([[d*.12,.71],[d*.41,.98]],gold,1,.04,'轮流说话')
        const seed=a.tree(d*2.25,-1.37,2)
        a.animate(2,t=>seed.scale.setScalar(.54*clamp(2*t-1)))
      }
      a.captions()
    }],
  ]],
)
