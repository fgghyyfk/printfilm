import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'

import { circle,arm,arc,point,cx,cy,r,rad } from './trigonometry.ts'

export const normal=(angle:number)=>((angle%360)+360)%360
export function region(angle:number){
  const u=normal(angle)
  return u%90===0?['横轴正半轴','纵轴正半轴','横轴负半轴','纵轴负半轴'][u/90]:['第一象限','第二象限','第三象限','第四象限'][Math.floor(u/90)]
}

// 多圈轨迹沿深度分层，圆上的运动点仍严格保持半径不变。
export function turns(a:Stage,degree:number,s=1,c=gold){
  const t=rad(degree)
  arm(a,0,t,s,c)
  if(!degree)return
  const count=Math.max(16,Math.ceil(Math.abs(degree)/6))
  a.path(range(count+1).map(i=>{
    const u=i/count
    return [cx+(.52+.64*u)*Math.cos(t*u),cy+(.52+.64*u)*Math.sin(t*u),.18+.45*u]
  }),c,s,.031,'带方向的旋转示意')
}
export function end(a:Stage,degree:number,s=2,c=green){
  const [x,y]=point(rad(degree))
  a.ring(x,y,.26,.205,c,s,region(degree))
  a.label(region(degree),[2.43,-.98],s,.45)
}
export const directedA:Entry[]=[
  adjust('从圆心发出的射线 · 动点走完一圈还会继续吗',['经过的四分之一圈',0,10,7],['起点','旋转','记录'],k=>({
    steps:['从圆的最右端出发，圆心固定。始边是指向起点的射线。','逆时针走过'+k+'个四分之一圈，转过'+90*k+'度。金球保持在圆周上，内侧轨迹帮助计圈。','终边指向'+region(90*k)+'。同一位置可能对应多个角，要描述过程还要保留转过的圈数。'],
    demo:a=>{
      circle(a);arm(a,0,0,0,sky);turns(a,90*k);end(a,90*k)
      for(const i of range(k))a.box(1.36+i%4*.65,1.76-.68*Math.floor(i/4),0,.49,.45,.29,i<4?sky:i<8?gold:green,2,'第 '+(i+1)+' 段')
      result(a,k+' × 90° = '+90*k+'°')
    }
  })),
  ['五百四十度与反向七百二十度 · 圈数还是方向','约定 把逆时针定为正。两只转盘都从右边的记号开始，先想一想一圈半在哪里结束。','正转 左盘转正五百四十度，等于逆时针一圈半，最后指向左边。','反转 右盘转负七百二十度，顺时针转两圈，最后又指向右边。回到起点不等于没有转动。',a=>{
    for(const d of [-1,1]){
      const x=2.08*d,s=d<0?1:2,t=d<0?3*pi:-4*pi
      a.ring(x,.46,0,1.51,cream,0,'一圈三百六十度')
      const p=a.group(x,.46,.07,0,'方向标记')
      p.add(a.rod([0,0,0],[1.5,0,0],.064,d<0?sky:gold),a.ball(1.5,0,0,.18,green))
      a.animate(s,u=>p.rotation.z=t*u)
      a.ring(x+d*1.5,.46,.32,.26,green,s,'旋转终点')
      a.label(d<0?'+540°':'−720°',[x,-1.47],s,.5)
    }
    result(a,'+1.5 圈     −2 圈')
  }],
  ['钟面上的时间方向 · 为什么分针转角为负','起点 分针从十二开始。钟面上方是初始位置，观察它实际转动的方向。','转动 十五分钟过去，分针顺时针走了四分之一圈，转角为负九十度。','对照 一小时以后分针转过负三百六十度，终边与始边重合。',a=>{
    a.ring(0,.36,0,1.79,sky,0,'表盘')
    for(const j of range(12)){
      const t=pi*j/6
      a.ball(1.64*Math.sin(t),.36+1.64*Math.cos(t),0,.076,cream,0,String(j||12)+' 点')
    }
    const p=a.group(0,.36,.12,0,'分针')
    p.add(a.rod([0,0,0],[0,1.49,0],.063,gold),a.ball(0,1.49,0,.13,red))
    a.animate(1,t=>p.rotation.z=-pi*t/2)
    a.animate(2,t=>{if(t>0)p.rotation.z=-pi*(1+3*t)/2})
    a.ring(1.64,.36,.1,.21,gold,1,'十五分钟')
    a.ring(0,2,.16,.21,green,2,'一小时')
    result(a,'15 min → −90°    60 min → −360°')
  }],
  ['七百五十度的终边 · 两整圈还多多少','分解 每一圈是三百六十度。把七百五十度拆为七百二十度和三十度。','追踪 先沿正方向旋转两整圈。拖动黑板观察深度方向的轨迹。','余角 接着逆时针转三十度，终边在第一象限，和三十度角的终边重合。',a=>{
    circle(a)
    for(const i of [0,1])a.ring(1.81+i*1.42,1.29,0,.58,sky,0,'完整一圈')
    turns(a,720);arm(a,4*pi,rad(750),2,green)
    arc(a,0,pi/6,1.35,2,green);end(a,30)
    result(a,'750° = 2 × 360° + 30°')
  }],
  ['二百一十度和负一百五十度 · 相等还是同终边','基准 从横轴正半轴开始，观察同一条始边，先用逆时针走二百一十度。','反向 再让金色射线从初始位置顺时针走一百五十度。两条射线最终指向相同位置。','区别 两个角相差三百六十度，终边一致。转向和转过的量不同，两个角不相等。',a=>{
    circle(a);turns(a,210,0,sky);turns(a,-150);end(a,210)
    a.label('210°',[2.4,1.53],0,.56);a.label('−150°',[2.4,.53],1,.56)
    result(a,'210° − (−150°) = 360°')
  }],
  adjust('旋转相加 · 第二个角从哪里起步',['第二次转角',-90,120,-60],['先转','接续','合计'],n=>({
    steps:['先从横轴正方向逆时针转三十度。把这条蓝色终边当作下一次的始边。','再转'+n+'度。'+(n===0?'这一步不动。':n<0?'这次是顺时针。':'仍然逆时针转。'),'把两个带符号的转角相加得到'+(30+n)+'度，终边位于'+region(n+30)+'。'],
    demo:a=>{
      circle(a);arm(a,0,pi/6,0,sky);arc(a,0,pi/6,.72,0,sky)
      arm(a,pi/6,rad(30+n),1,gold)
      if(n)arc(a,pi/6,rad(30+n),1.16,1,gold)
      end(a,n+30);a.label('30°',[2.3,1.45],0,.52);a.label(n+'°',[2.3,.43],1,.52)
      result(a,'30° + ('+n+'°) = '+(30+n)+'°')
    }
  })),
  ['相反角与减法 · 减一个负角怎么办','相反 负一百二十度与正一百二十度旋转方向相反，转过的量相同。','改写 三十度减去负一百二十度，相当于从三十度的终边继续逆时针旋转一百二十度。','合并 最终转角一百五十度，终边在第二象限。减去一个角就是加上它的相反角。',a=>{
    circle(a);arm(a,0,-2*pi/3,0,red);arc(a,0,-2*pi/3,.59,0,red)
    arm(a,0,pi/6,1,sky);arc(a,0,pi/6,.91,1,sky)
    arm(a,pi/6,5*pi/6,2,green);arc(a,pi/6,5*pi/6,1.21,2,green)
    end(a,150);result(a,'30° − (−120°) = 150°')
  }],
  adjust('负三十二度的一族终边 · 加多少整周都行吗',['整周系数',-3,3,-1],['基角','转圈','集合'],n=>({
    steps:['从横轴正向顺时针旋转三十二度，标出第四象限的终边。','加上'+n+'倍的三百六十度，得到'+(-32+360*n)+'度。向前向后都可以，系数必须是整数。','每一圈都回到同一射线。系数取零时，也包括原角自己。'],
    demo:a=>{
      circle(a);arm(a,0,rad(-32),0,sky);turns(a,-32+360*n);end(a,-32)
      for(const j of range(7)){
        const x=1.36+j*.44
        a.ball(x,1.28,0,.116,j===n+3?gold:cream,1,'整数 '+(j-3))
        if(j===n+3)a.ring(x,1.28,.2,.2,green,2,'当前整数')
      }
      a.label((-32+360*n)+'°',[2.52,.4],1,.48)
      result(a,'−32° + 360°k    k ∈ ℤ')
    }
  })),
  adjust('负角度分 · 负九百五十度又几分怎样化简',['分数部分',0,59,12],['加周','借位','定位'],m=>{
    const t=-950-m/60,u=m?129:130,v=m?60-m:0
    return {steps:['负号作用在九百五十度和'+m+'分的整体。加三整周，相当于用一千零八十度减去这个角的绝对值。',m?'从一百三十度借出一度作六十分，减去'+m+'分。':'分数部分为零，无须借位。','化简得到'+u+'度'+v+'分，在第二象限。每度六十分，不能按十进制直接相减。'],demo:a=>{
      circle(a);turns(a,t);end(a,u+v/60)
      for(const i of range(60))a.box(1.28+(i%10)*.286,1.87-Math.floor(i/10)*.285,0,.24,.22,.21,i<m?red:green,1,'第 '+(i+1)+' 分')
      a.label(u+'°'+v+'′',[2.54,-.19],2,.49)
      result(a,'−950°'+m+'′ + 1080° = '+u+'°'+v+'′')
    }}
  }),
  adjust('纵轴上的两族角 · 合成一个整数表达式',['半周数',-4,4,1],['两端','交替','统一'],n=>({
    steps:['纵轴正方向的代表角为九十度，负方向为二百七十度。它们相差半周。','从九十度出发加'+n+'个半周，得到'+(90+180*n)+'度，终边落在'+region(90+180*n)+'。','偶数个半周回到上端，奇数个半周指向下端。合起来就是九十度加任意整数倍的一百八十度。'],
    demo:a=>{
      circle(a)
      a.rod([cx,cy-r,0],[cx,cy+r,0],.055,sky,0,'纵轴')
      turns(a,90+180*n);end(a,90+180*n)
      for(const j of range(9))a.ball(1.22+j*.35,j%2?.42:1.52,0,.13,j===n+4?green:cream,2,'半周数 '+(j-4))
      result(a,'90° + 180°n    n ∈ ℤ')
    }
  })),
  adjust('直线上的终边 · 限定区间里哪六个角',['候选次序',1,6,3],['直线','筛选','枚举'],n=>{
    const v=45+180*(n-3)
    return {steps:['横纵坐标相等的直线上有两个方向。四十五度和二百二十五度各代表一个方向。','角度等于四十五度加一百八十度的整数倍。限制在负三百六十度到七百二十度之间，整数只能从负二取到三。','从小到大第'+n+'个是'+v+'度。相邻的两个角终边相反，都在同一直线上。'],demo:a=>{
      circle(a);a.rod(point(pi/4,1.99),point(5*pi/4,1.99),.043,sky,0,'直线 y = x')
      turns(a,v);end(a,v)
      for(const i of range(6)){
        const x=1.84+(i%2)*1.52,y=1.81-Math.floor(i/2)*.86
        a.label((45+180*(i-2))+'°',[x,y],1,.4)
        if(i===n-1)segment(a,x-.55,x+.55,y-.31,2,green,'本次选择')
      }
      result(a,'−360° ≤ 45° + 180°k < 720°')
    }}
  }),
]
