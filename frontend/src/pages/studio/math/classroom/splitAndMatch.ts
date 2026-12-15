import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {gold,green,red,sky,cream,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {prop} from './storiesFive.ts'

function partner(a:Stage,name:string,x:number,y:number){
  if(name==='凳子'){
    const g=a.group(x,y,0,0,'一张凳子')
    g.add(a.drum(0,.276,0,.53,.157,wood))
    for(const dx of [-1,1])for(const dz of [-1,1])g.add(a.rod([dx*.241,.211,dz*.241],[dx*.317,-.402,dz*.317],.069,gold))
    g.rotation.x=.418;g.rotation.y=.393
    return g
  }
  if(name==='木头'){
    const g=a.group(x,y,0,0,'一根木头')
    g.add(a.drum(0,0,0,.311,1.264,wood),a.drum(0,.632,0,.262,.015,cream))
    for(const r of [.121,.209]){
      const ring=a.ring(0,.647,0,r,wood,0,'',.014)
      ring.rotation.x=pi/2;g.add(ring)
    }
    g.rotation.set(.488,-.394,-1.218)
    return g
  }
  return item(a,name,x,y,0)
}
function match(name:string,l:number,r:number,hint:string):Entry{
  const top=name==='小鹿'?'小鸟':'小熊',pairs=Math.min(l,r)
  return adjust('最多配几对 · '+top+'和'+name,['我猜能配几对',1,5,pairs],['先估计','排两行','看空位'],n=>({
    steps:[hint+'，每个只能用一次。','你估计有'+n+'对，把上面的'+top+'和下面的'+name+'一一对齐。',(n===pairs?'猜对了':'数一数连线')+'，能配成'+pairs+'对，'+(l===r?'两行同样多。':(l>r?top:name)+'多一个。')],demo:a=>{
      const X=(i:number)=>(i-(Math.max(l,r)-1)/2)*1.726
      for(const i of range(Math.max(l,r))){
        if(i<l){
          const g=item(a,top,(i-(l-1)/2)*1.402,1.422+Math.cos(i*2)*.284,0)
          a.move(g,1,[X(i),1.357,0],.32)
        }
        if(i<r){
          const g=partner(a,name,(i-(r-1)/2)*1.494,-.814+.196*Math.sin(i*3.244))
          if(name==='苹果')g.position.set((i-1)*.475,i===1?-.526:-.863,i===1?-.471:.231)
          a.move(g,1,[X(i),-.826,0],.266)
        }
        if(i<pairs){
          const rod=a.drum(X(i),.319,.331,.048,.655,green,2,'第'+(i+1)+'对')
          a.animate(2,t=>rod.scale.y=Math.max(0,Math.min(1,t*pairs-i)))
        }else a.ring(X(i),l>r?1.357:-.826,.548,.768,red,2,'单独剩下的',.045)
      }
      for(const i of range(n))a.ball((i-(n-1)/2)*.587,2.429,0,.127,gold,1,'我猜的对数')
      result(a,l+(l===r?' = ':l>r?' > ':' < ')+r+'　配成 '+pairs+' 对')
    }
  }))
}
const fly=adjust('小鸟飞走 · 第几只和剩几只',['从右边数第几只',1,5,2],['从右看','换方向','数留下的'],n=>({
  steps:['树枝上站着五只鸟，请从右边开始数。','右边第'+n+'只就是左边第'+(6-n)+'只，给它套上圈。','圈里的这一只飞走了，还剩四只。换个位置飞走一只，剩下的只数也一样。'],demo:a=>{
    a.rod([-4.211,-.851,0],[4.241,-.851,0],.103,wood,0,'同一根树枝')
    for(const i of range(5)){
      const x=(2-i)*1.622
      const g=item(a,'小鸟',x,-.125,0)
      a.label(String(i+1),[x,-1.468],0,.421)
      if(i<n){
        const mark=a.ball(x,.858,0,.133,gold,1,'从右边数第'+(i+1)+'只')
        a.animate(1,t=>mark.visible=t*n>i)
      }
      if(i===n-1){
        a.ring(x,-.125,.328,.706,gold,1,'这一只飞走')
        a.move(g,2,[x*.587,1.944,-.207],.483)
        a.animate(2,t=>g.rotation.z=t*.342)
      }else{
        const dot=a.ball(x,-1.031,.318,.151,green,2,'还在树枝上')
        a.animate(2,t=>dot.scale.setScalar(t))
      }
    }
    result(a,'5 只飞走 1 只，剩 4 只')
  }
}))
function pawn(a:Stage,x:number,y:number){
  const g=a.group(x,y,0,0,'一颗棋子')
  g.add(a.drum(0,-.379,0,.426,.135,red),a.solid(new a.T.ConeGeometry(.378,.936,24),red,[0,.057,0],0),a.ball(0,.498,0,.147,gold))
  return g
}
function split(total:number,left:number):Entry{
  const [unit,name]=total===5?['个','麦穗']:total===4?['朵','花']:['颗','棋子']
  const right=total-left
  return adjust('分'+name+' · 左边有'+left+unit,['猜右边有几个',1,total-1,right],['看总数','先分左边','揭开右边'],n=>({
    steps:['共有'+total+unit+name+'，要分成两份，每份都得有。','左边摆了'+left+unit+'，你猜右边有'+n+unit+'。',(n===right?'猜对了':'看看盖子下面')+'，右边有'+right+unit+'，'+left+'和'+right+'能合成'+total+'。'],demo:a=>{
      for(const d of [-1,1]){
        const tray=a.box(2.246*d,-.759,0,4.23,.138,1.217,wood,0,'放一份')
        tray.rotation.x=.203
      }
      for(const i of range(total)){
        const x=(i-(total-1)/2)*1.453
        const g=total===3?pawn(a,x,1.578):prop(a,name,x,1.578,0,false)
        const first=i<left,j=first?i:i-left,width=first?left:right
        a.size(g,.876)
        a.move(g,1,[(first?-2.246:2.246)+(j-(width-1)/2)*1.006,-.087,0],.362)
        const dot=a.ball((i-(total-1)/2)*.616,1.898,0,.186,first?sky:gold,2,'合起来数第'+(i+1)+unit)
        a.animate(2,t=>dot.visible=t*total>i)
      }
      const cover=a.box(2.246,2.003,.632,4.297,1.68,.235,sky,1,'挡住右边这一份')
      a.animate(1,t=>{cover.visible=t>0;cover.position.y=2.003-2.062*Math.min(1,t*1.52)})
      a.animate(2,t=>{cover.scale.y=1-t;if(t===1)cover.visible=false})
      for(const i of range(n))a.ball(2.246+(i-(n-1)/2)*.699,-1.318,0,.157,gold,1,'猜右边的数量')
      result(a,left+' 和 '+right+' 合起来是 '+total)
    }
  }))
}
export const splitAndMatch:Entry[]=[
  match('苹果',3,3,'桌后还有一个被挡住一部分的苹果'),
  match('凳子',3,3,'给每只小熊找一张凳子'),
  match('木头',3,4,'除了小熊扛着的木头，还要算上地上那一根'),
  match('小鹿',5,4,'数清空中的鸟和草地上奔跑的鹿'),fly,
  ...[5,4,3].flatMap(total=>range(total-1).map(i=>split(total,i+1)))
]
