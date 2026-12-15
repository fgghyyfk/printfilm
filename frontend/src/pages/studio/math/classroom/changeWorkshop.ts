import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,red,green,cream,navy,wood,range,pi } from './stage.ts'
import { disc,round2 } from './roundWorkshop.ts'

function bike(a:Stage){
  const g=a.group(-2.646,.446,0,0,'标价二百元的模型车')
  for(const d of [-1,1]){
    g.add(a.ring(d*.87,-.57,.14,.461,cream,0,'车轮',.082))
    for(const x of [0,d*.44])g.add(a.rod([d*.87,-.57,.14],[x,.21,.14],.046,sky))
  }
  g.add(a.box(0,.203,.13,1.23,.106,.17,sky),a.box(-.512,.34,.13,.45,.155,.28,wood),a.rod([.51,.21,.13],[.32,.807,.14],.057,sky),a.box(.38,.81,.14,.173,.166,.57,gold))
  a.label('原价 200 元',[-2.665,1.92],0,.41)
}
function discount(a:Stage,n:number,save:boolean){
  if(save){
    a.book(-2.46,.4,0,red,0,'原价六十元的书').rotation.x=.92
    a.label('原价 60 元',[-2.46,1.83],0,.424)
  }else bike(a)
  for(const j of range(10)){
    const x=-.43+j*.464
    const tag=a.box(x,.433,0,.422,1.11,.21,j<n?sky:gold,0,'原价的十分之一')
    if(j>=n)a.move(tag,1,[x,1.36,.35])
    if(j<n&&!save)a.move(tag,2,[x,-.548,.16])
    if(j>=n&&save)a.move(a.ball(x,1.36,.47,.126,gold,2,'省下的一份'),2,[x,-.63,.2])
  }
  result(a,save?'省下 60 × '+(10-n)*10+'% = '+(10-n)*6+' 元':'现价 200 × '+n*10+'% = '+n*20+' 元')
}
function coupon(a:Stage,n:number){
  const groups=Math.floor(n/10)
  for(const j of range(n)){
    const x=-3.781+.312*j
    const coupon=a.box(x,1.63,0,.292,.573,.35,j<groups*10&&j%10>=7?gold:sky,0,'十元')
    if(j<groups*10&&j%10>=7)a.move(coupon,1,[x,.56,.24])
    const b=a.box(x,-.697,0,.292,.573,.35,green,2,'七折后付七元')
    a.animate(2,t=>{b.position.x=x-.312*j*.3*t;b.scale.x=1-.3*t})
  }
  for(const i of range(groups))segment(a,-3.931+i*3.12,-.823+i*3.12,.987,1,cream,'每满一百减三十')
  result(a,'满减付 '+(10*n-30*groups)+' 元    七折付 '+7*n+' 元')
}
function coins(a:Stage,x:number,n:number,s:number,c:number,note:string){
  for(const j of range(n)){
    const token=a.drum(x,2.116,0,.459,.194,c,s,note)
    a.animate(s,t=>{token.position.y=2.116-(3.519-.203*j)*Math.min(1,Math.max(0,t*2-j/n))})
  }
}
function interest(a:Stage,years:number,money:number){
  coins(a,-2.869,money,0,sky,'每枚一百元本金')
  a.label(money*100+' 元',[-2.869,1.49],0,.398)
  for(const j of range(years)){
    coins(a,-1.174+j*1.103,money,1,gold,'每枚代表一元利息')
    a.label('第'+(j+1)+'年',[-1.174+j*1.103,1.463],1,.326)
  }
  segment(a,-1.664,-.705+(years-1)*1.103,-1.78,2,green,'利息合计')
  a.label('利息 '+years*money+' 元',[(years-1)*.55-1.174,.967],2,.381)
  result(a,'合计 '+money*(100+years)+' 元')
}
function change(a:Stage,n:number,less:boolean,known:boolean){
  const base=20,changed=base+(less?-1:1)*n
  const x=(i:number)=>-3.51+.245*i
  const y=(i:number)=>i?-.537:1.028
  for(const i of range(2)){
    for(const j of range(i?changed:base)){
      const s=i===Number(known)?0:1
      const c=j>=Math.min(changed,base)?gold:i?sky:green
      a.move(a.box(x(j),y(i)+.71,0,.225,.511,.348,c,s,'每格五个'),s,[x(j),y(i)])
    }
    a.label(i?'现有 '+changed*5:'原有 100',[-2.488,y(i)+.649],i===Number(known)?0:1,.39)
  }
  if(known){
    const b=a.box(x(changed-1),-1.304,.12,.21,.19,.2,cream,2,'对应百分率')
    a.move(b,2,[x(base-1),.328,.24])
    result(a,changed*5+' ÷ '+changed*5+'% = 100')
  }else{
    segment(a,x(base)-.122,x(changed)-.122,.192,2,red,'增减的部分')
    result(a,n*5+' ÷ 100 = '+5*n+'%')
  }
}
function twice(a:Stage,p:number,up:boolean){
  const f=1+(up?1:-1)*p/100
  for(const i of range(3)){
    const w=5.641*[1,f,1-p*p/10000][i]
    const y=1.69-1.42*i
    const roll=a.drum(-3.62,y,.26,.172,.824,[cream,sky,gold][i],i,'卷轴')
    a.move(roll,i,[-3.62+w,y])
    segment(a,-3.62,-3.62+w,y,i,[cream,sky,gold][i],'新基准')
    a.label(String(round2(100*w/5.641)),[3.65,y],i,.335)
  }
  a.box(2.021,.231,-.17,.032,3.84,.146,red,0,'原价')
  result(a,'比原来少 '+round2(p*p/100)+'%')
}
export const changeWorkshop:Entry[]=[
  adjust('几折要付原价的几成',['折数',3,9,8],['原价','折数','实付'],n=>({steps:['把标价二百元的模型车价钱平均分成十份。',n+'折表示支付其中的'+n+'份。','每份二十元，实付'+20*n+'元。'],demo:a=>discount(a,n,false)})),
  adjust('打折买书 · 便宜了多少钱',['折数',4,9,7],['标价','省下','验证'],n=>({steps:['一本书原价六十元。','打'+n+'折，少付原价的百分之'+(10-n)*10+'。','省了'+6*(10-n)+'元，加上付出的'+n*6+'元正好等于原价。'],demo:a=>discount(a,n,true)})),
  ['八五折的小数点在哪里','拆分 把原价四十元平分成二十份，每份是百分之五。','换算 八五折是百分之八十五，对应十七份。','核算 每份两元，十七份合计三十四元。',a=>{
    for(const j of range(20)){
      const x=(j%10-4.5)*.706,y=j<10?1.28:.33
      const b=a.box(x,y,0,.646,.64,.467,j<17?green:gold,0,'每份两元')
      if(j>=17)a.move(b,1,[x,-.893,.22])
      else a.move(a.ball(x,y,.39,.106,cream,2,'付出两元'),2,[x,y+.244,.41])
    }
    result(a,'40 × 85% = 34 元')
  }],
  adjust('每满一百减三十与七折',['原价（十元）',10,24,18],['金额','满减','比较'],n=>({steps:['原价'+10*n+'元，一格十元。','每满一百元减三十元，够减'+Math.floor(n/10)+'次，剩下的部分没有优惠。','七折要付'+n*7+'元。'+(n%10?'这次七折付得更少。':'正好是整百，两种算法一样。')],demo:a=>coupon(a,n)})),
  adjust('本金乘年利率 · 求一年利息',['本金（百元）',3,10,6],['本金','利息','合计'],n=>({steps:['用假设数据计算，本金'+100*n+'元，蓝色每枚一百元。','假设年利率百分之一，一年利息'+n+'元，金色每枚一元。','本金加利息，一共是'+101*n+'元。'],demo:a=>interest(a,1,n)})),
  adjust('单利模型里存期怎样参与计算',['年数',2,5,3],['条件','逐年','本息'],n=>({steps:['假设本金八百元，年利率百分之一。','每年只按原本金计算，连续'+n+'年共计利息'+8*n+'元。','把利息加回本金得到'+(800+8*n)+'元。'],demo:a=>interest(a,n,8)})),
  ['半年怎样用年利率','整年 假设一千元按百分之二的年利率计单利，一年利息二十元。','半年 一年十二个月，半年占二分之一年。','核算 半年利息十元，利率和存期的单位要配套。',a=>{
    a.ring(0,.254,0,1.671,cream,0,'一年')
    for(const j of range(12)){
      const q=pi*j/6
      const p=a.ball(1.43*Math.sin(q),.254+1.43*Math.cos(q),.22,.133,j<6?sky:gold,0,'一个月')
      if(j<6)a.move(p,1,[2.54,.985-j*.348,.18])
    }
    for(const j of range(2))disc(a,0,.254,1.011,2,j?sky:navy,'六个月',j*pi-pi/2,pi-.043)
    result(a,'1000 × 2% × 0.5 = 10 元')
  }],
  ['到期后把利息并入下一期','第一期 假设一千元按年利率百分之二存一年，利息二十元。','再存 下一期本金变成一千零二十元。','第二期 同样按百分之二计一年，利息二十点四元，比第一期多四角。',a=>{
    coins(a,-2.72,10,0,sky,'一千元')
    a.move(a.drum(-1.49,1.32,0,.446,.13,gold,0,'二十元'),1,[-2.72,.623,0],.29)
    a.rod([-1.965,-.372,0],[.117,-.372,0],.047,cream,1,'本息一起转入')
    coins(a,1.327,10,1,green,'原本金')
    a.drum(1.327,.623,0,.445,.127,gold,1,'第一期利息')
    a.move(a.ball(1.327,.869,.28,.158,gold,2,'第二期利息'),2,[3.11,-.243,.39],.616)
    result(a,'1020 × 2% = 20.4 元')
  }],
  ['都多做两千件，增幅一样吗','第一组 第一组计划做一万件，增加两千件是增加百分之二十。','第二组 第二组原计划两万件，多做两千件是增加百分之十。','比较 多做的同样多，原计划越大，增长率越小。',a=>{
    for(const j of range(2)){
      const y=1.24-1.845*j
      for(const k of range(6+5*j)){
        const end=k===5+j*5
        const b=a.box(-3.347+.633*k,y,0,.594,.712,.624,end?gold:sky,j,'两千件')
        if(end)a.move(b,2,[.034,y+(j?.44:-.44),.736])
      }
    }
    result(a,'2 ÷ 10 = 20%    2 ÷ 20 = 10%')
  }],
  adjust('增长率的分母是谁',['新增组数',1,9,4],['原有','现有','增幅'],n=>({steps:['原有一百个零件，每格五个。','新增'+n*5+'个，现有'+(100+n*5)+'个。','增加量除以原有量，增长百分之'+n*5+'。'],demo:a=>change(a,n,false,false)})),
  adjust('减少率和剩余率怎样相加',['取走组数',1,10,5],['原有','取走','合并'],n=>({steps:['原来有一百个积木。','拿走'+5*n+'个，还剩'+(100-5*n)+'个。','减少百分之'+n*5+'，加上剩余的百分之'+(100-n*5)+'，等于百分之一百。'],demo:a=>change(a,n,true,false)})),
  adjust('已知增长后的数量找回原数',['增长（每组5%）',1,8,4],['现量','等份','反求'],n=>({steps:['现在有'+(100+n*5)+'个，比原来增加百分之'+n*5+'。','现在的数量对应原来的百分之'+(100+n*5)+'，其中二十格表示原有量。','现在的数量除以对应的百分率，得到原来的一百个。'],demo:a=>change(a,n,false,true)})),
  adjust('减少之后反推原有量',['减少（每组5%）',1,9,3],['现量','补足','还原'],n=>({steps:['现有'+(100-n*5)+'个，已知减少百分之'+n*5+'。','现在占原来的百分之'+(100-n*5)+'，补回缺少的格数。','现有量除以剩余率，得到原来有一百个。'],demo:a=>change(a,n,true,true)})),
  adjust('先降后涨 · 能回到原价吗',['每次变化百分数',5,35,20],['原价','降价','再涨'],p=>({steps:['设原价一百元。','降百分之'+p+'，变成'+(100-p)+'元。','再涨百分之'+p+'要以降后的价格为准，变成'+round2(100-p*p/100)+'元。'],demo:a=>twice(a,p,false)})),
  adjust('先涨后降 · 换顺序会怎样',['每次变化百分数',5,30,10],['原数','涨价','打折'],p=>({steps:['定原价为一百元。','先涨百分之'+p+'得到'+(100+p)+'元。','再降百分之'+p+'，结果是'+round2(100-p*p/100)+'元。乘法交换律说明调换先后结果不变。'],demo:a=>twice(a,p,true)})),
  ['按成本加一半再打八折','成本 将成本一百元分成十份，按成本的一半加价。','定价 加上五份，标价一百五十元。','折后 按标价的八成卖，实收一百二十元，比成本多两成。',a=>{
    for(const j of range(15)){
      const x=-3.611+.51*j
      const b=a.box(x,.49,0,.478,1.1,.541,j<10?sky:gold,j<10?0:1,'每份十元')
      if(j>=10)a.move(b,1,[x,.49,.36])
      if(j>=12)a.move(b,2,[x,-1.04,.36])
    }
    segment(a,-3.86,1.24,1.474,0,cream,'成本')
    segment(a,-3.86,2.26,-.676,2,green,'折后售价')
    result(a,'150 × 80% = 120 元')
  }],
]
