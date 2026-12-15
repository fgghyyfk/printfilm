import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,wood,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sqrt}=Math
function means(a:Stage,values:number[]){
  const arithmetic=values.reduce((v,b)=>v+b,0)/values.length
  const geometric=values.reduce((v,b)=>v*b,1)**(1/values.length)
  const y=(u:number)=>-1.36+.4*u
  values.forEach((v,i)=>{
    const x=(i-(values.length-1)/2)*1.32
    a.box(x,-1.36+.2*v,0,.64,.4*v,.36,sky,0,'第'+(i+1)+'个数 '+v)
    a.move(a.ball(x,y(v),.25,.116,cream,1,'拉平后 '+roundTrig(arithmetic)),1,[x,y(arithmetic)])
  })
  for(const [i,v] of [arithmetic,geometric].entries()){
    a.rod([-3.64,y(v),.23+i*.12],[3.64,y(v),.23+i*.12],.036,i?gold:green,i+1,(i?'几何平均 ':'算术平均 ')+roundTrig(v,4))
  }
  result(a,'A ≈ '+roundTrig(arithmetic,4)+'    G ≈ '+roundTrig(geometric,4))
}
function reciprocal(a:Stage,x:number,k:number){
  const f=(v:number)=>v+k/v,t=sqrt(k)
  const g=plot(a,[0,5.5,0,7.5])
  g.curve(f,k/6.5,5.3,0,sky,'两项之和')
  g.trace(f,k/6.5,x)
  segment(a,g.X(0),g.X(x),-1.38,1,sky,'第一项')
  segment(a,g.X(0),g.X(k/x),-1.73,1,gold,'第二项')
  g.curve(()=>2*t,0,5.3,2,green,'和的下界')
  g.mark(t,2*t,2,gold)
}
export const meansProofB:Entry[]=[
  adjust('把数据填进两列 · 直接平均与先乘再开方',['与二搭配的正整数',1,8,4],['求和','开方','比较'],n=>({
    steps:['把二和'+n+'相加再除以二，算术平均数是'+(n+2)/2+'。','几何平均是乘积的正平方根。'+(n===4?'教材这一列是根号八，也就是两倍根号二。':'结果约为'+roundTrig(sqrt(2*n),4)+'。'),n===2?'两个数相等，两条横线重合。':'绿色算术平均线高于金色几何平均线。把第二项调成二，再看两条线。'],
    demo:a=>means(a,[2,n])
  })),
  adjust('差的一半还是平方的一半 · 均值为何能取等',['与六搭配的正数',1,9,7],['代入','作差','平方'],n=>{
    const d=Math.abs(sqrt(n)-sqrt(6))
    return {steps:['取六和'+n+'，两数都为正。直接平均得'+(6+n)/2+'，几何平均约为'+roundTrig(sqrt(n*6),4)+'。','前者减后者，通分配方，得到两个平方根之差的平方再除以二，约为'+roundTrig(d*d/2,4)+'。','平方非负。只有两个平方根相等，也就是原来两数相等，差才为零。'],demo:a=>{
      for(const [i,v] of [6,n].entries())segment(a,-3.58,-3.58+1.25*sqrt(v),1.29-i*.87,0,i?green:sky,'平方根约 '+roundTrig(sqrt(v)))
      const b=1.25*d
      if(b){
        a.box(2.22,.43,0,b,b,.3,gold,1,'平方根之差的平方')
        a.move(a.box(2.22,.43-b/4,.21,b,b/2,.15,green,2,'均值之差'),2,[-1.31,-1.13])
      }else{
        a.ring(.39,.82,.14,.253,gold,1,'差为零')
        a.ball(2.22,.43,.19,.137,green,2,'取等')
      }
      result(a,'A − G = (√6 − √'+n+')² / 2')
    }}
  }),
  adjust('等周三角形 · 怎样把顶点移到正中',['等腰三角形底边',2,8,6],['固定周长','量高','最优形状'],n=>{
    const h=sqrt(81-9*n)
    return {steps:['周长十八，底边为'+n+'，另两边等长，各为'+(18-n)/2+'。同底同周长时，顶点越靠近垂直平分线，高越大。','用勾股定理计算，高约为'+roundTrig(h)+'，面积约为'+roundTrig(n*h/2)+'。','固定任意一边，另两边不等就能改成等腰来增大面积。因此最大面积的三角形三边相等，本例是边长六的等边三角形。'],demo:a=>{
      const l=[-.185*n,-1.37,0],r=[.185*n,-1.37,0],p=[0,-1.37+.37*h,0]
      a.path([l,p,r,l],sky,0,.042,'等腰三角形')
      a.move(a.ball(0,p[1],.18,.133,gold,1,'垂足'),1,[0,-1.37])
      a.rod(p,[0,-1.37,0],.029,gold,1,'高')
      a.path([[-1.11,-1.37,.11],[0,-1.37+1.11*sqrt(3),.11],[1.11,-1.37,.11],[-1.11,-1.37,.11]],green,2,.03,'同周长等边三角形')
      result(a,'S ≈ '+roundTrig(n*h/2)+'    最大 9√3')
    }}
  }),
  adjust('同一根绳子 · 围正方形还是圆',['周长的四分之一',1,5,4],['方形','圆形','结论'],n=>{
    const d=.58*n,r=2*d/pi
    return {steps:['绳子长度为'+4*n+'。围成正方形时，边长'+n+'，面积'+n*n+'。','围成圆时，半径等于周长除以两倍圆周率，面积约为'+roundTrig(4*n*n/pi)+'。','这里圆的面积更大。等周不等式说明，在周长一定的简单封闭平面曲线中，圆围成的面积最大。两幅图只验证了其中一组。'],demo:a=>{
      a.box(-1.97,.21,0,d,d,.19,sky,0,'正方形')
      const b=a.drum(1.97,.21,0,r,.19,green,1,'圆')
      b.rotation.x=pi/2
      a.animate(1,t=>b.scale.set(t,1,t))
      for(const [i,u] of [1,4/pi].entries())segment(a,-3.71,-3.71+.23*n*n*u,-1.68+i*.29,2,i?gold:cream,'面积约 '+roundTrig(n*n*u))
      result(a,'S圆 / S方 = 4 / π')
    }}
  }),
  adjust('两边同加两倍积 · 和的平方与四倍积',['与二相加的数',-3,4,-2],['平方差额','同加','范围'],n=>({
    steps:['以二和'+n+'为例，平方和减两倍积等于差的平方，值为'+(2-n)**2+'。','原不等式左右同加两倍积，左边成为和的平方，右边是四倍积。','本次比较'+(2+n)**2+'和'+8*n+'，相差仍是'+(2-n)**2+'。这个推导允许负数，两数相等时取等。'],
    demo:a=>{
      const x=(v:number)=>.115*v-.5
      a.rod([-3.8,.18,0],[4.06,.18,0],.026,cream,0,'实数轴')
      for(const [i,v] of [4+n*n,4*n].entries()){
        const c=i?sky:gold,y=1.53-i*2.44
        a.ball(x(v),y,0,.15,c,0,'原值 '+v)
        a.move(a.ball(x(v),y,.21,.128,c,1,'平移后 '+(v+4*n)),1,[x(v+4*n),y])
        a.rod([x(v+4*n),y,0],[x(v+4*n),.18,0],.029,c,2,'平移后的值')
      }
      result(a,'(2 + '+n+')² ≥ 8 × ('+n+')')
    }
  })),
  adjust('两份平方和 · 一份变成和的平方',['第二个整数',-2,5,3],['起点','同加','取等'],n=>{
    const v=n*n+4
    return {steps:['平方和不小于两倍积。两个数是二和'+n+'，平方和为'+v+'。','左右再加一份平方和。左边得'+2*v+'，右边得'+(n+2)**2+'，正好是两个数和的平方。','两者差仍为两数之差的平方，相等当且仅当两个数相等。'],demo:a=>{
      for(const [i,k] of [v,4*n].entries()){
        const y=1.33-i*1.37
        if(k)segment(a,-2,-2+k*.1,y,0,sky,'起点 '+k)
        a.ball(-2+k*.1,y,.14,.118,gold,0,'原数')
        segment(a,-2+k*.1,-2+(v+k)*.1,y,1,green,'增加同一份')
        a.ball(-2+(v+k)*.1,y,.16,.12,cream,2,'结果 '+(v+k))
      }
      result(a,'2(a² + b²) − (a + b)² = '+(n-2)**2)
    }}
  }),
  adjust('三数均值 · 同体积的正方体棱长',['长方体的第三条棱',1,6,3],['体积','变形','比较'],n=>{
    const h=Math.cbrt(8*n)
    return {steps:['三条棱长为二、四和'+n+'，体积为'+8*n+'。','变为等体积的正方体，每条棱约为'+roundTrig(h,4)+'，就是三个数的几何平均数。','算术平均数为'+roundTrig((6+n)/3,4)+'，在这组数据里更大。拖动参数时，注意体积在每次变形前后保持不变。'],demo:a=>{
      const g=a.group(-.53,.29,0,0,'等体积变形')
      g.rotation.set(.29,-.55,0)
      const b=a.box(0,0,0,1,1,1,sky,0,'体积 '+8*n)
      g.add(b)
      a.animate(1,t=>{
        const w=2+(h-2)*t,y=4+(h-4)*t
        b.scale.set(.53*w,.53*y,.53*8*n/(w*y))
      })
      for(const [j,u] of [h,(6+n)/3].entries())a.rod([2.25+j*.53,-.99,0],[2.25+j*.53,-.99+u*.61,0],.083,j?green:gold,2,'均值 '+roundTrig(u))
      result(a,'G = ∛'+8*n+' ≈ '+roundTrig(h,4))
    }}
  }),
  adjust('三到五个正数 · 拉平数据后能作出什么猜想',['取前几个数',3,5,5],['取样','两种平均','猜想'],n=>{
    const values=[1,4,2,8,5].slice(0,n)
    return {steps:['从左向右取'+n+'个正数，分别是'+values.join('、')+'。','算术平均是和除以项数。几何平均把乘积开'+n+'次方根，约为'+roundTrig(values.reduce((v,x)=>v*x,1)**(1/n),4)+'。','这些样本支持算术平均不小于几何平均的猜想。有限次计算不能代替一般证明。'],demo:a=>means(a,values)}
  }),
  adjust('正数加三除以它 · 下界能取到吗',['正数的两倍',1,10,3],['定积','求界','核验'],n=>{
    const x=n/2
    return {steps:['正数取'+x+'，另一项为三除以它。两项相乘恒为三。','和约为'+roundTrig(x+3/x)+'，至少是两倍根号三。','取等要求平方为三。因为输入为正，取根号三，绿色水平线与曲线相切。'],demo:a=>{reciprocal(a,x,3);result(a,'x + 3/x ≥ 2√3')}}
  }),
  adjust('两个互为倒数的比 · 注意三倍系数',['第二项与第一项之比',1,6,3],['同号','倒数','等号'],n=>({
    steps:['两数乘积为正，两个比都为正。第二个数与第一个数之比为'+n+'。','把这个比除以三，另一项取倒数，和约为'+roundTrig(n/3+3/n)+'。','两项相等时都为一，因此第二个数应等于第一个数的三倍。'],
    demo:a=>{
      for(const [j,v] of [n/3,3/n].entries()){
        const y=1.21-j*.82
        segment(a,-3.2,-3.2+1.57*v,y,0,j?gold:sky,'一项 '+roundTrig(v))
        a.move(a.ball(-3.2+1.57*v,y,.13,.11,cream,1,'相等时为一'),1,[-1.63,y])
      }
      segment(a,-3.2,-3.2+1.57*(3/n+n/3),-.66,2,green,'和')
      segment(a,-3.2,-.06,-1.18,2,cream,'下界二')
      result(a,'b/(3a) + 3a/b ≥ 2')
    }
  })),
  adjust('积是四十九 · 比较半周长',['一条边长',4,12,7],['定积','比较','取等'],n=>({
    steps:['一边长'+n+'，另一边为四十九除以'+n+'，面积不变。','两边之和约'+roundTrig(n+49/n)+'，至少是两倍根号四十九，即十四。','两边都是七时达到。题目求的是两数之和，只占周长的一半。'],
    demo:a=>{
      a.box(-1.55,.18,0,n*.29,49/n*.29,.21,sky,0,'等积矩形')
      const q=a.box(2.1,.19,0,2.03,2.03,.19,green,1,'等积正方形')
      a.animate(1,t=>{q.scale.x=1+(n/7-1)*(1-t);q.scale.y=1/q.scale.x})
      segment(a,-3.59,-3.59+.41*(n+49/n),-1.64,2,gold,'半周长')
      result(a,'a + b ≥ 14')
    }
  })),
  adjust('和为十二 · 把长边的一段还给短边',['第一段长',1,11,5],['分配','重排','差额'],n=>({
    steps:['两段合计十二，当前分为'+n+'与'+(12-n)+'，矩形面积为'+n*(12-n)+'。','调成两边相等，边长六，面积三十六。','原来比最大值少'+(n-6)**2+'，这个差额正好是第一段减六的平方。'],
    demo:a=>{
      a.box(-2.12,.17,0,n*.304,(12-n)*.304,.2,sky,0,'原面积')
      const q=a.box(2,.17,0,1.824,1.824,.18,green,1,'最大面积')
      a.animate(1,t=>q.scale.set(1+(n-6)*(1-t)/6,1-(n-6)*(1-t)/6,1))
      const h=.304*Math.abs(n-6)
      if(h)a.box(2,.17,.19,h,h,.12,gold,2,'增量 '+(n-6)**2)
      else a.ring(2,.17,.2,.17,gold,2,'增量为零')
      result(a,'36 − ab = '+(n-6)**2)
    }
  })),
  adjust('开区间里找最大积 · 半整数也要检查',['变量的两倍',-3,9,3],['范围','定和','检验'],n=>{
    const x=n/2,f=(v:number)=>(2+v)*(5-v)
    return {steps:['输入在负二与五之间，二加输入、五减输入都为正，两项和为七。','当前输入'+x+'，乘积为'+f(x)+'。均值不等式给出上界12.25。','相等时输入是一点五，落在开区间内，最大值确实能取到。'],demo:a=>{
      const g=plot(a,[-3,6,-1,14])
      g.curve(f,-2,5)
      for(const v of [-2,5])g.mark(v,0,0,cream,true)
      g.trace(f,-2+.01,x);g.mark(1.5,12.25,2,green)
      result(a,'(2 + x)(5 − x) ≤ 49/4')
    }}
  }),
  adjust('两个倒数和相乘 · 同时取等才行',['第一个正数的两倍',1,6,2],['两组','相乘','同时'],n=>{
    const x=n/2,y=1/x
    return {steps:['先看两个正数各自加上倒数所得的和。每一个和都至少是二。','本次取'+x+'与它的倒数，两组和的乘积约为'+roundTrig((x+y)**2)+'。','一般地，两个和都是正数，相乘至少为四。要同时取等，两个原数都必须为一。'],demo:a=>{
      for(const [j,v] of [x,y].entries()){
        const h=1.52-j*.92
        segment(a,-3.7,-3.7+v,h,0,sky,'正数')
        segment(a,-3.7+v,-3.7+x+y,h,1,gold,'倒数')
      }
      a.box(1.91,.29,0,(x+y)*.9,(x+y)*.9,.2,green,1,'乘积')
      a.box(1.91,.29,.2,1.8,1.8,.12,cream,2,'下界四')
      result(a,'(a + 1/a)(b + 1/b) ≥ 4')
    }}
  }),
  adjust('靠墙围三面 · 换一根长度不同的篱笆',['篱笆长度（米）',4,16,12],['分配','取等','一般式'],n=>({
    steps:['墙比篱笆长。篱笆一共'+n+'米，用一半作平行墙的一边，余下两段平分。','垂直墙的边长'+n/4+'米，另一边'+n/2+'米。因为两条短边的和与长边相等，二倍面积达到最大。','最大面积为篱笆长度平方的八分之一，本次为'+n*n/8+'平方米。'],
    demo:a=>{
      const w=.4*n,h=.2*n
      a.box(0,1.63,0,7.6,.29,.53,wood,0,'墙')
      for(const d of [-1,1])a.box(d*w/2,1.56-h/2,0,.098,h,.24,sky,0,'四分之一长度')
      a.move(a.box(0,1.56,0,w,.097,.24,gold,1,'一半长度'),1,[0,1.56-h])
      a.box(0,1.56-h/2,-.18,w,h,.08,green,2,'面积 '+n*n/8)
      result(a,'S ≤ l² / 8 = '+n*n/8+' m²')
    }
  }))
]
