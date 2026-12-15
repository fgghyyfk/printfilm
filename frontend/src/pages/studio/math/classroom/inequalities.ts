import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, range, pi } from './stage.ts'

type Stage=Parameters<LessonScene>[0]

// 各阶段均按初始坐标重算，以便反向拖动。
function axis(a:Stage,y:number) {
  a.path([[-4.46,y],[4.47,y]],cream,0,.026,'数轴')
  a.path([[4.24,y+.1],[4.47,y],[4.24,y-.1]],cream,0,.026)
  for(const i of range(9)){
    a.path([[i-4,y],[i-4,y+.12]],cream,0,.022)
    a.label(String(i-4),[i-4,y-.33],0,.41)
  }
}
function segment(a:Stage,p:number,q:number,y:number,s:number,c:number,closed=false){
  const note=closed?'包含端点':'不取端点'
  a.path([[p+.1,y,.16],[q-.1,y,.16]],c,s,.062,'解集')
  for(const [x,d] of [[p,-1],[q,1]]){
    if(Math.abs(x)>4){
      a.path([[x-d*.29,y+.12,.16],[x,y,.16],[x-d*.29,y-.12,.16]],c,s,.04,'继续延伸')
    }else if(closed)a.ball(x,y,.16,.13,c,s,note)
    else a.ring(x,y,.16,.13,c,s,note,.033)
  }
}
const transform=(p:number,q:number,k:number,b:number):LessonScene=>a=>{
  axis(a,-.62)
  for(const [i,v] of [p,q].entries()){
    const end=k*v+b,c=i?gold:sky
    a.ring(v,-.62,.1,.15,c,0,'变换前',.035)
    const dot=a.ball(v,-.12,.1,.21,c,0,'从 '+v+' 到 '+end)
    a.animate(1,t=>dot.position.set(v+(end-v)*t,-.12+(i?.86:.33)*Math.sin(pi*t),.1))
    a.path([[end,-.46,.14],[end,-.26,.14]],c,2,.038)
  }
  const op=k===1?'加 '+b:'乘 '+(k<0?'('+k+')':k)
  a.label(p+' < '+q,[0,1.89],0,.62)
  a.label('两边同'+op,[0,1.26],1,.53)
  a.label(k*p+b+(k<0?' > ':' < ')+(k*q+b),[0,-1.66],2,.61)
  a.captions()
}

const balance=(n:number,k:number):LessonScene=>a=>{
  a.box(0,-1.67,0,3.51,.22,1.3,wood,0,'天平底座')
  a.drum(0,-.86,0,.12,1.56,wood,0,'支柱')
  a.box(0,-.2,0,6.29,.16,.29,cream,0,'等臂横梁')
  a.ball(0,-.19,.19,.19,gold,0,'支点')
  for(const d of [-1,1]){
    const x=d*2.68
    a.drum(x,-.08,0,1.34,.16,wood,0,'秤盘')
    for(const i of range(n+k)){
      const remove=i>=n
      const block=a.box(x+(i-(n+k-1)/2)*.42,.43,0,.38,.86,.62,remove?gold:sky,0,remove?'两边同时去掉':'留下的单位质量')
      if(remove)a.animate(1,t=>{
        block.position.y=.43+1.42*t
        block.scale.setScalar(1-t)
      })
      else a.animate(2,t=>block.position.x=x+(i-(n+k-1)/2)*.42+.21*k*t)
    }
  }
  a.label('x + '+k+' = '+(n+k),[0,1.72],0,.67)
  a.label('x = '+n,[0,.74],2,.69)
  a.captions()
}

