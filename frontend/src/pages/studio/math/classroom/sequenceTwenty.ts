import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {red,green,sky,navy,cream,gold,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {monkey} from './fivePractice.ts'

function numberLine(clue:string,answer:number,why:string,mode='车厢'):Entry{
  const train=mode==='车厢',back=mode==='倒数'
  const order=train?range(7).map(i=>i+14):range(9).map(i=>back?20-i:11+i)
  const x=(n:number)=>(order.indexOf(n)-(order.length-1)/2)*(train?1.203:1.003)
  return adjust(mode+' · '+clue,['试选数字',Math.min(...order),Math.max(...order),answer],['读线索','定位','核对'],n=>({
    steps:[clue+'。','按'+(back?'从大到小':'从小到大')+'的顺序，把标记移到'+n+'。',(n===answer?'答对了，':'换一个位置，')+why+'，答案是'+answer+'。'],demo:a=>{
      if(train){
        for(const i of range(17))a.box((i-8)*.531,-.189,0,.156,.102,1.176,wood,0,'枕木')
        for(const z of [-.337,.337])a.rod([-4.471,-.047,z],[4.471,-.047,z],.048,cream,0,'轨道')
      }
      const blanks=back?[19,17,16,14,13]:[12,14,15,17,18]
      for(const k of order){
        const p=x(k)
        if(train){
          const g=a.group(p,.738,0,0,'第'+(k-13)+'节车厢')
          g.add(a.box(0,0,0,1.137,.822,.81,green))
          for(const d of [-1,1]){
            const wheel=a.drum(.33*d,-.502,.303,.207,.265,navy)
            wheel.rotation.x=pi/2;g.add(wheel)
          }
          a.move(g,0,[p,.656,0],.074)
        }else{
          a.rod([p-.5,.24,0],[p+.5,.24,0],.046,cream,0,'相差一')
          a.drum(p,.351,0,.042,.41,gold,0,'刻度')
        }
        const hide=train?[14,17,20].includes(k):mode!=='相邻数'&&blanks.includes(k)
        a.label(String(k),[p,train?.691:.966,.481],hide?2:0,.41,train?'#143c3c':'#fff1d1')
        if(hide)a.ring(p,train?.691:.966,.455,.356,cream,0,'待填的数',.019)
      }
      const marker=a.ball(-4.095,2.06,.172,.207,gold,1,'试选'+n)
      a.move(marker,1,[x(n),1.715,.172],.338)
      const arrow=a.solid(new a.T.ConeGeometry(.258,.462,12),n===answer?green:red,[x(answer),-.768,0],2,'正确位置')
      a.move(arrow,2,[x(answer),-.47,0])
      result(a,clue+'  '+answer)
    }
  }))
}
function between(name:string,left:number,right:number,vehicle=false):Entry{
  const count=right-left-1
  return adjust(name+' · 中间有多少',['试选中间的数量',0,right-left+1,count],['标出两头','跳过端点','数中间'],n=>({
    steps:['先标出第'+left+'和第'+right+'，这两处都不用数。','从第'+(left+1)+'开始，试着选'+n+(vehicle?'站。':'人。'),(n===count?'答对了，':'再查一遍，')+'只数到第'+(right-1)+'，中间有'+count+(vehicle?'站。':'人。')],demo:a=>{
      const gap=7.446/(right-left),x=(i:number)=>(i-(right-left)/2)*gap
      if(vehicle){
        a.box(0,.554,0,8.745,.125,.41,cream,0,'线路')
        const bus=a.size(a.cart(x(0),1.788,sky,0,'从火车站到动物园'),.634)
        a.move(bus,1,[x(right-left),1.788,.3])
      }
      for(const i of range(right-left+1)){
        const p=x(i),edge=i===0||i===right-left,c=edge?red:sky
        if(vehicle)a.ball(p,.554,.119,.214,c,0,'第'+(i+left)+'站')
        else a.actor(p,.931,c,0,'第'+(i+left)+'人',.685)
        a.label(String(i+left),[p,-.131,.391],0,.366)
        if(edge){
          const ring=a.ring(p,vehicle?.554:.946,.497,vehicle?.363:.757,red,0,'不包括端点',.034)
          a.animate(0,t=>ring.scale.setScalar(.67+.33*t))
        }else a.ball(p,-1.323,0,.162,green,2,'中间的第'+i+'个')
      }
      for(const i of range(n)){
        const p=x(Math.min(i+1,right-left))
        const b=a.box(p-.282,-.687,0,.49,.229,.38,i<count?gold:red,1,'试选第'+(i+1)+'个')
        a.move(b,1,[i===right-left?x(0):p,-.687,0])
      }
      const cursor=a.ring(x(0),-.677,.157,.257,gold,1,'试选终点',.023)
      a.move(cursor,1,[n<=count+1?x(n):x(0),-.677,.157],.201)
      segment(a,x(1)-.311,x(count)+.311,-1.634,2,green,'中间的范围')
      result(a,'第 '+(left+1)+' 到第 '+(right-1)+'，共 '+count+(vehicle?' 站':' 人'))
    }
  }))
}
const trail=[10,15,16,11,12,7,8,9]
const sums=['19−7','14−1','19−10','18−8','15+3','14+5','13+4','12+2','19−4','13+3','3+6','18−6','17−4','11+5','14+4','19−9','16−5','11−1','16+3','7−2']
const route=adjust('小猴找水果 · 每一步的得数都大一',['走到得数几',9,16,16],['从入口算','走相邻格','检查出口'],n=>({
  steps:['入口三加六得九，接下来只走上下左右相邻的格子。','每走一步得数就大一，在十五这里还要看哪一格能到出口。',n===16?'右边十三加三得十六，小猴从第二行出去，吃到香蕉。':'停在'+sums[trail[n-9]]+'，得数是'+n+'，下一格要找'+(n+1)+'。'],demo:a=>{
    const x=(i:number)=>-3.699+i%5*1.554,y=(i:number)=>2.104-Math.floor(i/5)*1.071
    for(const [i,sum] of sums.entries()){
      a.box(x(i),y(i),-.23,1.507,1.014,.272,navy,0,'算一算 '+sum)
      a.label(sum,[x(i),y(i)+.139,.027],0,.307)
      if(i%5===4)a.size(item(a,['桃','香蕉','苹果','梨'][Math.floor(i/5)],4.011,y(i),0),.649)
    }
    const m=a.size(monkey(a,x(10),y(10)-.269,1),.372)
    a.animate(1,t=>{
      const v=(n-9)*t,k=Math.floor(v),i=trail[k],j=trail[Math.min(k+1,7)]
      m.position.set(x(i)+(x(j)-x(i))*(v-k),y(i)+(y(j)-y(i))*(v-k)-.269,.429+.18*t)
    })
    for(const [j,i] of trail.slice(0,n-8).entries()){
      const dot=a.ball(x(i)-.443,y(i)-.275,.167,.127,gold,1,'得数'+(9+j))
      a.animate(1,t=>dot.visible=t*(n-9)>=j)
      a.label(String(j+9),[x(i)+.416,y(i)-.272,.183],2,.225,'#ffe18f')
    }
    const k=trail[n-9]
    a.ring(n===16?4.016:x(k),y(k),.399,.535,green,2,'本次终点',.037)
    result(a,n===16?'9 → 10 → 11 → 12 → 13 → 14 → 15 → 16  香蕉':'下一步找 '+(n+1))
  }
}))
export const sequenceTwenty:Entry[]=[
  numberLine('比十五大一',16,'从十五向右走一格','相邻数'),
  numberLine('比二十小一',19,'从二十向左退一格','相邻数'),
  numberLine('十一和十三之间',12,'从十一接着数一个','顺数'),
  numberLine('十五后面一格',14,'倒着数要减一','倒数'),
  numberLine('十八后面一格',17,'十八右边的数比它小一','倒数'),
  numberLine('十五和十七之间',16,'两个数相差二，中间只有一个数'),
  numberLine('一个十和五个一',15,'十再加五'),
  numberLine('比二十小的相邻数',19,'二十减一'),
  numberLine('十五后面第三个数',18,'从十六开始数三个'),
  numberLine('两个十合起来',20,'十再加十'),
  numberLine('七个一和一个十',17,'七个一放到个位'),
  between('队伍中第十和第十五',10,15),
  between('滑梯前第四和第八',4,8),
  between('火车站到动物园',12,18,true),
  route
]
