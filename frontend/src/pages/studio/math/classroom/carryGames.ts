import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {gold,green,red,sky,cream,wood,navy,range,pi} from './stage.ts'
import {compareTwenty} from './twentySums.ts'
import {flower} from './storiesFive.ts'

function object(a:Stage,name:string,i:number,x:number,y:number,c:number){
  const g=a.group(x,y,0,0,name+'第'+(i+1)+'个')
  if(name==='饼干'){
    const cookie=a.drum(0,0,0,.318,.203,wood)
    cookie.rotation.x=pi/2
    g.add(cookie)
    for(const j of range(5))g.add(a.ball(.203*Math.sin(j*pi*.4),.203*Math.cos(j*pi*.4),.095,.043,navy))
  }else if(name==='水瓶'){
    g.add(a.drum(0,0,0,.218,.682,cream),a.drum(0,0,0,.222,.234,sky),a.drum(0,.409,0,.112,.158,red))
  }else if(name==='三角形'){
    const tile=a.solid(new a.T.CylinderGeometry(.414,.414,.214,3),c,[0,0,0],0)
    tile.rotation.x=pi/2;g.add(tile)
  }else if(name==='方片')g.add(a.box(0,0,0,.602,.602,.246,c))
  else g.add(a.ball(0,0,0,.281,c))
  return g
}
function make(name:string,x:number,y:number):Entry{
  const need=10-x
  return adjust(name+'凑十 · '+x+' 加 '+y,['右边有几个',name==='圆珠'&&x===9?y-1:need,name==='圆珠'&&x===9?y:9,y],['找缺口','移过来','合计'],n=>({
    steps:['左边有'+x+'个'+name+'，离十还差'+need+'个。','从右边的'+n+'个中移过来'+need+'个，右边还剩'+(n-need)+'个。','十加'+(n-need)+'得'+(x+n)+'，所以'+x+'加'+n+'也得'+(x+n)+'。'],demo:a=>{
      const px=(i:number)=>-4.109+i%5*.83,py=(i:number)=>1.675-Math.floor(i/5)*1.206
      for(const i of range(x+n)){
        const first=i<x,j=i-x
        const g=object(a,name,i,first?px(i):.541+j%5*.831,first?py(i):py(j),first?sky:gold)
        if(i>=x&&i<10)a.move(g,1,[px(i),py(i),.198],.495)
        if(i>=10)a.move(g,2,[-2.551+(i-10)*.803,-.933,.143],.227)
        if(i<10)a.box(px(i),py(i),-.364,.775,1.057,.149,navy,0,'十格盘的第'+(i+1)+'格')
      }
      segment(a,-4.419,-.447,-.225,1,green,'凑好的十个')
      const loop=a.ring(-2.47,1.076,.167,2.236,gold,2,'一个十',.027)
      a.animate(2,t=>loop.scale.set(t,.565,1))
      result(a,x+' + '+n+' = 10 + '+(n-need)+' = '+(x+n))
    }
  }))
}
function bees(swap:boolean):Entry{
  return adjust('花丛里的蜜蜂 · '+(swap?'先数右边':'先数左边'),['右边有几只',2,9,5],['分两群','换个顺序','只数一次'],n=>{
    const x=swap?n:9,y=swap?9:n
    return {steps:['左边九只，右边'+n+'只。','先数'+(swap?'右边':'左边')+x+'只，再把另一群'+y+'只接上。',x+'加'+y+'得'+(9+n)+'，交换加数，总数不变。'],demo:a=>{
      for(const d of [-1,1])for(const i of range(4))a.size(flower(a,d*(.891+i*.893),-.957,i%2?red:gold,0),.631)
      for(const i of range(9+n)){
        const left=i<9,j=left?i:i-9,first=left!==swap
        const g=a.group((left?-2.235:2.235)+(j%3-1)*1.241,2.145-Math.floor(j/3)*1.022,0,0,(left?'左':'右')+'边第'+(j+1)+'只')
        g.add(a.ball(0,0,0,.226,gold),a.ball(.212,0,0,.163,navy),a.ball(.292,.018,.12,.043,cream),a.ball(-.208,0,0,.13,navy))
        for(const d of [-1,1]){
          const wing=a.ball(d*.117,.221,0,.139,cream)
          wing.scale.y=1.433;g.add(wing)
          a.animate(0,t=>wing.rotation.z=-d*(.364+.359*Math.sin(6*pi*t)))
        }
        a.move(g,1,[(j-((first?x:y)-1)/2)*.949,first?1.761:.39,.121],.207)
        a.ball((j+(first?0:x)-(8+n)/2)*.467,-1.614,.189,.151,first?sky:gold,2,'合起来的第'+(j+(first?0:x)+1)+'只')
      }
      result(a,x+' + '+y+' = '+(x+y)+' 只')
    }}
  })
}
function dial(x:number,options:number[],wheel=false):Entry{
  const m=options.length
  return adjust((wheel?m+'边形转盘':'移动加数')+' · '+x+' 加几',['从第几个位置取数',1,m,1],['固定一个数','取另一个数','求和'],n=>{
    const y=options[n-1]
    return {steps:['固定的加数是'+x+'。','移到第'+n+'个位置，读到'+y+'。',x+'加'+y+'得'+(x+y)+'，'+(x+y>=10?'把十个合成一组，另外有'+(x+y-10)+'个。':'还没凑到十。')],demo:a=>{
      const angle=(i:number)=>2*pi*(i-(m%2?0:.5))/m
      const px=(i:number)=>wheel?-2.043+1.732*Math.sin(angle(i)):(i-(m-1)/2)*.793
      const py=(i:number)=>wheel?.417+1.732*Math.cos(angle(i)):1.283
      for(const [i,v] of options.entries()){
        if(wheel)a.rod([px(i),py(i),-.345],[px((i+1)%m),py((i+1)%m),-.345],.042,sky,0,'相邻两角')
        const cell=a.drum(px(i),py(i),-.097,.361,.327,navy,0,'第'+(i+1)+'个数是'+v)
        cell.rotation.x=pi/2
        a.label(String(v),[px(i),py(i),.179],0,.353)
      }
      const cx=wheel?-2.043:px(0),cy=wheel?.417:2.293
      a.label(x+' +',[cx,cy,.442],0,.434,'#ffe18f')
      if(wheel){
        const pointer=a.group(cx,cy,0,1,'转到第'+n+'个角')
        pointer.add(a.rod([0,.379,0],[0,1.159,0],.062,gold),a.ball(0,1.201,0,.126,red))
        a.animate(1,t=>pointer.rotation.z=pi/2-t*(pi/2+angle(n-1)))
      }else{
        const rail=a.box(cx,1.885,0,.651,.079,.164,gold,1,'加数和它对齐')
        a.move(rail,1,[px(n-1),1.885,0],.175)
      }
      a.ring(px(n-1),py(n-1),.186,.401,gold,1,'取出'+y,.032)
      for(const i of range(x+y)){
        const u=wheel?.719+i%5*.803:-3.365+i%10*.747,v=wheel?1.959-Math.floor(i/5)*.931:.124-Math.floor(i/10)*.937
        const b=a.ball(u,v,.214,wheel?.249:.222,i<x?sky:gold,2,'第'+(i+1)+'个')
        a.animate(2,t=>b.visible=t*(x+y)>=i)
      }
      result(a,x+' + '+y+' = '+(x+y))
    }}
  })
}
const stairs=adjust('九加几的点阵 · 每行多一颗',['观察第几行',1,9,6],['看蓝点','圈十','找变化'],n=>({
  steps:['九行里，每行都有九个蓝点。','第'+n+'行有'+n+'个黄点，拿第一个和九个蓝点合成十。','十加'+(n-1)+'得'+(n+9)+'，多一个黄点，和就多一。'],demo:a=>{
    const y=2.221-(n-1)*.46
    for(const j of range(9))for(const i of range(10+j)){
      const dot=a.ball(-3.865+i*.414,2.221-j*.46,0,.144,i<9?sky:gold,i<9?0:1,'第'+(j+1)+'行第'+(i+1)+'颗')
      if(i>=9)a.animate(1,t=>dot.visible=t*(j+1)>i-9)
      if(j===n-1)a.move(dot,2,[dot.position.x+(i>=10?.163:0),y,.401])
    }
    const ring=a.ring(-2.009,y,.38,2.115,cream,2,'十个一组',.022)
    a.animate(2,t=>ring.scale.set(t,.114,1))
    a.label(String(9+n),[4.181,y],2,.367)
    result(a,'9 + '+n+' = '+(9+n))
  }
}))
const cells=[4,0,2,7,5,8,3,10,6,9]
export const carryGames:Entry[]=[
  make('方片',9,8),make('三角形',9,3),
  make('圆珠',9,5),make('圆珠',9,7),make('圆珠',9,9),
  dial(9,[2,4,5,7,0,1,9,8,10,6,3]),bees(false),bees(true),stairs,
  compareTwenty(9,5,15),compareTwenty(9,3,12),compareTwenty(9,10,20),
  compareTwenty(9,8,16),compareTwenty(9,6,16),compareTwenty(9,9,17),
  make('饼干',7,4),make('水瓶',6,5),make('圆珠',7,6),make('圆珠',6,6),make('圆珠',8,4),
  dial(8,[2,4,8,5,6,3,9,7],true),dial(7,[5,4,7,9,6,8],true),dial(6,[7,5,9,6,8],true),
  ...[8,3,4,5].map(x=>dial(x,cells))
]
