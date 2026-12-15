import type { Entry } from './books.ts'
import { type LessonScene,sky,gold,range } from './stage.ts'
import { lips,tongue } from './pinyinTable.ts'
import { trace } from './letterStrokes.ts'

const whole='zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying'.split(' ')
const toneMarks='\u0304\u0301\u030c\u0300'

export function splitSound(py:string){
  const raw=py.normalize('NFD')
  const tone=[...toneMarks].findIndex(mark=>raw.includes(mark))+1
  const plain=raw.replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC')
  if(whole.includes(plain))return {tone,parts:[py],plain}
  const onset=plain.match(/^(zh|ch|sh|.)/)![0]
  const dots='jqx'.includes(onset)&&plain[1]==='u'
  const rhyme=dots?py.slice(1).normalize('NFD').replace('u','u\u0308').normalize('NFC'):py.slice(onset.length)
  const core=plain.slice(onset.length)
  const three=/^(i(a|ao|an|ang|ong)|u(a|ai|o|an|ang))$/.test(core)
  return {tone,parts:three?[onset,rhyme[0],rhyme.slice(1)]:[onset,rhyme],plain}
}

const articulation:Record<string,string>={
  b:'嘴唇闭起来再轻轻打开',p:'双唇一开，送出一股气',m:'闭上嘴唇，让气从鼻子出来',f:'上牙轻碰下唇，让气擦出来',
  d:'舌尖抵住上齿龈再轻轻放开',t:'舌尖从上齿龈放开时送出一股气',n:'舌尖抵住上齿龈，气从鼻子走',l:'舌尖抵住上齿龈，气从舌头两侧走',
  g:'舌面后部抬起再轻轻放开',k:'舌面后部抬起，放开时送出一股气',h:'舌面后部靠近软腭，留缝出气',
  j:'舌面前部抬起再轻轻放开',q:'舌面前部抬起，放开时送气',x:'舌面前部靠近硬腭，气从缝里擦出来',
  z:'舌尖平伸，靠近上门牙背再轻轻放开',c:'舌尖平伸，靠近上门牙背，放开时送气',s:'舌尖平伸，让气从窄缝里擦出来',
  zh:'舌尖翘起，抵住硬腭前端再轻轻放开',ch:'舌尖翘起，放开时送出一股气',sh:'舌尖翘起，留一道窄缝出气',r:'翘起舌尖，发声时喉咙微微振动',
  y:'嘴角先向两边展开',w:'嘴唇先拢圆向前伸',
}
const finish:Record<string,string>={
  a:'把嘴张大',o:'嘴唇拢圆',e:'嘴角稍稍展开',i:'嘴角向两边拉开',u:'嘴唇拢圆向前伸',ü:'像读鱼那样圆唇',
  ai:'从大口滑向扁口',ei:'从半开口滑向扁口',ui:'嘴形从圆变扁',ao:'先张大嘴，再慢慢收圆',ou:'圆唇逐渐收紧',iu:'从扁口滑向圆唇',ie:'从扁口滑向半开口',üe:'从圆唇滑向半开口',
}
const wholeTip:Record<string,string>={
  yi:'嘴角向两边展开',wu:'嘴唇拢圆向前伸',yu:'舌位靠前，双唇拢圆',yuan:'先圆唇再张开，舌尖收尾',yin:'先展唇，最后舌尖抵住上齿龈',yun:'先圆唇，最后舌尖抵住上齿龈',
}
const pitchWords=['高而平稳','从低处向上扬','单独读时先降后升','从高处往下落']

export function blend(py:string,word:string,look:string,practice:string,scene:LessonScene):Entry{
  const {tone,parts,plain}=splitSound(py)
  const intact=parts.length===1
  const [onset,glide]=parts
  const phone=intact?plain:onset
  const end=parts.at(-1)!.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC')
  const close=finish[end]??(end.endsWith('ng')?'最后抬起舌面后部':'最后舌尖抵住上齿龈')
  const join=parts.length===3?({i:'迅速带过扁口的介音',u:'迅速带过圆唇的介音',ü:'介音读鱼的韵母，写时省掉两点'}[glide]):'接上韵母'
  const tip=intact?(wholeTip[plain]??articulation[plain.slice(0,-1)])+'。这个音节要整体读。':
    articulation[onset]+'，'+join+'，'+close+'。'+('jqx'.includes(onset)&&plain[1]==='u'&&parts.length===2?'写时两点省去，读音不变。':'')
  const key='第'+'一二三四'[tone-1]+'声'
  return ['带调拼读 · '+py+' '+word,'看图 '+look,(intact?'整体读 ':parts.length===3?'三拼 ':'两拼 ')+tip,
    '跟读 '+key+'，'+pitchWords[tone-1]+'。'+practice,a=>{
      scene(a)
      if(['b','p','m','f','y','w','yi','wu','yu','yuan'].includes(phone))lips(a,phone,end)
      else tongue(a,phone)
      const terms=parts.join('  ·  ')
      const split=a.label(terms,[-2.26,2.08,.21],0,Math.min(.74,6.82/terms.length),'#8fe9ff')
      a.actions.push(s=>split.visible=s<2)
      // 拖到第三步时，分开的部件换成连写的音节，保留实际的声调位置。
      trace(a,py,-2.23,1.81,Math.min(.67,3.47/(py.length*1.13)),2)
      const at=(t:number)=>[-3.72+2.86*t,-1.67+[.62,.67*t,2.43*(t-.43)**2,.75*(1-t)][tone-1],.31]
      a.path(range(48).map(i=>at(i/47)),sky,2,.044,key)
      const cursor=a.ball(0,0,0,.125,gold,2,key)
      a.animate(2,t=>cursor.position.fromArray(at(t)))
      a.captions([word,parts.length===3?'三拼':intact?'整体读':'两拼',py])
    }]
}
