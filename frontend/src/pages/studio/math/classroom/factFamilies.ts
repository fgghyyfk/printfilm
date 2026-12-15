import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,green,wood,navy,cream,red,range,pi} from './stage.ts'
import {flower} from './storiesFive.ts'

export function solve(title:string,x:number,op:string,y:number,view:string,action:string,explain:string,build:(a:Stage)=>void):Entry{
  const sum=op==='+',answer=sum?x+y:x-y
  const eq=x+' '+op+' '+y
  const max=x===10||answer===10?10:9
  return adjust(title+' · '+eq,['我算得几',0,max,answer],['读图','动手算','核对'],n=>({
    steps:[view+'。',action+'，你算得'+n+'。',(n===answer?'答对了':'再核对')+'，'+explain+'，'+x+(sum?'加':'减')+y+'等于'+answer+'。'],demo:a=>{
      build(a)
      const pos=(j:number)=>(j-max/2)*.849
      for(const i of range(max+1))a.label(String(i),[pos(i),-1.407],1,.434)
      a.ring(pos(n),-1.407,.161,.317,gold,1,'我选了'+n,.034)
      const mark=a.ring(pos(n),-1.407,.208,.394,green,2,'正确得数是'+answer,.041)
      a.animate(2,t=>{
        mark.position.x=pos(n)+(pos(answer)-pos(n))*t
        mark.position.y=-1.407+.413*Math.sin(pi*t)
        mark.scale.setScalar(.628+.372*t)
      })
      result(a,eq+' = '+answer)
    }
  }))
}
function piece(a:Stage,name:string,x:number,y:number,first:boolean){
  const color=first?sky:gold
  if(name==='红花'||name==='黄花'||name==='双色花')return a.size(flower(a,x,y,name==='红花'||name==='双色花'&&first?red:0xf1be41,0),.821)
  if(name==='积木条'){
    const cube=a.box(x,y,0,.733,.746,.748,first?cream:sky,0,first?'白块':'蓝块')
    cube.rotation.set(.228,-.157,0)
    return cube
  }
  if(name==='三角形'){
    const tri=a.solid(new a.T.CylinderGeometry(.498,.498,.159,3),0xfcac82,[x,y,0],0,'三角形')
    tri.rotation.x=-pi/2
    return tri
  }
  if(name==='小棒'){
    const stick=a.drum(x,y,0,.079,1.222,color,0,'一根小棒')
    stick.rotation.z=-.324
    return stick
  }
  if(name==='菠萝'){
    const g=a.group(x,y,0,0,name)
    const body=a.ball(0,-.076,0,.301,gold)
    body.scale.y=1.274;g.add(body)
    for(const d of [-1,0,1]){
      g.add(a.rod([0,.178,0],[.224*d,.484-.036*Math.abs(d),0],.064,green))
      for(const j of [-1,0,1])g.add(a.ball(d*.157,j*.161-.069,.298-.067*(Math.abs(j)+Math.abs(d)),.039,wood))
    }
    return g
  }
  if(name==='足球'||name==='篮球'){
    const g=a.group(x,y,0,0,name)
    const football=name==='足球',c=football?first?navy:red:first?0xf08739:wood
    g.add(a.ball(0,0,0,.383,football?cream:c))
    if(football){
      for(const i of range(6)){
        const q=i*2*pi/5
        const patch=a.drum(i?.296*Math.sin(q):0,i?.296*Math.cos(q):0,i?.186:.356,.124,.064,c)
        patch.quaternion.setFromUnitVectors(new a.T.Vector3(0,1,0),patch.position.clone().normalize())
        g.add(patch)
      }
    }else for(const j of [-1,0,1]){
      const seam=a.ring(0,0,0,.379,navy,0,'',.014)
      seam.rotation.set(0,pi/2,j*1.042,'ZXY')
      g.add(seam)
    }
    a.animate(1,t=>g.rotation.z=t*pi)
    return g
  }
  const token=a.drum(x,y,0,.337,.19,color,0,'一个圆片')
  token.rotation.x=pi/2
  return token
}
// 同一幅两色图保留原排列。换序时先选另一组，减法则移走对应的一组。
function family(name:string,p:number,q:number,takeFirst=false):Entry[]{
  const total=p+q
  return (p===q?[0,2]:[0,1,2,3]).map(mode=>{
    const add=mode<2,first=add?mode===0:mode===2?takeFirst:!takeFirst
    const part=first?p:q
    const x=add?part:total,y=add?total-part:part
    const side=first?'左':'右'
    const ball=name==='足球'||name==='篮球'
    return solve(name+'看图列式',x,add?'+':'−',y,
      add?'把'+name+'分两组，这次先数'+side+'边的'+part+'个':'两组'+name+'一共有'+total+'个',
      add?'把另一组的'+y+'个也算进来':'移走'+side+'边的'+y+'个',
      add?'两组放在一起数':p===q?'两组一样多，拿走一组正好剩另一组':'只数还留在下面的',a=>{
        for(const i of range(total)){
          const left=i<p,j=left?i:i-p,count=left?p:q,d=left?-1:1
          const chosen=left===first
          const cols=ball?Math.ceil(count/2):name==='菠萝'?2:count
          const row=Math.floor(j/cols)
          const cx=ball||name==='菠萝'?d*2.137:d*.571+(i-(total-1)/2)*.826
          const u=cx+(cols===count?0:(j%cols-(Math.min(cols,count-cols*row)-1)/2)*1.076)
          const v=cols===count?.518:1.496-row*1.109
          const g=piece(a,name,u,v,left)
          const target=(i-(total-1)/2)*.944
          if(add){
            const end=(chosen?j:part+j)-(total-1)/2
            a.move(g,1,[end*.937,.427,0],chosen?.141:.516)
            const dot=a.ball(end*.937,1.832,0,.182,chosen?sky:gold,2,'第'+(chosen?j+1:part+j+1)+'个')
            a.animate(2,t=>dot.visible=total*t>(chosen?j:part+j))
          }else{
            a.move(g,1,[target,chosen?1.857:.068,chosen?-.346:.1],.236)
            if(!chosen)a.ring(target,.068,.312,.47,green,2,'留下的一个',.025)
          }
          if(chosen){
            const dot=a.ball(u,v-.772,0,.105,gold,0,add?'先数这一组':'移走这一组')
            a.animate(1,t=>dot.visible=t<.148)
          }
        }
      })
  })
}
export const factFamilies:Entry[]=[
  ...family('红花',5,1),...family('黄花',4,2),...family('小棒',5,2),...family('三角形',3,3),...family('菠萝',3,4,true),
  ...family('双色花',5,3,true),...family('小棒',5,4,true),...family('积木条',6,2),...family('积木条',6,3),...family('积木条',4,4),
  ...family('圆片',7,1),...family('圆片',7,2),...family('圆片',8,1),
  ...family('足球',5,4),...family('篮球',6,2)
]
