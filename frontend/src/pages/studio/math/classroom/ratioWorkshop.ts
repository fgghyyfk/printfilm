import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,sky,gold,green,blue,cream,red,wood,pi } from './stage.ts'

function pens(a:Stage,n:number){
  for(const [j,m] of [4,n].entries()){
    const x=j?2.08:-2.08
    for(const i of range(m)){
      const u=x+(i-(m-1)/2)*.43
      const pen=a.group(u,1.24,0,j,'同种笔')
      pen.add(a.drum(0,0,0,.114,1.83,j?green:sky),a.drum(0,1,0,.136,.33,cream),
        a.solid(new a.T.ConeGeometry(.114,.31,12),wood,[0,-1.06,0],0))
      pen.children[2].rotation.z=pi
      a.move(pen,j,[u,.82],.4)
      a.move(a.ball(x,-1.41,0,.14,gold,2,'每支六角'),2,[u,-.98],.6)
    }
    a.label(+(m*.6).toFixed(1)+' 元',[x,-1.53],j,.43)
  }
  result(a,'2.4 ÷ 4 = '+ +(.6*n).toFixed(1)+' ÷ '+n+' = 0.6')
}
function common(a:Stage){
  for(const [i,[v,t]] of [[8,4],[12,4],[15,3]].entries()){
    const y=1.63-i*1.41
    a.label(['甲','乙','丙'][i],[-3.91,y],i,.47)
    for(const j of range(v)){
      const tile=a.box(-3.34+j*.459,y,0,.407,.65,.33,[sky,gold,green][i],i,'一小份')
      a.animate(i,u=>tile.scale.y=u)
      if(j%t===0)segment(a,-3.56+j*.459,-3.56+(j+t)*.459-.05,y+.48,i,cream,'等分')
    }
    if(i===1)for(const j of range(4))segment(a,-3.56+j*1.377,-2.26+j*1.377,y-.48,2,red,'乙也能分为四份')
  }
  result(a,'8 : 12 = 2 : 3    12 : 15 = 4 : 5    甲 : 丙 = 8 : 15')
}
function digit(a:Stage,n:number){
  for(const d of [-1,1]){
    const x=1.94*d,m=d<0?2:3
    for(const j of range(3))for(const i of range(n)){
      const extra=j>=m
      const s=extra?2:d<0?0:1
      const u=x+.74*(i-(n-1)/2)
      a.move(a.ball(u,2.04,0,.294,extra?gold:d<0?sky:green,s,extra?'差一份':'每份'+n),s,[u,-.59+1.03*j])
    }
    a.label(d<0?'十位':'个位',[x,-1.42],0,.46)
  }
  result(a,'十位 '+2*n+'    个位 '+3*n+'    两位数 '+23*n)
}
function overlap(a:Stage){
  for(const j of range(2))for(const i of range(3)){
    const shared=i===2&&j===1,x=i*1.52-2.99,y=1.76-j*1.26
    a.box(x,y,0,1.46,1.21,.23,shared?gold:blue,0,shared?'重叠的一份':'大长方形')
  }
  for(const j of range(2))for(const i of range(2)){
    if(i===0&&j===0)continue
    a.move(a.box(3,1.81,.14,1.46,1.21,.23,green,1,'小长方形的其余部分'),1,[.05+i*1.52,.5-j*1.26,0])
  }
  a.ring(.05,.5,.27,.52,cream,2,'同一块面积')
  result(a,'大 : 小 = 6 : 4 = 3 : 2')
}
function proportional(a:Stage,n:number){
  for(const [i,w] of [2,n].entries()){
    const x=i?1.84:-2.63,d=.74*w
    a.box(x,.28,0,d,d*.6,.12,i?green:blue,i,'宽是长的五分之三')
    for(const j of range(6))a.rod([x-d/2+d*j/5,.28-d*.3,.15],[x-d/2+d*j/5,.28+d*.3,.15],.022,cream,2,'五等份')
    a.label(w*5+' cm',[x,-.19-d*.3],i,.41)
    a.label(w*3+' cm',[x,.76+d*.3],2,.41)
  }
  result(a,'10 : 6 = '+5*n+' : '+3*n)
}
function balls(a:Stage,n:number){
  for(const [j,count] of [6,n].entries()){
    const x=j?2.07:-2.07
    for(const i of range(count)){
      const u=x+.79*(i%4-1.5),y=1.92-.82*Math.floor(i/4)
      const ball=a.ball(u,y,0,.34,j?wood:cream,j,j?'篮球':'足球')
      a.animate(j,t=>ball.position.y=y+.42*Math.abs(Math.sin(3*pi*t)))
      a.ring(u,y,0,.34,j?gold:blue,j,'每个球',.024)
    }
    segment(a,x-1.63,x+1.63,-.79,2,gold,'同样多的钱')
    for(const i of range(count+1))a.box(x-1.63+3.26*i/count,-.79,.19,.032,.45,.12,blue,2,'单价分界')
  }
  result(a,'足球单价 : 篮球单价 = '+n+' : 6')
}
function cargo(a:Stage,n:number,book:boolean){
  const total=24,columns=[3,4,6,8][n-1]
  for(const i of range(total)){
    const x=1.02*(i%8-3.5),y=1.97-.97*Math.floor(i/8)
    const j=i%columns,k=Math.floor(i/columns),w=7.94/columns
    const obj=a.box(x,y,0,.87,book?.24:.39,book?.77:.56,i%2?gold:sky,0,book?'十页':'十吨')
    a.move(obj,1,[(j-(columns-1)/2)*w,-1.15+k*.41],.42)
    if(i<columns){
      a.rod([(j-columns/2)*w,-1.46,0],[(j-columns/2)*w,2.23,0],.023,cream,2,book?'一天的页数':'一天的货运量')
      a.label(String(j+1),[(j-(columns-1)/2)*w,-1.63],2,.3)
    }
  }
  if(!book)a.size(a.cart(-3.62,2.08,red,2,'货车'),.39)
  else a.label('240 页',[2.7,2.21],2,.38)
  result(a,'240 ÷ '+columns+' = '+240/columns+(book?' 页/天':' 吨/天'))
}
function scale(a:Stage,n:number,two:boolean){
  const span=n*.72
  const length=n*20
  for(const i of range(two?2:1)){
    const y=1.51-i*2.24,L=span*(i?.4:1)
    const start=-3.32
    a.box(0,y,0,7.81,1.52,.09,blue,i,'地图')
    for(const v of [start,start+L])a.ball(v,y,.17,.128,gold,i,'同一座城市')
    segment(a,start,start+L,y,i,cream,'图上距离').position.z=.18
    a.label(+(i?n*.4:n).toFixed(1)+' cm',[start+L/2,y+.45,.31],i,.36)
  }
  if(!two){
    for(const i of range(n)){
      const x=-3.32+i*.72
      segment(a,x,x+.72,-.39,1,i%2?green:gold,'一厘米代表二十千米')
      a.rod([x,-.62,0],[x,-.16,0],.036,cream,1,'分界')
    }
    a.label('20 km = 2 000 000 cm',[0,-1.29],2,.45)
  }else a.label(length+' km',[2.4,-.77,.23],2,.45)
  result(a,two?length+' ÷ 50 = '+ +(n*.4).toFixed(1)+' cm':'1 : 2 000 000    全长 '+length+' km')
}
function orbit(a:Stage,n:number){
  const earth=a.ball(-1.78,.38,0,1.06,blue,0,'地球示意')
  const g=a.group(-1.78,.38,0,0,'空间站')
  g.add(a.drum(0,0,0,.13,.47,cream))
  for(const d of [-1,1])g.add(a.box(.31*d,0,0,.44,.37,.12,gold))
  a.ring(-1.78,.38,0,1.87,sky,0,'轨道示意',.024)
  a.actions.push((s,t)=>{
    const angle=2*pi*(s===0?t:s===1?1+t*(n-1):n)
    g.position.set(-1.78+1.87*Math.sin(angle),.38+1.87*Math.cos(angle),0)
    g.rotation.z=-angle
    earth.rotation.y=angle/16
  })
  for(const i of range(n)){
    const mark=a.ball(1.19+.59*(i%5),1.52-.86*Math.floor(i/5),0,.18,i%2?gold:sky,1,'九十分钟')
    a.animate(1,t=>mark.scale.setScalar(Math.max(0,Math.min(1,t*(n-1)+1-i))))
  }
  a.label(n+' 圈',[2.3,-1.31],2,.51)
  result(a,'9 ÷ 6 × '+n+' = '+n*1.5+' 小时')
}
function harvest(a:Stage,n:number){
  const rows=12/n
  for(const j of range(12)){
    const x=-3.63+.66*j
    a.box(x,.37,0,.61,3.34,.12,gold,0,'一公顷')
    const field=a.box(x,.37,.15,.61,3.34,.14,Math.floor(j/n)%2?green:wood,1,'一组的收割量')
    a.animate(1,t=>{
      const u=Math.max(0,Math.min(1,t*rows-Math.floor(j/n)))
      field.scale.y=u;field.position.y=-1.3+1.67*u
    })
    if(j%n===0)a.box(x-.32,.37,.24,.053,3.65,.13,cream,2,'十小时的分界')
  }
  result(a,'12 ÷ '+n/10+' = '+120/n+' 小时')
}
function frame(a:Stage,n:number){
  const x=3*n*.153,y=2*n*.153,z=n*.153
  const g=a.group(0,.39,0,0,'长宽高之比为三比二比一')
  g.rotation.set(.37,-.42,0)
  for(const i of [-1,1])for(const j of [-1,1]){
    const pairs=[a.rod([-x,i*y,j*z],[x,i*y,j*z],.052,sky,0,'长'),a.rod([i*x,-y,j*z],[i*x,y,j*z],.052,green,0,'宽'),a.rod([i*x,j*y,-z],[i*x,j*y,z],.052,gold,0,'高')]
    g.add(...pairs)
    for(const [k,bar] of pairs.entries())a.animate(k,t=>bar.scale.y=t)
  }
  result(a,'V = '+3*n+' × '+2*n+' × '+n+' = '+6*n**3+' cm³')
}
function route(a:Stage,n:number){
  const points=[[0,0],[-5,0],[-5,3],[5,3],[5,3-n]]
  const names=['家','公园','科技馆','动物园','医院']
  for(const [i,[u,v]] of points.entries()){
    const x=u*.59,y=-.24+v*.59,s=i<2?0:i===4?2:1
    const building=a.box(x,y,0,.49,.39,.53,[gold,green,sky,wood,red][i],s,names[i])
    a.animate(s,t=>building.scale.y=t)
    a.label(names[i],[x,y+.51],s,.36)
    if(i)a.rod([points[i-1][0]*.59,-.24+points[i-1][1]*.59,0],[x,y,0],.047,cream,s,'每格一百米')
  }
  a.rod([-4,-.33,0],[-4,1.61,0],.041,cream,0,'指北针')
  a.solid(new a.T.ConeGeometry(.153,.46,16),red,[-4,1.69,0],0,'北')
  a.label('北',[-4,2.24],0,.36)
  result(a,'终点在家以东 500 m，'+(n===3?'正东方向':(n>3?'偏南 ':'偏北 ')+100*Math.abs(3-n)+' m'))
}
function grain(a:Stage,n:number){
  for(const [j,count] of [5,3].entries()){
    for(const i of range(count)){
      const x=(i-(count-1)/2)*1.52,y=j?-.92:1.07
      a.drum(x,y,0,.67,.71,wood,j,'每份'+n+'升')
      for(const k of range(n)){
        const seed=a.ball(x+(k-(n-1)/2)*.24,2.3,0,.124,j?cream:gold,j,j?'米':'粟')
        a.move(seed,j,[x+(k-(n-1)/2)*.24,y+.41,0])
      }
      a.label(n+' 升',[x,y-.58],2,.32)
    }
  }
  result(a,5*n+' × 3 ÷ 5 = '+3*n+' 升')
}
function campus(a:Stage,n:number,plan:boolean){
  const g=a.group(0,.34,0,0,'校园示意')
  const w=6.54,h=3.07
  g.add(a.box(0,0,-.16,w,h,.17,green))
  for(const [x,y,c] of [[-1.87,.63,cream],[1.59,.07,blue],[-.61,-.83,wood]]){
    const b=a.box(x,y,.41,1.76,.93,.86,c,0,c===blue?'操场':'教学楼')
    g.add(b)
    if(plan)a.animate(1,t=>{b.scale.z=1-.98*t;b.position.z=.41-.47*t})
  }
  a.animate(0,t=>g.rotation.x=-.83*(1-t))
  if(plan){
    a.animate(1,t=>g.scale.setScalar(1-(1-4/n)*t))
    a.rod([3.85,-.93,0],[3.85,1.14,0],.042,cream,2,'上北下南')
    a.solid(new a.T.ConeGeometry(.17,.47,12),gold,[3.85,1.29,0],2,'北向')
    a.label('北',[3.85,1.92],2,.37)
  }else{
    for(const i of range(n)){
      const x=-3.27+w*i/n
      segment(a,x,x+w/n,2.13,1,i%2?sky:gold,'一次量程')
      a.box(x,2.13,.13,.049,.36,.13,cream,1,'接续测量')
    }
    a.label(20*n+' m',[0,-1.65],2,.45)
  }
  result(a,plan?'100 m ÷ '+n*100+' = '+ +(100/n).toFixed(2)+' cm（约）':n+' × 20 = '+20*n+' m')
}
export const ratioWorkshop:[string,Entry[]][]=[
  ['第五章',[
    adjust('同种笔的两张收据 · 怎么比较单价',['第二张的支数',3,8,6],['第一张','第二张','比较'],n=>({
      steps:['四支笔花二点四元。','另一张收据上有'+n+'支笔，花了'+ +(.6*n).toFixed(1)+'元。','钱数除以支数，两次每支都是六角。两个比的比值相等。'],demo:a=>pens(a,n)
    })),
    ['两个比共用中间量 · 甲和丙怎样比','甲 甲与乙是二比三，把甲的两大份各分成四小份。','对齐 乙是十二小份，既能分成三组，也能分成四组。','丙 乙与丙是四比五，每组有三小份，丙有十五小份，所以甲比丙为八比十五。',common],
    adjust('两位数的十位和个位 · 用相差的份数还原',['相差的数',1,3,2],['十位','个位','还原'],n=>({
      steps:['十位上的数和个位上的数之比是二比三。','两者相差一份，就是'+n+'。','十位上是'+2*n+'，个位上是'+3*n+'，得到'+23*n+'。'],demo:a=>digit(a,n)
    })),
    ['两个长方形重叠 · 找公共的一份','大图 黄色部分占大长方形的六分之一。','小图 同一个黄色部分占小长方形的四分之一。','统一 用重叠部分作一份，两个面积的比是六比四，化简后是三比二。',overlap],
    adjust('长方形形状相同 · 已知长怎样求宽',['新长（每格五厘米）',3,6,4],['原图','新长','求宽'],n=>({
      steps:['原图长十厘米，宽六厘米，长宽比为五比三。','新长是'+5*n+'厘米，分成五份。','新宽取三份，得到'+3*n+'厘米。'],demo:a=>proportional(a,n)
    })),
    adjust('两种球总价相同 · 单价的比怎样写',['篮球数量',5,12,8],['足球','篮球','单价比'],n=>({
      steps:['买六个足球。','用同样的总价买了'+n+'个篮球。','总价分成不同的份数，足球和篮球的单价比是'+n+'比六，正好是数量比反过来。'],demo:a=>balls(a,n)
    })),
    adjust('总货量一定 · 每天运几吨',['工期档位（三、四、六、八天）',1,4,3],['货物','按天分','检验'],i=>{
      const n=[3,4,6,8][i-1]
      return {steps:['总货物二百四十吨，每箱代表十吨。','计划用'+n+'天，平均分成'+n+'列。','每天运'+240/n+'吨，天数乘每天货运量保持不变。'],demo:a=>cargo(a,i,false)}
    }),
    adjust('线段比例尺 · 先统一千米和厘米',['图上长度（厘米）',2,9,6],['读图','换算','比例尺'],n=>({
      steps:['图中两点相距'+n+'厘米。','比例尺上一厘米表示二十千米，也就是二百万厘米。','数值比例尺为一比二百万，实际距离'+20*n+'千米。'],demo:a=>scale(a,n,false)
    })),
    adjust('绕地运行 · 已知六圈用时算多圈',['运行圈数',2,15,9],['单圈','多圈','用时'],n=>({
      steps:['在匀速模型里，六圈用九小时，一圈用一点五小时。','观察空间站运行'+n+'圈的示意。','用每圈所需时间乘圈数，结果是'+n*1.5+'小时。'],demo:a=>orbit(a,n)
    })),
    adjust('同一片麦田 · 收割效率和时间',['每小时收割量（十分之一公顷）',1,4,3],['面积','效率','工时'],n=>({
      steps:['麦田十二公顷，每条一公顷。','每小时收割'+n/10+'公顷，十小时能完成'+n+'条。','总面积除以效率，需要'+120/n+'小时。'],demo:a=>harvest(a,n)
    })),
    adjust('长方体框架各边按比分配 · 从总棱长到体积',['总长（每份二十四厘米）',2,6,5],['四组棱','按比分配','体积'],n=>({
      steps:['框架共用'+24*n+'厘米材料。四条长、四条宽、四条高，先除以四。','长宽高按三比二比一分配，所以长'+3*n+'厘米，宽'+2*n+'厘米。','高'+n+'厘米。三者相乘，体积为'+6*n**3+'立方厘米。'],demo:a=>frame(a,n)
    })),
    adjust('用方位和距离画路线 · 终点在家的哪里',['向南走的百米数',2,5,4],['向西','向北再向东','向南'],n=>({
      steps:['图上按上北下南，从家向西五百米到公园。','再向北三百米到科技馆，然后向东一千米到动物园。','最后向南'+n*100+'米到医院。医院在家以东五百米，'+(n===3?'南北方向正好抵消。':(n>3?'偏南':'偏北')+Math.abs(n-3)*100+'米。')],demo:a=>route(a,n)
    })),
    adjust('《九章算术》中的粮食兑换 · 为什么乘三除五',['每份升数',1,5,2],['粟','米','折算'],n=>({
      steps:['用古题的兑换比，五十比三十化为五比三。这里有'+5*n+'升粟。','把粟分成五份，每份'+n+'升。','取同样大小的三份来算米，得到'+3*n+'升。这就解释了先乘三再除以五。'],demo:a=>grain(a,n)
    })),
    adjust('活动 · 校园测量怎样接续卷尺',['整段次数',3,8,5],['选边线','接续','复核'],n=>({
      steps:['选择校园里一条直边，标好起点和终点。','二十米长的卷尺连续量'+n+'次，每次从上次终点开始。','示意中没有余段，总长'+20*n+'米，换方向再测一次核对。'],demo:a=>campus(a,n,false)
    })),
    adjust('活动 · 校园平面图怎样选比例尺',['比例尺分母（百）',4,10,5],['俯视','缩小','方向'],n=>({
      steps:['假设校园长一百米，换成一万厘米。','选一比'+100*n+'的比例尺，图上长约'+ +(100/n).toFixed(2)+'厘米。','所有地点都按同一比例缩放，最后加上指北针，核对相对位置。'],demo:a=>campus(a,n,true)
    })),
  ]],
]

