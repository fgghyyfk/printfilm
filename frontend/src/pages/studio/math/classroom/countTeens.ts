import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {hand} from './recognitionOne.ts'
import {frame,sticks} from './placePictures.ts'

export function guessCount(a:Stage,n:number,answer:number){
  const x=(v:number)=>(v-10)*.41
  for(const i of range(21))a.box(x(i),-1.684,0,.043,i%5?.151:.263,.123,i%5?cream:gold,1,'刻度'+i)
  const marker=a.ring(x(n),-1.685,.132,.189,n===answer?green:red,1,'试填'+n,.036)
  a.move(marker,2,[x(answer),-1.685,.132],.182)
  a.ball(x(answer),-1.685,.166,.071,gold,2,'正确刻度')
}

const names=['跳舞的孩子','两只手的手指','一把铅笔','一盒鸡蛋','一捆小棒']
function objects(k:number):Entry{
  const count=k===0?11:10
  const prompt=['十个孩子围一圈，还有一个孩子在圈里跳舞。','伸出两只手，把拇指也算上。','看看这把铅笔，按五支一排分成两排。','蛋盒有两排，每个位置只放一个蛋。','把散开的小棒排整齐，凑足十根捆起来。'][k]
  const why=['十加一是十一，别漏掉圈里的孩子','每只手五根手指，两只手合起来十根','两排各五支，十支扎成一把','一排五个，两排正好十个','一捆有十根，十个一就是一个十'][k]
  return adjust('数一组 · '+names[k],['数到几',1,15,count],['找对象','一一对应','核对'],n=>({
    steps:[prompt,'每数一个就放一颗珠子，你数到'+n+'。',(n===count?'答对了':'再检查一遍')+'，'+why+'。'],
    demo:a=>{
      if(k===1){
        const right=hand(a)
        right.position.y=.522
        const left=a.group(-2.23,.522,0,0,'另一只手')
        left.add(...right.children.map(p=>p.clone()))
        left.rotation.y=pi
        a.animate(0,t=>left.rotation.z=.35*Math.sin(t*4*pi))
      }
      if(k===3){
        const tray=a.box(0,1.103,-.43,5.743,2.351,.331,wood,0,'两排蛋托')
        tray.rotation.x=.098
      }
      for(const i of range(count)){
        const u=(i%5-2)*1.12,v=i<5?1.673:.559
        let x=u,y=v
        if(!k){
          const t=pi*i/5
          x=i===10?0:3.361*Math.sin(t)
          y=i===10?1.078:1.078+1.167*Math.cos(t)
          const child=a.actor(x,y,i===10?gold:i%2?green:sky,0,i===10?'圈里的孩子':'围圈第'+(i+1)+'人',.471)
          a.animate(0,t=>child.position.y=y+(i===10?.342:.148)*Math.abs(Math.sin(3*pi*t)))
        }else if(k===1){
          const j=i%5,d=i<5?-1:1
          x=d*(2.23+[-1.25,-.645,-.215,.215,.645][j])
          y=.522+[.38,1.4,1.64,1.52,1.21][j]
        }else if(k===2){
          const g=a.group(x,y,0,0,'铅笔'+(i+1))
          const point=a.solid(new a.T.ConeGeometry(.131,.229,8),wood,[0,.484,0],0)
          g.add(a.drum(0,0,0,.13,.753,i<5?red:sky),point,a.drum(0,-.372,0,.134,.101,gold))
          g.rotation.z=-.683
          a.move(g,2,[(i-4.5)*.281,1.029,0])
          a.animate(2,t=>g.rotation.z=-.683*(1-t))
        }else if(k===3){
          a.ring(x,y,-.168,.434,navy,0,'蛋托里的位置')
          const egg=a.ball(x,y+.393,0,.354,cream,0,'第'+(i+1)+'个鸡蛋')
          egg.userData.scale.y=1.295
          a.move(egg,0,[x,y,0])
        }else{
          x=(i-4.5)*.751
          const rod=a.drum(x,y,0,.123,1.678,green,0,'小棒'+(i+1))
          a.animate(0,t=>{rod.rotation.z=.616*(1-t)*Math.sin(i);rod.position.set(x,y+(1.044-y)*t,0)})
          const angle=i*2*pi/9
          a.animate(2,t=>{if(t>0)rod.position.set(x*(1-t)+(i?.388*Math.sin(angle)*t:0),1.044,i?.388*Math.cos(angle)*t:0)})
        }
        const dot=a.ball(x,y,.566,.144,i===10?gold:sky,1,'第'+(i+1)+'颗')
        a.animate(1,t=>{
          const f=Math.max(0,Math.min(1,t*2-i/count))
          dot.visible=f>0
          dot.position.set(x*(1-f)+(i-5)*.696*f,y*(1-f)-.868*f,.566)
        })
      }
      if(k===2)a.box(0,1.055,.171,2.812,.183,.053,gold,2,'一把十支')
      if(k===4){
        const band=a.ring(0,1.042,0,.532,gold,2,'一捆十根',.058)
        band.rotation.x=pi/2
      }
      guessCount(a,n,count)
      result(a,k===0?'10 + 1 = 11':k===4?'10 个一 = 1 个十':'5 + 5 = 10')
    }
  }))
}
const zero=adjust('十的右边为什么要写零',['个位填几',0,9,0],['看数位','试写','比较'],n=>({
  steps:['一颗珠子放在十位，个位一颗也没有。','你把个位写成'+n+'，合起来是'+(10+n)+'。',(n===0?'答对了':'再看空杆')+'，个位写零才能表示十，去掉零只剩一。'],
  demo:a=>{
    frame(a,-2.13,10,0)
    frame(a,2.13,10+n,1)
    a.ring(-1.452,-.236,0,.472,gold,2,'个位没有珠子')
    a.ring(2.808,-.236,0,.472,n?red:green,2,'个位试拨的结果')
    result(a,'10 '+(n?'≠':'=')+' '+(10+n))
  }
}))

