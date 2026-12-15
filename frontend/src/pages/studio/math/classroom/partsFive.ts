import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,red,cream,gold,wood,navy,range,pi} from './stage.ts'

function pieces(a:Stage,x:number,y:number,n:number,missing:number,merge:boolean){
  const v=[x,y,x+y],dirs=merge?-1:1
  for(const [i,k] of v.entries()){
    const dx=[-2.455,2.455,0][i],dy=(i===2?1.084:-1.084)*dirs+.301
    const count=missing===i?n:k
    const s=i===missing?1:0
    const color=[sky,green,gold][i]
    a.box(dx,dy,-.252,3.783,1.129,.25,navy,0,'第'+(i+1)+'栏')
    if(i<2)a.rod([dx*.937,dy+.595*dirs,0],[dx*.201,.759*dirs+.301,0],.041,cream,0,'分合线')
    for(const j of range(count)){
      const u=dx+(j-(count-1)/2)*.657
      const bead=a.ball(u,dy,0,.274,color,s,['左边一份','右边一份','两份合计'][i])
      a.animate(s,t=>bead.scale.setScalar(Math.min(1,Math.max(0,t*count-j))))
    }
    const outside=(i===2?1:-1)*dirs
    a.label(String(count),[dx,dy+.859*outside],s,.403)
    if(i===missing){
      const tag=a.ring(dx,dy+.859*outside,.135,.308,n===k?green:red,2,n===k?'正好':'还要改',.041)
      a.animate(2,t=>tag.scale.setScalar(t))
    }
  }
  const total=missing===2?n:x+y,left=missing===0?n:x,right=missing===1?n:y
  const same=left+right===total
  const guide=a.group(0,.288,.274,2,same?'两份合起来正好':'两排还不一样长')
  for(const j of [0,1])for(const i of range(j?total:left+right)){
    guide.add(a.ball(-1.43+.365*i,j?.185:-.185,0,.142,j?gold:i<left?sky:green))
  }
  a.animate(2,t=>guide.scale.x=t)
  a.label(left+' + '+right+(same?' = ':' ≠ ')+total,[merge?3.28:-3.28,merge?-1.133:1.53],2,.397)
}
function fill(x:number,y:number,missing:number,merge=false):Entry{
  const values=[x,y,x+y],v=values[missing]
  const [l,r,all]=values.map((k,i)=>i===missing?'□':String(k))
  const reason=missing===2?x+'和'+y+'合起来是'+v:'从'+(x+y)+'里去掉已知的'+(missing?x:y)+'，还剩'+v
  return adjust((merge?'合起来 · ':'分一分 · ')+(merge?l+' 和 '+r+' 组成 '+all:all+' 分成 '+l+' 和 '+r),['空格试填',1,5,v],['看位置','试填','两排核对'],n=>({
    steps:['空格是'+['左边的一份','右边的一份','两份合起来的总数'][missing]+'。','试填'+n+'，把蓝色和绿色的珠子排成一行，与金珠比较。',(n===v?'填对了，':'再试试，')+reason+'。'],demo:a=>pieces(a,x,y,n,missing,merge)
  }))
}
function snow(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.833
    const g=a.group(x,.428,0,0,'第'+(i+1)+'个雪人')
    g.add(a.ball(0,-.346,0,.551,cream),a.ball(0,.432,0,.426,cream),a.drum(0,.87,0,.327,.366,sky),a.ball(0,.354,.406,.084,red),a.drum(0,.068,0,.459,.104,gold))
    for(const d of [-1,1])g.add(a.ball(.133*d,.532,.381,.048,navy),a.rod([.411*d,-.203,0],[.7*d,.038,0],.054,wood))
    a.label('第'+(i+1)+'个',[x,-1.019],i>=2&&i<4?2:0,.313)
    if(i===2||i===3){
      const cover=a.box(x,.411,.902,1.857,2.291,.142,navy,0,'挡住的位置')
      a.animate(2,t=>cover.scale.setScalar(1-t))
    }
    if(i===n-1){
      const arrow=a.ball(x,1.93,.512,.15,gold,1,'所选的位置')
      a.move(arrow,1,[x,1.781,.512],.404)
    }
  }
  result(a,'第 3 个和第 4 个，共 2 个')
}
function compare(a:Stage,x:number,y:number,reverse:boolean){
  for(const [j,n] of [x,y].entries()){
    const dir=j?1:-1
    for(const i of range(n)){
      const b=a.drum(dir*2.55,-1.372+i*.826,0,.644,.717,j?gold:sky,j,'一层')
      a.move(b,j,[b.position.x,b.position.y],.262)
      const ring=i>=Math.min(x,y)?a.ring(dir*2.55,-1.372+i*.826,.786,.715,cream,2,'多出的一层',.033):null
      if(reverse)a.animate(2,t=>{
        b.position.x=dir*2.55*Math.cos(pi*t)
        b.position.z=dir*.864*Math.sin(pi*t)
        if(ring)ring.position.set(b.position.x,b.position.y,b.position.z+.786)
      })
    }
  }
  const larger=(x>y)!==reverse
  for(const d of [-1,1]){
    const bar=x===y?a.rod([-.725,d*.247,.12],[.725,d*.247,.12],.061,green,2,'同样高'):
      a.rod([larger?-.718:.718,.302+d*.613,.121],[larger?.718:-.718,.302,.121],.076,green,2,'开口朝较大的一边')
    a.animate(2,t=>bar.scale.y=t)
  }
  result(a,(reverse?y:x)+(x===y?' = ':larger?' > ':' < ')+(reverse?x:y))
}
function swap(x:number,y:number,reverse=false):Entry{
  const [left,right]=reverse?[y,x]:[x,y]
  return [(reverse?'调换两数再填符号 · ':'两摞积木比高 · ')+x+' 和 '+y,'看左边 从同一条底线开始，左边叠起'+x+'层。','看右边 右边是'+y+'层，每层厚度相同。',x===y?'看高度 两边一样高，五等于五，用等号。':'看开口 '+(reverse?'现在两边交换位置，':'')+left+(left>right?'大于':'小于')+right+'，开口朝'+Math.max(x,y)+'。',a=>compare(a,x,y,reverse)]
}
function trial(limit:number,first:boolean,more:boolean):Entry{
  const sign=more===first?' > ':' < '
  return adjust('零到五试填 · '+(first?'□'+sign+limit:limit+sign+'□'),['空格填几',0,5,more?limit+1:limit-1],['读要求','试一个数','验证'],n=>{
    const ok=more?n>limit:n<limit
    return {steps:['空格里的数要比'+limit+(more?'大。':'小。'),'试填'+n+'，沿着数线从零出发，找到它的位置。',(ok?'可以填，':'不能填，')+(n===limit?'两个数相等。':n+(n>limit?'在右边，比':'在左边，比')+limit+(n>limit?'大。':'小。'))],demo:a=>{
      const pos=(k:number)=>(k-2.5)*1.513
      a.rod([-4.161,0,0],[4.161,0,0],.044,cream,0,'数线')
      for(const i of range(6)){
        a.box(pos(i),0,0,.066,.359,.108,cream,0,'数线刻度')
        a.label(String(i),[pos(i),-.478],0,.408)
      }
      const pin=a.drum(pos(limit),.726,0,.209,1.053,gold,0,'边界数')
      pin.rotation.y=pi/4
      const bead=a.ball(pos(0),first?1.796:-1.219,.13,.291,sky,1,'试填的数')
      a.move(bead,1,[pos(n),bead.position.y,.13],.435)
      for(const i of range(6))if(more?i>limit:i<limit){
        const ring=a.ring(pos(i),-.471,.179,.324,green,2,'可以填'+i,.037)
        a.animate(2,t=>ring.scale.setScalar(t))
      }
      result(a,(first?n+sign+limit:limit+sign+n)+(ok?'  成立':'  不成立'))
    }}
  })
}
export const partsFive:Entry[]=[
  fill(2,3,1),fill(2,2,0),fill(1,2,2),fill(1,4,1),fill(3,1,1),
  fill(3,2,1,true),fill(1,1,1,true),fill(2,1,1,true),fill(1,3,0,true),
  adjust('五朵花分两份 · 每边至少一朵',['左边花数',1,4,2],['摆五朵','移到两边','报结果'],n=>({
    steps:['桌上共有五朵花。','左边取'+n+'朵，其他的放右边。','左边'+n+'朵，右边'+(5-n)+'朵，两边合起来还是五朵。'],demo:a=>{
      for(const i of range(5)){
        const g=a.group((i-2)*1.447,1.183,0,0,'一朵花')
        for(const j of range(5))g.add(a.ball(.352*Math.sin(2*pi*j/5),.352*Math.cos(2*pi*j/5),0,.228,red))
        g.add(a.ball(0,0,.212,.184,gold))
        a.move(g,1,[(i-2)*1.447+(i<n?-.551:.551),-.351])
        a.ball((i-2)*1.447+(i<n?-.551:.551),-1.316,0,.136,i<n?sky:gold,2,'这一份的一朵')
      }
      result(a,n+' + '+(5-n)+' = 5')
    }
  })),
  adjust('遮住雪人 · 哪些序号看不见',['检查第几个',1,5,3],['读序号','先猜','揭开'],n=>({
    steps:['能看见第一、第二和第五个雪人。','看第'+n+'个，想想它刚才有没有被挡住。',(n===3||n===4?'猜中了。':'这个原先看得见。')+'第二和第五之间隔着第三、第四两个雪人。'],demo:a=>snow(a,n)
  })),
  adjust('全家照 · 五个人和第五个人',['从左选第几人',1,5,5],['数人数','从左数','区分含义'],n=>({
    steps:['从左到右有五人，抱着的小宝宝也算一人。','现在指到从左边数第'+n+'人。','一共有五人说的是总数，第'+n+'人只说其中一人的位置。'],demo:a=>{
      for(const [i,k] of [1,.824,.714,.457,1.056].entries()){
        const x=(i-2)*1.719,y=i===3?.872:-.706+k
        a.actor(x,y,i===3?gold:i%2?green:sky,0,'第'+(i+1)+'人',k)
        a.label(String(i+1),[x,-1.136],1,.431)
        if(i===n-1)a.ring(x,y+.637*k,.539,.541,red,2,'选的是这个人')
      }
      const dot=a.ball(-3.438,2.052,0,.125,gold,1,'从左数')
      a.move(dot,1,[(n-3)*1.719,2.052],.212)
      result(a,'共 5 人，选第 '+n+' 人')
    }
  })),
  swap(4,2,true),swap(4,5,true),swap(3,1,true),
  swap(5,2),swap(3,5),swap(4,3),swap(5,5),swap(4,1),
  trial(3,true,true),trial(5,true,false),trial(4,false,false),trial(2,false,true),
]
