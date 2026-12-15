import { type LessonScene,cream,sky,gold,green,red } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
type Stroke={name:string,points:number[][]}

// 中格的下、上边界是 0 和 1。两项为直线终点，四项为二次曲线控制点和终点。
const stroke=(name:string,...points:number[][]):Stroke=>({name,points})
const upright=(x:number,top=1,bottom=0)=>stroke('竖',[x,top],[x,bottom])
const dot=(x:number)=>stroke('点',[x,1.31],[x,1.33])
const left=stroke('左半圆',[.78,.84],[.46,1.16,.15,.87],[0,.71,0,.5],[0,.23,.15,.11],[.45,-.14,.78,.18])
const right=stroke('右半圆',[0,.83],[.31,1.15,.65,.87],[.79,.73,.79,.5],[.79,.23,.63,.11],[.34,-.13,0,.18])
const arch=(x:number)=>stroke('左弯竖',[x,.66],[x+.17,1,x+.44,1],[x+.76,1,x+.76,.65],[x+.76,0])
const cup=stroke('竖右弯',[0,1],[0,.31],[0,0,.32,0],[.63,0,.78,.34])
const hook=(x:number)=>stroke('竖左弯',[x,1],[x,-.4],[x,-.8,x-.33,-.8],[x-.5,-.8,x-.58,-.69])
const cross=stroke('横',[0,.91],[.65,.91])
const slant=(x:number)=>stroke('斜下斜上',[x,1],[x+.32,0],[x+.64,1])
const letters:Record<string,Stroke[]>={
  a:[left,stroke('竖右弯',[.78,1],[.78,.19],[.78,0,.97,0])],
  o:[stroke('圆',[.43,1],[0,1,0,.5],[0,0,.43,0],[.86,0,.86,.5],[.86,1,.43,1])],
  e:[stroke('横接左半圆',[0,.52],[.8,.52],[.8,1,.4,1],[0,1,0,.5],[0,0,.44,0],[.64,0,.79,.15])],
  i:[upright(.09),dot(.09)],u:[cup,upright(.78)],ü:[cup,upright(.78),dot(.18),dot(.6)],
  b:[upright(0,1.79),right],p:[upright(0,1,-.78),right],
  m:[upright(0),arch(0),arch(.76)],
  f:[stroke('右弯竖',[.74,1.67],[.65,1.79,.46,1.79],[.2,1.79,.2,1.49],[.2,0]),cross],
  d:[left,upright(.78,1.79)],t:[stroke('竖右弯',[.21,1.79],[.21,.32],[.21,0,.48,0],[.64,0,.76,.12]),cross],
  n:[upright(0),arch(0)],l:[upright(.09,1.79)],
  g:[left,hook(.78)],k:[upright(0,1.79),stroke('左斜右斜',[.72,1],[0,.47],[.75,0])],
  h:[upright(0,1.79),arch(0)],j:[hook(.58),dot(.58)],q:[left,upright(.78,1,-.78)],
  x:[stroke('左斜',[.81,1],[0,0]),stroke('右斜',[0,1],[.81,0])],
  z:[stroke('横折横',[0,1],[.76,1],[0,0],[.76,0])],
  c:[stroke('左半圆',[.76,.87],[.6,1,.43,1],[0,1,0,.5],[0,0,.43,0],[.61,0,.77,.16])],
  s:[stroke('弯',[.69,.9],[.57,1,.36,1],[.03,1,.03,.76],[.03,.61,.35,.5],[.71,.41,.71,.24],[.71,0,.35,0],[.14,0,0,.14])],
  r:[upright(0),stroke('右弯',[0,.54],[.16,1,.63,1])],
  y:[stroke('右斜',[0,1],[.5,0]),stroke('左斜',[.99,1],[.13,-.75])],
  w:[slant(0),slant(.64)],
  v:[stroke('折线',[0,1],[.41,0],[.82,1])],
  A:[stroke('左斜',[.62,1.82],[0,0]),stroke('右斜',[.62,1.82],[1.24,0]),stroke('横',[.22,.67],[1.02,.67])],
  B:[upright(0,1.82),stroke('双弧',[0,1.82],[.56,1.82],[1.07,1.82,1.07,1.38],[1.07,.93,.56,.93],[0,.93],[.62,.93],[1.18,.93,1.18,.46],[1.18,0,.62,0],[0,0])],
  C:[stroke('弧',[1.24,1.58],[1.06,1.82,.72,1.82],[0,1.82,0,.91],[0,0,.72,0],[1.06,0,1.24,.23])],
  D:[upright(0,1.82),stroke('弧',[0,1.82],[.44,1.82],[1.24,1.82,1.24,.91],[1.24,0,.44,0],[0,0])],
  E:[upright(0,1.82),stroke('横',[0,1.82],[1.18,1.82]),stroke('横',[0,.91],[1,.91]),stroke('横',[0,0],[1.18,0])],
  F:[upright(0,1.82),stroke('横',[0,1.82],[1.18,1.82]),stroke('横',[0,.91],[1,.91])],
  G:[stroke('弧',[1.24,1.58],[1.06,1.82,.72,1.82],[0,1.82,0,.91],[0,0,.72,0],[1.06,0,1.24,.23],[1.24,.84],[.69,.84])],
  H:[upright(0,1.82),upright(1.24,1.82),stroke('横',[0,.92],[1.24,.92])],
  I:[upright(.62,1.82),stroke('横',[.12,1.82],[1.12,1.82]),stroke('横',[.12,0],[1.12,0])],
  J:[stroke('弯',[1.09,1.82],[1.09,.49],[1.09,0,.58,0],[.11,0,.11,.43])],
  K:[upright(0,1.82),stroke('左斜',[1.22,1.82],[0,.65]),stroke('右斜',[.52,1.14],[1.28,0])],
  L:[stroke('竖折',[0,1.82],[0,0],[1.21,0])],
  M:[stroke('折线',[0,0],[0,1.82],[.62,.56],[1.24,1.82],[1.24,0])],
  N:[stroke('折线',[0,0],[0,1.82],[1.24,0],[1.24,1.82])],
  O:[stroke('圆',[.62,1.82],[0,1.82,0,.91],[0,0,.62,0],[1.24,0,1.24,.91],[1.24,1.82,.62,1.82])],
  P:[upright(0,1.82),stroke('弧',[0,1.82],[.61,1.82],[1.19,1.82,1.19,1.29],[1.19,.77,.61,.77],[0,.77])],
  Q:[stroke('圆',[.62,1.82],[0,1.82,0,.91],[0,0,.62,0],[1.24,0,1.24,.91],[1.24,1.82,.62,1.82]),stroke('右斜',[.74,.45],[1.35,-.11])],
  R:[upright(0,1.82),stroke('弧',[0,1.82],[.61,1.82],[1.19,1.82,1.19,1.29],[1.19,.77,.61,.77],[0,.77]),stroke('右斜',[.61,.77],[1.22,0])],
  S:[stroke('弯',[1.14,1.61],[.98,1.82,.61,1.82],[.02,1.82,.02,1.36],[.02,1.06,.58,.94],[1.21,.81,1.21,.46],[1.21,0,.61,0],[.21,0,.01,.24])],
  T:[stroke('横',[0,1.82],[1.24,1.82]),upright(.62,1.82)],
  U:[stroke('弯',[0,1.82],[0,.62],[0,0,.62,0],[1.24,0,1.24,.62],[1.24,1.82])],
  V:[stroke('折线',[0,1.82],[.62,0],[1.24,1.82])],
  W:[stroke('折线',[0,1.82],[.29,0],[.62,1.46],[.95,0],[1.24,1.82])],
  X:[stroke('右斜',[0,1.82],[1.24,0]),stroke('左斜',[1.24,1.82],[0,0])],
  Y:[stroke('右斜',[0,1.82],[.62,.91]),stroke('左斜接竖',[1.24,1.82],[.62,.91],[.62,0])],
  Z:[stroke('折线',[0,1.82],[1.24,1.82],[0,0],[1.24,0])],
}

