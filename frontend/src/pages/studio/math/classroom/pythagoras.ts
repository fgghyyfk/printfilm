import type { Kit, Motion } from './experiments.ts'

export function proofExample(a:number) {
  const area=a*a+16
  return {
    model:{kind:'triangle' as const, width:a, height:4, proof:true},
    formula:'c² = '+a+'² + 4² = '+area,
    steps:[
      '两条直角边长'+a+'和4，蓝色面积是'+a*a+'，绿色是16。它们加起来，恰好等于黄色面积吗？',
      '用四块一样的直角三角形围出黄色。四条斜边一样长，相邻的两个锐角合起来是直角，所以中间是正方形。',
      '平移三块，外框没变，四块三角形的总面积也没变。剩下的黄色换成了蓝色和绿色，所以斜边的平方等于'+a*a+'加16，也就是'+area+'。'
    ]
  }
}

const ease=(x:number)=>{
  const t=Math.min(1,Math.max(0,x))
  return t*t*(3-2*t)
}

// 每块按直角顶点、长 a 的边端点、长 4 的边端点排列。先移右上，再移右下、左上。
export function placements(a:number,t:number){
  const s=a+4
  const x=s-4*ease(3*t),y=s-a*ease(3*t)
  const up=4*ease(3*t-1),right=a*ease(3*t-2)
  return [
    [[0,0],[a,0],[0,4]],[[s,up],[s,a+up],[a,up]],
    [[x,y],[x-a,y],[x,y-4]],[[right,s],[right,4],[4+right,s]],
  ]
}

// 三块彩色面积板和四块全等拼板共用一个坐标系。每帧从原始坐标计算，回放不累积位移。
export function buildProof(T:typeof import('three'),kit:Kit,a:number):Motion {
  const s=a+4, half=s/2
  const blue=0x5acbff, green=0x65dfac, yellow=0xffc650
  const tile=(points:number[][],color:number,note:string)=>{
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const geo=new T.ExtrudeGeometry(shape,{depth:.18,bevelThickness:.024,bevelSize:.018,bevelSegments:2})
    return kit.solid(geo,color,[0,0,0],0,note)
  }
  const square=(n:number,color:number,note:string)=>tile([[0,0],[n,0],[n,n],[0,n]],color,note)
  const pad=square(s,0x123137,'外框边长 '+s+'，总面积 '+s*s)
  const rim=kit.solid(new T.BoxGeometry(s+.25,s+.25,.16),0xffedbe,[0,0,0],0,'边长 a + 4 的正方形')
  const amber=tile([[a,0],[s,a],[4,s],[0,4]],yellow,'四条边都是斜边，面积为 c²')
  const left=square(a,blue,'边长 '+a+'，面积 '+a*a)
  const right=square(4,green,'边长 4，面积 16')
  for(const [board,n,tint] of [[left,a,0x80d9ff],[right,4,0x90edc5]] as const){
    for(let i=1;i<n;i++){
      board.add(kit.solid(new T.BoxGeometry(n,.023,.008),tint,[n/2,i,.185],0))
      board.add(kit.solid(new T.BoxGeometry(.023,n,.008),tint,[i,n/2,.185],0))
    }
  }
  const pieces=placements(a,0).map((_,i)=>{
    const piece=tile([[0,0],[a,0],[0,4]],i%2?0xd6e4ea:0xfdf5df,'第 '+(i+1)+' 块，面积 '+a*2)
    piece.userData.scrub=true
    // 直角标记与拼板一起转动。
    for(const vertical of [false,true]){
      const tick=kit.solid(new T.BoxGeometry(vertical ? .048 : .32,vertical ? .32 : .048,.018),0x365563,
        [vertical ? .47 : .33,vertical ? .33 : .47,.215],0)
      piece.add(tick)
    }
    return piece
  })
  const tag=(text:string,size=.55)=>kit.label(text,[0,0,0],0,size,'#103343')
  const blueTag=tag('a² = '+a*a,.49),greenTag=tag('b² = 16',.49)
  const question=tag('c² = ?'),center=tag('c²',.81)
  const edgeA=tag('a = '+a,.45),edgeB=tag('b = 4',.45)
  return (step,t)=>{
    const turn=step===0?0:step===1?t:1
    const shift=step===2?t:0
    const zoom=ease(turn*3)
    const scale=5.8/(s+(1-zoom)*Math.max(a,4))
    const cx=half-2*(1-zoom),cy=half-a/2*(1-zoom)
    const place=(o:ReturnType<Kit['solid']>,x:number,y:number,z:number,k=1)=>{
      o.position.set((x-cx)*scale,(y-cy)*scale,z*scale)
      o.scale.setScalar(scale*k)
      o.visible=k>0
    }
    const mark=(o:ReturnType<Kit['label']>,x:number,y:number,n:number,visible:boolean)=>{
      o.visible=visible
      o.position.set((x-cx)*scale,(y-cy)*scale,.32)
      o.scale.copy(o.userData.scale).multiplyScalar(Math.min(1,n*scale*.56))
    }
    place(rim,half,half,-.43,zoom)
    place(pad,half*(1-zoom),half*(1-zoom),-.32,zoom)
    const goldSize=(step===0?ease(t*2):1)*(1-ease(shift*9))
    place(amber,half*(1-goldSize),half*(1-goldSize),-.07,goldSize)
    mark(question,half,half,4,step===0&&t>.48)
    mark(center,half,half,4,step===1&&turn>.32)
    const reveal=step===2?ease(shift*9-8):step===0?ease(t*3-.6):1-ease(turn*4)
    const by=step===2?4:-a,gx=step===2?a:-4
    place(left,a/2*(1-reveal),by+a/2*(1-reveal),-.07,reveal)
    place(right,gx+2*(1-reveal),2*(1-reveal),-.07,reveal)
    mark(blueTag,a/2,by+a*(step===0 ? .33 : .5),a,reveal>.95)
    mark(greenTag,gx+2,step===0?1.35:2,4,reveal>.95)
    mark(edgeA,a/2,-.32*a,a,step===0&&reveal>.95)
    mark(edgeB,-2,2.68,4,step===0&&reveal>.95)
    const positions=placements(a,ease((shift-.1)/.8))
    pieces.forEach((piece,i)=>{
      const u=i===0?1:ease((turn-.25-.11*i)*2.5)
      const angle=(i===3?-1:i)*Math.PI/2*u
      piece.rotation.z=angle
      const [x,y]=positions[i][0]
      const lift=Math.sin(u*Math.PI)
      const radius=half*(1-.3*lift)
      place(piece,u===1?x:half-radius*(Math.cos(angle)-Math.sin(angle)),
        u===1?y:half-radius*(Math.sin(angle)+Math.cos(angle)),.02+lift*(.5+i*.3),u===0?0:.985)
    })
  }
}
