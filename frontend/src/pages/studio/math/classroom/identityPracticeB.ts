import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const identityPracticeB:Entry[]=[
  adjust('对调两段位移 · 终点为什么保持不变',['第二个位移',-4,4,-2],['先蓝后黄','先黄后蓝','比较'],n=>({
    steps:['从零先向右走三，再走有向位移'+n+'。终点是'+(3+n)+'。','把顺序对调，先走'+n+'，再向右走三。中途位置可以不同。','两次都停在'+(n+3)+'。实数加法满足交换律，所以不论取什么实数，交换两个加数的等式恒成立。'],
    demo:a=>{
      const x=axis(a,-4,7,-1.26)
      for(const [j,m] of [3,n].entries()){
        const y=1.73-j*1.44
        if(m)segment(a,x(0),x(m),y,j,j?gold:sky,'第一段 '+m)
        if(m!==3+n)segment(a,x(m),x(3+n),y-.49,j,j?sky:gold,'第二段 '+(3+n-m))
        a.rod([x(m),y,0],[x(m),y-.49,0],.026,cream,j,'中途位置')
      }
      a.rod([x(3+n),1.24,.15],[x(3+n),-1.26,.15],.031,green,2,'共同终点')
      result(a,'3 + ('+n+') = ('+n+') + 3 = '+(3+n))
    }
  })),
  adjust('三个数不调换位置 · 移动括号改变了什么',['中段长度',1,5,3],['前两段','后两段','总长'],n=>({
    steps:['按二、'+n+'、三的次序排三段。先把前两段合成'+(2+n)+'，再加三。','重新分组，前后次序不变，后两段先得到'+(n+3)+'，再与二相加。','这样得到的两个总长都为'+(n+5)+'。实数加法结合律允许改变分组，不必改变顺序。'],
    demo:a=>{
      const x=(v:number)=>-.35*(n+5)+.7*v
      for(const j of [0,1]){
        const y=1.51-j*1.54
        for(const [k,w] of [2,n,3].entries()){
          const l=[0,2,2+n][k]
          segment(a,x(l),x(l+w),y,j,[sky,gold,green][k],'长度 '+w)
        }
        const l=j?2:0,r=j?n+5:n+2
        a.path([[x(l),y-.2],[x(l),y-.43],[x(r),y-.43],[x(r),y-.2]],cream,j,.03,'先相加的两段')
        a.label(String(r-l),[(x(l)+x(r))/2,y-.76],j,.32)
      }
      for(const v of [0,n+5])a.rod([x(v),-.77,0],[x(v),1.96,0],.03,cream,2,'对齐')
      result(a,'(a + b) + c = a + (b + c)')
    }
  })),
  adjust('因式里有根号二 · 相乘后为什么不再有根号',['代入第二个数',1,4,2],['平方差','交叉项','还原'],n=>{
    const w=Math.SQRT2*n
    return {steps:['取第一个数为六，第二个数为'+n+'，第二个数再乘根号二。用两个数的和去乘它们的差。','中间两项大小相等，约为'+roundTrig(6*w)+'，符号相反，所以抵消。','根号二的平方为二。留下三十六减'+2*n*n+'，得到'+(36-2*n*n)+'。一般情形正是平方差恒等式。'],demo:a=>{
      const d=w*.5
      a.box(-2.13,.19,0,3,3,.16,sky,0,'第一个数的平方')
      a.box(-.63-d/2,1.69-d/2,.21,d,d,.21,red,0,'第二个数平方的两倍')
      for(const j of [-1,1]){
        const b=a.box(2,.21+j*.86,.17,3,d*.47,.19,j>0?gold:green,1,'交叉项约 '+roundTrig(j*6*w))
        a.animate(2,t=>{b.position.y=.21+j*.86*(1-t);b.scale.setScalar(1-t)})
      }
      a.ring(-.63-d/2,1.69-d/2,.37,d*.32,cream,2,'扣掉 '+2*n*n)
      result(a,'(x − √2 y)(x + √2 y) = x² − 2y²')
    }}
  }),
  adjust('二倍平方等于九 · 开方和除二有先后',['选负根或正根',1,2,2],['同除','开方','回查'],n=>{
    const r=(n===1?-1:1)*3/Math.SQRT2
    return {steps:['二倍输入平方减九等于零。移项再同除以二，先得到平方为四点五。','正负两支都是解，分别为正负二分之三倍根号二。当前选择约'+roundTrig(r,5)+'。','把精确值平方再乘二，返回九。不能先开九的平方根再直接除以二。'],demo:a=>{
      const g=plot(a,[-3,3,-2,10]);g.curve(x=>x*x,-3,3)
      g.curve(()=>4.5,-3,3,1,green,'目标四点五');g.trace(x=>x*x,0,r)
      for(const v of [r,-r])a.ring(g.X(v),g.Y(4.5),.21,v===r?.228:.138,v===r?gold:cream,2,'根 '+roundTrig(v),.03)
      result(a,'2x² = 9    ⇒    x = ±3√2 / 2')
    }}
  }),
  adjust('加一乘减二 · 两个因式要同时为零吗',['检验整数',-3,4,-1],['左因式','右因式','合并'],n=>({
    steps:['第一个括号为输入加一。代入'+n+'得到'+(n+1)+'，它在负一处为零。','第二个括号为输入减二，得到'+(n-2)+'，它在二处为零。','乘积是'+(n+1)*(n-2)+'。有一个因式为零就够了，所以负一和二都要保留。'],
    demo:a=>{
      const g=plot(a,[-3,4,-6,6])
      g.curve(x=>x+1,-3,4,0,sky,'第一个因式');g.mark(n,n+1,0,sky)
      g.curve(x=>x-2,-3,4,1,green,'第二个因式');g.trace(x=>x-2,-3,n)
      for(const r of [-1,2])a.ring(g.X(r),g.Y(0),.19,.166,gold,2,'一个因式为零')
      result(a,'(x + 1)(x − 2) = 0    S = {−1, 2}')
    }
  })),
  adjust('两边都有输入作因数 · 约掉会丢掉哪个点',['试代整数',-2,4,0],['平方','两倍','比较'],n=>({
    steps:['左边是输入的平方。取'+n+'，平方为'+n*n+'。','右边是输入的两倍，得到'+2*n+'。交点要求两边相等。','先移项，再提取输入，得到零和二两个解。直接同除以输入会漏掉零这个解。'],
    demo:a=>{
      const g=plot(a,[-2.5,4.5,-5,17])
      g.curve(x=>x*x,-2,4);g.trace(x=>x*x,-2,n,0)
      g.curve(x=>2*x,-2,4,1,green);g.mark(n,2*n,1)
      for(const r of [0,2])a.ring(g.X(r),g.Y(2*r),.22,.202,r===0?red:cream,2,r===0?'不能除掉的零根':'另一根二')
      result(a,'x² = 2x    ⇔    x(x − 2) = 0')
    }
  }))
]
