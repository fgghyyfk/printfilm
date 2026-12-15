import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,blue,navy,range,pi } from './stage.ts'
import { rad } from './trigonometry.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos,abs,asin}=Math
function series(x:number,n:number,odd:boolean){
  let term=odd?x:1,sum=term
  for(let i=1;i<n;i++){
    const k=2*i+Number(odd)
    term*=-x*x/(k*(k-1));sum+=term
  }
  return sum
}
function partial(odd:boolean):Entry{
  const name=odd?'正弦':'余弦',f=odd?sin:cos
  return adjust(name+'的交错幂次 · 留几项才贴近曲线',['保留项数',1,5,3],['首项','递推','截断'],n=>{
    const h=(x:number)=>series(x,n,odd),value=Math.round(h(.3)*1e7)/1e7
    return {steps:[name+'从'+(odd?'一次项':'常数一')+'开始，角度用弧度。每项的分母是幂次的阶乘。','连续两项符号相反。上一项乘自变量的平方，再除以新增的两个连续整数并变号。','保留'+n+'项，在零点三处约得'+value+'。观察远离零点的两条曲线。'],demo:a=>{
      const g=plot(a,[-2.6,2.6,-2.6,2.6])
      g.curve(f,-2.5,2.5,0,sky,name)
      g.curve(h,-2.5,2.5,1,gold,'部分和')
      g.trace(h,-2.5,.3);g.project(.3,h(.3),2,green)
      for(let i=0;i<n;i++)a.box(1.7+i*.34,1.78,.14,.22,.22+.09*i,.35,i%2?red:green,2,'幂次 '+(2*i+Number(odd)))
      result(a,(odd?'sin':'cos')+' 0.3 ≈ '+value)
    }}
  })
}
const stations=[[40,66.387],[23.4393,82.9464],[0,73.6141]]
const inferred=stations.map(([lat,alt],i)=>i===2?90-alt:lat+alt-90)
const mean=(n:number)=>inferred.slice(0,n).reduce((s,v)=>s+v,0)/n
const amplitude=23.4392911,omega=asin(mean(3)/amplitude)/45
const tropical=roundTrig(2*pi/omega,4)
function noon(a:Stage,lat:number,decl:number){
  const phi=rad(lat),delta=rad(decl),x=-1.88,y=.16,R=1.48
  a.ball(x,y,0,R,navy,0,'地球')
  for(const angle of [-60,-30,0,30,60]){
    const t=rad(angle)
    a.ring(x,y+R*sin(t),0,R*cos(t),angle?blue:cream,0,angle+'度纬线',.02).rotation.x=pi/2
  }
  const P=[x+R*cos(phi),y+R*sin(phi),.12]
  a.ball(P[0],P[1],P[2],.1,red,0,'观测站')
  const at=(d:number,t:number)=>[P[0]+d*cos(t),P[1]+d*sin(t),.12]
  a.rod(at(-1,phi+pi/2),at(1,phi+pi/2),.025,cream,0,'当地水平线')
  const sun=at(3.15,delta)
  a.ball(sun[0],sun[1],sun[2],.29,gold,1,'太阳方向')
  a.move(a.ball(sun[0],sun[1],.12,.083,cream,1,'阳光'),1,P)
  a.rod(P,sun,.034,gold,1,'太阳光')
  const start=phi+(delta>phi?1:-1)*pi/2
  a.path(range(41).map(j=>at(.76,start+(delta-start)*j/40)),green,2,.048,'太阳高度角')
  result(a,'θ = 90° − |φ − δ| = '+roundTrig(90-abs(lat-decl),4)+'°')
}
export const solarYearA:Entry[]=[
  partial(true),partial(false),
  adjust('计算器与前三项 · 把误差放大一百万倍',['自变量的十分数',1,8,3],['近似值','计算器','差距'],n=>{
    const x=n/10,v=series(x,3,false),e=(v-cos(x))*1e6
    return {steps:['一减平方的一半，再加四次方的二十四分之一，在'+x+'处约得'+roundTrig(v,7)+'。','计算器设弧度，余弦约为'+roundTrig(cos(x),7)+'。先保留内部精度再相减。','近似值稍大，差值放大一百万倍约为'+roundTrig(e)+'。'],demo:a=>{
      const g=plot(a,[-.06,.88,0,400]),f=(u:number)=>(series(u,3,false)-cos(u))*1e6
      g.curve(f,0,.8,0,sky,'百万倍误差');g.trace(f,0,x)
      a.ring(g.X(x),g.Y(e),.14,.19,gold,2,'当前误差')
      result(a,'10⁶ × (P₄ − cos x) ≈ '+roundTrig(e))
    }}
  }),
  adjust('地球切面上的午阳 · 纬度差与高度角',['当地纬度',-40,60,40],['垂直','差角','余角'],n=>({
    steps:['正午太阳高度是光线和当地水平面所成的角。水平面垂直于当地半径。','取直射纬度北纬16.3862度，当地纬度为'+n+'度，天顶角是两纬度之差的绝对值。','九十度减去天顶角，太阳高度约为'+roundTrig(90-abs(n-mean(3)),4)+'度。'],
    demo:a=>noon(a,n,mean(3))
  })),
  adjust('三站反求 · 绝对值的两个方向怎样选',['观测站编号',1,3,1],['实测','选支','直射纬度'],n=>{
    const [lat,alt]=stations[n-1],v=roundTrig(inferred[n-1],4)
    return {steps:['春分后第四十五天，第'+n+'站纬度为'+lat+'度，正午太阳高度为'+alt+'度。','直射点在赤道以北、北回归线以南。'+(n===3?'赤道站把天顶角加到零度上。':'本站应从纬度减去天顶角。'),'反求直射点位于北纬'+v+'度。'],demo:a=>{
      noon(a,lat,v)
      for(const [j,[phi]] of stations.entries()){
        const h=-1.43+.025*phi
        a.rod([1.59,h,0],[2.1,h,0],.034,j===n-1?gold:sky,0,'第'+(j+1)+'站')
        a.label('ABC'[j]+'  '+phi+'°',[3,h],0,.33)
      }
      a.move(a.ball(1.39,-1.43,.14,.105,red,1,'选中观测站'),1,[1.39,-1.43+.025*lat])
      a.rod([1.16,-1.43+.025*v,0],[2.17,-1.43+.025*v,0],.036,green,2,'直射纬度 '+v+'°')
      a.label('δ ≈ '+v+'°',[2.45,-1.83],2,.36)
    }}
  }),
  adjust('站点数据的平均 · 放大万分之一度',['纳入前几站',1,3,3],['共同基准','求平均','复核'],n=>{
    const v=roundTrig(mean(n),4)
    return {steps:['把三站算出的纬度都减去十六点三八五度，再放大一万倍，便于看清小差别。','前'+n+'站相加再除以'+n+'，还原纬度后平均为北纬'+v+'度。','三站一起计算得到十六点三八六二度，用这个平均值估计每天转过的相位。'],demo:a=>{
      const y=(z:number)=>-1.45+(z-16.385)*1550
      for(const [i,d] of inferred.entries()){
        const x=(i-1)*2
        a.ball(x,y(d),0,.14,i<n?gold:sky,0,'第'+(i+1)+'站')
        a.label(d.toFixed(4)+'°',[x,y(d)+.36],0,.39)
        if(i<n)a.move(a.ball(x,y(d),.2,.095,green,1,'均值'),1,[x,y(v)])
      }
      a.rod([-3.6,y(v),0],[3.6,y(v),0],.037,green,2,'平均纬度')
      result(a,'δ ≈ '+v+'°')
    }}
  }),
  adjust('从春分开始 · 一个观测值反推每日相位',['要预测的天数',0,100,45],['振幅','反正弦','预测'],n=>{
    const f=(x:number)=>amplitude*sin(omega*x)
    return {steps:['春分时从零向北移动，采用正弦模型。把第四十五天的平均纬度除以回归线纬度。','取上升支的反正弦，再除以四十五。每日相位以弧度计，放大一亿倍约为'+Math.round(omega*1e8)+'。','第'+n+'天预测纬度约为北纬'+roundTrig(f(n),4)+'度。这是题设的近似模型。'],demo:a=>{
      const g=plot(a,[0,190,-3,26])
      g.curve(f,0,190);g.project(45,mean(3),1);g.trace(f,0,n)
      g.mark(n,f(n),2,red);g.mark(tropical/2-45,mean(3),2,cream,true)
      result(a,'ω ≈ '+omega.toFixed(8)+' rad/d')
    }}
  }),
  adjust('相邻两次春分 · 过零时还要看方向',['经历的完整回归年',1,3,1],['半周','整周','计日'],n=>({
    steps:['直射点第二次经过赤道时正在南移，只经历了半个周期。','再回到向北过赤道，相位增加两个圆周率。除以每日相位，约为'+tropical+'天。','保留中间精度，'+n+'个周期合计约'+roundTrig(n*2*pi/omega,4)+'天。'],
    demo:a=>{
      const g=plot(a,[0,1120,-27,27]),f=(x:number)=>amplitude*sin(omega*x)
      g.curve(f,0,1100);g.trace(f,0,n*tropical)
      for(let i=0;i<=2*n;i++)g.mark(i*tropical/2,0,2,i%2?red:green)
      result(a,'T = 2π / ω ≈ '+tropical+' d')
    }
  })),
  adjust('四百年日历 · 多加几天最接近',['闰年个数',91,103,97],['累计','取整','比较'],n=>{
    const drift=n-400*(tropical-365)
    return {steps:['按取四位小数的回归年估计，每年比三百六十五天多零点二四二二天。','四百年多九十六点八八天，最接近的整数是九十七。','安排'+n+'个闰年，日历总天数比模型'+(drift>0?'多':'少')+roundTrig(abs(drift),2)+'天。'],demo:a=>{
      const X=axis(a,90,104,-.42)
      a.rod([X(96.88),-.47,0],[X(96.88),1.77,0],.03,green,0,'额外的天数')
      a.move(a.box(X(90),.86,.1,.34,.47,.17,gold,1,'试放闰日'),1,[X(n),.86])
      segment(a,X(96.88),X(n),.34,2,red,'累计偏差')
      a.ring(X(97),-.42,.12,.215,cream,2,'最近的整数')
      result(a,'400 × 0.2422 = 96.88 ≈ 97')
    }}
  })
]
