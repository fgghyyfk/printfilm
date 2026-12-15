import type { Entry } from './books.ts'
import { adjust,axis,result,signed,segment } from './mathLab.ts'
import { interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,cream,red,range,pi } from './stage.ts'

const say=(n:number)=>String(n).replace('-','负')
function triangle(maximum:boolean):Entry{
  return adjust(maximum?'三角形最大的内角能小于六十度吗':'否定有些三角形是锐角三角形',['等腰三角形顶角',40,110,60],['调顶角','比较三个角','检验否定'],n=>{
    const b=(180-n)/2,m=Math.max(n,b)
    return {steps:['等腰三角形顶角是'+n+'度，两个底角各为'+b+'度。','最大角是'+m+'度。'+(maximum?'三个角的平均数总是六十度。':m<90?'三个角都小于九十度。':'这个三角形不是锐角三角形。'),
      maximum?'否定是每个三角形的最大角至少六十度。若都小于六十度，三角和就不足一百八十度，所以否定为真。':'否定要说没有锐角三角形。等边三角形三个角都是六十度，就是反例，所以否定为假。'],
      demo:a=>{
        const theta=n*pi/360,x=2.83*Math.sin(theta),y=2.83*Math.cos(theta)
        a.path([[-x,-1],[x,-1],[0,-1+y],[-x,-1]],sky,0,.063,'两腰相等')
        a.label(n+'°',[0,y-.66],0,.373)
        for(const d of [-1,1]){
          a.label(b+'°',[d*(x+.38),-1],1,.389)
          a.ring(d*x,-1,.14,.161,b===m?gold:green,1,'底角')
        }
        a.ring(0,y-1,.14,.161,n===m?gold:green,1,'顶角')
        let left=-3.56
        for(const angle of [b,n,b]){
          const end=left+angle*7.12/180
          segment(a,left,end,-1.58,2,angle===m?gold:sky,'角度 '+angle)
          left=end
        }
        for(const v of maximum?[60,120]:[90])a.rod([-3.56+v*7.12/180,-1.82,.13],[-3.56+v*7.12/180,-1.31,.13],.041,cream,2,'比较 '+v+' 度')
        result(a,maximum?'最大角 ≥ 60°':'三个角都小于 90° 才是锐角三角形')
      }}
  })
}
export const negationPracticeB:Entry[]=[
  adjust('已知原命题为真怎样判定它的否定',['篮内球数',1,6,3],['给出事实','作肯定判断','翻转真假'],n=>({
    steps:['数一数，有'+n+'颗球。','说球数等于'+n+'，与事实相符，是真命题。','否定要说球数不等于'+n+'。它与事实矛盾，必定为假。'],
    demo:a=>{
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.17
        a.move(a.ball(x,1.37,.18,.321,sky,0,'第'+(i+1)+'颗'),1,[x,.16,.18])
        a.ring(x,.16,0,.442,green,1,'数目吻合')
      }
      for(const d of [-1,1])a.rod([-.42,-1.21-.41*d,0],[.42,-1.21+.41*d,0],.062,red,2,'否定为假')
      result(a,'p 真   ⇒   ¬p 假')
    }
  })),
  adjust('已知否定为真如何还原原命题',['实际树木棵数',2,5,4],['先看否定','还原原句','判真值'],n=>({
    steps:['小路旁有'+n+'棵树。说树木数量不等于一，这句否定为真。','还原原句，就是小路旁恰有一棵树。','多出'+(n-1)+'棵，原命题为假。一个命题和它的否定总有一个真、一个假。'],
    demo:a=>{
      for(const i of range(n)){
        const x=(i-(n-1)/2)*1.49
        a.tree(x,-1.23,0,.967)
        if(i===0)a.ring(x,-1.21,0,.34,sky,1,'只数一棵')
        else a.move(a.ball(x,1.81,.11,.137,gold,2,'多出的树'),2,[x,-1.21,.18])
      }
      result(a,'¬q 真   ⇒   q 假')
    }
  })),
  adjust('否定所有分数都是有理数需要找到什么',['分母',2,6,4],['分成相等的份','组成分数','核对定义'],n=>({
    steps:['把一个整体等分为'+n+'份。','取其中一份。分子是一，分母是'+n+'。','否定是存在一个分数不是有理数。分数本来就是两个整数的比，分母不为零，所以否定为假。'],
    demo:a=>{
      for(const i of range(n)){
        const t=2*pi/n
        const wedge=a.solid(new a.T.CylinderGeometry(1.52,1.52,.34,48,1,false,t*i,t-.018),i?sky:gold,[-1.91,.15,0],0,'一份')
        wedge.rotation.x=pi/2
        if(!i)a.move(wedge,1,[1.69,.15,.22],.52)
      }
      a.ring(1.69,.15,.1,1.72,green,2,'属于有理数集')
      result(a,'1/'+n+' ∈ Q')
    }
  })),
  triangle(false),
  adjust('平方小于九改成存在反例后能找到吗',['试代的数',-3,3,3],['先检查范围','取反','比较交集'],n=>({
    steps:['给定从负二到三的区间，包含负二，不含三。','否定后要在区间内找到平方不小于九的数。'+say(n)+(n< -2||n===3?'不在这个区间内。':'的平方只有'+n*n+'。'),'平方不小于九要求不超过负三或至少为三。两侧都与给定范围错开，所以否定为假。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.09)
      interval(a,X(-2),X(3),1.64,true,false,0,sky)
      half(a,X(-3),.36,-1,true,1,gold)
      half(a,X(3),.36,1,true,1,gold)
      a.move(a.ring(X(n),1.64,.18,.254,red,2,'无法同时满足'),2,[X(n),.36,.18])
      result(a,'[−2, 3) ⊆ (−3, 3)')
    }
  })),
  adjust('否定顶点坐标时要把两个坐标都改掉吗',['待检验的横坐标',-1,3,1],['读顶点式','检查有序对','否定整句'],n=>({
    steps:['未知数减一的平方，最小值为零。再减一，最低点就是一、负一。','现在猜测顶点横坐标为'+say(n)+'，纵坐标为负一。','只要有一个坐标不符，就能否定整个有序对。当前否定命题为'+(n===1?'假。':'真。')],
    demo:a=>{
      const p=plot(a,[-1,3,-2,4])
      p.curve(x=>(x-1)**2-1,-1,3)
      p.trace(x=>(x-1)**2-1,-1,1,0)
      p.mark(n,-1,1,gold)
      a.move(a.ring(p.X(n),p.Y(-1),.15,.239,n===1?green:red,2,'实际顶点'),2,[p.X(1),p.Y(-1),.15])
      result(a,'顶点 (1, −1)   '+(n===1?'=':'≠')+'   ('+signed(n)+', −1)')
    }
  })),
  adjust('能找到立方根非正的正数吗',['正方体每棱单位数',1,4,2],['立方体','逆运算','检验存在'],n=>({
    steps:['每棱放'+n+'个小正方体，体积是'+n**3+'。','取立方根回到棱长'+n+'。','否定要找一个正数，立方根却不大于零。非正数的立方不可能为正，所以找不到。'],
    demo:a=>{
      const g=a.group(-1.83,.06,0,0,'单位立方体')
      g.rotation.set(.33,-.49,0)
      for(const i of range(n))for(const j of range(n))for(const k of range(n)){
        const v=(x:number)=>(x-(n-1)/2)*.689
        g.add(a.box(v(i),v(j),v(k),.641,.641,.641,!j&&!k?gold:sky))
      }
      for(const i of range(n))a.move(a.box(1.45,.13,0,.55,.55,.55,gold,1,'一个单位'),1,[1.45+i*.62,.13,.11],.39)
      segment(a,1.15,1.15+n*.62,-.58,2,green,'正棱长')
      result(a,'∛'+n**3+' = '+n+' > 0')
    }
  })),
  triangle(true),
  adjust('横纵坐标相同的点会跑到直线外吗',['两个坐标的公共值',-3,3,-2],['两个坐标相同','画对角线','试图否定'],n=>({
    steps:['两个坐标都取'+say(n)+'，先定位这个点。','图象要求纵坐标等于横坐标。','否定声称存在一个这样的点不在直线上。无论坐标同取什么实数，等式都成立，否定为假。'],
    demo:a=>{
      const p=plot(a,[-4,4,-4,4])
      p.mark(n,n,0)
      p.project(n,n,0)
      p.curve(x=>x,-4,4,1)
      p.trace(x=>x,-4,n,1)
      a.ring(p.X(n),p.Y(n),.19,.221,green,2,'满足等式')
      result(a,'('+signed(n)+', '+signed(n)+') 在 y = x 上')
    }
  })),
  adjust('存在绝对值加自身为零的数怎样否定',['代入实数',-3,3,-1],['存在变任意','看负半轴','检验否定'],n=>({
    steps:['否定后要对每一个实数都不等于零。','取'+say(n)+'，绝对值加自身等于'+(Math.abs(n)+n)+'。','所有非正数都能让和为零。取负一就是反例，否定为假。'],
    demo:a=>{
      const p=plot(a,[-4,4,-1,8]),f=(x:number)=>Math.abs(x)+x
      p.curve(f,-4,4)
      p.trace(f,-4,n,1)
      p.curve(f,-4,0,2,green)
      a.ring(p.X(-1),p.Y(0),.16,.204,gold,2,'和为零')
      result(a,'|−1| + (−1) = 0')
    }
  })),
  adjust('绝对值加一减自身能等于零吗',['代入整数',-3,3,0],['全称变存在','按正负分段','检查最小值'],n=>({
    steps:['原命题说恒不等于零。否定是存在一个实数使结果为零。','当数非负时结果是一，负数时结果是一减去这个数的两倍。代入'+say(n)+'得到'+(Math.abs(n)+1-n)+'。','最小值为一，不可能等于零。否定为假。'],
    demo:a=>{
      const p=plot(a,[-3,3,-1,8]),f=(x:number)=>Math.abs(x)+1-x
      p.curve(f,0,3)
      p.curve(f,-3,0,1,gold)
      p.trace(f,n===-3?3:-3,n,1)
      a.rod(p.point(0,0),p.point(0,1),.067,green,2,'离零还差一')
      result(a,'|x| + 1 − x ≥ 1')
    }
  })),
  adjust('单位闭区间怎样整体落在负一右侧',['左端点',-3,3,-1],['固定条件','平移一格','检查最小值'],n=>({
    steps:['数加一要大于零，这个数就必须严格大于负一。','区间左端取'+say(n)+'，右端是'+say(n+1)+'。最小值就在左端。','负一不能取。要让整段都满足，左端必须大于负一。'+(n> -1?'当前满足。':'当前不满足。')],
    demo:a=>{
      const X=axis(a,-4,5,-1.08)
      half(a,X(-1),1.57,1,false,0,sky)
      interval(a,X(n),X(n+1),.36,true,true,1,gold)
      a.move(a.ring(X(n),.36,.12,.23,n> -1?green:red,2,'最左点也要满足'),2,[X(n),1.57,.12])
      result(a,'[a, a + 1] ⊆ (−1, +∞)   ⇔   a > −1')
    }
  }))
]
