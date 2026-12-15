import type { Entry } from './books.ts'
import { type LessonScene, sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { bird,fish,clock } from './recognitionPinyin.ts'

type Stage=Parameters<LessonScene>[0]

export const gardenFive:[string,Entry[]][]=[
  ['第5单元',[
    ['南和北指向哪里','找北 这张图上方是北。看蓝色箭头，向北走就靠近山。','找南 转过半圈，南在北的对面。','运用 如果向南能走到池塘，从池塘原路回来该往哪里走？',north],
    ['从兄妹称呼找出男和女','哥哥 大的是哥哥。哥哥是男孩。','妹妹 小的是妹妹。妹妹是女孩。','换词 妹妹还有一个姐姐。说一说，姐姐是男孩还是女孩？',siblings],
    ['推开与关上','关好 两扇门合在一起，门是关着的。','打开 门向两边打开，中间有了通道。','关上 人走过门以后，两扇门又合上了。把开和关连起来说一遍。',doors],
    ['翻过卡片看正反','正面 卡片正面贴了一颗金色的星星。','翻面 把卡片翻过来。现在看到的反面有个月牙。','判断 再翻一次。看到星星，你就能说出现在朝前的是哪一面。',flip],
    ['排队过桥分先后','起点 两位同学在桥头排队，靠近桥的是谁？','先过 穿蓝衣的同学先过桥，穿黄衣的在后面等。','后过 穿黄衣的同学后过桥。试试用先和后把经过说清楚。',queue],
    ['跳进圈内跳出圈外','圈外 小朋友站在绳圈外。先看清绳子围出的地方。','圈内 他跳进了圈内。绳子把里面和外面分开。','换边 从另一边跳出去，还是在圈外。换一个位置，内和外怎样判断？',hoop],
    ['自己找一对反义词','比大小 看两堆苹果，先找出一个大的和一个小的。','比多少 现在数一数。左边只有一个，右边有四个。','换角度 左边个头大，数量却少。你也能用两对意思相反的词描述它们吗？',opposites],
    ['大地上和池塘边的景物','看地面 草从大地上长出来，青青的，可以说青草。','抬头 树上长出了树叶。说说树叶和青草的颜色。','看水面 莲花开在池塘里。把大地、青草、树叶、莲花放进一句话。',landscape],
    ['飞鸟小鱼青蛙在哪里','空中 鸟儿拍动翅膀，读飞鸟。','水中 看谁在水里摆尾巴？是一条小鱼。','岸边 一只青蛙跳上岸。分别用飞、游、跳说说三种动物。',pond],
    ['我喜欢春天和夏天的理由','春天 看，枝头冒出了绿叶。我喜欢春天，因为树木又绿了。','夏天 天气热了，池塘里开出了莲花。','补理由 喜欢夏天，可以说因为能看莲花。你还有别的理由吗？',seasons(false)],
    ['我喜欢秋天和冬天的理由','秋天 树叶渐渐变黄，落下来。试着说，我喜欢秋天，因为可以捡落叶。','冬天 雪落下来，地上白了。你想玩什么？','说完整 把季节和理由连在一起。我喜欢冬天，因为能堆雪人。',seasons(true)],
    ['从姓名卡找到写字本的主人','认人 小雨向大家举起姓名卡。看清两个字的顺序。','核对 这里有两本写字本。哪一本和卡片上的名字一样？','归还 把写着小雨的本子交给她。你还能从哪里认识同学的名字？',names],
    ['一年之计和一日之计','一年 小苗在春天开始长。想想为什么春天就要安排一年的事。','一天 早晨起床，也可以先想想今天要做什么。','实践 计在这里是计划的意思。早晨准备好书本，出发时就从容了。',plans],
    ['寸金能买回光阴吗','时间 看钟面，长针转过一圈，一个小时过去了。','珍贵 金币一枚枚叠起来，提醒我们时间像金子一样宝贵。','体会 再添一枚金币，钟也不会往回走。说说你想怎样用好课间的十分钟。',time],
    ['向新同学介绍自己','走近 看到新同学，先走近一些，主动打招呼。','目光 说话时面向对方，看看对方的眼睛。','介绍 你好，我叫小雨。你叫什么名字？说完停一停，等对方回答。',friends(false)],
    ['从共同爱好发出邀请','分享 先说自己的爱好。我喜欢跳绳，你喜欢做什么？','倾听 听见对方也喜欢跳绳，就能接着聊。','邀请 我们课间一起跳绳好吗？等对方答应了，再一起玩。',friends(true)],
    ['顺着呼喊复述拔萝卜','开头 老公公一个人拔不动大萝卜。他先请谁来？','接着 老婆婆来帮忙，接着又叫来小姑娘。每次都多了一位帮手。','复述 看看谁在最前面，谁在最后面。用谁来帮谁的句式接着往下讲。',turnip(false)],
    ['萝卜为什么拔出来了','困难 萝卜埋在土里。人和小狗、小猫已经排成一队，还是没拔出来。','加入 试着续编一个结尾。假如小猫又请来小老鼠，它个子小，也出了一份力。','结果 大家一起使劲，终于把萝卜拔出来了。想想少了前面的帮手行不行。',turnip(true)],
  ]],
]

function north(a:Stage){
  a.solid(new a.T.ConeGeometry(.9,1.25,6),green,[-2.33,1.45,0],0,'北山')
  const pool=a.drum(-2.33,-1.38,0,1.17,.1,sky,1,'南边的池塘')
  pool.rotation.x=.36
  a.path([[-2.33,.91,0],[-2.33,-1.1,0]],cream,0,.05,'原路返回')
  const tip=a.group(1.5,.25,0,0,'方向针')
  a.ring(1.5,.25,-.3,1.43,cream,0,'方向盘')
  tip.add(a.drum(0,.45,0,.085,1.14,sky),a.solid(new a.T.ConeGeometry(.28,.5,6),sky,[0,1.06,0],0))
  a.actions.push((s,t)=>tip.rotation.z=pi*(s===0?.5*(1-t):s===1?t:1-t))
  for(const i of [0,1])a.label(i?'南':'北',[1.5,2.04-3.58*i],i)
  const dot=a.ball(-2.33,0,.4,.17,red,0,'出发点')
  a.actions.push((s,t)=>dot.position.y=s===0?.86*t:s===1?.86-2*t:-1.14+2*t)
  a.captions()
}
function siblings(a:Stage){
  for(const [i,name] of ['哥哥','妹妹','姐姐'].entries()){
    const x=[-2.5,0,2.5][i]
    a.move(a.actor(x+(i===0?-1:1),0,[red,gold,sky][i],i,name,[1.2,.78,1.08][i]),i,[x,0],.18)
    a.label(name,[x,1.93],i)
  }
  a.captions(['男孩','女孩','姐姐呢'])
}
function doors(a:Stage){
  a.box(0,-1.36,0,5.2,.16,3,cream,0,'门槛')
  for(const d of [-1,1]){
    a.box(d*1.94,.33,0,.25,3.4,.42,wood,0,'门框')
    const panel=a.group(d*1.81,.33,0,0,'门扇')
    panel.add(a.box(-d*.9,0,0,1.79,3.15,.2,blue),a.ball(-d*1.55,0,.18,.14,gold))
    a.actions.push((s,t)=>panel.rotation.y=d*1.48*(s===0?.28*(1-t):s===1?t:Math.min(1,2-2*t)))
  }
  a.box(0,2.09,0,4.48,.21,.55,wood,0,'门框')
  const child=a.actor(0,-.33,red,1,'通过',.78)
  a.actions.push((s,t)=>child.position.set(s===2?-2.9*t:0,-.33,s===1?3*t-1.7:1.3+Math.min(t*3,1)))
  a.captions()
}
function flip(a:Stage){
  const card=a.group(0,.22,0,0,'正面有星星，反面有月牙')
  card.add(a.rounded(3.36,3.36,.29,.12,blue,0,0,-.06))
  const star=new a.T.Shape()
  range(10).forEach(i=>{
    const r=i%2?.57:1.35,t=i*pi/5
    if(i)star.lineTo(r*Math.sin(t),r*Math.cos(t))
    else star.moveTo(0,r)
  })
  const moon=new a.T.Shape()
  moon.moveTo(0,1.3).bezierCurveTo(1.86,.84,1.44,-1.6,-.68,-1.11).bezierCurveTo(.35,-.67,.58,.65,0,1.3)
  for(const [i,shape] of [star,moon].entries())card.add(a.solid(new a.T.ExtrudeGeometry(shape,{depth:.07,bevelThickness:.035,bevelSize:.03}),i?cream:gold,[0,0,i?-.25:.13],0))
  a.actions.push((s,t)=>card.rotation.y=pi*(s===0?.46*(t-1):s-1+t))
  a.captions()
}
function queue(a:Stage){
  a.box(0,-1.31,0,8.33,.26,1.66,wood,0,'独木桥')
  for(const x of [-3.32,3.32])a.drum(x,-1.61,0,.22,.71,wood,0,'桥墩')
  for(const i of range(3))a.path(range(32).map(j=>[-2.66+j*.17,-1.72+.1*Math.sin(j*.95),i*.41]),sky,0,.03,'河水')
  for(const i of [0,1]){
    const p=a.actor(-3.1-i,-.11,i?gold:sky,0,i?'后过桥':'先过桥',.9)
    a.actions.push((s,t)=>p.position.x=-3.1-i+(s===0?t*.85:.85)+(s<=i?0:s===i+1?t:1)*5.65)
    a.label(i?'后':'先',[3.4-i,1.49],i+1)
  }
  a.captions()
}
function hoop(a:Stage){
  const ring=a.ring(0,-1.15,0,1.96,gold,0,'分出圈内和圈外',.091)
  ring.rotation.x=1.22
  const child=a.actor(-3.1,-.14,sky,0,'以双脚所在的位置判断',.85)
  a.actions.push((s,t)=>child.position.set(s===0?-3.1:3.1*(s-2+t),-.14+(s===0?.2:1.24)*Math.sin(pi*t),0))
  a.captions()
}
function opposites(a:Stage){
  a.move(a.size(a.fruit(-3.4,0),2.3),0,[-2.16,0])
  for(const i of range(4)){
    const x=1.45+1.4*(i%2),y=i<2?1:-.46
    const obj=a.fruit(3.9,y,i?1:0,green)
    a.move(obj,i?1:0,[x,y],.4)
  }
  for(const d of [-1,1])a.label(d<0?'大 · 少':'小 · 多',[2.16*d,-1.57],2)
  a.captions()
}
function lotus(a:Stage,s:number){
  const pad=a.drum(2,-1.02,0,1.59,.17,sky,s,'池塘')
  pad.rotation.x=.32
  a.drum(2,-.41,0,.058,1.28,green,s,'花茎')
  for(const i of range(8)){
    const v=i*pi/4
    const petal=a.ball(2,.48,0,.27,i%2?red:cream,s,'莲花')
    a.animate(s,u=>{
      petal.scale.set(1,2.11,1)
      petal.position.set(2+u*.48*Math.cos(v),.58-.2*u,u*.48*Math.sin(v))
      petal.rotation.set(.93*u*Math.sin(v),0,-.93*u*Math.cos(v))
    })
  }
  a.ball(2,.41,0,.28,gold,s,'莲蓬')
}
function landscape(a:Stage){
  a.box(-2,-1.42,0,4.16,.36,1.33,wood,0,'大地')
  for(const i of range(11)){
    const x=-3.9+i*.36
    const blade=a.rod([x,-1.24,.52],[x+.18,-.71,.5],.05,green,0,'青草')
    a.animate(0,t=>{blade.scale.y=t;blade.position.y=-1.24+.27*t})
  }
  const tree=a.tree(-2.14,-1.23,1)
  a.animate(1,t=>tree.scale.setScalar(t*1.24))
  lotus(a,2)
  a.captions(['大地 · 青草','树叶','莲花'])
}
function pond(a:Stage){
  a.move(a.size(bird(a,-3.34,1.21,cream),.83),0,[.71,1.42],.37)
  a.box(-1.39,-1.45,-.5,5.85,.19,1.56,sky,1,'水面')
  a.move(fish(a,-3.19,-.77,1),1,[-.35,-.77],.41)
  a.box(2.83,-1.33,0,2.71,.41,1.38,green,2,'岸边')
  const frog=a.group(.66,-.91,.34,2,'青蛙跳上岸')
  frog.add(a.ball(0,0,0,.53,green))
  for(const d of [-1,1])frog.add(a.ball(.28*d,.35,.13,.23,cream),a.ball(.28*d,.37,.33,.095,navy),a.ball(.48*d,-.26,0,.23,green))
  a.move(frog,2,[2.83,-.61,.34],1.52)
  a.captions()
}
function seasons(cold:boolean):LessonScene{
  return a=>{
    a.box(-2.25,-1.35,0,4,.19,1.33,cold?wood:green,0,'地面')
    a.drum(-2.17,-.19,0,.17,2.08,wood,0,'树干')
    for(const i of range(13)){
      const v=i*2.4,r=.31+i*.075,x=-2.17+r*Math.cos(v),y=1+.82*r*Math.sin(v)
      const leaf=a.ball(x,y,.16,.34,cold?gold:green,0,'树叶')
      if(cold && i%3===0)a.move(leaf,0,[x,-1.05,.21],.24)
      a.animate(0,t=>{leaf.rotation.z=v+t;leaf.scale.setScalar(cold?1:t);leaf.scale.y*=.54})
    }
    if(cold){
      a.box(2.05,-1.36,0,4.51,.22,1.2,cream,1,'雪地')
      for(const i of range(21)){
        const x=.14+(i*2.61)%4.1
        a.move(a.ball(x,2.21,.09,.065,cream,1,'下雪'),1,[x,2.05-i%6*.55,.1])
      }
      a.ball(2,-.51,.17,.8,cream,2,'雪人')
      a.move(a.ball(2,1.71,.19,.56,cream,2,'头'),2,[2,.73])
      for(const d of [-1,1])a.ball(2+d*.21,.79,.73,.065,navy,2,'眼睛')
      a.ball(2,.63,.79,.086,red,2,'鼻子')
    }else{
      lotus(a,1)
      a.move(a.size(bird(a,.47,1.62,gold),.53),2,[2.88,1.82])
    }
    a.captions(cold?['秋天','冬天','因为']:['春天','夏天','因为'])
  }
}
function names(a:Stage){
  a.actor(-2.92,-.06,sky,0,'小雨',1.07)
  a.box(-2.92,1.76,0,2.11,.78,.15,gold,0,'姓名卡')
  a.label('小雨',[-2.92,1.76,.16],0,.53,'#16354b')
  for(const i of [0,1]){
    const x=.17+2.37*i
    const book=a.book(x,-.14,0,i?red:blue,1,'写字本')
    const name=a.label(i?'小雨':'小云',[x,-.14,.34],1,.51)
    a.animate(1,t=>book.rotation.x=1.5*t)
    if(i)for(const obj of [book,name])a.move(obj,2,[-1.66,-1.39],.56)
  }
  a.captions()
}
function plans(a:Stage){
  const tree=a.tree(-2.2,-1.5)
  a.animate(0,t=>tree.scale.setScalar(.38+t*.77))
  a.move(a.ball(2,-.42,-.3,.66,gold,1,'早晨'),1,[2,1.35])
  a.box(2,-1.26,0,3.56,.26,1.09,wood,1,'书桌')
  for(const i of range(3))a.move(a.book(3.49,-.2+i*.36,0,[red,blue,green][i],2,'整理书本'),2,[2,-.95+i*.36],.47)
  a.captions()
}
function time(a:Stage){
  clock(a,8)
  for(const i of range(7))a.move(a.drum(-2,1.63+.08*i,0,.94,.24,gold,i<6?1:2,'金币'),i<6?1:2,[-2,-1.21+.26*i])
  a.label('光阴',[2.14,1.93],2)
  a.captions()
}
function friends(jump:boolean):LessonScene{
  return a=>{
    for(const i of [0,1]){
      const x=i?1.89:-1.89
      const p=a.actor(x,0,i?gold:blue,0,i?'新同学':'小雨')
      if(!i)a.move(p,0,[x+.33,0],.27)
      a.animate(1,t=>p.rotation.y=(i?-1:1)*1.13*(jump?1-t:t))
      if(jump){
        const rope=a.group(x+(i?0:.33),-.33,.18,2,'跳绳')
        const arc=range(21).map(j=>new a.T.Vector3(-.5*Math.cos(j*pi/20),-1.65*Math.sin(j*pi/20),0))
        rope.add(a.solid(new a.T.TubeGeometry(new a.T.CatmullRomCurve3(arc),36,.055,8,false),i?red:green,[0,0,0],0))
        a.animate(2,t=>{rope.rotation.x=4*pi*t;p.position.y=rope.position.y=.62*Math.max(0,Math.cos(4*pi*t));rope.position.y-=.33})
      }else{
        a.label(i?'你好！':'我叫小雨',[x,1.92],i?2:0)
        a.path([[x*.81,.67,.32],[x*.19,.67,.32]],sky,1,.022,'看着对方的眼睛')
      }
    }
    a.captions()
  }
}
function turnip(end:boolean):LessonScene{
  return a=>{
    a.box(-3.3,-1.15,-.56,2.05,1.25,.98,wood,0,'土层切面')
    const root=a.group(-3.32,-.74,.18,0,'萝卜')
    root.add(a.ball(0,0,0,.59,cream),a.solid(new a.T.ConeGeometry(.44,.82,16),cream,[0,-.49,0],0))
    root.children[1].rotation.z=pi
    for(const i of [-1,0,1])root.add(a.rod([0,.36,0],[i*.43,1.17,0],.113,green))
    a.animate(2,t=>{root.rotation.z=-.28*t;root.position.y=-.74+(end?1.68*t:.18*Math.sin(pi*t))})
    for(const i of range(end?6:3)){
      const x=-2.1+i*(end?1.08:2)
      const name=['老公公','老婆婆','小姑娘','小狗','小猫','小老鼠'][i]
      const s=end?Number(i===5):Math.min(i,1)
      const g=i<3?a.actor(x,0,[blue,gold,red][i],s,name,i===2?.69:.87):a.group(x,0,.33,s,name)
      if(i>=3){
        const c=i===3?wood:i===4?gold:cream,r=i===5?.23:.37
        g.add(a.ball(0,0,0,r,c),a.ball(-r*.87,r*.37,0,r*.72,c),a.ball(-r,r*.5,r*.61,.047,navy))
        for(const d of [-1,1])g.add(a.ball(-r*.65,r,.15*d,.125,c))
      }
      a.label(name,[x,1.65],s,end?.32:.45)
      a.actions.push((phase,t)=>{
        g.position.x=x+(phase===s?(.9+i*.11)*(1-t):0)
        g.rotation.z=phase===2?-.48*t:.19*Math.sin(4*pi*t)
      })
    }
    a.captions()
  }
}
