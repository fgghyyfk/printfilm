import type { Entry } from './books.ts'
import { adjust,axis,result,signed,segment } from './mathLab.ts'
import { bead } from './setLabB.ts'
import { sky,gold,green,cream,red,range } from './stage.ts'

const say=(n:number)=>String(n).replace('-','负')
function pair(inverse:boolean):Entry{
  return adjust(inverse?'正负两列取绝对值再取倒数':'平方表里哪两列可以同时填写',['选取的绝对值',1,3,inverse?2:3],['找相反数','同时运算','比较两列'],n=>({
    steps:['上排从负三排到三，跳过零。配对负'+n+'和正'+n+'。',inverse?'两数的绝对值相同，再取倒数都得到'+['','一','二分之一','三分之一'][n]+'。零不能作分母。':'把两个数各自平方，结果都是'+n*n+'。负数乘以它自身也得到正数。','从两侧往中间看，左右对应的值相等。这六列提供例子，一般结论还要用式子证明。'],
    demo:a=>{
      for(const [i,v] of [-3,-2,-1,1,2,3].entries()){
        const x=(i-2.5)*1.41,k=Math.abs(v),h=inverse?1.67/k:k*k*.19
        bead(a,x,1.78,signed(v),0,k===n?gold:cream)
        const b=a.box(x,-1.37,0,.724,h,.51,k===n?green:sky,1,'输入 '+signed(v))
        a.animate(1,t=>{b.scale.y=t;b.position.y=-1.37+h*t/2})
        a.label(inverse?['','1','½','⅓'][k]:String(k*k),[x,-1.7],1,.318)
      }
      const x=(n-.5)*1.41
      segment(a,-x,x,-1.37+(inverse?1.67/n:n*n*.19),2,gold,'两端同高')
      result(a,inverse?'1 / |−x| = 1 / |x|':'(−x)² = x²')
    }
  }))
}
function sign(k:number):Entry{
  return adjust(['负二在符号表中落在哪一列','零能放进旁边的开区间吗','根号三需要先求小数吗'][k],
    k===2?['被开方数',1,8,3]:k?['原点附近的整数',-1,1,0]:['负整数',-4,-1,-2],['定位输入','按符号分列','取对应值'],n=>{
      const v=k===2?Math.sqrt(n):n,j=Math.sign(v)
      return {steps:[k===2?'根号下是'+n+'，算术平方根是正数，不必先求近似值。':'将'+say(n)+'放到数轴上。负数在左，正数在右。',j<0?'落入负半轴对应的第一列，函数值是负一。':j?'落入正半轴对应的第三列，函数值是一。':'两侧都是开区间，零单独占中间一列，函数值为零。','原题的负二对应负一，零对应零，根号三对应一。'],
        demo:a=>{
          const X=axis(a,-4,4,1.1)
          if(k===1){
            for(const d of [-1,1]){
              segment(a,X(4*d),.15*d,1.1,0,sky,'两侧都不含零')
            }
            a.ring(0,1.1,.22,.15,red,0,'开端点',.025)
            a.ball(0,1.1,.28,.095,gold,1,'单独取零')
          }else{
            segment(a,X(0),X(v),1.1,0,k===2?green:red,k===2?'正向长度为算术平方根':'从零向左')
          }
          const obj=bead(a,X(v),1.78,k===2?'√'+n:signed(n))
          for(const d of [-1,0,1]){
            const x=2.52*d
            a.box(x,-.221,-.31,2.26,.83,.37,d===j?green:cream,1,'按符号分列')
            a.label(['负数','零','正数'][d+1],[x,-.215,0],1,.42,'#172e30')
            bead(a,x,-1.42,signed(d),2,d===j?gold:sky)
          }
          a.move(obj,1,[2.52*j,.469,.24])
          a.ring(2.52*j,-1.42,.18,.437,green,2,'对应函数值')
          result(a,'g('+(k===2?'√'+n:signed(n))+') = '+signed(j))
        }}
    })
}
export const tableSignsB:Entry[]=[
  adjust('输入负一、零和二时怎样查同一列',['输入整数',-2,2,-1],['认准上排','沿列下移','读出结果'],n=>({
    steps:['上排依次是负二、负一、零、一、二。选中'+say(n)+'。','沿同一列向下读，得到'+(n+5)+'。','所以负一对应四，零对应五，二对应七。表格只给出这五组对应。'],
    demo:a=>{
      for(const i of range(5)){
        bead(a,(i-2)*1.59,1.31,signed(i-2))
        bead(a,(i-2)*1.59,-1.18,String(i+3),1,gold)
      }
      a.move(a.ring(1.59*n,1.31,.26,.43,green,1,'同一列'),1,[1.59*n,-1.18,.26])
      a.rod([1.59*n,-.64,0],[1.59*n,.91,0],.064,green,2,'表中对应关系')
      result(a,'g('+signed(n)+') = '+(n+5))
    }
  })),
  adjust('输入里有二就能输出二吗',['检查的输出',2,7,2],['列出输出','查有无对应','区分两行'],n=>({
    steps:['只看输出，表里给了三、四、五、六、七。','检查'+n+'。'+(n===2?'找不到，二不在值域里。':'能找到，对应输入是'+say(n-5)+'。'),'二在输入行，输入二时输出七。不能把两行合起来作为值域。'],
    demo:a=>{
      const X=axis(a,2,7,-.99)
      for(const i of range(5))a.move(bead(a,X(i+3),1.66,String(i+3)),1,[X(i+3),-.36,.24])
      a.ring(X(n),-.36,.17,.436,n===2?red:green,2,'检查有无输出')
      result(a,'值域 {3,4,5,6,7}')
    }
  })),
  pair(false),pair(true),sign(0),sign(1),sign(2)
]
