import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {sky,gold,green,cream,navy,wood,red,range,pi} from './stage.ts'
import {solve} from './factFamilies.ts'
import {animal,bird} from './courtyard.ts'
import {item} from './matchPictures.ts'
import {prop,flower} from './storiesFive.ts'

function brace(a:Stage,left:number,right:number,y:number,s:number,text:string){
  segment(a,left,right,y,s,cream,text)
  for(const x of [left,right])a.drum(x,y+.111,0,.033,.238,cream,s,text)
  a.label(text,[(left+right)/2,y-.214],s,.342)
}
function penguin(a:Stage,x:number,y:number){
  const g=a.group(x,y,0,0,'企鹅')
  const body=a.ball(0,0,0,.356,navy),chest=a.ball(.04,-.044,.149,.297,cream)
  body.scale.y=1.576;chest.scale.y=1.594
  g.add(body,chest,a.ball(0,.518,0,.279,navy),a.ball(.104,.572,.236,.047,cream),a.ball(.245,.49,.129,.092,gold))
  for(const d of [-1,1])g.add(a.ball(.142*d,-.511,.092,.134,gold),a.rod([.252*d,.19,0],[.522*d,-.167,0],.074,navy))
  return g
}
function entry(name:string,num:number,delta:number,clue:string,action:string,why:string):Entry{
  const add=delta>0,step=Math.abs(delta),total=add?num+delta:num,remain=num+delta
  return solve(name,num,add?'+':'−',step,clue,action,why,a=>{
    if(name==='两岸的兔子'){
      const river=a.box(0,.675,-.583,1.244,3.363,.163,sky,0,'两岸分开数')
      river.rotation.z=-.182
    }
    if(name==='荷叶上的青蛙'){
      const leaf=a.drum(-.886,.548,-.541,1.652,.174,green,0,'荷叶')
      leaf.rotation.x=pi/2;leaf.userData.scale.x=1.908
    }
    if(name==='小鹿跑出树林')for(const j of [-1,0,1])a.tree(j*1.836-1.34,-.629,0,1.143)
    if(name==='两群金鱼')for(const d of [-1,0,1])a.rod([0,-.473,0],[d*.392,1.927-.263*Math.abs(d),0],.096,green,0,'水草')
    if(name==='白天鹅游进湖里'){
      a.box(2.593,.483,-.59,3.354,2.997,.137,sky,0,'湖面')
      for(const j of range(8))a.rod([-3.891+j*.575,-.611,-.31],[-3.588+j*.575,1.555-.38*(j%2),-.385],.069,green,0,'水草')
    }
    if(name==='摘下石榴')a.tree(-1.733,-.882,0,1.271)
    for(const i of range(total)){
      const other=i>=(add?num:remain),j=other?i-(total-step):i
      const amount=other?step:total-step
      const p=(i-(total-1)/2)*.962
      const x=(other?2.522:-2.522)+(j%3-(Math.min(3,amount-3*Math.floor(j/3))-1)/2)*1.013
      const y=(amount<=3?.664:1.464-Math.floor(j/3)*1.325)
      const u=add||!other?x:(i%5-2)*1.37,v=add||!other?y:1.804-.908*Math.floor(i/5)
      const startX=add?u:other?u*.542+.449:u
      let g
      switch(name){
        case '两岸的兔子':g=a.size(animal(a,'兔子',x,y,0,i%2?cream:gold),.696);break
        case '企鹅又来了':
        case '冰山后的企鹅':g=a.size(penguin(a,add?x:p,add?y:.472),.722);break
        case '荷叶上的青蛙':g=a.size(prop(a,'青蛙',other?.99:x+.957,other?.289+j*1.17:y,0,false),.849);break
        case '小鹿跑出树林':g=a.size(item(a,'小鹿',other?.264:x,other?1.623-.792*j:y,0),.644);break
        case '白天鹅游进湖里':g=a.size(bird(a,'白鹅',other?.325:x,other?1.499-.831*j:y,0),.733);break
        case '两群金鱼':{
          g=a.group(x,y,0,0,other?'红鱼':'黑鱼')
          const c=other?red:navy
          g.add(a.ball(-.084,0,0,.307,c),a.ball(-.226,.078,.258,.056,cream))
          for(const d of [-1,1])g.add(a.rod([.095,0,0],[.42,d*.226,0],.073,c))
          break
        }
        case '摘下石榴':
          g=a.size(item(a,'苹果',other?startX:x,other?v:y,0),.755)
          g.userData.note='石榴'
          for(const d of [-1,0,1])g.add(a.rod([0,.26,0],[d*.186,.513,0],.049,red))
          break
        case '树旁的蘑菇':
          g=a.group(x,y,0,0,'蘑菇')
          g.add(a.drum(0,-.147,0,.096,.567,cream),a.solid(new a.T.SphereGeometry(.373,16,12,0,pi*2,0,pi/2),wood,[0,.089,0],0))
          for(const d of [-1,1])g.add(a.ball(.137*d,.291,.271,.062,cream))
          break
        case '两组鸡蛋':
          g=a.ball(x,y,0,.291,cream,0,'鸡蛋')
          g.userData.scale.y=1.361
          break
        default:
          g=a.size(bird(a,'小鸡',p,.58,0),.744)
      }
      if(add)a.move(g,1,[p,.729,.197],.379)
      else if(other)a.move(g,1,[(j-(step-1)/2)*.951+2.448,name==='摘下石榴'?-.191:1.347,.192],.491)
      else a.move(g,1,[name==='小鸡离开母鸡'?-3.791+i*.944:p*.877-.235,.369,.132],.244)
      if(add||!other){
        const dot=a.ball((i-(remain-1)/2)*.797,-.491,.18,.149,add&&other?gold:name==='荷叶上的青蛙'?cream:green,2,'算进答案的一只或一个')
        a.animate(2,t=>dot.visible=t*remain>i)
      }
    }
    if(name==='冰山后的企鹅'){
      const ice=a.solid(new a.T.ConeGeometry(1.793,2.356,6),sky,[-2.809,.57,-.514],0,'冰山')
      a.move(ice,1,[-2.809,.57,-1.246])
    }
    if(name==='两组鸡蛋'){
      const tray=a.box(-2.522,-.43,.272,3.491,.376,.361,wood,0,'蛋篮')
      a.move(tray,1,[-2.522,-.43,-.636])
    }
    if(name==='小鸡离开母鸡')for(const i of [-1,1]){
      const hen=a.group(-2.559+i*.81,1.659,-.137,0,'母鸡不算小鸡')
      hen.add(a.ball(0,0,0,.41,wood),a.ball(.298,.286,0,.252,wood),a.ball(.383,.347,.226,.043,navy),a.ball(.537,.261,0,.092,gold),a.ball(.312,.529,0,.093,red))
    }
    brace(a,-4.057,4.057,-.782,0,add?'?':String(total))
  })
}
function boxes(add:boolean):Entry{
  return solve(add?'小熊搬来一块':'小熊搬走两块',add?5:6,add?'+':'−',add?1:2,
    add?'先数地上的五块':'开始有六块，四块在地上，两块在小熊手里',
    add?'小熊又搬来一块':'小熊抱走两块','只看最后地上的积木',a=>{
      const g=item(a,'小熊',add?3.187:.457,.864,0)
      a.size(g,1.529)
      a.move(g,1,[add?.457:3.187,.864,0],.271)
      for(const i of range(6)){
        const held=i>=(add?5:4)
        const h=-.494+.424*i
        const block=a.box(held?(add?1.911:-.733):-2.194,held?.492+.421*(i-4):h,.242,1.341,.385,.743,held?gold:wood,0,'第'+(i+1)+'块')
        block.rotation.y=.217
        if(held)a.move(block,1,add?[-2.194,h,.242]:[1.911,block.position.y,.242],add?.822:.217)
        if(!held||add)a.ball(-3.292,h,.196,.132,green,2,'地上的一块')
      }
    })
}
function hidden():Entry{
  return solve('另一只手里有几颗',6,'−',4,'一共有六颗棋子，摊开的手里有四颗','从六颗中扣掉看得见的四颗','盖子下面的两颗就是另一份',a=>{
    for(const i of range(6)){
      const x=i<4?-3.519+i*.897:1.631+(i-4)*1.232
      const g=a.group(x,.658,0,0,'一颗棋子')
      g.add(a.solid(new a.T.ConeGeometry(.326,.891,18),i%2?red:sky,[0,0,0],0),a.ball(0,.468,0,.138,gold))
      if(i>=4)a.ring(x,.656,.309,.673,green,2,'原先藏住的棋子')
    }
    const lid=a.box(2.242,.707,.588,3.319,1.714,.218,wood,0,'未知的另一份')
    a.move(lid,1,[-2.24,1.603,-.588],.271)
    brace(a,-4,4,-.522,0,'6')
  })
}
function vases():Entry{
  return solve('两只花瓶',2,'+',5,'分别数花朵，左瓶两朵，右瓶五朵','把每朵花对应的点放到一起','两个瓶子不算在花里面',a=>{
    for(const d of [-1,1]){
      a.ball(2.284*d,-.163,0,.56,sky,0,'花瓶')
      a.drum(2.284*d,.262,0,.229,.727,sky,0,'瓶颈')
      const k=d<0?2:5
      for(const i of range(k)){
        const j=i-(k-1)/2,x=d*2.284+j*.797,y=2.022-.316*Math.abs(j)
        a.rod([d*2.284,.571,0],[x,y,0],.032,green,0,'花茎')
        a.size(flower(a,x,y,red,0),.722)
        const mark=a.ball(x,y,.387,.166,gold,1,'一朵对应一个点')
        a.move(mark,1,[(i+(d<0?0:2)-3)*.626,-.508,.634],.193)
      }
    }
    brace(a,-4,4,-.763,2,'7')
  })
}

