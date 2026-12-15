import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {green,gold,sky,red,cream,navy,wood,range,pi} from './stage.ts'

// 只用几何教具表示面值，不复制货币图案。
function token(a:Stage,x:number,y:number,s:number,v:number,u:string,note:boolean){
  const c=u==='分'?green:u==='角'?sky:gold
  const coin=note?a.box(x,y,0,1.94,.959,.138,c,s,v+u):a.drum(x,y,0,.45,.139,c,s,v+u)
  if(!note)coin.rotation.x=pi/2
  const face=a.label(v+u,[x,y,.125],s,note?.387:.287,'#153145')
  for(const o of [coin,face])a.move(o,s,[x,y],.358)
}
function faces(title:string,values:number[],units:string[],paper:boolean,tip:string):Entry{
  const names=values.map((v,i)=>v+units[i])
  return ['辨面值 · '+title,'第一种 看清数字和单位，左边是'+names[0]+'。','再看 中间是'+names[1]+'。','一起读 右边是'+names[2]+'。'+tip+'。',a=>{
    for(const [i,n] of values.entries()){
      const x=(i-1)*2.965
      token(a,x,1.431,i,n,units[i],paper)
      const count=n>=10?n/10:units[0]!==units[1]&&units[i]==='元'?10:n
      for(const j of range(count)){
        const px=x+(j%5-2)*.477
        const dot=a.ball(px,.199-Math.floor(j/5)*.51,.176,.214,i===1?red:cream,i,'一个小珠代表'+(n>=10?'十元':units[1]))
        a.animate(i,t=>dot.scale.setScalar(Math.max(0,Math.min(1,t*count-j))))
      }
      a.label('每颗 '+(n>=10?'10元':'1'+units[1]),[x,-1.123],i,.322)
    }
    result(a,names.join('   >   '))
  }]
}
function mixed(fine:boolean):Entry{
  const major=fine?'角':'元',minor=fine?'分':'角'
  return adjust('照图数钱 · '+(fine?'五角和一角旁边的分币':'纸币和一角硬币'),['一'+minor+'的个数',1,fine?2:5,fine?1:2],['同单位相加','数零钱','合读'],n=>{
    const lower=fine?[5,2,...range(n).map(()=>1)]:range(n).map(()=>1)
    const total=fine?7+n:n
    return {steps:['五'+major+'加一'+major+'，大单位共六'+major+'。',(fine?'五分加二分，再加':'再数')+n+'个一'+minor+'，小单位共'+total+minor+'。','先说大单位，再说小单位，合起来是6'+major+total+minor+'。'],demo:a=>{
      token(a,-1.32,1.635,0,5,major,!fine)
      token(a,1.32,1.635,0,1,major,!fine)
      lower.forEach((v,i)=>token(a,(i-(lower.length-1)/2)*1.034,.191,1,v,minor,false))
      for(const j of [0,1]){
        const count=j?total:6
        const x=j?2.13:-2.13
        for(const i of range(count)){
          const dot=a.drum(x+(i-(count-1)/2)*.422,.189,.287,.179,.107,j?fine?green:sky:fine?sky:gold,2,'一'+(j?minor:major))
          dot.rotation.x=pi/2
          a.move(dot,2,[dot.position.x,-1.217],.26)
        }
        segment(a,x-1.89,x+1.89,-1.564,2,cream,'同一单位放在一起')
      }
      result(a,'6 '+major+' '+total+' '+minor)
    }}
  })
}
function pyramid(fine:boolean):Entry{
  const upper=fine?'角':'元',lower=fine?'分':'角'
  return ['十个换一个 · 一'+upper+'换成一'+lower,'先分清 一'+upper+'可以换成多少个一'+lower+'呢？','数前三层 一加二加三，共六个一'+lower+'。','补最后一层 再来四个，凑够十个，所以一'+upper+'等于十'+lower+'。',a=>{
    token(a,-2.483,.367,0,1,upper,false)
    for(const j of range(4))for(const i of range(j+1))token(a,1.55+(i-j/2)*1.049,2.004-j*1.046,j<3?1:2,1,lower,false)
    segment(a,-.612,3.712,-1.725,2,cream,'四层共十个')
    result(a,'1 '+upper+' = 10 '+lower)
  }]
}
const prices=[55,20,140,60],items=['一本书','一件文具','一个大玩偶','一个小玩偶']
function price(jiao:number){return Math.floor(jiao/10)+'元'+(jiao%10?'5角':'')}
function goods(a:Stage,index:number,x:number,s:number){
  const y=1.488
  if(index===0){
    const b=a.book(x,y,0,red,s,'书')
    b.rotation.x=1.17
    a.animate(s,t=>b.rotation.z=.577*(1-t))
  }else if(index===1){
    const g=a.group(x,y,0,s,'铅笔')
    g.add(a.drum(0,0,0,.119,1.227,gold),a.drum(0,.655,0,.12,.171,red),a.drum(0,-.672,0,.069,.21,wood))
    a.animate(s,t=>g.rotation.z=-1.571+t)
  }else{
    const big=index===2
    const g=a.group(x,y,0,s,big?'大玩偶':'小玩偶')
    g.add(a.ball(0,-.267,0,.423,cream),a.ball(0,.272,0,.472,cream),a.ball(0,.174,.487,.077,navy))
    for(const d of [-1,1]){
      g.add(a.ball(d*.363,.611,0,.184,navy),a.ball(d*.194,.304,.422,.083,navy),a.ball(d*.388,-.261,0,.155,navy))
    }
    a.animate(s,t=>{g.rotation.y=(1-t)*pi;g.scale.setScalar(big?1:.671)})
  }
  a.label(price(prices[index]),[x,.376],s,.384)
}
function buy(i:number,j:number):Entry{
  const cost=prices[i]+prices[j]
  return adjust('逛三个摊位 · '+items[i]+'和'+items[j],['带几元',15,25,20],['选第一件','算总价','看够不够'],n=>{
    const budget=n*10,d=budget-cost
    return {steps:['带'+n+'元，先拿'+items[i]+'，标价'+price(prices[i])+'。','再拿'+items[j]+'，是'+price(prices[j])+'，合起来'+price(cost)+'。',d===0?'钱正好用完。':d<0?'红色越过了预算，还差'+price(-d)+'。':'买完还剩'+price(d)+'，数一数浅色的一段。'],demo:a=>{
      goods(a,i,-2.253,0)
      goods(a,j,2.253,1)
      for(const k of range(Math.max(budget,cost)/5)){
        const x=-4.337+k*.157,y=-.673
        const left=k<prices[i]/5,phase=left?0:k<cost/5?1:2
        const b=a.box(x,y,0,.14,k%2?.471:.586,.258,k>=budget?red:k>=cost?cream:left?sky:gold,phase,'每格五角')
        a.animate(phase,t=>b.scale.y=t)
      }
      const stop=-4.415+budget/5*.157
      const mark=a.rod([stop,-1.393,.204],[stop,-.149,.204],.04,green,2,'带来的钱')
      a.move(mark,2,[stop,-.771,.204],.332)
      a.label(n+'元',[stop,-1.636],2,.342)
      result(a,price(cost)+(d<0?' > ':d===0?' = ':' < ')+n+'元')
    }}
  })
}
export const shopChecks:Entry[]=[
  faces('整十和整百的纸币',[100,50,20],['元','元','元'],true,'这里每颗珠代表十元'),
  faces('十元及以下的纸币',[10,5,1],['元','元','元'],true,'把十元那一颗换成十颗一元也一样多'),
  faces('一元和以角计的硬币',[1,5,1],['元','角','角'],false,'一元等于十角，两端的数字一样，单位不同'),
  faces('以分计的硬币',[5,2,1],['分','分','分'],false,'单位相同，看面值数字就能比较'),
  mixed(false),mixed(true),pyramid(false),pyramid(true),
  ...prices.flatMap((_,i)=>range(prices.length-i).map(k=>buy(i,i+k)))
]

