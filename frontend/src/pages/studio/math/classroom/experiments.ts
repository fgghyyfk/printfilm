import type { BufferGeometry, Object3D } from 'three'
import type { scenes } from './animations'

type Three = typeof import('three')
type Demo = typeof scenes[keyof typeof scenes]
export type Motion = (step: number, t: number) => void
export type Kit = {
  add: (obj:Object3D, p:number[], phase:number, note?:string)=>Object3D
  solid: (geometry:BufferGeometry, color:number, p:number[], phase:number, note?:string)=>Object3D
  path: (points:number[][], color?:number, phase?:number, width?:number, note?:string)=>void
  label: (text:string, p:number[], phase?:number, height?:number, color?:string)=>Object3D
}
const aqua=0x60d6ed, jade=0x58dfaa, gold=0xffcc55, red=0xff745f
const milk=0xfff5da, ink=0x1a3e56, denim=0x3779c5, bark=0xbc7440
const pi=Math.PI
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(x:number)=>Math.max(0,Math.min(1,x))

export function tools(T:Three,kit:Kit) {
  const {add,solid,label}=kit
  const group = (x:number,y:number,z:number,s=0,note='') => add(new T.Group(),[x,y,z],s,note)
  const box = (x:number,y:number,z:number,w:number,h:number,d:number,c:number,s=0,note='') =>
    solid(new T.BoxGeometry(w,h,d),c,[x,y,z],s,note)
  const ball = (x:number,y:number,z:number,r:number,c:number,s=0,note='') =>
    solid(new T.SphereGeometry(r,24,18),c,[x,y,z],s,note)
  const drum = (x:number,y:number,z:number,r:number,h:number,c:number,s=0,note='') =>
    solid(new T.CylinderGeometry(r,r,h,36),c,[x,y,z],s,note)
  function rounded(w:number,h:number,r:number,d:number,c:number,x:number,y:number,z:number) {
    const a=w/2, b=h/2
    const shape=new T.Shape()
    shape.moveTo(-a+r,-b).lineTo(a-r,-b).quadraticCurveTo(a,-b,a,-b+r)
      .lineTo(a,b-r).quadraticCurveTo(a,b,a-r,b).lineTo(-a+r,b)
      .quadraticCurveTo(-a,b,-a,b-r).lineTo(-a,-b+r).quadraticCurveTo(-a,-b,-a+r,-b)
    return solid(new T.ExtrudeGeometry(shape,{depth:d,bevelSize:.06,bevelThickness:.06,bevelSegments:4}),c,[x,y,z],0)
  }
  function person(x:number,y:number,z:number,c:number,s:number,note:string) {
    const p=group(x,y,z,s,note)
    p.add(ball(0,.64,0,.39,0xffbb83),drum(0,-.1,0,.32,.78,c),ball(0,.86,-.07,.33,ink))
    for (const k of [-1,1]) p.add(ball(k*.14,.65,.36,.04,ink),drum(k*.18,-.77,0,.115,.65,ink),box(k*.18,-1.1,.09,.28,.14,.45,milk))
    return p
  }
  function book(x:number,y:number,z:number,c:number,s:number,note:string) {
    const obj=group(x,y,z,s,note)
    obj.add(box(0,0,0,1.42,.23,1,milk),box(-.73,0,0,.1,.3,1,c))
    for(const k of [-1,1]) obj.add(box(0,k*.14,0,1.55,.06,1.08,c))
    return obj
  }
  function building(x:number,z:number,c:number,s:number,name:string) {
    const house=group(x,0,z,s,name)
    house.add(box(0,0,0,2.1,1.7,1.65,milk),box(0,-.39,.84,.48,.95,.12,bark))
    const roof=solid(new T.ConeGeometry(1.84,1,4),c,[0,1.34,0],0)
    roof.rotation.y=pi/4
    house.add(roof)
    for(const k of [-1,1]) house.add(box(k*.65,.14,.85,.44,.6,.12,denim))
    label(name,[x,2.33,z],s,.51)
    return house
  }
  return {T,...kit,group,box,ball,drum,rounded,person,book,building}
}

