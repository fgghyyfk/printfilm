import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {blue,cream,gold,green,navy,pi,range,red,sky,wood} from './stage.ts'
import {guessCount} from './countTeens.ts'

function page(target:number):Entry{
  return adjust('翻数学书 · 找到第'+target+'页',['翻到哪一页',1,20,target],['找页码','翻一翻','对照'],n=>{
    const right=n%2===1,left=right?n-1:n,other=right?n-1:n+1
    return {
      steps:['从正文第一页开始找第'+target+'页，注意看书页下面的数字。','你翻到第'+n+'页，在'+(right?'右页':'左页')+'，'+(other?'旁边是第'+other+'页。':'旁边没有正文页码。'),
        (n===target?'答对了':'还要'+(n<target?'往后':'往前')+'翻')+'，第'+target+'页在'+(target%2?'右':'左')+'手边。'],
      demo:a=>{
        a.box(0,.654,-.322,7.153,3.397,.238,blue,0,'封面')
        a.drum(0,.654,.007,.112,3.242,wood,0,'书脊')
        for(const d of [-1,1]){
          a.box(1.761*d,.654,-.112,3.323,3.176,.193,cream,0,'书页')
          const num=d===1?left+1:left
          if(!num)continue
          for(const i of range(4))a.box(d*1.778,1.751-i*.417,.035,2.112+.419*Math.sin(num+i),.091,.071,i%2?sky:navy,1,'正文示意')
          a.label(String(num),[d*2.794,-.525,.106],1,.488,'#153046')
        }
        const leaf=a.group(0,.654,.126,0,'从书脊翻动')
        leaf.add(a.box(1.727,0,0,3.246,3.114,.026,cream))
        a.animate(1,t=>{leaf.rotation.y=-pi*t;leaf.visible=t<1})
        const mark=a.ring(right?2.794:-2.794,-.525,.192,.342,n===target?green:red,1,'实际页码',.041)
        a.animate(1,t=>mark.visible=t>.923)
        guessCount(a,n,target)
        result(a,'第 '+target+' 页　'+(target%2?'右页':'左页'))
      }
    }
  })
}

function gap(answer:number,mode:'黑板'|'顺数'|'倒数'|'车厢'):Entry{
  const reverse=mode==='倒数',train=mode==='车厢',board=mode==='黑板'
  const visible=board?[0,1,2,3,5,10,11,13,15,20]:train?[15,16,18,19]:reverse?[20,18,15,12]:[11,13,16,19]
  const first=train?14:board?0:reverse?20:11
  const count=train?7:board?21:9
  const order=range(count).map(i=>first+(reverse?-i:i))
  const idx=order.indexOf(answer)
  const prev=answer===14&&train?15:answer+(reverse?1:-1)
  const minus=prev>answer
  const title=mode+(board?'排卡':train?'补号':'填格')+' · '+(answer===14&&train?'十五的前一节':prev+'后面')
  return adjust(title,['试填几',board?0:train?14:11,reverse?20:board||train?20:19,answer],['看方向','找邻居','填入'],n=>({
    steps:[(train?'车厢从左到右':board?'从零开始排到二十，第二排接着第一排':'从'+first+'开始')+'，'+(reverse?'每格少一。':'每格多一。'),
      '你填了'+n+'，从'+prev+(minus?'减一':'加一')+'试试。',(n===answer?'答对了':'重新数一遍')+'，'+prev+(minus?'减一':'加一')+'是'+answer+'。'],
    demo:a=>{
      const step=train?1.255:board?.782:.941
      const x=(j:number)=>((board?j%11:j)-(board?5:(count-1)/2))*step
      const y=(j:number)=>board&&j<11?1.989:.755
      if(train){
        a.rod([-4.46,-.092,0],[4.46,-.092,0],.065,wood,0,'轨道')
        a.box(0,.52,-.316,8.412,.118,.17,navy,0,'把车厢连起来')
      }
      for(const [i,v] of order.entries()){
        const p=x(i),h=y(i)
        if(train){
          for(const d of [-1,1]){
            const wheel=a.drum(p+d*.363,.198,.162,.221,.155,navy,0,'车轮')
            wheel.rotation.x=pi/2
            a.ball(p+d*.363,.198,.261,.068,cream,0,'轮轴')
          }
          a.box(p,1.228,0,1.167,.149,.628,sky,0,'车顶')
        }
        a.box(p,h,0,step*.897,.787,train?.583:.134,i===idx?gold:train?green:navy,0,i===idx?'本题的空格':'第'+(i+1)+'格')
        a.label(String(v),[p,h,train?.368:.116],visible.includes(v)?0:2,.452,i===idx||train?'#132738':'#fff2ce')
      }
      const from=order.indexOf(prev)
      const ball=a.ball(x(from),y(from)+.43,.364,.116,red,1,'从'+prev+'走一格')
      a.move(ball,2,[x(idx),y(idx)+.426,.364],.312)
      const tryX=x(idx)
      a.label('试填 '+n,[tryX,-.684,.211],1,.398)
      a.box(tryX,-.972,0,.715,.056,.15,n===answer?green:red,1,'核对试填')
      guessCount(a,n,answer)
      result(a,prev+(minus?' − 1 = ':' + 1 = ')+answer)
    }
  }))
}

export const orderTeens:Entry[]=[
  ...[7,12,18,20].map(page),
  ...[4,6,7,8,9,12,14,16,17,18,19].map(v=>gap(v,'黑板')),
  ...[14,15,17,18].map(v=>gap(v,'顺数')),
  ...[19,16,13].map(v=>gap(v,'倒数')),
  ...[14,17,20].map(v=>gap(v,'车厢'))
]
