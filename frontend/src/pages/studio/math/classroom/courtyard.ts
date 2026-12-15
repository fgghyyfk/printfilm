import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,green,red,cream,navy,wood,violet,range,pi} from './stage.ts'

export function animal(a:Stage,name:string,x:number,y:number,s:number,coat=sky){
  const g=a.group(x,y,0,s,name)
  const color=name==='小狗'?gold:name==='熊猫'||name==='小羊'?cream:name==='兔子'?coat:wood
  const panda=name==='熊猫',bunny=name==='兔子'
  const dark=panda?navy:color
  g.add(a.ball(0,-.172,0,.402,dark),a.ball(0,-.182,.16,.316,cream),a.ball(0,.281,0,.376,color),a.ball(0,.153,.342,.095,navy))
  for(const d of [-1,1]){
    g.add(a.ball(d*.194,-.527,.069,.149,dark))
    if(panda)g.add(a.ball(.168*d,.322,.278,.123,navy))
    g.add(a.ball(.16*d,.322,.367,.046,panda?cream:navy))
    const ear=a.ball(d*(bunny?.155:.326),bunny?.755:name==='小狗'?.196:.548,-.067,.149,name==='小狗'?wood:dark)
    if(bunny||name==='小狗')ear.scale.set(.853,1.763,1)
    g.add(ear)
  }
  if(name==='小羊')for(const j of range(4))g.add(a.ball((j-1.5)*.146,.57,.115,.137,cream))
  if(name==='松鼠'){
    const tail=a.ball(-.449,.018,-.178,.263,0xd56b39)
    tail.scale.set(1,1.838,1)
    tail.rotation.z=.422
    g.add(tail,a.ball(-.635,.332,0,.202,0xd56b39))
  }
  return g
}
export function bird(a:Stage,name:string,x:number,y:number,s:number){
  const g=a.group(x,y,0,s,name)
  const c=name==='白鹅'||name==='鸽子'?cream:name==='公鸡'?wood:name==='小鸟'?sky:gold
  const h=name==='白鹅'?.58:.298
  const body=a.ball(0,-.102,0,.359,c)
  body.scale.x=1.229
  g.add(body,a.ball(.291,h,0,.243,c),a.ball(.382,h+.054,.211,.046,navy),a.ball(.534,h-.04,0,.113,red))
  if(name==='白鹅')g.add(a.drum(.272,.228,0,.135,.69,c))
  if(name==='公鸡'){
    for(const j of range(3))g.add(a.ball(.174+.118*j,.545,.017,.087,red),a.ball(-.399-.08*j,.218-.116*j,-.077,.139,navy))
  }
  for(const d of [-1,1]){
    const wing=a.ball(-.098,-.036,.269*d,.235,c===gold?0xffac23:sky)
    wing.scale.set(1.283,.664,.481)
    g.add(wing,a.drum(.117*d,-.46,0,.039,.204,red),a.ball(.117*d,-.569,.012,.071,red))
  }
  return g
}
function piece(a:Stage,name:string,x:number,y:number){
  if(['小狗','小羊','熊猫'].includes(name))return animal(a,name,x,y,0)
  if(['白鹅','小鸭','小鸡','鸽子','公鸡'].includes(name))return bird(a,name,x,y,0)
  if(name==='书本'){
    const book=a.book(x,y,0,sky,0,name)
    book.rotation.x=1.176
    return book
  }
  const g=a.group(x,y,0,0,name)
  switch(name){
    case '房子':
      g.add(a.box(0,-.1,0,1.353,.884,1.024,cream),a.box(0,-.266,.533,.249,.552,.067,wood))
      for(const d of [-1,1]){
        const roof=a.box(d*.373,.545,0,.942,.131,1.198,red)
        roof.rotation.z=-d*.505
        g.add(roof,a.box(.432*d,.047,.54,.242,.238,.035,sky))
      }
      break
    case '椅子':
      g.add(a.box(0,.379,-.31,.792,.685,.127,wood),a.box(0,0,0,.829,.135,.814,gold))
      for(const d of [-1,1])for(const e of [-1,1])g.add(a.drum(.296*d,-.357,.29*e,.052,.72,wood))
      g.rotation.x=.282;g.rotation.y=-.402
      break
    case '萝卜':
    case '玉米':
    case '黄瓜':
    case '茄子':{
      const c=name==='黄瓜'?green:name==='茄子'?violet:name==='玉米'?gold:cream
      const body=a.ball(0,-.069,0,name==='黄瓜'?.161:.248,c)
      body.scale.y=name==='黄瓜'?3.449:1.951
      g.add(body)
      for(const d of [-1,0,1]){
        const leaf=a.ball(d*.139,.435,0,.115,green)
        leaf.scale.y=1.756;leaf.rotation.z=-.579*d
        g.add(leaf)
      }
      if(name==='玉米')for(const j of range(5)){
        const band=a.ring(0,.186-.137*j,0,.211,gold,0,'',.024)
        band.rotation.x=pi/2
        g.add(band)
      }
      g.rotation.z=name==='黄瓜'?.789:-.656
      break
    }
    case '向日葵':
      g.add(a.drum(0,-.224,0,.046,.827,green),a.ball(0,.269,.086,.224,wood))
      for(const i of range(9))g.add(a.ball(.317*Math.sin(i*2*pi/9),.269+.317*Math.cos(i*2*pi/9),0,.162,gold))
      break
    case '南瓜':
    case '青椒':
    case '番茄':{
      const c=name==='南瓜'?gold:name==='青椒'?green:red
      for(const d of range(6))g.add(a.ball(.268*Math.cos(d*pi/3),-.054,.265*Math.sin(d*pi/3),.326,c))
      g.add(a.drum(0,.364,0,.071,.299,green))
      if(name==='青椒')g.scale.x=.695
      break
    }
    case '毽子':
      g.add(a.drum(0,-.391,0,.178,.205,wood))
      for(const k of [-1,0,1]){
        const feather=a.ball(k*.178,.159,0,.129,[red,gold,sky][k+1])
        feather.scale.y=3.83;feather.rotation.z=-k*.349
        g.add(feather)
      }
      break
    case '哨子':
      g.add(a.box(.251,.093,0,.736,.276,.384,gold),a.ball(-.248,0,0,.311,gold),a.ring(-.609,.061,0,.119,wood,0,'',.039))
      break
    case '羽毛球':
      for(const k of range(10)){
        const q=k*pi/5
        g.add(a.rod([.102*Math.sin(q),-.241,.102*Math.cos(q)],[.391*Math.sin(q),.484,.391*Math.cos(q)],.043,cream))
      }
      g.add(a.ball(0,-.364,0,.196,cream),a.drum(0,-.226,0,.183,.11,red))
      g.rotation.z=.561
      break
    case '橡皮':
      g.add(a.box(0,0,0,1.059,.566,.494,cream),a.box(.083,0,0,.667,.609,.546,sky))
      g.rotation.x=.443;g.rotation.y=.395
      break
    case '铅笔':
      g.add(a.drum(0,0,0,.123,1.194,gold),a.drum(0,.617,0,.128,.196,red),a.drum(0,-.66,0,.061,.194,wood))
      g.rotation.z=1.189
      break
    case '蜜蜂':
      g.add(a.ball(.258,.038,0,.216,navy),a.ball(.358,.089,.182,.051,cream))
      for(const j of range(4))g.add(a.ball(.077-.146*j,0,0,.193,j%2?navy:gold))
      for(const d of [-1,1]){
        const wing=a.ball(-.102,.279*d,-.043,.187,sky)
        wing.scale.x=1.432;wing.rotation.z=-d*.518
        g.add(wing)
      }
      break
  }
  g.userData.scale.copy(g.scale)
  return g
}
function count(name:string,total:number,hint:string,limit=0):Entry{
  const answer=limit||total
  return adjust((limit?'按数圈画 · ':'看图选数 · ')+name,[limit?'试圈几个':'选哪个数',1,5,answer],['先辨认','逐个点','查一遍'],n=>({
    steps:[hint+'。',limit?'目标是圈'+limit+'个，这回试圈'+n+'个。':'把每个物体和一个点配成一对，你选择的数是'+n+'。',n===answer?'选对了，'+(limit?'圈住'+n+'个，还剩'+(total-n)+'个没圈。':'最后数到'+total+'，这个数就表示总个数。'):limit&&n>total?'一共只有'+total+'个，不够圈，请改小一点。':n>answer?'多选了'+(n-answer)+'，试试更小的数。':'少选了'+(answer-n)+'，再数一次。'],
    demo:a=>{
      const span=total===6?1.515:1.703
      for(const i of range(total)){
        const x=(i-(total-1)/2)*span
        const g=piece(a,name,x,1.398)
        a.move(g,0,[x,1.398,.156],.357)
        const dot=a.ball(x,.968,.194,.194,sky,1,'第'+(i+1)+'个点')
        a.move(dot,1,[x,-.299,.194])
        if(!limit||i<n){
          const c=limit&&i>=answer?red:gold
          const ring=a.ring(x,1.41,.754,.82,c,1,'数到'+(i+1),.037)
          a.animate(1,t=>ring.scale.setScalar(Math.min(1,Math.max(0,t*total-i))))
        }
      }
      for(const i of range(5)){
        const x=(i-2)*span
        const disc=a.drum(x,-1.246,0,.382,.151,i===n-1?n===answer?green:red:navy,2,'数字'+(i+1))
        disc.rotation.x=pi/2
        a.label(String(i+1),[x,-1.246,.142],2,.394)
      }
      const pick=a.ring(0,-1.246,.143,.456,gold,2,'你选了'+n,.032)
      a.move(pick,2,[(n-3)*span,-1.246,.143],.268)
      result(a,limit?'要圈 '+answer+' 个，试选 '+n+' 个':'一共有 '+total+' 个')
    }
  }))
}
export const courtyard:Entry[]=[
  count('房子',1,'把屋顶和墙看成同一座房子'),count('小狗',1,'身体和四肢都属于同一只狗'),
  count('白鹅',2,'沿着鹅的长脖子找到身体'),count('椅子',2,'每把椅子都有椅背和椅面'),
  count('鸽子',3,'不要把两片翅膀数成两只鸟'),count('萝卜',3,'一棵萝卜有好几片叶子'),
  count('向日葵',4,'每朵花只数一次花心'),count('南瓜',4,'一个瓜有许多条棱，只数瓜蒂'),
  count('小鸭',5,'从左边第一只小鸭开始数'),count('玉米',5,'每根玉米只数一次，不能数玉米粒'),
  count('黄瓜',6,'从六根黄瓜里挑出指定数量',5),count('茄子',4,'紫色的茄子一共有四个',3),
  count('番茄',4,'先找到四个红番茄',2),count('青椒',4,'分清每个青椒的边界',4),
  count('毽子',5,'每个毽子有多根羽毛，要看底座'),count('书本',1,'整本书只算一个物品'),
  count('哨子',2,'圆环和吹口连起来是一个哨子'),count('羽毛球',4,'先数每个球下面的圆头'),
  count('橡皮',3,'蓝色纸套包着白色橡皮'),count('铅笔',1,'笔尖、笔杆和笔尾合起来是一支笔'),
  count('小羊',1,'只数整只小羊'),count('蜜蜂',5,'看蜜蜂的头，避免把翅膀也算进去'),
  count('小鸡',4,'小鸡站在不同位置，数过的就配一个点'),count('熊猫',3,'每只熊猫有两只黑耳朵，只数脑袋'),
  count('公鸡',2,'每只公鸡都有一个红鸡冠')
]
