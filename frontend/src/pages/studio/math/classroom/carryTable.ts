import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {sky,navy,gold,red,green,cream,range} from './stage.ts'

function table(row:boolean):Entry{
  const axis=row?'行':'列'
  return adjust('进位加法阶梯表 · 读一'+axis,['第几'+axis,1,9,1],['排算式','补空格','读规律'],n=>({
    steps:['表的左上角是九加一，每一行都比上一行少一格。','第'+n+axis+'从'+(row?'九加'+n+'开始，往右第一个加数减一，第二个加数加一。':(10-n)+'加'+n+'开始，往下第一个加数不动，第二个加数加一。'),row?'同一行的和是'+(9+n)+'，这一行有'+(10-n)+'道。':'这一列一共'+(10-n)+'道，从十开始，最后得'+(19-n)+'。'],demo:a=>{
      for(const j of range(9))for(const i of range(9-j)){
        const x=-3.956+i*.973,y=2.349-j*.466
        const hit=(row?j:i)===n-1,blank=i>=[9,8,4,3,3,3,2,2,1][j]
        const tile=a.box(x,y,-.137,.924,.426,.192,hit?green:navy,0,'第'+(j+1)+'行第'+(i+1)+'列')
        a.label((9-i)+'+'+(i+j+1),[x,y,.218],blank?1:0,.277,hit?'#10293c':'#fff2d5')
        if(blank||hit)a.move(tile,1,[x,y,hit?.049:-.079],.102)
        if(hit){
          const z=(row?i:j)
          const b=a.ball(x+.352,y-.114,.227,.071,gold,2,'得数'+(10+j))
          a.animate(2,t=>b.visible=t*(10-n)>z)
        }
      }
      for(const k of range(10-n)){
        const len=row?9+n:10+k
        a.drum(3.978-k*.391,-1.652+len*.056,-.018,.142,len*.112,gold,2,'得数'+len)
      }
      result(a,row?'第 '+n+' 行的和都是 '+(9+n):'第 '+n+' 列从 10 到 '+(19-n))
    }
  }))
}
function split(total:number,start=0):Entry{
  const lower=start?total-9:0,upper=start?9:total
  return adjust(start?'保持和不变 · '+start+' 加 '+(total-start):'按和分组 · 和是'+total,['第一个加数',lower,upper,start?start+1:Math.floor(total/2)],['先摆','改变分界','相加'],n=>({
    steps:[start?start+'加'+(total-start)+'得'+total+'，把同样多的珠子重新分。':'摆出'+total+'颗珠子，十颗排成一行。','把前'+n+'颗分到左边，其余'+(total-n)+'颗放在右边。',n+'加'+(total-n)+'得'+total+'，一边多一颗，另一边就少一颗，总数没变。'],demo:a=>{
      const x=(i:number)=>(i%5-2)*.714
      for(const i of range(total)){
        const left=i<n,j=left?i:i-n,px=(left?-2.221:2.221)+x(j)
        const ball=a.ball((i%10-4.5)*.804,1.348-Math.floor(i/10)*1.337,0,.284,start&&i<start?gold:sky,0,'第'+(i+1)+'颗')
        a.move(ball,1,[px,2.098-Math.floor(j/5)*1.014,.163],.186)
        a.ball((i-(total-1)/2)*.417,-1.604,0,.145,left?green:gold,2,'验算的第'+(i+1)+'颗')
      }
      const divider=a.box(0,.617,.049,.093,4.041,.43,cream,1,'左右两部分')
      a.animate(1,t=>divider.scale.y=t)
      if(start)a.label(start+' + '+(total-start),[0,2.624,.222],0,.35)
      result(a,n+' + '+(total-n)+' = '+total)
    }
  }))
}
function cross(horizontal:boolean):Entry{
  return adjust('五加七的邻居 · '+(horizontal?'左右':'上下')+'比较',['位置从'+(horizontal?'左':'上')+'数',1,3,2],['看中心','移动','找变化'],n=>{
    const x=horizontal?n+3:5,y=horizontal?7:n+5
    return {steps:['中间是五加七，得十二。',(horizontal?'第二个加数七不动。':'第一个加数五不动。')+'选出'+x+'加'+y+'。','得'+(x+y)+'。一个加数从小到大每次加一，和也跟着加一。'],demo:a=>{
      for(const [j,[u,v]] of [[5,6],[4,7],[5,7],[6,7],[5,8]].entries()){
        const p=-2.601+(u-5)*1.278,q=.511+(7-v)*1.293
        const active=x===u&&y===v
        a.label(u+'+'+v,[p,q,.211],0,.389)
        a.box(p,q,-.179,1.226,1.227,.297,active?navy:0x206063,0,'第'+(j+1)+'个算式')
        if(active){
          const ring=a.ring(-2.601,.511,.103,.592,gold,1,'所选的算式',.039)
          a.move(ring,1,[p,q,.313],.197)
        }
      }
      for(const j of range(3))for(const i of range(11+j)){
        const b=a.box(1.259+j*1.121,-1.263+i*.29,0,.75,.234,.426,i<(horizontal?4+j:5)?sky:gold,2,'第'+(i+1)+'层')
        a.animate(2,t=>b.visible=t*(11+j)>=i)
      }
      result(a,x+' + '+y+' = '+(x+y))
    }}
  })
}
function branch(x:number):Entry{
  return adjust('从树干到树枝 · '+x+' 加几',['选择第二个加数',11-x,9,11-x],['树干','选树枝','读得数'],n=>({
    steps:['树干上的'+x+'不变。','从下往上依次加'+(11-x)+'到九，这次选加'+n+'。',x+'加'+n+'得'+(x+n)+'。移动到相邻树枝，和相差一。'],demo:a=>{
      a.drum(-3.047,.279,0,.103,3.373,sky,0,'树干')
      a.label(String(x),[-3.798,.373],0,.664)
      for(const j of range(x-1)){
        const v=11-x+j,y=.462+(j-(x-2)/2)*1.067
        const line=a.rod([-3.047,y-.431,0],[-1.376,y,.085],.066,v===n?gold:green,1,'加'+v)
        a.animate(1,t=>line.scale.y=t)
        a.label('+'+v,[-.893,y,.324],1,.438)
        for(const i of range(x+v))a.ball(-.017+i*.326,y,0,.137,i<x?sky:green,2,'第'+(i+1)+'个')
        if(v===n)segment(a,-1.198,4.37,y-.357,2,gold,'选中这一行')
      }
      result(a,x+' + '+n+' = '+(x+n))
    }
  }))
}
const hands=[[5,8],[6,7],[9,8],[8,5],[8,7],[3,8],[6,9],[5,9],[9,4],[7,7],[4,7],[9,3],[7,6],[6,6]]
const cards=adjust('找出得数十三的卡片',['看第几张',1,hands.length,1],['挑卡片','验算','归类'],n=>{
  const [x,y]=hands[n-1],hit=x+y===13
  return {steps:['先选第'+n+'张，看看能不能凑成十三。',x+'加'+y+'得'+(x+y)+'，'+(hit?'符合条件。':'这张不能选。'),'得数十三的有五张。交换两个加数的卡片也各算一张。'],demo:a=>{
    for(const [i,[u,v]] of hands.entries()){
      const px=(i%7-3)*1.245,py=2.09-Math.floor(i/7)*1.18
      a.box(px,py,-.172,1.177,.84,.184,navy,0,'第'+(i+1)+'张')
      a.label(u+'+'+v,[px,py,.227],0,.382)
      if(i===n-1)a.ring(px,py,.169,.567,hit?green:red,1,'选中的卡片',.035)
      if(u+v===13)segment(a,px-.473,px+.473,py-.361,2,gold,'得数十三')
    }
    for(const i of range(x+y)){
      const dot=a.ball((i-8)*.464,-.67,0,.196,i<x?sky:gold,1,'第'+(i+1)+'个')
      a.animate(1,t=>dot.visible=t*(x+y)>=i)
    }
    segment(a,-3.932,2.033,-1.31,2,green,'十三颗的位置')
    result(a,x+' + '+y+' = '+(x+y)+(hit?'  选中':'  放回'))
  }}
})
export const carryTable:Entry[]=[
  table(false),table(true),split(13,5),split(11,7),...range(10).map(i=>split(i+11)),
  cross(true),cross(false),cards,branch(3),branch(4),branch(5)
]