const signedDistance=(v:number,threshold:number):LessonScene=>a=>{
  axis(a,-.66)
  const p=a.ball(v,-.28,.1,.2,sky,0,'出发点')
  const q=a.ball(threshold,-.28,.1,.2,gold,0,'参照点')
  a.animate(1,t=>{
    p.position.x=v-threshold*t
    q.position.x=threshold*(1-t)
  })
  a.label('a = '+v+'     b = '+threshold,[0,1.69],0,.65)
  a.label('a − b = '+(v-threshold),[0,.89],1,.58)
  a.path([[0,.15],[v-threshold,.15]],green,2,.045,'差')
  a.label(v+(v<threshold?' < ':' > ')+threshold,[0,-1.67],2,.59)
  a.captions()
}
const joinLengths=(m:number,n:number,p:number,q:number):LessonScene=>a=>{
  const scale=7.2/(n+q)
  for(const [row,values] of [[m,p],[n,q]].entries()){
    const y=row?-.6:.64
    const [u,v]=values
    a.box(-3.66+u*scale/2,y,0,u*scale,.54,.61,sky,0,'第一段长 '+u)
    const x=-3.66+(u+v/2)*scale
    const o=a.box(x,y,0,v*scale,.54,.61,gold,1,'第二段长 '+v)
    a.animate(1,t=>o.position.x=x+.78*(1-t))
    a.label(u+' + '+v+' = '+(u+v),[0,row?-1.55:1.58],2,.58)
  }
  a.path([[-3.66+(m+p)*scale,.33],[-3.66+(m+p)*scale,-.28]],cream,2)
  a.captions()
}
const multiplyAreas:LessonScene=a=>{
  for(const [i,[w,h]] of [[2,3],[3,4]].entries()){
    const x=i?2:-2
    for(const k of range(w*h)){
      const tile=a.box(x+(k%w-(w-1)/2)*.74,-1.21+Math.floor(k/w)*.68,0,.716,.652,.39,i?gold:sky,i,'单位面积')
      a.animate(i,t=>tile.position.z=.71*Math.sin(pi*t)*(k%2?1:-1))
    }
    a.label(w+' × '+h,[x,1.69],i,.57)
  }
  a.label('6 < 12',[0,-1.78],2,.64)
  a.captions()
}
const power=(root:boolean):LessonScene=>a=>{
  for(const [i,n] of [2,3].entries()){
    const x=i?2:-2
    const tile=a.box(x,0,0,n*.83,n*.83,.33,i?gold:sky,root?0:1,'正方形面积 '+n*n)
    if(!root)a.animate(1,t=>{tile.scale.y=t;tile.position.y=n*.415*(t-1)})
    a.path([[x-n*.415,-n*.415,.21],[x+n*.415,-n*.415,.21]],cream,root?1:0,.075,'非负边长 '+n)
    a.label(String(n*n),[x,.06,.28],root?0:1,.77)
    a.label(String(n),[x,-1.64],root?1:0,.57)
  }
  a.label(root?'√4 < √9':'2² < 3²',[0,1.88],2,.72)
  a.captions()
}
// 半圆上高的平方等于两段直径之积。两段改变时总和固定。
const semicircle=(start:number):LessonScene=>a=>{
  const r=3.36,y=-1.43
  const arc=range(81).map(i=>[r*Math.cos(i*pi/80),y+r*Math.sin(i*pi/80),0])
  a.path(arc,cream,0,.044,'直径所对的圆周角是直角')
  a.path([[-r,y],[r,y]],cream,0,.033,'直径')
  const left=a.box(0,y,.11,1,.13,.14,sky,0,'长度 a')
  const right=a.box(0,y,.11,1,.13,.14,gold,0,'长度 b')
  const h=a.drum(0,0,.16,.064,1,green,1,'几何平均数')
  const dot=a.ball(0,y,.19,.145,green,1,'高的上端点')
  const sides=[-1,1].map(()=>a.drum(0,0,0,.03,1,sky,1,'直角三角形的直角边'))
  a.path([[0,y,-.16],[0,y+r,-.16]],red,1,.04,'半径等于算术平均数')
  a.animate(2,t=>{
    const x=start*(1-t),height=Math.sqrt(r*r-x*x)
    left.position.x=(x-r)/2;left.scale.x=r+x
    right.position.x=(x+r)/2;right.scale.x=r-x
    h.scale.y=height;h.position.set(x,y+height/2,.16)
    dot.position.set(x,y+height,.19)
    sides.forEach((o,i)=>{
      const u=i?r:-r
      o.position.set((x+u)/2,y+height/2,.09)
      o.rotation.z=-Math.atan2(x-u,height)
      o.scale.y=Math.hypot(x-u,height)
    })
  })
  a.label('√(ab) ≤ (a + b)/2',[0,-1.93],2,.56)
  a.captions()
}
// 侧面拖动时始终满足指定约束，保留初始线框供比较。
const rectangle=(initial:number,constant:number,areaFixed:boolean):LessonScene=>a=>{
  const height=(w:number)=>areaFixed?constant/w:constant-w
  const end=areaFixed?Math.sqrt(constant):constant/2
  const k=Math.min(7.5/initial,3.06/end)
  const w0=initial*k/2,h0=height(initial)*k/2
  a.path([[-w0,-h0,.23],[w0,-h0,.23],[w0,h0,.23],[-w0,h0,.23],[-w0,-h0,.23]],cream,0,.026,'初始矩形')
  const tile=a.box(0,0,0,k,k,.25,blue,0,'面积')
  const rim=range(4).map(()=>a.box(0,0,.19,1,.085,.13,gold,0,'边长'))
  a.animate(1,t=>{
    const w=initial+t*(end-initial),h=height(w)
    tile.scale.set(w,h,1)
    rim.forEach((o,i)=>{
      const d=i<2?1:-1
      o.rotation.z=i%2?pi/2:0
      o.scale.x=k*(i%2?h:w)
      o.position.set(i%2?d*k*w/2:0,i%2?0:d*k*h/2,.19)
    })
  })
  const label=areaFixed?'ab = '+constant:'a + b = '+constant
  a.label(label,[0,2.02],0,.55)
  a.label(areaFixed?'周长 ≥ '+end*4:'面积 ≤ '+end*end,[0,-1.95],2,.6)
  a.captions()
}

const squares:LessonScene=a=>{
  // 将大正方形的右上角移出，再用小正方形补齐第二个长方形。
  const unit=.81
  for(const i of range(16)){
    const u=i%4,v=Math.floor(i/4)
    const rest=u>=2&&v>=2
    const c=rest?gold:u<2?sky:green
    const x=-2.72+u*unit,y=(v-1.5)*unit
    const piece=a.box(x,y,0,.85,.85,.28,c,0,rest?'剩余小正方形':'组成两块长方形')
    if(!rest)a.move(piece,1,[x-(u>=2?.4:.78),y],.13)
    else a.move(piece,1,[3.42+(u-2.5)*unit,(v-2.5)*unit],.46)
  }
  for(const i of range(4))a.move(a.box(1.37+i%2*unit,(Math.floor(i/2)-.5)*unit,0,.85,.85,.28,green,0,'小正方形'),2,[-3.12+(2+i%2)*unit,(Math.floor(i/2)+.5)*unit],.51)
  a.label('a² + b² − 2ab = (a − b)²',[0,-2.01],2,.51)
  a.captions()
}


