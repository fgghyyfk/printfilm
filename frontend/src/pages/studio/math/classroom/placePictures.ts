import type {Entry} from './books.ts'
import {type Stage,adjust,result} from './mathLab.ts'
import {red,green,wood,sky,cream,gold,range,pi} from './stage.ts'
import {flower} from './storiesFive.ts'

export function frame(a:Stage,x:number,value:number,s:number){
  a.box(x,-.879,0,3.096,.227,.745,wood,s,'左边是十位，右边是个位')
  for(const j of [0,1]){
    const px=x+(j-.5)*1.356,word=j?'个位':'十位',n=j?value%10:Math.floor(value/10)
    a.drum(px,.864,0,.055,3.265,cream,s,word)
    a.label(word,[px,-1.304,.366],s,.386)
    for(const i of range(n)){
      const bead=a.drum(px,2.537+i*.11,0,.414,.296,j?gold:sky,s,word+'第'+(i+1)+'颗')
      a.move(bead,s,[px,-.594+i*.338,0])
    }
  }
}
export function sticks(a:Stage,x:number,value:number,s:number){
  const tens=Math.floor(value/10),ones=value%10
  for(const j of range(tens)){
    const pos=x+(j-(tens-1)/2)*1.22-(ones?.947:0)
    const bundle=a.group(pos,.642,0,s,'一捆十根')
    for(const i of range(10)){
      const angle=i*2*pi/9
      bundle.add(a.drum(i?.344*Math.sin(angle):0,0,i?.344*Math.cos(angle):0,.106,2.134,green))
    }
    const tie=a.ring(0,0,0,.453,gold,0,'',.053)
    tie.rotation.x=pi/2
    bundle.add(tie)
    a.animate(s,t=>bundle.rotation.set(.267+.237*t,.564*t,0))
  }
  for(const i of range(ones)){
    const p=x+.641+(i-(ones-1)/2)*.236
    a.move(a.drum(p,1.012,0,.096,2.118,green,s,'散棒第'+(i+1)+'根'),s,[p,.622,0],.169)
  }
}
function transfer(source:string,target:string,n:number):Entry{
  const tens=Math.floor(n/10),ones=n%10,small=source==='花圈'
  const clue=tens+'个十和'+ones+'个一'
  const start=small?'数清圈里有几朵花，十朵可以合成一个十。':source==='数卡'?'看数字'+n+'，右边一位是个位。':source==='小棒'?'一捆代表十根，散棒每根代表一。':source==='计数器'?'左杆每一颗表示十，右杆每一颗表示一。':'听口令，摆出'+clue+'。'
  return adjust(source+'换成'+target+' · '+n,[target+'表示几',small?0:10,small?10:20,n],['观察','试摆','检验'],k=>({
    steps:[start,'右边试着用'+target+'表示'+k+'，看看两边一样多吗。',(k===n?'正确，':'再调一调，')+clue+'是'+n+'。'+(!ones?'个位没有一个一，要写零。':'')],demo:a=>{
      if(small){
        for(const i of range(n)){
          const angle=i*2*pi/n
          const g=flower(a,-2.153,.789,red,0)
          a.size(g,.586)
          a.move(g,0,[-2.153+(n>1?1.225*Math.sin(angle):0),.789+(n>1?1.225*Math.cos(angle):0),.03],.154)
        }
      }else if(source==='小棒')sticks(a,-2.153,n,0)
      else if(source==='计数器')frame(a,-2.153,n,0)
      else{
        a.label(source==='数卡'?String(n):clue,[-2.153,1.899],0,source==='数卡'?.794:.476)
        for(const i of range(n)){
          const p=-3.766+i%10*.351
          a.move(a.ball(p,1,0,.154,i<10?sky:gold,0,'第'+(i+1)+'个一'),0,[p,.611-.716*Math.floor(i/10),0])
        }
      }
      if(target==='小棒')sticks(a,2.038,k,1)
      else if(target==='计数器')frame(a,2.038,k,1)
      else{
        a.label(String(k),[2.128,1.887],1,.725)
        for(const j of [0,1]){
          const x=1.269+j*1.678
          a.label(j?'个位':'十位',[x,-1.339],1,.392)
          const digit=j?k%10:Math.floor(k/10)
          for(const i of range(digit)){
            const token=a.box(x,1.335,.041,.898,.199,.432,j?gold:sky,1,'数位中的第'+(i+1)+'格')
            a.move(token,1,[x,-.839+.239*i,.041])
          }
        }
      }
      const check=a.rod([-.446,.033,.43],[.446,.033,.43],.055,k===n?green:red,2,'两边'+(k===n?'相等':'不等'))
      a.animate(2,t=>check.scale.y=t)
      a.rod([-.446,.357,.43],[.446,.357,.43],.055,k===n?green:red,2,'核对数量')
      if(k!==n)a.rod([-.315,-.18,.507],[.315,.553,.507],.056,red,2,'数量不同')
      result(a,clue+' 是 '+n)
    }
  }))
}
export const placePictures:Entry[]=[
  ...[5,1,10].map(n=>transfer('花圈','计数器',n)),
  ...[12,16,20].map(n=>transfer('小棒','计数器',n)),
  ...[10,19].map(n=>transfer('计数器','数卡',n)),
  ...[11,13,16,18,20].map(n=>transfer('数卡','小棒',n)),
  transfer('小棒','数卡',16),transfer('计数器','数卡',16),transfer('口令','数卡',16),
  transfer('数卡','计数器',14),
  ...[17,15,18,20].map(n=>transfer('数卡','计数器',n))
]
