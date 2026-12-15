import type { Entry } from './books.ts'
import { adjust,axis,result,signed } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { half } from './complementReviewB.ts'
import { sky,green,red,cream,gold,range,pi } from './stage.ts'

function shade(both:boolean):Entry{
  return adjust(both?'维恩图只涂两侧月牙':'维恩图只涂左边月牙',['圆心距离档位',2,6,4],['画两圈','挖去交集','看剩余'],n=>({
    steps:['左圈是甲，右圈是乙。两圆心相距'+n/2+'个单位。','两圈共有的透镜区域留白。',both?'保留只在甲或只在乙的两片月牙，表示恰好属于一个集合的元素。':'只在甲中且不在乙中的元素留下，写作甲与乙的补集的交。'],
    demo:a=>{
      const d=n/4,r=1.73,t=Math.acos(d/r)
      a.path([[-3.88,-1.71],[-3.88,2.13],[3.88,2.13],[3.88,-1.71],[-3.88,-1.71]],cream,0,.026,'全集')
      for(const s of [-1,1]){
        a.ring(s*d,.21,.17,r,s<0?sky:gold,0,s<0?'甲':'乙',.038)
        a.ball(0,.21+s*r*Math.sin(t),.19,.089,cream,1,'相交处')
        if(s===1&&!both)continue
        const shape=new a.T.Shape()
        shape.absarc(-d,0,r,t,2*pi-t,false)
        shape.absarc(d,0,r,pi+t,pi-t,true)
        const patch=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.126,bevelEnabled:false,curveSegments:40}),s<0?sky:gold,[0,.21,-.14],2,s<0?'仅属于甲':'仅属于乙')
        if(s>0)patch.rotation.z=pi
        a.move(patch,2,[0,.21,.018],.11)
      }
      result(a,both?'(A ∩ Bᶜ) ∪ (B ∩ Aᶜ)':'A ∩ Bᶜ')
    }
  }))
}
function nested(union:boolean):Entry{
  return adjust(union?'排除甲的补集后再并入乙':'乙与甲的补集无交点意味着什么',['乙的元素数',1,4,2],['限制范围','排除外部','利用不相等'],n=>({
    steps:['甲乙都是全集的非空真子集。图里乙有'+n+'个元素。','乙和甲的补集不相交，所以乙没有一个元素在甲外面。',union?'甲已经含有乙的全部元素，两集合的并等于甲。':'乙包含于甲，又已知二者不相等，所以乙是甲的真子集。'],
    demo:a=>{
      a.path([[-3.4,-1.69],[-3.4,2.17],[3.4,2.17],[3.4,-1.69],[-3.4,-1.69]],cream,0,.036,'全集')
      a.ring(0,.23,0,1.79,sky,0,'甲')
      for(const d of [-1,1])a.ball(d*2.62,.23,.12,.23,red,0,'甲的补集')
      a.ring(-.42,.23,.1,1.08,gold,1,'乙')
      for(const i of range(n)){
        const x=-.42+.65*Math.cos(i*pi/2),y=.23+.65*Math.sin(i*pi/2)
        a.move(a.ball(0,.23,.22,.178,gold,1,'属于乙'),1,[x,y,.22])
      }
      a.ball(1.15,.23,.22,.21,sky,1,'只属于甲')
      if(union)a.ring(0,.23,.18,1.87,green,2,'并集是甲')
      else a.ring(1.15,.23,.14,.385,green,2,'给出严格包含的例子')
      result(a,union?'M ∪ N = M':'N ⊊ M')
    }
  }))
}
export const setExercisesCB:Entry[]=[
  shade(false),shade(true),
  adjust('四边形图中正方形该放在哪一层',['待归类的图形编号',1,5,1],['看两组对边','看直角和等边','落入区域'],n=>{
    const names=['正方形','非正方形的矩形','非正方形的菱形','一般平行四边形','只有一组对边平行的梯形']
    return {steps:['现在看'+names[n-1]+'。'+(n===5?'只有一组对边平行。':'两组对边分别平行。'),
      ['有四个直角，四边还相等。','有四个直角，但邻边不等。','四边相等，却没有直角。','四边不全相等，也没有直角。','它不是平行四边形。'][n-1],
      ['同时落在矩形圈和菱形圈里。','只落在矩形一侧。','只落在菱形一侧。','留在平行四边形内两个小圈以外。','在四边形框内，平行四边形圈外。'][n-1]],
      demo:a=>{
        a.path([[-4,-1.78],[-4,2.21],[4,2.21],[4,-1.78],[-4,-1.78]],cream,0,.03,'四边形')
        a.path([[-3,-1.55],[-3,1.96],[2.91,1.96],[2.91,-1.55],[-3,-1.55]],green,0,.03,'平行四边形')
        for(const d of [-1,1]){
          a.ring(d*.82,.02,0,1.34,d<0?sky:gold,1,d<0?'矩形':'菱形',.037)
          a.label(d<0?'矩形':'菱形',[d*1.57,1.59],1,.35)
        }
        const [x,y]=[[0,0],[-1.47,0],[1.47,0],[0,1.58],[3.46,.03]][n-1]
        const g=a.group(-3.49,.1,.15,0,names[n-1])
        const w=n===2||n===4?.395:.26,h=n===3||n===4?.208:.26,d=n===3||n===4?.156:0
        const l=n===5?.134:w
        const points=[[-w-d,-h,0],[w-d,-h,0],[l+d,h,0],[-l+d,h,0]]
        for(const i of range(4))g.add(a.rod(points[i],points[(i+1)%4],.051,cream))
        a.move(g,2,[x,y,.18],.23)
        result(a,names[n-1])
      }}
  }),
  adjust('并集没有新增元素时平方项放在哪里',['根号三的符号',0,1,1],['确定包含','排除重复','平方为三'],n=>({
    steps:['甲列出一、三和参数，乙有参数的平方和一。并集仍等于甲，所以平方项也得在甲里。','乙的两项要求互异，平方不能等于一。只剩等于三或等于参数两条路。','先看等于三这一支。取'+(n?'正':'负')+'根号三，平方都等于三，两个值都可行。'],
    demo:a=>{
      const X=axis(a,-2,4,-1.05)
      for(const x of [1,3])bead(a,X(x),1.41,String(x))
      const p=(n?1:-1)*Math.sqrt(3)
      a.move(bead(a,X(p),1.41,n?'√3':'−√3',0,gold),2,[X(3),.26,.16],.23)
      a.rod([X(1)-.36,1.08,.47],[X(1)+.36,1.77,.47],.057,red,1,'平方不能等于一')
      a.ring(X(3),1.41,.13,.439,green,2,'平方项在甲中')
      result(a,'m² = 3   ⇒   m = ±√3')
    }
  })),
  adjust('平方等于本身的两根都能保留吗',['试代的整数',-1,2,0],['移项分解','检查重复','合并分支'],n=>({
    steps:['平方等于自身，移项后分解成参数乘以参数减一，得到零或一。','代入'+String(n).replace('-','负')+'，乘积为'+n*(n-1)+'。一会使集合里列出的项重复，零能保留。','加上平方等于三的两个解，最终是零、正根号三和负根号三。'],
    demo:a=>{
      const X=axis(a,-2,2,-.94)
      for(const v of [0,1])a.ball(X(v),.14,.1,.19,sky,0,'分解得到的根')
      a.move(bead(a,X(n),1.76,signed(n),1,gold),1,[X(n),.14,.15])
      a.ring(X(1),.14,.1,.42,red,1,'与常数项重复')
      for(const v of [-Math.sqrt(3),0,Math.sqrt(3)])a.ring(X(v),.14,.13,.388,green,2,'保留的解')
      result(a,'m ∈ {−√3, 0, √3}')
    }
  })),
  adjust('给平方不超过一的解集并入单点',['单点的横坐标',-3,3,1],['解平方不等式','放入单点','核对端点'],n=>({
    steps:['平方不超过一，等价于到零的距离不超过一。','加入'+String(n).replace('-','负')+'，'+(Math.abs(n)<=1?'没有扩大原集合。':'在原集合外多出一点。'),'只要单点在负一到一之间就可以，两个端点都允许。'],
    demo:a=>{
      const X=axis(a,-3,3,-.77)
      interval(a,X(-1),X(1),.09,true,true,0,sky)
      a.move(bead(a,X(n),1.83,signed(n),1,gold),1,[X(n),.09,.17])
      a.ring(X(n),.09,.14,.41,Math.abs(n)<=1?green:red,2,'判断是否扩大')
      result(a,'P ∪ {a} = P   ⇔   −1 ≤ a ≤ 1')
    }
  })),
  adjust('两条开射线并成实轴时能共用端点吗',['右侧射线起点',-2,3,1],['先取补','向左覆盖','检查漏点'],n=>({
    steps:['原集合取到'+String(n).replace('-','负')+'，补集是从这里向右的开射线。','另一条射线只取小于一的数。','起点等于一时两段都漏掉一，大于一还会留下空隙。起点必须小于一。'],
    demo:a=>{
      const X=axis(a,-4,4,-1.06)
      half(a,X(n),1.6,1,false,0,sky)
      half(a,X(1),.37,-1,false,1,gold)
      a.move(a.ring(X(1),.37,.2,.255,n<1?green:red,2,'一是否被覆盖'),2,[X(1),1.6,.2])
      result(a,'(a, +∞) ∪ (−∞, 1) = R   ⇔   a < 1')
    }
  })),
  nested(false),nested(true)
]
