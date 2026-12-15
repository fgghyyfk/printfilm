import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,green,cream,red,navy,range} from './stage.ts'

// 仍用一张图，把已知的两段和要求的一段分开呈现。长条的第三种问法是求总和。
function bars(a:Stage,large:number,small:number,ask:number,top:string,bottom:string){
  const d=large-small,scale=7.32/(ask===3?large+small:large)
  const colors=[sky,green,gold]
  const sizes=[large,small,d],names=[top,bottom,'相差']
  for(const j of range(3)){
    const y=j?-.18:1.48,x=-3.29+(j===2?small*scale:0),width=scale*sizes[j]
    const phase=j===ask?2:j===2||j===1&&ask!==2?1:0
    if(j<2)a.label(names[j],[-4.015,y],0,.343)
    if(j===ask)a.box(x+width/2,y,-.275,width,.966,.23,navy,0,'哪一段还不知道')
    for(const i of range(sizes[j])){
      const w=x+(i+.5)*scale
      const b=a.box(w,y,0,scale*.906,.735,.387,colors[j],phase,names[j]+'中的第'+(i+1)+'份')
      a.animate(phase,t=>{b.scale.y=Math.max(0,Math.min(1,t*sizes[j]-i))})
    }
    a.label(String(sizes[j]),[x+width/2,y,.26],phase,Math.min(.434,width*.78),'#143347')
    if(j===ask){
      const p=a.label('？',[x+width/2,y,.25],0,.476)
      a.animate(2,t=>p.visible=t<.1)
    }
  }
  const mid=-3.29+scale*small
  a.rod([mid,.205,.268],[mid,1.104,.268],.029,cream,1,'同样多的部分到这里')
  if(ask===3){
    for(const i of range(large+small)){
      const part=i<large
      const b=a.box(-3.29+((part?i:i-large)+.5)*scale,part?1.48:-.18,.47,scale*.921,.34,.217,part?sky:green,2,'合并两行，不计差额')
      a.move(b,2,[-3.29+(i+.5)*scale,-1.331,.47],.19)
    }
  }
  const x=ask===0?small:large,y=ask===2||ask===3?small:d,add=ask===0||ask===3
  result(a,x+(add?' + ':' − ')+y+' = '+(add?x+y:x-y))
}
function story(title:string,top:string,bottom:string,base:number,diff:number,ask:number,unit:string,why:string):Entry{
  return adjust(title,[ask===2?bottom+'的数量':'相差多少',1,(ask===2?base:diff)+1,ask===2?base:diff],['先画两条','看对齐点','算一算'],n=>{
    const large=base+diff,small=ask===2?n:large-n,d=large-small
    const facts=[top+'有'+large+unit,bottom+'有'+small+unit,top+'比'+bottom+'多'+d+unit]
    const known=ask===3?[facts[0],facts[2]]:facts.filter((_,i)=>i!==ask)
    const calc=[small+'加'+d,large+'减'+d,large+'减'+small,large+'加'+small][ask]
    return {steps:[known.join('，')+'。',ask===3?'先算'+bottom+'，用'+large+'减'+d+'得'+small+unit+'。':why+'。',calc+'得'+[large,small,d,large+small][ask]+unit+'，'+(ask===3?why:'把结果放回图里检查')+'。'],demo:a=>bars(a,large,small,ask,top,bottom)}
  })
}
export const relationChecks:Entry[]=[
  story('一张图三问 · 旗数相差多少','一班','二班',9,3,2,'面','从上排末尾找出没有对齐的部分'),
  story('一张图三问 · 二班原有多少','一班','二班',9,3,1,'面','较长的一排去掉多出来的才和二班同样长'),
  story('一张图三问 · 反求一班的旗','一班','二班',9,3,0,'面','在二班的数量后面接上相差的部分'),
  story('志愿活动第一问 · 少参加了几次和参加了几次','妈妈','小红',9,5,1,'次','小红参加的次数就是下排不含差的部分'),
  story('志愿活动第二问 · 为什么不能直接加差','妈妈','小红',9,5,3,'次','两行相加时只取蓝色和绿色两段'),
  story('自己编题 · 谁比谁多几颗弹珠','小云','小川',6,7,2,'颗','从两条的左端开始一一配对'),
  story('自己编题 · 已知相差求较少的一排座位','前排','后排',3,5,1,'个','后排比前排短，去掉长出来的那段'),
  story('自己编题 · 已知相差求较多的风筝','红色','绿色',3,1,0,'只','红风筝多，接上相差的一小段'),
]

