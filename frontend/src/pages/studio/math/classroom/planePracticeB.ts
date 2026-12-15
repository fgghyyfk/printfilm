import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { plot } from './functions.ts'
import { roundTrig } from './unitPointA.ts'

// 以已知公共点为局部原点。前两张平面的法向量做叉积，得到交线方向。
export function threePlaneModel(second:boolean){
  return second?{base:[3,-3,2],rows:[[3,1,-2],[0,2,3],[2,-1,1]],rhs:[2,0,11]}:
    {base:[2,1,3],rows:[[1,1,0],[0,1,1],[1,0,1]],rhs:[3,4,5]}
}
function slice(a:Stage,second:boolean,n:number){
  const {T}=a
  const {rows,rhs}=threePlaneModel(second)
  const frame=a.group(0,.22,0,0,'公共点附近的局部视图')
  frame.rotation.set(second?.38:-.23,second?-.38:.32,.14)
  const norms=rows.map(r=>new T.Vector3(...r).normalize())
  const dir=new T.Vector3().crossVectors(norms[0],norms[1]).normalize()
  for(const [j,normal] of norms.entries()){
    const c=[sky,green,gold][j]
    const u=j<2?dir:new T.Vector3().crossVectors(normal,dir).normalize()
    const v=new T.Vector3().crossVectors(normal,u)
    const g=a.group(0,0,0,j,'第'+(j+1)+'个平面')
    frame.add(g)
    const panel=a.box(0,0,0,4.1,2.33,.018,c,0,rows[j].join('，')+' 对应 '+rhs[j])
    if(panel instanceof T.Mesh){panel.material.transparent=true;panel.material.opacity=.27;panel.material.depthWrite=false}
    g.add(panel)
    for(const d of [-1,1]){
      g.add(a.rod([-2.05,d*1.165,0],[2.05,d*1.165,0],.017,c,0,'面边缘'))
      g.add(a.rod([d*2.05,-1.165,0],[d*2.05,1.165,0],.017,c,0,'面边缘'))
    }
    g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,normal))
    a.animate(j,t=>g.scale.set(1,Math.max(t,.001),1))
  }
  const p=(x:number)=>dir.clone().multiplyScalar(x).toArray()
  const line=a.rod(p(-2.41),p(2.41),.04,cream,1,'前两式的公共解')
  const dot=a.ball(0,0,0,.164,n?red:green,1,'检验点')
  frame.add(line,dot,a.ball(0,0,0,.102,gold,2,'三个方程的唯一公共点'))
  a.animate(1,t=>dot.position.fromArray(p(-2+(2+.96*n)*t)))
  a.animate(2,t=>{frame.rotation.y=(second?-.38:.32)+.34*t})
}
const types=['毛诗','春秋','周易']
function volumes(a:Stage,count:number,i:number,s:number,kind=i){
  const x=(i-1)*2.72
  for(const j of range(count)){
    const y=-1.34+j*.05
    const b=a.box(x,y,0,1.74,.042,.83,[sky,gold,green][kind],s,types[kind]+' 第'+(j+1)+'册')
    b.rotation.x=.085
    a.animate(s,t=>{b.position.x=x+(1-t)*.62;b.visible=t*count>=j+.5})
  }
  a.label(types[kind]+' '+count+' 册',[x,-.2+count*.05-.69],s,.32)
}

