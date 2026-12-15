import type { Entry } from './books.ts'
import { type LessonScene,sky,green,red,gold,cream,navy,blue,wood,pi,range } from './stage.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { paired } from './englishThree.ts'
import { tool } from './jingSchool.ts'
import { doll,bus } from './jingToys.ts'
import { trace } from './letterStrokes.ts'

type Stage=Parameters<LessonScene>[0]
function day(a:Stage){
  const kid=a.actor(-3,.02,sky,0,'student',.8)
  a.box(-3,.13,-.74,1.68,2.54,.16,wood,0,'door')
  a.ball(-2.42,0,-.53,.115,gold,0,'handle')
  a.actor(0,.13,green,1,'teacher',1.14)
  a.actor(3,.13,blue,2,'dad',1.12)
  a.ball(-2.99,2.03,0,.42,gold,0,'morning')
  a.ball(3,2.03,0,.37,cream,2,'evening')
  a.actions.push((s,t)=>{
    kid.position.set([-3,-2.74,-1.04][s]+[.26,1.7,3.05][s]*t,.1*Math.abs(Math.sin(5*pi*t)),.55)
    kid.rotation.y=.69
  })
}
function puppet(a:Stage){
  for(const [i,d] of [-1,1].entries()){
    const finger=a.group(1.98*d,-.06,0,i,i?'Pip':'Sam')
    finger.add(a.drum(0,-.72,0,.42,1.64,0xffc791),a.ball(0,.08,0,.42,0xffc791))
    const mask=face(a,i?'cat':'dog',0,.76,0)
    finger.add(mask)
    a.animate(i,t=>finger.rotation.z=d*.49*(1-t))
    a.animate(2,t=>finger.position.y=-.06+.39*Math.max(0,d*Math.sin(4*pi*t)))
    a.label(i?'Pip':'Sam',[d*1.98,-1.21,.58],i,.46,'#123942')
  }
}
function names(english:boolean):LessonScene{
  return a=>{
    a.actor(0,.01,english?sky:red,0,'name',1.37)
    for(const [i,name] of (english?['Amy','Hall']:['Li','Lin']).entries()){
      const x=i?2.51:-2.51, s=Number(english!==!!i)+1
      a.label(name,[x,.52,.16],0,.78)
      const hoop=a.ring(x,1.57,.14,1.02,s===1?gold:sky,s,name)
      hoop.userData.scale.y=.52
      a.move(hoop,s,[x,.52])
      a.label(s===1?'姓':'名',[x,-.76,.16],s,.57)
    }
  }
}
function birds(a:Stage){
  a.rod([-4,-1.03,0],[4,-1.03,0],.16,wood,0,'branch')
  for(const d of [-1,1]){
    const g=a.group(d*2.24,0,0,0,d<0?'rooster':'owl')
    g.add(a.ball(0,0,0,.88,d<0?cream:wood))
    if(d<0)for(const j of [-1,0,1])g.add(a.ball(j*.29,1.18,0,.21,red))
    const head=a.ball(0,.61,.11,.68,d<0?cream:wood)
    g.add(head)
    for(const j of [-1,1]){
      const eye=a.ball(j*.27,.64,.74,.107,navy)
      g.add(a.ball(j*.27,.64,.56,.238,gold),eye)
      a.actions.push((s,t)=>eye.scale.y=s===2?t+.04:s===(d<0?0:1)?1:.07)
    }
    g.add(a.solid(new a.T.ConeGeometry(.16,.37,4),gold,[0,.32,.96],0))
    g.children.at(-1)!.rotation.z=pi
    a.animate(2,t=>g.rotation.z=d*.27*t)
  }
  const sun=a.ball(0,.39,0,.58,gold,0,'day')
  a.animate(0,t=>sun.position.y=.39+1.2*t)
  a.actions.push(s=>sun.visible=s===0)
  a.move(a.ball(0,.39,0,.46,cream,1,'night'),1,[0,1.59])
}
function contents(a:Stage){
  a.size(tool(a,'schoolbag',-3.28,0,0),1.1)
  a.move(tool(a,'pencil box',-3.28,.49,0),0,[-.01,-.79,.72],1.27)
  for(const [i,name] of ['pen','pencil','ruler','eraser','crayon','sharpener'].entries()){
    const s=i<3?1:2
    const x=i<3?[-1.69,-.86,.85][i]:3.34
    const g=a.size(tool(a,name,0,-.73,s),i===2?.74:.64)
    a.move(g,s,[x,i<3?1.18:1.56-(i-3)*1.37],.56)
  }
}
function bingo(a:Stage){
  for(const [i,name] of ['pencil','ruler','pencil box','eraser','pen','schoolbag','crayon','sharpener','ball'].entries()){
    const x=i%3*2.4-2.4,y=1.81-Math.floor(i/3)*1.42
    const s=[1,4,7].indexOf(i)
    const obj=i===8?a.ball(x,y,0,.38,red):a.size(tool(a,name,x,y,0),.45)
    obj.userData.note=name+(s<0?' · 再听一次':' · 第'+(s+1)+'个')
    if(s>=0)a.ring(x,y,.77,.68,gold,s,name)
  }
  for(const d of [-1,1]){
    a.rod([-3.61,.39+d*.71,-.51],[3.61,.39+d*.71,-.51],.027,sky)
    a.rod([d*1.21,-1.71,-.51],[d*1.21,2.51,-.51],.027,sky)
  }
}
function brush(a:Stage){
  const page=a.box(.08,.24,-.23,3.76,3.91,.12,cream,0,'paper')
  a.animate(0,t=>page.rotation.z=.74*(1-t))
  const pen=a.group(-2.92,.08,.38,1,'writing brush')
  pen.add(a.drum(0,.49,0,.12,2.08,wood),a.drum(0,-.55,0,.15,.38,navy))
  const tip=a.solid(new a.T.ConeGeometry(.16,.68,16),navy,[0,-1.07,0],0)
  tip.rotation.z=pi;pen.add(tip)
  const stroke=a.box(0,-.48,.01,2.51,.156,.08,navy,2,'ink')
  a.animate(1,t=>pen.position.set(-2.92+1.73*t,.08+.85*t,.38))
  a.animate(2,t=>{
    stroke.scale.x=t;stroke.position.x=-1.21+1.26*t
    pen.position.x=-1.19+2.51*t
  })
}
function ink(a:Stage){
  const stone=a.drum(.96,-.67,0,1.71,.51,0x647985,0,'ink stone')
  stone.rotation.x=.42
  const stick=a.box(-2.42,.09,.27,.74,2.61,.56,navy,1,'ink stick')
  stick.rotation.z=-.18
  const pool=a.drum(.96,-.41,.13,1.32,.05,0x081628,2,'ink')
  pool.rotation.x=.42
  a.animate(2,t=>{
    stick.position.set(-2.42+3.38*Math.min(1,t*3)+.47*Math.sin(6*pi*t),.09+.88*Math.min(1,t*3),.58)
    pool.scale.setScalar(Math.max(0,1.5*t-.5))
  })
}
function teamwork(a:Stage){
  a.box(.13,.17,-.76,5.22,3.44,.19,cream,0,'paper')
  const writing=a.box(-1,.11,-.56,2.62,.17,.03,navy,0,'line')
  const p=tool(a,'pencil',0,1.37,0)
  a.animate(0,t=>{p.position.x=-1.91+2.62*t;writing.scale.x=t;writing.position.x=-2.3+1.31*t})
  a.move(tool(a,'eraser',3.48,-.81,1),1,[.23,.11,.29],.31)
  a.animate(1,t=>{if(t>.86){writing.scale.x=1-(t-.86)*2;writing.position.x=-.99-(t-.86)*2.62}})
  a.move(tool(a,'ruler',-1.1,-1.17,2),2,[-1.1,-.38])
}
function pack(a:Stage){
  const box=tool(a,'pencil box',0,-.79,0)
  box.position.z=.96
  for(const [i,name] of ['ruler','pencil','sharpener'].entries()){
    const obj=a.size(tool(a,name,(i-1)*2.56,1.46,i),.69)
    a.move(obj,i,[0,-.91],.19)
    a.animate(i,t=>obj.rotation.z=i===1?t*pi/2:0)
  }
}
export const readA:[string,Entry[]][]=[
  ['Unit 1',[
    talk('阅读 · 从出门到回家','Good morning!|早晨出门，看看左边的太阳。','Hello, Mr Green!|到学校遇见老师，称呼放在姓的前面。','Good evening, Dad!|月亮升起来，回家时怎样和爸爸打招呼？',day),
    talk('指偶剧 · 轮流介绍',"Hi, I'm Sam.|左手戴上小狗指偶，先替它报名字。","I'm Pip.|右手的小猫接着介绍自己。",'Hello, Sam! Hello, Pip!|哪只指偶在动，就替它向另一只问好。',puppet),
    talk('名字里的顺序 · 中文姓名','Li Lin|把这位同学的姓名连起来读。','Li is my family name.|姓在前，看金圈停在哪一边。','Call me Lin.|蓝圈指向名，朋友可以这样称呼她。',names(false)),
    talk('名字里的顺序 · 英文姓名','Amy Hall|听听这位朋友的名字。','Hall is my family name.|她的姓排在后面，金圈在右边。','Call me Amy.|蓝圈指向名。叫她时用前面这个词。',names(true)),
    talk('故事 · 树枝上的两声问候','Good morning, Owl!|白天公鸡醒了，看看另一双眼睛。','Good evening, Rooster!|晚上猫头鹰醒了，公鸡却在睡。','Hello, my friend!|终于都醒了。试着给两个角色分别配音。',birds),
  ]],
  ['Unit 2',[
    talk('阅读 · 书包里套着什么','In my schoolbag.|先从书包里拿出文具盒。','A pen, a pencil and a ruler.|听前三样，按顺序点出它们。','An eraser, a crayon and a sharpener.|再找右边的三样。哪些东西在文具盒里？',contents),
    talk('文具宾果 · 听音连线','A ruler.|听第一样，在九宫格里找直尺。','A pen.|第二个是钢笔，看看和刚才的直尺是否同列。','A sharpener. Bingo!|找到卷笔刀。三个金圈排成一列，读一遍这一列的词。',bingo),
    talk('文房四宝 · 纸和笔','paper|把纸在桌上铺平。这个词指纸这种材料。','a writing brush|找出毛笔，观察和铅笔不同的笔尖。','Write on the paper.|毛笔在纸上留下一横。听动作和纸之间的小词。',brush),
    talk('文房四宝 · 砚和墨','an ink stone|灰色的石质容器是砚。','an ink stick|左边黑色长条是墨锭。听两个名称开头相同的词。','Make ink.|墨锭在砚上研磨，黑色的墨汁渐渐多起来。',ink),
    talk('故事 · 让同伴接着做','I can write.|铅笔画了一条过长的线。','I can erase.|橡皮来帮忙，擦去多余的部分。','I can help too.|直尺靠近线条。你能替直尺说说它的用途吗？',teamwork),
    talk('故事 · 文具盒的本领','Put the ruler in.|注意直尺落在盒子里面。','Put the pencil in too.|铅笔要怎样放才能装进去？','We work together.|卷笔刀也收进来了。用我们概括这些伙伴。',pack),
  ]],
]
function owners(a:Stage){
  const kids=paired(a)
  for(const [i,kid] of kids.entries()){
    kid.position.x=i?3.64:-3.64
    a.label(i?'Sue':'I',[kid.position.x,1.83],i,.55)
  }
  a.size(doll(a,-2.15,.97,0),.68)
  a.size(face(a,'cat',-1.74,-.66,0),.74)
  a.size(bus(a,1.62,.97,1),.67)
  const ball=a.ball(1.62,-.72,0,.48,red,1,'Sue · ball')
  a.move(ball,2,[-.13,-.72],1.46)
}
function exchange(a:Stage){
  paired(a)
  const bear=face(a,'panda',-1.42,-.14,0)
  const toy=a.size(bus(a,1.23,.34,1),.77)
  a.move(bear,2,[1.42,-.14],-.87)
  a.move(toy,2,[-1.23,.34],.95)
}
function shareBook(a:Stage){
  paired(a)
  const book=a.book(-1.75,-.39,.56,red,0,'book')
  a.move(book,1,[0,-.39],.74)
  a.animate(2,t=>{book.rotation.x=1.15*t;book.scale.setScalar(1+1.21*t)})
  for(const d of [-1,1])a.move(a.ball(2.61*d,.04,1.38,.16,cream,2,'hand'),2,[d*1.43,-.07])
}
function work(a:Stage){
  const [left,right]=paired(a)
  const box=a.box(0,-.98,.09,2.96,1.33,1.01,wood,0,'box')
  for(const kid of [left,right])a.animate(kid===left?0:1,t=>kid.position.x=(kid===left?-1:1)*(2.86-.99*t))
  a.animate(2,t=>box.position.y=-.98+.99*t)
}
function zoo(a:Stage){
  const rim=a.ring(0,-1.06,0,2.41,green,0,'zoo',.127)
  rim.rotation.x=1.29
  const lion=a.size(face(a,'lion',-3.16,1.17,1),.79)
  a.move(lion,1,[-1.08,-.26],.51)
  a.move(face(a,'panda',3.16,1.17,2),2,[1.06,-.26],.51)
}
function tour(a:Stage){
  const children=paired(a)
  const toy=a.size(bus(a,-1.37,-1.12,1),.58)
  for(const [i,name] of ['monkey','tiger','elephant'].entries()){
    a.size(face(a,name,(i-1)*1.68,.93,0),.61)
  }
  a.move(toy,2,[1.37,-1.12],.17)
  a.actions.push((s,t)=>children.forEach(kid=>kid.rotation.z=s===2?.19*Math.sin(t*4*pi):0))
}
function hours(a:Stage){
  for(const [i,h] of [9,13,19].entries()){
    const x=2.97*(i-1)
    a.ring(x,.73,0,1.18,sky,i,'clock')
    const g=a.group(x,.73,0,i,'hour')
    g.add(a.rod([0,0,.08],[0,.75,.08],.081,gold))
    a.rod([x,.73,0],[x,-.23,0],.041,cream,i,'minute')
    a.animate(i,t=>g.rotation.z=-pi/6*(h%12+.5)*t)
    a.label(h+':30',[x,-1.14],i,.51)
  }
}
function match(a:Stage){
  paired(a)
  const r=a.size(tool(a,'ruler',-1.36,.54,0),.78)
  const e=tool(a,'eraser',1.36,-.64,0)
  r.userData.note='钢尺 · 左边的同学'
  e.userData.note='橡皮 · 右边的同学'
  a.move(e,1,[-1.29,-.64],.41)
  a.move(r,2,[1.29,.54],.43)
}
function race(a:Stage){
  for(const [s,set] of ['ABCD','EFGH','IJKL'].entries()){
    const x=(s-1)*3
    trace(a,set,x,.97,.43,s)
    trace(a,set.toLowerCase(),x,-.94,.43,s)
    const dot=a.ball(x-1.37,.15,0,.14,s===0?gold:s===1?sky:red,s,set)
    a.move(dot,s,[x+1.37,.15])
  }
}
function call(a:Stage){
  for(const [i,d] of [-1,1].entries()){
    a.actor(d*2.42,-.49,i?sky:green,i,'friend',1.03)
    a.ball(d*2.42,1.69,.11,i?.4:.61,i?cream:gold,i,i?'night':'day')
    const phone=a.box(1.41*d,-.69,.39,.27,.64,.18,navy,i,'phone')
    a.move(phone,i,[d*2.03,.15])
  }
  for(const i of range(3)){
    const pulse=a.ball(-1.67,.24,.41,.11,sky,2,'call')
    a.animate(2,t=>pulse.position.x=-1.67+3.34*((t*2+i/3)%1))
  }
}
readA.push(
  ['Unit 3',[
    talk('阅读 · 两份玩具清单','I have a doll and a toy cat.|左边的孩子介绍自己的两样玩具。','Sue has a bus and a ball.|主语换成一个人的名字，表示拥有的动词也变了。','We share the ball.|球向中间弹去。用我们讲两人一起做的事。',owners),
    talk('分享角 · 说出想交换的东西','I have a toy panda.|先展示自己愿意分享的玩具。','I want a toy bus.|对面带来一辆车，说出你想借的东西。',"Let's share!|两个玩具交换位置。换到对面再说一遍。",exchange),
    talk('可以分享什么 · 一本书','This is my book.|书还在左边的同学手中。','Can we share it?|书移到中间。听最后一个词指什么。',"Let's read together.|两双手一起托住书。把一起读说给同伴听。",shareBook),
    talk('可以分享什么 · 一份工作','I need help.|左边的小朋友碰到一个大箱子。','I can help.|右边的朋友走近，主动提出帮忙。','We can share the work.|两个人一起抬起箱子。这里分享的是工作。',work),
    talk('故事 · 空空的动物园','What is it?|先猜绿色围栏里准备放什么。',"It's a zoo.|狮子来了，用完整句子回答。",'A panda for your zoo!|熊猫也进了围栏，听听送给谁。',zoo),
    talk('故事 · 一起开游园车','Look at the animals!|从左到右看看三种动物。','Can I play with you?|小车到站，先问能否加入。','Sure! Come with me.|小车开过动物园。试试用肯定的语气邀请对方。',tour),
  ]],
  ['Revision 1',[
    talk('闯关 · 时钟与问候','Good morning!|九点半见到同学怎样问好？','Good afternoon!|看第二只钟，十三点半是下午。','Good evening!|十九点半见面，听清和睡前道别的区别。',hours),
    talk('听辨 · 借到谁的文具','I have a ruler.|左边拿着直尺，右边拿的是什么？','Can I use your eraser?|橡皮向左边移动。判断谁开口借了橡皮。','Can I use your ruler?|这次直尺向右移动。两人轮流做借东西的人。',match),
    talk('字母接力 · 两行齐步走','A B C D|先读第一段。上排大写，下排小写。','E F G H|接着读第二段，看看哪个小写伸到下格。','I J K L|读到最后一组，找出上面有点的两个小写字母。',race),
    talk('阅读 · 同一通电话的两端','Good morning!|左边的朋友在上午打出电话。','Good evening!|接电话的人那里已经天黑了。','Hello from China!|两边同时通话，各自按当地时间问好。',call),
  ]],
)
