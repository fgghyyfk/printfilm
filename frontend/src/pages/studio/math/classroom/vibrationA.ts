import { type Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {sin,cos}=Math
const samples=[-20,-17.8,-10.1,.1,10.3,17.7,20,17.7,10.3,.1,-10.1,-17.8,-20]
const ideal=(i:number)=>-20*cos(i*pi/6)
export function spring(a:Stage,cycles:number,phase:number,up=false){
  const x=-3.03,y=.23,base=up?2.08:-1.56,d=up?-1:1
  a.box(x,base,0,1.7,.17,.88,wood,0,'固定端')
  a.rod([x-1.2,y,0],[x+1.21,y,0],.02,cream,0,'平衡位置')
  const coil=a.group(x,base,0,0,'弹簧')
  const pts=range(145).map(i=>[.24*cos(pi*i/8),d*i/144,.24*sin(pi*i/8)])
  for(const i of range(144))coil.add(a.rod(pts[i],pts[i+1],.027,sky))
  const ball=a.ball(x,y,0,.276,red,0,'振子')
  const dot=a.ball(-1.58,y,.19,.112,gold,1,'同步位移')
  a.path(range(121).map(i=>[-1.58+5.49*i/120,y+1.19*sin(phase+i*pi/60)]),green,1,.028,'理论曲线')
  a.animate(1,t=>{
    const h=y+1.19*sin(phase+2*pi*t*cycles)
    ball.position.y=h;coil.scale.y=Math.abs(h-base)-.13
    dot.position.set(-1.58+5.49*t*cycles,h,.19)
  })
}
function observed(a:Stage,n:number){
  const g=plot(a,[0,12,-24,24])
  for(const [j,z] of samples.entries())g.mark(j,z,0,sky)
  g.curve(ideal,0,12,1,gold)
  g.trace(ideal,0,n,1)
  a.ring(g.X(n),g.Y(samples[n]),.18,.161,red,2,'测量点')
  return g
}
const current=(k:number)=>5*sin(pi/3+k*pi/6)
function pendulum(a:Stage,len:number){
  const h=1.98,L=3.16,b=3/len,x=-2.12
  a.box(x,h,0,1.7,.15,.58,wood,0,'支点')
  a.rod([x,h,0],[x,h-L,0],.018,cream,0,'平衡方向')
  const g=a.group(x,h,0,0,'摆线')
  g.add(a.rod([0,0,0],[0,-L,0],.026,gold),a.drum(0,-L,0,.173,.33,red))
  a.animate(1,t=>g.rotation.z=b*cos(2*pi*t+pi/3))
  for(const j of [-1,1])a.ring(x+j*L*sin(b),h-L*cos(b),.19,.17,sky,2,'极端位置')
  a.path(range(81).map(j=>[.21+3.9*j/80,.23+1.23*cos(pi*j/40+pi/3)]),green,1,.044,'一次往复')
  a.rod([.21,.23,.04],[4.11,.23,.04],.017,cream,2,'平衡位置')
}
export const vibrationA:Entry[]=[
  adjust('弹簧的散点 · 从波谷到下一个波谷',['采样点编号',0,12,6],['测量','周期','振幅'],n=>({
    steps:['每隔零点零五秒记录一次，第'+n+'个间隔结束时测得位移'+samples[n]+'毫米。','从起点的波谷到下一次同向返回用了零点六秒。','最高位移是20毫米，最低是负二十毫米。平衡位置在中间，振幅为二十毫米。'],
    demo:a=>{observed(a,n);result(a,'t = '+n/20+' s    y = '+samples[n]+' mm')}
  })),
  adjust('从最低点起振 · 为什么初相带负号',['百分之一秒数',0,60,15],['起振','相位','预测'],n=>({
    steps:['开始时位移为负二十毫米，正弦取负一。可以取初相为负二分之一倍圆周率。','用二倍圆周率除以零点六，得到每秒三分之十倍圆周率弧度。','第'+n/100+'秒，理论位移约为'+roundTrig(ideal(n/5))+'毫米。'],
    demo:a=>{
      spring(a,n/60,-pi/2)
      a.ring(-1.58+5.49*n/60,.23+1.19*ideal(n/5)/20,.21,.17,gold,2,'模型预测')
      result(a,'y = 20 sin(10πt/3 − π/2) mm')
    }
  })),
  adjust('测量值与模型 · 曲线是否必须经过每个点',['采样点编号',0,12,1],['测量','预测','残差'],n=>{
    const d=samples[n]-ideal(n)
    return {steps:['第'+n+'号测量值为'+samples[n]+'毫米。','按理想模型预测，位移约为'+roundTrig(ideal(n))+'毫米。','实测减预测约为'+roundTrig(d)+'毫米。下方把残差单独放大，偏离一点不等于周期改变。'],demo:a=>{
      const g=observed(a,n)
      for(const [i,v] of samples.entries()){
        const e=v-ideal(i)
        if(Math.abs(e)>.0001)a.rod([g.X(i),-1.52,.1],[g.X(i),-1.52+.74*e,.1],.038,i===n?gold:sky,2,'残差 '+roundTrig(e))
      }
      result(a,'Δy ≈ '+roundTrig(d)+' mm')
    }}
  }),
  adjust('每秒完成几次往复 · 周期取倒数',['周期的十分之一秒数',2,10,6],['往复','频率','相位'],n=>({
    steps:['一次完整往复需要'+n/10+'秒。','每秒平均往复约'+roundTrig(10/n)+'次，这就是以赫兹表示的频率。','角频率等于频率乘二倍圆周率。相位等于角频率乘时间再加初相。'],
    demo:a=>{
      const g=plot(a,[0,2,-1.3,1.3]),f=(x:number)=>sin(20*pi*x/n)
      g.curve(f,0,2);g.trace(f,0,1)
      segment(a,g.X(0),g.X(n/10),-1.43,2,green,'周期')
      result(a,'f = 1/T ≈ '+roundTrig(10/n)+' Hz')
    }
  })),
  ['交流电从哪里起步 · 相同读数有两种相位','周期 将时间轴放大，峰值五安，相邻峰间隔零点零二秒，频率五十赫兹。','初值 零时约四点三三安，可能从六十度或一百二十度起步。','斜率 图象开始上升，所以取六十度，角频率为每秒一百倍圆周率弧度。',a=>{
    const g=plot(a,[0,24,-6,6])
    g.curve(current,0,24);g.curve(x=>current(2-x),0,6,1,red,'同值但初始下降')
    g.trace(current,0,1,1);g.mark(1,5,2);g.mark(13,5,2)
    result(a,'i = 5 sin(100πt + π/3) A')
  }],
  adjust('放大电流变化 · 六百分之一秒一步',['六百分之一秒数',0,12,7],['时间','相角','读数'],n=>({
    steps:['把一秒分成六百份，走过'+n+'份。一个周期有十二份。','每一份前进三十度，含初相共'+(60+30*n)+'度。','瞬时电流约为'+roundTrig(current(n))+'安。负号代表与规定的正方向相反。'],
    demo:a=>{
      const g=plot(a,[0,12,-6.2,6.2])
      g.curve(current,0,12)
      for(const i of [0,1,4,7,10])g.mark(i,current(i),0,cream,true)
      g.trace(current,0,n);g.mark(n,current(n),2,green)
      result(a,'i('+n+'/600) ≈ '+roundTrig(current(n))+' A')
    }
  })),
  adjust('相邻两次过零 · 下降还是上升',['时间的十分之一秒数',0,40,12],['过零','相位','核验'],n=>{
    const f=(x:number)=>3*sin(pi*x/2+2*pi/5)
    return {steps:['一点二秒向下过零，三点二秒向上过零。相隔半周期，所以周期四秒，频率四分之一赫兹。','振幅三厘米。第一次过零的相位取半周，减去已经走过的角，得到初相五分之二倍圆周率。','第'+n/10+'秒的位移约为'+roundTrig(f(n/10))+'厘米。'],demo:a=>{
      const g=plot(a,[0,4,-3.6,3.6])
      for(const x of [1.2,3.2])g.mark(x,0,0)
      g.curve(f,0,4,1,green);g.trace(f,0,n/10,1)
      a.ring(g.X(n/10),g.Y(f(n/10)),.21,.171,gold,2,'瞬时位移')
      result(a,'y = 3 sin(πx/2 + 2π/5)')
    }}
  }),
  adjust('沙漏摆到最远处 · 弧长换算偏角',['绳长厘米数',20,45,25],['弧长','弧度','角度'],n=>({
    steps:['按题设的小幅摆动模型，最大弧长为三厘米。','绳长为'+n+'厘米，弧长除以半径，得到最大偏角约'+roundTrig(3/n,4)+'弧度。','同样的弧长下，绳越长，偏角越小。'],
    demo:a=>{pendulum(a,n);result(a,'θmax = 3 / '+n+' ≈ '+(3/n).toFixed(4)+' rad')}
  })),
  adjust('沙漏的绳长 · 从目标周期反推',['周期的十分之一秒数',9,20,10],['单位','反解','换算'],n=>{
    const L=980*(n/10/(2*pi))**2
    return {steps:['把重力加速度换成每二次方秒九百八十厘米。目标周期为'+n/10+'秒。','角频率是重力加速度与绳长之比的平方根。把周期除以二倍圆周率，再平方。','乘重力加速度得到绳长约'+roundTrig(L,1)+'厘米。图示按各自长度缩放。'],demo:a=>{
      pendulum(a,L);segment(a,.21,.21+.18*n,-1.48,2,gold,'周期');a.label(roundTrig(L,1)+' cm',[-3.33,.64],2,.34)
      result(a,'l = g(T / 2π)²')
    }}
  }),
  adjust('从零上升的正弦电压 · 读峰值和频率',['毫秒数',0,40,5],['起点','周期','电压'],n=>({
    steps:['从原点向上，初相可取零，振幅三百一十一伏。','二十毫秒一个周期，频率五十赫兹。使用秒时，角频率为一百倍圆周率。','经过'+n+'毫秒，模型电压约为'+roundTrig(311*sin(n*pi/10),1)+'伏。'],
    demo:a=>{
      const g=plot(a,[0,40,-350,350]),f=(x:number)=>311*sin(pi*x/10)
      g.curve(f,0,40);g.trace(f,0,n)
      for(const i of [5,15,25,35])g.mark(i,f(i),2,green)
      result(a,'U = 311 sin(100πt) V    t 单位为秒')
    }
  }))
]
