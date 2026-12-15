import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,wood,range,pi } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

export const doorAndMarketB:Entry[]=[
  adjust('门宽必须大于零 · 两个根先过哪道关',['试代竹竿长（尺）',2,12,2],['门宽','门高','条件'],n=>({
    steps:['竹竿比门宽多四尺，试竿长'+n+'尺，门宽为'+(n-4)+'尺。','门高比竿短两尺，得到'+(n-2)+'尺。两条边都要大于零，所以竿长必须超过四尺。','解勾股方程得到二和十。二会让门宽变成负数，只能取十。'+(n===10?'本次两关都通过。':n<=4?'本次长度不合条件。':'本次两边虽为正，却不满足勾股方程。')],
    demo:a=>{
      const x=axis(a,-2,12,-1.12,2)
      a.ball(x(n),1.87,.1,.151,gold,0,'竹竿长 '+n)
      for(const [j,k] of [4,2].entries()){
        const y=1.08-j*.74
        segment(a,x(n-k),x(n),y,j,wood,'比竹竿少 '+k+' 尺')
        a.move(a.ball(x(n),y,.18,.129,n>k?green:red,j,'边长 '+(n-k)),j,[x(n-k),y])
      }
      for(const v of [2,10])a.ring(x(v),-1.12,.2,.221,v===2?red:green,2,'代数根 '+v)
      result(a,'L > 4    (L − 2)(L − 10) = 0')
    }
  })),
  adjust('从水平到斜放 · 竿尖能否碰到门角',['试竿长（尺）',6,12,10],['尺寸','转动','比较'],n=>{
    const w=n-4,h=n-2,d=Math.hypot(w,h),k=.338
    return {steps:['竿长'+n+'尺，根据题意搭一扇宽'+w+'尺、高'+h+'尺的门。','竿的一端抵住左下角，向右上角转动。门对角线长度约'+roundTrig(d)+'尺。','门的对角线长度与竿长相比，'+(n===10?'正好相等，门宽六尺、门高八尺。':d>n?'对角线更长，竿尖还差一点。':'对角线更短，竿尖会伸出门框。')],demo:a=>{
      const x=-w*k/2,y=-1.54
      for(const j of [0,1]){
        a.box(x+j*w*k,y+k*h/2,0,.113,k*h,.2,wood,0,'高 '+h+' 尺')
        a.box(0,y+j*h*k,0,w*k,.105,.2,wood,0,'宽 '+w+' 尺')
      }
      const stick=a.group(x,y,.28,1,'长 '+n+' 尺')
      stick.add(a.rod([0,0,0],[n*k,0,0],.069,gold),a.ball(k*n,0,0,.104,cream))
      a.animate(1,t=>{stick.rotation.z=t*Math.atan2(h,w)})
      a.ring(-x,y+h*k,.25,.189,n===10?green:red,2,'右上门角')
      result(a,w+'² + '+h+'² '+(n===10?'=':d>n?'>':'<')+' '+n+'²')
    }}
  }),
  adjust('凑钱买羊 · 把两次差的钱都补上',['合伙人数',15,27,21],['第一次','改出资','同一价格'],n=>{
    const f=(v:number)=>5*v+45,g=(v:number)=>7*v+3
    return {steps:['假设有'+n+'人。每人出五钱再补四十五钱，能凑到'+f(n)+'钱。','每人改出七钱，只需再补三钱，总额是'+g(n)+'钱。','买的是同一只羊，所以两个总额要相等。每人多出的两钱补足四十二钱的差，需二十一人，羊价150钱。'],demo:a=>{
      for(const [j,[u,v]] of [[5,45],[7,3]].entries()){
        const y=1.36-j*1.53
        for(const i of range(n)){
          const x=-3.65+.037*u*(i+.5)
          const coin=a.drum(x,y,0,.069,.16,j?green:sky,j,'第'+(i+1)+'人出 '+u+' 钱')
          coin.rotation.x=pi/2
          a.move(coin,j,[x,y-.23],.32)
        }
        segment(a,-3.65+.037*u*n,-3.65+.037*(u*n+v),y-.23,j,gold,'还差 '+v+' 钱')
        a.label((n*u+v)+' 钱',[.06,y+.34],j,.39)
      }
      a.rod([1.9,-1.03,0],[1.9,1.53,0],.032,cream,2,'一百五十钱')
      result(a,'5n + 45 = 7n + 3    ⇒    n = 21')
    }}
  }),
  adjust('公共点代回后 · 两条直线会不会重合',['第二个参数',1,4,2],['第一式','第二式','唯一性'],n=>{
    const u=(2*n-3)/(n-1||1)
    return {steps:['已知公共点是一、一。由第一式代入求得第一个参数为一，所以第一条直线的坐标和是二。','第二个参数设为'+n+'，代入点得到一加'+n+'，应等于三。','第二个参数必须取二。此时斜率分别为负一与负二分之一，公共点唯一。'+(n===1?'当前两线平行。':n===2?'当前正好符合。':'当前交点横坐标约为'+roundTrig(u)+'，不符。')],demo:a=>{
      const g=plot(a,[-1,4,-2,4])
      g.curve(x=>2-x,-1,4);g.mark(1,1,0)
      g.curve(x=>(3-x)/n,-1,4,1,green);g.trace(x=>(3-x)/n,-1,1)
      if(n===1)a.rod(g.point(1,1),g.point(1,2),.049,red,2,'相差一')
      else a.ring(g.X(u),g.Y(2-u),.19,.197,n===2?green:red,2,'交点')
      result(a,'a = 1    b = 2    A ∩ B = {(1, 1)}')
    }}
  }),
  ...[false,true].map((oval):Entry=>adjust(oval?'椭圆与直线 · 如果除以纵坐标会漏掉哪一点':'圆上两对坐标 · 负二和一点二如何回代',['选择第一组或第二组',1,2,1],['代入','选根','检验'],n=>{
    const pts=oval?[[-2,0],[1,1.5]]:[[-3,-2],[3.4,1.2]]
    const [x,y]=pts[n-1]
    return {steps:[oval?'把横坐标换成两倍纵坐标减二。代入椭圆并整理，得到纵坐标乘两倍纵坐标减三等于零。':'横坐标等于两倍纵坐标加一。代入圆并整理，得到纵坐标加二乘五倍纵坐标减六等于零。','选纵坐标'+y+'，代入直线后横坐标必须取'+x+'。'+(oval?'如果除以纵坐标，零这一根就会丢掉。':''),oval?'三倍横坐标平方加四倍纵坐标平方等于十二。两组都是解。':'横纵坐标平方和等于十三。两个交点均满足方程组。'],demo:a=>{
      const s=oval?.92:.508,c=oval?-2:1
      const p=(u:number,v:number)=>[s*u,.18+s*v,.12]
      const r=oval?2:Math.sqrt(13)
      a.path(range(129).map(i=>p(r*Math.cos(i*pi/64),(oval?Math.sqrt(3):r)*Math.sin(i*pi/64))),sky,0,.043,oval?'椭圆':'圆')
      a.rod(p(-4,(-4-c)/2),p(oval?2.3:4,((oval?2.3:4)-c)/2),.035,green,1,'横坐标减两倍纵坐标为 '+c)
      a.move(a.ball(s*c,.18,.19,.126,gold,1,'当前坐标'),1,p(x,y))
      for(const [u,v] of pts)a.ring(s*u,.18+s*v,.22,u===x?.211:.132,u===x?gold:cream,2,'公共点 '+u+'，'+v,.033)
      result(a,'('+x+', '+y+')    '+(oval?'3x² + 4y² = 12':'x² + y² = 13'))
    }}
  })),
  adjust('两张清单 · 为什么单价可变而价差固定',['签字笔单价（元）',1,3,2],['价差','试价','回查'],n=>{
    const binder=n+6,book=8-2*n
    return {steps:['第二张清单乘五，第一张乘三再相减。多十四个活页夹，少十四支笔，多花八十四元。夹子比笔贵六元。','例如笔价'+n+'元，夹子'+binder+'元。代回得到练习本每个'+book+'元。','核对两单，合计仍是五十二元和四十八元。可以有多组正单价，夹子与笔的差却固定。'],demo:a=>{
      for(const [j,counts] of [[5,2,8],[3,4,2]].entries()){
        let left=-3.67
        for(const [i,v] of [book,binder,n].entries()){
          const end=left+.138*counts[i]*v
          segment(a,left,end,1.31-j*1.45,j,[sky,gold,green][i],counts[i]+' 件共 '+counts[i]*v+' 元')
          a.label(String(counts[i]*v),[(left+end)/2,1.72-j*1.45],j,.31)
          left=end
        }
        a.ring(left,1.31-j*1.45,.15,.151,cream,2,'总价 '+(j?48:52)+' 元',.033)
      }
      a.label('练习本    活页夹    签字笔',[0,-1.04],2,.38)
      result(a,binder+' − '+n+' = 6 元')
    }}
  }),
  adjust('保持体积不变 · 还剩哪种底面能做成原题框架',['底面一边（厘米）',10,18,15],['底面积','表面积','棱长'],n=>{
    const w=180/n,A=360+20*(w+n),L=4*(n+w+10)
    return {steps:['高十厘米，体积一千八百立方厘米。底面积为一百八十，给一边取'+n+'厘米，另一边约为'+roundTrig(w)+'厘米。','上下面积共三百六十，侧面积等于底面周长乘高。当前表面积约'+roundTrig(A)+'平方厘米。','题目要求表面积九百，所以底面长宽和必须是二十七。'+(n===12||n===15?'当前相符。':'当前不符。')+'原题十二条棱共148厘米。'],demo:a=>{
      const frame=a.group(0,.16,0,0,'底面长宽可交换')
      frame.rotation.set(.39,-.47,0)
      const dims=[n,10,w].map(v=>v*.102)
      const [b,h,d]=dims
      frame.add(a.box(0,-h,0,b*2,.04,d*2,sky,0,'底面一百八十'))
      for(const sign of [-1,1]){
        const face=a.box(sign*b,0,0,.04,h*2,d*2,green,0,'侧面积 '+roundTrig(10*w))
        const front=a.box(0,0,sign*d,b*2,h*2,.04,gold,0,'侧面积 '+10*n)
        frame.add(face,front)
        for(const part of [face,front])a.animate(1,t=>{part.scale.y=t;part.position.y=h*(t-1)})
      }
      for(const j of range(3))for(const r of [-1,1])for(const t of [-1,1]){
        const p=(s:number)=>dims.map((v,i)=>v*(i===j?s:i===(j+1)%3?r:t))
        const edge=a.rod(p(-1),p(1),.045,cream,0,'棱长 '+roundTrig(dims[j]/.102))
        frame.add(edge);a.animate(2,u=>{edge.scale.y=u})
      }
      a.animate(2,t=>{frame.rotation.y=-.47+1.16*t})
      result(a,'S ≈ '+roundTrig(A,2)+' cm²     L ≈ '+roundTrig(L,2)+' cm')
    }}
  })
]
