import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {green,sky,cream,red,navy,gold,wood,range,pi} from './stage.ts'
import {animal} from './courtyard.ts'

function queue(k:number):Entry{
  const name=['小狗','小兔','小狗和小兔'][k],answer=[9,8,1][k]
  return adjust('拉手游戏 · 数'+name,[k===2?'多了几只':'数到几只',1,k===2?4:10,answer],['看队形','分两行','一一对应'],n=>({
    steps:['长耳朵的是小兔，垂耳朵的是小狗，排头那只也要算。',k===2?'你猜两组相差'+n+'只，试着一对一排好。':'你数到'+n+'只'+name+'，把同类排成一行。',(n===answer?'答对了':'再查一遍')+'，小狗九只，小兔八只，狗比兔多一只。'],demo:a=>{
      let dogs=0,rabbits=0
      for(const [i,c] of [...'狗兔狗兔兔狗兔狗狗兔狗兔狗兔狗兔狗'].entries()){
        const dog=c==='狗',j=dog?dogs++:rabbits++
        const g=animal(a,dog?'小狗':'兔子',(i-8)*.526,.531+.86*Math.sin((i-8)*.321),0,cream)
        a.size(g,.594)
        a.move(g,1,[(j-4)*.949,dog?1.574:-.356,0],.177)
        if(k===2&&dog&&j<8){
          const line=a.drum((j-4)*.949,.677,.193,.043,.757,green,2,'第'+(j+1)+'对')
          a.animate(2,t=>line.scale.y=t)
        }
        if(k===2?dog&&j===8:dog===(k===0)){
          const spot=a.ring((j-4)*.949,dog?1.574:-.273,.327,.43,gold,2,dog?'小狗':'小兔',.034)
          a.animate(2,t=>spot.scale.set(t,1.214*t,1))
        }
      }
      for(const j of range(n))a.ball((j-(n-1)/2)*.641,-1.371,0,.158,sky,1,'我的猜测')
      result(a,k===2?'9 比 8 多 1':name+'有 '+answer+' 只')
    }
  }))
}
const stock=[3,8,4,6,7,9,5]
function tanks(k:number):Entry{
  const answer=[stock.length,stock[5],stock.indexOf(6)+1][k]
  return adjust('看鱼缸 · '+['一共有几缸','第六缸有几条','六条鱼在哪一缸'][k],['填入数字',1,k===1?9:7,answer],['从左看','选一选','看清单位'],n=>({
    steps:[['一整缸算一个，先别数里面的鱼。','第六缸是位置，从最左边开始找。','先找有六条鱼的缸，再看它排第几。'][k],'你选了'+n+'，'+['每个缸下面只放一个点。','把第六缸的鱼分行数，每行三条。','把每一缸的鱼在下面排成一列。'][k],(n===answer?'答对了':'注意区分几条和第几缸')+'，'+['一共有七个鱼缸。','从左数第六缸有九条鱼。','有六条鱼的从左数排第四。'][k]],demo:a=>{
      const X=(j:number)=>(j-3)*1.309
      for(const [j,q] of stock.entries()){
        const x=X(j)
        const bowl=a.group(x,1.527,0,0,'从左数第'+(j+1)+'缸')
        const water=a.drum(0,0,-.149,.574,.1,navy)
        water.rotation.x=pi/2
        bowl.add(water,a.ring(0,0,0,.587,sky,0,'',.033),a.box(0,.491,0,.756,.062,.183,cream))
        for(const i of range(q)){
          const fish=a.group(x+((i%3)-1)*.294,1.736-.245*Math.floor(i/3),.085,0,'第'+(j+1)+'缸里的鱼')
          const body=a.ball(-.031,0,0,.078,red)
          body.scale.x=1.25
          const tail=a.solid(new a.T.ConeGeometry(.07,.118,3),gold,[.086,0,0],0)
          tail.rotation.z=pi/2
          fish.add(body,tail,a.ball(-.061,.023,.069,.019,navy))
          if(k===1&&j===5){
            a.move(fish,1,[(i%3-1)*.924,.314-.526*Math.floor(i/3),.213],.151)
            a.animate(1,t=>fish.scale.setScalar(1+1.642*t))
          }
          if(k===2){
            const dot=a.ball(x,-1.04+i*.206,0,.085,cream,1,'这缸的第'+(i+1)+'条')
            a.animate(1,t=>dot.visible=9*t>i)
          }
        }
        if(!k)a.move(a.ball(x,.648,0,.188,gold,1,'一个点对一缸'),1,[x,-.113,0])
        if(k!==1)a.label(String(j+1),[x,-1.586],2,.392)
        if(!k||j===(k===1?5:3)){
          const marker=a.ring(x,1.527,.222,.649,green,2,'核对鱼缸',.036)
          a.animate(2,t=>marker.visible=k>0?t>0:7*t>j)
        }
      }
      a.box(0,.846,-.195,9.154,.079,.62,wood,0,'鱼缸架')
      if(k===1){
        for(const i of range(n))a.ball(2.886+(i%3)*.415,.345-.533*Math.floor(i/3),0,.117,gold,1,'我猜的条数')
        for(const i of range(3)){
          const bar=a.box(0,.069-i*.526,0,2.697,.043,.118,green,2,'一行三条鱼')
          a.animate(2,t=>bar.scale.x=t)
        }
      }else a.ring(X(n-1),-1.586,.243,.311,gold,1,'试填'+n,.038)
      result(a,['一共 7 缸','第 6 缸有 9 条','6 条鱼在第 4 缸'][k])
    }
  }))
}
export const fishbowls:Entry[]=[...range(3).map(queue),...range(3).map(tanks)]