// 在同一坐标系中演示开口、交点、符号和区间。二次式为 sign·((x−h)²−d)。
type Relation='>'|'≥'|'<'|'≤'|'='
const parabola=(h:number,d:number,sign:1|-1,rel:Relation,formula:string,result:string):LessonScene=>a=>{
  const y0=d>0?-.08:-.65*sign
  const unit=d>1?Math.min(.29,1.25/d):.56
  const f=(x:number)=>sign*((x-h)**2-d)
  const y=(x:number)=>y0+unit*f(x)
  const span=Math.sqrt(d+((sign>0?1.81:1.52)-y0*sign)/unit)
  const low=Math.max(-4.3,h-span),high=Math.min(4.3,h+span)
  axis(a,y0)
  a.path([[0,-1.69],[0,1.94]],cream,0,.022)
  const at=(u:number)=>low+(high-low)*u
  const trace=range(97).map(i=>[at(i/96),y(at(i/96)),.04])
  a.path(trace,sky,0,.048,'抛物线')
  const marker=a.ball(low,y(low),.13,.135,gold,0,'横坐标决定函数值')
  a.animate(0,t=>{const x=at(t);marker.position.set(x,y(x),.13)})
  a.label(formula,[0,2.33],0,.58)
  const roots=d<0?[]:d===0?[h]:[h-Math.sqrt(d),h+Math.sqrt(d)]
  for(const x of roots){
    const dot=a.ball(x,y0,.24,.13,gold,1,'零点 '+x)
    if(rel==='<'||rel==='>')a.animate(2,t=>dot.scale.setScalar(1-t))
  }
  if(d<0)a.path([[h,y0,.26],[h,y(h),.26]],gold,1,.061,'顶点与横轴的间隔')
  else if(d===0)a.ring(h,y0,.16,.26,gold,1,'重根',.028)
  else a.path([[roots[0],y0+.24],[roots[0],y0+.52],[roots[1],y0+.52],[roots[1],y0+.24]],gold,1,.023,'两个实根')
  if(rel==='='){
    for(const x of roots)a.ring(x,y0,.39,.24,green,2,'方程的解')
  }else{
    const positive=rel==='>'||rel==='≥',closed=rel==='≥'||rel==='≤'
    const bounds=[-4.36,...roots,4.36]
    for(const [i,p] of bounds.slice(0,-1).entries()){
      const q=bounds[i+1]
      if((f((p+q)/2)>0)!==positive)continue
      segment(a,p,q,y0-.03,2,green,closed)
      const from=Math.max(low,p),to=Math.min(high,q)
      for(const j of range(12)){
        const x=from+(to-from)*(j+.5)/12
        const v=y(x)-y0
        const rod=a.box(x,y0,-.12,.037,Math.abs(v),.065,green,2,'对应的函数值')
        a.animate(2,t=>{rod.position.y=y0+v*t/2;rod.scale.y=t})
      }
    }
    if(d===0&&closed)a.ball(h,y0,.43,.15,green,2,'等号成立')
  }
  a.label(result,[0,-1.9],2,.55)
  a.captions()
}
const system=(kind:'cross'|'parallel'|'same'):LessonScene=>a=>{
  const m=kind==='cross'?-1:1,b=kind==='same'?0:2
  a.path([[-3.9,0],[3.9,0]],cream,0,.028)
  a.path([[0,-1.51],[0,1.84]],cream,0,.028)
  for(const i of range(2)){
    const slope=i?m:1,offset=i?b:0
    const y=(x:number)=>(slope*x+offset)*.58
    const ends=[(-2.44-offset)/slope,(3-offset)/slope]
    const start=Math.max(-3.78,Math.min(...ends)),end=Math.min(3.78,Math.max(...ends))
    a.path([[start,y(start),i*.06],[end,y(end),i*.06]],i?gold:sky,i,i?.04:.088,'方程 '+(i+1)+' 的解集')
    a.label(i?kind==='same'?'2y = 2x':kind==='cross'?'x + y = 2':'y = x + 2':'y = x',[i?1.78:-1.78,2.25],i,.58)
  }
  if(kind==='cross')a.ball(1,.58,.18,.19,green,2,'公共解 (1,1)')
  if(kind==='parallel'){
    const pair=a.group(0,0,.24,2,'两点横坐标相同，纵坐标相差二')
    pair.add(a.drum(0,.58,0,.051,1.16,red),a.ball(0,0,0,.12,sky),a.ball(0,1.16,0,.12,gold))
    a.animate(2,t=>{
      const x=-2.3+3.21*t
      pair.position.set(x,.58*x,.24)
    })
  }
  if(kind==='same')a.move(a.ball(-2,-1.16,.24,.163,green,2,'每一个点都是解'),2,[2,1.16])
  a.label(kind==='cross'?'(1, 1)':kind==='parallel'?'∅':'{(x,x) | x ∈ ℝ}',[0,-1.83],2,.63)
  a.captions()
}
const located=(both:boolean):LessonScene=>a=>{
  axis(a,-.98)
  segment(a,-1,4.32,1.29,0,sky)
  segment(a,-4.32,2,.41,1,gold,true)
  for(const x of [-1,2])a.path([[x,1.43],[x,-1.07]],cream,1,.018)
  if(both){
    a.path([[-.87,-.98,.14],[1.89,-.98,.14]],green,2,.071)
    a.ring(-1,-.98,.15,.14,green,2,'不包括负一',.03)
    a.ball(2,-.98,.15,.14,green,2,'包括二')
  }else segment(a,-4.34,4.34,-.98,2,green)
  a.label('x > −1',[0,1.94],0)
  a.label('x ≤ 2',[0,-.19],1)
  a.label(both?'−1 < x ≤ 2':'x ∈ ℝ',[0,-1.83],2)
  a.captions()
}
const vieta:LessonScene=a=>{
  const s=.61
  for(const i of range(2))for(const j of range(3))a.box((j-1)*s,(i-.5)*s,0,s-.021,s-.021,.26,blue,0,'一个单位面积')
  for(const i of range(2)){
    const length=i?3:2
    const segment=a.box(i?0:-1.24,i?.94:0,0,length*s,.12,.2,i?gold:sky,0,'边长 '+length)
    a.animate(1,t=>{
      segment.rotation.z=i?0:(1-t)*pi/2
      segment.position.set(i?.61*t:-1.24+.325*t,i?.94+.55*t:1.49*t,0)
    })
  }
  a.label('2 × 3 = 6',[0,-.99],0,.61)
  a.label('2 + 3 = 5',[0,2.06],1,.57)
  a.label('x² − 5x + 6 = 0',[0,-1.78],2,.61)
  a.captions()
}
const discriminant:LessonScene=a=>{
  axis(a,-.37)
  const coords=range(77).map(i=>{const x=i/19-2;return [x,.48*x*x,0]})
  const plot=a.group(0,0,0,0,'纵向平移的抛物线')
  for(const i of range(coords.length-1))plot.add(a.rod(coords[i],coords[i+1],.042,sky))
  const dots=[-1,1].map(d=>a.ball(d,-.37,.15,.148,gold,0,'实根'))
  a.actions.push((s,t)=>{
    const k=s===0?-1:s===1?t-1:t
    plot.position.y=-.37+.48*k
    dots.forEach((o,i)=>{
      o.visible=k<=0
      o.position.x=(i?1:-1)*Math.sqrt(Math.max(0,-k))
    })
  })
  for(const [s,v] of ['Δ > 0','Δ = 0','Δ < 0'].entries())a.label(v,[(s-1)*2.77,-1.58],s,.51)
  a.captions()
}
export const inequalitiesA:Entry[]=[
  ['等式两边同时减去同一个数','平衡 看天平，左盘是未知质量和两个单位，右盘是五个单位。','同减 两盘各取走两个单位，横梁仍然水平。','求值 左边剩下的质量是三个单位，等式两边减去同一个数仍然相等。',balance(3,2)],
  ['用差的符号比较实数','定位 数轴上标出负三和负一。','作差 同时减去负一，参照点移到零，另一个点落在负二。','判断 差是负数，所以负三小于负一。',signedDistance(-3,-1)],
  ['不等式同加保持方向','起点 负二在一的左边。','平移 两边同时加二，两个点都向右平移两个单位。','比较 得到零小于三，同时加一个数不改变不等号方向。',transform(-2,1,1,2)],
  ['不等式同乘正数','起点 数轴上负一小于二。','伸缩 两个数同时乘二，到原点的距离都变成原来的两倍。','方向 负二仍小于四，乘正数不改变不等号方向。',transform(-1,2,2,0)],
  ['不等式同乘负数','起点 一小于二。','反向 同乘负二，点关于原点翻到另一侧，距离变为两倍。','结论 负二在负四右侧，不等号要改变方向。',transform(1,2,-2,0)],
  ['同向不等式相加','第一段 上面的蓝条长二，下面的长三，二小于三。','第二段 再各拼上一段，上面加一，下面加四，一小于四。','总长 三小于七，两个同向的不等式可以相加。',joinLengths(2,3,1,4)],
  ['正数的同向不等式相乘','小矩形 两条边长分别为二和三，面积为六。','大矩形 对应的边增大为三和四，面积为十二。','条件 各项都为正数时，同向严格不等式两边分别相乘，方向不变。',multiplyAreas],
  ['正数乘方保持大小','边长 正方形边长分别为二和三。','平方 用边长向上铺出正方形，面积分别是四和九。','推广 较大正数的平方更大，同样的结论对正整数次幂成立。',power(false)],
  ['非负数开平方的顺序','面积 两块正方形面积分别是四和九。','开方 它们的边长是非负的，分别为二和三。','比较 四小于九，取算术平方根后仍然是二小于三。',power(true)],
  ['两个平方和的下界','拼图 蓝色、绿色和黄色拼成边长四的正方形，旁边小正方形边长二。','拆分 移出大正方形右上角的黄色小块，它的边长正好是两边长之差。','比较 把绿色小正方形补进去，得到两块长方形，余下的差的平方非负。',squares],
  ['基本不等式的半圆证明','直径 把两个正数作为直径的两段，半径就是它们的算术平均数。','作高 过分点作垂线交半圆，由相似三角形，这条高等于两数乘积的算术平方根。','取等 高不超过半径，只有分点移到圆心，也就是两数相等时，才能取等号。',semicircle(-2.61)],
  ['和固定时求积的最大值','条件 矩形长七宽一，两条邻边之和固定为八。','变形 长逐渐减小，宽相应增加，邻边和不变。','最大 两个正数的积不超过算术平均数的平方，边长都是四时面积最大为十六。',rectangle(7,8,false)],
  ['积固定时求和的最小值','面积 长八宽二，面积固定为十六。','变形 一条边缩短，另一条边变长，使乘积保持不变。','最小 两条邻边之和至少为八，正方形时可以取到，最小周长是十六。',rectangle(8,16,true)],
  ['二次方程的根与横轴交点','图象 画出横坐标的平方减四对应的抛物线。','交点 函数值等于零的位置，是曲线与横轴的交点。','方程 读出横坐标为负二和二，它们就是方程的两个实根。',parabola(0,4,1,'=','y = x² − 4','x = −2 或 x = 2')],
  ['判别式和图象交点个数','相交 从平方减一开始，判别式大于零，有两个不同实根。','相切 整条曲线上移一个单位，两根重合，判别式等于零。','相离 再向上移，判别式小于零，方程没有实根。',discriminant],
  ['开口向上时取两根之间','画图 观察横坐标的平方减一对应的函数。','定界 两个零点是负一和一。','读区间 取函数值小于零的部分，在两根之间，两个端点都不取。',parabola(0,1,1,'<','x² − 1 < 0','−1 < x < 1')],
  ['非严格不等式的两个端点','观察 抛物线开口向上。','求根 一次因式的零点分别是零和二。','取舍 大于或等于零时取两根外侧，两个零点也要保留。',parabola(1,1,1,'≥','x(x − 2) ≥ 0','x ≤ 0 或 x ≥ 2')],
  ['开口向下时判断正值区间','方向 二次项系数小于零，所以抛物线开口向下。','根 与横轴的交点横坐标为负二和二。','范围 函数值大于零的部分位于横轴上方，解是负二到二之间，不含端点。',parabola(0,4,-1,'>','4 − x² > 0','−2 < x < 2')],
  ['重根情形的非正解集','平方 一个实数减一再平方，结果总是非负。','相切 图象只在横坐标为一的地方接触横轴。','解集 要使平方小于或等于零，只有等于零这一种可能，解只有一。',parabola(1,0,1,'≤','(x − 1)² ≤ 0','{1}')],
  ['没有实根时的恒正判断','开口 平方加一的图象开口向上。','顶点 顶点比横轴高一个单位，图象与横轴没有交点。','恒正 对每一个实数，平方加一都大于零，所以解集是全体实数。',parabola(0,-1,1,'>','x² + 1 > 0','x ∈ ℝ')],
]

