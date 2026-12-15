import type { Entry } from './books.ts'
import { type LessonScene, sky, green, gold, red, cream, blue, wood, range, pi } from './stage.ts'

type Stage=Parameters<LessonScene>[0]
type Unit=[string,Entry[]]
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const tens=(n:number)=>Math.floor(n/10)
const xAt=(i:number)=>(i%10-4.5)*.79

// 用实物的平面描出轮廓，再分开比较。
const face=(kind:'圆'|'正方形'|'长方形'):LessonScene=>a=>{
  const w=kind==='长方形'?3.05:2.23
  const shape=(x:number,d:number,c:number,s:number,note:string)=>{
    if(kind!=='圆')return a.box(x,0,0,w,2.23,d,c,s,note)
    const disc=a.drum(x,0,0,w/2,d,c,s,note)
    disc.rotation.x=pi/2
    return disc
  }
  const obj=shape(-2,kind==='正方形'?w:1.58,sky,0,kind==='圆'?'圆柱':kind==='正方形'?'正方体':'长方体')
  a.animate(0,t=>{obj.rotation.y=.61*(1-t);obj.rotation.x=(kind==='圆'?pi/2:0)+.34*(1-t)})
  const trace=shape(-2,.075,gold,1,kind)
  trace.position.z=1.24
  a.move(trace,1,[2,0,0],.42)
  a.animate(2,t=>{obj.rotation.y=-.57*t;obj.rotation.x=(kind==='圆'?pi/2:0)+.4*t})
  a.label(kind,[2,-1.59],2)
  a.captions()
}
function tile(a:Stage,p:number[][],x:number,y:number,c:number,s:number,note:string) {
  const outline=new a.T.Shape(p.map(([u,v])=>new a.T.Vector2(u,v)))
  return a.solid(new a.T.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:false}),c,[x,y,0],s,note)
}
const triangles=(shear:number):LessonScene=>a=>{
  const w=1.21
  const vertices=[[-w-shear,-w],[w-shear,-w],[w+shear,w]]
  const u=tile(a,vertices,-2,0,sky,0,'直边围成三角形')
  const v=tile(a,vertices,2,0,gold,0,'相同的三角形')
  a.animate(1,t=>{v.rotation.z=pi*t;v.position.z=.52*Math.sin(pi*t)})
  a.move(u,2,[0,0])
  a.move(v,2,[0,0])
  a.label(shear?'平行四边形':'正方形',[0,1.83],2)
  a.captions()
}
const shapes:Entry[]=[
  ['长方体上找长方形','观察 长方体有平平的面。','描画 把正对着我们的这个面描下来。','对照 图形有四条直边，两条长，两条短。',face('长方形')],
  ['正方体上找正方形','观察 正方体每个面一样大。','移出 沿一个面的边缘描一圈。','数边 描出的正方形有四条一样长的边。',face('正方形')],
  ['圆柱底面上的圆','底面 把圆柱的底面对准我们。','描边 沿着弯曲的边描一圈。','对比 得到的是圆，圆没有尖尖的角。',face('圆')],
  ['用小棒围三角形','第一边 先摆一根小棒做底边。','第二边 从左端向上斜着摆第二根。','围住 第三根连起两个端点，三条直边围成三角形。',a=>{
    const corners=[[-2,-1,0],[2,-1,0],[-.67,1.63,0]]
    for(const i of range(3)){
      const u=corners[i],v=corners[(i+1)%3]
      const edge=a.rod(u,v,.09,[sky,gold,green][i],i,'第 '+(i+1)+' 条边')
      a.ball(u[0],u[1],0,.16,cream,i,'顶点')
      a.animate(i,t=>edge.position.y=(u[1]+v[1])/2+.74*(1-t))
    }
    a.captions()
  }],
  ['长方形框拉成平行四边形','起点 四根小棒围成长方形，角上能转动。','推移 把上边向右推，左右两根同时倾斜。','观察 形状变了，上下两条边仍然平行，左右两条边也平行。',a=>{
    const bottom=-1.12
    a.box(-.66,bottom,0,3.89,.12,.21,sky,0,'底边')
    const top=a.box(-.66,1.18,0,3.89,.12,.21,sky,0,'对边')
    for(const d of [-1,1]){
      const x=-.66+d*1.95
      const side=a.box(x,0,0,.14,2.3,.22,gold,0,'侧边')
      a.ball(x,bottom,0,.15,cream,0,'固定端')
      const joint=a.ball(x,0,0,.15,cream,0,'活动端')
      a.animate(1,t=>{
        const dx=2.3*Math.sin(t*.61),dy=2.3*Math.cos(t*.61)
        side.rotation.z=-t*.61
        side.position.set(x+dx/2,bottom+dy/2,0)
        joint.position.set(x+dx,bottom+dy,0)
        top.position.set(-.66+dx,bottom+dy,0)
      })
    }
    a.label('平行四边形',[0,1.69],2)
    a.captions()
  }],
  ['两个三角形拼正方形','选择 拿两块完全一样的三角板，每块都有两条一样长的短边。','旋转 把右边的三角板转半圈。','拼合 两条最长的边完全重合，拼成正方形。',triangles(0)],
  ['两个三角形拼平行四边形','观察 看看这两个相同的三角形。','转动 把其中一个转半圈。','拼接 让两条斜边贴在一起，外面四条边围成平行四边形。',triangles(.63)],
  ['按形状分类','观察 摆出两块正方形和两个圆，颜色各不相同。','分组 把形状一样的移到一起。','核对 左边的都有四个角，右边的都没有角。',a=>{
    for(const i of range(4)){
      const x=-3+i*2,c=i<2?sky:gold
      const o=i%2?a.drum(x,0,0,.78,.31,c,0,'圆'):a.box(x,0,0,1.39,1.39,.31,c,0,'正方形')
      if(i%2)o.rotation.x=pi/2
      a.move(o,1,[i%2?2:-2,i<2?1:-.84],.22)
    }
    for(const x of [-2,2])a.ring(x,.08,.43,1.11,cream,2,'同类图形').userData.scale.y=1.8
    a.captions()
  }],
]

