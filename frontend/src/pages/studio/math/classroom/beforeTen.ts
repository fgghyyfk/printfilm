import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,red,green,cream,wood,gold,range} from './stage.ts'
import {item} from './matchPictures.ts'
import {prop} from './storiesFive.ts'

function numberLine(a:Stage,n:number,answer:number){
  const X=(i:number)=>(i-4.5)*.905
  a.box(0,-.954,0,9.107,.18,.293,wood,0,'从零开始的尺')
  for(const i of range(10)){
    const x=X(i)
    a.drum(x,-.816,.065,.029,i%5?.356:.555,cream,0,'刻度'+i)
    a.label(String(i),[x,-1.422],0,.394)
  }
  a.ring(X(n),-1.422,.21,.317,gold,1,'试填'+n,.032)
  const mark=a.ring(X(answer),-1.422,.229,.414,green,2,'正确的刻度',.037)
  a.animate(2,t=>mark.scale.setScalar(t))
}
function next(k:number,beads:boolean):Entry{
  return adjust((beads?'珠杆再拨一颗 · ':'尺上向右一格 · ')+(k-1)+'之后',['下一格写几',0,9,k],['找起点','增加一','读数'],n=>({
    steps:[beads?'先数珠杆左端的'+(k-1)+'颗，右端还有一颗。':'先把指针放在刻度'+(k-1)+'上。','你选了'+n+'，'+(beads?'把右端的珠子拨过来，和左边的一起数。':'向右走一格，不重复数起点。'),(n===k?'答对了':'再看指针')+'，'+(k-1)+'后面是'+k+'，'+k+'比'+(k-1)+'多一。'],demo:a=>{
      numberLine(a,n,k)
      const pointer=a.group((k-5.5)*.905,-.269,0,0,'相邻刻度相差一')
      for(const d of [-1,1])pointer.add(a.rod([0,-.249,0],[d*.203,.082,0],.054,gold))
      a.move(pointer,1,[(k-4.5)*.905,-.269,0],.247)
      if(beads){
        a.rod([-4.254,1.166,0],[4.254,1.166,0],.073,wood,0,'同一根珠杆')
        for(const d of [-1,1])a.box(d*4.279,1.166,0,.184,1.859,.463,cream,0,'珠杆支架')
        for(const i of range(k)){
          const x=-3.647+i*.818
          const g=a.ball(i===k-1?3.674:x,1.166,0,.395,i===k-1?red:gold,0,'第'+(i+1)+'颗')
          if(i===k-1)a.move(g,1,[x,1.166,0])
          a.ball(x,2.064,0,.127,green,2,'一颗珠对一个点')
        }
      }else for(const i of range(k)){
        const step=a.box((i-3.999)*.905,.797,0,.774,.428,.454,i===k-1?gold:sky,i===k-1?1:0,'走过第'+(i+1)+'格')
        if(i===k-1)a.animate(1,t=>step.scale.x=t)
        a.label(String(i+1),[(i-3.999)*.905,1.551],2,.386)
      }
      result(a,(k-1)+' + 1 = '+k)
    }
  }))
}
function blocks(left:number,right:number,rod:boolean):Entry{
  const less=left<right,answer=less?1:2
  return adjust((rod?'竖珠杆比高':'方块条比长')+' · '+left+' 和 '+right,['一选小于，二选大于',1,2,answer],['分左右','对齐','比多少'],n=>({
    steps:[(rod?'左杆':'左边')+'有'+left+(rod?'颗，右杆有':'块，右边有')+right+(rod?'颗。':'块。'),'你选了'+(n===1?'小于':'大于')+'，'+(rod?'让珠子都落到杆底，逐颗配对。':'把方块条都竖起来，底部对齐。'),(n===answer?'答对了':'换个方向看开口')+'，'+left+(less?'小于':'大于')+right+'，两边相差'+Math.abs(left-right)+'。'],demo:a=>{
      for(const d of [-1,1]){
        const count=d<0?left:right,x=2.49*d
        a.box(x,-1.492,0,1.728,.153,.771,wood,0,'从这里开始比')
        if(rod)a.drum(x,.452,0,.059,3.819,cream,0,'珠杆')
        for(const i of range(count)){
          const h=-1.206+i*.413
          const c=d<0?sky:gold
          const g=rod?a.ball(x,h+.39,0,.2,c,0,'第'+(i+1)+'颗'):a.box(x+.409*(i-(count-1)/2),.63,0,.388,.387,.394,c,0,'第'+(i+1)+'块')
          if(!rod)g.rotation.y=.159
          a.move(g,1,[x,h,0],rod?.046:.268)
          if(i>=Math.min(left,right))a.ring(x,h,.258,.299,green,2,'多出来的',.026)
        }
        a.label(String(count),[x+d*.857,.41],0,.653)
      }
      for(const s of [1,2])for(const sign of [-1,1]){
        const d=(s===1?n:answer)===1?-1:1,h=s===1?1.478:-.469
        const line=a.rod([.539*d,h,0],[-.539*d,h+sign*.612,0],.064,s===1?(n===answer?gold:red):green,s,s===1?'你的选择':'正确的方向')
        a.animate(s,t=>line.scale.y=t)
      }
      result(a,left+(less?' < ':' > ')+right)
    }
  }))
}
function familiar(k:number):Entry{
  const name=['桃','小鱼','小鸟','花'][k-6]
  return adjust('生活里的数字 · '+k,['选桃、鱼、鸟或花',1,4,(k-5)%4+1],['看看生活','换个例子','核对数字'],n=>{
    const example=['桃','小鱼','小鸟','花'][n-1]
    return {steps:['用'+name+'举个例子，数一数哪一排正好有五个。',name===example?'还是数'+example+'，只把下一排移到中间，看看总数变不变。':'把它们换成'+example+'，一个对应一个，不添也不拿。','上面五个，下面'+(k-5)+'个，合起来是'+k+'个。'],demo:a=>{
      for(const i of range(k)){
        const X=(i%5-2)*1.595,Y=i<5?1.449:-.314
        for(const [s,v] of [name,example].entries()){
          const g=v==='桃'?item(a,v,X,Y,s):prop(a,v,X,Y,s,false)
          a.animate(1,t=>{
            g.visible=s?t>0:t<1
            g.scale.setScalar(s?t:1-t)
            g.position.z=s?.388*(1-t):-t
            if(i>=5)g.position.x=X+(10-k)*.7975*t
          })
        }
        const dot=a.ball(X,-1.377,0,.191,i<5?gold:green,2,'第'+(i+1)+'个')
        a.animate(2,t=>{
          dot.position.x=(i-(k-1)/2)*.799
          dot.visible=t*k>i
        })
      }
      result(a,'5 和 '+(k-5)+' 合成 '+k)
    }}
  })
}
const digits=[6,7,8,9]
export const beforeTen:Entry[]=[
  ...digits.map(k=>next(k,true)),...digits.map(k=>next(k,false)),
  ...digits.flatMap(k=>[blocks(k-1,k,false),blocks(k,k-1,false)]),
  ...digits.map(familiar),
]
export const rodsNine:Entry[]=[[7,6],[6,8],[9,7],[8,9]].map(([x,y])=>blocks(x,y,true))
