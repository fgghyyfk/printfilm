import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, CirclePlay, Pencil, Play, Pause, RotateCcw, Rotate3d, X, Check, BookOpen, Volume2, VolumeX, Headphones } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { directoryLessons as lessons, isFiveFour, schoolTerms, termKey, termName, type Lesson } from './curriculum'
import { animationFor } from './animations'
import { narration } from './narration'
import { useNarration } from './useNarration'
import { mountBoard } from './boardScene'
import { proofExample } from './pythagoras'
import './classroom.css'

const stages = ['小学','初中','高中']
const systemName = (l:Lesson) => isFiveFour(l)?'五四制':'六三制'
const termTitle = (l:Lesson) => l.stage==='初中'
  ? systemName(l)+' · '+termName(l)+(isFiveFour(l)?'':'（'+l.year+'）')
  : termName(l)+(l.term>=23?' · 复习与拓展':'')
const items = (term:string) => lessons.filter(l=>termKey(l)===term)

export function ClassDirectory({ matches }: { matches: Lesson[] }) {
  const [params] = useSearchParams()
  const [term,setTerm] = useState(params.get('term') || '1')
  const book = matches.find(l=>l.bookId===params.get('book')&&termKey(l)===term)
  const [subject,setSubject] = useState(book?.subject??'')
  const [edition,setEdition] = useState(book?.edition??'')
  const [unit,setUnit] = useState('')
  const matchedTerms = new Set(matches.map(termKey))
  const available = schoolTerms.filter(l=>matchedTerms.has(termKey(l)))
  const current = available.find(l=>termKey(l)===term) ?? available[0]
  if(!current) return <p>没有匹配的互动课，请换个关键词。</p>
  const stageTerms = available.filter(l=>l.stage===current.stage)
  const systems = [...new Set(stageTerms.map(systemName))]
  const group = matches.filter(l=>termKey(l)===termKey(current))
  const list = group.filter(l=>!subject || l.subject===subject)
  function select(t:string) { setTerm(t); setSubject(''); setEdition(''); setUnit('') }
  const subjectList = list.length ? list : group
  const editions = [...new Set(subjectList.map(l=>l.edition))]
  const activeEdition = editions.includes(edition)?edition:''
  const volumes = subjectList.filter(l=>!activeEdition||l.edition===activeEdition)
  const units = [...new Set(volumes.map(l=>l.unitName))]
  const activeUnit=units.includes('')||!units.includes(unit)?'':unit
  const filtered = volumes.filter(l=>!activeUnit||l.unitName===activeUnit)
  const ready = filtered.filter(animationFor)
  const pending = filtered.filter(l => !animationFor(l))
  return <section className="cl-directory"  aria-label="互动课目录">
    <div className="cl-picks">
      {stages.map(stage=>{
        const first=available.find(l=>l.stage===stage)
        return <button key={stage} disabled={!first} aria-pressed={stage===current.stage}
          onClick={()=>first && select(termKey(first))}>{stage}</button>
      })}
      {systems.length>1 && <select aria-label="切换学制" value={systemName(current)}
        onChange={e=>select(termKey(stageTerms.find(l=>systemName(l)===e.target.value)!))}>
        {systems.map(s=><option key={s}>{s}</option>)}
      </select>}
      <select aria-label="筛选学科" value={list.length?subject:''} onChange={e=>{setSubject(e.target.value);setEdition('');setUnit('')}}>
        <option value="">全部学科</option>
        {[...new Set(group.map(l=>l.subject))].map(s=><option key={s}>{s}</option>)}
      </select>
      {editions.length>1 && <select aria-label="筛选教材版本" value={activeEdition} onChange={e=>{setEdition(e.target.value);setUnit('')}}>
        <option value="">全部版本</option>
        {editions.map(v=><option key={v}>{v}</option>)}
      </select>}
      {!units.includes('') && units.length>1 && <select aria-label="筛选单元" value={activeUnit} onChange={e=>setUnit(e.target.value)}>
        <option value="">全册单元</option>
        {units.map(v=><option key={v}>{v}</option>)}
      </select>}
    </div>
    <div className="cl-terms">
      {stageTerms.filter(l=>systemName(l)===systemName(current)).map(l=><button key={l.term} aria-pressed={current.term===l.term}
        onClick={()=>select(termKey(l))}>{termName(l).replace('学期','')}</button>)}
    </div>
    <p>{termTitle(current)} · {ready.length} 节互动动画{pending.length>0 && ` · ${pending.length} 节有声讲稿`}　参考人教版选编，高中按常见进度安排，选修及实践课以学校安排为准。</p>
    <div className="cl-list">{ready.map(l=><Link key={l.id} to={'?lesson='+l.id}>
      <span>{l.subject}</span><strong>{l.title}{l.bookId&&<small>{l.edition} · {l.unitName}</small>}</strong><CirclePlay size={20} />
    </Link>)}</div>
    {pending.length>0 && <details className="cl-drafts" open={!ready.length}>
      <summary>有声讲稿 · 3D 动画待制作（{pending.length}）</summary>
      <div className="cl-list">{pending.map(l=><Link key={l.id} to={'?lesson='+l.id}>
        <span>{l.subject}</span><strong>{l.title}</strong><Headphones size={18}/>
      </Link>)}</div>
    </details>}
  </section>
}