// 十格中蓝珠为原先的十，黄珠是零头。两种减法拿走的顺序不同。
const subtract=(n:number,k:number,method:'破十'|'平十'|'想加'='破十'):LessonScene=>a=>{
  const ones=n-10,left=n-k
  const add=method==='想加',flat=method==='平十'
  for(const i of range(n)){
    const x=xAt(i),y=i<10?.65:-.7
    const take=flat?i>=left:i>=10-k&&i<10
    const extra=add&&i>=k
    a.ring(x,y,-.3,.34,0x618d84,0,'十格',.024)
    const o=a.ball(x,y,0,.293,(add?extra:i>=10)?gold:sky,extra?1:0,'第 '+(i+1)+' 颗')
    if(add){
      if(extra)a.animate(1,t=>{o.position.y=y-1.23*(1-t)})
      else a.animate(2,t=>o.scale.setScalar(1-.78*t))
    }else if(take){
      a.animate(flat&&i<10?2:1,t=>{
        o.position.y=y+(i<10?1:-1)*t
        o.scale.setScalar(1-t)
      })
    }else if(!flat&&i>=10)a.move(o,2,[xAt(i-k),.65],.31)
  }
  const middle=add?k+' + '+left+' = '+n:flat?n+' − '+ones+' = 10':'10 − '+k+' = '+(10-k)
  a.label(middle,[0,1.86],1,.54)
  a.label(n+' − '+k+' = '+left,[0,-1.58],2,.61)
  a.captions()
}
const takeAway:Entry[]=[
  ['十几减九的破十法','分开 十四分成十和四。','破十 从十颗蓝珠里拿走九颗，剩下一颗。','合并 一和四合成五，十四减九等于五。',subtract(14,9)],
  ['十几减九的平十法','拆九 十四先减四就到十，把九分成四和五。','平十 先移走四颗黄珠，剩下整整十颗。','再减 十减五得五，一共去掉了九颗。',subtract(14,9,'平十')],
  ['想加法算减法','思考 十四减九，可以想九加几等于十四。','补足 加上五颗正好十四颗。','验证 十四里去掉九，还剩五颗。',subtract(14,9,'想加')],
  ['十几减八','分开 十三是十和三。','破十 十减八还剩二。','合并 二加三等于五，十三减八得五。',subtract(13,8)],
  ['十几减七','分开 十五是十和五。','破十 十减七剩三。','合并 三加五得八，十五减七等于八。',subtract(15,7)],
  ['十几减六','拆六 把六分成二和四。','平十 十二减二得十。','再减 十减四得六，所以十二减六等于六。',subtract(12,6,'平十')],
  ['十几减五','求差 十三减五，先想五加几得十三。','补足 五加八等于十三。','逆推 十三减五等于八。',subtract(13,5,'想加')],
  ['十几减四','拆数 十一分成十和一。','破十 十减四剩六。','合并 六加一得七，十一减四等于七。',subtract(11,4)],
  ['十几减三','拆三 从十二里减三，可以先去二。','平十 十二减二得十。','再减 还要减一，十减一得九。',subtract(12,3,'平十')],
  ['十几减二','思考 十一减二，想二加几等于十一。','补足 加九颗正好十一颗。','验证 十一减二等于九。',subtract(11,2,'想加')],
]
// 一根蓝条由十格组成，散粒与条上的每一格等大。
function bar(a:Stage,x:number,y:number,s:number,c=sky) {
  const g=a.group(x,y,0,s,'一条表示一个十')
  for(const i of range(10))g.add(a.box(0,(i-4.5)*.26,0,.26,.247,.27,c))
  return g
}
const counter=(values:number[]):LessonScene=>a=>{
  const cols=values.includes(100)?3:2
  a.box(-1.41,-1.59,0,cols*1.64,.23,.82,wood,0,'计数器')
  for(const col of range(cols)){
    const x=-1.41+((cols-1)/2-col)*1.64
    const note=['个位','十位','百位'][col]
    a.label(note,[x,2.07],0,.49)
    a.drum(x,.08,0,.05,3.31,cream,0,note)
    for(const i of range(9)){
      const disc=a.drum(x,-1.29+i*.33,0,.55,.26,[gold,sky,green][col],0,'表示 '+10**col)
      a.actions.push((s,t)=>{
        const count=(v:number)=>Math.floor(v/10**col)%10
        const from=count(values[s-1]??0),to=count(values[s])
        const u=clamp(from+(to-from)*t-i)
        disc.visible=u>0
        disc.scale.setScalar(u)
      })
    }
  }
  values.forEach((v,i)=>a.label(String(v),[2.49,1.38-i*1.27],i,.91,['#97ddff','#ffdd70','#fdad92'][i]))
  a.captions()
}
const compareNumbers=(m:number,n:number):LessonScene=>a=>{
  const minimal=tens(m)===tens(n)
  for(const [s,v] of [m,n].entries()){
    const x=s?2.38:-2.38
    for(const i of range(tens(v)))bar(a,x-1.61+i*.32,0,s,minimal?blue:sky)
    for(const i of range(v%10))a.box(x+1.53,-1.17+i*.26,0,.25,.25,.25,minimal?gold:cream,s,'一个一')
    a.label(String(v),[x,1.84],s,.7)
  }
  a.label(m+(m<n?' < ':' > ')+n,[0,-1.72],2,.63)
  a.captions()
}
const numbers:Entry[]=[
  ['十个十是一百','十根 每根蓝条都有十个小格。','百格 把十根蓝条并排拼紧。','计数 十个十合成一个百，总共一百格。',a=>{
    for(const i of range(10))a.move(bar(a,xAt(i),0,0),1,[(i-4.5)*.26,0])
    a.path([[-1.46,-1.46],[-1.46,1.46],[1.46,1.46],[1.46,-1.46],[-1.46,-1.46]],gold,2)
    a.label('100',[2.68,0],2,.91)
    a.captions()
  }],
  ['数过整十关口','二十九 两个十和九个一是二十九。','三十 再添一颗，个位满十，十位添一颗。','三十一 继续数，个位又有一颗，就是三十一。',counter([29,30,31])],
  ['两位数的组成与读写','几十 十位四颗，个位空着，写零占位，读四十。','几十几 个位添两颗，读作四十二。','换位 如果十位两颗，个位四颗，就变成二十四。',counter([40,42,24])],
  ['从九十八数到一百','起点 九个十和八个一，就是九十八。','再添一 个位加一，得到九十九。','进位 再加一，十个一合成一个十，十个十又合成一百。',counter([98,99,100])],
  ['百数表横竖的规律','横看 从二十一数到三十，向右一格多一。','竖看 换到下一行，同一列的数多十。','推断 二十五下面是三十五，再下面是四十五。',a=>{
    for(const i of range(30)){
      const s=tens(i),x=xAt(i),y=1.38-s*1.24
      a.box(x,y,0,.73,.73,.3,i%10===4?red:blue,s,'第 '+(s+3)+' 行')
      a.label(String(i+21),[x,y,.23],s,.51)
    }
    a.move(a.ring(xAt(4),1.38,.41,.55,gold,1,'同一列'),1,[xAt(4),.14])
    a.ring(xAt(4),-1.10,.41,.55,green,2,'比三十五多十')
    a.captions()
  }],
  ['比大小先看十位','左边 三十九有三个十和九个一。','右边 四十一有四个十和一个一。','比较 三个十比四个十少，所以三十九小于四十一。',compareNumbers(39,41)],
  ['十位相同再看个位','左边 五十七有五个十和七个一。','右边 五十三也有五个十，只有三个一。','比较 十位相同，个位七大于三，所以五十七大于五十三。',compareNumbers(57,53)],
  ['多一些和多得多','基准 第一排有二十格。','接近 第二排有二十二格，比二十多一些。','相差大 第三排有六十格，比二十多得多。',a=>{
    for(const [s,n] of [20,22,60].entries()){
      const y=1.37-s*1.27
      for(const i of range(n))a.box(-3.78+i*.119,y,0,.105,.55,.41,[sky,gold,green][s],s,'一格')
      a.label(String(n),[-3.27+n*.119,y],s)
    }
    a.captions()
  }],
  ['用两颗珠子摆不同的数','个位 两颗珠子都放在个位，表示二。','各一颗 十位和个位各放一颗，表示十一。','十位 都放到十位，表示二十，两颗珠子一共能摆这三个数。',counter([2,11,20])],
]

