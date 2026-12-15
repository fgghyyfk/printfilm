import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {sky,green,red,cream,navy,gold,range} from './stage.ts'
import {compareTwenty} from './twentySums.ts'
import {bird} from './courtyard.ts'

function strict(x:number,y:number,subtract=false):Entry{
  const stop=Math.abs(x-y),last=stop-1
  const valid=subtract?'大于':'小于'
  return adjust('能填几 · '+x+(subtract?' − □ > ':' + □ < ')+y,['试填一个数',0,10,last],['看条件','逐个试','找范围'],n=>{
    const v=subtract?x-n:x+n
    return {steps:['算式得数要'+valid+y+'，刚好相等也不行。',x+(subtract?'减':'加')+n+'得'+v+'，'+(v===y?'这时相等。':n<stop?'满足条件。':'已经越过界限。'),(n<stop?'可以填'+n:'不能填'+n)+'，在零到十里，零到'+last+'都行。'],demo:a=>{
      const pos=(i:number)=>(i-5)*.795
      for(const j of range(11)){
        const p=pos(j),value=subtract?x-j:x+j
        a.label(String(j),[p,-.959],0,.363)
        const bar=a.box(p,-.543,0,.605,value*.124,.418,j===stop?gold:j<stop?sky:red,1,'试填'+j+'得'+value)
        a.animate(1,t=>{bar.scale.y=t;bar.position.y=-.543+t*value*.062})
        if(j<stop)a.ball(p,-1.472,0,.15,green,2,'可以填'+j)
      }
      a.rod([-4.383,-.543+y*.124,.383],[4.383,-.543+y*.124,.383],.032,cream,0,'相等的界限')
      const pin=a.ring(pos(0),-.957,.127,.305,gold,1,'正在试填的数',.031)
      a.move(pin,1,[pos(n),-.957,.127],.116)
      result(a,'可填 0 到 '+last+'，不能填 '+stop)
    }}
  })
}
function mental(x:number,change:number):Entry{
  const end=x+change,minus=change<0,count=Math.abs(change)
  const expression=x+(minus?' − ':' + ')+count
  return adjust('十格盘口算 · '+expression,['试选得数',0,20,end],['原来','移动','点数'],n=>({
    steps:['先摆出'+x+'颗，试选得数'+n+'。',(minus?'拿出':'放入')+count+'颗，'+(end===0?'盘里空了。':end>=10?'先数满的一排。':'看盘里还有几颗。'),x+(minus?'减':'加')+count+'得'+end+'，'+(n===end?'选对了。':'和试选的数相差'+Math.abs(n-end)+'。')],demo:a=>{
      for(const i of range(20)){
        const p=(i%10-4.5)*.854,q=i<10?1.969:.869
        a.box(p,q,-.273,.815,.897,.271,navy,0,'第'+(i+1)+'格')
        if(i<Math.max(x,end)){
          const extra=i>=(minus?end:x),u=(i-(minus?end:x)-(count-1)/2)*.811
          const token=a.ball(extra&&!minus?u:p,extra&&!minus?-.472:q,0,.317,extra?gold:sky,0,extra?(minus?'拿出的':'加进的'):'原来的')
          if(extra)a.move(token,1,minus?[u,-.472,.214]:[p,q,.162],.357)
        }
        if(i<end)a.ball((i-9.5)*.414,-1.503,.012,.133,green,2,'结果中第'+(i+1)+'颗')
      }
      const mark=a.ring((n-10.5)*.414,-1.503,.243,.192,n===end?green:red,0,'我的估计是'+n,.034)
      a.animate(0,t=>mark.scale.setScalar(.659+.341*t))
      a.box(-4.153+end*.414,-1.503,.266,.047,.544,.061,cream,2,'实际的末尾')
      result(a,expression+' = '+end)
    }
  }))
}
function trio(x:number,y:number):Entry{
  const total=x+y
  return adjust('加减互查 · 总数'+total,['第一部分',1,total-1,x],['合并','去掉第二部分','换过来'],n=>{
    const other=total-n
    return {steps:[n+'加'+other+'得'+total+'。','去掉'+other+'，还剩'+n+'。','把刚才的放回，再去掉'+n+'，还剩'+other+'。'],demo:a=>{
      for(const i of range(total)){
        const first=i<n,p=(i%8-3.5)*.966,q=i<8?1.497:.195
        const g=a.box(p,q,0,.792,.791,.744,first?sky:gold,0,first?'第一部分':'第二部分')
        a.actions.push((s,t)=>{
          const f=s===0?0:s===1?first?0:t:first?t:1-t
          g.position.y=q-1.341*f;g.scale.setScalar(1-.769*f)
        })
      }
      a.label(n+' + '+other+' = '+total,[0,2.372],0,.427)
      a.label(total+' − '+other+' = '+n,[-2.179,-1.651],1,.441)
      a.label(total+' − '+n+' = '+other,[2.179,-1.651],2,.441)
      result(a,'两部分相加，再分别减去一部分')
    }}
  })
}
const second=adjust('第二行接龙 · 从十五出发',['算到第几步',1,5,5],['出发','接着算','回看'],n=>{
  const row=[15,10,16,6,14,11],d=[-5,6,-10,8,-3]
  return {steps:['先记住十五。','第'+n+'步从'+row[n-1]+(d[n-1]>0?'加':'减')+Math.abs(d[n-1])+'。','这一步得到'+row[n]+'，每次都用上一步的答案继续算。'],demo:a=>{
    for(const [i,v] of row.entries()){
      const p=(i-2.5)*1.427
      const bar=a.box(p,-1.226,0,1.025,v*.184,.777,i===n?gold:sky,i?1:0,'第'+i+'步的结果')
      a.animate(1,t=>{
        const f=i?Math.max(0,Math.min(1,t*n-i+1)):1
        bar.scale.y=f;bar.position.y=-1.226+v*.092*f
      })
      if(i<=n)a.label(String(v),[p,v*.184-.866],i?1:0,.395)
      if(i&&i<=n)a.label((d[i-1]>0?'+':'−')+Math.abs(d[i-1]),[p-.693,-1.632],1,.355)
    }
    segment(a,-4.119,(n-2.5)*1.427+.513,-1.949,2,gold,'走过的步骤')
    result(a,row.slice(0,n+1).join(' → '))
  }}
})
const birds=adjust('两棵树旁 · 空中和树上的鸟',['飞翔的鸟',7,11,9],['树上','空中','合计'],n=>({
  steps:['右边的树上停着三只白鸟。','空中飞着'+n+'只，数过的移到一排。',n+'加三得'+(n+3)+'，这次只数鸟。'],demo:a=>{
    a.tree(-2.866,-1.524,0,1.268)
    a.tree(2.598,-1.524,0,1.268)
    for(const i of range(n+3)){
      const fly=i<n
      const p=a.size(bird(a,'鸽子',fly?(i-(n-1)/2)*.76:1.798+(i-n)*.837,fly?1.998+.384*Math.sin(i):.751-.451*((i-n)%2),fly?1:0),.566)
      if(fly)a.move(p,1,[p.position.x,2.171,.354],.338)
      a.ball((i-(n+2)/2)*.621,-1.603,.214,.142,fly?sky:gold,2,'第'+(i+1)+'只鸟')
    }
    result(a,n+' + 3 = '+(n+3)+' 只')
  }
}))
export const reviewTwenty:Entry[]=[
  compareTwenty(5,9,14),compareTwenty(9,0,18,-10),compareTwenty(7,8,16),
  compareTwenty(10,-8,7),compareTwenty(12,0,3,8),compareTwenty(9,6,15),
  strict(9,15),strict(18,10,true),strict(13,19),
  mental(8,7),mental(6,9),mental(5,8),mental(6,10),mental(8,-6),mental(7,-3),mental(9,-4),mental(19,-9),
  mental(9,4),mental(2,8),mental(7,5),mental(11,-10),mental(9,-7),mental(4,8),mental(7,-7),mental(10,6),
  trio(10,5),trio(7,9),trio(6,7),second,birds
]
