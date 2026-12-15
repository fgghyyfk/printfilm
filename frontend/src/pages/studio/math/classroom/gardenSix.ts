import type { Entry } from './books.ts'
import { type LessonScene, sky,blue,green,gold,red,cream,wood,navy,range,pi } from './stage.ts'
import { revealCharacter } from './writingOne.ts'
import { bird } from './recognitionPinyin.ts'

type Stage=Parameters<LessonScene>[0]

export const gardenSix:[string,Entry[]][]=[
  ['第6单元',[
    ['学校里教书的老师','地点 校园里有教室，教室里有黑板。读学校。','人物 谁在黑板前给同学们讲课？是老师。','连说 试着把两个词连起来说。老师在学校教我们读书。',job(0)],
    ['工厂里做零件的工人','地点 看，传送带和机器在一起，这里是工厂。','人物 工人正在观察传送带上运来的零件。','连说 工人在工厂里检查零件。找一找，两个词里哪个字相同？',job(1)],
    ['医院里看病的医生','地点 看门诊室和听诊器。读医院。','人物 医生用听诊器听心跳。说说这是什么职业。','连说 医生在医院里给人看病。再想想医院里还有谁在工作。',job(2)],
    ['传达室里的门卫','地点 学校大门旁有一间小屋，读传达室。','人物 门卫在这里值班，来访的人先到这里登记。','连说 门卫在传达室工作。说出你还知道的一个职业和工作地点。',job(3)],
    ['你们和家里的开头音','你们 读你们。你，舌尖抵住上齿龈，气流从鼻子出来。们要读得轻短。','家里 读家里。里，舌尖也抵住上齿龈，气流从舌头两侧出来。','听辨 你，里。一个走鼻子，一个走两边。把它们放回词语里再读。',speech(0)],
    ['男生和蓝色怎么读','男生 读男生。男的开头是鼻音，摸摸鼻翼，感受一下振动。','蓝色 读蓝色。蓝的开头是边音，注意舌头两侧的气流。','对比 男，蓝。两字韵母和声调相同。连着读男生、蓝色，再听听生和色。',speech(1)],
    ['上山和三年的舌尖位置','上山 读上山。两个字开头都要把舌尖翘起来。','三年 读三年。三的声母是平舌音，舌尖靠近上门牙背。','听辨 山，三。声调相同，舌尖的位置不同。再读一遍，上山，三年。',speech(2)],
    ['写字和报纸的字音','写字 读写字。字是平舌音，舌尖在前。','报纸 读报纸。纸是翘舌音，舌尖往后翘。','对比 写字的字是第四声。报纸的纸是第三声。区分声母，也要听清声调。',speech(3)],
    ['辨字 · 树和林找木字旁','树 看树字左边，木字做偏旁时，最后一捺变成点。','林 林字左边也有一个木字旁。右边的木最后还是捺。','联想 一棵树，树林。这两个字都和树木有关。',pair('树',4,'林',4,'一棵树','树林')],
    ['辨字 · 桃和桥的木字旁','桃 桃树是一种树，桃字左边是木字旁。','桥 桥字左边也是木字旁。看看用木头搭的桥，想想它们有什么联系。','提问 现在还有石桥。为什么桥仍然带木字旁？带着问题去查一查。',pair('桃',4,'桥',4,'桃树','木桥')],
    ['辨字 · 花和草的共同部分','花 先看花字上面，横和两竖组成草字头。','草 在草字上面也找到了相同的部分。','归类 花和草都是植物。草字头常常能提示我们字的意思。',pair('花',3,'草',3,'花朵','青草')],
    ['辨字 · 莲和菜的草字头','莲 莲长在水里。看莲字最上面是什么偏旁。','菜 青菜长在地里。菜字也有草字头。','发现 生长的地方不同，它们都是植物。再找一个带草字头的字。',pair('莲',3,'菜',3,'莲花','青菜')],
    ['路牌上的学校和医院','认字 看路边的指示牌，先找学和校这两个字。','辨认 另一个方向写着医院。读一读，看看箭头朝哪里。','交流 小朋友要去学校。沿着箭头找对方向，再说说你在路上认识了什么字。',signs],
    ['看图写词再说两句话','远处 先看远处的小山。山的上方飘着云，试着写下云。','近处 两只小鸟从山前飞过。写一写小鸟这两个字。','连说 把看到的景物连起来说。云在山上飘。两只小鸟飞过来。',hills],
    ['辨字 · 云和男的书写顺序','云 云字先写上面的两横，再写下面的撇折和点。','男 男字先写上面的田，再写下面的力。','规则 金色部分都是先写的。伸出手指，比画从上到下的顺序。',pair('云',2,'男',5,'先两横','先写田')],
    ['辨字 · 叶和竹的书写顺序','叶 先写左边的口，再写右边的十，左边窄，右边宽。','竹 竹字从左边的撇起笔，写完左边三笔，再写右边。','规则 两个字都从左写到右。比一比，竹字左右两边的最后一笔相同吗？',pair('叶',3,'竹',3,'先写口','先左边')],
    ['小时候眼里的白玉盘','望月 李白在古朗月行里，想起小时候看见的月亮。','想象 圆圆的，白白的，多像一只白玉做的盘子。','比较 把盘子移到月亮旁。说说颜色和形状哪里像。',moon(false)],
    ['飞上云端的镜子','再看 诗里的孩子又想，天上的月亮会不会是一面镜子呢？','想象 看圆镜亮亮的，慢慢升到云的上方。','朗读 疑在这里是猜想的意思。读到这里，试试读出好奇的语气。',moon(true)],
    ['花落以后为什么没看到果实','初看 小松鼠看到地上开着金黄色的花，听说秋天能结花生。','再看 等了许多天，花渐渐落了。枝叶间有没有花生？','疑问 小松鼠只盯着地上看，猜想花生被人摘走了。它漏看了哪里？',peanut(false)],
    ['花生藏在哪里','地上 先找到绿色的叶子和黄色的小花。','入土 花生开花后，会长出向下伸的果针，钻进土里。','地下 看土层的侧面。花生的果实在土里长大。用这个发现回答小松鼠。',peanut(true)],
  ]],
]

