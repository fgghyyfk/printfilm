import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,red,green,cream,navy,range,pi } from './stage.ts'
import { disc,round2 } from './roundWorkshop.ts'

const width=1.22, straight=85.96, radius=(n:number)=>36.3+(n-1)*width
const gap=(n:number)=>2*pi*width*(n-1)
const lap=(n:number)=>2*(straight+pi*radius(n))
function bend(a:Stage,x:number,r:number,d:number,c:number,s:number){
  const point=(t:number)=>[x+d*r*Math.sin(pi*t),.21-d*r*Math.cos(pi*t),.04]
  a.path(range(51).map(i=>point(i/50)),c,s,.034,'半个圆周')
  const p=a.ball(0,0,.12,.095,c,s,'沿弯道走')
  a.animate(s,t=>p.position.fromArray(point(t)))
}
function oval(a:Stage,n:number,mode:number){
  const x=1.88,r=1.46,k=r+.091*(n-1)
  a.box(0,.21,-.39,x*2,r*2-.26,.17,0x207757,0,'直道之间的草坪')
  for(const d of [-1,1]){
    segment(a,-x*d,x*d,.21-d*r,0,cream,'内道直段')
    segment(a,-x*d,x*d,.21-d*k,0,sky,'外道直段')
    bend(a,x*d,r,d,cream,mode===0?1:0)
    bend(a,x*d,k,d,sky,1)
  }
  if(mode===0){
    for(const d of [-1,1])a.move(a.ball(-x*d,.21-d*r,.16,.15,gold,2,'等长的直道'),2,[x*d,.21-d*r,.16])
    a.label('85.96 m × 2',[0,.21],2,.46)
    result(a,'两段直道共 171.92 m')
  }else if(mode===1){
    a.move(a.box(x,.21-r,.22,.08,k-r+.18,.12,red,2,'同一起跑线'),2,[x,.21-(k+r)/2])
    const target=a.ball(x,.21-k,.25,.151,gold,2,'外道前移的起点')
    a.animate(2,t=>{
      const b=t*gap(n)/radius(n)
      target.position.set(x+k*Math.sin(b),.21-k*Math.cos(b),.25)
    })
    a.label('第 '+n+' 道',[0,.21],1,.45)
    result(a,'起点前移约 '+round2(gap(n))+' m')
  }else{
    for(const [i,h] of [r,k].entries()){
      const p=a.ball(x,.21-h,.18,.139,i?gold:green,2,'跑过相同距离')
      a.animate(2,t=>{
        const b=pi*t*r/h
        p.position.set(x+h*Math.sin(b),.21-h*Math.cos(b),.18)
      })
    }
    result(a,'同时跑同样远，内道先出弯')
  }
}
function compare(a:Stage,n:number,half:boolean){
  const r=1.21,k=r+(n-1)*.128
  bend(a,-.51,r,-1,cream,0)
  bend(a,.51,k,1,sky,1)
  for(const [i,h] of [r,k].entries()){
    const x=i?.51:-.51
    a.rod([x,.21-h,0],[x,.21+h,0],.04,i?sky:cream,i,'直径')
    a.label(round2(2*radius(i?n:1))+' m',[x*6.4,.24],i,.34)
  }
  if(half){
    segment(a,-1.84,1.84,1.31,2,gold,'内道弧拉直')
    segment(a,-1.84,-1.84+3.68*radius(n)/radius(1),-.93,2,green,'外道弧拉直')
    result(a,'过一个弯多 '+round2(gap(n)/2)+' m 左右')
  }else{
    for(const d of [-1,1])a.move(a.ball(-.51,.21+d*r,.1,.109,gold,2,'两端的增量'),2,[.51,.21+d*k,.1])
    result(a,'直径多 '+round2((n-1)*2*width)+' m')
  }
}
function relay(a:Stage,w:number){
  for(const j of range(5)){
    const h=j*.77-1.27
    const start=-3.14+j*.116*w
    a.box(0,h,-.18,7.96,.69,.26,j%2?navy:0x964847,0,'第'+(j+1)+'道')
    a.box(-3.14,h,0,.056,.64,.13,cream,0,'共同基准')
    a.move(a.box(-3.14,h,.14,.12,.66,.12,gold,1,'前移的起跑线'),1,[start,h])
    if(j){
      segment(a,start-.116*w,start,h,2,sky,'每次增加相同距离')
      a.label('+'+round2(j*2*pi*w/10),[2.91,h],2,.34)
    }
  }
  result(a,'展开比较 · 每道约差 '+round2(2*pi*w/10)+' m')
}
export const sportsWorkshop:Entry[]=[
  ['同线起跑 · 为什么外道吃亏','提问 在同一条线上出发，内道和外道的直段一样长。','猜想 蓝色外道绕的圆更大，过弯会怎样？','验证 两个球同时走相同距离，内道已经出弯，外道还没跑完。',a=>oval(a,6,2)],
  ['收集尺寸 · 两条直道要加几次','端点 找到直道与弯道相接的四个位置。','分段 用两种颜色追踪内外道，直段的起止位置对齐。','合计 每条直道长八十五点九六米，一圈要算两次，共一百七十一点九二米。',a=>oval(a,4,0)],
  ['两头的弯道怎样拼成一整圈','左弯 从上端跑到下端，经过半个圆周。','右弯 右边从下端到上端，也是半个圆周。','拼合 把两个半圆平移到一起，弯道总长就是圆周长。',a=>{
    for(const d of [-1,1]){
      const g=a.group(d*1.76,0,0,d<0?0:1,'一个半圆')
      const start=-d*pi/2
      g.add(disc(a,0,.21,1.55,0,d<0?green:gold,'弯道',start,pi,1.47),a.rod([0,-1.31,0],[0,1.73,0],.036,cream))
      const p=a.ball(0,0,.16,.106,cream,0,'沿弧线跑')
      g.add(p)
      a.animate(d<0?0:1,t=>p.position.set(1.51*Math.cos(start+pi*t),.21+1.51*Math.sin(start+pi*t),.16))
      a.move(g,2,[0,0,0])
    }
    result(a,'弯道合计约 228.08 m')
  }],
  adjust('道宽只加一次吗',['外道编号',2,6,2],['内径','外径','两端'],n=>({steps:['第一道按直径七十二点六米算。','到第'+n+'道，两边各多了'+round2((n-1)*width)+'米。','直径一共增加'+round2((n-1)*2*width)+'米，别漏掉另一边。'],demo:a=>compare(a,n,false)})),
  adjust('只跑一个弯会相差多少',['跑道号',2,6,3],['内弧','外弧','摊开'],n=>({steps:['先看第一道的半圆弧。','第'+n+'道的半圆直径增加了'+round2((n-1)*2*width)+'米。','只算半个圆周，弧长相差约'+round2(gap(n)/2)+'米。'],demo:a=>compare(a,n,true)})),
  adjust('把直段和弯段接成全程',['第几道',1,6,1],['直段','弯段','合并'],n=>({steps:['把两段直道的长度先相加。','第'+n+'道两个弯合起来约长'+round2(pi*radius(n)*2)+'米。','用未取近似值的数据相加，再保留两位小数，全长约'+round2(lap(n))+'米。'],demo:a=>{
    for(const i of range(4)){
      const x=-3.73+1.85*i
      const len=(i%2?pi*radius(n):straight)*.0175
      const end=-3.73+.0175*(Math.floor(i/2)*(straight+pi*radius(n))+(i%2)*straight)
      const block=a.box(x+len/2,i%2?-.52:1.34,0,len-.012,.44,.54,i%2?sky:gold,i%2,i%2?'弯道拉直':'直道')
      a.move(block,2,[end+len/2,-1.35],.19)
    }
    a.label('第 '+n+' 道',[0,2],0,.4)
    result(a,'全长 ≈ '+round2(lap(n))+' m')
  }})),
  adjust('四百米起跑线要前移多远',['跑道编号',2,6,4],['基准','差距','起点'],n=>({steps:['在简化模型里，第一道从终点线起跑。','第'+n+'道比第一道多跑了'+(n-1)+'个道宽对应的圆周差。','沿弯道向前量约'+round2(gap(n))+'米放起点，抵掉多出的距离。'],demo:a=>oval(a,n,1)})),
  adjust('改变道宽再看每道的起点差',['道宽（分米）',8,14,12],['条件','前移','复核'],w=>({steps:['这次用自定的'+w+'分米道宽，先把跑道展开。','直径每次增加'+w*2+'分米，乘圆周率求每道起点差。','相邻两道约差'+round2(2*pi*w/10)+'米，与内圈半径无关。'],demo:a=>relay(a,w)})),
  ['小数精度 · 跑道长度差了多少','粗算 用三点一四乘七十二点六再加直道，得到三百九十九点八八四米。','细算 圆周率取三点一四一五九，得到的全长更接近四百米。','放大 把最后二十厘米单独放大，两次结果相差约十一点五厘米。',a=>{
    for(const j of range(2)){
      const cm=100*(2*straight+[3.14,3.14159][j]*72.6-399.8)
      segment(a,-3.56,-3.56+.356*cm,1.4-j*1.52,j,j?green:sky,'最后二十厘米中的一段')
      a.label(j?'π ≈ 3.14159':'π ≈ 3.14',[-1.62,1.9-j*1.52],j,.37)
    }
    a.box(3.56,.58,0,.063,3.16,.22,cream,0,'四百米')
    segment(a,-3.56+.356*8.4,-3.56+.356*19.9434,-1.22,2,gold,'约十一点五厘米')
    result(a,'差约 11.5 cm')
  }],
]
