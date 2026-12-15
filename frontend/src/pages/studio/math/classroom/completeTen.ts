import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,green,cream,red,wood,navy,range,pi} from './stage.ts'
import {vertical} from './splitNine.ts'
import {cardSum} from './chooseNine.ts'
import {creature} from './reefCount.ts'

function trial(a:Stage,n:number){
  for(const i of range(n))a.ball((i-(n-1)/2)*.673,-1.436,0,.151,gold,1,'我选了'+n)
  if(!n)a.ring(0,-1.436,.071,.176,gold,1,'试填零',.038)
}
function ten(k:number):Entry{
  const answer=k===4?9:10
  const name=['头顶的鳐鱼','老师和孩子','九个点再添一个','第十颗珠','九和十比大小'][k]
  return adjust('认识十 · '+name,[k===4?'较小的数':'一共有几个',1,10,answer],['观察','数一数','对照'],n=>({
    steps:[['隔着弧形玻璃，找出所有游过的鳐鱼。','数参观的人，也要把老师算进去。','两行点子中还空着一个位置。','珠杆左端已经拨了九颗珠子。','把九块和十块排成两行，左端对齐。'][k],'你选了'+n+'，'+['把它们分成两排来数。','九个孩子，再数上一个大人。','把外面的一个点移到空位。','再把右端的一颗移到左边。','看哪一排先数完。'][k],(n===answer?'答对了':'再看最后一个位置')+'，'+(k===4?'九比十小一，十比九大一。':k===0?'上面五条，下面五条，一共十条。':'九再添一就是十。')],demo:a=>{
      if(k===0)a.solid(new a.T.TorusGeometry(4.512,.058,9,48,pi),sky,[0,-1.881,-.756],0,'水族馆拱顶')
      if(k===3)a.rod([-4.319,.704,0],[4.319,.704,0],.062,wood,0,'珠杆')
      for(const i of range(10)){
        const p=(i%5-2)*1.642,h=i<5?1.542:.021
        const u=(i-4.5)*.874
        if(k===0){
          const g=creature(a,'鳐鱼',p+.375*Math.cos(i),h+.293*Math.sin(3.7*i),i)
          a.move(g,1,[p,h,0],.28)
        }else if(k===1){
          const g=a.actor(u,.696,i===9?red:sky,0,i===9?'带队老师':'参观的孩子',i===9?1.104:.641)
          a.move(g,1,[u,.562,0],.216)
          if(i===9)a.ring(u,.599,.431,.818,gold,1,'老师也算一个人',.034)
        }else if(k===2){
          const last=i===4
          const dot=a.drum(last?4.315:p,h,.144,.436,.144,last?gold:sky,0,'一个圆点')
          dot.rotation.x=pi/2
          a.ring(p,h,0,.537,cream,0,'每格一点',.03)
          if(last)a.move(dot,1,[p,h,.144],.414)
        }else if(k===3){
          const x=-3.781+i*.733
          const ball=a.ball(i===9?3.915:x,.704,0,.352,i===9?red:gold,0,'第'+(i+1)+'颗')
          if(i===9)a.move(ball,1,[x,.704,0])
        }else{
          a.box(u,.021,0,.78,.789,.693,gold,0,'下排第'+(i+1)+'块')
          if(i<9)a.move(a.box(u+.436,1.519,0,.78,.789,.693,sky,0,'上排第'+(i+1)+'块'),1,[u,1.382,0])
          else a.ring(u,.021,.434,.568,green,2,'多出的一块')
        }
        if(k!==4){
          const mark=a.ball(u,-.878,.243,.146,i<5?sky:green,2,'第'+(i+1)+'个')
          a.animate(2,t=>mark.visible=10*t>i)
        }
      }
      trial(a,n)
      result(a,k===4?'9 < 10　10 > 9':k===0?'5 + 5 = 10':'9 + 1 = 10')
    }
  }))
}
function sticks(left:number):Entry{
  const right=10-left
  return adjust('十根小棒 · 左边留'+left+'根',['还剩几根',1,9,right],['数十根','分开','换位'],n=>({
    steps:['十根小棒每根只用一次。','左边留'+left+'根，你猜右边有'+n+'根。',(right===n?'答对了':'从头再数')+'，'+left+'和'+right+'合成十，'+(left===right?'交换以后两边仍然是五。':'交换后是'+right+'和'+left+'。')],demo:a=>{
      for(const i of range(10)){
        const l=i<left,x=(i-4.5)*.857
        const g=a.drum(x,.72,0,.097,1.863,l?sky:green,0,'第'+(i+1)+'根')
        const p=(i-(l?(left-1)/2:left+(right-1)/2))*.448
        const d=l?-1:1
        a.move(g,1,[p+d*2.39,.721,0],.214)
        a.animate(2,t=>{if(t>0)g.position.set(p+2.39*d*Math.cos(t*pi),.721,.654*d*Math.sin(t*pi))})
        a.ball(p-d*2.39,-.614,0,.133,l?sky:green,2,'交换后的位置')
      }
      trial(a,n)
      result(a,left+' + '+right+' = '+right+' + '+left+' = 10')
    }
  }))
}
function friends(first:number):Entry{
  const cards=[1,5,2,7,6,9,5,8,3,4],answer=10-first
  return adjust('找朋友 · 谁能和'+first+'配成十',['选择另一位的号码',1,9,answer],['看号牌','找同伴','拉手'],n=>({
    steps:['十位同学围成圈，先找到拿着'+first+'的同学。','你想选'+n+'号，'+(n===first&&first!==5?'同一个人不能选两次。':'两个人的数合起来是'+(first+n)+'。'),(n===answer?'答对了':'再找一找')+'，'+first+'和'+answer+'能组成十，'+(first===5?'两个五是不同的两位同学。':'把两人连起来。')],demo:a=>{
      const points=cards.map((_,i)=>[3.732*Math.sin((i-.885)*pi/5),.701+1.359*Math.cos((i-.885)*pi/5)])
      const start=cards.indexOf(first),end=cards.lastIndexOf(answer)
      points.forEach(([x,y],i)=>{
        a.actor(x,y,i===start?gold:sky,0,'第'+cards[i]+'号',.433)
        a.box(x,y-.051,.254,.552,.449,.106,cream,0,'号牌')
        a.label(String(cards[i]),[x,y-.041,.338],0,.388,'#173446')
        if(i===cards.lastIndexOf(n))a.ring(x,y,.322,.638,n===answer?green:red,1,'你选的朋友',.042)
      })
      const line=a.rod([...points[start],-.243],[...points[end],-.243],.055,gold,2,'两个号码凑成十')
      a.animate(2,t=>line.scale.y=t)
      trial(a,n)
      result(a,first+' + '+answer+' = 10')
    }
  }))
}
function missing(k:number,down:boolean):Entry{
  const known=down?[8,6,5,1]:[0,1,2,3,4,7,8,10]
  const back=down&&k!==10
  return adjust(k===10?'倒数点火 · 九前面的空格':(down?'倒数点火 · ':'尺上填数 · ')+(back?k+1:k-1)+'后面',['填几',down?1:0,10,k],['找方向','按顺序','核对'],n=>({
    steps:[down?'按从大到小的顺序，数到一再点火。':'从零开始，顺着箭头数到十。','你填了'+n+'，'+(k===10?'倒数时，九前面该填几？':'看'+(back?k+1:k-1)+'后面接着哪一个数。'),(n===k?'答对了':'重新数一遍')+'，'+(back?k+1:k-1)+(back?'减一是':'加一是')+k+'。'],demo:a=>{
      const pos=(i:number)=>((down?10-i:i)-(down?4.5:5))*.823
      for(const i of range(down?10:11)){
        const v=down?10-i:i,p=pos(v)
        a.box(p,.056,0,.759,.798,.186,k===v?gold:navy,0,'第'+(i+1)+'个位置')
        a.label(String(v),[p,.056,.147],known.includes(v)?0:2,.397,k===v?'#173848':'#fff4d8')
      }
      if(down){
        const ship=a.group(pos(k),1.424,0,0,'倒数到一后点火')
        ship.add(a.drum(0,0,0,.259,1.006,cream),a.solid(new a.T.ConeGeometry(.273,.484,16),red,[0,.716,0],0))
        for(const d of [-1,1])ship.add(a.drum(d*.284,-.241,0,.091,.745,sky))
        const flame=a.solid(new a.T.ConeGeometry(.191,.417,10),gold,[0,-.642,0],0)
        flame.rotation.z=pi;ship.add(flame)
        a.animate(2,t=>flame.visible=t>.574)
        a.move(ship,2,[pos(k),1.79,0])
      }else{
        for(const i of range(k))a.box((pos(i)+pos(i+1))/2,1.574,0,.754,.48,.493,i===k-1?gold:sky,1,'长度一格')
        const tick=a.drum(pos(k),.949,0,.049,.943,green,2,'对准末端刻度')
        a.animate(2,t=>tick.scale.y=t)
      }
      const g=a.ring(pos(n),.061,.188,.474,green,1,'你填的数',.033)
      a.move(g,2,[pos(k),.061,.188],.463)
      trial(a,n)
      result(a,(back?k+1:k-1)+(back?' − 1 = ':' + 1 = ')+k)
    }
  }))
}
export const completeTen:Entry[]=[
  ...range(5).map(ten),...range(9).map(i=>sticks(i+1)),...range(5).map(i=>friends(i+1)),
  ...range(9).map(i=>vertical(10,i)),...range(6).map(i=>cardSum(10,i)),
  ...[5,6,9].map(k=>missing(k,false)),...[10,9,7,4,3,2].map(k=>missing(k,true))
]
