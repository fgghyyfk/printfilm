import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {cream,green,red,sky,gold,navy,wood,range,pi,colors} from './stage.ts'

const h=Math.sqrt(3)/2
const shapes=[
  {name:'帆船',lines:[[-1,0,0,0],[0,0,1,0],[1,0,.5,-h],[.5,-h,-.5,-h],[-.5,-h,-1,0],[0,0,0,1],[0,1,h,.5],[h,.5,0,0]]},
  {name:'路标',lines:[[0,-1,0,0],[-.5,0,.5,0],[.5,0,0,h],[0,h,-.5,0]]},
  {name:'小鱼',lines:[[-1.5*h,0,-.5*h,.5],[-.5*h,.5,.5*h,0],[.5*h,0,-.5*h,-.5],[-.5*h,-.5,-1.5*h,0],[.5*h,0,1.5*h,.5],[1.5*h,.5,1.5*h,-.5],[1.5*h,-.5,.5*h,0]]}
]
function sticks(left:number,right:number):Entry{
  const a1=shapes[left],a2=shapes[right],x=a1.lines.length,y=a2.lines.length
  return adjust('等长小棒 · 拼'+a1.name+'和'+a2.name,['猜要几根',8,16,x+y],['搭左图','搭右图','拆下来数'],n=>({
    steps:[a1.name+'用了'+x+'根。相连的两根也要分开数。',a2.name+'用了'+y+'根。两幅图分开摆，没有共用的小棒。',x+'加'+y+'得'+(x+y)+'，'+(n===x+y?'猜对了。':'和猜的相差'+Math.abs(n-x-y)+'根。')],demo:a=>{
      for(const [s,shape] of [a1,a2].entries()){
        const u=s?2.198:-2.198
        for(const [j,[p,q,r,v]] of shape.lines.entries()){
          const i=s?x+j:j,c=s?gold:sky
          const stick=a.rod([u+p*1.335,1+q*1.335,0],[u+r*1.335,1+v*1.335,0],.061,c,s,shape.name+'第'+(j+1)+'根')
          a.animate(s,t=>stick.scale.y=Math.max(0,Math.min(1,t*shape.lines.length-j)))
          const px=(i-7.5)*.529
          a.ball(px,-1.69,0,.068,c,s,'一根对应一个点')
          const copy=a.drum(u+(p+r)*.6675,1+(q+v)*.6675,.182,.061,1.335,c,2,'第'+(i+1)+'根小棒')
          a.move(copy,2,[px,-.887,.182],.244)
          a.animate(2,t=>copy.rotation.z=Math.atan2(p-r,v-q)*(1-t))
        }
      }
      const mark=a.ring((n-8.5)*.529,-1.69,.158,.176,n===x+y?green:red,1,'估计的末尾',.029)
      a.animate(1,t=>mark.scale.setScalar(t))
      result(a,x+' + '+y+' = '+(x+y)+' 根')
    }
  }))
}
function stage(byHat:boolean):Entry{
  return adjust('舞台上下一共有几人 · '+(byHat?'数头饰':'数位置'),['试选总人数',10,18,14],['找两部分','各数一次','合并'],n=>({
    steps:[byHat?'有动物头饰和没有头饰的同学都要数。':'舞台上有九人，注意幕布旁边还有人。',byHat?'戴头饰的九人，没戴的五人。':'台下有五人，手里拿着乐器。','九加五得14人，'+(n===14?'你数对了。':'检查是否多算或漏算。')],demo:a=>{
      a.box(1.174,-1.228,-.338,6.534,.348,1.31,wood,0,'舞台')
      for(const d of [-1,1])for(const i of range(3))a.drum(1.174+d*(2.942+.165*i),.839,-.873,.13,3.778,red,0,'幕布')
      for(const i of range(14)){
        const on=i<9,k=on?i:i-9
        const p=a.actor(on?-.796+k%5*.963:-4.059+k%2*.921,on?1.587-1.523*Math.floor(k/5):1.981-Math.floor(k/2)*1.345,colors[i%5],0,on?'台上戴头饰':'台下没戴头饰',.478)
        if(on){
          p.add(a.ball(0,1.112,.126,.261,cream))
          for(const d of [-1,1])p.add(a.ball(d*.222,1.292,.13,.132,i%2?navy:gold))
        }
        if(byHat)a.move(p,1,[(k-(on?4:2))*.897,on?1.688:-.24,.312],.277)
        else a.move(p,1,[p.position.x,p.position.y,on?.184:.657],.157)
        a.ball((i-8.5)*.469,-1.549,.384,.133,on?sky:gold,2,'第'+(i+1)+'人')
      }
      a.ring((n-9.5)*.469,-1.549,.532,.187,n===14?green:red,1,'猜的人数',.029)
      result(a,'9 + 5 = 14 人')
    }
  }))
}
function restore(dumpling:boolean):Entry{
  const food=dumpling?'饺子':'草莓',left=dumpling?5:6
  return adjust('还原原来的数量 · '+food,['吃了几个',5,9,dumpling?8:5],['看剩下的','放回去','验算'],n=>({
    steps:['盘子里还剩'+left+'个'+food+'。','吃掉的'+n+'个也属于原来的那一份，用模型补回。',n+'加'+left+'得'+(n+left)+'，原来有'+(n+left)+'个'+food+'。'],demo:a=>{
      const plate=a.drum(0,.421,-.384,1.977,.131,cream,0,'盘子')
      plate.rotation.x=pi/2
      for(const i of range(n+left)){
        const missing=i>=left,j=i-left
        const p=(i%4-1.5)*.719,q=1.568-Math.floor(i/4)*.733
        const g=a.group(missing?(j%2?1:-1)*3.322:p,missing?2.218-Math.floor(j/2)*.814:q,0,missing?1:0,missing?'补回的'+food:'剩下的'+food)
        if(dumpling){
          const filling=a.ball(0,-.053,0,.227,0xffcc82)
          filling.scale.x=1.322;g.add(filling)
          for(const k of range(5))g.add(a.ball(.127*(k-2),.171-.044*(k-2)**2,.053,.088,0xf3af55))
        }else{
          const tip=a.solid(new a.T.ConeGeometry(.237,.359,16),red,[0,-.121,0],0)
          tip.rotation.z=pi
          g.add(tip,a.ball(0,.053,0,.234,red))
          for(const d of [-1,0,1]){
            g.add(a.ball(d*.111,.255-.039*d*d,.081,.082,green),a.ball(d*.109,.014+.084*d*d,.21,.024,gold))
          }
        }
        if(missing)a.move(g,1,[p,q,.176],.295)
        a.ball((i-(n+left-1)/2)*.557,-1.658,.116,.126,missing?gold:sky,2,'原来的第'+(i+1)+'个')
      }
      result(a,n+' + '+left+' = '+(n+left)+' 个')
    }
  }))
}
function bricks(byColor:boolean):Entry{
  const x=byColor?8:7,y=16-x
  return adjust('同一批积木 · 按'+(byColor?'颜色':'使用者')+'分',['猜总块数',12,19,16],['先分组','排整齐','核对'],n=>({
    steps:[byColor?'把红色和黄色的积木分开。':'两个同学分别用了一堆积木。',byColor?'黄色八块，红色也有八块。':'一个用了七块，另一个用了九块。',x+'加'+y+'得16，'+(n===16?'猜对了，':'重数一次，')+'换种分法，总块数不变。'],demo:a=>{
      const groups=[0,0]
      for(const i of range(16)){
        const first=i<7,k=first?i:i-7
        const b=a.box((first?-2.069:2.069)+((k===6&&first?1:k%3)-1)*.817,-.546+Math.floor(k/3)*.767,0,.756,.729,.729,i%2?red:gold,0,(first?'左边':'右边')+'的第'+(k+1)+'块')
        b.rotation.y=.059
        const row=byColor?i%2:Number(!first),j=groups[row]++
        const p=(j-4)*.867
        a.move(b,1,[p,1.644-row*1.71,.147],.37)
        a.ball((i-9)*.446,-1.371,.214,.147,i<x?sky:green,2,'第'+(i+1)+'块')
      }
      a.ring((n-10)*.446,-1.371,.409,.204,gold,1,'估计的总数',.035)
      result(a,x+' + '+y+' = 16 块')
    }
  }))
}
function sign(x:number,y:number,target:number):Entry{
  return adjust('选加号或减号 · '+x+' ○ '+y+' = '+target,['1 加号 2 减号',1,2,target>x?1:2],['摆起点','试符号','看结果'],n=>{
    const end=n===1?x+y:x-y
    return {steps:['从'+x+'出发，要得到'+target+'。','试着'+(n===1?'加':'减')+y+'，得到'+end+'。',(end===target?'选对了，':'换个符号，')+x+(target>x?'加':'减')+y+'等于'+target+'。'],demo:a=>{
      const pos=(i:number)=>(i-13)*.334
      for(const i of range(27))a.drum(pos(i),.276,0,i===target?.118:.061,i%5?.333:.57,i===target?green:cream,0,'刻度'+i)
      a.label(String(x),[pos(x),-.43],0,.368)
      a.label(String(target),[pos(target),-1.129],0,.433)
      const g=a.ball(pos(x),.827,0,.151,gold,0,'试算')
      a.move(g,1,[pos(end),.827,0],1.223)
      a.label(String(end),[pos(end),1.528],1,.41)
      segment(a,pos(x),pos(target),-.804,2,green,'正确的变化')
      a.ring(pos(target),.276,.277,.385,end===target?green:red,2,'答案',.037)
      result(a,x+(target>x?' + ':' − ')+y+' = '+target)
    }}
  })
}
export const stickStories:Entry[]=[
  sticks(0,2),sticks(0,1),sticks(1,2),stage(false),stage(true),restore(false),restore(true),
  bricks(false),bricks(true),sign(8,5,13),sign(10,5,5),sign(9,6,15),sign(16,10,6)
]
