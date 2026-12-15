import type { Entry } from './books.ts'
import { writeNumber } from './numberWriting.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, colors, range, pi } from './stage.ts'

type Unit=[string,Entry[]]
const gridX=(i:number,n:number,spacing:number)=>(i-(n-1)/2)*spacing

const digits=(numbers:number[]):LessonScene=>a=>{
  numbers.forEach((digit,i)=>writeNumber(a,digit,numbers[0]===9?[-3.13,.34,2.6][i]:gridX(i,numbers.length,2.94),i))
  a.captions()
}
const partition=(n:number):LessonScene=>a=>{
  const spacing=7.5/n
  const split=(s:number,t:number)=>s===0?0:Math.floor((n-2)*(s-1+t)/2)
  for(const i of range(n)){
    const p=a.ball(gridX(i,n,spacing),.51,0,.34,i%2?gold:sky,0,'第 '+(i+1)+' 颗')
    a.actions.push((s,t)=>{
      const k=1+split(s,t)
      p.position.y=(i<k?.73:-.73)*(s===0?t:1)
    })
  }
  const bars=range(n-1).map(i=>a.label((i+1)+' 和 '+(n-1-i),[0,1.87],0,.66))
  a.actions.push((s,t)=>bars.forEach((o,i)=>o.visible=i===split(s,t)))
  a.captions()
}
const factFamily=(m:number,n:number):LessonScene=>a=>{
  const all=m+n
  for(const i of range(all)){
    const item=a.fruit(gridX(i,all,.88),.85,0,i<m?red:green)
    a.animate(1,t=>item.position.x=gridX(i,all,.88)+(i<m?-.37:.37)*t)
    a.animate(2,t=>item.position.y=.85+(i>=m?.84*t:0))
  }
  const equations=[m+' + '+n+' = '+all,n+' + '+m+' = '+all,all+' − '+n+' = '+m,all+' − '+m+' = '+n]
  equations.forEach((v,i)=>a.label(v,[i%2?1.95:-1.95,-.36-Math.floor(i/2)*.91],i<2?1:2,.62))
  a.captions()
}
const order=(n:number):LessonScene=>a=>{
  for(const i of range(n)){
    const x=gridX(i,n,.94)
    a.actor(x,.16,i===2?red:sky,0,'左起第 '+(i+1)+' 名',.68)
    a.label(String(i+1),[x,-1.03],1,.47)
    a.label(String(n-i),[x,1.46],2,.47,'#ffda70')
  }
  a.move(a.ring(gridX(0,n,.94),.18,.55,.64,gold,1,'同一位同学'),1,[gridX(2,n,.94),.18])
  a.captions()
}
const missing=(total:number,known:number):LessonScene=>a=>{
  const m=total-known
  for(const i of range(total)){
    const x=gridX(i%7,7,.86)
    a.fruit(x,i<7?.69:-.63,0,i<known?red:green)
  }
  const lid=a.box(0,-.64,1.12,6.48,1.22,.31,blue,0,'盖住的部分')
  a.animate(2,t=>{lid.position.x=3.24*t;lid.scale.x=1-t})
  a.label('一共 '+total+' 个',[0,1.91],0)
  const question=a.label('?', [0,-.61,1.5],1,.82)
  a.actions.push((s,t)=>question.visible=s===1||s===2&&t<.12)
  a.label(total+' − '+known+' = '+m,[0,-1.94,1.48],2)
  a.captions()
}
const packing=(width:number,depth:number,height:number):LessonScene=>a=>{
  for(const i of range(width*depth*height)){
    const x=gridX(i%width,width,1.04)
    const z=gridX(Math.floor(i/width)%depth,depth,1.04)
    const y=Math.floor(i/width/depth)
    const cube=a.box(x,.42+y*1.06,z,1,1,1,colors[y],y,'每层 '+width*depth+' 块')
    a.animate(y,t=>cube.position.y=y*1.03-.63+(1-t)*1.19)
  }
  a.label(range(height).map(()=>width*depth).join(' + ')+' = '+width*depth*height,[0,1.95],2,.56)
  a.captions()
}
const swap=(left:number,right:number):LessonScene=>a=>{
  for(const i of range(left+right)){
    const x=i<left?gridX(i,left,.84):gridX(i-left,right,.84)
    const d=i<left?1:-1
    const o=a.ball(x,d*.81,0,.32,i<left?sky:gold,0,'一组珠子')
    a.animate(1,t=>o.position.set(x,d*.81*Math.cos(pi*t),d*.64*Math.sin(pi*t)))
    const k=i-left
    const slot=k<0?right+i:k
    a.animate(2,t=>{
      o.position.x+=(gridX(slot%10,10,.81)-x)*t
      o.position.y+=((slot<10?.81:-.81)+d*.81)*t
    })
  }
  a.label(left+' + '+right+' = '+right+' + '+left+' = '+(left+right),[0,1.89],2,.59)
  a.captions()
}
const signs=(m:number,n:number):LessonScene=>a=>{
  for(const [i,v] of [m,n].entries()){
    const x=i?2.45:-2.45
    for(const j of range(v))a.fruit(x+gridX(j%3,3,.89),.69-Math.floor(j/3)*1.09,i)
    a.label(String(v),[x,-1.51],i,.63)
  }
  if(m===n){
    for(const d of [-1,1])a.path([[-.53,d*.19],[.53,d*.19]],cream,2,.083)
  }else{
    const side=m>n?-1:1
    a.path([[side*.41,.61],[-side*.41,0],[side*.41,-.61]],cream,2,.08,'开口朝向较大的数')
  }
  a.captions()
}

