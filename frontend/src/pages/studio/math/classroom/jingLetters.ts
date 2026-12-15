import type { Entry } from './books.ts'
import { type LessonScene,sky,green,gold,pi,range } from './stage.ts'
import { trace } from './letterStrokes.ts'
import { object as picture } from './pepListening.ts'
import { talk } from './pepStories.ts'
import { face } from './pepZoo.ts'
import { tool } from './jingSchool.ts'
import { snack } from './jingFruit.ts'
import { meal } from './jingFood.ts'
import { doll } from './jingToys.ts'

function example(a:Parameters<LessonScene>[0],word:string){
  const x=2.56,y=.98
  if(word==='doll')return doll(a,x,y,0)
  if(['apple','milk','juice','tea','lemon'].includes(word))return a.size(snack(a,word,x,y,0),1.21)
  if(['egg','fish'].includes(word))return meal(a,word,x,y,0)
  if(['pen','ruler'].includes(word))return tool(a,word,x,y,0)
  if(word==='cat')return face(a,word,x,y,0)
  const g=a.size(picture(a,word,x),.94)
  g.position.y=y
  return g
}

function pair(upper:string,other:string,word:string,meaning:string,hint:string,phrase:string):Entry{
  const c=upper.toLowerCase(),at=word.indexOf(c)
  return talk('字母配对 · '+upper+c+' · '+word,'Letter '+upper+'|跟着粉笔写大写。点下方两枚圆章中配对的小写字母。',
    word+'|听一听，图中是'+meaning+'。'+hint+'看看单词里哪里空着。',
    phrase+'|看圆章嵌进第'+(at+1)+'个位置。用小写字母补好这个词，再读一次。',a=>{
      for(const j of range(4))a.rod([-4.26,2.38-j*.95,-.23],[-.31,2.38-j*.95,-.23],.015,0x4f918b,0,'第'+(j+1)+'线')
      trace(a,upper,-3.23,.48,.95,0)
      trace(a,c,-1.21,.48,.95,1)
      const obj=example(a,word)
      a.animate(1,t=>obj.rotation.y=.49*Math.sin(2*pi*t))
      const px=(i:number)=>2.48+(i-(word.length-1)/2)*.64
      for(const [i,ch] of [...word].entries()){
        if(i===at)a.rod([px(i)-.24,-1.45,0],[px(i)+.24,-1.45,0],.04,gold,1,'缺少哪个字母？')
        else a.label(ch,[px(i),-1.09],1,.8)
      }
      const options=upper.charCodeAt(0)%2?[other,c]:[c,other]
      for(const [i,ch] of options.entries()){
        const correct=ch===c
        const note=(correct?'配对正确':'再看字形')+' · '+ch+' · '+hint
        const seal=a.group(-3.23+i*2.02,-1.17,.13,0,note)
        const disc=a.drum(0,0,0,.48,.15,i?green:sky)
        disc.rotation.x=pi/2
        seal.add(disc,a.ring(0,0,.08,.46,gold,0,'',.034))
        const mark=a.label(ch,[seal.position.x,-1.17,.25],0,.81,'#102c3e')
        mark.userData.note=note
        if(correct){
          a.move(seal,2,[px(at),-1.09],.54)
          const scale=mark.userData.scale
          a.animate(2,t=>{
            mark.position.copy(seal.position);mark.position.z+=.12
            seal.scale.setScalar(1-.37*t);mark.scale.copy(scale).multiplyScalar(1-.14*t)
          })
        }
      }
    })
}
export const lettersJT:[string,Entry[]][]=[
  ['Unit 1',[
    pair('A','c','apple','苹果','小写的圆弧靠着右边的小竖。','an apple'),
    pair('B','d','bus','公共汽车','小写长竖在左，右下有一段弧。','a bus'),
    pair('C','o','cat','猫','小写的弧向右开口。','a cat'),
    pair('D','b','doll','玩偶','小写长竖在右边。','a doll'),
  ]],
  ['Unit 2',[
    pair('E','c','egg','鸡蛋','小写从中间的一小横开始。','an egg'),
    pair('F','t','fish','鱼','小写顶部向右弯。','a fish'),
    pair('G','q','grapes','葡萄','小写的尾巴向左弯进下格。','some grapes'),
    pair('H','n','hat','帽子','小写左边的竖伸入上格。','a hat'),
  ]],
  ['Unit 3',[
    pair('I','j','ink','墨水','小写短竖在中格，上方有点。','some ink'),
    pair('J','i','juice','果汁','小写下端伸入下格并向左弯。','some juice'),
    pair('K','h','key','钥匙','小写长竖右边连两条斜线。','a key'),
    pair('L','i','lemon','柠檬','小写有一根高高的竖，上面没有点。','a lemon'),
  ]],
  ['Unit 4',[
    pair('M','n','milk','牛奶','小写有两个相邻的拱。','some milk'),
    pair('N','m','nose','鼻子','小写只有一个拱。','my nose'),
    pair('O','c','octopus','章鱼','小写是一个闭合的圆。','an octopus'),
    pair('P','q','pen','钢笔','小写长竖在左边，伸进下格。','a pen'),
  ]],
  ['Unit 5',[
    pair('Q','p','queen','女王','小写长竖在圆圈右边，向下伸。','a queen'),
    pair('R','n','ruler','直尺','小写右边的短弧没有落到底。','a ruler'),
    pair('S','z','sun','太阳','小写像两段弧线接在一起。','the sun'),
    pair('T','f','tea','茶','小写的竖从上面落下，向右收笔。','some tea'),
    pair('U','v','umbrella','伞','小写底下是圆弧。','an umbrella'),
  ]],
  ['Unit 6',[
    pair('V','u','van','厢式车','小写两条斜线在下端形成尖角。','a van'),
    pair('W','v','water','水','小写有两个朝下的尖角。','some water'),
    pair('X','y','fox','狐狸','小写两条斜线交叉，都留在中格。','a fox'),
    pair('Y','v','monkey','猴子','小写右边的斜线一直伸到下格。','a monkey'),
    pair('Z','s','zip','拉链','小写上下都是横，中间用斜线连起来。','a zip'),
  ]],
]