function mushrooms(a:Stage,n:number,take:boolean){
  for(const i of range(n+3)){
    const right=i>=3
    const x=(i-(n+2)/2)*.923
    const g=a.group(take?x:right?1.926+((i-3)%3-1)*1.113:-2.106+(i-1)*1.139,take?.39:right&&i>=6?-.64:.91,0,take||!right?0:1,right?'右边的蘑菇':'左边的蘑菇')
    const cap=a.ball(0,.231,0,.438,right?red:gold)
    cap.scale.y=.636
    g.add(a.drum(0,-.111,0,.146,.684,cream),cap)
    for(const d of [-1,0,1])g.add(a.ball(.211*d,.32,.317-Math.abs(d)*.044,.069,cream))
    if(!take)a.move(g,2,[x,.48,.29],.677)
    else if(!right)a.move(g,1,[-3.31+i*1.17,1.979],.28)
    else a.move(g,2,[(i-3-(n-1)/2)*1.08,-.388,.405],.27)
  }
  const width=take?n*1.08:(n+3)*.923
  a.box(0,take?-1.046:-.143,0,width,.094,.962,green,2,'求的是这一组')
  result(a,take?(n+3)+' − 3 = '+n:'3 + '+n+' = '+(3+n))
}
relationChecks.push(
  adjust('合在一起 · 两边的蘑菇有几朵',['右边几朵',1,6,4],['左边','右边','合并'],n=>({
    steps:['左边三朵黄蘑菇。','右边有'+n+'朵红蘑菇。','不管原来在哪边，合起来有'+(3+n)+'朵。'],demo:a=>mushrooms(a,n,false)
  })),
  adjust('改编成减法题 · 右边的蘑菇有几朵',['蘑菇总数',4,9,7],['总数','去掉左边','余下'],n=>({
    steps:['两边共有'+n+'朵。','取走左边三朵黄蘑菇，看看还剩哪一部分。','右边有'+(n-3)+'朵红蘑菇，再加三朵就能还原总数。'],demo:a=>mushrooms(a,n-3,true)
  })),
  adjust('改编成减法题 · 领走几个篮球',['原来有几个',7,12,11],['原有','留下五个','算领走的'],n=>({
    steps:['原来有'+n+'个篮球，先排好。','留下五个，摆在下面的架子上。','领走的是上面的'+(n-5)+'个，用总数减去剩下的五个。'],demo:a=>{
      for(const i of range(n)){
        const keep=i<5
        const g=a.group((i%6-2.5)*1.23,1.251-1.27*Math.floor(i/6),0,0,keep?'留在架子上':'领走的球')
        g.add(a.ball(0,0,0,.446,0xf39a39),a.ring(0,0,0,.451,navy,0,'',.024))
        for(const d of [0,1]){
          const arc=a.ring(0,0,0,.446,navy,0,'',.022)
          arc.rotation.set(d*Math.PI/2,(1-d)*Math.PI/2,0)
          g.add(arc)
        }
        a.move(g,keep?1:2,[keep?(i-2)*1.18:(i-5-(n-6)/2)*1.13,keep?-.94:1.28],.435)
        a.animate(keep?1:2,t=>g.rotation.z=t*2.43)
      }
      a.box(0,-1.466,0,6.267,.115,1.114,cream,1,'剩下五个')
      result(a,n+' − 5 = '+(n-5))
    }
  })),
  adjust('运南瓜 · 两次合起来运了多少',['第二次运走',19,32,26],['第一次','第二次','核对剩下'],n=>({
    steps:['每排十个，先标出第一次运走的四十个。','再圈出第二次运的'+n+'个，两次共运走'+(40+n)+'个。','用八十四减掉运走的总数，剩下'+(44-n)+'个。'],demo:a=>{
      for(const i of range(84)){
        const x=(i%10-4.5)*.65,y=2.246-Math.floor(i/10)*.469
        const p=a.group(x,y,0,0,i<40?'第一次':i<40+n?'第二次':'剩下的南瓜')
        for(const d of [-1,0,1])p.add(a.ball(d*.113,0,d===0?.055:0,.156,i<40?gold:i<40+n?red:green))
        p.add(a.drum(0,.174,0,.027,.096,green))
        if(i<40+n){
          a.ring(x,y,.206,.215,cream,i<40?0:1,'要运走',.022)
          a.animate(2,t=>p.scale.setScalar(1-t))
        }else a.move(p,2,[x,y,.71])
      }
      result(a,'84 − '+(40+n)+' = '+(44-n))
    }
  })),
  story('说一个比多少的故事 · 两筐苹果共几个','甲筐','乙筐',8,4,3,'个','相差的个数已经包含在甲筐里')
)
