import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { trace } from './letterStrokes.ts'
import * as pin from './recognitionPinyin.ts'
import * as first from './recognitionOne.ts'
import * as autumn from './recognitionAutumn.ts'
import * as tales from './recognitionTales.ts'

type Stage=Parameters<LessonScene>[0]

function abc(upper:string,one:string,two:string,shape:string,hear:string,listen:string,picture:LessonScene):Entry{
  const small=upper.toLowerCase()
  return ['字母与发音 · '+upper+small,'Letter·'+upper+' '+shape,one+' '+hear,two+' '+listen,a=>{
    for(const j of range(4))a.rod([-4.38,2.12-j*1.19,-.26],[-.13,2.12-j*1.19,-.26],.016,j===1||j===2?0x62aca2:0x3c817e,0,'第'+(j+1)+'线')
    trace(a,upper,-3.31,-.26,1.19,0)
    trace(a,small,-1.16,-.26,1.19,1)
    picture(a)
    for(const [i,word] of [one,two].entries()){
      const x=i?2.18:-2.18
      for(const [index,c] of [...word].entries()){
        const px=x+.42*(index-(word.length-1)/2)
        const highlight=c.toLowerCase()===small
        const glyph=a.label(c,[px,-2.26],i+1,.77,highlight?'#ffe193':'#f6f5df')
        glyph.userData.note=word
        if(highlight)a.move(a.ball(x,-2.79,0,.079,gold,i+1,word),i+1,[px,-2.73],.06)
      }
    }
  }]
}

