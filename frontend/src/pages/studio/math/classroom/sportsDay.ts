import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {guessCount} from './countTeens.ts'

const ropes=adjust('操场跳绳 · 只数正在跳的人',['几个人跳绳',1,6,3],['看绳子','分清对象','相加'],n=>({
  steps:['操场上有拿跳绳的同学，还有旁边的老师。','穿黄衣的两个人，穿蓝衣的一个人，你数到'+n+'人。',(n===3?'答对了':'老师没有跳绳')+'，二加一是三，一共有三人在跳绳。'],
  demo:a=>{
    a.actor(-3.753,.605,green,0,'老师在看',1.217)
    for(const i of range(3)){
      const x=(i-1)*2.309+.957
      const child=a.actor(x,.692,i===2?sky:gold,0,'第'+(i+1)+'位跳绳者',.841)
      const rope=a.group(0,-.331,.157,0,'转动的跳绳')
      for(const j of range(16)){
        const point=(v:number)=>[-.499*Math.cos(pi*v/16),-1.342*Math.sin(pi*v/16),0]
        rope.add(a.rod(point(j),point(j+1),.033,cream))
      }
      child.add(rope)
      a.animate(0,t=>{
        const phase=4*pi*t+.762*i
        rope.rotation.x=phase
        child.position.y=.692+.523*Math.max(0,Math.cos(phase))
      })
      const mark=a.ring(x,.673,.582,.973,i===2?sky:gold,1,'正在跳绳',.039)
      a.animate(1,t=>mark.scale.y=1.269*t)
    }
    guessCount(a,n,3)
    result(a,'2 + 1 = 3')
  }
}))

function group(k:number):Entry{
  const run=k===0,total=run?13:15
  const name=['跑道上按衣服分组','合影中男生与女生','合影中前排和后排','合影中举起的花球'][k]
  const start=['前面八人，后面五人，试着按照衣服颜色重新排队。','先看两排里各有几名男生，再把两排的女生合起来。','同学们拍合影，只按站的位置分两组。','只看每人举过头顶的那一个花球，另一只手的不再数。'][k]
  const split=['黄色五人，蓝色八人','前后两排一共五名男生，十名女生','前排七人，后排八人','九人高举红花球，六人高举黄花球'][k]
  const first=[5,5,7,9][k]
  return adjust(name+' · 一共几人',['共有几人',8,18,total],['看两排','按条件分','求总数'],n=>({
    steps:[start,split+'，你填了'+n+'人。',(n===total?'答对了':'一人只数一次')+'，'+first+'加'+(total-first)+'等于'+total+'，换个分法总数也不变。'],
    demo:a=>{
      const counts=[0,0]
      for(const i of range(total)){
        const front=i<(run?8:7),j=front?i:i-(run?8:7)
        const boy=j<(front?2:3),yellow=front?[2,4,6].includes(j):j===1||j===2
        const flower=front||j===0||j===7?red:gold
        const top=[yellow,boy,front,flower===red][k]
        const x=(j-((front?(run?8:7):(run?5:8))-1)/2)*1.015
        const child=a.actor(x,front?-.166:1.611,run?(yellow?gold:sky):boy?blue:0xff976f,0,run?'跑步的同学':(front?'前排':'后排')+'第'+(j+1)+'人',.541)
        if(!run){
          if(!boy)child.add(a.solid(new a.T.ConeGeometry(.561,.722,16),red,[0,-.346,0],0))
          for(const r of range(7)){
            const angle=r*2*pi/7
            child.add(a.ball(.323+.233*Math.cos(angle),1.189+.233*Math.sin(angle),.193,.166,flower))
          }
          child.add(a.rod([.399,.103,0],[.323,1.189,.193],.061,cream))
        }
        const index=top?0:1,pos=counts[index]++
        const size=top?first:total-first
        a.move(child,1,[(pos-(size-1)/2)*.806,top?1.607:-.016,.107],.258)
        a.ball((i-(total-1)/2)*.532,-1.066,0,.151,i<first?sky:gold,2,'总人数中的第'+(i+1)+'人')
      }
      guessCount(a,n,total)
      result(a,first+' + '+(total-first)+' = '+total)
    }
  }))
}