function receipt(index:number,paid:number,sell:boolean):Entry{
  const amount=prices[index]/10
  return adjust((sell?'卖出记录 · ':'买入记录 · ')+items[index],[sell?'收到几元':'递出几元',amount,paid+2,paid],['看价签','看付款','对账'],n=>({
    steps:[(sell?'卖出':'买入')+items[index]+'，价格是'+amount+'元。',(sell?'先收到':'先交出')+n+'元，每一枚筹码表示一元。',n===amount?'刚好付清，找零栏写零。':'反方向退回'+(n-amount)+'元，'+n+'减'+(n-amount)+'正好是'+amount+'元。'],
    demo:a=>{
      const d=sell?-1:1
      goods(a,index,0,0)
      for(const k of [-1,1]){
        a.actor(k*3.394,1.487,k<0?sky:gold,0,k<0?'我':'同伴',.789)
        a.label(k===-d?'买家':'卖家',[k*3.394,.423],0,.343)
      }
      for(const i of range(n)){
        const x=(i%5-2)*.495,y=-.24-Math.floor(i/5)*.416
        const dot=a.drum(x-2.729*d,y,0,.191,.14,i<amount?gold:green,1,i<amount?'货款一元':'找零一元')
        dot.rotation.x=pi/2
        a.actions.push((s,t)=>{
          const f=s===1?t:s===2?i<amount?1:1-t:0
          dot.position.set(x+(f*2-1)*d*2.729,y+.814*f*(1-f),f*.163)
        })
      }
      for(const k of [-1,1])a.box(k*2.729,-.877,-.269,2.827,1.784,.192,navy,0,'一列列核对')
      const mark=a.ring(d*2.729,-.32,.29,.262,cream,2,'第一枚货款',.032)
      a.move(mark,2,[d*2.729-.99,-.24,.29])
      result(a,'价格 '+amount+' 元   付款 '+n+' 元   找零 '+(n-amount)+' 元')
    }
  }))
}
function coins(v:number){
  const parts:number[]=[]
  for(const p of [5,2,1])while(v>=p){v-=p;parts.push(p)}
  return parts
}
shopChecks.push(
  receipt(1,5,false),receipt(3,10,false),receipt(2,20,true),receipt(1,10,true),
  adjust('研究面值 · 一分、二分和五分能怎样搭配',['要付几分',1,9,8],['先看金额','换成大面值','复算'],n=>{
    const parts=coins(n)
    return {steps:['先摆'+n+'个一分，钱数是'+n+'分。','试着先凑五分，再凑二分，最后用一分补齐。','可以用'+parts.map(p=>p+'分').join('、')+'，共'+parts.length+'枚，换法可以不同。'],demo:a=>{
      for(const j of range(n))token(a,j-.5*(n-1),1.912,0,1,'分',false)
      let k=0
      for(const [i,v] of parts.entries()){
        const x=i-(parts.length-1)*.5
        token(a,x,-.911,1,v,'分',false)
        for(const j of range(v)){
          const dot=a.ball(k++-.5*(n-1),1.272,.116,.085,i%2?red:gold,2,'相当于一分')
          a.move(dot,2,[x+(j-(v-1)/2)*.18,.05,.133])
        }
      }
      result(a,parts.join(' + ')+' = '+n+' 分')
    }}
  }),
  adjust('小讲堂 · 查验八元玩偶的找零',['试找几元',0,5,2],['先看收款','拿出零钱','查验'],n=>({
    steps:['买家付了十元，把十颗珠排成一行。','试着从右边退回'+n+'元，卖家就留下'+(10-n)+'元。',n===2?'留下的八元和定价一样，找对了。':n<2?'留下超过八元，还要再找'+(2-n)+'元。':'留下不足八元，多找了'+(n-2)+'元。'],
    demo:a=>{
      for(const i of range(10)){
        const x=(i-4.5)*.82
        const b=a.ball(x,1.656,0,.337,i>=8?gold:sky,0,'买家付的一元')
        a.move(b,1,[x,i<10-n?.227:-1.23],.296)
        if(i<8)a.ring(x,.227,.229,.398,green,2,'售价中的一元',.033)
      }
      segment(a,-4.1,2.46,-.26,2,cream,'八元')
      result(a,'10 − '+n+' = '+(10-n)+'  元')
    }
  })),
  adjust('评价活动 · 给购物准备和交流各选一项表现',['准备得到几朵花',1,3,2],['回想','评价准备','评价交流'],n=>({
    steps:['看看有没有提前准备标签、找零和记录单。','假设给准备工作选了'+n+'朵花，请举出对应的例子。','下面以三朵花为例，试着向同伴说清楚价钱和找零。'],
    demo:a=>{
      a.book(-2.659,1.452,0,sky,0,'记录单').rotation.x=1.281
      token(a,0,1.452,0,1,'元',false)
      a.box(2.659,1.452,0,1.375,.739,.167,cream,0,'标签')
      a.label('2元',[2.659,1.452,.194],0,.414,'#152541')
      for(const row of [0,1]){
        const y=.08-row*1.25
        a.label(row?'交流':'准备',[-2.72,y],row+1,.452)
        for(const i of range(3)){
          const x=-.73+i*1.615
          const flower=a.group(x,y,0,row+1,'第'+(i+1)+'朵')
          for(const j of range(5))flower.add(a.ball(.281*Math.sin(2*pi*j/5),.281*Math.cos(2*pi*j/5),0,.214,row||i<n?red:navy))
          flower.add(a.ball(0,0,.211,.18,row||i<n?gold:cream))
          a.animate(row+1,t=>flower.rotation.z=(t-1)*pi)
        }
      }
      result(a,'用一件事说明自己的评价')
    }
  }))
)