// 同一套十进制积木配合口算和竖式。退位时展开一条，进位时将散粒拼回一条。
const calculation=(n:number,k:number,written=false):LessonScene=>a=>{
  const sign=k<0?'−':'+',m=Math.abs(k),total=n+k
  const dx=k<0?-1:1,units=n%10,delta=dx*(m%10)
  const borrow=units+delta<0,carry=units+delta>=10
  const left=written?-4.02:-3.68
  const barX=(i:number)=>left+i*.36
  const onesX=written?-.64:1.37
  const yAt=(i:number)=>.26*(i%10-4.5)
  const looseX=(i:number)=>onesX+.44*tens(i)
  const bars=tens(n)-(borrow?1:0)
  for(const i of range(bars+Math.max(0,dx*tens(m)))){
    const extra=i>=bars
    const b=bar(a,barX(i),0,extra?(written?2:1):0,extra?green:sky)
    if(extra)a.animate(written?2:1,t=>b.position.y=2.41*(1-t))
    if(dx<0&&i>=bars-tens(m))a.animate(written?2:1,t=>{b.position.y=t*1.84;b.scale.setScalar(1-t)})
  }
  const available=units+(borrow?10:0)+Math.max(delta,0)
  for(const i of range(available)){
    const expanded=borrow&&i<10,extra=delta>0&&i>=units
    const slot=borrow&&i>=10?i-10:i
    const x=expanded?barX(bars):looseX(slot)
    const o=a.box(x,yAt(slot),0,.252,.247,.27,expanded?sky:extra?green:gold,extra?1:0,expanded?'从十位换来的一个一':'一个一')
    a.animate(1,t=>{
      const u=clamp((t-.5)*2)
      o.position.x=expanded?x+(onesX+.44-x)*clamp(t*2):x
      o.position.y=yAt(slot)+(extra?1.77*(1-clamp(t*2)):0)
      if(carry){
        const dest=i<10?barX(tens(total)-1):onesX
        o.position.x+=(dest-x)*u
      }
      if(delta<0&&i>=available+delta){
        o.scale.setScalar(1-u)
        o.position.y+=u*1.63
      }
    })
  }
  if(written){
    const tx=2.04,ux=3.52
    const digit=(v:number,x:number,y:number,s:number)=>a.label(String(v),[x,y],s,.85)
    for(const [i,v] of [n,m,total].entries()){
      const y=[1.57,.38,-1.13][i]
      if(v>=10)digit(tens(v),tx,y,i===2?2:0)
      digit(v%10,ux,y,i===2?1:0)
    }
    a.label(sign,[1,.38],0,.83)
    a.path([[.53,-.31],[4.21,-.31]],cream)
    if(carry)a.label('1',[tx+.55,-.01],1,.41,'#ffce60')
    if(borrow)a.ball(tx,2.12,0,.081,red,1,'退位点')
    a.move(a.ring(ux,-1.13,.2,.57,gold,1,'当前数位'),2,[tx,-1.13])
  }else{
    a.label(n+' '+sign+' '+m,[0,1.93],0,.64)
    a.label('= '+total,[3.39,0],2,.72)
    a.path([[left-.32,-1.47],[left-.32,-1.75],[onesX+.87,-1.75],[onesX+.87,-1.47]],gold,2)
  }
  a.captions()
}
const mental:Entry[]=[
  ['整十数加整十数','单位 三十里面有三个十。','相加 再放两个十，三个十加两个十是五个十。','读数 三十加二十等于五十。',calculation(30,20)],
  ['整十数减整十数','单位 七十有七个十。','相减 去掉三个十，还有四个十。','读数 七十减三十等于四十。',calculation(70,-30)],
  ['整十数加一位数','十位 四十就是四个十。','个位 加入六个一，十位不变。','合成 四十加六等于四十六。',calculation(40,6)],
  ['两位数减去个位上的数','观察 五十三是五个十和三个一。','去掉 减去三个一，十位不变。','结果 五十三减三等于五十。',calculation(53,-3)],
  ['两位数加一位数不进位','分解 二十三分成二十和三。','个位 三加四等于七，没到十。','合并 二十加七等于二十七。',calculation(23,4)],
  ['两位数加一位数进位','观察 二十七里有七个一。','凑十 加五个一，七加五得十二，换成一个十和两个一。','合并 两个十变三个十，还有两个一，一共三十二。',calculation(27,5)],
  ['两位数加整十数','观察 三十四里面有三个十和四个一。','十位 加二十，就是再添两个十。','结果 五个十和四个一合成五十四。',calculation(34,20)],
  ['两位数减整十数','观察 六十七里有六个十。','十位 减二十就是去掉两个十，个位还是七。','合并 剩下四个十和七个一，结果是四十七。',calculation(67,-20)],
  ['两位数减一位数不退位','观察 三十八有八个一。','个位 从八个一里减五个一，剩下三个一。','合并 三个十和三个一合成三十三。',calculation(38,-5)],
  ['两位数减一位数退位','观察 四十二减七，两个一不够减。','换十 拆开一个十，用十二个一减七，剩五个一。','合并 三个十和五个一是三十五。',calculation(42,-7)],
  ['整十数减一位数','观察 五十的个位是零，不能直接减六。','拆十 把一条拆成十格，十减六等于四。','合并 还剩四个十和四个一，五十减六等于四十四。',calculation(50,-6)],
]
const written:Entry[]=[
  ['竖式中相同数位对齐','列式 三十二加五，五写在二的下面。','个位 二加五等于七，在横线下方个位写七。','十位 三个十没有变，十位写三，得三十七。',calculation(32,5,true)],
  ['笔算两位数加法不进位','对齐 二十四加三十三，个位对齐个位，十位对齐十位。','个位 四加三等于七，写在个位。','十位 二加三等于五，合起来是五十七。',calculation(24,33,true)],
  ['笔算加法满十进一','列式 三十六加二十七，从个位算起。','进位 六加七等于十三，个位写三，向十位进一。','十位 三加二再加进来的一，得六，结果是六十三。',calculation(36,27,true)],
  ['个位刚好满十怎么写','列式 四十二加十八。','进位 二加八正好是十，个位写零，向十位进一。','十位 四加一再加一，和是六十。',calculation(42,18,true)],
  ['笔算两位数减法不退位','列式 五十八减二十三，两个数的个位对齐。','个位 八减三等于五。','十位 五减二等于三，差是三十五。',calculation(58,-23,true)],
  ['笔算减法退一当十','列式 五十二减二十六，个位二不够减六。','退位 向十位退一，在十位上面点个点，十二减六得六。','十位 十位只剩四，四减二等于二，差是二十六。',calculation(52,-26,true)],
  ['被减数个位是零的退位','列式 七十减三十四，零不够减四。','退位 从十位退一当十，十减四得六。','十位 六减三等于三，所以七十减三十四得三十六。',calculation(70,-34,true)],
]

