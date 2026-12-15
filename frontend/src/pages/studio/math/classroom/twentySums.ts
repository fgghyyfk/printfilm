import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {sky,green,gold,red,navy,cream,range,colors} from './stage.ts'
import {item} from './matchPictures.ts'

function gifts(crayons:boolean):Entry{
  const start=crayons?17:13
  return adjust(crayons?'盒里有几支蜡笔':'两堆糖果共有多少',[crayons?'盒外支数':'右边颗数',1,7,crayons?5:3],['看总量','移动','检查'],n=>{
    const total=crayons?start-n:start+n
    return {steps:[crayons?'盒内盒外一共十七支蜡笔。':'左边一堆有十三颗糖。',crayons?'把盒外的'+n+'支移到一旁。':'把右边的'+n+'颗移到左边一起数。',start+(crayons?'减':'加')+n+'得'+total+'，'+(crayons?'盒里有'+total+'支。':'一共有'+total+'颗。')],demo:a=>{
      if(crayons){
        a.box(-1.663,.619,-.247,5.542,3.727,.334,navy,0,'打开蜡笔盒')
        a.box(-1.663,-1.13,.143,5.542,.224,.571,gold,0,'盒边')
      }
      const x=(i:number)=>-4.081+i%10*.533,y=(i:number)=>i<10?1.509:-.172
      for(const i of range(crayons?17:total)){
        const extra=i>=(crayons?total:start),j=i-(crayons?total:start)
        const px=1.85+(j%4)*.652,py=1.393-Math.floor(j/4)*1.492
        const g=a.group(extra&&!crayons?px:x(i),extra&&!crayons?py:y(i),0,0,crayons?'第'+(i+1)+'支蜡笔':'第'+(i+1)+'颗糖')
        const c=colors[i%6]
        if(crayons)g.add(a.drum(0,0,0,.176,1.058,c),a.drum(0,-.236,0,.183,.087,cream),a.solid(new a.T.ConeGeometry(.176,.311,16),c,[0,.684,0],0))
        else{
          g.add(a.drum(0,0,0,.215,.458,c))
          for(const d of [-1,1])g.add(a.ball(0,d*.326,0,.112,c))
          g.rotation.z=.244
        }
        if(extra)a.move(g,1,crayons?[px,py,.153]:[x(i),y(i),.148],.542)
      }
      for(const i of range(total))a.ball(x(i),y(i)-.72,.318,.081,green,2,'要求的部分')
      result(a,start+(crayons?' − ':' + ')+n+' = '+total+(crayons?' 支':' 颗'))
    }}
  })
}
const term=(v:number)=>v<0?'−'+(-v):'+'+v
const read=(v:number)=>v<0?'减'+(-v):'加'+v
const pos=(i:number)=>.414*(i-10)
function ruler(a:Stage){
  for(const k of range(21)){
    a.box(pos(k),-.016,0,.374,.296,.696,k===10?gold:k%5?navy:sky,0,'第'+k+'格')
    a.label(String(k),[pos(k),-.496],0,.249)
  }
}
function hop(a:Stage,from:number,by:number,s:number,y:number){
  const c=by<0?red:green
  const g=a.group(pos(from),y,0,s,'从'+from+read(by)+'到'+(from+by))
  g.add(a.ball(0,0,0,.191,c),a.ball(.063,.065,.139,.047,cream))
  a.move(g,s,[pos(from+by),y,.096],.767)
  const line=a.rod([pos(from),y,0],[pos(from+by),y,0],.04,c,s,'走过的距离')
  a.animate(s,t=>{line.position.x=pos(from+by*t/2);line.scale.y=t})
  for(const i of range(Math.abs(by))){
    const p=pos(from+(i+1)*Math.sign(by))
    const m=a.ball(p,y,.012,.087,c,s,'第'+(i+1)+'步')
    a.animate(s,t=>m.visible=t*Math.abs(by)>=i+1)
  }
}
function jump(x:number,y:number,z?:number):Entry{
  const b=x+y,c=b+(z??0)
  const sum=x+term(y)+(z===undefined?'':term(z))
  return adjust('数尺跳格 · '+sum,['估计得数',0,20,c],['起点','第一次跳','落点'],n=>({
    steps:['先找到'+x+'，你猜最后停在'+n+'。',x+read(y)+'，'+(y===0?'原地不动。':'向'+(y>0?'右':'左')+'走'+Math.abs(y)+'格，停在'+b+'。'),(z===undefined?'读出落点，':'接着'+read(z)+'，')+'得'+c+'。'+(n===c?'猜对了。':'再对照标记看一遍。')],demo:a=>{
      ruler(a)
      const pin=a.solid(new a.T.ConeGeometry(.192,.418,10),gold,[pos(n),-1.336,0],0,'我的估计')
      a.move(pin,0,[pos(n),-.978,0])
      a.ring(pos(x),0,.451,.248,sky,0,'起点',.032)
      hop(a,x,y,1,.568)
      if(z!==undefined)hop(a,b,z,2,1.329)
      const stop=a.drum(pos(c),1.15,0,.042,2.163,cream,2,'最后的得数')
      a.animate(2,t=>stop.scale.y=t)
      a.ring(pos(c),0,.481,.249,green,2,'最后一格',.041)
      result(a,sum+' = '+c)
    }
  }))
}
function same(x:number,y:number,other:number,change:number):Entry{
  const k=x+y,choices=[12,9,13,18]
  return adjust('相同得数连线 · '+x+term(y),['从左数选第几组',1,4,choices.indexOf(k)+1],['看上排','试连','验证'],n=>({
    steps:[x+read(y)+'得'+k+'。','下面第'+n+'组是'+['十加二','三加六','十五减二','八加十'][n-1]+'，算出'+choices[n-1]+'。',(choices[n-1]===k?'连对了，':'再找一找，')+other+read(change)+'也得'+k+'。'],demo:a=>{
      a.label(x+term(y),[y<0?-2.626:0,2.198],0,.504)
      for(const i of range(Math.max(x,k))){
        const away=i>=k,plus=i>=x,p=(i-8.5)*.407
        const ball=a.ball(plus?4.181:p,1.557,0,.173,away?red:plus?green:gold,0,'计数珠')
        a.move(ball,0,[p,away?2.258:1.557,.133],.194)
      }
      for(const [j,name] of ['10+2','3+6','15−2','8+10'].entries()){
        const p=(j-1.5)*2.133
        a.label(name,[p,-1.161],1,.436)
        for(const i of range(choices[j]))a.ball(p+(i%6-2.5)*.263,-.636+Math.floor(i/6)*.279,0,.115,choices[j]===k?gold:sky,2,'这一组的得数')
      }
      const bar=a.rod([0,1.239,0],[(n-2.5)*2.133,.203,0],.052,choices[n-1]===k?green:red,1,'试连')
      a.animate(1,t=>bar.scale.y=t)
      const p=(choices.indexOf(k)-1.5)*2.133
      segment(a,p-.786,p+.786,-1.568,2,green,'正确的算式')
      result(a,x+term(y)+' = '+other+term(change)+' = '+k)
    }
  }))
}
const pine=adjust('松鼠分松果 · 一只分一个',['松鼠只数',5,10,7],['点数','一一对应','数多余'],n=>({
  steps:['上排有十个松果，下排有'+n+'只松鼠。','一只松鼠分一个松果，分过的就移到下面。','十减'+n+'得'+(10-n)+'，'+(n===10?'刚好分完。':'松果比松鼠多'+(10-n)+'个。')],demo:a=>{
    for(const i of range(10)){
      const x=(i-4.5)*.891
      const nut=a.size(item(a,'松果',x,1.785,0),.784)
      if(i<n){
        a.size(item(a,'松鼠',x,-.709,0),.539)
        a.move(nut,1,[x,.149,.176])
      }else a.ring(x,1.785,.373,.421,gold,2,'多出的松果',.028)
    }
    segment(a,-4.421,-4.421+n*.891,-1.452,2,green,'已经分好')
    result(a,'10 − '+n+' = '+(10-n))
  }
}))
export function compareTwenty(x:number,y:number,z:number,w=0):Entry{
  const left=x+y,right=z+w,op=Math.sign(left-right),words=['小于','等于','大于']
  const first=y?x+term(y):String(x),second=w?z+term(w):String(z)
  return adjust('比一比 · '+first+' ○ '+second,['选 1小于 2等于 3大于',1,3,op+2],['算上排','算下排','对齐比较'],n=>({
    steps:[(y?x+read(y)+'得':'上排有')+left+'。',(w?z+read(w)+'得':'下排有')+right+'，你选了'+words[n-1]+'。',(n===op+2?'选对了，':'再比一次，')+left+words[op+1]+right+'。'],demo:a=>{
      for(const s of [0,1]){
        const p=s?z:x,q=s?w:y,b=p+q,h=s?-.721:1.476
        for(const i of range(Math.max(p,b))){
          const u=-3.943+i*.412,c=i>=b?red:i>=p?green:s?sky:gold
          const token=a.box(u,h+(i>=p?.63:0),0,.346,.379,.427,c,s,i>=b?'减掉的':'第'+(i+1)+'个')
          a.move(token,s,[u,h+(i>=b?(s?-.682:.682):0),.131],.173)
          if(i>=b)a.rod([u-.167,h+(s?-.826:.538),.395],[u+.167,h+(s?-.535:.83),.395],.026,cream,s,'划掉')
        }
      }
      const end=-4.149+Math.min(left,right)*.412
      const edge=a.box(end,.371,.261,.048,2.86,.208,cream,2,'比一比末尾')
      a.animate(2,t=>edge.scale.y=t)
      const mark=a.ring((n-2)*.816,.349,.036,.325,n===op+2?green:red,1,'选择的符号',.036)
      a.animate(1,t=>mark.scale.setScalar(.599+.401*t))
      for(const [i,v] of ['<','=','>'].entries())a.label(v,[(i-1)*.816,.349,.431],1,.395)
      result(a,first+' '+['<','=','>'][op+1]+' '+second)
    }
  }))
}
function fill(x:number,target:number):Entry{
  return adjust('沿着数尺补一段 · '+x+' + □ = '+target,['试添几个',0,5,target-x],['定位','往右走','看终点'],n=>({
    steps:['从'+x+'出发，目标是'+target+'。','走'+n+'格，到了'+(x+n)+'。',x+n===target?'正好走到目标，要填'+n+'。':(x+n>target?'走过了':'还差')+Math.abs(x+n-target)+'格，应该填'+(target-x)+'。'],demo:a=>{
      ruler(a)
      a.ring(pos(target),0,.489,.249,gold,0,'目标数',.042)
      a.ball(pos(x),.413,0,.166,sky,0,'加数')
      hop(a,x,n,1,.874)
      segment(a,pos(x),pos(target),-1.197,2,green,'正确的步数')
      result(a,x+' + '+(target-x)+' = '+target)
    }
  }))
}
export const twentySums:Entry[]=[
  gifts(false),gifts(true),
  same(11,2,15,-2),same(10,8,8,10),same(19,-10,3,6),same(13,-1,10,2),pine,
  jump(14,-3),jump(5,10),jump(16,0),jump(12,2),jump(10,-7),jump(17,-3),
  jump(7,3,5),jump(6,4,9),jump(8,2,6),jump(9,1,-4),jump(11,-1,5),jump(18,-8,-3),
  compareTwenty(15,0,16),compareTwenty(9,0,11),compareTwenty(20,0,19),
  compareTwenty(10,7,14),compareTwenty(19,-5,14),compareTwenty(16,-6,12),
  fill(7,10),fill(10,12),fill(11,13)
]
