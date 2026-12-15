import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {item} from './matchPictures.ts'
import {bird} from './courtyard.ts'
import {choices} from './reviewDigits.ts'

function relay(lower:boolean,j:number):Entry{
  const values=lower?[15,10,16,6,14,11]:[12,16,10,19,13,18]
  const start=values[j],end=values[j+1],delta=end-start
  const words=start+(delta<0?'减':'加')+Math.abs(delta)
  return adjust('接龙走数尺 · '+(lower?'下':'上')+'行第'+(j+1)+'步',['填入的数',0,20,end],['接上一步','走数尺','报得数'],n=>({
    steps:[(j?'上一格算到':'这行从这里出发，起点是')+start+'，这一站算'+words+'。','向'+(delta<0?'左':'右')+'移动'+Math.abs(delta)+'格，你停在'+n+'。',(n===end?'答对了':'换个方向试试')+'，'+words+'等于'+end+(j===4?'，整行算完了。':'，下一步从'+end+'出发。')],
    demo:a=>{
      const x=(i:number)=>(i-10)*.427
      for(const [k,v] of values.entries()){
        const u=(k-2.5)*1.451
        a.box(u,1.958,0,.894,.686,.316,k<=j?blue:k===j+1?gold:navy,0,'接龙位置'+(k+1))
        if(k<=j+1)a.label(String(v),[u,1.961,.247],k<=j?0:2,.476,k===j+1?'#153544':'#ffffff')
        if(k===0)continue
        const change=v-values[k-1]
        a.rod([u-.992,1.958,0],[u-.491,1.958,0],.024,cream,0,'传给下一站')
        a.label((change<0?'−':'+')+Math.abs(change),[u-.734,2.348,.231],0,.309)
      }
      for(const i of range(21)){
        a.box(x(i),-.069,0,.387,.62,.344,i===start?gold:i%5?blue:sky,0,'刻度'+i).userData.controlFraction=i/20
        a.label(String(i),[x(i),-.069,.218],0,.316,i===start?'#19394d':'#ffffff').userData.controlFraction=i/20
      }
      const runner=a.size(a.actor(x(start),.742,lower?green:red,0,'开始走格子'),.398)
      a.animate(1,t=>runner.position.set(x(start+delta*t),.742+.329*Math.abs(Math.sin(t*pi*delta)),0))
      const line=a.rod([x(start),-.646,0],[x(end),-.646,0],.052,green,2,words)
      a.animate(2,t=>{
        line.position.x=x(start+delta*t/2)
        line.scale.y=t
      })
      choices(a,n,end,0,20)
      result(a,start+(delta<0?' − ':' + ')+Math.abs(delta)+' = '+end)
    }
  }))
}

const fish=adjust('猫的鱼盘 · 改变盘里的条数',['盘里还剩几条',1,9,5],['看剩下的','补回去','用减法验算'],n=>({
  steps:['盘子里还剩'+n+'条鱼，另有九条已经吃掉。','把吃掉的九条也补回去，和盘里的'+n+'条合起来。','原来有'+(n+9)+'条，减去吃掉的九条，正好剩'+n+'条。'],
  demo:a=>{
    const p=a.drum(-2.173,.77,-.449,2.001,.128,cream,0,'鱼盘')
    p.rotation.x=pi/2
    for(const i of range(n+9)){
      const left=i<n,j=left?i:i-n
      const x=-2.173+(j%3-1)*1.002,y=1.694-.901*Math.floor(j/3)
      const f=a.group(left?x:x+4.434,y,0,left?0:1,left?'盘里的一条鱼':'原来吃掉的鱼')
      const body=a.ball(0,0,0,.226,left?sky:gold)
      body.scale.x=1.444
      const tail=a.solid(new a.T.ConeGeometry(.227,.317,3),left?blue:red,[-.33,0,0],0)
      tail.rotation.z=-pi/2
      f.add(body,tail,a.ball(.162,.072,.181,.039,navy))
      a.move(f,2,[(i%9-4)*.938,1.424-Math.floor(i/9)*1.074,.229],.274)
    }
    a.animate(2,t=>p.scale.setScalar(1-t))
    a.label('还剩 '+n,[-2.178,-1.543],0,.433)
    a.label('吃掉 9',[2.178,-1.543],1,.433)
    result(a,(9+n)+' − 9 = '+n)
  }
}))

