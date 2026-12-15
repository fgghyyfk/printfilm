import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {green,gold,sky,cream,red,wood,navy,pi,range} from './stage.ts'

function fill(k:number):Entry{
  return adjust('从零往后数 · '+(k-1)+'后面是谁',['空格填几',0,5,k],['找空格','试填','核实'],n=>({
    steps:['从零开始，零、二、四已经写好，先找'+(k-1)+'后面的空格。','你填了'+n+'，从前面的一堆再多放一颗。',(n===k?'答对了':'检查是不是多一颗')+'，'+(k-1)+'后面要写'+k+'。'],demo:a=>{
      for(const i of range(6)){
        const x=(i-2.5)*1.49
        a.box(x,-1.082,0,1.341,.878,.312,i===k?gold:navy,0,'第'+(i+1)+'个位置')
        a.label(String(i),[x,-1.082,.273],i%2?2:0,.497,i===k?'#163e40':'#fff4d2')
        for(const j of range(i)){
          const y=-.193+.574*j
          const dot=a.ball(i===k?x-1.49:x,y,0,.247,i===k&&j===i-1?gold:sky,i===k?1:i%2?2:0,'数到'+(j+1))
          if(i===k)a.move(dot,1,[x,y,0],.223)
        }
      }
      const guess=a.label(String(n),[(k-2.5)*1.49,-1.082,.276],1,.497,'#163e40')
      a.animate(1,t=>guess.visible=t>0)
      a.animate(2,t=>{if(t>0)guess.visible=false})
      const tag=a.ring((n-2.5)*1.49,-1.082,.316,.561,n===k?green:red,1,'试填的数',.043)
      a.animate(1,t=>tag.scale.setScalar(t))
      result(a,'0　1　2　3　4　5')
    }
  }))
}
function shapes(square:boolean):Entry{
  const first=square?'正方形':'三角形',second=square?'三角形':'正方形'
  const answer=square?1:2
  return adjust('比图形 · '+first+'在前',['选一表示多，二表示少',1,2,answer],['找两组','配一对','读比较式'],n=>({
    steps:['有五个蓝色正方形，三个红色三角形。','你选'+(n===1?'多':'少')+'，把'+first+'放在上面，每个只配一次。',(n===answer?'答对了':'看看谁在前面')+'，'+first+'比'+second+(square?'多两个，五大于三。':'少两个，三小于五。')],demo:a=>{
      for(const row of [0,1]){
        const box=row===0,count=box?5:3
        for(const i of range(count)){
          const x=(i-2)*1.543,y=box===square?1.412:-.616
          const g=box?a.box(x,1.412,0,1.057,1.057,.324,sky,0,'正方形'):a.solid(new a.T.CylinderGeometry(.684,.684,.321,3),red,[(i-1)*1.551,-.616,0],0,'三角形')
          if(!box)g.rotation.x=-pi/2
          a.move(g,1,[x,y,box?.121:-.328],.327)
          if(!box){
            const link=a.drum(x,.439,0,.039,.579,cream,2,'配成一对')
            a.animate(2,t=>link.scale.y=t)
          }
          if(i>=3)a.ring(x,y,.271,.778,gold,2,'多出的正方形',.034)
        }
      }
      const d=n===1?1:-1
      for(const h of [-1,1])a.rod([3.041+.281*d,.403,.291],[3.041-.281*d,.403+.191*h,.291],.042,n===answer?green:red,1,'我选的符号')
      result(a,square?'5 > 3':'3 < 5')
    }
  }))
}
const one=adjust('成长小档案 · 一个一棵都写一',['先看太阳、人或树',1,3,1],['找一个','找一对一','说说看'],n=>({
  steps:['这次从'+['一个太阳','一个人','一棵树'][n-1]+'开始数。','每种对象都只出现一次，各配一颗珠子。','量词不一样，每一类的数量都能写成一。'],demo:a=>{
    for(const i of range(3)){
      const x=(i-1)*2.886,s=i===n-1?0:1
      if(i===0){
        a.ball(x,.831,0,.689,gold,s,'一个太阳')
        for(const j of range(10)){
          const u=Math.cos(j*pi/5),v=Math.sin(j*pi/5)
          a.rod([x+.797*u,.831+.797*v,0],[x+1.183*u,.831+1.183*v,0],.056,gold,s,'阳光')
        }
      }else if(i===1)a.actor(x,.864,sky,s,'一个人')
      else a.tree(x,-.366,s,.996)
      const dot=a.ball(x,-.818,0,.235,gold,1,'用一表示')
      a.move(dot,1,[x,-1.146,.072],.437)
      a.ring(x,-1.146,.081,.412,green,2,'各有一个',.042)
    }
    result(a,'1 个太阳　1 个人　1 棵树')
  }
}))
const remove=adjust('成长小档案 · 自己减自己',['原来有几颗',0,5,3],['装盘','全拿走','举例'],n=>({
  steps:['左盘原来有'+n+'颗珠子。',n?'把这'+n+'颗全部放到右盘。':'一颗也没有，拿走的也是零颗。',n+'减'+n+'等于零，换一个数试试，两个相同的数相减，得数也是零。'],demo:a=>{
    for(const d of [-1,1]){
      const tray=a.box(d*2.284,.364,0,4.187,2.412,.234,wood,0,d<0?'原来的盘子':'拿走的放这里')
      a.animate(1,t=>tray.rotation.y=d*.264*Math.sin(pi*t))
    }
    for(const i of range(n)){
      const x=(i<3?i-1:i-3.5)*1.153,y=i<3?.886:-.138
      const g=a.ball(-2.284+x,y,.531,.427,sky,0,'共拿走'+n+'颗')
      a.move(g,1,[2.284+x,y,.531],.847)
    }
    const arrow=a.group(-1.811,2.064,0,1,'从左盘拿到右盘')
    arrow.add(a.rod([-.725,0,0],[.348,0,0],.052,gold))
    const tip=a.solid(new a.T.ConeGeometry(.221,.429,16),gold,[.517,0,0],0)
    tip.rotation.z=-pi/2;arrow.add(tip)
    a.move(arrow,1,[1.811,2.064,0])
    const empty=a.ring(-2.284,.364,.238,.728,cream,2,'左盘空了')
    a.animate(2,t=>empty.scale.setScalar(t))
    result(a,n+' − '+n+' = 0')
  }
}))
export const checkFive:Entry[]=[fill(1),fill(3),fill(5),shapes(true),shapes(false),one,remove]