export const upper:Unit[]=[
  ['数学游戏',[
    ['校园里的数与形','寻找 找一找教室窗户上的长方形。','分类 窗户和屋顶形状不同，分开数。','计数 两间小屋各有两扇窗，一共有四扇。',a=>{
      for(const x of [-2,2]){
        a.building(x,0,red,0,'教室')
        a.path([[x-1.27,.84,1],[x,1.84,1],[x+1.27,.84,1],[x-1.27,.84,1]],gold,1)
        for(const d of [-1,1])a.ring(x+d*.65,.14,1,.46,green,2,'窗户')
      }
      a.captions()
    }],
    ['跳圈与按顺序数数','起点 从第一个圈的左边出发。','跳圈 每跳进一个圈，就报一个数。','检查 数到四时刚好跳完，不漏数也不重复。',a=>{
      for(const i of range(4)){
        const x=-2.52+i*1.79
        a.ring(x,-.99,.12,.73,colors[i],0,'第 '+(i+1)+' 圈').rotation.x=1.19
        a.label(String(i+1),[x,-1.62],2)
      }
      const p=a.actor(-4.31,-.16,gold,0,'跳圈',.72)
      a.animate(1,t=>p.position.set(-4.31+t*7.16,-.16+1.04*Math.abs(Math.sin(t*pi*4)),0))
      a.captions()
    }],
    ['从自己出发辨左右','面向 让小朋友和你朝同一方向看。','左手 左手拿的是红球。','右手 右手拿的是蓝球，试着跟他一起举手。',a=>{
      a.actor(0,0,green,0,'背对观察者',1.54).rotation.y=pi
      for(const d of [-1,1]){
        const s=d<0?1:2
        a.move(a.ball(d*.77,-.48,-.26,.34,d<0?red:sky,s,d<0?'左手':'右手'),s,[d*1.04,.08])
        a.label(d<0?'左':'右',[d*2.14,.17],s,.86)
      }
      a.captions()
    }],
    ['用前后和上下描述位置','参照 小车朝右开，把黄车当作参照。','前后 红车在它前面，蓝车在它后面。','上下 再看立交桥，桥上和桥下都有车。',a=>{
      a.cart(0,-1,gold,0,'参照车')
      for(const d of [-1,1])a.move(a.cart(d*3.79,-1,d>0?red:sky,1,d>0?'前面':'后面'),1,[d*2.69,-1])
      a.box(0,.27,0,7.64,.19,1.42,cream,2,'桥面')
      a.move(a.cart(-2.7,.97,green,2,'上方'),2,[1.85,.97])
      a.captions()
    }],
    ['课前准备与整理','书本 书放在桌面中间。','文具 铅笔摆在书的右边。','发言 听完问题，先举手再回答。',a=>{
      a.box(0,-.76,0,5.47,.23,1.91,wood,0,'课桌')
      a.move(a.book(-2.05,.82,.49,red,0,'课本'),0,[0,-.45,.47])
      a.move(a.drum(0,.36,0,.076,1.42,gold,1,'铅笔'),1,[1.73,-.55,.43]).rotation.z=pi/2
      const pupil=a.person(-.37,.57,-.72,sky,0,'学生')
      for(const d of [-1,1]){
        const arm=a.group(d*.26,.12,0,0,'手臂')
        arm.add(a.rod([0,0,0],[d*.3,-.53,.16],.096,sky),a.ball(d*.3,-.53,.16,.115,cream))
        pupil.add(arm)
        if(d===1)a.animate(2,t=>arm.rotation.z=t*2.23)
      }
      a.captions()
    }],
  ]],
  ['第一单元',[
    ['数字一二三的写法','一 斜着向左下方写一。','二 从上方起笔，弯下来，最后向右。','三 两个弯一笔写完，注意中间收窄。',digits([1,2,3])],
    ['数字四五和零的写法','四 先写折线，再写竖。','五 先写竖和下面的弯，再补上横。','零 绕一圈，起点和终点相接。',digits([4,5,0])],
    ['认识大于号','左边 左边有五个苹果。','右边 右边只有三个。','大于 五比三大，大于号的开口向左。',signs(5,3)],
    ['相同数量用等号','左边 左边有四个。','右边 右边也有四个。','相等 两边同样多，读作四等于四。',signs(4,4)],
    ['有顺序地拆分四','第一种 四颗分成一和三。','第二种 移过去一颗，得到二和二。','第三种 再移一颗，得到三和一。',partition(4)],
    ['从总数里去掉一部分','原有 枝头挂着五个苹果。','摘下 摘下两个放到篮子里。','剩下 看树上还剩三个，五减二得三。',a=>{
      a.tree(-1.24,-1.59,0,1.33)
      a.drum(2.45,-1.14,0,1,.64,wood,0,'篮子')
      for(const i of range(5)){
        const apple=a.size(a.fruit(-1.97+i%3*.77,1.28-.76*Math.floor(i/3)),.66)
        if(i>=3)a.move(apple,1,[2.13+(i-3)*.7,-.66],.85)
      }
      a.label('5 − 2 = 3',[2.42,.91],2)
      a.captions()
    }],
    ['加零和减零','已有 桌上有三本书。','加零 没有添新书，三加零还是三。','减零 一本也没拿走，三减零也等于三。',a=>{
      for(const i of range(3))a.book(-2.22,i*.38-.61,0,colors[i],0,'课本')
      a.label('3 + 0 = 3',[1.51,.72],1,.71)
      a.label('3 − 0 = 3',[1.51,-.72],2,.71)
      a.move(a.ring(-2.22,0,.71,1.29,cream,1,'数量不变'),1,[-2.22,-.21])
      a.captions()
    }],
  ]],
  ['第二单元',[
    ['六七八的书写','六 先向左下弯，再绕出下半圈。','七 先写横，再向左下斜着写。','八 上下两个圈连在一起，中间交叉。',digits([6,7,8])],
    ['九和十的书写','九 先绕小圈，再往下弯。','十位 写十要用两个数字，先写左边的一。','个位 再在右边写零，表示十。',digits([9,1,0])],
    ['改变数的方向与名次','一排 八位同学排成一排。','左起 红衣同学从左数是第三位。','右起 换个方向数，他从右数是第六位。',order(8)],
    ['有序拆分七','起点 七可以分成一和六。','移动 上面每多一颗，下面就少一颗。','终点 依次分到六和一，共有六种排法。',partition(7)],
    ['六的加减关系','观察 两个红苹果，四个绿苹果。','合起来 二加四和四加二都等于六。','分开来 六减四得二，六减二得四。',factFamily(2,4)],
    ['七的一图四式','两部分 三个红苹果和四个绿苹果。','加法 三加四与四加三，都得到七。','减法 七减四得三，七减三得四。',factFamily(3,4)],
    ['八的加减关系','分组 五个红苹果，三个绿苹果。','合并 交换两组的顺序，合起来都是八个。','去掉 从八里面去掉三还剩五，去掉五还剩三。',factFamily(5,3)],
    ['九的一图四式','观察 六个红苹果和三个绿苹果。','相加 六加三和三加六都等于九。','相减 九减三得六，九减六得三。',factFamily(6,3)],
    ['十的加法与减法','分组 一边六个，另一边四个。','合并 六和四刚好凑成十。','逆推 从十拿走四剩六，拿走六剩四。',factFamily(6,4)],
  ]],
  ['第三单元',[
    ['怎样把积木搭稳','观察 比一比平面和弯曲的面。','摆放 把长方体放在下面，平面朝上。','叠高 把圆柱平放的底面贴紧积木，再放小正方体。',a=>{
      a.box(-1,-1.24,0,3.58,.67,1.81,blue,0,'长方体')
      a.move(a.drum(2.64,-.39,0,.75,1.26,gold,0,'圆柱'),1,[-1,-.27],.61)
      a.move(a.box(2.73,.94,0,.98,.98,.98,green,2,'正方体'),2,[-1,.85],.71)
      a.captions()
    }],
    ['数被遮住的小正方体','底层 一层两排，每排三块，共六块。','上层 再叠一层，转动模型找被遮住的积木。','总数 两层都是六块，合起来十二块。',packing(3,2,2)],
    ['立体图形的排列规律','一组 看清一组的顺序，正方体、球、圆柱。','重复 第二组照这个顺序摆。','续接 下一组开头应该是正方体。',a=>{
      for(const i of range(7)){
        const x=i*1.21-3.63,s=Math.floor(i/3)
        if(i%3===0)a.box(x,0,0,.94,.94,.94,sky,s,'正方体')
        if(i%3===1)a.ball(x,0,0,.52,red,s,'球')
        if(i%3===2)a.drum(x,0,0,.45,1.23,gold,s,'圆柱')
      }
      a.move(a.ring(0,0,.74,.82,green,2,'下一项'),2,[3.63,0])
      a.captions()
    }],
  ]],
  ['第四单元',[
    ['十根小棒捆成一捆','一根根 十根小棒，每根代表一个一。','捆起来 把十根捆在一起，合成一个十。','记数 十位写一，个位写零。',a=>{
      for(const i of range(10))a.move(a.drum(gridX(i,10,.81),0,0,.12,2.52,gold,0,'一根小棒'),1,[-1.44+.26*(i%5),0,.26*Math.floor(i/5)])
      a.box(-.92,0,.16,1.37,.29,.62,red,1,'一捆十根')
      a.label('十位   个位',[1.83,.71],2)
      a.label('1     0',[1.83,-.18],2,.78)
      a.captions()
    }],
    ['加法算式各部分的名称','加数 第一组有十颗珠子，十是一个加数。','加数 第二组有四颗，四也是加数。','和 合起来是十四，十四叫作和。',names(false)],
    ['减法算式各部分的名称','被减数 原来共有十四颗，十四是被减数。','减数 拿走四颗，四是减数。','差 剩下十颗，十是差。',names(true)],
    ['两个位置之间有几个','定位 从左数，找到第二位和第八位。','之间 两个端点都不算，只看中间的人。','点数 第三位到第七位，一共有五个人。',a=>{
      for(const i of range(9)){
        const x=i*.98-3.92
        a.actor(x,0,i===1||i===7?red:sky,0,'第 '+(i+1)+' 位',.69)
        a.label(String(i+1),[x,-1.21],0,.45)
        if(i>=2&&i<=6)a.move(a.ball(x,.72,.57,.13,gold,1,'中间的人'),1,[x,1.21])
      }
      a.label('8 − 2 − 1 = 5',[0,1.91],2)
      a.captions()
    }],
  ]],
  ['第五单元',[
    ['交换加数凑十','五加八 从五往后数八个，不太方便。','交换 把八放在前面，结果不变。','凑十 八加二是十，再加三就是十三。',swap(5,8)],
    ['三加几的进位','三加九 先摆三颗和九颗。','交换 把九放前面，只差一颗就到十。','结果 十加二等于十二。',swap(3,9)],
    ['二加几的进位','二加九 合起来超过十。','交换 先看九，还差一颗到十。','结果 把二分成一和一，十加一得十一。',swap(2,9)],
    ['从不同角度求总数','颜色 六个红球，五个蓝球。','位置 再看位置，上排七个，下排四个。','合计 六加五、七加四，结果都是十一。',a=>{
      for(const i of range(11)){
        const b=a.ball(gridX(i%6,6,1),i<6?.73:-.73,0,.37,i<6?red:sky,0,'球')
        a.move(b,1,[gridX(i%7,i<7?7:4,1),i<7?.73:-.73])
      }
      a.label('6 + 5 = 7 + 4 = 11',[0,1.81],2)
      a.captions()
    }],
    ['求原来有多少','还剩 盘里还剩七个苹果。','吃掉 已经吃掉五个，把这五个也画出来。','还原 把两部分合起来，原来有十二个。',a=>{
      for(const i of range(7))a.fruit(gridX(i,7,1),.64)
      for(const i of range(5))a.move(a.fruit(gridX(i,5,1.55),-1.24,1,green),2,[gridX(i,5,1),-.41])
      a.label('7 + 5 = 12',[0,1.83],2)
      a.captions()
    }],
  ]],
  ['复习与关联',[
    ['看部分求另一部分','整体 一共十二个苹果，挡住了一些。','已知 现在能看见七个。','未知 用十二减七，挡住的有五个。',missing(12,7)],
    ['从数表找相邻规律','横看 第一行从一排到十。','竖看 同一列下面的数比上面大十。','推断 八的下方是十八，十八的右边是十九。',a=>{
      for(const i of range(20)){
        const x=gridX(i%10,10,.86),y=i<10?.71:-.71
        a.ball(x,y,0,.37,i===7||i===17?red:blue,i<10?0:1,'第 '+(i+1)+' 个数')
        a.label(String(i+1),[x,y,.43],i<10?0:1,.46)
      }
      a.move(a.ring(2.15,.71,.51,.46,gold,1,'同列'),1,[2.15,-.71])
      a.ring(3.01,-.71,.51,.46,green,2,'后一格')
      a.captions()
    }],
    ['加法表中和不变的规律','一行 第一行摆九颗蓝珠和两颗黄珠。','换一颗 第二行蓝珠少一颗，黄珠多一颗。','不变 第三行摆七颗蓝珠和四颗黄珠，三行都是十一颗。',a=>{
      for(const i of range(3))for(const j of range(11))a.ball(gridX(j,11,.7),1.34-i*1.28,0,.28,j<9-i?sky:gold,i,'第 '+(i+1)+' 行')
      a.captions()
    }],
  ]],
]

