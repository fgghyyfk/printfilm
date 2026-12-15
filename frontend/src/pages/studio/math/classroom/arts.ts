import {type LessonScene,sky,green,gold,red,cream,navy,blue,wood,colors,pi,range} from './stage.ts'

// Three phrases of numbered notation. A dot adds half a beat, a dash sustains,
// / halves the duration, ! accents a note, and simultaneous pitches share a stem.
const score=(phrases:string[],sounds:OscillatorType[]=[]):LessonScene=>a=>{
  a.label('点音符试听 · 横拖跟拍',[0,-2.61],0,.44)
  phrases.forEach((phrase,i)=>{
    const y=1.6-1.6*i
    const notes=phrase.split(' ').map(token=>({
      keys:[...token].filter(c=>/[1-8]/.test(c)).map(c=>Number(c)-1),
      beats:token.includes('-')?2:token.includes('.')?1.5:token.includes('/')?.5:1,
      accent:token.includes('!'),
    }))
    const length=notes.reduce((sum,n)=>sum+n.beats,0)
    a.label(a.labels[i],[-3.66,y],i,Math.min(.53,2.45/a.labels[i].length))
    a.path([[-2.64,y-.45],[4,y-.45]],cream,i,.026)
    let time=0
    for(const n of notes){
      const x=-2.66+(time+n.beats/2)*6.66/length
      const w=6.66*n.beats/length
      const name=n.keys.length?n.keys.map(k=>k+1).join('+')+' · '+n.beats+' 拍':'休止'
      const key=a.group(x,y,0,i,'琴键 '+name)
      const note={...n,type:sounds[i]??'sine',duration:.48*n.beats}
      key.userData.chord=note
      key.add(a.box(0,-.39,0,w*.92,.1,.58,n.accent?red:n.keys.length?colors[i]:navy))
      for(const k of n.keys){
        const h=.14+k*.115
        key.add(a.drum(0,h/2-.34,0,.055,h,cream),a.ball(0,h-.33,0,n.accent?.25:.172,n.accent?red:colors[i]))
      }
      if(!n.keys.length)key.add(a.ring(0,.04,0,.19,cream))
      const start=time
      a.animate(i,t=>{
        const u=(t*length-start)/n.beats
        key.position.y=y+(u>=0&&u<1?.26*Math.sin(pi*u):0)
      })
      time+=n.beats
    }
    a.move(a.ball(-2.66,y-.49,.51,.105,gold,i,'节拍'),i,[4,y-.49])
  })
}
const winds:OscillatorType[]=['sine','triangle','sawtooth']
const road=(trees:boolean):LessonScene=>a=>{
  a.path([[-4,1.34],[4,1.34]],cream)
  a.ball(.82,1.34,0,.15,gold,1,'消失点')
  for(const d of [-1,1]){
    a.path([[.82,1.34],[d*3.3,-1.91]],sky,2,.052,'纵深线')
    for(const i of range(4)){
      const k=1-i*.23,x=.82+(d*3.47-.82)*k,y=1.34-3.19*k
      if(trees)a.tree(x,y,i===0?0:i===3?1:2,k)
      else a.box(x,y+1.11*k,-.2,.98*k,2.22*k,1.12*k,colors[i],2,'同高立柱')
    }
  }
  a.captions()
}
const petal=(redesign:boolean):LessonScene=>a=>{
  a.path([[0,-1.89],[0,2]],cream)
  for(const i of range(10)){
    const angle=(i+.5)*pi/5
    const g=a.group(0,0,0,redesign?0:i<5?1:2,'花瓣')
    const o=a.ball(0,1.23,0,.54,colors[i%5])
    o.scale.set(.66,1.31,.47)
    g.add(o)
    g.rotation.z=angle
    if(redesign)a.animate(1,t=>{g.rotation.z=angle+t*.63;o.scale.y=1.31+t*(i%2?.26:-.45)})
    else if(i>=5)a.animate(2,t=>g.rotation.y=(1-t)*pi)
  }
  a.ball(0,0,0,.46,gold,0,'花心')
  if(redesign)a.ring(0,0,0,2.1,red,2,'圆形徽章')
  a.captions()
}
const gallery=(review:boolean):LessonScene=>a=>{
  for(const i of range(3)){
    const x=i*2.94-2.94
    a.box(x,.34,-.61,2.49,2.79,.18,wood,i===0?0:1,'画框')
    a.box(x,.34,-.43,2.29,2.55,.12,navy,i===0?0:1,'背景')
    a.ball(x+.46,.84,0,.32,colors[i],i===0?0:1,'明暗对比')
    a.path([[x-1,-.61],[x-.22,.73],[x+.41,-.14],[x+.75,.19],[x+1,-.42]],green,i===0?0:1,.12)
  }
  if(review)a.move(a.ring(-2.43,.82,.61,.66,gold,2,'对照构图'),2,[3.4,.82])
  else a.move(a.actor(-3.94,-1.22,sky,2,'观看动线',.47),2,[3.91,-1.22,1])
  a.captions()
}
export const arts:Record<string,LessonScene>={
  二拍子:score(['1!','1! 1','1! 1 1! 1']),
  三拍子:score(['1!','1! 3','1! 3 5']),
  休止符:score(['3','3 0','3 0 3 0']),
  旋律走向:score(['1 3 5 8','5 5 5 5','8 5 3 1']),
  附点节奏:score(['3 0/','0 3/','3.']),
  音色辨别:score(['5 6 5','5 6 5','5-'],winds),
  合唱声部:score(['5 6 7 8','3 4 5 6','35 46 57 68']),
  曲式的再现:score(['1 2 3 5','6 4 4 2','1 2 3 5']),
  节奏与节拍:score(['1 1 1 1','1! 1 1! 1','1! 2/ 3/ 5-']),
  中国五声音阶:score(['1 2','3 5','1 2 3 5 6']),
  乐句呼吸:score(['1! 3','3 4 5 6','5 3 1- 0']),
  切分节奏:score(['0/ 3/','1/ 3! 2/','1/ 3! 2/ 5-']),
  民歌与地域:score(['3 2 5','5 6 5 3','3 2 1 2 3-'],winds),
  主题与变奏:score(['1 3 2 5','1/ 3/ 2 5-','13 35 24 57']),
  音乐鉴赏:score(['1! 1 5','3/ 2/ 1 6','5! 3 1-'],winds),
  交响乐队:score(['3 5 6 5','5 3 2 3','1! 0 1! 1/ 1/'],['sawtooth','sine','triangle']),
  合唱的织体:score(['1 2 3 4','1 2 13 24','13 24 35 46']),
  音乐创编:score(['3/ 3/ 5','3/ 3/ 5 3/ 3/ 5','3/ 3/ 5 6 1-']),
  作品比较:score(['1/ 3/ 5/ 3/','1 3 5 3','13- 35-'],winds),
  演出编排:score(['1! 3 5','6/ 5/ 4/ 2/','1! 3 5 8-'],winds),
  对称纹样:petal(false),
  遮挡与空间(a){
    a.move(a.tree(-2,-1.6,0,1.37),1,[0,-1.61,1.33])
    a.tree(.92,-.76,1,.98)
    a.tree(1.84,.12,2,.6)
    a.captions()
  },
  纸的立体造型(a){
    a.box(0,0,-.6,1.93,1.93,.06,cream,0,'底面')
    for(const i of range(4)){
      const g=a.group(0,0,-.6,0,'侧面')
      g.rotation.z=pi/2*i
      const hinge=a.group(.965,0,0)
      hinge.add(a.box(.965,0,0,1.93,1.93,.06,colors[i]))
      g.add(hinge)
      a.animate(i%2+1,t=>hinge.rotation.y=-t*pi/2)
    }
    a.captions()
  },
  构图的主次(a){
    a.size(a.fruit(-.86,.08),3.23)
    for(const i of range(3))a.move(a.fruit(2.9,-.98,1,green),1,[.4+i*.76,-.98])
    a.path([[-4,-1.82],[-4,2],[4,2],[4,-1.82],[-4,-1.82]],cream,2)
    a.captions()
  },
  色彩对比(a){
    for(const [i,pair] of [[red,green],[navy,sky],[blue,0x798599]].entries()){
      for(const j of [0,1])a.move(a.ball(i*3-3,0,0,.86,pair[j],i,a.labels[i]),i,[i*3-3,j?1:-1])
    }
    a.captions()
  },
  近大远小:road(true),
  海报设计(a){
    a.box(0,0,-.71,3.75,4.22,.22,blue,0,'版心')
    a.label('一起植树',[0,1.52],0,.71)
    a.tree(0,-.91,1,.77).position.z=0
    a.label('3 月 12 日 · 校园',[0,-1.41],2,.45)
    a.captions()
  },
  一点透视:road(false),
  中国画用墨(a){
    for(const i of range(6)){
      const m=a.solid(new a.T.ConeGeometry(1.29,2.1+i%3*.6,12),i<3?navy:0xb6ced2,[i*1.41-3.51,-.36+i*.11,-i*.3],i<3?0:1,'山峰')
      a.animate(i<3?0:1,t=>m.scale.y=t)
    }
    for(const i of range(4))a.path([[-3+i,-1+i*.19],[2+i*.47,-1+i*.19]],cream,2,.08,'云雾')
    a.captions()
  },
  版画的反向(a){
    for(const i of range(3)){
      const g=a.group(i*3-3,0,0,i,a.labels[i])
      g.add(a.box(-.6,0,0,.29,2.48,.33,colors[i]),a.box(0,1,0,1.52,.29,.33,colors[i]),a.box(-.16,0,0,1.22,.29,.33,colors[i]))
      a.animate(i,t=>g.rotation.y=(i===0?0:i===1?t:1-t)*pi)
    }
    a.captions()
  },
  标志的简化(a){
    a.tree(-3,-1.49)
    for(const i of [1,2]){
      const g=a.group(i*3-3,0,0,i,'树形标志')
      g.add(a.ball(0,.4,0,.95,green),a.box(0,-.72,0,.36,1.38,.32,cream))
      if(i===2)a.animate(2,t=>g.scale.setScalar(1-.64*t))
    }
    a.captions()
  },
  建筑的节奏(a){
    for(const i of range(7)){
      const x=i*1.23-3.69,s=i===0?0:i<5?1:2
      const h=i<5?2.65:3.52
      a.drum(x,h/2-1.61,0,.33,h,cream,s,'立柱')
      a.box(x,h-1.58,0,.95,.24,.95,gold,s)
      a.box(x,-1.6,0,.96,.24,.96,wood,s)
    }
    a.captions()
  },
  图像解读(a){
    a.ball(1.84,.81,-.72,.92,red,0,'夕阳')
    a.tree(-1.56,-1.68,0,1.2)
    a.path([[0,-1.86],[0,2]],cream,1,.028)
    a.move(a.actor(3,-.94,navy,2,'画中人',.73),2,[-.43,-.94])
    a.captions()
  },
  雕塑的体量(a){
    const g=a.group(0,0,0,0,'雕塑')
    g.add(a.box(0,-1.48,0,3.82,.36,1.71,wood),a.ring(.21,.04,0,1.36,sky,0,'',.24),a.ball(-1.1,.89,.61,.76,gold))
    a.move(a.ball(-3,0,0,.39,red,1,'负空间'),1,[.21,0])
    a.animate(2,t=>g.rotation.y=1.26*t)
    a.captions()
  },
  视觉层次(a){
    for(const i of range(4)){
      const o=a.ball(i*2-3,0,0,1.13-i*.25,i?cream:red,0,'视觉顺序')
      a.move(o,2,[i*2-3,.23-i*.25])
    }
    a.ring(-3,0,0,1.34,gold,1,'重点')
    a.captions()
  },
  传统纹样再设计:petal(true),
  策展主题:gallery(false),
  作品评述:gallery(true),
}
