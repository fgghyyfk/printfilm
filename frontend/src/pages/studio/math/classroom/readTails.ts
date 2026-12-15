import type { Entry } from './books.ts'
import { type LessonScene,sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { bird } from './recognitionPinyin.ts'
import { pitch } from './readAutumn.ts'

type Stage=Parameters<LessonScene>[0]

export const readTails:[string,Entry[]][]=[
  ['第8单元',[
    ['猴子的长尾巴','观察 小猴子爬上树枝。沿着它的背向后找，尾巴从哪里开始？','追踪 跟着亮点找到尾巴尖。它绕了一个弯，还伸出去很远。','回答 谁的尾巴长？把动物的名字和特点一起说出来，猴子的尾巴长。',tail(0)],
    ['兔子的短尾巴','观察 小兔子跳过来，一对耳朵很长。','找尾巴 往后看，尾巴是小小的一团。别把耳朵的特点说成尾巴的特点。','回答 谁的尾巴短？请把谁换成兔子，再把整句话说完。',tail(1)],
    ['松鼠的尾巴像伞','观察 松鼠身后有一条毛茸茸的大尾巴。','比较 尾巴向上弯过来，蓬松的一团罩在背上，像什么？','比喻 撑开小伞，比一比外形。用好像把松鼠的尾巴和伞连起来说。',tail(2)],
    ['公鸡弯弯的尾巴','认一认 先看头上的红鸡冠，再从身体后面找尾羽。','看弧线 一根根长尾羽向上伸，又弯下来。沿着亮点在空中画出弧线。','问答 谁的尾巴弯？用完整的话回答，公鸡的尾巴弯。',tail(3)],
    ['鸭子扁扁的尾巴','找部位 小鸭子在水里游，嘴巴在前，尾巴在后。','换角度 先从侧面看尾巴的厚薄，再从上面看它的宽窄。宽宽的，薄薄的，可以说扁。','问答 谁的尾巴扁？鸭子的尾巴扁。读准扁的第三声。',tail(4)],
    ['孔雀开屏和最好看','观察 孔雀走过来了，身后的长羽毛还合在一起。','开屏 羽毛向两边展开，像一把大扇子。看看羽毛上的花纹。','表达 儿歌里说孔雀的尾巴最好看。你最喜欢哪一种？说说你的理由。',tail(5)],
    ['用谁来问再用名字回答','提问 先观察猴子和兔子，想问尾巴的长短，可以用谁来开头。','回答 问谁的尾巴短，回答时把谁换成兔子，把短这个特点保留下来。','再问 换一个特点，谁的耳朵长？请指给同桌看，再说出完整的答案。',compareAnimals(false)],
    ['从比尾巴换成比样子','比较 看兔子的长耳朵，再看松鼠蓬松的尾巴。','提问 这次换个问题，谁的样子最可爱？','理由 你可以选兔子，也可以选松鼠。说清你选谁，再用因为说说为什么。',compareAnimals(true)],
    ['分两组背比尾巴','第一组 猴子、兔子、松鼠。依次回忆长、短、像伞这三个特点。','第二组 公鸡、鸭子、孔雀。再想想弯、扁、好看分别说谁。','练习 每组先连问三次，再依次回答。看看六种动物，试着和同学轮流问答。',tailsTogether],
    ['口渴以后到处找水','起因 乌鸦口渴，想找水喝。','经过 它先飞到树边，又飞到草地上。找了许多地方，可以说到处找。','发现 终于看见一个有水的瓶子。先讲为什么要找，再讲找到了什么。',seek],
    ['瓶子里有水为什么喝不着','看水面 瓶子里的水不多，水面离瓶口还很远。','看瓶口 瓶口很窄，乌鸦的头伸不进去。看一看，嘴尖到水面之间还差多少。','说原因 水少，瓶口又小。试着把这两个原因放在一起，解释乌鸦为什么喝不着。',bottle],
    ['从旁边的石子想到办法','观察 水在瓶里，地上有好几颗石子。找出比瓶口小的那一颗。','试试 大石子比瓶口宽，进不去。换一颗小石子，能从瓶口落下去。','推想 小石子落进水里，占了一部分位置。猜猜继续往里放会发生什么。',choice],
    ['一颗一颗和渐渐的意思','先看 开始时，水面离瓶口还有一段距离。','再看 六颗小石子一颗一颗地落进瓶里。每放进一颗，水面就升高一点。','结果 水位一点点升高，这叫渐渐升高。现在乌鸦能喝到水了。',stones(6).demo,{control:['小石子数量',1,6,6],calculate:stones}],
    ['喝不着和喝着的着','试读 水面低，乌鸦够不到，读喝不着。最后一个字读第二声。','再读 现在水面高了，乌鸦喝着水了。这里的着也读第二声。','辨别 喝着水了是说终于喝到了。再读它正喝着水，这里的着读轻声，表示动作在继续。',drink],
    ['按起因办法结果讲故事','起因 乌鸦找到了水，为什么还是喝不到？用上水少和瓶口小。','办法 看到石子，它想到了什么？说说石子是怎么放进去的。','结果 水面发生了什么变化？从口渴说到喝到水，用自己的话把故事讲完整。',retell],
    ['数不清和数字里的数','数一数 先数小雨点，一，二，三。做这个动作时，数读第三声。','数不清 雨点越来越多，多得没法数完，就说数不清。','数字 把刚才数出的三个写成数字三。数字里的数，读第四声。',drops],
    ['雨点儿在半空中对话','从哪来 雨点儿从云里落下来，上方是云，下方是地面。','在哪儿 还没落到地上，两颗雨点儿就相遇了。这个位置叫半空中。','分角色 旁白交代地点，大雨点儿先问，小雨点儿再答。谁愿意接着读？',conversation(false)],
    ['你呢省掉了什么话','听问题 大雨点儿想知道小雨点儿要去哪里。读问句，注意问的语气。','听回答 小雨点儿先告诉对方自己的去处，再反过来问，你呢？','补完整 你呢，就是问大雨点儿要去哪儿。换两个同学，接着把问话和答话读出来。',conversation(true)],
    ['小雨点儿让花草更鲜艳','原来 先看小雨点儿要去的地方，已经有一朵红花和一片绿草。','落雨 小雨点儿落下来，花的红色变得更鲜艳，草也更绿了。','比较 前后都有花草，更表示在原来基础上有了变化。你能用更说一句话吗？',garden(true)],
    ['大雨点儿给空地带来的变化','原来 大雨点儿去的地方是一片空地，课文说这里没有花，也没有草。','后来 雨落在地上。过了一段时间，地面长出绿草，还开出了红花。','比较 从没有到有，用长出和开出来说变化。跟小雨点儿去的地方比，有什么不同？',garden(false)],
    ['不多不行不久的读音','不多 看篮子里的两个苹果。读不多，多是第一声，前面的不读第四声。','不行 球太大，穿过这个圈行不行？不行。行是第二声，前面的不还读第四声。','不久 沙漏才漏下一点沙。读不久，久是第三声，前面的不仍读第四声。',negative(false)],
    ['不用和不去的读音','不用 天晴了，不用打伞。用是第四声，它前面的不改读第二声。','不去 小朋友停在路口，决定不去那边。去是第四声，不也改读第二声。','对照 不久，不用，不去。试着说出后一个字是第几声，再读准前面的不。',negative(true)],
    ['有花有草这句话怎样停顿','时间 先交代过了多久。读完不久，遇到逗号，稍微停一停。','地点 有花有草的地方，这几个字连在一起说，读完地点再停一下。','变化 接下来分开说花和草的变化。逗号处稍停，读到句号再多停一会儿。',pauses(true)],
    ['没有花草这句话怎样停顿','地点 先连着说清楚，这里原来没有花，也没有草。地点说完，停一停。','变化一 第一个变化是花开了。读完花的颜色和名字，再停一停。','变化二 第二个变化是草长出来。完整读一遍，让别人听清在哪里、发生了哪两种变化。',pauses(false)],
  ]],
]

const animals=['猴子','兔子','松鼠','公鸡','鸭子','孔雀']
export function animal(a:Stage,n:number,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,animals[n])
  const plumage=[wood,cream,0xcc7043,red,cream,blue][n]
  function oval(px:number,py:number,pz:number,r:number,b:number,c:number,d=r*.84){
    const mesh=a.ball(px,py,pz,1,c)
    mesh.scale.set(r,b,d)
    g.add(mesh)
    return mesh
  }
  if(n===5){
    oval(0,-.21,.52,.61,.87,green)
    oval(.06,.42,.61,.34,.91,blue)
    oval(.06,1.29,.62,.41,.39,sky)
    for(const d of [-1,1])oval(.06+.17*d,1.32,.99,.059,.069,navy)
    oval(.06,1.19,1.02,.146,.083,gold)
    for(const j of [-1,0,1])oval(j*.21,1.83,.58,.081,.23,blue).rotation.z=-j*.45
  }else{
    oval(0,0,0,.91,.71,plumage)
    if(n<3)for(const d of [-1,1]){
      const arm=oval(.44,.01,.56*d,.154,.53,n===1?cream:0x8f5234)
      arm.rotation.z=.67
      oval(.71,-.38,.56*d,.146,.164,n===0?0xffcf93:plumage)
    }
    if(n===3||n===4){
      oval(.62,.52,0,.37,.67,plumage).rotation.z=-.31
      oval(.83,.96,0,.41,.41,plumage)
      oval(1.29,.87,0,n===4?.41:.24,.12,gold,.19)
      for(const d of [-1,1]){
        oval(1.06,1.04,.31*d,.066,.066,navy)
        oval(-.16,.06,.53*d,.66,.35,n===3?0xffbf56:gold,.21)
      }
      if(n===3)for(const j of [-1,0,1])oval(.81+.2*j,1.38,0,.129,.21,red)
    }else{
      oval(.69,.63,0,.63,.62,plumage)
      oval(1.01,.49,.21,.39,.31,0xffdbac)
      oval(1.37,.59,.31,.082,.077,navy)
      for(const d of [-1,1]){
        oval(1.01,.79,.43*d,.086,.096,navy)
        const ear=oval(.34,.96+(n===1?.56:0),.36*d,.21,n===1?.74:.26,plumage)
        ear.rotation.z=n===1?.29*d+.16:0
        if(n===1)oval(.34,1.5,.36*d+.15,.083,.53,0xffad9a,.032).rotation.z=ear.rotation.z
        if(n!==0)oval(-.46,-.34,.35*d,.47,.49,plumage)
      }
    }
  }
  for(const d of [-1,1]){
    const x=n===5?d*.24:d*.43,c=n<3?plumage:gold
    oval(x,-.85,n===5?.5:0,n<3?.17:.067,.39,c)
    oval(x+.08,-1.21,n===5?.5:0,.29,.1,c)
  }
  const root=a.group(n===5?0:-.71,n===5?-.46:.09,-.26)
  g.add(root)
  function arc(points:number[][],r:number,color:number){
    const curve=new a.T.CatmullRomCurve3(points.map(p=>new a.T.Vector3(...p)))
    root.add(a.solid(new a.T.TubeGeometry(curve,36,r,12,false),color,[0,0,0],0))
    return curve
  }
  if(n===0||n===3){
    const curve=n===0?arc([[0,0,0],[-.83,.21,0],[-1.24,1.47,0],[-2.18,1.68,0],[-2.47,.93,0],[-1.88,.75,0]],.104,wood)
      :arc([[0,0,0],[-.57,1.21,0],[-1.53,1.24,0],[-2.09,.29,0]],.115,green)
    if(n===3)for(const j of [0,1])arc([[0,0,0],[-.57,.98-j*.27,0],[-1.46,.83-j*.21,0],[-1.86,.09-j*.31,0]],.11,j?blue:navy)
    const tip=a.ball(0,0,0,.153,gold,1,'顺着尾巴看')
    root.add(tip)
    a.animate(1,t=>{tip.position.copy(curve.getPointAt(t));tip.scale.setScalar(t===0?0:1)})
  }else if(n===1){
    root.add(a.ball(-.23,0,.3,.27,cream))
    const ring=a.ring(-.23,0,.61,.46,gold,1,'短尾巴')
    root.add(ring)
    a.animate(1,t=>ring.scale.setScalar(t))
  }else if(n===2){
    arc([[0,0,0],[-.81,.31,0],[-.78,1.34,0],[0,1.87,0],[.77,1.62,0]],.41,plumage)
    arc([[-.69,0,.23],[-1.13,1.44,.23],[-.16,2.21,.23],[.79,1.96,.23]],.22,0xffbd73)
    a.animate(1,t=>root.rotation.z=.82*(1-t))
  }else if(n===4){
    for(const j of [-1,0,1]){
      const feather=a.ball(-.42,.02,.29*j,.39,cream)
      feather.scale.set(1.78,.28,.61)
      root.add(feather)
    }
    a.animate(1,t=>root.rotation.x=t*1.46)
  }else for(const j of range(17)){
    const feather=a.group(0,0,-.03*j)
    const plume=a.ball(0,1.87,0,.29,j%2?green:0x1f987e)
    plume.scale.set(1,6.53,.34)
    feather.add(plume,a.ball(0,3.36,.09,.227,gold),a.ball(0,3.36,.21,.169,blue))
    root.add(feather)
    a.animate(1,t=>feather.rotation.z=(j-8)*(.034+.156*t))
  }
  return g
}
function tail(n:number):LessonScene{
  return a=>{
    const x=[.92,0,-1.04,.43,.19,0][n]
    const g=a.size(animal(a,n,x-.69,n===5?-.94:-.15,0),n===5?.94:1.09)
    a.move(g,0,[x,g.position.y],n===1?.56:.15)
    if(n===0||n===4)a.box(x,-1.63,-.13,6.13,.18,1.22,n===4?sky:wood,0,n===4?'水面':'树枝')
    if(n===2){
      a.drum(2.49,-.14,.12,.071,2.56,wood,2,'伞柄')
      const parasol=a.solid(new a.T.SphereGeometry(1.64,24,12,0,2*pi,0,pi/2),red,[2.49,.86,.15],2,'伞面')
      a.animate(2,t=>parasol.scale.set(.12+.88*t,.68,.12+.88*t))
    }else{
      const label=a.label(['长长的','短短的','','弯弯的','扁扁的','像扇子'][n],[n===5?3.16:-3.21,-1.18],2,.51)
      a.move(label,2,[n===5?3.16:-3.21,n===5?-1.48:-.53])
    }
    a.captions()
  }
}
function compareAnimals(favorite:boolean):LessonScene{
  return a=>{
    const bunny=a.size(animal(a,1,2.11,-.18,0),.91)
    const other=a.size(animal(a,favorite?2:0,-1.63,-.14,0),.81)
    a.move(bunny,0,[2.26,-.18],.34)
    a.animate(1,t=>other.rotation.y=t*.51)
    if(favorite){
      a.label('？',[0,1.71],1,1.07)
      for(const x of [-1.98,2.01])a.label(x<0?'松鼠':'兔子',[x,-1.78],2)
    }else{
      a.ring(1.42,-.11,.68,.43,gold,1,'兔子的短尾巴')
      a.ring(2.66,1.24,.94,.71,sky,2,'长耳朵')
    }
    a.captions()
  }
}
function tailsTogether(a:Stage){
  for(const i of range(6)){
    const x=i%3*2.83-2.71
    const g=animal(a,i,x+(i===0?.51:0),i<3?.91:-1,Math.floor(i/3))
    a.size(g,i===5?.37:.48)
    a.animate(2,t=>g.rotation.y=.61*Math.sin(pi*Math.min(1,Math.max(0,t*6-i))))
  }
  a.captions()
}
function bottleShape(a:Stage,x:number,s=0){
  const shell=a.group(x,-1.28,0,s,'瓶子剖面')
  shell.add(a.drum(0,0,0,.96,.14,cream))
  for(const d of [-1,1]){
    shell.add(a.drum(.9*d,1.04,0,.069,2.07,cream),a.rod([.9*d,2.05,0],[.36*d,2.36,0],.071,cream),a.drum(.36*d,2.49,0,.071,.29,cream))
  }
  shell.add(a.ring(0,2.66,0,.36,cream))
  shell.children.at(-1)!.rotation.x=1.27
  const water=a.drum(x,-.76,-.23,.83,1.01,sky,s,'水面')
  return water
}
function seek(a:Stage){
  const crow=a.size(bird(a,-3.51,.85,navy),.76)
  a.tree(-2.71,-1.23,0,.91)
  a.box(.12,-1.22,0,2.41,.19,1.21,green,1,'草地')
  a.actions.push((s,t)=>{
    const x=s===0?-3.39+1.34*t:s===1?-2.05+t*2.36:.31+.97*t
    crow.position.set(x,.86+.48*Math.sin(2*pi*t)+(s===2?.51*t:0),.61)
  })
  bottleShape(a,2.81,2)
  a.captions()
}
function bottle(a:Stage){
  bottleShape(a,1.04)
  const b=a.size(bird(a,-2.74,1.04,navy),1.28)
  a.move(b,1,[-.46,1.22])
  a.animate(1,t=>b.rotation.z=-.49*t)
  a.rod([1.04,-.19,.58],[1.04,1.04,.58],.043,gold,2,'还差一段距离')
  a.label('够不着',[2.99,.57],2)
  a.captions()
}
function choice(a:Stage){
  const level=bottleShape(a,1.29)
  const big=a.ball(-2.41,.46,0,.67,wood,0,'比瓶口大')
  const small=a.ball(-1.19,-.82,.31,.23,gold,0,'比瓶口小')
  a.animate(1,t=>big.position.set(-2.41+3.7*Math.sin(t*pi)**2,.46+1.52*Math.sin(pi*t),0))
  a.animate(2,t=>{
    const u=Math.min(1,t*2),v=Math.max(t*2-1,0)
    small.position.set(-1.19+2.48*u,-.82+2.83*u-3.02*v*v,.62)
    level.scale.y=1+.091*v
    level.position.y=-.76+.046*v
  })
  a.captions()
}
function stones(n:number):{steps:[string,string,string],demo:LessonScene}{
  return {steps:[
    '开始时，水面离瓶口还有一段距离。',
    '一二三四五六'[n-1]+'颗小石子'+(n===1?'落进瓶子里。注意看原来的水面在哪里。':'一颗一颗地落进瓶里。每放进一颗，水面就升高一点。'),
    n===6?'水位一点点升高，这叫渐渐升高。现在乌鸦能喝到水了。':'水面比原来高了一点。在这个模型里，乌鸦还够不着水。试着增加石子数量。',
  ],demo:a=>{
    const water=bottleShape(a,1.69)
    const crow=a.size(bird(a,-1.54,1.11,navy),1.23)
    a.path([[.42,-.26,.96],[2.95,-.26,.96]],gold,0,.028,'起初的水位')
    for(const i of range(n)){
      const pebble=a.ball(1.69,2.16,.61,.24,wood,1,'第'+(i+1)+'颗石子')
      a.animate(1,t=>{
        const u=Math.min(1,Math.max(0,t*n-i))
        pebble.scale.setScalar(u>0?1:0)
        pebble.position.set(1.69+(i%3-1)*.54*u*u,2.16-(3.11-.49*Math.floor(i/3))*u*u,.69)
      })
    }
    a.animate(1,t=>{
      const k=n*t
      const settled=Math.floor(k)+Math.max(0,4*(k%1)-3)
      const rise=.178*settled
      water.position.y=-.76+.505*rise
      water.scale.y=1+rise
    })
    a.animate(2,t=>{crow.rotation.z=-1.42*t;crow.position.set(-1.54+2.41*t,1.11+1.01*t,.32)})
    a.label(n===6?'喝到了':'还差一点',[-2.06,-.74],2,.61)
    a.captions()
  }}
}
function drink(a:Stage){
  const b=bird(a,-1.06,.54,navy)
  const bowl=a.solid(new a.T.CylinderGeometry(1.08,.62,.72,24),wood,[.25,-.86,0],0,'水碗')
  const water=a.drum(.25,-.47,0,1.03,.065,sky,0,'水面')
  a.animate(1,t=>{b.rotation.z=-.94*t;b.position.y=.54-.49*t})
  a.animate(2,t=>{b.rotation.z-=.14*Math.sin(4*pi*t);water.position.y=-.47-.06*t;bowl.rotation.y=t})
  a.label('zháo',[2.54,.53],1,.61)
  a.label('zhe',[2.54,-.61],2,.61)
  a.captions()
}
function retell(a:Stage){
  const crow=a.size(bird(a,-3.33,.46,navy),.91)
  a.move(crow,0,[-1.51,.96],.48)
  const level=bottleShape(a,.34)
  for(const i of range(4)){
    const stone=a.ball(2.19+i*.46,-1.13,.17,.21,wood,0,'小石子')
    a.animate(1,t=>{
      const u=Math.min(1,Math.max(0,4*t-i))
      const lift=Math.min(1,u*2),fall=Math.max(0,u*2-1)
      stone.position.set(.34+(1.85+i*.46)*(1-lift)+.45*(i%3-1)*fall**4,-1.13+3.21*lift-(3.01-.49*Math.floor(i/3))*fall**2,.64)
    })
  }
  a.animate(1,t=>{level.scale.y=1+t;level.position.y=-.76+.505*t})
  a.animate(2,t=>{crow.rotation.z=-1.33*t;crow.position.set(-1.51+1.18*t,.96+.74*t,.44)})
  a.captions()
}
function drops(a:Stage){
  for(const i of range(36)){
    const x=i<3?(i-1)*1.79:-3.89+((i*13)%31)*.26
    const y=i<3?.21:1.89-((i*17)%23)*.15
    const dot=a.ball(x,2.04,.2,i<3?.31:.086,sky,i<3?0:1,'雨点')
    a.move(dot,i<3?0:1,[x,y,i<3?.62:0])
  }
  a.label('shǔ　数一数',[-2.15,-1.68],0)
  a.label('3　数字 shù',[2.04,-1.68],2)
  a.captions()
}
function cloud(a:Stage){
  for(const i of range(6))a.ball(-2.05+.81*i,1.89-i%2*.2,-.56,.63,cream,0,'云彩')
  a.box(0,-1.53,0,7.91,.22,1.49,wood,0,'地面')
}
function conversation(short:boolean):LessonScene{
  return a=>{
    cloud(a)
    const from=a.ball(-1.91,1.56,.26,.57,blue,0,'大雨点儿')
    const to=a.ball(1.91,1.56,.26,.31,sky,0,'小雨点儿')
    for(const d of [-1,1]){
      const item=d<0?from:to
      a.move(item,0,[d*1.11,.39,.26])
      for(const k of [-1,1])item.add(a.ball(k*(d<0?.21:.12),.06,d<0?.52:.28,.046,navy))
    }
    if(short){
      const mark=a.label('？',[-2.06,.74],0,1.1)
      a.move(mark,1,[2.11,.74])
      a.label('你呢？',[2.41,-.39],1)
      a.actions.push((s,t)=>{
        if(s===2){
          from.position.set(-1.11-1.61*t,.39-1.25*t,.24)
          to.position.set(1.11-.27*t,.39-1.32*t,.24)
        }
      })
    }else{
      a.path([[-3.55,.39],[-1.79,.39]],gold,1,.051,'还没有落地')
      a.label('半空中',[2.81,.39],1)
      a.label('问',[-1.11,-.68],2)
      a.label('答',[1.11,-.68],2)
    }
    a.captions()
  }
}
function plot(a:Stage,existing:boolean,x:number,s:number,grass=true){
  const flowers=a.group(x,-1.39,.29,existing?0:s,'花草')
  flowers.add(a.drum(0,.91,0,.041,1.82,green))
  const plants:ReturnType<Stage['ball']>[]=[]
  const pale=new a.T.Color(0xf9e6a4)
  if(grass)for(const j of range(8)){
    const blade=a.solid(new a.T.ConeGeometry(.19,.81,6),green,[-1.06+j*.31,.41,.1],0)
    blade.rotation.z=.32*Math.cos(5*j)
    plants.push(blade)
    flowers.add(blade)
  }
  for(const j of range(6)){
    const t=j*pi/3
    const petal=a.ball(.43*Math.sin(t),1.82+.43*Math.cos(t),0,.33,red)
    flowers.add(petal)
    plants.push(petal)
  }
  flowers.add(a.ball(0,1.82,.21,.24,gold))
  a.animate(s,t=>{
    flowers.scale.setScalar(existing?1:t)
    for(const [j,item] of plants.entries()){
      const mesh=item as import('three').Mesh<import('three').BufferGeometry,import('three').MeshStandardMaterial>
      mesh.material.color.set(grass&&j<8?0x158149:0xfc342d).lerp(pale,existing?.48*(1-t):0)
    }
  })
}
function garden(existing:boolean):LessonScene{
  return a=>{
    cloud(a)
    if(existing)plot(a,true,-1.98,1)
    for(const j of range(8)){
      const x=j*.59-2.12
      const drop=a.ball(x,1.54,.78,existing?.094:.16,sky,1,'雨')
      a.animate(1,t=>{
        const u=Math.min(1,Math.max(0,t*2-j*.126))
        drop.position.y=1.54-u*2.91
        drop.scale.setScalar(1-u**6)
      })
    }
    plot(a,false,1.98,2)
    a.label(existing?'更鲜艳':'长出来',[0,-.66,1],2,.48)
    a.captions()
  }
}
function negative(changed:boolean):LessonScene{
  return a=>{
    if(changed){
      a.ball(-3.37,1.52,0,.56,gold,0,'晴天')
      a.drum(-1.88,.66,0,.063,2.08,wood,0,'雨伞')
      const cover=a.solid(new a.T.SphereGeometry(1.19,18,10,0,pi*2,0,pi/2),red,[-1.88,1.42,0],0,'不用伞')
      a.animate(0,t=>cover.scale.set(1-t*.88,.64+t*.63,1-t*.88))
      a.move(a.actor(.61,.92,sky,1,'停下',.71),1,[2.18,.92])
      a.path([[2.71,.14],[3.76,.14],[3.46,.44]],cream,1,.057,'不去')
      pitch(a,-2.11,-.71,2,0,'bú　用')
      pitch(a,2.11,-.71,2,1,'bú　去')
      a.label('不久　bù',[0,1.91],2,.46)
    }else{
      for(const d of [-1,1])a.move(a.fruit(-2.93+.46*d,1.72),0,[-2.93+.46*d,.76])
      a.box(-2.93,.34,.61,2.12,.53,1.51,wood,0,'果篮')
      a.ring(.35,.94,0,.53,gold,1,'圈太小')
      a.move(a.ball(-.73,.94,2.51,.74,red,1,'球太大'),1,[.35,.94,.59])
      for(const d of [-1,1])a.solid(new a.T.CylinderGeometry(d<0?.05:.61,d<0?.61:.05,.88,16),gold,[3.01,.94+d*.46,0],2,'沙漏')
      for(const [i,word] of ['多','行','久'].entries())pitch(a,(i-1)*2.95,-.73,4,i,'bù　'+word)
    }
    a.captions()
  }
}
function pauses(existing:boolean):LessonScene{
  return a=>{
    a.box(0,-1.39,0,8.16,.18,1.09,wood,0,'土地')
    if(existing){
      a.ring(-2.76,.51,0,.86,cream,0,'先说时间')
      const hand=a.group(-2.76,.51,0,0,'不久')
      hand.add(a.box(0,.31,0,.081,.62,.071,gold))
      a.animate(0,t=>hand.rotation.z=-1.51*t)
    }
    plot(a,existing,0,1,false)
    for(const j of range(4)){
      const blade=a.solid(new a.T.ConeGeometry(.23,1.41,6),green,[2.21+.39*j,-.61,0],existing?0:2,'草')
      a.animate(2,t=>{blade.scale.y=existing?.61+.39*t:t;blade.position.y=-1.28+.71*blade.scale.y})
    }
    for(const i of range(3)){
      const x=(i-1)*2.72
      const pulse=a.ball(x-.81,1.71,0,.109,gold,i,'一组意思连着读')
      a.animate(i,t=>pulse.position.x=x-.81+1.56*Math.min(1,t*(i===2?1.72:1.24)))
      a.path([[x-.81,1.71],[x+.75,1.71]],sky,i,.032,'朗读')
      a.label(i===2?'。':'，',[x+1.12,1.97],i,.74)
    }
    a.captions()
  }
}
