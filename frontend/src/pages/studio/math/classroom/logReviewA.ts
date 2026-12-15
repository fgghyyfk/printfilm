import type { Entry } from './books.ts'
import { adjust,axis,result,segment } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'


export const logReviewA:Entry[]=[
  adjust('底数真数同时含变量 · 哪三个边界要检查',['自变量的十分数',0,25,10],['底数','真数','交集'],n=>{
    const x=n/10,valid=x>.5&&x<2&&x!==1
    return {steps:['二倍自变量减一是底数，必须大于零且不等于一。自变量应大于二分之一，并且排除一。','真数是二减自变量，必须为正，所以自变量还要小于二。','当前输入'+x+(valid?'，满足全部条件。':x<=.5?'，底数不为正。':x===1?'，底数等于一。':'，真数不为正。')+'绿色部分是最终范围。'],demo:a=>{
      const X=axis(a,0,2.5,-1.23,.5)
      interval(a,X(.5),X(1),1.71,false,false,0,sky)
      interval(a,X(1),X(2.5),1.71,false,true,0,sky)
      interval(a,X(0),X(2),.84,true,false,1,gold)
      for(const [l,r] of [[.5,1],[1,2]])interval(a,X(l),X(r),-.04,false,false,2,green)
      a.move(a.ball(X(x),1.71,.29,.15,valid?green:red,2,'x = '+x),2,[X(x),-.64])
      result(a,'½ < x < 2  且  x ≠ 1')
    }}
  }),
  ['常用对数互为相反数 · 真数会相加为零吗','假设 两个正数的常用对数互为相反数。例如取一百与零点零一。','合并 把两个指数加起来得到零，两个数的积就是十的零次方。','逆推 真数互为倒数，乘积为一。两个正数相加一定大于零。',a=>{
    const X=axis(a,-3,3,-.73)
    for(const d of [-1,1]){
      bead(a,X(2*d),1.3,String(2*d),0,d>0?sky:gold,d>0?'lg 100':'lg 0.01')
      a.label(d>0?'100':'0.01',[X(2*d),1.97],0,.48)
      a.move(a.ball(X(2*d),.53,0,.21,d>0?sky:gold,1,'相反数'),1,[d*.22,.53])
    }
    a.ring(0,-.67,.16,.31,green,2,'和为零')
    result(a,'lg(ab) = 0   ⇒   ab = 1')
  }],
  ['系数怎样移进对数 · 两倍和三倍的差','转换 两倍的以五为底二十五的对数，可以先把二十五写成五的平方。三倍的以二为底六十四的对数也同理。','分组 第一项有两组二，第二项有三组六。先各自乘完，再相减。','方向 从四向左走十八格，到达负十四。底数不同，不可直接把真数相除。',a=>{
    for(const i of range(22)){
      const k=i-4
      a.ball(i<4?-3.3+i*.48:-3.65+k*.41,i<4?1.84:1,0,.18,i<4?sky:gold,0,'一个指数单位')
    }
    for(const j of range(3))segment(a,-3.85+j*2.46,-1.51+j*2.46,.62,1,gold,'一组六')
    for(const j of range(2))segment(a,-3.5+j*.96,-2.61+j*.96,1.5,1,sky,'一组二')
    const X=axis(a,-16,4,-1.08,2)
    a.move(a.ball(X(4),-.67,0,.21,red,2,'减去十八'),2,[X(-14),-.67],.49)
    result(a,'2 × 2 − 3 × 6 = −14')
  }],
  ['嵌套两个以二为底的对数 · 从哪里算起','内圈 十六能排成四行四列，二连乘四次等于十六，因此内层取对数得到四。','外圈 现在外面的真数是四。二连乘两次等于四。','检查 结果是二。内层结果也必须大于零，才可以再取一次对数。',a=>{
    for(const i of range(16))a.box(-3.65+i%4*.66,1.28-Math.floor(i/4)*.66,0,.6,.6,.61,sky,0,'十六个单位')
    for(const i of range(4))a.move(a.ball(-1.5,1.28-i*.66,.28,.26,gold,1,'第一次取对数'),1,[i%2*.76+.14,.68-Math.floor(i/2)*.76])
    for(const d of [-1,1])a.move(bead(a,.5,.3,'2',2,green),2,[3,.3+d*.54])
    result(a,'log₂(log₂16) = log₂ 4 = 2')
  }],
  ['三层对数等于零 · 逐层反解','外层 先把最外层以二为底的对数还原。二的零次方是一，所以中间那层的值为一。','中层 中间以三为底，三的一次幂是三，最里面的对数就等于三。','里层 最内层以四为底，真数等于四的三次方，也就是六十四。逐层代回能得到零。',a=>{
    for(const [i,b] of [2,3,4].entries()){
      const x=(i-1)*2.76
      a.label(b+' ^ '+[0,1,3][i],[x,1.99],i,.49)
      for(const k of range([1,3,64][i]))a.move(a.box(x,1.36,0,.26,.26,.26,[sky,gold,green][i],i,'得到 '+[1,3,64][i]),i,[x+(k%4-1.5)*.36,.62-(Math.floor(k/4)%4)*.36,.36*Math.floor(k/16)])
      a.label(String([1,3,64][i]),[x,-1.38],i,.59)
    }
    result(a,'0 → 1 → 3 → 64')
  }],
  ['只知道二和三的常用对数 · 推出二为底十二的对数','分解 十二等于两个二乘一个三。把二和三的常用对数分别记作甲和乙。','换底 十二的常用对数是两倍甲加乙，再除以底数二的常用对数甲。','拆分 两份甲各得到一个单位，余下乙除以甲，合计约三点五八五。',a=>{
    const scale=6.5/Math.log10(12)
    for(const [i,d] of [2,2,3].entries()){
      const start=-3.25+i*scale*Math.log10(2)
      bead(a,(i-1)*2,1.52,String(d),0,i<2?sky:gold)
      segment(a,start,start+scale*Math.log10(d)-.04,.46,1,i<2?sky:gold,'lg '+d)
    }
    for(const i of range(4))a.rod([-3.25+i*scale*Math.log10(2),-.55,0],[-3.25+i*scale*Math.log10(2),-.1,0],.037,green,2,'一个 lg 2')
    a.label('1          1           1.585',[-.24,-1.17],2,.5)
    result(a,'log₂ 12 = (2a+b)/a = 2 + b/a')
  }],
  ['倒数和代换 · 一个换底式如何变成两个幂','已知 未知数乘以三为底四的对数等于一。于是未知数等于它的倒数，也就是四为底三的对数。','代入 四的这个次幂等于三，换成相反指数就得到三分之一。','相加 把三分成九份三分之一，再加一份，得到三分之十。',a=>{
    a.label('x = 1 / log₃ 4',[0,1.9],0,.52)
    for(const d of [-1,1])a.move(bead(a,1.62*d,1.19,d<0?'4':'3',0,sky),0,[-1.62*d,1.19],d*.34)
    for(const i of range(10))a.move(a.box(i===9?3:-3+(i%3)*1.18,.19-.56*Math.floor((i%9)/3),0,.61,.47,.36,i===9?gold:green,1,'三分之一'),2,[(i-4.5)*.76,-.83])
    result(a,'4^x + 4^(−x) = 3 + ⅓ = 10/3')
  }],
  adjust('增长百分之六点五 · 翻番的整年门槛',['年增长千分数',50,80,65],['建立','解方程','检查'],n=>{
    const b=1+n/1000,f=(x:number)=>b**x,t=Math.LN2/Math.log(b),k=Math.ceil(t)
    return {steps:['取初始值为一，假设年均增长率为千分之'+n+'。翻番就是增长到二。','取对数后，时间等于二的自然对数除以年倍率的自然对数，约为'+t.toFixed(3)+'年。','第'+(k-1)+'年末约为'+f(k-1).toFixed(4)+'倍，仍未达到。按整年算要到第'+k+'年末。'],demo:a=>{
      const g=plot(a,[0,16,0,3.5])
      g.curve(f,0,16,0,sky,'倍率 '+b.toFixed(3))
      g.curve(()=>2,0,16,1,cream,'翻番线');g.trace(f,0,t)
      for(const j of [k-1,k])g.mark(j,f(j),2,j===k?green:red)
      result(a,'t ≈ '+t.toFixed(3)+'    整年 '+k)
    }}
  }),
  adjust('每天相差两个百分点 · 一年后两条轨迹相差几倍',['天数',1,365,365],['变化','相除','累积'],n=>{
    const r=1.01/.99
    return {steps:['从一出发，蓝线每天增加百分之一，金线每天减少百分之一。观察'+n+'天。','两个数量的比值每天都要乘一点零一除以零点九九。','同一起点的比值为一。经过'+n+'天后，前者约是后者的'+(r**n).toFixed(2)+'倍。这是固定倍率的数学假设。'],demo:a=>{
      const g=plot(a,[0,n,0,1.01**n*1.05])
      for(const b of [.99,1.01]){
        const c=b<1?gold:sky
        g.curve(x=>b**x,0,n,0,c,'每日乘 '+b)
        g.trace(x=>b**x,0,n,1,c)
      }
      a.rod(g.point(n,.99**n),g.point(n,1.01**n),.046,green,2,'第 '+n+' 天两端的高度')
      result(a,'(1.01/0.99)^'+n+' ≈ '+(r**n).toFixed(2))
    }}
  }),
  adjust('达到十倍百倍千倍 · 日数怎样取整',['目标中十的指数',1,3,2],['目标','对数','最早'],n=>{
    const u=Math.log10(1.01/.99),t=n/u,k=Math.ceil(t)
    return {steps:['两条轨迹每天分别乘一点零一和零点九九。希望两者的比值至少达到'+10**n+'倍。','取常用对数后，目标变成'+n+'。每天增加一个固定值，所需天数约为'+t.toFixed(3)+'。','天数向上取整得到'+k+'天。前一天的倍率约为'+((1.01/.99)**(k-1)).toFixed(2)+'，还没有达标。'],demo:a=>{
      const g=plot(a,[0,360,0,3.2])
      g.curve(()=>n,0,360,0,cream,'目标的常用对数')
      g.curve(x=>x*u,0,360,1,sky,'每天增加相同的对数值')
      g.trace(x=>x*u,0,t)
      g.project(k,k*u,2,green);g.mark(k,k*u,2,green)
      result(a,'lg 比值 ≥ '+n+'    至少 '+k+' 天')
    }}
  }),
  ['按小时保留七成 · 第一次严格低于五分之一','设定 只讨论抽象的数量变化。初始量为一，每小时保留上一个小时的百分之七十。','门槛 四小时后剩零点二四零一，仍高于零点二。第五小时后剩零点一六八零七。','结论 只在整点比较，第五小时第一次低于五分之一。简化模型不能用来作现实安全判断。',a=>{
    const g=plot(a,[0,7,0,1.1])
    for(const k of range(8))g.mark(k,.7**k,0,sky)
    g.curve(()=>.2,0,7,1,cream,'门槛')
    g.trace(x=>.7**x,0,4);g.trace(x=>.7**x,4,5,2,green)
    a.ring(g.X(5),g.Y(.7**5),.23,.21,green,2,'低于五分之一')
    result(a,'0.7⁵ < 0.2 < 0.7⁴')
  }],
]
