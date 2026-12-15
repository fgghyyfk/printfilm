import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {gold,green,red,sky,blue,navy,violet,cream,range,pi} from './stage.ts'

export function creature(a:Stage,kind:string,x:number,y:number,i:number){
  const g=a.group(x,y,0,0,kind+' · 第'+(i+1)+'个')
  const oval=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
    const b=a.ball(x,y,z,1,c)
    b.scale.set(w,h,d);g.add(b)
    return b
  }
  const curve=(points:number[][],r:number,c:number)=>{
    const line=new a.T.CatmullRomCurve3(points.map(p=>new a.T.Vector3(...p)))
    g.add(a.solid(new a.T.TubeGeometry(line,24,r,7,false),c,[0,0,0],0))
  }
  const fin=(x:number,y:number,s:number,c:number,turn:number)=>{
    const f=a.solid(new a.T.ConeGeometry(s,s*1.62,4),c,[x,y,0],0)
    f.rotation.z=turn
    g.add(f)
    return f
  }
  const color=[green,sky,violet,gold,cream][i%5]
  if(kind==='海马'){
    oval(-.092,.024,0,.17,.348,.157,green)
    oval(-.036,.01,.104,.13,.26,.092,cream)
    oval(.017,.413,0,.192,.177,.16,color)
    oval(.119,.429,.127,.037,.037,.037,navy)
    g.add(a.rod([.118,.396,0],[.364,.311,0],.057,color))
    fin(-.042,.593,.085,color,.3)
    curve([[-.154,-.11,0],[-.133,-.373,0],[.039,-.554,0],[.229,-.49,0],[.204,-.349,0],[.121,-.383,0]],.049,green)
    for(const j of range(4))oval(-.253,.213-.116*j,0,.059,.053,.067,sky)
  }else if(kind==='鳐鱼'){
    oval(-.115,0,0,.454,.109,.275,sky)
    for(const d of [-1,1]){
      const wing=fin(-.091,0,.323,blue,pi)
      wing.rotation.x=d*pi/2
      wing.position.z=d*.298
      oval(-.424,.084,d*.115,.041,.049,.042,navy)
    }
    curve([[.199,0,0],[.458,0,.047],[.758,.062,-.111]],.024,sky)
    g.rotation.x=1.024
  }else if(kind==='海星'){
    for(const j of range(5)){
      const q=2*pi*j/5,u=Math.sin(q),v=Math.cos(q)
      fin(.296*u,.296*v,.193,gold,-q)
      oval(.327*u,.327*v,.095,.048,.048,.048,cream)
    }
    oval(0,0,0,.277,.27,.187,gold)
  }else if(kind==='水母'){
    g.add(a.solid(new a.T.SphereGeometry(.371,20,10,0,2*pi,0,pi/2),sky,[0,.096,0],0))
    for(const j of [-2,-1,0,1,2]){
      const u=j*.116
      curve([[u,.114,0],[u-.048,-.111,.041],[u+.04,-.326,0],[u-.072,-.584+.058*Math.abs(j),.054]],.025,cream)
    }
  }else if(kind==='鱿鱼'){
    oval(-.258,0,0,.395,.174,.172,0xf48b9d)
    oval(.076,0,0,.209,.187,.181,0xf58fa2)
    oval(.071,.049,.167,.052,.052,.052,navy)
    for(const d of [-1,1])fin(-.467,.151*d,.096,red,-d*.932)
    for(const j of [-2,-1,0,1,2])curve([[.174,j*.044,0],[.471,.06+j*.081,.032],[.649,-.103+j*.089,0]],.032,0xf58fa2)
  }else if(kind==='海豚'){
    oval(-.055,.025,0,.557,.232,.231,sky)
    oval(-.124,-.072,.027,.466,.177,.189,cream)
    oval(-.586,.036,0,.22,.057,.061,sky)
    oval(-.411,.102,.158,.038,.038,.038,navy)
    fin(.042,.293,.142,sky,-.446)
    for(const d of [-1,1]){
      oval(.558,-.039,.168*d,.142,.039,.286,sky).rotation.y=d*.584
      oval(-.143,-.228,.183*d,.204,.068,.089,blue).rotation.z=-.513
    }
    g.rotation.x=.358
  }else if(kind==='扇贝'){
    for(const j of [-3,-2,-1,0,1,2,3]){
      const q=j*.303
      oval(.308*Math.sin(q),.338*Math.cos(q)-.248,.071*Math.cos(q),.119,.358,.124,color).rotation.z=-q
    }
    oval(0,-.265,0,.17,.096,.177,gold)
  }else if(kind==='圆贝'||kind==='海螺'||kind==='岩石上的螺壳'){
    const spiral=kind!=='圆贝'
    oval(0,0,0,.429,.357,.199,spiral?sky:gold)
    if(spiral&&i<(kind==='海螺'?3:5))fin(.345,.251,.179,color,-.817)
    const points=range(36).map(j=>{
      const r=.026+j*.0087,q=j*.396
      return [r*Math.cos(q),r*.836*Math.sin(q),.207-.072*j*j/1225]
    })
    curve(points,.03,spiral?navy:cream)
    g.rotation.z=i*1.07
  }else{
    const striped=kind==='小丑鱼',c=striped?red:i===0?0xf798a4:gold
    oval(-.082,0,0,.467,striped?.245:.364,.205,c)
    if(striped)for(const u of [-.235,.103])oval(u,0,0,.082,.239,.209,cream)
    else for(const d of [-1,1])fin(.047,d*.356,.138,c,-pi/2+d*1.026)
    oval(-.384,.05,.155,.054,.054,.054,navy)
    fin(.463,0,.247,c,pi/2)
  }
  return g
}
const species:[string,number,string][]=[
  ['神仙鱼',6,'粉色的和黄色的都要数'],['鳐鱼',7,'别漏掉游在下方的那一条'],
  ['海马',9,'认准弯弯的尾巴，一只只点过去'],['海星',6,'每颗海星算一次，不数它的角'],
  ['海豚',6,'大的和小的都算在内'],['鱿鱼',7,'看头部来数，不数触腕'],
  ['水母',8,'每把小伞下面都有好几条触手'],['小丑鱼',6,'身体上有几条白纹都只算一条鱼'],
  ['贝壳',8,'扇形和圆形合在一起数'],['扇贝',9,'不管贝壳朝哪里开，每个都算一次'],
  ['圆贝',6,'每个壳面都有一圈圈的纹路'],['海螺',8,'尖的和圆的螺壳一起数']
]
function shoal([name,total,hint]:[string,number,string]):Entry{
  return adjust('海底点数 · '+name,['我数到几个',5,10,total],['认特征','排两行','看十格'],n=>({
    steps:['找一找'+name+'，'+hint+'。','你选了'+n+'，先排五个，再数剩下的。',(n===total?'答对了':'看看格子里的点')+'，五和'+(total-5)+'合成'+total+'，一共有'+total+'个。'],demo:a=>{
      for(const i of range(10)){
        const x=(i%5-2)*1.677,y=i<5?1.483:-.164
        if(i<total){
          const count=i<5?5:total-5
          const kind=name==='贝壳'?([1,3,5].includes(i)?'圆贝':'扇贝'):name
          const g=creature(a,kind,(i%5-(count-1)/2)*1.271+.216*Math.sin(i),y+.285*Math.sin(3.61*i),i)
          const rot=g.rotation.z
          a.animate(0,t=>{g.rotation.z=rot+.189*Math.sin(t*2*pi+i)*(1-t)})
          a.move(g,1,[x,y,0],.278)
          const token=a.ball(x+.581,y-.439,.281,.121,i<5?gold:green,2,'第'+(i+1)+'个')
          a.animate(2,t=>token.visible=t*total>i)
        }
        a.box(x,y,-.611,1.592,1.561,.082,navy,1,'第'+(i+1)+'格')
        if(i>=total)a.ring(x,y,0,.196,cream,2,'空格',.031)
      }
      for(const i of range(n))a.ball((i-4.5)*.621,-1.433,0,.142,sky,1,'猜的总数')
      result(a,'5 + '+(total-5)+' = '+total)
    }
  }))
}
function horses(k:number):Entry{
  const answer=[8,6,7][k]
  return adjust('海马排队 · '+['数全部','圈右边六只','标左边第七只'][k],['试一试',1,8,answer],['找方向','数一数','看标记'],n=>({
    steps:[['数数这排海马一共有多少只。','从右边开始圈出六只海马。','从左边数，在第七只上面画圈。'][k],k===2?'从左边点到第'+n+'只。':'你选了'+n+'只，'+(k?'从右边':'从左边')+'依次数。',(n===answer?'答对了':'跟着标记再数')+'，'+['一共八只。','右边六只都圈上，左边剩两只。','只标记第七只，它也是从右边数的第二只。'][k]],demo:a=>{
      for(const i of range(8)){
        const x=(i-3.5)*1.115,j=k===1?7-i:i
        const g=creature(a,'海马',x,.602+.326*Math.cos(i*2.721),i)
        a.size(g,1.328)
        a.move(g,1,[x,.511,0],.288)
        if(k===2?i===n-1:j<n)a.ball(x,-.789,0,.136,sky,1,'我的选择')
        if(j<answer){
          a.label(String(j+1),[x,-1.392],2,.413)
          const tag=a.ring(x,k===1?.511:1.886,.314,k===1?.517:.234,gold,2,'数到'+(j+1),.035)
          a.animate(2,t=>{
            tag.visible=t*answer>j&&(k!==2||j===6)
            if(k===1)tag.scale.y=1.774
          })
        }
      }
      result(a,['共 8 只','圈 6 只，剩 2 只','左边第 7 只'][k])
    }
  }))
}
export const reefCount:Entry[]=[...species.map(shoal),horses(0),horses(1),horses(2)]
export const rockShells=[shoal(['岩石上的螺壳',10,'先找尖尖的五个，再找圆圆的五个'])]
