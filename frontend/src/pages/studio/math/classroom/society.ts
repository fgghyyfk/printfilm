import {type LessonScene,sky,green,gold,red,cream,navy,blue,wood,colors,pi,range} from './stage.ts'

const chronology=(names:string[],symbols:string[]):LessonScene=>a=>{
  a.path([[-4,-.98],[4,-.98]],cream)
  const pin=a.ball(-4,-.98,.3,.16,red,0,'时间指针')
  a.actions.push((s,t)=>pin.position.x=s===0?-4+t:-3+(s-1+t)*3)
  symbols.forEach((symbol,i)=>{
    const x=i*3-3,c=colors[i]
    a.drum(x,-.81,0,.062,.63,c,i)
    a.label(names[i],[x,1.96],i,.46)
    switch(symbol){
      case 'gate':
        for(const d of [-1,1])a.box(x+d*.69,.18,0,.51,1.41,1,c,i,names[i])
        a.box(x,1,0,2.38,.33,1.21,wood,i)
        break
      case 'tower':
        for(const j of range(i+2)){
          a.box(x,-.29+j*.47,0,1.55-j*.25,.36,1,cream,i,names[i])
          a.box(x,-.1+j*.47,0,1.95-j*.26,.12,1.25,c,i)
        }
        break
      case 'flag':
        a.drum(x-.7,.37,0,.06,2.08,cream,i)
        a.box(x,.88,0,1.39,.85,.08,red,i,names[i])
        break
      case 'factory':
        a.box(x,-.09,0,2,.93,1,wood,i,names[i])
        for(const j of range(3))a.drum(x+j*.56-.57,.78,0,.18,1.17,cream,i)
        break
      case 'crisis':
        for(const j of range(4))a.box(x-.77+j*.51,.28-j*.21,0,.38,1.7-j*.43,.63,red,i,names[i])
        break
      case 'split':
        for(const d of [-1,1])a.move(a.box(x+d*.42,.34,0,.78,1.55,.71,c,i,names[i]),i,[x+d*1.03,.34]).rotation.z=-d*.28
        break
      case 'meeting':
        a.drum(x,0,0,1,.29,wood,i,names[i])
        for(const d of [-1,1])a.actor(x+d*.69,.5,c,i,names[i],.55)
        break
      default:
        a.book(x,.32,0,c,i,names[i]).rotation.x=1.15
    }
  })
  a.captions()
}
const dialogue=(object:string,exchange=false):LessonScene=>a=>{
  for(const d of [-1,1]){
    a.actor(d*2.9,-.35,d<0?sky:gold,0,'交流双方')
    const y=d<0?1.42:.68
    const msg=a.ball(d*2.32,y,0,.2,d<0?sky:gold,1,'表达看法')
    a.move(msg,1,[-d*2.32,y])
    if(exchange)a.move(a.book(d*1.9,-1,.6,d<0?green:red,0,object),2,[-d*1.9,-1,.6],d<0?1.22:0)
  }
  if(!exchange){
    if(object==='球')a.move(a.ball(-2,-.89,.3,.58,red,0,'共用篮球'),2,[0,-.89],.68)
    if(object==='情绪'){
      const face=a.ball(0,-.39,.3,.99,gold,0,'表情')
      for(const d of [-1,1])a.ball(d*.36,-.18,1.24,.103,navy)
      a.animate(2,t=>face.rotation.y=.46*t)
      for(const i of range(9)){
        const dot=a.ball((i-4)*.11,-.8,1.26,.066,navy)
        a.animate(2,t=>dot.position.y=-.86+(t-.5)*(i-4)**2*.038)
      }
    }
    if(object==='角度'){
      const cylinder=a.drum(0,-.48,0,.72,1.51,green,0,'圆柱的不同视图')
      a.animate(2,t=>cylinder.rotation.x=t*pi/2)
    }
  }
  a.captions()
}
const park=(mode:string):LessonScene=>a=>{
  a.tree(-3.4,-1.47)
  a.box(0,-.51,0,3.36,.23,1,wood,0,'公园座椅')
  for(const d of [-1,1])a.box(d*1.26,-1,0,.2,1,.85,navy)
  if(mode==='垃圾'){
    a.move(a.drum(.36,-.12,.15,.21,.49,red,0,'空罐'),1,[3,-1.04],1.7)
    a.ring(-1.24,-1,.67,.59,gold,2,'反馈维修位置')
  }else{
    for(const i of range(mode==='协商'?4:2))a.move(a.actor(3.9-i*.41,0,colors[i],1,'居民',.69),1,[i*1.23-1.22,.46])
    if(mode==='协商')a.graph([5,3],-3,-1.4,1.2,2,gold)
    else a.move(a.box(3,2,0,2.62,.2,1.54,sky,2,'增设遮阳棚'),2,[.1,1.68])
  }
  a.captions()
}
const supplies=(global:boolean):LessonScene=>a=>{
  for(const i of range(3))a.size(a.building(-3+i*3,-.64,colors[i],0,global?['原料','加工','市场'][i]:['准备','组装','检查'][i]),.74)
  for(const i of range(2))a.move(a.cart(-3+i*3,-1.29,colors[i],i+1,'运送'),i+1,[i*3,-1.29])
  if(global)a.path([[-1.47,-1.87],[-1.47,1.7]],red,2,.065,'供应变化')
  a.captions()
}
const sources=(network:boolean):LessonScene=>a=>{
  for(const d of [-1,1]){
    const x=d*2.53
    const b=a.book(x,0,0,d<0?sky:gold,d<0?0:1,'材料来源')
    b.rotation.x=1.21
    a.size(b,1.56)
    a.move(a.ball(x,.1,1,.19,green,1,'可核实部分'),1,[d*.25,.1,1],.57)
  }
  if(network){
    a.path([[0,0],[0,1.93]],cream,2)
    a.box(0,1.21,.39,1.06,.23,.4,red,2,'暂停转发')
  }else a.ring(0,.1,1,.74,green,2,'共同证据')
  a.captions()
}
export const society:Record<string,LessonScene>={
  隋唐到宋:chronology(['隋统一','唐建立','北宋建立'],['gate','tower','tower']),
  近代中国的探索:chronology(['鸦片战争','戊戌变法','武昌起义'],['split','book','flag']),
  新中国的建设:chronology(['新中国成立','一五计划','十一届三中全会'],['flag','factory','meeting']),
  两次世界大战之间:chronology(['一战结束','经济危机','二战全面爆发'],['book','crisis','split']),
  中央行政制度沿革(a){
    for(const i of range(3)){
      const x=i*3-3
      a.ball(x,1.54,0,.22,gold,i,'皇帝')
      for(const j of range(i===0?9:6)){
        const u=x+(j/(i===0?8:5)-.5)*2.42
        const v=x+(Math.floor(j/(i===0?3:2))-1)*.82
        if(i<2){
          if(j%(i===0?3:2)===0){
            a.ball(v,.4,0,.2,sky,i,i===0?'三公':'三省')
            a.path([[x,1.54],[v,.4]],cream,i,.03)
          }
        }
        a.path([i===2?[x,1.54]:[v,.4],[u,-.84]],cream,i,.03)
        a.ball(u,-.84,0,.126,green,i,i===0?'九卿':'六部')
      }
    }
    a.captions()
  },
  全球联系的扩展(a){
    for(const d of [-1,1])a.ball(d*3,0,-.84,1.42,green,0,'大陆')
    a.path([[-3,-.62],[0,-1.29],[3,-.62]],blue,0,.24,'航路')
    const ship=a.group(-3,.09,.49,0,'帆船')
    ship.add(a.box(0,0,0,1.45,.37,.67,wood),a.box(.14,.63,0,.68,.81,.11,cream))
    a.move(ship,0,[3,.09],-.6)
    a.move(a.fruit(3,0,1),1,[-3,0],1.76)
    for(const j of range(5))a.move(a.ball(-3+j*.25,-1,.3,.17,gold,2,'资源掠夺'),2,[2+j*.29,-1])
    a.captions()
  },
  '选修 · 选官制度'(a){
    a.move(a.actor(-3,-.92,sky,0,'举荐人才'),0,[-3,.58])
    for(const i of range(9))a.box(0,i*.35-1.43,0,1.82-.12*i,.25,.9,gold,1,'第'+(9-i)+'品')
    a.book(2.9,0,0,cream,2,'考试答卷').rotation.x=1.27
    a.move(a.drum(2.67,1.32,.64,.061,1,wood,2,'笔'),2,[3.4,.27])
    a.captions()
  },
  '选修 · 文化传播':dialogue('典籍',true),
  '复习 · 史料互证':sources(false),
  '复习 · 因果分析'(a){
    for(const i of range(9)){
      const o=a.box(0,0,0,.27,1.54,.81,colors[i%5],0,i<4?'背景':'后果')
      const hinge=a.group(i*.88-3.71,-.92,0,0,'连锁影响')
      o.position.y=.77
      hinge.add(o)
      a.actions.push((s,t)=>hinge.rotation.z=-1.15*Math.max(0,Math.min(1,(s+t-1)*5-i)))
    }
    a.move(a.ball(-4.44,1.74,0,.43,gold,1,'触发事件'),1,[-3.61,.34])
    a.captions()
  },
  学会合作(a){
    for(const d of [-1,1]){
      a.actor(3*d,-.43,d<0?red:sky,0,'组员')
      a.move(a.box(2.39*d,-.62,.39,.54,1.83,.75,wood,1,'桥墩'),1,[1.14*d,-.62])
    }
    a.move(a.box(0,1.89,0,3.53,.32,1.07,gold,2,'合作架桥'),2,[0,.44,.39])
    a.captions()
  },
  社区里的公共设施:park('垃圾'),
  化解同伴冲突:dialogue('球'),
  理性消费(a){
    a.book(-2,.49,0,sky,0,'书本').rotation.x=.89
    a.fruit(2,.49)
    a.label('6 元',[-2,1.52])
    a.label('3 元',[2,1.52])
    for(const i of range(7))a.move(a.drum(-3+i,-1.38,0,.32,.14,gold,1,'1 元'),2,[i<6?-2.98+i*.37:3,-.65]).rotation.x=1.34
    a.captions()
  },
  尊重差异:dialogue('角度'),
  公共生活有秩序(a){
    for(const i of range(5))a.move(a.actor(i*1.37-3.23,-.31,colors[i],0,'排队',.81),1,[i*1.37-1.86,-.31])
    a.move(a.actor(-3,1.55,cream,1,'需要帮助的人',.66),1,[-3,-.31])
    a.path([[-4,-1.62],[4,-1.62]],gold,2,.07,'等候线')
    a.captions()
  },
  认识宪法(a){
    const b=a.book(0,0,0,red,0,'宪法')
    a.size(b,1.93)
    a.animate(0,t=>b.rotation.x=t*1.27)
    a.label('宪法',[0,0,1],0,.78)
    for(const d of [-1,1])a.move(a.actor(d*1.7,0,d<0?sky:gold,d<0?1:2,d<0?'权利':'义务'),d<0?1:2,[d*3.31,0])
    a.captions()
  },
  保护共同家园(a){
    for(const i of range(4)){
      const x=-3+i*2
      a.drum(x,1.51,0,.18,.62,navy)
      const lamp=a.ball(x,.95,0,.48,gold,0,'教室照明')
      a.animate(2,t=>lamp.scale.setScalar(1-.85*t))
    }
    a.move(a.actor(0,-.86,sky,1,'离开教室',.72),1,[3.82,-.86])
    a.captions()
  },
  认识自我(a){
    a.actor(-3,0,green,0,'自评')
    a.graph([2,4,3],-.91,-1.58,3.82,1)
    a.path([[-1.25,.79],[.91,1.66],[3.26,1.33]],gold,2,.07,'成长目标')
    a.captions()
  },
  情绪的表达:dialogue('情绪'),
  网络中的责任:sources(true),
  权利与义务(a){
    a.building(2.61,0,sky,0,'学校')
    a.move(a.actor(-3.22,-.41,green,1,'上学'),1,[.74,-.41])
    a.move(a.book(-2.1,.31,.47,gold,2,'学习任务'),2,[.84,-.63,.7],.44)
    a.captions()
  },
  参与公共事务:park('需求'),
  文化交流(a){
    dialogue('习俗',true)(a)
    a.ring(0,-.32,-.65,1.32,gold,2,'相互学习')
  },
  基层群众自治:park('协商'),
  '选修 · 经济全球化':supplies(true),
  '选修 · 逻辑推理'(a){
    a.ring(0,0,0,2.01,sky,0,'矩形集合').userData.scale.set(2,1,1)
    a.ring(.92,0,0,1.43,green,0,'正方形集合')
    a.label('矩形',[-2.35,0])
    a.label('正方形',[.92,.95],0,.43)
    a.move(a.box(-2.8,-.66,.31,.95,.95,.28,gold,1,'甲'),1,[.92,-.22])
    a.label('甲',[.92,-.22,.64],2)
    a.captions()
  },
  '复习 · 矛盾分析'(a){
    a.tree(-2,-1.57)
    a.tree(2,-1.57,0,.66)
    a.ball(-2,1.61,0,.42,gold,1,'光照')
    for(const i of range(6))a.move(a.ball(1+i*.4,1.87,0,.1,sky,1,'降雨'),1,[1+i*.4,.28])
    a.move(a.box(-2,2,0,2.45,.15,1.54,green,2,'遮阴'),2,[-2,1.24,.43])
    a.path([[1,-1.42],[3,-1.68],[4,-1.68]],blue,2,.11,'排水')
    a.captions()
  },
  '复习 · 材料论证'(a){
    a.actor(-3,0,red,0,'消费需求')
    a.building(3,0,green,0,'生产')
    a.graph([1,2,4],-1.04,-1.4,2,1)
    a.move(a.cart(3,-1.35,gold,2,'增加供给'),2,[-3,-1.35])
    a.captions()
  },
  信息系统(a){
    a.book(-3,0,0,green,0,'图书').rotation.x=1.49
    for(const i of range(7))a.box(-3.46+i*.15,0,.47,.06,.62,.04,navy)
    a.move(a.box(-3,.59,.54,1.6,.07,.09,red,0,'扫码'),0,[-3,-.58])
    for(const i of range(4))a.drum(0,i*.4-.6,0,.94,.34,blue,1,'借阅库')
    a.move(a.ball(-2.55,0,.96,.16,gold,1,'查询'),1,[2.79,0])
    a.label('可借阅',[3,.74],2)
    a.captions()
  },
  '选修 · 数据结构'(a){
    for(const d of [-1,1])a.path([[-3,d*.88],[3,d*.88]],cream)
    for(const i of range(4)){
      const o=a.ball(3.7,0,0,.58,colors[i],0,'第 '+(i+1)+' 个')
      a.animate(0,t=>o.position.x=3.7-(6-i*1.53)*t)
      a.animate(2,t=>o.position.x-=1.55*t)
    }
    a.label('队头   ←   队尾',[0,1.52],1)
    a.captions()
  },
  '选修 · 数据分析'(a){
    a.graph([2,4,30,6],-3.72,-1.53,2.77)
    a.ring(-1.87,1.46,.53,.6,red,0,'待核异常值')
    a.graph([2,4,6],1,-1.53,2.61,1,green)
    a.label('均值 4',[1.54,1.83],2)
    a.captions()
  },
  设计需求(a){
    a.actor(-3,0,sky,0,'使用者')
    for(const i of range(6))a.move(a.book(-2,0,.7,colors[i],1,'书'),1,[.5+i*.38,-.64]).rotation.z=pi/2
    for(const y of [-1.5,.35,1.87])a.box(1.5,y,0,4,.14,1.66,wood,2,'隔板')
    for(const x of [-.5,3.5])a.box(x,.18,0,.14,3.53,1.62,wood,2,'边板')
    a.captions()
  },
  '选修 · 流程优化'(a){
    for(const i of range(4)){
      const x=i*2-3
      a.ring(x,0,0,.66,colors[i],0,'任务 '+(i+1))
      a.label(String(i+1),[x,0])
    }
    a.path([[-3,.66],[-3,1.5],[1,1.5],[1,.66]],cream,1)
    for(const d of [-1,1])a.move(a.ball(-2,d*1.19,.31,.19,gold,2,'并行'),2,[3,d*1.19])
    a.captions()
  },
  '选修 · 方案评价'(a){
    for(const d of [-1,1]){
      const x=d*2.17
      for(const k of [-1,1])a.box(x+k*1.41,-.76,0,.25,1.71,1,wood)
      a.box(x,.1,0,3.44,.21,1.12,cream,0,'桥面')
      a.move(a.drum(x,1.9,0,.53,.78,sky,1,'相同载荷'),1,[x,.6])
    }
    a.path([[.75,0],[2.17,-1.49],[3.61,0]],gold,2,.1,'增加斜撑')
    a.captions()
  },
}
