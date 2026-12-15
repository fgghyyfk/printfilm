import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,red,gold,blue,violet,cream,wood,range,pi} from './stage.ts'

function polygon(a:Stage,points:number[][],x:number,y:number,c:number,s:number,note:string){
  const shape=new a.T.Shape(points.map(([u,v])=>new a.T.Vector2(u,v)))
  return a.solid(new a.T.ExtrudeGeometry(shape,{depth:.169,bevelEnabled:false}),c,[x,y,0],s,note)
}
function circle(a:Stage,x:number,y:number,r:number,c:number,s:number,note:string){
  const disc=a.drum(x,y,.084,r,.166,c,s,note)
  disc.rotation.x=pi/2
  return disc
}
const kinds=['长方形','圆','平行四边形','正方形','三角形','所有拼片']
const totals=[7,5,1,3,6,22]
function separate(a:Stage,kind:number){
  let index=0
  function place(o:ReturnType<Stage['box']>,type:number){
    if(type!==kind&&kind!==5){
      a.animate(1,t=>o.scale.setScalar(1-.328*t))
      return
    }
    const k=index++,cols=Math.min(totals[kind],11)
    const x=(k%cols-(cols-1)/2)*(cols>7?.801:1.154)
    const y=cols>7?-.198-Math.floor(k/11)*.964:-.882
    const {x:u,y:v}=o.position
    a.actions.push((s,t)=>{
      const f=s===2?t:0
      o.position.set(u+(x-u)*f,v+(y-v)*f,.089+.521*(s===0?0:s===1?t:1))
      o.scale.setScalar(s===1?1+.17*t:s===2?1.17+((cols>7?.57:.814)-1.17)*t:1)
    })
    a.label(String(k+1),[x,y-.538],2,.27)
  }
  for(const i of range(4)){
    const x=-4.169+i*1.041
    if(i===3)place(a.box(x,1.527,0,.776,.776,.178,blue,0,kinds[3]),3)
    else{
      place(a.box(x,1.395,0,.776,.512,.178,sky,0,kinds[0]),0)
      place(a.box(x+.52,1.337,0,.264,.113,.133,wood,0,kinds[0]),0)
    }
    place(circle(a,x,.855,.269,gold,0,kinds[1]),1)
  }
  place(circle(a,.21,2.153,.208,cream,0,kinds[1]),1)
  place(polygon(a,[[-.431,-.214],[.431,-.214],[0,.214]],.21,1.726,blue,0,kinds[4]),4)
  place(a.box(.21,1.189,0,.637,.637,.147,green,0,kinds[3]),3)
  place(a.box(.21,.545,0,.416,.636,.156,sky,0,kinds[0]),0)
  const body=polygon(a,[[0,.373],[.373,0],[0,-.373],[-.373,0]],1.614,1.866,green,0,kinds[3])
  place(body,3)
  place(polygon(a,[[-.187,.373],[.187,0],[-.187,-.373]],1.428,1.493,cream,0,kinds[4]),4)
  place(polygon(a,[[-.746,-.373],[.746,-.373],[0,.373]],2.36,1.866,red,0,kinds[4]),4)
  place(polygon(a,[[-.746,.373],[.746,.373],[0,-.373]],2.682,1.12,gold,0,kinds[4]),4)
  place(polygon(a,[[-.518,-.259],[.518,-.259],[0,.259]],3.428,1.234,violet,0,kinds[4]),4)
  place(polygon(a,[[-.373,-.186],[.373,-.186],[0,.186]],2.682,.56,sky,0,kinds[4]),4)
  place(polygon(a,[[-.556,.183],[.192,.183],[.556,-.183],[-.192,-.183]],3.754,.79,wood,0,kinds[2]),2)
  result(a,kinds[kind]+'  '+index+' 块')
}
function classify(i:number):Entry{
  const tips=['看看车厢之间的短条，别漏了人物下方的长条','找车轮和人物头部','找尾部那块斜着的四边形','找车头、人物上身和斜放的绿色方块','看人物的帽子和右边的拼图','分别数出小车十一块、人物四块、右图七块']
  return ['看图数拼片 · '+kinds[i],'先看全图 按拼片分类，正方形单列，长方形和平行四边形也分开数。','挑出来 '+tips[i]+'。','排开数 按这种分法，'+kinds[i]+'共'+totals[i]+'块。',a=>separate(a,i)]
}
function wheels(a:Stage,n:number){
  for(const i of range(4)){
    const x=(i%2-.5)*4.36,y=1.82-Math.floor(i/2)*1.816
    const track=a.box(x,y-.844,0,4.031,.043,.24,green,2,'四个轮子齐了')
    a.animate(2,t=>track.scale.x=t)
    for(const j of range(4)){
      const k=i*4+j,px=x+(j-1.5)*.994
      a.box(px,y+(j===3?.153:0),0,.769,j===3?.763:.457,.38,j===3?blue:sky,0,'每辆四个位置')
      if(j!==3)a.box(px+.495,y-.02,0,.223,.099,.119,wood,0,'连接条')
      a.ring(px,y-.524,.113,.276,cream,0,'轮位',.023)
      const disc=circle(a,px,y-.524,.242,k<n?gold:red,k<n?1:2,k<n?'已经有的圆':'还要补的圆')
      a.move(disc,k<n?1:2,[px,y-.524,.194],-.643)
    }
  }
  result(a,'16 − '+n+' = '+(16-n))
}
function join(mode:number):Entry{
  const names=['长方形','大三角形','平行四边形']
  const shapes=[
    [[[-.92,-1.428],[.92,-1.428],[-.92,1.428]],[[.92,1.428],[-.92,1.428],[.92,-1.428]]],
    [[[-2.071,-1.035],[0,-1.035],[0,1.035]],[[2.071,-1.035],[0,-1.035],[0,1.035]]],
    [[[-1.72,.903],[1.383,.903],[-1.383,-.903]],[[1.72,-.903],[-1.383,-.903],[1.383,.903]]],
  ][mode]
  const hints=['对齐最长的边，使外面有四个直角','让同样长的一条直角边贴在一起，两条底边排成直线','把第二块转半圈，沿同样长的斜边靠拢']
  return ['两个全等三角形 · 拼成'+names[mode],'取两块 看看这两块三角形的大小和形状。','试拼 '+hints[mode]+'。','查边 拼成了'+names[mode]+'，中间相接的边不算外面的边。',a=>{
    for(const [i,points] of shapes.entries()){
      const tile=polygon(a,points,i?2.144:-2.144,.312,i?gold:sky,0,'一块三角形')
      if(i)a.animate(1,t=>tile.rotation.z=(1-t)*pi)
      a.move(tile,2,[0,.312,0],.216)
    }
    result(a,'两块拼成'+names[mode])
  }]
}
export const reviewShapes:Entry[]=[
  ...range(6).map(classify),
  adjust('拼四辆小车 · 九个车轮还缺几个',['已有的圆片',5,16,9],['看图','先装已有的','补空位'],n=>({
    steps:['一辆有四个轮位，四辆一共有十六个。','把已有的'+n+'个圆片逐个装上去。','再数空位，还需'+(16-n)+'个圆片。'],demo:a=>wheels(a,n)
  })),
  join(0),join(1),join(2)
]