const share:LessonScene=a=>{
  for(const d of [-1,1]){
    const x=2.37*d
    for(const i of range(6)){
      const j=i%3
      const item=a.ball(x+(j-1)*.73,i<3?.53:-.47,0,.28,d<0?sky:gold,0,'一个单位')
      a.animate(1,t=>item.position.x=x+(j-1)*(.73+.41*t))
      if(j!==1)a.animate(2,t=>item.scale.setScalar(1-t))
    }
    for(const u of [-1,1])a.path([[x+u*.55,-.94],[x+u*.55,1.03]],cream,1,.022,'分成相等的三组')
  }
  a.label('3x = 6',[0,1.82],0,.7)
  a.label('x = 2',[0,-1.51],2,.69)
  a.captions()
}
const eliminate:LessonScene=a=>{
  // 蓝条代表 x，竖向的黄色和红色小段互为相反数。
  for(const [i,d] of [1,-1].entries()){
    const y=.84*d
    const x=a.box(-2.79,y,0,1.93,.52,.31,sky,0,'一个未知量')
    const part=a.box(-1.22,y,0,.91,.52,.31,i?red:gold,0,d===1?'正的一份':'负的一份')
    a.move(x,1,[-2.79,d*.28])
    a.animate(1,t=>{part.position.y=y*(1-t);part.scale.setScalar(1-t)})
    a.label(i?'x − y = 1':'x + y = 5',[1.6,y],0,.69)
  }
  a.label('2x = 6',[0,1.96],1,.62)
  a.label('x = 3，y = 2',[0,-1.63],2,.61)
  a.captions()
}
const productRoots:LessonScene=a=>{
  axis(a,-.03)
  for(const [i,n] of [-2,3].entries()){
    const c=i?gold:sky
    a.label(i?'x − 3 = 0':'x + 2 = 0',[i?2.21:-2.21,1.14],i,.61)
    a.move(a.ball(i?4:-4,.24,0,.19,c,i,'使一个因式为零'),i,[n,.24],.48)
    a.ring(n,.24,.1,.31,c,2,'方程的根')
  }
  a.label('(x + 2)(x − 3) = 0',[0,2],0,.56)
  a.label('S = {−2, 3}',[0,-1.27],2,.68)
  a.captions()
}
const translateB:LessonScene=a=>{
  axis(a,-.74)
  const p=a.ball(1,.44,0,.25,gold,0,'满足条件的例子，左端初值为一')
  const b=a.ball(3,.44,0,.25,sky,0,'右端点')
  a.label('x + 2 < 3',[0,1.89],0,.7)
  a.animate(1,t=>{p.position.x=1-2*t;b.position.x=3-2*t})
  a.label('x < 1',[0,1.21],1,.57)
  segment(a,-4.36,1,-.74,2,green)
  a.label('(−∞, 1)',[0,-1.69],2,.68)
  a.captions()
}
const work:LessonScene=a=>{
  a.box(0,-1.06,0,8.35,.33,1.6,wood,0,'长八米的原料')
  for(const i of range(9))a.path([[i-4,-1.24,.89],[i-4,-.84,.89]],cream,0,.025)
  const left=a.box(-2.5,.02,0,3,.69,.7,sky,1,'第一段')
  const right=a.box(1.5,.02,0,5,.69,.7,gold,1,'第二段')
  a.animate(2,t=>{
    left.scale.x=(3+t)/3;left.position.x=-2.5+.5*t
    right.scale.x=(5-t)/5;right.position.x=1.5+.5*t
  })
  a.label('x + y = 8',[0,1.87],0,.61)
  a.label('xy ≤ 16',[0,1.11],1,.64)
  a.label('x = y = 4',[0,-1.73],2,.61)
  a.captions()
}
export const inequalitiesB:Entry[]=[
  ['同减一个量求一元方程解集','等式 天平平衡，未知量加一等于四。','消去 两边同时减一，等式仍然成立。','检验 三加一正好是四，方程的解集是只含三的集合。',balance(3,1)],
  ['等式同除的非零条件','等式 三倍的未知数等于六。','分组 每边都分成三份，每一份相等。','条件 同除以三得到二，等式两边同除的数必须不等于零。',share],
  ['由因式分解得到根的集合','分解 两个实数的乘积为零，至少有一个因式为零。','分别求解 第一个因式为零得到负二，第二个为零得到三。','合并 取两个解集的并集，原方程的解为负二或三。',productRoots],
  ['判别式为零时的方程解集','方程 考察一个数加一再平方等于零。','重根 图象和横轴只有一个公共点，横坐标是负一。','集合 两个相等的实根在集合中只列一次。',parabola(-1,0,1,'=','(x + 1)² = 0','S = {−1}')],
  ['没有实根与空集','观察 在实数范围里，研究平方加一等于零。','最小值 最低点也在横轴上方，判别式小于零。','结论 不存在符合条件的实数，方程的实数解集是空集。',parabola(0,-1,1,'=','x² + 1 = 0','S = ∅')],
  ['一元二次方程根与系数的关系','根的积 以二和三为根，它们相乘是六，等于首项系数为一时的常数项。','根的和 两根相加是五，一次项系数就是负五。','还原 把两个一次因式相乘，得到平方减去五倍的一次项，再加六等于零。',vieta],
  ['方程组的唯一公共解','直线 蓝线上的点，横纵坐标相等。','交会 黄线上的点，两坐标之和为二。','解集 两线只在一和一对应的点相交，这个有序数对是唯一解。',system('cross')],
  ['平行直线对应无解的方程组','关系 第一条直线的纵坐标等于横坐标。','对照 第二条直线在每个横坐标处都比第一条高两个单位。','无解 两条直线平行且不重合，没有公共点，解集为空集。',system('parallel')],
  ['两条直线重合时的解集','第一式 取横坐标和纵坐标相等的所有点。','第二式 把两边同时乘二，直线的位置没有改变。','公共点 直线上每一个点都同时满足两式，所以有无穷多个解。',system('same')],
  ['加减消元的相反系数','列式 第一个方程是两数之和为五，第二个是两数之差为一。','消元 两式相加，第二个未知数的正负两项抵消，得到第一个数的两倍等于六。','回代 第一个数等于三，代回第一个方程，第二个数等于二。',eliminate],
  ['比较两个实数的作差法','确定顺序 比较三和负一。','移动参照 两数同时加一，把负一移到原点，三移到四。','结论 三减负一等于四，差大于零，所以三大于负一。',signedDistance(3,-1)],
  ['负数倍与不等方向','原关系 负一小于一。','变换 同乘负三，原来左边的点变成三，右边的点变成负三。','结论 三大于负三，所以同乘负数时不等号要反向。',transform(-1,1,-3,0)],
  ['同向不等式的加法性质','比较 上面的蓝段长一，下面的长二。','再比较 把长二和长三的黄段分别接到蓝段右侧。','相加 一加二小于二加三，和仍然保持原方向。',joinLengths(1,2,2,3)],
  ['一元一次不等式的解集','问题 一个数加二小于三。','变形 两边都减二，原来右边的三移到一，得到未知数小于一。','区间 在一处画空心圈，向左延伸，端点一不能取到。',translateB],
  ['同时满足两条不等式','第一条 未知数大于负一，不包括负一。','第二条 未知数小于或等于二，包含二。','取交集 保留两个范围重叠的部分，左端点不取，右端点取。',located(true)],
  ['至少满足一条不等式','第一条 数轴上大于负一的数，向右延伸。','第二条 小于等于二的数，向左延伸。','取并集 每个实数至少落在一个范围内，所以并集是全体实数。',located(false)],
  ['两实根分区间判号','分解 两个因式分别是原数加二和原数减二。','分界 零点负二和二把数轴分成三个区间。','同号 两因式乘积为正时取两根外侧，不含两个零点。',parabola(0,4,1,'>','(x + 2)(x − 2) > 0','x < −2 或 x > 2')],
  ['负二次项和非严格不等式','方向 二次项系数是负一，图象开口向下。','求根 让两个因式分别为零，得负二和零。','取值 取横轴上方和轴上的部分，从负二到零，两端都能取。',parabola(-1,1,-1,'≥','−x(x + 2) ≥ 0','−2 ≤ x ≤ 0')],
  ['重根两侧的符号','观察 平方不可能是负数。','重根 横坐标为二时，平方等于零。','排除 要求严格大于零，除去二，其余实数都可以。',parabola(2,0,1,'>','(x − 2)² > 0','x < 2 或 x > 2')],
  ['算术平均数与几何平均数','两段 用直径上的分点得到两段正长度。','两种平均 从分点到半圆的垂直高度是几何平均数，半径是算术平均数。','比较 分点越靠近圆心，高越接近半径，两段相等时两种平均数相等。',semicircle(2.09)],
  ['定和求积检验取等条件','约束 一根长八米的材料切成两个正长度，要求两段长度乘积最大。','上界 根据均值不等式，乘积不超过四的平方，三米和五米不能达到这个上界。','可取 两段都取四米符合约束，最大乘积为十六平方米。',work],
  ['定积求最省围栏方案','建模 矩形花园面积为九平方米，先看六米乘一点五米的方案。','比较 两边为正且乘积为九，它们的和至少是六。','取等 长宽都为三米时能达到下界，四周围栏最短十二米。',rectangle(6,9,true)],
]