export function buildExperiment(T: Three, kind: Demo, kit:Kit, setting?:number): Motion | undefined {
  const {solid,path,label,group,box,ball,drum,rounded,person,book,building}=tools(T,kit)
  switch(kind) {
    case 'branch':
    case 'pack': {
      const bag=group(1,-.27,0,0,'书包')
      bag.add(rounded(3.5,4.25,.98,1.65,denim,0,0,-.85),
        rounded(2.93,1.63,.4,.54,aqua,0,-.98,.79),rounded(2.62,.1,.04,.1,ink,0,-.53,1.35),
        rounded(.23,.38,.08,.1,gold,.94,-.68,1.44),rounded(1.12,.68,.18,.1,gold,0,.86,.9))
      bag.add(solid(new T.TorusGeometry(.51,.12,10,32),aqua,[0,2.08,0],0))
      for(const k of [-1,1]) bag.add(rounded(.54,3,.24,.28,ink,1.57*k,.15,-1.08))
      bag.rotation.y=.26
      bag.add(drum(-1.86,-1.22,0,.59,1.55,aqua),drum(-1.86,-.49,0,.62,.17,ink))
      if(kind==='pack') {
        const books=[0,1,2].map(i=>book(-3.2,i*.41-1,0,[gold,jade,red][i],0,'课本'))
        const pencil=drum(-4.28,0,0,.12,2.3,gold)
        return (s,t)=>{
          books.forEach((obj,i)=>{
            const u=s===0?0:s===1?clamp(t*2-i*.4):1
            obj.position.set(mix(-3.2,.8,u),i*.41-1+3.12*Math.sin(pi*u),-1.3*u)
            obj.rotation.z=u*pi/2
          })
          pencil.position.x=mix(-4.28,-.78,s===2?t:0)
          pencil.position.y=s===2?1.7*Math.sin(pi*t):0
        }
      }
      const umbrella=group(-3,0,0,0,'雨伞')
      const hook=solid(new T.TorusGeometry(.3,.094,12,32,pi),gold,[.3,1.3,0],0)
      umbrella.add(hook,drum(.6,1.17,0,.092,.27,gold),drum(0,.06,0,.082,2.5,ink),
        solid(new T.CylinderGeometry(.43,.12,2.27,12),red,[0,-.04,0],0),
        drum(0,.08,0,.33,.17,gold),drum(0,-1.31,0,.072,.38,milk))
      for(let i=0;i<6;i++) {
        const a=i*pi/3
        const rib=solid(new T.CylinderGeometry(.032,.016,2.24,8),0xffb563,[.28*Math.cos(a),-.04,.28*Math.sin(a)],0)
        rib.rotation.set(.132*Math.sin(a),0,-.132*Math.cos(a))
        umbrella.add(rib)
      }
      const arrow=group(-2.6,-2.12,0,2,'放入侧袋')
      arrow.add(box(-.19,0,0,1.42,.1,.1,gold))
      const head=solid(new T.ConeGeometry(.24,.53,12),gold,[.72,0,0],0)
      head.rotation.z=-pi/2
      arrow.add(head)
      return (s,t)=>{
        const u=s===0?0:s===1?1:clamp(t*1.24-.12)
        umbrella.position.set(mix(-3.28,-.79,u),.38+.98*Math.sin(u*pi),.48)
        umbrella.rotation.z=.24*(1-u)
        arrow.visible=s===2
        arrow.position.x=-2.9+.3*u
      }
    }
    case 'leaf': {
      const leaf=new T.Shape()
      leaf.moveTo(0,-2).bezierCurveTo(-3.5,-.85,-1.93,1.51,0,2.9)
      leaf.bezierCurveTo(1.93,1.51,3.5,-.85,0,-2)
      path([[0,-2],[0,-2.4],[-.4,-3.05]],gold,0,.115,'叶柄')
      solid(new T.ExtrudeGeometry(leaf,{depth:.12,bevelThickness:.035,bevelSize:.035}),0x46b66c,[0,0,-.2],1,'叶片')
      path([[0,-2],[0,2.78]],0xf6e67b,2,.048,'主脉')
      for(let i=0;i<6;i++) for(const k of [-1,1]) {
        const y=-1.7+i*.64, x=k*[1.43,1.86,1.8,1.54,1.14,.68][i]
        path([[0,y],[x*.64,y+.45],[x,y+.83]],0xc6ee7b,2,.029,'侧脉')
      }
      return ()=>{}
    }
    case 'tones': {
      const curves=[()=>1.3,(t:number)=>2.5*t-1,(t:number)=>4.8*(t-.4)**2-1.2,(t:number)=>1.5-3*t]
      const beads=curves.map((fn,i)=>{
        const x=-4.5+i*2.42,s=Math.min(i,2),c=[aqua,jade,gold,red][i]
        path(Array.from({length:36},(_,j)=>[x+j/18,fn(j/35)]),c,s,.073)
        label(['mā','má','mǎ','mà'][i],[x+1,-2.12],s,.75)
        return ball(x,fn(0),.12,.17,milk,s,['妈','麻','马','骂'][i])
      })
      return (s,t)=>beads.forEach((b,i)=>{
        const u=i<s?1:s===2?clamp(t*2-i+2):t
        b.position.set(-4.5+i*2.42+u*1.95,curves[i](u),.12)
      })
    }
    case 'lineup':
    case 'greet':
    case 'height': {
      const row=kind==='lineup'
      const people=Array.from({length:row?6:2},(_,i)=>person(0,0,0,[red,aqua,gold][i%3],0,'同学 '+(i+1)))
      if(kind==='height') {
        path([[-3,-1.16],[3,-1.16]],milk)
        for(const i of [0,1])path([[(i?1:-1)*3.36,i?1.18:2.23],[(i?1:-1)*.66,i?1.18:2.23]],gold,1,.045,'比较头顶高度')
      }
      if(kind==='greet'){
        label('你好！',[-1.45,1.65],0)
        const message=ball(-.7,.65,.37,.18,gold,1,'说话与倾听')
        label('请说',[1.45,1.65],2)
        return (s,t)=>{
          people.forEach((p,i)=>{
            p.position.x=(i?1:-1)*(2.7-1.25*(s===0?t:1))
            p.rotation.y=i?-.84:.84
            p.rotation.x=s===i+1?.24*Math.sin(t*pi*2):0
          })
          message.position.x=s===1?mix(-.7,.7,t):mix(.7,-.7,t)
        }
      }
      return (s,t)=>people.forEach((p,i)=>{
        if(row){
          const u=s===1?t:s===2?1:0,d=s===2?t*.33:0
          p.position.set((i-2.5)*(1.58+d)*(1-u),0,(i-2.5)*(1.42+d)*u)
          p.rotation.y=u*pi/2
        } else if(kind==='height'){
          const h=i===0?1.58:1.08
          p.scale.setScalar(h)
          p.position.set((i?1:-1)*(2.4-(s===2?t:0)),1.16*(h-1),0)
        }
      })
    }
    case 'beat': {
      const base=solid(new T.CylinderGeometry(.52,1.45,3.6,4),bark,[0,-.4,0],0,'节拍器')
      base.rotation.y=pi/4
      const arm=group(0,-1.27,1.05,0,'摆杆')
      arm.add(box(0,1.68,0,.093,3.6,.1,milk),box(0,2.4,.03,.47,.53,.25,gold))
      const taps=[-1,1].map(k=>drum(k*3.22,-1.78,0,.91,.45,k<0?red:aqua,1,'拍点'))
      for(const sign of [-1,1])box(sign*2.94,-2.35,0,.49,.13,.79,milk,2,'踏步')
      return (_,t)=>{
        arm.rotation.z=.66*Math.cos(4*pi*t)
        taps.forEach((o,i)=>{o.position.y=-1.78+.36*Math.max(0,Math.cos(4*pi*t+i*pi))**8})
      }
    }
    case 'campus': {
      building(-3.3,.4,red,0,'教室')
      building(.1,-1,denim,1,'教学楼')
      building(3.35,0,gold,2,'图书角')
      path([[-3.3,-.94,1.6],[.1,-.94,1.6],[.1,-.94,2.7],[3.35,-.94,2.7],[3.35,-.94,1]],jade,1,.09)
      const kid=ball(-3.3,-.67,1.6,.28,gold,0,'当前位置')
      return (s,t)=>kid.position.set(s===0?-3.3:s===1?mix(-3.3,.1,t):mix(.1,3.35,clamp(t*1.7-.34)),-.67,
        s<2?1.6:1.6+1.1*clamp(t*5)-1.7*clamp(t*5-4))
    }
    case 'book': {
      box(0,.4,0,5,.33,2,bark,0,'桌面')
      for(const x of [-2,2]) for(const z of [-.74,.74]) box(x,-1.18,z,.32,3,.32,bark)
      const drawer=box(0,-.23,0,3.5,.27,1.71,gold,1,'抽屉')
      const obj=book(0,.8,0,red,0,'book')
      return (s,t)=>{
        drawer.position.z=s===1?1.6*t:0
        obj.position.y=s===0?.8:mix(s===1?.8:.04,s===1?.04:-2.5,t)
        obj.position.z=s===0?0:s===1?t*1.72:1.72*(1-t)
      }
    }
    case 'clock': {
      const dial=drum(0,0,0,2.58,.38,milk,0,'钟面')
      dial.rotation.x=pi/2
      for(let i=1;i<=12;i++) label(String(i),[2.15*Math.sin(i*pi/6),2.15*Math.cos(i*pi/6),.24],0,.45,'#142d39')
      box(0,.92,.3,.12,1.84,.1,denim,1,'分针')
      const hour=group(0,0,.42,2,'时针')
      hour.add(box(0,.61,0,.22,1.22,.1,red))
      return (_,t)=>{hour.rotation.z=-pi*t}
    }
    case 'bend': {
      const paper=Array.from({length:18},(_,i)=>box(-4.5+i*.23,0,0,.24,.07,2,milk,0,'纸'))
      box(2.48,0,0,3.5,.46,2,bark,1,'木板')
      const load=ball(2.48,1.6,0,.55,gold,2,'木板承托物品')
      return (s,t)=>{
        const u=s===0?t:1
        paper.forEach((o,i)=>{o.position.y=1.7*(i/17)**2*u; o.rotation.z=Math.atan(i*.05*u)})
        load.position.y=mix(1.6,.78,t)
      }
    }
    case 'compass':
    case 'shadow': {
      drum(0,-.66,0,3.35,.14,jade,0,'地面')
      const sun=ball(-3.85,2.42,-1,.58,gold,0,'光源')
      if(kind==='compass') {
        const p=person(0,.58,0,denim,0,'面向东方')
        p.rotation.y=pi/2
        label('东',[3.88,-.53,0])
        label('西',[-3.88,-.53,0],1)
        label('北',[0,-.42,-4],2)
        path([[0,-.48,0],[0,-.48,-3.3]],milk,2)
        return ()=>{sun.position.x=3.9}
      }
      drum(0,.04,0,.14,1.26,red,1,'遮光杆')
      const shade=box(0,-.56,0,1,.04,.3,ink,2,'影子')
      return (s,t)=>{
        const x=s<2?-3.85:mix(-3.85,3.85,t)
        sun.position.x=x
        const length=-1.26*x/(2.42-.67)
        shade.scale.x=Math.abs(length)
        shade.position.x=length/2
      }
    }
    case 'string':
    case 'wave':
    case 'spring': {
      const spring=kind==='spring'
      const wave=kind==='wave'
      const count=79
      const dots=Array.from({length:count},(_,i)=>ball(i/9-4.35,0,0,.091,i===39?gold:aqua,0,'振动位置'))
      if(spring) {
        box(-4.5,0,0,.34,3,1,ink)
        path([[-.1,-1.4],[-.1,1.4]],milk,0,.024,'平衡位置')
      }
      if(wave){
        const span=(setting??4)*8.67/8
        path([[-span/2,1.63],[-span/2,1.98],[span/2,1.98],[span/2,1.63]],milk,1,.046,'一个波长')
        label('λ',[0,2.39],1)
      }else if(!spring){
        for(const d of [-1,1])path([[-.27,d*1.18], [0,d*1.59],[.27,d*1.18]],gold,1,.058,'琴弦振动方向')
      }
      const mass=spring?ball(0,0,0,.52,gold,0,'振子'):null
      return (s,t)=>{
        const cycles=s===0?.25:s===1?1.25:3
        const u=t*cycles
        const x=s===0?0:(setting ?? 4)*.62*Math.sin(2*pi*u)
        if(mass) mass.position.x=x
        dots.forEach((o,i)=>{
          const f=i/(count-1)
          if(spring) o.position.set(mix(-4.5,x,f),.36*Math.sin(f*20*pi),.36*Math.cos(f*20*pi))
          else o.position.y=wave ? 1.25*Math.sin(16*pi*f/(setting ?? 4)-2*pi*u)
            : Math.sin(pi*f)*Math.sin(2*pi*u)*1.4*(s===2?1-t:1)
        })
      }
    }
    case 'water':
    case 'glass': {
      if(kind==='glass') {
        box(0,-1.79,0,8,.16,3,aqua,0,'水面')
        path([[-1.48,-1.5],[-1.48,1.58],[1.48,1.58],[1.48,-1.5]],milk,0,.093,'倒扣的杯子')
        const water=drum(0,-2.28,0,1.23,1,denim,1,'水')
        const bubbles=Array.from({length:7},(_,i)=>ball((i%3-1)*.68,.7-.36*i,0,.22,aqua,1,'被困住的空气'))
        return (s,t)=>{
          const u=s===2?t:0
          water.scale.y=.6+u*1.8
          water.position.y=-1.95+.9*u
          bubbles.forEach((o,i)=>{
            const a=clamp(u*2-i/6)
            o.position.set(mix((i%3-1)*.68,2.15,a),mix(.7-.36*i,-1.6,a)+3.5*clamp(a*3-2),0)
          })
        }
      }
      const drops=Array.from({length:36},(_,i)=>ball(i%6-2.5,Math.floor(i/6)-2.5,0,.31,aqua,0,'水分子示意'))
      return (s,t)=>drops.forEach((o,i)=>{
        const a=s===0?0:s===1?t:1,b=s===2?t:0
        o.position.set((i%6-2.5)*(.73+.6*b)+a*.27*Math.sin(i+t*4),mix(Math.floor(i/6)*.73-1.8,
          -2+.31*Math.floor(i/6)+.11*Math.cos(3*i+t*8),a)+b*(.55+i%8*.53),a*Math.sin(i*1.46))
      })
    }
    case 'forecast':
    case 'rain':
    case 'weather': {
      const rain=kind==='rain'
      const sun=ball(-3,1.48,-1,.82,gold,0,'太阳')
      if(rain) box(0,-2,0,8,.38,3,denim,0,'水面')
      const clouds=[-1,0,1].map(i=>ball(i,1.57,0,i===0?.92:.71,milk,1,'云'))
      const drops=Array.from({length:15},(_,i)=>ball(i%5-2,-1,0,.087,aqua,rain?0:2,'水滴'))
      if(!rain) for(let i=0;i<5;i++) ball(i*1.5-3,-2,0,.36,i<3?gold:denim,2,i<3?'晴天':'雨天')
      return (s,t)=>{
        sun.position.x=-3+t*.4
        clouds.forEach((o,i)=>{o.position.x=i-1+.24*t})
        drops.forEach((o,i)=>{
          const u=(t*2+i*.37)%1
          o.position.y=s===0?-1.7+u*2.7:s===1?1.5:1-u*2.6
        })
      }
    }
    case 'chain': {
      for(let i=0;i<7;i++) box(-3.6+i*.18,-.64,0,.12,1.2,.16,jade).rotation.z=(i-3)*.2
      const rabbit=group(0,0,0,1,'兔')
      rabbit.add(ball(0,-.38,0,.72,milk),ball(.5,.32,0,.42,milk),ball(.74,.43,.32,.065,ink))
      for(const x of [.22,.62]) rabbit.add(drum(x,.92,0,.135,.87,milk))
      const eagle=group(3,1,0,2,'鹰')
      eagle.add(ball(0,0,0,.4,bark),ball(-.28,.29,0,.26,milk))
      for(const k of [-1,1]) eagle.add(box(.71*k,.24,0,1.42,.2,.6,bark))
      const energy=ball(-3.1,0,.9,.16,gold,0,'能量流向')
      return (s,t)=>{energy.position.set(-3.1+3.1*(s===0?0:s-1+t),s===2?t:0,.9)}
    }
    case 'moon': {
      // 同一受光半球绕竖轴旋转，依次展示新月、上弦和满月的可见亮面。
      const moon=group(0,0,0,0,'月球')
      moon.add(solid(new T.SphereGeometry(2.5,56,32,0,pi),milk,[0,0,0],0),
        solid(new T.SphereGeometry(2.5,56,32,pi,pi),ink,[0,0,0],0))
      return (s,t)=>{moon.rotation.y=pi-(s===0?0:s-1+t)*pi/2}
    }
    case 'lever':
    case 'balance': {
      solid(new T.ConeGeometry(.83,1.62,12),aqua,[0,-1.04,0],0,'支点')
      const beam=group(0,0,0,0,'杠杆')
      beam.add(box(0,0,0,8,.32,.8,milk))
      if(kind==='lever') {
        label('2 N × 2',[-2.16,2.22],1)
        label('1 N × '+(setting ?? 4),[2.16,2.22],2)
      }
      const weight=ball(-1.6,.77,0,.61,red,1,'左侧重物')
      const load=ball(1.6,.65,0,.49,gold,1,'右侧重物')
      return (s,t)=>{
        const u=s===2?t:0
        const angle=s===0?0:kind==='balance'?-.35*u:.09*(4-mix(2,setting ?? 4,u))
        beam.rotation.z=angle
        const x=kind==='balance'?1.6+2.2*u:mix(1.6,.8*(setting ?? 4),u)
        load.position.set(x*Math.cos(angle)-.65*Math.sin(angle),x*Math.sin(angle)+.65*Math.cos(angle),0)
        weight.position.set(-1.6*Math.cos(angle)-.77*Math.sin(angle),-1.6*Math.sin(angle)+.77*Math.cos(angle),0)
      }
    }
    case 'pressure': {
      box(0,-1.57,0,7,.5,3.4,jade,0,'受力面')
      const brick=box(0,.44,0,3.5,1.4,1.8,red,0,'同一块砖')
      const arrows=Array.from({length:5},(_,i)=>solid(new T.ConeGeometry(.12,.38,12),gold,[i-2,-1.84,1.8],2,'单位面积压力'))
      return (s,t)=>{
        const a=s===0?0:s===1?pi*t/2:pi/2
        brick.rotation.z=a
        brick.position.y=-1.32+1.75*Math.cos(a)+.7*Math.sin(a)
        arrows.forEach((o,i)=>{o.position.x=(i-2)*.67;o.rotation.z=pi})
      }
    }
    case 'circuit':
    case 'power':
    case 'light':
    case 'heat': {
      const wire=[[-3,-1.45],[3,-1.45],[3,1.45],[-3,1.45],[-3,-1.45]]
      path(wire,milk,0,.055,'导线')
      drum(-3,0,0,.42,1.8,denim,0,'电源')
      drum(-3,1,0,.23,.22,gold)
      const lamp=ball(3,.25,0,.68,gold,0,'用电器')
      drum(3,-.48,0,.35,.54,ink)
      const dots=Array.from({length:9},(_,i)=>ball(i*.61-2.44,1.45,0,.11,aqua,1,'电流'))
      const sensor=kind==='heat'||kind==='light'
      if(sensor) {
        ball(-.9,0,0,.53,red,0,'传感器')
        box(.8,0,0,1.22,.78,.55,ink,1,'控制器')
        path([[-.9,0],[.8,0],[3,0]],aqua,1)
        label(kind==='heat'?'目标 22℃':'照度低于阈值',[0,2.22],2)
      } else {
        box(0,-1.45,0,1.48,.45,.5,bark,2,'电阻')
        label(kind==='circuit'?(setting ?? 6)+' V ÷ 3 Ω ≈ '+Number(((setting ?? 6)/3).toFixed(2))+' A':'3600 J ÷ 60 s = 60 W',[0,0],2)
      }
      return (s,t)=>{
        lamp.scale.setScalar(s===2?1+.24*Math.sin(t*pi):.68)
        dots.forEach((o,i)=>{o.position.x=-3+6*((i/9+t*(kind==='circuit'?(setting ?? 6)/6:s===1?.5:1))%1)})
      }
    }
    case 'throw':
    case 'accelerate':
    case 'work':
    case 'collision':
    case 'train': {
      const flight=kind==='throw', collision=kind==='collision'
      path([[-4.6,-1.64],[4.6,-1.64]],milk)
      const reach=setting ?? 6
      if(flight){
        path([[-4,2],[reach-4,2]],aqua,0)
        path([[reach-4,2],[reach-4,-1]],jade,1)
        path(Array.from({length:51},(_,i)=>[-4+reach*i/50,2-3*(i/50)**2]),gold,2)
      }
      const car=group(-3.4,-.97,0,0,flight?'小球':'运动物体')
      if(flight) car.add(ball(0,0,0,.24,red))
      else{
        car.add(box(0,0,0,1.5,.77,.94,denim))
        if(kind==='train') car.add(box(-.36,.75,0,.72,.88,.85,red),drum(.51,.77,0,.16,.95,ink))
        for(const x of [-.44,.44]) car.add(ball(x,-.39,.46,.25,ink))
      }
      const second=collision?box(.75,-1.15,0,1.5,1,1,gold,0,'同质量小车'):null
      if(collision) label('p₁ + p₂ = p₁′ + p₂′',[0,1.52],2)
      if(kind==='accelerate') label('v = 2t',[0,1.5],1)
      if(kind==='work') path([[-2,1],[2,1],[1.6,1.3]],gold,1)
      return (s,t)=>{
        if(flight) car.position.set(s===1?reach-4:-4+reach*t,2-3*(s===0?0:t*t),.22)
        else if(second) {
          car.position.x=mix(-3.4,-.75,s===0?t:1)
          second.position.x=mix(.75,3.9,s===0?0:s===1?t:1)
        } else car.position.x=mix(-3.4,3.4,((s+t)/3)**2)
      }
    }
    case 'sort':
    case 'source': {
      const sort=kind==='sort'
      const cards=[aqua,gold,red].map((c,i)=>{
        const p=group((i-1)*3,1.18,0,0,sort?['照片','文档','照片'][i]:['发布者','发布日期','原始证据'][i])
        p.add(box(0,0,0,1.63,2,.1,milk),box(0,.58,.1,1.25,.33,.06,sort&&i===2?aqua:c))
        for(let j=0;j<3;j++) p.add(box(0,.1-j*.28,.1,1.23,.08,.05,ink))
        return p
      })
      if(sort) {
        for(const k of [-1,1]) {
          box(k*2,-1.35,.52,2.44,1.44,.2,k===-1?aqua:gold,1,'文件夹')
          label(k===-1?'照片':'文档',[k*2,-1.35,.75],2,.51,'#153742')
        }
        return (s,t)=>cards.forEach((p,i)=>{
          const u=s===0?0:s===1?clamp(2*t-.45*i):1
          p.position.set(mix((i-1)*3,[-2.22,2,-1.77][i],u),mix(1.18,-.92,u),i*.06)
        })
      }
      const lens=group(-3,1,.23,0,'核实资料')
      lens.add(solid(new T.TorusGeometry(.77,.1,10,48),gold,[0,0,0],0))
      const handle=box(.84,-.84,0,.19,1,.13,bark)
      handle.rotation.z=pi/4
      lens.add(handle)
      ;['作者','日期','来源'].forEach((w,i)=>label(w,[(i-1)*3,-1.54],i))
      return (s,t)=>{lens.position.x=-3+3*(s===0?0:s-1+t)}
    }
    case 'bits':
    case 'binary':
    case 'loop': {
      const loop=kind==='loop', binary=kind==='binary'
      const bits=loop?Array<number>(setting ?? 10).fill(1):binary?[1,0,1]:[0,1,0,0,1,1]
      const stride=8.5/bits.length
      const cells=bits.map((bit,i)=>{
        const x=(i-(bits.length-1)/2)*stride
        box(x,0,0,stride*.92,1.48,.2,milk,0,'第 '+(i+1)+' 格')
        if(!loop) label(binary?['4','2','1'][i]:String(bit),[x,-1.26],binary?i:1)
        return box(x,0,.23,stride*.85,1.31,.24,loop?jade:bit?ink:milk,0,String(bit))
      })
      if(loop) label('完成 '+bits.length+' 格',[0,2.18],2)
      if(kind==='bits')for(const i of [1,4,5])box(cells[i].position.x,-2.06,0,stride*.66,.51,.35,ink,2,'还原的黑格')
      if(binary) label('1 × 4 + 0 × 2 + 1 × 1 = 5',[0,1.92],2)
      const cursor=solid(new T.ConeGeometry(.2,.42,8),gold,[-4,1.15,0],0,'当前位置')
      cursor.rotation.z=pi
      return (s,t)=>{
        const n=binary?s:Math.floor((s===0?0:s===1?t:1)*(bits.length-1))
        cursor.position.x=cells[n].position.x
        cells.forEach((o,i)=>{o.visible=i<=n || kind==='bits'&&s===0})
      }
    }
    case 'chart':
    case 'poll': {
      const poll=kind==='poll'
      const values=[3,5,2]
      const bars=values.map((v,i)=>{
        const x=(i-1)*2.36
        label(poll?['跑步','跳绳','游泳'][i]:['周一','周二','周三'][i],[x,-2.32],0,.51)
        for(let j=0;j<v;j++) ball(x,-1.41+j*.78,0,.22,[red,aqua,gold][i],poll?1:0,'第 '+(j+1)+' 次')
        if(!poll) label(String(v),[x,2.38],1)
        return box(x,-1,.43,1.36,v*.78,.51,[red,aqua,gold][i],2,v+(poll?' 人':' 次'))
      })
      return (_,t)=>bars.forEach((bar,i)=>{
        bar.scale.y=Math.max(t,.01)
        bar.position.y=-1.8+values[i]*.39*t
      })
    }
    case 'perimeter': {
      box(0,0,-.36,6,3,.25,denim,0,'长方形')
      label('6',[0,2])
      label('3',[-3.62,0])
      path([[-3,-1.5],[-3,1.5],[3,1.5]],gold,1,.075,'一长一宽')
      path([[3,1.5],[3,-1.5],[-3,-1.5]],jade,2,.075,'另一组长和宽')
      label('(6 + 3) × 2 = 18',[0,0,.25],2)
      return ()=>{}
    }
    case 'flow':
    case 'packets': {
      const packets=kind==='packets'
      for(const k of [-1,1]){
        if(packets) {
          box(k*3.42,0,0,2,1.58,.28,ink,0,'终端')
          box(k*3.42,0,.21,1.77,1.3,.11,denim)
          box(k*3.42,-.94,0,1.27,.18,.69,milk)
        } else if(k===-1) {
          const start=ball(-3.42,0,0,.79,jade,0,'起点')
          start.userData.scale.x=1.45
        } else {
          const d=box(3.42,0,0,1.52,1.52,.24,gold,2,'判断')
          d.rotation.z=pi/4
        }
      }
      path([[-2.43,0],[2.4,0]],milk,1)
      box(0,0,.1,1.83,1.26,.5,aqua,1,packets?'路由设备':'处理')
      if(!packets) return ()=>{}
      path([[2.92,-.62,.61],[2.92,.62,.61],[3.87,.62,.61],[3.87,-.62,.61],[2.92,-.62,.61]],jade,2,.04,'完整消息')
      const parts=[red,gold,jade].map((c,i)=>ball(-3.4,i*.42-.4,.61,.16,c,0,'数据包 '+(i+1)))
      return (s,t)=>parts.forEach((o,i)=>{
        o.position.x=-3.4+6.8*(s===0?0:s===1?clamp(t*1.6-i*.3):1)
      })
    }
    case 'cell': {
      box(0,0,-1,6,4,.42,jade,0,'细胞壁')
      box(0,0,-.62,5.65,3.66,.32,gold,1,'细胞膜')
      box(0,0,-.33,5.42,3.46,.24,0x62b683,1,'细胞质')
      ball(1,0,.34,.82,denim,2,'细胞核')
      for(let i=0;i<5;i++) ball(-2+i*.35,i%2?1:-1,.1,.24,0x176a52,1,'叶绿体')
      return ()=>{}
    }
    case 'membrane': {
      for(const k of [-1,1]) for(let i=-6;i<=6;i++){
        const x=i*.68
        ball(x,k*1.41,0,.28,aqua,k===1?0:1,'亲水头部')
        for(const d of [-1,1]) drum(x+d*.1,k*.69,0,.055,1.12,gold,k===1?0:1,'疏水尾部')
      }
      for(const k of [-1,1]) drum(k*.48,0,.48,.38,3.56,jade,2,'膜蛋白')
      const ion=ball(0,2.2,.48,.16,milk,2,'通过通道的离子')
      return (_,t)=>{ion.position.y=2.18-4.36*t}
    }
    case 'heart': {
      const route=[[-.46,-.58],[-2.8,.1],[-2.8,1.94],[2.8,1.94],[2.8,.1],[.46,.55],[.46,-.58],[.46,-2.2]]
      for(const k of [-1,1]){
        ball(k*.46,.55,0,.54,k<0?denim:red,0,k<0?'右心房':'左心房')
        ball(k*.46,-.58,0,.66,k<0?denim:red,0,k<0?'右心室':'左心室')
        ball(k*2.8,1.47,0,.87,0xff9b91,1,'肺')
      }
      path(route.slice(0,3),aqua,0,.11)
      path(route.slice(2,6),red,1,.11)
      path(route.slice(5),red,2,.11)
      const drop=ball(0,0,1,.21,milk,0,'血流方向')
      return (s,t)=>{
        const v=[0,2,5][s]+[2,3,2][s]*t,i=Math.min(Math.floor(v),6)
        drop.position.set(mix(route[i][0],route[i+1][0],v-i),mix(route[i][1],route[i+1][1],v-i),1)
      }
    }
    case 'china': {
      const nodes=Array.from({length:6},(_,i)=>{
        const a=i*pi/3
        const county=group(Math.cos(a)*3.27,Math.sin(a)*2.22,0,0,'地方行政单位示意')
        county.add(box(0,0,0,.88,.68,.72,milk),solid(new T.ConeGeometry(.83,.61,4),red,[0,.61,0],0))
        path([[0,0],[county.position.x,county.position.y]],jade,2)
        return county
      })
      const center=group(0,0,0,0,'中央')
      center.add(box(0,0,.3,1.84,1.06,1,bark),solid(new T.ConeGeometry(1.5,.86,4),gold,[0,.84,.3],0))
      label('长安',[0,-1.03,.82],1)
      for(const o of nodes){
        const {x,y}=o.position
        for(const d of [-1,1])ball(x+d*.37,y-.67,.21,.16,gold,2,'分封示意')
      }
      return (s,t)=>nodes.forEach((o,i)=>{
        o.position.z=s===0?(1-t)*Math.sin(i)*2:0
        if(s===2)o.scale.setScalar(1-.3*t)
      })
    }
    case 'market': {
      building(-3,0,denim,0,'工坊')
      person(3,0,0,red,1,'消费者')
      const product=box(-2,-1.27,1,.79,.79,.79,gold,0,'产品')
      const reply=ball(2,1.77,0,.26,jade,2,'需求反馈')
      return (s,t)=>{
        product.position.x=s===0?-2:s===1?-2+4.6*t:2.6
        reply.position.x=2-4*t
      }
    }
    case 'radical': {
      label('青',[.7,0],0,3.1)
      const drops=[0,1,2].map(i=>ball(-1.36+i*.12,1-i,.22,.19,aqua,1,'三点水'))
      const sun=ball(-3,1.73,0,.76,gold,2,'太阳')
      const day=label('日',[-1.48,0],2,2.09)
      return (s,t)=>{
        drops.forEach((o,i)=>{
          o.visible=s===1
          o.position.x=mix(-3.6,-1.36+.15*i,t)
        })
        day.position.x=mix(-3,-1.26,t)
        sun.position.y=1.3+t*.85
      }
    }
    case 'desk':
    case 'tidy':
    case 'loan':
    case 'shelf': {
      const shelf=kind==='shelf'||kind==='loan'
      box(0,-1.4,0,8,.25,2.7,bark)
      if(shelf) {
        for(const x of [-3.9,0,3.9]) box(x,.18,-.32,.18,3.1,1.78,bark)
        box(0,1.66,-.32,8,.18,1.78,bark)
      }
      const books=Array.from({length:shelf?7:3},(_,i)=>book((i-3)*.45,1,0,i%2?red:jade,0,'书本 '+(i+1)))
      if(shelf) {
        label(kind==='loan'?'借出登记':'故事书',[-2,2.17],1,.51)
        label(kind==='loan'?'按期归还':'科普书',[2,2.17],2,.51)
      }
      const wipe=box(-3,-1.1,1.12,1.18,.28,.74,aqua,1,'擦桌布')
      return (s,t)=>{
        wipe.visible=!shelf && s===1
        wipe.position.x=-3+6*t
        books.forEach((o,i)=>{
          const u=s===0?0:s===1?t:1
          const x=i%2?-2.75+.32*i:.8+.32*i
          o.position.x=mix(i-(shelf?3:1),shelf?x:2.42,u)
          o.position.y=mix(-.96+i*.28,shelf?-.5:-1.11+.32*i,u)
          o.position.z=mix(1.49,-.25,u)
          o.rotation.z=shelf?u*pi/2:0
          if(kind==='loan' && i===0) o.position.z=s===2?mix(2,-.3,t):2
        })
      }
    }
    case 'pitch':
    case 'volume':
    case 'length': {
      const keys=Array.from({length:8},(_,i)=>{
        const size=kind==='pitch'?3.91-i*.32:kind==='length'&&i%3===2?3.65:2.2
        const key=box(i*1.03-3.6,0,0,.85,size,.48,[aqua,jade,gold,red][i%4],0,'琴键 '+(i+1))
        key.userData.tone=i
        return key
      })
      keys.forEach((o,i)=>{
        const note=kind==='pitch'?['do','re','mi','fa','sol','la','si','do'][i]:kind==='length'?(i%3===2?'长':'短'):String(i+1)
        label(note,[o.position.x,-2.44],2,.45)
      })
      const mallet=ball(-3.6,0,.7,.35,milk,0,'琴槌')
      return (s,t)=>{
        const i=s===0?0:s===1?7:Math.min(7,Math.floor(t*8))
        keys.forEach((o,j)=>{o.position.z=i===j?-.12:0})
        mallet.position.x=keys[i].position.x
        mallet.position.y=(kind==='volume'?(.4+.26*i):1)*Math.abs(Math.sin(pi*t*8))
      }
    }
    case 'walk':
    case 'turn': {
      const kid=person(0,0,0,aqua,0,'小朋友')
      if(kind==='walk') box(3,1.61,0,.52,.52,.16,red,2,'停止信号')
      if(kind==='walk') for(let i=0;i<7;i++) box(i-3,-1.31,0,.78,.12,.75,i%2?gold:jade,0,'落脚点')
      else for(const k of [-1,1]) path([[0,-1.23],[k*3,-1.23],[k*2.63,-1]],gold,1)
      return (s,t)=>{
        if(kind==='walk') {
          kid.position.x=s===0?-3:s===1?-3+6*t:3
          kid.position.y=s===1?.25*Math.abs(Math.sin(6*pi*t)):0
          kid.rotation.y=1.28
        } else kid.rotation.y=s===0?0:s===1?t*pi/2:(1-2*t)*pi/2
      }
    }
    case 'measure': {
      const leaf=ball(-2.88,.78,.32,.9,jade,0,'一片叶子')
      leaf.userData.scale.set(.54,1.23,.16)
      leaf.rotation.z=-.66
      path(Array.from({length:55},(_,i)=>[i/6-4.5,.49*Math.sin(i/7)-1,-.4]),aqua,1,.58,'一条河')
      const bridge=box(1.68,-.35,0,.99,.27,3.76,bark,2,'一座桥')
      bridge.rotation.x=.88
      return (_,t)=>{leaf.rotation.z=-.66+.23*Math.sin(t*pi)}
    }
    case 'lines': {
      path([[-4,1.62],[4,1.62]],milk,0,.071,'直线')
      path(Array.from({length:80},(_,i)=>[i/10-4,.58*Math.sin(i/6)]),gold,1,.08,'曲线')
      path([[-4,-2],[-2,-1.15],[0,-2],[2,-1.15],[4,-2]],jade,2,.07,'折线')
      return ()=>{}
    }
    case 'fold': {
      box(0,.7,0,2.85,1.66,.12,denim,0,'上半部分')
      const bottom=group(0,-.12,.12,0,'下摆')
      bottom.add(box(0,-.88,0,2.85,1.76,.13,denim))
      const sleeves=[-1,1].map(k=>{
        const arm=group(1.42*k,.88,.13,0,'衣袖')
        arm.add(box(.7*k,0,0,1.4,1.18,.12,aqua))
        return arm
      })
      return (s,t)=>{
        sleeves.forEach((o,i)=>{o.rotation.y=(i===0?1:-1)*pi*(s===0?0:s===1?t:1)})
        bottom.rotation.x=s===2?-pi*t:0
        bottom.position.z=s===2?.35:.12
      }
    }
    case 'bird': {
      const bird=group(0,.46,0,0,'小鸟')
      bird.add(ball(0,0,0,.79,aqua),ball(.49,.81,0,.55,gold),ball(.72,.9,.46,.071,ink))
      const beak=solid(new T.ConeGeometry(.19,.53,8),red,[1.16,.75,0],0)
      beak.rotation.z=-pi/2
      bird.add(beak)
      path([[-4,-1.5],[.3,-.34],[4,-.5]],bark,1,.18,'树枝')
      const song=label('♫',[2,1.36],2,1.18)
      return (_,t)=>{song.position.y=1.3+t;bird.rotation.z=.09*Math.sin(t*6*pi)}
    }
    case 'tap': {
      path([[-2,-1.69],[-2,1.71],[.89,1.71],[.89,1.13]],aqua,0,.26,'水龙头')
      const valve=box(-2,2.27,0,1.23,.18,.29,red,1,'关水')
      const basin=drum(.89,-1.75,0,1.95,.4,milk)
      const drops=Array.from({length:12},()=>ball(.89,0,0,.118,aqua,0,'水滴'))
      return (s,t)=>{
        valve.rotation.y=s===0?0:pi/2*(s===1?t:1)
        basin.rotation.x=.07
        drops.forEach((o,i)=>{
          o.visible=s===0 || (s===1?t<i/12:i===0)
          o.position.y=1.07-2.61*((t*3+i/12)%1)
        })
      }
    }
    case 'repeat': {
      const flowers=Array.from({length:5},(_,i)=>{
        const f=group(i*1.82-3.64,0,0,i===0?0:1,'重复单元')
        for(let j=0;j<6;j++) f.add(ball(.46*Math.sin(j*pi/3),.46*Math.cos(j*pi/3),0,.27,red))
        f.add(ball(0,0,.13,.29,gold))
        return f
      })
      return (s,t)=>flowers.forEach((o,i)=>{o.position.y=s===2?Math.sin(i*pi/2)*t:0})
    }
    case 'roll': {
      box(0,-.93,0,9,.16,2,jade)
      const ballObj=group(-3.5,0,0,0,'滚动的小球')
      ballObj.add(ball(0,0,0,.85,gold),solid(new T.TorusGeometry(.85,.04,8,36),ink,[0,0,0],0))
      ballObj.children[1].rotation.y=pi/2
      const goal=drum(3.2,0,0,.12,1.8,red,0,'目标')
      return (s,t)=>{
        const d=s===0?0:s===1?3.6*(2*t-t*t):5.7*(2*t-t*t)
        ballObj.position.x=-3.5+d
        ballObj.rotation.z=-d/.85
        goal.position.y=0
      }
    }
    case 'sign': {
      drum(0,-.72,0,.1,4,milk)
      const sign=drum(0,.94,0,1.47,.3,denim)
      sign.rotation.x=pi/2
      path([[-.91,.94,.22],[.91,.94,.22],[.28,1.53,.22]],milk,1,.091)
      path([[.91,.94,.22],[.28,.35,.22]],milk,1,.091)
      label('向右通行',[2.6,-1.33],2)
      return ()=>{}
    }
  }
}
