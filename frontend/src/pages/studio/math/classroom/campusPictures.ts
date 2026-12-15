import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {sky,green,cream,red,gold,navy,wood,range,pi} from './stage.ts'

function flock(a:Stage,n:number){
  for(const i of range(n)){
    const x=(i-(n-1)/2)*.86
    const bird=a.group(x,1.91-.323*Math.abs(i-(n-1)/2),0,0,'第'+(i+1)+'只鸽子')
    bird.add(a.ball(0,0,0,.169,cream),a.ball(.149,.114,0,.113,cream),a.ball(.193,.146,.089,.026,navy),a.ball(.28,.092,0,.049,gold))
    for(const d of [-1,1]){
      const wing=a.ball(d*.204,.091,-.076,.142,cream)
      wing.scale.set(1.267,.455,.7)
      bird.add(wing)
      a.animate(0,t=>wing.rotation.z=d*(.56+.523*Math.sin(4*pi*t+i)))
    }
    a.move(bird,1,[x,.564,.23],.39)
    const dot=a.ball(x,.561,.134,.135,sky,1,'一只对应一点')
    a.move(dot,1,[x,-.482,.134])
    const tag=a.ring(x,-.482,.258,.286,gold,2,'数到'+(i+1),.026)
    a.animate(2,t=>tag.scale.setScalar(Math.min(1,Math.max(0,t*n-i))))
    a.label(String(i+1),[x,-1.178],2,.396)
  }
  result(a,'一共 '+n+' 只')
}
function petals(a:Stage,n:number){
  const teams=Math.floor(n/3)
  for(const i of range(n)){
    const k=Math.floor(i/3),angle=i*2*pi/3+pi/2
    const g=a.actor((i%6-2.5)*1.347,i<6?1.54:-.211,i<teams*3?sky:gold,0,'第'+(i+1)+'个小朋友',.542)
    if(k<teams){
      const x=(k-(teams-1)/2)*2.288
      a.move(g,1,[x+.725*Math.cos(angle),.823+.938*Math.sin(angle),0],.258)
      if(i%3===0)a.ring(x,.82,-.395,1.117,cream,1,'三人一朵',.028)
    }else a.move(g,2,[(i-teams*3-.5)*1.265,-1.09,.174])
  }
  segment(a,-1.399,1.399,-1.781,2,gold,'没有成组的站在这里')
  result(a,teams+' 组，余 '+n%3+' 人')
}
function skip(a:Stage,n:number){
  for(const i of range(7)){
    const x=(i-3)*1.294
    if(i%2){
      const p=[[x-.557,.457,0],[x+.557,.457,0],[x,1.445,0]]
      for(const j of range(3))a.rod(p[j],p[(j+1)%3],.043,sky,0,'三角形单脚跳')
    }else a.ring(x,.953,0,.563,gold,0,'圆圈双脚跳')
    a.label(String(i+1),[x,-.138],0,.363)
    if(i>=n)continue
    for(const d of i%2?[0]:[-1,1]){
      const foot=a.group(x+.182*d,i%2?.804:.945,.133,i<n-1?1:2,'一只脚印')
      foot.add(a.ball(0,.073,0,.128,cream),a.ball(0,-.084,0,.092,cream))
      a.animate(i<n-1?1:2,t=>foot.scale.setScalar(i===n-1?t:Math.min(1,Math.max(0,t*(n-1)-i))))
    }
  }
  const x=(n-4)*1.294
  const arrow=a.ball(-3.882,-.886,0,.181,red,1,'跳到第'+n+'格')
  a.move(arrow,1,[x,-.886],.259)
  result(a,'第 '+n+' 格 '+(n%2?'双脚跳':'单脚跳'))
}
function rows(a:Stage,n:number){
  for(const row of [0,1])for(const i of range(row?n:6)){
    const x=-3.382+i*1.173,y=row?-.631:1.438
    const g=a.actor(x,y,row?gold:sky,row,'第'+(i+1)+'人',.639)
    a.move(g,row,[x,y],.393)
    if(row&&i<6)a.rod([x,.137,0],[x,.647,0],.036,green,2,'一人对一人')
    if(i>=Math.min(6,n))a.ring(x,y,.341,.633,cream,2,'多出来的同学')
  }
  result(a,'6 '+(6===n?'=':6>n?'>':'<')+' '+n)
}
function time(a:Stage,m:number){
  const clock=a.drum(0,.358,0,1.936,.244,cream,0,'钟面')
  clock.rotation.x=pi/2
  a.ring(0,.358,.13,1.943,wood,0,'外圈',.087)
  for(const i of range(60)){
    const q=i*pi/30
    a.ball(1.867*Math.sin(q),.358+1.867*Math.cos(q),.171,i%5?.018:.042,navy,0,'一分钟一小格')
  }
  for(const i of range(12)){
    const q=i*pi/6
    a.label(String(i||12),[1.631*Math.sin(q),.358+1.631*Math.cos(q),.193],0,.284,'#112538')
  }
  for(const j of [0,1]){
    const h=j?1.387:.913
    const pivot=a.group(0,.358,.209+j*.17,j+1,j?'长针看分':'短针看时')
    pivot.add(a.rod([0,0,0],[0,h,0],j?.042:.069,j?red:navy),a.ball(0,h,0,.083,j?red:navy))
    a.animate(j+1,t=>{
      pivot.scale.y=t
      pivot.rotation.z=-pi*(j?m/30*t:(8+m/60*t)/6)
    })
  }
  result(a,'8:'+String(m).padStart(2,'0'))
}
function chairs(a:Stage,n:number){
  for(const i of range(n)){
    const g=a.group((i-(n-1)/2)*1.105,-.87,0,0,'座位 '+(i+1))
    g.add(a.box(0,.4,-.351,.881,.758,.143,wood),a.box(0,0,0,.944,.167,.794,gold))
    for(const d of [-1,1])g.add(a.box(d*.359,-.342,0,.108,.674,.127,wood))
  }
  for(const i of range(7)){
    const g=a.actor((i-3)*1.175,1.595,i<n?sky:red,0,'第'+(i+1)+'位同学',.575)
    if(i<n)a.move(g,1,[(i-(n-1)/2)*1.105,-.307,.173],.377)
    else a.move(g,1,[(i-n-(6-n)/2)*1.169,1.418],.218)
    const dot=a.ball((i-3)*1.092,2.239,0,.107,i<n?green:red,2,'有座和没座分开数')
    a.move(dot,2,[dot.position.x,2.239],.228)
  }
  if(n>7)a.ring(3.867,-.677,.525,.596,cream,2,'空着的座位')
  result(a,n===7?'人人有座':n>7?'空 1 把':'还少 '+(7-n)+' 把椅子')
}
export const campusPictures:Entry[]=[
  adjust('校园寻数 · 飞过教学楼的鸽子',['鸽子数量',5,10,9],['先找鸟群','一只一点','从左数'],n=>({
    steps:['看飞过来的白鸽，有的高，有的低。','把它们排齐，给每一只配一个点。','从左往右数，最后数到'+n+'，一共有'+n+'只。'],demo:a=>flock(a,n)
  })),
  adjust('开花游戏 · 三人一组剩几人',['参加人数',7,12,11],['数人','围成圈','看余下'],n=>({
    steps:['先数参加游戏的'+n+'个同学。','每三人围成一朵花，能围'+Math.floor(n/3)+'朵。','成组以后还剩'+n%3+'人。'],demo:a=>petals(a,n)
  })),
  adjust('七格跳圈 · 指定位置该怎样落脚',['跳到第几格',1,7,7],['看起点','移动红点','印脚印'],n=>({
    steps:['第一个是圆，接着是三角形，两种图形交替出现。','数到第'+n+'格，看红点停在哪个图形下方。',n%2?'这里是圆圈，双脚一起落下。':'这里是三角形，用单脚落下。'],demo:a=>skip(a,n)
  })),
  adjust('回教室 · 两队相差几人',['下排人数',3,7,5],['数上排','数下排','一一配对'],n=>({
    steps:['上排有六人。','下排有'+n+'人，先把两队排头对齐。',n===6?'正好配成六对，两队同样多。':n<6?'上排多'+(6-n)+'人。':'下排多1人。'],demo:a=>rows(a,n)
  })),
  ['面对黑板 · 哪边是窗户','站好 看着前方的黑板，先找到自己的左手边。','找左边 窗户在黑板的左边。','找右边 门在另一边，向右看就能找到。',a=>{
    a.box(0,.744,0,4.144,2.216,.199,wood,0,'正前方')
    a.box(0,.744,.123,3.887,1.989,.091,0x29664f,0,'黑板')
    const win=a.group(-3.458,.598,0,1,'左边的窗户')
    win.add(a.box(0,0,0,1.712,1.962,.139,sky),a.box(0,0,.127,.121,1.982,.168,cream),a.box(0,0,.127,1.719,.099,.168,cream))
    a.animate(1,t=>win.rotation.y=pi/2*(1-t))
    const door=a.group(4.334,.127,0,2,'右边的门')
    door.add(a.box(-.843,0,0,1.691,3.117,.179,wood),a.ball(-1.441,.054,.177,.122,gold))
    a.animate(2,t=>door.rotation.y=(1-t)*pi/2)
    result(a,'左边是窗，右边是门')
  }],
  adjust('介绍自己 · 一家几口包括我吗',['其他家人',1,5,3],['从我开始','数家人','合起来'],n=>({
    steps:['数一家人，先把自己算作一个。','除了我还有'+n+'位家人。','一家共有'+(n+1)+'人，说说你是怎样数的。'],demo:a=>{
      const me=a.actor(0,.718,red,0,'我',.788)
      a.move(me,1,[-n*.714,.718],.375)
      for(const i of range(n))a.actor((i+1-n/2)*1.428,.876,sky,1,'家人')
      for(const i of range(n+1))a.ball((i-n/2)*1.428,-1.082,0,.191,i?sky:red,2,'一人一点')
      result(a,'1 + '+n+' = '+(n+1))
    }
  })),
  ['听口令 · 第三个还是第四个','先站好 让发令员和我们朝同一个方向，向左看。','数到三 紧挨发令员的是第一个，第三个要蹲下。','改正 第四个如果也蹲下，就请他站起来，只有第三个蹲下。',a=>{
    for(const i of range(5)){
      const x=3.374-1.698*i
      const g=a.actor(x,.741,i===0?gold:i===3?green:i===4?red:sky,0,i?'左边第'+i+'人':'发令员',.851)
      if(i===3||i===4)a.actions.push((s,t)=>{
        const f=s===0?0:s===1?t:i===3?1:1-t
        g.scale.y=.851-.314*f
        g.position.y=.741-.365*f
      })
      a.label(i?String(i):'发令员',[x,-.991],1,.39)
    }
    a.ring(-1.72,.354,.619,.801,green,2,'第三位')
    result(a,'只蹲 1 人')
  }],
  adjust('抢椅子 · 七人怎样分座位',['椅子数',4,8,6],['点人数','各找一把','再查空缺'],n=>({
    steps:['七个人参加，有'+n+'把椅子。','一人对应一把，坐过的椅子不能再分给别人。',n<7?'还少'+(7-n)+'把，要给站着的同学补上。':n===7?'人人有座，正好够。':'还空着一把。'],demo:a=>chairs(a,n)
  })),
  adjust('准备上课 · 八点半的两根指针',['八点过几分',0,55,30],['认钟面','看短针','看长针'],n=>({
    steps:['十二在最上面，六在最下面。',n?'短针走过了八，还没到九。':'短针指向八。',n===30?'长针指向六，现在是八点半。':n?'长针从十二出发走过'+n+'小格，现在是八点'+n+'分。':'长针指向十二，正好八点。'],demo:a=>time(a,n)
  })),
  ['学习准备 · 铅笔盒放在哪个角','定方向 从座位往下看桌面，离我们远的一边在上面。','找左上 课本移到左上角。','找右上 笔盒摆在右上角，和书并排。',a=>{
    a.box(0,.38,-.245,7.426,3.859,.328,wood,0,'课桌')
    const book=a.book(-.969,-.332,.32,sky,0,'课本')
    book.rotation.x=pi/2
    a.move(book,1,[-2.568,1.441,.32])
    const pen=a.group(.421,-.661,.361,0,'铅笔盒')
    pen.add(a.box(0,0,0,1.977,.621,.351,gold),a.box(0,.015,.163,1.748,.079,.098,navy))
    a.move(pen,2,[2.321,1.441,.361],.316)
    result(a,'课本在左上，笔盒在右上')
  }]
]
