import { play } from './stage'
import { scenes, plays } from './animations'
import { buildExperiment } from './experiments'
import { buildProof } from './pythagoras'
import type { Model } from './curriculum'
import type { Group, Object3D, BufferGeometry, Texture, Material } from 'three'

const blue = 0x65ceec, gold = 0xffcb55, mint = 0x79dfb4, white = 0xe7f3db
const palette = [blue, gold, mint]
const tau = 2 * Math.PI
const polar = (r: number, t: number) => [r * Math.cos(t), r * Math.sin(t)]
type Point = number[]

export async function mountBoard(canvas: HTMLCanvasElement, inspect: (step: number, text: string) => void, changeNumber?: (fraction:number) => void, signal?: AbortSignal) {
  const T = await import('three')
  if (signal?.aborted || !canvas.isConnected) throw new Error('Canvas unmounted')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setClearColor(0x000000,0)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 200)
  camera.position.z = 80
  const ambient = new T.HemisphereLight(0xffffff, 0x91b7ce, 1.9)
  const sun = new T.DirectionalLight(0xffffff, 2.1)
  sun.position.set(-3, 6, 5)
  const pivot = new T.Group()
  scene.add(pivot, sun, ambient)
  const resources = new Set<BufferGeometry | Material | Texture>()
  function keep<R extends BufferGeometry | Material | Texture>(item: R) {
    resources.add(item)
    return item
  }
  function clear() {
    resources.forEach(r => r.dispose())
    resources.clear()
    pivot.clear()
  }
  const render = () => renderer.render(scene, camera)
  const modelBounds = new T.Box3()
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const bounds = modelBounds.clone().applyMatrix4(new T.Matrix4().makeRotationFromEuler(pivot.rotation))
    const v = 1.16 * Math.max(bounds.max.y, bounds.max.x * h / w, 0.5)
    camera.top = v
    camera.bottom = -v
    camera.right = v * w / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    render()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let root: Group
  let active: Object3D | undefined
  let step = 0
  let start = 0
  let frame = 0
  let motion: ReturnType<typeof buildExperiment>
  let duration = 2300
  let stoppedAt = 0
  let muted = false
  let sound: AudioContext | undefined
  let timeline = false
  let instrument = ''
  function playKey(key:number,chord?:{type:OscillatorType,duration:number,accent:boolean}) {
    if (muted || !window.AudioContext) return
    sound ??= new AudioContext()
    void sound.resume()
    const osc=sound.createOscillator()
    const amp=sound.createGain()
    osc.type=chord?.type ?? 'sine'
    const end=sound.currentTime+(chord?.duration ?? (instrument==='length' && key%3===2 ? 1 : .5))
    osc.frequency.value=instrument==='pitch' ? [262,294,330,349,392,440,494,523][key] : 392
    amp.gain.value=chord ? (chord.accent ? .12 : .059) : instrument==='volume'?.024*(key+1):.095
    amp.gain.exponentialRampToValueAtTime(.0001,end)
    osc.connect(amp).connect(sound.destination)
    osc.start()
    osc.stop(end)
  }
  let home = [0,0]
  function add(obj: Object3D, p: Point, phase: number, note = '') {
    obj.position.set(p[0],p[1],p[2] ?? 0)
    obj.userData = { phase, note, scale: obj.scale.clone() }
    root.add(obj)
    return obj
  }
  function solid(geo: BufferGeometry, color: number, p: Point, phase: number, note = '') {
    const material = keep(new T.MeshStandardMaterial({color, roughness: .55, side: T.DoubleSide}))
    return add(new T.Mesh(keep(geo), material),p,phase,note)
  }
  function ball(r: number, p: Point, color: number, phase: number, note = '') {
    return solid(new T.SphereGeometry(r,32,22),color,p,phase,note)
  }
  function path(coords: Point[], color = white, phase = 0, width = .045, note = '') {
    const pts = coords.map(p => new T.Vector3(p[0],p[1],p[2] ?? 0))
    // Keep every corner of a short polyline exact, even when its segments differ in length.
    if (pts.length > 2 && pts.length < 8) {
      for(let i=1;i<pts.length;i++) path([coords[i-1],coords[i]],color,phase,width,note)
      return
    }
    const line = new T.CurvePath<InstanceType<typeof T.Vector3>>()
    for (let i=1;i<pts.length;i++) if (!pts[i-1].equals(pts[i])) line.add(new T.LineCurve3(pts[i-1],pts[i]))
    if (line.curves.length) {
      const geo = new T.TubeGeometry(line,Math.max(32,pts.length*2),width,8)
      solid(geo,color,[0,0,0],phase,note).userData.stroke = geo
    }
  }
  function label(text: string, p: Point, phase = 0, height = .55, color = '#fffde6') {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')!
    const font = 'bold 68px system-ui, sans-serif'
    ctx.font = font
    c.width = Math.ceil(ctx.measureText(text).width) + 24
    c.height = 96
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, c.width/2, 48)
    const map = keep(new T.CanvasTexture(c))
    map.colorSpace = T.SRGBColorSpace
    const sprite = new T.Sprite(keep(new T.SpriteMaterial({map,depthTest:false})))
    sprite.scale.set(height*c.width/96,height,1)
    sprite.renderOrder = 2
    return add(sprite,p,phase,text)
  }

  function build(m: Model) {
    clear()
    ambient.intensity=1.9
    sun.position.set(-3,6,5)
    sun.intensity=2.1
    timeline = false
    motion = undefined
    active = undefined
    pivot.rotation.set(0,0,0)
    root = new T.Group()
    pivot.add(root)
    const circle = (r: number, end = tau) => Array.from({length:97},(_,i)=>polar(r,end*i/96))
    home = [.08,-.09]
    switch (m.kind) {
      case 'tiles':
      case 'blocks': {
        const stack = m.kind === 'blocks'
        const cols = stack ? m.x : m.cols, rows = stack ? m.y : m.rows, depth = stack ? m.z : 1
        const total = stack ? cols*rows*depth : m.count
        const geo = new T.BoxGeometry(.94,.94,stack ? .94 : .32)
        home = stack ? [.46,-.59] : [.23,-.15]
        for(let i=0;i<total;i++){
          const x=i%cols, z=Math.floor(i/cols)%depth, y=Math.floor(i/cols/depth)
          const highlighted = !stack && (m.rectangle ? x < m.gold/2 && y < 2 : i >= total-m.gold)
          const color = stack ? palette[y%3] : highlighted ? gold : blue
          const phase = stack ? Math.floor(y/rows*3) : highlighted && m.gold < total ? 1 : 0
          solid(geo,color,[x,stack?y:-y,z],phase,stack ? `第 ${y+1} 层 · 每层 ${cols*depth} 块` : `第 ${y+1} 排 · 第 ${x+1} 个`)
        }
        if(!stack && rows===1 && cols===5) {
          motion = (s,t) => root.children.forEach((obj,i)=>{
            if(i>=total-m.gold) {
              obj.visible=true
              obj.scale.setScalar(1)
              obj.position.y=s===0?0:s===1?-1.6*t:-1.6*(1-t)
            }
          })
        }
        if (!motion && !(stack && m.diagonal)) {
          const top=stack?rows-.5:.5, bottom=stack?-.5:.5-rows, z=stack?depth-.48:.22
          path([[-.48,top,z],[-.48,bottom,z],[cols-.52,bottom,z],[cols-.52,top,z],[-.48,top,z]],mint,2,.03,'观察整体的行与列')
        }
        if (stack && m.diagonal) {
          path([[-.5,-.5,depth-.5],[cols-.5,-.5,-.5]],white,1,.075)
          path([[-.5,-.5,depth-.5],[cols-.5,rows-.5,-.5]],gold,2,.09)
          root.children.slice(0,total).forEach(o=>{
            const mat = (o as InstanceType<typeof T.Mesh>).material as Material
            mat.transparent = true
            mat.opacity = .12
            mat.depthWrite = false
          })
        }
        break
      }
      case 'pie':
        home = [.35,-.1]
        for(let i=0;i<m.parts;i++){
          const t = i*tau/m.parts
          const obj = solid(new T.CylinderGeometry(3,3,.52,48,1,false,t,tau/m.parts-.018),
            i<m.gold?gold:blue,[0,0,0],i<m.gold && m.gold<m.parts?1:0,`第 ${i+1} 份 · 占整体的 1/${m.parts}`)
          obj.rotation.x = Math.PI/2
        }
        motion=(s,t)=>root.children.forEach((obj,i)=>{
          const angle=(i+.5)*tau/m.parts
          const r=i<m.gold && s===2?.24*t:0
          obj.position.set(r*Math.sin(angle),-r*Math.cos(angle),r*.5)
        })
        break
      case 'bars': {
        const scale = 5/Math.max(...m.values)
        path([[-1,0],[m.values.length*1.6-.6,0]])
        m.values.forEach((n,i)=>{
          const h=n*scale, x=i*1.6, phase=Math.floor(2*i/m.values.length)
          solid(new T.BoxGeometry(.94,h,.83),palette[i%3],[x,h/2,0],phase,`第 ${i+1} 项为 ${n}`)
          label(String(n),[x,h+.52,0],phase)
        })
        const mean = scale*m.values.reduce((a,b)=>a+b,0)/m.values.length
        if(m.mean) path([[-1,mean,.55],[4.1,mean,.55]],white,2,.06,'平均高度')
        if(!m.link && !m.mean) {
          const max=Math.max(...m.values), x=m.values.indexOf(max)*1.6
          path([[x-.56,0,.51],[x-.56,max*scale,.51],[x+.56,max*scale,.51],[x+.56,0,.51]],mint,2,.032,'最高的一项')
        }
        if(m.link) path(m.values.map((n,i)=>[i*1.6,n*scale,.52]),white,2)
        break
      }
      case 'axis': {
        const low = Math.min(-1,m.start,m.end)-1, high = Math.max(1,m.start,m.end)+1
        path([[low,0],[high,0]])
        for(let i=low;i<=high;i++){
          path([[i,0],[i,.22]])
          label(String(i),[i,-.5])
        }
        ball(.17,[m.start,0,0],blue,0,'起点')
        path([[m.start,.15],[m.start,1],[m.end,1],[m.end,.15]],gold,1)
        ball(.22,[m.end,0,.1],gold,2,`终点 ${m.end}`)
        break
      }
      case 'angle': {
        const t=m.degrees*tau/360, p=polar(3,t)
        path(circle(3),mint,0,.018)
        path([[-3,0],[3,0]],white)
        path([[0,-3],[0,3]],white,0,.013)
        path([m.opposite?polar(-3,t):[0,0],p],gold,1,.065)
        if(t) path(circle(2.95,t),gold,1,.07)
        if(m.opposite) path(circle(1,t).map(([x,y])=>[-x,-y]),blue,2)
        else path([p,[p[0],0]],blue,2,.055)
        ball(.15,p,gold,1,`${m.degrees}°`)
        label(m.degrees+'°',[0,-3.52],1)
        if(t && !m.opposite) {
          const cursor=ball(.13,p,white,2,'扫过的圆弧')
          motion=(s,u)=>{const [x,y]=polar(3,s===2?t*u:0);cursor.position.set(x,y,.18)}
        }
        break
      }
      case 'triangle': {
        if(m.proof){
          timeline=true
          home=[0,0]
          motion=buildProof(T,{add,solid,label,path},m.width)
          modelBounds.set(new T.Vector3(-3,-3,-1),new T.Vector3(3,3,1))
          return
        }
        const w=m.width,h=m.height
        const a=[0,0], b=[w,0], c=[w,h]
        path([a,b,c,a],gold,0,.065)
        path([[w-.45,0],[w-.45,.45],[w,.45]])
        if(m.squares) {
          const square = (ps: Point[], color:number, phase:number, area:number) => {
            const shape = new T.Shape(ps.map(p=>new T.Vector2(p[0],p[1])))
            solid(new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false}),color,[0,0,-.2],phase,'面积 '+area)
            label(String(area),[(ps[0][0]+ps[2][0])/2,(ps[0][1]+ps[2][1])/2,.1],phase,1.25,'#112e32')
          }
          square([a,b,[w,-w],[0,-w]],blue,1,w*w)
          square([b,c,[w+h,h],[w+h,0]],mint,1,h*h)
          square([a,c,[w-h,h+w],[-h,w]],gold,2,w*w+h*h)
        } else {
          path([a,[0,h],c],blue,1)
          label(String(w),[w/2,-.55])
          label(String(h),[w+.55,h/2])
          label('α',[.72,.16],2,.36)
        }
        break
      }
      case 'round': {
        const {radius:r,height:h}=m
        home = h?[.35,-.28]:[.15,-.15]
        if(!h) {
          path(circle(r),mint,0,.03*r)
          path([[0,0],[r,0]],gold,0,.03*r,'半径')
          path([[-r,0],[0,0]],gold,1,.03*r,'另一个半径')
          path(circle(r).map(([x,y])=>[x,y,.1]),gold,2,.042*r,'圆周')
          label('r = '+r,[r/2,r*.18],1,r*.24)
        } else {
          for(let i=0;i<h;i++) solid(new T.CylinderGeometry(m.cone?r*(1-(i+1)/h):r,m.cone?r*(1-i/h):r,.98,64),palette[i%3],[0,i+.5,0],Math.floor(i*3/h),'第 '+(i+1)+' 层')
          if(m.cone){
            path(circle(r).map(([x,z])=>[x,h,z]))
            for(const x of [-r,r]) path([[x,0,0],[x,h,0]])
          }
        }
        break
      }
      case 'plot': {
        home=[0,0]
        const pts = [...m.points,...m.extra??[],[0,0]]
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
        const x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs))
        const y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys))
        const unit=Math.max(1,(x1-x0)/9,(y1-y0)/8)
        path([[x0-1,0],[x1+1,0]],white,0,.023*unit)
        path([[0,y0-1],[0,y1+1]],white,0,.023*unit)
        label('x',[x1+1,-.4*unit],0,.6*unit)
        label('y',[-.4*unit,y1+1],0,.6*unit)
        for(let x=x0;x<=x1;x++) path([[x,0],[x,.12*unit]],white,0,.023*unit)
        for(let y=y0;y<=y1;y++) path([[0,y],[.12*unit,y]],white,0,.023*unit)
        path(m.points,blue,0,.055*unit)
        if(m.extra) path(m.extra,gold,2,.046*unit)
        else path([[m.mark[0],0],m.mark,[0,m.mark[1]]],mint,2,.04*unit,'对应的横、纵坐标')
        ball(.15*unit,m.mark,gold,1,'坐标 '+m.mark.map(n=>+n.toFixed(2)).join(', '))
        label('('+m.mark.map(n=>+n.toFixed(2)).join(', ')+')',[m.mark[0],m.mark[1]+.56*unit],1,.55*unit)
        break
      }
      case 'ellipse': {
        const t=m.angle*tau/360,p=[m.a*Math.cos(t),m.b*Math.sin(t)]
        path(circle(1).map(([x,y])=>[x*m.a,y*m.b]),blue)
        const f=Math.sqrt(m.a**2-m.b**2)
        for(const x of [-f,f]) ball(.16,[x,0],mint,0,'焦点')
        ball(.18,p,gold,1,'动点 P')
        path([[-f,0],p],gold,1)
        path([p,[f,0]],gold,2)
        break
      }
      case 'sequence': {
        home = [0,0]
        const {title,labels} = m
        const demo = m.demo ? undefined : scenes[title as keyof typeof scenes]
        const kit={add,solid,label,path}
        timeline = !demo
        instrument = demo ?? 'pitch'
        motion = demo ? buildExperiment(T,demo,kit,m.setting) : play(T,kit,m.demo ?? plays[title],labels)
        if(motion){
          home = ['lineup','book','campus','shadow','compass','pressure','sort','glass','pack'].includes(demo ?? '')
            ? [.4,-.26] : [.1,-.06]
          if(title==='纸的立体造型') home=[.53,-.49]
          modelBounds.set(new T.Vector3(-4.95,-3.07,-1.6),new T.Vector3(4.95,3.07,1.6))
          return
        }
        if (title==='水分子的构成' || title.includes('分子空间结构')) {
          ball(1.12,[0,.55],0xff8067,0,'氧原子')
          for(const x of [-1,1]){
            const atom = [x*2.5*Math.sin(104.5*tau/720),.55-2.5*Math.cos(104.5*tau/720)]
            path([[0,.55],atom],mint,1,.21)
            ball(.72,atom,white,1,'氢原子')
          }
          label('104.5°',[0,-1],2)
        } else if (title.includes('地球') || title==='昼夜交替' || title==='经纬网定位') {
          if(title==='地球内部圈层') {
            for(let i=0;i<3;i++) solid(new T.SphereGeometry(2.6-i*.8,56,32,.15,Math.PI*1.46),
              [mint,0xeb9357,gold][i],[0,0,0],i,labels[i])
            home=[.34,-.65]
          } else {
            if (title==='昼夜交替') {
              ambient.intensity=.22
              sun.position.set(-8,1,.6)
              sun.intensity=3.6
              label('日照 →',[-3.5,0],0,.46)
              ball(.16,[0,0,2.48],gold,1,'观察点')
            }
            ball(2.45,[0,0],0x218bbe,0,'地球')
            for(let i=-2;i<=2;i++) path(circle(Math.sqrt(2.46**2-i*i)).map(([x,z])=>[x,i,z]),i?blue:gold,0,.025)
            for(let i=0;i<6;i++) path(circle(2.46).map(([x,y])=>[x*Math.cos(i*tau/12),y,x*Math.sin(i*tau/12)]),i?mint:gold,1,.025)
            path([[0,-3,0],[0,3,0]],white,2)
            home=[.35,-.55]
          }
        } else if (title==='光的反射') {
          const angle=m.setting ?? 45, rad=angle*tau/360
          const x=4*Math.sin(rad), y=4*Math.cos(rad)
          path([[-4.4,0],[4.4,0]],white,0,.1,'镜面')
          path([[-x,y],[0,0]],blue,0,.058,'入射光')
          ball(.15,[-x,y],blue,0,'入射点上方的光源')
          path([[0,0],[0,4.1]],white,1,.025,'法线')
          path([[0,0],[x,y]],gold,2,.058,'反射光')
          for(const sign of [-1,1]){
            const s=sign===-1?1:2
            path(Array.from({length:31},(_,i)=>[sign*1.5*Math.sin(i*rad/30),1.5*Math.cos(i*rad/30)]),sign===-1?blue:gold,s,.027)
            label(angle+'°',[sign*Math.max(.57,2.18*Math.sin(rad/2)),2.18*Math.cos(rad/2)],s,.51)
          }
          const dot=ball(.12,[-x,y,.12],white,0,'光的传播方向')
          motion=(s,t)=>dot.position.set(s===0?-x*(1-t):s===2?x*t:0,s===0?y*(1-t):s===2?y*t:0,.12)
        } else if (title==='点线面') {
          ball(.22,[-2,-1,.16],gold,0,labels[0])
          path([[-2,-1,.1],[2,-1,.1]],blue,1,.09,labels[1])
          solid(new T.BoxGeometry(4,2.5,.12),mint,[0,.25,0],2,labels[2])
        } else if(title==='色彩冷暖'||title==='深浅与明度'||title==='素描明暗') {
          const colors = title==='色彩冷暖' ? [0xf45a35,0x478cfa,0xe9c873] : [0x174db8,0x639eff,0xc0e5ff]
          if(title==='素描明暗') colors.reverse()
          labels.forEach((word,i)=>{
            ball(1.32,[(i-1)*3.2,0],colors[i],i,word)
            label(word,[(i-1)*3.2,-1.92],i)
          })
        } else if(title==='中国地势三级阶梯') {
          labels.forEach((word,i)=>{
            const h=[4,2,1][i]
            solid(new T.BoxGeometry(2.8,h,2),palette[i],[(i-1)*2.8,h/2],i,word)
            label(word,[(i-1)*2.8,h+.55],i)
          })
          home=[.25,-.29]
        } else {
          throw new Error('未配置互动模型 ' + title)
        }
        break
      }
    }
    const box = new T.Box3().setFromObject(root)
    root.position.copy(box.getCenter(new T.Vector3())).negate()
    modelBounds.copy(box).translate(root.position)
  }

  function resetView() {
    pivot.rotation.set(home[0],home[1],0)
    resize()
  }
  function animate(now: number) {
    const elapsed = now-start
    const kids=root.children
    let pending=false
    kids.forEach((o,i)=>{
      const {phase,scale}=o.userData
      const t=phase<step?1:Math.min(1,Math.max(0,(elapsed-420*i/kids.length)/560))
      o.visible=phase<=step && t>0
      const progress=1-(1-t)**3
      const stroke = o.userData.stroke
      if (stroke) stroke.setDrawRange(0, Math.floor(stroke.index.count * progress / 3) * 3)
      else o.scale.copy(scale).multiplyScalar(progress)
      if (o instanceof T.Mesh) o.material.emissive.setHex(o===active ? 0x655022 : 0)
      if(phase===step && t<1) pending=true
    })
    if (motion) {
      const t = Math.min(1,Math.max(0,elapsed/duration))
      motion(step,t)
      pending ||= t<1
    }
    render()
    if(pending) frame=requestAnimationFrame(animate)
  }
  function show(phase:number, immediate=false, rate=1, milliseconds=2300) {
    stoppedAt=0
    duration=milliseconds/rate
    step=phase
    active=undefined
    cancelAnimationFrame(frame)
    start=performance.now()-(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches?Math.max(1100,duration):0)
    animate(performance.now())
  }

  function pick(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect()
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera)
    let target=ray.intersectObjects(root.children.filter(o=>o.visible),true)[0]?.object
    while(target?.parent && target.parent!==root) target=target.parent
    return target
  }
  let changing=false
  let umbrella=false
  let scrub=false
  let drag: number[] | undefined
  canvas.onpointerdown = e=>{
    if(!e.isPrimary || !root) return
    const hit=pick(e)
    umbrella=instrument==='branch' && hit?.userData.note==='雨伞'
    changing=!!changeNumber && !!hit && !hit.userData.scrub
    scrub=!!motion && !!hit && !changing
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY,pivot.rotation.x,pivot.rotation.y]
  }
  canvas.onpointermove = e=>{
    if(!drag || !e.isPrimary) return
    if(scrub && Math.abs(e.clientX-drag[0])>5){
      cancelAnimationFrame(frame)
      const rect=canvas.getBoundingClientRect()
      const t=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width))
      if(umbrella){
        const u=Math.max(0,Math.min(1,(step===0?0:1)+(e.clientX-drag[0])*2*camera.right/(rect.width*2.49)))
        motion?.(2,.12+u/1.24)
        render()
        inspect(-1,'')
        return
      }
      if(timeline){
        const u=Math.min(3,Math.max(.15,t*3))
        step=Math.min(2,Math.floor(u))
        animate(start+(u-step)*duration)
        cancelAnimationFrame(frame)
        inspect(-4-step,'')
        return
      }
      motion?.(step,t)
      render()
      inspect(-1,'')
      return
    }
    if (changing) {
      if(Math.abs(e.clientX-drag[0])>5) {
        const rect=canvas.getBoundingClientRect()
        changeNumber?.((e.clientX-rect.left)/rect.width)
      }
      return
    }
    pivot.rotation.x=Math.max(-1.55,Math.min(1.55,drag[2]+(e.clientY-drag[1])*.011))
    pivot.rotation.y=drag[3]+(e.clientX-drag[0])*.011
    resize()
  }
  canvas.onpointercancel=()=>{ drag=undefined }
  canvas.onpointerup=e=>{
    if(!drag || !e.isPrimary) return
    const moved=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])
    if(umbrella && moved>5) {
      const x=drag[0], w=canvas.getBoundingClientRect().width
      const inside=(step===0?0:1)+(e.clientX-x)*2*camera.right/(w*2.49)>.72
      show(inside?2:0,true)
      inspect(inside?-2:-3,inside?'已放入一把伞，现在可以出发。':'书包里还没有伞。')
    }
    drag=undefined
    if(moved>5) return
    const hit=pick(e)
    if(!hit) return
    if(changeNumber && hit.userData.controlFraction!==undefined){
      changeNumber(hit.userData.controlFraction)
      show(2,true)
      return
    }
    if(hit.userData.trace!==undefined){
      cancelAnimationFrame(frame)
      step=1
      stoppedAt=0
      active=undefined
      animate(start+hit.userData.trace*duration)
      cancelAnimationFrame(frame)
      inspect(-5,hit.userData.note)
      return
    }
    if(hit.userData.tone!==undefined) playKey(hit.userData.tone)
    const chord=hit.userData.chord
    if(chord) for(const key of chord.keys) playKey(key,chord)
    active=hit
    cancelAnimationFrame(frame)
    animate(start+Math.max(1200,duration))
    inspect(hit.userData.phase,hit.userData.note)
  }
  return {
    update(model:Model, phase:number, reset:boolean) {
      const rotation = pivot.rotation.clone()
      build(model)
      if(reset) pivot.rotation.set(home[0],home[1],0)
      else pivot.rotation.copy(rotation)
      resize()
      show(phase,true)
    },
    show, resetView,
    setMuted(value:boolean) { muted=value },
    pause(){
      stoppedAt=performance.now()
      cancelAnimationFrame(frame)
    },
    resume(){
      if(!stoppedAt) return
      start+=performance.now()-stoppedAt
      stoppedAt=0
      animate(performance.now())
    },
    dispose(){
      void sound?.close()
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null
      clear()
      renderer.dispose()
    },
  }
}
