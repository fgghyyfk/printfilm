import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,range,red,sky} from './stage.ts'

type Trace='横行'|'首列'|'斜边'
function locate(a:Stage,add:boolean,trace:Trace,row:number,col:number){
  const x=(i:number)=>-4.192+.369*i,y=(j:number)=>2.197-.369*j
  for(const j of range(11)){
    for(const i of range(j+1)){
      const focus=trace==='横行'?j===row:trace==='首列'?i===0:i===j
      const selected=j===row&&i===col
      const expr=add?(j-i)+'+'+i:j+'−'+i
      const cell=a.box(x(i),y(j),0,.338,.338,.166,selected?gold:focus?green:add?blue:navy,0,expr+'='+ (add?j:j-i))
      if(focus)a.animate(0,t=>cell.position.z=.214*Math.min(1,Math.max(0,t*11-(trace==='横行'?i:j))))
    }
  }
  const marker=a.ring(x(0),y(trace==='横行'?row:0),.472,.237,cream,0,'所选算式的位置',.036)
  a.move(marker,0,[x(col),y(row),.472])
}

function explain(a:Stage,add:boolean,row:number,col:number){
  const left=add?row-col:row,end=add?row:row-col
  a.label(left+(add?' + ':' − ')+col+' = ?',[2.366,2.146,0],0,.644)
  for(const i of range(10)){
    const x=1.012+i%5*.684,y=1.164-Math.floor(i/5)*.679
    a.ring(x,y,-.114,.299,navy,0,'十格盘',.03)
    if(i>=row)continue
    const changed=i>=row-col
    const g=a.ball(x,y+(changed&&add?.478:0),0,.245,changed?(add?gold:red):sky,changed&&add?1:0,changed?(add?'后添的一颗':'去掉的一颗'):'原来的一颗')
    if(changed)a.move(g,1,[x,y-(add?0:1.39),0],.194)
  }
  const edge=a.box(2.386,.037,0,3.469,.061,.124,add?green:red,1,add?'合并两种颜色':'只数横线上面的')
  a.animate(1,t=>edge.scale.x=t)
  for(const i of range(end)){
    const g=a.box(.691+.379*i,-1.386,.146,.336,.362,.336,green,2,'结果中的一份')
    a.animate(2,t=>g.visible=t*end>i)
  }
  if(!end)a.ring(2.386,-1.374,.121,.249,gold,2,'一颗也没有',.057)
  result(a,left+(add?' + ':' − ')+col+' = '+end)
}

function line(add:boolean,row:number):Entry{
  const name=add?'加法':'减法'
  return adjust(name+'表横看 · '+(add?'和是':'被减数是')+row,[add?'第二个加数':'减去几',0,row,Math.ceil(row/2)],['定位','移珠','找规律'],n=>({
    steps:[(add?'找到和是':'找到第一个数是')+row+'的横行，从最左格起向右走'+n+'格。',
      add?'先放'+(row-n)+'颗蓝珠，再放'+n+'颗黄珠。':'从'+row+'颗里拿走'+n+'颗，红珠移到线下。',
      add?(row-n)+'加'+n+'等于'+row+'，向右走时前面少一，后面多一，总数不变。':row+'减'+n+'等于'+(row-n)+'，同一行里每往右一格，多减一，结果少一。'],
    demo:a=>{locate(a,add,'横行',row,n);explain(a,add,row,n)}
  }))
}
function boundary(add:boolean,diagonal:boolean):Entry{
  const name=add?'加法':'减法',trace=diagonal?'斜边':'首列'
  return adjust(name+'表沿着'+trace+'读',['从零起向下走几行',0,10,diagonal?8:6],['找起点','往下读','归纳'],n=>{
    const col=diagonal?n:0,first=add?n-col:n,answer=add?n:n-col
    return {
      steps:['从表顶的零'+(add?'加':'减')+'零开始，'+(diagonal?'沿着右边的斜边':'沿着第一列')+'向下读。',
        '走了'+n+'行，'+(diagonal?(add?'前面的数始终是零。':'前后两个数总是一样。'):'后面的数始终是零。'),
        first+(add?'加':'减')+col+'等于'+answer+'，'+(diagonal?(add?'零加几就得几。':'相同的两个数相减，得零。'):'一个数'+(add?'加上':'减去')+'零，还是这个数。')],
      demo:a=>{
        locate(a,add,trace,n,col)
        explain(a,add,n,col)
        const arrow=a.rod([diagonal?-3.859:-4.518,2.219,0],[diagonal?-.169:-4.518,-1.476,0],.037,cream,1,'沿'+trace+'的方向')
        a.animate(1,t=>arrow.scale.y=t)
      }
    }
  })
}
export const triangleTen:Entry[]=[
  ...range(10).map(j=>line(true,j+1)),...range(10).map(j=>line(false,j+1)),
  boundary(true,false),boundary(false,false),boundary(true,true),boundary(false,true)
]
