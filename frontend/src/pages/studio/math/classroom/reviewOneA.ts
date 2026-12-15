import type { Entry } from './books.ts'
import { adjust,axis,segment,result } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { polygon } from './relationA.ts'
import { plot } from './functions.ts'
import { sky,gold,cream,green,red,range,pi } from './stage.ts'

export const reviewOneA:Entry[]=[
  adjust('集合的减法 · 去掉乙中的成员',['乙的起始整数',1,6,3],['甲集','乙集','留下'],n=>({steps:[
    '甲由一到五组成。仿照减法，从甲中删除也属于乙的元素。',
    '乙从'+n+'开始，连续取三个整数。若乙中有元素本来就不在甲里，就没有东西要删。',
    '剩下'+(5-Math.min(3,6-n))+'个元素。这等于在同一全集里把甲与乙的补集取交。'
  ],demo:a=>{
    for(const i of range(5)){
      const k=i+1,x=(k-4.5)*1.012,keep=k<n||k>=n+3
      a.move(bead(a,x,1.699,String(k),0,sky),2,[x,keep?-.977:.473])
      if(keep)a.ring(x,-.977,.103,.419,green,2,'保留')
    }
    for(const i of range(3))bead(a,(n+i-4.5)*1.012,.473,String(i+n),1,gold)
    result(a,'A ∖ B = A ∩ (U ∖ B)')
  }})),
  ['三点等距的点集 · 两条中垂线交在哪里','第一组 到左下和右下两点等距的点，恰好在底边的垂直平分线上。','第二组 再画出左斜边的垂直平分线。两条垂直平分线只有一个公共点。','交集 交点到三个顶点的距离都一样，它就是三角形外心。',a=>{
    const p=[[-1.664,-.832,0],[1.664,-.832,0],[0,1.664,0]]
    polygon(a,p,0,sky)
    a.rod([0,-1.649,0],[0,2.065,0],.04,gold,0,'底边中垂线')
    const y=-.832+2.496/2-1.664/3
    a.rod([-2.986,y+2.986*2/3,0],[2.173,y-2.173*2/3,0],.04,cream,1,'斜边中垂线')
    a.ball(0,y,.148,.14,red,2,'外心')
    a.ring(0,y,0,1.664-y,green,2,'外接圆')
    result(a,'{P | PA = PB} ∩ {P | PA = PC} = {外心}')
  }],
  adjust('两条高相等 · 如何用面积证明等腰',['底边长度',3,6,4],['同一面积','作高','充要'],n=>{
    const k=.962,x=-2.788,y=-1.286,w=k*n,h=k*3
    return {steps:['用不同边当底，底乘相应的高始终等于同一个三角形面积的两倍。这里底为'+n+'，高为三。',
      '若两条高相等，两个相应的底边必然相等。反过来，两边相等也推出对应的高相等。',
      '因此存在两条相等的高，是三角形为等腰三角形的充要条件。'
    ],demo:a=>{
      polygon(a,[[x,y,0],[x+w,y,0],[x,y+h,0]],0,sky)
      segment(a,x,x+w,y,0,gold,'一条直角边')
      a.rod([x,y,0],[x,y+h,0],.068,green,1,'另一条直角边')
      const u=x+w*h*h/(h*h+w*w),v=y+h*w*w/(h*h+w*w)
      a.rod([x,y,.095],[u,v,.095],.049,cream,1,'斜边上的高')
      a.ring(u,v,.094,.16,gold,2,'第三个垂足')
      result(a,'a × hₐ = b × hᵦ = 2S')
    }}
  }),
  ['两个无理数的和 · 既非充分也非必要','充分吗 根号二与负根号二都是无理数，相加得零。两个加数都无理，不能保证和无理。','必要吗 一加根号二仍然无理，其中一个加数却是整数。','判定 两个方向都有反例。找反例时要让前提成立而结论失败。',a=>{
    const X=axis(a,-1,3,-.96)
    segment(a,X(0),X(Math.SQRT2),1.847,0,sky,'根号二')
    segment(a,X(Math.SQRT2),X(0),1.217,0,gold,'相反数')
    segment(a,X(0),X(1),.366,1,cream,'整数一')
    segment(a,X(1),X(1+Math.SQRT2),.366,1,sky,'根号二')
    for(const v of [0,1+Math.SQRT2])a.ring(X(v),-.942,.113,.273,red,2,'和')
    result(a,'√2 + (−√2) = 0   1 + √2 ∉ ℚ')
  }],
  adjust('同乘平方还能反推吗 · 必要性与零',['公共因数',-2,2,1],['假设','零值','必要条件'],n=>({steps:[
    '假设左边乘某数平方后严格大于右边乘同一平方。现在参与平方的数是'+n+'。',
    n?'这个平方等于'+n*n+'，为正数，两边可同除以它。':'两个结果都为零，已经与严格大于矛盾。',
    '因此严格大于迫使公共因数非零，也迫使左边原数更大。原数更大是必要条件。'
  ],demo:a=>{
    const X=axis(a,-2,2,-.979)
    a.move(bead(a,X(n),1.812,String(n),0,cream),0,[X(n),1.447])
    for(const [j,k] of [3,1].entries()){
      const y=.627-j*.811
      a.move(a.ball(-3.512,y,0,.174,j?gold:sky,1,'乘积 '+k*n*n),1,[-3.512+.571*k*n*n,y],.29)
      a.ring(-3.512+.571*k*n*n,y,.134,.287,n?green:red,2,'比较结果')
    }
    result(a,'ac² > bc²   ⇒   c ≠ 0 且 a > b')
  }})),
  adjust('偶次幂的非负性 · 平方为零的边界',['实数',-3,3,-1],['代入','对称','全称'],n=>({steps:[
    '取实数'+n+'，平方为'+n*n+'。','正负相反的数平方相同。负数乘负数也为正。','所有实数的平方都非负。零的平方是零，所以要求严格为正就得排除零。'
  ],demo:a=>{
    const g=plot(a,[-3.3,3.3,-2,11]),f=(x:number)=>x*x
    g.curve(f,0,3.3)
    g.mark(n,n*n,0,gold)
    g.curve(f,-3.3,0,1,green)
    g.trace(f,n,-n)
    a.ring(g.X(0),g.Y(0),.146,.219,red,2,'边界零')
    result(a,'∀ x ∈ ℝ，x² ≥ 0')
  }})),
  adjust('带参数的方程一定有实根吗 · 否定全称',['一次项的相反数',-3,3,2],['判别式','检验','否定'],n=>({steps:[
    '二次项系数为一，一次项系数为'+(-n)+'，常数项为负一。判别式为'+(n*n+4)+'。',
    '参数的平方加四一定为正。图象与横轴总有两个交点。','找不到让方程没有实根的实数参数。存在这种参数的否定命题为假。'
  ],demo:a=>{
    const g=plot(a,[-4,4,-4,5]),r=Math.sqrt(n*n+4),f=(x:number)=>x*x-n*x-1
    g.curve(f,(n-Math.sqrt(n*n+20))/2,(n+Math.sqrt(n*n+20))/2)
    for(const j of [-1,1]){
      const u=(n+r*j)/2
      g.mark(u,0,1,gold)
      a.ring(g.X(u),g.Y(0),.113,.206,green,2,'实根')
    }
    result(a,'Δ = a² + 4 > 0')
  }})),
  adjust('相邻两平方之间 · 自然数范围里的零',['自然数',0,5,0],['候选','比较','例外'],n=>({steps:[
    '能否找到一个自然数，让它的平方加一以后，开平方仍为自然数？现在取'+n+'。',
    '当前平方加一为'+(n*n+1)+'，下一个自然数的平方为'+(n+1)**2+'。',
    '若原数大于零，平方加一严格夹在相邻平方之间。取零却得到一，存在命题为真。'
  ],demo:a=>{
    const w=.543
    for(const i of range(n+1))for(const j of range(n+1)){
      const x=(i-n/2)*w,y=.239+(j-n/2)*w
      if(i<n&&j<n)a.box(x,y,0,.472,.474,.24,sky,0,'原平方')
      else a.ring(x,y,.142,.22,gold,1,'新增格',.033)
    }
    a.move(a.box(-3.171,0,.14,.396,.399,.16,green,0,'一格'),2,[n/2*w,.239+n/2*w])
    result(a,n*n+' + 1 '+(n?' < ':' = ')+(n+1)**2)
  }})),
  ['直线点集求交 · 两种结果各说明什么','第一条 直线纵坐标是横坐标的两倍。','相交 另一条直线纵坐标是横坐标的负三倍。联立后只有原点符合。','平行 把第一条直线下移三个单位，两条平行线没有交点，交集为空。',a=>{
    const g=plot(a,[-3,3,-6,6])
    g.curve(x=>2*x,-3,3)
    g.curve(x=>-3*x,-2,2,1,gold)
    g.mark(0,0,1,gold)
    g.curve(x=>2*x-3,-1.5,3,2,green)
    result(a,'A ∩ B = {(0,0)}   A ∩ C = ∅')
  }],
  adjust('给勾股定理加量词 · 不能丢掉直角条件',['水平直角边',2,5,4],['限定','作方','全称'],n=>({steps:[
    '这里的任意，是任意直角三角形。示例的两条直角边分别为'+n+'和三。',
    '两个直角边上的正方形面积和为'+(n*n+9)+'，等于斜边上的正方形面积。','全称命题适用于所有直角三角形。只给出三条普通三角形的边，不能直接套用。'
  ],demo:a=>{
    const k=.392,x=-2.687,y=.244
    polygon(a,[[x,y,0],[x+k*n,y,0],[x,y+3*k,0]],0,cream)
    a.box(x+k*n/2,y-k*n/2,0,k*n,k*n,.117,sky,1,'面积 '+n*n)
    a.box(x-1.5*k,y+k*1.5,0,k*3,k*3,.114,gold,1,'面积九')
    const w=k*Math.hypot(n,3)
    a.move(a.box(1.226,.219,0,w,w,.129,green,2,'面积 '+(9+n*n)),2,[2.015,.219])
    result(a,n+'² + 3² = '+(n*n+9))
  }})),
  adjust('三角形内角和的量词 · 存在小于平角的例子吗',['顶点位置',-2,2,1],['三角形','平行线','平角'],n=>({steps:[
    '平面三角形顶点左右移动，横坐标取'+n+'。三个角的大小会变化。',
    '过顶点作底边的平行线。利用两组内错角，把两个底角转到顶角两侧。','这三个角合成平角，内角和为一百八十度。因此不存在内角和小于一百八十度的平面三角形。'
  ],demo:a=>{
    const y=.897
    polygon(a,[[-3.112,-1.432,0],[3.112,-1.432,0],[n,y,0]],0,sky)
    segment(a,-4.037,4.037,y,1,cream,'平行线')
    const v=[-pi,Math.atan2(-2.329,-3.112-n),Math.atan2(-2.329,3.112-n),0]
    for(const j of range(3))a.path(range(24).map(i=>{
      const theta=v[j]+(v[j+1]-v[j])*i/23
      return [n+1.119*Math.cos(theta),y+1.119*Math.sin(theta),.068]
    }),[gold,green,red][j],2,.064,'内角')
    result(a,'∀ △ABC，∠A + ∠B + ∠C = 180°')
  }})),
  adjust('前几个正奇数相加 · 从例子到任意项',['项数',1,8,5],['观察','补角','推广'],n=>({steps:[
    '取前'+n+'个正奇数，最后一个是'+(2*n-1)+'。',
    '给小正方形添一行和一列，拐角只算一次。这一层增加的格数正好是当前奇数。','每加一层，边长增加一。按此规律，前任意多个正奇数的和等于项数的平方。本次是'+n*n+'。'
  ],demo:a=>{
    const k=3.396/n
    for(const i of range(n))for(const j of range(n)){
      const layer=Math.max(i,j),x=-1.698+(i+.5)*k,y=-1.49+(j+.5)*k
      const last=layer===n-1
      a.move(a.box(last?x+1.089:x,y,0,k*.916,k*.916,.317,last?gold:layer%2?sky:green,0,'第 '+(layer+1)+' 层'),1,[x,y])
    }
    segment(a,-1.698,1.698,-1.674,2,cream,'边长 '+n)
    result(a,n===1?'1 = 1²':'1 + … + '+(2*n-1)+' = '+n+'² = '+n*n)
  }})),
  adjust('三条高所在的直线 · 垂心一定在内部吗',['顶点横坐标',0,4,2],['底边上的高','另两条高','共点'],n=>{
    const x=(n-1)*.869,h=2.237,r=1.738,y=-.182,v=(r*r-x*x)/h
    return {steps:['固定底边，移动顶点。图中顶点位置编号为'+n+'。先向底边所在直线作高。',
      '另外两条高分别垂直于对边。观察它们与第一条高所在直线交于同一点。',
      '任意非退化三角形的三条高所在直线都共点。'+(n===4?'钝角三角形的垂心落在外部。':n===3?'直角三角形的垂心就在直角顶点。':'这个锐角三角形的垂心在内部。')
    ],demo:a=>{
      polygon(a,[[-r,y,0],[r,y,0],[x,y+h,0]],0,cream)
      a.rod([x,y+h,0],[x,y+Math.min(0,v),0],.042,sky,0,'第一条高')
      if(x>r)segment(a,r,x,y,0,cream,'延长底边')
      for(const d of [-1,1]){
        const dx=x+d*r,s=2*d*r*dx/(dx*dx+h*h)
        const foot=[-d*r+s*dx,y+s*h,.036]
        if(s<0||s>1)a.rod([-d*r,y,0],foot,.021,cream,1,'延长对边')
        a.rod([d*r,y,0],foot,.043,gold,1,'高')
        if(n===4)a.rod([d*r,y,0],[x,y+v,0],.032,gold,1,'高的延长线')
      }
      a.ball(x,y+v,.123,.183,red,2,'垂心')
      result(a,'∃ H   三条高所在直线都通过 H')
    }}
  }),
]
