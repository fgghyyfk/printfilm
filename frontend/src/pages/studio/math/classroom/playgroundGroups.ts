import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {cream,sky,green,gold,red,navy,wood,range,pi} from './stage.ts'

function tally(a:Stage,n:number,total:number,unit:string){
  const x=(i:number)=>(i-5.5)*.818
  const guess=a.ring(x(n),-1.424,.464,.312,n===total?green:red,1,'估计是'+n+unit,.043)
  a.animate(1,t=>guess.scale.setScalar(.612+.388*t))
  for(const i of range(total)){
    const dot=a.ball(x(i+1),-1.424,.196,.181,gold,2,'第'+(i+1)+unit)
    a.animate(2,t=>dot.visible=t*total>i)
  }
  result(a,'数到 '+total+' '+unit)
}
function campus(kind:number):Entry{
  const [title,what,how,unit]=[
    ['校门口 · 谁在迎接同学','只数校门左边戴红领巾的同学','不把走进校门的同学和门口的老师算进去','人'],
    ['教学楼边 · 分类桶有几个','找到靠墙并排的分类桶','分开以后看清每个桶盖，一个盖子对应一个桶','个'],
    ['花圃 · 从近到远点数','沿着围栏找到向日葵','远处的花看着小，也要和近处的一样数一次','朵']
  ][kind]
  const answer=[2,4,8][kind]
  return adjust(title,['我数到几个',1,10,answer],['确定范围','一一数过','对照'],n=>({
    steps:[what+'。',how+'，你选了'+n+unit+'。',(n===answer?'选对了，':'再数一次，')+'一共有'+answer+unit+'。'],demo:a=>{
      if(kind===0){
        for(const d of [-1,1])a.box(3.988*d,.652,-.621,.498,2.953,.653,wood,0,'校门柱')
        a.box(0,2.303,-.655,8.431,.411,.681,red,0,'校门')
        for(const i of range(2)){
          const g=a.actor(-3.137+i*1.346,.376,cream,0,'迎接新同学',.817)
          g.add(a.rod([-.19,.289,.269],[.049,.127,.358],.053,red),a.rod([.19,.289,.269],[.049,.127,.358],.053,red),a.rod([0,.131,.355],[.057,-.186,.358],.047,red))
          const mark=a.ring(g.position.x,.467,.402,.685,gold,1,'只数迎接的同学',.036)
          a.animate(1,t=>mark.scale.set(.874*t,1.531*t,1))
        }
        const visitor=a.actor(.178,.014,gold,0,'背着书包来上学',.636)
        visitor.add(a.box(0,.02,-.36,.656,.806,.234,sky))
        visitor.rotation.y=pi
        a.move(visitor,0,[.858,1.014,-.881])
        a.actor(3.063,.651,sky,0,'右边的老师',1.046)
      }else if(kind===1){
        for(const i of range(4)){
          const g=a.group((i-1.5)*1.315,.712,0,0,'第'+(i+1)+'个分类桶')
          const c=[sky,red,green,navy][i]
          g.add(a.box(0,0,0,1.157,1.939,1.167,c),a.box(0,.345,.586,.809,.326,.034,navy),a.box(0,-.287,.586,.664,.465,.042,cream))
          const cover=a.box(0,1.059,0,1.275,.148,1.245,c)
          g.add(cover)
          a.animate(1,t=>{cover.rotation.x=-.493*t;cover.position.y=1.059+.363*t})
          a.move(g,1,[(i-1.5)*2.123,.533,.136],.151)
        }
      }else{
        a.box(0,-.433,-.616,8.797,.288,.392,wood,0,'花圃边沿')
        for(const i of range(8)){
          const p=(i-3.5)*1.092
          const g=a.group(-3.562+.546*i+.072*i*i,.673,-2.47+i*.369,0,'从远处数第'+(i+1)+'朵')
          g.add(a.drum(0,-.123,-.13,.045,1.921,green),a.ball(0,.742,.032,.303,wood))
          for(const k of range(9))g.add(a.ball(.347*Math.cos(k*2*pi/9),.742+.347*Math.sin(k*2*pi/9),-.062,.149,gold))
          for(const d of [-1,1]){
            const leaf=a.ball(.19*d,-.336+.154*d,0,.146,green)
            leaf.scale.x=1.593;leaf.rotation.z=.512*d;g.add(leaf)
          }
          a.animate(1,t=>g.scale.setScalar(1-(7-i)*.077*(1-t)))
          a.move(g,1,[p,.724,.093],.221)
        }
      }
      tally(a,n,answer,unit)
    }
  }))
}
function net(kind:number):Entry{
  const total=[4,3,8][kind]
  const name=['圈里的小鱼','圈外的小鱼','拉手围网的人'][kind]
  return adjust('围网游戏 · '+name,['我数到几人',1,10,total],['看边界','找对人','再点数'],n=>({
    steps:['八位同学手拉手围成渔网，其他人扮小鱼。','这次只找'+name+'，你选了'+n+'人。',(n===total?'选对了，':'注意边界，')+name+'有'+total+'人。围网的人不算小鱼。'],demo:a=>{
      const points=range(8).map(i=>[2.541*Math.cos(i*pi/4),.824+1.647*Math.sin(i*pi/4),-.122])
      const fish=[[-.974,1.382],[.752,1.403],[-.731,.245],[.988,.244],[-3.843,2.031],[3.741,1.836],[3.848,-.455]]
      for(const [i,p] of points.concat(fish).entries()){
        const group=i<8?2:i<12?0:1
        const selected=group===kind
        const g=a.actor(p[0],p[1],group===2?sky:cream,0,(i<8?'围网的同学':i<12?'网内的小鱼':'网外的小鱼'),.397)
        g.position.z=p[2]??.137
        if(i<8)a.rod(p,points[(i+1)%8],.038,green,0,'手拉手围成封闭的一圈')
        if(selected){
          const tag=a.ring(p[0],p[1],.289,.532,gold,1,name,.033)
          a.animate(1,t=>tag.scale.setScalar(t))
          a.move(g,1,[p[0],p[1],.259],.128)
        }
      }
      tally(a,n,total,'人')
    }
  }))
}
const tallest=adjust('回教室 · 最高的同学从门边数第几',['从门边数第几人',1,6,6],['找门','比身高','从右数'],n=>({
  steps:['只看图中靠后的六人队，门在右边，排头离门最近。','把鞋底对齐再比身高，从门边数到第'+n+'人。',(n===6?'选对了，':'再看头顶，')+'队尾的同学最高，从门边数是第六人。'],demo:a=>{
    a.box(3.978,.654,-.425,.796,3.041,.313,wood,0,'教室门')
    const x=(k:number)=>3.978-k*1.297
    for(const k of range(6)){
      const height=.604+.106*k
      const y=-.972+1.215*height
      const g=a.actor(x(k+1),y+.345*Math.cos(k*2),k===5?green:sky,0,'离门第'+(k+1)+'人',height)
      a.move(g,1,[x(k+1),y,.133])
      a.label(String(k+1),[x(k+1),-1.457],1,.393)
      a.box(x(k+1),y+1.226*height,0,.739,.074,.26,k===5?gold:cream,2,'头顶高度')
    }
    segment(a,-4.486,3.194,-.994,1,cream,'脚底对齐')
    a.ring(x(n),-1.457,.353,.321,n===6?green:red,1,'我选的位置',.034)
    result(a,'靠门是第 1 人，队尾是第 6 人')
  }
}))
export const playgroundGroups:Entry[]=[campus(0),campus(1),campus(2),net(0),net(1),net(2),tallest]