function fill(glue:boolean):Entry{
  const total=glue?8:9,have=glue?7:5
  return adjust(glue?'胶水盒还有几个空位':'挂钩还能挂几瓶',['还缺几瓶',0,total,total-have],['看容量','补空位','检查'],n=>({
    steps:[glue?'胶水盒每排四格，两排装得下八瓶。':'一排有九个挂钩，每个只能挂一瓶。','已经放了'+have+'瓶，你再补'+n+'瓶。',(n===total-have?'答对了':'看金色的瓶子')+'，从'+have+'数到'+total+'还差'+(total-have)+'，所以要补'+(total-have)+'瓶。'],demo:a=>{
      if(!glue)a.box(0,2.156,0,8.949,.221,.334,wood,0,'挂架')
      for(const i of range(total)){
        const x=glue?(i%4-1.5)*1.567:(i-4)*.957,y=glue?1.663-Math.floor(i/4)*1.555:.485
        if(glue)a.box(x,y-.594,0,1.503,.18,1.143,wood,0,'盒底')
        else a.ball(x,2.129,.179,.117,cream,0,'挂钩')
        const g=a.group(x,y,0,i<have?0:1,glue?'一瓶胶水':'一个挂瓶')
        g.add(a.drum(0,0,0,.328,glue?.935:1.541,i<have?sky:gold),a.drum(0,glue?.528:.889,0,.212,.225,cream))
        if(!glue)for(const d of [-1,1])g.add(a.rod([d*.312,.391,0],[0,1.623,.183],.027,cream))
        if(i>=have){
          a.move(g,1,[x,y,.13],.476)
          a.animate(1,t=>g.visible=(total-have)*t>i-have)
          a.ring(x,y,.43,.412,green,2,'补进去的一个',.042)
        }
      }
      for(const i of range(n))a.ball((i-(n-1)/2)*.666,-1.317,0,.158,gold,1,'我的估计')
      if(!n)a.ring(0,-1.317,.145,.227,gold,1,'零',.044)
      result(a,have+' + '+(total-have)+' = '+total)
    }
  }))
}
function garden(k:number):Entry{
  const x=[9,5,4,7][k],y=[4,4,4,1][k]
  const title=['还剩多少花没浇','按颜色数花','花坛两旁小树','参加浇水的人'][k]
  const condition=['九朵花中已经浇了四朵','花坛里面有五朵红花和四朵黄花','花坛左右两边各有四棵小树','有七名同学和一位老师在浇花'][k]
  const action=['水滴标出浇过的四朵','把两种颜色的花排到一起','把两排小树放到一起数','老师也算一个人'][k]
  return solve(title,x,k?'+':'−',y,condition,action,k?'两部分相加':'只数还没有水滴的花',a=>{
    const total=k?x+y:x
    for(const i of range(total)){
      const j=i<x?i:i-x
      const p=(i-(total-1)/2)*.981
      const u=k===0?(i%3-1)*1.679:k===2?(i<x?-2.427:2.427)+(j-1.5)*1.104:k===3?p:(j-(i<x?2:1.5))*1.474
      const h=k===0?2.034-Math.floor(i/3)*1.029:k===1?(i<x?1.548:.054):.834
      if(!k){
        a.size(flower(a,u,h,i<4?gold:red,0),.846)
        if(i<4){
          const drop=a.ball(u+.456,h+.238,.339,.193,sky,1,'已经浇过')
          a.move(drop,1,[u,h,.364],.288)
        }else a.ring(u,h,.229,.503,green,2,'还没有浇',.038)
      }else{
        const g=k===2?a.tree(u,h-.687,0,.697):k===3?a.actor(u,h,i<x?sky:gold,0,i<x?'同学':'老师',i<x?.643:1.025):a.size(flower(a,u,h,i<x?red:gold,0),.827)
        a.move(g,1,[p,k===2?-.235:.814,0],.304)
        a.ball(p,-.691,.161,.136,i<x?sky:green,2,'数过一个')
      }
    }
  })
}
function dragonflies(more:boolean):Entry{
  return solve(more?'蜻蜓比荷花多几只':'荷花比蜻蜓少几朵',8,'−',5,'有八只蜻蜓和五朵荷花','一只蜻蜓对一朵荷花',more?'数没有配到花的蜻蜓':'空位数就是少的朵数',a=>{
    for(const i of range(8)){
      const x=(i-3.5)*1.082
      const g=a.group(x,1.694,0,0,'一只蜻蜓')
      g.add(a.drum(0,0,.057,.082,.992,navy),a.ball(0,.365,.105,.148,sky))
      for(const d of [-1,1])for(const h of [-1,1]){
        const wing=a.ball(.253*d,.114+h*.152,0,.085,cream)
        wing.scale.x=2.666;wing.rotation.z=.442*h*d;g.add(wing)
      }
      if(i<5){
        const petal=a.size(flower(a,(i-2)*1.449,-.162,0xf793bd,0),.822)
        a.move(petal,1,[x,-.162,0],.292)
        a.drum(x,.701,0,.04,.584,green,1,'刚好一对')
      }else a.ring(x,more?1.694:-.162,.254,.523,gold,2,more?'多出的蜻蜓':'还缺一朵荷花',.033)
    }
  })
}
export const pictureNine:Entry[]=[
  entry('两岸的兔子',4,2,'左岸四只兔子，右岸两只','括线下的问号求两边一共有多少只','要把两岸合起来'),
  entry('企鹅又来了',5,2,'冰面上先有五只企鹅','右边又跑来两只','问号在括线下面，要把两群合起来'),
  entry('荷叶上的青蛙',7,-2,'荷叶上原来有七只青蛙','两只跳进水中','问号只管留下的青蛙'),
  entry('冰山后的企鹅',6,-4,'括线表示总共六只企鹅','有四只向右走了','问号在冰山后，只求留下的'),
  boxes(true),boxes(false),
  entry('两群金鱼',3,3,'水草左边三条黑鱼','合上右边三条红鱼','问号指全部的鱼'),
  entry('摘下石榴',7,-3,'树上原有七个石榴','摘了三个放在地上','树上剩下的才是要找的'),
  hidden(),vases(),
  entry('小鹿跑出树林',9,-3,'树林里原有九只鹿','三只跑到了草地上','要从总数减去跑出去的'),
  entry('白天鹅游进湖里',8,-3,'水草里和湖面上一共有八只白天鹅','三只游到湖面','求水草里还有几只'),
  entry('树旁的蘑菇',2,6,'树旁左边两朵蘑菇','再加上树根边六朵','两处合起来一起数'),
  fill(true),fill(false),
  entry('两组鸡蛋',6,3,'篮子里有六个鸡蛋','篮子外面另有三个','里外都要算'),
  entry('小鸡离开母鸡',8,-4,'原有八只小鸡','四只跑到一旁','不算大鸡，只看剩下的小鸡'),
  ...range(4).map(garden),dragonflies(true),dragonflies(false)
]
