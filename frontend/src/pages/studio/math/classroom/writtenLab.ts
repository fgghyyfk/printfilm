import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,red,range,green,wood,cream,navy,pi } from './stage.ts'

const tens=(n:number)=>Math.floor(n/10)
// 左侧保留竖式，右侧按十根一捆演示进位和退位。拆开的十根与原捆交替显示。
export function paper(a:Stage,x:number,b:number,reverse=false){
  const add=b>0,y=Math.abs(b),answer=x+b
  const carry=tens(answer)-tens(x)-(add?1:-1)*tens(y)
  const u=x%10,v=y%10
  a.box(-2.46,.26,-.44,3.5,4.14,.15,0x245451,0,'同一数位上下对齐')
  a.label('十',[-2.58,1.98],0,.39,'#ffd579')
  a.label('个',[-1.46,1.98],0,.39,'#76e8ff')
  for(const [j,n] of (reverse?[y,x]:[x,y]).entries()){
    if(n>=10)a.label(String(tens(n)),[-2.58,1.26-.89*j],0,.65)
    a.label(String(n%10),[-1.46,1.26-.89*j],0,.65)
  }
  a.label(add?'+':'−',[-3.65,.37],0,.59)
  a.box(-2.49,-.19,0,2.99,.051,.09,cream,0,'从个位开始算')
  a.box(-1.46,.42,-.22,.88,3.74,.12,0x367b84,0,'个位这一列')
  a.label(String(answer%10),[-1.46,-.92],1,.67,'#9eedff')
  if(!add&&v===0)a.ring(-1.46,.37,.14,.381,green,1,'个位减零，原来的数不变')
  if(carry===1){
    a.label('1',[-2.14,.18],1,.32,'#ffe179')
    a.ring(-2.14,.18,.15,.204,gold,1,'进到十位的一个十',.031)
  }
  if(carry===-1)a.ball(-2.53,1.69,.1,.072,red,1,'十位已借出一个十')
  if(answer>=10)a.label(String(tens(answer)),[-2.58,-.92],2,.67,'#ffe179')
  a.box(-2.58,.48,-.22,.84,3.63,.12,0x776238,2,'十位这一列')
  const count=add?tens(x)+tens(y):tens(x)
  for(const i of range(count)){
    const px=.33+i%5*.734,py=1.68-Math.floor(i/5)*1.22
    const g=a.group(px,py,0,i<tens(x)?0:2,'一个十')
    for(const k of range(10))g.add(a.drum(k%5*.095-.19,0,Math.floor(k/5)*.1,.044,.92,i<tens(x)?gold:green))
    g.add(a.box(0,0,.06,.54,.18,.24,wood))
    if(carry<0&&i===count-1)a.animate(1,t=>{g.scale.setScalar(1-t)})
    else if(!add&&i>=tens(answer))a.animate(2,t=>{g.position.y=py+.52*t;g.scale.setScalar(1-t)})
    else if(i>=tens(x))a.animate(2,t=>{g.scale.setScalar(t)})
  }
  const ones=u+(add?v:carry<0?10:0)
  for(const i of range(ones)){
    const px=.14+(i%10)*.411,py=-.62-Math.floor(i/10)*.922
    const stick=a.drum(px,py,0,.106,.736,i<u?sky:carry<0?gold:green,i<u?0:1,'一个一')
    if(i>=u)a.animate(1,t=>{stick.position.set(px,py+1.28*(1-t),0);stick.scale.setScalar(Math.min(t*3,1))})
    if(!add&&i>=answer%10)a.animate(1,t=>{stick.scale.setScalar(Math.min(i<u?1:t*3,1,2*(1-t)))})
    if(carry>0){
      if(i<u)a.animate(1,()=>{stick.position.set(px,py,0);stick.scale.setScalar(1)})
      if(i<10){
        const tx=.33+count%5*.734,ty=1.68-Math.floor(count/5)*1.22
        a.animate(2,t=>{
          if(!t)return
          stick.position.set(px+(tx+i%5*.095-.19-px)*t,py+(ty-py)*t,Math.floor(i/5)*.1*t)
          stick.scale.set(1-.58*t,1+.25*t,1-.58*t)
        })
      }else a.animate(2,t=>{if(t)stick.position.set(px,py+.922*t,.12*t)})
    }
  }
  if(carry>0)a.box(.33+count%5*.734,1.68-Math.floor(count/5)*1.22,.075,.57,.18,.24,red,2,'新的一捆')
  result(a,(reverse?y:x)+(add?' + ':' − ')+(reverse?x:y)+' = '+answer)
}
export function twoSteps(a:Stage,x:number,y:number,z:number){
  const initial=x,mid=x+y,end=mid+z
  for(const [i,n] of [initial,mid,end].entries()){
    const x0=(i-1)*2.92
    for(const j of range(n)){
      const g=a.box(x0+(j%10-4.5)*.241,-1.52+Math.floor(j/10)*.36,0,.219,.327,.27,[sky,gold,green][i],i,'第'+(j+1)+'格')
      a.animate(i,t=>{g.scale.setScalar(Math.max(0,Math.min(1,t*n-j)))})
    }
    a.label(String(n),[x0,2.17],i,.48)
    if(i)a.label([y,z][i-1]>0?'＋':'−',[x0-1.43,1.64],i,.36)
  }
  result(a,x+(y>0?' + ':' − ')+Math.abs(y)+' − '+Math.abs(z)+' = '+end)
}
function target(a:Stage,n:number){
  const outer=[98,71,80,91],inner=[9,29,36,18],hit=outer[n-1]-62
  for(const i of range(4)){
    const q=i*pi/2
    const x=3*Math.cos(q),y=1.84*Math.sin(q)+.29
    const z=1.51*Math.cos(q+.45),w=1.04*Math.sin(q+.45)+.29
    a.ring(x,y,.1,.412,i===n-1?gold:sky,0,'外圈 '+outer[i])
    a.label(String(outer[i]),[x,y,.15],0,.38)
    a.ball(z,w,0,.36,inner[i]===hit?green:navy,1,inner[i]===hit?'答对了 · 相差六十二':'再比较一下')
    a.label(String(inner[i]),[z,w,.41],1,.36)
    if(hit===inner[i]){
      const angle=(n-1)*pi/2
      a.rod([3*Math.cos(angle),1.84*Math.sin(angle)+.29,-.11],[z,w,-.11],.044,cream,2,'差相同的一对')
    }
  }
  result(a,outer[n-1]+' − '+hit+' = 62')
}
function stamps(a:Stage,n:number){
  const data=[31,22,25,16],names=['风景','人物','动物','建筑']
  for(const [j,k] of data.entries()){
    const x=(j-1.5)*1.99
    const name=a.label(names[j],[x,2.16],0,.38)
    if(Math.floor(j/2)===n-1)a.move(name,2,[(j%2-.5)*2.04,2.16])
    else a.animate(2,t=>{name.scale.setScalar(1-t)})
    for(const i of range(k)){
      const px=x+(i%5-2)*.319,py=1.64-Math.floor(i/5)*.455
      const g=a.group(px,py,0,0,names[j]+'邮票')
      g.add(a.box(0,0,0,.288,.41,.066,cream),a.box(0,0,.042,.22,.31,.034,[sky,red,gold,green][j]))
      if(Math.floor(j/2)!==n-1)a.animate(1,t=>g.scale.setScalar(1-.8*t))
      else a.move(g,2,[(j%2-.5)*2.04+(i%5-2)*.326,py,.32],.146)
    }
    const val=a.label(String(k),[x,-1.63],1,.37)
    if(Math.floor(j/2)===n-1)a.move(val,2,[(j%2-.5)*2.04,-1.63])
    else a.animate(2,t=>{val.scale.setScalar(1-t)})
  }
  result(a,n===1?'31 + 22 = 53 枚':'25 + 16 = 41 枚')
}
function balance(a:Stage,n:number){
  const d=[n,n+3,n+1,n+2]
  for(const [i,k] of d.entries()){
    const x=(i-1.5)*1.73
    for(const j of range(k)){
      const cell=a.box(x+(j%4-1.5)*.31,1.78-Math.floor(j/4)*.333,0,.29,.31,.22,[gold,green,red,sky][i],0,'第'+(j+1)+'块')
      const side=i<2?-1:1,index=j+(i%2?d[i-1]:0)
      a.move(cell,1,[side*1.87+(index%9-4)*.351,.98-Math.floor(index/9)*.38])
    }
    a.label(String(k),[x,-1.36],0,.42)
  }
  segment(a,-3.56,3.56,-.93,2,cream,'两边数量一样')
  result(a,d[0]+' + '+d[1]+' − '+d[2]+' = '+d[3])
}
export const writtenLab:Entry[]=[
  ['参观博物馆 · 两班人数怎样对齐','对齐 三十五和三十二，十位对十位，个位对个位。','先算个位 五加二得七。','再算十位 三个十和三个十合起来是六个十，一共六十七人。',a=>{
    paper(a,35,32)
    for(const [j,x] of [-1.46,-2.58].entries()){
      const guide=a.ring(x,1.26,.145,.409,j?gold:sky,j+1,j?'两个三都在十位':'五和二都在个位',.026)
      a.move(guide,j+1,[x,.37,.145])
    }
  }],
  adjust('参观博物馆 · 什么时候要进位',['另一班人数',31,39,37],['列式','先看个位','再合十位'],n=>({
    steps:['一班三十五人，另一班'+n+'人。','五加'+n%10+'是'+(5+n%10)+'，'+(n>=35?'个位写'+(n+35)%10+'，向十位进一。':'不用进位。'),(n>=35?'十位还要加一。':'十位是六。')+'两个班共'+(35+n)+'人。'],demo:a=>paper(a,35,n)
  })),
  ['个位正好满十 · 记得写零','对齐 五十六加三十四。','看个位 六加四正好十，个位写零，进一。','看十位 五加三再加进来的一，得九，所以是九十。',a=>paper(a,56,34)],
  adjust('一位数写在哪一列 · 加数在下面',['加数',1,9,9],['定位','个位','十位'],n=>({
    steps:['四十六加'+n+'，把'+n+'写在六的下面。','六加'+n+'得'+(6+n)+'，个位写'+(6+n)%10+'。',n>=4?'进来的一个十使十位变成五，和是'+(46+n)+'。':'没有进位，和是'+(46+n)+'。'],demo:a=>paper(a,46,n)
  })),
  ['一位数写在哪一列 · 加数在上面','看位置 五加二十九，上面的五要对着九。','先加个位 五加九是十四，写四进一。','十位 两个十和进来的一合成三个十，得三十四。',a=>paper(a,29,5,true)],
  ['填未知十位 · 只知道和的个位','问题 二十六加六十八，和的个位是四。','找进位 六加八得十四，进一。','补十位 二加六加一得九，和是九十四。',a=>paper(a,26,68)],
  ['合并鸡群 · 怎样检查得数','看条件 公鸡十八只，母鸡二十五只。','先合个位 八加五是十三，留下三个一。','组成整十 一加二再加进来的一，合起来四十三只。',a=>paper(a,18,25)],
  ['竖式纠错 · 漏加进位的一','怀疑 四十九加四十四，答案会是八十三吗？','看小棒 九加四得十三，能再捆一捆。','改正 十位四加四还要加一，正确的和是九十三。',a=>paper(a,49,44)],
  ['竖式纠错 · 六和六十只差一个零吗','读题 二十一加三十九。','查个位 一加九得十，个位要写零。','改正 十位是六，表示六个十，结果是六十。',a=>paper(a,21,39)],
  ['竖式纠错 · 四不能当作四十','看位置 二十六加四，四在个位。','凑十 六加四成一捆，个位写零。','改正 二加一得三，和是三十。',a=>paper(a,26,4)],
  adjust('上车还剩多少座 · 十位的退位点',['上车人数',30,39,35],['总数','个位够吗','空位'],n=>({
    steps:['有五十二个座位，上来'+n+'人。',n>32?'二不够减，十位退一，个位算十二减'+n%10+'。':'个位用二减'+n%10+'，够减。',(n>32?'十位只剩四个十再减三。':'十位用五减三。')+'还空'+(52-n)+'个座位。'],demo:a=>paper(a,52,-n)
  })),
  ['六十减三十二 · 个位是零怎样退','看个位 零减二不够。','拆开一捆 用十减二，个位写八。','十位已少一 五减三得二，所以是二十八。',a=>paper(a,60,-32)],
  adjust('减一位数 · 十位为什么也会变',['减数',1,9,8],['列式','看个位','结果'],n=>({
    steps:['从五十三里减'+n+'，减数与三对齐。',n>3?'三不够减，用十三减'+n+'。':'三够减，直接减。',(n>3?'十位退成四。':'十位仍是五。')+'结果是'+(53-n)+'。'],demo:a=>paper(a,53,-n)
  })),
  ['两位数的差只有一位 · 十位如何写','看题 四十七减四十一。','个位 七减一得六。','十位 四减四得零，最高位的零省略，结果写六。',a=>paper(a,47,-41)],
  ['竖式纠错 · 退位后还剩几个十','判断 四十减二十八，先看个位。','拆十 十减八是二。','改正 退位后只有三个十，三减二得一，答案是十二。',a=>paper(a,40,-28)],
  ['竖式纠错 · 个位能倒过来减吗','判断 八十三减三十六，不能拿六减三。','个位 十三减六是七。','十位 七减三得四，算得四十七。',a=>paper(a,83,-36)],
  ['连减竖式 · 中间结果先保留','读题 从八十七开始，先减二十七。','第一步 得到六十，用它做下一步的被减数。','第二步 六十再减三十九，得到二十一。',a=>twoSteps(a,87,-27,-39)],
  ['先加再减 · 第二步用哪个数','起点 四十加二十三再减十二。','先加 得到六十三。','再减 从六十三里减十二，答案是五十一。',a=>twoSteps(a,40,23,-12)],
  adjust('里外圈找朋友 · 谁和谁的差是六十二',['外圈位置',1,4,2],['外圈','找内圈','检验'],n=>{
    const x=[98,71,80,91][n-1]
    return {steps:['外圈选中了'+x+'。','用'+x+'减六十二，在内圈找'+(x-62)+'。','再用外圈减内圈，得到六十二，配对正确。'],demo:a=>target(a,n)}
  }),
  ['加减互查 · 加上的数再减掉','开始 四十九个方格，再添七个。','合起来 五十六个。','倒过来检查 五十六减七回到四十九。',a=>twoSteps(a,49,7,-7)],
  ['卖草莓 · 先分清留下的部分','读题 四十三箱中还有二十八箱。','求卖出 原数减留下的，个位要用十三减八。','核对 卖出十五箱，和留下的合起来是四十三箱。',a=>paper(a,43,-28)],
  adjust('邮票统计表 · 选择两个栏目求和',['栏目组合',1,2,2],['看列','读数','相加'],n=>({
    steps:['四列分别代表风景、人物、动物和建筑。',n===1?'风景三十一枚，人物二十二枚。':'动物二十五枚，建筑十六枚。',n===1?'所选两类共五十三枚。':'两类合起来有四十一枚。'],demo:a=>stamps(a,n)
  })),
  adjust('四个连续数 · 怎样填成加减等式',['最小的数',10,19,16],['选四个数','两两合并','移去一组'],n=>({
    steps:['从'+n+'开始连续取四个数。','最小数加最大数，和中间两数之和都是'+(2*n+3)+'。','从这个和里减去'+(n+1)+'，还剩'+(n+2)+'。'],demo:a=>balance(a,n)
  })),
]