export const planePracticeB:Entry[]=[
  adjust('第一式加几次 · 让纵坐标消失',['第一式乘数',1,4,2],['选倍数','相加','回代'],n=>({
    steps:['第一式是两倍横坐标加纵坐标等于零。第二式里纵坐标的系数是负二。','将第一式乘'+n+'加到第二式上，横坐标系数为'+(2*n+3)+'，纵坐标系数为'+(n-2)+'。'+(n===2?'正好抵消。':'改选二才能抵消。'),'两倍第一式加第二式，七倍横坐标等于十四。横坐标二，纵坐标负四。'],
    demo:a=>{
      for(const j of range(n)){
        a.box(-2.95+j*.63,1.17,0,.56,.9,.24,sky,0,'两份横坐标')
        a.move(a.ball(1.11+j*.63,1.16,.14,.195,green,0,'正一份纵坐标'),1,[1.11+j*.63,.37])
      }
      a.box(-2.76,-.38,0,.85,.9,.24,gold,0,'三份横坐标')
      for(const j of range(2))a.ball(1.11+j*.63,-.24,.14,.195,red,0,'负一份纵坐标')
      for(const j of range(Math.min(n,2)))a.rod([1.11+j*.63,.37,0],[1.11+j*.63,-.24,0],.036,cream,1,'相反数')
      segment(a,-3.23,-3.23+.49*(2*n+3),-1.36,2,sky,'横坐标系数 '+(2*n+3))
      result(a,'('+n+' × 2 + 3)x + ('+(n-2)+')y = 14')
    }
  })),
  adjust('括号与二分之一 · 消元后为什么是负十七',['纵坐标的两倍',-20,-12,-17],['整理','消横坐标','回代'],n=>{
    const y=n/2,x=3*y-.5
    return {steps:['第一式展开得两倍横坐标减六倍纵坐标等于负一。第二式同乘二得三倍横坐标减十倍纵坐标等于七。','第一式的三倍减去第二式的两倍，得到两倍纵坐标等于负十七。取纵坐标'+y+'，由第一式得横坐标'+x+'。','代入整理后的第二式，左边为'+(3*x-10*y)+'。等于七时两式都成立，唯一解是负二十六和负八点五。'],demo:a=>{
      const pos=axis(a,-21,-11,-.82)
      const u=pos(n)
      for(const [j,r] of [-18,-20].entries()){
        a.ball(pos(r),1.64,0,.166,j?sky:gold,0,'纵坐标系数 '+r)
        a.move(a.ball(pos(r),1.64,.19,.135,cream,1,'两系数相差二'),1,[pos(-19),.82])
      }
      a.rod([pos(-17),.56,0],[pos(-17),-.82,0],.028,green,1,'应为负十七')
      a.ring(u,-.82,.13,.204,n===-17?green:red,2,'当前两倍纵坐标 '+n)
      result(a,'x = '+x+'    y = '+y+'    3x − 10y = '+(3*x-10*y))
    }}
  }),
  adjust('点集的交 · 坐标和为六且横坐标是纵坐标两倍',['试代横坐标',0,6,4],['点集甲','点集乙','交集'],n=>({
    steps:['第一组点的横纵坐标和为六，横坐标取'+n+'，纵坐标就等于'+(6-n)+'。','第二组点的纵坐标是横坐标的一半，得到'+n/2+'。','两者相等时才是交点。三倍纵坐标为六，所以横纵坐标分别是四和二。交集中只有这一个有序对。'],
    demo:a=>{
      const g=plot(a,[-1,7,-1,7])
      g.curve(x=>6-x,-1,7);g.mark(n,6-n,0,gold)
      g.curve(x=>x/2,-1,7,1,green);g.trace(x=>x/2,0,n)
      a.ring(g.X(4),g.Y(2),.22,.219,cream,2,'两式同时满足')
      result(a,'A ∩ B = {(4, 2)}')
    }
  })),
  adjust('两两相加是三、四、五 · 每个数出现几次',['试代三个数的和',4,8,6],['三组和','总和','反推'],n=>({
    steps:['三个数两两相加分别是三、四、五。三式相加，每个数都算了两遍。','总计十二，所以三个数之和为六。先试总和'+n+'，减去四、五、三，分别得到'+(n-4)+'、'+(n-5)+'、'+(n-3)+'。','三数重新相加等于'+(3*n-12)+'。只有总和六自洽，对应的解是二、一、三。'],
    demo:a=>{
      for(const [i,[v,w]] of [[2,1],[1,3],[3,2]].entries()){
        const y=1.72-.72*i
        segment(a,-3.1,-3.1+.99*v,y,0,[sky,gold,green][i],'第一段 '+v)
        segment(a,-3.1+.99*v,-3.1+.99*(v+w),y,0,[gold,green,sky][i],'第二段 '+w)
        a.label(String(v+w),[-2.74+.99*(v+w),y],0,.34)
      }
      segment(a,-3.1,-3.1+.81*n,-.54,1,cream,'所试总和 '+n)
      a.ring(-3.1+.81*6,-.54,.14,.165,gold,2,'正确总和六')
      segment(a,-3.1,-3.1+.81*6,-1.15,2,green,'十二的一半')
      result(a,'2(x + y + z) = 12    ⇒    (2, 1, 3)')
    }
  })),
  adjust('三张平面 · 两两相加的条件如何锁定一个点',['沿交线移动的步数',-2,2,0],['第一张面','一条线','第三张面'],n=>({
    steps:['蓝面表示前两数相加为三。绿色平面表示后两数相加为四。','在交线上取第一、二、三个数为'+(2+n)+'、'+(1-n)+'、'+(3+n)+'。前后两个数同增，中间那个数反向变化。','第三张面要求首尾相加得五。本次首尾相加为'+(5+2*n)+'。只有二、一、三才是三个面的公共点。'],
    demo:a=>{slice(a,false,n);result(a,'x + z = '+(5+2*n)+(n?' ≠ 5':'    ✓'))}
  })),
  adjust('三元消元 · 两种组合怎样消掉同一列',['第三个数',0,4,2],['消元','再消元','求解'],n=>{
    const left=(4+7*n)/6,right=(22-5*n)/4
    return {steps:['第一式乘二减第二式，六倍第一个数减七倍第三个数等于四。第三式乘二加第二式，四倍第一个数加五倍第三个数等于二十二。','用后式的三倍减前式的两倍，二十九倍第三个数等于五十八。试第三个数为'+n+'，两条线给出约'+roundTrig(left)+'和'+roundTrig(right)+'。','两条线在第三个数为二时相交。第一个数是三，代回第二式得到第二个数负三。'],demo:a=>{
      const g=plot(a,[-.5,4.6,-1,6.4])
      g.curve(t=>(4+7*t)/6,0,4,0,sky,'横轴为第三个数，纵轴为第一个数')
      g.curve(t=>(22-5*t)/4,0,4,1,green,'另一条消元方程')
      g.mark(n,left,1);g.mark(n,right,1,cream)
      a.ring(g.X(2),g.Y(3),.16,.183,gold,2,'第三个数为二')
      result(a,'29z = 58    ⇒    (x, y, z) = (3, −3, 2)')
    }}
  }),
  adjust('一个负分量 · 放回三个平面逐项核对',['第三个数相对二的增量',-2,2,0],['方程','交线','核验'],n=>{
    const x=3+7*n/6,y=-3-1.5*n,z=2+n
    return {steps:['前两张平面分别表示三倍第一项加第二项减两倍第三项等于二，以及两倍第二项加三倍第三项等于零。','沿交线选点，三个数约为'+roundTrig(x)+'、'+y+'、'+z+'。前两式始终满足。','两倍第一个数减第二个再加第三个约为'+roundTrig(2*x-y+z)+'。'+(n?'与十一不同，未落到第三个面上。':'恰为十一，三个等式同时成立。')],demo:a=>{slice(a,true,n);result(a,'2x − y + z = '+roundTrig(2*x-y+z))}}
  }),
  adjust('合读古书 · 为什么每种书对应同样多的人',['六十人的组数',1,3,2],['人数','每册人数','比例'],n=>({
    steps:['同一批人分别合读毛诗、春秋、周易。三种书每册分别供三人、四人和五人读。','人数要同时是三、四、五的倍数。以六十人为一组，本次一共'+60*n+'人。','分别除以三、四、五，所需册数为'+20*n+'、'+15*n+'、'+12*n+'。它们的比为二十比十五比十二。'],
    demo:a=>{
      for(const i of range(3)){
        const x=2.68*(i-1),m=i+3
        a.size(a.book(x,1.72,0,[sky,gold,green][i],0,types[i]),.76)
        for(const j of range(m))a.actor(x+.45*(j-(m-1)/2),.74,cream,1,'每册 '+m+' 人',.29)
        for(const j of range(n))segment(a,x-.93,x-.93+6.1/m,-.09-.52*j,2,[sky,gold,green][i],'每组 '+60/m+' 册')
      }
      result(a,'3x = 4y = 5z = '+60*n)
    }
  })),
  adjust('九十四册分三摞 · 一组四十七册要放几组',['试放的组数',1,3,2],['按比例','累加','总数'],n=>({
    steps:['按二十比十五比十二分组。每组分别放毛诗二十册、春秋十五册、周易十二册。','每组四十七册，摆'+n+'组，总数是'+47*n+'册。','题中共有94册，所以用两组，三摞分别有四十、三十、二十四册。'],
    demo:a=>{
      for(const i of range(3))volumes(a,[20,15,12][i]*n,i,i)
      result(a,'47 × '+n+' = '+47*n+(n===2?'    ✓':' ≠ 94'))
    }
  })),
  adjust('合读人数验算 · 只核总册数够不够',['选择书的种类',1,3,3],['选书','人数','核算'],n=>{
    const count=[40,30,24][n-1]
    return {steps:['选择'+types[n-1]+'，共'+count+'册。只看三种书合计九十四册，还不能说明分配正确。','每册由'+(n+2)+'人读，册数乘每册人数，得到'+count*(n+2)+'人。','三种书分别核算，结果都是一百二十人，满足同一批读者的条件。'],demo:a=>{
      volumes(a,count,1,0,n-1)
      for(const d of [-1,1]){
        const i=(n+(d===-1?0:1))%3
        const x=d*2.92
        a.size(a.book(x,.83,0,[sky,gold,green][i],1,types[i]),.85)
        a.label(types[i],[x,1.6],1,.34)
        segment(a,x-.83,x+.83,-.24,2,green,'一百二十人')
        a.label([40,30,24][i]+' × '+(i+3),[x,-.92],2,.34)
      }
      result(a,'40 × 3 = 30 × 4 = 24 × 5 = 120')
    }}
  })
]
