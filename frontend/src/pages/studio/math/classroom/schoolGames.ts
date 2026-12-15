import type { Entry } from './books.ts'
import { type Stage,adjust,result } from './mathLab.ts'
import { range,sky,gold,green,blue,red,wood,cream,navy,pi } from './stage.ts'

function floors(a:Stage,n:number){
  for(const j of range(4)){
    const y=-1.23+j*1.01
    const row=a.group(0,y,0,0,j===n-1?'找对了 · 从下面数第'+n+'层':'再数一数 · 这是第'+(j+1)+'层')
    row.add(a.box(0,0,0,5.4,.94,1.21,cream))
    for(const i of range(5))row.add(a.box((i-2)*1.03,.04,.63,.72,.56,.1,blue))
    const tag=a.label(String(j+1),[-3.18,y],1,.43)
    a.animate(1,t=>tag.visible=t*4>=j)
  }
  a.box(0,2.34,0,5.87,.17,1.43,red,0,'屋顶')
  const flag=a.box(0,-1.23,.77,5.48,.15,.16,gold,2,'教室在这一层')
  a.move(flag,2,[0,-1.23+(n-1)*1.01,.77])
  result(a,'共 4 层    教室在第 '+n+' 层')
}
function stars(a:Stage){
  const shape=new a.T.Shape()
  for(const i of range(10)){
    const r=i%2?.4:1
    const x=r*Math.sin(i*pi/5),y=r*Math.cos(i*pi/5)
    if(i)shape.lineTo(x,y)
    else shape.moveTo(x,y)
  }
  shape.closePath()
  for(const [j,[x,y]] of [[-2.17,.29],[.78,1.69],[2.3,.83],[2.3,-.34],[.78,-1.12]].entries()){
    const star=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.11,bevelSize:.037,bevelThickness:.032}),gold,[x,y,0],j?1:0,j?'小星星':'大星星')
    a.size(star,j?.52:1.47)
    a.animate(j?1:0,t=>star.rotation.y=(1-t)*pi)
    a.label(String(j+1),[x,y,.52],2,.45,'#153450')
  }
  result(a,'1 颗大的和 4 颗小的，共 5 颗')
}
function petals(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*7/n
    const flower=a.group(x,.42,0,0,'第'+(i+1)+'朵')
    flower.add(a.rod([0,-1.74,0],[0,0,0],.057,green),a.ball(0,0,.21,.24,gold))
    const leaf=a.ball(.24,-1.21,0,.31,green)
    leaf.scale.set(1,.48,.55);leaf.rotation.z=.59;flower.add(leaf)
    for(const j of range(5)){
      const d=j*2*pi/5
      const petal=a.ball(0,0,0,.35,0xff8d92)
      flower.add(petal)
      a.animate(1,t=>{
        const u=Math.max(0,Math.min(1,n*t-i))
        petal.position.set(.48*u*Math.sin(d),.48*u*Math.cos(d),0)
        petal.scale.set(u,u,.54)
      })
    }
    a.label(String(i+1),[x,1.89],2,.47)
  }
  result(a,'数整朵，不数花瓣    '+n+' 朵')
}
function jump(a:Stage){
  for(const i of range(4)){
    const x=2.05*(i-1.5)
    if(i%2===0)a.ring(x,.33,0,.86,sky,0,'圆圈 · 两只脚')
    else a.path([[x-1,-.37],[x,.99],[x+1,-.37],[x-1,-.37]],gold,0,.048,'三角形 · 一只脚')
    for(const d of i%2?[0]:[-1,1]){
      const shoe=a.group(x+.27*d,2.24,0,i<2?1:2,'脚印')
      shoe.add(a.ball(0,0,0,.18,cream),a.ball(0,.29,0,.22,cream))
      a.move(shoe,i<2?1:2,[x+.27*d,i%2?-.09:.14,.14],.26)
    }
  }
  result(a,'圆圈双脚落地，三角形单脚落地')
}
function net(a:Stage,n:number){
  const hoop=a.ring(-1.68,1.37,.47,1.69,gold,0,'渔网的边')
  a.move(hoop,1,[-1.68,.32,.47])
  for(const i of range(n+2)){
    const inside=i<n,x=inside?-2.34+i%2*1.32:2.19,y=inside?.87-Math.floor(i/2)*1.14:.94-(i-n)*1.39
    const fish=a.group(x+.5,y,0,0,inside?'在网里面，要数':'还在网外')
    const body=a.ball(0,0,0,.39,inside?sky:green)
    body.scale.set(1.22,.73,.72)
    const tail=a.solid(new a.T.ConeGeometry(.21,.34,3),gold,[.53,0,0],0)
    tail.rotation.z=pi/2
    fish.add(body,tail,a.ball(-.2,.09,.26,.068,navy))
    a.move(fish,1,[x,y,0])
    a.animate(0,t=>fish.rotation.y=.34*Math.sin(i+t*pi*2))
    if(inside)a.label(String(i+1),[x,y-.03,.38],2,.36,'#153450')
  }
  result(a,'网内 '+n+' 条，网外 2 条')
}
function height(a:Stage){
  const scale=[.96,1.39,1.16]
  for(const [i,k] of scale.entries()){
    const x=(i-1)*2.46,y=-1.39+1.23*k
    const p=a.actor(x,y+[1.23,0,.46][i],[sky,gold,green][i],0,i===1?'对了 · 脚底齐了再看头顶':'脚底还没对齐时容易看错',k)
    a.move(p,1,[x,y])
    a.box(x,y+k*1.25,0,1.54,.076,.13,i===1?gold:cream,2,'头顶记号')
  }
  a.rod([-4,-1.4,0],[4,-1.4,0],.047,cream,1,'脚底对齐')
  result(a,'站在同一条线上，中间最高')
}
function team(a:Stage,n:number){
  for(const j of range(2)){
    const m=j?n:n+1
    for(const i of range(m)){
      const x=(i-n/2)*1.23
      const p=a.actor((i-(m-1)/2)*(j?1.48:.91),j?-.74:1.39,j?green:gold,0,j?'绿队':'黄队',.63)
      a.move(p,1,[x,j?-.74:1.39])
      if(j)a.rod([x,.07,0],[x,.52,0],.044,cream,1,'配成一对')
    }
  }
  a.ring(n*.615,1.39,0,.84,red,2,'多出一人')
  result(a,'黄队 '+(n+1)+' 人，绿队 '+n+' 人，相差 1 人')
}
function seats(a:Stage,n:number){
  for(const i of range(6)){
    const x=(i-2.5)*1.38
    const door=a.group(x,.34,0,0,i+1===n?'答对了 · 班号是'+n:'这是'+(i+1)+'班')
    door.add(a.box(0,0,0,1.19,2.47,.47,wood),a.box(0,.42,.25,.92,.71,.04,sky),a.ball(.38,-.39,.28,.077,cream))
    a.label(String(i+1),[x,1.99],0,.47)
  }
  a.move(a.actor(-3.43,-1.1,green,1,'找教室',.54),1,[(n-3.5)*1.38,-1.1,.67])
  a.ring((n-3.5)*1.38,1.99,.11,.38,gold,2,'班号')
  result(a,'一年级有 6 个班，我在 '+n+' 班')
}
function classroom(a:Stage,left:boolean){
  a.box(0,2.19,0,4.32,.42,.24,green,0,'教室前方')
  a.label('黑板',[0,2.19,.24],0,.33)
  for(const i of range(9)){
    const x=(i%3-1)*2.04,y=1.24-Math.floor(i/3)*1.23
    a.box(x,y-.08,0,1.52,.88,.19,wood,0,'座位')
    const target=left?3:1,other=left?5:7
    const pupil=a.actor(x,y,i===4?gold:i===target?sky:i===other?green:cream,0,i===4?'我的位置':i===target?(left?'左边':'前面'):i===other?(left?'右边':'后面'):'邻座',.41)
    pupil.rotation.y=pi
    if(i===target||i===other){
      const ring=a.ring(x,y,.29,.57,i===target?sky:green,i===target?1:2,'同一排或同一列')
      a.move(ring,i===target?1:2,[x,y,.34],.39)
    }
  }
  result(a,left?'面向黑板，左蓝右绿':'看同一列，前蓝后绿')
}
function listen(a:Stage,opposite:boolean){
  const g=a.group(0,.21,0,0,'和小朋友面向同一个方向')
  g.rotation.y=pi
  g.add(a.drum(0,0,0,.64,1.56,green),a.ball(0,1.26,0,.81,wood))
  for(const d of [-1,1]){
    const c=d===1?gold:sky
    const leg=a.drum(d*.31,-1.14,0,.211,.84,blue)
    g.add(a.ball(.78*d,1.16,0,.18,c),leg)
    const shoe=a.box(.31*d,-1.65,.07,.51,.27,.77,c)
    g.add(shoe)
    const hand=a.group(.64*d,.61,0)
    const elbow=a.group(0,-.69,0)
    elbow.add(a.drum(0,-.34,0,.124,.68,green),a.ball(0,-.68,0,.19,c))
    hand.add(a.drum(0,-.345,0,.141,.69,green),a.ball(0,-.69,0,.14,green),elbow)
    g.add(hand)
    a.animate(1,t=>{
      const u=opposite||d<0?0:t
      hand.rotation.z=d*(.34+1.48*u)
      elbow.rotation.z=2.09*u
    })
    if(opposite&&d<0){
      a.animate(1,t=>{
        const h=.39*Math.sin(pi*t)
        leg.position.y=-1.14+h/2
        leg.scale.y=1-h/.84
        shoe.position.y=-1.65+h
      })
      for(const side of [-1,1])a.rod([.31+.37*side,-1.47,.24],[.31+.62*side,-1.29,.24],.049,cream,1,'落脚声')
    }
  }
  const side=opposite?1:-1
  a.ring(side*(opposite?.31:.78),opposite?-1.44:1.37,.28,.48,gold,2,'动作目标')
  result(a,opposite?'口令是左脚，反着做就跺右脚':'听到左耳，就用左手摸左耳')
}
function ordinal(a:Stage,n:number,group:boolean){
  for(const i of range(6)){
    const x=(i-2.5)*1.37
    const chosen=group?i<n:i===5-n
    const p=a.actor(x,.34,i===5?gold:chosen?green:sky,0,i===5?'发令员':chosen?'选中了':'继续数',.83)
    p.rotation.y=pi
    if(i===5)continue
    a.label(String(group?i+1:5-i),[x,1.79],1,.43)
    if(chosen){
      a.animate(2,t=>{p.scale.y=.83-.31*t;p.position.y=.34-.37*t})
      a.ring(x,-.18,.07,.78,cream,2,'蹲下')
    }
  }
  result(a,group?'从左数前 '+n+' 人，一共 '+n+' 人':'发令员左边第 '+n+' 人，只有 1 人')
}
function chair(a:Stage,n:number){
  for(const i of range(6)){
    const x=(i-2.5)*1.39
    if(i<n){
      const g=a.group(x,-.64,0,0,'椅子')
      g.add(a.box(0,0,0,1,.14,.81,wood),a.box(0,.39,-.39,1,.73,.13,blue))
      for(const d of [-1,1])for(const f of [-1,1])g.add(a.drum(.37*d,-.39,.29*f,.071,.77,wood))
      if(i>=5)a.ring(x,-.55,0,.77,gold,2,'空出一把')
    }
    if(i<5){
      const p=a.actor(x,1.47,i<n?green:red,0,i<n?'一人配一把':'还没有椅子',.58)
      a.move(p,1,[x,i<n?.13:1.47,.37])
      if(i>=n)a.ring(x,1.47,0,.75,gold,2,'缺一把')
    }
  }
  if(n===5)a.rod([-3.91,-1.59,0],[2.46,-1.59,0],.058,gold,2,'正好')
  result(a,'5 人，'+n+' 把椅子，'+(n<5?'还差 '+(5-n)+' 把':n>5?'多 1 把':'正好够'))
}
function wagon(a:Stage){
  const body=a.box(0,1.65,0,3.71,.61,1.75,gold,0,'长方体')
  a.move(body,1,[0,.51])
  const cab=a.box(-.95,2.06,0,1.28,1.28,1.28,green,1,'正方体')
  a.move(cab,1,[-.95,1.46])
  for(const d of [-1,1]){
    const wheel=a.drum(2.96*d,-.59,0,.77,2.12,blue,0,'圆柱 · 贯穿前后')
    a.animate(1,t=>{wheel.rotation.x=t*pi/2;wheel.position.x=d*(2.96-1.85*t)})
    a.move(a.ball(2*d,1.36,0,.14,cream,2,'轴心'),2,[1.11*d,-.59,1.12])
  }
  a.box(0,-1.43,0,7.71,.14,2.82,wood,0,'路面')
  result(a,'2 个圆柱做轮子    拖空白处转到侧面看')
}
function kite(a:Stage){
  for(const i of range(4)){
    const path=new a.T.Shape()
    path.moveTo(0,0);path.lineTo(1.64,0);path.lineTo(0,1.64);path.closePath()
    const tile=a.solid(new a.T.ExtrudeGeometry(path,{depth:.17,bevelEnabled:false}),i===3?red:gold,[[-3.86,-.12,.12,2.17][i],i<2?-.49:1.18,0],i===3?1:0,'三角形')
    tile.rotation.z=i*pi/2
    a.move(tile,2,[0,.48,0])
  }
  a.path([[0,-1.14],[.47,-1.37],[.19,-1.67]],cream,2,.04,'风筝线')
  result(a,'3 块黄色和 1 块红色，拼成 4 块三角形的风筝')
}
function desk(a:Stage){
  a.box(0,.36,-.42,7.23,3.88,.32,wood,0,'从上面看桌子')
  const book=a.book(1.83,-.32,0,green,0,'课本')
  book.rotation.x=pi/2
  a.move(book,1,[-2.54,1.44,0],.24)
  const pencil=a.box(-1.51,.07,0,2.08,.52,.36,sky,0,'笔袋')
  a.move(pencil,2,[2.13,1.41,0],.38)
  for(const d of [-1,1])a.label(d===-1?'左上角':'右上角',[2.36*d,.48,.18],d===-1?1:2,.44)
  result(a,'左边再往上，找到左上角')
}
export const schoolGames:[string,Entry[]][]=[
  ['数学游戏',[
    adjust('教学楼有几层 · 教室在第几层',['教室楼层',1,4,2],['先选','从下数','找教室'],n=>({
      steps:['教学楼有四层。请点一下第'+n+'层的窗户。','楼层要从下面往上数，第一层最靠近地面。','第'+n+'层只指其中的一层。'],demo:a=>floors(a,n)
    })),
    ['不同大小的星星能一起数吗','找大的 先指一指最大的一颗。','找小的 再看周围的四颗小星星。','一起数 不管大小，每颗只数一次，一共有五颗。',stars],
    adjust('桃花朵朵开 · 应该数整朵还是花瓣',['开花朵数',2,5,3],['花心','开花','数整朵'],n=>({
      steps:['看看有几个花心。','每个花心周围都长出花瓣。','一圈花瓣围着一个花心才是一朵，这里开了'+n+'朵。'],demo:a=>petals(a,n)
    })),
    ['形状口令 · 双脚跳还是单脚跳','读路线 从左向右看，圆圈和三角形轮流出现。','前两格 圆圈里落两只脚，三角形里只落一只脚。','接下去 后两格也照这个顺序来，先双脚再单脚。',jump],
    adjust('渔网里有几条鱼 · 先看范围再数',['网内条数',1,4,3],['看鱼群','看网边','数里面'],n=>({
      steps:['小鱼游过来，先别急着数。','网落下来，只有在金圈里面的鱼才算。','网里有'+n+'条，外面的两条不能一起数。'],demo:a=>net(a,n)
    })),
    ['谁最高 · 为什么脚底要对齐','猜一猜 有人站得高，有人站得低，能直接看出谁最高吗？','站齐 让三人的脚底落到同一条线上。','再比较 头顶的记号中，中间的最高。',height],
    adjust('两队排得长短不同 · 谁多一个',['绿队人数',2,5,4],['两队','配对','看剩余'],n=>({
      steps:['绿队有'+n+'人，黄队有'+(n+1)+'人，队伍间隔不一样。','两队各出一人，面对面排好。','黄队还多一人。排得长的队伍不一定人多。'],demo:a=>team(a,n)
    })),
    adjust('一年级有六个班 · 班号表示什么',['要找的班级',1,6,3],['找门牌','走到门口','读班号'],n=>({
      steps:['六个班的门牌从一排到六，请点一下'+n+'班的门。','走到门牌写着'+n+'的教室。','这是班级的编号，不能用它表示教室里有多少人。'],demo:a=>seats(a,n)
    })),
    ['在教室里 · 谁坐在我前面','定方向 穿黄衣服的是我，大家都面向黑板。','前面 顺着我面朝的方向看，蓝衣同学坐在我前面。','后面 看同一列，绿衣同学坐在我后面。',a=>classroom(a,false)],
    ['在教室里 · 同一排找左右','定方向 我穿黄衣服，和大家一样朝着黑板。','左边 看我这一排，左边是蓝衣同学。','右边 右边是绿衣同学。换个座位，左右的邻居也会变。',a=>classroom(a,true)],
    ['听口令做动作 · 摸左耳','站好 和小朋友面向相同方向，先找左手。','听口令 用左手去摸左耳。','核对 看看手和耳朵是不是都在左边。',a=>listen(a,false)],
    ['反着做 · 听到左脚要动哪只脚','规则 这次听口令，要做相反的动作。','口令 听到跺左脚，就抬起右脚再放下。','核对 金圈标出的是右脚。左和右要分清。',a=>listen(a,true)],
    adjust('发令员左边第几个蹲下',['左边第几人',1,5,3],['看方向','从谁开始','蹲下'],n=>({
      steps:['最右边的发令员穿黄衣服。','从紧挨他的左边第一个同学数起，不数发令员。','左边第'+n+'个同学蹲下，只蹲一个人。'],demo:a=>ordinal(a,n,false)
    })),
    adjust('从左数前几个人都蹲下',['前几人',1,5,3],['听口令','报数','一起蹲'],n=>({
      steps:['这次请从左数前'+n+'个人蹲下。','从最左边起报数，数到'+n+'停。','报过数的人都蹲下，一共有'+n+'人。'],demo:a=>ordinal(a,n,true)
    })),
    adjust('抢椅子 · 正好、缺少还是多余',['椅子数量',3,6,4],['准备','一一配对','检查'],n=>({
      steps:['五个小朋友，有'+n+'把椅子。','每人只能配一把椅子，看看谁还站着。',n<5?'还差'+(5-n)+'把椅子。':n===5?'人人有座位，也没有空椅子，正好够。':'多出一把空椅子。'],demo:a=>chair(a,n)
    })),
    ['拼积木车 · 找两个能滚动的零件','挑选 长方体作车身，找出两个圆柱。','装车 把圆柱横过来放在下面，正方体放在车身上。','观察 从侧面看见两个圆，转到斜面能看出它们都是圆柱。',wagon],
    ['三角形拼风筝 · 按颜色数再合起来','先数 有三块一样大的黄三角形。','再添 又添了一块红三角形。','合拢 把四个直角拼到一起，就能拼出一只风筝。',kite],
    ['整理桌面 · 课本放在左上角','俯视 从坐着的方向看课桌。','放书 先找到左边，再往上找，把课本放在左上角。','对照 笔袋放在右上角。两件文具都在上方，左右不同。',desk],
  ]],
]