const property=(sides:number[],eq:string,reverse=false):LessonScene=>a=>{
  for(const [i,n] of sides.entries()){
    const y=(1-i)*1.11
    const width=(reverse?1/n:n)*6.5/(reverse?1/Math.min(...sides):Math.max(...sides))
    const bar=a.box(-3.56,y,0,width,.51,.53,[sky,green,gold][i],i,'长度 '+(reverse?'1/':'')+n)
    a.animate(i,t=>{bar.scale.x=t;bar.position.x=-3.56+t*width/2})
    a.label((reverse?'1/':'')+n,[width-3.08,y],i,.46)
  }
  a.label(eq,[0,-1.81],2,.52)
  a.captions()
}
const squareComplete=(k:number,eq:string):LessonScene=>a=>{
  const p=2.08,w=.58*k,x=-w/2-.49,y=.14-w/2
  a.box(x,y,0,p,p,.19,blue,0,'平方项')
  a.label('x²',[x,y,.14],0,.52)
  a.move(a.box(x+p/2+w/2,y,0,w,p,.19,green,0,'一次项的一半'),1,[x+p/2+w/2,y,.07])
  const top=a.box(x+p/2+w*1.5+.12,y,0,w,p,.19,sky,0,'一次项的另一半')
  a.move(top,1,[x,y+p/2+w/2,.06],.4)
  a.animate(1,t=>top.rotation.z=t*pi/2)
  const corner=a.box(2.87,1.38,0,w,w,.22,gold,2,'补上的常数项')
  a.move(corner,2,[x+(p+w)/2,y+(p+w)/2,.09])
  a.label(String(k*k),[x+(p+w)/2,y+(p+w)/2,.32],2,.48)
  a.label(eq,[0,-1.81],2,.52)
  a.captions()
}
const roots=(p:number,q:number,eq:string):LessonScene=>a=>{
  axis(a,-.51)
  for(const [i,n] of [p,q].entries()){
    const dot=a.ball(0,-.21,.1,.19,i?gold:sky,i,'根 '+n)
    a.move(dot,i,[n,-.21,.1],.71)
    a.ring(n,-.91,.13,.29,green,2,'验证解',.03)
  }
  a.label('x₁ + x₂ = '+(p+q),[-1.88,1.33],0,.52)
  a.label('x₁x₂ = '+p*q,[1.88,1.33],1,.52)
  a.label(eq,[0,-1.81],2,.53)
  a.captions()
}
const pair=(p:number,q:number,n:number):LessonScene=>a=>{
  const x0=-3.61,w=7.22/(p+q)
  for(const [j,count] of [p,q].entries()){
    const s=j?1:0,y=j?-.52:.89
    for(const i of range(count)){
      const x=x0+(i+.5)*w
      a.move(a.box(x,y,0,w-.04,.54,.47,j?gold:blue,s,'一个单位'),2,[x+j*p*w,.22],.53)
    }
  }
  a.label('x = '+p+'     y = '+q,[0,1.85],0,.52)
  a.label('x + y = '+n,[0,-1.42],2,.55)
  a.captions()
}

