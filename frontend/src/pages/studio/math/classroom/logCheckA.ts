import { type Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { plot } from './functions.ts'
import { sky,gold,green,red,cream,range } from './stage.ts'
import { roundTrig } from './unitPointA.ts'

const {log,log10}=Math
function expansion(title:string,powers:number[],y:number,z:number,rule:string,label:string):Entry{
  return adjust(title,['正数代入第一项',1,6,2],['正数条件','拆分','回代'],x=>{
    const args=[x,y,z],values=args.map((v,i)=>v**powers[i]),product=values.reduce((a,b)=>a*b,1)
    return {steps:['三个字母都取正数，依次代入'+x+'、'+y+'和'+z+'。','先把乘积拆成和、商拆成差。'+rule,'合并前真数约为'+roundTrig(product)+'，各段带方向的长度相加，常用对数约为'+roundTrig(log10(product),4)+'。'],demo:a=>{
      const X=(v:number)=>v*1.76-.86
      let total=0
      for(const [i,v] of values.entries()){
        const t=log10(v),u=X(total),w=X(total+t),h=1.66-.76*i,c=[sky,gold,red][i]
        a.rod([X(-1.32),h,0],[X(2.48),h,0],.017,cream,0,'对数刻度')
        segment(a,u,w,h,i,c,'第'+(i+1)+'个对数项')
        a.move(a.ball(u,h,.18,.102,c,i,'带符号贡献 '+roundTrig(t)),i,[w,h])
        a.label(String(roundTrig(t)),[(u+w)/2,h+.32],i,.33)
        if(i<2)a.rod([w,h,0],[w,h-.76,0],.021,cream,i,'首尾相接')
        total+=t
      }
      a.rod([X(0),-1.26,0],[X(0),1.99,0],.023,green,0,'零')
      segment(a,X(0),X(total),-.94,2,green,'总和')
      a.ball(X(total),-.94,.14,.127,green,2,'合并后的对数')
      result(a,label)
    }}
  })
}
function reciprocal(a:Stage,base:number,e:number,reverse:boolean){
  const y=base**e
  const L=Math.min(-.7,e-.65),R=Math.max(.72,e+.21),H=Math.max(1.3,base**R)
  const g=plot(a,[L,R,0,H])
  g.curve(t=>base**t,L,R)
  const P=g.point(e,y),start=reverse?g.point(0,y):g.point(e,0),finish=reverse?g.point(e,0):g.point(0,y)
  a.rod(start,P,.033,sky,0,reverse?'已知真数':'已知指数')
  const dot=a.ball(start[0],start[1],.15,.132,gold,1,'交换读图方向')
  a.move(dot,1,[P[0],P[1],.15])
  a.rod(P,finish,.044,green,2,'反向读取')
  a.ring(finish[0],finish[1],.14,.154,green,2,'要找的数')
  result(a,roundTrig(base)+' ^ ('+roundTrig(e)+') ≈ '+roundTrig(y))
}
function logs(a:Stage,base:number,u:number,v:number,diff:boolean){
  const b=log(base),p=log(u)/b,q=(diff?-1:1)*log(v)/b
  const X=axis(a,-4,4,-1.27)
  for(const [j,x,y] of [[0,0,p],[1,p,p+q],[2,0,p+q]]){
    const h=1.65-j*.96,c=[sky,gold,green][j]
    segment(a,X(x),X(y),h,j,c,'对数的有向长度')
    a.move(a.ball(X(x),h,.16,.12,c,j,'终点 '+roundTrig(y)),j,[X(y),h])
    a.rod([X(y),h,0],[X(y),-1.27,0],.019,cream,j,'对准刻度')
  }
  if(diff)a.path([[X(p+q)+.12,1.04],[X(p+q),.88],[X(p+q)-.12,1.04]],red,1,.038,'减去分母的对数')
  result(a,(diff?'log(u/v)':'log(uv)')+' ≈ '+roundTrig(p+q)+'    底数 '+roundTrig(base))
}
export const logCheckA:Entry[]=[
  expansion('三个正因数的常用对数 · 三段都向右吗',[1,1,1],3,4,'每个因数贡献一次对数，因数为一时这段长度为零。','lg x + lg y + lg z'),
  expansion('平方留在分子 · 末项为何向左',[1,2,-1],3,4,'第二个因数的平方提出二，分母项取负。','lg x + 2 lg y − lg z'),
  expansion('立方除以平方根 · 减掉半段',[1,3,-.5],3,16,'立方给出三倍，分母的平方根给出负二分之一倍。','lg x + 3 lg y − ½ lg z'),
  expansion('根号留在分子 · 分母里的两项都变号',[.5,-2,-1],2,4,'分子的平方根贡献半段，分母的平方项与一次项分别减去两段和一段。','½ lg x − 2 lg y − lg z'),
  adjust('零次幂改写对数 · 哪一个数是零',['底数',2,7,3],['幂','对应','验证'],n=>({
    steps:['底数为'+n+'，正且不等于一。指数为零时，幂等于一。','把幂的结果一作为真数，指数零才是对数值。','从曲线高度一读回横坐标零。不能把零放入真数位置。'],demo:a=>{
      const g=plot(a,[-1.4,1.2,0,9])
      g.curve(x=>n**x,-1.4,1.1)
      a.move(a.ball(g.X(1),g.Y(n),.19,.13,gold,1,'从一次幂退回'),1,[g.X(0),g.Y(1)])
      a.ring(g.X(0),g.Y(1),.13,.192,green,2,'零次幂')
      result(a,'log 底 '+n+'    真数 1    值 0')
    }
  })),
  adjust('四的负整数次幂 · 分母出现在哪里',['指数的绝对值',1,5,3],['连除','真数','指数'],n=>({
    steps:['一连续除以四，共除'+n+'次。分母是四的正'+n+'次幂。','结果是'+4**n+'分之一，真数仍然为正。','以四为底，对数是负'+n+'。例如六十四分之一的对数是负三。'],demo:a=>{
      for(const i of range(n)){
        const x=-3.4+i*1.66
        for(const j of range(4))a.box(x+(j%2)*.43,.28+.43*Math.floor(j/2),0,.4,.4,.25,j?sky:gold,0,'四等分')
        a.move(a.ball(x,.28,.37,.101,green,1,'保留四分之一'),1,[x,-.52])
        a.label('1/'+4**(i+1),[x,-1],2,.34)
      }
      segment(a,-3.72,-3.72+n*1.43,-1.48,2,green,'连续等分次数')
      result(a,'4^(−'+n+') = 1/'+4**n)
    }
  })),
  adjust('十的平方与常用记号 · 回到原题的底数',['底数',2,10,10],['平方','互换','简称'],n=>({
    steps:['底数'+n+'，平方是'+n*n+'。','改写成对数式，真数取'+n*n+'，对数值为二。',n===10?'底数十可以用常用对数记号省写。':'这里底数不是十，不能直接写成常用对数。'],demo:a=>reciprocal(a,n,2,false)
  })),
  adjust('自然底的未知指数 · 给定高度反查',['真数',10,30,25],['读高度','取自然对数','核对'],n=>({
    steps:['自然常数的某次幂为'+n+'。从纵轴的这个高度画水平线。','交点的横坐标就是'+n+'的自然对数，约为'+roundTrig(log(n))+'。','把未舍入的指数代回，幂运算恢复原来的真数。'],demo:a=>reciprocal(a,Math.E,log(n),true)
  })),
  adjust('七为底的小真数 · 对数写成指数式',['三分之几',1,2,1],['分数','指数','符号'],n=>({
    steps:['真数是三分之'+n+'，约为'+roundTrig(n/3)+'。','以七为底的对数等于未知数，就表示七的这个次幂等于所给分数。','真数在零和一之间，七大于一，未知指数为负。'],demo:a=>reciprocal(a,7,log(n/3)/log(7),false)
  })),
  adjust('常用对数反写 · 小数怎样成为幂的结果',['真数的十分数',1,9,3],['底数','位置','验证'],n=>({
    steps:['常用对数的底数为十，真数为'+n/10+'。','未知数是指数，十的这个次幂等于'+n/10+'。','对数值约为'+roundTrig(log10(n/10))+'。把纵坐标和横坐标对调来读，能检验改写。'],demo:a=>reciprocal(a,10,log10(n/10),false)
  })),
  adjust('自然对数反写 · 根式放回等号右边',['根号内正整数',2,8,3],['底数','还原','估计'],n=>({
    steps:['给出根号'+n+'的自然对数。底数是自然常数。','自然常数的这个次幂等于根号'+n+'。','指数也等于原整数的自然对数的一半，约为'+roundTrig(log(n)/2)+'。'],demo:a=>reciprocal(a,Math.E,log(n)/2,false)
  })),
  adjust('任意合法底数 · 二与二分之一怎样抵消',['底数的二倍',3,9,4],['互逆','长度','结论'],n=>({
    steps:['取底数'+n/2+'，把二和它的倒数分别放在真数位置。','两段长度大小相等，方向相反。对数相加相当于真数相乘。','积为一，对数相加为零。对所有正且不为一的底数都成立。'],demo:a=>logs(a,n/2,2,.5,false)
  })),
  adjust('十八与二的同底对数之差 · 整数指数',['商是三的几次幂',1,3,2],['同底','合并','指数'],n=>({
    steps:['两个对数都以三为底，真数为'+2*3**n+'与二。','相减后把真数相除，得到'+3**n+'。','这是三的'+n+'次幂，故差为'+n+'。'],demo:a=>logs(a,3,2*3**n,2,true)
  })),
  adjust('四分之一与二十五 · 商等于小数',['分母',2,6,4],['减法','合并','比较'],n=>({
    steps:['取'+n+'分之一的常用对数，减去二十五的常用对数。','真数相除得到'+(n*25)+'分之一。','结果约为'+roundTrig(-log10(n*25))+'。分母选四时，刚好是十的负二次幂的对数。'],demo:a=>logs(a,10,1/n,25,true)
  })),
  adjust('两项自然对数相加 · 反求正数',['第二个真数',1,6,3],['条件','同底','还原'],n=>({
    steps:['未知正数的自然对数，等于二与'+n+'的自然对数之和。','同底相加，真数相乘。','自然对数严格递增，只有同一个真数才能给出相同结果，所以未知数为'+2*n+'。'],demo:a=>logs(a,Math.E,2,n,false)
  })),
  adjust('半倍对数减一项 · 先开方再相除',['分母',1,6,4],['提出幂','还原商','核对'],n=>({
    steps:['用二为底，四的对数乘一半等于根号四的对数。','再减去'+n+'的对数。将真数二除以'+n+'。','未知真数约为'+roundTrig(2/n)+'。换成别的合法公共底数，真数不变。'],demo:a=>logs(a,2,2,n,true)
  })),
  adjust('换底分母的方向 · 几为底四的对数',['底数',2,6,3],['换底','倍数','校准'],n=>({
    steps:['取'+n+'为底，四为真数，用常用对数换底。','分子是四的常用对数，即二的常用对数的两倍。分母是底数的常用对数。','结果约为'+roundTrig(log(4)/log(n))+'。底数取三时也可核对二为底三的对数约为1.585，两者相乘得二。'],demo:a=>reciprocal(a,n,log(4)/log(n),true)
  })),
  adjust('三除以二的常用对数 · 两个已知量相减',['分母',1,5,2],['已知','减法','结果'],n=>({
    steps:['把三除以'+n+'的常用对数拆成差。','分子三的常用对数在前，减去分母的常用对数。','结果约为'+roundTrig(log10(3/n))+'。分母超过三，差就变成负数。'],demo:a=>logs(a,10,3,n,true)
  })),
  adjust('三的对数次幂 · 函数代入与互逆',['正整数真数',1,7,2],['输入','同底','输出'],n=>({
    steps:['向以三为底的指数函数输入三为底、真数为'+n+'的对数。','对数给出的指数正是使幂等于真数的那个数。','所以函数输出为'+n+'。一般地，真数必须为正。'],demo:a=>{
      const g=plot(a,[-.3,2,0,9])
      g.curve(x=>3**x,-.3,2)
      g.trace(x=>3**x,0,log(n)/log(3))
      a.rod(g.point(0,n),g.point(1.98,n),.032,green,2,'返回真数')
      result(a,'3^(log₃ '+n+') = '+n)
    }
  }))
]
