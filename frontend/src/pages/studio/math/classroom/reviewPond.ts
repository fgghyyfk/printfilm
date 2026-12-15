import type {Entry} from './books.ts'
import {adjust,result,type Stage} from './mathLab.ts'
import {blue,cream,gold,green,pi,range,red,sky,wood} from './stage.ts'
import {choices} from './reviewDigits.ts'
import {bird} from './courtyard.ts'

function water(a:Stage){
  const pond=a.ball(0,.811,-.591,1,blue,0,'池塘')
  pond.userData.scale.set(4.634,1.762,.243)
}
function leaves(behind:boolean):Entry{
  const answer=behind?2:4
  return adjust(behind?'荷叶遮住了几只鸭':'荷叶外有几只鸭',['填几只',0,6,answer],['看图','找已知','减一减'],n=>({
    steps:['池塘里一共有六只鸭，只问'+(behind?'躲在荷叶里的':'荷叶外面看得清的')+'有几只。',
      (behind?'荷叶外有四只，从六只里去掉四只。':'荷叶里有两只，从六只里去掉两只。')+'你填了'+n+'只。',
      (answer===n?'答对了':'再对一遍')+'，六减'+(6-answer)+'等于'+answer+'。'],
    demo:a=>{
      water(a)
      for(const i of range(6)){
        const hidden=i<2,keep=hidden===behind
        const x=hidden?-3.225+1.318*i:.358+(i%2)*1.767,h=hidden?.754:i<4?1.579:.324
        const duck=a.size(bird(a,'小鸭',x,h,0),.846)
        duck.userData.note=hidden?'荷叶里的鸭':'荷叶外的鸭'
        const index=hidden?i:i-2
        a.move(duck,1,[(keep?-2.238:2.238)+(index%2-.5)*1.428,hidden?.953:h,.115])
        if(keep)a.ring(-2.238+(index%2-.5)*1.428,hidden?.953:h,.43,.599,gold,2,'留下这只',.035)
        if(!hidden)continue
        const leaf=a.group(x,.524,.532,0,'移开荷叶看一看')
        const disk=a.drum(0,0,0,.768,.106,green)
        disk.rotation.x=.593
        leaf.add(disk,a.drum(0,-.423,0,.052,.862,0x278b68))
        a.animate(1,t=>leaf.scale.setScalar(1-t))
      }
      a.rod([0,-.493,.141],[0,2.173,.141],.029,cream,1,'分成两部分')
      a.label('要找的部分',[-2.231,-.629,0],2,.362)
      choices(a,n,answer,0,6)
      result(a,'6 − '+(6-answer)+' = '+answer)
    }
  }))
}

const shapes=['长方体','正方体','圆柱','球']
function surfaces(k:number):Entry{
  const clue=['桌面能稳稳放书，薄薄的一块，长宽不同','六个面一样大，都是正方形','两端是圆面，竖着稳，横过来能滚','表面没有平的地方，推向哪边都能滚'][k]
  return adjust('按特征选立体 · '+['桌面','方积木','桌腿','滚动的球'][k],['选第几件',1,4,k+1],['听特征','比一比','看演示'],n=>({
    steps:[clue+'，找一找是哪一件。','你选了第'+n+'件，是'+shapes[n-1]+'。',(n===k+1?'答对了':'再转一转')+'，第'+(k+1)+'件是'+shapes[k]+'，'+clue+'。'],
    demo:a=>{
      const x=(j:number)=>(j-1.5)*2.219
      const objects=[
        a.box(x(0),1.843,0,1.616,.411,.977,sky,0,shapes[0]),
        a.box(x(1),1.843,0,.938,.938,.938,gold,0,shapes[1]),
        a.drum(x(2),1.843,0,.441,1.254,green,0,shapes[2]),
        a.ball(x(3),1.843,0,.56,red,0,shapes[3])
      ]
      for(const [i,g] of objects.entries()){
        g.userData.controlFraction=i/3
        g.rotation.set(.232,-.426,0)
        a.label(String(i+1),[x(i),.976],0,.363).userData.controlFraction=i/3
      }
      const ring=a.ring(x(n-1),1.843,.521,.942,n===k+1?green:red,1,'猜测的形状',.036)
      a.move(ring,2,[x(k),1.843,.521],.173)
      a.box(0,-.881,0,6.626,.102,1.82,wood,2,'接触面')
      if(k===0){
        const table=a.box(0,-.584,0,3.281,.492,1.507,sky,2,'桌面')
        table.rotation.y=-.148
        a.move(a.book(0,.31,0,cream,2,'平放的书'),2,[0,-.214,0])
      }else if(k===1){
        const cube=a.box(0,-.143,0,1.374,1.374,1.374,gold,2,'各个面都一样大')
        a.animate(2,t=>cube.rotation.y=-pi*t*.789)
      }else if(k===2){
        const rod=a.drum(0,-.389,0,.441,1.254,green,2,'沿桌面滚动')
        const mark=a.ball(0,.635,.322,.071,cream,2,'看小点怎样随圆柱滚动')
        a.animate(2,t=>{
          const angle=-t*3.864/.441
          rod.rotation.x=pi/2
          rod.position.x=-1.932+t*3.864
          mark.position.set(rod.position.x-.322*Math.sin(angle),-.389+.322*Math.cos(angle),.654)
        })
      }else{
        const ball=a.group(-1.957,-.27,0,2,'滚动时可以改变方向')
        ball.add(a.ball(0,0,0,.56,red),a.ring(0,0,0,.561,cream,0,'',.033))
        a.animate(2,t=>{
          ball.position.set(-1.957+3.914*t,-.27,.596*Math.sin(2*pi*t))
          ball.rotation.set(ball.position.z/.56,-.37,-t*3.914/.56)
        })
      }
      choices(a,n,k+1,1,4,-1.553)
      result(a,'第 '+(k+1)+' 件　'+shapes[k])
    }
  }))
}

