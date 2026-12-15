import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {frame,sticks} from './placePictures.ts'

// 点击数珠和数字都可选答案，横拖仍使用黑板原有的数值控制。
export function choices(a:Stage,n:number,answer:number,lo:number,hi:number,y=-1.425){
  const step=Math.min(1.319,8.37/(hi-lo)),x=(v:number)=>(v-(lo+hi)/2)*step
  for(let v=lo;v<=hi;v++){
    const disk=a.drum(x(v),y,0,Math.min(.351,step*.445),.133,blue,1,'选择'+v)
    disk.rotation.x=pi/2
    const label=a.label(String(v),[x(v),y,.124],1,Math.min(.471,step*.736))
    disk.userData.controlFraction=label.userData.controlFraction=(v-lo)/(hi-lo)
  }
  const mark=a.ring(x(n),y,.192,Math.min(.381,step*.479),n===answer?green:red,1,'你选了'+n,.031)
  a.move(mark,2,[x(answer),y,.192],.185)
  a.box(x(answer),y-Math.min(.462,step*.628),.073,.267,.067,.082,gold,2,'核对得数')
}
const verify=(n:number,want:number)=>(n===want?'答对了':'再数一次')+'，'

function place(ten:boolean):Entry{
  const want=ten?12:3
  return adjust(ten?'知识图里的一和二 · 看数位':'知识图里的三根棒 · 写几位',['写出这个数',0,20,want],['观察','看数位','写数'],n=>({
    steps:[ten?'左边杆上只有一颗珠，右边杆上有两颗珠。':'桌上有三根小棒，一根是一。',
      '你写了'+n+'，'+(ten?'左边一颗代表一个十，右边两颗代表两个一。':'还不够捆成一个十，只看个位。'),
      verify(n,want)+(ten?'一个十和两个一合起来写作十二。':'三个一写作三，用一个数字。')],
    demo:a=>{
      if(ten)frame(a,-2.127,want,0)
      else for(const j of range(3)){
        const rod=a.drum(-3.39+j*.926,.81,0,.123,2.015,sky,0,'第'+(j+1)+'根')
        a.animate(0,t=>rod.rotation.z=(1-t)*.491)
      }
      for(const j of range(want)){
        const x=.342+.413*(j%10),y=j<10?1.388:.241
        a.move(a.ball(-1.479,.904,0,.178,j<10?gold:green,1,'第'+(j+1)+'个一'),1,[x,y,0],.23)
      }
      if(ten)a.box(2.197,.913,0,4.123,.064,.227,green,2,'十个一')
      choices(a,n,want,0,20,-1.738)
      result(a,ten?'10 + 2 = 12':'3 个一')
    }
  }))
}

const digits=adjust('从零到二十 · 哪些数要写两位',['点选一个数',0,20,10],['找界线','按位摆','看写法'],n=>({
  steps:['先找九和十，九的后面是十。','点选了'+n+'，把整十放在左边，零散的放在右边。',n+(n<10?'只用一个数字，零也在这一组。':'要写两个数字，右边的个位不能空着。')],
  demo:a=>{
    for(const v of range(21)){
      const second=v>=10,x=-4.261+.419*(v%10+(v===20?10:0)),y=second?-.143:1.434
      const disk=a.box(x,y,0,.379,.668,.234,n===v?gold:second?blue:navy,0,'点选'+v)
      const label=a.label(String(v),[x,y,.163],0,.312,n===v?'#13404d':'#ffffff')
      label.userData.controlFraction=disk.userData.controlFraction=v/20
      if(v===n)a.move(disk,1,[x,y,.043])
    }
    frame(a,2.531,n,1)
    for(const [j,v] of [...String(n)].entries()){
      const x=-2.101+j*.846
      a.box(x,-1.323,0,.747,.694,.271,cream,2,'第'+(j+1)+'个数字')
      a.label(v,[x,-1.329,.213],2,.508,'#19455b')
    }
    result(a,n+(n<10?'　一位数':'　两位数'))
  }
}))

function related(x:number,d:number):Entry{
  const sum=x+d,minus=d<0,total=Math.max(x,sum),split=minus?sum:x
  const formula=x+(minus?'−':'+')+Math.abs(d)
  return adjust('分合图 · '+formula,['得数',0,10,sum],['找两份','合与分','核验'],n=>({
    steps:[minus?'一共有'+x+'颗珠子，移走'+(-d)+'颗。':'左边'+x+'颗，右边'+d+'颗，要把两份合在一起。',
      '你填了'+n+'，'+(minus?'从全部里划出要移走的一份。':'两份之间不能重叠，也不能漏数。'),
      verify(n,sum)+x+(minus?'减':'加')+Math.abs(d)+'等于'+sum+'，'+(minus?sum+'加'+(-d)+'又是'+x:sum+'减'+d+'又是'+x)+'。'],
    demo:a=>{
      const xPos=(i:number)=>(i-(total-1)/2)*.796
      for(const i of range(total)){
        const first=i<split
        const p=(first?-2.267:2.267)+(i-(first?(split-1)/2:split+(total-split-1)/2))*.669
        const bead=a.ball(minus?xPos(i):p,minus?1.881:.328,0,.289,first?sky:minus?red:gold,0,first?'第一份':'第二份')
        a.move(bead,1,minus?[p,.328,0]:[xPos(i),1.881,0],.361)
      }
      for(const side of [-1,1]){
        const bar=a.rod([0,1.404,0],[side*2.267,.816,0],.049,cream,1,'整体分成两份')
        a.animate(1,t=>bar.scale.y=t)
        a.label(String(side<0?split:total-split),[2.267*side,-.345,0],2,.479)
      }
      a.label(String(total),[0,2.401,0],2,.463)
      choices(a,n,sum,0,10)
      result(a,formula+' = '+sum)
    }
  }))
}

