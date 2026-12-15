import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {gold,green,cream,red,sky,wood,range} from './stage.ts'

function stamps(difference:boolean):Entry{
  const names=['风景','人物','动物','建筑'],vals=[31,22,25,16]
  return adjust('邮票表任意两列 · '+(difference?'谁多几枚':'共有多少枚'),['栏目组合',1,6,difference?3:4],['第一列','第二列',difference?'配对':'合并'],n=>{
    const [u,v]=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]][n-1],x=vals[u],y=vals[v]
    const answer=difference?names[x>y?u:v]+'比'+names[x>y?v:u]+'多'+Math.abs(x-y)+'枚。':'两类合起来共有'+(x+y)+'枚。'
    return {steps:['先拿出'+x+'枚'+names[u]+'邮票。','另选'+names[v]+'邮票，有'+y+'枚。',answer],demo:a=>{
      for(const [j,m] of [u,v].entries()){
        const cx=(j-.5)*4.486
        a.label(names[m]+'  '+vals[m],[cx,2.271],j,.391)
        for(const i of range(vals[m])){
          const g=a.group(cx+(i%8-3.5)*.46,1.622-Math.floor(i/8)*.718,0,j,names[m]+'邮票')
          g.add(a.box(0,0,0,.388,.528,.076,cream),a.box(0,0,.057,.302,.438,.05,[sky,red,gold,green][m]))
          if(difference){
            const extra=i>=Math.min(x,y)
            a.move(g,2,[(i%8-3.5)*1.037+(j-.5)*.435,1.552-Math.floor(i/8)*.843,extra?.35:.12])
            if(extra)a.ring((i%8-3.5)*1.037+(j-.5)*.435,1.552-Math.floor(i/8)*.843,.472,.353,gold,2,'未配到的一枚',.027)
          }else{
            const k=i+j*x
            a.move(g,2,[(k%14-6.5)*.538,1.513-Math.floor(k/14)*.862,.264],.393)
          }
        }
      }
      result(a,answer)
    }}
  })
}
const digits=[16,17,18,19]
const orders=digits.flatMap(x=>digits.filter(y=>y!==x).flatMap(y=>digits.filter(z=>z!==x&&z!==y).map(z=>[x,y,z,70-x-y-z])))
function tryFour(a:Stage,nums:number[]){
  const [x,y,z,r]=nums
  for(const [j,n] of nums.entries()){
    const add=j<2
    const x0=(j-1.5)*2.272
    a.label(String(n),[x0,2.329],0,.418)
    if(j)a.label(['','+','−','='][j],[x0-1.136,2.329],0,.428)
    for(const i of range(n)){
      const b=a.ball(x0+(i%5-2)*.35,1.694-Math.floor(i/5)*.365,0,.145,[sky,green,red,gold][j],0,'第'+(j+1)+'个数')
      const k=i+(j===1?x:j===3?z:0)
      a.move(b,1,[-4.096+k*.234,add?-.416:-1.082,.242])
      a.animate(1,t=>b.scale.setScalar(1-.287*t))
    }
  }
  for(const [j,m] of [x+y,z+r].entries()){
    const x=-4.096+(m-.5)*.234
    const end=a.box(x,j?-1.082:-.416,.133,.044,.423,.1,cream,2,'一排的终点')
    a.animate(2,t=>end.scale.y=t)
  }
  result(a,x+' + '+y+' = '+(x+y)+(x+y===z+r?' = ':x+y<z+r?' < ':' > ')+z+' + '+r)
}
function tensFirst(carry:boolean):Entry{
  const v=carry?37:32
  return ['先加十位试试看 · 三十五加'+v,'先合十位 三个十加三个十，是六个十。','再合个位 五加'+v%10+'得'+(v%10+5)+'。','核对十位 '+(carry?'十个一还要换成一个十，刚才的六个十要改成七个十，和是七十二。':'个位不满十，十位不用改，和是六十七。'),a=>{
    for(const i of range(6)){
      const g=a.group(-3.714+i*1.134,1.391,0,0,'十根一捆')
      for(const j of range(10))g.add(a.drum((j%5-2)*.137,0,Math.floor(j/5)*.144,.062,1.209,i<3?sky:gold))
      g.add(a.box(0,0,.074,.732,.207,.289,wood))
      a.move(g,0,[g.position.x,1.391],.391)
    }
    for(const i of range(5+v%10)){
      const b=a.drum((i-5.5)*.689,-.751,0,.095,1.214,i<5?sky:gold,1,'一个一')
      if(carry&&i<10)a.move(b,2,[3.09+(i%5-2)*.177,1.391,Math.floor(i/5)*.176],.424)
      else a.move(b,2,[carry?(i-10.5)*.689:(i-3)*.689,-.751,.246])
    }
    if(carry)a.box(3.09,1.391,.096,.976,.205,.365,red,2,'补进来的一个十')
    result(a,'35 + '+v+' = '+(35+v))
  }]
}
export const writtenStories:Entry[]=[
  stamps(false),stamps(true),
  adjust('四个连续数 · 尝试每一种摆法',['排列序号',1,24,5],['排四个数','转成两对','看是否一样长'],n=>{
    const nums=orders[n-1],[x,y,z,r]=nums
    return {steps:['按顺序摆出'+nums.join('、')+'，每个数只用一次。','如果等式成立，'+x+'加'+y+'就要等于'+z+'加'+r+'。',x+y===z+r?'成立，两排都是三十五。':'不成立，两排相差'+Math.abs(x+y-z-r)+'。'],demo:a=>tryFour(a,nums)}
  }),
  tensFirst(false),tensFirst(true)
]