export const quadraticA:Entry[]=[
  ['不等式的传递性','比较 先看长度为二的蓝条。','过渡 绿色条长四，比蓝条长。','传递 黄色条长七，比绿条长，因而蓝条也比黄条短。',property([2,4,7],'2 < 4 且 4 < 7 ⇒ 2 < 7')],
  ['正数取倒数时不等号反向','前提 取两个正数二和三，二比较小。','取倒数 二分之一比三分之一大。','解释 把原不等式两边除以两个正数的积，就会得到倒数之间的反向关系。',property([2,3],'2 < 3 ⇒ 1/2 > 1/3',true)],
  ['配方找出二次函数最低点','拆项 平方项旁边有两个宽为一的长条，合起来就是两倍的一次项。','拼合 把其中一条转到上面，右上角缺一个单位正方形。','补齐 补一再减一，得到自变量加一的平方减一，最小值为负一。',squareComplete(1,'x² + 2x = (x + 1)² − 1')],
  ['开口向下且无实根时的符号','图象 这条抛物线开口向下。','最高点 顶点纵坐标是负一，仍在横轴下方。','范围 对每一个实数，函数值都严格小于零。',parabola(0,-1,-1,'<','y = −x² − 1','x ∈ ℝ')],
  ['开口向上的抛物线何时严格为正','开口 平方减九对应一条开口向上的抛物线。','分界 横轴交点的横坐标分别是负三和三。','外侧 两个根外侧图象在横轴上方，不能把根本身算进去。',parabola(0,9,1,'>','x² − 9 > 0','x < −3 或 x > 3')],
  ['用二次不等式确定花圃边长','建模 长和宽之和是四米，希望面积至少三平方米。','变形 横坐标表示一边长度，面积减三可以化成一减去这一边与二之差的平方。','范围 图象在横轴及其上方的部分，对应边长一米到三米，两端都可取。',parabola(2,1,-1,'≥','x(4 − x) ≥ 3','1 ≤ x ≤ 3')],
  ['重根时的严格不等式不能包含切点','方程 自变量加一的平方只能为非负数。','切点 在负一处平方恰好等于零。','排除 要求严格大于零，就要把负一剔除，其余实数全都符合。',parabola(-1,0,1,'>','(x + 1)² > 0','x ≠ −1')],
]
export const quadraticB:Entry[]=[
  ['方程两边平方可能产生增根','原式 要求一个数等于二。','平方 两边平方后，正二与负二的平方都等于四。','检验 代回原式，负二不符合，只保留正二。',a=>{
    axis(a,-.5)
    a.ball(2,-.19,.1,.18,sky,0,'原来的解')
    const extra=a.ball(2,-.19,.1,.18,red,1,'增根')
    a.move(extra,1,[-2,-.19,.1],.83)
    a.animate(2,t=>extra.scale.setScalar(1-t))
    a.ring(2,-.88,0,.34,gold,2,'代回原式符合')
    a.label('x = 2 ⇒ x² = 4',[0,1.48],0,.62)
    a.label('−2 ≠ 2',[0,-1.74],2,.58)
    a.captions()
  }],
  ['配方法解一元二次方程','拆开 一次项是自变量的四倍，拆成两个相同的长条。','补角 重新拼合后缺边长二的正方形，两边都加四。','开方 自变量加二的平方等于九，开平方得到正负三，所以原方程的根是一和负五。',squareComplete(2,'x² + 4x = 5 ⇒ (x + 2)² = 9')],
  ['由根的和与积构造二次方程','求和 已知两根为负二和三，它们的和是一。','求积 两根相乘得到负六。','构造 将两根之和的相反数作为一次项系数，两根之积作常数项，二次项系数取一。',roots(-2,3,'x² − x − 6 = 0')],
  ['根与系数关系里的符号','根和 两根为负三和负一，和是负四。','根积 两个负数的乘积为正三。','系数 二次项系数为一时，一次项系数是根和的相反数，所以等于正四。',roots(-3,-1,'x² + 4x + 3 = 0')],
  ['代入消元后还要回代','条件 两个数相加为七，第二个数比第一个数多一。','代入 用第一个数加一代替第二个数，算出第一个数为三，回代得到四。','检验 拼在一起是七，又相差一，这一对数同时满足两个方程。',pair(3,4,7)],
  ['等式的传递性','左边 一段绳子的长度是五个单位。','中间 另一段与它等长，也是五个单位。','推出 第三段与第二段等长，因而第一段和第三段也等长。',property([5,5,5],'a = b 且 b = c ⇒ a = c')],
  ['乘正数不改变不等号方向','比较 先在数轴上标出负一和二。','放大 两个数同时乘正二，到原点的距离变成原来的两倍。','检查 负二仍在四左边，大小关系没有反转。',transform(-1,2,2,0)],
  ['无实根的二次不等式可以无解','观察 开口向上，最低点横坐标为一。','判别 最小值仍为正一，曲线与横轴没有交点。','解集 要求函数值小于零，没有符合的实数，解集是空集。',parabola(1,-1,1,'<','(x − 1)² + 1 < 0','∅')],
  ['利用重根解非负不等式','函数 自变量减二的平方对应开口向上的抛物线。','等号 在二处取零，其余位置都为正。','合并 要求大于或等于零，包含切点和它两边的全部实数。',parabola(2,0,1,'≥','(x − 2)² ≥ 0','x ∈ ℝ')],
]
