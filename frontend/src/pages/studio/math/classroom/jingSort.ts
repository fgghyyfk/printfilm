import type { Entry } from './books.ts'
import type { Stage } from './mathLab.ts'
import { penStrokes,strokePath,width,trace } from './letterStrokes.ts'
import { model } from './jingListen.ts'
import { talk } from './pepStories.ts'
import { gold,red,blue,sky,green,cream,range,pi } from './stage.ts'

// 让可移动字母与四线格书写沿用同一套笔画和圆弧。
function glyph(a:Stage,ch:string,x:number,y:number,k:number,c:number,note:string){
  const letter=a.group(x,y,0,0,note)
  for(const {name,points} of penStrokes(ch)){
    const curve=strokePath(a,points,-width(ch)*k/2,0,k)
    const radius=k*(name==='点'?.149:.078)
    if(name!=='点')letter.add(a.solid(new a.T.TubeGeometry(curve,Math.max(8,Math.ceil(curve.getLength()*19)),radius,10,false),c,[0,0,0],0))
    for(const t of name==='点'?[0]:[0,1]){
      const p=curve.getPointAt(t)
      letter.add(a.ball(p.x,p.y,0,radius,c))
    }
  }
  return letter
}
function pair(cap:string,choices:string,word:string,clue:string,tip:string):Entry{
  const low=cap.toLowerCase()
  return talk('圈一对 · '+cap+low,'Letter '+cap+'.|先看左边的大写，点选同名的小写字母。',
    'Find the small letter.|'+clue,word+'.|'+tip,a=>{
      trace(a,cap,-3.128,-.647,1.077,0)
      for(const [i,ch] of [...choices].entries()){
        const x=(i-1)*2.112+2.009,ok=ch===low
        const note=(ok?'同一对':'再观察')+' · '+ch+' · '+clue
        const item=glyph(a,ch,x,-.263,.827,sky,note)
        const rim=a.ring(x,.226,-.176,1.011,cream,0,note,.028)
        a.animate(0,t=>item.rotation.y=(1-t)*.836)
        if(ok){
          a.animate(1,t=>{item.position.y=-.263+.311*Math.sin(pi*t);rim.scale.setScalar(1-.173*t)})
          a.move(item,2,[-1.637,-.647,.052],.628)
          a.animate(2,t=>rim.scale.multiplyScalar(1-t))
          const mark=a.ring(-2.41,.34,.12,1.595,gold,2,note)
          a.animate(2,t=>mark.scale.setScalar(t))
        }else a.animate(2,t=>{item.rotation.y=.984*t;rim.scale.setScalar(1-.48*t)})
      }
    })
}
function colour(a:Stage,letters:string){
  const caps=[...letters].filter(ch=>ch===ch.toUpperCase())
  const lower=[...letters].filter(ch=>ch===ch.toLowerCase())
  for(const [i,ch] of [...letters].entries()){
    const upper=caps.includes(ch)
    const target=(upper?caps:lower).indexOf(ch)
    const group=glyph(a,ch,(i-2.5)*1.404,-.417,.727,cream,ch+(upper?' · 大写标红':' · 小写标蓝'))
    const s=upper?1:2
    a.move(group,s,[(target-1)*2.173,upper?.974:-1.433,.145],upper?.464:-.187)
    a.animate(s,t=>group.traverse(o=>{
      if(o instanceof a.T.Mesh)o.material.color.set(t>.51?(upper?red:blue):cream)
    }))
    const spot=a.ball((target-1)*2.173,upper?.748:-1.724,0,.093,upper?red:blue,s,ch)
    a.animate(s,t=>spot.scale.setScalar(t))
  }
}
function relay(a:Stage,word:string){
  const k=.623
  for(const i of range(4)){
    const x=(i-1.5)*1.79
    for(const j of [0,1]){
      const y=j===0?.667:-1.31
      const ch=j===0?word[i]:word[i].toLowerCase()
      trace(a,ch,x,y,k,j,false,i,4)
      a.rod([x-.751,y-.106,-.1],[x+.751,y-.106,-.1],.021,j?sky:gold,0,ch)
    }
    const link=a.rod([x,.459,0],[x,-.016,0],.035,green,2,'一对')
    a.animate(2,t=>link.scale.y=Math.min(1,Math.max(0,t*4-i)))
  }
}
function sequence(chars:string,order:number[],tip:string,complete:string):Entry{
  return talk('字母归位 · '+chars[0]+' 到 '+chars[3],'Letter '+chars[0]+'.|'+tip,'Letter '+chars[3]+'.|确定这组的最后一对，再想中间两对。',chars.split('').join(' ')+'.|'+complete,a=>{
    const x=(i:number)=>(i-1.5)*2.047
    for(const [i,ch] of [...chars].entries()){
      const s=i===0?0:i===3?1:2
      const from=order.indexOf(i)
      for(const [j,letter] of [ch,ch.toLowerCase()].entries()){
        const item=glyph(a,letter,x(from)+(j?1:-1)*.401,1.006,.597,j?sky:gold,ch+ch.toLowerCase()+' · 字母表第'+(ch.charCodeAt(0)-64)+'位')
        a.move(item,s,[x(i)+(j?1:-1)*.401,-1.176,.234],.237)
      }
      a.rod([x(i)-.79,-1.694,0],[x(i)+.79,-1.694,0],.047,green,s,'按顺序归位')
    }
  })
}
function spell(a:Stage,word:string){
  const item=model(a,word,0,0)
  item.position.y=1.175
  a.animate(0,t=>item.rotation.y=.766*(1-t))
  for(const [i,ch] of [...word].entries()){
    const start=(i+1)%3
    const piece=glyph(a,ch,(start-1)*2.479,-1.172,.804,[sky,green,gold][i],ch+' · 第'+(i+1)+'个')
    a.move(piece,i,[(i-1)*1.151,-1.157,.11],.468)
    a.ball((i-1)*1.151,-1.827,0,.09,gold,i,'按词序')
  }
}
export const jingSort:Entry[]=[
  pair('A','gad','Apple','只看中格，找左边圆、右边竖的字母。','回到苹果的开头。不要选择尾巴垂到下格的那个。'),
  pair('B','hdb','Bye','长竖在左边，圆肚在右边。','在告别声里听开头，把左右方向再看一遍。'),
  pair('C','scg','Cat','找开口朝右的弧线。','猫的英文开头就要用这个字母，留意有没有封口。'),
  pair('D','doq','Dog','右边的长竖伸向上格，不往下伸。','在小狗的名称里认一认。'),
  pair('E','aec','Egg','注意圆弧中间有短横线。','听鸡蛋的开头，找同一对。'),
  pair('F','fhb','Face','顶部有弯钩，还有一小横。','把选出的字母放到脸的英文开头。'),
  pair('G','dgh','Good','有圆圈，尾巴伸到下格。','用它开头表示好。'),
  pair('H','bnh','Hair','左侧长竖从上格下来，右边是拱。','头发的英文以这个字母开头。'),
  talk('字母涂色 · 竖线和点','Mark the big letters red.|先找三个大写字母。','Red goes up.|大写移到上排，染成红色。','Blue goes down.|小写移到下排，看看哪一根竖线上面有点。',a=>colour(a,'AiaIDd')),
  talk('字母涂色 · 弯钩和圆点','Find the small letters.|从混排中找小写。','Big letters in red.|大写先排好。','Small letters in blue.|有圆点而且下端弯曲的那个归到蓝色一排。',a=>colour(a,'JfFjbB')),
  talk('字母涂色 · 长得相像的一对','Letter K.|两条斜线都接在长竖上。','Red for big letters.|找到大写，注意两条斜线的位置。','Blue for small letters.|小写的斜线低一些，看看它们从哪里起笔。',a=>colour(a,'KkLhHl')),
  talk('字母接力 · 起跑线','A B C D.|前四个先写大写。','Small letters next.|下排写同名小写。','Check the pairs.|点一点上下两行，检查有没有遗漏。',a=>relay(a,'ABCD')),
  talk('字母接力 · 从第五个继续','E F G H.|第二段从第五个字母开始。','Write the small ones.|留意哪一笔伸入下格。','Four more pairs.|最后一对左侧有长竖，检查衔接顺序。',a=>relay(a,'EFGH')),
  talk('字母接力 · 终点前的四对','I J K L.|第三段先写大写。','Add the dots.|下排前两个小写都有圆点。','Stop at L.|到第十二对停，逐列读回去。',a=>relay(a,'IJKL')),
  sequence('ABCD',[0,2,3,1],'从字母表开始的第一对找起。','核对带圆肚的两个小写，长竖的方向不同。'),
  sequence('EFGH',[2,3,0,1],'从第五对字母开始。','先读每对的大写，再核对配对的小写。'),
  sequence('IJKL',[3,1,0,2],'前两对的小写上面都有圆点。','带弯钩的一对紧跟在第一对之后。'),
  sequence('MNOP',[2,0,3,1],'找到两座拱桥的小写字母。','这组结束时排到了第十六对。'),
  pair('W','vwu','Water','看起来像双写的尖角，上下转折两次。','水的英文从圆唇开始读。'),
  sequence('WXYZ',[1,0,3,2],'从最后四对的第一对开始。','交叉的两笔排在本组第二，读到字母表结尾。'),
  talk('拼词接力 · 车窗下的三个字母','A bus.|看车窗，先把第一个字母送到左边。','B U S.|按听到的顺序交换后两个位置。','My toy bus.|从左到右读完整的词。',a=>spell(a,'bus')),
  talk('拼词接力 · 笔尖下的三个字母','A pen.|看笔帽和笔尖，先选表示开头音的字母。','P E N.|再听中间的字母名。','My pen.|合起来读时，中间是短元音。',a=>spell(a,'pen')),
]
