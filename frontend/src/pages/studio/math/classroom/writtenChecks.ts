import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {paper} from './writtenLab.ts'
import {sky,gold,green,red,cream,navy,wood,range} from './stage.ts'

type Sum=[number,number]
function text([x,y]:Sum){return y?x+(y<0?' − ':' + ')+Math.abs(y):String(x)}
function read([x,y]:Sum){return y?x+(y<0?'减':'加')+Math.abs(y)+'得'+(x+y):'直接看数'+x}
export function compare(left:Sum,right:Sum,reason:string):Entry{
  const u=left[0]+left[1],v=right[0]+right[1],sign=u<v?'<':u>v?'>':'='
  return ['两边各算一次 · '+text(left)+' ○ '+text(right),'左边 '+read(left)+'。','右边 '+read(right)+'。','比较 '+reason+'，所以填'+(u<v?'小于号':u>v?'大于号':'等号')+'。',a=>{
    for(const [side,[x,y]] of [left,right].entries()){
      const px=side?2.315:-2.315
      a.label(text([x,y]),[px,2.471],side,.427)
      for(const i of range(Math.max(x,x+y))){
        const moved=i>=Math.min(x,x+y)
        const h=1.977-.385*Math.floor(i/10),w=px+(i%10-4.5)*.382
        const bead=a.box(w,h,0,.343,.341,.37,moved?(y>0?green:red):side?gold:sky,side,moved?y>0?'加上的一个':'减去的一个':'留下的一个')
        if(moved)a.animate(side,t=>{
          const k=y>0?t:1-t
          bead.scale.setScalar(k)
          bead.position.z=.541*(1-k)
        })
        if(i>=Math.min(u,v)&&i<x+y){
          const mark=a.ring(w,h,.242,.209,cream,2,'多出来的部分',.026)
          a.animate(2,t=>mark.scale.setScalar(t))
        }
      }
      const line=a.rod([px-1.878,-1.78,.17],[px+1.878,-1.78,.17],.027,side?gold:sky,2,'每整排有十个')
      a.animate(2,t=>line.scale.y=t)
    }
    a.label(sign,[0,.24,.39],2,.582)
    result(a,u+' '+sign+' '+v)
  }]
}
const packs:Sum[][]=[
  [[31,29],[23,29],[13,47],[28,3],[18,19]],
  [[41,29],[43,26],[46,42]],
  [[70,-28],[90,-44],[81,-33],[94,-39],[66,-17],[72,-13],[90,-39],[62,-23],[71,-19]],
]
function post(a:Stage,pairs:Sum[],index:number){
  const [x,y]=pairs[index],n=x+y
  const deck=pairs.map(([u,v],i)=>{
    const g=a.group((i-(pairs.length-1)/2)*.964,1.969,0,0,(u+v>50?'超过五十':'不足五十')+' · '+(u+v))
    g.add(a.box(0,0,0,.901,.64,.167,i===index?gold:cream))
    const sprite=a.label(u+(v>0?'+':'−')+Math.abs(v),[g.position.x,1.969,.117],0,.244,'#163246')
    return [g,sprite]
  })
  for(const d of [-1,1]){
    const x=d*3.17
    a.box(x,-.808,-.26,2.042,1.184,.71,wood,0,d<0?'比五十大':'比五十小')
    a.box(x,-.27,.169,1.82,.14,.11,cream,0,'投入口')
    a.label(d<0?'> 50':'< 50',[x,-.842,.28],0,.452)
  }
  for(const i of range(Math.max(50,n))){
    const x=(i%10-4.5)*.321,y=1.221-Math.floor(i/10)*.34
    const ball=a.ball(x,y,0,.133,i>=n?navy:i<50?sky:gold,1,i>=n?'不满五十':i<50?'前五排':'超过五十的')
    a.animate(1,t=>ball.scale.setScalar(Math.min(1,Math.max(0,t*Math.max(50,n)-i))))
  }
  a.rod([-1.625,-.313,.12],[1.625,-.313,.12],.023,red,1,'五排就是五十')
  deck[index].forEach((piece,i)=>a.move(piece,2,[n>50?-3.17:3.17,.29,.31+i*.127],.39))
  result(a,x+(y<0?' − ':' + ')+Math.abs(y)+' = '+n+(n>50?' > ':' < ')+'50')
}
function classify(i:number):Entry{
  const choices=packs[i]
  return adjust('按五十分箱 · '+['一位或两位数相加','两位数相加再归类','退位减法先算清'][i],['第几张卡',1,choices.length,i===0?4:i===1?1:7],['拿一张','数整排','投箱'],n=>{
    const pair=choices[n-1],v=pair[0]+pair[1]
    return {steps:['挑第'+n+'张，把得数比五十大的送到左边，比五十小的送到右边。',read(pair)+'，每排十颗，红线前的五排合起来是五十。',v+(v>50?'比五十多'+(v-50)+'，送到左边。':'比五十少'+(50-v)+'，送到右边。')],demo:a=>post(a,choices,n-1)}
  })
}
function undo(x:number,y:number):Entry{
  const z=x+y
  return ['把加法倒过来验算 · '+x+' 加 '+y,'合起来 '+x+'个蓝珠和'+y+'个金珠合起来有'+z+'个。','先拿走蓝珠 '+z+'减'+x+'等于'+y+'，只剩金珠。','换一种拿法 先放回蓝珠，再拿走金珠，'+z+'减'+y+'等于'+x+'。',a=>{
    for(const i of range(z)){
      const first=i<x,px=(i%16-7.5)*.49,h=1.97-Math.floor(i/16)*.62
      const bead=a.ball(px,h,0,.208,first?sky:gold,0,first?'第一个加数':'第二个加数')
      a.actions.push((s,t)=>{
        const f=first?(s===1?t:s===2?Math.max(0,1-2*t):0):s===2?Math.max(0,2*t-1):0
        bead.position.z=f*1.49
        bead.scale.setScalar(1-f)
      })
      if(i%16===0)a.box(0,h,-.28,7.989,.59,.14,navy,0,'合起来的一排')
    }
    a.label(z+' − '+x+' = '+y,[-2.27,-2.131],1,.469)
    a.label(z+' − '+y+' = '+x,[2.27,-2.131],2,.469)
  }]
}
export function drill(title:string,exercises:Sum[],hint:string):Entry{
  return adjust('竖式练习 · '+title,['第几题',1,exercises.length,1],['对齐','先算个位','再算十位'],n=>{
    const [x,y]=exercises[n-1],z=x+y
    const u=x%10,v=y%10,k=u+v
    const carry=k<0?-1:k>=10?1:0
    const ones=y<0?(k<0?'拆一个十，用'+(u+10):'用'+u)+'减'+Math.abs(v)+'得'+z%10+'。':
      u+'加'+v+'得'+k+(carry?'，写'+z%10+'进一。':'，直接写下。')
    const tens=Math.floor(x/10)+(carry<0?-1:0)
    const op=(y<0?'减':'加')+Math.floor(Math.abs(y)/10)
    return {steps:['第'+n+'题，'+hint+'，把个位和个位对齐。',ones,(carry<0?'退过一，还剩':'从')+tens+'个十'+op+'个十'+(carry>0?'，再加进来的一':'')+'，结果是'+z+'。'],
      demo:a=>{
        paper(a,x<10&&y>0?y:x,x<10&&y>0?x:y,x<10&&y>0)
        const guide=a.ring(-1.46,1.26,.195,.419,green,0,'个位和个位对齐',.029)
        a.move(guide,1,[-1.46,-.92,.195])
        const marker=a.ring(-2.58,1.26,.161,.419,gold,2,'十位和十位对齐',.028)
        a.move(marker,2,[-2.58,-.92,.161])
      }}
  })
}
export const writtenChecks:Entry[]=[
  compare([4,38],[40,38],'同样加三十八，四比四十小'),
  compare([76,21],[99,-5],'九十七比九十四多三'),
  compare([67,9],[69,7],'一个加数多二，另一个少二，和没变'),
  compare([57,-5],[38,17],'五十二和五十五十位相同，个位二比五小'),
  compare([25,47],[35,35],'七十二比七十大二'),
  compare([83,-3],[83,-8],'从相同的数里减，减得少的差反而大'),
  compare([53,13],[66,0],'左边的和也是六十六'),
  compare([42,-18],[34,0],'左边退位以后十位是二，二十四小于三十四'),
  compare([60,0],[54,4],'五十八还差二才到六十'),
  compare([46,-7],[41,0],'三十九小于四十一，不能忘了十位已经退一'),
  compare([72,9],[73,0],'个位满十进一后，和比七十三大'),
  compare([52,0],[28,34],'右边的和是六十二，比五十二多十'),
  classify(0),classify(1),classify(2),
  undo(49,7),undo(62,30),undo(16,78),undo(35,48),
  drill('两位数的个位会不会进位',[[45,24],[28,33],[41,27],[46,24],[37,16],[23,32],[42,28]],'先对照散棒和整捆'),
  drill('两个加数都要看清',[[48,24],[36,63],[29,43],[46,47],[74,16],[54,19]],'看清下面的两位数'),
  drill('一位加数在上或在下',[[7,64],[55,7],[8,44]],'一位数写在个位'),
  drill('上下两数卡片求和',[[47,38],[21,69],[3,56],[16,25],[75,7],[83,13],[34,59]],'合并卡片上下两个数'),
  drill('个位不够减时先拆捆',[[51,-36],[70,-18],[87,-49],[74,-9]],'先判断个位够不够减'),
  drill('不退位的两位数相减',[[56,-34],[39,-23],[74,-34],[99,-14],[57,-26]],'上下的十位也要对齐'),
  drill('退位后再检查十位',[[43,-29],[72,-27],[61,-3],[54,-16]],'个位不够时给十位点个点'),
  drill('小棒算式分进位和不进位',[[32,13],[28,13],[26,47]],'把两个加数按位写好'),
  drill('小棒算式分退位和不退位',[[43,-13],[32,-13]],'这组都要减十三'),
  drill('复习先看运算符号',[[63,18],[72,-38],[35,58],[56,-17],[69,27],[88,-64],[43,-25],[36,54]],'先看加号还是减号'),
  drill('固定加三十六',[[4,36],[60,36],[19,36]],'加数三十六不变'),
  drill('固定减十八',[[28,-18],[37,-18],[46,-18]],'每题都要减去十八'),
  drill('说清进位的一和退位的点',[[38,26],[42,-23]],'留意十位旁边的小记号'),
]