export const abcThree:[string,Entry[]][]=[
  ['Unit 1',[
    abc('A','apple','bag','两条斜线在顶上碰头，中间有一横。','苹果的英语，开头短促，嘴角拉开，下巴放低。小写字母的圆圈留在中格。','苹果装进袋子。袋子的英文里，同一个元音在中间。',bag),
    abc('B','bed','Bob','长竖的右边有上下两个弧。','床的英语以双唇闭合再放开的声音开头。小写时只有右下一个弧。','这是男孩的名字。听开头和最后，嘴唇有几次合上？',bed),
    abc('C','cat','can','大写像没合拢的圆，开口朝右。','猫的英语，开头舌面后部抬起再放开。小写的弧也朝右开口。','看看猫旁边的罐子。猫和罐子的英语开头发音一样。',can),
    abc('D','dog','sad','一根长竖在左，右边是一个大弧。','狗的英语，舌尖抵住上齿龈再松开。小写字母的长竖移到右边。','小狗有点难过。注意难过这个词最后的辅音，别在后面添一个元音。',dog),
  ]],
  ['Unit 2',[
    abc('E','egg','nest','左边一根长竖，向右伸出三横。','蛋的英语开头是短元音。小写从中格里的一小横开始。','蛋在窝里。听鸟窝的英文，同一个短元音出现在中间。',nest),
    abc('F','fish','beef','看清上面和中间两横，底下没有横。','鱼的英语，开头上牙轻碰下唇，送出气流。小写字母上面有个弯。','鱼和牛肉。一个开头，一个结尾，都能听到气流擦过下唇。',food),
    abc('G','girl','pig','先绕出大弧，右边再向内拐。','女孩的英语，开头舌面后部抬起再放开。小写的尾巴伸进下格。','看看女孩旁边的小猪。听小猪的英文，注意末尾相同的辅音。',pig),
    abc('H','hot','hat','两根长竖一样高，中间一横连起来。','热的英语，开头像向手心轻轻哈气。小写只有一根长竖。','帽子一词也从哈气声开始。比较两个单词中间的元音。',hat),
  ]],
  ['Unit 3',[
    abc('I','ill','kid','长竖直直地立在上下短横之间。','生病的英文，开头是个短元音。小写在短竖的上方有一点。','小孩感觉不舒服。小孩的英文中间也有这个短元音。',kid),
    abc('J','job','jet','长竖的下端向左弯。','工作的英文，开头先用舌尖后部挡住气，再放出摩擦音。小写上方有点。','飞行员的工作是驾驶飞机。听喷气式飞机的英文，开头也是这个音。',jet),
    abc('K','Kim','kite','右边两条斜线接到左边的长竖上。','这是人名，开头舌面后部抬起再放开。小写的斜线都在中格。','风筝升起来了。人名和风筝的英语，第一个音相同。',kite),
    abc('L','leg','lion','竖到底再向右拐，形成一个直角。','腿的英语，开头舌尖抵住上齿龈，气从两侧走。小写是一条长竖。','狮子迈开腿。听狮子的英文，开头舌尖的位置不变。',lion),
  ]],
  ['Unit 4',[
    abc('M','map','mum','两边高，中间的两条斜线在下方相接。','地图的英文，开头双唇闭合，气从鼻子出来。小写像两个门洞。','妈妈拿着地图。听妈妈的英文，开头和结尾双唇都合起来。',map),
    abc('N','new','fan','一条斜线连起左右两根竖。','新的英文，开头舌尖抵住上齿龈，让气从鼻子走。小写像一个门洞。','新风扇转起来了。听风扇的英文，鼻音这次出现在结尾。',autumn.wind),
    abc('O','orange','fox','大写从上方绕一圈回到起点。','橙子的英文以元音开头。小写是较小的圆，写在中格。','狐狸的英语，听中间的元音。不同口音里，它和橙子的第一个元音不一定完全相同。',fox),
    abc('P','pen','cup','大写的弧在长竖的右上方。','笔的英文，开头双唇闭合再送气。小写长竖伸进下格。','笔放进杯子。杯子的英语，最后一个音要合拢双唇，不要多读一个元音。',holder),
  ]],
  ['Unit 5',[
    abc('Q','quiet','queen','大圆圈右下方多了一条小斜线。','安静的英文，开头先抬起舌面后部，接着迅速圆唇。小写的竖在右边。','王冠让你想到女王。听女王的英文，开头两个字母一起读。',crown),
    abc('R','red','ruler','上面像一个带弧的旗子，右下伸出斜线。','红色的英文，开头舌尖抬起，别碰到上腭。小写的短弯不落到底。','一把红尺子。听尺子的英语，开头也是这个音。',ruler),
    abc('S','see','bus','上面和下面的弯，朝向正好相反。','看见的英文，开头气流从窄缝里通过。小写时把两个弯缩进中格。','看见一辆公共汽车。听汽车这个词，末尾也有这样的气流声。',bus),
    abc('T','Ted','sit','长横下方有一竖，像支架。','这是一个人名，开头舌尖抵住上齿龈再送气。小写下面有个弯。','男孩坐下了。听坐这个动作的英语，注意结尾那个短短的辅音。',first.posture(false)),
    abc('U','up','run','左边往下，转个圆弯，右边向上。','向上的英文以短元音开头。注意小写右边多了一竖。','向上跑。跑这个单词，中间也能听到这个短元音。',run),
  ]],
  ['Unit 6',[
    abc('V','van','vet','两条斜线在下面相遇，底部是尖的。','厢式车的英文，上牙轻碰下唇，发声时喉咙振动。小写的尖角落在中格底边。','兽医坐车来了。兽医和厢式车的英文开头相同，都要振动声带。',van),
    abc('W','we','win','下面两个尖角一样高，中间还要折回来。','表示我们的英文单词，开头先圆起双唇，再迅速展开。小写也有两个尖角。','我们赢了。听赢这个词，开头也要圆唇，然后滑向元音。',win),
    abc('X','box','six','两条斜线在中间交叉。','盒子的英文，末尾这个字母连着发两个辅音。小写时交叉点在中格。','盒里有六颗球。听六的英文末尾，先在口腔后部挡气，再发出丝丝声。',six),
    abc('Y','yellow','yo-yo','上面两条斜线像树杈，下面接一条竖。','黄色的英文，开头舌面前部靠近硬腭，再滑向元音。小写长斜线伸到下格。','黄色的悠悠球上下运动。注意球的英文里，这个开头出现了两次。',yoyo),
    abc('Z','zip','quiz','上面向右写，中间斜下来，底下再向右。','看看拉链。拉链的英文，开头气流擦过窄缝，喉咙会振动。小写缩到中格。','小测验的英文末尾也有这个音。试着说出拉链和小测验，感受喉咙的振动。',zip),
  ]],
]

