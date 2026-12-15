import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {sky,gold,red,green,cream,wood,navy,range,pi} from './stage.ts'
import {pony} from './recognitionPinyin.ts'

function crossing(x:number,y:number,i:number):Entry{
  const op=y<0?'减':'加',n=Math.abs(y),v=x+y
  const split=x%10+y%10
  const mid=split<0?'个位不够减，拆开一个十，'+(10+x%10)+'减'+n%10+'得'+(10+split)+'。':
    split>=10?'个位合起来是'+split+'，拿出十个一换成一个十。':
      '先算个位，'+x%10+op+n%10+'得'+split+'，再算整十。'
  return ['小马过河 · 第'+(i+1)+'块踏脚石','看脚下 这一块要算'+x+op+n+'。','口算 '+mid,'落脚 '+x+op+n+'等于'+v+'，小马可以落在第'+(i+1)+'块石头上。',a=>{
    a.box(0,-.918,-.53,8.91,1.53,.29,0x27749a,0,'河水')
    const X=(j:number)=>(j-2.72)*1.084
    const Y=(j:number)=>-1.04+.077*j
    for(const j of range(7)){
      const stone=a.drum(X(j),Y(j),.02,.544,.318,j===i?gold:cream,0,'第'+(j+1)+'块石头')
      stone.rotation.x=.41
      if(i===j)a.ring(X(j),Y(j),.62,.494,green,2,'正确落点').userData.scale.y=.72
    }
    const g=a.size(pony(a,X(i-1),Y(i-1)+.781),.39)
    a.animate(2,t=>g.position.set(X(i-1+t),Y(i-1+t)+.781+.72*Math.sin(t*pi),.249))
    a.label(x+(y>0?' + ':' − ')+n,[0,2.51,.076],0,.474)
    for(const j of range(Math.max(x,v))){
      const change=j>=Math.min(x,v),u=(Math.floor(j/10)-4.5)*.792
      const r=j%10
      const piece=a.box(u,1.911-r*.128,0,.628,.114,.138,change?y>0?gold:red:sky,change&&y>0?1:0,change?y>0?'加上':'减去':'留下')
      if(change)a.animate(1,t=>{
        const f=y>0?t:1-t
        piece.position.z=(1-f)*.94
        piece.scale.setScalar(f)
      })
    }
    result(a,x+(y>0?' + ':' − ')+n+' = '+v)
  }]
}
function pots(a:Stage,k:number){
  const full=Math.floor(29/k)
  for(const i of range(29)){
    const pot=a.group((i%8-3.5)*1.02,1.997-Math.floor(i/8)*1.07,0,0,i<k*full?'装入整箱':'未装满')
    pot.add(a.ball(0,0,0,.211,wood),a.drum(0,.183,0,.147,.059,gold),a.ball(0,.245,0,.051,gold))
    pot.add(a.rod([-.167,0,0],[-.316,.139,0],.055,wood),a.ring(.213,.043,0,.111,wood,0,'把手',.034))
    const j=Math.floor(i/k),pos=i%k,x=(j-full/2)*8.27/(full+1),row=Math.floor(pos/2)
    const y=1.815-row*.733
    a.move(pot,j===full?2:1,[x+(pos%2-.5)*.739,y,.17],.31)
    if(!pos){
      if(j!==full)a.box(x,1.815-(k/2-1)*.3665,-.28,1.475,k*.3665,.19,navy,1,'第'+(j+1)+'个满箱')
      else a.label('余 '+(29%k),[x,-1.463],2,.36)
    }
  }
  result(a,'29 个，装满 '+full+' 箱，剩 '+29%k+' 个')
}
function check(a:Stage,u:number,v:number,first:number){
  for(const [j,n] of [u,v].entries()){
    const x=(j-.5)*4.316
    const count=j?n:Math.max(first,n)
    for(const i of range(count)){
      const removed=i>=n
      const c=j?gold:removed?red:i<first?sky:green
      const p=a.ball(x+(i%10-4.5)*.391,1.981-Math.floor(i/10)*.603,.01,.158,c,j,removed?'减去一个':'第'+(i+1)+'个一')
      if(!j&&(removed||i>=first))a.animate(0,t=>p.scale.setScalar(removed?1-t:t))
      if(i>=Math.min(u,v))a.animate(2,t=>p.position.y=1.981-Math.floor(i/10)*.603-.436*t)
    }
    if(u===v){
      const marker=a.ring(x+((n-1)%10-4.5)*.391,1.981-Math.floor((n-1)/10)*.603,.06,.236,green,2,'两边同样多',.034)
      a.animate(2,t=>marker.scale.setScalar(t))
    }
    a.label(String(n),[x,-1.519],j,.421)
  }
  a.rod([0,-1.53,.01],[0,.062,.01],.032,u===v?green:cream,2,'两边对照')
  a.rod([0,.96,.01],[0,2.26,.01],.032,u===v?green:cream,2,'两边对照')
  a.label(u===v?'=':u>v?'>':'<',[0,.511,.21],2,.74)
}
function fill(title:string,base:number,rangeSpec:[number,number,number],left:(n:number)=>number,right:(n:number)=>number,sign:string,tip:string):Entry{
  return adjust('试填数 · '+title,['方框里填',...rangeSpec],['试填','比较','检验'],n=>{
    const u=left(n),v=right(n),relation=u===v?'=':u>v?'>':'<',ok=sign===relation
    return {steps:['方框填'+n+'，'+tip,'左边是'+u+'，右边是'+v+'，两边'+(u===v?'相等。':u>v?'左边大。':'右边大。'),ok?'符合题目的符号，填'+n+'可以。':'与题目的符号不符，试着换一个数。'],demo:a=>{
      check(a,u,v,base||n)
      result(a,title.replaceAll('□',String(n))+(ok?' 成立':' 不成立'))
    }}
  })
}
function missingTens(x:number,y:number):Entry{
  const n=x+y,tens=Math.floor(n/10),more=x%10+y%10>=10
  return ['找和的十位 · '+x+' 加 '+y,'先看个位 '+x%10+'加'+y%10+'是'+(x%10+y%10)+'。','分组 '+(more?'够十个一，合成一个新十。':'零散的还不够十个，十位不变。'),'补空 十位填'+tens+'，和是'+n+'。',a=>{
    for(const i of range(n)){
      const j=Math.floor(i/10),h=i%10
      const x1=(j-(tens-1)*.5)*1.09
      const b=a.ball(x1,1.82-h*.352,0,.157,i<x?sky:gold,0,i<x?'第一部分':'第二部分')
      if(i>=x){
        b.position.x+=.49
        a.move(b,1,[x1,1.82-h*.352,0])
      }
      if(!h&&j<tens)a.box(x1,.235,-.274,.78,3.54,.139,more&&j===tens-1?green:navy,2,'一个十')
    }
    result(a,x+' + '+y+' = '+tens+' 个十和 '+n%10+' 个一')
  }]
}
export const mentalPictures:Entry[]=[
  crossing(48,-20,0),crossing(67,-5,1),crossing(34,20,2),crossing(95,-33,3),
  crossing(56,9,4),crossing(54,24,5),crossing(76,-5,6),
  ['数茶壶 · 每十个装一箱','看总数 有二十九个茶壶，每十个放进一箱。','数整箱 两个满箱装走二十个。','看剩余 余下九个，离再装满一箱还差一个。',a=>pots(a,10)],
  ['数茶壶 · 改成每六个一箱','改规格 还是二十九个，每箱改为装六个。','看整箱 四箱共有四个六，装走二十四个。','检查 余下五个，比六少一个，所以只能装满四箱。',a=>pots(a,6)],
  fill('36 + □ = 46',36,[7,13,10],n=>36+n,()=>46,'=','从三十六往上加，看看能否凑到四十六。'),
  fill('□ − 13 = 16',0,[26,32,29],n=>n-13,()=>16,'=','要找原来的数，可以把减去的十三加回去。'),
  fill('25 + □ = 25 − □',25,[0,7,0],n=>25+n,n=>25-n,'=','两边都从二十五开始，左边加，右边减，试试两边都填零。'),
  fill('12 + 34 > □',12,[40,50,45],()=>46,n=>n,'>','十二加三十四等于四十六，右边要比它小。'),
  fill('□ − 8 < 28',0,[30,40,35],n=>n-8,()=>28,'<','想一想三十六减八是多少，相等时行不行？'),
  fill('□ + 9 > 24',0,[12,20,16],n=>n+9,()=>24,'>','先找到相等时的十五，再试一个比十五大的数。'),
  missingTens(33,8),missingTens(57,2),missingTens(36,7),missingTens(5,37),missingTens(49,2),missingTens(75,4),
]
