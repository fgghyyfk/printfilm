import type {Entry} from './books.ts'
import {type Stage,result} from './mathLab.ts'
import {frame} from './hundredLab.ts'
import {navy,gold,green,sky,cream,red,wood,blue,violet,range,pi} from './stage.ts'

function tens(kind:string,total:number,unit:string,tip:string):Entry{
  const n=Math.floor(total/10),ones=total%10
  return ['把'+kind+'按十整理 · '+total+unit,'数整组 '+tip,'分开看 每组十'+unit+'，能分成'+n+'组，单独留下'+ones+unit+'。','读数 '+n+'个十和'+ones+'个一合起来就是'+total+'。',a=>{
    const dx=Math.min(1.27,8.26/n)
    for(const i of range(total)){
      const j=Math.floor(i/10),b=i%10,full=j<n,x=(j-n/2)*dx,y=1.931-b*.377
      const item=a.group(x+(i%3-1)*.134,y,0,0,'第'+(i+1)+unit+kind)
      const c=full?sky:gold
      switch(kind){
        case '彩笔':
          item.add(a.rod([-.34,0,0],[.25,0,0],.089,[red,green,violet,sky,gold][i%5]),a.rod([.25,0,0],[.39,0,0],.072,cream))
          break
        case '巧克力':
          for(const d of [-1,1])item.add(a.box(.146*d,0,0,.274,.266,.14,wood),a.box(.146*d,0,.087,.201,.183,.049,0x8c4732))
          break
        case '电池':
          item.add(a.rod([-.37,0,0],[.33,0,0],.13,c),a.rod([.33,0,0],[.42,0,0],.067,cream),a.rod([.15,0,0],[.26,0,0],.134,red))
          break
        case '纸卷':
          item.add(a.drum(0,0,0,.193,.267,cream),a.drum(0,.134,0,.073,.022,navy))
          item.rotation.x=.531
          break
        case '瓷碗':
          item.add(a.solid(new a.T.CylinderGeometry(.301,.124,.243,24),cream,[0,0,0],0),a.ring(0,.115,0,.288,blue,0,'碗沿',.021))
          item.children[1].rotation.x=pi/2
          item.rotation.x=.289
          break
        case '小棒':
          item.add(a.rod([-.378,0,0],[.378,0,0],.069,green))
          break
        default:item.add(a.box(0,0,0,.349,.349,.349,c))
      }
      item.rotation.z=(i%5-2)*.157
      const s=full?1:2
      a.animate(s,t=>item.rotation.z=(i%5-2)*.157*(1-t))
      a.move(item,s,[x,y,.093],.111)
      if(!b){
        a.box(x,full?.22:1.93-(ones-1)*.1885,-.36,dx*.931,.377*(full?10:ones),.14,full?navy:0x815637,s,full?'满十':'零散')
        a.label(String(full?10:ones),[x,2.419,.18],s,.331)
      }
    }
    result(a,n*10+' + '+ones+' = '+total+' '+unit)
  }]
}
function clips(a:Stage){
  for(const d of [-1,1])for(const i of range(45)){
    const x=d*2.22+(Math.floor(i/10)-2)*.791,y=2.103-i%10*.399
    const g=a.group(x,y,0,0,(d<0?'金色':'蓝色')+'第'+(i+1)+'枚')
    for(const sign of [-1,1]){
      g.add(a.rod([-.169,sign*.098,0],[.169,sign*.098,0],.026,d<0?gold:sky))
      const arc=a.solid(new a.T.TorusGeometry(.098,.026,6,12,pi),d<0?gold:sky,[sign*.169,0,0],0)
      arc.rotation.z=-sign*pi/2
      g.add(arc)
    }
    g.add(a.rod([-.138,0,0],[.197,0,0],.021,d<0?gold:sky))
    if(d<0)a.animate(1,t=>{g.rotation.z=.7*Math.cos(i*2)*(1-t);g.position.x=x+.12*Math.sin(i*9)*(1-t)})
    if(i%10===0){
      const rod=a.box(x-.386,.31,-.19,.041,3.954,.1,green,2,'按列数')
      a.animate(2,t=>rod.scale.y=t)
    }
  }
  result(a,'两边都是 4 个十和 5 个一')
}
function eggs(a:Stage){
  for(const j of range(3)){
    const x=(j-1)*2.93
    a.box(x,1.16,-.272,2.77,1.44,.21,wood,0,'每托能放十个')
    for(const i of range(10)){
      const u=x+(i%5-2)*.521,v=i<5?1.51:.86
      a.ring(u,v,-.071,.234,cream,0,'蛋位',.018)
      if(j===2&&i>=7)continue
      a.ball(u,v,0,.213,gold,0,'已装入').userData.scale.y=1.22
    }
  }
  for(const i of range(6)){
    const egg=a.ball((i-2.5)*.591,-.861,.16,.218,cream,0,'原来散放的')
    egg.userData.scale.y=1.23
    if(i<3)a.move(egg,1,[2.93+i*.521,.86,0],.524)
    else a.move(egg,2,[(i-4)*.641,-.87,.24])
  }
  result(a,'20 + 7 + 6 = 30 + 3 = 33')
}
function tokens(a:Stage,buttons:boolean,focus:number){
  const values=buttons?[27,33,40]:[26,24,25,25]
  const indices=[0,0,0,0]
  for(const i of range(100)){
    const row=Math.floor(i/10),col=i%10
    const type=buttons?i<27?0:i<60?1:2:row<5?(Math.floor(col/2)+row)%2:2+(Math.floor(col/5)+row-5)%2
    const c=(buttons?[cream,green,0x233646]:[red,gold,green,sky])[type]
    const n=indices[type]++
    const disk=a.drum((col-4.5)*.464,2.437-row*.448,0,.208,.128,c,0,'第'+(n+1)+(buttons?'粒纽扣':'个圆'))
    disk.rotation.x=pi/2
    const x=(type-(values.length-1)/2)*2.21+(n%5-2)*.397
    const y=2.05-Math.floor(n/5)*.448
    a.move(disk,1,[x,y,.03],.63)
    if(buttons&&type===2){
      const rim=a.ring(disk.position.x,disk.position.y,.074,.193,cream,0,'黑色纽扣',.013)
      a.move(rim,1,[x,y,.104],.63)
    }
    if(type===focus){
      a.animate(2,t=>disk.position.z=.03+.53*t)
      if(n%5===0)a.rod([x-.154,y-.22,.14],[x+.154+.397*(Math.min(5,values[type]-n)-1),y-.22,.14],.021,cream,2,'每排最多五个')
    }
    if(n===0)a.label(String(values[type]),[(type-(values.length-1)/2)*2.21,-1.615],2,.43)
  }
  result(a,buttons?'27 + 33 + 40 = 100':focus===0?'红色 26 个，黄色 24 个':'绿色 25 个，蓝色 25 个')
}
function reading(n:number,why:string):Entry{
  const tens=Math.floor(n/10),ones=n%10
  return ['计数器读写 · '+n,'看数位 十位上有'+tens+'颗，个位上有'+ones+'颗。','拆开看 '+why,'合起来 从高位写起，写成'+n+'。',a=>{
    frame(a,-2.38,.637,n,0,2)
    for(const i of range(tens)){
      const rod=a.group(.071+i*.452,1.071,0,1,'一条表示十')
      for(const j of range(10))rod.add(a.box(0,(j-4.5)*.261,0,.272,.246,.26,gold))
      a.animate(1,t=>rod.position.y=1.071+.72*(1-t))
    }
    for(const i of range(ones)){
      const b=a.box(.071+i*.453,-1.306,0,.272,.242,.26,sky,2,'一个一')
      a.move(b,2,[.071+i*.453,-.81,.092])
    }
    if(!ones)a.ring(.071,-.81,0,.215,cream,2,'一个也没有')
    result(a,tens*10+' + '+ones+' = '+n)
  }]
}
export const hundredPictures:Entry[]=[
  tens('小棒',46,'根','四十六根小棒，先把十根圈成一组。'),
  tens('彩笔',16,'支','一盒装十支，看看还有几支在盒外。'),
  tens('巧克力',24,'块','每袋十块，别把一袋当作一块。'),
  tens('小棒',37,'根','先数扎成捆的，每捆都是十根。'),
  ['按颜色数纽扣 · 跨过整排','估一估 一排十个，共十排，颜色可能在一排中间改变。','分开看 白色两排多七个，接下来绿色三十三个，最后黑色四十个。','检验 把同色的分成五个一排，白色有五个满排还多两个，共二十七个。',a=>tokens(a,true,0)],
  reading(62,'六个十是六十，两颗个位珠再添二。'),
  reading(55,'两边虽然都有五颗珠，左边表示五十，右边只表示五。'),
  reading(38,'十位上是三，表示三十，个位是八。'),
  reading(63,'读作六十三，六表示六个十，三表示三个一。'),
  reading(90,'九个十就是九十，个位没有珠也要写零占位。'),
  ['回形针 · 散着放和排成列','先猜一猜 金色和蓝色回形针哪边多？','排整齐 金色的也排成列，每满十个另起一列。','核查 两边各有四整列，另有五枚，一样多，各四十五枚。',clips],
  tens('电池',48,'节','每排能装十节，有一排还差两节才满。'),
  ['鸡蛋装托 · 不满一托怎么办','分开数 两托装满，每托十个，第三托有七个，外面还有六个。','补空位 从外面拿三个补进第三托，装满后是三十个。','算总数 还有三个在外面，三十加三，一共三十三个。',eggs],
  tens('方块',85,'个','先按列数一数，每列十块。'),
  ['百格彩圆 · 两个一组交错排','看上半部 第一排有六个红圆，第二排有四个。','按色整理 前四排两两合看，有二十个红圆，第五排还有六个。','检验 红圆二十六个，黄圆二十四个，合起来五十个。',a=>tokens(a,false,0)],
  ['百格彩圆 · 五个一组换方向','看下半部 每一排都能找到五个绿色的圆。','整理起来 五排各取五个绿圆，排成五行五列。','合起来 绿圆二十五个，蓝圆二十五个，上下两半共一百个圆。',a=>tokens(a,false,2)],
  tens('纸卷',25,'个','两包各装十个，包外还有几卷？'),
  tens('方块',47,'块','完整的四列有四十块，再看没满的一列。'),
  tens('小棒',65,'根','先数六捆，一捆十根。'),
  tens('瓷碗',43,'个','十个装满一盒，先数能装满几盒，最后数剩下的。'),
]
