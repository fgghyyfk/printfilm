import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, navy, range, pi } from './stage.ts'
type Stage=Parameters<LessonScene>[0]
type Unit=[string,Entry[]]
const skin=0xffbb83
const orange=0xff913a
const slot=(i:number)=>(i-1)*2.82

// 只在模型下方显示当前句，便于看口令做动作。
export function say(a:Stage){
  const labels=a.labels.map((v,i)=>a.label(v.replaceAll('·',' '),[0,-2.31,.34],i,Math.min(.84,18/v.length),'#ffdd77'))
  a.actions.push(s=>labels.forEach((o,j)=>o.visible=j===s))
}
export function paired(a:Stage){
  const pair=[-1,1].map((d,i)=>{
    const person=a.actor(d*2.86,-.11,i?gold:sky,0,i?'Ben':'May',1.31)
    person.rotation.y=-d*.72
    return person
  })
  return pair
}
function speaking(a:Stage,order:number[]){
  order.forEach((d,i)=>{
    const ring=a.ring(d*2.86,-1.63,0,.73,gold,i,'轮到这一边说话')
    ring.rotation.x=1.29
    a.actions.push((s,t)=>{ring.visible=s===i;ring.scale.setScalar(1+.13*Math.sin(pi*t))})
  })
  say(a)
}
export function pencil(a:Stage,x:number,y:number,s:number,c=gold){
  const body=a.group(x,y,0,s,'pencil')
  body.add(a.drum(0,0,0,.116,1.9,c),a.drum(0,.82,0,.126,.14,cream))
  const tip=a.solid(new a.T.ConeGeometry(.116,.31,12),wood,[0,-1.09,0],0)
  tip.rotation.z=pi
  body.add(tip,a.ball(0,-1.24,0,.043,navy))
  body.rotation.z=-.31
  return body
}
export function cup(a:Stage,x:number,y:number,s:number,c:number,name:string){
  const mug=a.group(x,y,0,s,name)
  mug.add(a.drum(0,0,0,.58,1.34,c),a.ring(.58,0,0,.36,c,0,'',.092))
  const rim=a.ring(0,.68,0,.542,cream,0,'',.051)
  rim.rotation.x=pi/2
  mug.add(rim,a.drum(0,.69,0,.49,.028,c===cream?0xfff8e8:c))
  mug.rotation.x=.28
  return mug
}
export function fish(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'fish')
  const body=a.ball(0,0,0,.52,orange)
  body.scale.x=1.6
  const tail=a.solid(new a.T.ConeGeometry(.51,.64,3),gold,[-.96,0,0],0)
  tail.rotation.z=-pi/2
  g.add(body,tail,a.ball(.44,.1,.407,.083,navy))
  return g
}
export function pet(a:Stage,x:number,y:number,s:number,cat:boolean,fur=cat?gold:wood){
  const g=a.group(x,y,.2,s,cat?'cat':'dog')
  g.add(a.ball(0,0,0,.8,fur),a.ball(0,-.21,.66,.31,cream),a.ball(0,-.09,.94,.087,navy))
  for(const d of [-1,1]){
    g.add(a.ball(d*.28,.16,.74,.092,navy))
    if(cat){
      const ear=a.solid(new a.T.ConeGeometry(.38,.83,4),fur,[d*.51,.67,0],0)
      ear.rotation.z=-d*.18
      g.add(ear)
      for(const v of [-1,1])g.add(a.rod([d*.22,-.24,.95],[d*.94,-.24+v*.18,.84],.018,cream))
    }else{
      const ear=a.ball(d*.77,-.07,0,.3,0x714022)
      ear.scale.y=2.17
      g.add(ear)
    }
  }
  return g
}
export function flower(a:Stage,x:number,y:number,s:number,c:number){
  const g=a.group(x,y,0,s,'flower')
  g.add(a.drum(0,-.89,0,.052,1.79,green))
  for(const i of range(6)){
    const u=i*pi/3
    g.add(a.ball(.42*Math.cos(u),.42*Math.sin(u),0,.3,c))
  }
  g.add(a.ball(0,0,.32,.26,gold))
  return g
}
export function cake(a:Stage,s:number,count:number,base=s){
  a.drum(0,-.81,0,1.61,.71,0xe6aa71,base,'cake')
  a.drum(0,-.44,0,1.65,.14,cream,base,'cream')
  for(const i of range(count)){
    const x=(i-(count-1)/2)*.35
    a.drum(x,.13,0,.068,.95,i%2?red:sky,s,'candle')
    const flame=a.ball(x,.78,0,.088,gold,s,'flame')
    a.animate(s,t=>flame.scale.y=1.82+.24*Math.sin(13*t+i*2))
  }
}
const body:LessonScene=a=>{
  const face=a.actor(0,.17,blue,0,'body',1.58)
  for(const d of [-1,1])face.add(a.ball(d*.39,.62,.02,.094,skin))
  const points=[[.22,1.19,.23],[.63,1.14,.21],[.77,-.35,.27]]
  points.forEach(([x,y,r],i)=>{
    const ring=a.ring(x,y,.83,r,gold,i,['eye','ear','hand'][i],.038)
    a.actions.push(s=>ring.visible=s===i)
    a.path([[x+r,y,.83],[2.27,1.63-i*.94,.83]],cream,i,.023)
    a.label(a.labels[i],[3.08,1.63-i*.94],i,.66)
  })
  say(a)
}
const family=(grandparents:boolean):LessonScene=>a=>{
  const names=grandparents?['grandma','grandpa','family']:['sister','brother','me']
  for(const i of range(3)){
    const x=slot(i)
    const actor=a.actor(x,0,[red,blue,green][i],i,names[i],i===2?.97:1.21)
    a.animate(i,t=>actor.rotation.y=(1-t)*1.17)
    if(grandparents&&i<2){
      actor.add(a.ball(0,.87,-.02,.34,cream))
      for(const d of [-1,1])actor.add(a.ring(d*.15,.64,.39,.118,navy,0,'',.019))
    }
    if(!grandparents||i!==2)a.label(names[i],[x,1.79],i,.52)
  }
  if(grandparents)a.path([[-3.86,-1.64],[-3.86,2.24],[3.86,2.24],[3.86,-1.64],[-3.86,-1.64]],gold,2,.047)
  say(a)
}
const guests:LessonScene=a=>{
  const [visitor,host]=paired(a)
  a.animate(0,t=>visitor.rotation.z=-.17*Math.sin(pi*t))
  a.animate(1,t=>host.rotation.z=.16*Math.sin(pi*t))
  a.box(0,-1.11,0,3.27,.18,1.56,wood,0,'table')
  a.move(cup(a,1.43,-.27,1,sky,'water'),2,[-1.12,-.27],.51)
  speaking(a,[-1,1,-1])
}
const colors:LessonScene=a=>{
  const pigments=[gold,blue]
  for(const [i,c] of pigments.entries()){
    const x=(i?1:-1)*2.06
    const o=a.ball(x,.41,0,.91,c,i,a.labels[i])
    a.animate(2,t=>{o.position.x=x*(1-t);o.scale.setScalar(1-t)})
  }
  const mix=a.ball(0,.41,0,1.13,green,2,'green paint')
  a.animate(2,t=>mix.scale.setScalar(t))
  a.drum(0,-.93,0,1.76,.22,cream,0,'palette')
  say(a)
}
const pep1:Entry[]=[
  ['用英语辨认眼耳手','eye 指一指眼睛，跟着读。','ear 看看耳朵在脸的哪一侧，注意这个词和眼睛的读音不同。','hand 伸出一只手，再说一遍。',body],
  ['用动作表达友好','Look·at·me. 先请同学看向自己。','I·can·smile. 微笑时嘴角向上弯。','I·can·wave. 挥手也能表示友好，试着边做边说。',a=>{
    const pupil=a.person(0,-.31,0,green,0,'smile')
    a.size(pupil,1.51)
    pupil.add(a.rod([-.26,.12,0],[-.54,-.26,.14],.097,green),a.ball(-.54,-.26,.14,.115,skin))
    const arm=a.group(.26,.12,0,0,'wave')
    arm.add(a.rod([0,0,0],[.36,-.52,.14],.099,green),a.ball(.36,-.52,.14,.117,skin))
    pupil.add(arm)
    a.animate(0,t=>pupil.rotation.y=(1-t)*1.21)
    a.path([[-.19,.45,.63],[0,.37,.63],[.19,.45,.63]],0xa7412f,1,.032,'微笑')
    a.animate(2,t=>arm.rotation.z=Math.min(1,t*3)*1.96+.31*Math.sin(t*5*pi))
    say(a)
  }],
  ['提出一起玩的邀请','Let’s·play! 球在左边同学手里，他邀请朋友一起玩。','OK! 右边的同学答应了，准备接球。','Thank·you! 接到球，记得向同伴道谢。',a=>{
    paired(a)
    a.move(a.ball(-2.08,-.39,.69,.38,red,0,'ball'),2,[2.08,-.39],1.59)
    speaking(a,[-1,1,1])
  }],
]
const pep2:Entry[]=[
  ['说出兄弟姐妹和自己','This·is·my·sister. 先介绍左边的姐妹。','This·is·my·brother. 再介绍兄弟，留意句尾换了哪个词。','This·is·me. 最后指向照片里的自己。',family(false)],
  ['向同学介绍祖辈','My·grandma. 指一指照片里的奶奶或外婆。','My·grandpa. 再说出爷爷或外公。','This·is·my·family. 把照片里的人作为一个整体来介绍。',family(true)],
  ['用问答辨认家人','Who’s·that? 想知道照片中的人是谁，可以这样问。','Is·that·your·dad? 试着猜测他是不是对方的爸爸。','Yes,·it·is. 对方猜对了，用肯定形式回答。',a=>{
    const p=a.actor(0,.05,blue,0,'dad',1.34)
    a.path([[-1.27,-1.64],[-1.27,1.82],[1.27,1.82],[1.27,-1.64],[-1.27,-1.64]],wood,0,.098)
    a.actor(-3.1,-.48,green,0,'问话者',.87).rotation.y=.82
    a.path([[-2.67,.04],[-1.46,.52]],gold,1)
    a.actor(3.1,-.48,gold,2,'回答者',.87).rotation.y=-.82
    a.animate(2,t=>p.rotation.y=(1-t)*.95)
    say(a)
  }],
]
const pep3:Entry[]=[
  ['区分常见宠物','cat 看尖耳朵和胡须，听猫的英文。','dog 看垂下来的耳朵，再认一认小狗。','fish 最后看游动的鱼，试着不看文字说出它的名字。',a=>{
    pet(a,-2.79,0,0,true)
    const dog=pet(a,0,0,1,false)
    a.animate(1,t=>dog.rotation.z=.28*Math.sin(3*pi*t))
    a.move(fish(a,1.34,0,2),2,[3.01,0],.42)
    say(a)
  }],
  ['询问是否喜欢一种动物','Do·you·like·cats? 问对方是否喜欢猫，句尾用复数形式。','Yes,·I·do. 喜欢就这样回答，看看同学走向了哪边。','I·like·dogs,·too. 也喜欢小狗，可以在句尾加上表示也的词。',a=>{
    pet(a,-2.82,0,0,true)
    pet(a,2.82,0,2,false)
    const boy=a.actor(0,0,sky,0,'pet owner',1.14)
    a.move(boy,1,[-1.31,0])
    a.animate(2,t=>{boy.position.x+=2.62*t;boy.rotation.y=-.65+1.3*t})
    say(a)
  }],
  ['从外形猜是哪种动物','It’s·big. 先看高大的身体。','It·has·big·ears. 再找两只大耳朵，听一听怎样说它有。','It’s·an·elephant. 最后看长鼻子，猜出是大象了吗？',a=>{
    const gray=0x8cb1c1
    const animal=a.group(0,0,0,0,'elephant')
    animal.add(a.ball(0,0,-.62,1.27,gray),a.ball(0,.62,.44,1.08,gray))
    for(const d of [-1,1]){
      animal.add(a.drum(d*.64,-.96,0,.38,1.22,gray),a.ball(d*.44,.71,1.42,.084,navy))
      const ear=a.ball(d*1.18,.67,.04,.78,gray,1,'ear')
      ear.userData.scale.set(1.14,1.27,.49)
    }
    for(const i of range(11)){
      const p=a.ball(0,.43-i*.16,1.48,.24-i*.008,gray,2,'trunk')
      a.animate(2,t=>p.position.x=.83*(i/10)**2*Math.sin(t*4))
    }
    say(a)
  }],
]
const pep4:Entry[]=[
  ['在果园问答水果喜好','Do·you·like·apples? 看到树上的苹果，问朋友喜不喜欢。','Yes,·I·do. 听肯定的回答，看他摘了一个苹果。','I·like·oranges,·too. 他还喜欢橙子，换一种水果再说一遍。',a=>{
    a.tree(-2.06,-1.64,0,1.28)
    a.actor(.32,-.23,gold,0,'fruit picker',1.16).rotation.y=-.68
    a.fruit(-2.64,.91)
    a.move(a.fruit(-1.54,.39),1,[-.29,-.37],.43)
    for(const i of range(3))a.move(a.ball(2.4,.82,0,.42,orange,2,'orange'),2,[1.39+i*.9,-.49],.41)
    say(a)
  }],
  ['植物生长需要什么','Plants·need·water. 看水滴落到泥土上。','Plants·need·sunlight. 再看看阳光照到哪里。','Plants·need·air. 最后用流动的线条表示空气，练习把三句连起来说。',a=>{
    a.box(0,-1.53,0,5.44,.42,2.01,wood,0,'soil')
    const plant=a.tree(0,-1.33,0)
    a.animate(1,t=>plant.scale.setScalar(.52+t*.64))
    for(const i of range(5))a.move(a.ball(i*.31-1.23,1.52-i%2*.36,.43,.096,sky,0,'water'),0,[i*.31-1.23,-1.23])
    a.ball(2.81,1.39,0,.62,gold,1,'sun')
    for(const i of range(3))a.path(range(23).map(j=>[j*.15-4,.72-i*.47+.17*Math.sin(j*.32)]),cream,2,.035,'air')
    say(a)
  }],
  ['怎样保护小树','Look·at·the·tree. 先观察树根旁边的泥土。','Let’s·water·it. 邀请同伴给它浇水，句尾的词指刚才那棵树。','Let’s·help·plants. 再给树苗围上小护栏。',a=>{
    a.tree(0,-1.55,0,1.24)
    a.box(0,-1.71,0,6.4,.29,1.94,wood)
    const can=cup(a,2.43,0,1,sky,'water')
    a.animate(1,t=>can.rotation.z=1.18*t)
    for(const i of range(4))a.move(a.ball(1.12,-.19,.36,.088,sky,1,'water'),1,[.37+i*.27,-1.49])
    for(const d of [-1,1])for(const i of range(3))a.box(d*(1.16+i*.51),-.99,.91,.34,1.24,.12,cream,2,'fence')
    say(a)
  }],
]
const pep5:Entry[]=[
  ['颜料混色会变成什么颜色','yellow 看左边的黄色颜料。','blue 右边是蓝色颜料。','green 把这两种颜料混合，常会得到绿色，试着说出新颜色。',colors],
  ['问答物体的颜色','What·colour·is·it? 指着球问它是什么颜色。','It’s·blue. 蓝色的球滚过来，用一句话回答。','A·blue·ball. 把蓝色放到球的前面，就能描述一个蓝色的球。',a=>{
    for(const [i,c] of [red,blue,gold].entries()){
      const b=a.ball(slot(i),.65,0,.66,c,0,'ball')
      if(i===1)a.move(b,1,[0,-.56],.38)
    }
    a.ring(0,-.56,.74,.89,cream,2,'blue ball')
    say(a)
  }],
  ['用颜色描述花朵','a·red·flower 一朵红花，颜色词放在名词前。','a·pink·flower 换成粉红色，想想只要换掉哪个词。','a·purple·flower 请找出紫色那朵，完整读一遍。',a=>{
    for(const [i,c] of [red,0xffadcf,0xb18be3].entries())a.move(flower(a,slot(i),-.44,i,c),i,[slot(i),.71])
    say(a)
  }],
]
const pep6:Entry[]=[
  ['用完整句子问答年龄','How·old·are·you? 想知道朋友几岁了，可以这样问。','I’m·seven. 数一数蛋糕上有七支蜡烛，回答七岁。','Happy·birthday! 生日时向朋友送上祝福。',a=>{
    paired(a)
    cake(a,1,7)
    for(const i of range(6))a.move(a.ball(i-2.5,1,.1,.093,i%2?gold:green,2,'confetti'),2,[i-2.5,1.65+i%2*.25])
    speaking(a,[-1,1,-1])
  }],
  ['分组数到十','one,·two,·three 先看第一排，从一数到三。','four,·five,·six 再数第二排，接着从四数到六。','seven,·eight,·nine,·ten 最后一排有四颗，一口气数到十。',a=>{
    for(const i of range(10)){
      const row=Math.min(2,Math.floor(i/3)),x=(i-row*3-(row===2?1.5:1))*1.32
      a.ball(x,1.64-row*1.39,0,.43,[sky,gold,green][row],row,'第 '+(i+1)+' 颗')
      a.label(String(i+1),[x,1.64-row*1.39,.52],row,.53,'#143142')
    }
    say(a)
  }],
  ['区分问年龄和问数量','How·old? 想问几岁，看向正在过生日的小朋友。','How·many·candles? 换成问蜡烛有几支，句尾要说出问的物品。','Eight·candles. 数一数，用数字和物品的复数形式回答。',a=>{
    a.actor(-3.01,-.22,sky,0,'child',1.22)
    cake(a,1,8)
    a.path([[-1.4,1.14],[-1.4,1.52],[1.4,1.52],[1.4,1.14]],gold,2)
    say(a)
  }],
]
export const pepThree:Unit[]=[
  ['Unit 1',pep1],['Unit 2',pep2],['Unit 3',pep3],['Unit 4',pep4],['Unit 5',pep5],['Unit 6',pep6],
  ['Revision',[
    ['做客时怎样回应招待','Hello! 到朋友家先问好。','Would·you·like·some·water? 轮到主人招待客人，问要不要喝点水。','Yes,·please. 想喝水时，礼貌地接受。',guests],
  ]],
]
const greetings=(morning:boolean):LessonScene=>a=>{
  const people=paired(a)
  a.move(a.ball(-.68,morning?.21:1.89,0,.63,morning?gold:orange,0,'sun'),0,[.68,morning?1.89:.21],.47)
  a.tree(0,-1.46,0,.69)
  for(const [i,p] of people.entries()){
    a.animate(i,t=>p.rotation.z=(i?1:-1)*.23*Math.sin(t*pi))
    if(!morning)a.animate(2,t=>p.rotation.y=(i?-1:1)*(.72-1.97*t))
  }
  speaking(a,[-1,1,-1])
}
export function toyBear(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'toy bear')
  g.add(a.ball(0,.49,0,.67,wood),a.ball(0,-.48,0,.64,wood),a.ball(0,-.39,.39,.41,cream))
  g.add(a.ball(0,.38,.56,.25,cream),a.ball(0,.46,.78,.092,navy))
  for(const d of [-1,1]){
    g.add(a.ball(d*.51,.94,0,.29,wood),a.ball(d*.24,.66,.62,.064,navy))
    g.add(a.ball(d*.46,-.9,.18,.28,wood),a.ball(d*.66,-.24,0,.248,wood))
  }
  return g
}
function bun(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'hamburger')
  for(const [i,c] of [gold,wood,green,red,gold].entries()){
    const layer=a.drum(0,(i-2)*.22,0,.83,i===0?.29:.21,c)
    g.add(layer)
  }
  const top=a.ball(0,.51,0,.86,0xf8c96e)
  top.scale.y=.53
  g.add(top)
  for(const i of range(5))g.add(a.ball((i-2)*.21,.92-.026*(i-2)**2,.19,.05,cream))
  g.rotation.x=.21
  return g
}
export function bag(a:Stage,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,'schoolbag')
  g.add(a.box(0,0,0,1.52,1.74,.73,blue),a.box(0,-.41,.47,1.26,.64,.31,sky))
  g.add(a.ring(0,.88,0,.29,red),a.box(0,-.22,.67,1.17,.063,.091,cream))
  for(const d of [-1,1]){
    const strap=a.ring(d*.52,0,-.24,.48,sky)
    strap.scale.y=1.41
    g.add(strap)
  }
  return g
}
const jing1:Entry[]=[
  ['早晨见面怎样问好','Good·morning! 太阳升起来，早晨见面先问好。','Good·morning,·May! 在问候后加上对方的名字。','How·are·you? 还可以接着问对方近来好吗。',greetings(true)],
  ['下午见面和道别','Good·afternoon! 下午遇见同学时这样打招呼。','Hi,·May! 好朋友也可以用简短的招呼回应。','See·you! 分开时可以说再见。',greetings(false)],
  ['问候之后怎样回应','How·are·you? 左边同学先问候。','I’m·fine,·thanks. 右边同学回答很好，并表示感谢。','And·you? 轮到右边同学问回去，注意交换说话的角色。',a=>{
    const people=paired(a)
    a.move(a.ball(-2.08,.61,.47,.25,gold,0,'问候传到对方'),0,[2.07,.61],.82)
    a.animate(1,t=>people[1].rotation.z=.19*Math.sin(pi*t))
    a.move(a.ball(2.08,.61,.48,.25,sky,2,'回问'),2,[-2.07,.61],.82)
    speaking(a,[-1,1,1])
  }],
]
const jing2:Entry[]=[
  ['介绍自己的新书包','Look! 请同学看向你手里的东西。','I·have·a·new·schoolbag. 用一句话介绍自己有一个新书包。','It’s·nice! 同学可以这样夸赞这个书包。',a=>{
    paired(a)
    const o=bag(a,-1.39,-.41,1)
    a.move(o,1,[0,.17],.51)
    a.animate(2,t=>o.rotation.y=.63*Math.sin(pi*t))
    speaking(a,[-1,-1,1])
  }],
  ['认读铅笔盒里的文具','pencil·box 这是一只铅笔盒，注意两个词要一起读。','pencil 从盒里拿出一支铅笔。','eraser 再拿出一块橡皮，注意这个词开头的声音。',a=>{
    a.box(-2.44,-.28,0,2.54,.44,1.13,blue,0,'pencil box')
    const hinge=a.group(-2.44,-.05,-.55,0,'lid')
    hinge.add(a.box(0,0,.55,2.58,.14,1.15,sky))
    a.animate(0,t=>hinge.rotation.x=-1.33*t)
    a.move(pencil(a,-1.63,.31,1),1,[0,.09],.61)
    a.move(a.box(-1.78,.27,0,1.04,.54,.78,cream,2,'eraser'),2,[2.67,.03],1.16)
    say(a)
  }],
  ['借文具时的请求和感谢','A·pencil,·please. 缺一支铅笔时，可以礼貌地请求。','Here·you·are. 对方把铅笔递过来。','Thank·you! 接过文具后道谢。',a=>{
    paired(a)
    const pen=pencil(a,2.07,-.11,0)
    a.move(pen,1,[-2.07,-.11],.71)
    a.animate(2,t=>pen.rotation.z=-.31+.49*t)
    speaking(a,[-1,1,-1])
  }],
]
const jing3:Entry[]=[
  ['看玩具练习这是什么','What’s·this? 先猜一猜纸箱里的玩具。','It’s·a·bear. 看圆耳朵和鼻子，回答是一只玩具熊。','A·toy·bear. 在熊的前面加上玩具这个词。',a=>{
    a.box(0,-.87,0,2.61,1.34,1.43,wood,0,'box')
    const bear=toyBear(a,0,-.58,1)
    a.move(bear,1,[0,1.01])
    a.animate(2,t=>bear.rotation.z=.29*Math.sin(3*pi*t))
    say(a)
  }],
  ['问有没有一辆玩具车','Do·you·have·a·car? 向对方提问，想知道他有没有小汽车。','Yes,·I·do. 有的话，可以这样简短回答。','Look·at·my·car! 请对方看自己的小汽车。',a=>{
    paired(a)
    a.move(a.cart(1.74,-.92,red,1,'car'),2,[-1.31,-.92])
    speaking(a,[-1,1,1])
  }],
  ['邀请朋友拍球','I·have·a·ball. 先告诉朋友自己有一个球。','Let’s·play! 邀请同伴一起玩。','Great! 接受邀请，看球拍到地面又弹起来。',a=>{
    paired(a)
    const o=a.ball(-2.13,-.28,.63,.37,gold,0,'ball')
    a.box(0,-1.67,0,7.64,.14,1.65,wood,0,'floor')
    a.animate(1,t=>o.position.x=-2.13+4.26*t)
    a.animate(2,t=>o.position.y=-.28-.95*(1-(1-2*Math.abs(t-.5))**2))
    speaking(a,[-1,-1,1])
  }],
]
const jing4:Entry[]=[
  ['用不同称呼介绍新同学','This·is·May. 从左边的同学开始介绍。','This·is·Ben. 介绍另一位同学时，替换名字就可以。','We’re·friends. 两人走到一起，试着说我们是朋友。',a=>{
    for(const [i,v] of ['May','Ben'].entries()){
      const d=i?1:-1
      a.move(a.actor(d*2.38,0,i?sky:red,i,v,1.18),2,[d*.91,0])
      a.move(a.label(v,[d*2.38,1.72],i),2,[d*.91,1.72])
    }
    say(a)
  }],
  ['初次见面互相问好','Hello,·Ben! 先向新同学打招呼。','Nice·to·meet·you! 初次见面，表达认识对方很高兴。','Nice·to·meet·you,·too! 回应时在句尾加上表示也的词。',a=>{
    const persons=paired(a)
    for(const [i,p] of persons.entries())a.animate(i,t=>p.rotation.z=(i?.27:-.27)*Math.sin(t*pi))
    a.path([[-1.84,-.51],[-.42,.23],[.42,.23],[1.84,-.51]],gold,2,.047,'相互问好')
    speaking(a,[-1,1,-1])
  }],
  ['用他和她指代朋友','She·is·my·friend. 说话人指向左边的女孩。','He·is·my·friend. 再指向右边的男孩，听开头的代词。','They·are·my·friends. 两位朋友一起介绍，朋友要用复数形式。',a=>{
    a.actor(0,0,green,0,'说话人',1.16)
    for(const [i,v] of ['May','Ben'].entries()){
      const d=i?1:-1
      a.actor(d*2.66,0,i?gold:sky,i,v,1.04)
      a.label(v,[d*2.66,1.69],i,.6)
      a.path([[d*.68,.16],[d*1.74,.32]],cream,i,.043)
    }
    a.path([[-3.41,-1.41],[-3.41,-1.72],[3.41,-1.72],[3.41,-1.41]],gold,2)
    say(a)
  }],
]
const jing5:Entry[]=[
  ['选择喜欢的饮料','water 指出装水的杯子。','milk 再找出装牛奶的白色杯子。','juice 橙色杯子里是果汁，听一听三种饮料的名字。',a=>{
    for(const [i,c] of [sky,cream,orange].entries())a.move(cup(a,slot(i),-.79,i,c,a.labels[i]),i,[slot(i),.14])
    say(a)
  }],
  ['用英语说想要的水果','What·would·you·like? 问同伴想要什么。','An·apple,·please. 点一个苹果，听开头的词。','Here·you·are. 递给对方时这样说。',a=>{
    paired(a)
    a.drum(0,-.93,0,1.38,.22,wood,0,'plate')
    a.ball(-.71,-.34,0,.44,orange,0,'orange')
    a.move(a.fruit(.53,-.45,1),2,[2.08,-.34],.63)
    speaking(a,[-1,1,-1])
  }],
  ['礼貌地婉拒和改选','Some·milk? 主人递来一杯牛奶。','No,·thanks. 不想要的时候先婉拒，再表示感谢。','Water,·please. 换成自己想要的水。',a=>{
    paired(a)
    a.move(cup(a,-.39,0,0,cream,'milk'),1,[-1.43,-.31])
    a.move(cup(a,-.12,0,2,sky,'water'),2,[1.41,-.31],.61)
    speaking(a,[-1,1,1])
  }],
]
const jing6:Entry[]=[
  ['听单词给早餐配餐','an·egg 先选一个鸡蛋。','some·bread 再加一些面包，面包在这里按食物总量来说。','some·milk 最后搭配一些牛奶。',a=>{
    const egg=a.ball(-2.64,1.08,0,.51,cream,0,'egg')
    egg.userData.scale.y=1.39
    a.move(egg,0,[-2.64,-.13])
    for(const d of [0,1])a.move(a.box(.13*d,.92,0,1.68,.37,.96,wood,1,'bread'),1,[.13*d,-.64+d*.4])
    a.move(cup(a,2.39,1.06,2,cream,'milk'),2,[2.39,-.18])
    a.box(0,-.97,0,7.91,.19,1.74,0xc79b68,0,'table')
    say(a)
  }],
  ['询问和表达食物喜好','Do·you·like·hamburgers? 看着盘子里的汉堡，向朋友提问。','Yes,·I·do. 喜欢就这样回答。','I·like·eggs,·too. 还可以补充说明自己也喜欢鸡蛋。',a=>{
    paired(a)
    a.drum(0,-1.16,0,1.89,.22,cream,0,'plate')
    a.move(bun(a,0,-.43,0),1,[-.72,-.43])
    for(const x of [.72,1.45])a.move(a.ball(x,.83,0,.34,cream,2,'eggs'),2,[x,-.71])
    speaking(a,[-1,1,1])
  }],
  ['把食物分给同伴','Let’s·share. 一起分享面前的食物。','One·for·you. 把一份递给朋友。','One·for·me. 留一份给自己，听一听最后一个词的变化。',a=>{
    paired(a)
    for(const d of [-1,1]){
      const s=d>0?1:2
      a.move(a.size(bun(a,d*.78,-.38,0),.74),s,[d*2.14,-.38,.72],.56)
    }
    speaking(a,[-1,-1,-1])
  }],
]
export const jingThree:Unit[]=[
  ['Unit 1',jing1],['Unit 2',jing2],['Unit 3',jing3],
  ['Revision 1',[
    ['复习辨认文具和玩具','A·book. 先认出左边的书。','A·pencil. 找出中间的铅笔，和书一起归到文具一组。','A·toy·car. 右边的小汽车是玩具，放在另一边。',a=>{
      a.book(-2.69,0,0,sky,0,'book').rotation.x=1.28
      a.move(pencil(a,0,0,1),1,[-1.08,0])
      a.move(a.cart(.89,0,gold,2,'toy car'),2,[2.54,0])
      a.path([[-3.79,-1.21],[-3.79,-1.56],[.03,-1.56],[.03,-1.21]],cream,2)
      say(a)
    }],
  ]],
  ['Unit 4',jing4],['Unit 5',jing5],['Unit 6',jing6],
  ['Revision 2',[
    ['复习招待朋友和点餐','What·would·you·like? 餐桌前，先问朋友想吃什么。','A·hamburger,·please. 想要一个汉堡，可以这样说。','Some·juice,·too. 还想喝一些果汁，再补充一句。',a=>{
      paired(a)
      a.box(0,-1.13,0,3.93,.17,1.12,wood,0,'table')
      a.move(bun(a,-1.48,.32,1),1,[-.78,-.42])
      a.move(cup(a,1.41,.54,2,orange,'juice'),2,[.89,-.34])
      speaking(a,[-1,1,1])
    }],
  ]],
]
