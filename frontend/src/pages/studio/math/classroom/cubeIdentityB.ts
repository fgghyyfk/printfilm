import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result } from './mathLab.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

function cubeSlices(a:Stage,n:number,subtract:boolean){
  const cut=subtract?5-n:3,k=.347
  const o=a.group(0,.1,0,0,'按三条互相垂直的方向切分')
  o.rotation.set(.31,-.47,0)
  for(const i of range(8)){
    const side=[i&1,i>>1&1,i>>2],j=side[0]+side[1]+side[2]
    const p=side.map(u=>k*(u?cut:-n)/2)
    const [x,y,z]=side.map(u=>k*(u?n:cut)-.018)
    const m=a.box(p[0],p[1],p[2],x,y,z,[sky,green,gold,red][j],0,'体积 '+cut**(3-j)*n**j)
    o.add(m)
    a.animate(1,t=>m.position.fromArray(p.map((v,r)=>v+t*(side[r]-.5)*.57)))
    a.animate(2,t=>{
      if(!t){m.scale.setScalar(1);return}
      if(subtract){
        m.position.z=p[2]+(side[2]-.5)*.57*(1-t)
        m.scale.setScalar(j?1-t:1)
      }else{
        m.position.x=p[0]+(side[0]-.5)*.57+t*((j-1.5)*1.72-p[0]-(side[0]-.5)*.57)
        m.position.y=p[1]+(side[1]-.5)*.57+t*((i===1||i===3?1.35:i===4||i===6?-1.35:0)-p[1]-(side[1]-.5)*.57)
        m.scale.setScalar(1-.33*t)
      }
    })
  }
  a.animate(2,t=>{o.rotation.y=-.47+.21*t})
}

