import type { Entry } from './books.ts'
import { type Stage,adjust,axis,result,segment } from './mathLab.ts'
import { range,sky,green,gold,blue,cream,red,wood,pi } from './stage.ts'

function column(a:Stage,x:number,y:number,h:number,s:number,c:number,name:string,w=.78){
  const bar=a.box(x,y,0,w,h,.62,c,s,name)
  a.animate(s,t=>{bar.position.y=y+t*h/2;bar.scale.y=t})
  return bar
}
function schools(a:Stage,n:number){
  for(const i of range(2)){
    const x=i?2:-2,h=i?n/250:3.2,share=i?.54:.48
    column(a,x,-1.41,h,0,blue,'全校学生',1.56)
    column(a,x,-1.41,h*share,1,gold,'男生',1.56).position.z=.34
    a.label(i?'54%':'48%',[x,-.92,.92],1,.46)
    a.label((i?Math.round(n*.54):384)+' 人',[x,h-1.01],2,.49)
  }
  result(a,'800 × 48% '+(n*.54>384?'<':'>')+' '+n+' × 54%')
}
function chicks(a:Stage,n:number){
  for(const i of range(20)){
    const x=(i%5-2)*1.42,y=1.86-.96*Math.floor(i/5)
    const egg=a.ball(x,y,0,.35,cream,0,'每个蛋代表五个')
    if(i<n){
      a.move(a.ball(x,2.39,0,.34,red,1,'未孵出'),1,[x,y,.14])
    }else{
      a.animate(2,t=>egg.scale.setScalar(1-t))
      const bird=a.group(x,y,0,2,'孵出的小鸡')
      bird.add(a.ball(0,-.11,0,.28,gold),a.ball(.16,.16,0,.225,gold),
        a.ball(.21,.23,.19,.047,blue),a.ball(.38,.13,.04,.068,red))
      a.animate(2,t=>bird.rotation.y=.42*Math.sin(3*pi*t+i))
    }
  }
  result(a,'100 × (1 − '+n*5+'%) = '+(100-5*n)+' 只')
}
function change(a:Stage,n:number,down:boolean){
  const first=100+(down?-n:n),last=+(first*(1-n/100)).toFixed(2)
  for(const [i,v] of [100,first,last].entries()){
    const x=2.57*(i-1)
    column(a,x,-1.41,v*.023,i,[blue,gold,green][i],'第'+(i+1)+'次记录')
    a.label(String(v),[x,v*.023-1],i,.48)
    if(i)a.rod([x-2.57,(i===1?100:first)*.023-1.41,.45],[x,v*.023-1.41,.45],.042,cream,i,'价格变化')
  }
  result(a,down?'实际下降 '+ +(100-last).toFixed(2)+'%':'最后是原价的 '+last+'%')
}
function cube(a:Stage){
  const w=.74
  for(const i of range(5))for(const j of range(4))for(const k of range(3)){
    const x=(i-2)*w,y=.33+(j-1.5)*w,z=(k-1)*w
    const keep=i<3&&j<3
    const block=a.box(x,y,z,.71,.71,.71,keep?sky:wood,0,keep?'保留部分':'锯下的部分')
    if(!keep)a.move(block,1,[x+(i>=3?1.89:0),y+(j>=3?.71:0),z])
    else a.animate(2,t=>{block.position.x=x-t;block.rotation.y=t*pi/2})
  }
  result(a,'(60 − 27) ÷ 60 = 55%')
}
function discount(a:Stage,n:number){
  const reduced=n-Math.floor(n/100)*30
  for(const i of range(Math.floor(n/100))){
    const x=-3.72+1.86*i
    segment(a,x,x+1.8,1.76,0,sky,'整百')
    a.move(a.box(x+1.53,1.76,.22,.54,.18,.24,red,1,'减三十'),1,[x+1.53,2.24])
  }
  if(n%100)segment(a,-3.72+1.86*Math.floor(n/100),-3.72+.0186*n,1.76,0,cream,'未满一百不减')
  for(const [i,v] of [reduced,n*.7].entries()){
    segment(a,-3.72,-3.72+v*.0186,.61-i*1.69,i+1,i?green:gold,i?'打七折':'满减')
    a.label((i?'七折 ':'满减 ')+ +v.toFixed(1)+' 元',[-2.33,1.08-i*1.69],i+1,.42)
  }
  result(a,n%100?'七折少付 '+ +(reduced-.7*n).toFixed(1)+' 元':'刚好整百，两种优惠相同')
}
function slice(a:Stage,x:number,y:number,r:number,start:number,p:number,s:number,c:number,note:string){
  const arc=a.solid(new a.T.CylinderGeometry(r,r,.22,84,1,false,2*pi*start,2*pi*p),c,[x,y,0],s,note)
  arc.rotation.x=pi/2
  a.animate(s,t=>arc.scale.set(t,1,t))
  return arc
}
function wheel(a:Stage,n:number,day:boolean){
  const f=day?n/24:n/100,total=day?24:2000
  a.ring(-1.68,.39,0,1.91,cream,0,day?'一天':'全部预算')
  for(const i of range(day?24:20)){
    const angle=i*2*pi/(day?24:20)
    a.ball(-1.68+1.91*Math.sin(angle),.39+1.91*Math.cos(angle),0,.06,cream,0,'等分刻度')
  }
  slice(a,-1.68,.39,1.84,0,f,1,gold,'所求部分')
  slice(a,-1.68,.39,1.84,f,1-f,2,blue,'其余')
  a.label(+(f*100).toFixed(2)+'%',[1.82,1.39],1,.63)
  a.label(+(f*360).toFixed(1)+'°',[1.82,.14],2,.63)
  result(a,day?'24 × '+ +(f*100).toFixed(2)+'% = '+n+' h':total+' × '+n+'% = '+20*n+' 元')
}
function books(a:Stage){
  const data=[4,8,14,9,5]
  for(const [i,v] of data.entries()){
    const x=1.61*(i-2)
    column(a,x,-1.09,.21*v,0,blue,'分组人数')
    a.label((i*2)+(i===4?'+':'–'+(i+1)*2),[x,-1.54],0,.35)
    a.label(''+v,[x,-.72+.21*v],0,.41)
  }
  for(const x of [-.79,.79])a.rod([x,-1.21,0],[x,2.27,0],.047,gold,1,'左端计入，右端不计')
  column(a,0,-1.09,.21*14,2,green,'四小时到不足六小时').position.z=.21
  result(a,'4 ≤ 时长 < 6    14 人，占 35%')
}
const scores=[80,126,90,108,110,132,120,90,102,98]
function rank(a:Stage,n:number,ties:boolean){
  const sorted=[...scores].sort((a,b)=>b-a)
  const target=sorted[n-1]
  const used=new Set<number>()
  for(const [i,v] of scores.entries()){
    const j=sorted.findIndex((q,k)=>q===v&&!used.has(k))
    used.add(j)
    const x=.8*(i-4.5),dest=.8*(j-4.5),y=(v-60)*.045
    const bar=a.box(x,-1.51+y/2,0,.56,y,.54,blue,0,v+' 次')
    const tag=a.label(''+v,[x,-1.22+y],0,.32)
    a.move(bar,1,[dest,-1.51+y/2,(i%3)*.07])
    a.move(tag,1,[dest,-1.22+y],i%2?.42:-.42)
    if(v>=target)column(a,dest,-1.51,y,2,v===target?gold:green,'达到所选次数',.56).position.z=.34
  }
  segment(a,-4,4,-1.51+(target-60)*.045,2,cream,'达标线').position.z=.81
  a.label('60',[-4.19,-1.51],0,.28)
  result(a,ties?'目标 '+10*n+'%    实际 '+sorted.filter(v=>v>=target).length*10+'%':'第 '+n+' 名，至少 '+target+' 次')
}
function success(a:Stage,n:number){
  for(const d of [-1,1]){
    const x=d*2.12
    const m=d<0?Math.min(n,10):n
    for(const i of range(10))a.ring(x+(i%5-2)*.71,.33+Math.floor(i/5)*.83,0,.29,cream,0,'基准数十')
    for(const i of range(m))a.move(a.ball(x,2.06,0,.238,d<0?sky:gold,d<0?1:2,d<0?'命中':'本轮得分'),d<0?1:2,[x+(i%5-2)*.71,.33+(i<10?Math.floor(i/5):-1)*.83,.08])
    a.label((d<0?'命中率 ':'得分比 ')+m*10+'%',[x,-1.31],d<0?1:2,.43)
  }
  result(a,'命中数 ≤ 出手数    本轮得分可超过上轮')
}
function locate(a:Stage,n:number){
  const x=axis(a,0,125,0,25)
  a.move(a.ball(x(0),.19,0,.14,gold,0,'从零起步'),1,[x(n*25),.19,0],1.05)
  a.label(n*25+'%',[x(n*25),.89],1,.43)
  for(const i of range(n))segment(a,x(i*25),x(i*25+25),1.75,2,i%2?sky:gold,'四分之一')
  result(a,n*25+'% = '+n/4+' = '+n+'/4')
}
function oil(a:Stage,n:number,inverse:boolean){
  const mass=n*100,amount=n*42
  for(const i of range(50)){
    const x=-3.84+(i%10)*.32,y=-.94+Math.floor(i/10)*.51
    const seed=a.ball(x,y,0,.159,i<21?gold:wood,inverse?1:0,'原料的百分之二')
    if(!inverse&&i<21)a.move(seed,1,[1.92,.02,.03],1.34)
  }
  const h=.32*n
  const pour=a.drum(1.92,-1.26,0,.94,h,gold,inverse?0:2,'油')
  a.animate(inverse?0:2,t=>{pour.scale.y=t;pour.position.y=-1.26+h*t/2})
  a.label('42%',[0,1.9],1,.48)
  if(inverse)a.ring(-2.37,.08,.11,1.98,green,2,'原料的总质量')
  result(a,inverse?amount+' ÷ 42% = '+mass+' kg':mass+' × 42% = '+amount+' kg')
}
function sprout(a:Stage,n:number){
  const totals=[10,20,15],live=[9,n,12]
  for(const [j,m] of totals.entries()){
    const x=(j-1)*2.73
    for(const i of range(m)){
      const u=x+(i%5-2)*.47,v=1.21-Math.floor(i/5)*.71
      a.ball(u,v,0,.14,wood,0,'种子')
      if(i>=live[j])continue
      const leaf=a.group(u,v,.08,1,'已发芽')
      leaf.add(a.rod([0,0,0],[0,.36,0],.031,green),a.ball(.091,.31,0,.105,green))
      a.animate(1,t=>leaf.scale.setScalar(t))
    }
    a.label(live[j]+' / '+m,[x,2.11],1,.4)
    a.label(Math.round(live[j]*100/m)+'%',[x,-1.49],2,.47)
  }
  result(a,'发芽率 = 发芽粒数 ÷ 样本总粒数 × 100%')
}
function classSize(a:Stage,n:number){
  slice(a,-2.22,.46,1.61,0,.05,0,red,'百分之五')
  slice(a,-2.22,.46,1.61,.05,.4,1,blue,'百分之四十')
  slice(a,-2.22,.46,1.61,.45,.55,1,green,'百分之五十五')
  for(const i of range(20)){
    const x=.36+.78*(i%5),y=1.65-.83*Math.floor(i/5)
    a.move(a.ball(-2.22,.46,.25,.26,i===0?red:i<=8?blue:green,2,'每份'+n+'人'),2,[x,y])
  }
  result(a,n+' ÷ 5% = '+20*n+' 人    另两组 '+8*n+' 人、'+11*n+' 人')
}
function survey(a:Stage,n:number){
  for(const i of range(10)){
    const x=.79*(i-4.5),s=i<n?0:i<8?1:2
    const people=a.group(x,.14,0,s,'每列五人')
    for(const j of range(5))people.add(a.ball(0,(j-2)*.59,0,.231,[sky,gold,green][s]))
    a.move(people,s,[x,.39],.54)
  }
  a.label(10*n+'%',[-2,2.19],0,.4)
  a.label(5*(8-n)+' 人',[1.22,2.19],1,.4)
  a.label('20%',[3.2,2.19],2,.4)
  result(a,'50 − '+5*n+' − '+(8-n)*5+' = 10 人')
}
function sales(a:Stage,n:number){
  for(const [i,v] of [30,38,36,54,61,n].entries()){
    const x=1.32*(i-2.5),h=v*.036
    column(a,x,-1.24,h,0,i===0?gold:i===5?green:sky,(i+1)+' 月')
    a.label(v+'',[x,h-.94],0,.39)
    a.label((i+1)+' 月',[x,-1.6],0,.33)
  }
  segment(a,-3.84,3.84,-.16,1,cream,'一月份的销量').position.z=.47
  for(const i of range(Math.floor(n/30)))a.rod([4,-1.24+i*1.08,0],[4,-.16+i*1.08,0],.067,i%2?sky:gold,2,'一倍')
  result(a,n+' ÷ 30 ≈ '+(n*100/30).toFixed(1)+'%')
}
function trend(a:Stage,lines:boolean){
  const data=[[25,35,41,48,65],[45,54,60,70,81]]
  for(const [k,list] of data.entries()){
    list.forEach((v,i)=>{
      const x=(i-2)*1.59+(k-.5)*.56,h=.038*v,y=h-1.34
      const b=column(a,x,-1.34,h,0,k?sky:gold,'第'+(i+1)+'年 '+v,.51)
      if(lines){
        a.animate(2,t=>b.scale.x=1-.92*t)
        const dest=(i-2)*1.59
        a.move(a.ball(x,y,0,.112,k?sky:gold,1,'读数 '+v),1,[dest,y,.52])
        if(i)a.rod([dest-1.59,.038*list[i-1]-1.34,.52],[dest,y,.52],.046,k?sky:gold,2,'同组连线')
      }else if(k&&i<2)a.label(String(v),[x,y+.32],0,.4)
    })
  }
  if(!lines){
    segment(a,-3.63,-.36,.37,1,cream,'上一年同期').position.z=.49
    column(a,-.79,.37,.342,2,green,'净增九',.32)
  }
  result(a,lines?'横轴为年份，同色连线看变化':'(54 − 45) ÷ 45 = 20%')
}
function population(a:Stage,n:number){
  for(const i of range(2)){
    const x=i?2.16:-2.16,v=i?n:5
    for(const j of range(v*5)){
      const person=a.actor(x+.67*(j%5-2),1.91-.43*Math.floor(j/5),j<(i?18:15)?sky:wood,i,'每人代表一组',.24)
      a.animate(i,t=>person.position.z=Math.sin(t*pi))
    }
    a.label((i?18:15)+' / '+v*5,[x,-1.54],2,.46)
  }
  result(a,'60% → '+ +(360/n).toFixed(2)+'%    '+(n===6?'占比不变':'人数增，占比降'))
}
function rounding(a:Stage,n:number){
  const exact=n/339*100
  for(const [j,m] of [n-1,n,n+1].entries()){
    const x=(j-1)*2.81
    const height=(m-n+2)*.89
    column(a,x,-1.29,height,0,j===1?green:blue,m+' 个')
    a.label(m+'',[x,-1.63],0,.44)
    a.label((m/339*100).toFixed(1)+'%',[x,height-.84],1,.45)
  }
  a.ring(0,.93,.45,1.03,gold,2,'回代检查')
  result(a,'339 × '+exact.toFixed(1)+'% ≈ '+n+' 个')
}
function transfer(a:Stage,n:number,season:boolean){
  if(season){
    a.ball(.03,1.45,0,.38,gold,0,'枯季')
    for(const i of range(6)){
      const angle=i*pi/3
      a.rod([.5*Math.cos(angle),1.45+.5*Math.sin(angle),0],[.71*Math.cos(angle),1.45+.71*Math.sin(angle),0],.038,gold,0,'日照')
      a.move(a.ball(-3.57+.38*i,2.38,.32,.063,sky,0,'降雨'),0,[-3.57+.38*i,1.51])
    }
  }else{
    a.rod([-1,-.84,0],[1,-.84,0],.22,wood,0,'输水管')
    for(const i of range(n)){
      const drop=a.ball(-.91,-.84,.19,.135,sky,1,'向东调水')
      a.animate(1,t=>drop.position.x=-.91+1.82*((t*2+i/n)%1))
    }
  }
  for(const d of [-1,1]){
    const x=2.52*d
    a.box(x,-1.46,0,2.94,.19,1.46,wood,0,'库底')
    for(const t of [-1,1])a.box(x+1.44*t,.11,0,.12,3.26,1.4,cream,0,'库壁')
    const h=d<0?8:2
    for(const i of range(h)){
      const layer=a.box(x,-1.17+i*.36,0,2.74,.34,1.31,sky,0,'一份水')
      if(d<0&&i>=8-n)a.move(layer,1,[-x,-1.17+(9-i)*.36,0],season?1.24:-.74)
    }
    a.label((d<0?8-n:2+n)+' 份',[x,2.2],2,.48)
  }
  a.label(season?'留到枯季':'调往乙地',[0,.29],1,.42)
  result(a,'8 + 2 = '+(8-n)+' + '+(2+n))
}
function perPerson(a:Stage,n:number){
  for(const i of range(2)){
    const x=i?2.15:-2.15,m=i?n:3
    for(const j of range(m)){
      const xx=x+(j-(m-1)/2)*.72
      a.actor(xx,-.88,gold,0,'家庭成员',.57)
      const v=(i?12:9)/m
      fillCup(a,xx,.02,v*.33,1,sky)
    }
    a.label(((i?12:9)/m).toFixed(1)+' m³',[x,2.32],2,.42)
  }
  result(a,'9 ÷ 3 = 3    12 ÷ '+n+' = '+12/n)
}
function fillCup(a:Stage,x:number,y:number,h:number,s:number,c:number){
  const cup=a.drum(x,y,0,.297,h,c,s,'人均用水量')
  a.animate(s,t=>{cup.position.y=y+h*t/2;cup.scale.y=t})
}
function bill(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i%10-4.5)*.77,h=i<10?1:1.5
    a.drum(x,1.44+(i>=10?.35:-.32),.16,.31,.65,sky,0,'一立方米')
    a.move(a.drum(x,1.44,.16,.31,h,i<10?green:gold,i<10?1:2,i<10?'第一档':'超过十的部分'),i<10?1:2,[x,i<10?-1:.28,.14])
  }
  result(a,'10 × 2 + '+(n-10)+' × 3 = '+(20+3*(n-10))+' 元')
}
export const percentWorkshop:[string,Entry[]][]=[
  ['第四章',[
    adjust('两个学校的男生人数 · 比例大就一定多吗',['乙校人数（百人）',4,8,6],['两校','占比','比较'],n=>({
      steps:['甲校八百人，乙校'+n*100+'人。','甲校男生占百分之四十八，乙校占百分之五十四。','甲校有三百八十四名男生，乙校有'+54*n+'名。先看总人数，不能只比百分数。'],demo:a=>schools(a,n*100)
    })),
    adjust('孵化记录 · 从未孵出率求孵出数',['未孵出的组数',1,6,2],['分组','未孵出','求补集'],n=>({
      steps:['一百个蛋，每个模型代表五个。','红色表示未孵出的'+5*n+'个，占百分之'+5*n+'。','孵出的占百分之'+(100-5*n)+'，共'+(100-5*n)+'只。'],demo:a=>chicks(a,n)
    })),
    ...[false,true].map(down=>adjust(down?'连续两次降价 · 可以相加吗':'先涨再降同一百分比 · 能回原价吗',['每次变化的百分数',5,30,down?5:10],['起点','第一次','再降'],n=>{
      const p=down?100-n:100+n,v=+(p*(100-n)/100).toFixed(2)
      return {steps:['先把原价定为一百元。','第一次'+(down?'下降':'上涨')+'百分之'+n+'，现在是'+p+'元。','第二次要按'+p+'元降百分之'+n+'，最后是'+v+'元。两次计算的基数不同。'],demo:a=>change(a,n,down)}
    })),
    ['长方体削出最大正方体 · 损耗百分比','原体积 长五、宽四、高三，体积六十。','取料 沿原来的棱截取正方体，边长不能超过三。','损耗 剩下的正方体体积二十七，损耗三十三，占原体积的百分之五十五。',cube],
    adjust('每满一百减三十和七折 · 哪个便宜',['标价（元）',101,400,250],['整百','满减','七折'],n=>({
      steps:['一件衣服标价'+n+'元，其中有'+Math.floor(n/100)+'个整百。','每满一百减三十，实际付'+(n-30*Math.floor(n/100))+'元。','七折按整个标价计算，付'+ +(.7*n).toFixed(1)+'元。'+(n%100?'未满整百的部分也有折扣。':'两种方法正好一样。')],demo:a=>discount(a,n)
    })),
    adjust('月支出扇形图 · 由份额求预算',['预算百分数',10,80,35],['总额','占比','金额'],n=>({
      steps:['一个圆代表本月两千元的预算。','其中一项占百分之'+n+'。','总额乘这个百分数，得到'+20*n+'元。'],demo:a=>wheel(a,n,false)
    })),
    ['每周阅读时间分组 · 四小时算哪一组','读图 每根柱子表示一组的学生人数，合计四十人。','界线 取四小时及以上、不足六小时。四小时算这一组，六小时算下一组。','结果 有十四人，除以全班人数，占百分之三十五。',books],
    adjust('活动 · 跳绳记录怎样确定达标线',['目标名次',3,9,7],['记录','排序','选线'],n=>({
      steps:['十条模拟跳绳记录，图中刻度从六十次开始。','按次数从多到少排序，找到第'+n+'名。','取这一名的次数为达标线，至少有百分之'+n*10+'能达标。这里只讨论样本。'],demo:a=>rank(a,n,false)
    })),
    adjust('活动 · 达标线遇上同分怎么办',['目标名次',6,9,8],['样本','排位','含同分'],n=>({
      steps:['模拟样本中有两人都是九十次。','选第'+n+'名的次数作为达标线。','达到这个次数都算达标，实际达标率为百分之'+(n===8?90:10*n)+'。同分可能使达标人数超过目标。'],demo:a=>rank(a,n,true)
    })),
    adjust('百分数的上限 · 命中率和两次得分比',['本轮得分',8,15,12],['基准','命中率','得分比'],n=>({
      steps:['左边投十次，右边上一轮得十分。','左边最多命中十次，命中率至多百分之百。','右边本轮得'+n+'分，是上轮的百分之'+10*n+'。比较两个数量时可以超过百分之百。'],demo:a=>success(a,n)
    })),
    adjust('数线上的同一点 · 百分数、小数、分数',['四分之一的份数',1,5,3],['刻度','定位','换算'],n=>({
      steps:['刻度按百分号前面的数来标，相邻两点相差百分之二十五。','向右走'+n+'格，落在百分之'+25*n+'。','它等于'+n/4+'，也就是四分之'+n+'。'],demo:a=>locate(a,n)
    })),
    ...[false,true].map(inverse=>adjust(inverse?'出油率不变 · 从油量推算原料':'出油率不变 · 从原料估算油量',[inverse?'油量（每份四十二千克）':'原料（百千克）',2,9,5],['已知','出油率','求解'],n=>({
      steps:[inverse?'榨得'+42*n+'千克油。':'有'+100*n+'千克油菜籽。','出油率按百分之四十二估算，每五十份原料得到二十一份油。',inverse?'油量除以出油率，约需'+100*n+'千克原料。':'原料质量乘出油率，约有'+42*n+'千克油。'],demo:a=>oil(a,n,inverse)
    }))),
    adjust('观察三盘种子 · 怎样比较发芽率',['中间一盘发芽数',10,20,17],['样本','计数','比较'],n=>({
      steps:['三盘种子分别有十粒、二十粒和十五粒。','发芽的分别有九粒、'+n+'粒和十二粒。','各自除以各自的总粒数，发芽率分别是百分之九十、百分之'+5*n+'和百分之八十。'],demo:a=>sprout(a,n)
    })),
    adjust('一天时间扇形图 · 一份表示几小时',['八分之一的份数',1,4,1],['全天','扇形','时长'],n=>({
      steps:['整个圆代表二十四小时。','一项活动占全天的百分之'+12.5*n+'。','二十四乘这个百分数，所用时间是'+3*n+'小时。'],demo:a=>wheel(a,3*n,true)
    })),
    adjust('由最小扇形的人数推出全班人数',['最小组人数',1,4,2],['已知','求全班','其余两组'],n=>({
      steps:['红色部分占百分之五，共'+n+'人。','把全班分为二十等份，总人数是'+20*n+'人。','另外两组分别占百分之四十和百分之五十五，所以有'+8*n+'人和'+11*n+'人。'],demo:a=>classSize(a,n)
    })),
    adjust('调查表缺项 · 用总人数交叉检查',['第一组列数',3,7,6],['总数','另一组','补全'],n=>({
      steps:['调查五十人，第一组占百分之'+10*n+'，有'+5*n+'人。','第二组有'+5*(8-n)+'人。','剩下十人，占总数的百分之二十。三组之和刚好五十。'],demo:a=>survey(a,n)
    })),
    adjust('半年销量图 · 六月是一月的百分之多少',['六月销量（箱）',40,90,71],['读图','基准','保留一位'],n=>({
      steps:['图中一月三十箱，六月'+n+'箱。','求六月是一月的百分之多少，要拿一月当分母。','用'+n+'除以三十，写成百分数并保留一位小数，约为百分之'+(100*n/30).toFixed(1)+'。'],demo:a=>sales(a,n)
    })),
    ['两年同期数量 · 多百分之几','看同色 蓝柱表示同一类数量，第一年四十五，第二年五十四。','对齐 第一年的高度是基准，第二年多了九。','相除 多出的九除以原来的四十五，增长百分之二十。',a=>trend(a,false)],
    ['把复式条形图换成两条折线','分组 两种颜色分别表示两组模拟记录，横轴是年份。','描点 把同一年两根柱子的高度移到同一竖线上。','连线 按年份依次连接同色的点，对比两条线在各段的变化趋势。',a=>trend(a,true)],
    adjust('人数增加 · 在总人口中的占比也增加吗',['第二次总量（每份五组）',6,8,7],['第一次','第二次','比较'],n=>({
      steps:['模拟小镇第一次统计，蓝色居民占二十五组中的十五组。','第二次蓝色居民增加到十八组，总数是'+5*n+'组。','占比从百分之六十变为约百分之'+ +(360/n).toFixed(2)+'。人数增加，占比也可能下降。'],demo:a=>population(a,n)
    })),
    adjust('由公布的百分比估计城市个数 · 回代验算',['样本中达标城市数',180,240,218],['整数','四舍五入','检验'],n=>({
      steps:['模拟监测三百三十九个城市，达标数一定是整数。','公布的比例保留一位小数，是百分之'+(100*n/339).toFixed(1)+'。','乘总数后取最接近的整数，得到'+n+'个。再把相邻整数都代回去，检查哪一个符合。'],demo:a=>rounding(a,n)
    })),
  ]],
  ['综合与实践',[
    ...[true,false].map(season=>adjust(season?'水库调节 · 丰水期留水到枯水期':'调水示意 · 两地合计量变了吗',['转移份数',1,5,3],['初始','调节','核对'],n=>({
      steps:[season?'模拟两个季节的来水量，丰水期八份，枯水期两份。':'甲地有八份水，乙地有两份水。',season?'水库把其中'+n+'份存到枯水期再用。':'调水渠从甲地送出'+n+'份到乙地。','不计损耗，调节后分别有'+(8-n)+'份和'+(2+n)+'份，总数仍是十份。'],demo:a=>transfer(a,n,season)
    }))),
    adjust('调查人均用水 · 两家人数不一样',['第二家人数',2,5,4],['人数','平分','比较'],n=>({
      steps:['同一个月，第一家三人，第二家'+n+'人。','两家分别用了九立方米和十二立方米。','用总量除以人数，每人分别用三立方米和'+12/n+'立方米。'],demo:a=>perPerson(a,n)
    })),
    adjust('模拟阶梯水价 · 超过部分单独算',['用水量（立方米）',11,20,14],['模拟账单','第一档','第二档'],n=>({
      steps:['自拟两档水价，本月用了'+n+'立方米。','前十立方米每立方米两元，共二十元。','只有超出的'+(n-10)+'立方米按每立方米三元算，合计'+(20+3*(n-10))+'元。'],demo:a=>bill(a,n)
    })),
  ]],
]
