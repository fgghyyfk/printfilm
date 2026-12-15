import type {Entry} from './books.ts'
import {adjust,result,segment} from './mathLab.ts'
import {sky,green,gold,red,wood,cream,navy,range,pi} from './stage.ts'

function mosaic(color:string,c:number,sums:number[][]):Entry{
  const total=sums[0][0]+sums[0][1]
  return adjust('算式涂色 · 寻找得数为'+total+'的拼片',['第几个算式',1,sums.length,1],['翻开拼片','算得数','着色'],n=>{
    const [x,y]=sums[n-1],minus=y<0||Object.is(y,-0),sign=minus?'减':'加',calc=x+(minus?'−':'+')+Math.abs(y)
    return {steps:['这块写的是'+x+sign+Math.abs(y)+'。','先摆'+x+'颗珠，'+(y===0?'零表示数量不变。':(y<0?'移开':'再添')+Math.abs(y)+'颗。'),calc+'得'+total+'，把这块和得数相同的拼片涂成'+color+'。'],demo:a=>{
      for(const [i,[first,last]] of sums.entries()){
        const px=(i%4-1.5)*1.999,py=2.238-.981*Math.floor(i/4)
        const tile=a.drum(px,py,-.347,.458,1.742,navy,0,'第'+(i+1)+'块')
        tile.rotation.z=pi/2
        const face=a.drum(px,py,-.339,.461,1.746,c,2,'同色拼片')
        face.rotation.z=pi/2
        a.animate(2,t=>face.scale.y=Math.max(0,Math.min(1,t*sums.length-i)))
        a.label(first+(last<0||Object.is(last,-0)?'−':'+')+Math.abs(last),[px,py,.429],0,.353)
        if(i===n-1){
          const focus=a.ring(px,py,.159,.579,gold,0,'选中的算式',.028)
          a.animate(0,t=>focus.scale.set(1.689,.925+.125*t,1))
        }
      }
      for(const i of range(Math.max(total,x))){
        const p=(i-9)*.427
        const dot=a.ball(p,-.735,.043,.174,i>=total?red:i>=x?green:cream,i>=x?1:0,'计数珠')
        a.move(dot,1,[p,i>=total?-1.519:-.931,.261],.309)
      }
      segment(a,-4.087,-4.087+.427*total,-1.484,2,c,'实际得数')
      result(a,calc+' = '+total+'   '+color)
    }}
  })
}
const pairs=adjust('两两牵手 · 判断单双数',['有几人',1,20,15],['点人数','排成两行','找落单的'],n=>({
  steps:['有'+n+'个小朋友，先按顺序点数。','两人一组，能组成'+Math.floor(n/2)+'组。',n%2?'还剩一个人，'+n+'是单数。':'刚好配完，'+n+'是双数。'],demo:a=>{
    for(const i of range(n)){
      const x=(Math.floor(i/2)-4.5)*.879
      const g=a.actor((i%10-4.5)*.879,1.508-Math.floor(i/10)*1.756,i%2?green:sky,0,'第'+(i+1)+'人',.562)
      a.move(g,1,[x,i%2?-.697:1.599,.037],.195)
      if(i%2)a.rod([x,.035,0],[x,.855,0],.048,cream,1,'一对')
    }
    const x=(Math.floor((n-1)/2)-4.5)*.879
    if(n%2)a.ring(x,1.594,.401,.677,red,2,'落单的一人',.041)
    else segment(a,-4.324,x+.358,-1.633,2,gold,'都配好了')
    result(a,n+' 是'+(n%2?'单数':'双数'))
  }
}))
const corn=adjust('玉米横截面 · 成对数一圈',['成对的粒数有几组',5,10,8],['看截面','一对一对数','找规律'],n=>({
  steps:['沿着玉米横截面的外圈，从最上面开始数。','每两粒标一组，共有'+n+'组。','这圈有'+n*2+'粒，是双数。观察其他玉米，看是不是也这样。'],demo:a=>{
    const core=a.drum(0,.481,-.368,1.227,1.219,cream,0,'玉米芯')
    core.rotation.x=pi/2
    for(const i of range(n*2)){
      const v=i*pi/n,x=Math.sin(v),y=Math.cos(v)
      const grain=a.ball(1.351*x,.481+1.351*y,0,Math.min(.378,3.88/n),gold,0,'第'+(i+1)+'粒')
      a.move(grain,1,[x*1.684,.481+y*1.684,.097])
      a.label(String(i+1),[x*1.684,.481+y*1.684,.518],1,.249,'#183a56')
      if(i%2){
        const mid=v-pi/(2*n)
        const arc=a.rod([2.111*Math.sin(v-pi/n),.481+2.111*Math.cos(v-pi/n),0],[x*2.111,.481+y*2.111,0],.063,green,2,'一对')
        a.animate(2,t=>arc.scale.y=t)
        a.ball(2.112*Math.sin(mid),.481+2.112*Math.cos(mid),0,.086,sky,2,'第'+((i+1)/2)+'对')
      }
    }
    result(a,n+' 对  '+n*2+' 粒')
  }
}))
const dots=[[-1.95,-.328],[-3.293,.044],[-3.127,.888],[-2.34,1.145],[-1.519,2.049],[-.535,2.49],[-.572,1.771],[-1.237,1.176],[-.402,1.502], [.766,1.908],[-.103,1.058],[-.941,.783],[-.51,.338],[1.82,.849],[3.312,-.532],[3.292,-1.453],[-.664,-1.389],[.094,-.909],[-2.392,-1.417],[-1.474,-.943]]
const connect=adjust('按顺序连点 · 一直数到二十',['连到第几个点',2,20,20],['找起点','依次数','核对终点'],n=>({
  steps:['找到数字一，把笔放在圆点上。','每次只找比刚才大一的数，连到'+n+'。','从一到'+n+'画了'+(n-1)+'段，两点之间才有一段。'],demo:a=>{
    for(const [i,[x,y]] of dots.entries()){
      a.ball(x,y,0,.081,red,0,'第'+(i+1)+'点')
      a.label(String(i+1),[x+(i%2?.195:-.19),y+.103,.199],0,.213)
      if(i>0&&i<n){
        const [u,v]=dots[i-1]
        const line=a.rod([u,v,0],[x,y,0],.032,cream,1,'从'+i+'到'+(i+1))
        a.animate(1,t=>{
          const f=Math.min(1,Math.max(0,t*(n-1)-i+1))
          line.scale.y=f
          line.position.set(u+(x-u)*f/2,v+(y-v)*f/2,0)
        })
      }
    }
    const pen=a.group(0,0,.084,0,'铅笔尖')
    pen.add(a.rod([0,0,0],[.379,.59,.354],.066,gold),a.ball(0,0,.018,.072,navy))
    a.animate(1,t=>{
      const k=t*(n-1),i=Math.floor(k),[x,y]=dots[i],[u,v]=dots[Math.min(i+1,n-1)]
      pen.position.set(x+(u-x)*(k-i),y+(v-y)*(k-i),.085)
    })
    a.ring(dots[n-1][0],dots[n-1][1],.177,.25,green,2,'终点',.031)
    result(a,n+' 个点，'+(n-1)+' 段')
  }
}))
export const twentyGames:Entry[]=[
  mosaic('蓝色',sky,[[0,8],[3,5],[2,6],[4,4],[6,2],[5,3],[9,-1],[7,1],[8,-0],[1,7],[8,0],[10,-2]]),
  mosaic('棕色',wood,[[8,2],[17,-7],[19,-9],[2,8],[3,7],[5,5],[6,4],[14,-4]]),
  mosaic('黄色',gold,[[12,1],[13,0],[10,3],[14,-1],[11,2],[13,-0],[0,13],[15,-2],[3,10]]),
  mosaic('绿色',green,[[12,2],[15,-1],[10,4],[0,14],[11,3],[14,-0],[13,1],[4,10],[14,0]]),
  pairs,corn,connect
]
