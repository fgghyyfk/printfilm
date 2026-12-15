import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {red,green,sky,navy,gold,cream,wood,range,pi} from './stage.ts'
import {item} from './matchPictures.ts'
import {bird} from './courtyard.ts'

function count(name:string,value:number):Entry{
  return adjust('看图写数 · '+name,['试填几',1,10,value],['观察','点数','核对'],n=>({
    steps:['试着数数散开的'+name+'，写下'+n+'。','从左到右，每数过一个就移到队尾。','数得'+value+'，'+(n===value?'和你写的一样。':'再核对一次。')],demo:a=>{
      for(const i of range(value)){
        const g=a.group(value===3?(i-1)*2.123:(i%4-1.5)*1.857,1.198+Math.sin(i*4)*.908,0,0,'第'+(i+1)+'个')
        if(value===3){
          g.add(a.ball(0,0,0,.335,gold),a.ball(.306,0,0,.207,navy),a.drum(0,0,0,.342,.112,navy))
          g.children[2].rotation.z=pi/2
          for(const d of [-1,1]){
            const wing=a.ball(.23*d,.362,.06,.188,cream)
            wing.scale.y=1.847;wing.rotation.z=-d*.591;g.add(wing)
          }
        }else g.add(a.ball(0,0,0,.357,sky),a.ball(.127,.113,.292,.071,cream))
        a.move(g,1,[(i-(value-1)/2)*(value===3?1.675:.986),.743,.183],.242)
        a.ball((i-4.5)*.779,-.974,0,.163,green,2,'第'+(i+1)+'颗计数珠')
      }
      a.ring((n-5.5)*.779,-.974,.328,.272,n===value?green:red,0,'试填'+n,.037)
      result(a,name+'   '+value)
    }
  }))
}
function place(value:number,reverse:boolean,sticks=false):Entry{
  const tens=Math.floor(value/10),ones=value%10
  const title=(sticks?'整捆加散棒':reverse?'把数拆开':'合成一个数')+' · '+value
  return adjust(title,['试填十位',0,2,tens],['先看','选十位','核对'],n=>({
    steps:[sticks?'一捆十根，旁边还有一根。':reverse?'把'+value+'拆成几个十和几个一。':'先看'+tens+'个十和'+ones+'个一。','先试十位填'+n+'，配上'+ones+'个一，就是'+(n*10+ones)+'。','计算得'+value+'，十位是'+tens+'，个位是'+ones+'。'+(n===tens?'填对了。':'要重新检查十位。')],demo:a=>{
      for(const i of range(value)){
        const x=-4.14+i%10*.41,y=1.667-Math.floor(i/10)*1.417
        if(sticks){
          const p=i<10?-3.667+i*.112:-1.121
          a.move(a.drum(p,.861,0,.055,1.92,green,0,'第'+(i+1)+'根小棒'),1,[x,y,0])
        }else{
          const b=a.ball(x,y,0,.165,i<10?sky:gold,0,'第'+(i+1)+'个一')
          if(reverse)a.move(b,1,[x,y+.168,.217])
        }
      }
      if(reverse)a.label(String(value),[-2.447,-.685],0,.466)
      for(const j of [0,1]){
        const p=1.473+j*1.612
        a.drum(p,.843,0,.067,3.271,wood,0,j?'个位':'十位')
        a.label(j?'个位':'十位',[p,-1.225],0,.429)
        if(!(j?ones:n)){
          const zero=a.ring(p,2.247,.23,.215,cream,1,'这一位没有珠子，写零',.034)
          a.move(zero,1,[p,-.511,.23])
        }
        for(const i of range(j?ones:n)){
          const bead=a.drum(p,2.415,0,.476,.356,j?gold:sky,1,'试摆的珠子')
          a.move(bead,1,[p,-.544+i*.393,.083])
        }
      }
      segment(a,-4.393,-.237,-1.315,2,green,'凑满十根或十颗就是一个十')
      a.ring(1.473,-1.225,.153,.526,n===tens?green:red,2,'十位',.036)
      result(a,tens+' 个十和 '+ones+' 个一是 '+value)
    }
  }))
}
function duck(a:Stage,x:number,y:number,name:string,s:number){
  const g=bird(a,name==='小鸡'?'小鸡':'小鸭',x,y,s)
  g.userData.note=name
  if(name==='小鸭')g.add(a.ball(.496,.119,0,.106,red))
  return g
}
function groups(name:string,x:number,y:number):Entry{
  const swim=name==='小鸭',away=name==='游走的小鸭',fish=name==='小鱼',sum=away?x-y:x+y
  const clue=away?'池塘原有六只，游走了两只。':fish?'小猫吃了九条，盘里还剩五条。':name==='长颈鹿'?'左边两只，右边四只。':swim?'只数黄色的小鸭，分成六只和五只两群。':'食盘边有五只，又跑来了两只。'
  return adjust('画面里找算式 · '+name,['试算结果',0,16,sum],['找条件','决定算法','验算'],n=>({
    steps:[clue,(away?'去掉游走的部分。':fish?'要求原来有多少，把吃掉的也补回来。':'把两部分合起来。')+'你试填了'+n+'。',x+(away?'减':'加')+y+'得'+sum+'，'+(n===sum?'数量正确。':'再数一遍。')],demo:a=>{
      if(swim)for(const k of range(3))a.size(bird(a,'白鹅',(k-1)*1.821,2.048,0),.658).userData.note='白色天鹅不计入'
      if(fish){
        const plate=a.drum(0,1.778,-2.264,2.324,.154,cream,0,'剩下的鱼')
        plate.rotation.x=.219
      }
      for(const i of range(away?x:x+y)){
        const second=i>=(away?sum:x),j=second?i-(away?sum:x):i
        const p=(j-((second?y:away?sum:x)-1)/2)*.917
        if(fish){
          const g=a.group(p,second?1.823:.161,0,second?0:1,second?'盘里的鱼':'已经吃掉的鱼')
          const body=a.ball(0,0,0,.19,sky);body.scale.x=1.375
          g.add(body,a.ball(.155,.047,.141,.039,navy),a.rod([-.151,0,0],[-.353,.162,0],.064,sky),a.rod([-.151,0,0],[-.353,-.162,0],.064,sky))
          if(!second)a.move(g,1,[p,.568,0],.33)
        }else{
          const u=second?2.256:-2.197,v=1.392-Math.floor(j/3)*1.386
          const g=name==='长颈鹿'?item(a,name,u+(j%3-1)*1.232,v,0):duck(a,u+(j%3-1)*1.218,v,name,0)
          a.size(g,name==='长颈鹿'?.793:.657)
          if(away&&second)a.move(g,1,[3.646,1.876-j*1.595,.111],.288)
          else a.move(g,1,[(i-(sum-1)/2)*(swim?.756:1.324),.457,.184],.441)
        }
        if(i<sum)a.ball((i-7.5)*.539,-1.419,.232,.166,second?gold:sky,2,'结果中的第'+(i+1)+'个')
      }
      if(away)segment(a,-2.492,2.492,-.303,2,green,'只数留下来的四只')
      a.ring((n-8.5)*.539,-1.419,.383,.239,n===sum?green:red,1,'试填的结果',.037)
      result(a,x+(away?' − ':' + ')+y+' = '+sum)
    }
  }))
}
export const reviewObjects:Entry[]=[
  count('蜜蜂',3),count('玻璃珠',8),place(11,false,true),place(20,false),place(12,false),place(18,true),place(20,true),
  groups('长颈鹿',2,4),groups('小鸡',5,2),groups('游走的小鸭',6,2),groups('小鸭',6,5),groups('小鱼',9,5)
]