function job(n:number):LessonScene{
  return a=>{
    const place=['学校','工厂','医院','传达室'][n],role=['老师','工人','医生','门卫'][n]
    const employee=a.actor(3.68,0,[gold,blue,cream,sky][n],1,role)
    a.move(employee,1,[2.19,0],.23)
    a.label(role,[2.19,1.88],1)
    a.label(place,[-1.9,1.88],0)
    if(n===0){
      a.box(-1.88,.38,-.27,4.78,2.25,.21,wood,0,'木框')
      a.box(-1.88,.38,-.12,4.51,2.03,.13,0x135d4a,0,'黑板')
      a.label('一　二　三',[-1.88,.42,.11],1,.6)
      a.move(a.book(-1.96,-1.16,0,red,2,'课本'),2,[1.34,-.41,.5])
      a.rod([1.71,-.28,.13],[-.27,.45,.08],.044,cream,2,'教鞭')
    }else if(n===1){
      a.box(-1.41,-.63,0,5.38,.68,.79,navy,0,'传送带')
      for(const i of range(8)){
        const x=-3.64+i*.63
        a.ring(x,-.63,.47,.25,sky,0,'滚轮')
        const axle=a.box(x,-.63,.47,.47,.064,.09,gold,0,'转动')
        a.actions.push((s,t)=>axle.rotation.z=-(s+t)*2*pi)
      }
      for(const i of range(3)){
        const part=a.drum(-3.61,.04,0,.31,.67,i===2?gold:cream,0,'零件')
        a.actions.push((s,t)=>part.position.x=-3.61+i*1.2+(s+t)*.66)
      }
      a.move(a.ring(1.56,1.15,.56,.51,gold,2,'检查'),2,[.75,.05,.56])
    }else if(n===2){
      a.box(-2.04,-.8,0,3.89,.17,1.4,sky,0,'诊桌')
      const scope=a.group(-1.8,.3,.77,0,'听诊器')
      for(const d of [-1,1])scope.add(a.rod([0,0,0],[d*.51,.78,0],.054,blue),a.ball(d*.51,.78,0,.12,cream))
      scope.add(a.rod([0,0,0],[.35,-.64,0],.051,navy),a.ball(.35,-.64,0,.181,sky))
      a.actor(.32,-.19,red,1,'来看病的小朋友',.73)
      a.move(scope,1,[.13,.49,.76])
      a.path([[-3.81,.21],[-3.15,.21],[-2.81,.96],[-2.49,-.22],[-2.26,.21],[-1.39,.21]],red,2,.067,'心跳')
    }else{
      a.box(-2.69,-.08,0,2.64,2.83,1.32,cream,0,'传达室')
      a.box(-2.69,.4,.71,1.94,1.31,.09,blue,0,'窗口')
      a.box(-2.69,1.39,0,3.06,.22,1.6,red,0,'屋顶')
      for(const i of range(8))a.drum(-1+i*.32,-.45,0,.045,2.13,sky,0,'校门')
      a.box(.12,.37,0,2.52,.09,.18,sky,0,'校门')
      a.move(a.actor(-4,-.35,gold,1,'来访者',.75),1,[-1.8,-.37,1.08])
      a.move(a.book(2.09,-.31,.73,green,2,'登记簿'),2,[-.26,-.81,1.23],.43)
    }
    a.captions([place,role,'说一句话'])
  }
}
function speech(n:number):LessonScene{
  const words=[['你们','家里','n','l'],['男生','蓝色','n','l'],['上山','三年','sh','s'],['写字','报纸','z','zh']][n]
  return a=>{
    for(const i of [0,1]){
      const x=i?2.21:-2.21
      a.label(words[i],[x,1.95],i)
      a.label(words[2+i],[x,-1.39],2,.67,'#ffe189')
      if(n<2){
        a.path([[x-1.09,.97],[x-1.09,.21],[x-.64,-.64],[x+.64,-.64],[x+1.09,.21],[x+1.09,.97]],cream,i,.08,'口腔正面示意')
        a.box(x,.81,0,1.61,.47,.21,cream,i,'上门牙')
        const tongue=a.ball(x,-.42,.16,.57,red,i,'舌尖抵住上齿龈')
        a.move(tongue,i,[x,.11,.16])
        for(const d of [-1,1])for(const j of range(5)){
          const flow=a.ball(x+d*(i?.82:.29),0,.38,.083,sky,i,i?'舌头两侧出气':'鼻腔出气')
          a.animate(i,t=>{
            const q=(t+j*.2)%1
            flow.position.y=i?-.54+.85*q:1.35-.27*q
            flow.position.z=.29+.84*q
          })
        }
        if(!i)for(const d of [-1,1])a.ball(x+d*.29,1.37,0,.17,navy,0,'鼻孔')
      }else{
        const curl=words[2+i].length===2
        a.path([[x-1.22,.53],[x-.98,.97],[x-.59,1.24],[x+.96,1.24]],cream,i,.072,'上腭')
        a.box(x-1.21,.31,0,.19,.69,.31,cream,i,'门牙')
        const tongue=a.group(x+.79,-.37,0,i,curl?'舌尖后翘':'舌尖在前')
        tongue.add(a.ball(-1.78,0,0,.18,red),a.rod([0,0,0],[-1.78,0,0],.18,red))
        a.animate(i,t=>tongue.rotation.z=-(curl?.87:.27)*t)
      }
    }
    a.captions()
  }
}
type Character=Parameters<typeof revealCharacter>[1]
export function pair(left:Character,f:number|number[],right:Character,g:number|number[],w1:string,w2:string):LessonScene{
  return a=>{
    revealCharacter(a,left,f,-2.21,0)
    revealCharacter(a,right,g,2.21,1)
    for(const i of [0,1]){
      const tag=a.label(i?w2:w1,[0,-1.68],2,.45)
      a.move(tag,2,[i?2.21:-2.21,-1.68])
    }
    if(right==='桥')for(const i of range(7))a.box((i-3)*.154,.14+.21*Math.sin(i*pi/6),.34,.139,.16,1.24,wood,1,'木桥')
    a.captions()
  }
}
function signs(a:Stage){
  a.drum(0,.06,0,.081,3.37,wood,0,'路牌')
  for(const i of [0,1]){
    const d=i?1:-1,y=1.57-i
    a.box(0,y,0,2.08,.82,.19,blue,i,'指路')
    a.label(i?'医院':'学校',[0,y,.18],i)
    const arrow=a.solid(new a.T.ConeGeometry(.52,.71,4),gold,[d*1.39,y,0],i,'看箭头方向')
    arrow.rotation.z=-d*pi/2
    a.size(a.building(d*3.29,-.42,i?green:red,i,i?'医院':'学校'),.86)
  }
  a.move(a.actor(0,-1.1,sky,2,'去学校',.61),2,[-2.86,-1.1,.41],.21)
  a.captions()
}
function hills(a:Stage){
  for(const i of range(3))a.solid(new a.T.ConeGeometry(1.72,i===1?3.21:1.99,8),i===1?green:0x349e81,[-2.53+i*2.44,i===1?.08:-.63,-1],0,'小山')
  const cloud=a.group(-3.15,1.82,0,0,'云')
  for(const i of [-1,0,1])cloud.add(a.ball(i*.48,0,0,i?.31:.47,cream))
  a.move(cloud,0,[-1.5,1.82])
  for(const i of [0,1]){
    const b=a.size(bird(a,-3.04+i*1.34,.15,blue),.62)
    b.userData.phase=1
    a.move(b,1,[.57+i*1.39,.54+i*.61,.67],.56)
  }
  a.label('云',[-1.48,1.9,.6],2,.48,'#18334b')
  a.label('小鸟',[1.77,.15,.61],2,.52)
  a.captions()
}
function moon(mirror:boolean):LessonScene{
  return a=>{
    a.move(a.ball(-2.16,.09,0,1.22,cream,0,'月亮'),0,[-2.16,.61])
    const plate=a.group(2.05,-.52,0,1,mirror?'圆镜':'白玉盘')
    const disc=a.drum(0,0,0,1.18,.12,mirror?sky:cream)
    disc.rotation.x=pi/2
    plate.add(disc,a.ring(0,0,.11,1.14,mirror?gold:cream),a.ring(0,0,.09,.89,mirror?gold:sky))
    if(mirror){
      plate.add(a.drum(0,-1.58,0,.12,1.01,gold))
      for(const i of range(7))a.ball(.34+i*.59,-1.45,-.34,i%2?.31:.51,cream,1,'云端')
    }
    a.animate(1,t=>{plate.rotation.x=1.35*(1-t);plate.position.y=-.52+1.13*t})
    a.animate(2,t=>plate.position.x=2.05-1.01*t)
    a.captions()
  }
}
function peanut(cutaway:boolean):LessonScene{
  return a=>{
    a.box(0,-1.06,cutaway?-.63:.55,7.56,1.63,.41,wood,0,'土层')
    for(const d of [-1,1]){
      a.rod([0,-.39,0],[1.71*d,1.49,0],.066,green,0,'花生植株')
      for(const j of range(3)){
        const leaf=a.ball(d*(1.11+j*.49),1.57-.31*Math.abs(j-1),0,.38,green,0,'叶子')
        a.animate(0,t=>{leaf.scale.set(1.5*t,.76*t,t);leaf.rotation.z=d*(1-j)*.71})
      }
      const flower=a.group(.86*d,.61,.21,0,'黄花')
      for(const i of range(5))flower.add(a.ball(.21*Math.cos(i*2*pi/5),.21*Math.sin(i*2*pi/5),0,.16,gold))
      a.animate(1,t=>{flower.scale.setScalar(1-t);flower.rotation.z=t*2})
      if(cutaway){
        const peg=a.drum(.86*d,.61,0,.046,1.59,green,1,'果针')
        a.animate(1,t=>{peg.position.y=.61-.795*t;peg.scale.y=t})
        for(const i of [0,1]){
          const pod=a.ball(d*(.94+i*.47),-1.16,.14,.34,0xf6c675,2,'花生荚果')
          a.animate(2,t=>pod.scale.set(1.21*t,t,t))
        }
      }else{
        const lens=a.ring(-3*d,.63,.61,.63,sky,2,'只看了地面以上')
        a.move(lens,2,[d*.86,.61,.61])
      }
    }
    a.captions()
  }
}
