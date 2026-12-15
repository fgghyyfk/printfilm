import type {Entry} from './books.ts'
import {type Stage,adjust,result,segment} from './mathLab.ts'
import {compare,drill} from './writtenChecks.ts'
import {twoSteps} from './writtenLab.ts'
import {sky,gold,green,cream,red,wood,navy,range,pi} from './stage.ts'

const read=(n:number)=>(n<0?'减':'加')+Math.abs(n)
const show=(n:number)=>(n<0?'−':'+')+Math.abs(n)
function relay(start:number,changes:number[]):Entry{
  const nums=[start]
  for(const v of changes)nums.push(nums[nums.length-1]+v)
  return ['开火车 · 从'+start+'出发连算四站','第一站 '+start+read(changes[0])+'得'+nums[1]+'。','中间两站 再'+read(changes[1])+'得'+nums[2]+'，接着'+read(changes[2])+'得'+nums[3]+'。','终点 最后用'+nums[3]+read(changes[3])+'得'+nums[4]+'。',a=>{
    a.box(0,-1.342,0,9.031,.113,.344,wood,0,'轨道')
    const color=start===20?sky:gold
    for(const [i,value] of nums.entries()){
      const x=(i-2)*1.852,s=i<2?0:i===4?2:1
      const g=a.group(x,-.513,0,s,'第'+i+'站是'+value)
      g.add(a.box(0,0,0,1.483,.94,.704,color),a.box(0,.46,0,1.568,.135,.834,navy))
      for(const d of [-1,1]){
        const w=a.drum(d*.445,-.522,.371,.242,.13,red)
        w.rotation.x=pi/2
        g.add(w,a.ball(d*.445,-.522,.477,.085,cream))
      }
      if(!i)g.add(a.box(0,.935,0,1.201,.86,.726,color),a.box(0,1.408,0,1.447,.136,.78,red))
      else{
        g.add(a.rod([-.741,-.163,0],[-1.117,-.163,0],.054,navy))
        a.label(show(changes[i-1]),[x-.699,1.96],s,.43)
        for(const j of range(value)){
          const b=a.box(x+(j%10-4.5)*.139,.238+Math.floor(j/10)*.173,0,.12,.155,.18,j%10<5?green:cream,s,'装入一个')
          a.animate(s,t=>b.scale.setScalar(Math.min(1,Math.max(0,t*value-j))))
        }
      }
      const l=a.label(String(value),[x,-.466,.478],s,.413,'#123148')
      for(const o of [g,l])a.animate(s,t=>o.position.x=x+.535*(1-t))
    }
    result(a,nums.join(' → '))
  }]
}
function chain(x:number,y:number,z:number):Entry{
  return ['先算前两项 · '+x+show(y)+show(z),'看顺序 加减连在一起，从左到右算。','先算 '+x+read(y)+'得'+(x+y)+'。','再算 用'+(x+y)+read(z)+'得'+(x+y+z)+'。',a=>twoSteps(a,x,y,z)]
}
function pattern(start:number,d:number):Entry{
  const nums=range(7).map(i=>start+i*d)
  return ['七个数找规律 · 从'+start+'开始','比较相邻两项 从'+start+'到'+nums[1]+'，每次'+read(d)+'。','再试两步 得到'+nums[2]+'和'+nums[3]+'，规律一样。','接着填 后三格依次填'+nums.slice(4).join('、')+'。',a=>{
    for(const [i,v] of nums.entries()){
      const x=(i-3)*1.291,s=i<2?0:i<4?1:2
      const y=-1.198+v*(start===12?.117:.042)
      const bar=a.box(x,-1.266,0,1.106,y+1.266,.581,[sky,gold,green][s],s,'第'+(i+1)+'项有'+v+'个一')
      a.animate(s,t=>{bar.position.y=-1.266+(y+1.266)*t/2;bar.scale.y=t})
      a.label(String(v),[x,y+.309],s,.431)
      if(i>0)a.label(show(d),[x-.645,-1.686],s,.322)
    }
    result(a,'每次'+read(d))
  }]
}
function wheel(a:Stage,x:number,y:number,ask:number){
  const values=[x,y,x+y]
  for(const [i,v] of values.entries()){
    const u=[-1.487,1.487,0][i],h=i===2?-1.227:.992
    const phase=i===ask?2:i===2||i===1&&ask===2?1:0
    const start=[5*pi/6,pi/6,-pi/2][i]
    const shape=new a.T.Shape()
    shape.moveTo(0,0)
    shape.absarc(0,0,2.081,start-pi/3,start+pi/3,false)
    shape.lineTo(0,0)
    const wedge=a.solid(new a.T.ExtrudeGeometry(shape,{depth:.144,bevelEnabled:false}),[green,sky,gold][i],[0,.262,0],phase,'这一块填'+v)
    a.animate(phase,t=>wedge.position.set((1-t)*u,.262+(1-t)*h,0))
    a.label(String(v),[u*.813,h,.259],phase,.539,'#193447')
    for(const j of range(v)){
      const b=a.ball((i===2?1:-1)*3.417+(j%7-3)*.255,(i===1?-.014:1.881)-Math.floor(j/7)*.286,0,.11,[green,sky,gold][i],phase,'一个点')
      a.animate(phase,t=>b.scale.setScalar(Math.min(1,Math.max(0,t*v-j))))
    }
  }
  a.ring(0,.262,0,2.129,cream,0,'下面是上面两个数的和',.031)
  result(a,x+' + '+y+' = '+(x+y))
}
function tray(a:Stage,n:number){
  const full=Math.floor(n/8)
  for(const i of range(4)){
    const x=(i%2-.5)*4.117,y=1.39-Math.floor(i/2)*1.995
    a.box(x,y,-.393,3.816,1.822,.49,wood,0,'八个蛋位')
    for(const j of range(8)){
      const px=x+(j%4-1.5)*.92,py=y+.445-Math.floor(j/4)*.882
      a.ring(px,py,-.065,.38,cream,0,'一个蛋位',.033)
      if(i*8+j>=n)continue
      const egg=a.ball(px,py,.23,.313,cream,1,i<full?'整盒中的鸡蛋':'未装满的鸡蛋')
      a.animate(1,t=>{
        const p=Math.min(1,Math.max(0,4*t-i))
        egg.scale.set(p,p*1.21,p)
        egg.position.y=py+.898*(1-p)
      })
    }
    const strip=a.box(x,y,-.093,3.761,1.784,.068,i<full?green:navy,2,i<full?'满盒':'没满')
    a.animate(2,t=>strip.scale.x=t)
  }
  result(a,'装满 '+full+' 盒，剩 '+n%8+' 个')
}
export const reviewCounts:Entry[]=[
  relay(20,[-16,37,-5,-27]),relay(45,[28,-9,-16,25]),
  chain(7,7,-6),chain(5,46,-6),chain(47,8,-6),chain(78,-24,39),chain(56,34,-20),chain(90,-58,-30),
  compare([39,-4],[35,0],'三十九减四刚好是三十五'),
  compare([35,20],[32,0],'五个十多于三个十'),
  compare([86,0],[76,6],'十位同为八，个位六大于二'),
  compare([66,-30],[63,0],'减去的是三个十，三十六比六十三小'),
  compare([56,-40],[69,0],'十六小于六十九'),
  compare([87,0],[81,7],'八十七还差一才到八十八'),
  drill('复习口算时先检查数位',[[48,2],[63,-6],[20,45],[94,-60]],'看加减的是几个十还是几个一'),
  drill('复习四个两位数加法',[[78,16],[54,29],[36,58],[62,31]],'先想个位是否要进一'),
  drill('复习四个两位数减法',[[47,-29],[61,-34],[73,-43],[90,-27]],'先想个位是否要退一'),
  pattern(12,2),pattern(70,-5),
  ['三瓣圆盘 · 怎样猜出规律','观察 左上四，右上二，下面六。','验证 再看七和六，合起来正好十三。','归纳 两个上面的数相加，就得下面的数。',a=>{
    for(const [i,x] of [4,7].entries()){
      const y=i?6:2,u=i?2.183:-2.183
      a.ring(u,.251,0,1.896,cream,i,'上面两份合起来',.049)
      for(const j of range(x+y)){
        const dot=a.ball(u+(j<x?-.788:.788)+((j<x?j:j-x)%3-1)*.392,1.286-Math.floor((j<x?j:j-x)/3)*.425,0,.165,j<x?green:sky,i,'两部分中的一个')
        a.move(dot,2,[u+(j%7-3)*.389,-.387-.435*Math.floor(j/7),.19],.339)
      }
      segment(a,u-1.863,u+1.863,.23,i,gold,'上面两部分，下面是和')
      a.rod([u,.23,0],[u,2.14,0],.025,gold,i,'左右分开')
      a.label(x+' + '+y+' = '+(x+y),[u,-2.054],2,.438)
    }
  }],
  ['三瓣圆盘 · 已知九和五','看左上 左上是九。','看右上 右上是五，下面该填两数之和。','填下方 九加五，填14。',a=>wheel(a,9,5,2)],
  ['三瓣圆盘 · 已知八与总数二十','看左上 左上是八。','看总数 下面是二十，要从总数里去掉八。','填右上 二十减八，填12。',a=>wheel(a,8,12,1)],
  ['三瓣圆盘 · 已知三十与总数七十','看右上 右上是三十。','看总数 下面是七十，要从总数里去掉三十。','填左上 七十减三十，填40。',a=>wheel(a,40,30,0)],
  adjust('两排四格的蛋盒 · 最后一盒装满了吗',['一共有几个蛋',24,32,30],['读空盒','装蛋','查空位'],n=>({
    steps:['蛋盒有两排，每排四格，一盒能放八个。','把'+n+'个鸡蛋依次放进盒子，有空位的一盒不能算满。','装满'+Math.floor(n/8)+'盒，还剩'+n%8+'个。'],demo:a=>tray(a,n)
  }))
]
