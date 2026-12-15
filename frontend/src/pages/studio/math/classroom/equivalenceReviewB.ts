import type { Entry } from './books.ts'
import { adjust,axis,signed,result } from './mathLab.ts'
import { half } from './complementReviewB.ts'
import { bead,interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,red,green,cream,pi } from './stage.ts'

const say=(n:number)=>String(n).replace('-','负')
function baseAngle(direct:boolean):Entry{
  return adjust(direct?'底角相等怎样推出两腰相等':'两腰相等怎样推出两底角相等',['顶点偏移量',-2,2,0],['标清对应','作中线','验证方向'],n=>{
    const x=n*.65
    const deg=(w:number)=>Math.round(Math.atan2(2.67,w)*180/pi)
    return {steps:['顶点偏移量是'+say(n)+'。左底角面对右腰，右底角面对左腰。',
      n?'当前顶点偏离底边中垂线，两个底角不相等。把偏移调回零，就能对照。':'顶点居中，两边的直角三角形可以重合。',
      direct?'在同一个三角形中，等角对等边。两底角相等，就能推出它们所对的两边相等。':'等边对等角。两腰相等也推出两底角相等。两个方向都成立，条件等价。'],
      demo:a=>{
        const y=-1.19,h=1.48
        a.rod([-2.18,y,0],[2.18,y,0],.056,cream,0,'底边')
        for(const d of [-1,1]){
          const c=d<0?sky:gold
          const end=[2.18*d,y,.09]
          a.rod([x,h,.09],end,.063,c,0,'相对的腰')
          a.ring(-2.18*d,y,.08,.231,c,0,'对应的底角')
          a.label(deg(2.18+d*x)+'°',[-d*2.97,y+.19],1,.388)
          const from=direct?[-d*2.18,y,.17]:[(x+end[0])/2,.145,.17]
          const to=direct?[(x+end[0])/2,.145,.17]:[-d*2.18,y,.17]
          a.move(a.ball(from[0],from[1],.17,.162,c,2,'角和对边'),2,to,.46)
        }
        a.rod([x,h,0],[0,y,0],.032,green,1,'中线')
        result(a,direct?'∠B = ∠C  ⇒  AC = AB':'AC = AB  ⇒  ∠B = ∠C')
      }}
  })
}
function root(negative:boolean):Entry{
  return adjust(negative?'负号在根号内时谁和谁等价':'平方根式有意义与非负的双向关系',['试代实数',-3,3,negative?-2:0],['要求非负','反推范围','检验双向'],n=>{
    const v=negative?-n:n
    return {steps:['实数范围内，被开方数必须非负。现在取'+say(n)+'，被开方数为'+say(v)+'。',negative?'相反数非负，就要求原数非正。反过来也成立。':'原数非负，就能取算术平方根。反过来，能取算术平方根也必定非负。',
      (v<0?'这个值在范围外。':'这个值在范围内。')+'两个条件规定同一段实数，所以互为充要条件。'],
      demo:a=>{
        const X=axis(a,-4,4,-1.17)
        half(a,0,1.63,1,true,0,sky)
        a.move(a.ball(X(v),1.63,.17,.171,gold,0,'被开方数'),1,[X(n),.43,.17],.35)
        half(a,0,.43,negative?-1:1,true,1,gold)
        a.ring(X(n),.43,.12,.309,v<0?red:green,2,'判断定义域')
        result(a,negative?'√(−x) 有意义  ⇔  x ≤ 0':'√x 有意义  ⇔  x ≥ 0')
      }}
  })
}
export const equivalenceReviewB:Entry[]=[
  adjust('大于三为何充分却不必要',['试取数的两倍',4,9,5],['检查正向','检查逆向','合并两问'],n=>({
    steps:['凡是大于三的数都大于二。','取'+n/2+'，'+(n>6?'两个条件都满足。':n===4?'两边都不满足。':'它大于二却不大于三。'),'三本身就能推翻反向推理，所以大于三是充分不必要条件。'],
    demo:a=>{
      const X=axis(a,1,5,-1.12)
      half(a,X(3),1.78,1,false,0,sky)
      half(a,X(2),.68,1,false,1,gold)
      a.move(a.ball(X(n/2),1.78,.14,.132,cream,0,'选取的数'),1,[X(n/2),.68,.14])
      interval(a,X(2),X(3),-.28,false,true,2,red)
      a.ring(X(3),-.28,.14,.24,red,2,'端点三也是反例')
      result(a,'x > 3  ⇒  x > 2，反向不成立')
    }
  })),
  adjust('乘积为零是未知数等于零的什么条件',['试代整数',-2,3,1],['作乘积','求两个根','比较解集'],n=>({
    steps:['把'+say(n)+'和比它小一的数相乘，乘积为'+n*(n-1)+'。','未知数为零时乘积必为零。但未知数等于一时，第二个因式也能使乘积为零。','所以乘积为零是未知数等于零的必要不充分条件。'],
    demo:a=>{
      const p=plot(a,[-2,3,-2,7]),f=(x:number)=>x*(x-1)
      p.curve(f,-2,3)
      p.trace(f,n===-2?3:-2,n,0)
      for(const x of [0,1])p.mark(x,0,1,gold)
      a.ring(p.X(1),p.Y(0),.12,.257,red,2,'多出的解一')
      result(a,'{0} ⊊ {0, 1}')
    }
  })),
  root(false),baseAngle(true),baseAngle(false),
  adjust('绝对值等于相反数能反推非正吗',['横坐标',-3,3,-2],['画绝对值','叠相反数','读重合段'],n=>({
    steps:['取'+say(n)+'，绝对值是'+Math.abs(n)+'。','相反数是'+say(-n)+'，两个值'+(n<=0?'相等。':'不相等。'),'两条图象恰在非正半轴上重合，包含零。因此绝对值等于相反数，当且仅当这个数不大于零。'],
    demo:a=>{
      const p=plot(a,[-4,4,-4,4])
      p.curve(Math.abs,-4,4)
      p.curve(x=>-x,-4,4,1,gold)
      p.trace(x=>-x,-4,n,1)
      p.curve(Math.abs,-4,0,2,green)
      a.ring(p.X(n),p.Y(Math.abs(n)),.17,.221,n<=0?green:red,2,'两值比较')
      result(a,'x ≤ 0  ⇔  |x| = −x')
    }
  })),
  adjust('三个角相等能用来定义等边三角形吗',['顶角',45,75,60],['构造等腰三角形','三角相等时','证明定义'],n=>{
    const x=3.32*Math.sin(n*pi/360),h=3.32*Math.cos(n*pi/360)
    return {steps:['顶角'+n+'度，两底角各为'+(180-n)/2+'度。','三个角相等时每个角都是六十度，三个角对应的边等长。','等边三角形也一定有三个相等的角。两个条件等价，所以能这样定义。'],
      demo:a=>{
        const y=-1.43
        a.path([[-x,y],[x,y],[0,h+y],[-x,y]],sky,0,.061,'两腰固定')
        for(const [i,[u,v]] of [[-x,y],[x,y],[0,h+y]].entries()){
          a.ring(u,v,.07,.181,i===2&&n!==60?red:gold,1,'检查角')
          a.move(a.ball(u,v,.19,.125,green,2,'找对边'),2,[-u/2,i===2?y:y+h/2,.19])
        }
        result(a,n===60?'三角相等 ⇔ 三边相等':'当前顶角不是 60°')
      }}
  }),
  adjust('既不充分也不必要需要几个反例',['试取整数',-3,3,1],['比较两个条件','反例一','反例二'],n=>({
    steps:['比较正数与平方大于二。选'+say(n)+'，平方为'+n*n+'。','一是正数，平方却不大于二，正向失败。','负二的平方大于二，但它不是正数。反向也有反例，所以正数条件既不充分也不必要。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.02)
      half(a,0,1.64,1,false,0,sky)
      for(const d of [-1,1])half(a,X(d*Math.sqrt(2)),.41,d,false,0,gold)
      a.rod([X(n),-.64,0],[X(n),1.92,0],.029,cream,0,'查看样本')
      for(const [i,v] of [1,-2].entries())a.move(bead(a,X(v),i?.41:1.64,signed(v),i+1,red),i+1,[X(v),i?1.64:.41,.19])
      result(a,'x > 0  ⇏  x² > 2    逆向也不成立')
    }
  })),
  adjust('只多负一这个点会改变条件关系吗',['检查的数',-3,1,-1],['上排取到负一','下排不取','比较方向'],n=>({
    steps:['上排是所有不大于负一的实数。','下排只要严格小于负一的数。检查'+say(n)+'，'+(n< -1?'两排都有。':n===-1?'只有上排有。':'两排都没有。'),'下排一定能推出上排，上排却多一个负一。因此属于上排是属于下排的必要不充分条件。'],
    demo:a=>{
      const X=axis(a,-4,2,-.97)
      half(a,X(-1),1.55,-1,true,0,sky)
      half(a,X(-1),.32,-1,false,1,gold)
      a.move(a.ring(X(n),1.55,.15,.239,cream,1,'待查实数'),1,[X(n),.32,.15])
      a.rod([X(-1),.53,.07],[X(-1),1.35,.07],.038,red,2,'开闭差异')
      result(a,'(−∞, −1) ⊊ (−∞, −1]')
    }
  })),
  adjust('一次项系数改变会影响二次函数判定吗',['一次项系数',-3,3,2],['确认最高次','改变一次项','判断充分性'],n=>({
    steps:['平方项系数固定为一。','一次项系数取'+say(n)+'，无论这项是否为零，平方项都在。','所以这个形式足以判定二次函数。二次函数还可以有非零常数项，反向不成立。'],
    demo:a=>{
      const p=plot(a,[-3,3,-4,18]),f=(x:number)=>x*x+n*x
      p.curve(f,-3,3)
      p.trace(f,-3,-n/2,1)
      p.curve(x=>x*x+2,-3,3,2,gold)
      p.mark(0,2,2,green)
      result(a,'y = x² + ('+signed(n)+')x')
    }
  })),
  adjust('对角线互相平分能单独判定菱形吗',['菱形的一条对角线长',2,7,5],['画菱形','找两个中点','看逆命题'],n=>({
    steps:['菱形的一条对角线长'+n+'，另一条长四。','菱形是平行四边形，所以对角线互相平分。','右侧长方形的对角线也互相平分，四边却不等。互相平分是必要条件，不是充分条件。'],
    demo:a=>{
      const x=-2.18,w=n*.26
      a.path([[x-w,0],[x,1.24],[x+w,0],[x,-1.24],[x-w,0]],sky,0,.063,'菱形')
      a.rod([x-w,0,0],[x+w,0,0],.033,gold,1)
      a.rod([x,-1.24,0],[x,1.24,0],.033,gold,1)
      a.move(a.ball(x-w,0,.12,.133,green,1,'中点'),1,[x,0,.12])
      a.path([[.46,.96],[3.83,.96],[3.83,-.96],[.46,-.96],[.46,.96]],red,2,.051,'非正方形的矩形')
      for(const d of [-1,1])a.rod([.46,.96*d,0],[3.83,-.96*d,0],.033,gold,2)
      a.ball(2.145,0,.12,.127,green,2,'公共中点')
      result(a,'菱形 ⇒ 对角线互相平分')
    }
  })),
  adjust('小于二与小于一的条件顺序',['样本的两倍',-2,5,3],['画开端点','核对方向','举反例'],n=>({
    steps:['第一条射线小于二，第二条小于一。','后者一定推出前者。'+say(n/2)+(n<2?'在两条射线内。':n<4?'只在第一条射线内。':'在两者外。'),'一小于二却不小于一，因此小于二是小于一的必要不充分条件。'],
    demo:a=>{
      const X=axis(a,-2,3,-1.03)
      half(a,X(2),1.6,-1,false,0,sky)
      half(a,X(1),.52,-1,false,1,gold)
      a.move(a.ball(X(n/2),1.6,.18,.124,cream,0,'样本'),1,[X(n/2),.52,.18])
      interval(a,X(1),X(2),-.36,true,false,2,red)
      result(a,'x < 1 ⇒ x < 2')
    }
  })),
  root(true),
  adjust('绝对值等于自身能推出严格正吗',['样本',-2,4,0],['正数','绝对值','检验零'],n=>({
    steps:['选'+say(n)+'，先检查它是否严格大于零。','绝对值是'+Math.abs(n)+'。所有非负数都等于自己的绝对值。','零也满足等式，却不严格大于零。因此正数是充分不必要条件。'],
    demo:a=>{
      const X=axis(a,-3,5,-1.09)
      half(a,X(0),1.54,1,false,0,sky)
      half(a,X(0),.32,1,true,1,gold)
      a.move(bead(a,X(n),1.54,signed(n)),1,[X(Math.abs(n)),.32,.16])
      a.ring(X(0),.32,.12,.41,red,2,'零也符合等式')
      result(a,'(0, +∞) ⊊ [0, +∞)')
    }
  })),
  adjust('两角互余能作为直角三角形的定义吗',['第一个锐角',20,70,30],['两角求和','用内角和','反向验证'],n=>({
    steps:['取'+n+'度和'+(90-n)+'度，合起来九十度。','内角和一百八十度，第三个角必然是直角。','反过来，只要有一个直角，剩余两角之和就等于九十度。两种说法可以互推。'],
    demo:a=>{
      const t=n*pi/180,w=3.57*Math.cos(t),h=3.57*Math.sin(t),y=-1.52
      a.path([[-w/2,y],[w/2,y],[w/2,y+h],[-w/2,y]],sky,0,.059,'三角形')
      a.label(n+'°',[-w/2-.58,y],0,.42)
      a.label((90-n)+'°',[w/2+.58,y+h],0,.42)
      a.path([[w/2-.36,y],[w/2-.36,y+.36],[w/2,y+.36]],gold,1,.054,'第三个角')
      for(const [j,[l,r]] of [[0,t],[t,pi/2]].entries()){
        const arc=a.solid(new a.T.TorusGeometry(.99,.061,8,32,r-l),j?gold:green,j?[w/2,y+h,.1]:[-w/2,y,.1],2,'两锐角拼成直角')
        a.move(arc,2,[2.35,-.44,.1])
        a.animate(2,u=>{arc.rotation.z=l+j*pi*(1-u)})
      }
      result(a,n+'° + '+(90-n)+'° = 90°')
    }
  }))
]
