import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,green,red,cream,navy,blue,range,pi } from './stage.ts'
import { round2 } from './roundWorkshop.ts'

function tap(a:Stage,x:number,v:number,s:number,n:string){
  const top=1.956
  a.rod([x-.866,.91,0],[x-.866,top,0],.098,cream,s,'水管')
  a.rod([x-.866,top,0],[x,top,0],.102,cream,s,'龙头')
  a.rod([x,top,0],[x,top-.32,0],.114,cream,s,'出水口')
  const knob=a.box(x-.483,top+.223,.01,.584,.093,.214,red,s,'开关')
  a.animate(s,t=>{knob.rotation.y=pi*.5*Math.sin(pi*t)})
  for(const d of [-1,1])a.box(x+.624*d,-.443,0,.045,2.237,.471,cream,s,'量杯')
  a.box(x,-1.562,0,1.3,.053,.498,cream,s,'杯底')
  const h=2.126*v
  const water=a.box(x,-1.52,0,1.18,h,.44,sky,s,n)
  a.animate(s,t=>{water.scale.y=t;water.position.y=-1.524+h*t/2})
  for(const j of range(5)){
    a.box(x+.522,-1.523+.426*(j+1),.287,.206,.032,.061,navy,s,'等距刻度')
    const drop=a.ball(x,1.464,.14,.036+.096*v,blue,s,'水珠')
    a.animate(s,t=>{
      const u=(t*4+j/5)%1
      drop.position.y=1.464-(2.98-h*t)*u*u
      drop.visible=t>0&&t<1
    })
  }
  a.label(n,[x,.983],s,.32)
}
function week(a:Stage,k:number,after:boolean){
  const data=[9,11,10,8,12,13,7]
  for(const [j,h] of data.entries()){
    const x=(j-3)*1.028
    for(const i of range(2)){
      const v=h-i*k
      const bar=a.box(x-.214+i*.428,-1.469,.2,.396,.231*v,.43,i?green:sky,i,(i?'第二周':'第一周')+'第'+(j+1)+'天')
      a.animate(i,t=>{bar.position.y=-1.469+.231*v*t/2;bar.scale.y=t})
    }
    a.label('日一二三四五六'[j],[x,-1.748],0,.236)
    if(after)a.move(a.ball(x-.214,-1.469+.231*h,.52,.102,gold,2,'减少量'),2,[x+.214,-1.469+.231*(h-k),.52])
  }
  if(!after)segment(a,-3.712,3.712,-1.469+.231*(10-k),2,gold,'第二周日均用水量')
  result(a,after?'每周节约 '+k*70+' L · 节水率 '+10*k+'%':'日均由 100 L 降至 '+(100-k*10)+' L')
}
function meter(a:Stage,n:number){
  const x=(v:number)=>-3.416+.03416*v
  a.box(0,.261,-.26,7.55,2.835,.32,navy,0,'模拟水表')
  for(const j of range(21)){
    a.box(x(j*10),.334,.03,.029,j%5?.24:.58,.12,cream,0,'每十升一格')
    if(j%5===0)a.label(String(round2(45+.01*j)),[x(j*10),1.057],0,.339)
  }
  a.ball(x(0),-.25,.22,.154,green,0,'起读数四十五立方米')
  a.move(a.ball(x(0),-.25,.22,.176,gold,1,'末读数'),1,[x(10*n),-.25])
  segment(a,x(0),x(10*n),-.887,2,sky,'两次读数的差')
  result(a,round2(45+n/100)+' − 45 = '+n/100+' m³ = '+10*n+' L')
}
export const waterWorkshop:Entry[]=[
  ['人均淡水量 · 先统一分母','基准 用教学资料中二零二一年的数据，世界人均可再生淡水资源约五千四百二十九点五立方米。','比较 同一口径下，我国人均约一千九百九十一点六立方米。','换算 后者除以前者，约为百分之三十六点七，不到四成。',a=>{
    for(const [i,v] of [5429.5,1991.6].entries()){
      const h=3.21*v/5429.5,x=i?1.69:-1.69
      const tank=a.drum(x,-1.538,0,.97,h,i?green:sky,i,'人均可再生淡水量')
      a.animate(i,t=>{tank.scale.y=t;tank.position.y=-1.538+h*t/2})
      a.label(String(v),[x,-1.202+h],i,.366)
    }
    segment(a,-3.38,3.38,-1.538+3.21*.4,2,gold,'世界人均的四成')
    result(a,'1991.6 ÷ 5429.5 ≈ 36.7%')
  }],
  adjust('总量更大，人均一定更多吗',['乙区人数（万人）',3,8,6],['甲区','乙区','人均'],n=>({steps:['假设甲区二万人，有六百万立方米水，人均三百立方米。','乙区有一千二百万立方米水，人口'+n+'万人。','乙区人均约'+round2(1200/n)+'立方米。要同时看总量和人口。'],demo:a=>{
    for(const [i,m] of [2,n].entries()){
      const x=i?2.039:-2.039
      a.box(x,1.48,0,i?3.28:1.64,.514,.52,sky,i,'当地水资源总量')
      for(const j of range(m)){
        const dx=x+(j-(m-1)/2)*.451
        a.actor(dx,-1.073,green,i,'一万人',.354)
        a.move(a.drum(x,1.48,.41,.192,.697*(i?4/n:1),gold,2,'均分到每万人'),2,[dx,-.102,.12])
      }
    }
    result(a,'甲 300 m³/人    乙约 '+round2(1200/n)+' m³/人')
  }})),
  ['一立方米为什么等于一千升','一层 边长一分米的小正方体容积是一升，长宽各放十个。','叠高 每层一百升，再把十层叠成一个大正方体。','换算 大正方体边长一米，容积就是一千升。',a=>{
    const g=a.group(0,.245,0,0,'一立方米模型')
    for(const j of range(100))g.add(a.box((j%10-4.5)*.287,-1.31,(Math.floor(j/10)-4.5)*.287,.279,.28,.279,gold))
    for(const i of range(10).slice(1)){
      const layer=a.box(0,-1.31+i*.288,0,2.86,.278,2.86,i%2?sky:blue,0,'一百升')
      g.add(layer)
      a.animate(1,t=>{layer.visible=t>=(i-.5)/9})
    }
    g.rotation.x=.348
    a.animate(2,t=>{g.rotation.y=.42+t*pi/2})
    a.rod([2.316,-1.45,.13],[2.316,1.68,.13],.047,cream,2,'边长一米')
    result(a,'1 m³ = 10 × 100 L = 1000 L')
  }],
  adjust('连续记水表 · 今天用水多少',['用水量（十升）',1,20,12],['晨读','晚读','相减'],n=>({steps:['早晨水表显示四十五立方米。','晚上读到'+round2(45+n/100)+'立方米。','用晚上的读数减去早晨的，换算成升是'+10*n+'升。'],demo:a=>meter(a,n)})),
  adjust('问卷调查 · 哪些家庭一直开着水',['回答一直开的户数',1,12,5],['收回','分类','占比'],n=>({steps:['本次样本收到二十份有效答卷。','其中'+n+'户回答洗碗时一直开着水。','这类家庭占有效答卷的百分之'+5*n+'。样本不一定代表所有家庭。'],demo:a=>{
    for(const j of range(20)){
      const x=(j%10-4.5)*.725,y=j<10?1.58:.685
      const b=a.box(x,y,0,.524,.723,.12,j<n?sky:cream,0,'一份有效问卷')
      if(j<n)a.move(b,1,[(j-(n-1)/2)*.586,-.663,.17])
    }
    segment(a,-3.683,-3.683+.3683*n,-1.464,2,green,'一直开着水的比例')
    result(a,n+' ÷ 20 = '+5*n+'%')
  }})),
  ['水龙头实验 · 控制相同的接水时间','滴水 以一分钟为准，第一组接到零点一升。','细流 换一种开度，同样一分钟接到两升。','大流 第三组接到五升。量杯和计时方法一致，结果才好比较。',a=>{
    tap(a,-2.73,.02,0,'0.1 L');tap(a,0,.4,1,'2 L');tap(a,2.73,1,2,'5 L')
    result(a,'三次都计时 1 分钟')
  }],
  adjust('慢滴水为什么要延长测量时间',['十分钟接水（分升）',1,10,3],['计时','均分','推算'],n=>({steps:['滴水比较慢，接十分钟共收集到'+n*100+'毫升。','平均每分钟'+n*10+'毫升，放到十个小杯中看。','如果速度不变，一小时六个这样的十分钟，共计'+round2(.6*n)+'升。'],demo:a=>{
    tap(a,-2.664,n/10,0,n*100+' mL')
    for(const j of range(10)){
      const x=.079+j%5*.764,y=1.28-.975*Math.floor(j/5)
      a.move(a.drum(-2.661,-.61,.41,.226,.076*n,sky,1,'一分钟的量'),1,[x,y])
    }
    for(const j of range(6))a.drum(-.156+j*.725,-1.142,0,.284,.107*n,gold,2,'十分钟的量')
    result(a,'1 小时约 '+round2(.6*n)+' L')
  }})),
  adjust('洗碗关水几分钟，能省多少升',['关水分钟数',1,9,4],['流量','持续','暂停'],n=>({steps:['假设每分钟流出五升。','一直开十分钟，用掉五十升。','中间关水'+n+'分钟，就能省'+5*n+'升，实际用掉'+(50-5*n)+'升。'],demo:a=>{
    tap(a,-2.983,1,0,'5 L/min')
    for(const j of range(10)){
      const x=-1.461+j*.562
      const bucket=a.drum(x,-.272,.01,.245,1.132,j<n?gold:sky,1,'五升')
      if(j<n)a.move(bucket,2,[x,1.317,0],.19)
    }
    result(a,'节约 '+5*n+' L · 实用 '+(50-5*n)+' L')
  }})),
  ['把实测值换成每格五升的条形图','纵轴 三次实验时长一样，把纵轴每一大格定为五升。','定位 模拟记录为二升、八升和十五升，前两条都没有落在整格上。','读图 从零开始读，第三次比第二次多七升。',a=>{
    for(const j of range(4)){
      a.rod([-3.34,-1.435+j*1.116,0],[3.71,-1.435+j*1.116,0],.018,cream,0,'每格五升')
      a.label(String(j*5),[-3.73,-1.435+j*1.116],0,.281)
    }
    for(const [j,v] of [2,8,15].entries()){
      const h=v*1.116/5
      const bar=a.box((j-1)*2.263,-1.435,.06,.853,h,.328,sky,1,v+'升')
      a.animate(1,t=>{bar.scale.y=t;bar.position.y=-1.435+h*t/2})
    }
    a.move(a.ball(1.194,-1.435+8*1.116/5,.28,.166,gold,2,'七升之差'),2,[1.194,1.913,.28])
    result(a,'15 − 8 = 7 L')
  }],
  adjust('两周用水记录 · 用每天平均数比较',['每天少用（十升）',1,6,2],['上周','本周','日均'],n=>({steps:['七天合计七百升，蓝柱表示每天的用水量。','绿色表示新的一周，每天少用'+10*n+'升。','用总量除以七，日均从一百升变为'+(100-10*n)+'升。'],demo:a=>week(a,n,false)})),
  adjust('检验每周节水计划 · 目标两成',['每天节约（十升）',1,6,3],['基准','记录','评价'],n=>({steps:['上周用了七百升，目标节约百分之二十，也就是一百四十升。','本周每天节约'+10*n+'升，共节约'+70*n+'升。','实际节水率是百分之'+n*10+'，'+(n<2?'还差七十升。':n===2?'刚好达标。':'超出了计划。')],demo:a=>week(a,n,true)})),
]
