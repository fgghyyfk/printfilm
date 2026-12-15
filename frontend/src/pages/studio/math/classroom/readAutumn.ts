import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { bird,fish,pony } from './recognitionPinyin.ts'
import { dog } from './recognitionTales.ts'
import { boat } from './recognitionAutumn.ts'

type Stage=Parameters<LessonScene>[0]

export const readAutumn:[string,Entry[]][]=[
  ['第5单元',[
    ['从段首空格数自然段','开头 看短文第一行，开头空了两个字的位置。再看看下一行，它只是接着前面写。','再找 找到又空两格的地方，第二段从这里开始。这一段把目光移到了天空。','数清 最后一段很短，感叹秋天的到来。数一数，一共有三个自然段。',paragraph],
    ['从一片到一片片','一片 先看一片黄叶，数一数，只有一片。','一片片 又有叶子接连落下，说一片片，眼前就有了许多叶子。','试说 换成云试一试。一朵云和一朵朵云，你想到的画面一样吗？',manyLeaves],
    ['雁群排成了什么字','观察 抬头看，一群大雁从远处飞来了。','人字 中间的大雁在前，两边斜着展开，像一个人字。','一字 接着排成一横，像一个一字。试着用一会儿和一会儿说说这两种变化。',flock],
    ['用两个那么说天空','看颜色 看蓝天，先说颜色，天那么蓝。','看高度 小鸟飞到树顶上方，离天还很远。再说高度，天那么高。','连起来 两次说那么，分别说出颜色和高度。你还能用两个那么来夸一夸面前的大树吗？',skyHigh],
    ['用感叹的语气读秋天来了','发现 树叶黄了，我发现了秋天的变化。先用平常的语气说一遍。','惊喜 突然看见雁群，忍不住发出一声感叹，啊！','读出感情 秋天来了！试着把发现秋天时的惊喜读出来，读到感叹号停一停。',exclaim],
    ['看地面和天空背秋天','地面 看树叶的颜色和落下的动作。第一段先说天气，再说树叶。','天空 抬起头来，第二段先看天空，再说雁群的队形。','心情 最后一段读出发现秋天的心情。按地面、天空、心情的次序试着背。',recallAutumn],
    ['单独数数时的一','数数 书桌上来了一本书。只报数，不带量词，一。','声调 听一这个音，声音高而平，是第一声。','比较 再从一数到三。单独数数时，第一声读得平稳。',oneTone(1)],
    ['一片片和一会儿怎么读','片 看叶子飘下来，读一片片。片是第四声，前面的一变成第二声。','会 等一会儿。会也是第四声，前面的一同样要往上扬。','比较 读一片片，一会儿。跟着金色小球，体会先扬起来再落下去的变化。',oneTone(2)],
    ['一群的第一个字怎么读','群 大雁聚在一起，可以说一群。单独读群，读第二声。','连读 再读一群。群前面的一念第四声，声音从高往下落。','比较 一群大雁，一片树叶。两处的一，读音有什么不同？',oneTone(4)],
    ['采莲的采是什么动作','看清 荷叶中间有一个莲蓬，找找莲子藏在哪里。','动作 小船靠近莲蓬，把莲蓬摘下来，放到船里。这个采就是采摘。','换词 采莲、采花。换成树上的果子，还可以说采果子。',picking],
    ['田田写出了怎样的莲叶','一片 水面上只有一片莲叶，看得见周围大片的水。','连片 越来越多的莲叶长在一起，前后相接，层层叠叠。','读诗 诗中的田田形容莲叶茂盛的样子。看着满池的莲叶，再读这个词。',lotusPond],
    ['鱼在莲叶间怎样戏水','观察 小鱼从一片莲叶旁边游过来。','穿行 它从两片莲叶中间穿过去，又绕了回来。间是中间的意思。','体会 再看它摆着尾巴转弯，像在玩耍。诗人用一个戏字写出小鱼的活泼。',playing],
    ['莲叶东和莲叶西','定方向 把莲叶放在中间。这张图上北下南，右边是东，左边是西。','找东 小鱼游到莲叶的东边。看清哪一个方向亮了。','找西 再游到莲叶的西边。说一说，小鱼从莲叶哪一边游到了哪一边？',fishDirections(false)],
    ['莲叶南和莲叶北','参照 仍然看中间的莲叶。图上南在下面，北在上面。','找南 小鱼转了个弯，游到莲叶南边。','找北 现在小鱼到北边了。换你指出南和北，再把这两个方向按诗里的次序说出来。',fishDirections(true)],
    ['抓住反复的句式背江南','开头 从江南采莲说起，接着想到密密的莲叶。','中间 先总说鱼在叶间玩耍，再依次看东边和西边。','结尾 最后看南边和北边。试着背一遍，听听哪些字重复，哪一个字一直在换。',poemRoute],
    ['小鸡的脚印为什么像竹叶','找脚 小鸡踩过雪地，三根朝前的脚趾分开了。','看印 看雪地上留下的细长印子，像从同一点伸出来的几片叶子。','比较 把竹叶移到脚印旁。尖尖的、细长的，课文说小鸡画竹叶。',tracks(0)],
    ['小狗的脚印为什么像梅花','找脚 小狗的爪子下面有肉垫。','看印 雪地上有一块较大的印子，旁边还有几块小印子。','比较 看看梅花，几片圆圆的花瓣围在一起。课文用梅花来比喻小狗的脚印。',tracks(1)],
    ['小鸭的脚印为什么像枫叶','找脚 小鸭的脚趾之间连着一层蹼。','看印 踩过雪地，留下的脚印连成一片，前边还有尖角。','比较 对照枫叶展开的形状。小鸭和小鸡的脚印，哪一个中间连成一片？',tracks(2)],
    ['小马的脚印为什么像月牙','找脚 小马跑过雪地，马蹄踩在雪上。','看印 看课文把蹄印画成了一道弯弯的弧。','比较 把一弯月牙转过来，它和蹄印哪里相似？这就是小马画月牙的意思。',tracks(3)],
    ['不用画笔怎么能画画','材料 先看雪地，松软的雪像一张大画纸。','脚步 小狗每走一步，就在身后留下一个脚印。','想象 这些小花一样的印子连成了一幅画。想想课文为什么把动物叫作小画家。',snowWalk],
    ['青蛙为什么没有参加','找一找 雪地上能看到一串脚印，怎么没有青蛙的呢？','换位置 让我们看看洞里。故事里的青蛙正在这里睡觉。','说原因 冬天冷，青蛙在冬眠。试着用因为和所以，把它没来的原因说清楚。',winterFrog],
    ['草芽尖尖在对谁说话','观察 春天的小草从土里钻出来，最上端尖尖的。','听众 一只小鸟飞过来。想象草芽会对小鸟说什么。','仿说 把自己当作草芽，用我的口气介绍春天。再想想柳条会怎样介绍自己。',seasonVoice(0)],
    ['荷叶圆圆的夏天','看形状 从上面看荷叶，叶子圆圆的。','找听众 青蛙跳到荷叶旁。现在是谁在对谁说话？','仿说 试着用荷叶的口气介绍夏天。再换成荷花，说说它的颜色。',seasonVoice(1)],
    ['谷穗为什么像在鞠躬','看谷穗 秋天，谷粒饱满，谷穗垂下来。','比动作 小朋友弯下腰鞠躬，和谷穗弯弯的样子很像。','拟人 诗里把谷穗当作人来写。学着它的样子，弯弯腰，介绍秋天。',seasonVoice(2)],
    ['雪人怎样挺起肚子','看外形 冬天的雪人，肚子圆鼓鼓的。','做动作 把肚子往前一挺，看上去多神气。','读语气 课文说雪人很顽皮。学着它的样子，试着读出调皮又自信的语气。',seasonVoice(3)],
    ['换一个景物仿说四季','选季节 我喜欢春天，想选柳树来介绍它。','找特点 看柳条又细又长，可以说柳条长长。','仿说 想象柳条向小燕子挥手，说自己就是春天。你最喜欢哪个季节？也来选一种景物说说。',willow],
  ]],
]

