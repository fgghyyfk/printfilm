import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {red,gold,green,sky,navy,cream,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {animal,bird} from './courtyard.ts'

function passenger(a:Stage,name:string){
  if(name==='熊猫')return animal(a,name,0,0,0)
  if(name==='天鹅')return bird(a,'白鹅',0,0,0)
  if(name==='小虎'||name==='小猫'){
    const g=animal(a,name,0,0,0)
    for(const d of [-1,1]){
      g.add(a.solid(new a.T.ConeGeometry(.132,.318,3),name==='小猫'?cream:gold,[d*.247,.622,0],0))
      for(const j of [0,1])g.add(a.rod([d*.165,.193-j*.056,.327],[d*.485,.191-j*.104,.337],.014,cream))
    }
    if(name==='小虎')for(const j of [-1,0,1])g.add(a.box(j*.091,.53,.257,.051,.145,.046,navy))
    return g
  }
  return item(a,name,0,0,0)
}
function board(name:string,x:number,y:number):Entry{
  const total=x+y
  return adjust('按得数上车 · '+name+'的车票',['试坐几号车',12,15,total],['验票','上车','查车号'],n=>({
    steps:[name+'的车票上写着'+x+'加'+y+'。','把车票上的两排珠子接起来，试坐'+n+'号车。',(total===n?'坐对了，':'需要换车，')+x+'加'+y+'得'+total+'，应该坐'+total+'号车。'],demo:a=>{
      const pos=(k:number)=>(k-13.5)*2.235
      for(const k of range(4)){
        const u=pos(k+12),g=a.group(u,1.22,0,0,(k+12)+'号车')
        g.add(a.box(0,0,0,2.011,1.181,1.086,gold),a.box(0,.193,.55,1.821,.579,.107,navy))
        for(const d of [-1,1]){
          const wheel=a.drum(d*.638,-.612,.417,.229,.345,navy)
          wheel.rotation.x=pi/2;g.add(wheel)
        }
        a.label(String(k+12),[u,2.231,.164],0,.462)
      }
      const p=a.size(passenger(a,name),.727)
      p.position.set(-3.531,-.977,.214)
      a.move(p,1,[pos(n),1.394,1.041],.473)
      for(const i of range(total)){
        const b=a.ball(-.939+(i<x?i:i-x)*.414,i<x?-.611:-1.231,.122,.171,i<x?green:sky,0,'车票第'+(i+1)+'颗')
        a.move(b,1,[(i-(total-1)/2)*.556,-.919,.247])
      }
      a.ring(pos(total),2.22,.332,.473,green,2,'正确车号',.042)
      if(total!==n)a.rod([pos(n),.253,.483],[pos(total),.253,.483],.044,red,2,'换到圈出的车')
      result(a,x+' + '+y+' = '+total+'    '+total+' 号车')
    }
  }))
}
function balance(x:number,y:number,z:number,reverse=false):Entry{
  const sum=x+y,left=reverse?z:sum,right=reverse?sum:z
  const expr=x+' + '+y,one=reverse?String(z):expr,two=reverse?expr:String(z)
  const sign=Math.sign(left-right),word=['小于','等于','大于']
  return adjust('计数盘比大小 · '+one+' ○ '+two,['1小于 2等于 3大于',1,3,2+sign],['算一算','等量砝码','比较'],n=>({
    steps:[x+'加'+y+'得'+sum+'。','每个砝码一样重，左右各放相应数量，你选的是'+word[n-1]+'。',(n===sign+2?'选对了，':'看两盘高低，')+left+word[sign+1]+right+'，'+(sign===0?'两盘一样高。':'砝码多的一侧低。')],demo:a=>{
      a.box(0,-1.586,0,1.253,.249,.931,wood,0,'底座')
      a.drum(0,-.968,0,.119,1.067,cream,0,'支架')
      const beam=a.box(0,-.592,0,6.381,.131,.255,sky,0,'横梁')
      const tilt=(t:number)=>sign*.147*t
      a.animate(2,t=>beam.rotation.z=tilt(t))
      for(const d of [-1,1]){
        const addition=reverse?d===1:d===-1
        const g=a.group(d*2.541,-.517,0,addition?0:1,d<0?'左盘':'右盘')
        g.add(a.drum(0,0,0,1.221,.117,wood))
        const value=d<0?left:right
        for(const i of range(value)){
          const chip=a.drum((i%5-2)*.429,.261+Math.floor(i/5)*.381,0,.186,.318,addition?i<x?gold:green:sky)
          g.add(chip)
          a.animate(addition?0:1,t=>chip.visible=t*value>=i)
        }
        a.animate(2,t=>g.position.set(d*2.541*Math.cos(tilt(t)),-.517+d*2.541*Math.sin(tilt(t)),0))
        a.label(addition?expr:String(z),[d*2.541,2.248],addition?0:1,.48)
      }
      for(const d of [-1,1]){
        const open=n===2?.115:.209
        a.rod([-.236,1.013+(n===1?0:d*open),.182],[.236,1.013+(n===3?0:d*open),.182],.039,cream,1,'试选'+word[n-1])
      }
      a.ring(0,1.013,.158,.484,n===sign+2?green:red,2,'检验符号',.042)
      result(a,one+' '+['<','=','>'][sign+1]+' '+two)
    }
  }))
}
function missing(known:number,total:number,first=false):Entry{
  const want=total-known
  return adjust('补齐空位 · '+(first?'□ + '+known:known+' + □')+' = '+total,['试填的加数',1,10,want],['看总数','放珠子','查空位'],n=>({
    steps:['一共要摆'+total+'颗，已知的加数是'+known+'。','把'+n+'颗金珠放到'+(first?'前面':'后面')+'，现在共有'+(known+n)+'颗。',n===want?'正好填满，空格里写'+n+'。':(n>want?'多了':'少了')+Math.abs(n-want)+'颗，应该填'+want+'。'],demo:a=>{
      const u=(i:number)=>(i%10-4.5)*.827,v=(i:number)=>1.586-Math.floor(i/10)*1.429
      for(const i of range(total)){
        a.box(u(i),v(i),-.255,.768,.806,.244,navy,0,'总数中的第'+(i+1)+'个空位')
        if(first?i>=want:i<known)a.ball(u(i),v(i),.124,.299,sky,0,'已知加数')
        else a.ring(u(i),v(i),.254,.352,green,2,'要求的部分',.036)
      }
      for(const j of range(n)){
        const i=first?j:j+known,x=(j-4.5)*.827
        const dot=a.ball(x,-1.184,0,.294,gold,1,'试填的第'+(j+1)+'颗')
        a.move(dot,1,j<want?[u(i),v(i),.124]:[x,-1.184,.293],.344)
        if(j>=want)a.ring(x,-1.184,.372,.359,red,2,'放不进去',.034)
      }
      segment(a,-4.071,-4.071+want*.807,-1.682,2,green,'一共要补'+want+'颗')
      result(a,(first?want:known)+' + '+(first?known:want)+' = '+total)
    }
  }))
}
export const carryPuzzles:Entry[]=[
  board('大象',5,9),board('熊猫',7,7),board('小猴',6,9),board('小鹿',6,6),board('松鼠',7,8),
  board('天鹅',6,7),board('小猫',4,8),board('兔子',8,7),board('小虎',9,4),
  balance(9,4,13),balance(7,9,15),balance(4,6,11),balance(6,7,12),balance(8,5,14),balance(9,8,16),
  balance(4,8,13,true),balance(3,9,14),balance(7,6,12),balance(5,7,11,true),balance(6,5,12),balance(3,8,11),
  missing(6,15),missing(5,13),missing(4,13),missing(5,11),missing(4,12),missing(2,11),
  missing(7,16),missing(9,12),missing(3,11,true),missing(6,13),missing(8,15),missing(4,14,true)
]