function swans(k:number):Entry{
  const answer=[11,8,5,0][k]
  const name=['原先有几只天鹅','怎样用减法检查','两群白天鹅相差几只','天鹅比小鸭多几只'][k]
  const question=['游走三只天鹅，还剩八只，游走的原来在不在池塘里？','要检查原来有十一只，就看看游走三只后还剩几只。','右边两群白天鹅共八只，左边游走三只，两边差几只？','天鹅和小鸭都算上游动中的，哪一种更多？'][k]
  const clue=['把游走的三只送回八只旁边','把三只移到左边，只数右边留下的','先把右边五只和三只合并，再和左边的三只比较，排齐第一只','天鹅五只、三只、三只，小鸭六只和五只'][k]
  const why=['八加三等于十一，游走的也要算','十一减三等于八，和题里说的相同','八减三等于五，右边比左边多五只','两边都是十一只，正好配完，相差零只'][k]
  return adjust('天鹅池 · '+name,['填几只',0,14,answer],['想问题','排一排','验算'],n=>({
    steps:[question,clue+'，你填了'+n+'。',(n===answer?'答对了':'再检查一次')+'，'+why+'。'],
    demo:a=>{
      water(a)
      const x=(j:number)=>(j-5)*.756
      for(const i of range(11)){
        const leaving=i>=8
        const p=leaving?-3.937+(i-8)*.906:(i%5)*.919-.359,h=leaving?.741:i<5?1.55:.311
        const swan=a.size(bird(a,'白鹅',k===1?x(i):p,k===1?.869:h,0),.627)
        swan.userData.note=leaving?'游走的三只':'留下的八只'
        if(k===0)a.move(swan,1,[x(i),.731,0],.492)
        if(k===1)a.move(swan,1,[p,h,0],.265)
        if(k===2)a.move(swan,1,[((leaving?i-8:i)-3.5)*.907,leaving?.121:1.543,0],.382)
        if(k===3){
          a.move(swan,1,[x(i),1.546,0],.114)
          const duck=a.size(bird(a,'小鸭',(i<6?-3.943:.678)+(i%6)*.792,-.27,0),.55)
          a.move(duck,1,[x(i),.017,0],.318)
          a.rod([x(i),.359,0],[x(i),1.048,0],.024,green,2,'一一对应')
        }
        if(k===2&&i<3)a.rod([(i-3.5)*.907,.64,0],[(i-3.5)*.907,1.113,0],.031,cream,2,'配成一对')
        if(k<3&&i<answer)a.ball((i-(answer-1)/2)*.641,-.669,.166,.146,i<8?sky:gold,2,'第'+(i+1)+'只')
      }
      choices(a,n,answer,0,14)
      result(a,['8 + 3 = 11','11 − 3 = 8','8 − 3 = 5','11 − 11 = 0'][k])
    }
  }))
}
export const reviewPond:Entry[]=[leaves(false),leaves(true),...range(4).map(surfaces)]
export const swanQuestions:Entry[]=range(4).map(swans)
