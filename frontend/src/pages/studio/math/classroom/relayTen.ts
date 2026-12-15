import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {estimate} from './pondSteps.ts'
import {bird} from './fivePractice.ts'

const sign=(v:number)=>(v<0?'−':'+')+Math.abs(v)
const read=(v:number)=>(v<0?'减':'加')+Math.abs(v)

function rail(a:Stage,from:number,change:number,y:number,s:number){
  const x=(i:number)=>(i-4.5)*.797
  const end=from+change
  a.rod([-4.12,y,-.15],[4.12,y,-.15],.048,wood,s,'每根杆子能放十颗珠子')
  for(const i of range(10)){
    const added=i>=from&&i<end,removed=i>=end&&i<from
    if(i>=Math.max(from,end)){
      a.ring(x(i),y,0,.191,navy,s,'空位',.025)
    }else{
      const dot=a.ball(x(i),y+(added?.674:0),0,.275,removed?red:added?gold:sky,s,removed?'取下的珠子':added?'放进的珠子':'留在杆上的珠子')
      if(added||removed)a.move(dot,s,[x(i),y+(removed?.651:0),0],.081)
    }
  }
  a.label(from+' '+sign(change)+' = '+end,[0,y-.533,0],s,.409)
}

function sum(name:string,[start,b,c]:number[]):Entry{
  const mid=start+b,end=c===undefined?mid:mid+c
  const expr=start+sign(b)+(c===undefined?'':sign(c))
  return adjust(name+' · '+expr,['最后得几',0,10,end],['看符号','拨珠','验算'],n=>({
    steps:[c===undefined?'横杆上有'+start+'颗珠子，要'+read(b)+'。':'从左往右算，先算'+start+read(b)+'，再'+read(c)+'。',
      '你填了'+n+'，'+start+read(b)+'得'+mid+(c===undefined?'，数一数杆上留下的珠子。':'，下面一杆先摆'+mid+'颗。'),
      (n===end?'答对了':'再对一遍')+'，'+(c===undefined?'用相反的运算检查，'+mid+read(-b)+'等于'+start:'接着算'+mid+read(c)+'等于'+end)+'。'],
    demo:a=>{
      rail(a,start,b,1.821,0)
      rail(a,mid,c??-b,.283,c===undefined?2:1)
      estimate(a,n,end)
      for(const i of range(end))a.ball((i-(end-1)/2)*.401,-.619,.06,.112,green,2,'得数里的一个')
      result(a,expr+' = '+end)
    }
  }))
}

function relay(down:boolean,k:number):Entry{
  const step=down?-2:2,start=down?9:0,end=start+step*(k+1)
  const names=down?['兔子','小狗','小猫','老鼠']:['小熊','小马','猴子','山羊','熊猫']
  const prev=end-step
  return adjust('鹦鹉报数 · '+(down?'倒着':'顺着')+'数到'+names[k],['报几',0,10,end],['听口令','接着数','看落点'],n=>({
    steps:['从'+start+'开始，每人都要在前一个数上'+read(step)+'。','轮到'+names[k]+'了，前面是'+prev+'，你报了'+n+'。',(n===end?'答对了':'跟鹦鹉再跳一次')+'，'+prev+read(step)+'等于'+end+'，两格两格地跳。'],
    demo:a=>{
      const x=(v:number)=>(v-5)*.79
      for(const v of range(11)){
        a.drum(x(v),.265,0,.353,.201,v===start?gold:navy,0,'落脚石'+v)
        a.label(String(v),[x(v),-.149,.185],0,.378)
      }
      for(const j of range(k+1)){
        const v=start+j*step
        a.rod([x(v),.319,.344],[x(v+step),.319,.344],.04,j===k?gold:green,j===k?2:0,'跨过一格')
        a.ball(x(v+step),.317,.344,.102,j===k?gold:green,j===k?2:0,'下一次落点')
      }
      const parrot=bird(a,x(start),1,green,0,'领读的鹦鹉')
      parrot.rotation.y=down?pi:0
      parrot.add(a.rod([-.19,0,0],[-.61,-.54,0],.118,red),a.ball(.09,.441,0,.093,gold))
      a.animate(0,t=>parrot.position.set(x(start+k*step*t),1+.653*Math.abs(Math.sin(k*t*pi)),0))
      a.animate(2,t=>{if(t>0)parrot.position.set(x(prev+step*t),1+.826*Math.sin(pi*t),0)})
      estimate(a,n,end)
      result(a,range(k+2).map(j=>start+step*j).join(' → '))
    }
  }))
}

