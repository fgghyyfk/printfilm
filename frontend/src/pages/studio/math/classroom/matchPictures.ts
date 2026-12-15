import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {gold,sky,green,cream,wood,red,navy,range,pi} from './stage.ts'
import {animal,bird} from './courtyard.ts'

function safari(a:Stage,x:number,y:number,name:string,s:number){
  const elephant=name==='大象',giraffe=name==='长颈鹿'
  const c=elephant?0x859eac:giraffe?gold:name==='斑马'?cream:wood
  const g=a.group(x,y,0,s,name)
  const high=giraffe?.627:.211
  const body=a.ball(-.093,.036,0,.394,c)
  body.scale.x=1.31
  g.add(body,a.ball(.433,high,0,.268,c),a.ball(.508,high+.058,.221,.041,navy))
  for(const d of [-1,1])for(const e of [-1,1]){
    g.add(a.drum(-.091+d*.254,-.353,.153*e,elephant?.092:.06,.535,c))
  }
  if(elephant){
    g.add(a.ball(.262,.234,.137,.241,c),a.drum(.613,-.108,.031,.083,.64,c),a.ball(.691,-.381,.031,.095,c))
  }else{
    if(giraffe)g.add(a.rod([.155,.097,0],[.411,.644,0],.135,c))
    for(const d of [-1,1])g.add(a.rod([.411+d*.091,high+.145,0],[.42+d*.139,high+.413,0],.044,c))
    for(const d of [-1,0,1]){
      if(name==='斑马')g.add(a.box(-.091+.215*d,.085,.352-.049*Math.abs(d),.069,.508,.094,navy))
      else g.add(a.ball(-.091+.215*d,.169*d,.351-.067*Math.abs(d),.078,giraffe?wood:cream))
    }
  }
  return g
}
export function item(a:Stage,name:string,x:number,y:number,s:number){
  if(['小熊','小猴','兔子','松鼠'].includes(name)){
    const g=animal(a,name,x,y,s)
    if(name==='小猴')g.add(a.ring(-.476,-.146,-.157,.227,wood,0,'',.05))
    return g
  }
  if(['公鸡','白鹅','小鸟','小鸡'].includes(name))return bird(a,name,x,y,s)
  if(['大象','长颈鹿','斑马','小鹿'].includes(name))return safari(a,x,y,name,s)
  const g=a.group(x,y,0,s,name)
  switch(name){
    case '桃':
    case '苹果':
      for(const d of [-1,1])g.add(a.ball(.164*d,0,0,.339,name==='桃'?0xf69ca8:red))
      g.add(a.drum(0,.344,0,.047,.29,wood),a.ball(.137,.416,0,.132,green))
      break
    case '香蕉':
      for(const k of range(11)){
        const q=(k-5)*.142
        g.add(a.ball(.846*Math.sin(q),.782*(1-Math.cos(q)),0,k===10?.058:.139-.003*k,k===10?wood:gold))
      }
      break
    case '梨':
      g.add(a.ball(0,-.126,0,.397,gold),a.ball(0,.165,0,.247,gold),a.drum(0,.437,0,.041,.193,wood))
      break
    case '松果':
      g.add(a.ball(0,0,0,.348,wood))
      for(const k of range(4))for(const d of [-1,0,1])g.add(a.ball(.19*d,.22*k-.319,.279-.069*Math.abs(d),.12,k%2?wood:0xdc9b4a))
      g.rotation.z=.419
      break
    case '玉米':
    case '胡萝卜':
      for(const k of range(6))g.add(a.drum(0,-.341+.131*k,0,name==='玉米'?.211:.077+.031*k,.146,name==='玉米'?gold:0xff8a3a))
      for(const d of [-1,1])g.add(a.rod([0,.326,0],[.202*d,.599,0],.098,green))
      g.rotation.z=-1.226
      break
    case '海狮':
      g.add(a.ball(0,-.137,0,.339,navy),a.ball(.202,.179,0,.26,navy),a.ball(.36,.228,.185,.056,cream),a.ball(.422,.066,.067,.127,wood))
      for(const d of [-1,1])g.add(a.ball(-.371,-.184+d*.111,0,.168,navy))
      break
    case '球':
      for(const k of range(4))g.add(a.solid(new a.T.SphereGeometry(.447,12,18,k*pi/2,pi/2),[sky,gold,red,green][k],[0,0,0],0))
      g.rotation.set(.688,-.466,0)
      break
    case '砖':
      g.add(a.box(0,0,0,1.138,.718,.42,sky))
      for(const d of [-1,1])g.add(a.box(d*.224,0,.217,.25,.518,.06,navy))
      g.rotation.y=-.295
      break
  }
  return g
}
function pair(top:string,n:number,bottom:string,m:number,hint:string):Entry{
  const diff=n===m?'两排同样多。':(n>m?'上排多':'下排多')+Math.abs(n-m)+'个。'
  return ['一一配对 · '+top+'和'+bottom+(top==='松鼠'?'第'+(m===5?'一':'二')+'堆':''),'找上排 上排有'+n+'个，'+hint+'。','对下排 下排有'+m+'个。从左端开始，每个只配一次。','看结果 能配成'+Math.min(n,m)+'对，'+diff,a=>{
    for(const [j,v] of [n,m].entries()){
      const name=j?bottom:top,y=j?-.792:1.265
      for(const i of range(v)){
        const x=(i-(Math.max(n,m)-1)/2)*1.761
        const g=item(a,name,(i-(v-1)/2)*1.516,y,j)
        a.move(g,1,[x,y,.19],.237)
        if(j&&i<n){
          const link=a.rod([x,-.026,.19],[x,.583,.19],.038,cream,2,'配成一对')
          a.animate(2,t=>link.scale.y=t)
        }
        if(i>=Math.min(n,m))a.ring(x,y,.586,.796,gold,2,'没有配成对的',.037)
      }
    }
    result(a,n+(n>m?' > ':n<m?' < ':' = ')+m)
  }]
}
function paint(kind:number):Entry{
  const name=['三角形','圆','五边形'][kind],rule=['同样多','多','少'][kind]
  return adjust('给'+name+'涂色 · '+(kind?'比心形':'和心形')+rule,['涂几个',1,5,[4,5,3][kind]],['先数心形','试着涂','比一比'],n=>{
    const ok=[n===4,n>4,n<4][kind]
    return {steps:['数出四个心形，当作比较的标准。','在五个'+name+'里给'+n+'个涂色。',(ok?'符合条件，':'还要调整，')+n+(n===4?'和四同样多。':n>4?'比四多。':'比四少。')],demo:a=>{
      for(const i of range(4)){
        const x=(i-2)*1.592
        const g=a.group(x,1.49,0,0,'一个心形')
        for(const d of [-1,1]){
          const b=a.ball(d*.174,0,0,.295,red)
          b.scale.y=1.678;b.rotation.z=-d*.571;g.add(b)
        }
      }
      for(const i of range(5)){
        const x=(i-2)*1.592,c=[gold,green,sky][kind]
        const sides=[3,36,5][kind]
        const plate=(color:number,z:number,s:number)=>{
          const b=a.solid(new a.T.CylinderGeometry(.599,.599,.146,sides),color,[x,-.678,z],s,'第'+(i+1)+'个'+name)
          b.rotation.x=pi/2
          return b
        }
        plate(navy,0,0)
        if(i<n){
          const mark=plate(c,.17,1)
          a.animate(1,t=>mark.scale.setScalar(Math.min(1,Math.max(0,t*n-i))))
          if(i<4)a.rod([x,.047,0],[x,.924,0],.031,cream,2,'涂色和心形一一对应')
        }
        if(i>=Math.min(n,4)&&i<Math.max(n,4))a.ring(x,n<4?1.478:-.678,.41,.687,red,2,'多出来的一个',.029)
      }
      result(a,n+(n<4?' < ':n===4?' = ':' > ')+'4')
    }}
  })
}
export const matchPictures:Entry[]=[
  pair('小猴',3,'桃',3,'每只小猴要分一个桃'),
  pair('小猴',3,'香蕉',2,'给每只小猴分一根香蕉'),
  pair('小猴',3,'梨',4,'每只小猴拿一个梨'),
  pair('松鼠',5,'松果',5,'每只松鼠配一颗松果'),
  pair('松鼠',5,'松果',4,'换第二堆松果再试'),
  pair('公鸡',4,'白鹅',5,'把不同的家禽分开数'),
  pair('玉米',4,'小熊',3,'一只小熊分一根玉米'),
  pair('小熊',3,'玉米',4,'现在把小熊写在前面'),
  pair('海狮',2,'球',3,'每只海狮要顶一个球'),
  pair('兔子',4,'砖',4,'每只兔子搬一块砖'),
  pair('兔子',4,'胡萝卜',5,'每只兔子先拿一根胡萝卜'),
  pair('小熊',3,'苹果',2,'自己提出问题，苹果够不够分'),
  pair('大象',3,'长颈鹿',2,'不管个子高矮，一只只数'),
  pair('斑马',3,'小鹿',4,'有条纹的是斑马'),
  paint(0),paint(1),paint(2),
  adjust('拔河人数 · 怎样调整两队才一样多',['从右队调到左队的人数',0,3,1],['看两边','换队','检查人数'],n=>({
    steps:['左边三人，右边五人，只比较人数，哪边多？','从右边调'+n+'人过去，左边现在有'+(3+n)+'人，右边有'+(5-n)+'人。',n===1?'符合人数相同的要求，两队各四人。':'人数还不相同，再调一调。'],
    demo:a=>{
      a.box(0,.625,.239,8.997,.116,.111,wood,0,'绳子')
      a.rod([0,-.45,0],[0,1.749,0],.055,cream,0,'中点')
      for(const i of range(8)){
        const g=a.actor(i<3?-.569-i*.701:.569+(i-3)*.697,.651,i<3?sky:i<3+n?red:gold,0,'第'+(i+1)+'人',.564)
        const x=i<3+n?-.559-i*.691:.559+(i-3-n)*.691
        a.move(g,1,[x,.649,.113],i>=3&&i<3+n?1.162:.212)
        a.ball(x,-.641,0,.191,i<3+n?sky:gold,2,'换队后的一人')
      }
      result(a,(3+n)+(n===1?' = ':n>1?' > ':' < ')+(5-n))
    }
  })),
  adjust('桃子被篮子挡住 · 能直接断定多少吗',['篮子里藏几个',0,2,0],['已知','移开篮子','再判断'],n=>({
    steps:['两边都能看见三个桃子，右边还有一个篮子。','假设移开篮子后多看见'+n+'个，右边共有'+(3+n)+'个。',n?'有桃子时右边更多，但不打开不能确定。':'如果篮子是空的，两边就一样多，所以原先不能断定。'],
    demo:a=>{
      for(const d of [-1,1])for(const i of range(3))item(a,'桃',d*2.237+(i-1)*1.295,-.473,0)
      for(const i of range(n))item(a,'桃',2.237+(i-.5)*1.168,1.027,1)
      const box=a.group(2.237,1.059,.669,0,'未知的部分')
      box.add(a.box(0,0,0,2.552,1.136,.233,wood),a.box(0,.513,0,2.774,.132,.352,gold))
      a.move(box,1,[-1.959,1.259,.743],.467)
      for(const i of range(3+n))a.ring(2.237+(i<3?(i-1)*1.295:(i-3.5)*1.168),i<3?-.473:1.027,.455,.581,green,2,'右边一个桃',.029)
      result(a,'3 '+(n?'<':'=')+' '+(3+n))
    }
  })),
]
