import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { bird,monkey } from './fivePractice.ts'
import { range,sky,gold,green,blue,red,cream,wood,navy,pi } from './stage.ts'

function write(a:Stage,n:number){
  const digits=n>=10
  for(const i of range(n)){
    const x=-3.63+i%5*.69,y=1.89-Math.floor(i/5)*.93
    a.ball(x,y,0,.24,i<10?gold:sky,0,'一个计数点')
    if(digits&&i%10===0)segment(a,-3.97,-.56,y-1.37,1,green,'两排合起来是十')
  }
  const tens=Math.floor(n/10)
  for(const [i,m] of [tens,n%10].entries()){
    if(i===0&&!tens)continue
    const x=i?2.94:1.17
    a.box(x,.47,0,1.56,2.59,.21,wood,1,i?'个位':'十位')
    a.label(i?'个位':'十位',[x,2.09],1,.37)
    a.label(String(m),[x,.46,.26],2,.73)
  }
  result(a,n+' 是'+(digits?'两':'一')+'位数')
}
function four(a:Stage){
  for(const i of range(4)){
    const x=(i-1.5)*1.46
    a.move(a.fruit(x,1.66,0),0,[x,1.68])
    a.move(a.drum(x,.38,0,.061,.91,gold,1,'小棒'),1,[x,.27])
    a.move(a.ball(x,.27,0,.209,cream,2,'一个点'),2,[x,-1.03])
  }
  result(a,'4 个苹果、4 根小棒和 4 个点')
}
function ducks(a:Stage,n:number,add:boolean){
  const start=add?5:6
  const total=add?start+n:start
  a.solid(new a.T.CircleGeometry(1,56).scale(3.98,1.36,1),blue,[0,.17,-.52],0,'池塘')
  for(const i of range(total)){
    const moving=add?i>=start:i<n
    const x=(i-(total-1)/2)*.84
    const b=bird(a,x,add&&moving?1.91:.23,moving?gold:cream,add&&moving?1:0,'小鸭')
    a.size(b,.69)
    if(moving)a.move(b,1,[x,add?.23:1.91,.17],.34)
    if(!moving||add)a.ball(x,-1.03,.15,.129,green,2,'要数的一只')
  }
  result(a,add?'5 + '+n+' = '+total+' 只':'6 − '+n+' = '+(6-n)+' 只')
}
function desk(a:Stage){
  const g=a.group(0,.16,0,0,'小桌子')
  for(const x of [-1.75,1.75])for(const z of [-.97,.97]){
    const leg=a.drum(x,-.18,z,.21,2.24,wood)
    g.add(leg)
    a.animate(0,t=>leg.rotation.z=pi/2*(1-t))
  }
  const top=a.box(0,2.16,0,4.79,.37,3.07,green,1,'长方体桌面')
  a.move(top,1,[0,1.29,0])
  for(const part of [g,top])a.animate(2,t=>part.rotation.y=.59*t)
  a.label('4 个圆柱',[0,-1.57,.32],2,.42)
  result(a,'圆柱作桌腿，长方体作桌面')
}
function grid(a:Stage,mode:number,n:number){
  const coord=(i:number)=>.49*(i-4.5)-1.26
  const y=(j:number)=>2.19-j*.42
  for(const i of range(10))for(const j of range(10)){
    const v=i+j+1,x=coord(i),h=y(j)
    const path=mode===0?(j===0||i===9):mode===1?j===8&&i<=n-1:v===n
    a.box(x,h,0,.471,.4,.117,wood,0,'第'+(j+1)+'行第'+(i+1)+'个')
    if(path){
      const mark=a.box(x,h,.154,.467,.386,.157,mode===2?red:blue,1,'这里是'+v)
      const k=mode===0?(v-1)/19:mode===1?i/n:i/10
      a.animate(1,t=>mark.scale.setScalar(Math.max(0,Math.min(1,10*(t-k)))))
    }
    a.label(String(v),[x,h,.28],0,.27)
  }
  if(mode===0){
    for(const i of range(2))a.rod([2,1.61-2*i,0],[3.64,1.61-2*i,0],.058,cream,2,'向右或向下多一')
    a.label('1 → 10',[2.78,.97],2,.47)
    a.label('10 → 19',[2.78,-.99],2,.47)
  }else if(mode===1){
    a.label('第 9 行',[2.78,1.41],2,.42)
    a.label('第 '+n+' 个',[2.78,.46],2,.42)
    a.label(String(8+n),[2.78,-.69],2,.68)
  }else{
    for(const [i,m] of [1,n-10].entries()){
      const x=2.27+i*1.21
      a.rod([x,-1.44,0],[x,1.79,0],.044,cream,2,'计数器')
      for(const j of range(m))a.drum(x,-1.21+j*.34,0,.42,.29,i?sky:gold,2,'计数珠')
      a.label(i?'个':'十',[x,2.09],2,.31)
    }
  }
  result(a,mode===0?'向右走 9 步，再向下走 9 步':mode===1?'8 + '+n+' = '+(8+n):'斜着一排都是 '+n)
}
function addTable(a:Stage,n:number,swap:boolean){
  const pair=swap?9:10-n
  for(const i of range(11)){
    const x=(i-5)*.718
    a.label(String(i),[x,2.19],0,.33)
    for(const j of range(11)){
      const y=1.81-j*.333
      if(!i)a.label(String(j),[-4.17,y],0,.29)
      a.box(x,y,0,.681,.31,.12,wood,0,'横排取'+j+'，竖列取'+i)
      const s=i===n&&j===pair?1:swap&&i===pair&&j===n||!swap&&i+j===10?2:0
      if(s){
        const cell=a.box(x,y,.137,.665,.31,.14,s===1?blue:red,s,'两个数的和是'+(i+j))
        a.animate(s,t=>cell.scale.set(t,t,1))
        a.label(i+'+'+j,[x,y,.25],s,.239)
      }
    }
  }
  result(a,swap?n+' + 9 = 9 + '+n+' = '+(9+n):'和为 10 的位置连成一条斜线')
}
function pond(a:Stage,n:number){
  for(const i of range(n+8)){
    const x=i<8?(i%4-1.5)*1.16+1.61:-2.75+((i-8)%2-.5)*1.03
    const y=i<8?1.36-Math.floor(i/4)*1.38:1.81-Math.floor((i-8)/2)*1.18
    const p=bird(a,x,y,i<8?cream:sky,i<8?0:1,'水鸟')
    a.size(p,.77)
    if(i>=8)a.move(p,1,[x+.28,y])
    a.move(a.ball(x,y,.34,.16,i<8?cream:sky,2,'原来的一只'),2,[(i-(n+7)/2)*.56,-1.31])
  }
  result(a,'游走 '+n+' 只，剩 8 只，原来 '+(8+n)+' 只')
}
function cubes(a:Stage){
  const g=a.group(0,.31,0,0,'两个相同的方形层')
  g.rotation.set(.43,-.6,0)
  for(const i of range(8)){
    const x=(i%2-.5)*1.42,z=(Math.floor(i/2)%2-.5)*1.42
    const cube=a.box(x+(i<4?-2:2),-.71,z,1.38,1.38,1.38,i<4?sky:gold,i<4?0:1,'小正方体')
    if(i>=4)a.animate(1,t=>cube.scale.setScalar(t))
    a.animate(2,t=>{
      const slide=Math.max(0,(t-.36)/.64)
      cube.position.set(x+(i<4?-2:2)*(1-slide),i<4?-.71:-.71+1.42*Math.min(1,t/.36),z)
    })
    g.add(cube)
  }
  result(a,'长、宽、高各 2 块    4 + 4 = 8 块')
}
function robot(a:Stage,n:number){
  const kinds=['正方体','长方体','圆柱','球']
  const parts=[
    a.box(0,1.55,0,1.22,1.22,1.22,gold,0,'正方体头部'),
    a.box(0,.19,0,1.81,1.36,1.15,blue,0,'长方体身体'),
    ...[-1,1].map(d=>a.box(.52*d,-1.54,0,.71,.29,1.18,red,0,'长方体脚')),
    ...[-1,1].flatMap(d=>[a.drum(.52*d,-.91,0,.223,.86,green,0,'圆柱腿'),a.drum(1.21*d,.16,0,.239,1.17,green,0,'圆柱手臂')]),
    ...[-1,1].map(d=>a.ball(1.21*d,-.71,0,.288,cream,0,'球形手')),
  ]
  const groups=[0,1,1,1,2,2,2,2,3,3]
  for(const d of [-1,1])parts[0].add(a.ball(d*.25,.11,.64,.092,navy))
  const selected=parts.filter((_,i)=>groups[i]===n)
  for(const [i,p] of selected.entries())a.move(p,1,[2.91,1.89-i*1.09],.26)
  a.label(kinds[n],[-2.88,.93],1,.44)
  a.label(selected.length+' 个',[-2.88,-.34],2,.54)
  result(a,'每次只找一种，逐个移出')
}
function relay(a:Stage){
  const data=[12,16,10,19,13,18]
  for(const [i,v] of data.entries()){
    const x=(i-2.5)*1.38,s=Math.floor(i/2)
    const wagon=a.group(x,0,0,s,'车厢上的结果是'+v)
    wagon.add(a.box(0,0,0,1.31,1.22,.54,i%2?sky:gold))
    for(const d of [-1,1])wagon.add(a.ball(d*.39,-.71,0,.21,navy))
    a.label(String(v),[x,0,.37],s,.46,'#122436')
    if(i){
      const d=v-data[i-1]
      a.label(d>0?'+'+d:String(d),[x-.69,1.39],s,.43)
      segment(a,x-1.07,x-.31,.91,s,cream,'接着算')
    }
  }
  result(a,'12 → 16 → 10 → 19 → 13 → 18')
}
function relation(a:Stage,n:number){
  for(const i of range(7+n)){
    const x=(i%9-4)*.84,y=i<9?1.31:-.38
    const first=i<7
    const b=a.ball(x,y,0,.329,first?sky:gold,0,'一个')
    a.actions.push((s,t)=>{
      const u=s===1?t:s===2?1-t:0
      b.position.y=y+(first?-1:1)*u*.34
      b.scale.setScalar(first?(s===2?1-.79*t:1):1-.79*u)
    })
  }
  a.label('7 + '+n+' = '+(7+n),[0,2.16],0,.41)
  a.label((7+n)+' − '+n+' = 7',[-2.1,-1.44],1,.41)
  a.label((7+n)+' − 7 = '+n,[2.1,-1.44],2,.41)
  result(a,'知道总数和一部分，可以求另一部分')
}
function puzzle(a:Stage){
  const g=a.group(0,-.22,0,0,'目标图形')
  g.rotation.set(.32,-.51,0)
  const coords=[[-.5,0,.5],[.5,0,.5],[-.5,0,-.5],[.5,0,-.5],[-.5,1,-.5],[.5,1,-.5],[-.5,2,-.5]]
  for(const [j,[x,y,z]] of coords.entries()){
    const p=a.box(x,y-.42,z,.968,.968,.968,j<4?blue:gold)
    g.add(p)
    a.actions.push((s,t)=>{
      const u=s===1?t:s===2?1-t:0
      p.position.x=x+(j<4?-1.81:1.81)*u
      p.position.y=y-.42+(j<4?0:-1)*u
    })
  }
  a.label('4',[-2.89,-1.22],1,.46)
  a.label('3',[2.89,-1.22],1,.46)
  result(a,'4 + 2 + 1 = 7    两堆共 7 块')
}
function monkeys(a:Stage,side:boolean){
  for(const j of range(2)){
    const x=j?2.01:-2.01
    const tree=a.tree(x,-1.51,0,1.31)
    tree.position.z=-1.64
    for(const k of range(j?8:7)){
      const up=k<(j?2:4),i=up?k:k-(j?2:4)
      const m=monkey(a,x+(i%3-1)*.99,up?1.99-.77*Math.floor(i/3):-.28-.81*Math.floor(i/3),0)
      a.size(m,.478)
      if(!side)a.move(m,1,[up?(k+4*j-2.5)*1.22:(i+j*3-4)*.89,up?1.47:-.48,.24])
      else a.animate(1,t=>m.position.z=t)
    }
  }
  if(side)a.rod([0,-1.42,0],[0,2.26,0],.041,gold,1,'左右两边分开')
  else segment(a,-3.88,3.88,.39,1,cream,'上面和下面分开')
  a.label(side?'左边 7 只，右边 8 只':'树上 6 只，树下 9 只',[0,-1.71],2,.43)
  result(a,side?'7 + 8 = 15':'6 + 9 = 15')
}
function stamps(a:Stage,skip:number){
  const counts=[6,5,4]
  for(const [j,n] of counts.entries()){
    const x=(j-1)*2.79
    const g=a.group(x,.61,0,0,j===skip?'这一盒留下':'买走这一盒')
    g.add(a.box(0,-.92,0,2.44,.19,1.59,wood))
    for(const i of range(n)){
      const u=(i%3-1)*.738,y=-.61+Math.floor(i/3)*1.13
      g.add(a.box(u,y,0,.618,.34,.687,wood),a.drum(u,y+.34,0,.109,.41,gold),a.ball(u,y+.63,0,.214,[sky,red,green][j]))
    }
    a.animate(1,t=>g.position.y=.61+(j===skip?-.87:.33)*t)
    a.label(String(n),[x,-1.63],0,.44)
    if(j!==skip)segment(a,x-1.2,x+1.2,-.37,2,cream,'选中的盒子')
  }
  const pick=counts.filter((_,i)=>i!==skip)
  result(a,pick.join(' + ')+' = '+(15-counts[skip])+' 枚')
}
function pages(a:Stage,n:number){
  for(const j of range(2)){
    const read=j?9:8,y=1.17-j*1.89
    for(const i of range(n)){
      const x=(i-(n-1)/2)*.389
      const p=a.box(x,y,0,.342,.98,.21,i<read?blue:cream,0,'一格是一页')
      if(i<read)a.animate(1,t=>p.rotation.x=pi*t*.41)
      else a.move(p,2,[x,y+.34])
    }
    a.label('还剩 '+(n-read)+' 页',[-2.44,y+.67],2,.36)
  }
  result(a,'读 8 页的人比读 9 页的人多剩 1 页')
}
function flowers(a:Stage,n:number){
  for(const i of range(5)){
    const x=(i-2)*1.56
    a.ball(x,.41,0,.22,gold,0,'花心')
    for(const j of range(5)){
      const d=j*2*pi/5
      const b=a.ball(x+.42*Math.cos(d),.41+.42*Math.sin(d),0,.26,i<n?red:cream,1,'自评花瓣')
      a.animate(1,t=>b.scale.setScalar(Math.max(0,Math.min(1,t*5-i))))
    }
    if(i<n)a.label(String(i+1),[x,-.92],2,.41)
  }
  result(a,'我给自己 '+n+' 朵红花')
}
export const reviewOne:[string,Entry[]][]=[
  ['复习与关联',[
    adjust('一个数字够写吗 · 一位数和两位数',['点子总数',6,20,12],['数一数','分十和一','写数'],n=>({
      steps:['每个小点代表一个。','这里有'+Math.floor(n/10)+'个十，'+n%10+'个一。',n<10?n+'只用一个数字就能写出来。':n+'要写两个数字，是两位数。'],demo:a=>write(a,n)
    })),
    ['同一个四 · 不同的表示方法','第一组 四个苹果排一排。','换种表示 每个苹果下面放一根小棒。','抽象成点 再画四个点。东西不一样，个数一样，都用四表示。',four],
    ...[true,false].map(add=>adjust(add?'池塘添了小鸭 · 什么情况下要合起来':'池塘游走几只 · 什么情况下要去掉',[add?'游来只数':'游走只数',1,4,2],['池里','变化','数一数'],n=>({
      steps:[add?'水里原有五只小鸭。':'水里原有六只小鸭。',add?'又游来了'+n+'只。':'有'+n+'只游开了。',add?'求现在的总数，合起来是'+(5+n)+'只。':'求还剩多少，去掉游走的，剩'+(6-n)+'只。'],demo:a=>ducks(a,n,add)
    }))),
    ['圆柱和长方体拼一张桌子','桌腿 四个圆柱竖着立，平面朝下。','桌面 把扁扁的长方体轻轻放上去。','查数量 转到斜面看，后面还有两条腿，四个圆柱一个都不能少。',desk],
    ['数表迷宫 · 从一走到十九','找入口 左上角是一，右下角是十九。','试路线 每次到相邻的大一的数，沿第一行向右到十，再向下走到十九。','换条路 向右一格和向下一格都多一，还可以先向下再向右。',a=>grid(a,0,1)],
    adjust('先找第九行 · 怎样按行和列定位',['从左数第几列',2,10,7],['找行','找列','读数'],n=>({
      steps:['从上往下找到第九行，这一行从九开始。','从左数到第'+n+'格，第一格也要数。','比第一格多'+(n-1)+'，这里是'+(8+n)+'。'],demo:a=>grid(a,1,n)
    })),
    adjust('数表中相同的数 · 斜线和数珠有什么关系',['标出的数',11,18,11],['找数','标记','拨珠'],n=>({
      steps:['先找一个'+n+'。','往左一格少一，往下一格多一，两步走完还是'+n+'。','红色格子都可以用一个十和'+(n-10)+'个一来表示。'],demo:a=>grid(a,2,n)
    })),
    adjust('加法表补格 · 交换位置找另一道题',['第一个加数',1,8,6],['看表头','交点','交换'],n=>({
      steps:['上面和左边都从零开始排到十。','找上面的'+n+'和左边的九相交的格子。','交换两个加数再找一次，位置变了，和还是'+(9+n)+'。'],demo:a=>addTable(a,n,true)
    })),
    adjust('加法表涂颜色 · 所有凑十的方法',['先找哪个加数',1,9,4],['目标','找一格','连成线'],n=>({
      steps:['在表里找两个相加得十的数。','先从'+n+'和'+(10-n)+'开始。','一个数多一，另一个少一，沿着斜线找，别漏了零加十和十加零。'],demo:a=>addTable(a,n,false)
    })),
    adjust('游走以后还剩八只 · 找原来的数量',['游走只数',1,6,3],['还在的','游走的','还原'],n=>({
      steps:['看见池里还剩八只水鸟。','还有'+n+'只已经游走，原来也在。','两部分都用点表示，加起来原来有'+(8+n)+'只。'],demo:a=>pond(a,n)
    })),
    ['大正方体最少要几块 · 从一层开始','一层 四个小正方体排成两行两列。','第二层 长和宽各两块，高也要两块，再备同样的四个。','合拢 两层叠在一起，正好得到更大的正方体，最少需要八块。',cubes],
    adjust('拆开机器人 · 分类数立体零件',['类别（方块、砖、圆柱、球）',1,4,3],['看外形','拆开','计数'],n=>({
      steps:['先选一种形状。眼睛是画上去的标记。','把所有'+['正方体','长方体','圆柱','球'][n-1]+'形状的零件移到右侧。','从上往下数，一共有'+[1,3,4,2][n-1]+'个。换个类别再数。'],demo:a=>robot(a,n-1)
    })),
    ['口算列车 · 每一站都要接着上一站算','出发 十二加四到十六。','中途 减六到十，加九到十九。','到站 从十九减六到十三，再加五到十八。',relay],
    adjust('用一道进位加法写两道减法',['黄色球数',4,9,9],['相加','去黄球','去蓝球'],n=>({
      steps:['七个蓝球和'+n+'个黄球，合起来'+(7+n)+'个。','从总数中去掉黄球，剩七个蓝球。','再从原来的总数中去掉七个蓝球，剩下'+n+'个黄球。'],demo:a=>relation(a,n)
    })),
    ['七块积木 · 先看数量再试形状','数层 底层四块，中层两块，顶层一块。','拆开 底层一组四块，上面一组共三块。','拼回去 两堆加起来是七块。还得看形状，把三块放在底层后排试一试。',puzzle],
    ...[false,true].map(side=>[
      side?'两棵树的猴子 · 左边右边各有几只':'两棵树的猴子 · 树上树下各有几只',
      '找信息 这两棵树旁边一共有多少只小猴？',
      '分开数 '+(side?'左边四只加三只，右边两只加六只。':'两棵树上四只加两只，树下三只加六只。'),
      '合起来 '+(side?'左边七只，右边八只。':'树上六只，树下九只。')+'一共十五只。',(a:Stage)=>monkeys(a,side),
    ] as Entry),
    ...[2,1,0].map((skip):Entry=>[
      ['选两盒印章 · 怎样买得最少','选两盒印章 · 留下中间一盒','选两盒印章 · 怎样买得最多'][skip],
      '看盒子 三盒分别有六枚、五枚、四枚印章，每次选两盒。',
      '排除 '+['想买得少，留下最多的六枚这一盒。','留下五枚的那盒，选两端的两盒。','想买得多，留下最少的四枚这一盒。'][skip],
      '检查 '+['五加四是九枚，最少。','六加四是十枚，介于九和十一之间。','六加五是十一枚，最多。'][skip],a=>stamps(a,skip),
    ]),
    adjust('两本书一样厚 · 谁还剩得多',['每本总页数',10,20,14],['总页数','已读','比较剩下'],n=>({
      steps:['两人读同一本故事书，各有'+n+'页。','第一人读了八页，第二人读了九页。','分别剩下'+(n-8)+'页和'+(n-9)+'页。总页数一样，读得少一页，就多剩一页。'],demo:a=>pages(a,n)
    })),
    adjust('自评小红花 · 我会说清楚解题过程吗',['红花数量',1,5,3],['想一想','选花','再说一遍'],n=>({
      steps:['选一道做过的题，试着说清楚先看什么，再算什么。','拖动滑块，按自己的表现选'+n+'朵红花。','红花用来记录自己的感受。找一处还可以讲得更明白的地方，再说一遍。'],demo:a=>flowers(a,n)
    })),
  ]],
]
