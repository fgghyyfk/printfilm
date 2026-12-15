import type { Entry } from './books.ts'
import { adjust,axis,signed,result,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red,range } from './stage.ts'

const say=(v:number)=>String(v).replace('-','负')
function radical(all:boolean):Entry{
  return adjust(all?'根号下加一能对每个非负数拆开吗':'有没有一个数让根号下加一恰好能拆开',['非负数',0,5,all?1:0],['比较两个量','看相等条件','判断量词'],n=>({
    steps:['取'+n+'。蓝线先加一再开方，金线先开方再加一。',
      '两边都非负，平方后右边比左边多出两倍的算术平方根。'+(n?'这次右边更大。':'取零时两边都是一。'),
      all?'取一就是反例，根号二小于二。全称命题为假。':'零是非负数，两边相等，所以存在这样的数。'],
    demo:a=>{
      const p=plot(a,[0,6,0,4]),f=(x:number)=>Math.sqrt(x+1),g=(x:number)=>Math.sqrt(x)+1
      p.curve(f,0,6)
      p.curve(g,0,6,1,gold)
      p.trace(f,n?0:6,n,0)
      p.trace(g,n?0:6,n,1,green)
      if(all)a.rod(p.point(1,f(1)),p.point(1,2),.073,red,2,'一处不同就能推翻')
      else a.ring(p.X(0),p.Y(1),.14,.22,green,2,'在零处相等')
      result(a,all?'√(1 + 1) < √1 + 1':'√(0 + 1) = √0 + 1')
    }
  }))
}
export const truthExtensionB:Entry[]=[
  adjust('两个无理数的积能是有理数吗',['根号里的质数序号',1,4,1],['取一对相反数','量出面积','恢复符号'],i=>{
    const n=[2,3,5,7][i-1],u=1.07*Math.sqrt(n)
    return {steps:['取根号'+n+'和负根号'+n+'。质数不是完全平方数，两个数都是无理数。','把绝对值当作正方形边长，面积等于'+n+'。','两个数异号，乘积是负'+n+'，是有理数。找到这一对就说明存在。'],
      demo:a=>{
        const X=axis(a,-8,0,-1.3,2)
        for(const d of [-1,1])a.rod([d*u/2,-.86,0],[d*u/2,u-.86,0],.067,sky,0,'边长根号'+n)
        const plane=a.box(0,-.86+u/2,0,u,u,.21,gold,1,'面积 '+n)
        a.animate(1,t=>{plane.scale.x=t})
        a.move(a.ball(0,.22,.21,.175,green,2,'乘积为负'),2,[X(-n),-1.22,.15])
        result(a,'√'+n+' × (−√'+n+') = −'+n)
      }}
  }),
  adjust('有限实数集的最大值怎样找',['元素个数',1,6,5],['非空起步','逐项比较','有限次后停下'],n=>{
    const vals=[-2,3,0,5,4,7].slice(0,n)
    return {steps:['先拿第一个数负二作候选。集合非空才有这一步。','每读一个新数，只保留较大的一个。共需比较'+(n-1)+'次。','这组的最大值是'+say(Math.max(...vals))+'。任意非空有限实数集都能这样比完，留下的不小于每个元素。'],
      demo:a=>{
        const X=axis(a,-3,8,-1.04)
        vals.forEach((v,j)=>bead(a,X(v),.1,signed(v),j?1:0))
        const crown=a.ring(X(-2),.1,.12,.44,gold,1,'当前最大值')
        a.animate(1,t=>{crown.position.x=X(Math.max(...vals.slice(0,1+Math.floor(t*(n-1)))))})
        a.move(a.ball(X(-2),1.41,.16,.183,green,2,'最终最大值'),2,[X(Math.max(...vals)),.93,.16])
        result(a,'最大值 = '+signed(Math.max(...vals)))
      }}
  }),
  adjust('没有无理数不是实数是什么意思',['试放的数',1,4,2],['圈出实数','在实数内分组','还原双重否定'],n=>{
    const values=['√2','−√2','π','√3']
    return {steps:['把实数范围分成有理数和无理数两部分。','选第'+n+'个无理数。它不能写成两个整数的比，但仍是实数。','没有无理数落在实数之外，也就是说每个无理数都是实数。'],
      demo:a=>{
        a.path([[-3.8,-1.54],[-3.8,1.94],[3.8,1.94],[3.8,-1.54],[-3.8,-1.54]],cream,0,.037,'实数')
        a.rod([0,-1.54,0],[0,1.94,0],.041,sky,1,'分类')
        for(const [i,v] of values.entries()){
          const x=1.13+i%2*1.47,y=1-Math.floor(i/2)*1.53
          bead(a,-x,y,String(i),1)
          bead(a,x,y,v,1,gold)
          if(i+1===n)a.move(a.ring(x,1.51,.14,.46,green,2,'无理数仍在实数内'),2,[x,y,.14])
        }
        result(a,'无理数集 ⊆ R')
      }}
  }),
  adjust('两条对角线等长一定是矩形吗',['等腰梯形上底',2,6,4],['放稳下底','比较对角线','查直角'],n=>({
    steps:['下底长八，上底长'+n+'，高为四。两条底边的中点上下对齐。','两条对角线互为镜像，水平跨度都是'+(8+n)/2+'，高度相同，所以等长。','但上底短于下底，腰是倾斜的。这个等腰梯形就是反例，不能据此断定是矩形。'],
    demo:a=>{
      const h=.38*n
      a.path([[-3.04,-1.28],[3.04,-1.28],[h,1.76],[-h,1.76],[-3.04,-1.28]],sky,0,.064,'等腰梯形')
      for(const d of [-1,1]){
        a.rod([3.04*d,-1.28,0],[-h*d,1.76,0],.043,gold,1,'等长对角线')
        a.move(a.ball(3.04*d,-1.28,.17,.136,gold,1,'比较长度'),1,[-h*d,1.76,.17])
        a.rod([h*d,1.76,.12],[h*d,-1.28,.12],.033,red,2,'垂线与腰不重合')
      }
      result(a,'上底 '+n+' < 下底 8')
    }
  })),
  adjust('交集中的元素会跑到甲外面吗',['共同元素个数',0,3,2],['摆两排','对齐共同项','检查包含'],n=>({
    steps:['上排甲有一二三，乙也有三个数。','上下两排共有'+n+'个相同的数。','取交时保留的数本来就属于甲。没有重合时交集是空集，仍包含于甲。'],
    demo:a=>{
      for(const i of range(3)){
        const x=(i-2.5)*1.36
        bead(a,x,1.56,String(i+1))
        bead(a,x+1.36*(3-n),-.93,String(i+4-n),1,gold)
        if(i>=3-n)a.move(a.ring(x,-.93,.15,.43,green,2,'同时在甲中'),2,[x,1.56,.15])
      }
      if(!n)a.move(a.ring(-3.4,.36,0,.39,green,2,'空集'),2,[0,.36,0])
      result(a,'A ∩ B ⊆ A')
    }
  })),
  adjust('有实数能使平方加一小于零吗',['代入的数',-3,3,0],['看平方','向上移一','找负值'],n=>({
    steps:['取'+say(n)+'，平方为'+n*n+'。','再加一，结果是'+(n*n+1)+'。','对所有实数，平方加一至少是一。整条曲线都在横轴上方，找不到负值。'],
    demo:a=>{
      const p=plot(a,[-3,3,-3,11])
      p.curve(x=>x*x,-3,3)
      p.mark(n,n*n,0)
      p.curve(x=>x*x+1,-3,3,1,gold)
      a.move(a.ball(p.X(n),p.Y(n*n),.12,.14,gold,1,'上移一个单位'),1,[p.X(n),p.Y(n*n+1),.12])
      a.box(0,(p.Y(-3)+p.Y(0))/2,0,7.23,p.Y(0)-p.Y(-3),.12,red,2,'要求小于零')
      result(a,'x² + 1 ≥ 1')
    }
  })),
  radical(true),
  adjust('平方不大于零的实数存在吗',['试代实数',-3,3,0],['分解不大于','排除负值','检查等号'],n=>({
    steps:['不大于零包括小于零和等于零。','取'+say(n)+'的平方得到'+n*n+'。任意实数的平方都不可能是负数。','取零可以使等号成立，存在命题为真。这个解只有一个。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.17)
      half(a,X(0),1.59,-1,true,0,sky)
      a.move(bead(a,X(n),.33,signed(n),1,gold),1,[X(Math.abs(n)),.33,.18],.53)
      half(a,X(0),.33,1,true,1,gold)
      a.rod([0,.33,.15],[0,1.59,.15],.046,green,2,'只在零处相遇')
      result(a,'x² ≤ 0   ⇔   x = 0')
    }
  })),
  adjust('先平方再开方必得有理数吗',['根号内的数',1,5,2],['先选实数','平方再开方','检验全称'],n=>{
    const r=Math.sqrt(n),rational=Number.isInteger(r)
    return {steps:['取负根号'+n+'。','先平方得到'+n+'，再取算术平方根，得到正根号'+n+'。这个运算相当于取绝对值。',rational?'这一次结果是整数。但换成根号二就得到无理数，原命题为假。':'结果是无理数，这就推翻了对所有实数的断言。'],
      demo:a=>{
        const X=axis(a,-3,3,-.8)
        a.ball(X(-r),-.21,.18,.166,sky,0,'取负根')
        segment(a,X(-r),X(0),.52,1,gold,'距离')
        a.move(a.ball(X(-r),-.21,.19,.168,gold,1,'非负的绝对值'),1,[X(r),-.21,.19],1.93)
        a.ring(X(r),-.21,.09,.319,rational?green:red,2,'判有理性')
        result(a,'√((−√'+n+')²) = √'+n)
      }}
  }),
  radical(false),
  adjust('怎样构造三倍减两倍为十的整数对',['第一项的整数值',0,6,4],['先定横坐标','反求纵坐标','验整数性'],n=>{
    const y=(3*n-10)/2
    return {steps:['先取横坐标'+n+'。','纵坐标等于三倍横坐标减十再除以二，得到'+say(y)+'。',(Number.isInteger(y)?'两个坐标都是整数。':'这次纵坐标不是整数。')+'取四和一，十二减二正好是十，存在命题为真。'],
      demo:a=>{
        const p=plot(a,[0,7,-6,6])
        p.curve(x=>(3*x-10)/2,0,7)
        for(const x of range(7))for(const y of range(11))a.ball(p.X(x),p.Y(y-5),.02,.031,cream,0,'整数格点')
        p.trace(x=>(3*x-10)/2,n?0:4,n,1)
        p.mark(n,y,1,gold)
        a.ring(p.X(4),p.Y(1),.15,.226,green,2,'整数解')
        result(a,'('+n+', '+signed(y)+')    3x − 2y = 10')
      }}
  }),
  adjust('差的平方和平方差有可能相等吗',['第二个数',0,4,0],['固定第一个数为四','比较面积','看存在量词'],b=>{
    const u=4-b
    return {steps:['把边长四的大正方形挖掉一个边长'+b+'的小正方形。剩余面积是'+(16-b*b)+'。','边长之差是'+u+'，差的平方是'+u*u+'。','第二个数取零或四时两者相等。只要能举出一个例子，存在命题就成立。'],
      demo:a=>{
        for(const i of range(4))for(const j of range(4)){
          const x=-3.43+i*.76,y=-1+j*.76
          if(i<u||j<u)a.box(x,y,0,.71,.71,.38,sky,0,'平方差中的单位格')
          if(i<u&&j<u)a.move(a.box(x,y,.23,.71,.71,.32,gold,1,'差的平方'),1,[x+4.52,y,.16])
        }
        for(const d of [-1,1]){
          const x=d*2.24
          a.path([[x-1.55,-1.39],[x+1.55,-1.39],[x+1.55,1.68],[x-1.55,1.68],[x-1.55,-1.39]],cream,d<0?0:1)
        }
        a.move(a.ring(-2.24,.21,.16,.39,!b||b===4?green:red,2,'面积比较'),2,[0,.21,.16])
        result(a,'4² − '+b+'² = '+(16-b*b)+'    (4 − '+b+')² = '+u*u)
      }}
  }),
  adjust('立方差展开后哪几项抵消',['大立方体棱长',2,5,3],['切去小立方体','拆成三块','展开验证'],n=>({
    steps:['大立方体棱长为'+n+'，切掉一个单位立方体，剩下的体积是'+(n**3-1)+'。','三块有相同的厚度'+(n-1)+'，底面积分别是'+n*n+'、'+n+'和一。','一般地，把两数之差乘以平方、乘积与另一平方之和。展开后两对混合项相消，只剩立方差，对任意实数都成立。'],
    demo:a=>{
      const u=2.38/n,m=u*(n-1),g=a.group(-1.63,.31,0,0,'立方体')
      g.rotation.set(.32,-.48,0)
      const blocks=[
        a.box(0,-u/2,0,2.38,m,2.38,sky),
        a.box(-u/2,m/2,0,m,u,2.38,gold),
        a.box(m/2,m/2,-u/2,u,u,m,green),
        a.box(m/2,m/2,m/2,u,u,u,red)
      ]
      g.add(...blocks)
      a.move(blocks[3],0,[2.53,1.36,1.5],.34)
      a.move(blocks[1],1,[-u/2,m/2+.52,0])
      a.move(blocks[2],1,[m/2+.63,m/2+.52,-u/2])
      let x=.78
      for(const [j,v] of [n*n,n,1].entries()){
        const w=v*3.28/(n*n+n+1)
        segment(a,x,x+w,-1.21,2,[sky,gold,green][j],'体积 '+v*(n-1))
        x+=w
      }
      result(a,'a³ − b³ = (a − b)(a² + ab + b²)')
    }
  })),
  adjust('从哪一点向右所有平方都不小于一',['右射线起点',-3,3,1],['排除中间','移动起点','检查等号'],n=>({
    steps:['平方小于一的数恰在负一和一之间。','从'+say(n)+'向右看，'+(n<1?'会碰到禁区。':'整段都避开了禁区。'),'起点必须至少为一。一的平方等于一，允许取到。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.03)
      interval(a,X(-1),X(1),1.51,false,false,0,red)
      half(a,X(n),.27,1,true,1,gold)
      const x=X(n<1?Math.max(n,0):n)
      a.move(a.ring(x,.27,.18,.226,n<1?red:green,2,'检查范围'),2,[x,1.51,.18])
      result(a,'[a, +∞) ∩ (−1, 1) = ∅   ⇔   a ≥ 1')
    }
  })),
  adjust('左射线怎样避开平方等于一的两个根',['左射线终点',-3,3,-1],['标出两个根','伸展左射线','要求不存在'],n=>({
    steps:['平方等于一的两个根是负一和一。','取所有不超过'+say(n)+'的实数，里面有'+(n< -1?0:n<1?1:2)+'个根。','要让存在命题为假，终点必须小于负一。取到负一就已经有解。'],
    demo:a=>{
      const X=axis(a,-4,4,-.92)
      for(const d of [-1,1])bead(a,X(d),1.51,signed(d))
      half(a,X(n),.26,-1,true,1,gold)
      for(const d of [-1,1])a.move(a.ring(X(d),1.51,.18,.42,d<=n?red:green,2,'根与区间'),2,[X(d),.26,.18])
      result(a,'(−∞, a] ∩ {−1, 1} = ∅   ⇔   a < −1')
    }
  }))
]
