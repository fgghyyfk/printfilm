import type { Entry } from './books.ts'
import { adjust,result,segment,signed,type Stage } from './mathLab.ts'
import { plot } from './functions.ts'
import { endPoint,interval } from './setLabB.ts'
import { green,red,cream,gold,pi,range } from './stage.ts'

// 按图重建零点、符号与接触方式，不把示意高度当作题设数据。
export const crossings=[-5,-3,-1,2,4,6]
export function profile(x:number){
  if(x< -6||x>6)return undefined
  if(crossings.includes(x))return 0
  if(x< -3)return Math.sin((x+5)*pi/2)
  if(x< -1)return -1.12*Math.sin((x+3)*pi/2)*(1-x)/2
  if(x<2)return -1.78*Math.sin((x+1)*pi/3)**2*(x+1)/2
  if(x<4)return .91*Math.sin((x-2)*pi/2)*(4-x)
  return 2.35*Math.sin((x-4)*pi/2)**2
}
type Graph=ReturnType<typeof plot>
export function region(a:Stage,g:Graph,f:(x:number)=>number,l:number,r:number,s:number,c:number,note:string){
  const outline=new a.T.Shape()
  outline.moveTo(g.X(l),g.Y(0))
  for(const i of range(49)){
    const x=l+(r-l)*i/48
    outline.lineTo(g.X(x),g.Y(f(x)))
  }
  outline.lineTo(g.X(r),g.Y(0))
  outline.closePath()
  const mesh=a.solid(new a.T.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:false}),c,[0,0,-.34],s,note)
  a.animate(s,t=>{mesh.position.y=g.Y(0)*(1-t);mesh.scale.y=t})
}
function relief(a:Stage){
  const g=plot(a,[-6.6,6.6,-2.5,2.65])
  for(const [i,l] of [-6,...crossings.slice(0,-1)].entries()){
    const r=crossings[i],positive=profile((l+r)/2)!>0
    g.curve(x=>profile(x)!,l,r,0,cream,'自绘曲线')
    region(a,g,x=>profile(x)!,l,r,0,positive?0x268667:0x913f50,positive?'函数值为正':'函数值为负')
  }
  for(const x of [-6,...crossings])a.label(signed(x),[g.X(x),-1.34],0,.37)
  return g
}
const linear=(x:number)=>x-1
export const zeroProfileB:Entry[]=[
  adjust('一条斜线穿过横轴 · 哪个数是零点',['输入整数',-2,4,1],['画直线','移到横轴','区分'],x=>({
    steps:['把输入减一，输入可以取任意实数。','输入'+x+'，高度为'+linear(x)+'。沿直线移动，找到高度恰好等于零的位置。','图象与横轴的交点坐标为一、零。零点是横坐标一，也是方程的根。'],
    demo:a=>{
      const g=plot(a,[-3,5,-4,4])
      g.curve(linear,-3,5);g.mark(x,linear(x),0,green)
      g.trace(linear,x,1)
      a.ring(g.X(1),g.Y(0),.19,.194,gold,2,'交点 (1, 0)')
      a.move(a.ball(g.X(1),g.Y(0),.2,.112,gold,2,'横坐标一'),2,[g.X(1),-1.4,.2])
      result(a,'(1, 0)   →   x = 1')
    }
  })),
  adjust('三个集合拼回定义域 · 每个输入只归一组',['输入整数',-2,4,2],['划分','归类','合并'],x=>({
    steps:['输出等于输入减一。以一为界，左边对应负值，一对应零，右边对应正值。','输入'+x+'属于'+(x<1?'负值':x===1?'零值':'正值')+'组。同一实数的函数值不能同时有两种符号。','三组两两没有公共元素，合在一起又正好覆盖定义域，这里是全体实数。'],
    demo:a=>{
      const g=plot(a,[-3,5,-4,4])
      g.curve(linear,-3,5)
      for(const [l,r,c] of [[-3,1,red],[1,5,green]])region(a,g,linear,l,r,1,c,'按符号分类')
      g.mark(x,linear(x),1,gold)
      segment(a,g.X(-3),g.X(1)-.15,-1.32,2,red,'负值')
      segment(a,g.X(1)+.15,g.X(5),-1.32,2,green,'正值')
      endPoint(a,g.X(1),-1.32,true,2,gold)
      a.move(a.ring(g.X(x),g.Y(linear(x)),.23,.155,cream,2,'所选输入'),2,[g.X(x),-1.32,.23])
      result(a,'(−∞, 1) ∪ {1} ∪ (1, +∞) = ℝ')
    }
  })),
  adjust('沿曲线找零点 · 不穿过去也算吗',['从左数第几个零点',1,6,5],['扫描','停靠','计数'],n=>{
    const x=crossings[n-1]
    return {steps:['曲线的输入从负六到六，两个端点都在图上。每次碰到横轴，就记下横坐标。','第'+n+'个零点是'+x+'。'+(x===6?'这是右端点，仍然算零点。':x===-1||x===4?'曲线接触横轴就折回，没有换号。':'曲线穿过横轴，两边换号。'),'从左往右，一共有负五、负三、负一、二、四、六这六个零点。'],demo:a=>{
      const g=relief(a)
      g.trace(t=>profile(t)!,-6,x)
      for(const u of crossings)g.mark(u,0,2,gold)
      a.ring(g.X(x),g.Y(0),.23,.19,cream,2,'第 '+n+' 个零点')
      result(a,'x ∈ {−5, −3, −1, 2, 4, 6}')
    }}
  }),
  adjust('接触还是穿越 · 在零点两侧各取一点',['观察的整数',-5,5,-1],['定位','左右各半格','比较'],x=>{
    const l=profile(x-.5)!,r=profile(x+.5)!
    return {steps:['观察横坐标'+x+'。'+(profile(x)===0?'它是一个零点。':'它不在零点集合中。'),'左边半格处函数值为'+(l>0?'正':'负')+'，右边半格处为'+(r>0?'正。':'负。'),'图中负一两侧都是负值，四两侧都是正值。可见函数值等于零，不一定意味着两侧换号。'],demo:a=>{
      const g=relief(a)
      g.mark(x,profile(x)!,0,gold)
      for(const d of [-.5,.5]){
        const v=profile(x+d)!
        a.move(a.ball(g.X(x),g.Y(0),.17,.092,v>0?green:red,1,'侧边取样'),1,g.point(x+d,v))
      }
      for(const u of [-1,4])a.ring(g.X(u),g.Y(0),.24,.174,gold,2,'接触点')
      result(a,'x = −1   负  0  负      x = 4   正  0  正')
    }}
  }),
  adjust('取严格正值 · 为什么要在四处断开',['试代的整数',-6,6,4],['上方','投影','排零'],x=>({
    steps:['只选横轴上方的三段绿色区域。','把它们投到横轴，得到负五到负三、二到四、四到六。输入'+x+'时，'+(profile(x)!>0?'函数值为正。':'函数值不为正。'),'所有零点都不取。四虽然两边都是正值，自己等于零，仍要留空。'],
    demo:a=>{
      const g=relief(a)
      g.trace(t=>profile(t)!,-6,x)
      for(const [l,r] of [[-5,-3],[2,4],[4,6]])interval(a,g.X(l),g.X(r),-.94,false,false,2,green)
      g.mark(x,profile(x)!,2,gold)
      result(a,'(−5, −3) ∪ (2, 4) ∪ (4, 6)')
    }
  })),
  adjust('取非正值 · 两个孤立点别丢掉',['试代的整数',-6,6,6],['负值','补零','并集'],x=>({
    steps:['先取横轴下方的部分。负六是定义域左端点，函数值小于零，要保留。','补进所有零点，负一处的缺口连起来。四和六各自成为一个孤立点。','输入'+x+(profile(x)!<=0?'符合条件。':'不符合条件。')+'答案是两个闭区间，再加上四和六。'],
    demo:a=>{
      const g=relief(a)
      for(const u of crossings)g.mark(u,0,1,gold)
      for(const [l,r] of [[-6,-5],[-3,2]])interval(a,g.X(l),g.X(r),-.94,true,true,2,red)
      for(const u of [4,6])a.move(a.ball(g.X(u),g.Y(0),.12,.104,gold,2,'孤立点'),2,[g.X(u),-.94,.12])
      a.ring(g.X(x),g.Y(profile(x)!),.15,.182,cream,2,'试代位置')
      result(a,'[−6, −5] ∪ [−3, 2] ∪ {4, 6}')
    }
  }))
]
