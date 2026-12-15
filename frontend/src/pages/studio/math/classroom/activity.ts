import {type LessonScene,sky,green,gold,red,cream,navy,blue,wood,colors,pi,range} from './stage.ts'

type Stage=Parameters<LessonScene>[0]
function court(a:Stage){
  a.path([[-4,-1.86],[4,-1.86],[4,1.86],[-4,1.86],[-4,-1.86]],cream,0,.035,'边界')
  a.path([[0,-1.86],[0,1.86]],cream,0,.025)
}
const playBall=(points:number[][],players:number[][],type:string):LessonScene=>a=>{
  court(a)
  for(const [i,[x,y,dx,dy]] of players.entries()){
    const p=a.actor(x,y,i===2?red:sky,0,i===2?'对方':'队员',.47)
    if(dx!==undefined)a.move(p,1,[dx,dy])
  }
  if(type==='网')for(const y of range(8))a.path([[-.1,y*.48-1.8,.1],[.1,y*.48-1.8,.1]],gold,0,.043,'球网')
  if(type==='篮')a.ring(3.47,0,.1,.41,red,0,'篮筐')
  const ball=a.ball(0,0,.66,.21,gold,0,'球的位置')
  points.slice(1).forEach((p,i)=>{
    const from=points[i]
    a.path([[...from,.39],[...p,.39]],colors[i],i,.048,'第 '+(i+1)+' 段路径')
  })
  a.actions.push((s,t)=>{
    const [x,y]=points[s],[u,v]=points[s+1]
    ball.position.set(x+(u-x)*t,y+(v-y)*t,.65+Math.sin(pi*t)*(type==='网'?1.7:.4))
  })
  a.captions()
}
const records=(list:number[],unit:string,target?:number):LessonScene=>a=>{
  a.label(unit,[0,2.03],0,.58)
  a.graph(list,-3,-1.62,6,1)
  const max=Math.max(...list)
  const points=list.map((v,i)=>[-3+i*6/(list.length-1),-1.62+2.7*(target??v)/max,.51])
  a.path(points,gold,2,.065,target?'计划':'变化趋势')
  a.move(a.ball(points[0][0],points[0][1],.57,.16,red,2,'对比'),2,points.at(-1)!)
  a.captions()
}
function bench(a:Stage){
  a.box(0,-1.38,0,7.7,.21,1.87,wood,0,'工作台')
  for(const d of [-1,1])a.box(3.22*d,-1.67,0,.24,.61,1,wood)
}
const schedule=(tasks:string[],days:number[]):LessonScene=>a=>{
  let offset=0
  for(const i of range(3)){
    const x=-3.96+offset*.96,y=1.42-i*1.41
    for(const j of range(days[i]))a.move(a.box(-3.96+j*.96,y,0,.89,.67,.61,colors[i],0,tasks[i]),i,[x+j*.96,y])
    a.label(tasks[i],[x+days[i]*.96+.59,y],i,.43)
    offset+=days[i]
  }
  a.captions()
}
const counter=(item:string,n:number,price:number):LessonScene=>a=>{
  bench(a)
  for(const i of range(n)){
    const x=(i-(n-1)/2)*1.45
    if(item==='苹果')a.fruit(x,-.92)
    else a.drum(x,-.57,0,.32,1.41,wood,0,item)
    for(const j of range(price))a.move(a.drum(x,1.31,0,.41,.17,gold,1,'1 元'),1,[x,.4+j*.21])
  }
  a.label(n+' × '+price+' = '+n*price+' 元',[0,1.96],2)
  a.captions()
}
const meeting=(topic:string,prop:string):LessonScene=>a=>{
  a.actor(-2.56,-.22,sky,0,'提问者')
  a.actor(2.56,-.22,green,0,'受访者')
  a.label(topic,[0,1.78])
  a.move(a.ball(-1.93,.79,0,.19,gold,1,'提出问题'),1,[1.92,.79],.37)
  if(prop==='话筒'){
    a.move(a.drum(-1,-.41,0,.13,.69,navy,1,'获得同意后记录'),1,[1,-.41])
    a.move(a.ball(-1,0,0,.22,cream,1,'话筒'),1,[1,0])
  }else if(prop==='工作')a.cart(0,-1,red,1,'工作场景')
  else if(prop==='送书')a.move(a.book(-2,-.33,.7,gold,1,'借阅图书'),1,[2,-.33,.7])
  else a.tree(0,-1.55,1,.87)
  a.move(a.book(2,-.89,.73,blue,2,'反馈记录'),2,[-1.81,-.89,.73],.42).rotation.x=.85
  a.captions()
}
const shelf=(purpose:string):LessonScene=>a=>{
  bench(a)
  for(const x of [-3.4,0,3.4])a.box(x,-.17,0,.16,2.28,1.41,wood,x===0?1:0,'隔板')
  if(purpose==='收纳')a.path([[-3.4,1.47],[3.4,1.47]],gold,0,.054,'宽度')
  for(const i of range(6)){
    const x=i-2.5
    if(purpose==='纸盒')a.move(a.drum(x,1.4,.3,.15,1.56,colors[i],0,'彩笔'),2,[x,-.51])
    else a.move(a.book(x,1.42,0,i<3?sky:green,0,'图书'),1,[x,-.49]).rotation.z=pi/2
  }
  if(purpose!=='纸盒')for(const d of [-1,1])a.label(purpose==='收纳'?(d<0?'常用':'备用'):(d<0?'科学':'故事'),[d*1.65,.66],2)
  a.captions()
}
const reports=(topic:string,values:number[],kind:string):LessonScene=>a=>{
  if(kind==='树')a.tree(-3,-1.4)
  if(kind==='人')a.actor(-3,0,sky,0,'汇报人')
  if(kind==='书')a.book(-3,0,0,red,0,'研究资料').rotation.x=1.13
  if(kind==='灯')a.ball(-3,0,0,.72,gold,0,'照明设备')
  a.label(topic,[-2.98,1.82],0,.46)
  a.graph(values,-1,-1.56,4.5,1,green)
  const i=values.indexOf(Math.max(...values))
  a.move(a.ring(-1,1.31,.54,.56,gold,2,'重点数据'),2,[-1+i*4.5/(values.length-1),1.31])
  a.captions()
}
export const activity:Record<string,LessonScene>={
  跳绳节奏(a){
    const p=a.actor(0,-.28,sky,0,'跳绳者',1.23)
    const rope=a.ring(0,0,0,1.83,gold,0,'跳绳')
    a.actions.push((s,t)=>{rope.rotation.x=(s+t)*pi/1.5;p.position.y=-.28+(s===0?0:s===1?.69*t:.69*(1-t))})
    a.path([[-3,-1.88],[3,-1.88]],cream,2)
    a.captions()
  },
  身体平衡(a){
    const p=a.actor(0,.14,green,0,'身体',1.49)
    const point=a.ball(0,0,.72,.17,gold,1,'重心')
    a.actions.push((s,t)=>{const u=s===0?0:s===1?Math.sin(t*1.5*pi):t-1;p.rotation.z=u*.32;p.position.x=-u*.53;point.position.x=p.position.x})
    a.path([[-1,-1.76],[1,-1.76]],gold,0,.08,'支撑范围')
    a.captions()
  },
  接力配合(a){
    a.move(a.actor(-3.5,0,sky,0,'第一棒'),0,[-.8,0])
    a.move(a.actor(.8,0,red,0,'第二棒'),2,[3.5,0])
    const rod=a.drum(-3,-.24,.51,.095,.8,gold,0,'接力棒')
    rod.rotation.z=pi/2
    a.actions.push((s,t)=>rod.position.x=s===0?-3+2.7*t:s===1?-.3+.6*t:.3+2.7*t)
    a.label('接！',[0,1.51],1)
    a.captions()
  },
  篮球运球(a){
    a.actor(-1,.12,blue,0,'运球队员',1.47).rotation.z=-.19
    for(const i of range(5))a.rod([0,.24,.41],[.45,.1,.13*i],.054,cream,1,'手指')
    const ball=a.ball(.46,-.36,.41,.48,red,1,'篮球')
    a.animate(2,t=>ball.position.y=-1.38+1.01*Math.abs(Math.cos(t*3*pi)))
    a.path([[-2,-1.89],[2,-1.89]],cream)
    a.captions()
  },
  跑步节奏(a){
    for(const i of range(2)){
      const y=i?-.9:1
      const runner=a.actor(-3.52,y,colors[i],i,'跑步者',.71)
      for(const j of range(7))a.ball(-3.5+j*(i?1.15:.8),y-.86,0,.075,cream,i,'脚印')
      a.animate(2,t=>{runner.position.x=-3.52+t*(i?6.9:4.8);runner.position.y=y+.14*Math.abs(Math.sin(t*6*pi))})
    }
    a.captions()
  },
  足球传球(a){
    a.actor(-2.64,-.24,green,0,'传球队员')
    a.actor(2.84,-.24,sky,0,'目标队员')
    a.path([[-2,-1.56],[3,-1.56]],gold)
    a.ring(-2.8,-1.28,.35,.29,red,1,'支撑脚')
    a.move(a.ball(-2,-1.2,.46,.29,cream,0,'足球'),2,[2.32,-1.2],.14)
    a.captions()
  },
  排球垫球(a){
    a.actor(-1.9,-.36,blue,0,'垫球者')
    for(const z of [-.26,.26])a.rod([-1.86,-.28,z],[-.47,.17,z],.14,cream,1,'前臂')
    const ball=a.ball(-3,1.77,.29,.33,gold,0,'排球')
    a.animate(1,t=>ball.position.set(-3+2*t,1.77-1.39*t,.29))
    a.animate(2,t=>{ball.position.x+=4.58*t;ball.position.y+=t+3*t*(1-t)})
    a.captions()
  },
  运动与合作:playBall([[-3,1],[-2,.6],[1,-1],[3,.72]],[[-3,1,3,.72],[1,-1]],'场'),
  田径分道(a){
    for(const i of range(3)){
      const r=.87+i*.48
      for(const d of [-1,1]){
        a.path([[-2,d*r],[2,d*r]],colors[i],0)
        a.path(range(29).map(j=>[d*(2+r*Math.sin(pi*j/28)),r*Math.cos(pi*j/28)]),colors[i],1)
      }
      a.move(a.ball(-1.6,-r,.12,.13,cream,2,'起跑点'),2,[-1.6+i*1.41,-r])
    }
    a.captions()
  },
  篮球防守站位:playBall([[-3,1],[-2,.5],[1,-.81],[2,-.44]],[[-3,1],[1,-1],[1.66,1,2.61,-.29]],'篮'),
  羽毛球落点:playBall([[-3,1],[.66,-.64],[-3.46,-.94],[3.44,1]],[[1,1,3,.4],[-2,.2]],'网'),
  足球二过一:playBall([[-3,0],[0,1.25],[0,1.25],[3,-.69]],[[-3,0,3,-.69],[0,1.25],[0,-.21]],'场'),
  耐力跑配速:records([68,71,74,67],'每圈用时（秒）',70),
  球赛规则意识:playBall([[1,1],[3,0],[4.52,-.75],[3.76,-.45]],[[1,1],[3,-.86]],'界'),
  运动计划:schedule(['活动','休息','记录'],[3,2,1]),
  篮球快攻:playBall([[-3,-1],[-2,-.63],[1,1],[3.51,0]],[[-3,-1,2,-1],[1,1],[2,0]],'篮'),
  排球三次触球:playBall([[-3,.62],[-1.84,-1],[-.58,.73],[3.49,-1]],[[-3,.62],[-1.84,-1],[-.58,.73]],'网'),
  比赛循环制(a){
    const teams=[[-2.4,1.44],[2.4,1.44],[2.4,-1.44],[-2.4,-1.44]]
    teams.forEach(([x,y],i)=>{
      a.ball(x,y,0,.44,colors[i],0,'队伍')
      a.label('甲乙丙丁'[i],[x,y,.55])
      for(let j=0;j<i;j++)a.path([[x,y],teams[j]],cream,j===0?0:1)
    })
    a.label('4 × 3 ÷ 2 = 6 场',[0,0,.71],2)
    a.captions()
  },
  体能数据分析:records([18,16,15,14],'同距离用时（秒）'),
  团队复盘:playBall([[-3,-1],[-1,.63],[1.61,1.23],[3,-1]],[[-3,-1,3,-1],[-1,.63,1.61,1.23],[.82,0]],'场'),
  垃圾分类(a){
    for(const d of [-1,1]){
      a.drum(d*2,-.83,0,.89,1.54,d<0?blue:green,1,d<0?'可回收物':'厨余垃圾')
      a.label(d<0?'可回收物':'厨余垃圾',[d*2,-.8,1],1)
    }
    a.move(a.drum(-.74,1.21,0,.27,.79,cream,0,'空易拉罐'),2,[-2,0])
    a.move(a.fruit(.74,1.21),2,[2,0])
    a.captions()
  },
  整理工具(a){
    bench(a)
    for(const i of range(6)){
      const tool=i%2?a.drum(i-2.5,0,0,.12,1.49,gold,0,'彩笔'):a.box(i-2.5,0,0,.36,1.67,.13,sky,0,'直尺')
      a.move(tool,1,[(i%2?1:-1)*(1+i*.35),-.34],.42)
    }
    a.move(a.ring(-2,-.25,.6,1.18,green,2,'清点数量'),2,[2,-.25])
    a.captions()
  },
  衣物洗护标志(a){
    const tub=a.solid(new a.T.CylinderGeometry(2.45,1.9,2.47,40,1,true),blue,[0,.34,-.12],0,'洗涤盆')
    tub.userData.scale.z=.42
    const water=a.drum(0,.66,0,2.19,.09,sky,0,'水面')
    water.userData.scale.z=.4
    a.animate(0,t=>water.position.y=-.58+1.24*t)
    a.path([[-2.53,1.67],[-1.91,-.92],[1.91,-.92],[2.53,1.67]],cream,0,.11,'水盆')
    a.path(range(45).map(i=>[i*.1-2.2,.86+.13*Math.sin(i*.47),1.02]),sky,0,.07)
    a.label('30',[0,.02],1,1.16)
    a.path([[-2,-1.37],[2,-1.37]],gold,2,.11,'轻柔程序')
    a.captions()
  },
  节约材料(a){
    a.box(0,0,-.21,6.2,3.53,.17,cream,0,'纸张')
    a.move(a.box(-3,0,0,3.91,3.38,.1,blue,1,'大片'),1,[-1.04,0])
    for(const y of [-.83,.83])a.box(1.71,y,0,1.36,1.56,.15,green,1,'小片')
    a.move(a.box(2.77,0,0,.54,3.41,.14,gold,2,'余料'),2,[3.96,0])
    a.captions()
  },
  班级值日(a){
    for(const i of range(3)){
      const x=i*2.72-2.72
      a.box(x,-1.26,0,2.63,.14,2,colors[i],0,'责任区')
      a.move(a.actor(-3.5,0,colors[i],1,'值日生'),1,[x,0])
      a.path([[x-.33,1.65],[x,1.38],[x+.5,1.94]],green,2,.073,'检查合格')
    }
    a.captions()
  },
  旧物利用:shelf('纸盒'),
  家庭采购:counter('苹果',3,4),
  服务岗位:meeting('图书借阅','送书'),
  收纳空间:shelf('收纳'),
  校园节能:reports('用电量对比',[16,12,9],'灯'),
  材料成本:counter('木料',5,3),
  劳动协作(a){
    bench(a)
    for(const d of [-1,1])a.actor(2.76*d,0,d<0?sky:green,0,'分工制作')
    for(const i of range(4))a.move(a.box(i%2?2:-2,0,.49,1.68,.36,.69,colors[i],1,'交接零件'),1,[0,i*.38-.99])
    a.ring(0,-.36,1,1.21,gold,2,'成品检查')
    a.captions()
  },
  社区服务:meeting('认养树木','树'),
  职业体验(a){
    a.actor(-2.73,-.18,green,0,'设计师')
    a.book(-1.66,-.51,.41,blue,0,'设计稿').rotation.x=.86
    a.building(2,0,red,1,'建筑模型')
    a.move(a.ring(-1.67,-.57,1,.87,gold,2,'对照设计'),2,[2,0])
    a.captions()
  },
  项目工期:schedule(['制作','装配','检查'],[2,3,2]),
  质量管理(a){
    bench(a)
    for(const i of range(5))a.drum(i*1.4-2.8,i===3?.14:-.25,0,.37,i===3?2.83:2.08,sky,0,'抽查样品')
    a.move(a.box(-3.49,1,.51,7,.1,.15,cream,1,'高度上限'),1,[0,1])
    a.ring(1.4,1.26,.61,.61,red,2,'超过上限')
    a.captions()
  },
  物品维护(a){
    a.cart(-2.68,0,blue,0,'模型车')
    a.book(0,0,0,green,1,'保养说明').rotation.x=1.12
    for(const i of range(12))a.box(1.55+i%4*.66,1-Math.floor(i/4)*.8,0,.55,.65,.31,i===6?gold:cream,2,(i+1)+' 月')
    a.move(a.ring(1.55,1,.51,.46,red,2,'维护月份'),2,[2.87,.2])
    a.captions()
  },
  服务设计(a){
    a.actor(-3,0,sky,0,'访谈对象')
    a.building(2.8,0,green,1,'借书处')
    a.move(a.book(2.58,-.7,1,red,1,'自助借还'),2,[-2.54,-.31,.71],.76)
    a.captions()
  },
  资源利用(a){
    for(const i of range(10)){
      const strip=a.box(-3.15+i*.7,0,0,.63,2.8,.46,i<8?green:gold,0,i<8?'成品':'余料')
      a.move(strip,i<8?1:2,[i<8?-3.88+i*.7:2.85+(i-8)*.7,0])
    }
    a.label('8 / 10',[0,1.86],2)
    a.captions()
  },
  劳动成果评价(a){
    a.book(-3,0,0,green,0,'工作记录').rotation.x=1.12
    a.box(1,0,0,3.16,.22,1.26,wood,1,'长凳')
    for(const x of [0,2])a.box(x,-.73,0,.26,1.24,1,wood,1)
    a.move(a.box(1,1.97,-.49,3.15,1.22,.24,gold,2,'增加靠背'),2,[1,.9])
    a.captions()
  },
  树木观察卡(a){
    a.tree(-2,-1.58,0,1.34)
    const leaf=a.ball(1.83,.35,0,.71,green,1,'叶形')
    leaf.userData.scale.set(1,1.77,.28)
    a.animate(1,t=>leaf.rotation.z=-.68*t)
    a.path([[.87,-.84,.25],[2.67,1.48,.25]],cream,1,.043,'叶脉')
    a.label('4 月 8 日',[2,-1.41],2)
    a.captions()
  },
  影子日记(a){
    a.drum(0,-.11,0,.16,2.37,wood,0,'固定标杆')
    a.move(a.ball(-3,1.32,0,.49,gold,1,'太阳'),1,[-.71,2.13],.21)
    for(const [i,w] of [3.63,1.24].entries())a.box(w/2,-1.31-i*.39,0,w,.19,.42,colors[i],2,'影长')
    a.captions()
  },
  图书角调查:reports('分类借阅次数',[5,11,8],'书'),
  校园声音地图(a){
    for(const i of range(3)){
      const x=i*3-3
      a.size(a.building(x,-.3,colors[i],0,['教室','操场','食堂'][i]),.68)
      for(const j of range(i+1)){
        const r=a.ring(x,-.92,.81,.43+j*.37,colors[i],1,'声音强弱示意')
        a.animate(1,t=>r.scale.setScalar(t))
      }
      a.label(['轻','中','响'][i],[x,-1,.92],2)
    }
    a.captions()
  },
  水量调查(a){
    for(const [i,value] of [12,15].entries()){
      const x=i*4-2
      a.ring(x,0,0,1.47,sky,i,'水表')
      for(const j of range(10))a.ball(x+1.2*Math.sin(j*pi/5),1.2*Math.cos(j*pi/5),0,.07,cream,i)
      const g=a.group(x,0,0,i,'指针')
      g.add(a.box(0,.51,0,.085,1,.21,red))
      a.animate(i,t=>g.rotation.z=-t*(value-10)*pi/5)
      a.label(value+' m³',[x,1.83],i)
    }
    a.label('15 − 12 = 3 m³',[0,-1.91],2)
    a.captions()
  },
  设计问卷(a){
    a.label('每天阅读多久？',[0,1.85])
    for(const i of range(3)){
      a.ring(i*3-3,0,0,.51,sky,1,'单选')
      a.label(['不足半小时','半小时至不足1小时','1小时及以上'][i],[i*3-3,-1],1,.38)
    }
    a.move(a.ball(-3,0,.26,.34,gold,2,'选择一个答案'),2,[0,0])
    a.captions()
  },
  设计路线(a){
    a.actor(-3.53,0,green,0,'起点',.76)
    a.building(3.26,0,red,0,'终点')
    a.path([[-3,0],[-1,1.44],[2,1.44],[3,0]],sky,1)
    a.path([[-3,0],[3,0]],gold,1)
    a.box(0,0,.1,.26,.82,.32,red,2,'关闭')
    a.move(a.ball(-3,0,.26,.21,cream,2,'改道'),2,[2.8,0],1.62)
    a.captions()
  },
  毕业展览(a){
    for(const i of range(4)){
      const x=-3+i*2
      a.move(a.book(0,.63,0,colors[i],0,'毕业作品'),1,[x,.66]).rotation.x=1.2
    }
    a.move(a.actor(-3,-.95,green,2,'讲解员',.7),2,[3,-.95])
    a.captions()
  },
  口述史访谈:meeting('可以录音吗？','话筒'),
  校园无障碍观察(a){
    for(const i of range(6))a.box(i*.81-2,-1.23+i*.21,0,.79,.44+i*.42,1,wood,0,'台阶')
    a.move(a.ring(-3.73,-.63,.71,.56,sky,1,'轮椅示意'),1,[-2.86,-.63])
    a.rod([-2.61,-1.05,.84],[2.54,1.22,.84],.13,gold,2,'坡道示意')
    a.captions()
  },
  社区公共空间(a){
    a.tree(2.84,-1.39)
    a.move(a.ball(-3.51,1.08,0,.47,gold,0,'观察时段'),0,[2,1.18],.87)
    for(const i of range(5))a.actor(-3.25+i*1.14,-.54,i<2?sky:gold,1,'活动人群',.74)
    a.label('散步 2 人　锻炼 3 人',[-.58,.94],2)
    a.captions()
  },
  纸桥设计(a){
    for(const d of [-1,1]){
      const x=d*2.2
      for(const j of [-1,1])a.box(x+j*1.44,-.79,0,.45,1.51,1.34,wood,1,'支点')
      a.path(range(17).map(i=>[x-1.66+i*.2075,d<0?0:i%2*.23,0]),cream,0,.086,d<0?'平铺':'折叠')
      a.move(a.drum(x,1.83,0,.51,.65,gold,2,'同一砝码'),2,[x,d<0?.39:.62])
    }
    a.captions()
  },
  地方文化调查(a){
    a.book(-2.53,0,0,red,0,'地方志').rotation.x=1.17
    a.building(2,0,gold,1,'古建筑')
    a.move(a.ring(-2.53,0,.91,1.1,sky,2,'对照形制'),2,[2,.32])
    a.captions()
  },
  生涯访谈:meeting('交通服务岗位','工作'),
  研究性学习选题:reports('树高样本（米）',[3,5,4,2],'树'),
  抽样调查(a){
    for(const i of range(18)){
      const x=i%6*1.28-3.18,y=1.35-Math.floor(i/6)*1.36
      a.actor(x,y,colors[Math.floor(i/6)],0,'不同年级',.5)
      if(i%6===2||i%6===4)a.move(a.ring(x,1.78,0,.58,gold,1,'选取样本'),1,[x,y,.43])
    }
    a.path([[-4,-2],[4,-2]],red,2,.045,'核查覆盖范围')
    a.captions()
  },
  证据整理(a){
    for(const i of range(6)){
      const b=a.book(i*1.24-3.1,1.04,0,i%2?sky:gold,0,'资料 '+(i+1))
      a.move(b,1,[i%2?2:-2,Math.floor(i/2)*.54-.52])
    }
    a.path([[-1.21,.53],[1.21,-.53]],red,2,.066,'矛盾记录')
    a.captions()
  },
  研究报告:reports('阅读样本（人）',[6,9,8,4],'书'),
  项目答辩:reports('参与人数',[8,13,16],'人'),
  学习档案(a){
    a.book(-3,-.18,0,green,0,'档案').rotation.x=1.17
    a.tree(0,-1.48,1,.74)
    a.tree(2.73,-1.48,1,1.24)
    a.path([[-.68,.46],[2.25,1.84],[1.63,1.86]],gold,2,.07,'表现细节增加')
    a.captions()
  },
}
