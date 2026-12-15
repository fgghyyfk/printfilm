import type {Entry} from './books.ts'
import {type Stage} from './mathLab.ts'
import {gold,sky,cream,navy,green,red,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {bird} from './courtyard.ts'
import {flower} from './storiesFive.ts'
import {solve} from './factFamilies.ts'

function frame(k:number,mode:number):Entry{
  const add=mode<2,first=mode%2===0,x=add?first?k:10-k:10,y=first?add?10-k:k:add?k:10-k
  return solve('十格图',x,add?'+':'−',y,'十格中蓝点有'+k+'个，白点有'+(10-k)+'个',
    add?'先数'+(first?'蓝':'白')+'点，再数'+(first?'白':'蓝')+'点':'拿走'+y+'个'+(first?'蓝':'白')+'点',add?'正好填满两排':'只数还在格子里的点',a=>{
      for(const i of range(10)){
        const u=(i%5-2)*1.366,h=i<5?1.544:.132,blue=i<k,chosen=blue===first
        a.box(u,h,-.286,1.316,1.312,.186,navy,0,'第'+(i+1)+'格')
        const dot=a.drum(u,h,.051,.432,.193,blue?sky:cream,0,blue?'蓝点':'白点')
        dot.rotation.x=pi/2
        if(add){
          const mark=a.ring(u,h,.21,.531,chosen?gold:green,chosen?1:2,chosen?'先数':'接着数',.041)
          a.animate(chosen?1:2,t=>mark.scale.setScalar(t))
        }else if(chosen){
          a.animate(1,t=>{dot.scale.setScalar(1-t);dot.position.z=.051+t})
        }else a.ring(u,h,.21,.528,green,2,'还在格子里',.042)
      }
    })
}
function rows(i:number):Entry{
  const add=i<3,first=add?[8,6,7]:[10,10,10],second=add?[2,4,3]:[0,8,9]
  const x=first[i%3],y=second[i%3]
  return solve('同排对数',x,add?'+':'−',y,add?'每一行有两种颜色的珠子':'每一行都有十颗珠子',
    '看第'+(i%3+1)+'行，'+(add?'把两种珠子合并':'移开右边的'+y+'颗'),add?'每行合起来都是十':'分清移开的和留下的',a=>{
      for(const j of range(3)){
        const h=1.991-j*1.091
        const amount=add?first[j]:10-second[j]
        for(const k of range(10)){
          const u=(k-4.5)*.737
          const b=a.ball(add?u+(k<amount?-.394:.394):u,h,0,.273,k<amount?sky:gold,0,'第'+(j+1)+'行')
          if(add)a.move(b,1,[u,h,.032])
          else if(k>=amount)a.animate(1,t=>b.scale.setScalar(1-t))
          if(j===i%3&&(add||k<amount))a.ring(u,h,.101,.342,green,2,'得数中的一颗',.026)
        }
        if(j===i%3)a.ball(-4.277,h,0,.163,red,0,'算这一行')
      }
    })
}
function fan(y:number):Entry{
  return solve('十减几连线',10,'−',y,'从上面的十出发，沿一条线往下看','这一条线指向'+y+'，从十颗里移去'+y+'颗','用空位和留下的珠子复查',a=>{
    a.label('10 −',[0,2.298],0,.462)
    for(const [i,n] of [5,3,8,1,7,2,4,6,9].entries()){
      const u=(i-4)*1.001
      a.rod([0,1.973,-.219],[u,.916,-.219],n===y?.046:.019,n===y?gold:cream,0,'十减'+n)
      a.label(String(n),[u,.554],0,.455)
      a.ring(u,.554,0,.318,n===y?gold:cream,0,'减去的数',.029)
      if(n===y)a.label(String(10-y),[u,.014],2,.389)
    }
    for(const i of range(10)){
      const u=(i-4.5)*.828
      const b=a.ball(u,-.605,0,.239,sky,0,'原来的十颗')
      if(i>=10-y)a.animate(1,t=>b.scale.setScalar(1-Math.max(0,Math.min(1,y*t-9+i))))
      a.ring(u,-.605,.068,.307,i<10-y?green:cream,2,'核对得数',.03)
    }
  })
}
function basket(a:Stage,pear:boolean){
  const tray=a.group(-1.979,.252,-.312,0,'果篮')
  tray.add(a.box(0,.036,0,4.762,1.921,.265,wood),a.box(0,1.076,0,4.981,.206,.426,gold))
  for(const i of range(10)){
    const left=i<(pear?6:7)
    const j=left?i:i-(pear?6:7)
    const x=left?-3.617+j%4*1.093:1.575+j%2*1.172,h=1.138-Math.floor(j/(left?4:2))*.983
    if(pear){
      const g=a.size(item(a,'梨',x,h,0),.883)
      a.move(g,1,[(i-4.5)*.915,.771,.31],.37)
    }else{
      const g=a.group(left?x:.624+j*.818,left?h:-.396,0,0,'一根萝卜')
      const body=a.ball(0,0,0,.203,red)
      body.scale.y=1.754;g.add(body)
      for(const d of [-1,1])g.add(a.rod([0,.301,0],[d*.164,.511,0],.072,green))
      g.rotation.z=-.746
      if(!left)a.move(g,1,[2.069+.752*(i-7),.209,.446],.438)
      else a.move(g,1,[x,h,.24])
    }
    if(pear||left)a.ball((i-(pear?4.5:3))*.755,-.643,.334,.132,green,2,'一颗点对应一个')
  }
  if(pear)a.move(tray,1,[-1.979,.244,-1.277])
  else a.size(item(a,'兔子',2.837,1.037,0),1.263)
}
function playground(k:number):Entry{
  const name=['小鸟','同学','花朵'][k]
  return solve('七加三的故事 · '+name,7,'+',3,['七只小鸟在飞','七名同学在跳皮筋这边','有七朵红花'][k],
    ['树上还停了三只','右边还有三名同学','旁边还有三朵黄花'][k],'两组一起数',a=>{
      if(!k)a.tree(2.613,-.784,0,1.091)
      if(k===1)for(const j of [-1,1])a.rod([-3.895,.627,0],[.314,.617+j*.417,0],.034,cream,0,'皮筋')
      for(const i of range(10)){
        const first=i<7,x=first?-3.731+i%4*1.184:1.689+(i-7)*1.07
        const h=first?1.658-1.451*Math.floor(i/4):.894
        const g=!k?a.size(bird(a,'小鸟',x,h,0),.76):k===1?a.actor(x,h,first?sky:gold,0,'同学',.583):a.size(flower(a,x,h,first?red:gold,0),.796)
        const u=(i-4.5)*.932
        a.move(g,1,[u,.829,.321],.415)
        a.ball(u,-.576,0,.174,first?sky:gold,2,'数到'+(i+1))
      }
    })
}
export const tenModels:Entry[]=[
  ...[1,2,3,4].flatMap(k=>range(4).map(i=>frame(k,i))),frame(5,0),frame(5,2),
  ...range(6).map(rows),...[5,3,8,1,7,2,4,6,9].map(fan),
  solve('篮里篮外的梨',6,'+',4,'篮子里有六个梨','篮子外面还有四个','求一共要合起来',a=>basket(a,true)),
  solve('兔子拿萝卜',10,'−',3,'一共有十根萝卜','按小兔带走三根来算','篮里剩下的用减法求',a=>basket(a,false)),
  ...range(3).map(playground),
  solve('十减四的故事 · 还剩几朵花',10,'−',4,'桌上摆了十朵花','拿走四朵送给朋友','数数桌上还剩的花',a=>{
    a.box(0,.052,0,8.879,.192,1.171,wood,0,'桌面')
    for(const i of range(10)){
      const x=(i-4.5)*.847
      const g=a.size(flower(a,x,.623,red,0),.742)
      if(i>=6)a.move(g,1,[(i-7.5)*1.385,1.984,0],.251)
      else a.ring(x,.623,.242,.399,green,2,'没拿走的',.027)
    }
  })
]
