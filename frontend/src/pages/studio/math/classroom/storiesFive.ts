import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {sky,green,red,gold,navy,wood,cream,range,pi} from './stage.ts'
import {animal,bird} from './courtyard.ts'
import {item} from './matchPictures.ts'

export function flower(a:Stage,x:number,y:number,c:number,s:number){
  const g=a.group(x,y,0,s,'一朵花')
  for(const i of range(5))g.add(a.ball(.311*Math.sin(2*pi*i/5),.311*Math.cos(2*pi*i/5),0,.216,c))
  g.add(a.ball(0,0,.146,.185,gold))
  return g
}
export function prop(a:Stage,name:string,x:number,y:number,s:number,other:boolean){
  if(name==='玩具车')return a.size(a.cart(x,y,other?red:sky,s,name),.633)
  if(name==='花')return flower(a,x,y,red,s)
  if(name==='兔子')return a.size(animal(a,name,x,y,s,other?0x89949f:cream),.87)
  if(name==='小鸟'||name==='小鸡')return bird(a,name,x,y,s)
  const g=a.group(x,y,0,s,name)
  switch(name){
    case '石子':{
      const rock=a.ball(0,0,0,.329,navy)
      rock.scale.x=1.25;rock.rotation.z=-.44
      g.add(rock)
      break
    }
    case '小铲':
      g.add(a.drum(0,.241,0,.054,.874,wood),a.box(0,.681,0,.339,.104,.125,wood),a.box(0,-.297,0,.526,.465,.116,sky),a.ball(0,-.467,0,.248,sky))
      break
    case '饼干':
      g.add(a.box(0,0,0,1.04,.721,.279,0xf0aa59))
      for(const d of [-1,0,1])for(const e of [-1,1])g.add(a.ball(d*.321,e*.144,.149,.049,wood))
      break
    case '小鱼':
      g.add(a.ball(-.092,0,0,.324,red),a.ball(.141,.009,0,.248,red),a.ball(-.208,.072,.283,.051,navy))
      for(const d of [-1,1])g.add(a.rod([.272,0,0],[.571,.182*d,0],.104,gold))
      break
    case '麦穗':
      g.add(a.drum(0,-.157,0,.026,.988,wood))
      for(const j of range(4))for(const d of [-1,1])g.add(a.rod([0,-.168+.177*j,0],[d*.188,.016+.177*j,0],.081,gold))
      g.rotation.z=.377
      break
    case '螃蟹':
      g.add(a.ball(0,0,0,.369,wood))
      for(const d of [-1,1]){
        g.add(a.ball(d*.159,.281,.2,.082,navy),a.ball(d*.416,.375,0,.131,red))
        for(const j of range(3))g.add(a.rod([0,0,0],[.56*d,.134-.175*j,0],.043,wood))
      }
      break
    case '黄瓜':
      g.add(a.drum(0,0,0,.171,.892,green),a.ball(0,-.435,0,.17,green),a.ball(0,.446,0,.17,green),a.drum(0,.624,0,.049,.17,wood))
      g.rotation.z=-.394
      break
    case '彩盘':
      g.add(a.drum(0,0,0,.596,.187,other?red:sky))
      for(const i of range(7))g.add(a.ball(.339*Math.sin(2*pi*i/7),.127,.339*Math.cos(2*pi*i/7),.089,[gold,green,cream][i%3]))
      g.rotation.x=1.038
      break
    case '狐狸':
      g.add(a.ball(0,-.143,0,.411,0xf68b40),a.ball(.065,.212,0,.353,0xf68b40),a.ball(.119,.113,.312,.156,cream),a.ball(.177,.147,.438,.065,navy))
      for(const d of [-1,1])g.add(a.solid(new a.T.ConeGeometry(.164,.343,4),0xf68b40,[d*.212+.064,.566,0],0),a.ball(.146*d+.091,.244,.322,.039,navy))
      g.add(a.ball(-.416,-.16,-.162,.246,red),a.ball(-.503,.023,-.126,.149,cream))
      break
    case '青蛙':
      g.add(a.ball(0,0,0,.381,green),a.ball(0,-.084,.218,.24,cream))
      for(const d of [-1,1])g.add(a.ball(d*.203,.293,.082,.156,green),a.ball(d*.217,.334,.219,.066,navy),a.ball(d*.336,-.244,.122,.151,green))
      break
  }
  return g
}
function objects(name:string,title:string,x:number,y:number,info:string,action:string):Entry{
  const add=y>0,part=Math.abs(y),answer=x+y
  return [title+' · '+name,'先看 '+info+'。','看变化 '+action+'。','列算式 '+x+(add?'加':'减')+part+'得'+answer+'。',a=>{
    const total=add?answer:x
    const left=(i:number)=>(i-(total-1)/2)*1.684
    for(const i of range(total)){
      const other=i>=(add?x:answer)
      const u=left(i),v=add&&other?1.737:.679
      const g=prop(a,name,u,v,add&&other?1:0,name==='兔子'&&x===1?!other:other)
      if(other){
        if(add)a.move(g,1,[u,.679,0],.127)
        else a.move(g,1,[u,1.871,0],.11)
      }
      if(i<answer){
        const bead=a.ball(u,.017,.151,.173,add&&other?gold:sky,2,'保留的一个')
        a.move(bead,2,[u,-1.079,.151])
      }else{
        for(const d of [-1,1])a.rod([u-.247,-1.073-.248*d,0],[u+.247,-1.073+.248*d,0],.047,red,2,'已去掉')
      }
    }
    if(name==='小鸟')a.rod([left(0)-.764,0,-.099],[left(total-1)+.706,.073,-.099],.093,wood,0,'树枝')
    if(name==='小鱼'||name==='石子'){
      a.box(0,.538,-.637,8.77,1.357,.107,sky,0,'水面下')
      for(const d of [-1,1])a.box(4.363*d,.633,0,.099,1.893,.749,cream,0,'容器边缘')
    }
    if(name==='螃蟹'){
      a.box(-2.523,.843,-.581,3.39,2.407,.114,0xdcb97d,0,'岸上')
      a.box(1.693,.843,-.581,5.032,2.407,.114,sky,0,'水里')
    }
    segment(a,left(0)-.587,left(answer-1)+.587,-1.544,2,cream,'只数这一段')
    result(a,x+(add?' + ':' − ')+part+' = '+answer)
  }]
}
function same(peach:boolean):Entry{
  const name=peach?'桃':'香蕉'
  return adjust(peach?'两篮桃子 · 哪边新摘得多':'两边吃香蕉 · 剩下的还相等吗',['左边'+(peach?'摘几个':'吃几根'),1,3,2],['看原来','各有变化','比结果'],n=>{
    const l=peach?3+n:4-n,r=peach?5:2
    return {steps:[peach?'原有左边三个桃，右边四个桃。':'左边原来有四根香蕉，右边有三根。',peach?'左边又摘'+n+'个，右边又摘一个。':'左边吃了'+n+'根，右边吃了一根。','左边算得'+l+'，右边算得'+r+'，两边'+(l===r?'相等。':'不相等。')],demo:a=>{
      for(const side of [0,1]){
        const original=peach?3+side:4-side,end=side?r:l
        const x=side?2.354:-2.354
        for(const i of range(Math.max(original,end))){
          const u=x+(i%3-1)*1.323,v=1.407-Math.floor(i/3)*1.341
          const p=item(a,name,u,v,i>=original?1:0)
          if(i>=original)a.move(p,1,[u,v,.119],.543)
          if(i>=end)a.animate(1,t=>p.scale.setScalar(1-t))
          if(i<end)a.ball(x+(i-(end-1)/2)*.592,-1.132,.11,.153,side?gold:sky,2,'最后留下的一个')
        }
      }
      result(a,(peach?'3 + ':'4 − ')+n+(l===r?' = ':l<r?' < ':' > ')+(peach?'4 + 1':'3 − 1'))
    }}
  })
}
function pad(a:Stage,x:number,y:number,s:number){
  const leaf=a.drum(x,y,-.266,1.896,.141,0x419e59,s,'荷叶')
  leaf.rotation.x=pi/2
  a.animate(s,t=>leaf.scale.set(t,1,t*.689))
}
export const storiesFive:Entry[]=[
  objects('玩具车','小猫推来一对',2,2,'原来有两辆蓝车','小猫又推来两辆红车，把它们停在一起'),
  objects('石子','乌鸦往瓶子里添',4,1,'瓶子里已经有四颗石子','又落进一颗，原来的都还在'),
  objects('花','左边一朵右边三朵',1,3,'先看左边的一朵','接上右边的三朵'),
  objects('花','左边三朵右边一朵',3,1,'这次先摆三朵','再添一朵，换顺序总数不变'),
  objects('小铲','拿走一把',5,-1,'原有五把小铲','取走右边一把，用五去掉一'),
  objects('饼干','小老鼠搬走两块',4,-2,'桌上原有四块','把小老鼠搬走的两块移开'),
  objects('花','划掉一朵',4,-1,'有四朵花','把划掉的那一朵和余下的分开'),
  objects('小鱼','倒入鱼缸',4,1,'缸里有四条鱼','又倒进一条，把新来的鱼也算进去'),
  objects('麦穗','圈出去掉的部分',5,-4,'看清一共有五穗','把后面四穗移开，看剩几穗'),
  objects('兔子','左边三只右边一只',3,1,'先数左边三只','右边还有一只，合并两边'),
  objects('兔子','左边一只右边三只',1,3,'先看左边一只','把右边三只合进去，总数与换序前一样'),
  objects('小鸟','飞来落在枝上',2,2,'树枝上先有两只','再飞来两只，求合起来有几只'),
  objects('小鸟','从树枝上飞走',5,-2,'原来有五只','其中两只飞走，数还停在树枝上的'),
  objects('螃蟹','岸上和水里',2,3,'岸上有两只','水里有三只，求总数就把两处的都算上'),
  objects('黄瓜','摘下放进篮里',5,-2,'藤上原有五根','摘走两根，求藤上剩下的'),
  objects('小鸡','用一加二讲故事',1,2,'先来了一只小鸡','又有两只小鸡跑来'),
  objects('彩盘','同一个算式换个故事',1,2,'桌子上原有一个蓝盘','再摆两个红盘，仍用一加二'),
  objects('花','自编故事一加四',1,4,'早晨先开一朵花','稍后又开了四朵'),
  objects('小铲','自编故事四减二',4,-2,'工具架原有四把小铲','别人拿走两把，问还剩多少'),
  objects('饼干','自编故事五减三',5,-3,'原来有五块饼干','分出去三块'),
  same(true),same(false),
  ['竹笋吃完了 · 空盘怎么记','开始 盘里有两根竹笋。','先吃一根 盘里还剩一根。','再吃一根 一减一得0，盘里已经空了。',a=>{
    animal(a,'熊猫',-2.457,.627,0)
    const plate=a.drum(1.17,-.598,0,1.943,.187,cream,0,'盘子')
    plate.rotation.x=.277
    for(const i of [0,1]){
      const g=a.group(.552+i*1.146,.098,0,0,'竹笋')
      g.add(a.solid(new a.T.ConeGeometry(.464,1.143,12),green,[0,0,0],0))
      a.move(g,i+1,[-2.465,.674,.452],.917)
      a.animate(i+1,t=>g.scale.setScalar(1-t*t))
      a.label(String(1-i),[1.127+i*1.322,-1.459],i+1,.427)
    }
    result(a,'2 → 1 → 0')
  }],
  ['鸟巢里只剩零只 · 全部飞走','观察 巢里三只小鸟。','飞走 三只全飞了，不能再把飞走的算进鸟巢。','看巢 三减三得0。',a=>{
    const nest=a.drum(0,-.466,0,2.416,.54,wood,0,'鸟巢')
    nest.rotation.x=.146
    for(const i of range(3)){
      const g=bird(a,'小鸟',(i-1)*1.531,.516,0)
      a.move(g,1,[(i-1)*3.524,1.893,.356],.314)
    }
    a.ring(0,.07,.824,1.039,gold,2,'空了')
    result(a,'3 − 3 = 0')
  }],
  ['两片荷叶 · 另一片一只也没有','数左边 左边有四只青蛙。','看右边 右边没有青蛙，用零表示。','合并 四加零得4。',a=>{
    for(const i of [0,1])pad(a,(i-.5)*4.431,.732,i)
    for(const i of range(4)){
      const g=a.size(prop(a,'青蛙',-2.216+(i%2-.5)*1.362,1.24-Math.floor(i/2)*1.037,0,false),.842)
      a.move(g,2,[(i-1.5)*1.461,-1.19,.663],.401)
    }
    result(a,'4 + 0 = 4')
  }],
  ['五减零 · 没拿走会怎样','起始 摆好五块饼干。','看空盘 拿走零块，右边盘子是空的。','检查 五减零得5，原来的饼干一个也没少。',a=>{
    for(const i of range(5)){
      const x=-3.591+i%3*1.444,y=1.324-Math.floor(i/3)*1.626
      prop(a,'饼干',x,y,0,false)
      a.ring(x,y,.361,.723,gold,2,'还在',.029)
    }
    const plate=a.drum(2.177,.499,0,1.432,.163,cream,1,'没有拿走')
    a.animate(1,t=>plate.rotation.x=t*pi/2)
    result(a,'5 − 0 = 5')
  }],
  objects('狐狸','树旁两组',2,2,'草地有两只狐狸','树旁还有两只，合在一起数'),
  objects('青蛙','跳离荷叶',5,-4,'荷叶上原有五只青蛙','四只向外跳，只数留下的'),
]
