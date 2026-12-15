import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {gold,sky,cream,wood,green,red,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'

function detail(k:number):Entry{
  const count=[2,4,5,3][k],name=['秋千座','红果子','院子里的人','白萝卜'][k]
  const clue=['一块座板算一个位置，两条绳子只吊着一块座板','把果子从枝叶间摘下来，已经摘过的不要重复数','左边有两个孩子，右边有两个大人，怀里的小宝宝也要算','手里的一根和篮子里的两根要合起来数'][k]
  return adjust('看清小院 · '+name,['我数到几个',1,5,count],['定对象','移开看','查遗漏'],n=>({
    steps:['先找到'+name+'，你数到几个？','你选了'+n+'，'+clue+'。',(n===count?'答对了':'别漏掉也别多算')+'，再数下面的点，一共是'+count+'。'],demo:a=>{
      if(k===0){
        a.rod([-3.466,2.112,0],[3.466,2.112,0],.113,wood,0,'秋千横梁')
        for(const d of [-1,1]){
          a.rod([3.174*d,2.112,0],[3.673*d,-.492,0],.115,wood,0,'支架')
          const g=a.group(1.489*d,2.107,0,0,'一个秋千座')
          g.add(a.box(0,-2.209,0,1.695,.164,.936,gold))
          for(const dx of [-1,1])g.add(a.drum(dx*.69,-1.086,0,.043,2.186,cream))
          a.animate(1,t=>g.rotation.x=d*.651*Math.sin(1.5*pi*t))
        }
      }
      if(k===1){
        a.tree(0,-.791,0,1.169)
        for(const [i,[x,y]] of [[-1.142,1.363],[-.647,.453],[.043,1.233],[1.089,1.291]].entries()){
          const g=a.size(item(a,'苹果',x,y,0),.789)
          a.move(g,1,[(i-1.5)*1.868,.092,.414],.536)
        }
      }
      if(k===2){
        for(const [i,[x,y,size]] of [[-3.954,.339,.663],[-2.343,.581,.796],[.723,.67,1.172],[3.012,.67,1.071],[2.327,.879,.467]].entries()){
          const g=a.actor(x,y,i===4?gold:sky,0,i===4?'怀里的宝宝':'院中的一人',size)
          g.position.z=i===4?.676:0
          a.move(g,1,[(i-2)*1.688,.182+.532*size,.12],i===4?.766:.156)
        }
      }
      if(k===3){
        a.actor(-2.977,.788,sky,0,'拿萝卜的大人',1.238)
        const basket=a.group(1.731,.064,.364,0,'篮子')
        basket.add(a.box(0,0,0,2.395,.913,.647,wood),a.box(0,.372,0,2.633,.174,.721,gold))
        a.move(basket,1,[3.516,-.287,-.794])
        for(const i of range(3)){
          const g=a.group(i?1.731+(i-1.5)*.856:-1.892,i?.676:1.222,0,0,i?'篮里一根':'手上一根')
          const body=a.ball(0,-.108,0,.281,cream)
          body.scale.y=1.937;g.add(body)
          for(const d of [-1,0,1]){
            const leaf=a.ball(.191*d,.609,0,.151,green)
            leaf.scale.y=1.992;leaf.rotation.z=-d*.615;g.add(leaf)
          }
          a.animate(1,t=>g.rotation.z=(1-t)*(.776-i*.548))
          a.move(g,1,[(i-1)*1.561,.669,.356],.341)
        }
      }
      a.ring((n-3)*1.241,-1.37,.244,.347,n===count?green:red,1,'猜的个数',.036)
      for(const i of range(5)){
        const x=(i-2)*1.241
        a.label(String(i+1),[x,-1.37],1,.369)
        if(i<count){
          const dot=a.ball(x,-.796,.021,.145,gold,2,'数到'+(i+1))
          a.animate(2,t=>dot.visible=t*count>i)
        }
      }
      result(a,name+'　'+count)
    }
  }))
}
function compare(k:number):Entry{
  const more=k===2,top=k===0?'公鸡':k===1?'海狮':'球',bottom=k===0?'白鹅':k===1?'球':'海狮'
  const answer=k===1?2:1,l=[4,2,3][k],r=[5,3,2][k]
  return adjust('找出多少 · '+top+'和'+bottom,[k?'选一大于，二小于':'选数量更少的一排',1,2,answer],['看两排','试着选','看多的一个'],n=>({
    steps:['上排有'+l+'个，下排有'+r+'个。',k?'把'+top+'写在前面，你选了'+(n===1?'大于':'小于')+'。':'你选了第'+n+'排，把上下两排从左端开始对齐。',(n===answer?'答对了':'看哪排还有多的')+'，'+l+(more?'大于':'小于')+r+'。'],demo:a=>{
      for(const j of [0,1]){
        const y=j?-.679:1.381
        for(const i of range(j?r:l)){
          const g=item(a,j?bottom:top,(i-((j?r:l)-1)/2)*1.616,y,0)
          a.move(g,1,[(i-(Math.max(l,r)-1)/2)*1.563,y,.066],.347)
        }
      }
      const high=n===1
      a.box(4.206,high?1.381:-.679,0,.183,1.101,.264,gold,1,k?'我认为这排多':'我认为这排少')
      for(const i of range(Math.min(l,r))){
        const bar=a.drum((i-(Math.max(l,r)-1)/2)*1.563,.312,0,.039,.494,green,2,'刚好一对')
        a.animate(2,t=>bar.scale.y=t)
      }
      a.ring((Math.max(l,r)-1)*.7815,more?1.381:-.679,.388,.762,gold,2,'多出的一个')
      result(a,l+(more?' > ':' < ')+r)
    }
  }))
}
export const courtyardDetails:Entry[]=[detail(0),detail(1),detail(2),detail(3),compare(0),compare(1),compare(2)]
