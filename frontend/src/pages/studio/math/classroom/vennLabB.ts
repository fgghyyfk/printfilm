import type { Entry } from './books.ts'
import { type Stage,adjust,result,axis } from './mathLab.ts'
import { bead,interval } from './setLabB.ts'
import { sky,green,gold,cream,red,blue,range,pi } from './stage.ts'

function choices(a:Stage,n:number,proper:boolean){
  for(const i of range(8)){
    const x=(i%4-1.5)*1.946,y=1.235-Math.floor(i/4)*1.926
    a.ring(x,y,0,.798,proper&&i===7?red:i===n?gold:sky,0,'编号'+(i+1))
    for(const j of range(3))if(i&(1<<j)){
      const theta=pi/2+2*j*pi/3
      const p=bead(a,x,y,String(j+1),1,[sky,green,gold][j])
      a.size(p,.711)
      a.move(p,1,[x+.379*Math.cos(theta),y+.379*Math.sin(theta)])
    }
    if(!i)a.label('∅',[x,y],1,.481)
    if(i===n)a.move(a.ring(x,2.182,.331,.913,cream,2,'本次选中'),2,[x,y])
  }
  result(a,proper?'真子集有 8 − 1 = 7 个':'2³ = 8 个子集')
}
function nesting(a:Stage,n:number){
  a.ring(0,.164,0,1.942,sky,0,'集合乙')
  for(const i of range(5)){
    const theta=2*pi*i/5+pi/2,x=1.423*Math.cos(theta),y=.164+1.423*Math.sin(theta)
    const b=bead(a,x,y,String(i+1),0,i<n?green:sky)
    if(i<n)a.move(b,1,[x*.432,.164+(y-.164)*.432])
    else a.ring(x,y,.442,.398,gold,2,'乙中多出的元素')
  }
  a.ring(0,.164,.077,1.047,green,1,'集合甲')
  a.move(a.ball(2.723,1.427,.15,.151,gold,2,'检查是否还有剩余'),2,[1.133,1.397,.15])
  result(a,n===5?'A = B':'A ⊊ B，乙多 '+(5-n)+' 个元素')
}
function venn(a:Stage,mode:number){
  const coords=[[-2.051,.843],[-2.241,-.527],[0,.788],[0,-.41],[2.041,.785],[2.366,-.514],[-3.396,1.726],[3.541,-1.231]]
  const aSet=[0,1,2,3],bSet=[2,3,4,5]
  a.path([[-4,-1.79],[-4,2.14],[4,2.14],[4,-1.79],[-4,-1.79]],cream,0,.027,'全集')
  for(const d of [-1,1]){
    a.ring(d*1.224,.18,0,1.802,d<0?sky:gold,d<0?0:1,d<0?'甲':'乙')
    a.label(d<0?'A':'B',[d*1.656,1.481],d<0?0:1,.327)
  }
  const match=coords.map((_,i)=>{
    const l=aSet.includes(i),r=bSet.includes(i)
    return [l&&r,l||r,l&&!r,!l&&!r,!l||!r,l!==r][mode]
  })
  for(const [i,[x,y]] of coords.entries()){
    const hit=match[i]
    const p=bead(a,x,y,String(i+1),0,cream,hit?'答对了 · 满足要求':'请再核对两个集合')
    if(hit){
      a.move(p,2,[x,y,.623],.216)
      a.ring(x,y,.54,.401,green,2,'保留')
    }else a.animate(2,t=>{p.scale.setScalar(1-t*.68)})
  }
  result(a,['A ∩ B','A ∪ B','A ∩ Bᶜ','(A ∪ B)ᶜ','(A ∩ B)ᶜ','只在一个集合中'][mode]+' = {'+range(8).filter(i=>match[i]).map(i=>i+1).join(',')+'}')
}
function clip(a:Stage,n:number,unite:boolean){
  const x=axis(a,-4,5,-1.342)
  interval(a,x(-3),x(1),1.869,true,false,0,sky)
  interval(a,x(n),x(4),.851,true,true,1,gold)
  if(unite){
    interval(a,x(-3),x(n<=1?4:1),-.292,true,n<=1,2,green)
    if(n>1)interval(a,x(n),x(4),-.292,true,true,2,green)
    result(a,n<=1?'并集 [−3, 4]':'[−3, 1) ∪ ['+n+', 4]')
  }else{
    if(n<1)interval(a,x(n),x(1),-.292,true,false,2,green)
    else for(const d of [-1,1])a.rod([-.27,-.292+d*.247,.217],[.27,-.292-d*.247,.217],.06,red,2,'没有公共点')
    result(a,n<1?'交集 ['+n+', 1)':'交集 ∅')
  }
}
export const vennLabB:Entry[]=[
  adjust('在维恩图中找真子集的证据',['甲的元素个数',0,5,3],['全集','子集','判断'],n=>({steps:['乙中有一到五这五个数。','甲从乙取前'+n+'个元素，所以甲是乙的子集。',n===5?'乙中没有多出来的元素，两集合相等。':'乙中还有'+(5-n)+'个元素不在甲中，所以甲是乙的真子集。'],demo:a=>nesting(a,n)})),
  adjust('三个元素能构成多少个子集',['查看第几种',1,8,5],['选择','组合','核查'],n=>{
    const list=range(3).filter(j=>(n-1)&(1<<j)).map(j=>j+1)
    return {steps:['一、二、三这三个元素，各有选和不选两种可能。','按选取方式编号，第'+n+'种'+(list.length?'选了'+list.join('、')+'。':'一个也不选，得到空集。'),'三次选择共八种结果，空集和全集都算。'],demo:a=>choices(a,n-1,false)}
  }),
  ['列出真子集要删掉空集吗','标记 红圈是包含三个元素的集合本身。','列举 另外七个圈都是它的子集，包括左上角的空集。','删去 去掉集合本身，留下七个真子集。',a=>choices(a,7,true)],
  ['集合也能作元素 · 一层袋子和两层袋子','里层 把数字一放进绿色小袋。','外层 把整个小袋装入大袋，外面看见的直接成员是小袋。','辨别 一属于小袋，单元素集合属于大袋。属于关系不能照搬子集的传递性。',a=>{
    const bag=a.group(-2.294,.168,.091,0,'只装一的小袋')
    bag.add(a.ring(0,0,0,.719,green),bead(a,0,0,'1',0,cream))
    a.ring(1.487,.168,0,1.712,sky,0,'外袋')
    a.move(bag,1,[1.487,.168,.121])
    a.move(bead(a,-3.821,.2,'1',2,gold,'没有单独放进外袋'),2,[-.879,.2])
    a.rod([-.474,-.39,.321],[-.474,.796,.321],.076,red,2,'不能直接推过去')
    result(a,'1 ∈ {1}    {1} ∈ {{1}}')
  }],
  ['包含关系为什么能一层层传下去','内层 绿色小圈中的点都在蓝圈内。','外层 蓝圈也完全落在大圈内。','推出 从最小圈里任取一个点，它必定在最外圈里。',a=>{
    for(const j of range(3))a.ring(-.867+j*.443,.201,.047*(2-j),.711+.6*j,[green,sky,gold][j],j===2?1:0,'第'+(j+1)+'层')
    const p=a.ball(-.867,.201,.267,.133,cream,0,'任取一个元素')
    a.animate(2,t=>p.position.set(-.867+.412*Math.cos(t*2*pi),.201+.412*Math.sin(t*2*pi),.243))
    a.ring(-.867,.201,.235,.412,cream,2,'仍在三层以内',.021)
    result(a,'A ⊆ B，B ⊆ C ⇒ A ⊆ C')
  }],
  ['悖论 · 一份只收录未列出自身的目录','规定 金色册子要收录且只收录那些未列出自身的目录。','假设 如果它收录自己，按照规定就不能收录自己。','反设 如果它不收录自己，按规定又必须收录自己，这样的目录无法存在。',a=>{
    const folder=a.book(0,.236,0,gold,0,'待检验的目录')
    folder.rotation.x=1.032
    const copy=a.book(-3.041,1.517,.192,sky,0,'自身条目')
    copy.rotation.x=.98
    a.size(copy,.632)
    a.actions.push((s,t)=>{const v=s===0?0:s===1?t:1-t;copy.position.set(-3.041+3.041*v,1.517-.92*v,.39)})
    for(const d of [-1,1])a.path([[d*2.977,.237],[d*1.514,.237],[d*1.867,.639]],d<0?green:red,d<0?1:2,.069,'推出相反结果')
    result(a,'收录 ⇒ 不收录    不收录 ⇒ 收录')
  }],
  ['点选交集 · 两项资格都要有','条件 蓝圈是通过第一项的人。','同时 金圈是通过第二项的人，点选两项都通过的编号。','复核 重叠区域里只有三号和四号。',a=>venn(a,0)],
  ['并集中的或包括二者都成立吗','第一组 先圈出蓝色范围的四个编号。','第二组 再加上金色圈里的四个编号。','去重 三号和四号不用重复计数，至少在一组的共有六人。',a=>venn(a,1)],
  ['既在甲又不在乙 · 先取补再相交','第一步 取甲中的四个编号。','排除 乙中的元素都不能入选。','保留 圈出只在甲中的一号和二号。',a=>venn(a,2)],
  ['两个集合的并集取补 · 两项都没有','范围 白框代表八个候选者。','合并 蓝圈和金圈合起来是至少参加一项的人。','补集 要求两项都没有参加，只能在两个圈外找。',a=>venn(a,3)],
  ['交集取补 · 至少有一项不满足','范围 蓝圈以外的编号没有满足甲条件。','另一项 金圈以外的编号没有满足乙条件。','并起来 只要有一项不满足就能入选，排除两项都满足的三号、四号。',a=>venn(a,4)],
  ['只有一项达标与至少一项达标的区别','甲项 先找甲达标的人。','乙项 加上乙达标的人，得到至少一项达标的范围。','剔除 再去掉重叠的两人，剩下恰好一项达标的四人。',a=>venn(a,5)],
  adjust('两区间求交 · 相接就有公共点吗',['第二段左端点',-2,3,1],['甲段','乙段','重叠'],n=>({steps:['第一个区间从负三到一，不包含一。','第二个区间从'+n+'到四，包含两个端点。',n<1?'公共部分从'+n+'到一，左闭右开。':n===1?'虽然接在一起，但第一段取不到一，交集为空。':'两个区间分开了，交集为空。'],demo:a=>clip(a,n,false)})),
  adjust('两区间求并 · 一个实心点能补上缺口吗',['第二段左端点',-2,3,2],['左段','右段','检查'],n=>({steps:['左段在一处留空。','右段从'+n+'开始，取到起点。',n<=1?'右段包含一，可以把两段合成从负三到四的闭区间。':'从一到右段起点之前存在空缺，必须写成两个区间的并。'],demo:a=>clip(a,n,true)})),
  ['用四边形分类理解交集','矩形 蓝框里的图形都有四个直角。','菱形 金框里的图形四条边都相等。','共同 两种性质都有的正方形在交集里。',a=>{
    for(const d of [-1,1])a.ring(d*1.218,.193,0,1.919,d<0?sky:gold,d<0?0:1,'分类')
    a.box(-1.91,.193,.136,1.418,.737,.248,blue,0,'矩形')
    const lozenge=a.group(1.929,.193,.118,1,'菱形')
    lozenge.add(a.box(0,0,0,1.056,1.056,.27,gold))
    lozenge.children[0].rotation.z=pi/4
    lozenge.userData.scale.y=1.43
    a.move(a.box(0,1.783,.303,.827,.827,.275,green,2,'正方形'),2,[0,.193,.303])
    result(a,'矩形集 ∩ 菱形集 = 正方形集')
  }],
]
