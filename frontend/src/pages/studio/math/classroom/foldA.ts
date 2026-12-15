import type { Entry } from './books.ts'
import { adjust,segment,result } from './mathLab.ts'
import { endPoint } from './setLabB.ts'
import { polygon } from './relationA.ts'
import { plot } from './functions.ts'
import { sky,gold,cream,green,red,range,pi } from './stage.ts'

export function foldMeasure(x:number){
  const h=12-x,dp=12-72/x
  return {h,dp,S:h*dp/2}
}
const round=(v:number)=>Math.round(100*v)/100
export const foldA:Entry[]=[
  adjust('从平方和到基本不等式 · 换成两条边长',['第一条边长',1,5,4],['代换','拼合','取等'],n=>({steps:[
    '取两个正方形，面积分别为'+n*n+'和九。对应边长就是这两个正数的算术平方根。',
    '把两条边长相乘得到'+3*n+'，也就是两个面积的几何平均数。两倍这个数不超过两个面积之和。',
    '两边同时除以二，就是基本不等式。只有两个正方形一样大时取等。'
  ],demo:a=>{
    const k=.468
    for(const [j,v] of [n,3].entries()){
      const x=-2.905+j*2.922
      a.box(x,.921,0,k*v,k*v,.18,j?gold:sky,0,'面积 '+v*v)
      a.rod([x-k*v/2,.921-k*v/2,.152],[x+k*v/2,.921-k*v/2,.152],.062,cream,0,'边长 '+v)
    }
    a.box(2.983,.921,0,n*k,3*k,.183,green,1,'几何平均数')
    segment(a,-3.821,-3.821+.221*(n*n+9),-.791,2,cream,'两面积之和')
    segment(a,-3.821,-3.821+.221*6*n,-1.541,2,green,'两倍几何平均数')
    result(a,'√('+n*n+' × 9) ≤ ('+n*n+' + 9) / 2')
  }})),
  adjust('分析法与综合法 · 倒着找条件再顺着证明',['第一个正数',1,9,7],['目标','化简','顺推'],n=>{
    const d=Math.sqrt(n)-2,w=d*d
    return {steps:[
      '比较'+n+'与四的算术平均数和几何平均数。先从目标倒推，去掉分母二，再移项。',
      '只需证明两个数的和减两倍几何平均数非负。这正好是两个平方根之差的平方，约为'+round(w)+'。',
      '现在从平方非负开始，按相反顺序移项，再除以二，就能证明目标。各步可逆，所以取等条件也保留。'
    ],demo:a=>{
      segment(a,-3.627,-3.627+(n+4)*.546,1.684,0,sky,'和')
      segment(a,-3.627,-3.627+4*Math.sqrt(n)*.546,.981,0,gold,'两倍几何平均数')
      const x=(Math.sqrt(n)+2)*.473-3.627
      if(d)a.box(x,-.653,0,Math.abs(d)*1.964,Math.abs(d)*1.964,.25,green,1,'平方差额')
      else a.ring(x,-.653,0,.228,cream,1,'零差额')
      if(d)a.rod([x,-.653,.181],[x+1.964*d,-.653,.181],.064,cream,2,'有向差')
      a.ring(-3.627+(n+4)*.546,1.684,.137,.227,green,2,'回到目标')
      result(a,'a + b − 2√(ab) = (√a − √b)²')
    }}
  }),
  adjust('下界就是最小值吗 · 必须能取到',['候选下界的十分数',16,23,19],['画线','寻找','判别'],n=>({steps:[
    '正数加倒数的图象有最低点。试把水平线放在高度'+n/10+'。',
    n<20?'整条曲线都在水平线上方，确实是下界，但没有任何一点到达这个高度。':n===20?'水平线与曲线在最低点接触，横坐标是一。':'曲线有一段在水平线下方，它连下界都不是。',
    '最小值二既要保证任意函数值都不比它小，还要有一个自变量使函数值等于它。'
  ],demo:a=>{
    const g=plot(a,[-.25,3.6,-.3,4.5]),f=(x:number)=>x+1/x
    g.curve(f,.241,3.6)
    g.curve(()=>n/10,.036,3.6,0,gold)
    g.trace(f,3.3,1,1,sky)
    g.project(1,2,2,green)
    a.ring(g.X(1),g.Y(2),.139,.196,n===20?green:red,2,'最低点')
    result(a,n<20?'是下界，取不到':n===20?'最小值 2':'存在更小的函数值')
  }})),
  adjust('平方与平方的倒数 · 两个取等点',['自变量的两倍',-4,4,-2],['定义域','定积','还原'],n=>({steps:[
    '把原数的平方当作一个新数。现在原数是'+n/2+'。'+(n?'平方为正。':'零没有倒数，必须剔除。'),
    '只要原数不为零，平方与它的倒数都是正数，两者相乘等于一。和至少为二。',
    '取等要求原数的平方等于一。所以一和负一都可以，不能漏掉负值。'
  ],demo:a=>{
    const g=plot(a,[-2.11,2.11,-.49,5.41]),f=(x:number)=>x*x+1/(x*x)
    for(const d of [-1,1]){
      g.curve(f,.45*d,2.106*d,0,sky)
      g.trace(f,d*2,d)
      g.mark(d,2,2,green)
    }
    if(n)g.mark(n/2,f(n/2),0,gold)
    else endPoint(a,g.X(0),g.Y(0),false,0,red)
    g.curve(()=>2,-2.11,2.11,2,cream,'下界')
    result(a,n?'x² + 1/x² ≥ 2   x = ±1 时取等':'x = 0 不在定义域')
  }})),
  adjust('铁丝折矩形 · 周长的四等分点',['一边长度（厘米）',2,8,6],['分配','弯折','面积'],n=>{
    const w=n*.421,h=(10-n)*.421
    return {steps:[
      '铁丝长二十厘米，两条邻边长度之和为十厘米。取一边'+n+'厘米，另一边就是'+(10-n)+'厘米。',
      '将四段首尾连接得到矩形，面积是'+n*(10-n)+'平方厘米。',
      '面积与二十五相差'+(n-5)**2+'平方厘米。四段都取五厘米，正好围成面积最大的正方形。'
    ],demo:a=>{
      const a0=[-w/2,.212-h/2],p=[a0,[w/2,a0[1]],[w/2,.212+h/2],[-w/2,.212+h/2]]
      const lengths=[w,h,w,h]
      let x=-4.21
      for(const [i,l] of lengths.entries()){
        const start=x
        x+=l
        const edge=a.box(start+l/2,.233,0,l,.106,.155,i%2?sky:gold,0,'第 '+(i+1)+' 段')
        const q=p[(i+1)%4]
        a.animate(1,t=>{
          edge.position.set((start+l/2)*(1-t)+(q[0]+p[i][0])*t/2,.233*(1-t)+(q[1]+p[i][1])*t/2,0)
          edge.rotation.z=i*pi*t/2
        })
      }
      a.box(0,.212,-.143,w,h,.186,green,2,'围起的面积')
      result(a,'S = '+n+' × '+(10-n)+' = '+n*(10-n)+' cm²')
    }}
  }),
  adjust('矩形沿对角线折叠 · 求交点到顶点的距离',['长边（厘米）',7,11,8],['转动','等角','求长'],n=>{
    const {h,dp}=foldMeasure(n),k=.536,w=n*k,v=h*k
    return {steps:[
      '长方形周长二十四厘米，长边为'+n+'厘米，短边为'+h+'厘米。沿对角线转动下方的三角形，观察长边与上边的交点。',
      '折叠保角，上下两边平行。折后长边与对角线的夹角，等于对角线与上边的夹角。因此交点到对角线两端等距。',
      '左上角到交点的距离记作小段。小段的平方加短边的平方，等于长边减小段所得差的平方。解出小段约为'+round(dp)+'厘米。'
    ],demo:a=>{
      const x=-w/2,y=-1.323,p=[x+k*dp,y+v,.134],A=[x,y,0],D=[x,y+v,0],C=[-x,y+v,0]
      polygon(a,[A,D,C],0,sky,'固定三角形')
      const fold=a.group(x,y,.048,0,'沿对角线翻折')
      const tri=new a.T.Shape()
      tri.moveTo(0,0);tri.lineTo(w,0);tri.lineTo(w,v);tri.closePath()
      fold.add(a.solid(new a.T.ExtrudeGeometry(tri,{depth:.027,bevelEnabled:false}),gold,[0,0,0],0,'活动三角形'))
      fold.add(a.rod([0,0,.051],[w,0,.051],.049,cream),a.ball(w,0,0,.126,red))
      const hinge=new a.T.Vector3(w,v,0).normalize()
      a.animate(0,t=>fold.quaternion.setFromAxisAngle(hinge,-pi*t))
      a.ball(p[0],p[1],.187,.134,red,1,'交点 P')
      for(const [i,b] of [A,C].entries()){
        a.rod([b[0],b[1],.14],p,.05,cream,1,'两条等边')
        a.ring((b[0]+p[0])/2,(b[1]+p[1])/2,.186,.134,red,1,'等长')
        a.label(i?'C':'A',[b[0]+(i?.278:-.278),b[1]],0,.398)
      }
      a.label('P',[p[0],p[1]+.258],1,.355)
      a.label('D',[x-.278,y+v],0,.398)
      segment(a,x,p[0],y+v,2,green,'所求小段')
      result(a,'AP = PC   DP ≈ '+round(dp)+' cm')
    }}
  }),
  adjust('折叠后求面积 · 等号不一定在整数点',['长边的十倍',70,110,85],['建式','定积','取等'],n=>{
    const x=n/10,{h,dp,S}=foldMeasure(x)
    return {steps:[
      '长边取'+x+'厘米，短边为十二减长边。按折叠的等距关系，短段为十二减七十二除以长边。',
      '三角形面积是短边乘短段的一半，约为'+round(S)+'平方厘米。展开后是一百零八减去六倍长边，再减四百三十二除以长边。',
      '减去的两项乘积固定。它们相等时长边为六倍根号二，落在六与十二之间。最大面积是一百零八减七十二倍根号二。滑块只显示近似值。'
    ],demo:a=>{
      const k=.553,y=-1.207,p=[[-3.661,y,0],[-3.661,y+h*k,0],[-3.661+k*dp,y+h*k,0]]
      polygon(a,p,0,sky,'面积 '+round(S))
      const u=6*x*.052,v=432/x*.052
      segment(a,.387,.387+u,1.622,1,gold,'六倍长边')
      segment(a,.387,.387+v,.816,1,green,'四百三十二除以长边')
      const X=(t:number)=>.391+(t-6)*.586
      a.path(range(61).map(i=>[X(6+i*.1),-1.516+foldMeasure(6+i*.1).S*.282]),cream,2,.037,'面积随长边变化')
      a.ball(X(x),-1.516+S*.282,.111,.121,gold,2,'当前值')
      a.ring(X(Math.sqrt(72)),-1.516+foldMeasure(Math.sqrt(72)).S*.282,.087,.216,green,2,'最大面积')
      result(a,'S ≤ 108 − 72√2 ≈ '+round(108-72*Math.SQRT2)+' cm²')
    }}
  }),
]