function paragraph(a:Stage){
  a.box(-1.29,.26,-.5,5.41,4.05,.21,cream,0,'段落排版示意')
  for(const [i,lines] of [[10,8],[10,12,6],[7]].entries()){
    const y=[1.81,.58,-1.17][i]
    for(const [j,n] of lines.entries()){
      for(const k of range(n)){
        const x=-3.49+.39*(k+(j===0?2:0))
        a.box(x,y-j*.48,0,.26,.25,.12,navy,i,'一格代表一个字')
      }
    }
    for(const k of [0,1])a.box(-3.49+k*.39,y,0,.32,.32,.06,gold,i,'段首空两格')
    const dot=a.ball(-3.49,y,.15,.086,red,i,'段首位置')
    a.move(dot,i,[-3.1,y,.15])
    a.label('第'+(i+1)+'段',[2.71,y],i,.54)
  }
  a.captions()
}
function leaf(a:Stage,x:number,y:number,s:number){
  const item=a.group(x,y,.24,s,'黄叶')
  const blade=a.ball(0,0,0,.34,gold)
  blade.scale.set(.68,1.33,.26)
  item.add(blade,a.drum(0,-.14,.08,.023,.89,wood))
  return item
}
function manyLeaves(a:Stage){
  for(const i of range(8)){
    const x=i?-1.78+.79*i:-3.4,s=i?1:0
    const item=leaf(a,x-.56,.9,s)
    a.move(item,s,[x,-1.39+(i%2)*.37],.21)
    a.animate(s,t=>item.rotation.z=(1.5+i*.91)*t)
  }
  for(const x of [-3.39,.28,1.68,3.08]){
    const cloud=a.group(x,1.33,0,2,'云朵')
    for(const j of [-1,0,1])cloud.add(a.ball(j*.35,0,0,j?.29:.5,cream))
    a.move(cloud,2,[x+.53,1.33])
  }
  a.captions()
}
function geese(a:Stage,i:number,s:number){
  const g=a.group(0,0,0,s,'大雁')
  const body=a.ball(0,0,0,.15,cream)
  body.scale.set(.72,1.89,1)
  g.add(body,a.drum(0,.28,0,.046,.34,cream),a.ball(0,.48,0,.079,navy))
  for(const d of [-1,1]){
    const joint=a.group(0,.03,0)
    const wing=a.ball(.22*d,0,0,.19,sky)
    wing.scale.set(1.4,.54,.33)
    joint.add(wing)
    g.add(joint)
    a.actions.push((phase,t)=>joint.rotation.y=d*.96*Math.sin(8*pi*(phase+t)+i*.57))
  }
  return g
}
function flock(a:Stage){
  for(const i of range(7)){
    const g=geese(a,i,0),j=i-3
    a.actions.push((s,t)=>{
      const u=s===0?0:s===1?t:1,v=s===2?t:0
      const y=.48*Math.sin(i*7.4)+(s===0?t-1:0)
      g.position.set(j*(.66+.45*u),y*(1-u)+(1.72-.91*Math.abs(j))*u*(1-v)+.32*v,0)
      g.scale.setScalar(s===0?.36+.59*t:.95)
    })
  }
  a.captions()
}
function skyHigh(a:Stage){
  a.box(0,0,-1.93,7.98,4.18,.11,blue,0,'蓝天')
  a.tree(-1.76,-1.81)
  const b=bird(a,-.54,-.88,cream)
  a.move(b,1,[1.63,1.36],.36)
  a.path([[-3.06,-1.66,.2],[-3.06,1.91,.2]],gold,2,.056,'高')
  a.label('那么蓝',[2.18,-.79,.4],2)
  a.label('那么高',[-1.85,1.48,.4],2)
  a.captions()
}
function exclaim(a:Stage){
  a.tree(-2.63,-1.52,0,1.32)
  a.move(leaf(a,-2.14,1.45,0),0,[-1.39,-1.21])
  for(const j of range(4)){
    const g=geese(a,j,1)
    g.rotation.z=-pi/2
    a.move(g,1,[.86+j*.87,1.6-j*.57])
  }
  const mark=a.drum(.1,1.86,.5,.17,1.55,gold,2,'感叹号')
  a.move(mark,2,[.1,.46])
  a.ball(.1,-.85,.5,.19,gold,2,'感叹号')
  a.captions()
}
function recallAutumn(a:Stage){
  a.tree(-2.89,-1.29,0,1.15)
  for(const i of range(4))a.move(leaf(a,-3.58+i*.44,1.38,0),0,[-3.02+i*.44,-1.11])
  for(const i of range(5)){
    const g=geese(a,i,1)
    a.animate(1,t=>g.position.set(.21+i*.87,1.33-.68*Math.abs(i-2)*(1-t),0))
  }
  const child=a.actor(1.56,-.86,sky,2,'发现秋天',.76)
  a.animate(2,t=>child.position.y=-.86+.64*Math.sin(pi*t))
  a.label('啊！',[2.84,-.31],2,.84)
  a.captions()
}
export function pitch(a:Stage,x:number,y:number,tone:number,s:number,label:string){
  const point=(u:number)=>[x+2.36*(u-.5),y+(tone===1?.49:tone===2?u-.39:tone===3?2.21*(u-.42)**2-.42:.56-u),.56]
  a.path(range(40).map(i=>point(i/39)),sky,s,.048,label)
  const dot=a.ball(0,0,0,.141,gold,s,label)
  a.animate(s,t=>dot.position.fromArray(point(t)))
  a.label(label,[x,y-.89,.23],s,.48)
}
function oneTone(tone:number):LessonScene{
  return a=>{
    if(tone===1){
      a.move(a.book(-2.36,1.66,0,red,0,'一本书'),0,[-2.36,-.88])
      for(const i of [0,1])a.move(a.book(-2.36,.76+i*.54,0,i?blue:green,2,'再添一本'),2,[-2.36,-.49+i*.39])
      pitch(a,1.88,.54,1,1,'yī　单读')
    }else if(tone===2){
      for(const i of range(4))a.move(leaf(a,-3.48+i*.76,1.97,0),0,[-3.13+i*.76,.36])
      pitch(a,1.88,1.31,2,0,'yí　片片')
      pitch(a,1.88,-.78,2,1,'yí　会儿')
      a.ring(-2.25,-.93,0,.86,cream,1,'一会儿')
      const hand=a.group(-2.25,-.93,0,1,'经过一点时间')
      hand.add(a.drum(0,.34,0,.043,.68,gold))
      a.animate(1,t=>hand.rotation.z=-1.58*t)
    }else{
      for(const i of range(4))a.move(geese(a,i,0),0,[-3.68+i*.94,1.32-i*.53])
      pitch(a,1.92,1.24,2,0,'qún　群')
      pitch(a,1.92,-.76,4,1,'yì　群')
      a.move(leaf(a,-1.79,1.42,2),2,[-2.31,-1.24])
    }
    a.captions()
  }
}
function pond(a:Stage){
  const water=a.drum(0,.19,-1.16,2.17,.11,blue,0,'池塘')
  water.rotation.x=1.49
  a.animate(0,t=>water.scale.set(1.96*t,1,t))
}
function pad(a:Stage,x:number,y:number,s:number,r=.64){
  const g=a.group(x,y,0,s,'莲叶')
  const leaf=a.solid(new a.T.CylinderGeometry(r,r,.09,32,1,false,.2,pi*1.84),green,[0,0,0],0)
  leaf.rotation.x=1.33
  g.add(leaf)
  for(const i of range(7)){
    const v=i*.8+.83
    g.add(a.rod([0,0,.079],[.88*r*Math.sin(v),.86*r*Math.cos(v),.078],.019,0x268559))
  }
  return g
}
function picking(a:Stage){
  a.box(0,-1.31,-.57,8.11,.19,2.41,blue,0,'水面')
  for(const x of [-3.24,-1.31])pad(a,x,-.83,0)
  a.drum(-2.25,-.05,0,.057,2.44,green,0,'莲梗')
  const pod=a.group(-2.25,1.14,.15,0,'莲蓬')
  pod.add(a.solid(new a.T.CylinderGeometry(.73,.26,.46,16),green,[0,0,0],0))
  for(const j of range(7))pod.add(a.ball(.45*Math.cos(j*pi/3.5),.21,.45*Math.sin(j*pi/3.5),.116,cream))
  pod.rotation.x=.6
  const skiff=boat(a,3,-.68)
  a.move(skiff,1,[.66,-.68])
  a.animate(1,t=>{const u=Math.max(0,2*t-1);pod.position.set(-2.25+2.45*u,1.14-1.56*u+Math.sin(pi*u),.64)})
  a.tree(3.14,-1,2,.96)
  a.move(a.fruit(3.14,.81,2),2,[2.79,-.61])
  a.captions()
}
function lotusPond(a:Stage){
  pond(a)
  pad(a,0,.17,0,1.02)
  for(const i of range(15)){
    const r=1.47+i*.047
    const g=pad(a,1.61*r*Math.sin(i*2.4),.21+.77*r*Math.cos(i*2.4),1,.61)
    g.position.z=i*.036
    a.animate(1,t=>{g.scale.setScalar(Math.max(0,Math.min(1,t*3-i*.13)));g.rotation.z=i+t})
  }
  a.label('田田',[0,.13,.97],2,.66,'#132d30')
  a.captions()
}
function playing(a:Stage){
  pond(a)
  for(const d of [-1,1])pad(a,d*1.66,.29,0,.93)
  const swimmer=a.size(fish(a,-3.48,-1.26),.62)
  a.actions.push((s,t)=>{
    const u=pi*2*t
    if(s===0)swimmer.position.set(-3.45+t*2.89,-1.18,.11)
    if(s===1)swimmer.position.set(-.56+.56*t,-1.18+t*2.71,.11)
    if(s===2)swimmer.position.set(2.95*Math.sin(u),.22+1.31*Math.cos(u),.34)
    swimmer.rotation.z=s===0?t*1.31:s===1?1.31*(1-t):-u
  })
  a.captions()
}
function fishDirections(vertical:boolean):LessonScene{
  return a=>{
    pad(a,0,.24,0,1.06)
    const swimmer=a.size(fish(a,.23,.35,1),.59)
    for(const d of [-1,1])a.label(vertical?(d<0?'南':'北'):(d<0?'西':'东'),vertical?[1.38,.27+d*1.66]:[3.88,.27],0)
    a.actions.push((s,t)=>{
      const u=s===1?t:1-2*t
      swimmer.position.set(vertical?.24:2.71*u,.21+(vertical?-1.76*u:0),.62)
      swimmer.rotation.z=(vertical?-pi/2:0)+(s===2?Math.min(t*4,1)*pi:0)
    })
    a.captions()
  }
}
function poemRoute(a:Stage){
  for(const x of [-.93,0,.93])pad(a,x,.16,0,.58)
  const swimmer=a.size(fish(a,0,0,1),.54)
  for(const [i,point] of [[3.41,.26],[-3.41,.26],[1.24,-1.51],[1.24,1.92]].entries())a.label('东西南北'[i],point,i<2?1:2)
  a.actions.push((s,t)=>{
    const q=Math.min(1,2*t)
    const r=Math.max(0,2*t-1)
    swimmer.position.set(s===1?2.4*(q-2*r):-2.4*(1-q),.23+(s===1?0:1.73*(2*r-q)),.68)
    swimmer.rotation.z=s===1?pi*r:-pi/4+.75*pi*r
  })
  a.captions()
}
function imprint(a:Stage,n:number,x:number,y:number,s:number,compare=false){
  const c=compare?[green,red,gold,cream][n]:blue
  const g=a.group(x,y,.29,s,(compare?['竹叶','梅花','枫叶','月牙']:['鸡爪印','小狗的肉垫','鸭蹼印','马蹄印'])[n])
  if(n===0){
    for(const d of [-1,0,1]){
      const v=d*.71
      if(compare){
        const blade=a.ball(.84*Math.sin(v),.85*Math.cos(v)-.61,0,.18,c)
        blade.scale.set(.87,4.88,.38)
        blade.rotation.z=-v
        g.add(blade)
      }else g.add(a.rod([0,-.62,0],[1.62*Math.sin(v),1.62*Math.cos(v)-.62,0],.099,c))
    }
    if(!compare)g.add(a.rod([0,-.61,0],[.17,-1.06,0],.08,c))
  }else if(n===1){
    if(compare){
      for(const j of range(5))g.add(a.ball(.69*Math.sin(j*2*pi/5),.69*Math.cos(j*2*pi/5),0,.51,c))
      g.add(a.ball(0,0,.31,.31,gold))
    }else{
      const pad=a.ball(0,-.43,0,.54,c)
      pad.scale.set(1.28,.86,.44)
      g.add(pad)
      for(const j of range(4))g.add(a.ball((j-1.5)*.53,j%3?.67:.26,0,.261,c))
    }
  }else if(n===2){
    const shape=new a.T.Shape()
    shape.moveTo(0,-.72)
    for(const d of compare?[-2,-1,0,1,2]:[-1,0,1]){
      const v=d*(compare?.52:.59)
      shape.lineTo(1.91*Math.sin(v),1.91*Math.cos(v)-.72)
      shape.lineTo(1.1*Math.sin(v+.27),1.1*Math.cos(v+.27)-.72)
    }
    shape.closePath()
    g.add(a.solid(new a.T.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:false}),c,[0,0,0],0))
    if(compare)g.add(a.drum(0,-.91,0,.043,.57,wood))
  }else{
    const crescent=new a.T.Shape()
    crescent.moveTo(-1.26,.47).bezierCurveTo(-1.06,-1.21,1.06,-1.21,1.26,.47)
      .bezierCurveTo(.62,-.32,-.62,-.32,-1.26,.47)
    g.add(a.solid(new a.T.ExtrudeGeometry(crescent,{depth:.18,bevelEnabled:false}),c,[0,0,0],0))
  }
  return g
}
function tracks(n:number):LessonScene{
  return a=>{
    a.box(0,-1.41,-.46,8.56,.24,1.74,cream,0,'雪地')
    const walker=n===3?pony(a,-3.63,0):n===1?dog(a):bird(a,-3.63,0,n===0?gold:cream,n===2)
    if(n===0||n===2){
      if(!n)walker.add(a.ball(.47,.94,0,.14,red),a.ball(.66,.94,0,.105,red))
      for(const d of [-1,1])walker.add(a.drum(.29*d,-.72,0,.057,.61,gold),a.box(.29*d+.06,-1.03,0,.31,.09,.28,gold))
    }
    const k=[.96,.68,.96,.74][n]
    a.size(walker,k)
    a.animate(0,t=>walker.position.set(-3.61+.64*t,-1.26+1.1*k+.17*Math.sin(2*pi*t)**2,0))
    const stamp=imprint(a,n,0,.13,1)
    a.animate(1,t=>{stamp.rotation.x=(1-t)*1.35;stamp.scale.setScalar(.21+t*.6)})
    const match=imprint(a,n,3.69,.13,2,true)
    a.animate(2,t=>{match.rotation.z=(1-t)*1.02;match.position.x=3.69-t*.81;match.scale.setScalar(.79)})
    a.captions([['小鸡','小狗','小鸭','小马'][n],'脚印',['竹叶','梅花','枫叶','月牙'][n]])
  }
}
function snowWalk(a:Stage){
  a.box(0,-.74,-.34,8.28,1.92,.24,cream,0,'雪地')
  const pup=a.size(dog(a),.59)
  a.animate(1,t=>pup.position.set(-3.34+6.36*t,.79+.12*Math.sin(8*pi*t)**2,.24))
  for(const i of range(8)){
    const print=imprint(a,1,-3.39+i*.81,-.79+i%2*.46,1)
    print.rotation.z=-pi/2
    a.animate(1,t=>print.scale.setScalar(.24*Math.max(0,Math.min(1,t*8-i))))
  }
  a.label('脚印像花朵',[-1.47,1.32],2)
  a.captions()
}
export function frog(a:Stage,x:number,y:number,s:number,asleep=false){
  const f=a.group(x,y,.44,s,'青蛙')
  f.add(a.ball(0,0,0,.62,green))
  for(const d of [-1,1]){
    f.add(a.ball(.52*d,-.31,0,.28,green),a.ball(.32*d,.43,.12,.26,cream))
    if(asleep)f.add(a.box(.32*d,.39,.37,.32,.047,.04,navy))
    else f.add(a.ball(.32*d,.45,.35,.087,navy))
  }
  return f
}
function winterFrog(a:Stage){
  a.box(0,-.79,-.67,8.47,2.26,.6,wood,0,'地下')
  a.box(0,.87,-.21,8.47,1.13,.45,cream,0,'地面积雪')
  for(const i of range(6))a.size(imprint(a,0,-3.28+i*.73,.81+i%2*.21,0),.24)
  const cave=a.ball(1.22,-.81,-.24,.91,navy,1,'洞穴')
  a.animate(1,t=>cave.scale.set(1.73*t,t,.28))
  const f=frog(a,1.22,-.96,1,true)
  a.animate(2,t=>f.scale.set(.81,.72+.036*Math.sin(pi*4*t),.78))
  a.label('冬眠',[-1.72,-.81,.34],2)
  a.captions()
}
function seasonVoice(n:number):LessonScene{
  return a=>{
    a.box(0,-1.42,0,8.12,.19,1.83,[wood,blue,green,cream][n],0,'地面')
    if(n===0){
      for(const i of range(5)){
        const shoot=a.solid(new a.T.ConeGeometry(.24,1.83,6),green,[-3+i*.51,-.42,0],0,'草芽')
        a.animate(0,t=>{shoot.scale.y=t;shoot.position.y=-1.31+.91*t;shoot.rotation.z=(2-i)*.13})
      }
      const guest=bird(a,3.71,1.36,gold)
      guest.userData.phase=1
      guest.rotation.y=pi
      a.move(guest,1,[1.66,-.74])
    }else if(n===1){
      a.drum(-1.86,-.57,0,.057,1.49,green,0,'叶柄')
      const g=pad(a,-1.86,.29,0,1.38)
      a.animate(0,t=>g.rotation.x=(1-t)*1.16)
      a.move(frog(a,3.52,-.73,1),1,[1.55,-.73],1.5)
    }else if(n===2){
      a.drum(-2.27,-.31,0,.069,2.14,green,0,'茎')
      const ear=a.group(-2.27,.76,0,0,'谷穗')
      for(const j of range(9))ear.add(a.ball(-.13+.26*(j%2),.11+j*.16,0,.16,gold))
      a.animate(0,t=>ear.rotation.z=-2.26*t)
      const person=a.actor(1.67,-.17,sky,1,'鞠躬')
      person.rotation.y=-pi/2
      const torso=person.children.filter(o=>o.position.y>-.61)
      const hip=a.group(0,-.45,0)
      for(const part of torso){part.position.y+=.45;hip.add(part)}
      person.add(hip)
      a.animate(1,t=>hip.rotation.x=1.02*t)
    }else{
      const snow=a.group(0,-.34,0,0,'雪人')
      snow.add(a.ball(0,0,0,1,cream),a.ball(0,1.46,0,.66,cream),a.ball(0,1.42,.66,.116,red))
      for(const d of [-1,1])snow.add(a.ball(d*.24,1.63,.59,.072,navy),a.rod([d*.71,.37,0],[d*1.49,.84,.18],.064,wood))
      snow.rotation.y=.87
      a.animate(1,t=>{snow.children[0].position.z=.51*t;snow.children[1].rotation.z=.19*t})
    }
    a.label(['柳条','荷花','弯弯','顽皮'][n],[n===3?2.53:0,1.94],2)
    a.captions()
  }
}
function willow(a:Stage){
  a.drum(-2.31,-.24,0,.174,2.61,wood,0,'柳树')
  a.rod([-2.31,.64,0],[1.38,1.82,0],.094,wood,0,'树枝')
  for(const i of range(7)){
    const twig=a.group(-1.93+i*.51,.76+i*.16,0,1,'长长的柳条')
    twig.add(a.drum(0,-1.16,0,.031,2.32,green))
    for(const j of range(6)){
      const blade=a.ball(.11,-.36-j*.39,0,.15,green)
      blade.scale.set(.51,1.55,.4);blade.rotation.z=.49
      twig.add(blade)
    }
    a.animate(1,t=>twig.scale.y=t)
    a.animate(2,t=>twig.rotation.z=.25*Math.sin(3*pi*t+i*.24))
  }
  const guest=bird(a,3.65,1.21,navy)
  guest.userData.phase=2
  guest.rotation.y=pi
  a.move(guest,2,[2.84,.28])
  a.captions()
}
