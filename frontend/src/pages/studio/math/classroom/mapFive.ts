import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,red,green,cream,navy,wood,range} from './stage.ts'
import {animal} from './courtyard.ts'
import {item} from './matchPictures.ts'
import {prop} from './storiesFive.ts'

function two(a:Stage,n:number,x:number,y:number,s:number){
  if(n===0)return animal(a,'熊猫',x,y,s)
  if(n===1)return item(a,'苹果',x,y,s)
  const g=a.group(x,y,0,s,'一个杯子')
  g.add(a.drum(0,0,0,.451,.893,cream),a.drum(0,.453,0,.38,.014,wood),a.ring(.475,.014,0,.267,cream,0,'',.073))
  g.rotation.x=.416
  return g
}
function trial(a:Stage,n:number){
  for(const i of range(n))a.ball((i-(n-1)/2)*.635,-1.473,.03,.156,gold,1,'我选了'+n)
  if(!n)a.ring(0,-1.473,.03,.224,gold,1,'我选了零',.038)
}
function pair(k:number):Entry{
  const names=['熊猫','苹果','杯子']
  return adjust('找相同的数 · 从'+names[k]+'开始',['每种物品有几个',0,5,2],['数实物','换一组','一一对应'],n=>({
    steps:['数一数图里的'+names[k]+'。','换成'+names[(k+1)%3]+'，你认为每种都有'+n+'个。',(n===2?'答对了':'再配一配')+'，还有一对'+names[(k+2)%3]+'，这三种都能用二表示。'],demo:a=>{
      for(const j of range(3))for(const d of [-1,1]){
        const g=two(a,(k+j)%3,(j-1)*2.784+.562*d,.544+.784*d,j)
        a.move(g,j,[(j-1)*2.784,.544+.784*d,0],.301)
        if(j===0)a.box(0,.544+.784*d,-.534,7.488,.059,.13,green,2,'同一排各有一个')
      }
      result(a,'每列都是 2 个')
      trial(a,n)
    }
  }))
}
function four(add:boolean):Entry{
  const answer=add?4:2
  return adjust(add?'两对小汽车一起停':'四块饼干分成两份',['最后有几个',0,5,answer],['原来','发生变化','看分合'],n=>({
    steps:[add?'停车场里有两辆蓝车。':'桌上有四块饼干。',(add?'再开来两辆红车':'小老鼠搬走两块饼干')+'，你算得'+n+'。',(n===answer?'答对了':'再数一数')+'，四能分成二和二，'+(add?'二加二等于四。':'四减二等于二。')],demo:a=>{
      for(const i of range(4)){
        const x=(i-1.5)*1.817
        const g=prop(a,add?'玩具车':'饼干',x,add&&i>=2?1.931:.384,0,i>=2)
        if(i>=2)a.move(g,1,[x,add?.384:1.931,0],.227)
        if(add||i<2){
          const dot=a.ball(x,-.734,0,.176,i<2?sky:red,2,'现在还有一个')
          a.animate(2,t=>dot.visible=t*answer>i)
        }
      }
      if(!add){
        const mouse=a.group(-.444,1.847,0,0,'搬走两块饼干')
        mouse.add(a.ball(0,0,0,.419,0xa6aec3),a.ball(.281,.037,.136,.246,0xa6aec3),a.ball(.524,.016,.126,.067,navy),a.ball(.322,.134,.378,.044,navy))
        for(const d of [-1,1])mouse.add(a.ball(.063,.327,.21*d,.178,0xd6adbc))
        mouse.add(a.rod([-.388,0,0],[-.854,.238,0],.038,cream))
        a.move(mouse,1,[3.912,1.935,0],.205)
      }
      trial(a,n)
      result(a,add?'2 + 2 = 4':'4 − 2 = 2')
    }
  }))
}
function inverse(k:number):Entry{
  return adjust('五的分合图 · 左边留'+k+'颗',['右边拿走几颗',0,5,5-k],['拆成两种颜色','合到一起','拿走黄珠'],n=>({
    steps:['把五颗珠子分成两种颜色，左边有'+k+'颗蓝珠。','合在一起是五。你想拿走'+n+'颗，让盘里只剩蓝珠。',(5-k===n?'答对了':'看黄色珠子')+'，'+k+'加'+(5-k)+'等于五，五减'+(5-k)+'等于'+k+'。'],demo:a=>{
      for(const i of range(5)){
        const left=i<k,p=(i-2)*1.358
        const b=a.ball(p+(left?-.822:.822),1.729,0,.457,left?sky:gold,0,left?'要留下':'要拿走')
        a.move(b,1,[p,.117,0],.266)
        a.animate(2,t=>{if(t>0&&!left)b.position.y=.117+1.651*t})
        const cap=a.ring(p,.117,.053,.582,left?green:cream,2,left?'还在盘里':'空位',.036)
        a.animate(2,t=>cap.scale.setScalar(t))
      }
      a.box(0,-.566,0,7.433,.159,1.082,wood,1,'五个位置')
      trial(a,n)
      result(a,k+' + '+(5-k)+' = 5　　 5 − '+(5-k)+' = '+k)
    }
  }))
}
function order(less:boolean):Entry{
  return adjust(less?'从零读到五 · 看小于号':'从五读到零 · 看大于号',['较小的数',0,4,less?0:4],['搭台阶','选相邻两级','读一读'],n=>{
    const left=less?n:n+1,right=less?n+1:n
    return {steps:[less?'从空位开始，每往右一级，多一块。':'从五块开始，每往右一级，少一块。','比较相邻两级，这次从左往右看'+left+'和'+right+'。',left+(less?'小于':'大于')+right+'，尖角总是朝着较小的数。'],demo:a=>{
      for(const i of range(6)){
        const k=less?i:5-i,p=(i-2.5)*1.402
        const picked=k===left||k===right
        a.drum(p,-.793,0,.58,.113,wood,0,'这级有'+k+'块')
        a.label(String(k),[p,-1.319],0,.452)
        for(const j of range(k)){
          const block=a.box(p,-.432+j*.594,0,.76,.556,.762,sky,0,'这一层多一块')
          block.rotation.y=.33
          if(picked)a.move(block,1,[p,-.432+j*.594,.489],.278)
        }
        if(picked)a.ring(p,-1.319,.242,.332,gold,1,'所选台阶',.037)
      }
      const mid=((less?n:4-n)-2)*1.402,d=less?1:-1
      for(const sign of [-1,1]){
        const line=a.rod([mid-.199*d,-1.319,.21],[mid+.199*d,-1.319+.203*sign,.21],.04,green,2,less?'小于':'大于')
        a.animate(2,t=>line.scale.y=t)
      }
      result(a,left+(less?' < ':' > ')+right)
    }}
  })
}
export const mapFive:Entry[]=[pair(0),pair(1),pair(2),four(true),four(false),...[1,2,3,4].map(inverse),order(true),order(false)]
