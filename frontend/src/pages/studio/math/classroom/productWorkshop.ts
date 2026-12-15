import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { range,pi,sky,gold,green,red,cream,wood,navy,violet } from './stage.ts'

export function fraction(p:number,q:number){
  let x=p,y=q
  while(y)[x,y]=[y,x%y]
  return q===x?String(p/x):p/x+'/'+q/x
}
function flowers(a:Stage,n:number){
  for(const i of range(8)){
    const x=(i-3.5)*.947
    const g=a.group(x,1.48,0,0,'八分之一张纸')
    g.add(a.box(0,0,0,.904,.85,.11,sky))
    if(i<3)a.animate(0,t=>{g.position.y=1.48+.27*t})
  }
  for(const j of range(n)){
    const x=(j-(n-1)/2)*.94
    const stem=a.group(x,-.39,0,1,'一朵花用三小片')
    stem.add(a.drum(0,-.52,0,.044,1.028,green))
    for(const k of range(3)){
      const theta=2*pi*k/3
      const piece=a.box(.19*Math.sin(theta),.19*Math.cos(theta),.152,.302,.459,.075,[red,gold,violet][k])
      piece.rotation.z=-theta
      stem.add(piece)
    }
    a.move(stem,1,[x,-.39],.48)
  }
  for(const j of range(3*n)){
    const x=(j-(3*n-1)/2)*.31
    a.box(x,-1.59,0,.289,.263,.122,Math.floor(j/8)%2?sky:gold,2,'每八片是一整张')
  }
  result(a,'3/8 × '+n+' = '+fraction(3*n,8)+' 张')
}
function cancel(a:Stage,n:number){
  for(const i of range(n*2)){
    const x=(i-(2*n-1)/2)*.717
    const g=a.group(x,.54,0,0,'每列三格')
    for(const j of range(3))g.add(a.box(0,.63-j*.63,0,.643,.595,.32,i<n?green:sky))
    a.move(g,1,[x+(i<n?-.31:.31),.54])
  }
  for(const d of [-1,1]){
    a.box(d*(.3585*n+.31),.54,-.244,n*.716,2.03,.071,wood,1,'每一组有'+n+'列')
    if(d<0)a.ring(-.3585*n-.31,.54,.229,1.158,gold,2,'一半有三行')
  }
  for(const j of range(3))a.label('1',[0,1.17-j*.63],2,.334)
  result(a,'3/'+(n*2)+' × '+n+' = 3/2')
}
export function field(a:Stage,cols:number,rows:number,w:number,h:number,answer:string,reverse=false){
  const dx=6.17/cols,dy=3.428/rows
  for(const j of range(rows))for(const i of range(cols)){
    const x=(i-(cols-1)/2)*dx,y=.346+((rows-1)/2-j)*dy
    const first=reverse?j<h:i<w,both=i<w&&j<h
    a.box(x,y,-.303,dx-.049,dy-.049,.25,0x256262,0,'整体的'+cols*rows+'分之一')
    if(first){
      const part=a.box(x,y,-.05,dx-.059,dy-.059,.221,reverse?violet:sky,1,'先取出的部分')
      a.animate(1,t=>{part.scale.x=reverse?1:t;part.scale.y=reverse?t:1})
    }
    if(both){
      const piece=a.box(x,y,.162,dx-.093,dy-.093,.217,gold,2,'重叠部分的一格')
      a.animate(2,t=>{piece.position.z=.162+.409*t;piece.scale.setScalar(t)})
    }
  }
  result(a,answer)
}
function lengths(a:Stage,x:number,n:number,squirrel:boolean){
  const w=5.58
  if(squirrel){
    const g=a.group(-3.21,1.066,0,0,'松鼠')
    g.add(a.ball(0,0,0,.469,wood),a.ball(.216,.399,.192,.323,wood),a.ball(.263,.465,.516,.052,navy))
    for(const i of range(8))g.add(a.ball(-.54+.233*Math.cos(i*.58),.36+.287*Math.sin(i*.58),0,.169,wood))
  }
  const left=squirrel?-2.412:-2.79
  segment(a,left,left+w,1.226,0,sky,'全长 '+x)
  for(const i of range(4)){
    a.box(left+w*i/4+.696,.32,0,1.352,.59,.22,green,1,'每段长'+x/4)
    if(i<n)segment(a,left+i*w/4,left+(i+1)*w/4,-.711,2,gold,'取一段')
  }
  a.label(String(x),[left+w/2,1.834],0,.411)
  result(a,x+' × '+n+'/4 = '+Number((x*n/4).toFixed(4)))
}
function commute(a:Stage,n:number){
  for(const j of range(3))for(const i of range(5)){
    const x=-3.615+i*.689,y=1.174-j*.737
    const tile=a.box(x,y,0,.629,.653,.173,i<4&&j<n?gold:sky,0,'十五分之一')
    a.move(tile,1,[2.22+(1-j)*.702,.362+(i-2)*.69],.281)
    a.animate(1,t=>{tile.rotation.z=t*pi/2})
    if(i<4&&j<n)a.ball(2.22+(1-j)*.702,.362+(i-2)*.69,.263,.145,red,2,'旋转后仍在里边')
  }
  result(a,'4/5 × '+n+'/3 = '+n+'/3 × 4/5')
}
function triple(a:Stage,n:number){
  for(const i of range(12)){
    const x=(i-5.5)*.622
    a.box(x,1.52,0,.589,.521,.37,i<9?sky:navy,0,'整体的十二分之一')
    if(i<9)a.move(a.box(x,1.52,.37,.583,.523,.281,i<6?green:navy,1,'九份里取六份'),1,[x,.344])
    if(i<6)a.move(a.box(x,.344,.69,.574,.507,.241,i<n?gold:navy,2,'六份里取'+n+'份'),2,[x,-.88])
  }
  result(a,'3/4 × 2/3 × '+n+'/6 = '+fraction(n,12))
}
function distribute(a:Stage,n:number,minus:boolean){
  for(const i of range(10)){
    const x=(i-4.5)*.753
    const first=i<10-n
    const part=a.box(x,.61,0,.708,1.67,.384,first?sky:gold,0,first?'第一部分':'第二部分')
    a.move(part,1,[x,first?.96:-.023])
    if(!minus||first)a.box(x,.96,.301,.631,.779,.19,green,2,'每一块都取一半')
    else a.animate(2,t=>{part.scale.setScalar(1-t)})
  }
  result(a,minus?'10 × 1/2 − '+n+' × 1/2 = '+(10-n)/2:(10-n)+' × 1/2 + '+n+' × 1/2 = 5')
}
function speed(a:Stage,n:number,up:boolean){
  const count=up?5:4,k=up?n+count:count-n
  for(const j of range(2)){
    const y=1.263-1.754*j
    for(let i=0;i<(j?k:count);i++){
      const x=-3.673+i*.815
      const shape=a.box(x,y,0,.778,.502,.381,j?i<count?green:gold:sky,j,'每一段代表十')
      a.animate(j,t=>{shape.scale.x=t})
    }
  }
  for(let i=0;i<n;i++){
    const x=-3.673+((up?count:k)+i)*.815
    a.ring(x,up?-.491:1.263,.392,.391,red,2,'相差的部分',.041)
  }
  result(a,10*count+(up?' × (1 + ':' × (1 − ')+n+'/'+count+') = '+10*k)
}
function rebound(a:Stage,n:number){
  const ratio=n/5,base=-1.53
  const ball=a.ball(-3.47,base+3.74,.276,.168,gold,0,'小球')
  const points=[-3.47,-1.12,1.17,3.45]
  a.box(0,base-.219,0,7.91,.111,.43,wood,0,'地面')
  for(const i of range(4)){
    const h=3.74*ratio**i,x=points[i]
    a.box(x,base+h/2,-.206,.066,h,.161,[sky,green,gold,red][i],Math.max(0,i-1),'第'+i+'次高度')
    a.label(Number((125*ratio**i).toFixed(2))+' 厘米',[x,base+h+.331],Math.max(0,i-1),.312)
  }
  a.actions.push((s,t)=>{
    const h=3.74*ratio**s,f=1/(1+Math.sqrt(ratio)),y=t<f?h*(1-(t/f)**2):h*ratio*(1-((1-t)/(1-f))**2)
    ball.position.set(points[s]+t*(points[s+1]-points[s]),base+y,.276)
  })
  result(a,'第三次弹起 '+n**3+' 厘米')
}
function compare(a:Stage,n:number){
  for(const [i,v] of [4,5,n].entries()){
    const y=1.71-i*1.333
    for(const j of range(v))a.box(-3.34+j*.754,y,0,.706,.642,.391,i===2?gold:i===1?sky:red,i,'五分之一')
    a.label(v+'/5',[-3.34+v*.754+.241,y],i,.35)
  }
  a.box(-3.34+4.5*.754,.39,.332,.047,3.965,.17,cream,1,'乘一为界')
  result(a,'乘 '+n+'/5 后'+(n<5?'变小':n>5?'变大':'不变'))
}
function percentOf(a:Stage,n:number,mode:number){
  const count=mode===1?25:20
  for(const i of range(count)){
    const x=(i%5-2)*.929,y=1.973-Math.floor(i/5)*.773
    const g=a.group(x,y,0,0,mode?'一棵树':'一件作品')
    if(mode)g.add(a.drum(0,-.192,0,.061,.367,wood),a.ball(0,.098,0,.266,green))
    else g.add(a.box(0,0,0,.634,.498,.211,sky),a.ball(.133,.065,.148,.094,gold))
    if(i%5>=n)a.animate(1,t=>{g.scale.setScalar(1-.758*t)})
    else a.ring(x,y,.367,.359,gold,2,'选中的一个',.034)
  }
  result(a,count+' × '+n+'/5 = '+count*n/5)
}
export const productWorkshop:Entry[]=[
  adjust('做纸花 · 为什么分母还是八',['纸花朵数',1,4,2],['一朵','做几朵','计量'],n=>({
    steps:['每张纸分成八等份，一朵用三片。','做'+n+'朵需要'+3*n+'片。','每片仍是八分之一张，共用八分之'+3*n+'张。'],demo:a=>flowers(a,n)
  })),
  ['做八朵花 · 先约分再算','单位 一朵花用八分之三张。','总片数 八朵要二十四片。','换整张 每八片拼一张，正好三张，八和分母八可以先约去。',a=>flowers(a,8)],
  adjust('分数乘整数 · 成组看约分',['乘数',2,5,4],['看因数','约分','结果'],n=>({
    steps:['三除以'+(2*n)+'，再乘'+n+'。','把'+(2*n)+'列分成两组，每组'+n+'列，分母和乘数同除以'+n+'。','约分后还剩二分之三，积不变。'],demo:a=>cancel(a,n)
  })),
  adjust('选作品 · 二十件中的几分之几',['取几份',1,4,3],['看总量','平分','取份'],n=>({
    steps:['二十件作品平均排成五列。','每列四件，取其中'+n+'列。','一共选出'+4*n+'件，是二十的五分之'+n+'。'],demo:a=>percentOf(a,n,0)
  })),
  ['量地 · 两公顷的八分之五','看整体 整块地有两公顷。','等分 平均分成八条，每条四分之一公顷。','取五条 五个四分之一公顷合起来是四分之五公顷。',a=>field(a,8,1,5,1,'2 × 5/8 = 5/4 公顷')],
  adjust('分数乘分数 · 横分后数重叠格',['取几行',1,3,2],['先按列','取四列','再按行'],n=>({
    steps:['五列三行共有十五格。','取左边四列表示五分之四。','再取这部分的三分之'+n+'，有'+4*n+'格，是整体的十五分之'+4*n+'。'],demo:a=>field(a,5,3,4,n,'4/5 × '+n+'/3 = '+fraction(4*n,15))
  })),
  adjust('植树计划 · 分数倍对应哪部分',['倍数的分子',1,4,2],['总数','每份','几份'],n=>({
    steps:['计划种二十五棵树。','每列五棵，取'+n+'列表示计划的五分之'+n+'倍。','已经种了'+5*n+'棵。'],demo:a=>percentOf(a,n,1)
  })),
  adjust('积的大小 · 和乘一比较',['乘数的分子',2,9,6],['小于一','等于一','试一试'],n=>({
    steps:['同一个正数乘五分之四，积变小。','乘五分之五，就是乘一，大小不变。','乘五分之'+n+'，'+(n<5?'积比原数小。':n===5?'积等于原数。':'积比原数大。')],demo:a=>compare(a,n)
  })),
  ['小数乘分数 · 量松鼠尾巴','设总长 假设身体长二点一分米，尾巴长是它的四分之三。','分四段 每段是零点五二五分米。','取三段 三段合起来是一点五七五分米，和乘零点七五结果一样。',a=>lengths(a,2.1,3,true)],
  adjust('小数能先和分母约分吗',['分子',1,4,3],['观察','先除','后乘'],n=>({
    steps:['把二点四米彩带平均分成四段。','二点四除以四得零点六。','取'+n+'段，长度是'+Number((.6*n).toFixed(1))+'米。'],demo:a=>lengths(a,2.4,n,false)
  })),
  adjust('交换律 · 旋转方格验算',['选中行数',1,3,2],['原矩形','转九十度','比较'],n=>({
    steps:['五列取四列，三行取'+n+'行。','把矩形转九十度，原来的行和列互换。','金色区域还是'+4*n+'格，交换两个因数，积不变。'],demo:a=>commute(a,n)
  })),
  adjust('分配律 · 两种材料各用一半',['第二段长度',1,9,4],['整段','拆开','合并'],n=>({
    steps:['材料共十米。','第一段'+(10-n)+'米，第二段'+n+'米，各取一半。','合起来仍是十米的一半，也就是五米。'],demo:a=>distribute(a,n,false)
  })),
  adjust('提取相同因数 · 减法也能用分配律',['去掉几格',1,8,3],['原式','拆开','简算'],n=>({
    steps:['十个一半减去'+n+'个一半。','把相同的二分之一提出来，先算十减'+n+'。','还剩'+(10-n)+'个一半，结果是'+(10-n)/2+'。'],demo:a=>distribute(a,n,true)
  })),
  adjust('连乘的结合律 · 先合并哪两个分数',['最后取几份',1,6,4],['取四分之三','再取三分之二','最后一次'],n=>({
    steps:['十二格先取九格。','九格取三分之二剩六格，前两个分数先乘就是二分之一。','六格里再取'+n+'格，最后占原来的十二分之'+n+'。'],demo:a=>triple(a,n)
  })),
  adjust('种植区里的苗圃 · 连续两次确定单位一',['苗圃所占行数',1,3,1],['整片地','种植区','苗圃'],n=>({
    steps:['一块地共有二十格，每格一平方米。','种植区占五分之三，有十二平方米。','苗圃占种植区的四分之'+n+'，要从十二里取，得到'+3*n+'平方米。'],demo:a=>field(a,5,4,3,n,3*n+' 平方米')
  })),
  ['同一块地 · 换个方向先分','先看全地 长方形分成二十个小格。','先横分 先取上面四分之一，就是一行五格。','再竖分 取这一行的五分之三，也是三格。',a=>field(a,5,4,3,1,'1/4 × 3/5 = 3/20',true)],
  adjust('厨余减少几分之几 · 求剩余量',['少了几份',1,3,1],['原来','减少','剩余'],n=>({
    steps:['原来每天四十千克，平均分成四份。','减少四分之'+n+'，就是少了'+10*n+'千克。','每天还剩'+10*(4-n)+'千克，减少量和剩余量要分清。'],demo:a=>speed(a,n,false)
  })),
  adjust('航行速度比原来快几分之几 · 用一加',['多出几份',1,4,3],['旧速度','增加','新速度'],n=>({
    steps:['原来的速度每小时五十千米，平均分成五段。','提高五分之'+n+'，多出每小时'+10*n+'千米。','把原来的五份和多的合起来，新速度是每小时'+(50+10*n)+'千米。'],demo:a=>speed(a,n,true)
  })),
  adjust('球连续反弹三次 · 每次的起算高度',['每次回到原高的五分之几',2,4,3],['第一次','第二次','第三次'],n=>({
    steps:['从一百二十五厘米落下，弹起五分之'+n+'，达到'+25*n+'厘米。','第二次以刚才的高度为准，弹到'+5*n*n+'厘米。','再乘同样的分数，第三次弹起'+n**3+'厘米。'],demo:a=>rebound(a,n)
  })),
]
