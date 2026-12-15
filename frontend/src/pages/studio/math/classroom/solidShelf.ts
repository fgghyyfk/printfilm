import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'

const names=['长方体','正方体','圆柱','球']
function model(a:Stage,id:number,x:number,y:number,s:number){
  const g=id===1?a.box(x,y,0,1.41,.647,.871,sky,s,names[0])
    :id===2?a.box(x,y,0,.899,.899,.899,gold,s,names[1])
    :id===3?a.drum(x,y,0,.479,1.112,green,s,names[2])
    :a.ball(x,y,0,.551,red,s,names[3])
  g.rotation.set(.322,-.493,0)
  return g
}
const items:[string,number,string][]=[
  ['橙色电池',3,'先不看小凸点，看看两端的圆面和弯曲的侧面'],
  ['足球',4,'黑白花纹贴着弯曲的表面，前后左右都能滚'],
  ['牙膏盒',1,'长长的盒身有平平的面，转到一头能看到小方形'],
  ['木箱',2,'木条拼的六个面都是一样大的正方形'],
  ['方框',1,'正面看着方，转到侧面才看得出它很薄'],
  ['黄色积木',2,'三条相遇的边一样长，转过来每一面都一样大'],
  ['魔方',2,'每条边都排了三小格，先看一整个魔方'],
  ['香皂盒',1,'宽面和窄面不一样，都是平平的'],
  ['粉色长盒',1,'比较盒底的长边和短边，两条边长短不同'],
  ['罐头',3,'两头一样圆，罐身虽然很矮，侧面仍然能滚'],
  ['篮球',4,'跟着黑色弧线转一转，找不到一个平平的底面'],
  ['牛奶盒',1,'立起来看正面，再转过去找旁边的窄面'],
  ['粉色小球',4,'这颗球很小，可从哪边看轮廓都是圆的'],
  ['保温杯',3,'不看盖子的接缝，杯身直直的，上下两个圆面一样大'],
  ['纸巾盒',1,'忽略上面的抽纸口，先看整个盒子的外形'],
  ['木板',1,'薄薄的木板也有厚度，侧面很窄']
]

function object(a:Stage,k:number){
  const g=a.group(0,1.323,0,0,items[k][0])
  if(k===0||k===9||k===13){
    const r=k===9?.762:.367,h=k===9?.963:1.857
    g.add(a.drum(0,0,0,r,h,k===0?0xe37a32:red))
    for(const d of [-1,1])g.add(a.drum(0,d*h/2,0,r+.01,.068,cream))
    if(k===0)g.add(a.drum(0,h/2+.066,0,.145,.084,navy))
    if(k===9){
      const tab=a.ring(.21,.53,0,.18,navy,0,'',.031)
      tab.rotation.x=pi/2
      g.add(tab,a.drum(0,0,0,r+.012,.26,gold))
    }
    if(k===13)g.add(a.drum(0,.654,0,r+.012,.067,navy))
  }else if(k===1||k===10||k===12){
    const r=k===12?.55:.922
    g.add(a.ball(0,0,0,r,k===1?cream:k===10?0xe4733d:0xff83ac))
    if(k===1){
      const t=(1+Math.sqrt(5))/2
      for(const u of [-1,1])for(const v of [-t,t])for(const p of [[0,u,v],[v,0,u],[u,v,0]]){
        const dir=new a.T.Vector3(...p).normalize()
        const patch=a.solid(new a.T.CylinderGeometry(.283,.273,.078,5),navy,dir.clone().multiplyScalar(.889).toArray(),0)
        patch.quaternion.setFromUnitVectors(new a.T.Vector3(0,1,0),dir)
        g.add(patch)
      }
    }else if(k===10){
      for(const j of range(3)){
        const seam=a.ring(0,0,0,r,navy,0,'',.023)
        seam.rotation.set(j===0?pi/2:0,j===2?pi/2:0,0)
        g.add(seam)
      }
    }
  }else if(k===6){
    for(const i of range(27)){
      g.add(a.box((i%3-1)*.483,(Math.floor(i/3)%3-1)*.483,(Math.floor(i/9)-1)*.483,.46,.46,.46,[gold,blue,green,cream,red][(i+i%3)%5]))
    }
  }else if(k===3||k===5){
    g.add(a.box(0,0,0,1.4,1.4,1.4,k===3?wood:gold))
    if(k===3)for(const d of [-1,1]){
      for(const j of [-1,1]){
        const strip=a.box(0,0,d*.72,1.827,.112,.054,0xe5b483)
        strip.rotation.z=j*pi/4
        g.add(strip,a.box(.726*d,.623*j,0,.06,.123,1.41,0xe5b483))
      }
    }
  }else{
    const size:Record<number,number[]>={
      2:[2.762,.581,.581,blue],4:[1.459,1.459,.314,cream],7:[1.826,.989,.695,sky],
      8:[2.383,.571,.948,0xff86a4],11:[1.075,1.789,.744,sky],14:[2.15,.701,1.254,wood],15:[2.563,.186,1.559,0xd8956a]
    }
    const [w,h,d,c]=size[k]
    g.add(a.box(0,0,0,w,h,d,c))
    if(k===4)g.add(a.box(0,0,d/2,1.18,1.18,.027,wood))
    if(k===14)g.add(a.box(0,h/2,0,1.279,.032,.207,navy))
    if(k===2||k===7||k===11){
      g.add(a.box(0,0,d/2,w*.633,h*.55,.03,cream))
      if(k===11)g.add(a.box(0,-h*.372,0,w+.014,h*.237,d+.014,blue))
    }
    if(k===15)for(const i of range(4))g.add(a.box(0,h/2,(i-1.5)*.313,2.504,.012,.016,wood))
  }
  a.animate(0,t=>g.rotation.set(.29*t,-1.117*t,0))
  return g
}

