import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {cream,gold,green,pi,range,red,sky} from './stage.ts'
import {choices} from './reviewDigits.ts'

const patterns=[
  [[-1,0,0],[0,0,0],[1,0,0],[-1,1,0]],
  [[-1,0,0],[0,0,0],[1,0,0],[0,1,0]],
  [[-1,0,0],[0,0,0],[0,1,0],[1,1,0]],
  [[0,0,0],[1,0,0],[0,0,1],[0,1,0]]
]
function assemble(k:number):Entry{
  const clue=['三块排成一行，第四块放在最左边那块的上面。','三块并排，第四块放在中间那块的上面。','一层两块，第二层往右错开一格。','先用三块在桌上摆个拐角，再在转角上面叠一块。'][k]
  return adjust('四块还能怎么拼 · '+['拐弯','中间高','错开一格','转角叠高'][k],['点选第几块',1,4,4],['定位置','拼起来','转到背面'],n=>({
    steps:[clue,'点选第'+n+'块，跟着金色方块，看看拼好后它挨着谁。','从背面看，方块的位置关系没有变，每块都要和另一块贴着面。'],
    demo:a=>{
      const rotation=new a.T.Euler()
      const unit=1.279
      for(const [j,[i,h,d]] of patterns[k].entries()){
        const block=a.box(0,0,0,unit,unit,unit,j===n-1?gold:[sky,green,red,cream][j],0,'第'+(j+1)+'块')
        const pick=a.group(0,0,0,0,'选第'+(j+1)+'块')
        pick.userData.controlFraction=j/3
        pick.add(block)
        const origin=(j-1.5)*2.067
        const target=new a.T.Vector3(i-(k===3?.5:0),h-.5,d-(k===3?.5:0)).multiplyScalar(unit)
        const point=target.clone()
        a.actions.push((s,t)=>{
          const slide=s===0?0:s===1?Math.min(1,Math.max(0,2.5*t-j*.5)):1
          const turn=s===2?t:0
          rotation.set(.309+.15*turn,-.538+pi*turn,0)
          point.copy(target).applyEuler(rotation)
          pick.position.set(origin*(1-slide)+point.x*slide,.679+point.y*slide+Math.sin(slide*pi)*.366,point.z*slide)
          pick.rotation.copy(rotation)
        })
      }
      for(const j of range(4)){
        const mark=a.ball((j-1.5)*.921,-1.374,.122,.165,n===j+1?gold:sky,2,'再看第'+(j+1)+'块')
        mark.userData.controlFraction=j/3
        a.label(String(j+1),[(j-1.5)*.921,-1.794],2,.33).userData.controlFraction=j/3
      }
      result(a,'四块　选中第 '+n+' 块')
    }
  }))
}
function cube(full:boolean):Entry{
  const answer=full?8:4
  return adjust('拼大正方体 · '+(full?'每边两块':'一层需要几块'),['一共几块',1,10,answer],['看边长','补全一层','核对'],n=>({
    steps:['比一个小方块更大的正方体，每条边至少排两块。','底下一层排两行，每行两块，你填了'+n+'块。',(n===answer?'答对了':'转一转再数')+'，'+(full?'每层四块，上下两层，最少需要八块。':'一层有四块，再叠同样的一层才是大正方体。')],
    demo:a=>{
      const g=a.group(0,.738,0,0,'从上方看每层')
      for(const i of range(full?8:4)){
        const x=(i%2-.5)*1.238,z=(Math.floor(i/2)%2-.5)*1.238
        const b=a.box(x,0,z,1.238,1.238,1.238,i>=4?gold:i<2?sky:green)
        g.add(b)
        a.animate(i<2?0:i<4?1:2,t=>{
          b.visible=t>0
          b.position.set(x,(i<4?-.619:.619)+(1-t)*.949,z)
        })
      }
      a.animate(2,t=>g.rotation.set(.436+.32*t,-.551-1.351*t,0))
      choices(a,n,answer,1,10)
      result(a,full?'4 + 4 = 8':'2 + 2 = 4')
    }
  }))
}
export const reviewBuild:Entry[]=[...range(4).map(assemble),cube(false),cube(true)]