const reading=['十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十']
function bundle(value:number):Entry{
  const name=reading[value-10],units=value%10,tens=Math.floor(value/10)
  return adjust('小棒接着数 · '+name,['合起来是几',10,20,value],['先数十','接着数','读一读'],n=>({
    steps:[value===18?'把散开的小棒一根根排好，先找十根。':'先把十根捆成一捆，从十开始数。',
      (units?'还有'+units+'根散棒，':value===20?'余下十根又能捆成一捆，':'没有散棒，')+'你填了'+n+'。',
      (n===value?'答对了':'再看两根数位杆')+'，'+tens+'个十'+(units?'和'+units+'个一':'')+'写成'+value+'，读作'+name+'。'],
    demo:a=>{
      for(const i of range(value)){
        const group=i<10||value===20
        const x=-4.219+i%10*.418,y=i<10?1.683:.078
        const rod=a.drum(x,y,0,.094,1.326,group?green:gold,0,'小棒'+(i+1))
        const theta=(i%10)*2*pi/9
        const base=i<10?-3.546:-1.395
        a.animate(0,t=>rod.rotation.z=value===18?.49*Math.cos(i*2)*(1-t):0)
        a.move(rod,1,group?[base+(i%10?.321*Math.sin(theta):0),.697,i%10?.321*Math.cos(theta):0]:[-2.777+(i-10)*.291,.697,0],.114)
      }
      for(const i of range(tens)){
        const tie=a.ring(i===0?-3.546:-1.395,.697,0,.442,cream,1,'满十捆起来',.049)
        tie.rotation.x=pi/2
        a.animate(1,t=>tie.visible=t>.887)
      }
      frame(a,2.151,value,2)
      guessCount(a,n,value)
      result(a,value+'　'+name)
    }
  }))
}
function write(value:number,spoken=false):Entry{
  const tens=Math.floor(value/10),units=value%10
  return adjust((spoken?'听口令摆数 · ':'看捆数写数 · ')+reading[value-10],['摆出的数',10,20,value],['看十位','看个位','合起来'],n=>({
    steps:[(spoken?'听口令，':'数一数，')+tens+'个十，十位写'+tens+'。','还有'+units+'个一，你摆成了'+n+'。',(n===value?'答对了':'检查右边的个位')+'，'+(units?'个位写'+units:'个位上没有珠子，要写零')+'，读作'+reading[value-10]+'。'],
    demo:a=>{
      if(spoken){
        const pupil=a.actor(-2.191,.627,sky,0,'发出口令',1.053)
        a.animate(0,t=>pupil.rotation.y=.361*t)
        a.label('1 个十　7 个一',[-2.19,2.139],0,.461)
      }else sticks(a,-2.23,value,0)
      frame(a,2.133,n,1)
      for(const j of [0,1]){
        const v=j?units:tens
        const ring=a.ring(1.455+j*1.356,-1.29,.422,.422,(j?n%10:Math.floor(n/10))===v?green:red,2,'应写'+v,.034)
        a.animate(2,t=>ring.scale.set(1.327*t,t,1))
      }
      result(a,'十位 '+tens+'　个位 '+units+'　→　'+value)
    }
  }))
}
export const countTeens:Entry[]=[
  ...range(5).map(objects),zero,...range(11).map(i=>bundle(i+10)),
  write(11),write(15),write(20),write(17,true)
]
