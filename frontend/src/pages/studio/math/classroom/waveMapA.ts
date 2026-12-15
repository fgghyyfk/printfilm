import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos}=Math
const twoPi=2*pi
function five(title:string,A:number,w:number,p:number,isCos:boolean,rule:string,label:string){
  const f=isCos?cos:sin
  return adjust(title,['四分之一周期编号',0,4,1],['起点','定位','复核'],n=>{
    const t=(n*pi/2-p)/w,h=roundTrig(A*f(n*pi/2)),l=-p/w,b=l+twoPi/w
    return {steps:[rule,'第'+n+'个四分之一周期处，横坐标约为'+roundTrig(t)+'，纵坐标为'+h+'。','从起点到末点的距离约为'+roundTrig(twoPi/w)+'，恰好一个周期。'],demo:a=>{
      const g=plot(a,[Math.min(l,0)-.18,b+.38,-Math.max(1.44,A+.38),Math.max(1.44,A+.38)])
      for(const j of range(5)){
        const u=l+j*pi/(2*w),v=A*f(j*pi/2)
        g.mark(u,0,0,cream,true)
        a.move(a.ball(g.X(u),g.Y(0),.19,.097,j===n?gold:sky,1,'纵坐标 '+roundTrig(v)),1,[g.X(u),g.Y(v)],.2)
      }
      g.curve(x=>A*f(w*x+p),l,b,2,green);g.trace(x=>A*f(w*x+p),l,t,2)
      a.ring(g.X(t),g.Y(h),.28,.166,gold,2,'选中的点')
      segment(a,g.X(l),g.X(b),-1.51,2,cream,'一周期')
      result(a,label)
    }}
  })
}
function mapped(a:Stage,base:(x:number)=>number,mult:number,dx:number,height:number,label:string,cut=false){
  const f=(x:number)=>height*base((x-dx)/mult),D=Math.max(1,mult)
  const start=cut?0:-pi*D,end=2*pi*D
  const M=Math.max(1.4,...range(25).map(i=>Math.abs(base(i*pi/12))),Math.abs(f(0)),...range(49).map(i=>Math.abs(f(start+(end-start)*i/48))))+.36
  const g=plot(a,[start,end,-M,M])
  g.curve(base,Math.max(start,-pi),Math.min(end,twoPi))
  for(const j of range(13)){
    const t=(j-4)*pi/6,q=t*mult+dx
    if(t<start||q<start||q>end)continue
    const y=base(t)
    a.move(a.ball(g.X(t),g.Y(y),.17,.084,gold,1,'同一个图象点'),1,[g.X(q),g.Y(height*y)],.18)
  }
  g.curve(f,start,end,2,green);g.mark(0,f(0),2,cut?red:green)
  result(a,label)
  return g
}
const base=(x:number)=>3*sin(x+pi/5)
export const waveMapA:Entry[]=[
  five('振幅乘半 · 波峰的位置是否改变',.5,1,0,false,'从零点上升，纵坐标缩为一半，波峰仍在二分之一倍圆周率处。','y = 0.5 sin x'),
  five('频率为三 · 五点间隔怎么定',1,3,0,false,'内角每次加一个直角，横坐标每次只能加六分之一倍圆周率。','y = sin 3x'),
  five('相位负六十度 · 从新零点起画',1,1,-pi/3,false,'令内角为零，得到起点是三分之一倍圆周率，整条曲线向右平移。','y = sin(x − π/3)'),
  five('频率为二的负相位 · 振幅也加倍',2,2,-pi/4,false,'令两倍自变量减四分之一倍圆周率等于零，起点为八分之一倍圆周率。','y = 2 sin(2x − π/4)'),
  ['初相从正变负 · 同一零点移动多远','起始 原来的上升零点在负五分之一倍圆周率。','目标 新零点在正五分之一倍圆周率。','移动 横坐标增加五分之二倍圆周率，纵坐标不变。',a=>mapped(a,base,1,2*pi/5,1,'3 sin(x − π/5)')],
  ['相位保持不变 · 让内角转得快一倍','起点 保持振幅三与初相不变。','对应 用二倍自变量替换原自变量，把每点横坐标减半。','验证 相邻波峰间距变成圆周率。',a=>mapped(a,base,.5,0,1,'3 sin(2x + π/5)')],
  ['振幅从三到四 · 所有高度要乘多少','起点 找到原曲线上的峰值三与谷值负三。','对应 每点纵坐标都乘三分之四，横坐标不动。','验证 零点位置保持不变，峰顶到达四。',a=>mapped(a,base,1,0,4/3,'4 sin(x + π/5)')],
  ['内角先提二分之一 · 右移距离也要换算','提取 把二分之一倍自变量减四分之一倍圆周率写成二分之一乘一个差。','变换 横坐标扩大两倍，再向右移动二分之一倍圆周率。','缩短 纵坐标变为原来的三分之二。',a=>mapped(a,sin,2,pi/2,2/3,'(2/3) sin(x/2 − π/4)')],
  ['左移十五度以后 · 从零开始截取','平移 将完整正弦曲线左移十二分之一倍圆周率。','截取 只保留横坐标非负的点。','端点 零处取十五度正弦，端点要画实心。',a=>mapped(a,sin,1,-pi/12,1,'sin(x + π/12)    x ≥ 0',true)],
  adjust('余弦左移 · 弧度里有没有圆周率',['原峰编号',0,1,0],['单位','方向','新峰'],n=>({
    steps:['自变量加的是三分之一弧度，没有乘圆周率。','图象向左移三分之一。','原来的第'+n+'个整周峰，现在横坐标约为'+roundTrig(n*twoPi-1/3)+'。'],
    demo:a=>{
      const g=mapped(a,cos,1,-1/3,1,'cos(x + 1/3)')
      g.mark(n*twoPi-1/3,1,2,gold)
    }
  })),
  adjust('横坐标乘五 · 余弦的周期',[ '圆周率的倍数',1,2,2],['变慢','跟踪','周期'],n=>({
    steps:['把自变量除以五，走过原来相同的角需要五倍距离。','原来横坐标为'+n+'倍圆周率的点，移动到'+5*n+'倍圆周率处。','新周期为10倍圆周率。'],
    demo:a=>{
      const g=mapped(a,cos,5,0,1,'cos(x/5)')
      g.mark(5*n*pi,cos(n*pi),2,red)
    }
  })),
  ['余弦缩成四分之一 · 哪个坐标保持不动','定位 先看标准余弦的峰和谷。','压低 横坐标不变，纵坐标除以四。','确认 最高为四分之一，最低为负四分之一，最小正周期不变。',a=>mapped(a,cos,1,0,.25,'cos x / 4')],
  five('半速正弦与四倍高度 · 一周画多宽',4,.5,0,false,'从原点出发，每过一倍圆周率走完四分之一周期，峰高四。','4 sin(x/2)'),
  five('三倍速余弦 · 从半高的峰顶开始',.5,3,0,true,'从二分之一开始下降，第一处零点在六分之一倍圆周率。','cos(3x) / 2'),
  five('先找负零点 · 二倍速的正相位',3,2,pi/6,false,'令内角为零，起点在负十二分之一倍圆周率，峰值为三。','3 sin(2x + π/6)'),
  five('半速余弦的峰顶 · 相位换成横移',2,.5,-pi/4,true,'从二分之一倍圆周率处的最高点二开始，每隔一倍圆周率取一点。','2 cos(x/2 − π/4)'),
  ['八倍振幅与四倍周期 · 从非负输入开始','化简 先把四分之一倍自变量减八分之一倍圆周率提取公因数。','变换 横坐标乘四再右移二分之一倍圆周率，纵坐标乘八。','限制 保留零及右侧，起始值为负，随后上升。',a=>mapped(a,sin,4,pi/2,8,'8 sin(x/4 − π/8)    x ≥ 0',true)],
  ['七分之一相位与三倍速 · 左端实心点','内角 先横向压缩至三分之一，再左移二十一分之一倍圆周率。','振幅 所有纵坐标都变成原来的三分之一。','截取 只保留非负输入。起点在横轴上方。',a=>mapped(a,sin,1/3,-pi/21,1/3,'sin(3x + π/7) / 3    x ≥ 0',true)],
  adjust('从峰谷反求三个参数 · 初相在零与半周之间',['选取的周期编号',0,1,0],['振幅','间隔','初相'],k=>({
    steps:['峰值为2，谷值为负二。','相邻峰谷横坐标分别是负十二分之一倍和十二分之五倍圆周率，相差半个圆周率，所以周期为圆周率。','代入峰点，初相为三分之二倍圆周率。平移'+k+'个周期，图象重合。'],
    demo:a=>{
      const g=plot(a,[-pi/2,2*pi,-2.5,2.5]),f=(x:number)=>2*sin(2*x+2*pi/3),t=-pi/12+k*pi
      g.mark(t,2,0);g.mark(t+pi/2,-2,0)
      segment(a,g.X(t),g.X(t+pi/2),.46,1,gold,'半周期')
      g.curve(f,-pi/2,2*pi,2,green);result(a,'y = 2 sin(2x + 2π/3)')
    }
  })),
  adjust('先向左平移 · 二倍内角也要乘二',['左移的三分之一圆周率数',0,2,1],['替换','展开','相位'],n=>({
    steps:['把原式中的自变量替换成自变量加'+n+'个三分之一倍圆周率。','括号外有二，新增相位也要乘二。','加上原来的四分之一倍圆周率，得到'+(3+8*n)+'倍圆周率除以十二。'],
    demo:a=>mapped(a,x=>3*sin(2*x+pi/4),1,-n*pi/3,1,'3 sin(2x + '+(3+8*n)+'π/12)')
  }))
]
