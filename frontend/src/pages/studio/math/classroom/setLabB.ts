import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment,signed } from './mathLab.ts'
import { sky,green,gold,red,cream,navy,wood,range,pi } from './stage.ts'
import { plot } from './functions.ts'

export function bead(a:Stage,x:number,y:number,value:string,s=0,c=sky,note='元素 '+value){
  const g=a.group(x,y,.23,s,note)
  g.add(a.ball(0,0,0,.312,c),a.label(value,[0,0,.347],0,.308,'#132e32'))
  return g
}
export function endPoint(a:Stage,x:number,y:number,closed:boolean,s:number,c=gold){
  if(closed)a.ball(x,y,.119,.118,c,s,'取到端点')
  else a.ring(x,y,.119,.116,c,s,'不取端点',.032)
}
export function interval(a:Stage,x:number,r:number,y:number,left:boolean,right:boolean,s:number,c:number){
  segment(a,x+(left?0:.125),r-(right?0:.125),y,s,c,'范围内的实数')
  endPoint(a,x,y,left,s,c)
  endPoint(a,r,y,right,s,c)
}
function height(a:Stage,n:number){
  const h=[150,158,160,165,170,175,180]
  const y=(v:number)=>-1.563+(v-130)*.069
  for(const [j,v] of h.entries()){
    const x=(j-3)*1.123,top=y(v),color=v>=n?green:sky
    a.rod([x,-1.56,0],[x,top-.17,0],.117,color,0,v+' 厘米')
    a.ball(x,top-.17,0,.168,cream,0,v===n?'答对了 · 刚好在界线上':v+' 厘米')
    a.label(String(v),[x,-1.816],0,.307)
    if(v>=n)a.move(a.ring(x,top+.088,.247,.296,gold,2,'符合标准'),2,[x,top-.17,.247])
  }
  segment(a,-3.987,3.987,y(n),1,red,'明确的入选门槛')
  result(a,'身高 ≥ '+n+' cm · '+h.filter(v=>v>=n).length+' 人')
}
function bound(a:Stage,n:number,kind:number){
  const x=axis(a,-4,5,-.762)
  const l=kind!==1&&kind!==3,r=kind===0||kind===3
  const lo=kind===1?-3:-2
  endPoint(a,x(lo),1.41,l,0,sky)
  endPoint(a,x(n),1.41,r,0,sky)
  interval(a,x(lo),x(n),.343,l,r,1,gold)
  for(let i=lo+Number(!l);i<=n-Number(!r);i++)a.move(a.ball(x(i),.343,.261,.107,green,2,'区间中的整数'),2,[x(i),-.462,.26])
  result(a,(l?'[':'(')+signed(lo)+', '+n+(r?']':')')+'   长度 '+(n-lo))
}
function numberNest(a:Stage){
  for(const i of range(4)){
    const r=1.82-i*.349,x=i*.682-1.19
    const o=a.ring(x,.199,.022*i,r,[cream,sky,green,gold][i],i===0?0:i===3?2:1,'数集包含关系',.027)
    o.userData.scale.x=1.519
    a.label(['R','Q','Z','N'][i],[x-r*1.519+.443,.325],i===0?0:i===3?2:1,.313)
  }
  for(const [j,text] of ['√2','½','−1','0'].entries()){
    const dest=-3.401+j*1.196
    a.move(bead(a,(j-1.5)*1.064,2.11,text,2,cream),2,[dest,-.356,.18])
  }
  result(a,'N ⊂ Z ⊂ Q ⊂ R')
}
function drift(a:Stage,n:number,subtract:boolean){
  const x=axis(a,-5,5,-.822)
  const v=subtract?2-n:n/2
  const start=subtract?2:n
  a.ball(x(start),1.459,.03,.147,sky,0,'出发点')
  if(!subtract){
    a.ring(x(0),1.459,.157,.149,cream,0,'零点')
    a.move(a.ball(x(0),1.459,.23,.093,sky,1,'另一半也一样长'),1,[x(v),1.459,.23],.4)
  }
  if(start!==v)segment(a,x(start),x(v),1.459,1,gold,subtract?'减去自然数':'除以二')
  else a.ring(x(v),1.459,.31,.292,gold,1,'原地不动')
  a.move(a.ball(x(v),1.459,.15,.163,green,2,'运算结果'),2,[x(v),-.59,.15])
  result(a,subtract?'2 − '+n+' = '+signed(v)+(v<0?' ∉ N':' ∈ N'):n+' ÷ 2 = '+signed(v)+(n%2?' ∉ Z':' ∈ Z'))
}
function ray(a:Stage,n:number,d:number){
  const x=axis(a,-5,5,-.834)
  const start=x(n),end=4.072*d
  endPoint(a,start,.707,d>0,0,sky)
  segment(a,start+(d<0?-.128:0),end,.707,1,gold,'沿数轴无限延伸')
  for(const j of [-1,1])a.rod([end,.707,0],[end-.264*d,.707+.226*j,0],.049,gold,2,'没有边界值')
  a.move(a.ball(start,1.574,.2,.132,green,2,'仍能继续'),2,[end,1.574,.2])
  result(a,d>0?'x ≥ '+signed(n)+'    ['+signed(n)+', +∞)':'x < '+signed(n)+'    (−∞, '+signed(n)+')')
}
export const setLabB:Entry[]=[
  adjust('集合的确定性 · 身高界线画在哪里',['下限（厘米）',150,180,170],['观察','定标准','筛选'],n=>({steps:['高个子这个说法不能让所有人作出同一个判断。','现在要求身高至少'+n+'厘米，红线画出界限。','等于界限也入选，每个人是否属于集合都有确定答案。'],demo:a=>height(a,n)})),
  ['集合元素的互异性 · 相同字母只留一次','拆分 把单词中的每个字母做成一颗珠子。','合并 把重复的字母移到同类后面。','计数 只看出现过哪些字母，一共四种。',a=>{
    const chars=[...'LETTER']
    const unique=[...new Set(chars)]
    for(const [j,ch] of chars.entries()){
      const x=(unique.indexOf(ch)-1.5)*1.58,repeat=chars.indexOf(ch)!==j
      const b=bead(a,(j-2.5)*1.125,1.56,ch,0,repeat?wood:cream)
      a.move(b,1,[x,repeat?-.831:.258,.24])
      if(!repeat)a.ring(x,.258,.392,.464,green,2,'只计一次')
      else a.animate(2,t=>{b.scale.setScalar(1-.87*t)})
    }
    result(a,'{L, E, T, R}')
  }],
  ['无序性 · 转一圈会换成另一个集合吗','观察 三颗珠子围成一个三角形，记住各自的数字。','换位 转动三角形，让每颗珠子都换一个位置。','核对 并没有新元素进入，也没有元素消失，两个集合相等。',a=>{
    a.ring(0,.239,0,1.477,cream,0,'交换位置')
    for(const j of range(3)){
      const p=bead(a,0,0,String(j+1),0,[sky,green,gold][j])
      a.animate(1,t=>{const q=2*pi*(j+t)/3;p.position.set(1.477*Math.cos(q),.239+1.477*Math.sin(q),.284)})
      const q=2*pi*j/3
      a.ring(1.477*Math.cos(q),.239+1.477*Math.sin(q),.392,.446,cream,2,'元素不变')
    }
    result(a,'{1, 2, 3} = {3, 1, 2}')
  }],
  ['空集与只含零的集合','容器 两个容器，一边没有元素，另一边有一个零。','取出 把零拿出来，右边原来有一个元素。','区分 空集的元素个数是零，单元素集合里的零本身是元素。',a=>{
    for(const d of [-1,1]){
      a.ring(d*1.983,.269,0,1.219,d<0?sky:green,0,'集合边界')
      a.label(d<0?'∅':'{0}',[d*1.983,1.858],0,.447)
    }
    const z=bead(a,1.983,.269,'0',0,gold)
    a.actions.push((s,t)=>{z.position.y=.269-(s===0?0:s===1?t:1-t)*1.936})
    a.ring(1.983,.269,.427,.546,cream,2,'零占一个位置')
    result(a,'∅ ≠ {0}')
  }],
  adjust('有限集与无限集 · 数到末尾了吗',['自然数上限',2,8,5],['限定','撤去上限','推广'],n=>({steps:['从零数到'+n+'，一共有'+(n+1)+'个自然数。','撤去上限，任给一个自然数，还能写出它的下一个。','图里只画了开头的一段，自然数集是无限集。'],demo:a=>{
    for(const j of range(10)){
      const x=-3.651+.755*j
      a.move(a.ball(x,1.72,0,.169,j<=n?green:sky,j<=n?0:1,'自然数'+j),j<=n?0:1,[x,j<=n?.668:-.593])
      a.label(String(j),[x,-1.321],j<=n?0:1,.31)
    }
    a.path([[2.41,.463],[3.967,.463],[3.648,.714]],gold,2,.062,'继续加一')
    result(a,'有限个 '+(n+1)+'   与   无限多个')
  }})),
  ['常用数集 · 零、负整数、分数和无理数','实数 最外层是实数，根号二在有理数范围外。','嵌套 整数放进有理数集合，但二分之一不在整数集合。','归位 自然数中包括零，不包括负一。',numberNest],
  adjust('自然数相减一定是自然数吗',['减数',0,7,4],['起点','向左','归属'],n=>({steps:['被减数是自然数二。','减去'+n+'，沿数轴向左走'+n+'个单位。','结果是'+(2-n)+'，'+(n>2?'已经离开自然数集。':'这一次仍在自然数集。')],demo:a=>drift(a,n,true)})),
  adjust('两个整数相除何时越出整数集',['被除数',-5,5,3],['给数','折半','判断'],n=>({steps:['把整数'+n+'除以非零整数二。','结果在原数与零的中点。','商是'+n/2+'，'+(n%2?'落在两格之间，不属于整数集。':'仍然是整数。')],demo:a=>drift(a,n,false)})),
  ['描述法里是实数还是坐标点','横轴 先把横坐标大于零的范围放在纵轴右侧。','纵轴 再要求纵坐标大于零，留下第一象限。','取点 两个坐标都要严格大于零，坐标轴上的点不入选。',a=>{
    const g=plot(a,[-4,4,-2,3])
    a.box(g.X(2),g.Y(.5),-.22,3.59,2.894,.12,navy,0,'右半平面')
    a.box(g.X(2),g.Y(1.5),-.101,3.587,1.697,.078,green,1,'第一象限')
    g.mark(0,2,2,red,true)
    a.move(a.ball(g.X(-2),g.Y(1),.131,.173,gold,2,'点二、一'),2,g.point(2,1))
    result(a,'{(x,y) | x > 0 且 y > 0}')
  }],
  adjust('闭区间 · 区间长度和整数个数',['右端点',0,5,2],['端点','长度','整数'],n=>({steps:['从负二到'+n+'，两端都包含。','右端点减左端点等于'+(n+2)+'，这是长度。','算上两个端点，整数有'+(n+3)+'个。'],demo:a=>bound(a,n,0)})),
  adjust('开区间 · 空心圆里面没有端点',['右端点',0,5,3],['不取端点','内部','计数'],n=>({steps:['左端负三和右端'+n+'都不在区间里。','中间所有实数都在区间内。','只数整数，从负二到'+(n-1)+'，有'+(n+2)+'个。'],demo:a=>bound(a,n,1)})),
  adjust('左闭右开 · 临界时刻该归哪一段',['结束时刻',1,5,4],['包含','排除','归属'],n=>({steps:['起点负二用实心点表示。','在'+n+'以前都能取到，但不能取到'+n+'。','若后一段从这里开始且包括左端点，这个时刻就只归后一段。'],demo:a=>bound(a,n,2)})),
  adjust('左开右闭 · 转换成连写不等式',['右端点',1,5,2],['左侧','右侧','合并'],n=>({steps:['横坐标必须严格大于负二。','右侧的'+n+'可以取到。','写成连写不等式，负二小于未知数，未知数小于等于'+n+'。'],demo:a=>bound(a,n,3)})),
  adjust('正无穷为什么必须配圆括号',['起点',-4,3,1],['下界','延伸','符号'],n=>({steps:['从'+n+'出发，包含起点。','朝右边延伸，没有最大的实数。','正无穷不是实数，不能当作能取到的端点。'],demo:a=>ray(a,n,1)})),
  adjust('负无穷一侧的区间怎么读',['上界',-3,4,-2],['上界','向左','读法'],n=>({steps:['把'+n+'标成一个空心点。','向左选取所有比它小的实数。','负无穷只表明继续向左，两端都要用圆括号。'],demo:a=>ray(a,n,-1)})),
]