function options(a:Stage,n:number,answer:number){
  const x=(j:number)=>(j-2.5)*2.192
  for(const j of [1,2,3,4]){
    model(a,j,x(j),-.712,1)
    a.label(j+' '+names[j-1],[x(j),-1.686,0],1,.385)
  }
  const r=a.ring(x(n),-.712,.513,.864,n===answer?green:red,1,'你选的形状',.04)
  a.move(r,2,[x(answer),-.712,.513],.299)
  const line=a.rod([0,.498,.524],[x(answer),.151,.524],.045,gold,2,'同一类')
  a.animate(2,t=>line.scale.y=t)
  result(a,'第 '+answer+' 种　'+names[answer-1])
}

function classify([name,answer,why]:typeof items[number],k:number):Entry{
  return adjust('按外形分一分 · '+name,['选第几种',1,4,answer],['转一转','看外形','归类'],n=>({
    steps:['观察'+name+'，转动它，看看原来藏在后面的面。',why+'，你选了第'+n+'种。',(n===answer?'答对了':'再看一遍')+'，'+name+'的整体外形接近'+names[answer-1]+'。'],
    demo:a=>{object(a,k);options(a,n,answer)}
  }))
}

function desk(id:number):Entry{
  const kinds=[4,2,1,4,3,2,1],count=kinds.filter(v=>v===id).length,name=names[id-1]
  return adjust('我说你拿 · 桌面上的'+name,['拿出几个',0,7,count],['听口令','拿出来','核对'],n=>({
    steps:['这张桌上有七件积木，请把所有的'+name+'拿出来。','大小不一样的也要检查，你想拿出'+n+'个。',(n===count?'答对了':'对一对')+'，找到了'+count+'个'+name+'，桌上还剩'+(7-count)+'件。'],
    demo:a=>{
      a.box(0,-.372,0,8.969,.148,1.619,wood,0,'桌面')
      let j=0
      kinds.forEach((kind,i)=>{
        const small=i===3||i===5,r=small?.54:.79
        const shape=model(a,kind,(i-3)*1.24,0,0)
        shape.rotation.set(0,-.241,0)
        const h=[0,.647,.899,1.112,1.102][kind]*r
        shape.position.y=(h-.596)/2
        a.size(shape,r)
        if(kind===id)a.move(shape,1,[(j++-(count-1)/2)*1.854,1.756,.311],.361)
      })
      for(const i of range(7)){
        const x=(i-3)*.73
        a.ring(x,-1.21,0,.243,cream,1,'一件积木一个圈',.03)
        if(i<n)a.ball(x,-1.21,.073,.165,gold,1,'你拿的第'+(i+1)+'件')
        if(i<count)a.box(x,-1.652,0,.239,.148,.172,green,2,'正确数量')
      }
      result(a,name+'　'+count+' 个')
    }
  }))
}

function guess(id:number):Entry{
  const clue=['平面上可以放稳，长长的，换个面站起来会高不少','六个面都是一样大的正方形，转个面朝下，高度不变','立着很稳，躺下来推一推，能沿着一个方向滚','没有平平的底面，向不同方向轻轻推都能滚'][id-1]
  return adjust('我说你猜 · 口令'+id,['猜第几种',1,4,id],['听特征','猜一猜','揭晓'],n=>({
    steps:['先听线索，'+clue+'。','根据刚才的线索，你选了第'+n+'种。',(n===id?'答对了':'再看看它怎么动')+'，谜底是'+names[id-1]+'。'],
    demo:a=>{
      a.box(0,.819,0,5.893,.103,1.336,wood,0,'观察与桌面接触的地方')
      const shape=model(a,id,0,1.429,0)
      a.animate(0,t=>{
        const angle=Math.min(1,t*2)*pi/2
        if(id<=2){
          const w=id===1?1.41:.899,h=id===1?.647:.899
          shape.rotation.set(0,-.285,-angle)
          shape.position.y=.871+(w*Math.sin(angle)+h*Math.cos(angle))/2
        }else if(id===3){
          const dx=3.16*Math.max(0,t*2-1)
          shape.rotation.set(angle,0,0,'ZXY')
          shape.rotation.z=-dx/.479
          shape.position.set(dx-1.58,.871+.556*Math.cos(angle)+.479*Math.sin(angle),0)
        }else{
          const dx=1.924*Math.sin(t*2*pi)
          shape.rotation.set(0,0,-dx/.551)
          shape.position.set(dx,1.422,0)
        }
      })
      options(a,n,id)
    }
  }))
}
export const solidShelf:Entry[]=items.map(classify)
export const shapeOrders:Entry[]=[...[1,2,3,4].map(desk),...[1,2,3,4].map(guess)]