function nineTiles(a:Stage,n:number,minus:boolean){
  const dims=[6,n,2],u=.305
  const at=(i:number)=>u*(dims.slice(0,i).reduce((x,y)=>x+y,0)+dims[i]/2-(8+n)/2)
  for(const i of range(3))for(const j of range(3)){
    const s=i===j?0:i<j?1:2,sign=minus&&((i===0)!==(j===0))?-1:1
    const w=dims[i],h=dims[j],x=at(i),y=at(j)+.17
    const tile=a.box(x,y,0,w*u-.018,h*u-.018,.16,sign<0?red:i===j?sky:i*j?gold:green,s,'带符号的项 '+w*h*sign)
    a.animate(s,t=>{tile.position.z=(1-t)*.86})
    if(minus)a.label(sign<0?'−':'+',[x,y,.12],s,.305)
  }
}
export const cubeIdentityB:Entry[]=[
  adjust('立方差 · 换成相反数后哪一项变正',['挖去的小立方体棱长',1,4,2],['换元','分块','提取'],n=>{
    const d=5-n
    return {steps:['把立方和里的第二个数换成它的相反数。奇次幂变号，平方不变，原来带负号的乘积变为正号。','边长五的立方体挖去边长'+n+'的小立方体。剩余部分能切成三块，每块都有一条棱长是'+d+'。','提出这个公因数，另外两条棱的乘积分别是二十五、'+5*n+'和'+n*n+'。体积合计'+(125-n**3)+'。'],demo:a=>{
      const o=a.group(-.12,.24,0,0,'体积差')
      o.rotation.set(.39,-.5,0)
      for(const [i,[x,y,z,w,h,l]] of [[-n,0,0,d,5,5],[d,-n,0,n,d,5],[d,d,-n,n,n,d],[d,d,d,n,n,n]].entries()){
        const b=a.box(x*.274,y*.274,z*.274,w*.548-.014,h*.548-.014,l*.548-.014,[sky,gold,green,red][i],0,'体积 '+w*h*l)
        o.add(b)
        if(i===3)a.animate(1,t=>{b.scale.setScalar(1-t);b.position.z=d*.274+t*1.24})
        else a.animate(2,t=>{b.position.x=x*.274+(i-1)*.65*t;b.position.y=y*.274+(i===1?-.36:.14)*t})
      }
      result(a,'t³ − m³ = (t − m)(t² + tm + m²)')
    }}
  }),
  adjust('展开和的立方 · 一三三一从哪里来',['第二段棱长',1,4,2],['切开','选方向','合并'],n=>({
    steps:['三条棱各切成三和'+n+'两段。每个小块的长宽高都有两种取法，共八块。','只选一次第二段，可以在长、宽、高里任选一处，有三块。选两次时也有三块。','按第二段出现的次数分组，系数是一、三、三、一。总体积为'+(3+n)**3+'。'],
    demo:a=>{cubeSlices(a,n,false);result(a,'(a + b)³ = a³ + 3a²b + 3ab² + b³')}
  })),
  adjust('差的立方 · 三个方向都去掉同样厚度',['去掉的厚度',1,4,2],['第一个数','负数代入','核算'],n=>({
    steps:['立方展开式里把第二个数换成相反数。取第一段为五，第二段为'+n+'。','含一次和三次的项变负，二次项不变。四项从正开始正负交替。','算得一百二十五减'+75*n+'加'+15*n*n+'再减'+n**3+'，等于'+(5-n)**3+'。与蓝色小立方体的体积相符。'],
    demo:a=>{cubeSlices(a,n,true);result(a,'(a − b)³ = a³ − 3a²b + 3ab² − b³')}
  })),
  adjust('九块拼成一个平方 · 三对交叉项',['中间一段长度',1,4,3],['平方项','两两相乘','补齐'],n=>({
    steps:['沿着两条边都分成六、'+n+'、二三段。对角线上的三个正方形给出三项平方。','每两种不同的长度配成一个长方形。在对角线另一侧还各有一个同面积的长方形。','每个交叉乘积都出现两次。九块面积合计'+(8+n)**2+'。'],
    demo:a=>{nineTiles(a,n,false);result(a,'(a + b + c)² = a² + b² + c² + 2ab + 2ac + 2bc')}
  })),
  adjust('连续减两个数再平方 · 最后一对乘积的符号',['第二个数',1,4,2],['变号','异号','同号'],n=>({
    steps:['把后两项同时变成负数。取六减'+n+'再减二。方格大小表示绝对值，红格表示负项。','第一个数与后两个数分别异号，出现四块负项。','后两个数都变号，它们的乘积仍为正。带符号相加得到'+(4-n)**2+'。'],
    demo:a=>{nineTiles(a,n,true);result(a,'(a − b − c)² = a² + b² + c² − 2ab − 2ac + 2bc')}
  })),
  ...[false,true].map((minus):Entry=>adjust(minus?'同时带负号的两个常数 · 什么时候因式相同':'一次项中含参数 · 常数项为零还能分解吗',['参数',-4,4,minus?3:0],['配对','合并','因式'],n=>{
    const p=minus?-3:2,q=minus?-n:n,x1=-p,x2=-q
    return {steps:[minus?'一次项系数是三与参数之和的相反数，常数项是参数的三倍。':'一次项系数比参数多二，常数项等于参数的两倍。','取参数'+n+'，括号里的两个常数取'+p+'和'+q+'。和为'+(p+q)+'，积为'+p*q+'。',(minus?'拆成分别减三、减参数的两个因式。':'拆成分别加二、加参数的两个因式。')+(p===q?'两个零点重合。':!n?'一个常数为零，对应的因式只剩未知数。':'在数轴上标出两个因式各自的零点。')],demo:a=>{
      const x=axis(a,-5,5,-.72)
      for(const [i,r] of [x1,x2].entries()){
        const c=i?gold:sky,y=1.64-i*.77
        a.ball(x(-r),y,.13,.16,c,0,'常数 '+(-r))
        a.move(a.ball(x(-r),y,.22,.131,c,1,'取相反数 '+r),1,[x(r),y],.27)
        a.rod([x(r),y,0],[x(r),-.72,0],.022,c,2,'因式在这里为零')
        a.ring(x(r),-.72,.18,.13+.09*i,c,2,'零点 '+r,.03)
      }
      result(a,minus?'x² − (3 + t)x + 3t = (x − 3)(x − t)':'x² + (a + 2)x + 2a = (x + a)(x + 2)')
    }}
  })),
  adjust('一个根也没有 · 空集能包含在两点集合里吗',['参数的两倍',-3,5,0],['已知集合','分类','子集'],n=>{
    const r=n/2,u=n?1/r:0,ok=!n||n===1||n===2
    return {steps:['第一个方程分解后，根是一和二。第二个条件是参数乘输入得到一。','取参数'+r+'。'+(!n?'零乘任何数都不能得到一，第二个集合是空集。':'第二个集合只有参数的倒数，约为'+roundTrig(u)+'。'),(ok?'满足':'不满足')+'子集条件。空集也符合。非空时倒数必须是一或二，所以参数可取零、二分之一、一。'],demo:a=>{
      const x=axis(a,-3,3,-.85)
      for(const root of [1,2])a.ball(x(root),1.37,0,.193,green,0,'第一个集合的元素 '+root)
      if(n){
        a.move(a.ball(x(r),.35,.15,.144,gold,1,'倒数 '+roundTrig(u)),1,[x(u),.35])
        a.rod([x(u),.35,.12],[x(u),1.37,.12],.03,ok?green:red,2,'检查对应位置')
      }else{
        a.ring(x(0),.35,.17,.29,sky,1,'空集')
        a.rod([-.24,.06,.18],[.24,.64,.18],.028,cream,1,'没有解')
      }
      a.ring(x(r),-.85,.17,.23,ok?green:red,2,'参数 '+r)
      result(a,'a ∈ {0, 1/2, 1}')
    }}
  })
]
