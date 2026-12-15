import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'
import { endPoint } from './setLabB.ts'

function scan(a:Stage,x:number,heights:number[]){
  const bar=a.rod([-3.6,-1.4,.15],[-3.6,2.07,.15],.023,gold,1,'固定一个横坐标')
  a.animate(1,t=>{bar.position.x=-3.6+(x+3.6)*t})
  if(!heights.length)a.ring(x,-1.49,.22,.175,red,2,'此处没有输入')
  for(const y of heights)a.ring(x,y,.23,.163,heights.length>1?red:green,2,'竖线经过的点',.032)
}

function squareRoots(single:boolean):Entry{
  return adjust(single?'指定非负平方根 · 哪一支留下来':'只说求平方根 · 同一个正数会去哪里',['非负输入',0,9,4],['输入','开方','判定'],n=>{
    const u=Math.sqrt(n)
    return {steps:['定义域是所有非负数，当前输入为'+n+'。',single?'限定取非负平方根，输出约为'+roundTrig(u)+'。':n?'正负两个平方根分别约为'+roundTrig(u)+'和'+roundTrig(-u)+'。':'零的平方根只有零一个。',single?'每个输入都给出唯一非负值，所以是函数。':'正输入会给出两个不同的值。即使零只有一个平方根，整体对应也不是函数。'],demo:a=>{
      const x=axis(a,-3,3,-.92)
      a.label(String(n),[0,2.13],0,.37)
      a.ball(0,1.65,.09,.111+n*.013,cream,0,'被开方数 '+n)
      for(const d of (n?[-1,1]:[1])){
        const c=single&&d<0?red:gold
        a.rod([0,1.65,0],[x(d*u),.22,0],.025,c,1,'平方验证')
        a.move(a.ball(0,1.65,.14,.104,c,1,'平方根 '+roundTrig(d*u)),1,[x(d*u),.22])
        if(!single||d===1)a.ring(x(d*u),-.92,.15,.179,single?green:gold,2,'输出 '+roundTrig(d*u))
        else a.rod([x(-u)-.14,.05,.2],[x(-u)+.14,.39,.2],.035,red,2,'不取负根')
      }
      result(a,single?'√'+n+' ≈ '+roundTrig(u):'y² = '+n+'    '+(n?'y = ±√'+n:'y = 0'))
    }}
  })
}

