import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment } from './mathLab.ts'
import { bead,interval,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,green,gold,cream,red,navy,wood,range,pi } from './stage.ts'

const round=(x:number)=>Math.round(x*1000)/1000
function slope(a:Stage,k:number){
  const g=plot(a,[-1,6.5,-5,5]),line=(x:number)=>k*x+1
  for(const d of [-1,1])g.curve(x=>2*d*Math.sqrt(x),0,6.25,0,sky,'横向抛物线')
  const r=k===0?6.45:Math.min(6.45,(k>0?4:-6)/k)
  g.curve(line,-1,r,1,gold,'斜率 '+k)
  g.trace(line,-1,r,1,cream)
  const roots=k>1?[]:k===0?[1]:k===1?[2]:[-1,1].map(d=>2*(1+d*Math.sqrt(1-k))/k)
  for(const y of roots)g.mark(y*y/4,y,2,green)
  if(!roots.length)a.ring(g.X(0),g.Y(1),.24,.252,red,2,'没有交点')
  result(a,'k = '+k+'   '+roots.length+' 个公共点')
}
function fraction(a:Stage,l:number,r:number,root:number,pole:number,closed:boolean,rightSign:number){
  const X=axis(a,l,r,-.924)
  const bounds=[l,Math.min(root,pole),Math.max(root,pole),r]
  for(const [i,v] of [root,pole].entries()){
    a.rod([X(v),-.636,0],[X(v),1.931,0],.03,i?red:sky,0,i?'分母为零':'分子为零')
    a.label(String(v),[X(v),2.116],0,.346)
  }
  for(const j of range(3)){
    const positive=(j===1?-1:1)*rightSign>0
    const lo=bounds[j],hi=bounds[j+1]
    a.move(bead(a,X((lo+hi)/2),1.832,positive?'+':'−',1,positive?green:red),1,[X((lo+hi)/2),1.16])
    if(positive)segment(a,X(lo)+(j?.127:0),X(hi)-(j<2?.127:0),.081,2,green,'符合的区间')
  }
  endPoint(a,X(root),.081,closed,2)
  endPoint(a,X(pole),.081,false,2,red)
}
function gate(a:Stage,n:number){
  const x=-3.617,k=.244,r=x+k*n,b=1.862-k*(49-n)/2
  a.box(x+12.5*k,1.932,0,25*k,.219,.62,wood,0,'原墙二十五米')
  for(const v of [x,r])a.box(v,(1.862+b)/2,0,.119,1.862-b,.58,cream,0,'侧墙')
  for(const d of [-1,1]){
    const width=(n-3)*k/2
    a.move(a.box((x+r)/2+d*width/2,b,0,width,.176,.584,sky,1,'入口两边的墙'),1,[(x+r)/2+d*(width+3*k)/2,b])
  }
  a.label('3 m',[(x+r)/2,b-.327],1,.303)
  a.box((x+r)/2,(1.862+b)/2,-.351,n*k,1.862-b,.178,green,2,'花园面积')
  if(n>25)segment(a,x+25*k,r,1.914,2,red,'超过原墙')
  result(a,n+' × '+(49-n)/2+' = '+n*(49-n)/2+' m²'+(n>25?'   太长':''))
}
export const reviewEquationsB:Entry[]=[
  ['公因式为零时还可以约掉吗','移项 等式两边都有横坐标减二这个因式。把右边移到左边。','分解 提出公因式，另一个因式是两倍横坐标减六。','保留 两个零点是二和三。直接约掉公因式就会漏掉二。',a=>{
    const g=plot(a,[.7,4.3,-1.5,5]),f=(x:number)=>(x-2)*(2*x-6)
    g.curve(f,.91,4.09)
    g.trace(f,1.2,3.81)
    for(const x of [2,3])g.mark(x,0,2,x===2?gold:green)
    result(a,'(x − 2)(2x − 6) = 0')
  }],
  adjust('把已知根代回 · 非零参数才能约分',['非零参数',1,4,2],['代入','提取','消去'],n=>({steps:[
    '已知一元二次方程的一个根为负的参数值，先用参数为'+n+'的情形看面积。','代入以后，参数平方加参数，等于参数乘以一次项系数。两边都有同样多行。',
    '参数不为零，除掉它可得一次项系数等于参数加一，本次为'+(n+1)+'。两者之差恒为负一。'
  ],demo:a=>{
    for(const j of range(n))for(const i of range(n+1)){
      const x=(i-n/2)*.641,y=1.693-j*.668
      a.move(a.box(i===n?3.383:x-1.523,y,0,.61,.605,.359,i===n?gold:sky,0,'面积单位'),1,[x,y])
      if(!j)a.ring(x,y,.241,.321,green,2,'每行一个单位',.026)
    }
    result(a,'a(a + 1) = ab   ⇒   a − b = −1')
  }})),
  adjust('抛物线与直线 · 斜率为零也会只有一个交点',['斜率',-3,3,0],['代入','分类','公共点'],n=>({steps:[
    '蓝线满足纵坐标的平方是横坐标的四倍。黄线斜率取'+n+'，纵截距为一。',
    '消去横坐标，得到斜率乘纵坐标平方，再减四倍纵坐标加四，结果为零。',
    n===0?'降为一次方程，纵坐标为一，只有一个交点。':n===1?'判别式为零，直线与抛物线相切于一、二这个点。':n>1?'判别式为负，没有交点。':'判别式为正，有两个不同交点。'
  ],demo:a=>slope(a,n)})),
  adjust('绝对值作二次项系数时的两个不同实根',['参数的十分数',-12,12,5],['次数','判别','取交'],n=>({steps:[
    '参数取'+n/10+'，二次项系数是其绝对值，等于'+Math.abs(n)/10+'。',
    '一次项系数为负二，常数项为一。判别式是四减去四倍绝对值，得到'+(40-4*Math.abs(n))/10+'。',
    (n===0?'此时不是二次方程。':Math.abs(n)<10?'有两个不同实根。':'没有两个不同实根。')+'参数须在负一和一之间并排除零。'
  ],demo:a=>{
    const X=axis(a,-2,2,-.726,.5),v=n/10
    endPoint(a,X(0),1.669,false,0,red)
    interval(a,X(-1),X(1),.963,false,false,1,sky)
    for(const j of [-1,0])interval(a,X(j),X(j+1),.332,false,false,2,green)
    a.move(a.ball(X(-2),1.669,.16,.156,gold,1,'参数 '+v),1,[X(v),.332])
    result(a,'0 < |m| < 1')
  }})),
  ['整体代换 · 不用分别求两个未知数','分母 半个横量加三分之一个纵量等于四。','放大 将六份相同的关系合起来，六个一半得三，六个三分之一得二。','合计 右边也乘六，所以三倍横量加两倍纵量等于二十四。',a=>{
    for(const j of range(6)){
      const x=(j-2.5)*1.162
      a.box(x,1.629,0,.948,.224,.24,cream,0,'同一份等式')
      a.move(a.box(x,.99,0,.507,.38,.375,sky,1,'半个横量'),1,[-3.526+j*.531,-.142])
      a.move(a.box(x,.367,0,.331,.38,.375,gold,1,'三分之一纵量'),1,[.951+j*.361,-.142])
      a.move(bead(a,x,-.654,'4',2,green,'等式右侧的四'),2,[x,-1.212])
    }
    result(a,'3x + 2y = 6 × 4 = 24')
  }],
  adjust('高度区间改写为到中心的距离',['示例高度',5,55,30],['中点','偏差','边界'],n=>({steps:[
    '在题设的十到五十千米之间，取中点三十，半宽二十。','高度'+n+'与三十相差'+Math.abs(n-30)+'千米。',
    Math.abs(n-30)<20?'距离小于二十，落在开区间内。':Math.abs(n-30)===20?'正好在边界，严格不等式不取端点。':'距离超过二十，在区间外。'
  ],demo:a=>{
    const X=axis(a,0,60,-.697,10)
    interval(a,X(10),X(50),1.568,false,false,0,sky)
    a.rod([0,.07,0],[0,1.909,0],.036,cream,0,'三十千米')
    a.move(a.ball(0,.526,.163,.159,gold,1,'实际高度'),1,[X(n),.526])
    a.ring(X(n),.526,.156,.247,Math.abs(n-30)<20?green:red,2,'检验距离')
    result(a,'|'+n+' − 30| = '+Math.abs(n-30)+' km')
  }})),
  adjust('分式的上界 · 分母与分子差一个平方',['横坐标',-3,4,1],['正分母','作差','等号'],n=>({steps:[
    '分母是横坐标平方加一，始终为正。代入'+n+'得'+(n*n+1)+'。','分子取横坐标的两倍。分母减去分子，得到'+(n-1)**2+'，正是横坐标减一的平方。',
    '平方非负，分式至多为一。只有横坐标为一时能取等。'
  ],demo:a=>{
    const f=(x:number)=>2*x/(x*x+1),g=plot(a,[-3,4,-1.2,1.33])
    g.curve(f,-3,4)
    g.trace(f,-3,n)
    g.curve(()=>1,-3,4,2,green,'上界')
    g.mark(1,1,2,gold)
    result(a,'1 − 2x/(x² + 1) = (x − 1)²/(x² + 1)')
  }})),
  adjust('正数的立方和与混合项谁大',['较大数',2,6,4],['作差','分组','判号'],n=>({steps:[
    '取两个正数'+n+'和二，立方和为'+(n**3+8)+'，两个混合项之和为'+(4*n+2*n*n)+'。',
    '两式相减，先提公因式再用平方差，结果是两数和乘两数差的平方。',
    '每层有'+(n-2)**2+'个单位，'+(n+2)+'层共'+(n+2)*(n-2)**2+'个。'+(n===2?'相等时差为零。':'不相等时差为正。')
  ],demo:a=>{
    const k=.392,d=n-2
    for(const j of range(n+2)){
      const x=(j-(n+1)/2)*.928
      a.ball(x,1.895,0,.142,sky,0,'一层')
      if(d)a.move(a.box(x,.601,0,d*k,.265,d*k,gold,1,'差的平方'),1,[0,-1.232+j*.311,.142])
      else a.move(a.ring(x,1.895,.12,.184,cream,1,'每层都是零'),1,[x,.658])
    }
    a.move(a.ring(-3.426,1.895,.272,.257,green,2,'共 '+(n+2)+' 层'),2,[(n+1)*.464,1.895])
    result(a,'(a + b)(a − b)² = '+(n+2)*d*d)
  }})),
  ['分式大于零 · 零点和无定义点','分界 分子两倍横坐标减三，在一点五处为零。分母横坐标加五，在负五处为零。','试号 两侧分子分母同号，中间异号。','选取 只要正值，两端都排除。取小于负五或大于一点五的实数。',a=>{
    fraction(a,-8,5,1.5,-5,false,1)
    result(a,'(2x − 3)/(x + 5) > 0')
  }],
  ['分式不超过一 · 移项避免乘负数','通分 一减去五除以横坐标加五，得到横坐标除以横坐标加五。','判号 新分式要非负。在负五和零之间分子为负、分母为正。','取舍 小于负五，或大于等于零。只允许分子为零。',a=>{
    fraction(a,-8,4,0,-5,true,1)
    result(a,'x < −5   或   x ≥ 0')
  }],
  adjust('中点到原点的距离超过五',['动点坐标',-13,15,11],['端点','中点','范围'],n=>({steps:[
    '固定点在负一，动点坐标是'+n+'。','把坐标相加再除以二，中点坐标为'+(n-1)/2+'。'+(Math.abs(n-1)>10?'距离超过五。':'距离没有超过五。'),
    '中点小于负五或大于五，反推动点小于负九或大于十一。'
  ],demo:a=>{
    const X=axis(a,-13,15,-.742,2)
    for(const x of [-1,n])a.ball(X(x),1.658,0,.156,sky,0,'端点 '+x)
    if(n!==-1)segment(a,X(-1),X(n),1.658,0,sky,'原线段')
    a.move(a.ball(X(-1),1.658,.18,.145,gold,1,'中点'),1,[X((n-1)/2),.84])
    for(const [v,r] of [[-9,-4.16],[11,4.16]]){
      segment(a,X(v),r,.176,2,green,'解集')
      endPoint(a,X(v),.176,false,2)
    }
    result(a,'|(x − 1)/2| > 5')
  }})),
  adjust('平移后凑定积 · 最小值要减回常数',['横坐标',-1,7,2],['平移','定积','还原'],n=>({steps:[
    '横坐标为'+n+'，加二得到正数'+(n+2)+'。','这个正数与十六除以它的乘积是十六。两数和至少为八，取等时都是四。',
    '原式比这两数和少二，所以最小值为六，在横坐标为二时取得。'
  ],demo:a=>{
    const f=(x:number)=>x+16/(x+2),g=plot(a,[-1.1,7,0,16])
    g.curve(f,-1,7)
    g.trace(f,-1,n)
    g.project(2,6,2)
    g.mark(2,6,2,green)
    result(a,'x + 16/(x + 2) ≥ 6')
  }})),
  adjust('花园入口 · 两个面积解都可行吗',['平行边长度',20,30,23],['墙长','留门','验根'],n=>({steps:[
    '已有墙长二十五米。另三边用四十六米材料，留三米入口，三边全长四十九米。',
    '平行边取'+n+'米，另两边各为'+(49-n)/2+'米，面积为'+n*(49-n)/2+'平方米。',
    '面积等于二百九十九时得到二十三和二十六。'+(n>25?'所选长度超出已有墙。':'所选长度没有超过已有墙。')+'合题意的只有二十三米。'
  ],demo:a=>gate(a,n)})),
  adjust('根的平方和等于七 · 还要检验判别式',['参数',-2,6,5],['韦达','候选','实根'],n=>({steps:[
    '若有两个实根，根的和为参数本身，积是参数的两倍减一。现在取'+n+'。',
    '和的平方减两倍积应为七。代入得到'+(n*n-4*n+2)+'。解这个条件得负一或五。',
    '本次判别式是'+(n*n-8*n+4)+'。五对应负十一，不可能有两个实根，最终只取负一。'
  ],demo:a=>{
    const g=plot(a,[-2,6,-13,25]),sum=(x:number)=>x*x-4*x+2,disc=(x:number)=>x*x-8*x+4
    g.curve(sum,-2,6)
    g.curve(()=>7,-2,6,1,gold,'平方和等于七')
    for(const v of [-1,5])g.mark(v,7,1,gold)
    g.curve(disc,-2,6,2,red,'判别式')
    g.trace(disc,-2,n,2,cream)
    result(a,'m = '+n+'   Δ = '+disc(n))
  }})),
  ['把一个根的方程和两根的积拼起来','代回 任取方程的一个根，它的平方加自身的两倍等于五。','根积 两根乘积等于负五。','相消 合在一起，五与负五抵消。无需写出根式。',a=>{
    const X=axis(a,-1,6,-.874)
    for(const j of range(5)){
      bead(a,X(j+1),1.649,'+1',0,sky)
      a.move(bead(a,X(j+1),-.05,'−1',1,red),1,[X(j+1),.747],.376)
      a.move(a.ring(X(j+1),1.2,.034,.377,green,2,'互为相反数'),2,[X(0),.273])
    }
    result(a,'α² + 2α + αβ = 5 − 5 = 0')
  }],
  ['方程组中的平方差 · 一个因式已经知道','分解 四倍横坐标平方减九倍纵坐标平方，可以分成两数的差与和相乘。','代入 差为五，积为十五，所以和是三。','联立 两直线交点横坐标为二，纵坐标为负三分之一。',a=>{
    const g=plot(a,[-.4,4.5,-2.19,1.7])
    g.curve(x=>(2*x-5)/3,-.4,4.5,0,sky,'差为五')
    g.curve(x=>(3-2*x)/3,-.4,4.5,1,gold,'和为三')
    g.trace(x=>(3-2*x)/3,0,2)
    g.mark(2,-1/3,2,green)
    result(a,'(2, −1/3)')
  }],
  ['平方和太小 · 方程组为何没有实数解','条件 横量与纵量的积是二，横量平方加四倍纵量平方须等于五。','下界 横量减两倍纵量的平方非负，展开后可知这个平方和至少是两量乘积的四倍。','矛盾 下界为八，要求却只有五，实数解集为空。',a=>{
    for(const j of range(5))a.box((j-3.5)*.843,1.367,0,.815,.658,.515,sky,0,'要求五')
    for(const j of range(8))a.move(a.box((j-3.5)*.843,-1.493,0,.808,.657,.52,gold,1,'至少八'),1,[(j-3.5)*.843,.405])
    segment(a,.831,3.363,-.515,2,red,'相差三')
    result(a,'x² + 4y² ≥ 4xy = 8 > 5')
  }],
  adjust('同乘平方还能保留严格大于吗',['乘数底数',-3,3,0],['比较','同乘','倒推'],n=>({steps:[
    '三大于二，取'+n+'的平方作乘数。','两边分别变成'+3*n*n+'与'+2*n*n+'。'+(n?'乘数为正，顺序保持。':'都等于零，严格大于不成立。'),
    '乘完若严格大于，乘数必为正，可以除回去。所以原来的严格大于是必要但不充分条件。'
  ],demo:a=>{
    const X=axis(a,-3,3,-1.164)
    a.move(a.ball(0,-.84,.127,.136,cream,0,'乘数底数 '+n),0,[X(n),-.84])
    for(const j of [2,3]){
      const y=j===2?.08:1.365,c=j===2?sky:gold
      for(const i of range(j))a.box(-3.16+i*.461,y,0,.438,.612,.374,c,0,'原数 '+j)
      if(n)segment(a,-1.509,-1.509+j*n*n*.194,y,1,c,'乘积 '+j*n*n)
      else a.move(a.ball(-2.185,y,.146,.127,red,1,'乘积为零'),1,[-1.509,y])
      a.ring(-1.509+j*n*n*.194,y,.118,.217,n?green:red,2,'乘后右端')
    }
    result(a,3*n*n+(n?' > ':' = ')+2*n*n)
  }})),
  ['负项求最大 · 先求正数和的下界','拆开 在正半轴，原式是一减两倍横坐标，再减三除以横坐标。','下界 被减的两个正数乘积为六，和至少是两倍根号六。','方向 减去越小的数，结果越大。横坐标取根号一点五时，两项相等，达到最大值。',a=>{
    const f=(x:number)=>1-2*x-3/x,g=plot(a,[0,4.3,-12,0]),v=Math.sqrt(1.5)
    g.curve(f,.265,4.3)
    g.trace(f,4.2,v)
    g.curve(()=>f(v),.15,4.3,2,green,'上界')
    g.mark(v,f(v),2,gold)
    result(a,'最大值 1 − 2√6')
  }],
  adjust('直径两端到圆周动点的距离和',['圆心角（每格十五度）',0,12,6],['直径','两弦','最大'],n=>({steps:[
    '取直径为四，动点对应的圆心角为'+n*15+'度。','由直径所对的直角，两段弦长的平方和是十六。距离和约为'+round(4*(Math.cos(n*pi/24)+Math.sin(n*pi/24)))+'。',
    '和的平方至多为平方和的两倍。动点在半圆弧中点时，两弦相等，最大和为四倍根号二。'
  ],demo:a=>{
    const x=2*Math.cos(n*pi/12),y=.166+2*Math.sin(n*pi/12)
    a.ring(0,.166,0,2,sky,0,'圆周')
    a.rod([-2,.166,0],[2,.166,0],.048,cream,0,'直径四')
    for(const d of [-1,1])if(Math.abs(x-2*d)>.0001)a.rod([2*d,.166,0],[x,y,0],.055,d<0?gold:green,1,'弦')
    const p=a.ball(2,.166,.082,.138,gold,1,'圆周上的点')
    a.animate(1,t=>p.position.set(2*Math.cos(t*n*pi/12),.166+2*Math.sin(t*n*pi/12),.082))
    a.ring(0,2.166,.212,.194,red,2,'两弦相等时')
    result(a,'PA + PB ≤ 4√2')
  }})),
  ['分式非负 · 左开右闭的来源','定位 分子一减横坐标，分母横坐标加二。分界点是负二和一。','符号 在负二和一之间，两者同正。外面两段异号。','端点 负二使分母为零，不能取。一使分子为零，可以取。',a=>{
    fraction(a,-5,4,1,-2,true,-1)
    result(a,'−2 < x ≤ 1')
  }],
  ['三个一次因式的符号交替','标点 分解后有三个互不相同的零点，分别为负三、负二、二。','试号 从最右边的全正开始，每越过一个单根就有一个因式变号。','取负 要求不大于零，所以取负三及左侧，再并上负二到二的闭区间。',a=>{
    const X=axis(a,-5,4,-.736)
    for(const v of [-3,-2,2])a.rod([X(v),-.462,0],[X(v),1.698,0],.037,cream,0,'单根 '+v)
    for(const [j,v] of [-4,-2.5,0,3].entries())a.move(bead(a,X(v),1.901,j%2?'+':'−',1,j%2?red:green),1,[X(v),1.207])
    segment(a,-4.184,X(-3),.166,2,green,'左侧')
    endPoint(a,X(-3),.166,true,2)
    interval(a,X(-2),X(2),.166,true,true,2,green)
    result(a,'x ≤ −3   或   −2 ≤ x ≤ 2')
  }],
  adjust('开区间可能为空 · 子集条件要分类',['参数（每格半个单位）',-6,6,3],['顺序','包含','合并'],n=>{
    const v=n/2,r=v*v-2
    return {steps:['上行从一到五，下行左端是'+v+'，右端是'+r+'。',
      v>=r?'左端不小于右端，下行是空集，包含关系成立。':v>=1&&r<=5?'下行非空，两端都在允许范围内。':'下行非空，但有点超出上行。',
      '空集对应负一到二。非空时还可以从二向右取到根号七。合并为负一到根号七，含两端。'
    ],demo:a=>{
      const X=axis(a,-3,7,-.663)
      interval(a,X(1),X(5),1.651,false,false,0,sky)
      if(v<r)interval(a,X(v),X(r),.797,false,false,1,gold)
      else{
        a.move(a.ball(X(v),.818,0,.112,gold,1,'左界'),1,[X(r),.818])
        a.label('∅',[X(v),1.088],1,.338)
      }
      interval(a,X(-1),X(Math.sqrt(7)),.127,true,true,2,green)
      result(a,'参数范围   [−1, √7]')
    }}
  }),
  adjust('反向包含 · 大区间必须覆盖两个边界',['参数',-4,4,-3],['被包含','扩大','联立'],n=>({steps:[
    '要盖住一到五的开区间，左界不能大于一，右界不能小于五。','参数取'+n+'，右界为'+(n*n-2)+'。'+(n<=1&&n*n>=7?'两个条件都符合。':'至少一个条件不满足。'),
    '参数至多为一，平方又至少为七，所以参数小于等于负根号七。'
  ],demo:a=>{
    const X=axis(a,-4,14,-.569,2)
    interval(a,X(1),X(5),1.744,false,false,0,sky)
    if(n<n*n-2)interval(a,X(n),X(n*n-2),.977,false,false,1,gold)
    else for(const v of [n,n*n-2])endPoint(a,X(v),.977,false,1,red)
    for(const v of [1,5])a.rod([X(v),.356,0],[X(v),2.058,0],.035,n<=1&&n*n>=7?green:red,2,'被包含的边界')
    result(a,'a ≤ −√7')
  }})),
  adjust('水池浓度曲线 · 分母配方找峰值',['时间（小时）',0,8,2],['时间','上界','验证'],n=>({steps:[
    '题设函数的分子是时间乘二十，分母是时间的平方加四。经过'+n+'小时，函数值约为'+round(20*n/(n*n+4))+'。',
    '分母减去四倍时间，是时间减二的平方，永远非负。于是分母的五倍不小于分子。','函数值至多为五。恰好两小时时达到，左右两边都低。'
  ],demo:a=>{
    const f=(x:number)=>20*x/(x*x+4),g=plot(a,[0,8,-.4,6])
    g.curve(f,0,8)
    g.trace(f,0,n)
    g.mark(2,5,2,green)
    g.project(2,5,2)
    result(a,'C('+n+') ≈ '+round(f(n))+' mg/L')
  }})),
  adjust('直线上的动点 · 坐标乘积最大',['横坐标（每格半个单位）',-2,6,2],['动点','乘积','顶点'],n=>{
    const x=n/2,y=4-n
    return {steps:['沿直线移动到横坐标'+x+'，纵坐标为'+y+'。','坐标乘积为'+x*y+'。移动到坐标轴外侧时还要注意乘积的正负。',
      '配方后，乘积是二减去横坐标与一的差的平方的两倍。最大值为二，此时坐标为一、二。'
    ],demo:a=>{
      const g=plot(a,[-1,3,-6.4,6.5]),line=(v:number)=>4-2*v
      g.curve(line,-1,3)
      g.mark(x,y,0,cream)
      g.curve(v=>v*line(v),-1,3,1,gold,'坐标乘积')
      g.trace(v=>v*line(v),-1,x)
      g.mark(1,2,2,green)
      result(a,'xy = 2 − 2(x − 1)²')
    }}
  }),
  adjust('无盖蓄水池 · 容积固定时怎样省墙面',['底长（米）',25,60,40],['底价','侧壁','最省'],n=>({steps:[
    '容积四千八百立方米，深三米，底面积就是一千六百平方米。每平方米一百五十元，池底固定花二十四万元。',
    '底长'+n+'米，底宽约'+round(1600/n)+'米。四壁面积为底面周长乘三，每平方米一百二十元。总价约'+Math.round(240000+720*(n+1600/n))+'元。',
    '底面长宽的积固定，长宽相等时周长最小。四十米见方，总价最低，为297600元。'
  ],demo:a=>{
    const w=n*.089,d=1600/n*.089,h=.267
    const pool=a.group(0,.14,0,0,'蓄水池')
    pool.rotation.x=.664
    pool.rotation.y=-.37
    pool.add(a.box(0,0,0,w,.088,d,navy))
    for(const s of [-1,1]){
      const front=a.box(0,h/2,s*d/2,w,h,.065,sky),side=a.box(s*w/2,h/2,0,.065,h,d,gold)
      pool.add(front,side)
      a.animate(1,t=>{for(const b of [front,side]){b.scale.y=t;b.position.y=h*t/2}})
    }
    const r=40*.089/2
    for(const s of [-1,1]){
      const rail=a.box(0,.37,s*r,2*r,.061,.066,green),end=a.box(s*r,.37,0,.066,.061,2*r,green)
      pool.add(rail,end)
      a.animate(2,t=>{rail.scale.x=t;end.scale.z=t})
    }
    result(a,'总价 ≈ '+Math.round(240000+720*(n+1600/n))+' 元')
  }})),
  adjust('移动队列 · 去与回的两段相对速度',['速度倍数',2,5,2],['追上','返回','路程'],n=>({steps:[
    '把队长和队列速度都看作一。往返者速度为'+n+'，追上队首的相对速度为'+(n-1)+'，去程用时约'+round(1/(n-1))+'。',
    '折返后与队尾相向而行，相对速度为'+(n+1)+'，回程用时约'+round(1/(n+1))+'。',
    '两段时间相加再乘自身速度，往返路程约为队长的'+round(2*n*n/(n*n-1))+'倍。'
  ],demo:a=>relay(a,n)})),
  ['移动队列 · 队尾恰好前进一整队长','定时 仍把队长和队速都看作一。队尾恰好走一个队长，总时间就是一。','列式 速度倍数大于一。去程时间是倍数减一的倒数，回程时间是倍数加一的倒数。','求根 两项相加等于一，得倍数为一加根号二。总路程也是队长的一加根号二倍。',a=>relay(a,1+Math.SQRT2)],
  ['八位数的两种切分 · 先消掉相同尾数','切分 把前三位、第四位、后四位分成三组。前四位与后四位相加为一万四千七百四十一。','消元 改成前三位与后五位相加，得到五万九千四百五十三。相减再除以九，第四位乘一千一百一十一减前三位得四千九百六十八。','位数 第四位只能是五，前三位是五百八十七，后四位是八千八百六十六。',a=>{
    for(const [j,d] of [...'58758866'].entries()){
      const x=(j-3.5)*.922,c=j===3?gold:j<3?sky:green
      a.box(x,1.522,0,.789,.955,.226,c,0,'第'+(j+1)+'位')
      a.move(a.box(x,.093,0,.779,.726,.22,c,1,'改换分组'),1,[x+(j<3?-.207:.207),.093])
      a.move(bead(a,x,.093,d,2,c,'数字 '+d),2,[x,-1.14])
    }
    a.rod([0,1,0],[0,2.123,0],.024,cream,0,'四位一组')
    a.rod([-.922,-.48,0],[-.922,.629,0],.025,cream,1,'前三位')
    result(a,'5875 + 8866   /   587 + 58866')
  }],
  adjust('开闭端点相遇 · 含参不等式组',['右端点',-4,5,2],['左界','右界','相交'],n=>({steps:[
    '第一条要求大于负一，负一处空心。','第二条要求小于等于'+n+'，右端实心。',
    n===-1?'边界重合，但负一不能取，交集仍为空。':n< -1?'右端落在左界左边，没有公共解。':'公共部分大于负一且小于等于'+n+'。'
  ],demo:a=>{
    const X=axis(a,-5,6,-.645)
    segment(a,X(-1)+.124,4.111,1.727,0,sky,'大于负一')
    endPoint(a,X(-1),1.727,false,0)
    segment(a,-4.019,X(n),.955,1,gold,'不超过右端')
    endPoint(a,X(n),.955,true,1)
    if(n> -1)interval(a,X(-1),X(n),.19,false,true,2,green)
    else a.ring(X(-1),1.727,.161,.229,red,2,'无法取到')
    result(a,n> -1?'(−1, '+n+']':'∅')
  }})),
  ...[false,true].map((weak)=>adjust(weak?'含参一次不等式 · 不大于二':'含参一次不等式 · 严格超过二',['系数',-4,4,weak?-2:0],['乘积','方向','解集'],n=>({steps:[
    '设右边固定为二，左边是'+n+'乘未知数。要求乘积'+(weak?'不大于二。':'大于二。'),
    n===0?'乘积恒为零，直接比大小。':n<0?'除以负数，两边大小关系翻转。':'除以正数，大小关系不变。',
    n===0?(weak?'恒成立，解集是实数集。':'不成立，解集为空。'):'未知数'+(weak?(n<0?'大于等于':'小于等于'):(n<0?'小于':'大于'))+'二除以'+n+'的商。'
  ],demo:a=>{
    const X=axis(a,-4,4,-.761),right=weak?n<0:n>0
    const r=Math.min(4,4/(Math.abs(n)||1))
    a.rod([X(-r),1.28-.225*n*r,0],[X(r),1.28+.225*n*r,0],.042,weak?green:sky,0,'直线 y = '+n+'x')
    a.rod([0,.342,0],[0,2.262,0],.024,cream,0,'纵轴')
    segment(a,-3.92,3.92,1.73,1,gold,'固定界二')
    if(n)a.rod([X(2/n),1.73,.028],[X(2/n),.132,.028],.023,cream,2,'交点的横坐标')
    if(n){
      segment(a,X(2/n),right?4.097:-4.097,.132,2,green,'解的方向')
      endPoint(a,X(2/n),.132,weak,2)
    }else if(weak)segment(a,-4.105,4.105,.132,2,green,'全体实数')
    else a.rod([-.341,-.23,0],[.341,.57,0],.066,red,2,'空集')
    result(a,n?n+'x '+(weak?'≤':'>' )+' 2   ⇒   x '+(right?(weak?'≥':'>'):(weak?'≤':'<'))+' 2/('+n+')':weak?'ℝ':'∅')
  }}))),
]

function relay(a:Stage,n:number){
  const k=3.439,go=1/(n-1),back=1/(n+1),start=-3.733
  for(const y of [-.863,.895])a.box(0,y-.291,-.318,8.024,.077,.585,navy,0,'行进方向向右')
  for(const j of range(7)){
    const x=start+k*j/6
    const b=a.actor(x,-.551,sky,0,j?'队列':'队尾',.452)
    a.animate(0,t=>{b.position.x=x+k*go*t})
    a.animate(1,t=>{if(t)b.position.x=x+k*(go+back*t)})
  }
  const runner=a.actor(start,1.232,gold,0,'往返者',.596)
  a.animate(0,t=>{runner.position.x=start+k*n*go*t})
  a.animate(1,t=>{if(t)runner.position.x=start+k*n*(go-back*t)})
  segment(a,start,start+k*(go+back),-1.417,2,green,'队尾前进的距离')
  result(a,'路程 ≈ '+round(n*(go+back))+' L')
}
