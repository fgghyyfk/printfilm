import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { bird } from './fivePractice.ts'
import { range,sky,gold,green,blue,red,wood,cream,navy,pi } from './stage.ts'

function sea(a:Stage,n:number){
  a.rod([-4,-1.46,0],[4,-1.46,0],.09,wood,0,'海底')
  for(const i of range(9)){
    const x=(i%5-2)*1.58,y=1.47-1.91*Math.floor(i/5)
    const fish=i<n
    const g=a.group(x,y,0,0,fish?'按条数鱼':'海星不计入')
    if(fish){
      const body=a.ball(0,0,0,.36,sky)
      body.scale.x=1.4
      const tail=a.solid(new a.T.ConeGeometry(.26,.37,3),gold,[-.57,0,0],0)
      tail.rotation.z=-pi/2
      g.add(body,tail,a.ball(.29,.11,.25,.07,navy))
      const tag=a.label(String(i+1),[x,y-.69],2,.41)
      a.animate(2,t=>tag.visible=t*n>=i)
      a.animate(1,t=>{g.position.x=x+.23*Math.sin(2*pi*t+i);g.rotation.y=.41*Math.cos(t*pi*2+i)})
      a.ring(x,y,.32,.73,cream,1,'每条只圈一次',.027)
    }else for(const j of range(5)){
      const d=2*pi*j/5
      g.add(a.rod([0,0,0],[.49*Math.cos(d),.49*Math.sin(d),0],.105,red))
    }
  }
  result(a,'一共有 '+n+' 条鱼')
}
export function tenBoard(a:Stage,x:number,y:number,n:number,s:number,split:number,scale=1){
  const pieces=[]
  for(const i of range(10)){
    const u=x+(i%5-2)*scale,v=y+(.5-Math.floor(i/5))*scale
    a.box(u,v,0,.976*scale,.976*scale,.15,wood,s,'第'+(i+1)+'格')
    if(i<n){
      const disc=a.drum(u,v,.19,.365*scale,.17,i<split?sky:gold,s,'第'+(i+1)+'个')
      disc.rotation.x=pi/2
      pieces.push(disc)
    }
  }
  return pieces
}
function five(a:Stage,n:number){
  const dots=tenBoard(a,0,.54,n,0,5,1.43)
  dots.forEach((dot,i)=>a.actions.push((s,t)=>dot.visible=i<5?s>0||t*5>=i:s>1||s===1&&t*(n-5)>=i-5))
  a.label('5',[-4,1.26],0,.47)
  a.label(''+(n-5),[-4,-.19],1,.47)
  for(const i of range(10-n))a.ring((2-i)*1.43,-.17,.13,.35,green,2,'没填的格子')
  result(a,'5 和 '+(n-5)+' 组成 '+n+'    还差 '+(10-n)+' 个满十')
}
function counter(a:Stage,n:number){
  for(const [j,m] of [n,8].entries()){
    const x=(j-.5)*3.38
    a.drum(x,.44,0,.07,3.77,cream,0,'珠杆')
    a.box(x,-1.47,0,2.12,.15,.77,wood,0,'从下往上数')
    for(const i of range(m)){
      const bead=a.drum(x,2.29,0,.68,.32,i<5?sky:gold,j,'第'+(i+1)+'颗')
      a.animate(j,t=>bead.position.y=2.29-(3.46-.37*i)*Math.max(0,Math.min(1,t*m-i)))
    }
    a.label(String(m),[x+1,.39],j,.49)
  }
  a.label(n===8?'=':n<8?'<':'>',[0,.39],2,.71)
  result(a,n===8?'两边一样高':n<8?'左边少 '+(8-n)+' 颗':'右边少 '+(n-8)+' 颗')
}
function dishes(a:Stage,n:number){
  const counts=[2,4,5]
  for(const [j,m] of counts.entries()){
    const x=2.74*(j-1)
    const g=a.group(x,.42,0,0,m===n-2?'答对了 · 加上左边两个刚好'+n:j?'再数数这盘的个数':'这一盘已经选好了')
    g.add(a.drum(0,-.66,0,1.2,.23,cream))
    for(const i of range(m))g.add(a.fruit((i%3-1)*.66,-.24+.67*Math.floor(i/3),0))
    for(const item of g.children.slice(1))item.scale.setScalar(.63)
    a.label(String(m),[x,-1.14],1,.44)
    a.animate(1,t=>g.rotation.x=t*.43)
    if(j===0||m===n-2)a.ring(x,.42,.38,1.26,green,2,'选这盘')
  }
  result(a,'2 + '+(n-2)+' = '+n)
}
function flip(a:Stage,n:number,triangle:boolean){
  const total=triangle?9:8
  for(const i of range(total)){
    const x=.91*(i-(total-1)/2)
    const g=a.group(x,1.44,0,0,'第'+(i+1)+'片')
    if(triangle){
      const shape=new a.T.Shape()
      shape.moveTo(-.34,-.29).lineTo(.34,-.29).lineTo(0,.36).closePath()
      g.add(a.solid(new a.T.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:false}),i<n?gold:green,[0,0,0],0))
    }else g.add(a.ball(0,0,0,.34,i<n?sky:red))
    const v=x+(i<n?-.22:.22)
    a.actions.push((s,t)=>{
      const u=s===1?t:s===2?1:0
      g.position.set(x+(v-x)*u,1.44-1.04*u,0)
    })
    const copy=g.children[0].clone()
    a.add(copy,[v,.4,0],2,'交换后还是这些')
    a.move(copy,2,[(i<n?i+total-n:i-n)*.91-(total-1)*.455+(i<n?.22:-.22),-1.03],.47)
  }
  result(a,n+' 和 '+(total-n)+'    换一换    '+(total-n)+' 和 '+n)
}
function neighbors(a:Stage,n:number){
  const values=[2,4,1,7,2,3,5,4]
  for(const [i,v] of values.entries()){
    const x=(i-3.5)*1.06
    const g=a.group(x,.23,0,0,values[i-1]+v===n||v+values[i+1]===n?'这里有一对':'看看左右相邻的数')
    for(const k of range(v))g.add(a.ball(0,-1.27+k*.41,0,.184,sky))
    a.label(String(v),[x,1.99],0,.42)
    if(i===0)continue
    const bar=segment(a,x-1.06,x,-1.45,1,cream,'左右相邻')
    a.animate(1,t=>bar.visible=t>=(i-1)/7&&t<i/7)
    if(values[i-1]+v===n){
      const link=a.rod([x-1.06,1.56,0],[x,1.56,0],.058,gold,2,'这一对合起来是'+n)
      a.move(link,2,[x-.53,1.47])
    }
  }
  result(a,n===8?'1 和 7    3 和 5':'7 和 2    5 和 4')
}
function flower(a:Stage,n:number){
  a.rod([0,-1.63,0],[0,1.16,0],.071,green,0,'花茎')
  for(const i of range(9))a.ball(.85*Math.cos(i*pi*2/9),1.21+.85*Math.sin(i*pi*2/9),0,.32,gold,0,'花瓣')
  a.ball(0,1.21,.13,.66,wood,0,'总数')
  a.label('9',[0,1.21,.87],0,.54)
  for(const d of [-1,1]){
    const x=d*1.59
    const leaf=a.ball(x,-.67,0,.92,green,1,'一部分')
    leaf.rotation.z=.28*d
    a.animate(1,t=>leaf.scale.set(1.84*t,.72,.38))
    a.label(String(d<0?n:9-n),[x,-.67,.42],d<0?1:2,.51,'#163236')
  }
  result(a,n+' 和 '+(9-n)+' 组成 9')
}
function reverse(a:Stage,n:number){
  const g=a.group(0,.47,0,0,'从桌子两边看')
  g.add(a.box(0,-.61,0,7.86,.15,1.22,wood))
  for(const i of range(6)){
    const x=(i-2.5)*1.25
    g.add(a.rod([x,-.51,0],[x,.24,0],.053,green),a.ball(x,.35,0,.38,i<n?red:gold))
  }
  a.animate(1,t=>g.rotation.y=pi*t)
  a.label(n+' + '+(6-n),[-2.16,1.97],0,.49)
  a.label((6-n)+' + '+n,[2.13,1.97],1,.49)
  for(const i of range(6))a.move(a.ball(0,.48,0,.19,cream,2,'花没有增减'),2,[(i-2.5)*1.25,-1.12])
  result(a,'顺序换了，合起来都是 6')
}
function rabbit(a:Stage,n:number){
  a.box(0,.49,-.42,1.51,3.58,.29,blue,0,'小溪')
  for(const i of range(7)){
    const d=i<n?-1:1,j=i<n?i:i-n
    const g=a.group(d*(1.44+j%3*1.12),1.01-1.39*Math.floor(j/3),0,i<n?0:1,i<n?'左岸':'右岸')
    g.add(a.ball(0,0,0,.37,cream),a.ball(.11,.26,0,.31,cream),a.ball(.21,.31,.28,.049,navy))
    for(const side of [-1,1])g.add(a.drum(.11+side*.14,.7,0,.085,.44,cream))
  }
  a.path([[-4,-1.04],[-4,-1.47],[0,-1.47],[0,-1.74],[0,-1.47],[4,-1.47],[4,-1.04]],gold,2,.044,'合在一起')
  result(a,n+' + '+(7-n)+' = 7 只')
}
function frog(a:Stage,n:number){
  for(const i of range(7)){
    const x=1.16*(i-3)
    const leaf=a.drum(x,-.58,0,.56,.17,green,0,'荷叶')
    leaf.rotation.x=.57
    const f=a.group(x,.09,0,0,'青蛙')
    f.add(a.ball(0,-.09,0,.41,green))
    for(const d of [-1,1])f.add(a.ball(d*.25,.21,0,.19,cream),a.ball(d*.25,.21,.17,.084,navy))
    if(i<n)a.move(f,1,[x,1.88],.65)
    else a.ring(x,.09,.19,.56,gold,2,'留在叶子上')
  }
  result(a,'7 − '+n+' = '+(7-n)+' 只')
}
function changes(a:Stage,n:number,double:boolean){
  for(const j of range(2)){
    const k=double?4:6,m=double?4:n+j
    for(const i of range(k+m)){
      const x=-3.91+.87*i,y=1.24-j*1.61
      const b=a.box(x,y,0,.79,.79,.79,i<k?sky:gold,j,i<k?'第一段':'第二段')
      if(i>=k)a.move(b,j,[x+.32,y],.51)
      if(double&&j&&i>=k)a.animate(2,t=>b.scale.setScalar(1-t))
    }
  }
  if(!double)a.ring(-3.59+.87*(6+n),-.37,.32,.56,green,2,'第二行多一块')
  result(a,double?'4 + 4 = 8    8 − 4 = 4':'6 + '+n+' = '+(6+n)+'    6 + '+(n+1)+' = '+(7+n))
}
function bottles(a:Stage,n:number){
  a.box(0,1.78,0,8.2,.19,.33,wood,0,'挂架')
  for(const i of range(9)){
    const x=(i-4)*.89
    a.ring(x,1.26,.09,.27,cream,0,'挂钩')
    if(i<n){
      const bottle=a.group(x,-.47,0,1,'挂好的水瓶')
      bottle.add(a.drum(0,0,0,.34,.97,sky),a.drum(0,.59,0,.21,.28,blue))
      a.move(bottle,1,[x,.24,.14])
    }else a.move(a.ball(x,1.26,.1,.19,gold,2,'空着的位置'),2,[x,-.86,.1])
  }
  result(a,n+' + '+(9-n)+' = 9    还可以挂 '+(9-n)+' 个')
}
function watering(a:Stage,n:number){
  for(const i of range(9)){
    const x=(i-4)*.91
    a.rod([x,-1.32,0],[x,.08,0],.048,green,0,'花茎')
    a.ball(x,.21,0,.32,i<n?red:gold,0,'一盆')
    a.drum(x,-1.31,0,.396,.47,wood,0,'花盆')
    if(i<n){
      const drop=a.ball(x,2.04,0,.17,sky,1,'已浇水')
      a.animate(1,t=>drop.position.y=2.04-2.74*Math.max(0,Math.min(1,t*n-i)))
    }else a.ring(x,.21,.12,.41,cream,2,'还没浇水')
  }
  result(a,'9 − '+n+' = '+(9-n)+' 盆')
}
function rods(a:Stage,n:number){
  const m=n-5
  const g=a.group(0,.24,0,0,'纵式')
  for(const i of range(m)){
    const x=(i-(m-1)/2)*.81
    g.add(a.rod([x,-1.37,0],[x,1.19,0],.116,wood))
  }
  a.rod([-1.86,1.89,0],[1.86,1.89,0],.124,gold,1,'上面一横表示五')
  for(const i of range(n))a.move(a.ball(0,.37,0,.169,i<5?sky:gold,2),2,[(i-(n-1)/2)*.59,-1.66])
  result(a,'5 + '+(n-5)+' = '+n)
}
function match(a:Stage,n:number){
  tenBoard(a,-1.81,.49,n,0,n,.91)
  const choices=[10-n,9-n,11-n]
  for(const i of range(3)){
    const m=choices[(i+n)%3],y=1.78-i*1.49
    const g=a.group(2.45,y,0,0,m===10-n?'答对了 · 刚好填满十格':m<10-n?'还差一个':'多了一个')
    for(const j of range(m))g.add(a.ball((j-(m-1)/2)*.46,0,0,.2,gold))
    a.label(String(m),[.62,y],1,.41)
    if(m===10-n)segment(a,1,3.95,y-.45,2,green,'正确的一排')
  }
  for(let i=n;i<10;i++)a.move(a.ball(2.52,.19,.26,.32,gold,2,'补空格'),2,[-1.81+(i%5-2)*.91,.49+(.5-Math.floor(i/5))*.91])
  result(a,n+' + '+(10-n)+' = 10')
}
function rocket(a:Stage){
  const g=a.group(1.34,-.27,0,0,'倒数到零起飞')
  g.add(a.drum(0,0,0,.43,1.74,cream),a.solid(new a.T.ConeGeometry(.43,.77,18),red,[0,1.24,0],0),a.ball(0,.37,.36,.224,blue))
  for(const d of [-1,1])g.add(a.box(.49*d,-.58,0,.29,.61,.27,red))
  a.box(1.34,-1.56,0,3.28,.13,1.47,wood,0,'发射台')
  for(const i of range(11)){
    const x=-3.71+i%3*1.05,y=1.94-Math.floor(i/3)*1.07
    a.label(''+(10-i),[x,y],0,.48)
    const ring=a.ring(x,y,0,.44,gold,1,'倒数')
    a.animate(1,t=>ring.visible=Math.floor(t*10)===i)
  }
  a.move(g,2,[1.34,.67])
  const flame=a.solid(new a.T.ConeGeometry(.29,.89,12),gold,[1.34,-1.61,0],2,'尾焰')
  flame.rotation.z=pi
  a.move(flame,2,[1.34,-.65])
  result(a,'每次少 1，数到 0')
}
function half(a:Stage,n:number){
  tenBoard(a,0,.59,10,0,n,1.45)
  for(const i of range(n)){
    const dot=a.ring((i-2)*1.45,1.31,.27,.59,cream,1,'圈住的部分')
    a.animate(1,t=>dot.scale.setScalar(Math.min(1,Math.max(0,t*n-i))))
  }
  segment(a,-3.59,3.59,-1.31,2,gold,'一共十个')
  result(a,n+' + '+(10-n)+' = 10    10 − '+n+' = '+(10-n))
}
function chicks(a:Stage,minus:boolean){
  for(const i of range(8)){
    const x=(i-3.5)*1.04,s=i<5?0:i<7?1:2
    const p=bird(a,x,minus||!s?-.42:1.83,i<5?gold:sky,minus?0:s,'小鸡')
    a.size(p,.84)
    if(minus&&i>=4)a.move(p,i>5?1:2,[x,1.68],.59)
    if(!minus&&s)a.move(p,s,[x,-.42],.37)
  }
  segment(a,-3.97,minus?1.68:2.65,-1.22,1,cream,'第一步')
  a.label(minus?'8 − 2 = 6':'5 + 2 = 7',[0,-1.67],1,.39)
  result(a,minus?'6 − 2 = 4':'7 + 1 = 8')
}
function path(a:Stage,plus:boolean){
  const values=plus?[7,9,4]:[7,2,4]
  for(const i of range(11)){
    const x=(i-5)*.76
    a.box(x,-.41,0,.66,.11,.77,wood,0,'第'+i+'格')
    a.label(String(i),[x,-.97],0,.39)
  }
  const b=a.ball(1.52,.01,0,.28,gold,0,'从七出发')
  a.actions.push((s,t)=>{
    const start=values[Math.max(0,s-1)],end=values[s]
    b.position.set(((1-t)*start+t*end-5)*.76,.01+Math.abs(Math.sin(pi*(end-start)*t))*.79,0)
  })
  for(const i of [1,2]){
    const from=(values[i-1]-5)*.76,to=(values[i]-5)*.76,y=2.56-i*.63
    segment(a,from,to,y,i,to>from?green:red,'看方向')
    a.label(to>from?'+2':'−5',[from-.43,y],i,.36)
  }
  result(a,plus?'7 + 2 − 5 = 4':'7 − 5 + 2 = 4')
}
function chain(a:Stage){
  const vs=[5,8,6,10,5,8]
  for(const [i,n] of vs.entries()){
    const x=(i-2.5)*1.43,s=i<2?0:i<=3?1:2
    for(const j of range(n)){
      const b=a.ball(x,-1.27,0,.154,j<5?sky:gold,s,'这一步得到'+n)
      a.move(b,s,[x,-1.27+j*.31])
    }
    a.label(''+n,[x,-1.69],s,.34)
    if(i){
      const diff=n-vs[i-1]
      a.label((diff>0?'+':'')+diff,[x-.71,2.12],s,.36)
      a.rod([x-1.11,1.78,0],[x-.34,1.78,0],.032,cream,s,'把结果带到下一步')
    }
  }
  result(a,'5 → 8 → 6 → 10 → 5 → 8')
}
function rows(a:Stage,mode:number){
  const subtract=mode<2
  for(const i of range(5)){
    const x=(i-2)*1.68,m=mode===0?9:mode===1?6+i:mode===2?2+i:8-i,n=mode===1||mode===2?3:i
    for(const j of range(subtract?m:m+n)){
      const second=subtract?j>=m-n:j>=m
      const obj=a.box(x,-1.37+j*.32,0,.99,.28,.51,second?gold:sky,second&&!subtract?1:0,'一个单位')
      if(second&&subtract)a.move(obj,1,[x+.51,-1.37+j*.32,-.09])
      if(second&&subtract)a.animate(2,t=>obj.scale.setScalar(1-.93*t))
      if(second&&!subtract)a.animate(1,t=>obj.position.y=-1.37+j*.32+(1-t)*.86)
    }
    if(!subtract)a.box(x,-1.57,0,1.17,.064,.18,cream,2,'合起来的高度')
    a.label(m+(subtract?'−':'+')+n,[x,2.11],0,.43)
    a.label(String(subtract?m-n:m+n),[x,-1.79],2,.33)
  }
  result(a,['多减一个，差少一','同样减三，起点大一，差也大一','同样加三，和每次多一','一边少一，一边多一，和不变'][mode])
}
function bracket(a:Stage,whole:boolean){
  for(const i of range(9)){
    const x=(i-4)*.91
    const token=a.ball(x,.4,0,.346,i<6?sky:gold,i<6?0:1,'圆片')
    a.move(token,whole?1:2,[x,.4],.37)
  }
  a.path([[-4,1.04],[-4,1.44],[0,1.44],[0,1.68],[0,1.44],[4,1.44],[4,1.04]],cream,0,.042,'总数')
  a.label(whole?'?':'9',[0,2.1],0,.49)
  for(const [x,w,str] of [[-1.36,2.59,'6'],[2.74,1.21,whole?'3':'?']] as const){
    a.path([[x-w,-.16],[x-w,-.59],[x,-.59],[x,-.8],[x,-.59],[x+w,-.59],[x+w,-.16]],sky,1,.04,'一部分')
    a.label(str,[x,-1.26],1,.46)
  }
  if(!whole)a.ring(2.74,-1.26,.27,.421,red,2,'问另一部分')
  else a.ring(0,2.1,.27,.4,gold,2,'问一共')
  result(a,whole?'6 + 3 = 9':'9 − 6 = 3')
}
function groupEgg(a:Stage){
  a.box(-1.47,-.04,-.21,4.59,2.96,.24,wood,0,'篮子')
  for(const i of range(9)){
    const v=i<6
    const egg=a.ball(v?-2.86+1.38*(i%3):2.41,v?.72-1.43*Math.floor(i/3):1.59-(i-6)*1.25,0,.448,cream,v?0:1,v?'篮里':'篮外')
    a.animate(v?0:1,t=>egg.scale.set(t,1.19*t,t))
    a.label(String(i+1),[egg.position.x,egg.position.y,.6],2,.39,'#123141')
  }
  result(a,'6 + 3 = 9 个')
}
export const tenPractice:[string,Entry[]][]=[
  ['第二单元',[
    adjust('海底找一找 · 只数鱼',['鱼的条数',6,9,7],['选目标','做记号','报数'],n=>({
      steps:['海底有小鱼和海星。这次只数鱼。','数过一条就给它套一个圈。','一共数出'+n+'条鱼。没有圈起来的海星不算。'],demo:a=>sea(a,n)
    })),
    adjust('十格框里的六到九 · 先看满的一行',['点子数',6,9,8],['看上排','看下排','看空格'],n=>({
      steps:['上面满满一排有五个。','下面还有'+(n-5)+'个，合起来是'+n+'。','十格里空着'+(10-n)+'格，补满就是十。'],demo:a=>five(a,n)
    })),
    adjust('串珠计数 · 从五颗接着拨到九以内',['左杆颗数',6,9,7],['拨左边','拨右边','比较'],n=>({
      steps:['先拨五颗蓝珠，再拨'+(n-5)+'颗黄珠，左边共'+n+'颗。','右边有五颗蓝珠和三颗黄珠。','两边的珠子一样厚，'+(n===8?'两边同样多。':n<8?'左边比八少'+(8-n)+'颗。':'左边比八多一颗。')],demo:a=>counter(a,n)
    })),
    adjust('两盘水果合起来 · 哪盘是搭档',['目标总数',6,7,7],['点一盘','找搭档','核对'],n=>({
      steps:['左边第一盘有两个水果。请再点一盘，合起来正好'+n+'个。','左边两个，还要找有'+(n-2)+'个的那盘。','圈里的两盘正好有'+n+'个。'],demo:a=>dishes(a,n)
    })),
    adjust('八个圆片成对分 · 何时不用再写一次',['蓝色个数',1,4,4],['数片','分开','交换'],n=>({
      steps:['八个圆片中蓝色有'+n+'个。','剩下红色有'+(8-n)+'个。',n===4?'两组都是四，交换后还是四和四，只写一次。':'交换两组，还能写成'+(8-n)+'和'+n+'。'],demo:a=>flip(a,n,false)
    })),
    adjust('九个三角形的分法 · 交换左右找另一种',['黄色个数',1,4,3],['数够九个','分开','换位'],n=>({
      steps:['用九个三角形分成两组。','左边'+n+'个，右边'+(9-n)+'个。','把右边一组挪到左边，就得到'+(9-n)+'和'+n+'。这两组总不会一样多。'],demo:a=>flip(a,n,true)
    })),
    adjust('相邻两列 · 从左往右找配对',['目标数',8,9,8],['看数','滑动','配对'],n=>({
      steps:['只能选紧挨着的两列。','看一对，向右移动一格，再看下一对。',n===8?'一和七、三和五都能组成八。':'七和二、五和四都能组成九。'],demo:a=>neighbors(a,n)
    })),
    adjust('向日葵的分合图 · 花心和叶子表示什么',['第一片叶子',1,8,6],['花心','叶子','补数'],n=>({
      steps:['花心上的九是总数。','一片叶子上有'+n+'，想想它和几组成九。','另一片叶子填'+(9-n)+'。两片叶子合起来才是花心的数。'],demo:a=>flower(a,n)
    })),
    adjust('从桌子两边看花 · 加数的顺序能交换吗',['红花朵数',1,5,5],['这一边','换一边','数总数'],n=>({
      steps:['先看到'+n+'朵红花，再看到'+(6-n)+'朵黄花。','换到桌子另一边，先看到黄花，再看到红花。','只是顺序变了，花还是六朵。'],demo:a=>reverse(a,n)
    })),
    adjust('小溪两岸的兔子 · 括线管到哪儿',['左岸只数',2,5,3],['左边','右边','合起来'],n=>({
      steps:['左岸有'+n+'只兔子。','右岸有'+(7-n)+'只兔子。','括线从左岸一直画到右岸，求的是一共几只。两边合起来有七只。'],demo:a=>rabbit(a,n)
    })),
    adjust('荷叶上还剩几只青蛙',['跳走的只数',1,6,2],['原来','跳开','剩下'],n=>({
      steps:['原来有七只青蛙坐在叶子上。','有'+n+'只跳开了。','七减'+n+'等于'+(7-n)+'，只数还在叶子上的。'],demo:a=>frog(a,n)
    })),
    ['括号在上面 · 问号指向全部','看范围 上面的括号管着下面所有圆片。','找两份 蓝色六片，黄色三片。','求一共 问号在总数的位置，用加法，六加三等于九。',a=>bracket(a,true)],
    ['下面有问号 · 从总数里求一部分','已知 上面写九，表示两组一共九片。','看部分 蓝色有六片，黄色部分标了问号。','求另一份 从九片里扣掉六片，黄色有三片。',a=>bracket(a,false)],
    adjust('两根方块条 · 第二段多一块有什么变化',['第一行黄色块数',1,2,2],['先拼','添一块','对齐'],n=>({
      steps:['第一行六块蓝色，'+n+'块黄色。','第二行蓝色一样多，黄色多一块。','上面共'+(6+n)+'块，下面共'+(7+n)+'块。一个加数多一，和也多一。'],demo:a=>changes(a,n,false)
    })),
    ['八分成两个四 · 交换后算式会变吗','四加四 两种颜色的方块各四块，一共八块。','换着读 先看黄色再看蓝色，还是四加四。','去掉一半 去掉四块还有四块。两份一样多时，交换后没有新的算式。',a=>changes(a,4,true)],
    adjust('水瓶挂钩 · 空位还可以挂几个',['已挂个数',3,8,5],['数挂钩','挂上去','找空位'],n=>({
      steps:['每个挂钩只能挂一个瓶子，一共有九个挂钩。','已经挂了'+n+'个。','只看空位，还能挂'+(9-n)+'个。'],demo:a=>bottles(a,n)
    })),
    ['篮里和篮外 · 鸡蛋一共有几个','篮内 先看框里的两排，每排三个，共六个。','篮外 右边还有三个。','合并 不论在篮里还是篮外，都要数进去。六加三等于九。',groupEgg],
    adjust('浇花任务 · 哪些还没有浇',['已浇盆数',1,8,4],['总数','已完成','还有'],n=>({
      steps:['今天要浇九盆花。','有蓝水滴的'+n+'盆已经浇过。','从九盆里去掉浇过的，还剩'+(9-n)+'盆没浇。'],demo:a=>watering(a,n)
    })),
    adjust('古代算筹 · 上面的一横表示几',['摆出的数',6,9,7],['竖棒','横棒','读数'],n=>({
      steps:['用算筹的纵式，先看下面'+(n-5)+'根竖棒。','上面放一根横棒，表示五。','五和'+(n-5)+'组成'+n+'。横棒在这个位置表示五。'],demo:a=>rods(a,n)
    })),
    adjust('凑十找朋友 · 点击刚好能填满的那一排',['已有几个',5,8,7],['选择','数空格','放进去'],n=>({
      steps:['左边十格里摆着'+n+'个圆片。从右边点一排，可以刚好补满。','还有'+(10-n)+'个空格，一个格子放一个。','填完正好是十，所以'+n+'加'+(10-n)+'等于十。'],demo:a=>match(a,n)
    })),
    adjust('十格卡片 · 涂色后怎样同时读加法和减法',['蓝色格数',1,5,5],['涂色','找一份','写算式'],n=>({
      steps:['十个格子里有'+n+'个蓝点，还有'+(10-n)+'个黄点。','把蓝点圈出来。','两种颜色合起来是十，从十里面去掉'+n+'个蓝点，就剩'+(10-n)+'个黄点。'],demo:a=>half(a,n)
    })),
    ['火箭倒计时 · 十的前面是谁','准备 先从十开始。','倒数 十，九，八，七，六，五，四，三，二，一，零。','起飞 每次数的数都比前一个少一，数到零，火箭起飞。',rocket],
    ['小鸡连着跑来 · 第一步的数怎样用','原来 草地上有五只小鸡。','第一次 两只跑过来，现在有七只。','第二次 把七当作新的起点，又来一只，一共有八只。',a=>chicks(a,false)],
    ['小鸡先后跑开 · 两次都从八减吗','原来 八只小鸡在一起。','第一次 两只跑开，留下六只。','第二次 这次从六只里再去掉两只，还剩四只。',a=>chicks(a,true)],
    ['箭头上的连续运算 · 得数传给下一步','起步 五加三得到八。','继续 八减二得到六，六加四得到十。','完成 十减五得到五，五加三得到八。每一步的得数都是下一步的起点。',chain],
    ['数线上的混合运算 · 先前进再后退','起点 小球从七出发。','加二 向右跳两格，先到九。','减五 从九向左跳五格，落在四。',a=>path(a,true)],
    ['数线上的混合运算 · 先后退再前进','起点 小球还是从七出发。','减五 向左跳五格，第一步得到二。','加二 再向右跳两格。虽然中间停的位置变了，最后也在四。',a=>path(a,false)],
    ['减法表横看 · 同一个数依次多减一','起点 每列都摆九个方块。','移动 依次去掉零个、一个、两个、三个和四个。','观察 依次剩九、八、七、六、五。每多去掉一个，就少剩一个。',a=>rows(a,0)],
    ['减法表竖看 · 都减三会怎样','起点 从左到右依次摆六到十个方块。','相同 每一列都去掉三个。','规律 摆得多一个，去掉同样的三个以后，也就多剩一个。',a=>rows(a,1)],
    ['加法表里的一列 · 第二个数不变','摆好 从左到右，蓝块依次从两块增加到六块。','添上 每组都加三块黄色。','规律 得数从五到九，每次多一。',a=>rows(a,2)],
    ['加法表里的一行 · 一个少一另一个多一','蓝块 左边第一组八块，往右每组少一块。','黄块 第一组没有黄块，接下来每组多一块。','规律 每一列拼起来都一样高，和都是八。',a=>rows(a,3)],
  ]],
]
