import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { plate } from './planeLab.ts'
import { cream,green,gold,red,sky,wood,blue,navy,violet,range,pi } from './stage.ts'

const names=['长方形','正方形','平行四边形','三角形','圆']
function tile(a:Stage,k:number,c:number,note:string,s=0){
  if(k===4){
    const disk=a.drum(0,0,0,.75,.15,c,s,note)
    disk.rotation.x=pi/2
    return disk
  }
  const points=[
    [[-1,-.5],[1,-.5],[1,.5],[-1,.5]],
    [[-.68,-.68],[.68,-.68],[.68,.68],[-.68,.68]],
    [[-1,-.56],[.43,-.56],[1,.56],[-.43,.56]],
    [[-.83,-.65],[.83,-.65],[-.24,.75]],
  ]
  return plate(a,points[k],c,note,s)
}
function sort(k:number,other:number,tip:string):Entry{
  const name=names[k]
  return ['转一转再分组 · '+name,'挑一挑 点出三块'+name+'，别让大小和颜色骗了你。','转一转 '+tip,'分开看 留在下面的是'+names[other]+'，上面三块都是'+name+'。',a=>{
    let count=0
    for(const i of range(4)){
      const ok=i!==[1,2,0,3,1][k]
      const part=tile(a,ok?k:other,[sky,red,gold,green][i],ok?'同类 · '+name:'再看看 · '+names[other])
      part.position.x=(i-1.5)*2.21
      a.size(part,[.79,1,.63,.91][i])
      if(k===3&&ok)part.userData.scale.x*=i===0?.59:i===1?1.12:.86
      if(ok){
        const target=(count++-1)*2.48
        a.move(part,2,[target,1.04,.11],.4)
      }else a.move(part,2,[0,-.94,0])
      a.animate(1,t=>{part.rotation.z=(i-1.26)*.84*(1-t);part.rotation.y=.59*Math.sin(t*pi)})
    }
    a.rod([-3.86,.03,0],[3.86,.03,0],.025,cream,2,'分界线')
    result(a,'上面三块都是'+name)
  }]
}
function garden(a:Stage){
  a.box(0,.021,-.69,4.23,2.16,1,wood,0,'房子的墙')
  a.tree(-3.18,-1,0,.97)
  const sun=tile(a,4,gold,'太阳 · 圆')
  a.size(sun,.66).position.set(3.41,1.67,0)
  const roof=plate(a,[[-2.56,1.12],[2.56,1.12],[0,2.59]],red,'屋顶 · 三角形')
  a.animate(0,t=>roof.position.y=.56*(1-t))
  for(const d of [-1,1]){
    const window=tile(a,1,sky,'窗户 · 正方形',1)
    a.size(window,.65).position.set(3.48*d,.22,0)
    a.move(window,1,[1.37*d,.22,0],.27)
  }
  const door=tile(a,0,blue,'门 · 长方形',1)
  door.rotation.z=pi/2
  a.size(door,.79).position.set(0,-1.29,.04)
  a.move(door,1,[0,-.28,.04])
  for(const d of [-1,1]){
    const leaf=tile(a,2,green,'叶子 · 平行四边形',2)
    a.size(leaf,.44).position.set(3.18+d*.437,-.41,.1)
    leaf.rotation.y=d===1?0:pi
    a.animate(2,t=>leaf.rotation.z=.38*t)
  }
  a.rod([3.18,-1.18,0],[3.18,.33,0],.052,green,2,'花茎')
  a.ball(3.18,.43,.14,.29,gold,2,'花心')
  result(a,'圆、三角形、正方形、长方形、平行四边形')
}
function lattice(k:number):Entry{
  const name=names[k]
  return adjust('数格连点 · '+name,[k===1?'每边格数':'底边格数',k===0?4:2,k===1?5:6,k===1?3:5],['定底边','找上面的点','围起来'],n=>{
    const h=k===1?n:3
    const pts=k===3?[[0,0],[n,0],[1,h]]:[[0,0],[n,0],[n+(k===2?2:0),h],[k===2?2:0,h]]
    return {steps:['横着跨'+n+'格，连起两端，注意数的是空格。',[
      '从两端分别往上数三格，两个新点一样高。','从两端分别往上也数'+h+'格，横竖一样长。',
      '从两端各往上数三格，再分别向右数两格。','从左端往右一格，再向上三格，找到第三个点。',
    ][k],'按顺序连回起点，围成'+name+'。'],demo:a=>{
      for(const i of range(9))for(const j of range(6))a.ball((i-4)*.76,j*.76-1.39,-.17,.055,cream,0,'第'+(i+1)+'列，从下数第'+(j+1)+'行')
      const points=pts.map(([x,y])=>[(x-4)*.76,y*.76-1.39,0])
      // 横竖等距才能按格数判断正方形。
      points.forEach(([x,y,z],i)=>{
        const [u,v]=points[(i+1)%points.length],s=i?2:0
        a.ball(x,y,z,.119,i<2?gold:red,i<2?0:1,'顶点')
        const edge=a.rod([x,y,z],[u,v,z],.049,i?green:gold,s,'第'+(i+1)+'条边')
        a.animate(s,t=>{
          const p=i?Math.max(0,Math.min(1,t*(points.length-1)-i+1)):t
          edge.position.set(x+(u-x)*p/2,y+(v-y)*p/2,0)
          edge.scale.y=p
        })
      })
      result(a,name+' · '+points.length+' 条边')
    }}
  })
}
function faces(a:Stage,k:number){
  const objects=[['球','长方体','正方体'],['正方体','三棱柱','球'],['圆柱','正方体','圆锥']][k]
  for(const [i,type] of objects.entries()){
    const ok=k===2?i!==1:i===1,x=(i-1)*2.93
    const note=(ok?'可以描 · ':'再看看 · ')+type
    const item=a.group(x,.65,0,0,note)
    if(type==='球')item.add(a.ball(0,0,0,.77,gold))
    if(type==='长方体'||type==='正方体')item.add(a.box(0,0,0,type==='正方体'?1.21:1.98,1.21,1.21,sky))
    if(type==='三棱柱'){
      const prism=tile(a,3,green,note)
      prism.position.z=-.6
      prism.scale.z=8
      item.add(prism)
    }
    if(type==='圆柱')item.add(a.drum(0,0,0,.75,1.52,violet))
    if(type==='圆锥')item.add(a.solid(new a.T.ConeGeometry(.75,1.62,48),red,[0,0,0],0))
    a.animate(1,t=>item.rotation.set(.32*(1-t)-(ok&&k===2?pi/2*t:0),.47*(1-t),0))
    if(ok){
      const face=tile(a,[0,3,4][k],cream,'描下来 · '+names[[0,3,4][k]],2)
      if(!k)face.userData.scale.set(.99,1.21,1)
      face.position.set(x,.65,1)
      a.move(face,2,[x,-1.11,1])
    }
  }
  result(a,['描长方体的面','描三棱柱的端面','两个底面都能描出圆'][k])
}
function repeat(a:Stage,strip:boolean){
  const seq=strip?[3,2,3]:[1,3]
  const n=strip?8:6
  for(const i of range(n+1)){
    const j=i%seq.length,x=strip?-3.63+Math.floor(i/3)*2.64+j*.99:(i-n/2)*1.21
    const c=strip?[sky,gold,violet][j]:[gold,green][j]
    const obj=strip?plate(a,j===1?[[-.33,-.51],[.99,-.51],[.33,.51],[-.99,.51]]:[[-.66,-.51],[.66,-.51],[0,.51]],c,j===2?'倒三角形':j?'平行四边形':'正三角形',i===n?2:0)
      :tile(a,seq[j],c,names[seq[j]],i===n?2:0)
    if(!strip)a.size(obj,.64)
    if(strip&&j===2)obj.rotation.z=pi
    obj.position.set(x,.49,0)
    if(i===n){
      obj.position.y=1.91
      a.move(obj,2,[x,.49,0])
      a.rod([x-.4,-.23,0],[x+.4,-.23,0],.042,cream,0,'缺的一块')
    }
    if(!j&&i<n){
      const span=strip?2.55:2.23
      a.rod([x-.52,-.62,0],[x-.52+span,-.62,0],.049,green,1,'一组')
    }
  }
  result(a,strip?'下一块尖朝下':'下一块有四条一样长的边')
}
function masonry(a:Stage){
  // 半砖为一个横向单位，奇偶行的竖缝相差半块。
  for(const j of range(6)){
    const y=1.96-j*.61
    for(let i=0;i<10;){
      const half=j%2===0&&(i===0||i===9)
      const hole=j===1&&[2,4].includes(i)||j===2&&[1,3,5].includes(i)||j===3&&[2,4,6].includes(i)
      const brick=a.box((i+(half?.5:1)-5)*.78,y,hole?1.67:0,half?.754:1.534,.58,.58,hole?gold:wood,hole?2:0,hole?'补入整砖':half?'墙边半砖':'整砖')
      if(hole)a.animate(2,t=>brick.position.z=1.67*(1-t))
      if(hole)a.box(brick.position.x,y,-.31,1.52,.56,.07,navy,1,'缺一整块')
      i+=half?1:2
    }
    if(j>=1&&j<=3)a.label(j===1?'2':'3',[4.31,y],1,.46)
  }
  result(a,'2 + 3 + 3 = 8 块')
}
function halves(a:Stage,circle:boolean){
  for(const d of [-1,1]){
    const pts=circle?range(41).map(i=>[1.35*Math.cos(i*pi/40),d*1.35*Math.sin(i*pi/40)]):
      d===1?[[-.76,-.76],[.76,-.76],[.76,.76]]:[[-.76,-.76],[-.76,.76],[.76,.76]]
    const obj=plate(a,pts,d===1?sky:gold,circle?'半圆':'直角三角形')
    obj.position.set(d*2.71,.51,0)
    a.move(obj,1,[circle?0:-.76,.51,0],d*.73)
  }
  if(circle){
    a.ring(0,.51,.19,1.355,cream,2,'整圆的边')
    a.rod([-1.35,.51,.2],[1.35,.51,.2],.031,cream,2,'两条直边重合')
  }else{
    const square=a.box(2.99,.51,0,1.52,1.52,.15,green,2,'正方形')
    a.move(square,2,[.76,.51,0])
  }
  result(a,circle?'两个半圆拼成一个圆':'两个三角形和一个正方形')
}
export const planePictures:Entry[]=[
  sort(0,2,'把长边摆平，看看四个角是不是都方方正正的。'),
  sort(1,3,'转过来的正方形仍有四条一样长的边，四个角也一样。'),
  sort(2,4,'找出两组方向相同的对边，这里的三块都是斜放的。'),
  sort(3,0,'不管尖角朝哪里，三条直边围成的都是三角形。'),
  sort(4,1,'圆片转过来，边还是弯的，没有尖角。'),
  ['给小屋涂色 · 按轮廓选形状','找一找 圆圆的太阳旁边，给三角形屋顶涂红色。','装门窗 两扇窗户都是正方形，门是长方形。','看花坛 叶片用了平行四边形，点一点再报出五种图形。',garden],
  lattice(0),lattice(1),lattice(3),lattice(2),
  ['描面选物 · 画一个长长的长方形','点物体 只沿一个平面描一圈，哪件可以画出长长的长方形？','看正面 球面是弯的，正方体各面又一样方。','描下来 长方体正对着你的这个面符合要求。',a=>faces(a,0)],
  ['描面选物 · 三条边围成的面','点物体 哪个物体的面能描出三角形？','转正 看三棱柱两头的面，各有三条边。','对一对 描下一个端面，三个角都对上了。',a=>faces(a,1)],
  ['描面选物 · 圆形有两个答案','点两件 找出有平平的圆形底面的物体。','转过来 圆柱和圆锥的底面都是圆，别漏掉尖尖的那件。','描一圈 两个圆一样大，因为示范中的两个底面一样大。',a=>faces(a,2)],
  ['重复的一组 · 方和角轮流排','观察 正方形和三角形轮流出现。','划一划 两个一组，已经摆了三组。','接下去 新的一组从正方形开始。',a=>repeat(a,false)],
  ['花边的规律 · 三块一组','找起点 每次先放尖朝上的蓝三角形。','分组 接一块黄色平行四边形，再接一个尖朝下的紫三角形。','补一块 最后一组已有前两块，还差一个倒三角形。',a=>repeat(a,true)],
  ['错缝砖墙 · 补齐中间三排','看竖缝 相邻两排的砖错开半块，别把上下的缝直接连起来。','按排数 从上往下，缺口分别能放两块、三块、三块整砖。','补好 两块加三块再加三块，一共缺八块。',masonry],
  ['拼圆 · 让两条直边相遇','看边 找两个一样大的半圆。','拼合 把两条直边贴紧，弯边都在外面。','查轮廓 外面连成一整圈，里面的直线只是拼缝。',a=>halves(a,true)],
  ['拼长方形 · 先补成一个方块','选形 选两个一样大的三角形，各有两条一样长的短边和一个方角。','合起来 让最长的两条边相贴，拼成正方形。','再接上 右边贴一个同样大小的正方形，就得到长方形。',a=>halves(a,false)],
]