function names(subtract:boolean):LessonScene{
  return a=>{
    for(const i of range(14)){
      const last=i>=10
      const o=a.ball(gridX(i%10,10,.79),last?-.46:.61,0,.32,last?gold:sky,last&&!subtract?1:0,'一颗珠子')
      if(last&&subtract)a.move(o,1,[i-8,-1.18],.17)
    }
    a.label(subtract?'14 − 4 = 10':'10 + 4 = 14',[0,1.76],2,.75)
    a.captions()
  }
}
function ruler(first:number,m:number,n:number):LessonScene{
  return a=>{
    a.box(0,-.43,0,8.9,1,.24,wood,0,'数尺')
    for(const i of range(11)){
      const x=(i-5)*.8
      a.path([[x,.06,.16],[x,-.18,.16]],cream)
      a.label(String(first+i),[x,-.53,.24],0,.45)
    }
    const x=(m-first-5)*.8
    a.ball(x,.42,0,.29,sky,0,'较小的数')
    a.move(a.ball(x,.42,0,.29,gold,1,'较大的数'),1,[x+(n-m)*.8,.42],.71)
    a.label(m+' < '+n,[0,1.71],2,.72)
    a.captions()
  }
}
function story(add:boolean):LessonScene{
  return a=>{
    const total=add?7:9
    for(const i of range(total)){
      const left=i<4
      const x=gridX(i,total,.94)
      const apple=a.fruit(add&&!left?x+.75:x,.51,add&&!left?1:0,left?red:green)
      if(!left)a.move(apple,1,add?[x,.51]:[x,1.62],.32)
    }
    const start=gridX(0,total,.94)-.44,end=add?-start:start+3.72
    a.path([[start,-.03],[start,-.51],[end,-.51],[end,-.03]],gold,1,.045,'待求的数量')
    a.label(add?'4 + 3 = 7':'9 − 5 = 4',[0,-1.39],2,.72)
    a.captions()
  }
}
upper.push(
  ['第二单元',[
    ['在数尺上比较六和九','找六 沿着数尺找到六。','找九 再向右走三格就到了九。','比较 六在九的左边，六小于九。',ruler(0,6,9)],
    ['六的分与合','先分 六颗里拿出一颗，还剩五颗。','一半 试试两边各放三颗。','交换 最后只留一颗在下面，五和一还是六。',partition(6)],
    ['九的分与合','分组 九先分成一和八。','有序 每移一颗，看看两组的数怎样变化。','合并 八和一合起来还是九。',partition(9)],
    ['看括线求一共','已知 有四个红苹果。','补充 又放进三个绿苹果，括线表示两部分合起来。','列式 求一共用加法，四加三等于七。',story(true)],
    ['看图求还剩几个','总数 一排共有九个苹果。','移走 拿走五个绿苹果，还剩几个红苹果？','列式 九减五等于四，还剩四个。',story(false)],
    ['先加后减的混合运算','开始 先摆四颗珠子。','先加 加进五颗，现在有九颗。','再减 移走两颗，九减二等于七。',a=>{
      for(const i of range(9)){
        const x=gridX(i,9,.9)
        const o=a.ball(x,.43,0,.35,i<4?sky:gold,i<4?0:1,'第 '+(i+1)+' 颗')
        if(i>6)a.move(o,2,[x,1.78])
      }
      a.label('4 + 5 = 9',[0,-.6],1)
      a.label('9 − 2 = 7',[0,-1.48],2)
      a.captions()
    }],
  ]],
  ['第三单元',[
    ['正方体拼成长方体','形状 四块同样大的正方体。','拼接 让相邻的两个面完全贴在一起。','观察 从上方看长方体，数数它有几块。',a=>{
      const group=a.group(0,0,0,0,'长方体')
      for(const i of range(4)){
        const cube=a.box(gridX(i,4,2.13),0,0,1.38,1.38,1.38,colors[i],0,'第 '+(i+1)+' 块')
        group.add(cube)
        a.move(cube,1,[gridX(i,4,1.38),0])
      }
      a.animate(2,t=>{group.rotation.x=.79*t;group.rotation.y=.32*t})
      a.captions()
    }],
  ]],
  ['第四单元',[
    ['在计数器上读写十五','十位 十位上一颗珠子表示一个十。','个位 个位上五颗珠子表示五个一。','读写 十位写一，个位写五，读作十五。',a=>{
      a.box(-1.65,-1.19,0,4.33,.29,.91,wood,0,'计数器')
      for(const s of range(2)){
        const x=-2.61+1.91*s
        a.drum(x,.39,0,.064,3.01,cream,0,'计数杆')
        a.label(s?'个位':'十位',[x,-1.72],0,.54)
        for(const i of range(s?5:1))a.move(a.drum(x,1.61,0,.61,.35,s?gold:sky,s,s?'一个一':'一个十'),s,[x,-.81+i*.42])
      }
      a.label('15',[2.09,.37],2,1.26)
      a.label('十五',[2.09,-.84],2,.68)
      a.captions()
    }],
    ['比较十二和十七','定位 找到十二，十二里面有一个十和两个一。','移动 向右走五格，走到十七。','比较 它们的十位相同，个位二比七小，所以十二小于十七。',ruler(10,12,17)],
  ]],
)
