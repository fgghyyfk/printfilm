import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {gold,green,range,red,sky,wood} from './stage.ts'
import {guessCount} from './countTeens.ts'
import {frame,sticks} from './placePictures.ts'

function basic([start,d]:number[],rods=false):Entry{
  const answer=start+d,expr=start+(d>0?'+':'−')+Math.abs(d),max=Math.max(start,answer)
  const why=d===-10?'整组移走，只留下零散的部分':d<0?'只从个位拿走，十位不动':'添到个位，不够十个就不换十'
  return adjust((rods?'看一捆和三根':'看个位口算')+' · '+expr,['得数',0,20,answer],['摆出','移动','读数'],n=>({
    steps:['先摆'+start+'，一整组表示十。',why+'，你填了'+n+'。',(n===answer?'答对了':'再看看留下的部分')+'，'+start+(d>0?'加':'减')+Math.abs(d)+'等于'+answer+'。'],
    demo:a=>{
      const x=(i:number)=>-4.283+(i%10)*.434,y=(i:number)=>i<10?1.534:-.021
      for(const i of range(max)){
        const added=i>=start,removed=d===-10?i<10:i>=answer
        const c=added?green:removed?red:i<10?sky:gold
        const px=added?.967+(i-start)*.639:x(i),py=added?1.668:y(i)
        const name=(i<10?'一整组里的':'个位上的')+'第'+(1+i%10)+'个'
        const one=rods?a.drum(px,py,0,.112,1.027,c,0,name):a.ball(px,py,0,.191,c,0,name)
        if(added)a.move(one,1,[x(i),y(i),0],.444)
        if(removed)a.move(one,1,[.758+i%10*.391,1.36,0],.295)
      }
      const base=a.box(-2.331,.888,0,4.397,.075,.269,wood,0,'第一组有十个')
      if(d===-10)a.move(base,1,[2.518,.714,0],.295)
      for(const i of range(answer)){
        const g=a.box(.817+(i%10)*.364,-.819+Math.floor(i/10)*.406,0,.313,.313,.313,i<10?sky:gold,2,'最后的第'+(i+1)+'个')
        a.animate(2,t=>g.visible=t*answer>i)
      }
      guessCount(a,n,answer)
      result(a,expr+' = '+answer)
    }
  }))
}
function term(minus:boolean,k:number):Entry{
  const roles=minus?['被减数','减数','差']:['加数','加数','和']
  const values=minus?[13,2,11]:[11,2,13]
  const clue=(minus?['原来有','拿走了','还剩']:['原来有','新添了','合起来有'])[k]
  const value=values[k],name=roles[k]
  return adjust((minus?'十三减二':'十一加二')+' · '+value+'的名称',['第几个数',1,3,k+1],['看变化','找位置','说名称'],n=>({
    steps:[minus?'十三颗珠子拿走两颗，还剩十一颗。':'十一颗珠子再加两颗，一共十三颗。',clue+value+'颗，找出这个数，你选了第'+n+'个数。',(n===k+1?'答对了':'再数一遍')+'，'+value+'是'+name+'，在算式中是第'+(k+1)+'个数。'],
    demo:a=>{
      const x=(j:number)=>(j-1)*3.092
      for(const i of range(13)){
        const added=i>=11
        const u=-3.666+i*.609
        const bead=a.ball(added&&!minus?u-.617:u,added&&!minus?2.202:1.413,0,.251,added?gold:sky,0,added?'两颗变化的珠子':'原有且保留的珠子')
        if(added)a.move(bead,0,[minus?u-.617:u,minus?2.202:1.413,0],.192)
        if(k===1?added:k===(minus?0:2)||!added)a.ring(added&&minus?u-.617:u,added&&minus?2.202:1.413,.183,.295,green,2,'这个数表示的部分',.025)
      }
      for(const j of range(3)){
        a.label(String(values[j]),[x(j),.303,0],0,.765)
        a.label(roles[j],[x(j),-1.169,0],2,.49,j===k?'#ffe082':'#ffffff')
        const line=a.rod([x(j),-.187,0],[x(j),-.798,0],.042,j===k?gold:sky,2,roles[j])
        a.animate(2,t=>line.scale.y=t)
      }
      a.label(minus?'−':'+',[-1.546,.303],0,.566)
      a.label('=',[1.546,.303],0,.566)
      const pick=a.ring(x(n-1),.303,.177,.572,n===k+1?green:red,1,'你选的数',.049)
      a.move(pick,2,[x(k),.303,.177],.359)
      result(a,value+' 是'+name)
    }
  }))
}

function map(k:number):Entry{
  const answer=[13,18,3,10][k]
  const title=['从十三根散棒到数位表','十位一和个位八','十二和十六之间','十为什么特别'][k]
  const question=['数出十三根散棒，先圈出十根。','左边是十位，写一，右边是个位，写八。','沿着数尺，从十二走到十六，只数两头之间的数。','十根小棒本来是十个一，捆好就是一个十。'][k]
  const reason=['一捆和三根是十三','一个十和八个一合成十八','十三、十四、十五，一共三个','十是最小的两位数，左边的一表示一个十，右边的零占住个位'][k]
  return adjust('我的知识图 · '+title,['填几',0,20,answer],['找信息','画出来','说一说'],n=>({
    steps:[question,'结合图里的位置和数量，你填了'+n+'。',(n===answer?'答对了':'再看图')+'，'+reason+'。'],
    demo:a=>{
      if(k===2){
        for(const i of range(5)){
          const x=(i-2)*1.772,edge=i===0||i===4
          const dot=a.ball(x,.857,0,.433,edge?red:sky,0,'位置'+(i+12))
          a.label(String(i+12),[x,1.711],0,.496)
          if(edge)a.move(dot,1,[x,-.408,0])
          else a.move(dot,2,[(i-2)*.971,.182,0],.263)
        }
        a.box(0,-.464,0,3.201,.146,.481,green,2,'不含两端的三个数')
      }else if(k===1){
        frame(a,-2.037,18,0)
        sticks(a,2.139,18,1)
        a.box(2.139,-.943,0,3.501,.094,.231,gold,2,'十八根小棒')
      }else{
        for(const i of range(answer)){
          const rod=a.drum(-4.209+i*.381,1.101,0,.113,1.734,i<10?green:gold,0,'第'+(i+1)+'根')
          a.move(rod,1,[i<10?-3.801+i*.279:-.492+(i-10)*.289,.673,.104],.281)
        }
        a.box(-2.541,.683,.313,2.812,.183,.066,wood,1,'十根为一捆')
        frame(a,2.462,answer,2)
      }
      guessCount(a,n,answer)
      result(a,['13 = 10 + 3','10 + 8 = 18','16 − 12 − 1 = 3','1 个十　0 个一'][k])
    }
  }))
}
export const teenFacts:Entry[]=[
  ...[[10,3],[13,-3],[13,-10]].map(v=>basic(v,true)),
  ...range(3).map(i=>term(false,i)),...range(3).map(i=>term(true,i)),
  ...[[10,4],[11,4],[13,5],[14,-10],[15,-4],[18,-5]].map(v=>basic(v)),
  ...range(4).map(map)
]