function pieces(a:Stage,parts:number[][][],limit:number){
  parts.forEach((points,i)=>{
    const obj=plate(a,points,[gold,red,green,blue,violet,sky,cream,wood][i],points.length===3?'三角形':'四边形')
    const x=points.reduce((s,[u])=>s+u,0)/points.length
    const y=points.reduce((s,[,v])=>s+v,0)/points.length
    const u=(i%4-1.5)*2.21,v=i<4?1.51:-.83
    a.animate(i<limit?1:2,t=>{
      const scale=.62+.38*t
      obj.scale.setScalar(scale)
      obj.position.set((u-.62*x)*(1-t),(v-.62*y)*(1-t),Math.sin(pi*t)*(.2+i*.16))
    })
  })
}
function bridge(a:Stage){
  pieces(a,[
    [[1,1],[3,1],[3,3]],[[4,3],[4,1],[6,1]],[[3,2],[4,2],[4,3],[3,3]],
    [[0,0],[1,0],[2,1],[1,1]],[[1,0],[2,0],[2,1]],[[5,1],[6,1],[5,0]],[[5,0],[6,1],[7,0]],
  ].map(points=>points.map(([x,y])=>[x-3.5,y-1.18])),3)
  result(a,'桥下留洞，两边各用两块垫脚')
}
function fish(a:Stage){
  pieces(a,[
    [[-2,0],[0,2],[0,0]],[[-2,0],[0,0],[0,-2]],[[0,-.5],[1,-.5],[1,.5],[0,.5]],
    [[0,.5],[1,.5],[0,1.5]],[[0,-.5],[1,-.5],[0,-1.5]],[[1,-.5],[1,.5],[2,1.5],[2,.5]],[[1,-.5],[2,.5],[2,-1.5]],
  ].map(points=>points.map(([x,y])=>[x,y+.33])),5)
  result(a,'五块拼鱼身，两块拼鱼尾')
}
function triangles(a:Stage,mode:number){
  const square=[[[-1,-1],[1,-1],[-1,1]],[[1,1],[-1,1],[1,-1]]]
  const parts=[
    [[[-2,-1],[0,-1],[-1,.73]],[[0,-1],[2,-1],[1,.73]],[[-1,.73],[1,.73],[0,2.46]],[[-1,.73],[1,.73],[0,-1]]],
    square.flatMap(p=>[-1,1].flatMap(i=>[-1,1].map(j=>p.map(([x,y])=>[x*.89+i*.89,y*.89+j*.89+.32])))),
    range(4).flatMap(i=>[[[0,0],[1,0],[1,1]],[[1,0],[1,1],[2,1]]].map(p=>p.map(([x,y])=>[(x+i-2.5)*1.33,y*1.33-.37]))),
  ][mode]
  pieces(a,parts,mode===0?3:4)
  result(a,['三角形中间还能放进一个倒三角形','四个小正方形拼成一个大正方形','左右两条斜边方向相同'][mode])
}
function snow(a:Stage){
  for(const i of [0,1]){
    const y=i?.97:-.72,r=i?.67:1.02
    const can=a.drum(-2.57,y,0,r,1.19,sky,0,'圆柱')
    a.animate(0,t=>can.rotation.x=.34+t*(pi/2-.34))
    const edge=a.ring(-2.57,y,.67,r,cream,1,i?'小圆作头':'大圆作身子')
    a.move(edge,1,[1.03,y,.67])
  }
  const hat=plate(a,[[-.83,0],[.83,0],[0,.76]],gold,'三角形帽子',2)
  hat.position.set(-1.14,2.03,0)
  a.move(hat,2,[1.03,1.64,.67])
  for(const d of [-1,1])a.ball(1.03+d*.22,1.12,.76,.081,cream,2,'眼睛')
  result(a,'两个圆和一个三角形')
}
export const planePuzzles:Entry[]=[
  ['描图创作 · 雪人的圆从哪来','选材料 让两个粗细不同的圆柱底面朝前。','描圆 描下大小不同的两个圆，小圆在上，大圆在下。','添一笔 戴上三角形的帽子，添上眼睛就成了雪人。',snow],
  ['拼图 · 四个小三角形能拼多大','挑选 准备四个完全一样的三角形。','留空 三个角各摆一块，中间还缺一块。','补齐 把最后一块尖朝下放进去，外围刚好有三条直边。',a=>triangles(a,0)],
  ['三角板拼花 · 四小方拼一大方','配对 八块一样的三角板，每两块合成一个小正方形。','左列 两个小正方形上下接在一起。','右列 另外两对放右边，大正方形每条边都能分成两段。',a=>triangles(a,1)],
  ['三角板拼花 · 八块拼斜四边形','分组 先看三角板哪两条边能围出方角。','左半边 让三角形交错摆放，下面的边要排成一条直线。','右半边 照着拼完，外面是平行四边形。',a=>triangles(a,2)],
  ['七巧板拼桥 · 从中间向两边搭','选板 先挑出两个大三角形和一块正方形。','桥顶 大三角形分列两边，小正方形连起桥顶。','桥脚 左边放平行四边形和小三角形，右边用另两个三角形，桥下留一个洞。',bridge],
  ['七巧板拼鱼 · 同样七块换个样子','分组 点出两个最大和两个最小的三角形。','鱼身 大三角形上下放，正方形右接，两个小三角形填在正方形上下。','鱼尾 用平行四边形和中等的三角形接出尾巴，七块都用到了。',fish],
]
