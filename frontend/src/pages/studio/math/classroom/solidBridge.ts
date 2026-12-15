import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {gold,green,red,sky,cream,wood,navy,range,pi} from './stage.ts'

const names=['长方体','球','正方体','圆柱','全部积木']
const colors=[wood,gold,sky,green]
function model(a:Stage,k:number,x:number,y:number,s:number){
  if(k===0)return a.box(x,y,0,1.377,.659,.924,wood,s,names[k])
  if(k===1)return a.ball(x,y,0,.533,gold,s,names[k])
  if(k===2)return a.box(x,y,0,.938,.938,.938,sky,s,names[k])
  return a.drum(x,y,0,.445,1.123,green,s,names[k])
}
function bridge(k:number):Entry{
  const hints=['先找上下两块短板，中间还有一块长板。','找上层那块板上两个最小的圆球。','只数上下左右前后六个面都是正方形的那一块。','上面立了两个圆柱，右边底下还藏着两个细圆柱。','先把形状相同的放到一起，不能只数看得见的面。']
  const totals=[3,2,1,4,10]
  return ['拆开积木桥 · 数'+names[k],'找一找 '+hints[k],'分开看 把要数的积木拿到右边，每拿一块只配一个点。','数一数 '+names[k]+'共'+totals[k]+'个。',a=>{
    // 底座、桥板、两个立柱和上方平台的接触面逐层对齐。
    const bits=[
      a.box(-1.623,-1.23,0,1.884,.768,1.551,wood,0,names[0]),
      a.drum(1.534,-1.23,.467,.248,.768,green,0,names[3]),
      a.drum(1.534,-1.23,-.467,.248,.768,green,0,names[3]),
      a.box(0,-.665,0,4.184,.362,1.54,wood,0,names[0]),
      a.drum(-1.273,.011,0,.494,.99,green,0,names[3]),
      a.drum(1.398,.103,0,.453,1.174,green,0,names[3]),
      a.box(-1.273,.676,0,2.06,.34,1.442,wood,0,names[0]),
      a.box(-.905,1.279,0,.866,.866,.866,sky,0,names[2]),
      a.ball(-1.875,1.111,-.321,.265,gold,0,names[1]),
      a.ball(-1.875,1.111,.321,.265,gold,0,names[1]),
    ]
    const stack=a.group(-1.848,.322,0,0,'转一转，看清两根小柱子')
    stack.add(...bits)
    a.actions.push((s,t)=>stack.rotation.set(.304,s===0?-.506*t:-.506,0))
    const pose=new a.T.Euler(.304,-.506,0)
    let step=0
    for(const type of range(4))for(const b of bits){
      if(b.userData.note!==names[type])continue
      if(k!==4&&k!==type)continue
      const j=step++,x=k===4?1.626+j%2*1.94:2.619,y=k===4?1.979-Math.floor(j/2)*.777:1.951-j*.959
      const origin=b.position.clone().applyEuler(pose).add(stack.position)
      const copy=a.group(origin.x,origin.y,origin.z,1,names[type]+'的复制件')
      copy.rotation.copy(pose)
      const part=b.clone()
      part.position.set(0,0,0)
      copy.add(part)
      a.animate(1,t=>{
        const f=Math.min(1,Math.max(0,2*t-j/totals[k]))
        copy.position.set(origin.x+(x-origin.x)*f,origin.y+(y-origin.y)*f,origin.z*(1-f)+3*f*(1-f))
        copy.scale.setScalar(Math.min(1,f*6)*(1-f*(type===0?.641:.426)))
      })
      const dot=a.ball((j-(totals[k]-1)/2)*.819,-1.762,.934,.135,colors[type],2,'第'+(j+1)+'个')
      a.animate(2,t=>dot.scale.setScalar(Math.min(1,Math.max(0,t*totals[k]-j))))
    }
    result(a,k===4?'3 + 2 + 1 + 4 = 10':names[k]+' '+totals[k]+' 个')
  }]
}
function identify(name:string,want:number,why:string):Entry{
  return adjust('物品连到哪种形状 · '+name,['下排第几种',1,4,want+1],['看物品','看特征','连一连'],n=>({
    steps:['先转动'+name+'，暂时不看颜色与图案。',why+'，试连第'+n+'种。',(n===want+1?'选对了，':'再观察，')+name+'的外形接近'+names[want]+'。'],demo:a=>{
      const g=a.group(0,1.696,.132,0,name)
      if(name==='胶棒'){
        g.add(a.drum(0,0,0,.313,1.602,gold),a.drum(0,.894,0,.324,.28,cream))
      }else if(name==='方块玩具'){
        for(const j of range(8))g.add(a.box(j%2*.571-.286,Math.floor(j/2)%2*.571-.286,Math.floor(j/4)*.571-.286,.546,.546,.546,colors[(j+Math.floor(j/2))%4]))
      }else if(name==='弹珠'){
        g.add(a.ball(0,0,0,.524,sky),a.ring(0,0,0,.511,gold,0,'',.059))
      }else if(name==='文件盒'){
        g.add(a.box(0,0,0,1.914,.562,1.182,sky),a.box(-.465,0,.603,.723,.333,.035,cream),a.ball(.412,0,.589,.087,navy))
      }else{
        g.add(a.drum(0,0,0,.467,1.178,cream),a.drum(0,0,0,.474,.283,sky),a.drum(0,.594,0,.393,.021,navy))
      }
      a.animate(0,t=>g.rotation.set(.378,-.827*t,name==='胶棒'?pi/2:0))
      for(const i of range(4)){
        const x=(i-1.5)*2.175
        const shape=model(a,i,x,-.751,1)
        shape.rotation.set(.293,-.515,0)
        a.label(names[i],[x,-1.624],1,.317)
      }
      const x=(n-2.5)*2.175
      const line=a.rod([0,.914,.306],[x,.015,.306],.044,n===want+1?green:red,2,'试连的形状')
      a.animate(2,t=>line.scale.y=t)
      a.ring((want-1.5)*2.175,-.747,.287,.834,gold,2,'正确形状',.032)
      result(a,name+'   '+names[want])
    }
  }))
}
function pattern(milk:boolean):Entry{
  const types=milk?[0,3,3]:[1,2,3],words=milk?['牛奶盒','罐头','罐头']:['球','正方体','圆柱']
  return adjust((milk?'牛奶盒和罐头':'球、方块和圆柱')+' · 接着排',['看第几个位置',4,12,12],['认一组','重复','补上'],n=>{
    const k=(n-1)%3
    return {steps:['每组按'+words.join('、')+'排列。','三个一组，第'+n+'个在组内排第'+(k+1)+'。','应放'+words[k]+'，它的形状是'+names[types[k]]+'。'],demo:a=>{
      const pin=a.ring(-3.655,1.556,.508,.683,sky,1,'在第一组找相同位置',.031)
      a.move(pin,1,[-3.655+k*1.462,1.556,.508],.291)
      for(const i of range(n)){
        const x=(i%6-2.5)*1.462,y=1.556-Math.floor(i/6)*1.734
        const s=i===n-1?2:i<3?0:1
        const m=model(a,types[i%3],x,y,s)
        if(milk&&i%3===0)m.rotation.z=pi/2
        m.rotation.x=.277;m.rotation.y=-.32
        a.size(m,.761)
        a.move(m,s,[x,y,.234],.355)
        if(i%3===0)a.box(x+1.462,y-.767,0,4.132,.063,.194,i%6===0?sky:gold,s,'每三个一组')
        if(i===n-1)a.ring(x,y,.614,.727,green,2,'要补的位置',.041)
      }
      result(a,'第 '+n+' 个是'+words[k])
    }}
  })
}
function prism(dims:number[],name:string):Entry{
  const [x,y,z]=dims
  return ['四块同样的长方体 · '+name,'先看一块 观察每一块的长、宽和高。','对齐 把大小相同的面贴在一起，不留空隙。','数层 每层放'+(x*z)+'块，一共'+y+'层，合起来四块。',a=>{
    const g=a.group(0,.291,0,0,'试着从不同方向看')
    for(const j of range(4)){
      const bx=(j%x-(x-1)/2)*1.569,by=(Math.floor(j/(x*z))-(y-1)/2)*.746,bz=(Math.floor(j/x)%z-(z-1)/2)*1.094
      const b=a.box((j-1.5)*2.064,0,0,1.536,.714,1.061,colors[j],0,'一块长方体')
      g.add(b)
      a.move(b,1,[bx,by,bz],.488)
    }
    a.animate(2,t=>g.rotation.set(.314+.287*t,-.639*t,0))
    result(a,'每层 '+x*z+' 块，共 '+y+' 层')
  }]
}
export const solidBridge:Entry[]=[
  ...range(5).map(bridge),
  identify('胶棒',3,'侧放着也有两个圆形的底面'),
  identify('方块玩具',2,'六个面都是一样大的正方形'),
  identify('弹珠',1,'整个表面都是弯的，能往各个方向滚'),
  identify('文件盒',0,'盒子扁长，各个面都是平的'),
  identify('笔筒',3,'只看外轮廓，上下同样粗，侧面是弯的'),
  pattern(true),pattern(false),
  prism([4,1,1],'首尾接成长条'),prism([1,4,1],'从下向上叠四层'),prism([2,1,2],'拼成一层两排'),prism([1,2,2],'每层两块叠两层')
]
