import type { Entry } from './books.ts'
import { adjust,axis,segment,result,signed } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,green,red,gold,range,cream } from './stage.ts'

const word='mathematics'
const read=(n:number)=>String(n).replace('-','负')
export const membershipReviewB:Entry[]=[
  adjust('零能放进空集吗',['试放的整数',-2,2,0],['选数','看空圈','换一个集合'],n=>({
    steps:['数轴上挑出'+read(n)+'，它是一个数。','左圈表示空集，里面没有元素。连零也不能放进去。','右圈只装这个数，它就属于右边的单元素集。空集和只含零的集合也不同。'],
    demo:a=>{
      const X=axis(a,-2,2,1.62)
      const b=bead(a,X(n),2,signed(n),0,gold)
      a.ring(-2,-.55,0,1.02,red,1,'空集')
      a.label('∅',[-2,.8],1,.54)
      a.ring(2,-.55,0,1.02,green,2,'恰有一个元素')
      a.move(b,2,[2,-.55,.25],.4)
      result(a,signed(n)+' ∉ ∅     '+signed(n)+' ∈ {'+signed(n)+'}')
    }
  })),
  adjust('平方小于五的成员检验',['整数',-3,3,-2],['看底边','数方格','对照五格'],n=>{
    const k=Math.abs(n),ok=n*n<5
    return {steps:['取'+read(n)+'，用它到零的距离'+k+'作正方形的边长。','每边有'+k+'个单位，平方是'+k*k+'。','对齐五个金格，'+k*k+(ok?'小于五，属于这个集合。':'大于五，不属于这个集合。')],
      demo:a=>{
        for(const j of range(5))a.box(-1.7+.85*j,-1.45,0,.78,.43,.48,gold,0,'五格标尺')
        bead(a,-3.2+n*.15,1.53,signed(n))
        if(!k)a.ring(0,.5,0,.23,sky,1,'面积是零')
        for(const j of range(k*k)){
          const b=a.box((j%k-1)*.65,1.63-Math.floor(j/k)*.63,0,.58,.55,.4,sky,1,'一个单位面积')
          a.move(b,2,[(j%5-2)*.85,-.83+Math.floor(j/5)*.67,.15],.4)
        }
        a.ring(-3.2+n*.15,1.53,0,.38,ok?green:red,2,'检验结果')
        result(a,'('+signed(n)+')² = '+n*n+(ok?' < ':' > ')+'5')
      }}
  }),
  adjust('代入有序对时谁要乘二',['横坐标',-4,4,2],['定纵坐标','代入','看位置'],x=>{
    const v=x+6,ok=v===3
    return {steps:['纵坐标固定为三，横坐标取'+read(x)+'。','把三乘二，再加横坐标，左边是'+v+'。',ok?'等于三，点在线上，属于解集。':'和三不同，点落在直线外，不属于解集。'],
      demo:a=>{
        const p=plot(a,[-5,5,-2,5])
        p.curve(t=>(3-t)/2,-5,5)
        p.trace(()=>3,-5,x,1,gold)
        p.mark(x,3,1)
        a.ring(p.X(x),p.Y(3),.17,.23,ok?green:red,2,'比较左边与三')
        result(a,'('+signed(x)+', 3)   '+(ok?'∈':'∉')+'   {(x,y) | x + 2y = 3}')
      }}
  }),
  adjust('加一后能否分成四等份',['待检验的数',2014,2021,2017],['加一','看周期','还原整数'],n=>{
    const k=Math.floor((n+1)/4),r=(n+1)%4
    return {steps:['若'+n+'能写成四倍整数减一，加一就得是四的倍数。','加一得'+(n+1)+'，除以四，商'+k+'，余'+r+'。',r?'还有剩余，找不到合适的整数。':'正好分完。取整数'+k+'就能还原这个数。'],
      demo:a=>{
        const X=axis(a,2014,2022,-.92,2)
        for(const m of [2016,2020])a.rod([X(m),-.86,0],[X(m),1.45,0],.049,sky,0,'四的倍数')
        a.move(a.ball(X(n),.37,.21,.22,gold,0,'加一'),1,[X(n+1),.37,.21],.46)
        for(const j of range(4))a.box((j-1.5)*.56,1.81,.18,.49,.47,.41,j<r?red:green,2,'余下 '+r+' 份')
        result(a,(n+1)+' = 4 × '+k+' + '+r)
      }}
  }),
  adjust('数学的英文单词有几种字母',['读到第几个字母',1,11,11],['从左向右','合并重复','列举'],n=>{
    const letters=[...word.slice(0,n)],types=[...new Set(letters)]
    return {steps:['看数学这个英文单词的前'+n+'个字母。','相同的字母落到同一列，每列只保留一颗球。','共'+types.length+'种不同字母。列举集合时，每种只写一次。'],
      demo:a=>{
        letters.forEach((v,i)=>{
          const x=(types.indexOf(v)-(types.length-1)/2)*.96
          const rep=letters.indexOf(v)!==i
          const b=bead(a,(i-(n-1)/2)*.77,1.54,v,0,rep?gold:sky)
          a.move(b,1,[x,rep?.45:-.59,.2],.23)
          if(rep)a.animate(2,t=>{b.scale.setScalar(1-t)})
          else a.ring(x,-.59,.1,.416,green,2,'只计一次',.036)
        })
        result(a,'{ '+types.join(', ')+' }')
      }}
  }),
  adjust('用纵坐标写出整条直线的解',['纵坐标',-1,5,2],['先定一个数','反求另一个数','让参数连续变化'],y=>{
    const x=7-2*y
    return {steps:['方程的右边是七。先给纵坐标取值'+read(y)+'。','七减去纵坐标的两倍，横坐标等于'+read(x)+'。注意数对里横坐标在前。','纵坐标可以取任意实数，所以解集是整条直线上的点，图上只画了一段。'],
      demo:a=>{
        const p=plot(a,[-4,10,-2,6])
        p.mark(0,y,0)
        a.move(a.ball(p.X(0),p.Y(y),.16,.125,gold,0,'解点'),1,[p.X(x),p.Y(y),.16])
        p.project(x,y,1)
        p.curve(t=>(7-t)/2,-4,10,2,sky)
        p.trace(t=>(7-t)/2,-4,10,2,green)
        result(a,'{(7 − 2t, t) | t ∈ R}')
      }}
  }),
  adjust('绝对值能小于零吗',['严格上界',-2,3,0],['折起负半轴','移动上界','截取下方'],n=>({
    steps:['把数轴上每一点到零的距离当作高度，最低点的高度为零。','水平线高度为'+read(n)+'。要找的是图象上严格低于这条线的点。',n<=0?'没有这样的点，解集是空集。':'中间这一段符合，左右端点处恰好相等，都要去掉。'],
    demo:a=>{
      const p=plot(a,[-4,4,-3,4])
      p.curve(Math.abs,-4,4)
      p.trace(Math.abs,-4,0,0)
      p.curve(()=>n,-4,4,1,gold)
      if(n<=0)a.ring(p.X(0),p.Y(0),.2,.22,red,2,'最低处也不满足')
      else interval(a,p.X(-n),p.X(n),p.Y(0),false,false,2,green)
      result(a,'|x| < '+signed(n)+'    '+(n>0?'(−'+n+', '+n+')':'∅'))
    }
  })),
  adjust('两段区间里能选到同一个数吗',['试取整数',-2,5,2],['放到第一段','检查第二段','找公共部分'],n=>({
    steps:['试取'+read(n)+'，'+(n>-2&&n<=3?'落在':'没有落在')+'左开右闭的第一段里。','第二段从二开始，向右无限延伸。这个数'+(n>=2?'也满足':'不满足')+'不小于二的要求。','从二到三，连同两个端点都同时属于这两个区间。'+(n>=2&&n<=3?'这个数就是例子。':'试试二或三。')],
    demo:a=>{
      const X=axis(a,-3,5,-1.14)
      interval(a,X(-2),X(3),1.63,false,true,0,sky)
      segment(a,X(2),4.05,.66,1,gold,'向右无限延伸')
      a.ball(X(2),.66,0,.11,gold,1)
      a.path([[3.8,.84],[4.1,.66],[3.8,.48]],gold,1)
      a.move(a.ball(X(n),1.63,.25,.19,cream,0,'所选的数'),1,[X(n),.66,.25])
      a.rod([X(n),-.85,.17],[X(n),1.89,.17],.028,n>=2&&n<=3?green:red,2,'对齐检查')
      interval(a,X(2),X(3),-.26,true,true,2,green)
      result(a,'A ∩ B = [2, 3]')
    }
  })),
  adjust('含参集合里哪一项等于负三',['代入参数',-9,0,-1],['排除常数','分别求解','代回检查'],n=>{
    const vals=[n-2,n+5,12]
    return {steps:['常数十二不可能等于负三。只看含参数的两项。','参数减二得到负三，参数应为负一。参数加五得到负三，参数应为负八。','代入'+read(n)+'，三项依次为'+vals.map(read).join('、')+'，互不相同，'+(vals.includes(-3)?'确实含负三。':'没有负三。')],
      demo:a=>{
        const X=axis(a,-12,12,-.95,3)
        a.rod([X(-3),-.9,0],[X(-3),1.98,0],.041,gold,0,'目标负三')
        vals.forEach((v,j)=>{
          const x=2.8*(j-1),c=v===-3?green:sky
          a.label(['x − 2','x + 5','12'][j],[x,1.93],0,.47)
          a.move(bead(a,x,1.21,signed(v),1,c),2,[X(v),-.37,.22],.55)
          if(v===-3)a.ring(X(v),-.37,.09,.41,c,2)
        })
        result(a,'x = −1   或   x = −8')
      }}
  })
]
