import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {sky,gold,green,red,navy,cream,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {animal,bird} from './courtyard.ts'

function path(order:number[],second:boolean):Entry{
  return adjust('九格连线 · 从'+(second?'中间':'左上角')+'出发',['走到数字几',1,9,9],['找一','按顺序走','查位置'],n=>({
    steps:['先找到数字一，只有相邻的格子才能直接走。','每次找大一的数，走到'+n+'为止。','按格子从左到右、从上到下编号，终点在第'+order[n-1]+'格。'],demo:a=>{
      const points=order.map(k=>[((k-1)%3-1)*1.374,1.747-Math.floor((k-1)/3)*1.362,.222])
      points.forEach(([x,y],i)=>{
        a.box(x,y,-.151,1.328,1.306,.243,i===0?gold:navy,0,'第'+order[i]+'格')
        a.label(String(i+1),[x,y,.412],0,.465,i?'#fffce6':'#173243')
        if(i&&i<n){
          const bar=a.rod(points[i-1],points[i],.075,sky,1,'连接'+i+'和'+(i+1))
          const [u,v]=points[i-1]
          a.animate(1,t=>{
            const f=Math.min(1,Math.max(0,t*(n-1)-i+1))
            bar.position.set(u+(x-u)*f/2,v+(y-v)*f/2,.222)
            bar.scale.y=f
          })
        }
      })
      const dot=a.ring(points[0][0],points[0][1],.258,.457,green,1,'移动中的位置')
      a.animate(1,t=>{
        const u=t*(n-1),i=Math.floor(u),j=Math.min(n-1,i+1)
        dot.position.set(points[i][0]+(points[j][0]-points[i][0])*(u-i),points[i][1]+(points[j][1]-points[i][1])*(u-i),.258)
        dot.scale.setScalar(.743+.257*t)
      })
      const [x,y]=points[n-1]
      segment(a,-3.912,x-.46,y,2,gold,'停在这一行')
      a.rod([x,-1.704,.158],[x,y-.471,.158],.039,red,2,'停在这一列')
      result(a,'数字 '+n+' 在第 '+order[n-1]+' 格')
    }
  }))
}
function dragonfly(a:Stage){
  for(const j of [0,1]){
    const y=1.411-j*1.715
    a.rod([-4.288,y-.225,0],[4.267,y-.225,0],.059,green,j,'一片草叶')
    for(const i of range(j?3:5)){
      const x=(i-(j?1:2))*1.555
      const g=a.group(x,y,0,j,'一只蜻蜓')
      g.add(a.drum(0,0,.057,.087,.971,navy),a.ball(0,.376,.105,.155,sky))
      for(const d of [-1,1])for(const h of [-1,1]){
        const wing=a.ball(.313*d,.183+h*.151,0,.108,cream)
        wing.scale.x=2.963;wing.rotation.z=.386*h*d;g.add(wing)
      }
      a.move(g,j,[x,y,.218],.35)
      a.ball((i+5*j-3.5)*.81,-1.506,.114,.187,j?gold:sky,2,'每只数一次')
    }
  }
  result(a,'5 + 3 = 8 只')
}
function hidden(a:Stage,bottles:boolean,n:number){
  const total=bottles?10:9
  for(const i of range(total)){
    const v=i<total-n?i:i-total+n
    const px=i<total-n?-4.032+v%4*1.105:1.41+v%3*1.239,y=1.467-Math.floor(v/(i<total-n?4:3))*1.537
    const g=a.group(px,y,0,i<total-n?1:0,bottles?'一瓶':'一只蜗牛')
    if(bottles)g.add(a.drum(0,-.102,0,.273,.813,sky),a.drum(0,.348,0,.161,.278,cream),a.drum(0,.513,0,.16,.081,red))
    else{
      g.add(a.ball(0,0,0,.361,wood),a.ring(0,0,.314,.15,gold,0,'',.033),a.box(.047,-.322,0,.897,.181,.213,cream),a.ball(.376,-.13,0,.155,cream))
      for(const d of [-1,1])g.add(a.rod([.37,-.12,0],[.433+.124*d,.192,0],.026,navy))
    }
    const dot=a.ball((i-(total-1)/2)*.779,-1.416,.111,.159,i<total-n?sky:gold,2,'一个位置')
    a.animate(2,t=>dot.scale.setScalar(Math.max(0,Math.min(1,t*total-i))))
  }
  for(const i of range(21)){
    const grass=a.box(-4.514+i*.212,.719,.741,.263,3.18,.185,i%2?green:0x318654,0,'草丛里看不清')
    a.animate(1,t=>{grass.scale.y=1-t;grass.position.y=.719-1.59*t})
  }
  result(a,total+' − '+n+' = '+(total-n))
}
function compare(x:number,y:number,z:number):Entry{
  const value=x+y
  const sign=value<z?'<':value===z?'=':'>'
  return ['算完再填符号 · '+x+(y<0?' − ':' + ')+Math.abs(y)+' ○ '+z,'先算 '+x+(y<0?'减':'加')+Math.abs(y)+'得'+value+'。','再排 把结果和'+z+'都摆在同一条起点线上。','比一比 '+value+(value<z?'小于':value===z?'等于':'大于')+z+'。',a=>{
    for(const [j,count] of [Math.max(x,value),z].entries())for(const i of range(count)){
      const u=-3.661+i*.803
      const b=a.box(u,1.347-j*1.817,0,.718,.758,.697,j?gold:i>=x?green:i>=value?red:sky,j,'一格')
      a.animate(j,t=>b.scale.setScalar(!j&&i>=value?1-t:t))
      if(j&&i<value)a.rod([u,.078,.032],[u,.824,.032],.031,cream,2,'配成一对')
    }
    if(!y)a.ring(-3.661+x*.803,1.347,0,.345,green,1,'加零不用添方块')
    const end=a.box(-4.062+value*.803,.397,.389,.055,2.761,.16,red,2,'上排的终点')
    a.animate(2,t=>end.scale.y=t)
    result(a,value+' '+sign+' '+z)
  }]
}
function minimum(bound:number,left:boolean):Entry{
  return adjust('找最小整数 · '+(left?'□ > '+bound:bound+' < □'),['试填几',0,10,bound+1],['找边界','检查','再找最小'],n=>({
    steps:['找到'+bound+'，要选比它大的数。','把标记放在'+n+'，'+(n>bound?'符合比它大的条件。':'没有超过边界。'),n===bound+1?'最小的答案就是'+n+'。':n>bound?'可以填，但'+(bound+1)+'更小。':'应向右走到'+(bound+1)+'。'],demo:a=>{
      const pos=(k:number)=>(k-5)*.823
      a.rod([-4.315,.25,0],[4.315,.25,0],.041,cream,0,'零到十')
      for(const i of range(11)){
        a.box(pos(i),.25,0,.055,.281,.12,i===bound?red:cream,0,'刻度')
        a.label(String(i),[pos(i),-.246],0,.394)
        if(i>bound)a.ball(pos(i),-1.096,0,.149,i===bound+1?gold:green,2,'可以填')
      }
      const pin=a.ball(pos(bound),1.451,0,.248,gold,1,'选中的数')
      a.move(pin,1,[pos(n),1.451],.587)
      a.box(pos(bound),.823,0,.127,.862,.133,red,0,'边界')
      a.ring(pos(bound+1),-1.096,.211,.334,cream,2,'第一个符合条件的数',.032)
      result(a,'最小填 '+(bound+1))
    }
  }))
}
function cards(subtract:boolean):Entry{
  const digits=[2,5,4,0,8,6,3,1,7,9]
  const choices=digits.flatMap(x=>digits.filter(y=>y!==x&&(!subtract?x+y<10:x>y)).map(y=>[x,y]))
  return adjust('十张卡片 · '+(subtract?'大数减小数':'和也要能用一位数表示'),['选数方案',1,choices.length,1],['选两张','移动算珠','得数'],n=>{
    const [x,y]=choices[n-1],v=subtract?x-y:x+y
    return {steps:['按第'+n+'种选法，先拿'+x+'，再拿'+y+'。',subtract?'从'+x+'个里面拿走'+y+'个。':'把'+x+'个和'+y+'个合并。','得到'+v+'，再试着说出一道不同的算式。'],demo:a=>{
      for(const [i,k] of digits.entries()){
        const u=(i-4.5)*.865
        a.box(u,1.804,0,.775,.944,.188,k===x?sky:k===y?gold:cream,0,'卡片'+k)
        a.label(String(k),[u,1.804,.183],0,.488,'#163348')
        if(k===x||k===y)a.ring(u,1.804,.231,.473,k===x?sky:gold,1,'选了'+k,.034)
      }
      for(const i of range(Math.max(x,v))){
        const b=a.ball((i-4)*.845,.387,0,.293,i>=Math.min(x,v)?gold:sky,1,'算珠')
        a.move(b,1,[b.position.x,i<v?-.718:.428,.214],.278)
      }
      if(subtract){
        const tray=a.box(0,.421,-.272,7.894,.852,.247,wood,1,'上盘放取走的珠子')
        a.animate(1,t=>tray.scale.x=t)
        a.label('取走 '+y+' 颗',[0,.964],2,.267)
      }
      segment(a,-3.736,Math.max(-3.715,-3.736+v*.845),-1.262,2,green,'得数')
      result(a,x+(subtract?' − ':' + ')+y+' = '+v)
    }}
  })
}
export const tenReviewGames:Entry[]=[
  adjust('香蕉吃了两次 · 原来有十根',['第二次吃几根',1,4,1],['看原有','第一次','第二次'],n=>({
    steps:['连吃掉的算在内，原来共有十根。','先吃三根，用十减三，还剩七根。','再吃'+n+'根，七减'+n+'得'+(7-n)+'。'],demo:a=>{
      for(const i of range(10)){
        const m=item(a,'香蕉',(i%5-2)*1.656,1.445-Math.floor(i/5)*1.584,0)
        if(i>=7-n)a.animate(i>=7?1:2,t=>{m.rotation.z=t*pi/2;m.scale.setScalar(1-.772*t)})
        else a.ring(m.position.x,m.position.y,.187,.697,green,2,'剩下的一根',.031)
      }
      result(a,'10 − 3 − '+n+' = '+(7-n))
    }
  })),
  adjust('停车场 · 两辆开走后又来了几辆',['开进来的辆数',1,5,4],['原有','开走','又开来'],n=>({
    steps:['原来有四辆车。','两辆开走，剩下两辆。','又开来'+n+'辆，最后共有'+(2+n)+'辆。'],demo:a=>{
      for(const i of range(4)){
        const g=a.size(a.cart((i-1.5)*1.962,1.323,i<2?red:sky,0,'原来的车'),.768)
        if(i<2)a.animate(1,t=>{g.position.x=(i-1.5)*1.962-t*3;g.scale.setScalar(.768*(1-t))})
      }
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.737
        const g=a.size(a.cart(x+2,-.64,gold,2,'后来开进的车'),.696)
        a.move(g,2,[x,-.64,.23])
      }
      result(a,'4 − 2 + '+n+' = '+(2+n))
    }
  })),
  path([1,2,5,4,7,8,9,6,3],false),path([5,4,1,2,3,6,9,8,7],true),
  ['草叶上的蜻蜓 · 数两行','先看上面 上面一行有五只蜻蜓。','再看下面 下面一行有三只。','合起来 五加三，共八只，翅膀不能重复数。',dragonfly],
  adjust('草里草外 · 九只蜗牛',['草外有几只',1,5,2],['总数','看草外','推回草里'],n=>({
    steps:['一共有九只蜗牛。','外面能数到'+n+'只，移开草看看另一部分。','九减'+n+'，草里有'+(9-n)+'只。'],demo:a=>hidden(a,false,n)
  })),
  ['草地上数熊猫 · 要不要数鸟','第一群 左边有七只熊猫。','第二群 右边三只熊猫，旁边还有三只鸟。','看问题 问熊猫总数，不用加上鸟，七加三得十。',a=>{
    for(const i of range(10)){
      const x=i<7?-3.867+i%4*1.155:1.315+(i-7)*1.276
      const p=a.size(animal(a,'熊猫',x,i<4||i>=7?1.47:.074,i<7?0:1),.739)
      a.move(p,2,[(i%5-2)*1.446,1.341-Math.floor(i/5)*1.768,.346],.369)
    }
    for(const i of range(3)){
      const g=bird(a,'小鸟',1.454+i*1.13,-.944,1)
      a.animate(2,t=>g.scale.setScalar(.719*(1-t)))
    }
    result(a,'7 + 3 = 10 只')
  }],
  adjust('草丛里有几瓶 · 用总数反推',['外面有几瓶',2,6,4],['共有','可见部分','看差'],n=>({
    steps:['把被草挡住的也算上，一共有十瓶。','草外有'+n+'瓶。','十减'+n+'，被遮住的有'+(10-n)+'瓶。'],demo:a=>hidden(a,true,n)
  })),
  adjust('小船靠岸 · 一共有几只猴子',['船上几只',1,4,2],['岸上','船上','合起来'],n=>({
    steps:['岸上六只，有些藏在草里。','船上还有'+n+'只，船也是数猴子时要看的地方。','六加'+n+'，共'+(6+n)+'只。'],demo:a=>{
      for(const i of range(6))a.size(item(a,'小猴',-3.774+i%3*1.339,1.428-Math.floor(i/3)*1.551,0),.826)
      const boat=a.group(2.237,.023,0,1,'小船')
      boat.add(a.box(0,0,0,4.068,.531,1.137,wood))
      for(const i of range(n)){
        const p=item(a,'小猴',(i-(n-1)/2)*.942,.776,0)
        p.scale.setScalar(.766);boat.add(p)
      }
      a.move(boat,1,[2.237,.023,.125],.471)
      for(const i of range(n+6))a.ball((i-(n+5)/2)*.769,-1.282,.18,.156,i<6?green:gold,2,'一只')
      result(a,'6 + '+n+' = '+(6+n))
    }
  })),
  compare(3,6,9),compare(2,4,7),compare(7,3,9),compare(10,-4,8),compare(9,-3,5),compare(9,0,9),
  minimum(2,false),minimum(5,false),minimum(6,true),minimum(8,true),cards(false),cards(true)
]
