import type { Entry } from './books.ts'
import { type LessonScene,sky,red,green,gold,blue,cream,wood,navy,range,pi } from './stage.ts'
import { cake,fish,flower } from './englishThree.ts'
import { bird,clock } from './recognitionPinyin.ts'
import { word } from './pepPeople.ts'

function birthday(n:number):LessonScene{
  return a=>{
    a.actor(-3.09,-.14,sky,0,'child',1.21)
    cake(a,1,n)
    a.move(a.label(String(n),[3.08,1.67],2,1.52,'#ffe193'),2,[3.08,.29])
  }
}
const numbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten']
function count(n:number,item:string,plural:string,intro:string,task:string):Entry{
  const number=numbers[n]
  const phrase=number+' '+plural
  return word(number,String(n),intro,phrase,task,'I see '+phrase+'.',
    n===1?'一件东西，后面的名词保持单数。看着实物说一遍。':
    n<=5?'蓝线把它们圈成一组。指着这组实物，先说数量，再说名称。':
    n===10?'上面五个，下面五个，合起来是十。试着一口气说出总数。':
    '先看上排五个，下排再数'+(n-5)+'个，合起来就是'+n+'个。说一遍总数。',a=>{
      for(const i of range(n)){
        const col=i%5,row=Math.floor(i/5),width=Math.min(5,n)
        const x=1.59*(col-(width-1)/2),y=n<=5?.14:1.11-row*1.92
        const obj=item==='apple'?a.fruit(x,2.59):item==='duck'?a.size(bird(a,x,2.59,gold,true),.54):
          item==='flower'?a.size(flower(a,x,2.59,0,red),.62):item==='book'?a.size(a.book(x,2.59,0,blue,0,'book'),.83):
          item==='fish'?a.size(fish(a,x,2.59,0),.62):item==='car'?a.size(a.cart(x,2.59,red,0,'car'),.57):
          item==='tree'?a.tree(x,2.59,0,.51):item==='ball'?a.ball(x,2.59,0,.42,green,0,'ball'):
          item==='bird'?a.size(bird(a,x,2.59,sky),.54):a.actor(x,2.59,sky,0,'child',.51)
        const end=y+(item==='tree'?-.61:item==='flower'?.36:0)
        a.animate(0,t=>{
          const u=Math.max(0,Math.min(1,(t*n-i)*1.06))
          obj.visible=u>0;obj.position.y=end+(1-u)**2*(2.59-end)
        })
        const badge=a.label(String(i+1),[x,y+.79,.86],1,.42,'#ffe193')
        a.animate(1,t=>badge.visible=t*n>=i)
      }
      for(const i of range(Math.ceil(n/5))){
        const left=-.795*(Math.min(n,5)-1)-.67,right=left+1.34+1.59*(Math.min(n-i*5,5)-1)
        const y=n<=5?-.73:.33-i*1.92
        a.path([[left,y+.23],[left,y],[right,y],[right,y+.23]],sky,2,.042,i?'剩下的一组':'第一组')
      }
    })
}
function pieces(eat:boolean):LessonScene{
  return a=>{
    const x=eat?-1.36:0,y=.02
    a.drum(x,-.91,0,2.02,.16,cream,0,'plate')
    for(const i of range(4)){
      const angle=pi*i/2,dx=Math.sin(angle+pi/4),dz=Math.cos(angle+pi/4)
      const slice=a.group(x,y,0,0,'slice '+(i+1))
      for(const [j,c] of [wood,cream].entries())slice.add(a.solid(new a.T.CylinderGeometry(1.34,1.34,j?.18:.69,24,1,false,angle,pi/2),c,[0,j?.41:0,0],0))
      slice.add(a.ball(.92*dx,.56,.92*dz,.13,red))
      slice.rotation.x=.48
      a.animate(1,t=>slice.position.set(x+dx*.54*t,y-dz*.31*t,dz*.54*t))
      if(eat&&i===0)a.animate(2,t=>{
        slice.position.x+=2.56*t;slice.position.y+=1.01*t
        slice.scale.setScalar(1-t*t)
      })
      if(!eat)a.label(String(i+1),[x+dx*2.53,y-dz*2.03,.94],2,.54)
    }
    if(eat){
      const child=a.actor(2.48,-.11,sky,1,'child',1.23)
      child.rotation.y=-.81
      child.add(a.ball(0,.46,.33,.097,navy))
    }
  }
}
export const numberWords:Entry[]=[
  word('old','岁','问年纪时，这个词和表示多少的词搭配。','How old are you?','生日蛋糕上有几根蜡烛？用这个线索试着回答。','I am four years old.','年龄数字在前，表示岁的词放最后。',birthday(4)),
  count(5,'apple','apples','读开头时上牙轻碰下唇，末尾要振动声带。','苹果排成一行，每数一个就指一指。'),
  word('year','年','表示时间的一年，也能用来讲年龄。','three years','三根蜡烛代表三年，多于一年要用复数。','I am three years old.','我三岁了。听一听表示年的词夹在哪两个词之间。',birthday(3)),
  count(1,'bird','bird','一只蓝色小鸟飞进来。这个词的开头先拢圆嘴唇。','只有一只鸟，听数量后面紧跟着什么。'),
  count(2,'duck','ducks','两只小鸭排在一起，读这个数时嘴唇收圆。','跟着上面的数字，从左往右各数一次。'),
  count(3,'car','cars','三辆红色小汽车。读开头时让舌尖轻触上下齿之间。','听听车的名字，复数结尾有轻轻的振动声。'),
  count(4,'flower','flowers','四朵花开了。开头让气流从上牙和下唇之间出来。','一边数花，一边用手指比出数量。'),
  count(10,'child','children','小朋友排成两排。这个数写下来有两个数字。','数一数有多少个孩子。听清孩子的复数说法。'),
  count(6,'fish','fish','看鱼排好队，注意这个数末尾两个辅音连起来。','同一种鱼数到六，这里的鱼仍用原来的形式。'),
  count(7,'book','books','书一本本出现，重音在第一拍。','读出七本书，书的末尾要有轻轻的气流声。'),
  count(8,'ball','balls','小球落下来。读这个数的末尾，舌尖抵住上齿龈。','按先上后下的顺序数球，别漏掉第二排。'),
  count(9,'tree','trees','小树排成两行。数词的开头和末尾都是鼻音。','看看第二排比第一排少几棵，再说出总数。'),
  word("o'clock",'整点','看长针转到十二。这是说整点时用的词。',"three o'clock",'短针指向三。先读数字，再说整点。',"It is three o'clock.",'把时间放进句子里。注意整点前的撇号。',a=>{
    clock(a,3)
    a.move(a.label('3',[-2.06,1.43],1,1.27),1,[-2.06,0])
    a.ring(2.14,1.17,.48,.23,gold,2,'整点')
  }),
  word('cut','切块','观察完整的蛋糕。这个动作可以让它分成几块。','Cut the cake.','蛋糕沿两条相交的线分开。动作放在指令开头。','Cut it into four pieces.','对照数字数一遍。表示分成几块，把数量说清楚。',pieces(false)),
  word('eat','吃','看看盘子里的蛋糕。读这个词时，先把元音拉长。','a piece of cake','先分出一块。说一块蛋糕时，用块来计数。','I eat a piece of cake.','一块蛋糕被吃掉了。看盘子里还剩几块。',pieces(true)),
  word('cake','蛋糕','看看圆圆的蛋糕，听一听词的开头和结尾。','a birthday cake','蜡烛亮起来了。把生日放在蛋糕前面。','There are six candles on the cake.','数一数上面的蜡烛。用一句话说出数量和位置。',a=>{
    cake(a,1,6,0)
    for(const i of range(6))a.label(String(i+1),[(i-2.5)*.35,1.47],2,.39)
  }),
]
