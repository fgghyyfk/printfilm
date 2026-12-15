import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const original=[[3,2,1,39],[2,3,1,34],[1,2,3,26]]
const triangle=[[3,2,1,39],[0,5,1,24],[0,0,4,11]]
const diagonal=[[4,0,0,37],[0,4,0,17],[0,0,4,11]]

function board(a:Stage,rows:number[][],n:number,s:number,offset:number){
  const table=a.group(offset,.12,.03,s,'禾束系数表')
  for(const [i,row] of rows.entries())for(const [j,v] of row.entries()){
    const x=(j-1.5)*.91,y=(1-i)*1.08
    const c=i===n-1?[gold,green,sky,cream][j]:0x629291
    const bead=a.drum(x,y,0,.32,.14,c,0,['上禾','中禾','下禾','总斗数'][j]+' '+v)
    bead.rotation.x=Math.PI/2
    table.add(bead,a.label(String(v),[x,y,.11],0,.33,'#142e32'))
    if(v)for(const k of range(Math.min(v,4)))table.add(a.box(x+(k-(Math.min(v,4)-1)*.5)*.092,y-.392,.1,.055,.1,.09,c))
  }
  a.animate(s,t=>{table.position.x=offset+(1-t)*(s?1:-1)})
}
export const grainHistoryB:Entry[]=[
  adjust('一条方程的解 · 给定横坐标就能找到一对数',['横坐标',-3,4,3],['试点','移动','解集'],n=>({
    steps:['横坐标减纵坐标等于一。取横坐标'+n+'，对应纵坐标要取'+(n-1)+'。','例如三减二等于一，所以三和二按这个顺序是一组解。交换顺序就不满足了。','横坐标可取任意实数，配上比它小一的纵坐标，得到无限多个有序对。'],
    demo:a=>{
      const g=plot(a,[-4,5,-5,4])
      g.mark(3,2,0);g.mark(2,3,0,red,true)
      g.curve(x=>x-1,-4,5,1);g.trace(x=>x-1,3,n)
      a.ring(g.X(n),g.Y(n-1),.16,.202,green,2,'当前的有序对')
      result(a,'('+n+', '+(n-1)+')    x − y = 1')
    }
  })),
  adjust('再加一条和的限制 · 哪个有序对还能留下',['在第一条线上取横坐标',-1,4,2],['候选','再检查','公共点'],n=>({
    steps:['第一式要两数相差一。先取横坐标'+n+'和纵坐标'+(n-1)+'，它们满足第一式。','第二式要求两数和是三。本次和为'+(2*n-1)+'，'+(n===2?'也满足。':'不满足。'),'两式相加得两倍横坐标等于四，相减得两倍纵坐标等于二。唯一公共点是二、一。'],
    demo:a=>{
      const g=plot(a,[-2,5,-3,5])
      g.curve(x=>x-1,-2,5);g.trace(x=>x-1,-1,n,0)
      g.curve(x=>3-x,-2,5,1,green,'和为三')
      g.mark(n,3-n,1,n===2?green:red)
      a.ring(g.X(2),g.Y(1),.22,.19,gold,2,'唯一的公共解')
      result(a,'{(x, y) | x − y = 1} ∩ {(x, y) | x + y = 3} = {(2, 1)}')
    }
  })),
  adjust('方程术 · 从禾束记录排成三角形',['观察第几行',1,3,3],['排表','遍乘直除','读表'],n=>({
    steps:['按教材的现代排法，把上、中、下禾束数和总斗数排成一行。看第'+n+'行，四项是'+original[n-1].join('、')+'。','以整行为单位做倍乘和相减。先消去下面两行的上禾，再消去末行的中禾，零逐步排成三角形。','右边末行留下四束下禾共十一斗。由最后一行开始，就能一层一层回代。'],
    demo:a=>{
      board(a,original,n,0,-2.23);board(a,triangle,n,1,2.23)
      for(const [i,j] of [[1,0],[2,0],[2,1]])a.ring(2.23+(j-1.5)*.91,.12+(1-i)*1.08,.13,.35,red,2,'消成零',.025)
      result(a,'3R₂ − 2R₁    ·    3R₃ − R₁    →    4z = 11')
    }
  })),
  adjust('最后一列的三十七、十七、十一是每束产量吗',['核对哪一类禾',1,3,2],['三角表','继续消元','单位'],n=>({
    steps:['末行有四份下禾共十一斗。第二行乘四再减末行，五份四倍中禾是八十五斗。','所以四倍中禾为十七斗。第一行乘四再扣两份十七和一份十一，剩下一百一十一。分三份，四倍上禾为三十七。','右边对应的是四束。第'+n+'类每束要把'+diagonal[n-1][3]+'除以四，得到'+diagonal[n-1][3]/4+'斗。'],
    demo:a=>{
      board(a,triangle,n,0,-2.23);board(a,diagonal,n,1,2.23)
      const y=.12+(2-n)*1.08
      for(const j of [n-1,3])a.ring(2.23+(j-1.5)*.91,y,.14,.37,green,2,'同一行的两端',.031)
      result(a,'(x, y, z) = (37/4, 17/4, 11/4)')
    }
  })),
  adjust('正负术 · 相反的算筹怎样配对',['取走的份数',1,7,5],['正负','配对','余量'],n=>({
    steps:['九章算术中用正负术处理带符号的数。这里用蓝筹记正、红筹记负，演示三减'+n+'。','减去正数，相当于加上它的相反数。现在有三根正筹和'+n+'根负筹。','一正一负抵消，消去'+Math.min(3,n)+'对，剩下的带符号总数是'+(3-n)+'。'],
    demo:a=>{
      for(const [j,m] of [3,n].entries())for(const i of range(m)){
        const x=-3.01+i,sign=j?-1:1
        const b=a.drum(x,.27+sign*.91,0,.097,1.16,j?red:sky,j,j?'负一':'正一')
        a.animate(2,t=>{
          b.position.y=.27+sign*.91*(1-t)
          if(i<Math.min(n,3))b.scale.setScalar(1-t)
        })
      }
      if(n===3)a.ring(-2.01,.27,-.16,.21,cream,2,'一正一负合为零')
      result(a,'3 + (−'+n+') = '+(3-n))
    }
  })),
  adjust('开方术与勾股 · 面积不是完全平方数怎么办',['正方形面积',2,10,2],['正方形','夹逼','边长'],n=>{
    const u=Math.sqrt(n),k=Math.floor(u)
    return {steps:['九章算术有从面积求边长的问题。设正方形面积为'+n+'，求正的边长。','整数边长'+k+'的面积是'+k*k+'，下一个是'+(k+1)**2+'。'+(k*k===n?'能恰好拼成。':'真实边长落在两个整数之间。'),'长度约为'+roundTrig(u,4)+'。例如两直角边都是一的直角三角形，斜边的平方是二，长度是根号二。'],demo:a=>{
      const x=-1.7,y=-1.46,r=.88*u
      a.box(x+r/2,y+r/2,0,r,r,.21,green,0,'面积 '+n)
      for(const d of [k,k+1]){
        const w=d*.88
        a.path([[x,y,.19],[x+w,y,.19],[x+w,y+w,.19],[x,y+w,.19],[x,y,.19]],d===k?gold:cream,1,.028,'边长 '+d)
      }
      a.path([[2.34,-.5],[3.52,-.5],[2.34,.68],[2.34,-.5]],sky,2,.041,'两条直角边都为一')
      a.label('√2',[3.38,.55],2,.37)
      result(a,'√'+n+' ≈ '+roundTrig(u,4))
    }}
  }),
  adjust('从三元数组到解集 · 两个方程都要满足',['第三个数',-2,3,1],['构造','第一式','第二式'],n=>{
    const x=n+3,y=2*n+2
    return {steps:['选第三个数为'+n+'，第一、第二个数分别取'+x+'和'+y+'。','第一个减第二个再加第三个，结果是'+(x-y+n)+'，符合第一式。','前两个相加减去三倍第三个，结果是'+(x+y-3*n)+'，也符合。第三个数取零和一，就得到题中的两组解。'],demo:a=>{
      const pos=axis(a,-3,9,-1.04)
      for(const [i,v] of [x,y,n].entries()){
        const u=pos(v),h=1.82-.66*i
        a.ball(u,h,0,.152,[sky,gold,green][i],0,'第'+(i+1)+'个数 '+v)
        a.rod([u,h,0],[u,-1.04,0],.018,[sky,gold,green][i],0,'读数 '+v)
        for(const [j,r] of [1,5].entries())a.move(a.ball(u,h,.19,.09,[sky,gold,green][i],j+1,'第'+(j+1)+'式'),j+1,[pos(r),-.78+.19*i],.39)
      }
      result(a,'('+x+', '+y+', '+n+')    →    (1, 5)')
    }}
  }),
  adjust('指定第三个数 · 两个未知数怎样随它联动',['参数',-2,3,0],['相加','相减','自由度'],n=>({
    steps:['两式相加并除以二，第一个数减参数等于三。参数取'+n+'，第一个数是'+(n+3)+'。','第二式减第一式再除以二，第二个数减两倍参数等于二。当前第二个数是'+(2*n+2)+'。','两条线使用同一个横坐标表示参数。它能取任意实数，每个值都对应一组三元解。'],
    demo:a=>{
      const g=plot(a,[-3,4,-4,10])
      g.curve(t=>t+3,-3,4,0,sky,'第一个数')
      g.curve(t=>2*t+2,-3,4,1,green,'第二个数')
      a.rod(g.point(n,-4),g.point(n,10),.026,cream,2,'同一参数 '+n)
      for(const [j,v] of [n+3,2*n+2].entries())a.move(a.ball(g.X(n),g.Y(0),.16,.12,j?gold:sky,2,'读数 '+v),2,[g.X(n),g.Y(v)])
      result(a,'(x, y, z) = (z + 3, 2z + 2, z)')
    }
  }))
]
