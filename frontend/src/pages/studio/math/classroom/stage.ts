import type { Object3D } from 'three'
import { tools, type Kit, type Motion } from './experiments.ts'

export const sky=0x58cce9, green=0x67d99c, gold=0xffc64b, red=0xff745f
export const cream=0xfff1d1, navy=0x1a4059, blue=0x397cd5, wood=0xb77446, violet=0xbc98fb
export const colors=[sky,gold,red,green,violet,cream]
export const pi=Math.PI
export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
type Point=number[]
export type LessonScene=(stage:ReturnType<typeof stageTools>)=>void

function stageTools(T:typeof import('three'),kit:Kit,labels:string[]) {
  const base=tools(T,kit)
  const {group,box,drum,ball,solid,label,path,person}=base
  const actions:Motion[]=[]
  // Each phase can be replayed or scrubbed in either direction.
  function animate(phase:number,fn:(u:number)=>void) {
    actions.push((s,t)=>fn(s<phase?0:s>phase?1:t))
  }
  function move(o:Object3D,phase:number,to:Point,arc=0) {
    const a=o.position.clone()
    animate(phase,t=>o.position.set(a.x+(to[0]-a.x)*t,a.y+(to[1]-a.y)*t+4*arc*t*(1-t),a.z+((to[2]??a.z)-a.z)*t))
    return o
  }
  function size(o:Object3D,k:number) {
    o.userData.scale.setScalar(k)
    return o
  }
  function ring(x:number,y:number,z:number,r:number,c=gold,s=0,note='',w=.055) {
    return solid(new T.TorusGeometry(r,w,10,48),c,[x,y,z],s,note)
  }
  function rod(a:Point,b:Point,r:number,c:number,s=0,note='') {
    const start=new T.Vector3().fromArray(a),end=new T.Vector3().fromArray(b)
    const mid=start.clone().lerp(end,.5)
    const o=drum(mid.x,mid.y,mid.z,r,start.distanceTo(end),c,s,note)
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    return o
  }
  function tree(x:number,y:number,s=0,k=1) {
    const g=group(x,y,-.7,s,'树')
    g.add(drum(0,.8,0,.14,1.6,wood),ball(0,1.8,0,.8,green),ball(.42,1.5,.2,.49,0x319760),ball(-.52,1.56,0,.47,0x90d859))
    return size(g,k)
  }
  function actor(x:number,y:number,c=sky,s=0,note=labels[s],k=1) {
    const p=person(x,y,0,c,s,note)
    for(const d of [-1,1]) p.add(rod([d*.26,.12,0],[d*.49,-.33,.16],.096,c),ball(d*.49,-.33,.16,.115,cream))
    return size(p,k)
  }
  function fruit(x:number,y:number,s=0,c=red) {
    const g=group(x,y,.45,s,'苹果')
    g.add(ball(-.13,0,0,.32,c),ball(.13,0,0,.32,c),drum(0,.31,0,.04,.32,wood),ball(.14,.37,0,.13,green))
    return g
  }
  function cart(x:number,y:number,c=red,s=0,note=labels[s]) {
    const g=group(x,y,.3,s,note)
    g.add(box(0,0,0,1.9,.6,.8,c),box(-.17,.48,0,1.2,.42,.76,sky))
    for(const d of [-1,1])for(const e of [-1,1])g.add(ball(d*.6,-.35,e*.36,.24,navy))
    return g
  }
  function graph(data:number[],x=-3,y=-1.6,span=6,s=0,c=sky) {
    path([[x-.55,y+3],[x-.55,y],[x+span+.55,y]],cream,s)
    data.forEach((v,i)=>{
      const px=x+i*span/Math.max(1,data.length-1)
      const h=2.7*v/Math.max(...data,1)
      const o=box(px,y,0,Math.min(.8,span/data.length*.7),Math.max(h,.02),.55,c,s,String(v))
      animate(s,u=>{o.scale.y=u;o.position.y=y+h*u/2})
      label(String(v),[px,y+h+.36],s,.45)
    })
  }
  function captions(words=labels,y=-2.48) {
    words.forEach((v,i)=>label(v,[(i-1)*3,y,.5],i,Math.min(.61,3.5/v.length),['#81e6ff','#ffe193','#ffa999'][i]))
  }
  return {...base,labels,actions,animate,move,size,ring,rod,tree,actor,fruit,cart,graph,captions}
}
export function play(T:typeof import('three'),kit:Kit,build:LessonScene,labels:string[]):Motion {
  const stage=stageTools(T,kit,labels)
  build(stage)
  return (s,t)=>stage.actions.forEach(fn=>fn(s,t))
}