export const verticalProbeB:Entry[]=[
  adjust('第一幅图 · 散点之间没有连线还算函数吗',['扫描位置编号',0,32,12],['离散输入','竖线','结论'],n=>{
    // 第 97 页 A6 没有标刻度，仅按图上相对高度还原点列，不拟合连续曲线。
    const height=[133,156,177,196,206,215,218,219,219,219,224,227,236,248,265,282,304]
    return {steps:['图中有十七个点。中间几颗几乎一样高，但每个点的横坐标都不同。','扫描位置编号为'+n+'。'+(n%2?'两个点之间没有记录，这个位置不在所给输入集合中。':'竖线只经过从左数第'+(n/2+1)+'个点。'),'只把实际出现的横坐标作为定义域，每个输入有唯一输出。第一幅图可以表示函数。'],demo:a=>{
      const g=plot(a,[-4,14,-50,335])
      height.forEach((v,j)=>a.ball(g.X(j-3),g.Y(v),.12,.105,sky,0,'从左数第 '+(j+1)+' 个点'))
      scan(a,g.X(n/2-3),n%2?[]:[g.Y(height[n/2])])
      result(a,'竖线与点列相交 '+(n%2?0:1)+' 次')
    }}
  }),
  adjust('第二幅图 · 从原点向右分出两条射线',['横坐标',0,5,2],['分叉','交点','反例'],n=>({
    steps:['把两条射线简化为斜率一与负一，保留同向向右张开的关系。','横坐标选'+n+'。'+(n?'上方和下方分别得到'+n+'和'+(-n)+'。':'在原点，两条射线交在一起。'),'任取一个正横坐标，就会有两个不同的纵坐标。仅靠原点符合条件不能判整幅图是函数图象。'],
    demo:a=>{
      const g=plot(a,[-1,6,-6,6])
      for(const d of [-1,1])g.curve(x=>d*x,0,6,0,sky,'向右分叉')
      scan(a,g.X(n),n?[g.Y(n),g.Y(-n)]:[g.Y(0)])
      result(a,'x = '+n+'    交点数 = '+(n?2:1))
    }
  })),
  adjust('第三幅图 · 只留下圆的上半边',['示意圆上的横坐标',-3,3,1],['上半圆','截取','端点'],n=>{
    const y=Math.sqrt(9-n*n)
    return {steps:['示意图把半径取为三，横坐标在负三和三之间，两端都能取。','竖线移到'+n+'。只保留非负的高度，取到约'+roundTrig(y)+'。','从左端到右端，每个输入都只有一个交点。两端高度相同也符合要求。'],demo:a=>{
      const h=(v:number)=>-1+.91*v
      a.rod([-3.53,-1,0],[3.53,-1,0],.022,cream,0,'直径所在直线')
      a.rod([0,-1.23,0],[0,2,0],.022,cream,0,'纵轴')
      a.path(range(81).map(i=>[2.73*Math.cos(i*pi/80),h(3*Math.sin(i*pi/80)),0]),sky,0,.045,'上半圆')
      scan(a,n*.91,[h(y)])
      a.rod([0,-1,0],[n*.91,h(y),0],.03,green,2,'半径三')
      result(a,'y = √(9 − x²)    −3 ≤ x ≤ 3')
    }}
  }),
  adjust('第四幅图 · 同一条竖线上两个空圈算不算点',['示意横坐标',-3,3,0],['空心圈','原点','计数'],n=>({
    steps:['上方水平线向右，下面一条向左。靠纵轴的两端都是空心圈，表示两条线都不含那个端点。','在纵轴上只有原点是实心点。当前横坐标取'+n+'，应读'+(n===0?'原点。':n<0?'下方的线。':'上方的线。'),'每条竖线只有一个有效交点。第四幅图可以表示函数。'],
    demo:a=>{
      const g=plot(a,[-4,4,-1.5,1.5])
      for(const d of [-1,1]){
        g.curve(()=>d,Math.min(.14*d,4*d),Math.max(.14*d,4*d),0,sky,'开端半直线')
        g.mark(0,d,0,cream,true)
      }
      g.mark(0,0,1,gold)
      scan(a,g.X(n),[g.Y(Math.sign(n))])
      result(a,'空心端点不计    有效交点数 = 1')
    }
  })),
  adjust('在零处跳一级 · 函数究竟能取几个值',['横坐标',-3,3,0],['分界','选段','值域'],n=>({
    steps:['负数输入的输出恒为一，零和正数的输出恒为二，合在一起覆盖所有实数。','取'+n+'，适用'+(n<0?'左段，函数值一。':'右段，函数值二。'),'零归右段，不把两段用竖线连起来。值域只有一和二。'],
    demo:a=>{
      const g=plot(a,[-4,4,-.4,2.6])
      g.curve(()=>1,-4,-.12,0,sky);g.mark(0,1,0,cream,true)
      g.curve(()=>2,0,4,0,green);g.mark(0,2,0,green)
      scan(a,g.X(n),[g.Y(n<0?1:2)])
      result(a,'x < 0 → 1    x ≥ 0 → 2    S = {1, 2}')
    }
  })),
  adjust('正负号函数 · 零独占一个分支',['输入',-4,4,0],['负与正','单点','投影'],n=>({
    steps:['输入为负时取负一，输入为正时取一。两条线在零处都不包含端点。','输入为零就单独规定输出零。选'+n+'，得到'+Math.sign(n)+'。','把所有图上的点向纵轴投影，只留下负一、零、一三个数。定义域是实数集。'],
    demo:a=>{
      const g=plot(a,[-5,5,-1.5,1.5])
      for(const d of [-1,1]){
        const lo=d>0?.18:-5,hi=d>0?5:-.18
        g.curve(()=>d,lo,hi,0,d>0?green:sky);g.mark(0,d,0,cream,true)
      }
      g.mark(0,0,1,gold)
      a.move(a.ball(g.X(n),g.Y(Math.sign(n)),.18,.163,gold,1,'当前函数值'),2,g.point(0,Math.sign(n)))
      a.ring(g.X(n),g.Y(Math.sign(n)),.19,.19,gold,2,'输入 '+n)
      result(a,'sgn('+n+') = '+Math.sign(n)+'    S = {−1, 0, 1}')
    }
  })),
  adjust('对每个实数加一 · 负数也有唯一去处吗',['输入',-4,4,-3],['输入','平移','判定'],n=>({
    steps:['输入集合是全体实数，选一个数'+n+'。','沿数轴向右走一个单位，唯一落点是'+(n+1)+'。','每个实数加一仍然是实数，而且所得的值唯一，所以这是实数集上的函数。'],
    demo:a=>{
      const x=axis(a,-4,5,-.95)
      for(const i of range(9))a.ball(x(i-4),1.52,.07,.079,i-4===n?gold:sky,0,'候选输入')
      a.move(a.ball(x(n),1.52,.18,.146,gold,1,'加一'),1,[x(n+1),.37])
      a.rod([x(n+1),.37,0],[x(n+1),-.95,0],.038,green,2,'唯一输出 '+(n+1))
      result(a,'f('+n+') = '+(n+1))
    }
  })),
  squareRoots(true),
  adjust('倒数关系的定义域 · 全体实数能作输入集合吗',['实数示例',-4,4,0],['正负两支','断点','结论'],n=>({
    steps:['正数和负数都有唯一倒数。用两个分支分别表示。','选'+n+'，'+(n?'有倒数，约为'+roundTrig(1/n)+'。':'找不到倒数。'),'实数集含有零，对零缺少输出，所以这不是实数集上的函数。在非零实数集上才成立。'],
    demo:a=>{
      const g=plot(a,[-5,5,-3,3]),f=(x:number)=>1/x
      g.curve(f,-5,-.34);g.curve(f,.34,5,0,green)
      scan(a,g.X(n),n?[g.Y(1/n)]:[])
      result(a,'x ≠ 0    x · (1/x) = 1')
    }
  })),
  squareRoots(false),
  adjust('两段输出重叠 · 整体的最小值在哪里',['输入',-2,5,2],['左段','右段','合并'],n=>({
    steps:['小于二时，用一减输入。能得到所有大于负一的数。越靠近二，高度越靠近负一，却不能取到。','不小于二时输出等于输入。代入'+n+'，得到'+(n<2?1-n:n)+'。','右段的输出已包含在左段的值域内。定义域为全体实数，值域是负一以上的开区间，没有最小值。'],
    demo:a=>{
      const g=plot(a,[-3,6,-2,6]);g.curve(x=>1-x,-3,2);g.mark(2,-1,0,sky,true)
      g.curve(x=>x,2,6,1,green);g.mark(2,2,1,green)
      g.mark(n,n<2?1-n:n,1,gold)
      const r=g.X(5.4)
      a.rod([r,g.Y(-1),0],[r,g.Y(6),0],.048,gold,2,'值域投影')
      endPoint(a,r,g.Y(-1),false,2,cream)
      result(a,'D = ℝ    S = (−1, +∞)')
    }
  }))
]