function complete(x:number,y:number,again=false):Entry{
  const need=10-x,want=again?x+y:need
  const title=again?'六加五 · 从六加四再添一开始':x+'加'+y+' · 拆后一个数'
  return adjust(title,[again?'最后有几颗':'移过来几颗',again?10:1,again?16:y,want],['看空格','补十','数剩下的'],n=>({
    steps:[x+'颗放进十格盘，再准备'+y+'颗。',again?'先算六加四得到十，还要加一，你填了'+n+'。':'你拿了'+n+'颗，和'+x+'颗凑到'+(n+x)+'颗。',verify(n,want)+'拿'+need+'颗补满十格，还剩'+(y-need)+'颗，十加'+(y-need)+'等于'+(x+y)+'。'],
    demo:a=>{
      const pos=(i:number)=>(i-4.5)*.832
      for(const i of range(10)){
        a.box(pos(i),1.592,-.22,.749,.814,.167,navy,0,'第'+(i+1)+'格')
        if(i<x)a.ball(pos(i),1.592,0,.292,sky,0,'先放的珠子')
      }
      for(const i of range(y)){
        const p=(i-(y-1)/2)*.832
        const bead=a.ball(p,.011,0,.292,again&&i===y-1?green:gold,0,'第'+(i+1)+'颗')
        const qty=again?need:n
        const trial=i>=qty?[p,.011]:i<need?[pos(x+i),1.592]:[pos(i-need),2.398]
        a.move(bead,1,trial,.312)
        const final=i<need?[pos(x+i),1.592]:[p,.011]
        a.animate(2,t=>{if(t>0)bead.position.set(trial[0]*(1-t)+t*final[0],trial[1]*(1-t)+t*final[1],0)})
      }
      a.box(0,1.039,0,8.311,.09,.15,green,2,'满十')
      choices(a,n,want,again?10:1,again?16:y)
      result(a,x+' + '+y+' = 10 + '+(y-need)+' = '+(x+y))
    }
  }))
}

function four(k:number):Entry{
  const names=['杯子','苹果','小棒','圆点']
  return adjust('同一个四 · 数'+names[k],['有几个',1,6,4],['找对象','配对','写数'],n=>({
    steps:['观察'+names[k]+'，每个物体只数一次。','一个物体配一颗珠子，你配了'+n+'颗。',verify(n,4)+'这些'+names[k]+'的个数用四表示。'],
    demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*1.827
        const p=i%2*1.661-.831,y=i<2?1.942:.809
        if(k===0){
          const cup=a.group(p,y,0,0,'杯子')
          cup.add(a.solid(new a.T.CylinderGeometry(.471,.337,.751,24),cream,[0,0,0],0),a.drum(0,.381,0,.404,.031,wood),a.ring(.422,0,0,.211,cream))
          cup.rotation.x=.246
          a.move(cup,1,[x,1.383,0],.183)
        }else if(k===1)a.move(a.fruit(p,y,0,green),1,[x,1.431,.22])
        else if(k===2)a.move(a.drum((i-1.5)*.471,1.387,0,.113,1.861,sky,0,'一根棒'),1,[x,1.387,0])
        else a.move(a.ball(p,y,0,.283,gold,0,'一个点'),1,[x,1.431,0])
        a.ball(x,-.144,0,.218,red,2,'配的第'+(i+1)+'颗珠')
      }
      choices(a,n,4,1,6)
      result(a,'4')
    }
  }))
}

function next(start:number):Entry{
  return adjust('珠杆上的'+start+'再添一',['现在有几颗',0,5,start+1],['看珠杆','再添一','接着数'],n=>({
    steps:['把'+start+'颗珠子拨到左边。','再拨一颗过去，你数到了'+n+'。',verify(n,start+1)+start+'添一是'+(start+1)+'，正好是下一个数。'],
    demo:a=>{
      a.rod([-3.813,.844,0],[3.813,.844,0],.051,cream,0,'珠杆')
      for(const d of [-1,1])a.box(d*3.824,.844,0,.201,1.934,.493,wood,0,'边框')
      for(const i of range(start+1)){
        const p=-3.251+i*.811
        const b=a.drum(i===start?3.117:p,.844,0,.689,.744,i===start?gold:sky,0,'第'+(i+1)+'颗珠子')
        b.rotation.z=pi/2
        if(i===start)a.move(b,1,[p,.844,0])
        a.ring(p,.844,.386,.492,cream,2,'已经拨到左边',.031)
      }
      choices(a,n,start+1,0,5)
      result(a,start+' + 1 = '+(start+1))
    }
  }))
}
const ten=adjust('十根棒换一颗十位珠',['十位拨几颗',0,2,1],['捆一捆','拨十位','检查'],n=>({
  steps:['十根小棒刚好一捆。','你在十位上拨了'+n+'颗，表示'+(10*n)+'。',verify(n,1)+'十个一换成一个十，十位一颗，个位空着。'],
  demo:a=>{
    sticks(a,-2.122,10,0)
    frame(a,2.247,10*n,1)
    a.ring(1.569,-.609,.442,.551,n===1?green:red,2,'一颗十位珠')
    choices(a,n,1,0,2,-1.723)
    result(a,'10 个一 = 1 个十')
  }
}))
export const reviewDigits:Entry[]=[
  place(false),place(true),digits,related(3,5),related(5,3),related(8,-5),related(8,-3),complete(8,6),
  ...range(4).map(four),next(1),next(2),related(2,4),related(6,-2),related(6,-4),complete(6,5),complete(6,5,true),ten
]
