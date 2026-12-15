import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,cream,red,gold,wood,navy,pi,range} from './stage.ts'

const goods=['娃娃','积木','汽车','小熊','直升机']
const prices=[28,24,26,35,15]
function toy(a:Stage,index:number,s:number){
  const x=(s-.5)*4.416,y=1.431
  const g=a.group(x,y,0,s,goods[index]+'卖'+prices[index]+'元')
  if(index===0||index===3){
    const bear=index===3,c=bear?wood:cream
    g.add(a.ball(0,.334,0,.469,c),a.ball(0,-.271,0,.411,bear?wood:red),a.ball(0,.193,.42,.119,bear?cream:red))
    for(const d of [-1,1]){
      g.add(a.ball(.393*d,.66,0,.187,bear?wood:navy),a.ball(.151*d,.377,.448,.047,navy),a.ball(.417*d,-.167,.123,.143,c),a.ball(.226*d,-.587,.193,.188,c))
    }
    if(!bear)g.add(a.ball(0,.676,-.101,.346,navy))
  }else if(index===1){
    g.add(a.box(0,-.533,0,1.6,.238,.942,wood))
    for(const d of [-1,0,1]){
      g.add(a.box(d*.495,-.146,0,.465,.478,.577,[gold,red,sky][d+1]))
    }
    g.add(a.drum(0,.317,0,.33,.425,green),a.ball(.531,.347,0,.19,gold))
  }else if(index===2){
    g.add(a.cart(0,0,sky,s,goods[index]))
  }else{
    g.add(a.ball(.218,0,0,.615,green),a.ball(.52,.077,.221,.372,sky),a.box(-.629,.026,0,1.09,.194,.251,green))
    const rotor=a.box(.19,.754,0,2.256,.065,.14,cream)
    g.add(rotor,a.drum(.19,.611,0,.046,.316,wood))
    for(const d of [-1,1])g.add(a.rod([-1.407,.235*d,0],[-.899,-.235*d,0],.048,gold))
    a.animate(s,t=>rotor.rotation.y=4*pi*t)
  }
  a.move(g,s,[x,y,.248],.33)
  a.label(prices[index]+' 元',[x,.238],s,.367)
}
function sale(i:number,j:number):Entry{
  const total=prices[i]+prices[j]
  return adjust('商场满减 · '+goods[i]+'和'+goods[j],['满几元减十元',45,55,50],['看条件','合计','算实付'],n=>{
    const ok=total>=n
    return {steps:['这次满'+n+'元减十元，先拿'+prices[i]+'元的'+goods[i]+'。','再选'+prices[j]+'元的'+goods[j]+'，合计'+total+'元。',(ok?(n===total?'正好达到':'已经超过')+'规定的钱数，减十元，':'还差'+(n-total)+'元才符合条件，不能减，')+'实付'+(ok?total-10:total)+'元。'],demo:a=>{
      toy(a,i,0)
      toy(a,j,1)
      const start=-4.404,unit=.138,stop=start+unit*n
      const mark=a.rod([stop,-1.471,.262],[stop,-.155,.262],.037,red,0,'满减门槛')
      a.label(n+' 元',[stop,-1.677],0,.331)
      a.animate(2,t=>mark.scale.x=1+Math.sin(t*pi))
      for(const k of range(total)){
        const x=start+(k+.5)*unit
        const b=a.box(x,-.823,0,.125,k%5?.563:.842,.269,k<prices[i]?sky:gold,k<prices[i]?0:1,'原价中的一元')
        if(ok&&k>=total-10)a.animate(2,t=>{
          b.position.y=-.823+.354*t
          b.scale.setScalar(1-t)
        })
      }
      const paid=ok?total-10:total
      const strip=a.box(start,-1.393,0,unit*paid,.086,.164,green,2,'实际付了'+paid+'元')
      a.animate(2,t=>{strip.position.x=start+unit*paid*t/2;strip.scale.x=t})
      result(a,ok?total+' − 10 = '+paid+' 元':total+' 元，不能减')
    }}
  })
}
export const reviewSale:Entry[]=[
  sale(2,1),sale(0,3),sale(0,1),sale(0,2),sale(0,4),
  sale(1,3),sale(1,4),sale(2,3),sale(2,4),sale(3,4),
]