function arrow(lower:boolean,k:number):Entry{
  const nums=lower?[8,-6,2,5,-3,-4]:[5,3,-2,4,-5,3]
  const seq=nums.slice(0,k+3),change=seq.pop()!
  const start=seq.reduce((u,v)=>u+v),end=start+change
  return adjust('箭头传数 · '+(lower?'下':'上')+'行第'+(k+1)+'站',['填入方框',0,10,end],['接力','看箭头','传得数'],n=>({
    steps:['先算'+nums[0]+read(nums[1])+'得到'+(nums[0]+nums[1])+(k?'，沿着前面的箭头算到'+start:'')+'。','这一站从'+start+'出发，'+(change<0?'向左':'向右')+'走'+Math.abs(change)+'格，你填了'+n+'。',(n===end?'答对了':'看清方向')+'，'+start+read(change)+'等于'+end+(k<3?'，下一站从'+end+'出发。':'，这就是最后一个数。')],
    demo:a=>{
      const x=(v:number)=>(v-5)*.804
      let value=nums[0]
      for(const [j,v] of nums.slice(1,k+3).entries()){
        const y=2.173-.456*j,from=x(value),to=x(value+v)
        const last=j===k+1,s=last?1:0,color=last?gold:lower?green:sky
        const stem=a.rod([from,y,0],[to,y,0],.053,color,s,read(v))
        const tip=a.solid(new a.T.ConeGeometry(.144,.292,12),color,[to,y,0],s,'箭头终点')
        tip.rotation.z=-Math.sign(v)*pi/2
        a.animate(s,t=>{
          const u=last?t:Math.min(1,Math.max(0,(k+1)*t-j))
          stem.position.x=from+(to-from)*u/2
          stem.scale.y=u
          tip.position.x=from+(to-from)*u
        })
        a.ball(from,y,0,.104,cream,s,'从'+value+'出发')
        a.label(sign(v),[(from+to)/2,y+.197,0],s,.303)
        value+=v
      }
      for(const i of range(11))a.label(String(i),[x(i),-.181,0],0,.354)
      a.rod([x(end),1.716-.456*k,0],[x(end),.041,0],.026,gold,2,'对准终点')
      estimate(a,n,end)
      result(a,seq[0]+seq.slice(1).map(sign).join('')+sign(change)+' = '+end)
    }
  }))
}

const mushrooms=adjust('两只兔子的蘑菇 · 括线下面填几',['一共几朵',0,10,7],['找两堆','合起来','检查'],n=>({
  steps:['灰兔旁有三朵蘑菇，白兔旁有四朵，括线把哪两堆连在了一起？','把两堆推到一起，一朵只数一次，你数到'+n+'。',(n===7?'答对了':'兔子不算在里面')+'，三加四等于七，一共七朵。'],
  demo:a=>{
    for(const d of [-1,1]){
      const c=d<0?0xa19d9b:cream
      const g=a.group(3.832*d,1.073,0,0,d<0?'灰兔':'白兔')
      g.add(a.ball(0,-.171,0,.451,c),a.ball(0,.369,0,.331,c))
      for(const side of [-1,1]){
        const ear=a.ball(.156*side,.874,0,.121,c)
        ear.scale.y=2.61;ear.rotation.z=-.14*side
        g.add(ear,a.ball(.139*side,.387,.289,.037,navy))
      }
    }
    for(const i of range(7)){
      const x=(i-3)*.739
      const g=a.group(x+(i<3?-.434:.434),1.011+.246*(i%2),0,0,'第'+(i+1)+'朵蘑菇')
      const cap=a.ball(0,.212,0,.334,i<3?wood:gold)
      cap.scale.y=.621
      g.add(a.drum(0,0,0,.107,.527,cream),cap)
      a.move(g,1,[x,.393,0],.331)
    }
    a.path([[-2.691,-.021],[-2.691,-.247],[-.164,-.247],[0,-.53],[.164,-.247],[2.691,-.247],[2.691,-.021]],cream,2)
    estimate(a,n,7)
    result(a,'3 + 4 = 7')
  }
}))

export const relayTen:Entry[]=[
  ...[[2,3],[5,4],[2,3,4],[8,-3],[5,-2],[8,-3,-2],[4,2],[6,-4],[4,2,-4]].map((arr,i)=>sum('第'+(1+Math.floor(i/3))+'列接着算',arr)),
  ...range(5).map(i=>relay(false,i)),...range(4).map(i=>relay(true,i)),
  ...range(4).map(i=>arrow(false,i)),...range(4).map(i=>arrow(true,i)),
  ...[[1,4,5],[2,4,4],[7,2,-5],[10,-1,-4],[10,-4,-4],[7,-5,2]].map(v=>sum('先看左边',v)),
  mushrooms,sum('知识图里的连加',[3,4,3]),sum('知识图里的混合运算',[9,-5,4])
]
export const reviewTen:Entry[]=[
  ...[[6,3,-4],[8,2,-5],[3,3,3],[8,-6,-2],[10,-6,5],[9,-2,-2]].map(v=>sum('复习时先算哪一步',v)),
  ...[[2,8],[8,2],[10,-2],[10,-8]].map(v=>sum('成长档案里的二、八和十',v))
]