function sportsBall(a:Stage,x:number,y:number,s:number,soccer:boolean){
  const g=a.group(x,y,0,s,soccer?'足球':'篮球')
  g.add(a.ball(0,0,0,.341,soccer?cream:0xe28534))
  if(soccer){
    g.add(a.ball(0,0,.283,.112,navy))
    for(const i of range(5))g.add(a.ball(.275*Math.sin(i*2*pi/5),.275*Math.cos(i*2*pi/5),.134,.081,navy))
  }else for(const angle of [0,pi/2]){
    const seam=a.ring(0,0,0,.34,navy,0,'球上的线',.017)
    seam.rotation.set(angle?0:pi/2,angle,0)
    g.add(seam)
  }
  return g
}
function supplies(k:number):Entry{
  const x=[7,4,5][k],y=[6,7,8][k],sum=x+y
  const name=['篮球','跳绳','毽子'][k]
  return adjust('两个班的'+name+' · 沿同一行合计',['合起来有几件',8,17,sum],['读表','并到一起','填写'],n=>({
    steps:['只看'+name+'这一行，一班有'+x+'件，二班有'+y+'件。','把两个班的'+name+'排到一起，你数了'+n+'件。',(n===sum?'答对了':'只加同一行')+'，'+x+'加'+y+'等于'+sum+'。'],
    demo:a=>{
      for(const i of range(sum)){
        const p=((i<x?i:i-x)-3)*.795,u=i<x?1.861:.713
        const g=k===0?sportsBall(a,p,u,0,false):a.group(p,u,0,0,name)
        if(k===1){
          g.add(a.ring(0,0,0,.244,red,0,'',.042))
          for(const d of [-1,1])g.add(a.rod([d*.166,.118,0],[d*.266,.416,0],.061,navy))
        }
        if(k===2){
          g.add(a.drum(0,-.223,0,.186,.099,navy))
          for(const d of [-1,0,1])g.add(a.rod([0,-.189,0],[d*.213,.369,0],.069,d<0?green:d?gold:red))
        }
        a.move(g,1,[((i%10)-4.5)*.839,i<10?1.461:.261,0],.263)
        a.ball((i-(sum-1)/2)*.603,-.734,0,.155,i<x?gold:sky,2,i<x?'一班':'二班')
      }
      guessCount(a,n,sum)
      result(a,x+' + '+y+' = '+sum)
    }
  }))
}
const exchange=adjust('交换气球 · 两人怎样拿到相同的和',['第几种换法',1,9,9],['先求和','各换一个','再求和'],n=>{
  const l=Math.floor((n-1)/3),r=(n-1)%3+3
  const nums=[3,4,6,7,2,8],p=nums[l],q=nums[r],left=13-p+q,right=17-q+p
  return {
    steps:['左边三、四、六合成十三，右边七、二、八合成十七。','用'+p+'交换'+q+'，两边变成'+left+'和'+right+'。',(left===right?'答对了':'左边要多二，右边少二')+'，六和八交换以后，双方都是十五。'],
    demo:a=>{
      const x=(i:number)=>(i%3-1)*1.214+(i<3?-2.444:2.444)
      for(const [i,v] of nums.entries()){
        const target=i===l?r:i===r?l:i
        const u=x(i),w=x(target)
        const b=a.ball(u,1.23,0,.482,[gold,red,sky][i%3],0,'写着'+v+'的气球')
        b.userData.scale.y=1.202
        const label=a.label(String(v),[u,1.238,.539],0,.513,'#123346')
        if(target!==i){
          const arc=i===l?.978:-.981
          a.move(b,1,[w,1.23,0],arc)
          a.move(label,1,[w,1.238,.539],arc)
          a.ring(w,1.23,.326,.624,green,1,'交换后的位置',.024)
        }
      }
      for(const j of [0,1]){
        const pos=j?2.444:-2.444
        const child=a.actor(pos,-.731,sky,0,'拿气球的人',.55)
        a.animate(1,t=>child.rotation.y=.63*Math.sin(t*pi)*(j?1:-1))
        for(const i of range(3))a.rod([pos,-.386,0],[pos+(i-1)*1.214,.679,0],.016,cream,0,'气球线')
        a.box(pos,-1.563,0,(j?right:left)*.176,.116,.211,left===right?green:red,2,'交换后的和')
      }
      result(a,left+(left===right?' = ':' ≠ ')+right+'　6 ↔ 8 得 15')
    }
  }
})

function original(soccer:boolean):Entry{
  const left=soccer?8:5,gone=soccer?4:6,sum=left+gone,name=soccer?'足球':'篮球'
  return adjust('把'+name+'放回架子 · 原有几个',['原来有几个',5,16,sum],['看剩下的','把球补回','还原'],n=>({
    steps:['架子上还剩'+left+'个'+name+'。','之前拿走了'+gone+'个，把它们补回去，你猜原来有'+n+'个。',(n===sum?'答对了':'拿走的也要算')+'，'+gone+'加'+left+'等于'+sum+'，原有'+sum+'个。'],
    demo:a=>{
      for(const j of range(3))a.box(0,1.386-j*.993,0,4.326,.113,1.116,wood,0,'球架')
      for(const d of [-1,1])a.drum(d*2.051,.885,.114,.053,3.346,navy,0,'支架')
      for(const i of range(sum)){
        const after=i>=left,j=i-left
        const x=(i%4-1.5)*.947,y=1.781-Math.floor(i/4)*.993
        const g=sportsBall(a,after?(j%2?3.326:-3.326):x,after?1.852-Math.floor(j/2)*.974:y,0,soccer)
        if(after)a.move(g,1,[x,y,.038],.353)
        a.ball((i-(sum-1)/2)*.495,-1.104,0,.118,after?gold:sky,2,'原来的一个球')
      }
      guessCount(a,n,sum)
      result(a,gone+' + '+left+' = '+sum)
    }
  }))
}
export const track:Entry[]=[ropes,group(0)]
export const sportsDay:Entry[]=[...range(3).map(supplies),exchange,group(1),group(2),group(3),original(false),original(true)]