function grove(k:number):Entry{
  const where=['树上','树下','左边','右边'][k],x=[4,3,4,2][k],y=[2,6,3,6][k],answer=x+y
  return adjust('自己提问 · '+where+'有几只猴子',['数几只',0,15,answer],['看范围','分开数','合起来'],n=>({
    steps:['先听清问题，只数'+where+'的猴子，不把鸟算进去。',(k<2?'左边':'树上')+'有'+x+'只，'+(k<2?'右边':'树下')+'有'+y+'只，你填了'+n+'。',(n===answer?'答对了':'回到图里找')+'，'+x+'加'+y+'等于'+answer+'，'+where+'一共'+answer+'只。'],
    demo:a=>{
      for(const d of [-1,1])a.tree(2.309*d,-.271,0,1.049)
      a.size(bird(a,'鸽子',.131,2.045,0),.524)
      let chosen=0
      for(const [group,count] of [4,2,3,6].entries()){
        const right=group%2===1,top=group<2,selected=[top,!top,!right,right][k]
        for(const i of range(count)){
          const u=(right?2.27:-2.27)+(i-(count-1)/2)*(top?.842:.698)
          const g=a.size(item(a,'小猴',u,top?1.159+.678*(i%2):-.624,0),.464)
          if(selected){
            const j=chosen++
            a.move(g,1,[(j-(answer-1)/2)*.921,.301,.594],.328)
            a.ball((j-(answer-1)/2)*.921,-.286,.728,.109,j<x?gold:sky,2,'数到第'+(j+1)+'只')
          }else a.animate(1,t=>g.scale.setScalar(.464*(1-t)))
        }
      }
      choices(a,n,answer,0,15)
      result(a,x+' + '+y+' = '+answer)
    }
  }))
}

const birds=adjust('白鸟分两处 · 反过来求树上的只数',['树上有几只',0,12,3],['找总数','移走飞鸟','看树枝'],n=>({
  steps:['一共有十二只白鸟，其中九只在飞。','把空中飞的九只分开，猜树上有'+n+'只。',(n===3?'答对了':'再算一遍')+'，十二减九等于三，树上有三只。'],
  demo:a=>{
    a.tree(2.411,-.809,0,1.169)
    for(const i of range(12)){
      const flying=i<9
      const g=a.size(bird(a,'鸽子',flying?-3.561+i%3*1.334:1.474+(i-9)*.897,flying?1.998-.991*Math.floor(i/3):1.294+(i%2)*.606,0),.602)
      if(flying)a.move(g,1,[(i-4)*.989,-.763,0],.341)
      else a.ring(g.position.x,g.position.y,.18,.419,gold,2,'留在树上的白鸟',.04)
    }
    choices(a,n,3,0,12)
    result(a,'12 − 9 = 3')
  }
}))

function stamps(k:number):Entry{
  const [one,two]=[[6,5],[6,4],[5,4]][k]
  return adjust('选两盒 · '+one+'枚和'+two+'枚',['两盒一共几枚',5,15,one+two],['选一选','数印章','看合计'],n=>({
    steps:['三盒印章，只买有'+one+'枚和'+two+'枚的两盒。','留下的那盒不算，你估计两盒共有'+n+'枚。',(n===one+two?'答对了':'再数两盒')+'，'+one+'加'+two+'等于'+(one+two)+'，这是三种搭配里'+['最多','居中','最少'][k]+'的。'],
    demo:a=>{
      let selected=0
      for(const [j,size] of [6,5,4].entries()){
        const p=(j-1)*3.135,cols=size===5?5:size/2
        const tray=a.box(p,1.623,-.379,2.954,1.49,.273,wood,0,size+'枚印章')
        if(size!==one&&size!==two)a.animate(1,t=>tray.scale.y=1-.971*t)
        for(const i of range(size)){
          const g=a.group(p+(i%cols-(cols-1)/2)*.542,1.623+(size===5?0:i<cols?.346:-.346),0,0,'印章')
          g.add(a.drum(0,0,0,.183,.469,[red,green,gold][j]),a.drum(0,-.194,0,.222,.117,navy))
          if(size===one||size===two){
            const u=(selected++-(one+two-1)/2)*.748
            a.move(g,1,[u,.087,0],.295)
            a.ball(u,-.493,0,.131,size===one?sky:gold,2,'买到的第'+selected+'枚')
          }else a.animate(1,t=>g.scale.setScalar(1-t))
        }
      }
      choices(a,n,one+two,5,15)
      result(a,one+' + '+two+' = '+(one+two))
    }
  }))
}

function opened(a:Stage,row:number){
  const y=1.678-row*1.762
  const read=8+row
  for(const j of range(12)){
    const x=(j-5.5)*.687
    const page=a.box(x,y,0,.613,.947,.141,j<read?sky:cream,0,'第'+(j+1)+'页')
    if(j<read)a.move(page,1,[x,y+.236,-.257])
    else if(!row&&j===8)a.move(page,2,[x,y+.174,.154],.152)
  }
  a.label('读了 '+read,[-2.156,y-.683],1,.363)
}
const difference=adjust('同一本书 · 少读一页会怎样',['剩下的相差几页',0,4,1],['排齐','看读过的','比剩下的'],n=>({
  steps:['两本书页数相同，先用每本十二页来演示。','上面读了八页，下面读了九页，蓝色是读过的，你猜剩下的相差'+n+'页。',(n===1?'答对了':'看第九页')+'，读八页的少读了一页，所以还剩的多一页，两本书换成同样的其他页数也是这样。'],
  demo:a=>{
    opened(a,0);opened(a,1)
    a.ring(1.718,1.822,.363,.532,gold,2,'上面还没读的第九页')
    choices(a,n,1,0,4)
    result(a,'9 − 8 = 1')
  }
}))
export const reviewTasks:Entry[]=[
  ...range(5).map(j=>relay(false,j)),...range(5).map(j=>relay(true,j)),fish,
  ...range(4).map(grove),birds,...range(3).map(stamps),difference
]
