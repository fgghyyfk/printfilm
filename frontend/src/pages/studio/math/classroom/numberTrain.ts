import type {Entry} from './books.ts'
import {adjust,result} from './mathLab.ts'
import {cream,green,gold,wood,sky,navy,red,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {face} from './pepZoo.ts'
import {pony} from './recognitionPinyin.ts'
import {creature} from './reefCount.ts'

const cat=adjust('钓鱼的小猫 · 从零依次连到九',['先连到几',1,8,5],['找零','按顺序连','收尾'],n=>({
  steps:['先找到小猫两耳之间的零，从零出发。','依次数到'+n+'，每次只连下一个数。','继续连到九，然后沿着已有的线回到零。零到九共有十个数。'],demo:a=>{
    const dots=[[-.524,1.682],[.124,1.818],[.93,1.86],[1.592,2.093],[1.752,1.073],[1.91,.166],[.725,-1.098],[-1.061,-.772],[-1.601,.563],[-1.737,1.852]]
    const head=face(a,'cat',0,.322,0)
    head.position.z=-1.412
    a.size(head,1.602)
    for(const [i,[x,y]] of dots.entries()){
      const [p,q]=dots[(i+1)%10]
      a.ball(x,y,.517,.093,red,0,'标号'+i)
      a.label(String(i),[x+(x<0?-.238:.238),y+(y<0?-.156:.16),.731],0,.381)
      const phase=i===9?0:i<n?1:2
      const rod=a.rod([x,y,.475],[p,q,.475],.052,i<n?sky:gold,phase,'从'+i+'连到'+(i+1)%10)
      if(phase)a.animate(phase,t=>{
        const r=Math.max(0,Math.min(1,i<n?t*n-i:t*(9-n)-i+n))
        rod.scale.y=r;rod.position.set(x+r*(p-x)/2,y+r*(q-y)/2,.475)
      })
    }
    a.rod([1.34,-1.249,-.224],[3.464,1.666,0],.063,wood,0,'钓竿')
    a.rod([3.464,1.666,0],[3.487,-.032,0],.021,cream,0,'鱼线')
    const fish=creature(a,'神仙鱼',3.487,-.536,0)
    a.animate(2,t=>fish.rotation.z=-pi/2+.212*Math.sin(t*pi*4))
    result(a,'0　1　2　3　4　5　6　7　8　9')
  }
}))
function repeat(k:number):Entry{
  const answer=[1,8,9,1][k]
  const name=['接着摆两个','数海星','数鱼','海星和鱼比多少'][k]
  return adjust('两颗星三条鱼 · '+name,[['一选星，二选鱼','海星有几颗','鱼有几条','一选小于，二选大于'][k],k===1||k===2?5:1,k===1||k===2?10:2,answer],['看一组','接着摆','分开数'],n=>({
    steps:['两颗海星、三条鱼为一组，前面一共摆了三组。',(k===0?'你想接着摆两'+(n===1?'颗海星':'条鱼'):k===3?'你选了'+(n===1?'小于':'大于'):'你数到'+n+(k===1?'颗海星':'条鱼'))+'，接下来应当从一组的开头摆。',(n===answer?'答对了':'再看每一组的开头')+'，补两颗海星后，海星八颗，鱼九条，八小于九。'],demo:a=>{
      for(const i of range(17)){
        const star=i%5<2
        const x=(i%5-2)*1.166,y=2.116-Math.floor(i/5)*.991
        const g=creature(a,star?'海星':'神仙鱼',x,y,i%5)
        a.size(g,.654)
        const j=Math.floor(i/5)*(star?2:3)+i%5-(star?0:2)
        if(i>=15)a.animate(1,t=>{g.visible=t>0;g.scale.setScalar(.654*t)})
        a.move(g,2,[(j-4)*.939,star?1.261:-.291,0],.158)
        if(k===1&&star||k===2&&!star||k===3&&j===8)a.ring((j-4)*.939,star?1.261:-.291,.236,.43,green,2,'核对时数这一排',.027)
      }
      if(k===0){
        for(const i of range(2)){
          const g=creature(a,n===1?'海星':'神仙鱼',2.947+i*.981,-.917,3)
          a.animate(1,t=>{g.visible=t>0;g.scale.setScalar(.647*t)})
          a.animate(2,t=>{if(t>0)g.visible=false})
        }
      }else if(k===3){
        const d=n===1?-1:1
        for(const j of [-1,1]){
          const line=a.rod([3.536+.312*d,.832,0],[3.536-.312*d,.832+j*.349,0],.042,gold,1,'我选的符号')
          a.animate(2,t=>{if(t>0)line.visible=false})
        }
      }else for(const i of range(n)){
        const dot=a.ball(3.806,1.998-i*.298,0,.113,gold,1,'我数到的个数')
        a.move(dot,2,[(i-(n-1)/2)*.593,-1.389,0])
      }
      result(a,'8 < 9　鱼多 1 条')
    }
  }))
}
const animals=['兔子','熊猫','长颈鹿','小马','大象','小狗','小猫','小猴','长角的小动物']
function carriage(name:string,index:number):Entry{
  return adjust('动物列车 · '+name+'坐第几节',['第几节车厢',1,9,index+1],['找车头','给车厢编号','找乘客'],n=>({
    steps:['从左边车头后面数起，车头不算车厢。','你猜'+name+'在第'+n+'节，从兔子的第一节开始数。',(n===index+1?'答对了':'沿着车厢再数')+'，'+name+'在第'+(index+1)+'节。'],demo:a=>{
      const X=(j:number)=>(j-3.437)*.913
      a.box(0,-.288,0,9.342,.109,.383,wood,0,'轨道')
      a.box(-4.056,.457,0,.838,.758,.707,red,0,'车头不编号')
      a.drum(-4.248,1.084,0,.114,.616,navy,0,'烟囱')
      for(const j of range(9)){
        const p=X(j)
        const g=j===2?item(a,'长颈鹿',p,1.266,0):j===3?pony(a,p,1.225):j===8?item(a,'小鹿',p,1.221,0):face(a,['rabbit','panda','','','elephant','dog','cat','monkey'][j],p,1.221,0)
        const s=[.415,.409,.563,.298,.304,.367,.415,.379,.539][j]
        a.size(g,s)
        if(j===index){
          a.move(g,2,[p,1.655,.127],.119)
          a.animate(2,t=>g.scale.setScalar(s*(1+.31*t)))
          a.ring(p,.451,.522,.387,gold,2,name+'的座位',.037)
        }
        for(const d of [-1,1])a.ball(p+.216*d,-.013,0,.171,navy,0,'车轮')
        a.box(p,.451,.153,.879,.65,.585,green,0,'第'+(j+1)+'节')
        const num=a.label(String(j+1),[p,.451,.557],1,.46,'#123b32')
        a.animate(1,t=>num.visible=9*t>j)
      }
      for(const d of [-1,1])a.ball(-4.064+.214*d,-.013,0,.171,navy,0,'车轮')
      const mark=a.group(X(n-1),-1.06,.131,1,'试选第'+n+'节')
      mark.add(a.solid(new a.T.ConeGeometry(.184,.319,8),sky,[0,.294,0],0),a.drum(0,0,0,.051,.387,sky))
      a.move(mark,2,[X(index),-1.06,.154],.134)
      result(a,name+'在第 '+(index+1)+' 节车厢')
    }
  }))
}
export const numberTrain:Entry[]=[cat,...range(4).map(repeat),...animals.map(carriage)]
