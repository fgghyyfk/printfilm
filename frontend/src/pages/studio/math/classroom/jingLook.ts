import type { Stage } from './mathLab.ts'
import type { Entry } from './books.ts'
import { gold,sky,red,green,blue,cream,pi,range } from './stage.ts'
import { portrait } from './jingFace.ts'
import { talk } from './pepStories.ts'
import { floorMark } from './pepMotion.ts'

function piece(part:'hair'|'mouth'|'ear'|'eye'|'nose',name:string,hint:string){
  const own=part==='nose'?'his':'my'
  return talk('听词拼头像 · '+name,'This is '+own+' '+part+'.|先听要拼回去的部位，点选左右两件中的一件。',
    part+'.|'+hint,'Look at '+own+' '+part+'.|'+(own==='my'?'说自己的身体部位，名词前用表示我的那个词。':'听清这是他的鼻子。换成自己的鼻子时，前面的小词要变。'),a=>{
      const target=portrait(a,0,.04,0)
      const spare=portrait(a,0,0,0)
      spare.g.visible=false
      a.actions.push(()=>spare.g.visible=false)
      const right=part==='eye'||part==='hair'
      const other={eye:'ear',ear:'eye',nose:'mouth',mouth:'nose',hair:'mouth'}[part]
      const at=(p:typeof target,which:string)=>which==='eye'?p.eyes[0]:which==='ear'?p.ears[1]:which==='nose'?p.nose:which==='mouth'?p.mouth:p.hair
      for(const ok of [true,false]){
        const which=ok?part:other
        const x=(ok===right?1:-1)*3.01
        const note=(ok?'拼对了':'再听听')+' · '+which+' · '+hint
        const group=a.group(x,.24,0,0,note)
        const obj=at(ok?target:spare,which)
        const dest=obj.position.clone()
        dest.y+=.04
        dest.z+=which==='hair'?0:.024
        const offset=which==='hair'?.71:0
        group.add(obj)
        obj.position.set(0,-offset,0)
        const scale=which==='hair'?.83:which==='ear'?2.65:3.53
        a.size(group,scale)
        const rim=a.ring(x,.24,-.47,1.15,ok===right?sky:gold,0,note,.035)
        a.animate(0,t=>group.rotation.y=(1-t)*.92)
        if(ok){
          a.animate(1,t=>{
            group.scale.setScalar(scale+(1-scale)*t)
            group.position.set(x+(dest.x-x)*t,.24+(dest.y+offset-.24)*t,dest.z*t+.62*Math.sin(pi*t))
            rim.scale.setScalar(1-t)
          })
          const halo=a.ring(dest.x,dest.y+offset,1.39,which==='hair'?.81:.42,green,2,note)
          a.animate(2,t=>halo.scale.setScalar(.71+.29*t))
        }else a.animate(1,t=>group.scale.setScalar(scale*(1-.39*t)))
      }
    })
}
type Profile={height:number,hair?:boolean,eyes?:boolean,ears?:boolean,nose?:'small'|'big',mouth?:boolean}
function student(a:Stage,x:number,p:Profile,c:number,note:string){
  const body=a.group(x,-1.63,0,0,note)
  const h=p.height
  const {g,ears,nose,mouth}=portrait(a,0,h,0,!!p.hair,!!p.eyes)
  nose.scale.setScalar(p.nose==='small'?.55:p.nose==='big'?2.12:1)
  mouth.scale.setScalar(p.mouth?.54:1)
  if(p.ears)for(const ear of ears)ear.scale.set(1.65,1.81,1.49)
  g.scale.setScalar(.638)
  body.add(g,a.drum(0,h*.613,0,.386,h*.376,c))
  for(const d of [-1,1]){
    body.add(a.drum(d*.195,h*.248,0,.151,h*.455,blue),a.box(d*.195,.084,.047,.344,.168,.471,cream),
      a.rod([d*.35,h*.755,0],[d*.63,h*.508,.13],.109,c),a.ball(d*.63,h*.508,.13,.129,cream))
  }
  return body
}
function find(a:Stage,list:Profile[],target:number,clue:string){
  const x=(i:number)=>2.84*(i-1)
  const high=list[target].height-1.63
  for(const i of range(3)){
    const ok=i===target
    const note=(ok?'找对了':'再比较')+' · '+clue
    const figure=student(a,x(i),list[i],[green,gold,red][i],note)
    a.animate(0,t=>figure.rotation.y=(1-t)*(i===1?-.71:.86))
    const rule=a.rod([x(i)-.89,-1.66,0],[x(i)-.89,list[i].height-.79,0],.029,sky,1,note)
    const top=rule.position.y
    a.animate(1,t=>{rule.scale.y=t;rule.position.y=-1.66+(top+1.66)*t})
    if(!ok)a.animate(2,t=>figure.rotation.y=(i-1.46)*.82*t)
  }
  const ring=a.ring(x(target),high,1.27,.994,gold,2,clue)
  a.animate(2,t=>ring.scale.setScalar(.15+.85*t))
  floorMark(a,x(target),-1.65,.763,2,clue,green)
}
const small={height:1.764,mouth:true,nose:'small'} as const
const long={height:2.524,hair:true,eyes:true,nose:'small'} as const
const tall={height:3.021,ears:true}
export const jingLook:Entry[]=[
  piece('mouth','嘴','弧线在鼻子下方，读嘴的末尾时舌尖轻轻靠近上下齿之间。'),
  piece('hair','头发','看头部上方。这里把头发当作整体来说。'),
  piece('ear','耳朵','耳朵在脸的侧面。听的时候和眼睛分开。'),
  piece('eye','眼睛','眼睛在鼻子两旁。指一只时读单数。'),
  piece('nose','鼻子','鼻子在脸的中间，留意末尾振动的声音。'),
  talk('按三条线索编号 · 第一位','He is short.|先看个子。','A small nose.|比较两位个子矮的同学，哪位鼻子更小？','A small mouth too.|最后核对嘴巴，点出三条都符合的同学。',a=>find(a,[{height:1.764,ears:true},small,tall],1,'个子矮，鼻子和嘴都小')),
  talk('按三条线索编号 · 第二位','She has long hair.|先保留两位长发同学。','She has big eyes.|再找大眼睛。','A small nose too.|点出长发、大眼睛、小鼻子的同学。',a=>find(a,[long,small,{height:2.524,hair:true,nose:'big'}],0,'长发、大眼睛、小鼻子')),
  talk('按三条线索编号 · 第三位','He is tall.|先按身高缩小范围。','Short hair.|注意这个词现在说的是头发。','He has big ears.|点出高个子、短头发、耳朵大的同学。',a=>find(a,[{height:3.021,hair:true},small,tall],2,'高个子、短发、大耳朵')),
  talk('介绍朋友先后说了什么','Her name is Lisa.|先听名字，接下来会告诉你她的样子。','She is tall.|身高是一条线索。','Long hair and big eyes.|还要有长发和大眼睛，点出符合介绍的画像。',a=>find(a,[{height:2.984,eyes:true},{...long,height:2.984},long],1,'个子高，有长发和大眼睛')),
  talk('短头发和个子矮怎么分','She has short hair.|找短发，先排除长发。','She is short.|同一个词出现在这里，说的是身高。','Big eyes too.|点出矮个子、短发、大眼睛的同学。',a=>find(a,[{...small,eyes:true},{...small,hair:true},{...tall,eyes:true}],0,'头发短，个子矮，眼睛大')),
  talk('阅读线索 · 我有和他有','I have big eyes.|第一人称介绍自己的眼睛。','I am short.|再说身高。','He has big eyes.|换同伴来介绍，留意表示有的词怎么变。',a=>find(a,[small,long,{height:1.85,eyes:true}],2,'找矮个子和大眼睛')),
  talk('阅读线索 · 一只鼻子和两只耳朵','Big ears.|成对的耳朵，听末尾的复数音。','A big nose.|一个鼻子，开头多了一个小词。','He has both.|点选耳朵和鼻子都大的画像。',a=>find(a,[tall,{...tall,nose:'big'},{height:2.03,nose:'big'}],1,'两只耳朵大，鼻子也大')),
  talk('阅读线索 · 身高前用哪个词','A tall friend.|听表示身高的词。','He is tall.|先看脚下的基准线，再比较高度。','Who is tall?|点出高个子，介绍身高要用表示是的词。',a=>find(a,[tall,{height:1.91,eyes:true},small],0,'身高高')),
  talk('复习二 · 从朋友的名字读到外貌','Jiaming is my friend.|先确定这一段在介绍谁。','Short hair and big eyes.|先找短发和大眼睛。','He is tall.|再核对身高。描述朋友时三条都不能漏。',a=>find(a,[{...long,height:3.049},{height:1.91,eyes:true},{height:3.049,eyes:true}],2,'短发、大眼睛、高个子')),
]
