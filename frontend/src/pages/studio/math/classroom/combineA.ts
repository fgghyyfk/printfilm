import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis,segment } from './mathLab.ts'
import { bead,interval,endPoint } from './setLabB.ts'
import { plot } from './functions.ts'
import { polygon } from './relationA.ts'
import { sky,green,gold,red,cream,wood,range,pi } from './stage.ts'

export function align(a:Stage,first:number[],second:number[],answer:number[],formula:string){
  const all=[...new Set([...first,...second,...answer])].sort((x,y)=>x-y)
  const top=(v:number)=>(all.indexOf(v)-(all.length-1)/2)*Math.min(1.34,7.39/all.length)
  for(const [s,vs] of [first,second,answer].entries()){
    for(const v of vs){
      const x=top(v),y=1.621-s*1.359
      const p=bead(a,x,y+(s?.617:0),String(v),s,[sky,gold,green][s],answer.includes(v)?'答对了 · 留下 '+v:'再看条件 · 舍去 '+v)
      a.size(p,Math.min(1,10/all.length))
      if(s)a.move(p,s,[x,y])
    }
  }
  if(!answer.length)for(const d of [-1,1])a.rod([-.41,-1.133+d*.272,0],[.41,-1.133-d*.272,0],.052,red,2,'无公共元素')
  result(a,formula+' = '+(answer.length?'{'+answer.join(', ')+'}':'∅'))
}
function shade(a:Stage,both:boolean){
  polygon(a,[[-3.96,2.197,0],[3.96,2.197,0],[3.96,-1.769,0],[-3.96,-1.769,0]],0,cream,'全集',.032)
  for(const d of [-1,1])a.ring(d*1.188,.212,.146,1.684,d<0?sky:gold,d<0?0:1,d<0?'甲':'乙')
  for(let i=-14;i<=14;i++)for(let j=-6;j<=6;j++){
    const x=i*.269,y=j*.281,left=Math.hypot(x+1.188,y)>1.684,right=Math.hypot(x-1.188,y)>1.684
    const keep=both?left&&right:left||right
    const b=a.box(x,y+.212,-.168,.234,.244,.106,left?sky:cream,0,keep?'答对了 · 在结果中':'不符合条件')
    if(keep)a.move(a.box(x,y+.212,-.286,.231,.238,.182,green,2,'保留'),2,[x,y+.212,.016])
    else a.animate(2,t=>{b.scale.setScalar(1-.843*t)})
  }
  result(a,both?'两个补集的交 = 并集的补':'两个补集的并 = 交集的补')
}
function limits(a:Stage,mode:number){
  const X=axis(a,0,12,-.894)
  interval(a,X(3),X(7),1.882,true,false,0,sky)
  interval(a,X(2),X(10),1.063,false,false,1,gold)
  const y=.163
  if(mode===2){
    interval(a,X(2),X(3),y,false,false,2,green)
    interval(a,X(7),X(10),y,true,false,2,green)
  }else{
    const l=mode===1?3:2,r=mode===1?7:10
    segment(a,-4.118,X(l)-(mode===1?.124:0),y,2,green,'向左')
    endPoint(a,X(l),y,mode!==1,2)
    segment(a,X(r),4.117,y,2,green,'向右')
    endPoint(a,X(r),y,true,2)
    if(mode===3)interval(a,X(3),X(7),y,true,false,2,green)
  }
  result(a,['x ≤ 2 或 x ≥ 10','x < 3 或 x ≥ 7','(2, 3) ∪ [7, 10)','x ≤ 2 或 3 ≤ x < 7 或 x ≥ 10'][mode])
}
function items(a:Stage,x:number,y:number,kind:number,s:number){
  const g=a.group(x,y,.091,s,['圆珠笔','面包','铅笔','汽水','苹果','笔记本','橡皮','钢笔','橙子','尺子'][kind])
  if(kind===0||kind===2||kind===7){
    g.add(a.drum(0,0,0,.076,1.029,kind===2?gold:kind?green:sky),a.drum(0,.527,0,.089,.164,cream))
    g.rotation.z=-.263
  }else if(kind===3)g.add(a.drum(0,0,0,.241,.717,red),a.drum(0,.428,0,.095,.157,cream))
  else if(kind===4||kind===8)g.add(a.ball(0,0,0,.331,kind===4?red:gold),a.ball(.113,.326,0,.118,green))
  else if(kind===1)g.add(a.box(0,0,0,.672,.442,.426,wood),a.ball(0,.169,0,.293,gold))
  else if(kind===5)g.add(a.box(0,0,0,.651,.912,.225,sky),a.box(-.232,0,.125,.099,.914,.043,cream))
  else g.add(a.box(0,0,0,kind===6?.532:1.024,kind===6?.381:.179,.236,kind===6?cream:gold))
  return g
}
export const combineA:Entry[]=[
  ['两组号码取并 · 同时出现怎么办','蓝行 第一行有四、五、六、八。','对齐 加入三、五、七、八。五与八分别在同一列。','去重 每列只取一个，留下从三到八的六个数。',a=>align(a,[4,5,6,8],[3,5,7,8],[3,4,5,6,7,8],'A ∪ B')],
  ['相同集合或空集参与运算','同一组 左边两次放入相同的两个数，右边一组有两个数，另一组为空。','求并 两边的并集都还是原来的两个数。','取交 相同集合的交集不变。与空集取交，没有任何元素能同时出现。',a=>{
    for(const d of [-1,1]){
      const x=2.193*d
      a.ring(x+.585,1.308,0,.896,sky,0,'第二组')
      a.ring(x-.585,1.308,0,.896,gold,0,'第一组')
      for(const sign of [-1,1]){
        const p=x+(d>0?-.866:0)
        a.ball(p,1.308+sign*.287,.172,.195,cream,0,'元素')
        a.move(a.ball(p,1.308+sign*.287,.235,.184,green,1,'并'),1,[x+sign*.379,-.067])
        if(d<0)a.move(a.ball(p,1.308+sign*.287,.118,.187,gold,2,'交'),2,[x+sign*.379,-1.067])
      }
    }
    a.ring(2.193,-1.067,0,.315,red,2,'空集')
    a.rod([1.924,-1.349,0],[2.469,-.781,0],.039,red,2,'空集')
    result(a,'A ∩ A = A   A ∩ ∅ = ∅')
  }],
  ['运动会报名 · 百米和跳高都参加','分组 左圈表示跑百米，右圈表示跳高。每位学生都是一个元素。','重合 两项都报的人移到中间，不能因为参加两项就算两个人。','取交 只保留中间的同学，看看哪些人同时满足。',a=>{
    for(const d of [-1,1])a.ring(1.331*d,.24,0,1.904,d<0?sky:gold,0,d<0?'百米':'跳高')
    for(const [j,x] of [-2.579,-1.528,0,0,1.528,2.579].entries()){
      const y=x?.227:j===2?1.037:-.521
      const b=a.actor(x||j-2.5,y,x?sky:green,0,x?'只报一项':'答对了 · 兼报两项',.526)
      if(!x)a.move(b,1,[x,y])
      if(!x)a.ring(x,y,.131,.539,green,2,'交集成员')
    }
    result(a,'A ∩ B   两项都报名')
  }],
  adjust('两条直线的交集 · 一个点、空集还是整条线',['关系编号',1,3,1],['直线','第二条','公共点'],n=>({steps:[
    '把每条直线看作它上面所有点组成的集合。蓝线经过原点，斜率为一。',
    ['第二条线斜率为负一，在原点与蓝线相交。','第二条也有相同斜率，但纵截距相差一。','第二条线只是把原方程各项都乘二。'][n-1],
    ['交集是只含原点的集合。','两条不同的平行线没有公共点，交集为空。','两线重合，所以交集就是整条直线。'][n-1]
  ],demo:a=>{
    const g=plot(a,[-2,2,-3,3])
    g.curve(x=>x,-2,2)
    g.curve(x=>n===1?-x:n===2?x+1:x,-2,2,1,gold)
    if(n===1)g.mark(0,0,2,green)
    else if(n===2)for(const x of [-1,1])a.rod(g.point(x,x),g.point(x,x+1),.053,red,2,'始终相差一')
    else for(let i=-4;i<=4;i++)g.mark(i*.45,i*.45,2,green)
    result(a,['{(0, 0)}','∅','L₁ = L₂'][n-1])
  }})),
  ['先解两个方程再取并与交','拆根 第一个方程的左边分解为横坐标加一乘横坐标减五，得负一和五。','另一组 平方等于一的两个根是负一和一。','共同 并集中保留负一、一、五。两边都有的只有负一。',a=>{
    align(a,[-1,5],[-1,1],[-1,1,5],'并')
    a.ring(-1.34,-1.097,.089,.443,gold,2,'交集只有负一')
  }],
  ['等腰三角形和直角三角形相交','分类 观察第一只等腰三角形、第二只等腰直角三角形和第三只不等腰的直角三角形。','并集 只需等腰或有一个直角，三只示例都符合。','交集 同时满足的只能是等腰直角三角形，两个锐角各为四十五度。',a=>{
    for(const [j,left] of [-3.917,-1.163,1.814].entries()){
      const h=[1.333,2.034,1.408][j],x=left+(j?0:1.017)
      polygon(a,[[left,-.731,0],[left+2.034,-.731,0],[x,h-.731,0]],0,sky,'三角形')
      if(j)a.path([[x,-.447],[x+.284,-.447],[x+.284,-.731]],gold,0,.033,'直角')
      segment(a,left,left+2.034,-1.307,1,green,'并集')
    }
    a.ring(-.146,.286,.04,1.558,gold,2,'兼有两个特征')
    result(a,'交集   等腰直角三角形')
  }],
  ['农场车辆 · 子集并进来数量会变吗','全部 蓝圈表示农场所有汽车。','货车 货车本来就在汽车集合中，给货车加上车厢来识别。','并集 将两组取并，没有新增车辆，所以并集仍是全体汽车。',a=>{
    polygon(a,[[-3.924,-1.51,0],[3.924,-1.51,0],[3.924,2.111,0],[-3.924,2.111,0]],0,sky,'汽车')
    for(const j of range(6)){
      const x=(j%3-1)*2.286,y=j<3?1.063:-.672
      a.size(a.cart(x,y,j<3?sky:red,0,'汽车 '+(j+1)),.78)
      if(j<3)a.move(a.box(x+.253,y+.92,.309,.902,.691,.521,gold,1,'货车车厢'),1,[x+.253,y+.498])
      a.ring(x,y,.055,.956,green,2,'并集内的车')
    }
    result(a,'B ⊆ A   ⇒   A ∪ B = A')
  }],
  adjust('换全集再看根 · 根号三去哪了',['论域选择',1,2,1],['因式','选择','解集'],n=>({steps:[
    '一次因式给出二，另一个因式要求平方等于三，给出正负根号三。',
    n===1?'现在只接受有理数，两个无理根都要舍去。':'现在允许实数，三个根都能取到。',
    n===1?'有理数里的解集只有二。':'实数里的解集有三个元素。'
  ],demo:a=>{
    const X=axis(a,-3,3,-.729)
    for(const [j,v] of [-Math.sqrt(3),Math.sqrt(3),2].entries()){
      const y=j===2?.311:1.394,hit=n===2||j===2
      const p=a.ball(X(v),.156,.141,.162,sky,0,'根 '+['负根号三','根号三','二'][j])
      a.move(p,1,[X(v),hit?y:y+.466])
      a.ring(X(v),hit?y:y+.466,.247,.229,hit?green:red,2,hit?'保留':'舍去')
    }
    result(a,n===1?'ℚ 中 {2}':'ℝ 中 {−√3, √3, 2}')
  }})),
  ['相对于同一全集取两个补集','全集 选一到八作全集，先给前三个数涂蓝色。','另一组 黄色标出三到六，注意三同时出现。','补集 蓝组以外是四到八，黄组以外是一、二、七、八。',a=>{
    for(const j of range(8)){
      const x=(j-3.5)*.989
      bead(a,x,.284,String(j+1),0,cream)
      if(j<3)a.ball(x,1.491,0,.231,sky,0,'第一组')
      else a.ring(x,1.491,0,.245,green,2,'第一组的补集')
      if(j>=2&&j<=5)a.ball(x,-.967,0,.231,gold,1,'第二组')
      else a.ring(x,-.967,0,.245,green,2,'第二组的补集')
    }
    result(a,'绿圈是各自的补集')
  }],
  ['锐角或钝角三角形的补集','全集 把所有三角形按最大角分类。最大角不可能同时小于又大于九十度。','并集 取出最大角小于和大于九十度的两组。','剩余 还剩最大角刚好等于九十度的直角三角形。',a=>{
    for(const [j,x] of [-2.871,0,2.871].entries()){
      const p=[x-1,.11,0],q=[x+1,.11,0],r=[x,.11+[1.589,1,.524][j],0]
      polygon(a,[p,q,r],0,j===1?green:sky,['锐角','直角','钝角'][j])
      if(j!==1)segment(a,x-.974,x+.974,-.591,1,gold,'取并')
    }
    a.path([[-.244,.866],[0,.622],[.244,.866]],green,2,.043,'直角')
    a.ring(0,.493,.142,1.339,green,2,'并集之外')
    result(a,'全集是所有三角形')
  }],
  ['只在第一组 · 先去掉第二组','全集 全集是一到七，第一组有二、四、五。','排除 第二组为一、三、五、七，补集是二、四、六。','取交 两行都出现的二和四，正好只在第一组。',a=>align(a,[2,4,5],[2,4,6],[2,4],'A ∩ 非B')],
  ['两组都不在 · 先列出各自的补集','第一行 从一到七去掉二、四、五。','第二行 从全集去掉一、三、五、七。','留下 六是两组补集唯一的共同元素。',a=>align(a,[1,3,6,7],[2,4,6],[6],'非A ∩ 非B')],
  ['两个补集的交 · 给圈外的区域上色','第一层 蓝色标出甲圈外的候选点。','再检查 既不在甲里，也不在乙里，试点击这样的位置。','着色 两个圈外的点一起升起。这也是先取并再取补的结果。',a=>shade(a,true)],
  ['两个补集的并 · 为什么只留交叠处不涂','甲圈外 先在蓝圈外上色。','乙圈外 再把不在黄圈内的点加入，满足一项就行。','核对 只有同时在两个圈内的点没有升起，这正好是交集的补集。',a=>shade(a,false)],
  ['不等式与半开区间 · 合起来和重叠处','蓝段 蓝色区间从二到四，左闭右开。','黄段 三倍横坐标减七不小于八减两倍横坐标，化简得到横坐标至少为三。','重叠 并集从二起向右无限延伸。共同部分从三到四，含三不含四。',a=>{
    const X=axis(a,0,6,-.743)
    interval(a,X(2),X(4),1.747,true,false,0,sky)
    segment(a,X(3),4.12,.986,1,gold,'第二组')
    endPoint(a,X(3),.986,true,1)
    interval(a,X(3),X(4),.257,true,false,2,green)
    result(a,'并 [2, +∞)   交 [3, 4)')
  }],
  ['大集合与里面两个子集的并取交','两组 小于九的正整数构成大集合，两组子集分别是一到三和三到六。','小组先并 并起来得到一到六。','再交 这些数本来就在大集合里，取交后仍是这一到六。',a=>align(a,range(8).map(i=>i+1),[1,2,3,4,5,6],[1,2,3,4,5,6],'A ∩ (B∪C)')],
  ['大集合与里面两个子集的交取并','小组先交 一到三与三到六重叠的只有三。','大集合 大集合是一到八，已经包含三。','取并 把三放回去，不会多出新元素。',a=>align(a,[3],[1,2,3,4,5,6,7,8],[1,2,3,4,5,6,7,8],'A ∪ (B∩C)')],
  ...[
    ['并集取补 · 外面两段含边界吗','两段合在一起就是二到十的开区间。','二和十都没有被取走，补集含两端。'],
    ['交集取补 · 三和七各在哪一边','共同部分是三到七，含三不含七。','补集左边严格小于三，右边从七开始。'],
    ['先剔除内层再落到外层','拿掉三到七的左闭右开区间，然后只取还在二和十之间的点。','二到三两端不取。另一段从七起，含七而不含十。'],
    ['把外层的补集和内层合在一起','外层是二到十的开区间，取补后保留两端及外侧。','再放回蓝色那段，最终一共有三段。'],
  ].map(([title,op,answer],i):Entry=>[title,'嵌套 蓝色区间从三到七，左闭右开。金色区间从二到十，两端不取。','运算 '+op,'边界 '+answer,a=>limits(a,i)]),
  adjust('两组方程的公共根 · 参数碰到已知根',['可变根',0,5,1],['第一组','第二组','运算'],n=>{
    const first=[...new Set([3,n])],union=[...new Set([...first,4,1])].sort((x,y)=>x-y)
    return {steps:['第一组来自两个一次因式，固定根是三，可变根是'+n+'。'+(n===3?'重根只列一次。':''),
      '第二组固定为一和四。'+(n===1||n===4?'公共根是'+n+'。':'没有公共根。'),'两组合并去重，得到'+union.join('、')+'，共'+union.length+'个元素。'],demo:a=>{
        align(a,first,[1,4],union,'并')
        if(n===1||n===4)a.ring((union.indexOf(n)-(union.length-1)/2)*1.34,-1.097,.085,.412,gold,2,'交集成员')
      }}
  }),
  ['由并集和独有部分反推另一组','全集 两组的并集是从零到十的自然数。','独有 一、三、五、七只在第一组，不可能在第二组。','剩余 其余元素都必须由第二组覆盖，九虽然是奇数也要保留。',a=>{
    for(const j of range(11)){
      const x=(j-5)*.702,only=[1,3,5,7].includes(j)
      a.move(a.size(bead(a,x,1.531,String(j),0,sky),.873),1,[x,only?1.531:.017])
      if(!only)a.ring(x,.017,.07,.327,green,2,'第二组')
    }
    result(a,'B = {0, 2, 4, 6, 8, 9, 10}')
  }],
  adjust('两批进货 · 重复品种只记一次',['两批共有品种',0,4,2],['首批','对照','合并'],n=>({steps:[
    '第一批有六种商品，第二批有四种。先按品种归类，图里用小模型代表示例商品。',
    '将两批相同商品对齐，这次有'+n+'种重复。','合计十次记录，减去重复的'+n+'种，一共有'+(10-n)+'种不同商品。'
  ],demo:a=>{
    for(const j of range(6))items(a,(j-2.5)*1.281,1.627,j,0)
    for(const i of range(4)){
      const x=(i-2.5)*1.281
      a.move(items(a,i*1.167-1.767,-1.336,i<n?i:i+6,1),1,[x,.121])
      if(i<n)a.ring(x,.121,.067,.616,gold,2,'重复品种')
      else a.ball(x,-1.014,0,.138,green,2,'新增品种')
    }
    result(a,'6 + 4 − '+n+' = '+(10-n))
  }})),
  adjust('运动会去重 · 两次参赛的人放在哪里',['兼报人数',0,8,3],['报名','分区','人数'],n=>({steps:[
    '田径运动会八人参赛，球类运动会十二人参赛。','两次都参加的有'+n+'人。只参加田径的有'+(8-n)+'人，只参加球类的有'+(12-n)+'人。',
    '三个区域相加，一共'+(20-n)+'人。圈内的小球一颗代表一人。'
  ],demo:a=>{
    for(const d of [-1,1])a.ring(1.166*d,.214,0,1.871,d===-1?sky:gold,0,'名单')
    for(const [j,v] of [8-n,n,12-n].entries())for(const i of range(v)){
      const w=j===1?2:3,x=(j-1)*1.841+(i%w-(w-1)/2)*.483,y=1.021-Math.floor(i/w)*.515
      a.move(a.ball((i%5-2)*.553,-.622,.066,.162,[sky,green,gold][j],1,'一位参赛者'),1,[x,y])
    }
    for(const [j,v] of [8-n,n,12-n].entries()){
      if(v)a.box((j-1)*2.191,-1.616,.141,v*.126,.102,.175,cream,2,'人数 '+v)
    }
    result(a,(8-n)+' + '+n+' + '+(12-n)+' = '+(20-n))
  }})),
  ['三个集合容斥 · 为什么最后还要加一次','三重 观察同时落在三圈里的中心点，先按每圈各计一次，它被算了三次。','减去 再减去每两个圈重叠的计数，中心点又被减了三次，此时记成零次。','补回 只把三个圈共同的部分再加一次，中心点最终正好算一次。',a=>{
    for(const j of range(3)){
      const t=j*2*pi/3
      a.ring(.773*Math.sin(t),.237+.773*Math.cos(t),0,1.284,[sky,gold,green][j],0,'集合 '+(j+1))
      const x=-3.447+j*.414
      a.move(a.ball(x,.578,.163,.167,sky,0,'累计三次'),1,[x,-.692])
      a.move(a.ball(x,.118,.163,.167,red,1,'减去一次'),1,[x,-1.099])
    }
    a.move(a.ball(3.017,.245,.189,.183,green,2,'共同部分加回一次'),2,[0,.245])
    result(a,'共同元素   3 − 3 + 1 = 1')
  }],
  adjust('无限集合比较 · 正整数能与正偶数一一配对吗',['展示的配对数',3,9,6],['列举','配对','推广'],n=>({steps:[
    '列出前'+n+'个正整数和前'+n+'个正偶数。偶数只是正整数的一部分。',
    '把每个数连向它的两倍。不同的数对应不同的偶数，末尾是'+n+'对应'+2*n+'。','每个正偶数除以二又能找到唯一的正整数。所以这两个无限集合可以一一对应。'
  ],demo:a=>{
    for(const i of range(n)){
      const x=(i-(n-1)/2)*.883
      bead(a,x,1.648,String(i+1),0,sky)
      a.move(bead(a,x,1.648,String((i+1)*2),1,gold),1,[x,-.846])
      a.rod([x,1.303,0],[x,-.492,0],.036,green,2,'配对 '+(i+1)+' ↔ '+2*(i+1))
    }
    for(const j of [1.648,-.846])a.label('…',[4.117,j],0,.4)
    result(a,'n ↔ 2n   n ∈ ℕ⁺')
  }})),
]
