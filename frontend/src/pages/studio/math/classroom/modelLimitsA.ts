import type { Entry } from './books.ts'
import { adjust,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


const data=[.49,.8,1.2,1.82]
const amount=(t:number)=>.49*(1.82/.49)**(t/3)
const mass=[6.13,7.9,9.99,12.15,15.02,17.5,20.92,26.86,31.11,38.85,47.25,55.05]
const fit=(x:number)=>6.13*(55.05/6.13)**((x-60)/110)

export const modelLimitsA:Entry[]=[
  adjust('由首月高度读底数 · 每次增加相同面积吗',['月份',1,5,5],['读图','增加量','检验'],n=>({
    steps:['起始面积一平方米，一个月后为二平方米。代入指数模型，底数为二，月增长率等于一。','第'+n+'个月末，模型给出的面积为'+2**n+'平方米，本月增加'+2**(n-1)+'平方米。','每月都增加一倍，增加的面积却在变化。第五个月末达到三十二，超过三十。'],
    demo:a=>{
      const g=plot(a,[0,5,0,33])
      g.mark(0,1,0);g.mark(1,2,0)
      for(const i of range(n)){
        const y=2**i
        a.rod(g.point(i,y),g.point(i+1,y),.033,sky,1,'沿时间走一个月')
        a.rod(g.point(i+1,y),g.point(i+1,2*y),.053,green,1,'增加 '+y+' 平方米')
      }
      g.curve(x=>2**x,0,5,2,cream,'面积模型')
      g.curve(()=>30,0,5,2,red,'三十平方米');g.trace(x=>2**x,0,n,2)
      result(a,'2^'+n+' = '+2**n+'    本月增加 '+2**(n-1)+' m²')
    }
  })),
  ['面积到二、三和六 · 哪些时间可以相加','起点 从一开始翻倍，达到二需要一个月，达到三约需一点五八五个月。','相接 从二出发再增长到原来的三倍，终点刚好是六。两个阶段的时间沿横轴首尾相接。','对数 以二为底，二和三的对数相加等于六的对数。总时间约为二点五八五个月。',a=>{
    const g=plot(a,[0,3,0,8]),f=(x:number)=>2**x
    g.curve(f,0,3,0,sky,'每月翻倍')
    g.mark(1,2,0);g.mark(Math.log2(3),3,0)
    g.trace(f,1,Math.log2(6));g.mark(Math.log2(6),6,1,green)
    segment(a,g.X(0),g.X(1),-1.48,2,gold,'翻倍')
    segment(a,g.X(1),g.X(Math.log2(6)),-1.48,2,green,'再乘三')
    result(a,'log₂ 2 + log₂ 3 = log₂ 6')
  }],
  adjust('衰减曲线夹在两条线之间 · 两个临界点是否取到',['时间的十分数',0,90,35],['归一','求界','判断'],n=>{
    const x=n/10,f=(t:number)=>.8**t,v=f(x),l=Math.log(.6)/Math.log(.8),r=Math.log(.2)/Math.log(.8)
    return {steps:['只考虑无量纲函数，初始值为一，每单位时间保留八成。寻找函数值严格大于零点二且不超过零点六的区间。','曲线递减，高界对应较早时刻约二点二八九，低界对应较晚时刻约七点二一三。时间区间左闭右开。','时间为'+x+'时函数值约为'+v.toFixed(5)+'，'+(v>.2&&v<=.6?'落入':'没有落入')+'指定范围。端点按精确值判断。'],demo:a=>{
      const g=plot(a,[0,9,0,1])
      g.curve(f,0,9,0,sky,'保留八成')
      for(const y of [.2,.6])g.curve(()=>y,0,9,1,cream,'水平界 '+y)
      g.mark(l,.6,1,green);g.mark(r,.2,1,red,true)
      g.curve(f,l,r,2,green,'目标段');g.trace(f,0,x,2,gold)
      result(a,'0.2 < 0.8^t ≤ 0.6    左闭右开')
    }}
  }),
  adjust('数据量单位升级 · 从太字节到泽字节',['跨越级数',1,3,3],['口径','分组','累计'],n=>({
    steps:['按本题每升一级等于原来的一千零二十四倍。从太字节起，依次是拍字节、艾字节和泽字节。','一千零二十四是二的十次幂。每升一级，用一排十颗球代表十次翻倍。','跨过'+n+'级，总共翻倍'+10*n+'次，对应'+1024**n+'个起始单位。'],
    demo:a=>{
      for(const i of range(3)){
        const y=1.75-i*1.25
        a.label(['PB','EB','ZB'][i],[-3.72,y],0,.39)
        for(const j of range(10))a.move(a.ball(-2.86+.73*j,y,.1,.21,i<n?sky:cream,0,'因子 2'),1,[-2.86+.73*j,y-(i<n?.31:0)])
        if(i<n)segment(a,-3.16,3.99,y-.76,2,green,'再乘 1024')
      }
      result(a,'1 '+['TB','PB','EB','ZB'][n]+' = 2^'+10*n+' TB')
    }
  })),
  adjust('年度数据量 · 相邻差与相邻比哪个更稳定',['观察年',2009,2011,2010],['取样','比较','选择'],year=>{
    const i=year-2008,d=data[i]-data[i-1],r=data[i]/data[i-1]
    return {steps:['教材给出四年数据，单位为泽字节。选取'+(year-1)+'年和'+year+'年，相应数值为'+data[i-1]+'与'+data[i]+'。','两年相差'+d.toFixed(2)+'，后一年约为前一年的'+r.toFixed(3)+'倍。','相邻差从零点三一扩大到零点六二，比值在一点五附近波动。可以尝试指数模型，用中间两年检查。'],demo:a=>{
      const g=plot(a,[0,3,0,2])
      data.forEach((v,k)=>g.mark(k,v,0,sky))
      a.rod(g.point(i,data[i-1]),g.point(i,data[i]),.062,gold,1,'增量 '+d.toFixed(2))
      a.rod(g.point(i-1,data[i-1]),g.point(i,data[i-1]),.027,cream,1,'一年')
      g.curve(amount,0,3,2,green,'按首末记录确定')
      result(a,'Δ = '+d.toFixed(2)+'    比值 ≈ '+r.toFixed(3))
    }}
  }),
  adjust('四年记录外推十年 · 怎样同公布值比较',['预测年份',2008,2018,2018],['定参','外推','口径'],year=>{
    const i=year-2008
    return {steps:['用二〇〇八年和二〇一一年两端记录。初始值零点四九，年倍率取一点八二与零点四九之比的立方根。','按这个模型，'+year+'年约为'+amount(i).toFixed(2)+'泽字节。','二〇一八年模型约三十八点八八。国际数据公司报告估计约三十三，统计创建及复制的数据。口径与增长假设都要复核。'],demo:a=>{
      const g=plot(a,[0,10,0,40])
      g.curve(amount,0,3,0,sky,'头四年');g.mark(0,.49,0);g.mark(3,1.82,0)
      g.curve(amount,3,10,1,cream,'外推部分');g.trace(amount,0,i)
      g.mark(10,33,2,green)
      a.rod(g.point(10,33),g.point(10,amount(10)),.057,red,2,'约差 5.88 ZB')
      result(a,year+'    模型 '+amount(i).toFixed(2)+' ZB')
    }}
  }),
  adjust('十二组均值 · 用两端拟合后怎样核对中间点',['行序号',1,12,8],['散点','拟合','残差'],n=>{
    const h=50+10*n,v=mass[n-1],p=fit(h)
    return {steps:['教材表中每隔十厘米有一组均值。第'+n+'行横坐标为'+h+'，纵坐标为'+v+'。','选一种近似方法。首尾横跨十一个间隔，取末项与首项之比的十一次方根作每段倍率。','估计值约为'+p.toFixed(2)+'，记录减去估计约为'+Number((v-p).toFixed(2))+'。中间各点不完全贴合，要记录模型偏差。'],demo:a=>{
      const g=plot(a,[0,180,0,66])
      mass.forEach((w,i)=>g.mark(60+i*10,w,0,sky))
      g.curve(fit,60,170,1,gold,'两端拟合')
      g.trace(fit,60,h)
      a.ring(g.X(h),g.Y(v),.14,.22,cream,2,'表中均值 '+v)
      if(Math.abs(p-v)>.001)a.rod(g.point(h,v),g.point(h,p),.059,green,2,'偏差')
      result(a,h+' cm    表中 '+v+'    拟合 '+p.toFixed(2))
    }}
  }),
  ['延伸到样本外 · 比例带能说明什么','边界 教材最后一个横坐标是一百七十。要求估计一百七十五时的值，已经超出样本范围。','估计 用两端确定的指数模型外推，估计值约六十点八三。按题设乘零点八和一点二，得到示意带。','解释 七十八高于这个模型的上界约七十三。模型选择会影响结果，这个比较不用于判断个人健康。',a=>{
    const g=plot(a,[0,180,0,83])
    g.curve(fit,60,170,0,sky,'样本范围');g.mark(170,55.05,0)
    g.curve(fit,170,175,1,gold,'外推')
    for(const b of [.8,1.2])g.curve(x=>b*fit(x),60,175,1,cream,'题设比例 '+b)
    g.mark(175,78,2,red)
    a.rod(g.point(175,.8*fit(175)),g.point(175,1.2*fit(175)),.064,green,2,'示意区间')
    result(a,'0.8ŷ ≈ 48.66    1.2ŷ ≈ 72.99')
  }],
]
