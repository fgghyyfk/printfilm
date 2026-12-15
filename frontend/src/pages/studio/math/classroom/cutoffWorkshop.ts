import type { Entry } from './books.ts'
import { type Stage,adjust,result,segment } from './mathLab.ts'
import { gold,sky,green,red,cream,navy,range } from './stage.ts'

// 自编十人样本，第六、七名并列。每个柱子保留原来的编号。
const sample=[92,109,138,105,118,145,154,123,109,80]
const order=range(10).sort((i,j)=>sample[j]-sample[i])
function ranked(a:Stage,goal:number,byCount:boolean){
  const threshold=byCount?sample[order[goal-1]]:goal
  const pass=sample.filter(v=>v>=threshold).length
  const x=(i:number)=>(i-4.5)*.752
  const y=(v:number)=>-1.576+.021*v
  for(const [rank,id] of order.entries()){
    const v=sample[id],h=.021*v
    const bar=a.box(x(id),-1.576+h/2,0,.604,h,.465,byCount?sky:green,0,'原编号'+(id+1)+'，'+v+'次')
    a.move(bar,1,[x(rank),-1.576+h/2],.131)
    a.label(String(v),[x(rank),y(v)+.28],1,.27)
    if(rank<pass)a.move(a.ball(x(rank),-1.614,.377,.125,gold,2,'达标'),2,[x(rank),y(v)-.17,.377])
  }
  if(byCount)a.move(a.ring(x(goal-1),-1.578,.491,.242,cream,1,'目标名次'),1,[x(goal-1),y(threshold)-.17,.497])
  segment(a,-3.937,3.937,y(threshold),2,red,'达标线')
  result(a,'至少 '+threshold+' 次 · 达标 '+pass*10+'%')
}
export const cutoffWorkshop:Entry[]=[
  ['抽取样本 · 能只挑跳绳队员吗','总体 把三个班的学生用三种颜色表示，每个班都有不同水平的同学。','偏差 只挑前排的跳绳队员，成绩可能偏高。','改进 用抽签等方式从全年级随机抽取，这里演示一种可能的结果。',a=>{
    for(const i of range(24)){
      const x=(i%8-3.5)*.916,y=1.79-Math.floor(i/8)*1.246
      const b=a.ball(x,y,0,.206,[sky,green,gold][Math.floor(i/8)],0,'学生编号'+(i+1))
      if(i<8)a.ring(x,y,.083,.366,red,1,'前排队员')
      const j=[3,8,21,6,14,23,18,9].indexOf(i)
      if(j>=0)a.move(b,2,[(j-3.5)*.78,-1.646,.421],.43)
    }
    result(a,'从全体学生中抽样')
  }],
  adjust('给出跳绳次数，求实际达标率',['达标线（次）',100,130,110],['记录','排序','划线'],n=>({steps:['十名同学的成绩各用一根柱表示。','把柱子按成绩从高到低重新排列。','达到'+n+'次就算达标，共有'+sample.filter(v=>v>=n).length+'人，达标率百分之'+sample.filter(v=>v>=n).length*10+'。'],demo:a=>ranked(a,n,false)})),
  adjust('想让几成同学达标，该看第几名',['至少达标人数',1,10,6],['样本','目标','复查'],n=>{
    const score=sample[order[n-1]]
    const actual=sample.filter(v=>v>=score).length
    return {steps:['把十名同学作为一个小样本。','至少百分之'+n*10+'的人达标，就要找到第'+n+'名的成绩。','以'+score+'次为线，实际有'+actual+'人达标。'+(actual>n?'并列的同学也要算进去。':'核对人数符合要求。')],demo:a=>ranked(a,n,true)}
  }),
  ['排名相同 · 第七十六名算不算达标','目标 一百人中想让七十五人达标，每颗小球代表一人。','边界 第七十五名和第七十六名都是一百零九次。','回查 以一百零九次为线，第七十七名成绩更低，实际达标率是百分之七十六。',a=>{
    for(const j of range(100)){
      const x=(j%20-9.5)*.396,y=1.693-Math.floor(j/20)*.691
      const p=a.ball(x,y,0,.172,j<75?sky:navy,0,'第'+(j+1)+'名')
      if(j===74||j===75)a.ring(x,y,.136,.225,gold,1,'成绩一样')
      if(j===75)a.move(p,2,[x,y,.433],.642)
    }
    segment(a,-3.962,2.374,-.988,2,gold,'第四排有十六人达标')
    result(a,'75 + 1 = 76 人')
  }],
  ['同一标准 · 从样本回到班里','标准 样本采用一分钟至少一百二十次，回到班里要重新统计。','计数 二十名同学里，绿色的十六人达到要求。','换算 十六除以二十得百分之八十。班级达标率可能和样本不同。',a=>{
    for(const j of range(20)){
      const x=(j-9.5)*.385
      const v=[136,92,131,126,152,164,109,121,138,123,98,128,120,135,134,115,154,145,180,144][j]
      const h=v/53
      a.box(x,h/2-1.48,0,.331,h,.36,v>=120?green:navy,0,v+'次')
      if(v>=120)a.move(a.ball(x,-1.539,.341,.124,gold,2,'达标计数'),2,[x,-1.73,.31])
    }
    segment(a,-4.03,4.03,120/53-1.48,1,cream,'一百二十次')
    result(a,'16 ÷ 20 = 80%')
  }],
]
