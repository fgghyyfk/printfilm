import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,gold,green,navy,pi,red,sky,wood} from './stage.ts'

const names=['长方体','正方体','圆柱','球']
function toy(a:Stage,k:number){
  const g=a.group(-1.874,.991,0,0,['小车','小桌','积木小动物'][k])
  if(k===0){
    g.add(a.box(0,0,0,3.56,.729,1.514,red),a.box(-.827,1.021,0,1.313,1.313,1.313,sky))
    for(const d of [-1,1]){
      const wheel=a.drum(1.134*d,-.842,0,.477,1.644,navy)
      wheel.rotation.x=pi/2
      g.add(wheel,a.rod([1.134*d,-.842,-.844],[1.134*d,-.842,.844],.162,gold))
    }
  }else if(k===1){
    g.add(a.box(0,0,0,3.079,.222,2.114,wood),a.box(0,.331,0,2.099,.44,1.438,sky),a.box(0,.771,0,1.964,.44,1.37,red))
    for(const d of [-1,1]){
      g.add(a.drum(.308*d,1.336,0,.128,.69,wood))
      for(const j of [-1,1])g.add(a.drum(1.167*d,-.733,.741*j,.221,1.244,wood))
    }
  }else{
    g.add(a.box(0,0,0,2.623,1.327,1.161,gold),a.box(-.996,1.157,0,.987,.987,.987,blue))
    for(const d of [-1,1])g.add(a.drum(.879*d,-1.187,0,.239,1.047,wood))
  }
  a.animate(0,t=>g.rotation.set(.239,-.52*t,0))
  return g.children[k===0?2:k===1?0:1]
}
function part(k:number):Entry{
  const which=['小车的滚轮','小桌的桌面','积木动物的头'][k],answer=[3,1,2][k]
  const why=['正面看是圆的，转过来还有一段粗细相同的身体','桌面有厚度，侧面比上面窄得多','我们用一个每条边都一样长的方块当头'][k]
  return adjust('拆玩具 · '+which,['按下方序号选',1,4,answer],['转动','拆一块','判断'],n=>({
    steps:['观察'+which+'，单看正面能确定形状吗？',why+'，你猜是第'+n+'种。',(n===answer?'答对了':'再转一转')+'，'+which+'的形状是'+names[answer-1]+'。'],
    demo:a=>{
      const piece=toy(a,k)
      const point=piece.position.clone().applyEuler(new a.T.Euler(.239,-.52,0)).add(piece.parent!.position)
      const copy=a.group(point.x,point.y,point.z,1,which)
      const body=piece.clone()
      body.position.set(0,0,0)
      copy.add(body)
      a.move(copy,1,[2.426,1.204,0],.558)
      a.animate(1,t=>copy.rotation.set(.239+.34*t,-.52+1.508*t,0))
      const x=(i:number)=>(i-2.5)*2.237
      for(const j of [1,2,3,4])a.label(j+' '+names[j-1],[x(j),-1.3,0],0,.429)
      const mark=a.box(x(n),-1.633,0,1.398,.08,.134,n===answer?green:red,1,'所选形状')
      a.move(mark,2,[x(answer),-1.633,0],.192)
      a.ring(2.426,1.204,1,k===1?1.725:1.098,gold,2,which,.031)
      result(a,names[answer-1])
    }
  }))
}
export const toyParts:Entry[]=[part(0),part(1),part(2)]
