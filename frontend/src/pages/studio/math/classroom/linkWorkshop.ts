import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,green,red,cream,navy,wood,blue,range,pi } from './stage.ts'
import { disc,round2 } from './roundWorkshop.ts'

function sheet(a:Stage,n:number,area:boolean){
  const w=3.38
  const stock=new a.T.Shape()
  stock.moveTo(0,0)
  stock.lineTo(w,0)
  stock.lineTo(w,w)
  stock.lineTo(0,w)
  stock.closePath()
  for(const i of range(n))for(const j of range(n)){
    const x=-1.87+w*((j+.5)/n-.5),y=.21+w*((i+.5)/n-.5)
    const c=disc(a,x,y,w/(2*n),1,(i+j)%2?sky:green,'直径'+round2(1.8/n)+'米')
    if(area){
      const hole=new a.T.Path()
      hole.absarc(w*(j+.5)/n,w*(i+.5)/n,w/(2*n)-.001,0,2*pi,true)
      stock.holes.push(hole)
      const blank=disc(a,x,y,w/(2*n),0,navy,'待切部分')
      blank.position.z=-.15
      a.animate(1,t=>{blank.visible=t===0})
      a.move(c,2,[x+3.724,y,.23],.1)
    }
    else a.ring(x,y,.223,w/(2*n),gold,2,'圆周长',.032)
  }
  a.solid(new a.T.ExtrudeGeometry(stock,{depth:.14,bevelEnabled:false,curveSegments:36}),navy,[-1.87-w/2,.21-w/2,-.15],0,'边长一点八米')
  if(!area)for(const j of range(n))segment(a,.447,3.711,1.36-1.038*j,2,gold,'每行圆周长总和相等')
  result(a,area?'余料约 0.6966 m²':'总周长约 '+Number((3.14*1.8*n).toFixed(3))+' m')
}
function lattice(a:Stage){
  const point=(x:number,y:number)=>[(x-3)*.61,(y-3)*.61+.197,.178]
  for(const i of range(7)){
    a.rod(point(i,0),point(i,6),.018,navy,0,'列')
    a.rod(point(0,i),point(6,i),.018,navy,0,'行')
    a.label(String(i),[point(i,0)[0],-1.89],0,.218)
    a.label(String(i),[-2.056,point(0,i)[1]],0,.218)
  }
  return point
}
function triangle(a:Stage,k:number){
  const p=lattice(a),corner=p(k,k),diag=p(1,1)
  const A=p(1,k),B=p(k,1)
  a.rod(A,B,.047,cream,0,'公共斜边')
  for(const [i,v] of [corner,diag].entries()){
    const b=a.ball(v[0],v[1],.256,.103,i?sky:gold,i+1,'直角顶点')
    a.move(b,i+1,[v[0],v[1],.256],.48)
    for(const u of [A,B])a.rod(u,v,.047,i?sky:gold,i+1,'两条直角边等长')
  }
  result(a,'C 可取（1，1）或（'+k+'，'+k+'）')
}
function park(a:Stage,n:number,land:boolean){
  const r=1.763
  disc(a,0,.229,r,0,green,'半径一千米的公园')
  if(land){
    const lake=disc(a,.426,.172,n*r/10,1,blue,'圆湖')
    lake.position.z=.182
    a.move(lake,2,[2.997,1.027,.321],.32)
    const hole=disc(a,.426,.172,n*r/10,2,navy,'扣除水面')
    hole.position.z=.142
    result(a,'陆地约 '+Number((3.14*(1-n*n/100)).toFixed(4))+' km²')
  }else{
    for(const j of range(4)){
      const q=pi*j/2
      a.ball(r*Math.sin(q),.229+r*Math.cos(q),.247,.141,j===2?red:gold,0,j===2?'南门':'其他门')
    }
    a.rod([0,.229-r,.237],[0,.229+r,.237],.05,cream,1,'南北两门相距两千米')
    const token=a.ball(0,0,.38,.121,sky,2,'沿东侧两段直路走')
    a.animate(2,t=>token.position.set(r*(1-Math.abs(2*t-1)),.229+r*(2*t-1),.38))
    a.path([[0,.229-r,.242],[r,.229,.242],[0,.229+r,.242]],sky,2,.052,'经东门')
    result(a,'两段各约 1.41 km · 多走约 0.82 km')
  }
}
function cafeteria(a:Stage,n:number){
  for(const i of range(2)){
    const h=i?n:1
    for(const j of range(h*10)){
      const x=(i?1.97:-1.97)+(j%10-4.5)*.357
      const y=1.81-Math.floor(j/10)*.468
      const yes=j%10<(i?5:6)
      const b=a.ball(x,y,.1,.149,yes?green:navy,i,yes?'满意':'未选满意')
      if(yes)a.move(b,2,[x,y,.581],.34)
    }
  }
  a.box(0,-1.349,-.341,7.08,.157,.232,navy,2,'总人数')
  segment(a,-3.54,-3.54+7.08*(6+5*n)/(10+10*n),-1.349,2,gold,'实际满意占比')
  result(a,(6+5*n)+' ÷ '+(10+10*n)+' ≈ '+round2(10*(6+5*n)/(1+n))+'%')
}
export const linkWorkshop:Entry[]=[
  adjust('整数乘法和分数乘法 · 分母一藏在哪',['整数因数',2,6,4],['整数','等分','相乘'],n=>({steps:['摆出'+n+'根整棒，每根都可以写成一分之一。','把每根均分成三段，每根取两段。','整数写成一分之'+n+'，乘三分之二，得到三分之'+2*n+'。'],demo:a=>{
    for(const j of range(n)){
      const x=(j-(n-1)/2)*1.194
      a.drum(x,.232,0,.283,2.974,wood,0,'一根整棒')
      for(const i of range(3)){
        const piece=a.drum(x,.232+.983*(i-1),.544,.27,.912,i?green:navy,1,'三分之一')
        if(i)a.move(piece,2,[x,.294+(i-1)*1.094,.941])
      }
    }
    result(a,n+'/1 × 2/3 = '+2*n+'/3')
  }})),
  ['量出几段 · 除以整数也可以乘倒数','总长 一条绳八米。','量段 每段长两米，顺次量出四段。','联系 每两米算一段，每米就是半段，八乘二分之一也得四段。',a=>{
    segment(a,-3.642,3.642,1.43,0,cream,'八米长')
    for(const j of range(8)){
      const x=(j-3.5)*.912
      a.box(x,.228,.07,.877,.433,.45,Math.floor(j/2)%2?gold:sky,1,'一米')
      a.move(a.ball(x,.23,.34,.137,green,2,'半段'),2,[(Math.floor(j/2)-1.5)*1.604+(j%2-.5)*.283,-1.186])
    }
    result(a,'8 ÷ 2 = 8 × 1/2 = 4 段')
  }],
  ['一倍半就是几分之几倍','基准 蓝绳四米长，表示一倍。','半倍 取它的一半，是两米。','联系 整倍加半倍共六米，一点五倍就是二分之三倍。',a=>{
    a.rod([-3.37,1.519,0],[.914,1.519,0],.121,sky,0,'一倍')
    segment(a,-3.37,-1.228,.232,1,gold,'半倍')
    for(const j of range(3)){
      const x=-2.299+2.142*j
      a.move(a.box(x,j<2?1.519:.232,.273,2.09,.252,.231,j<2?sky:gold,2,'一个半倍'),2,[x,-1.164])
    }
    result(a,'4 × 1.5 = 4 × 3/2 = 6 米')
  }],
  ['折扣和分数 · 原价已知还是现价已知','顺推 原价一百元，按五分之四卖，现价八十元。','反推 换一道题，现价一百元，打八折，四份合计一百元。','补齐 一份二十五元，五份合计一百二十五元。找准一百元对应的是哪几份。',a=>{
    for(const j of range(5)){
      a.box(-3.049+1.309*j,1.142,0,1.28,.633,.383,j===4?navy:sky,0,'每份二十元')
      const piece=a.box(-2.89+1.636*j,-.828,0,1.598,.633,.383,j===4?gold:green,j===4?2:1,'每份二十五元')
      if(j===4)a.move(piece,2,[piece.position.x,-.828,.173],.674)
    }
    for(const j of range(2))segment(a,-3.703,2.844,1.784-1.927*j,j,cream,'一百元')
    result(a,'100 × 4/5 = 80    100 ÷ 80% = 125')
  }],
  ['衣服鞋帽 · 两次比较的标准不同','第一步 衬衫一百元，长裤是一点五倍，长裤一百五十元。','第二步 长裤的价钱又是鞋价的六分之五，每份三十元。','反求 鞋价是六份，共一百八十元。',a=>{
    for(const i of range(3)){
      const n=[10,15,18][i]
      for(const j of range(n)){
        const x=-3.589+j*.42
        a.move(a.box(x,2.05,.21,.388,.631,.322,i===2&&j>=15?gold:[cream,sky,green][i],i,'十元'),i,[x,1.569-1.24*i])
      }
    }
    result(a,'100 × 1.5 = 150    150 ÷ 5/6 = 180')
  }],
  ['把圆的面积公式和周长联系起来','分割 把圆平均分成十六个扇形。','拼接 上下交错排列，弧边分成相等的两组。','联系 分得越细，越接近长方形，长接近半个圆周，宽接近半径。',a=>{
    const r=1.834,d=pi/8,w=2*r*Math.sin(d/2)
    for(const j of range(16)){
      const s=j%2?1:-1
      const fan=disc(a,0,.191,r,0,j%2?sky:gold,'十六分之一圆',j*d,d)
      a.move(fan,1,[(j-7.5)*w/2,.191+s*r*Math.cos(d/2)/2,0])
      a.animate(1,t=>{fan.rotation.z=(-s*pi/2-(j+.5)*d)*t})
    }
    segment(a,-4*w,4*w,-1.234,2,cream,'接近圆周长的一半')
    a.rod([3.279,-.732,0],[3.279,1.102,0],.045,green,2,'接近半径')
    result(a,'S = C ÷ 2 × r = πr²')
  }],
  adjust('正方形剪圆片 · 总周长会变化吗',['每排圆片数',1,3,2],['边长','直径','合计'],n=>({steps:['用边长一点八米的正方形薄片。','每排剪'+n+'片，剪'+n+'排，每片直径'+round2(1.8/n)+'米。','同一排圆片直径的和不变，所有圆周长之和是一个大圆周长的'+n+'倍。'],demo:a=>sheet(a,n,false)})),
  adjust('正方形剪圆片 · 废料会变少吗',['每边等分数',1,3,3],['材料','面积','移开'],n=>({steps:['仍取边长一点八米的方片，圆周率取三点一四。','等分后剪出'+n*n+'个同样大的圆，每个半径是'+round2(.9/n)+'米。','移开圆片，圆的总面积不变，剩下的面积都约为零点六九六六平方米。'],demo:a=>sheet(a,n,true)})),
  ['读快递柜 · 字母列和数字行从哪数','约定 柜子的列从左往右标字母，行从上到下编号。','定位 先找第二列，再往下数到第五行。','取件 打开交点的柜门，留意这里的行号起点与教室不同。',a=>{
    for(const j of range(30)){
      const x=(j%6-2.5)*.951,y=1.435-.712*Math.floor(j/6)
      const door=a.box(x,y,0,.888,.664,.477,j===25?gold:navy,0,j===25?'答对了 · B5':'再核对列与行')
      if(j===25)a.move(door,2,[x-1.452,y,.48],.232)
      if(j<6)a.label('ABCDEF'[j],[x,2.001],0,.28)
      if(j%6===0)a.label(String(1+j/6),[-3.243,y],0,.28)
    }
    a.box(-1.427,.023,-.371,.965,3.626,.17,green,1,'第二列')
    a.move(a.box(-1.427,-1.413,-.18,.491,.421,.288,wood,2,'包裹'),2,[-1.427,-1.413,.494])
    result(a,'B5')
  }],
  adjust('两条直角边沿网格，第三个顶点在哪',['另一端坐标值',3,6,5],['斜边','右上角','左下角'],k=>({steps:['斜边两端的数对是，一和'+k+'，以及'+k+'和一。','让两条直角边沿方格线，在右上角找到第一个答案。','转到斜边另一侧，第一列第一行也符合要求。'],demo:a=>triangle(a,k)})),
  ['补平行四边形 · 谁是公共顶点','已知 在方格上找到三个固定的点。','平移 取其中一点为公共顶点，平移两条邻边。','换点 三个点都能作公共顶点，第四个顶点有三个可能的位置。',a=>{
    const p=lattice(a)
    const pts=[[2,2],[4,2],[3,4]]
    for(const [x,y] of pts)a.ball(p(x,y)[0],p(x,y)[1],.232,.12,cream,0,'已知顶点')
    for(const j of range(3)){
      const f=pts[j],u=pts[(j+1)%3],v=pts[(j+2)%3]
      const x=u[0]+v[0]-f[0],y=u[1]+v[1]-f[1]
      const t=p(x,y),s=j?2:1
      a.path([t,p(u[0],u[1]),p(f[0],f[1]),p(v[0],v[1]),t],[gold,sky,green][j],s,.035,'一组平行边')
      a.move(a.ball(p(f[0],f[1])[0],p(f[0],f[1])[1],.284,.124,[gold,sky,green][j],s,'数对'+x+'，'+y),s,t)
    }
    result(a,'（5，4）（1，4）（3，0）')
  }],
  ['平均数一样，达标率也一样吗','甲组 三人跳绳分别是一百次、一百二十次和一百四十次。','乙组 三人都是一百二十次，两组平均数相同。','标准 一百二十次就达标，甲组两人，乙组三人，达标率不同。',a=>{
    for(const [j,v] of [100,120,140,120,120,120].entries()){
      const x=(j-2.5)*1.21
      const b=a.box(x,-1.613,.01,.84,v/40,.412,j<3?sky:green,j<3?0:1,v+'次')
      a.animate(j<3?0:1,t=>{b.scale.y=t;b.position.y=-1.613+v*t/80})
      a.label(String(v),[x,v/40-1.321],j<3?0:1,.269)
    }
    segment(a,-3.865,3.865,1.387,2,gold,'一百二十次')
    result(a,'2/3 < 3/3')
  }],
  adjust('全校满意率能把两个百分数直接平均吗',['高段人数（十人）',1,6,3],['低段','高段','合并'],n=>({steps:['低年级十人中六人满意，满意率百分之六十。','高年级'+10*n+'人中有'+5*n+'人满意，满意率百分之五十。','一共'+(6+5*n)+'人满意，除以总人数，满意率约百分之'+round2(10*(6+5*n)/(n+1))+'。'],demo:a=>cafeteria(a,n)})),
  ['圆形公园 · 从南门到北门的两种走法','定位 红点是南门，北门在它的正北方。','直达 公园半径一千米，沿直径穿过公园是两千米。','绕行 经东门走两条直路，每段约一点四一千米，合计多走约零点八二千米。',a=>park(a,0,false)],
  adjust('公园陆地面积 · 能先减半径吗',['湖半径（百米）',1,5,2],['公园','湖面','扣除'],n=>({steps:['公园半径一千米，圆周率取三点一四。','湖面半径是'+n/10+'千米，要先分别算两个圆的面积。','用公园面积减湖面面积，得到陆地约'+Number((3.14*(1-n*n/100)).toFixed(4))+'平方千米。'],demo:a=>park(a,n,true)})),
]
