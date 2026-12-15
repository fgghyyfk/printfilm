import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,green,gold,red,cream,navy,wood,range,pi} from './stage.ts'

const names=['小狗','小鸭','长颈鹿','企鹅','兔子','白鹅','熊猫']
const points=[25,24,26,15,18,14,33]
const pairs=points.flatMap((_,i)=>range(6-i).map(k=>[i,i+k+1]))
function pet(a:Stage,i:number,x:number,y:number){
  const c=[wood,gold,gold,navy,cream,cream,navy][i]
  const g=a.group(x,y,0,0,names[i]+'得'+points[i]+'分')
  g.add(a.ball(0,-.15,0,.416,c),a.ball(0,-.168,.187,.287,cream))
  const long=i===2||i===5,h=long?.694:.278
  if(long)g.add(a.drum(0,.287,0,.162,.769,c))
  g.add(a.ball(0,h,0,.333,i===6?cream:c))
  for(const d of [-1,1]){
    if(i===4)g.add(a.drum(.146*d,.733,0,.093,.553,cream))
    if(i===2)g.add(a.drum(.135*d,1.01,0,.052,.177,wood),a.ball(.135*d,1.106,0,.073,wood),a.ball(.167*d,.026,.115,.077,wood))
    if(i===0||i===6)g.add(a.ball(.276*d,i?.511:.227,0,.164,navy))
    if(i===6)g.add(a.ball(.128*d,h,.26,.095,navy))
    g.add(a.ball(.128*d,h,.321,.042,i===6||i===3?cream:navy),a.ball(.191*d,-.506,.065,.117,i===0||i===6?navy:gold))
  }
  g.add(a.ball(0,h-.111,.341,[1,3,5].includes(i)?.124:.068,[1,3,5].includes(i)?red:navy))
  a.label(points[i]+' 分',[x,y-.871],0,.315)
}
function toss(target:number):Entry{
  return adjust('自己套两个玩具 · 能得'+target+'分吗',['两件玩具的组合',1,21,target===51?2:3],['第一圈','第二圈','看总分'],n=>{
    const pair=pairs[n-1],total=points[pair[0]]+points[pair[1]]
    const lines=pair.map((k,i)=>'第'+(i+1)+'圈套住'+names[k]+'，得'+points[k]+'分。')
    return {steps:[lines[0],lines[1],total===target?'中了，合计'+target+'分，试试还有哪一对。':'合计'+total+'分，比目标'+(total>target?'多':'少')+Math.abs(total-target)+'分。'],demo:a=>{
      for(const i of range(7)){
        const x=i<3?(i-1)*2.348:(i-4.5)*2.286,y=i<3?1.512:-.704
        pet(a,i,x,y)
        const s=pair.indexOf(i)
        if(s<0)continue
        const hoop=a.ring(x,y+.677,.623,.658,s?gold:sky,s,'套到'+names[i],.049)
        a.animate(s,t=>{hoop.position.y=y+.677*(1-t);hoop.rotation.x=(1-t)*pi/3})
        for(const k of range(points[i])){
          const rank=s?points[pair[0]]+k:k
          const b=a.box(x,y,.576,.119,.219,.112,s?gold:sky,2,'一分')
          a.move(b,2,[(rank-(total-1)/2)*.141,-1.897,.354],.305)
        }
      }
      a.box((target-.5-total/2)*.141+.07,-1.908,.446,.027,.361,.042,total===target?green:red,2,'目标分数')
      result(a,points[pair[0]]+' + '+points[pair[1]]+' = '+total+' 分')
    }}
  })
}
export const reviewToss:Entry[]=[toss(51),toss(40)]