export const lower:Unit[]=[
  ['第一单元',shapes],
  ['第二单元',takeAway],
  ['第三单元',[...numbers,...mental.slice(0,4)]],
  ['第四单元',mental.slice(4)],
  ['第五单元',written],
]
// 配对后把未配上的一段圈出，反向问题用同一数量关系还原。
const more=(m:number,n:number,question:'相差'|'较大'|'较小'):LessonScene=>a=>{
  const d=m-n,short=question==='较小',difference=question==='相差'
  for(const i of range(m)){
    const x=(i-(m-1)/2)*.69
    const top=a.ball(x,.78,0,.287,i<n?sky:gold,short||difference?0:1,'上排第 '+(i+1)+' 颗')
    if(i>=n)a.move(top,1,[x+.38,.78],.4)
    if(i<n){
      a.move(a.ball(x-.36,-1.14,0,.287,green,short?2:difference?1:0,'下排第 '+(i+1)+' 颗'),short?2:1,[x,-.64])
      a.path([[x,-.32],[x,.43]],cream,short?2:1,.017)
    }
  }
  const center=n*.345+.38
  a.ring(center,.78,.41,.52,red,1,'相差的部分').userData.scale.x=d*.71
  a.label(difference?m+' − '+n+' = '+d:short?m+' − '+d+' = '+n:n+' + '+d+' = '+m,[0,-1.67],2,.65)
  a.captions()
}
const relation:Entry[]=[
  ['求两种物品的总数','已知 左边有四本书，右边有五本书。','合并 把两边的书排到同一个书架上。','总量 四加五等于九，两边共有九本。',a=>{
    a.box(0,-1,0,8.79,.21,1.62,wood,0,'书架')
    for(const i of range(9)){
      const x=(i-4)*.64
      const o=a.book(x+(i<4?-.98:.98),-.12,0,i<4?red:sky,0,'书')
      o.rotation.z=pi/2
      a.move(o,1,[x,-.12])
    }
    a.label('4 + 5 = 9',[0,1.46],2,.73)
    a.captions()
  }],
  ['总数已知求一部分','总量 有十五颗珠子，蓝色和黄色合在一起。','已知 其中蓝色八颗，把这八颗拨到一边。','未知 十五减八等于七，黄色有七颗。',a=>{
    for(const i of range(15)){
      const b=a.ball((i-7)*.54,.16,0,.25,i<8?sky:gold,0,'一颗珠子')
      if(i<8)a.move(b,1,[(i-7)*.54,1.17])
    }
    a.label('15 − 8 = 7',[0,-1.14],2,.79)
    a.captions()
  }],
  ['增加后求现在的数量','原来 原来车库里有三辆小车。','开进 又开来两辆。','现在 三加二等于五，车库里有五辆车。',a=>{
    for(const i of range(5)){
      const car=a.size(a.cart(i<3?i*2-2:-4.26,i<3?.81:-.59,i<3?sky:red,i<3?0:1,'小车'),.82)
      if(i>=3)a.move(car,1,[(i-3.5)*2,-.59])
    }
    a.label('3 + 2 = 5',[0,-1.74],2)
    a.captions()
  }],
  ['知道现在和增加量求原来','现在 现在架子上有九个苹果。','增加 其中三个刚刚放上去。','还原 从九个里去掉新放的三个，原来有六个。',a=>{
    a.box(0,-.36,0,8.78,.18,1.54,wood,0,'架子')
    for(const i of range(9)){
      const x=(i-4)*.93
      const p=a.fruit(x,.14,0,i<6?red:green)
      if(i>=6)a.move(p,1,[x,1.21])
    }
    a.label('9 − 3 = 6',[0,-1.36],2,.68)
    a.captions()
  }],
  ['求一个数比另一个数多几','上排 上面有十一个球。','配对 下面有八个球，对齐以后有八对。','多几 上面多出三个，十一减八等于三。',more(11,8,'相差')],
  ['求一个数比另一个数少几','观察 上排十二个，下排只有七个。','配对 一一对应后，上面多出五个。','少几 上面多五个，就是下面比上面少五个。',more(12,7,'相差')],
  ['求比一个数多几的数','基准 下面有六个球。','增加 上面先摆同样多，再摆三个。','相加 上面比下面多三个，六加三得九。',more(9,6,'较大')],
  ['求比一个数少几的数','基准 上面有十个球。','少的部分 下面比上面少四个，先圈出四个不用配对的。','结果 剩下六个正好配成六对，下面有六个。',more(10,6,'较小')],
]
function token(a:Stage,x:number,y:number,amount:string,s:number,c=gold){
  const g=a.group(x,y,.1,s,amount+'教学代币')
  const disk=a.drum(0,0,0,.56,.18,c,0)
  disk.rotation.x=pi/2
  g.add(disk,a.ring(0,0,.1,.49,cream,0,'',.022),a.label(amount,[0,0,.14],0,.43,'#102d35'))
  return g
}
const exchange=(large:string,small:string):LessonScene=>a=>{
  const original=token(a,-2.9,.22,large,0,green)
  a.size(original,1.54)
  for(const i of range(10)){
    const x=(i%5)*1.16-.97,y=i<5?.84:-.43
    a.move(token(a,x-1,y,small,1),1,[x,y])
  }
  a.label(large+' = 10'+small.slice(1),[0,-1.57],2,.66)
  a.captions()
}
const shopping:Entry[]=[
  ['认识元角分','单位 观察教学代币上的单位，先找到一元。','再看 这枚写着一角，同样写一，单位不同。','分 最后一枚标着一分，认钱要一起看数和单位。',a=>{
    for(const [i,v] of ['1元','1角','1分'].entries()){
      const o=a.size(token(a,(i-1)*2.68,0,v,i,[green,gold,cream][i]),1.91-i*.26)
      a.animate(i,t=>o.rotation.y=(1-t)*pi)
    }
    a.captions()
  }],
  ['一元可以换几角','整元 左边是一元。','零钱 把一角的代币排成两排，每排五枚。','等值 十枚一角合起来是十角，正好等于一元。',exchange('1元','1角')],
  ['一角可以换几分','整角 左边是一角。','零钱 数一数，右边有十枚一分。','等值 十个一分合起来等于一角。',exchange('1角','1分')],
  ['同样的钱可以怎样付','标价 玩具车标价十元。','第一种 用两枚五元的教学代币付款。','第二种 也可以用一枚十元代币，两种付法一样多。',a=>{
    a.cart(-2.67,.17,red,0,'玩具车')
    a.label('10元',[-2.67,-1],0)
    for(const d of [-1,1])a.move(token(a,3.43,.76,'5元',1),1,[1.66+d*.69,.76])
    a.move(token(a,3.43,-.87,'10元',2,green),2,[1.66,-.87])
    a.captions()
  }],
  ['元和角合起来付钱','标价 一本笔记本两元五角。','元 先付两枚一元的教学代币。','角 还差五角，补一枚五角的代币就够了。',a=>{
    a.book(-2.48,.46,0,red,0,'笔记本').rotation.x=.78
    a.label('2元5角',[-2.48,-.79],0)
    for(const i of range(2))a.move(token(a,i*1.42,1.61,'1元',1,green),1,[i*1.42,0])
    a.move(token(a,2.84,1.61,'5角',2),2,[2.84,0])
    a.captions()
  }],
  ['购物时怎样找零','标价 三元一本的画册，买一本。','付款 付五元，换成五个一元来看。','找零 留下三元，把多付的两元找回来。',a=>{
    a.book(-2.36,.99,0,red,0,'画册').rotation.x=.68
    a.label('3元',[-2.36,.06],0)
    a.actor(3.61,.48,sky,0,'顾客',.84)
    for(const i of range(5)){
      const x=(i-2)*1.28
      const coin=token(a,x,-1.14,'1元',1)
      if(i>=3)a.move(coin,2,[x+.98,-1.14],.51)
    }
    a.label('5 − 3 = 2',[.65,1.43],2)
    a.captions()
  }],
  ['两件商品够不够买','预算 一共有十元。','估算 车子七元，画册五元，合起来超过十元。','说明 七加五等于十二，十元还差两元。',a=>{
    token(a,-3.31,.31,'10元',0,green)
    a.cart(-.53,.38,red,1,'玩具车')
    a.book(2.43,.41,0,green,1,'画册').rotation.x=.89
    a.label('7元',[-.53,-.52],1)
    a.label('5元',[2.43,-.52],1)
    a.label('7 + 5 = 12 > 10',[0,-1.59],2)
    a.captions()
  }],
]
lower.push(
  ['第二单元',[
    ['从问题里选条件','问题 这里有十三个苹果，送出六个，想知道还剩几个。','选择 旁边还有两本书，这个条件和苹果的数量无关。','计算 十三减六得七，还剩七个苹果。',a=>{
      for(const i of range(13)){
        const x=-3.98+i%7*.93
        const o=a.fruit(x,i<7?.76:-.39)
        if(i>=7)a.animate(2,t=>{o.position.y=-.39-t;o.scale.setScalar(1-t)})
      }
      for(const i of range(2))a.move(a.book(3.2,i*.3,0,green,0,'无关条件'),1,[3.72,i*.3+1])
      a.label('13 − 6 = 7',[0,-1.52],2)
      a.captions()
    }],
  ]],
  ['第四单元',[
    ['连续减去相同的数','分装 十七个球，每五个装一盒。','连减 装完第一盒剩十二个，第二盒装完还剩七个。','判断 再装一盒剩两个，不够五个，共装满三盒。',a=>{
      for(const i of range(17)){
        const row=Math.floor(i/5),x=(i%5)*.64-1.27
        const o=a.ball(x,row*.91-1.33,0,.28,row===3?gold:sky,0,'一颗球')
        if(row<3)a.move(o,row<2?1:2,[x-1.86,row*.91-1.33])
      }
      for(const i of range(3))a.box(-1.86,i*.91-1.71,0,3.42,.12,.92,wood,i<2?1:2,'一盒五个')
      a.label('17 − 5 − 5 = 7',[2.25,.43],1,.53)
      a.label('7 − 5 = 2',[2.25,-.51],2,.58)
      a.captions()
    }],
  ]],
  ['第六单元',relation],
  ['欢乐购物街',shopping],
  ['复习与关联',[
    ['复习数位上的零','写数 十位上六颗，个位空着，读作六十。','比较 个位添三颗，变成六十三。','变化 拿掉十位上六颗，只剩个位三颗，记作三。',counter([60,63,3])],
    ['复习进位的来历','列式 四十五加三十八，个位对齐。','进位 五加八得十三，十个一组成一个十，个位写三。','结果 四个十加三个十再加一个十，总共八个十，和是八十三。',calculation(45,38,true)],
    ['复习退位后的十位','列式 六十一减二十五，先看个位。','退位 从十位取出一个十，十一减五等于六。','检验 十位剩五，五减二得三，差是三十六。',calculation(61,-25,true)],
    ['比较问题中的相同部分','观察 上面有十二颗，下面有九颗。','对齐 两排左端对齐，每一对球组成相同的部分。','差值 上面多三颗，下面就少三颗，相差三颗。',more(12,9,'相差')],
    ['拼长方形有几种方向','观察 两块一样大的正方形。','上下 上下拼，得到竖着的长方形。','左右 左右拼，得到横着的长方形，转一下就能重合。',a=>{
      for(const d of [-1,1]){
        const tile=a.box(2.47*d,0,0,1.79,1.79,.24,d<0?sky:gold,0,'正方形')
        a.animate(1,t=>tile.position.set(2.47*d*(1-t),d*.9*t,0))
        a.animate(2,t=>{tile.position.x+=d*.9*Math.sin(t*pi/2);tile.position.y*=Math.cos(t*pi/2);tile.rotation.z=-t*pi/2})
      }
      a.captions()
    }],
  ]],
)
