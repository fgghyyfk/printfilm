import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,red,green,cream,navy,wood,range,pi } from './stage.ts'
import { disc } from './roundWorkshop.ts'

function court(a:Stage,x:number,hits:number,total:number,s:number){
  a.box(x+1.28,1.38,-.26,.85,1.18,.13,cream,s,'篮板')
  a.ring(x+1.13,1.15,.18,.362,red,s,'篮圈').rotation.x=1.26
  a.rod([x+1.3,-1.14,-.39],[x+1.3,1.31,-.39],.069,navy,s,'支架')
  for(const j of range(total)){
    const hit=j<hits
    const b=a.ball(x-1.29,.61,.3,.16,hit?gold:sky,s,hit?'投中':'未中')
    a.animate(s,t=>{
      const u=Math.max(0,Math.min(1,t*2-j/total))
      if(u<.59){
        const v=u/.59
        b.position.set(x-1.29+(hit?2.42:1.66)*v,.61+.54*v+4*v*(1-v),.28)
      }else{
        const v=(u-.59)/.41
        b.position.set(x+(hit?1.13:.37)*(1-v)+(j-(total-1)/2)*.374*v,1.15-2.14*v,.28)
      }
    })
  }
  a.label(hits+' 中 / '+total+' 投',[x,-1.55],s,.35)
}
function hundred(a:Stage,p:number,group:number){
  for(const j of range(100)){
    const x=-3.31+.39*Math.floor(j/10),y=1.98-.39*(j%10)
    const b=a.box(x,y,0,.351,.351,.27,j<p?sky:navy,0,j<p?'选中一份':'其余一份')
    if(j<p)a.move(b,1,[x,y,.49],.113)
  }
  const parts=100/group
  for(const j of range(parts)){
    const x=2.37,y=.25,r=1.28
    const sector=disc(a,x,y,r,2,j<p/group?gold:navy,'每份占百分之'+group,pi/2+2*pi*j/parts,2*pi/parts-.025)
    a.animate(2,t=>{sector.rotation.z=pi*(1-t)})
  }
  result(a,p+'% = '+p/100+' = '+(p/group)+'/'+parts)
}
function seats(a:Stage,n:number){
  for(const j of range(20)){
    const x=-3.22+1.61*(j%5),y=1.69-Math.floor(j/5)*.984
    a.box(x,y,0,.93,.39,.49,wood,0,'应到的一席')
    if(j<n)a.move(a.ball(x,2.21,.26,.236,green,1,'已到'),1,[x,y+.14,.28])
    else a.ring(x,y,.35,.35,red,2,'缺席')
  }
  segment(a,-3.72,-3.72+7.44*n/20,-1.81,2,green,'实到比例')
  result(a,n+' ÷ 20 = '+5*n+'%')
}
function flour(a:Stage,p:number){
  for(const i of range(10)){
    const x=-3.59+.311*(i%5),y=-.75+.492*Math.floor(i/5)
    const bag=a.drum(x,y,0,.148,.451,wood,0,'每袋十千克')
    if(i<p)a.move(bag,1,[1.14+.42*(i%5),y],1.97)
    else a.move(bag,2,[2.091+.348*(i-p),1.24],.53)
  }
  a.box(0,.36,-.28,1.215,1.39,.55,navy,0,'磨粉机')
  const gear=a.ring(0,.36,.13,.464,cream,1,'磨盘')
  gear.add(a.box(0,0,.05,.87,.083,.132,gold))
  a.animate(1,t=>{gear.rotation.z=3*pi*t})
  a.label('面粉 '+10*p+' kg',[2.03,-1.39],1,.35)
  a.label('其余 '+(100-10*p)+' kg',[2.31,1.86],2,.35)
  result(a,'出粉率 '+10*p+'%')
}
function grow(a:Stage,k:number){
  for(const j of range(10)){
    const x=(j-4.5)*.756
    a.drum(x,-.95,0,.324,.562,wood,0,'种下一株')
    if(j<k){
      const sapling=a.tree(x,-.651,1,.583)
      a.animate(1,t=>{sapling.scale.y=.583*t})
    }else a.move(a.rod([x,-.68,0],[x,.12,0],.047,cream,2,'未成活'),2,[x,-.53,0])
  }
  a.label('共栽 10 株',[0,1.71],0,.48)
  segment(a,-3.78,-3.78+.756*k,-1.57,2,green,'成活部分')
  result(a,'成活率 '+k*10+'%')
}
function testBatch(a:Stage,k:number){
  a.box(0,-.99,0,7.56,.18,.93,navy,0,'传送台')
  for(const j of range(8)){
    const x=-3.14+.87*j
    const g=a.group(x,-.613,0,0,'第'+(j+1)+'件')
    g.add(a.drum(0,0,0,.339,.56,j<k?sky:red),a.drum(0,.325,0,.214,.128,cream))
    if(j<k)a.move(g,1,[x,.912,0],.35)
    else a.move(g,2,[x,-1.49,.47])
  }
  a.label('合格 '+k+' 件',[0,1.86],1,.4)
  segment(a,-3.581,-3.581+.87*k,.27,2,gold,'合格比例')
  result(a,k+' ÷ 8 = '+k*12.5+'%')
}
export const rateWorkshop:Entry[]=[
  ['投中一样多 · 百分率为什么不同','第一队 金球表示命中，第一队投五个，中了三个。','第二队 第二队也是中三个，但总共投了六次。','比较 统一按百分之几比较，第一队百分之六十，第二队百分之五十。',a=>{
    court(a,-2.03,3,5,0);court(a,2.03,3,6,1)
    for(const i of range(2))segment(a,-3.41+4.06*i,-3.41+4.06*i+2.8*[.6,.5][i],-.35,2,i?sky:gold,'按相同基准换算')
    result(a,'60% > 50%')
  }],
  ['百分号表示关系，能带长度单位吗','长度 绳长一米，分成四段，剪下一段是四分之一米。','关系 把一小段和整根比，占百分之二十五。','换绳 整根改成两米，占比不变，实际长度变成半米。',a=>{
    for(const i of range(4)){
      a.box(-3.21+i*.86,1,0,.835,.29,.32,i?cream:gold,0,'四分之一米')
      a.box(-2.78+i*1.72,-.88,0,1.688,.29,.32,i?cream:gold,2,'二分之一米')
    }
    segment(a,-3.63,-2.77,1.54,1,gold,'占全长的四分之一')
    a.label('25%',[1.44,1],1,.48)
    result(a,'相同的 25%，实际长度不同')
  }],
  adjust('百分数能超过一百吗',['新产量（箱）',9,16,13],['基准','对齐','比值'],n=>({steps:['昨天生产十箱，作为百分之一百。','今天生产'+n+'箱，沿同一条线从左往右摆。','今天产量是昨天的百分之'+n*10+'，这里比较的是两天的产量。'],demo:a=>{
    for(const i of range(2))for(const j of range(i?n:10)){
      const x=-3.72+j*.469
      a.move(a.box(x,1.81,0,.439,.57,.59,i?sky:gold,i,'一箱'),i,[x,1.14-i*1.52])
    }
    a.box(.737,.352,0,.036,3.01,.19,red,2,'昨天的总量')
    segment(a,-3.95,-3.95+n*.469,-1.27,2,green,'今天相当于昨天的百分比')
    result(a,n+' ÷ 10 = '+n*10+'%')
  }})),
  ['分数化百分数 · 除不尽时怎样写','投篮 投六次命中四次，用四除以六。','换算 商是零点六六六循环，乘一百后补上百分号。','取舍 百分号前保留一位小数，约百分之六十六点七。',a=>{
    court(a,-2.34,4,6,0)
    for(const j of range(6))disc(a,1.92,.26,1.462,j<4?1:2,j<4?sky:navy,'六分之一',j*pi/3,pi/3-.031)
    a.ring(1.92,.26,.16,1.49,green,2,'全部出手')
    result(a,'4 ÷ 6 ≈ 66.7%')
  }],
  adjust('出勤率的分母要算上请假的人吗',['实到人数',12,20,18],['应到','实到','出勤率'],n=>({steps:['班里应到二十人，每张桌子代表一个名额。','今天实到'+n+'人，还有'+(20-n)+'人没来。','实到人数除以应到人数，出勤率是百分之'+n*5+'。'],demo:a=>seats(a,n)})),
  adjust('检验八件产品的合格率',['合格件数',1,8,7],['抽检','合格','比率'],n=>({steps:['传送台送来八件待检产品。','提起其中合格的'+n+'件。','分母用检查总数，合格率为百分之'+n*12.5+'。'],demo:a=>testBatch(a,n)})),
  adjust('磨面出粉率 · 用哪一个质量除',['面粉袋数',5,9,7],['原粮','面粉','核算'],n=>({steps:['送来一百千克小麦，每袋十千克。','磨出'+n*10+'千克面粉。','用面粉质量除以原粮质量，出粉率是百分之'+n*10+'。'],demo:a=>flour(a,n)})),
  adjust('树苗成活率能超过百分之百吗',['成活株数',3,10,9],['栽种','成活','检查'],n=>({steps:['一共栽下十株树苗。','长出绿叶的表示调查时成活的'+n+'株。','成活率为百分之'+10*n+'。成活的只能来自栽种的这一批。'],demo:a=>grow(a,n)})),
  adjust('小数化百分数 · 看十分格和百分格',['十分之几',1,10,6],['小数','改写','验证'],n=>({steps:['把整块看成一，竖着切成十列。','小数'+n/10+'对应'+n+'列，每列又有十格。','一共占一百格中的'+10*n+'格，写成百分之'+n*10+'。'],demo:a=>hundred(a,n*10,10)})),
  adjust('百分数化成分数 · 四等分约简',['占几份',1,4,3],['读数','小数','约分'],n=>({steps:['百分之'+n*25+'表示一百份里的'+n*25+'份。','去掉百分号的同时要除以一百，得到'+n*.25+'。','分子分母同除以二十五，是四分之'+n+'，还可以检查能不能继续约。'],demo:a=>hundred(a,n*25,25)})),
  adjust('知道命中率还原命中数',['每组命中数',1,5,3],['总数','每组','合计'],n=>({steps:['二十次投篮分成四组，每组五次。','按百分之'+20*n+'的命中率平均到每组，相当于每组中'+n+'个。','四组共中'+4*n+'个，和用二十乘命中率的结果相同。'],demo:a=>{
    for(const i of range(4))for(const j of range(5)){
      const x=-3.72+2.01*i+j*.353
      const b=a.ball(x,-.796,.19,.17,j<n?gold:navy,0,'一次投篮')
      if(j<n)a.move(b,i?2:1,[x,.753,.19],.21)
      if(!j)a.box(x+.709,-1.18,-.09,1.86,.142,.53,cream,0,'一组五球')
    }
    result(a,'20 × '+n*20+'% = '+n*4+' 个')
  }})),
  ['同一批球 · 求百分率和求个数怎么分','已知数 上排十个球，四个是金色，用四除以十求金球占比。','已知率 下排十五个，金球也占百分之四十。','验证 用十五乘百分之四十，拿出六个，除回去仍得百分之四十。',a=>{
    for(const i of range(2))for(const j of range(i?15:10)){
      const x=(j-(i?7:4.5))*.497
      const b=a.ball(x,1-i*2,0,.221,j<(i?6:4)?gold:sky,i,'一个球')
      if(i&&j<6)a.move(b,2,[x,-.12,.27],.22)
    }
    result(a,'4 ÷ 10 = 40%     15 × 40% = 6')
  }],
]
