import {type LessonScene,sky,green,gold,red,cream,navy,blue,wood,violet,colors,pi,range} from './stage.ts'

export const natural:Record<string,LessonScene>={
  亚洲的地势与河流(a){
    for(const i of range(5)){
      const layer=a.drum(0,1-i*.5,0,1+i*.64,.52,i<2?wood:green,i<3?0:1,i<3?'中央高地':'外围平原')
      layer.rotation.x=.28
      layer.position.z=-i*.13
    }
    for(const i of range(8)){
      const angle=i*pi/4
      const line=range(10).map(j=>[Math.cos(angle)*(.43+j*.36),1.45-j*.21-Math.sin(angle)*j*.105,.23+j*.36*Math.sin(angle)])
      a.path(line,sky,2,.062,'放射状水系')
      a.move(a.ball(...xyz(line[0]),.097,cream,2,'水流'),2,line[9])
    }
    a.captions()
  },
  秦岭淮河一线(a){
    for(const d of [-1,1]){
      a.box(0,d*1.03,-.32,7.9,1.85,.38,d>0?wood:blue,0,d>0?'北方':'南方')
      for(const i of range(7))a.box(i-3,d*1.04,0,.14,1.58,.26,d>0?gold:green,2,d>0?'旱地':'水田')
    }
    a.path(range(33).map(i=>[i*.25-4,.18*Math.sin(i/3),.26]),red,0,.073)
    a.path(range(33).map(i=>[i*.25-4,.18*Math.cos(i/4),.35]),sky,1,.069)
    a.label('1 月 0°C',[0,1.32,.5],0)
    a.label('年降水 800 mm',[0,-1.34,.5],1)
    a.captions()
  },
  城市空间结构(a){
    a.box(0,-1.39,0,8.8,.18,2.7,navy)
    for(const [i,x] of [-3,0,3].entries()){
      a.size(a.building(x,-.59,colors[i],i,['商业区','住宅区','工业区'][i]),.8).position.y=-.46
      if(i===2)for(const j of [0,1])a.drum(x+.55*j,.82,-.5,.16,1.65,wood,2,'厂房')
    }
    a.move(a.size(a.cart(-3,-.98,gold,1,'通勤'),.6),1,[.6,-.98,1])
    a.captions()
  },
  '选修 · 流域协作'(a){
    a.tree(-3.5,-.53,0,.96)
    a.path([[-4,-.63],[-2,-.83],[-1,.14],[1,.14],[2,-1.3],[4,-1.3]],blue,0,.39,'河道')
    a.box(1.2,-.46,.46,.29,2.23,1.2,cream,1,'水坝')
    for(const i of range(4))a.move(a.ball(-3.7+i*.32,-.62,.58,.13,wood,0,'泥沙'),0,[-.32+i*.32,.09])
    for(const i of range(6))a.move(a.ball(.65,.21,.86,.12,sky,2,'下泄水流'),2,[1.85+i*.43,-1.16],.24)
    a.captions()
  },
  '复习 · 等高线'(a){
    for(const i of range(5)){
      const shape=new a.T.Shape()
      for(const j of range(65)){
        const t=j*pi/32,r=(3.74-i*.61)*(1-.48*Math.max(0,Math.cos(t))**16)
        const x=r*Math.cos(t)-i*.44,y=.5*r*Math.sin(t)
        if(!j)shape.moveTo(x,y)
        else shape.lineTo(x,y)
      }
      a.solid(new a.T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false}),[green,0x8bb346,gold,wood,cream][i],[0,0,i*.33],0,(i+1)*100+' m')
    }
    a.path([[-3.8,0,1.8],[-1.8,0,1.8]],red,1,.07,'陡坡')
    a.move(a.ball(3.4,0,1.82,.16,sky,2,'谷底'),2,[-1.19,0])
    a.captions()
  },
  '复习 · 农业区位'(a){
    a.tree(-3,-1,0)
    a.fruit(-3,.61)
    a.ball(-1.4,1.62,0,.51,gold)
    a.building(3,-.42,blue,1,'市场')
    a.move(a.cart(-2.56,-1.39,sky,2,'冷链车'),2,[2.94,-1.39])
    a.captions()
  },
  溶液质量分数(a){
    a.path([[-2.46,1.96],[-2.46,-1.7],[2.46,-1.7],[2.46,1.96]],cream,0,.09,'容器')
    for(const i of range(100)){
      const x=i%10*.44-1.98,y=Math.floor(i/10)*.32-1.4
      const salt=(i*7%100)<10
      const o=a.ball(salt?-3.41+(i%3)*.36:x,salt?1.3-i%5*.31:1.8,.07*(i%3),.145,salt?gold:sky,salt?0:1,salt?'溶质 1 g':'水 1 g')
      a.move(o,salt?2:1,[x,y],salt?.41:0)
    }
    a.label('10%', [3.37,0],2,.8)
    a.captions(['10 g','90 g','100 g'])
  },
  物质的量(a){
    for(const i of range(12)){
      const x=i%4*1.26-3.86,y=1.41-Math.floor(i/4)*1.31
      const g=a.group(x,y,0,i===0?0:1,'水分子示意')
      g.add(a.ball(0,0,0,.36,red),a.ball(-.37,-.26,0,.19,cream),a.ball(.37,-.26,0,.19,cream))
      a.animate(1,t=>g.rotation.y=t*pi)
    }
    a.drum(2.28,-.76,0,1.56,.4,sky,2,'约 18 克水')
    a.label('≈ 1 mol',[2.26,.64],2,.68)
    a.captions()
  },
  元素周期律(a){
    for(const i of range(3)){
      const x=i*3-3
      a.ball(x,0,0,.32,red,0,'原子核')
      for(const j of range(2)){
        const r=.64+.68*j
        const orbit=a.ring(x,0,0,r,sky,0,'电子层')
        a.animate(2,t=>orbit.scale.setScalar(1-.13*i*t))
        for(const k of range(j?i+1:2)){
          const dot=a.ball(x,0,0,.102,gold,0,'电子')
          a.actions.push((s,t)=>{
            const angle=k*pi*2/(j?i+1:2)+(s+t)*pi*.75
            const d=r*(1-.13*i*(s===2?t:0))
            dot.position.set(x+d*Math.cos(angle),d*Math.sin(angle),0)
          })
        }
      }
      a.label(['Li +3','Be +4','B +5'][i],[x,1.95],1)
    }
    a.captions()
  },
  '选修 · 化学平衡'(a){
    for(const d of [-1,1]){
      a.ring(3*d,0,0,1.2,d<0?sky:red,0,d<0?'反应物':'产物')
      for(const i of range(3))a.ball(3*d+.58*Math.sin(i*2.1),.58*Math.cos(i*2.1),0,.29,d<0?sky:red)
      const y=d<0?.54:-.54
      a.path([[d*1.86,y],[-d*1.86,y],[-d*1.44,y+.22]],cream,d<0?0:1)
      for(const phase of [d<0?0:1,2])a.move(a.ball(d*2.1,y,.17,.19,d<0?sky:red,phase,'转化'),phase,[-d*2.1,y])
    }
    a.label('正逆速率相等',[0,1.94],2)
    a.captions()
  },
  '复习 · 氧化还原'(a){
    for(const d of [-1,1])a.ball(2.63*d,0,0,1.09,d<0?sky:red,d<0?0:1,d<0?'失电子':'得电子')
    for(const i of range(2)){
      const e=a.ball(-2.6,.41-i*.82,1.08,.21,gold,0,'电子')
      a.animate(0,t=>e.position.x=-2.6+2.6*t)
      a.animate(1,t=>e.position.x+=2.6*t)
    }
    a.label('失去 2 e⁻  =  得到 2 e⁻',[0,1.92],2)
    a.captions()
  },
  '复习 · 离子方程式'(a){
    for(const [i,v] of ['Na⁺','Ag⁺','Cl⁻','NO₃⁻'].entries()){
      const x=i*2.08-3.12
      const ion=a.group(x,0,0,0,v)
      ion.add(a.ball(0,0,0,.74,colors[i]),a.label(v,[0,0,.88]))
      if(i===0||i===3)a.move(ion,1,[x,1.82])
      else a.move(ion,2,[(i-1.5)*1.52,0])
    }
    a.label('AgCl ↓',[0,-1.41],2)
    a.captions()
  },
  动物的运动(a){
    a.rod([-3,.24,0],[0,0,0],.19,cream,0,'上臂骨')
    const arm=a.group(0,0,0,0,'前臂')
    arm.add(a.rod([0,0,0],[2.78,0,0],.19,cream))
    a.ball(0,0,0,.41,gold,1,'肘关节')
    const muscle=a.rod([-2.36,.49,0],[.94,.49,0],.23,red,2,'肌肉')
    a.animate(2,t=>{arm.rotation.z=1.15*t;muscle.rotation.z=-pi/2+.31*t;muscle.scale.set(1+t*.39,1-.22*t,1);muscle.position.y=.49+t*.47})
    a.captions()
  },
  遗传信息的传递(a){
    for(const d of [-1,1])a.rod([-3.15+d*.74,-1.54,0],[-3.15-d*.74,1.54,0],.29,violet,0,'染色体')
    const helix=a.group(1.1,0,0,1,'DNA 双螺旋')
    for(const i of range(25)){
      const x=i*.223-2.68,y=Math.sin(i*.42),z=Math.cos(i*.42)
      helix.add(a.rod([x,y,z],[x,-y,-z],.047,cream),a.ball(x,y,z,.14,sky),a.ball(x,-y,-z,.14,red))
    }
    a.animate(1,t=>helix.rotation.x=pi*t)
    a.ring(1,0,0,1.42,gold,2,'基因片段').userData.scale.set(.69,1,1)
    a.captions()
  },
  减数分裂(a){
    for(const i of range(4)){
      const d=i<2?-1:1,k=i%2?1:-1
      const o=a.rod([d*.46-k*.32,-.79,0],[d*.46+k*.32,.79,0],.143,i<2?red:sky,0,'染色单体')
      a.animate(0,t=>o.visible=k<0||t>.36)
      a.animate(1,t=>o.position.x=d*(.46+1.74*t))
      a.animate(2,t=>o.position.x+=k*1.06*t)
      a.ring(d*2.2+k*1.06,0,0,1,cream,2,'子细胞')
    }
    a.captions()
  },
  '选修 · 反射弧'(a){
    const nodes=[[-4,-.6],[-2,1],[0,0],[2,1],[4,-.6]]
    a.path(nodes,sky,0,.09)
    for(const [i,p] of nodes.entries())a.ball(p[0],p[1],0,i===2?.69:.32,i===2?violet:green,i===4?2:0)
    const signal=a.ball(-4,-.61,.55,.23,gold,0,'神经信号')
    a.actions.push((s,t)=>{const u=s===0?0:(s-1+t)*2;signal.position.set(-4+2*u,u<1?-.6+1.6*u:u>3?1-(u-3)*1.6:Math.abs(2-u),.58)})
    a.captions()
  },
  '选修 · 生态系统能量流动'(a){
    a.tree(-2.65,-1.7)
    a.ball(-1.55,1.77,0,.51,gold)
    for(const i of range(5))a.ball(1.55+i*.41,-.77+Math.sin(i)*.13,0,.35,green,1,'消费者')
    for(const i of range(7)){
      const e=a.ball(-2.65,.41,.91,.115,gold,0,'能量')
      if(i<2)a.move(e,1,[1.6+i*.4,-.53])
      else a.move(e,2,[i-5,1.81])
    }
    a.captions()
  },
  '复习 · 光合作用'(a){
    a.ring(0,0,0,1.92,green,0,'叶绿体').userData.scale.set(2.09,1,1)
    for(const i of range(5))a.drum(-2,i*.25-.54,0,.86,.19,green,0,'类囊体')
    a.ring(1.7,0,0,1.06,sky,1,'碳循环')
    a.move(a.ball(1.7,2,0,.27,cream,1,'二氧化碳'),1,[1.7,0])
    for(const i of range(3))a.move(a.ball(-2,i*.34-.35,.93,.16,gold,0,'能量和还原力'),2,[1.5+i*.25,-.2])
    a.label('有机物',[2,1.49],2)
    a.captions()
  },
  '复习 · 种群数量曲线'(a){
    a.path([[-4,2],[-4,-1.78],[4,-1.78]],cream)
    const point=(u:number)=>[-4+8*u,-1.71+3.12/(1+Math.exp(8-19*u))+(u>.65?.14*Math.sin((u-.65)*39):0)]
    const dot=a.ball(-4,-1.71,0,.18,gold,0,'种群数量')
    for(const i of range(3))a.path(range(37).map(j=>point((i+j/36)/3)),colors[i],i,.065)
    a.actions.push((s,t)=>dot.position.set(...xyz(point((s+t)/3))))
    a.path([[-4,1.41],[4,1.41]],green,2,.035,'环境容纳量')
    a.captions()
  },
}
function xyz(p:number[]):[number,number,number]{return [p[0],p[1],p[2]??0]}