function circles(a:Stage,half:boolean){
  for(const i of range(2)){
    const r=half?1.91*(i?1:2/3):.38*(i?5:3),x=i?1.85:-2.1,y=half?-.82:.31
    segment(a,x-r,x+r,y,0,cream,'直径').position.z=.24
    a.solid(new a.T.TorusGeometry(r,.068,10,64,half?pi:2*pi),gold,[x,y,.12],1,'圆弧')
    const disk=a.solid(new a.T.CircleGeometry(r,64,0,half?pi:2*pi),green,[x,y,0],2,'面积')
    a.animate(2,t=>disk.scale.setScalar(t))
    a.label(half?(i?'3':'2'):(i?'5':'3'),[x,y-.44,.34],0,.45)
  }
  result(a,half?'周长比 3 : 2    面积比 9 : 4':'周长比 5 : 3    面积比 25 : 9')
}
function trap(a:Stage,n:number,zoom:boolean){
  for(const i of range(zoom?3:2)){
    const x=zoom?(i-1)*2.93:(i?2.11:-2.11),k=zoom?[.32,.16,.48][i]:.61
    const h=zoom?4*k:(i?n:3)*.43
    const p=[[x-3*k,-.75],[x+3*k,-.75],[x+1.5*k,h-.75],[x-1.5*k,h-.75]]
    for(const j of range(4))a.rod([...p[j],0],[...p[(j+1)%4],0],.042,j%2?cream:sky,i,'梯形')
    const line=a.rod([x,-.75,0],[x,h-.75,0],.051,gold,zoom?i:2,'高')
    a.animate(zoom?i:2,t=>line.scale.y=t)
    a.label(zoom?['原图','× 1/2','× 3'][i]:'h = '+(i?n:3),[x,-1.29],i,.43)
  }
  result(a,zoom?'长度 × 3/2    面积 × 9/4':'S ÷ h = (6 + 3) ÷ 2 = 4.5')
}
function salt(a:Stage,n:number){
  for(const j of range(n)){
    const x=(j-(n-1)/2)*1.49
    a.drum(x,-.34,0,.64,1.89,sky,0,'每份水一百克')
    for(const i of range(9)){
      const crystal=a.box(x+.34*(i%3-1),1.14+.37*Math.floor(i/3),0,.25,.25,.25,cream,1,'四克的示意')
      a.move(crystal,2,[x,-.34,0])
      a.animate(2,t=>crystal.scale.setScalar(1-t))
    }
    a.label('36 g',[x,-1.62],2,.36)
  }
  result(a,100*n+' × 36/100 = '+36*n+' g')
}
function train(a:Stage){
  for(const y of [.02,-.33])a.rod([-4,y,0],[4,y,0],.034,cream,0,'铁路')
  for(const i of range(33))a.box(-4+i*.25,-.15,-.13,.067,.71,.14,wood,0,'轨枕')
  for(const [i,x] of [-4,-.67,3.62].entries()){
    a.rod([x,-.59,0],[x,-1.13,0],.056,gold,i,'车站')
    a.label(['0','700','1600'][i],[x,-1.46],i,.4)
  }
  const g=a.group(-4,.46,0,0,'列车')
  g.add(a.box(-.37,0,0,.81,.48,.43,cream),a.ball(0,0,0,.23,sky))
  a.actions.push((s,t)=>g.position.x=-4+(s===0?0:s===1?t*700:Math.min(1600,700+980*t))/210)
  a.label('700 ÷ 2.5 = 280 km/h',[0,1.78],1,.49)
  result(a,'280 × 6 = 1680 > 1600    能到达')
}
function driving(a:Stage,n:number,ev:boolean){
  const use=ev?n*3:n*1.6
  const frac=ev?Math.min(use/65,1):use/24
  const x=-3.71
  a.box(0,-.62,0,7.72,.17,.52,wood,0,'公路')
  const car=a.cart(x,.05,red,0,'匀速示意')
  a.size(car,.64)
  a.move(car,1,[x+7.36*n/(ev?24:15),.05])
  a.box(0,1.67,0,7.54,.74,.26,cream,0,ev?'电池容量六十五千瓦时':'耗油量刻度')
  if(ev)a.box(0,1.67,.23,7.4,.57,.21,green,0,'可用电量')
  const meter=a.box(0,1.67,.41,7.4*frac,.58,.18,ev?blue:gold,1,ev?'耗电量':'用油量')
  a.animate(1,t=>{meter.scale.x=t;meter.position.x=-3.7+3.7*t*frac})
  a.label(20*n+' km',[0,-1.32],2)
  result(a,ev?use+' kWh    '+(use<=65?'剩余 '+(65-use):'还差 '+(use-65))+' kWh':20*n+' ÷ 100 × 8 = '+ +use.toFixed(1)+' L')
}
function meeting(a:Stage,n:number){
  const dist=n*40,time=dist/300
  for(const i of range(n)){
    const x=-3.85+7.7*i/n
    segment(a,x,x+7.7/n,-.24,0,i%2?cream:green,'图上一厘米')
  }
  for(const d of [-1,1]){
    const car=a.cart(3.85*d,d<0?.41:1.34,d<0?red:gold,1,d<0?'每小时一百五十五千米':'每小时一百四十五千米')
    a.size(car,.52)
    a.move(car,1,[7.7/60,d<0?.41:1.34])
    segment(a,3.85*d,7.7/60,-1.06,2,d<0?red:gold,'各自行驶的距离')
  }
  result(a,dist+' ÷ (155 + 145) = '+time+' h')
}
function remaining(a:Stage,n:number){
  for(const i of range(4)){
    const x=(i-2)*1.85
    segment(a,x,x+1.76,-.21,i<3?0:2,i<3?sky:green,'四分之一')
    a.label(n+' h',[x+.87,-.87],i<3?1:2,.38)
  }
  const car=a.cart(-3.71,.62,red,0,'车辆')
  a.size(car,.61)
  a.actions.push((s,t)=>car.position.x=-3.71+1.85*(s===0?0:s===1?3*t:3+t))
  result(a,3*n+' ÷ 75% − '+3*n+' = '+n+' h')
}
function tiles(a:Stage){
  for(const [k,n] of [8,6].entries()){
    const x=k?2.07:-2.07,w=3.63/n
    for(const i of range(n))for(const j of range(n)){
      const tile=a.box(x+(i-(n-1)/2)*w,.36+(j-(n-1)/2)*w,0,w-.025,w-.025,.13,k?green:blue,k,'一块方砖')
      a.animate(k,t=>tile.scale.setScalar(Math.max(0,Math.min(1,n*t-i))))
    }
    segment(a,x-1.81,x+1.81,2.31,2,gold,'边长四点八米')
  }
  result(a,'64 × 0.6² ÷ 0.8² = 36 块')
}
function trees(a:Stage){
  for(const [j,n] of [21,22,20].entries()){
    const x=(j-1)*2.84
    a.label(2*n+' 人',[x,2.11],0,.43)
    segment(a,x-1.21,x+1.21,1.69,0,cream,'两人一棵')
    for(const i of range(n)){
      const tree=a.tree(x+(i%5-2)*.49,1.03-Math.floor(i/5)*.57,1,.205)
      a.animate(1,t=>tree.scale.setScalar(.205*Math.min(1,Math.max(0,t*n-i))))
    }
    a.label(n+' 棵',[x,-1.63],2,.43)
  }
  result(a,'63 ÷ (42 + 44 + 40) = 1/2')
}
function angle(a:Stage,right:boolean){
  const values=right?[67.5,22.5,90]:[60,20,100]
  const [l,r]=values.map(v=>Math.tan(v*pi/180))
  const x=6*r/(l+r),h=x*l
  const p=[[-3,-.84],[3,-.84],[x-3,h-.84]]
  for(const i of range(3)){
    const u=p[i],v=p[(i+1)%3],d=Math.atan2(v[1]-u[1],v[0]-u[0])
    a.rod([...u,0],[...v,0],.052,cream,0,'三角形')
    const arc=a.solid(new a.T.CircleGeometry(.82,32,d,values[i]*pi/180),[gold,sky,green][i],[...u,.08],i===2?1:2,'内角')
    a.animate(i===2?1:2,t=>arc.scale.setScalar(t))
    a.label(values[i]+'°',[u[0],u[1]+(i===2?.42:-.58)],i===2?1:2,.44)
  }
  result(a,right?'90° ÷ 4 = 22.5°    3 × 22.5° = 67.5°':'180° ÷ 9 = 20°    最大角 100°')
}
function wire(a:Stage,n:number){
  for(const j of range(2)){
    a.rod([-3.63+j*1.31,1.27,0],[-2.32+j*1.31,1.27,0],.064,j?cream:gold,0,'样品一米')
    a.move(a.drum(-2.34,1.03,0,.46,.29,sky,1,'一米重七十五克'),1,[-2.98+j*1.31,-.14,0])
  }
  a.label('2 m  /  150 g',[-2.31,1.87],0,.45)
  a.label('75 g/m',[-2.31,-1.02],1,.47)
  const pts=range(241).map(i=>{
    const theta=i*2*pi*n/240
    return new a.T.Vector3(1.95+1.42*Math.cos(theta),.36+1.42*Math.sin(theta),i/240*n*.157-.73)
  })
  const coil=a.solid(new a.T.TubeGeometry(new a.T.CatmullRomCurve3(pts),240,.063,8),gold,[0,0,0],2,'均匀铁丝，每圈示意四米')
  a.animate(2,t=>{coil.rotation.y=.64*t;coil.position.x=1.95*(1-Math.cos(.64*t));coil.position.z=1.95*Math.sin(.64*t)})
  result(a,n*300+' ÷ 75 = '+4*n+' m    '+(n>=9?'够用':'不够'))
}
function meals(a:Stage,n:number,total:boolean){
  const values=total?[160,110,n]:[n,250-n]
  for(const [i,v] of values.entries()){
    const x=total?(i-1)*2.54:(i-.5)*3.6
    a.drum(x,-1.21,0,1.19,.18,cream,0,'餐盘')
    for(const j of range(Math.floor(v/10))){
      const item=a.ball(x+.39*(j%5-2),-.91+Math.floor(j/5)*.41,0,.19,[gold,green,red][i],i,'一颗代表十克')
      a.animate(i,t=>item.position.y=-.91+Math.floor(j/5)*.41+.87*(1-t))
    }
    a.label(v+' g',[x,1.96],i,.43)
    if(!total)segment(a,x-1.22,x-1.22+v/100,1.37,2,i?green:gold,'各项质量')
  }
  result(a,total?'160 + 110 + '+n+' = '+(270+n)+' g':n+' ÷ 250 = '+n*.4+'%')
}
export const ratioReview:[string,Entry[]][]=[
  ['第五章',[
    ['大小圆的半径比 · 周长和面积怎么变','直径 大小圆半径比五比三，直径比也是五比三。','边界 周长等于直径乘圆周率，周长比仍是五比三。','圆面 半径要平方，面积之比是二十五比九。',a=>circles(a,false)],
    adjust('梯形上下底固定 · 面积与高成正比例吗',['第二个梯形的高',2,7,5],['底边','换高','检验'],n=>({
      steps:['上底三，下底六，左边的高是三。','保持两底不变，第二个梯形的高改成'+n+'。','面积是'+4.5*n+'，面积除以高总是四点五，所以成正比例。'],demo:a=>trap(a,n,false)
    })),
    adjust('同一段距离换地图 · 图上长度怎么变',['第一张图的厘米数',2,9,5],['实距','换图','新长度'],n=>({
      steps:['第一张图每厘米代表二十千米，量得'+n+'厘米，实距是'+20*n+'千米。','第二张图每厘米代表五十千米。','实际距离不变，除以五十，图上应量得'+ +(n*.4).toFixed(1)+'厘米。'],demo:a=>scale(a,n,true)
    })),
    adjust('给定溶解上限 · 水量增加后怎样按比算',['水量（百克）',1,5,3],['条件','份数','合计'],n=>({
      steps:['按题设，在相同条件下一百克水最多能溶解三十六克盐。','把'+100*n+'克水分成'+n+'份，每份一百克。','最多溶解'+36*n+'克。这里的基准是水的质量。'],demo:a=>salt(a,n)
    })),
    ['高速列车经过中途站 · 六小时能否到达','全程 线路全长一千六百千米。','中途 九点出发，十一点半到中途站。七百千米用时两小时半，平均每小时二百八十千米。','判断 照这样匀速行驶，六小时能行一千六百八十千米，所以能到达。',train],
    adjust('读完一本书 · 提前完成要多读多少',['天数档位（三、四、六、八天）',1,4,3],['总页数','新计划','每天'],i=>{
      const n=[3,4,6,8][i-1]
      return {steps:['每天三十页，八天读完，全书二百四十页。','打算用'+n+'天读完。','每天要读'+240/n+'页，和原来比每天多读'+(240/n-30)+'页。'],demo:a=>cargo(a,i,true)}
    }),
    adjust('里程耗电表 · 满电够不够全程',['路程（每格二十千米）',6,24,21],['比值','总耗电','核对'],n=>({
      steps:['每一百二十千米用十八千瓦时，假设每千米耗电量保持不变。','行驶'+20*n+'千米，需要'+3*n+'千瓦时。','只按表中数据计算，六十五千瓦时'+(3*n<=65?'足够，还余'+(65-3*n):'不够，还缺'+(3*n-65))+'千瓦时。'],demo:a=>driving(a,n,true)
    })),
    ['梯形先缩小再放大 · 合在一起是多少倍','原图 记住梯形的两条底边和高。','缩小 每条边和高变为原来的一半。','放大 再按三比一放大，长度变为原来的二分之三，面积是原来的四分之九。',a=>trap(a,4,true)],
    ['半圆放大 · 直径这条边也算周长','直径 新旧直径之比为三比二。','弧线 半圆弧和直径都按同样的倍数变化，把它们相加，周长比也是三比二。','面积 两个圆的面积都取一半，面积比为九比四。',a=>circles(a,true)],
    adjust('地图量距后求两车相遇时间',['图距（每格三厘米）',5,10,10],['比例尺','速度和','相遇'],n=>({
      steps:['图上一厘米代表四十千米，'+3*n+'厘米就是'+120*n+'千米。','两车相向而行，每小时分别行一百五十五和一百四十五千米，间距每小时缩短三百千米。','总距离除以速度和，'+120*n/300+'小时后相遇。'],demo:a=>meeting(a,3*n)
    })),
    adjust('记录表里的百千米油耗 · 估算全程用量',['里程（每格二十千米）',3,15,9],['假设','里程','油量'],n=>({
      steps:['用自拟的行车记录，每百千米耗油八升。','在单位里程耗油量不变的模型里行驶'+20*n+'千米。','里程除以一百，再乘八，耗油'+ +(1.6*n).toFixed(1)+'升。'],demo:a=>driving(a,n,false)
    })),
    adjust('已经走了百分之七十五 · 还要多久',['每段用时（小时）',1,3,1],['已行','全程','剩下'],n=>({
      steps:['把全程等分成四段，走完三段用了'+3*n+'小时。','速度不变，全程用时是'+3*n+'除以百分之七十五，等于'+4*n+'小时。','减去已经用掉的时间，还要'+n+'小时。'],demo:a=>remaining(a,n)
    })),
    ['方砖换尺寸 · 块数跟谁成反比例','原铺法 边长零点六米，八行八列，共六十四块。','换砖 改用边长零点八米的方砖，每边排六块。','核对 地面面积不变，块数与每块的面积成反比例。忽略缝隙和损耗，需要三十六块。',tiles],
    ['三个班分配树苗 · 每人对应多少棵','总人数 三个班人数分别是四十二、四十四和四十，总共一百二十六人。','分配 六十三棵除以一百二十六人，平均每两人分到一棵。','核对 三个班分别分到二十一、二十二、二十棵，加起来正好六十三棵。',trees],
    ['三角形内角比 · 怎样判断是不是钝角三角形','总量 三个角按五比三比一分配一百八十度。','最大角 一共九份，每份二十度。最大的角占五份，有一百度。','分类 另两个角为六十度和二十度。最大角超过九十度，是钝角三角形。',a=>angle(a,false)],
    ['直角三角形两个锐角 · 为什么只分九十度','总和 三角形的三个角加起来一百八十度。','减去直角 先去掉一个直角，还剩九十度。','分配 两个锐角的比是三比一，九十度分成四份，得到六十七点五度和二十二点五度。',a=>angle(a,true)],
    adjust('铁丝够三十六米吗 · 取样称重估算长度',['整捆质量（每格三百克）',5,12,10],['取样','每米','整捆'],n=>({
      steps:['均匀铁丝取两米样品，称得一百五十克。','一百五十除以二，每米七十五克。','整捆'+300*n+'克，除以七十五，约有'+4*n+'米，'+(n>=9?'够':'不够')+'三十六米。'],demo:a=>wire(a,n)
    })),
  ]],
  ['综合与实践',[
    adjust('午餐记录 · 统一单位后核算总质量',['第三项（每份十克）',3,15,8],['第一项','第二项','合计'],n=>({
      steps:['用模拟记录练习加总。第一项零点一六千克，换成一百六十克。','第二项一百一十克，先得到二百七十克。','第三项'+10*n+'克，三项合计'+(270+10*n)+'克。'],demo:a=>meals(a,n*10,true)
    })),
    adjust('午餐调查 · 用质量占比核对记录',['第一项（每份十克）',5,18,10],['总质量','另一项','占比'],n=>({
      steps:['模拟记录两项合计二百五十克，第一项'+10*n+'克。','另一项是'+(250-10*n)+'克。','第一项占百分之'+4*n+'。这个比例只说明质量构成，不能单独判断营养。'],demo:a=>meals(a,n*10,false)
    })),
  ]],
]
