import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { bird,monkey } from './fivePractice.ts'
import { tenBoard } from './tenPractice.ts'
import { range,sky,gold,green,blue,red,cream,wood,navy,pi } from './stage.ts'

function milk(a:Stage,n:number,count:boolean){
  a.box(-1.72,.41,-.34,5.17,2.81,.33,wood,0,'一箱装十盒')
  for(const i of range(9+n)){
    const j=i-9
    const x=j<0?-3.68+(i%5)*.99:1.5+j%3*.98,y=j<0?1.07-Math.floor(i/5)*1.32:1.64-Math.floor(j/3)*1.19
    const g=a.group(x,y,0,j<0?0:1,j<0?'原来的九盒':'箱外的酸奶')
    g.add(a.box(0,-.08,0,.73,.84,.64,cream),a.box(0,.41,0,.77,.16,.69,j<0?sky:gold),a.box(0,-.12,.34,.61,.29,.04,j<0?blue:green))
    if(j>=0&&count){
      const tag=a.label(String(10+j),[x,y-.12,.52],1,.35)
      a.animate(1,t=>tag.visible=t*n>=j)
      a.animate(1,t=>g.position.y=y+.41*Math.sin(pi*Math.min(1,Math.max(0,t*n-j))))
    }
    if(!count&&j===0)a.move(g,1,[.28,-.25,0],.31)
  }
  a.label(count?'9 盒':'10 盒',[-1.77,-1.47],2,.45)
  a.label('另有 '+(count?n:n-1)+' 盒',[2.47,-1.47],2,.4)
  result(a,'9 + '+n+' = '+(9+n))
}
function combine(a:Stage,n:number){
  const dots=tenBoard(a,-1.72,.62,9,0,9,.95)
  a.label('9',[-1.72,1.99],0,.43)
  for(const i of range(n)){
    const x=1.31+i%3*1.09,y=1.56-Math.floor(i/3)*1.09
    const obj=a.box(x,y,.19,.7,.7,.7,gold,0,'要拆的数')
    if(i===0){
      a.move(obj,1,[dots[8].position.x+.95,.15,.22],.63)
      a.ring(x,y,.36,.5,cream,1,'先取一块')
    }else a.move(obj,2,[x,y-.32])
  }
  a.label('9 + 1',[-1.72,-1.01],1,.48)
  a.label('剩下 '+(n-1),[2.33,-1.36],2,.38)
  result(a,'9 + '+n+' = 9 + 1 + '+(n-1)+' = '+(9+n))
}
function runners(a:Stage,n:number){
  for(const y of [-.98,.48,1.96])a.rod([-4.12,y,0],[4.12,y,0],.035,cream,0,'跑道')
  for(const i of range(8+n)){
    const second=i>=8,j=i%8
    const x=second?2.81-j*.84:1.69-j*.76,y=second?1.24:-.24
    const p=a.actor(x,y,second?gold:sky,second?1:0,'跑步的人',.48)
    a.animate(second?1:0,t=>{p.position.set(x+.86*(1-t),y+.12*Math.abs(Math.sin(4*pi*t)),0);p.rotation.y=-.51})
    a.move(a.ball(x,y,.38,.143,second?gold:sky,2,'每人一个点'),2,[(i-(7+n)/2)*.49,-1.57])
  }
  result(a,'8 + '+n+' = '+(8+n)+' 人')
}
function regroup(a:Stage,n:number){
  const m=8,rest=n+m-10
  for(const i of range(m+n)){
    const original=i<m
    const x=original?-3.81+i*.395:.64+(i-m)*.395
    const y=i<10?.69:-.65
    const stick=a.drum(x,.49,0,.103,1.59,original?sky:gold,0,'小棒')
    a.move(stick,1,[i<10?-3.44+i*.412:.99+(i-10)*.396,y],.39)
  }
  a.box(-1.58,.69,.21,4.16,.21,.13,red,2,'一捆十根')
  a.label('10',[-1.58,-.88],2,.54)
  a.label(String(rest),[2.22,.73],2,.49)
  result(a,m+' + '+n+' = 10 + '+rest+' = '+(m+n))
}
function splitEight(a:Stage,fromNine:boolean){
  for(const i of range(17)){
    const first=i<8,x=first?-3.83+i*.421:.39+(i-8)*.421
    const take=fromNine?i===8||i===9:i===7
    const b=a.drum(x,.41,0,.119,1.81,first?sky:gold,0,'小棒')
    if(take){
      const u=fromNine?x-.85:x+.98
      a.move(b,1,[u,.41],.94)
    }
    if(!take&&((fromNine&&!first)||(!fromNine&&first)))a.move(b,1,[x+(fromNine?.23:-.17),.41])
  }
  const x=fromNine?-1.93:1.86
  a.box(x,.47,.24,4.13,.31,.13,red,2,'十根一捆')
  a.label('10',[x,-1.09],2,.5)
  a.label('7',[-x,-1.09],2,.5)
  result(a,fromNine?'8 + 9 = (8 + 2) + 7 = 17':'8 + 9 = 7 + (1 + 9) = 17')
}
function spinner(a:Stage,n:number){
  a.drum(0,.34,0,.21,.56,wood,0,'转轴')
  a.ring(0,.34,0,1.68,sky,0,'转盘')
  for(const i of range(8)){
    const d=i*pi/4,x=1.68*Math.sin(d),y=.34+1.68*Math.cos(d)
    const chip=a.drum(x,y,0,.42,.18,cream,0,'外圈加数是'+(i+2))
    chip.rotation.x=pi/2
    a.label(String(i+2),[x,y,.16],0,.42,'#134458')
  }
  const p=a.group(0,.34,.22,0,'指针')
  p.add(a.rod([0,0,0],[0,1.19,0],.066,gold),a.solid(new a.T.ConeGeometry(.14,.31,8),gold,[0,1.12,0],0))
  a.animate(1,t=>p.rotation.z=-t*(2*pi+(n-2)*pi/4))
  a.label('8 +',[-3.06,.44],0,.69)
  a.label('= '+(8+n),[3.13,.44],2,.57)
  result(a,'8 + '+n+' = '+(8+n))
}
function swap(a:Stage,n:number){
  for(const i of range(8+n)){
    const first=i<n,j=first?i:i-n,m=first?n:8
    const x=first?-2.22:2.22,u=(j%4-1.5)*.82,v=1.03-Math.floor(j/4)*1.12
    const token=a.ball(x+u,v,0,.34,first?sky:gold,0,'这组有'+m+'个')
    a.animate(1,t=>token.position.set(u+x*Math.cos(t*pi),v,x*Math.sin(t*pi)))
  }
  a.label('8',[-2.21,-1.11],2,.55)
  a.label(String(n),[2.21,-1.11],2,.55)
  result(a,n+' + 8 = 8 + '+n+' = '+(8+n))
}
function branches(a:Stage,n:number){
  a.tree(0,-1.49,0,1.32)
  a.label(String(n),[0,.82,.22],0,.69)
  for(const i of range(3)){
    const d=i===0?-1:i===1?1:0,y=i===2?-1.19:.88
    const x=3.05*d
    a.rod([0,.49,0],[d?x:1.66,d?y:-1.26,0],.065,wood,1,'同一个加数')
    const u=d?x:2.14
    a.ball(u,y,.11,.48,gold,1,'另一个加数')
    a.label('+'+(7+i),[u,y,.64],1,.35,'#163437')
    a.label(String(7+i+n),[d?x:3.31,d?-.11:y],2,.44)
    const fruit=a.ball(0,.49,.21,.119,cream,2,'把同一个数带到每个分枝')
    a.move(fruit,2,[d?x:1.57,d?.31:y,.28],.23)
  }
  result(a,'加 '+n+'    得数依次是 '+[n+7,n+8,n+9].join('、'))
}
function bus(a:Stage,n:number){
  const options=[[6,6],[6,7],[9,5]]
  for(const [i,[u,v]] of options.entries()){
    const x=(i-1)*2.76
    const g=a.group(x,1.21,0,0,u+v===n?'选对了 · 车号和得数一样':'再算一算 · 得数是'+(u+v))
    for(const j of range(u+v))g.add(a.ball((j%5-2)*.399,.46-.39*Math.floor(j/5),0,.16,j<u?sky:gold))
    a.label(u+' + '+v,[x,.16],1,.42)
  }
  const car=a.cart(-3.04,-1.17,blue,1,'车号是'+n)
  a.move(car,2,[(n-13)*2.76,-1.17])
  const number=a.label(String(n),[-3.04,-1.17,.91],1,.45)
  a.move(number,2,[(n-13)*2.76,-1.17])
  result(a,'得数是 '+n+' 的一组上车')
}
function relay(a:Stage){
  const list=[5,9,2,8,7,4,6,10]
  for(const [i,v] of list.entries()){
    const x=(i-3.5)*1.07
    const stick=a.box(x,1.08,0,.83,1.51,.28,i%2?sky:gold,0,'只和紧邻的数相加')
    a.animate(0,t=>stick.rotation.y=pi*(1-t))
    a.label(String(v),[x,1.08,.24],0,.42,'#163437')
    if(i){
      const s=i<3?1:2
      a.path([[x-1.07,.28],[x-.535,-.54],[x,.28]],cream,s,.037,'相邻两个')
      a.label(String(list[i-1]+v),[x-.535,-.94],s,.39)
    }
  }
  result(a,'第二个数还要再用一次')
}
function trades(a:Stage){
  const data=[3,6,4,7,2,8]
  for(const [i,v] of data.entries()){
    const x=(i%3-1)*2.36,y=i<3?1.47:-.74
    const g=a.group(x,y,0,0,'气球上的数是'+v)
    g.add(a.ball(0,0,0,.64,i<3?sky:gold),a.rod([0,-.57,0],[.19,-1.04,0],.026,cream))
    const tag=a.label(String(v),[x,y,.71],0,.51,'#123141')
    if(i===1||i===5)for(const item of [g,tag])a.move(item,1,[2.36-x,.73-y],i===1?.62:-.62)
  }
  a.label('15',[3.74,1.47],2,.45)
  a.label('15',[3.74,-.74],2,.45)
  result(a,'3 + 8 + 4 = 7 + 2 + 6')
}
function compare(a:Stage,n:number){
  for(const i of range(16)){
    const x=(i-7.5)*.49
    if(i<7+n)a.box(x,1.04,0,.44,.59,.39,i<7?sky:green,0,'左边的算式')
    if(i<13)a.box(x,-.33,0,.44,.59,.39,gold,1,'右边的数')
  }
  a.rod([2.27,-.93,.31],[2.27,1.57,.31],.034,cream,2,'十三的终点')
  a.label('7 + '+n+' = '+(7+n),[0,2.01],1,.48)
  result(a,'7 + '+n+' '+(n<6?'<':n===6?'=':'>')+' 13')
}
function mystery(a:Stage,n:number){
  const sum=13
  for(const i of range(sum)){
    const x=(i-6)*.61
    a.box(x,.41,0,.57,.68,.42,wood,0,'一个空位')
    const b=a.ball(x,1.96,0,.251,i<n?sky:gold,i<n?1:2,i<n?'已经知道的':'补上的')
    a.move(b,i<n?1:2,[x,.41,.43])
  }
  a.label(n+' + ? = 13',[0,-.79],0,.55)
  result(a,n+' + '+(sum-n)+' = 13')
}
function grouping(a:Stage,front:boolean){
  for(const i of range(15)){
    const first=i<8,x=((i%8)-(first?3.5:3))*.99,y=first?1.43:-.12
    const p=a.actor(x,y,i%3===0?gold:sky,0,first?'后排':'前排',.54)
    if(front)a.move(p,1,[x,y,first?-.62:.61])
    else a.move(p,1,[i%3===0?(i/3-2)*1.08:(i-Math.floor(i/3)-5.5)*.81,i%3===0?1.52:-.16],.26)
  }
  segment(a,front?-3.42:-2.32,front?3.42:2.32,.64,1,cream,'第一组')
  segment(a,front?-3.29:-4.05,front?3.29:4.05,-1.15,2,green,'第二组')
  result(a,front?'前排 7 + 后排 8 = 15 人':'黄衣 5 + 蓝衣 10 = 15 人')
}
function swans(a:Stage,side:boolean){
  let darkCount=0
  for(const i of range(14)){
    const left=i<7,x=(left?-2.06:2.06)+(i%7%4-1.5)*.93,y=i%7<4?1.58:.15
    const dark=left?i<2:i%2===1
    const index=dark?darkCount++:i-darkCount
    const b=bird(a,x,y,dark?navy:cream,0,dark?'深色天鹅':'浅色天鹅')
    a.size(b,.69)
    if(!side)a.move(b,1,[(index-(dark?2.5:3.5))*.99,dark?1.52:.16])
    else a.move(b,1,[x+(left?-.21:.21),y])
  }
  if(side){
    a.rod([0,-.97,0],[0,2.1,0],.038,sky,1,'左右分开')
    for(const d of [-1,1])a.label('7 只',[2.11*d,-1.24],2,.47)
  }else a.label('6 只深色，8 只浅色',[0,-1.19],2,.47)
  result(a,side?'7 + 7 = 14':'6 + 8 = 14')
}
function gate(a:Stage,n:number){
  for(const d of [-1,1])a.box(.31*d,.49,0,.17,3.62,.39,wood,0,'检票口')
  for(const i of range(7+n)){
    const inside=i<7,j=inside?i:i-7
    const x=(inside?-1:1)*(.93+.89*(j%4))
    const p=a.actor(x,1.41-Math.floor(j/4)*1.63,inside?sky:green,inside?0:1,inside?'进去了':'还在外面',.52)
    if(inside)a.move(p,0,[x,p.position.y],.45)
    a.move(a.ball(x,p.position.y,.51,.164,inside?sky:green,2,'一个同学'),2,[(i-(n+6)/2)*.49,-1.43])
  }
  result(a,'7 + '+n+' = '+(7+n)+' 人')
}
function restore(a:Stage,n:number,ball:boolean){
  const kept=ball?8:5
  for(const i of range(kept+n)){
    const out=i>=kept,j=out?i-kept:i
    const x=(out?-3.54:.93)+.88*(j%4),y=1.38-1.34*Math.floor(j/4)
    const obj=ball?a.ball(x,y,0,.382,out?gold:sky,out?1:0,'足球'):a.ring(x,y,0,.34,out?gold:sky,out?1:0,'一个圆代表一件')
    if(out&&!ball)a.rod([x-.33,y-.33,.17],[x+.33,y+.33,.17],.035,red,1,'划掉的是已领的')
    if(ball){
      const mark=a.ring(x,y,0,.38,cream,out?1:0,'',.034)
      mark.rotation.y=.83
    }
    a.animate(out?1:0,t=>obj.rotation.z=pi*t)
  }
  a.path([[-4,-.59],[-4,-1.08],[0,-1.08],[0,-1.41],[0,-1.08],[4,-1.08],[4,-.59]],green,2,.042,'求原来有多少')
  result(a,n+' + '+kept+' = '+(n+kept)+' 个')
}
function equipment(a:Stage,n:number){
  for(const [j,counts] of [[7,6],[4,7],[5,8]].entries()){
    const y=1.63-1.29*j
    a.label(['篮球','跳绳','毽子'][j],[-3.46,y],0,.43)
    for(const [i,m] of counts.entries()){
      const x=i?1.21:-1.26
      for(const k of range(m))a.ball(x+(k%4-1.5)*.38,y+.18-Math.floor(k/4)*.39,0,.163,i?gold:sky,0,'每个点代表一件')
    }
    if(j===n-1){
      segment(a,-2.22,2.31,y-.54,1,cream,'只看这一行')
      a.label(String(counts[0]+counts[1]),[3.43,y],2,.53)
    }
  }
  result(a,['7 + 6 = 13 个','4 + 7 = 11 根','5 + 8 = 13 个'][n-1])
}
function monkeys(a:Stage,n:number){
  a.tree(-1.42,-1.26,0,1.31)
  for(const i of range(7+n)){
    const on=i<3,extra=i>=7
    const x=on?-2.84+i*1.23:extra?.94+(i-7)*.93:-3.63+(i-3)*1.04
    const p=monkey(a,x,on?1.31:extra?1.74:-.82,on?0:extra?2:1)
    p.position.z=.85
    a.size(p,.61)
    if(extra)a.move(p,2,[x,-.82,.29],.54)
  }
  result(a,'3 + 4 = 7    7 + '+n+' = '+(7+n)+' 只')
}
function staircase(a:Stage,n:number){
  for(const i of range(9)){
    for(const j of range(9-i)){
      const u=9-j,v=1+i+j,x=-3.38+.85*j,y=2.11-.43*i
      a.box(x,y,0,.81,.408,.13,i===n-10?gold:wood,0,'和是'+(u+v))
      a.label(u+'+'+v,[x,y,.17],i===n-10?1:0,.29,i===n-10?'#173648':'#ffffff')
    }
  }
  const y=2.11-.43*(n-10)
  segment(a,-3.81,-3.81+.85*(19-n),y-.21,2,green,'这一行的算式').position.z=.16
  a.ball(-4.08,y,0,.14,green,1,'选这一行')
  a.label('和是 '+n,[2.34,-1.23],2,.49)
  result(a,'两个加数都不超过 9，共 '+(19-n)+' 种有序写法')
}
function myself(a:Stage,n:number){
  for(const i of range(10+n)){
    const x=(i-9)*.76,y=i<9?1.44:-.35
    const p=a.actor(i<9?(i-4)*.86:x-2.36,y,i===9?gold:i<9?sky:green,i===9?2:i<9?0:1,i===9?'别忘了我':'队友',.52)
    if(i===9)a.move(p,2,[-2.36,-.35],.58)
  }
  a.ring(-2.36,-.35,0,.71,gold,2,'我也在队伍里')
  result(a,'9 + '+n+' + 1 = '+(10+n)+' 人')
}
export const makeTen:[string,Entry[]][]=[
  ['第五单元',[
    ...[true,false].map(count=>adjust(count?'九加几 · 从九接着数酸奶':'九加几 · 先把一箱酸奶放满',['箱外盒数',2,9,4],['箱里','箱外','合计'],n=>({
      steps:['箱里已有九盒。',count?'箱外有'+n+'盒。从九的后面开始，第一盒数十。':'箱外有'+n+'盒，拿其中一盒补满一箱十盒。',count?'不要把九再数一遍，数完最后一盒就是'+(9+n)+'盒。':'箱外还剩'+(n-1)+'盒，和满箱的十盒合起来是'+(9+n)+'盒。'],demo:a=>milk(a,n,count)
    }))),
    adjust('把九加几改写成连加 · 哪个数被拆开了',['第二个加数',2,9,6],['找空格','先补一','接着加'],n=>({
      steps:['九个圆片还差一个就能填满十格。','把'+n+'分成一和'+(n-1)+'。先从方块里拿一个和九凑十。','十再加'+(n-1)+'就是'+(9+n)+'，没有多算这一个。'],demo:a=>combine(a,n)
    })),
    adjust('跑道上前后两组 · 怎样不漏人',['后面人数',3,8,5],['前面','后面','一个人一个点'],n=>({
      steps:['朝左跑的同学，前面一组八人。','后面还有'+n+'人。','一个点代表一人，八加'+n+'，一共有'+(8+n)+'人。'],demo:a=>runners(a,n)
    })),
    adjust('八加几 · 把两根拨过来再捆',['另一组根数',3,9,5],['看缺口','拨两根','捆十根'],n=>({
      steps:['八根蓝棒还差两根才满十。','从'+n+'根黄棒中拨来两根。','这十根捆起来，散着还有'+(n-2)+'根，合起来是'+(n+8)+'根。'],demo:a=>regroup(a,n)
    })),
    ...[true,false].map(nine=>[
      nine?'八加九 · 拆九给八凑十':'八加九 · 拆八给九凑十',
      '选一组 '+(nine?'先看八，八还差二才到十。':'先看九，九只差一就到十。'),
      '移小棒 '+(nine?'把九分成二和七，把两根黄棒移到蓝棒一边。':'把八分成七和一，把一根蓝棒移到黄棒一边。'),
      '核对 捆起十根，另有七根，一共十七根。两种拆法的总数一样。',(a:Stage)=>splitEight(a,nine),
    ] as Entry),
    adjust('口算转盘 · 看清指针停在哪里',['外圈加数',2,9,6],['固定数','看指针','报得数'],n=>({
      steps:['左边的八不变。','指针指向'+n+'，就是八加'+n+'。','八先和二凑十，结果是'+(8+n)+'。'],demo:a=>spinner(a,n)
    })),
    adjust('小数目在前 · 换一边用熟悉的八加几',['前面的个数',3,5,5],['两组','交换','验算'],n=>({
      steps:['左边'+n+'个，右边八个。','交换两组，先数八个，再数'+n+'个。','换顺序没有拿走也没有增加，结果都是'+(8+n)+'。'],demo:a=>swap(a,n)
    })),
    adjust('树杈口算 · 同一个数分别加七、八、九',['树干里的数',4,8,5],['树干','看分枝','找规律'],n=>({
      steps:['树干上的数是'+n+'。','沿三条枝分别加七、加八、加九。','得数依次是'+(n+7)+'、'+(n+8)+'、'+(n+9)+'，每次多一。'],demo:a=>branches(a,n)
    })),
    adjust('按得数上车 · 点选能坐这辆车的一组',['车号',12,14,13],['点选','计算','上车'],n=>({
      steps:['请找出合起来是'+n+'个的一组。','每组分成两种颜色，分别数清楚再相加。','得数和车号一样才能上车，车停在'+['左边','中间','右边'][n-12]+'。'],demo:a=>bus(a,n)
    })),
    ['相邻两数接龙 · 为什么中间的数要用两次','起点 读一读上面的八个数。','前两对 五和九得十四，接着九和二得十一。九先和左邻相加，再和右邻相加。','继续 每次只向右挪一个位置，最后算六加十，得到十六。',relay],
    adjust('猴子又来了几只 · 先找到原来的总数',['新来的只数',3,4,4],['树上','树下','又来'],n=>({
      steps:['先看树上有三只。','树下有四只，原来共有七只。','又来了'+n+'只，七加'+n+'，现在有'+(7+n)+'只。'],demo:a=>monkeys(a,n)
    })),
    adjust('体育用品统计表 · 只把同一行相加',['要看的行',1,3,2],['看名称','对准行','相加'],n=>({
      steps:['从上往下是篮球、跳绳、毽子，两种颜色分别代表两组。','选第'+n+'行，只加这一行的两种颜色。',['七加六，有十三个篮球。','四加七，有十一根跳绳。','五加八，有十三个毽子。'][n-1]],demo:a=>equipment(a,n)
    })),
    adjust('算式和数比大小 · 算完再比',['第二个加数',4,9,7],['算式','算出得数','对齐比较'],n=>({
      steps:['要比较七加'+n+'与十三的大小。','先算出七加'+n+'等于'+(7+n)+'。','和十三对齐比较，'+(n===6?'正好相等。':n>6?'上面多，填大于号。':'上面少，填小于号。')],demo:a=>compare(a,n)
    })),
    adjust('缺一个加数 · 怎样补到十三',['已知加数',4,9,7],['总数','填入已知','找空位'],n=>({
      steps:['十三个位置，一个位置放一个球。','先放'+n+'个。','数一数空位，再放'+(13-n)+'个就正好。'],demo:a=>mystery(a,n)
    })),
    ['两组气球换一换 · 怎样让两边的和相同','原来 上排三个数相加得十三，下排得十七。','交换 用上排的六换下排的八。上面就多二，下面就少二。','复核 重新把每排三个数相加，现在两排的和都是十五。',trades],
    ...[true,false].map(front=>[
      front?'同一张合影 · 按前后排来数':'同一张合影 · 按衣服颜色来数',
      '观察 看同一群同学，怎样分成两组？',
      '分组 '+(front?'前排有七人，后排有八人。':'穿黄衣服的五人，穿蓝衣服的十人。'),
      '合计 '+(front?'七加八等于十五。':'五加十等于十五。')+'每人只数一次，不管按哪种办法分，总数都相同。',(a:Stage)=>grouping(a,front),
    ] as Entry),
    ...[true,false].map(side=>[
      side?'湖里的水鸟 · 按所在位置分':'湖里的水鸟 · 按羽毛深浅分',
      '观察 湖里有两群水鸟。','分类 '+(side?'看左右两边，每边有七只。':'把深色的移到一排，浅色的移到另一排。'),
      '核对 '+(side?'七加七是十四。':'深色六只，浅色八只，六加八等于十四。')+'按位置或颜色来分，都要把所有的鸟数完。',(a:Stage)=>swans(a,side),
    ] as Entry),
    adjust('已经进门的还算吗 · 求整队人数',['门外人数',4,8,6],['门里','门外','整体'],n=>({
      steps:['有七人已经进门。','门外还有'+n+'人等待。','求整队人数，已经进去的人也要算。合起来是'+(7+n)+'人。'],demo:a=>gate(a,n)
    })),
    ...[false,true].map(ball=>adjust(ball?'借走一些足球 · 为什么还用加法':'领走的画斜线 · 原来共有多少',['取走个数',3,8,ball?4:6],['剩下','补回去','求原来'],n=>({
      steps:[ball?'现在还剩八个足球。':'还剩五个，用五个圈表示。',ball?'借出去'+n+'个，也属于原来的那批。':'已经领走的'+n+'个，画上斜线作标记。','要找原来有多少，把两部分合起来，得到'+(n+(ball?8:5))+'个。'],demo:a=>restore(a,n,ball)
    }))),
    adjust('阶梯形加法表 · 哪些位置的和相同',['要找的和',10,18,13],['看整张表','看一行','数算式'],n=>({
      steps:['表里两个加数都是一到九。','找到和是'+n+'的一行，向右看，第一个数少一，第二个数多一。','这一行共有'+(19-n)+'道算式。顺序不同的分开数。'],demo:a=>staircase(a,n)
    })),
    adjust('前面九人后面还有人 · 别忘了自己',['后面人数',2,7,5],['前面','后面','加上我'],n=>({
      steps:['我的前面有九人。','后面还有'+n+'人。','前后两部分都没数到我，再加一，队里一共有'+(10+n)+'人。'],demo:a=>myself(a,n)
    })),
  ]],
]