const controls: Record<string, [string,number,number,number]> = {
  mirror: ['入射角（°）',15,75,45],
  lever: ['右侧力臂（格）',1,4,4],
  throw: ['水平初速度（米/秒）',1,8,6],
  circuit: ['电压（伏）',1,12,6],
  spring: ['振幅（厘米）',1,5,4],
  wave: ['波长（米）',2,8,4],
  loop: ['目标格数',3,10,10],
}
type Custom = { setting?:number, title?:string, steps?:string[], labels?:string[], value?:number }

function readLesson(key:string): Custom {
  try { return JSON.parse(localStorage.getItem(key) || '{}') || {} }
  catch { return {} }
}

export function Classroom({ lesson, proof=false }: { lesson:Lesson, proof?:boolean }) {
  const [,setParams]=useSearchParams()
  // 410–413 更正到六年级下册，保留原试讲稿的存储位置。
  const storageBook=['410','411','412','413'].includes(lesson.id)?'1321001601231':lesson.bookId
  const storageKey='yingchuang.lesson.'+lesson.subject+'.'+(storageBook ? storageBook+'.' : '')+lesson.title+(proof?'.proof':'')
  const [custom,setCustom]=useState(()=>readLesson(storageKey))
  const [n,setN]=useState(custom.value ?? lesson.initial)
  const scene=animationFor(lesson)
  const sequence=scene!=='math'
  const {variation}=lesson
  const option=variation?.control ?? controls[scene]
  const [setting,setSetting]=useState(custom.setting ?? option?.[3])
  const [phase,setPhase]=useState(proof || (scene==='branch' && !custom.value) ? 0 : sequence ? n-1 : 2)
  const [note,setNote]=useState('')
  const [editing,setEditing]=useState(false)
  const [error,setError]=useState('')
  const [saveMsg,setSaveMsg]=useState('')
  const canvas=useRef<HTMLCanvasElement>(null)
  const [board,setBoard]=useState<Awaited<ReturnType<typeof mountBoard>>>()
  const example=useMemo(()=>{
    if(proof)return proofExample(n)
    const base=lesson.example(n)
    if(!variation || setting===variation.control[3] || base.model.kind!=='sequence')return base
    const {demo,steps}=variation.calculate(setting)
    return {...base,steps,model:{...base.model,demo}}
  },[lesson,n,variation,setting,proof])
  const model=useMemo(()=>{
    const m=example.model
    return m.kind==='sequence' ? {...m,setting,labels:m.labels.map((s,i)=>custom.labels?.[i] || s)} : m
  },[example,custom,setting])
  const steps=example.steps.map((s,i)=>custom.steps?.[i] || s)
  const formula=proof ? [n+'² + 4² = c² ?', '四条斜边围出 c²','a² + b² = c²'][phase]
    : scene==='branch' && model.kind==='sequence'?model.labels[phase]:model.kind==='sequence'?model.labels.slice(0,phase+1).map(w=>w.replaceAll('·',' ')).join(lesson.subject==='英语'?' ':lesson.subject==='历史'?' → ':' · '):example.formula
  if (option && setting!==option[3]) {
    if(scene==='circuit' && !custom.steps?.[2]) steps[2]='电阻是三欧，电压是'+setting+'伏。用电压除以电阻，电流约为'+Number((setting/3).toFixed(2))+'安。'
    if(scene==='loop' && !custom.steps?.[2]) steps[2]='涂满'+setting+'格后停止。'
    if(scene==='lever' && !custom.steps?.[2]) steps[2]=setting===4?'两侧力矩相等，杠杆平衡。':'左侧力矩更大。把右侧力臂调到四格，试试怎样才能平衡。'
  }
  const writing=lesson.bookId==='1211001101241' && lesson.title.startsWith('写字 · ')
  const usesGlyphs=writing || (lesson.bookId==='1211001101241' && (lesson.unitName==='附表' || lesson.title.startsWith('认读 · ') || lesson.title.startsWith('辨字 · ')))
  const voice=useNarration(proof?'proof46-'+n:lesson.id,narration(lesson,steps,model.kind==='sequence'?model.labels:[]),(i,ms)=>{
    setPhase(i)
    setNote('')
    board?.show(i,false,voice.speed,proof ? [3600,5600,6200][i] : writing || lesson.title.startsWith('拼音书写 · ') || lesson.title.startsWith('字母与发音 · ') ? ms : undefined)
  })
  useEffect(()=>{ board?.setMuted(voice.muted) },[voice.muted,board])
  const first=useRef(true)
  const changeNumber=useEffectEvent((fraction:number)=>{
    if(option) {
      setSetting(Math.min(option[2],Math.max(option[1],Math.round(option[1]+fraction*(option[2]-option[1])))))
      setPhase(2)
      voice.stop()
      return
    }
    const value=Math.round(lesson.min+fraction*(lesson.max-lesson.min))
    setN(Math.min(lesson.max,Math.max(lesson.min,value)))
    if(!proof)setPhase(2)
    voice.stop()
    setSaveMsg('')
  })
  const currentPhase=useEffectEvent(()=>phase)
  const order = lessons.filter(l=>(!scene||animationFor(l)) && termKey(l)===termKey(lesson) && (!lesson.bookId||l.bookId===lesson.bookId))
  const next = order[order.indexOf(lesson)+1] ?? (lesson.bookId ? order[0] : items(String(lesson.term%24+1))[0])
  const inspect=useEffectEvent((i:number,text:string)=>{
    if(i===-2||i===-3){voice.stop();setPhase(i===-2?2:0);setNote(text);return}
    if(i<=-4){voice.stop();setPhase(-4-i);setNote(text || '左右拖动，回看三个步骤');return}
    if(i===-1){voice.stop();setNote('左右拖动，观察动作变化');return}
    voice.stop()
    if(scene==='branch' && (text==='雨伞'||text==='书包')) {
      jump(phase===1?2:1)
      return
    }
    if (sequence && phase>=i && !text.startsWith('琴键')) {
      setPhase(i)
      board?.show(i)
    }
    setNote(proof?text:[text,steps[i]].filter(Boolean).join(' · '))
  })
  useEffect(()=>{
    if(!scene) return
    const controller=new AbortController()
    let instance: Awaited<ReturnType<typeof mountBoard>> | undefined
    mountBoard(canvas.current!, inspect, sequence && !option ? undefined : changeNumber, controller.signal).then(b=>{
      if(controller.signal.aborted) { b.dispose(); return }
      instance=b
      setBoard(b)
    }).catch(()=>{ if(!controller.signal.aborted) setError('无法启动 3D 画面，请检查浏览器的 WebGL 2 支持。仍可点击右侧板书学习。') })
    return ()=>{ controller.abort(); instance?.dispose() }
  },[sequence,scene,option])
  useEffect(()=>{
    if(!board) return
    board.update(model,currentPhase(),first.current)
    first.current=false
    setNote('')
  },[board,model])
  function jump(i:number) {
    voice.stop()
    setPhase(i)
    setNote('')
    board?.show(i,false,1,proof && i>0 ? 3400 : undefined)
  }
  function save(data:Custom) {
    setSetting(data.setting ?? option?.[3])
    setCustom(data)
    setN(data.value ?? lesson.initial)
    if(sequence) setPhase((data.value ?? lesson.initial)-1)
    setEditing(false)
    voice.stop()
    try {
      if(data.title!==undefined) localStorage.setItem(storageKey,JSON.stringify(data))
      else localStorage.removeItem(storageKey)
      setSaveMsg(data.title!==undefined?'已保存到本机':'已恢复默认')
    } catch { setSaveMsg('浏览器未允许保存，改动仅本次有效') }
  }
  function open(id:string) { setParams({lesson:id},{replace:true}) }
  return <main className="cl-room">
    <header className="cl-head">
      <Link to={'?term='+termKey(lesson)+(lesson.bookId?'&book='+lesson.bookId:'')}><ArrowLeft size={18}/> 课程目录</Link>
      <select aria-label="切换学期" value={termKey(lesson)} onChange={e=>open(items(e.target.value)[0].id)}>
        {stages.map(stage=><optgroup key={stage} label={stage}>
          {schoolTerms.filter(t=>t.stage===stage).map(t=><option key={termKey(t)} value={termKey(t)}>{termTitle(t)}</option>)}
        </optgroup>)}
      </select>
      <select aria-label="切换课程" value={lesson.id} onChange={e=>open(e.target.value)}>
        {items(termKey(lesson)).map(l=><option key={l.id} value={l.id}>{l.subject} · {l.title}{l.bookId && ' · '+l.edition}{!animationFor(l) && '（讲稿）'}</option>)}
      </select>
      <button onClick={()=>{setEditing(!editing);voice.stop();setSaveMsg('')}}><Pencil size={16}/>自定义</button>
    </header>
    <section className="cl-board">
      <div className="cl-heading">
        <small><BookOpen size={17}/> {lesson.subject}　/　{termTitle(lesson)}{lesson.bookId && '　/　'+lesson.edition+' · '+lesson.volume+' · '+lesson.unitName}</small>
        <h1>{custom.title || lesson.title}</h1>
        {lesson.id==='46' && <Link className="cl-proof" to={proof?'?lesson=46':'?lesson=46&proof=1'}>
          {proof?'查看原版':'试试拼图证明'}
        </Link>}
      </div>
      <div className={scene?"cl-body":"cl-reading"}>
        {scene ? <div className="cl-demo">
          <div className="cl-stage">
            <canvas ref={canvas} aria-label={lesson.title+'互动模型'} />
            {error && <p role="alert">{error}</p>}
          </div>
          {scene==='branch' && <div className="cl-choice">
            <span>书包里有伞吗？</span>
            <button aria-pressed={phase===1} onClick={()=>jump(1)}>有，直接走</button>
            <button aria-pressed={phase===2} onClick={()=>jump(2)}>没有，放入伞</button>
          </div>}
          <div className="cl-hint"><button onClick={()=>{board?.resetView();setNote('')}}><Rotate3d size={17}/>视角复位</button>
            <span aria-live="polite">{note || (proof?'横拖三角形回看拼图，拖彩色方块改边长，拖空白处旋转':writing?'点击笔画或右侧小字，左右拖动回看笔顺':scene==='branch'?'把伞拖入书包，或点击切换条件':option?'拖动物体或滑杆修改参数，拖空白处旋转':['pitch','volume','length'].includes(scene)?'点击琴键试听，拖空白处旋转':scene==='play'?'拖动物体回看三步，拖空白处旋转，点击看讲解':sequence?'拖动旋转，点击部件看讲解':'拖动物体改数值，拖空白处旋转，点击看讲解')}</span></div>
        </div> : <p><Headphones size={18}/> 有声讲稿 · 本课的 3D 动画待制作</p>}
        <div className="cl-script">
          <div className="cl-formula">{formula}{proof && phase===2 && <div>{example.formula}</div>}</div>
          {steps.map((s,i)=><button key={i} aria-pressed={phase===i} onClick={()=>jump(i)}>
            <b>0{i+1}</b><span>{model.kind==='sequence' && <strong>{model.labels[i].replaceAll('·',' ')}</strong>}{s}</span>
          </button>)}
          {usesGlyphs && <small className="cl-glyph-source">字形 © 1999 文鼎科技 · 无担保 · <a href="/classroom-hanzi/ARPHICPL.TXT" target="_blank" rel="noreferrer">可按许可再分发</a> · <a href={new URL('./hanziOne.json',import.meta.url).href} download="hanziOne.json">字形数据</a></small>}
        </div>
      </div>
      <div className="cl-tray" aria-hidden><i/><i/><i/></div>
    </section>
    <footer className="cl-controls">
      <button className="cl-play" onClick={()=>{
        if(voice.playing){board?.pause(); voice.pause()}
        else {board?.resume(); voice.play()}
      }}>
        {voice.playing?<Pause size={18}/>:<Play size={18}/>} {voice.playing?'暂停':voice.paused?'继续':'播放讲解'}
      </button>
      <button aria-label="重新播放" onClick={()=>voice.play(true)}><RotateCcw size={17}/></button>
      <button aria-label={voice.muted?'开启声音':'静音'} onClick={()=>voice.adjust(voice.speed,!voice.muted)}>
        {voice.muted?<VolumeX size={18}/>:<Volume2 size={18}/>}
      </button>
      <select aria-label="播放速度" value={voice.speed} onChange={e=>voice.adjust(+e.target.value,voice.muted)}>
        {[.5,1,1.5,2].map(s=><option key={s} value={s}>{s}×</option>)}
      </select>
      {voice.error && <small role="alert">{voice.error}</small>}
      {option ? <label>{option[0]}<input type="range" min={option[1]} max={option[2]} value={setting}
        onChange={e=>{setSetting(+e.target.value);jump(2);setSaveMsg('')}}/><output>{setting}</output></label> :
      <label>{lesson.parameter}<input type="range" min={lesson.min} max={lesson.max} value={sequence ? phase+1 : n} onChange={e=>{
        if(sequence) jump(+e.target.value-1)
        else {setN(+e.target.value);if(proof)voice.stop();else jump(2)}
        setSaveMsg('')
      }}/><output>{sequence ? phase+1 : n}</output></label>}
      <button onClick={()=>open(next.id)}>下一课<ChevronRight size={17}/></button>
      {saveMsg && <small role="status">{saveMsg}</small>}
    </footer>
    {editing && <form className="cl-editor" onSubmit={e=>{
      e.preventDefault()
      const form=new FormData(e.currentTarget)
      const get=(name:string)=>String(form.get(name)??'').trim()
      save({setting,title:get('title'), steps:[0,1,2].map(i=>get('step'+i)),labels:[0,1,2].map(i=>get('label'+i)),value:sequence?phase+1:n})
    }}>
      <div><h2>自定义板书</h2><button type="button" aria-label="关闭" onClick={()=>setEditing(false)}><X size={18}/></button></div>
      <p>保存当前{option?.[0] ?? lesson.parameter}与板书。留空沿用原文，自填讲解不会随数值变化。</p>
      <label>标题<input name="title" maxLength={26} placeholder={lesson.title} defaultValue={custom.title}/></label>
      {example.steps.map((step,i)=><label key={i}>第 {i+1} 步
        {example.model.kind==='sequence' && <input name={'label'+i} maxLength={lesson.subject==='英语'?48:12} placeholder={example.model.labels[i].replaceAll('·',' ')} defaultValue={custom.labels?.[i]}/>}
        <textarea name={'step'+i} rows={2} maxLength={84} placeholder={step} defaultValue={custom.steps?.[i]}/>
      </label>)}
      <div><button type="button" onClick={()=>save({})}>恢复默认</button><button className="cl-play"><Check size={17}/>保存到本机</button></div>
    </form>}
  </main>
}