function bag(a:Stage){
  a.box(2.28,-.64,.94,2.62,1.88,.43,blue,0,'bag')
  a.ring(2.28,.31,-.33,.87,sky,0,'提手')
  const apple=a.size(a.fruit(2.28,1.42),1.31)
  a.move(apple,2,[2.28,.32])
}
function bed(a:Stage){
  a.box(2.21,-.47,0,3.82,.42,1.32,wood,0,'bed')
  for(const d of [-1,1])a.box(2.21+1.73*d,-.69,0,.18,1.21,1.32,wood)
  a.box(2.18,-.12,0,3.38,.37,1.18,cream,0,'床单')
  a.box(.96,.18,0,.86,.24,1.09,sky,0,'枕头')
  a.move(a.actor(3.64,1.13,gold,2,'Bob',.86),2,[2.48,1.08])
}
function can(a:Stage){
  const face=a.group(1.54,.47,0,0,'cat')
  face.add(a.ball(0,0,0,.88,gold))
  for(const d of [-1,1]){
    face.add(a.solid(new a.T.ConeGeometry(.31,.79,3),gold,[.57*d,.78,0],0),a.ball(.34*d,.19,.76,.093,navy))
    for(const j of [-1,1])face.add(a.rod([d*.24,-.18,.84],[d*1.09,-.19+j*.18,.81],.023,cream))
  }
  a.move(a.drum(3.41,1.52,0,.62,1.58,sky,2,'can'),2,[3.41,-.27])
}
function dog(a:Stage){
  const pet=tales.dog(a)
  a.animate(2,t=>{pet.rotation.z=-.18*t;pet.position.y=.12*t})
}
function nest(a:Stage){
  for(const d of [-1,0,1]){
    const egg=a.ball(2.17+.81*d,1.53,0,.42,cream,0,'egg')
    a.animate(1,t=>{egg.scale.y=1.36;egg.position.y=1.19-.82*t})
  }
  for(const j of range(4))a.ring(2.17,-.51+.19*j,0,1.13+j*.17,wood,2,'nest',.146).rotation.x=1.44
}
function food(a:Stage){
  a.move(pin.fish(a,1.37,1.02),1,[2.71,1.02])
  a.drum(2.18,-.76,0,1.38,.16,cream,2,'plate')
  a.drum(2.19,-.49,0,1.06,.41,0xab4f39,2,'beef')
  for(const d of [-1,0,1])a.box(2.21+.53*d,-.49,.99,.26,.06,.03,wood,2,'beef')
}
function pig(a:Stage){
  const girl=a.actor(1.11,.22,red,0,'girl',1.14)
  for(const d of [-1,1])girl.add(a.ball(d*.39,.82,0,.16,wood))
  const head=a.group(3.17,.09,0,2,'pig')
  head.add(a.ball(0,0,0,.91,0xffa698),a.ball(0,-.19,.83,.42,0xff847c))
  for(const d of [-1,1])head.add(a.ball(d*.53,.69,0,.31,red),a.ball(d*.37,.21,.81,.086,navy),a.ball(d*.16,-.19,1.24,.064,navy))
  a.animate(2,t=>head.rotation.z=.19*Math.sin(t*3*pi))
}
function hat(a:Stage){
  a.ball(3.51,1.46,0,.64,gold,0,'hot')
  a.actor(1.81,-.41,red,0,'孩子',1.06)
  const item=a.group(1.81,1.74,0,2,'hat')
  item.add(a.drum(0,0,0,.87,.083,sky),a.drum(0,.26,0,.51,.52,blue))
  a.move(item,2,[1.81,.74])
}
function kid(a:Stage){
  first.face('孩子')(a)
  const cloth=a.box(2.13,1.18,.99,1.42,.43,.21,sky,0,'ill')
  a.animate(1,t=>cloth.rotation.z=-.21*t)
  a.label('kid',[2.16,-1.69],2,.46)
}
function jet(a:Stage){
  const plane=a.group(1.71,-.32,0,0,'jet')
  const body=a.ball(0,0,0,.34,cream);body.scale.x=4.48
  plane.add(body,a.box(-.11,0,0,.68,.15,3.46,blue),a.box(-1.14,.28,0,.46,.71,.16,red))
  plane.rotation.x=.78
  a.animate(2,t=>{plane.position.set(1.81+t,-.55+t*1.73,0);plane.rotation.z=.34*t})
}
function kite(a:Stage){
  a.actor(.94,-.68,gold,0,'Kim',.76)
  const k=a.group(2.86,.98,0,1,'kite')
  k.add(a.box(0,0,0,1.42,1.42,.085,red))
  a.rod([1.31,-.89,0],[2.87,.98,0],.029,cream,2,'线')
  a.animate(2,t=>k.rotation.z=.79+.19*Math.sin(4*pi*t))
}
function lion(a:Stage){
  const g=a.group(1.84,.02,0,0,'lion')
  g.add(a.ball(0,0,0,.79,gold))
  for(const d of [-1,1]){
    const leg=a.drum(.54*d,-.89,0,.19,.97,wood)
    g.add(leg)
    a.animate(2,t=>leg.rotation.z=d*.48*Math.sin(6*pi*t))
  }
  for(const i of range(10))g.add(a.ball(.73+.78*Math.cos(i*pi/5),.72+.78*Math.sin(i*pi/5),.46,.32,wood))
  g.add(a.ball(.73,.72,.72,.77,gold),a.ball(.73,.52,1.51,.12,navy))
  for(const d of [-1,1])g.add(a.ball(.73+.26*d,.92,1.43,.081,navy))
  a.move(g,2,[2.53,.02])
}
function map(a:Stage){
  a.actor(2.38,.33,red,0,'mum',1.19)
  const sheet=a.group(2.38,-.39,.91,1,'map')
  sheet.add(a.box(0,0,0,2.52,1.57,.08,cream),a.ball(-.67,.15,.07,.36,green),a.ball(.72,-.24,.07,.42,sky))
  a.animate(2,t=>sheet.rotation.z=.29*t)
}
function fox(a:Stage){
  a.size(a.fruit(1.21,.21,0,0xff963c),1.62)
  const face=a.group(3.21,.19,0,2,'fox')
  face.add(a.solid(new a.T.ConeGeometry(1.04,1.67,4),0xff782c,[0,0,0],0))
  face.children[0].rotation.z=pi
  for(const d of [-1,1])face.add(a.solid(new a.T.ConeGeometry(.31,.74,3),wood,[d*.59,1.05,0],0),a.ball(d*.31,.34,.52,.087,navy))
  face.add(a.ball(0,-.73,.12,.156,navy))
  a.animate(2,t=>face.rotation.z=.16*t)
}
function holder(a:Stage){
  const pen=a.drum(2.21,.97,0,.146,2.26,red,0,'pen')
  a.drum(2.27,-.63,.19,.87,1.46,sky,2,'cup')
  a.ring(3.17,-.59,.19,.44,cream,2,'cup')
  a.animate(2,t=>{pen.position.y=.97-.77*t;pen.rotation.z=.27*t})
}
function crown(a:Stage){
  a.actor(2.22,-.32,red,0,'queen',1.11)
  const g=a.group(2.22,1.63,0,2,'王冠')
  g.add(a.drum(0,0,0,.64,.26,gold))
  for(const i of [-1,0,1])g.add(a.solid(new a.T.ConeGeometry(.21,.54,4),gold,[i*.43,.31,.23],0))
  a.move(g,2,[2.22,.87])
}
function ruler(a:Stage){
  const r=a.group(2.21,.26,0,0,'red ruler')
  r.add(a.box(0,0,0,3.69,.87,.23,red))
  for(const i of range(21))r.add(a.box(-1.61+.16*i,.24,.14,.028,i%5?.19:.36,.046,cream))
  a.animate(2,t=>r.rotation.z=.63*(1-t))
}
function bus(a:Stage){
  const b=a.group(1.83,.17,0,0,'bus')
  b.add(a.box(0,0,0,3.04,1.57,1.23,gold))
  for(const i of range(4))b.add(a.box(-1.09+.73*i,.31,.63,.57,.57,.09,sky))
  for(const d of [-1,1])b.add(a.ball(d*.91,-.77,.46,.36,navy))
  a.move(b,2,[2.64,.17])
}
function run(a:Stage){
  for(const i of range(4))a.box(.76+i*.92,-1.18+.29*i,0,.91,.57*(i+1),1.36,wood,0,'up')
  const kid=a.actor(.76,-.21,sky,0,'run',.56)
  a.animate(2,t=>kid.position.set(.76+2.76*t,-.21+1.71*t+.21*Math.abs(Math.sin(4*pi*t)),0))
}
function van(a:Stage){
  const v=a.cart(2.21,-.76,blue,0,'van')
  v.add(a.box(-.28,.53,0,1.29,1.01,.87,cream))
  a.move(v,1,[1.33,-.76])
  a.actor(3.22,.24,green,2,'vet')
  a.move(a.size(tales.dog(a),.46),2,[3.51,-1.18])
}
function win(a:Stage){
  for(const d of [-1,1])a.actor(2.19+d*1.05,-.09,d===1?red:sky,0,'we',1.13)
  const trophy=a.group(2.2,-.39,.49,2,'win')
  trophy.add(a.solid(new a.T.CylinderGeometry(.52,.17,.86,18),gold,[0,0,0],0),a.drum(0,-.52,0,.08,.72,gold),a.drum(0,-.86,0,.41,.13,gold))
  a.move(trophy,2,[2.2,1.26])
}
function six(a:Stage){
  a.box(2.21,-.89,0,3.43,1.24,1.04,wood,0,'box')
  for(const i of range(6))a.move(a.ball(1.26+i%3*.92,1.88,.81,.33,gold,2,'six'),2,[1.26+i%3*.92,-.69+.78*Math.floor(i/3)])
}
function yoyo(a:Stage){
  const toy=a.group(2.19,.98,0,0,'yellow yo-yo')
  toy.add(a.drum(0,0,0,.66,.86,gold),a.ring(0,0,.46,.29,red))
  toy.children[0].rotation.x=pi/2
  const string=a.drum(2.19,1.42,0,.036,1.17,cream,0,'线')
  a.animate(2,t=>{
    const y=.98-1.94*Math.sin(2*pi*t)**2
    toy.position.y=y;toy.rotation.z=3.92*Math.sin(pi*t)
    string.position.y=(2.02+y)/2;string.scale.y=(2.02-y)/1.17
  })
}
function zip(a:Stage){
  for(const d of [-1,1]){
    a.box(2.21+d*.69,.14,0,1.31,3.42,.18,blue,0,'布')
    for(const i of range(12))a.box(2.21+d*.15,1.63-.27*i,.17,.32,.14,.13,cream,0,'拉链齿')
  }
  a.move(a.ring(2.21,-1.19,.37,.31,gold,1,'zip',.092),1,[2.21,1.38])
  a.label('？',[3.89,.89,.52],2,.76)
}
