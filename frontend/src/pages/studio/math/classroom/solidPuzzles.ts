import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,red,cream,navy,range} from './stage.ts'

// 每个坐标代表一块实体。先列底层，再列高一层的块，第三个坐标越大越靠近观察者。
const piles=[
  [[0,0,-1],[0,0,0],[0,0,1],[0,1,0]],
  [[-1,0,0],[0,0,0],[1,0,0],[-1,1,0],[1,1,0]],
  [[0,0,0],[0,0,1],[1,0,0],[0,1,0]],
  [[0,0,0],[0,0,1],[1,0,0]],
  [[0,0,0],[0,0,1],[1,0,0],[0,1,1]],
  [[0,0,0],[0,0,1],[1,0,0],[1,0,1],[0,1,0]],
]
function explode(a:Stage,k:number,guess:number){
  const data=piles[k],total=data.length
  const w=k===4?1.68:1.082,h=k===4?.592:1.082
  const center=(j:number)=>Math.max(...data.map(p=>p[j]))/2+Math.min(...data.map(p=>p[j]))/2
  const stack=a.group(-1.659,.584,0,0,'转动看底层')
  for(const [i,[x,y,z]] of data.entries()){
    const u=(x-center(0))*w,v=(y-center(1))*h,t=(z-center(2))*1.069
    const block=a.box(u,v,t,w-.037,h-.034,1.032,y?gold:sky,0,'第'+(i+1)+'块')
    stack.add(block)
    a.animate(1,r=>{
      block.position.set(u*(1+.272*r),v*(1+.628*r),t*(1+.286*r))
    })
    const px=1.445+i%3*1.089,py=.992-Math.floor(i/3)*1.218
    const copy=a.box(px,py,0,k===4?.994:.73,k===4?.357:.726,.631,y?gold:sky,2,y?'上层一块':'底层一块')
    copy.rotation.set(.278,-.341,0)
    a.animate(2,r=>copy.scale.setScalar(Math.max(0,Math.min(1,r*total-i))))
  }
  a.actions.push((s,t)=>{
    const u=s===0?0:s===1?t:1-.719*t
    stack.rotation.set(.347+.553*u,-.442+.813*u,0)
  })
  for(const i of range(guess))a.ball(1.206+.567*i,2.12,0,.174,cream,0,'猜的块数')
  a.label('我猜 '+guess+' 块',[2.538,-1.417],0,.434)
  result(a,'一共 '+total+' 块，'+(guess===total?'猜对了':'再看一遍'))
}
function check(k:number,hint:string):Entry{
  const n=piles[k].length
  return adjust((k<4?'判断是否四块 · 第'+(k+1)+'堆':'看图数块 · '+(k===4?'扁长积木':'方形积木')),['猜有几块',2,6,n],['先猜','分层看','清点'],g=>({
    steps:['你猜有'+g+'块，先看看哪些面连在同一块上。',hint+'。',(g===n?'猜对了，':'再核一遍，')+'实际是'+n+'块，'+(n===4?'正好四块。':n>4?'比四块多一块。':'比四块少一块。')],demo:a=>explode(a,k,g)
  }))
}
const gaps=[[0,1,2,5],[1,2],[1],[0,1,2]]
const upper=[gaps[2],gaps[3],gaps[0],gaps[1]]
function join(a:Stage,i:number,k:number){
  const top=upper[i],bottom=range(9).filter(j=>!gaps[k].includes(j))
  const correct=top.length===gaps[k].length
  const board=a.group(0,.554,0,0,'三行三列，空格待填')
  board.rotation.set(1.048,-.117,0)
  for(const j of range(9)){
    const x=(j%3-1)*1.021,z=(Math.floor(j/3)-1)*1.021
    board.add(a.box(x,-.509,z,.982,.116,.982,navy))
    for(const row of [0,1]){
      const indexes=row?bottom:top
      if(!indexes.includes(j))continue
      const side=row?1:-1,px=x+side*2.953
      const block=a.box(px,0,z,.961,.849,.961,row?sky:gold,row,'第'+(indexes.indexOf(j)+1)+'块')
      board.add(block)
      a.actions.push((s,t)=>{
        const f=s===2&&correct?t:0
        block.scale.setScalar(row?s===0?0:s===1?t:1:1)
        block.position.set(x+(px-x)*(1-f),row?0:3.85*f*(1-f),z)
      })
    }
  }
  for(const i of range(top.length+bottom.length)){
    const dot=a.ball((i-5)*.538,-1.658,0,.157,i<top.length?gold:i>=9?red:sky,2,'合起来第'+(i+1)+'块')
    a.animate(2,t=>dot.scale.setScalar(Math.min(1,Math.max(0,t*(top.length+bottom.length)-i))))
  }
  result(a,top.length+' + '+bottom.length+' = '+(top.length+bottom.length)+' 块')
}
function match(i:number):Entry{
  const x=upper[i].length
  return adjust('拼成九格 · 从上排第'+(i+1)+'堆出发',['下排第几堆',1,4,[3,4,1,2][i]],['上排','下排','查缺口'],n=>{
    const k=n-1,y=9-gaps[k].length
    return {steps:['上排这一堆有'+x+'块，目标是三行，每行三块。','下排第'+n+'堆有'+y+'块，还空着'+(9-y)+'格。',x+y===9?'正好填满九格，空位的形状也吻合。':x+y>9?'多出'+(x+y-9)+'块，换一堆少些的。':'还少'+(9-x-y)+'块，换一堆多些的。'],demo:a=>join(a,i,k)}
  })
}
export const solidPuzzles:Entry[]=[
  check(0,'底下前后排了三块，中间一块上面又加一块'),
  check(1,'底下并排三块，上面左右各一块'),
  check(2,'前面一块，后面两块，左后那块还托着一块'),
  check(3,'两块在后面，一块在前面，三块在同一层'),
  check(4,'左前方上下两块，后面横着两块，左后那块露出的一小角也要数'),
  check(5,'底层两排，每排两块，左后方还有一块放在上面'),
  ...range(4).map(match),
]
