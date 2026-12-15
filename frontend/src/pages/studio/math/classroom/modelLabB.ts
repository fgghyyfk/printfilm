import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,green,gold,red,cream,navy,wood,range } from './stage.ts'

// 教学例题中的历史分档数据。金额先按分累加。
export function bill(x:number){
  return (345*Math.min(220,x)+483*Math.min(80,Math.max(0,x-220))+583*Math.max(0,x-300))/100
}
function water(a:Stage,q:number){
  const values=[Math.min(220,q),Math.min(80,Math.max(0,q-220)),Math.max(0,q-300)]
  for(const [i,v] of values.entries()){
    const x=(i-1)*2.514,y=-1.44,k=2.984*v/220
    a.box(x,y,0,1.663,.129,.554,cream,0,'第'+(i+1)+'档')
    if(v){
      const b=a.box(x,y,.01,1.57,k,.52,[sky,green,gold][i],Math.min(i,1),'本档 '+v+' 立方米')
      a.animate(Math.min(i,1),t=>{b.position.y=y+.079+k*t/2;b.scale.y=t})
    }
    a.label(v+' m³',[x,y+k+.41],Math.min(1,i),.349)
  }
  segment(a,-3.47,-3.47+6.94*q/400,-1.806,2,sky,'总水量')
  a.move(a.ball(-3.468,1.965,.21,.148,green,1,'用量位于第几档'),1,[(q>300?1:q>220?0:-1)*2.514,1.965])
  result(a,'题设水费 '+bill(q)+' 元')
}
function lodging(a:Stage,n:number){
  a.box(0,.132,-.459,7.28,3.832,.411,navy,0,'旅店立面')
  for(const j of range(16)){
    const x=(j%4-1.5)*1.764,y=1.565-Math.floor(j/4)*.894
    const window=a.box(x,y,-.101,1.312,.633,.264,j<16-n?gold:sky,0,'十间客房')
    a.box(x,y,.081,.049,.674,.097,wood,0,'窗框')
    if(j>=16-n)a.move(window,1,[x,y,-.982])
    else a.move(a.ball(x,y,.213,.119,green,2,'出租的十间房'),2,[x+.257,y,.223],.324)
  }
  a.move(a.ball(-3.469,2.178,.251,.113,red,1,'提价次数'),1,[-3.469+n*.4336,2.178])
  if(n===16)a.ring(-3.59,-1.879,.33,.153,red,2,'没有出租的客房，收入为零')
  if(n<16)segment(a,-3.687,-3.687+7.374*(200+20*n)*(160-10*n)/33800,-1.969,2,green,'客房收入')
  result(a,(200+20*n)+' × '+(160-10*n)+' = '+(200+20*n)*(160-10*n)+' 元')
}
export const revenue=(x:number)=>(200+20*x)*(160-10*x)
function cost(a:Stage,q:number){
  const b=.3*q,c=3000/q
  for(const [i,h] of [b,c].entries()){
    const x=i?1.829:-1.829
    const v=h*.022
    const bar=a.box(x,-1.561,0,1.262,v,.611,i?sky:gold,i,i?'固定成本分摊':'变动部分')
    a.animate(i,t=>{bar.position.y=-1.561+v*t/2;bar.scale.y=t})
    a.label(String(Math.round(h*100)/100),[x,-1.175+v],i,.339)
  }
  segment(a,-3.626,3.626,-.901,2,green,'两项相等时都是三十').position.z=.391
  result(a,'平均成本约 '+Math.round((b+c)*100)/100)
}
export const modelLabB:Entry[]=[
  adjust('三档水费 · 历史例题中每段各算多少',['用量（十立方米）',15,40,26],['基础档','超出部分','合计'],n=>({steps:['按教材历史例题，年用水量'+n*10+'立方米。前二百二十立方米的单价是三点四五元。','超过二百二十至三百的部分单价四点八三元，再超过的部分五点八三元。','各档金额相加，题设费用为'+bill(n*10)+'元。'],demo:a=>water(a,10*n)})),
  ['阶梯单价变化时 · 总费用会跳跃吗','第一档 在二百二十立方米处累计七百五十九元。','第二档 再增加八十立方米按第二档算，累计一千一百四十五点四元。','衔接 新单价只算新增部分，费用曲线连续，两个分界点处斜率发生改变。',a=>{
    const g=plot(a,[-12,400,-100,1800])
    for(const [s,[l,r]] of [[0,220],[220,300],[300,400]].entries()){
      g.curve(bill,l,r,s,[sky,green,gold][s],'第'+(s+1)+'档')
      g.mark(r,bill(r),s)
      g.trace(bill,l,r,s)
    }
    result(a,'220 → 759    300 → 1145.4')
  }],
  ['用两次记录建立线性模型 · 时间原点在哪里','原点 以一九七八年为时间零点，教材例题给出的城镇人口是 一点七亿。','斜率 到二零一三年相隔三十五年，总增量五点六亿，假设均匀增长，年增零点一六亿。','估计 用直线延伸到第三十九年得到七点九四亿。这是模型估计，不能代替实际统计值。',a=>{
    const g=plot(a,[-2,40,-.8,9]),f=(x:number)=>1.7+.16*x
    g.mark(0,1.7,0,gold);g.project(0,1.7,0)
    g.curve(f,0,35,1);g.mark(35,7.3,1)
    g.trace(f,35,39,2,green);g.project(39,7.94,2)
    result(a,'f(t) = 1.7 + 0.16t，0 ≤ t < 40')
  }],
  adjust('客房提价 · 房价和出租数反向变化',['提价次数',0,16,3],['原数','变化','相乘'],n=>({steps:['按题设有一百六十间房，每十间用一扇窗表示。','每提高二十元少租十间。提价'+n+'次后，每间'+(200+20*n)+'元，能租'+(160-10*n)+'间。','把单价和出租数量相乘，当天总收入为'+revenue(n)+'元。'],demo:a=>lodging(a,n)})),
  ['客房收入最高点 · 先找顶点再核对整数','定义域 每次提价二十元，用次数作横坐标，次数是零到十六的整数。','顶点 把收入式配方，三万三千八百减去提价次数与三的差的平方的二百倍。','检验 三次在允许范围内，房价二百六十元，出租一百三十间，对应最大收入三万三千八百元。',a=>{
    const g=plot(a,[-1,17,-2300,36500])
    for(const x of range(17))g.mark(x,revenue(x),0,sky)
    g.curve(revenue,0,16,1,cream,'连续曲线帮助找顶点')
    g.project(3,33800,2)
    a.ring(g.X(3),g.Y(33800),.233,.225,gold,2,'可行的整数点')
    result(a,'R = 33800 − 200(n − 3)²')
  }],
  ['从总成本数据倒求系数','已知 假设总成本由固定的三千与产量平方的若干倍组成。','代入 产量为一百时，总成本六千，减去固定部分得到三千。','相除 三千除以一百的平方，系数为零点三。',a=>{
    a.box(-2.23,-.674,0,1.51,1.455,.612,sky,0,'固定三千')
    a.move(a.box(-2.23,.785,0,1.51,1.455,.612,gold,0,'变动三千'),1,[.289,.785,.18])
    for(const j of range(100))a.box(1.61+(j%10)*.24,1.414-.24*Math.floor(j/10),0,.224,.223,.282,green,2,'每格代表一百份')
    result(a,'a = (6000 − 3000) ÷ 100² = 0.3')
  }],
  adjust('平均成本 · 为何一定要除以正产量',['产量（十件）',2,20,10],['变动','分摊','比较'],n=>({steps:['例题中生产'+10*n+'件，平均成本的第一部分是产量的零点三倍，为'+3*n+'。','另一部分是三千除以正产量，约为'+Math.round(30000/n)/100+'。','两项的积固定为九百，两项都等于三十时平均成本最低，为六十。'],demo:a=>cost(a,10*n)})),
  ['先涨百分之二再降百分之二 · 用函数表示','原价 输入原来的售价，第一步乘一点零二。','再降 第二步在涨价后的金额上乘零点九八。','化简 两个系数相乘得到零点九九九六，最终售价比原价少万分之四。',a=>{
    for(const [i,v] of [1,1.02,.9996].entries()){
      const y=1.65-i*1.267
      segment(a,-3.527,3.389+(v-1)*6.916,y,i,[cream,gold,green][i],'同一比例尺')
      a.move(a.ball(-3.527,y,.12,.128,sky,i,'售价'),i,[3.389+(v-1)*6.916,y])
    }
    result(a,'y = 1.02 × 0.98x = 0.9996x')
  }],
  adjust('人均产值模型 · 分子分母都在变',['经过年数',0,12,5],['产值','人数','相除'],n=>({steps:['按练习的线性假设，第'+n+'年总产值是'+(4320+160*n)+'万元。','同期人口为'+(2000+20*n)+'人。','同一年的总产值除以人数，人均约'+Math.round((4320+160*n)*1000/(2000+20*n))/1000+'万元。'],demo:a=>{
    const f=(x:number)=>(4320+160*x)/(2000+20*x)
    const g=plot(a,[-1,13,-.2,3])
    g.curve(x=>(4320+160*x)/4320,0,12,0,sky,'总产值按起点比例缩放')
    g.curve(x=>(2000+20*x)/2000,0,12,1,gold,'人口相对起点的倍数')
    g.curve(f,0,12,2,green,'人均产值')
    g.mark(n,f(n),2)
    a.rod(g.point(n,0),g.point(n,f(n)),.047,cream,2,'同一时间')
    result(a,'(4320 + 160t) ÷ (2000 + 20t)')
  }})),
]