function baseLetter(c:string){
  const raw=c.normalize('NFD')
  return raw.includes('\u0308')?'ü':raw[0]
}
export function width(c:string){
  const base=baseLetter(c)
  if(/[A-Z]/.test(base))return 1.24
  return ({a:.97,i:.18,j:.58,l:.18,m:1.52,o:.86,r:.63,w:1.28,y:.99} as Record<string,number>)[base]??.79
}
export function penStrokes(c:string){
  const key=baseLetter(c),source=letters[key]
  const tone='\u0304\u0301\u030c\u0300'.indexOf(c.normalize('NFD').at(-1)!)
  if(tone<0)return source
  const h=key==='ü'?1.69:1.4,x=width(c)/2
  const ys=[[0,0],[-.14,.14],[.11,-.1,.11],[.14,-.14]][tone]
  const mark=stroke('声调',...ys.map((dy,j)=>[x-.26+.52*j/(ys.length-1),h+dy]))
  return [...(key==='i'?[source[0]]:source),mark]
}

export function strokePath(a:Stage,points:number[][],x:number,y:number,k:number,z=0){
  const vec=(px:number,py:number)=>new a.T.Vector3(x+px*k,y+py*k,z)
  const curve=new a.T.CurvePath<import('three').Vector3>()
  let prev=vec(points[0][0],points[0][1])
  for(const p of points.slice(1)){
    const to=vec(p.at(-2)!,p.at(-1)!)
    curve.add(p.length===2?new a.T.LineCurve3(prev,to):new a.T.QuadraticBezierCurve3(prev,vec(p[0],p[1]),to))
    prev=to
  }
  return curve
}

