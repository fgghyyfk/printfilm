import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,green,red,cream,navy,wood,range,pi } from './stage.ts'

function pigeon(a:Stage,x:number,y:number,i:number){
  const g=a.group(x,y,.22,0,'第'+(i+1)+'只鸽子')
  g.add(a.ball(0,0,0,.198,cream),a.ball(.132,.152,0,.143,cream),a.ball(.177,.174,.114,.029,navy),a.ball(.274,.111,0,.065,gold))
  const wing=a.ball(-.081,.038,.119,.135,i===6?gold:sky)
  wing.scale.x=1.47
  wing.scale.y=.66
  g.add(wing)
  a.actions.push((s,t)=>{wing.rotation.z=Math.sin(pi*t*(s+3)*2)*.97})
  return g
}
function cages(a:Stage,parts:number[],late:boolean){
  const x=(i:number)=>(i-1)*2.657
  let index=0
  for(const i of range(3)){
    a.box(x(i),-.46,-.237,2.236,2.61,.215,navy,0,'第'+(i+1)+'笼')
    for(const d of [-1,1])a.box(x(i)+1.138*d,-.439,-.06,.084,2.718,.458,wood,0,'笼壁')
    a.box(x(i),-1.774,-.02,2.319,.086,.526,wood,0,'笼底')
    for(const j of range(parts[i])){
      const b=pigeon(a,(index-3)*1.039,1.843,index)
      a.move(b,index===6&&late?2:1,[x(i)+(j%3-1)*.692,-1.391+.691*Math.floor(j/3),.37],.278)
      index++
    }
    if(parts[i]===Math.max(...parts))a.move(a.ring(x(i),-.43,.481,.986,gold,2,'这笼最多'),2,[x(i),-.43,.481],.217)
  }
  result(a,parts.join(' + ')+' = 7   最多的一笼有 '+Math.max(...parts)+' 只')
}
const cases:number[][]=[]
for(let x=0;x<=2;x++)for(let y=x;y<=(7-x)/2;y++)cases.push([x,y,7-x-y])
function counts(a:Stage,n:number){
  const q=Math.floor(n/3)
  for(const j of range(3)){
    const x=(j-1)*2.524
    a.drum(x,-1.487,0,.473,.323,wood,0,'第'+(j+1)+'个盒子')
    for(const k of range(q+Number(j<n%3))){
      const extra=k===q
      a.move(a.drum(x,2.147,0,.405,.289,extra?gold:sky,extra?2:1,extra?'余下的一枚':'商对应的整层'),extra?2:1,[x,-1.169+k*.318])
    }
  }
  segment(a,-3.424,3.424,-1.027+q*.318,2,cream,'整层上沿')
  result(a,n+' ÷ 3 = '+q+' 余 '+n%3+' · 至少 '+Math.ceil(n/3)+' 枚')
}
export const nestWorkshop:Entry[]=[
  adjust('选学鸽巢 · 七只鸽子有几种分法',['按从少到多排列的第几种',1,8,7],['约定','列举','最大数'],n=>{
    const parts=cases[n-1]
    return {steps:['七只鸽子进三个笼，忽略笼子的顺序，按数量从少到多排列。','第'+n+'种分法，每笼分别有'+parts.join('、')+'只。','这一种最多的一笼有'+parts[2]+'只。把八种分法都试过，就能找到最小的最大数。'],demo:a=>cages(a,parts,false)}
  }),
  ['鸽巢 · 让最多的一笼尽量少','排好 七只鸽子先排开，准备分到三个笼。','平分 先让每笼两只，已经分掉六只。','余一 最后一只不管进哪一笼，那一笼都会有三只。',a=>cages(a,[2,2,3],true)],
  ['鸽巢 · 反过来假设每笼至多两只','假设 在三个笼里各画两个位置，假设没有一笼达到三只。','容量 一共只有六个位置，全部占满。','矛盾 第七只没有位置，原假设不成立，至少有一笼达到三只。',a=>{
    for(const j of range(3)){
      a.box((j-1)*2.492,-.573,-.31,2.106,1.413,.331,navy,0,'最多两只的假设')
      for(const d of [-1,1]){
        const x=(j-1)*2.492+d*.48
        a.ring(x,-.579,.078,.367,sky,0,'一个位置')
        a.move(pigeon(a,x,1.614,2*j+(d+1)/2),1,[x,-.579,.231])
      }
    }
    a.move(pigeon(a,3.78,1.984,6),2,[0,.769,.37])
    a.ring(0,.813,.4,.473,red,2,'没有空位')
    result(a,'2 × 3 = 6 < 7')
  }],
  ['总有一笼至少三只，是每笼都有三只吗','观察 三个笼子里分七只鸽子。','反例 试试一个空笼，另两个笼分别放两只和五只。','辨析 至少三只可以是五只，总有一笼也允许有的笼子空着。',a=>{
    cages(a,[0,2,5],false)
    for(const i of range(3)){
      const x=(i-1)*2.657
      a.label(['空笼','不到三只','多于三只'][i],[x,1.489],2,.363)
      if(i<2)for(const d of [-1,1])a.rod([x-.479*d,-.989,.485],[x+.479*d,.03,.485],.049,red,2,'这一笼不足三只')
      else a.move(a.ball(x,1.53,.342,.128,gold,2,'只需找到一个笼'),2,[x,.774,.385])
    }
  }],
  adjust('整除与有余数 · 商什么时候加一',['圆片总枚数',3,27,8],['分盒','商','余数'],n=>({steps:['把'+n+'枚圆片尽量均匀地放进三个盒子。','先给每盒'+Math.floor(n/3)+'枚，剩余'+n%3+'枚。',n%3?'余数不为零，至少一个盒子里有'+Math.ceil(n/3)+'枚。余下的可以分开放。':'刚好分完，至少有一个盒子达到'+n/3+'枚，不用再加一。'],demo:a=>counts(a,n)})),
  adjust('十二种属相 · 十三个同学中谁会重复',['重复属相的序号',1,12,6],['归类','分配','重复'],n=>({steps:['把十二种属相看作十二个鸽巢。','先让十二名同学的属相全都不同。','第十三人例如属于第'+n+'类，就会和这一类的同学重复。如果前面已经重复，结论更早就成立。'],demo:a=>{
    for(const j of range(12)){
      const x=(j%6-2.5)*1.213,y=j<6?1.062:-.873
      a.drum(x,y-.217,0,.464,.147,wood,0,'第'+(j+1)+'类')
      a.label('鼠牛虎兔龙蛇马羊猴鸡狗猪'[j],[x,y-.639],0,.3)
      a.move(a.ball(x,2.052,.077,.238,sky,1,'一名同学'),1,[x,y+.083,.077])
      if(j===n-1){
        a.move(a.ball(0,2.141,.331,.229,gold,2,'第十三人'),2,[x,y+.546,.147])
        a.ring(x,y+.313,.299,.519,green,2,'属相相同')
      }
    }
    result(a,'13 人 · 12 类 · 至少两人同属相')
  }})),
  adjust('三个自然数 · 一定能找出两个数的和是偶数吗',['第三个数',0,12,7],['两个巢','按奇偶分','配对'],n=>({steps:['自然数按奇偶分到两个圈，左边偶数，右边奇数。','把四、五和'+n+'分别放进去，总有两个数在同一圈。','这一组可以选'+(n%2?5:4)+'和'+n+'，相加等于'+((n%2?5:4)+n)+'。同奇或同偶的两个数加起来都是偶数。'],demo:a=>{
    for(const d of [-1,1])a.ring(d*1.934,.132,.067,1.594,d<0?sky:green,0,d<0?'偶数':'奇数')
    for(const [j,v] of [4,5,n].entries()){
      const x=(v%2?1.934:-1.934)+(j===2?.567:-.567)
      const token=a.drum((j-1)*2.417,2.042,0,.436,.194,j===2?gold:cream,1,'自然数'+v)
      token.rotation.x=pi/2
      a.move(token,1,[x,.124,.086])
      a.label(String(v),[x,.124,.31],1,.403,'#133146')
    }
    for(const k of range(n))a.ball((k-(n-1)/2)*.26,1.994,.19,.087,gold,1,'第三个数的计数点')
    const x=n%2?1.934:-1.934
    segment(a,x-.623,x+.623,-.586,2,red,'两个同类数')
    a.move(a.ball(0,1.839,.286,.154,gold,2,'偶数之和'),2,[x,.882,.34])
    result(a,(n%2?5:4)+' + '+n+' = '+((n%2?5:4)+n))
  }})),
]