// 路径按弧长描出，回拖时笔尖、已写部分和后续笔画一起复位。
export function trace(a:Stage,text:string,x:number,y:number,k:number,s:number,outline=false,part=0,parts=1){
  const chars=[...text],gap=.31
  let offset=-.5*(chars.reduce((sum,c)=>sum+width(c),0)+gap*(chars.length-1))
  const paths=chars.flatMap(c=>{
    const left=x+offset*k
    offset+=width(c)+gap
    return penStrokes(c).map(({name,points},i)=>{
      const curve=strokePath(a,points,left,y,k,outline?-.12:0)
      return {curve,name,note:c+' · 第'+(i+1)+'笔 '+name,weight:Math.max(.46,curve.getLength()/k)}
    })
  })
  const progress=(t:number)=>Math.min(1,Math.max(0,t*parts-part))
  const total=paths.reduce((sum,p)=>sum+p.weight,0)
  const pencil=a.group(0,0,0,s,'粉笔尖')
  pencil.add(a.rod([0,0,.11],[.41,.43,.94],.096,cream),a.ball(0,0,.12,.109,gold))
  let cursor=0
  for(const [i,{curve,name,note,weight}] of paths.entries()){
    const begin=cursor
    cursor+=weight
    const radius=(name==='点'?.104:.051)*k
    const n=Math.max(8,Math.ceil(weight*26))
    const ink=outline?0x52a290:name==='声调'?red:[cream,sky,gold,green][i%4]
    const geo=new a.T.TubeGeometry(curve,n,radius,10,false)
    const mesh=a.solid(geo,ink,[0,0,0],s,note)
    const cap=a.ball(0,0,0,radius,ink,s,note)
    a.animate(s,t=>{
      const u=outline||progress(t)>=1?1:Math.max(0,Math.min(1,(progress(t)*total-begin)/weight))
      geo.setDrawRange(0,Math.floor(n*u)*60)
      mesh.scale.setScalar(1)
      cap.position.copy(curve.getPointAt(u))
      cap.scale.setScalar(u>0?1:0)
      if(!outline&&u>0)pencil.position.copy(cap.position)
    })
  }
  a.animate(s,t=>{
    if(progress(t)===0)pencil.position.set(0,0,0)
    pencil.scale.setScalar(!outline&&progress(t)>0&&progress(t)<1?1:0)
  })
}

